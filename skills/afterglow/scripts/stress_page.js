/*
 * Tries awkward content on a page that looks fine with its demo content, and reports what newly breaks.
 * It changes text in the open tab for about a second, then puts everything back. It sends nothing anywhere.
 *
 * How to run (at 1440x900, then again at 320x640 or 375x812, with the page scrolled to the top):
 *   Browser tool:  pass this whole file as the code to evaluate. It returns a promise.
 *   Playwright:    await page.evaluate(fs.readFileSync('stress_page.js', 'utf8'))
 *   By hand:       paste into the DevTools console.
 * Reload afterwards if the page re-renders itself while this runs.
 *
 * Returns { viewport, longer[], unbreakable[], spacing[], mirrored[] }. Each list holds only problems that were not there before.
 * "unbreakable" uses a 20-letter German word and a 53-letter address, so for headings it matters only if they can be translated or hold typed words.
 * A finding is a place to look, not always a fault. An empty list does not cover typed values: try those by hand.
 */
(async () => {
  const root = document.documentElement;
  const seen = (e) => {                                          // checkVisibility, and the same by hand in a browser without it
    if (e.checkVisibility) return e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    if (getComputedStyle(e).visibility !== 'visible') return false;
    for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).opacity === '0') return false;
    return true;
  };
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && seen(e); };
  const label = new Map();                                     // names are fixed before any text changes
  const name = (e) => label.get(e) || e.tagName.toLowerCase();
  const settle = () => new Promise((r) => setTimeout(r, 120));

  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode, e = n.parentElement;
    if (!/\p{L}{2}/u.test(n.data) || e.closest('script, style, noscript, textarea, svg, [aria-hidden="true"], [data-no-stress]') || !visible(e)) continue;
    texts.push({ n, e, was: n.data });
    const cls = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '';
    label.set(e, `${e.tagName.toLowerCase()}${cls} "${n.data.trim().replace(/\s+/g, ' ').slice(0, 32)}"`);
  }

  const lines = (n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].filter((b) => b.width > 1 && b.height > 1); };
  // A clip-path that only follows the edge, such as inset(0 round 8px), cuts like overflow: hidden. Any other may be a wipe or a shape, so its text is left alone
  const edge = (s) => { const m = s.clipPath.match(/^inset\(([^()]*)\)$/); return !!m && m[1].split('round')[0].trim().split(/\s+/).every((v) => parseFloat(v) <= 0); };
  const clips = (s, axis) => ['hidden', 'clip'].includes(axis === 'x' ? s.overflowX : s.overflowY) || edge(s);

  // Every problem has a stable key, so that a later pass can be compared with the page as it was
  const inspect = () => {
    const found = new Map(), vw = root.clientWidth;
    if (root.scrollWidth > vw + 1) found.set('page', `Page scrolls sideways (${root.scrollWidth}px in ${vw}px)`);
    const boxes = [];
    texts.forEach(({ n, e }, i) => {
      const r = lines(n);
      if (!r.length) return;
      const left = Math.min(...r.map((b) => b.left)), right = Math.max(...r.map((b) => b.right)), top = Math.min(...r.map((b) => b.top)), bottom = Math.max(...r.map((b) => b.bottom));
      let scroller = false, unseen = false;                    // unseen: moved out of, or cut away by, something around it
      const around = [];
      for (let p = e; p && p !== document.body; p = p.parentElement) {
        const s = getComputedStyle(p), b = p.getBoundingClientRect();
        if (['auto', 'scroll'].includes(s.overflowX)) { scroller = true; break; }
        if ((s.clipPath !== 'none' && !edge(s)) || (clips(s, 'x') && (left >= b.right || right <= b.left)) || (clips(s, 'y') && (top >= b.bottom || bottom <= b.top))) { unseen = true; break; }
        around.push([p, s, b]);
      }
      if (!unseen) for (const [p, s, b] of around) {
        if (clips(s, 'x') && (right > b.right + 2 || left < b.left - 2)) { found.set(`x${i}`, `${s.textOverflow === 'ellipsis' ? 'Shortened with an ellipsis' : 'Cut off at the side'}: ${name(e)}`); break; }
        if (clips(s, 'y') && p.clientHeight && bottom > b.bottom + 3 && top < b.bottom && b.bottom - b.top < innerHeight * .9) { found.set(`y${i}`, `Cut off at the bottom: ${name(e)}`); break; }
        const painted = s.borderRightWidth !== '0px' || s.boxShadow !== 'none' || s.backgroundImage !== 'none' || !/, 0\)$|^transparent$/.test(s.backgroundColor);
        if (painted && (right > b.right + 2 || left < b.left - 2)) { found.set(`s${i}`, `Spills out of its box: ${name(e)}`); break; }
      }
      const c = e.closest('button, [role=button], [data-cta], [role=tab], nav a');
      if (c) { const rows = new Set(r.map((b) => Math.round(b.top / 6))).size; if (rows > 1) found.set(`w${i}`, `Label wraps to ${rows} lines: ${name(e)}`); }
      if (!scroller && !unseen) boxes.push({ i, e, r, left, right, top, bottom });
    });
    boxes.sort((a, b) => a.top - b.top);
    boxes.forEach((a, k) => {
      for (let m = k + 1; m < boxes.length && boxes[m].top < a.bottom; m++) {
        const b = boxes[m];
        if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) <= 4) continue;
        // Line by line, since the box around a wrapped phrase also covers its neighbours in the sentence
        if (a.r.some((p) => b.r.some((q) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 4 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > Math.max(5, Math.min(p.height, q.height) * .25)))) found.set(`o${Math.min(a.i, b.i)}-${Math.max(a.i, b.i)}`, `Text runs into text: ${name(a.e)} and ${name(b.e)}`);
      }
    });
    return found;
  };

  const calm = document.createElement('style');               // stops transitions from being measured halfway
  calm.textContent = '*, *::before, *::after { transition: none !important; }';
  document.head.append(calm);
  await settle();
  const before = inspect();

  const pass = async (change, undo) => {
    change();
    await settle();
    const after = inspect();
    undo();
    const fresh = [...new Set([...after].filter(([k]) => !before.has(k)).map(([, v]) => v))];
    return fresh.length > 12 ? [...fresh.slice(0, 12), `and ${fresh.length - 12} more`] : fresh;
  };
  const restore = () => texts.forEach((t) => { if (t.n.data !== t.was) t.n.data = t.was; });

  // Short labels grow most in translation, so they grow most here
  const lengthen = (t) => {
    const words = t.trim().split(/\s+/), goal = t.trim().length * (t.trim().length <= 10 ? 1.8 : t.trim().length <= 24 ? 1.5 : 1.35);
    const out = [...words];
    for (let i = 0; out.join(' ').length < goal; i++) out.push(words[i % words.length].toLowerCase());
    return t.match(/^\s*/)[0] + out.join(' ') + t.match(/\s*$/)[0];
  };
  const result = { viewport: `${root.clientWidth}x${innerHeight}`, alreadyThere: [...new Set(before.values())].slice(0, 8) };
  try {
    result.longer = await pass(() => texts.forEach((t) => { t.n.data = lengthen(t.was); }), restore);
    result.unbreakable = await pass(() => texts.forEach((t) => {
      if (t.e.closest('h1, h2, h3')) t.n.data = t.was.replace(/\S+(\s*)$/, 'Terminvereinbarungen$1');
      else if (t.e.closest('td, dd, [data-field]')) t.n.data = 'bartholomew.fitzgerald@northwind-holdings.example.com';
    }), restore);
    const wide = document.createElement('style');
    wide.textContent = 'body * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }';
    result.spacing = await pass(() => document.head.append(wide), () => wide.remove());
    const dir = root.getAttribute('dir');
    result.mirrored = await pass(() => root.setAttribute('dir', 'rtl'), () => (dir === null ? root.removeAttribute('dir') : root.setAttribute('dir', dir)));
  } finally {
    restore();
    calm.remove();
  }
  return result;
})();

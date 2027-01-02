/* Checks the text of a page or an app screen: sizes, steps between them, weights, line height,
 * and what happens when the reader asks for larger text.
 *
 *   paste into the console, or evaluate the file, and await the result
 *   => { sizes, fail, warn, large }
 *
 * `large` is measured with the root text size doubled, and then with the wider letter, word and
 * line spacing of WCAG 1.4.12. Everything is put back afterwards. It finds cut text and text that
 * did not grow. Doubling the root stands for the reader's own text size setting in the browser, which
 * sizes in px ignore. A headline in rem that is held back by the width of the screen may grow less, as
 * long as it stays at least as large as doubled reading text (32px). Browser zoom is another thing: it enlarges px too, and acts like a narrower
 * window, so check it by running audit_page.js at half the width. It does not judge contrast (audit_page.js) or look at the page for you.
 */
(async () => {
  const root = document.documentElement, fail = [], warn = [], large = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (!e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true })); };
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ').replace(/\s+/g, ' ').trim();
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} "${(own(e) || e.value || '').slice(0, 32)}"`;
  const list = () => [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script, style, svg, canvas, [aria-hidden=true]') && (own(e) || (e.matches('input, textarea, select') && !/range|checkbox|radio|hidden/.test(e.type))) && parseFloat(getComputedStyle(e).fontSize) >= 1 && shown(e));
  const px = (e) => parseFloat(getComputedStyle(e).fontSize);
  const els = list(), sizes = {}, weights = new Set();
  for (const e of els) { const s = Math.round(px(e) * 10) / 10; (sizes[s] ||= []).push(e); weights.add(getComputedStyle(e).fontWeight); }
  const steps = Object.keys(sizes).map(Number).sort((a, b) => a - b);
  steps.forEach((s, i) => { if (i && s / steps[i - 1] < 1.12) fail.push(`${steps[i - 1]}px and ${s}px are too close to tell apart: ${name(sizes[s][0])}`); });
  if (steps[0] < 12) fail.push(`Smallest text is ${steps[0]}px: ${sizes[steps[0]].slice(0, 3).map(name).join('; ')}`);
  if (weights.size > 3) warn.push(`${weights.size} weights: ${[...weights].sort().join(', ')}`);
  for (const e of els) {
    const c = getComputedStyle(e), s = px(e), t = own(e), lh = parseFloat(c.lineHeight) / s, lines = Math.round((e.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom)) / parseFloat(c.lineHeight));
    if (t.length > 60 && lines > 1 && s < 24 && lh < 1.35) warn.push(`Lines too tight to read (${lh.toFixed(2)}): ${name(e)}`);
    if (t.length > 160 && lines > 1 && t.length / lines > 80) warn.push(`About ${Math.round(t.length / lines)} letters a line: ${name(e)}`);
    if (t.length > 20 && c.textTransform === 'uppercase') warn.push(`A long label in capitals: ${name(e)}`);
    if (t.length > 30 && s < 13 && lines > 2) warn.push(`Sentences at ${s}px: ${name(e)}`);
  }
  const written = (e) => { if (e.matches('input, textarea, select')) return [e.getBoundingClientRect()]; const r = document.createRange(); return [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).flatMap((n) => { r.selectNodeContents(n); return [...r.getClientRects()]; }); };
  const cutBy = (e) => {                                       // the box that cuts this text, or null
    const c = getComputedStyle(e), lines = written(e), slack = px(e) * .3;
    if ((/hidden|clip/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1) || (/hidden|clip/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 2)) return e;
    for (let p = e; p && p !== root;) {                       // then the boxes around it. What is placed absolutely is only cut by the box it is placed in
      const s = getComputedStyle(p), b = p.getBoundingClientRect();
      if (p !== e) {
        if (/auto|scroll/.test(s.overflowX + s.overflowY)) return null;
        if (/hidden|clip/.test(s.overflowX) && lines.some((r) => r.right > b.right + 2 || r.left < b.left - 2)) return p;
        if (/hidden|clip/.test(s.overflowY) && lines.some((r) => r.bottom > b.bottom + slack || r.top < b.top - slack)) return p;
      }
      p = s.position === 'fixed' ? null : s.position === 'absolute' ? p.offsetParent : p.parentElement;
    }
    return null;
  };
  const cut = () => new Map(list().map((e) => [e, cutBy(e)]).filter(([, box]) => box));
  const tell = (title) => {                                    // one line for each box, however much text it cuts
    const by = new Map(); for (const [e, box] of cut()) if (!before.has(e)) by.set(box, [...(by.get(box) || []), e]);
    for (const [box, l] of by) large.push(`${title}: ${l.slice(0, 4).map(name).join('; ')}${l.length > 4 ? `; and ${l.length - 4} more` : ''}${l.includes(box) ? '' : ` (by ${box.tagName.toLowerCase()}${box.id ? '#' + box.id : box.classList[0] ? '.' + box.classList[0] : ''})`}`);
  };
  const before = cut(), was = new Map(els.map((e) => [e, px(e)])), old = root.style.fontSize, base = parseFloat(getComputedStyle(root).fontSize);
  const wide = root.scrollWidth - root.clientWidth;
  const st = document.createElement('style'); st.textContent = '* { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important; }';
  // The real setting also doubles the em and rem in media queries, which the root size does not reach, so they are doubled here
  const medias = [], widen = (rules) => { for (const q of rules) { if (q.media && /[\d.]r?em\b/.test(q.media.mediaText)) medias.push([q.media, q.media.mediaText]); if (q.cssRules) widen(q.cssRules); } };
  for (const sheet of document.styleSheets) try { widen([{ media: sheet.media }, ...sheet.cssRules]); } catch {}   // a sheet from another site cannot be read
  const narrow = () => { for (const [m, t] of medias) m.mediaText = t; };
  try {
    root.style.fontSize = base / 2 + 'px';                     // what shrinks with the root is in rem, even if a limit such as min(3rem, 16vw) stops it growing
    const tied = new Set(els.filter((e) => px(e) < was.get(e) * .99));
    for (const [m, t] of medias) m.mediaText = t.replace(/([\d.]+)(?=r?em\b)/g, (n) => n * 2);
    root.style.fontSize = base * 2 + 'px'; await wait(500);
    const stuck = els.filter((e) => e.isConnected && shown(e) && px(e) < was.get(e) * 1.2 && !(px(e) >= 32 && (tied.has(e) || px(e) > was.get(e) * 1.01)));
    if (stuck.length) large.push(`Ignores the reader's own text size setting, though browser zoom still works. Use rem (${stuck.length}): ${stuck.slice(0, 4).map(name).join('; ')}`);
    tell('Cut at 200% text');
    if (root.scrollWidth - root.clientWidth > Math.max(1, wide)) large.push(`Sideways scroll at 200% text: ${root.scrollWidth - root.clientWidth}px`);
    root.style.fontSize = old; narrow();
    document.head.append(st); await wait(400);
    tell('Cut with wider spacing');
  } finally { root.style.fontSize = old; narrow(); st.remove(); }       // whatever happens, the page gets its own sizes back
  await wait(200);
  return { sizes: Object.fromEntries(steps.map((s) => [s + 'px', sizes[s].length])), fail, warn, large };
})();

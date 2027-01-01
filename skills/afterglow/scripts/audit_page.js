/*
 * Measures the parts of a page that are easy to get wrong and hard to see in code.
 * It changes nothing on the page and sends nothing anywhere.
 *
 * How to run (reload after resizing and stay at the top of the page, then run at 1440x900, 800x900 and 375x812):
 *   Browser tool:  pass this whole file as the code to evaluate in the page.
 *   Playwright:    await page.evaluate(fs.readFileSync('audit_page.js', 'utf8'))
 *   By hand:       paste into the DevTools console.
 *
 * Returns a promise of { viewport, fail[], warn[], info{} }. "fail" should be fixed. "warn" needs a decision.
 * A clean result means nothing measurable is broken. It does not mean the page is good.
 */
(async () => {
  const fail = [], warn = [], info = {};
  // A page that is open but not being drawn gives false results for anything that moves
  const drawn = await Promise.race([new Promise((r) => requestAnimationFrame(() => r(true))), new Promise((r) => setTimeout(() => r(false), 600))]);
  const timed = drawn && !window.framesDriven;
  if (!drawn) warn.push('The browser is not drawing this page (no animation frames), so loading time and anything scroll-driven is unreliable here. Run drive_frames.js first');
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const phone = vw < 600;
  const all = [...document.body.querySelectorAll('*')];

  const name = (el) => {
    const text = (el.getAttribute('aria-label') || el.innerText || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '';
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : cls}${text ? ` "${text}"` : ''}`;
  };
  const seen = (e) => {                                          // checkVisibility, and the same by hand in a browser without it
    if (e.checkVisibility) return e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    if (getComputedStyle(e).visibility !== 'visible') return false;
    for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).opacity === '0') return false;
    return true;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && seen(el);
  };
  const list = (items, n = 8) => items.slice(0, n).join('; ') + (items.length > n ? `; and ${items.length - n} more` : '');

  // Any CSS colour (including oklch and color-mix) to [r, g, b, a].
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const rgba = (c) => {
    if (!cache.has(c)) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      cache.set(c, [d[0], d[1], d[2], d[3] / 255]);
    }
    return cache.get(c);
  };
  const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const backdrop = [...document.querySelectorAll('canvas, video, img')].find((m) => {
    const r = m.getBoundingClientRect();
    return r.width >= vw * .9 && r.height >= vh * .9 && (m.closest('[style*="fixed"]') || [m, m.parentElement].some((x) => getComputedStyle(x).position === 'fixed'));
  });
  // Solid colour behind an element, or null when an image or gradient makes it unknowable from styles.
  const behind = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none') return null;
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] === 1) break;
      // Nothing opaque before <body>: a fixed canvas, image or video may be what is really behind the text
      if (n === document.body || n === document.documentElement) break;
      if (backdrop && n.parentElement === document.body && !n.contains(backdrop)) return null;
    }
    return layers.reverse().reduce((b, f) => over(f, b), [255, 255, 255, 1]);
  };

  // Structure: how many sizes and corners are in use, and whether headings share an edge
  const tally = (els, f) => els.reduce((o, e) => { const k = f(e); if (k) o[k] = (o[k] || 0) + 1; return o; }, {});
  const shown = all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; });
  const sizes = tally(shown.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())), (e) => Math.round(parseFloat(getComputedStyle(e).fontSize)) + 'px');
  const corners = tally(shown, (e) => { const s = getComputedStyle(e).borderTopLeftRadius; return s === '0px' ? '' : s.includes('%') || parseFloat(s) >= 99 ? 'round' : parseFloat(s) < 3 ? '' : Math.round(parseFloat(s)) + 'px'; });
  info.textSizes = sizes;
  info.corners = corners;
  info.headingEdges = tally([...document.querySelectorAll('h1, h2')].filter((e) => e.getBoundingClientRect().width > 1), (e) => Math.round(e.getBoundingClientRect().left) + 'px');
  if (Object.keys(sizes).length > 9) warn.push(`${Object.keys(sizes).length} text sizes in use, aim for 6 to 8: ${Object.keys(sizes).join(', ')}`);
  if (Object.keys(corners).length > 8) warn.push(`${Object.keys(corners).length} corner radii in use, aim for 4 to 6 plus round: ${Object.keys(corners).join(', ')}`);

  // Sideways scroll
  if (document.documentElement.scrollWidth > vw + 1) {
    const culprits = all.filter((e) => visible(e) && e.getBoundingClientRect().right > vw + 1).map(name);
    fail.push(`Page scrolls sideways (${document.documentElement.scrollWidth}px wide in ${vw}px). Past the edge: ${list(culprits, 5)}`);
  }

  // An app screen that fills the window and never scrolls is judged as a tool: a small title, and targets sized for a mouse
  // A page that an open dialog or menu has stopped from scrolling still has its long content, clipped or held in place
  const both = [document.documentElement, document.body];
  const app = both.some((e) => getComputedStyle(e).overflowY === 'hidden') && both.every((e) => e.scrollHeight <= vh + 1 && e.getBoundingClientRect().height <= vh + 1);
  info.kind = app ? 'app screen' : 'page';

  // Headline
  const h1s = [...document.querySelectorAll('h1')].filter(visible);
  const bodySize = parseFloat(getComputedStyle(document.querySelector('main p, p') || document.body).fontSize);
  if (h1s.length !== 1) fail.push(`Expected one visible h1, found ${h1s.length}`);
  if (h1s[0]) {
    const size = parseFloat(getComputedStyle(h1s[0]).fontSize);
    const bottom = h1s[0].getBoundingClientRect().bottom + scrollY;
    info.headline = { text: h1s[0].innerText.replace(/\s+/g, ' '), px: Math.round(size), timesBody: +(size / bodySize).toFixed(1) };
    if (!app && size / bodySize < (phone ? 2 : 2.5)) warn.push(`Headline is only ${(size / bodySize).toFixed(1)}x body size`);
    if (bottom > vh) fail.push(`Headline ends at ${Math.round(bottom)}px, below the ${vh}px first screen`);
  }

  // Primary action
  const ctas = [...document.querySelectorAll('[data-cta="primary"]')].filter(visible);
  if (!ctas.length) warn.push('No visible element marked data-cta="primary", so the main action was not checked');
  else {
    const first = ctas.reduce((a, b) => a.getBoundingClientRect().top <= b.getBoundingClientRect().top ? a : b);
    const r = first.getBoundingClientRect();
    info.primaryAction = { label: name(first), bottom: Math.round(r.bottom + scrollY), firstScreen: vh };
    if (r.bottom + scrollY > vh) fail.push(`Primary action ends at ${Math.round(r.bottom + scrollY)}px, below the ${vh}px first screen`);
    const bg = getComputedStyle(first).backgroundColor;
    if (rgba(bg)[3] > 0) {
      const reused = all.filter((e) => visible(e) && !e.closest('[data-cta="primary"]') &&
        [getComputedStyle(e).backgroundColor, getComputedStyle(e).fill].some((c) => c === bg)).map(name);
      if (reused.length) warn.push(`Action colour also fills: ${list(reused, 5)}`);
    } else warn.push('Primary action has no solid fill, so check by eye that it stands out');
  }

  // Text contrast
  const low = [], unknown = new Set();
  for (const el of all) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !visible(el)) continue;
    if (el.closest('[aria-hidden="true"], :disabled, script, style')) continue;
    const s = getComputedStyle(el), bg = behind(el);
    if (parseFloat(s.fontSize) < 1) continue;
    if (!bg) { unknown.add(name(el)); continue; }
    const size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
    const colour = rgba(el.namespaceURI.endsWith('svg') ? s.fill : s.color);
    const c = ratio(over(colour, bg), bg);
    if (c < (large ? 3 : 4.5)) low.push(`${name(el)} ${c.toFixed(2)}:1`);
  }
  if (low.length) fail.push(`Low text contrast: ${list(low)}`);
  if (unknown.size) warn.push(`Text over an image or gradient, check contrast by eye: ${list([...unknown], 5)}`);

  // Touch targets (links inside a sentence are exempt, a wrapping label counts as the target)
  // An absolutely placed ::before or ::after that reaches past its control counts as part of the target
  const reach = (e) => { const r = e.getBoundingClientRect(); let { width, height } = r; for (const p of ['::before', '::after']) { const s = getComputedStyle(e, p); if (s.content !== 'none' && s.position === 'absolute' && s.pointerEvents !== 'none') { width = Math.max(width, parseFloat(s.width) || 0); height = Math.max(height, parseFloat(s.height) || 0); } } return { width, height }; };
  const least = phone ? 44 : app ? 24 : 32;
  const small = [...document.querySelectorAll('a[href], button, select, textarea, summary, input:not([type=hidden]), [role=button], [tabindex="0"]')]
    .filter((e) => visible(e) && !(e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.closest('p, li, dd, small')))
    .map((e) => [e, reach(e.closest('label') || e)])
    .filter(([, r]) => Math.min(r.height, r.width) < least - .5)
    .map(([e, r]) => `${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  if (small.length) (phone ? fail : warn).push(`Targets under ${least}px: ${list(small)}`);

  // Forms
  for (const el of document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea')) {
    if (!el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')) fail.push(`No label: ${name(el)}`);
    if (['email', 'tel', 'password'].includes(el.type) && !el.autocomplete) warn.push(`No autocomplete: ${name(el)}`);
    if (phone && !['range', 'checkbox', 'radio'].includes(el.type) && parseFloat(getComputedStyle(el).fontSize) < 16) fail.push(`Input text under 16px makes iOS zoom: ${name(el)}`);
  }
  const nameless = [...document.querySelectorAll('button, a[href]')].filter((e) => visible(e) &&
    !(e.innerText.trim() || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title || e.querySelector('img[alt]:not([alt=""]), svg title')));
  if (nameless.length) fail.push(`Buttons or links with no name: ${list(nameless.map(name))}`);

  // Images
  for (const img of document.images) {
    if (!img.hasAttribute('alt')) fail.push(`No alt attribute: ${img.src.slice(-50)}`);
    if (img.complete && !img.naturalWidth) fail.push(`Broken image: ${img.src.slice(-50)}`);
    if (!(img.getAttribute('width') && img.getAttribute('height')) && getComputedStyle(img).aspectRatio === 'auto') warn.push(`No dimensions, may shift layout: ${img.src.slice(-50)}`);
  }

  // Loading: picture sizes, what shifted and how long the main content took. One machine's figures, so a guide only
  // Twice the shown width is right for a plain <img> on any screen, since one file serves them all. With srcset, naturalWidth is already corrected
  const heavy = [...document.images].filter((i) => visible(i) && !/\.svg|^data:image\/svg/.test(i.currentSrc) && i.naturalWidth > 400 && i.naturalWidth > i.getBoundingClientRect().width * 2.3);
  if (heavy.length) warn.push(`Pictures much larger than shown: ${list(heavy.map((i) => `${i.currentSrc.slice(-40)} ${i.naturalWidth}px for ${Math.round(i.getBoundingClientRect().width)}px`), 4)}`);
  const late = [...document.images].filter((i) => i.loading === 'lazy' && visible(i) && i.getBoundingClientRect().top + scrollY < vh * .8 && i.getBoundingClientRect().width > vw * .4);
  if (late.length) warn.push(`First-screen picture is set to load late: ${list(late.map(name), 3)}`);
  const entries = (type) => { try { const o = new PerformanceObserver(() => {}); o.observe({ type, buffered: true }); const got = o.takeRecords(); o.disconnect(); return got; } catch { return []; } };
  const shift = entries('layout-shift').filter((e) => !e.hadRecentInput), lcp = entries('largest-contentful-paint').pop();
  // Counted as browsers do: shifts less than a second apart form a group of five seconds at most, and the worst group is the score
  let moved = 0, group = 0, first = 0, last = -Infinity;
  for (const e of shift) { if (e.startTime - last < 1000 && e.startTime - first < 5000) group += e.value; else { group = e.value; first = e.startTime; } last = e.startTime; moved = Math.max(moved, group); }
  const files = performance.getEntriesByType('resource');
  info.loading = {
    mainContentMs: !timed ? 'not measurable here' : lcp ? Math.round(lcp.startTime) : 'not reported',
    layoutShift: +moved.toFixed(3),
    requests: files.length,
    knownKB: Math.round(files.reduce((n, f) => n + (f.encodedBodySize || 0), 0) / 1024),
    sizeHidden: files.filter((f) => !f.encodedBodySize).length,
  };
  if (info.loading.layoutShift > .1) warn.push(`Layout shifted by ${info.loading.layoutShift} without the visitor doing anything (aim for under 0.1)`);
  if (timed && lcp && lcp.startTime > 2500) warn.push(`Main content took ${(lcp.startTime / 1000).toFixed(1)}s to appear here (aim for under 2.5s)`);
  if (info.loading.knownKB > 1500) warn.push(`At least ${info.loading.knownKB}KB downloaded (aim for under 1500)`);

  // Hidden content, usually a scroll reveal that depends on a script
  const hidden = all.filter((e) => getComputedStyle(e).opacity === '0' && e.innerText?.trim().length > 20 && !e.closest('[aria-hidden="true"], [inert], dialog')).map(name);
  if (hidden.length) warn.push(`Text sitting at opacity 0: ${list(hidden, 5)}`);

  // Line length, estimated from the average character width of each paragraph's own font
  const long = [...document.querySelectorAll('p, li, dd')].filter((e) => visible(e) && e.innerText.length > 140 && !e.querySelector('p, li, dd')).map((e) => {
    const s = getComputedStyle(e);
    ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const t = e.innerText;
    return [e, Math.round(e.clientWidth / (ctx.measureText(t).width / t.length))];
  }).filter(([, n]) => n > 80).map(([e, n]) => `${name(e)} about ${n} characters`);
  if (long.length) warn.push(`Lines too long to read easily: ${list(long, 4)}`);

  // Words
  const text = document.body.innerText;
  const cliches = text.match(/\b(unlock(ing)? (the|your)|supercharge|elevate your|seamless(ly)?|next[- ]gen(eration)?|revolutioni[sz]e|game[- ]chang(er|ing)|cutting[- ]edge|effortless(ly)?|fast[- ]paced world|take your \w+ to the next level)\b/gi);
  if (cliches) warn.push(`Stock phrases: ${[...new Set(cliches.map((c) => c.toLowerCase()))].join(', ')}`);
  // Habits of generated copy. Once is normal, and a pattern is the problem
  const heads = [...document.querySelectorAll('h1, h2, h3')].map((h) => h.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean);
  const habits = {
    clippedHeadings: heads.filter((h) => /^[^.!?]{2,40}[.!?]\s+[^.!?]{2,40}[.!?]?$/.test(h)),
    contrastFrames: text.match(/\b(?:it|this|that|we)(?:['\u2019](?:s|re)| is| are)?(?: not|n['\u2019]t) (?:just |only )?[^.\n]{2,40}, (?:it|but|we|this)\b|\bnot just\b|\bnot only\b/gi) || [],
    runsOfNo: text.match(/\bno [^.,\n]{2,24}[.,] no [^.,\n]{2,24}/gi) || [],
    virtueWords: text.match(/\b(honest(?:ly)?|genuine(?:ly)?|truly|thoughtful(?:ly)?|carefully|simply|intentional(?:ly)?)\b/gi) || [],
    dottedFacts: text.split('\n').filter((l) => (l.match(/ [\u00b7\u2022] /g) || []).length >= 2),
    typedArrows: [...document.querySelectorAll('a, button')].filter((e) => /[\u2192\u2197\u203a]\s*$/.test(e.textContent)).map((e) => e.textContent.trim().slice(0, 30)),
    longDashes: text.match(/\S+ ?\u2014 ?\S+/g) || [],
  };
  const allowed = { clippedHeadings: 1, contrastFrames: 1, runsOfNo: 1, virtueWords: 2, dottedFacts: 2, typedArrows: 0, longDashes: 3 };
  info.copyHabits = Object.fromEntries(Object.entries(habits).map(([k, v]) => [k, v.length]));
  for (const [k, v] of Object.entries(habits)) if (v.length > allowed[k]) warn.push(`Copy habit, ${k.replace(/[A-Z]/g, (c) => ' ' + c.toLowerCase())} x${v.length}: ${list([...new Set(v)], 3)}`);
  const stock = text.match(/\b(Jane|John) (Doe|Smith)\b|\bSarah J\.|\bAcme\b/g);
  if (stock) warn.push(`Stock names: ${[...new Set(stock)].join(', ')}`);
  const leftovers = text.match(/lorem ipsum|\[?proof needed\]?|\bTODO\b|\bTBD\b|your (company|logo) here/gi);
  if (leftovers) fail.push(`Placeholder text is visible: ${[...new Set(leftovers)].join(', ')}`);

  // Default-look signals. Each can be right, and a pile of them rarely is.
  const count = (test) => all.filter((e) => visible(e) && test(getComputedStyle(e), e)).length;
  info.lookSignals = {
    gradients: count((s) => s.backgroundImage.includes('gradient')),
    glass: count((s) => s.backdropFilter && s.backdropFilter !== 'none'),
    allCapsLabels: count((s, e) => s.textTransform === 'uppercase' && !e.children.length && e.textContent.trim()),
    roundedShadowBoxes: count((s) => s.boxShadow !== 'none' && parseFloat(s.borderRadius) >= 8),
    endlessAnimations: document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length,
  };
  if (info.lookSignals.allCapsLabels > 4) warn.push(`${info.lookSignals.allCapsLabels} all-caps labels`);
  const nav = document.querySelector('header nav, nav');
  const links = nav ? [...nav.querySelectorAll('a')].filter((a) => visible(a) && !a.matches('[data-cta]')).length : 0;
  if (links > 5) warn.push(`${links} links in the top navigation`);

  // Default controls. Hover, press, shadow and the rest of the finish are in feel_page.js
  const native = [...document.querySelectorAll('input[type=checkbox], input[type=radio], input[type=range], select')].filter((e) => visible(e) && getComputedStyle(e).appearance !== 'none');
  if (native.length) warn.push(`Browser default controls: ${list(native.map(name))}`);

  // Fonts that were asked for but are not in use
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
  const family = (el) => el && getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  info.fonts = { headline: family(h1s[0]), body: family(document.body), webFontsLoaded: [...loaded] };
  const failed = [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family);
  if (failed.length) fail.push(`Web font failed to load: ${[...new Set(failed)].join(', ')}`);

  if (!document.documentElement.lang) fail.push('No lang on <html>');
  if (!document.querySelector('meta[name=viewport]')) fail.push('No viewport meta tag');
  if (!document.querySelector('meta[name=description]')?.content) warn.push('No meta description');
  if (!document.querySelector('main')) warn.push('No <main> landmark');

  info.headingsInOrder = [...document.querySelectorAll('h1, h2')].filter(visible).map((h) => h.innerText.replace(/\s+/g, ' '));
  info.pageHeightInScreens = +(document.documentElement.scrollHeight / vh).toFixed(1);
  return { viewport: `${vw}x${vh}`, fail, warn, info };
})();

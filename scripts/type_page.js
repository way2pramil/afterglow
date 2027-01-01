/* Checks the text of a page or an app screen: sizes, steps between them, weights, line height,
 * and what happens when the reader asks for larger text.
 *
 *   paste into the console, or evaluate the file, and await the result
 *   => { sizes, fail, warn, large }
 *
 * `large` is measured with the root text size doubled, and then with the wider letter, word and
 * line spacing of WCAG 1.4.12. Everything is put back afterwards. It finds cut text and text that
 * did not grow. It does not judge contrast (audit_page.js) or look at the page for you.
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
  const cut = () => new Set(list().filter((e) => { const c = getComputedStyle(e); return (/hidden|clip/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1) || (/hidden|clip/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 2); }));
  const before = cut(), was = new Map(els.map((e) => [e, px(e)])), old = root.style.fontSize, base = parseFloat(getComputedStyle(root).fontSize);
  const wide = root.scrollWidth - root.clientWidth;
  root.style.fontSize = base * 2 + 'px'; await wait(500);
  const stuck = els.filter((e) => e.isConnected && shown(e) && px(e) < was.get(e) * 1.2);
  if (stuck.length) large.push(`Does not grow with the reader's text size (${stuck.length}): ${stuck.slice(0, 4).map(name).join('; ')}`);
  for (const e of cut()) if (!before.has(e)) large.push(`Cut at 200% text: ${name(e)}`);
  if (root.scrollWidth - root.clientWidth > Math.max(1, wide)) large.push(`Sideways scroll at 200% text: ${root.scrollWidth - root.clientWidth}px`);
  root.style.fontSize = old;
  const st = document.createElement('style'); st.textContent = '* { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important; }';
  document.head.append(st); await wait(400);
  for (const e of cut()) if (!before.has(e)) large.push(`Cut with wider spacing: ${name(e)}`);
  st.remove(); await wait(200);
  return { sizes: Object.fromEntries(steps.map((s) => [s + 'px', sizes[s].length])), fail, warn, large };
})();

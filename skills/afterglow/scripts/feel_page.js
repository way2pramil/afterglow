/*
 * Checks how a page feels: hover, press, slide, easing, corners, shadow, blur, contrast of controls,
 * padding, boxes inside boxes, subtitles, and icons beside links. The rules are in
 * references/feel.md, references/surfaces.md and references/structure.md.
 * It moves the keyboard focus for a moment and puts it back. It sends nothing anywhere.
 *
 * Run it like audit_page.js, once at a wide size and once at a phone size.
 * Returns a promise of { viewport, fail[], warn[], info{} }.
 * An exception that was decided on purpose: put data-feel-ok="the reason" on the element, and it is skipped.
 * It cannot judge whether a movement feels right. Use the page as well.
 */
(async () => {
  const fail = [], warn = [], info = {};
  const vw = document.documentElement.clientWidth, vh = innerHeight;
  const CONTROL = 'a[href], button, summary, select, textarea, input:not([type=hidden]), [role=button], [role=switch], [role=tab], [role=option], label:has(input)';
  const ok = (e) => !e.closest('[data-feel-ok]');
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); };
  const name = (e) => {
    const t = (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 32);
    const c = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '';
    return `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : c}${t ? ` "${t}"` : ''}`;
  };
  const list = (items, n = 6) => { const u = [...new Set(items)]; return u.slice(0, n).join('; ') + (u.length > n ? `; and ${u.length - n} more` : ''); };
  const say = (to, title, items, n) => { if (items.length) to.push(`${title}: ${list(items, n)}`); };
  const num = (v) => parseFloat(v) || 0;
  const split = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim());
  const els = [...document.body.querySelectorAll('*')].filter((e) => !(e instanceof SVGElement && e.tagName !== 'svg') && !e.matches('script, style, noscript, template') && ok(e));
  const shown = els.filter(visible), css = new Map(shown.map((e) => [e, getComputedStyle(e)]));
  const controls = shown.filter((e) => e.matches(CONTROL) && !e.matches(':disabled, [aria-disabled=true]'));

  // Colour helpers
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const memo = new Map();
  const rgba = (c) => { if (!memo.has(c)) { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; memo.set(c, [d[0], d[1], d[2], d[3] / 255]); } return memo.get(c); };
  const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = (c) => { const [r, g, b] = c.map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const fillOf = (e) => { const s = getComputedStyle(e), c = rgba(s.backgroundColor); if (c[3] > .5) return c; const g = s.backgroundImage.match(/(?:rgba?|oklch|oklab|lab|lch|color)\([^)]*\)/); return g ? rgba(g[0]) : null; };
  const near = (a, b) => [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) < 24);
  const behind = (e) => { const l = []; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none') return null; const c = rgba(s.backgroundColor); if (c[3]) l.push(c); if (c[3] === 1) break; } return l.reverse().reduce((b, f) => over(f, b), [255, 255, 255, 1]); };
  const shadows = (s) => s.boxShadow === 'none' ? [] : split(s.boxShadow).map((t) => {
    const colour = (t.match(/^[a-z]+\([^)]*\)|^#\w+|^[a-z]+/i) || ['#000'])[0], [x = 0, y = 0, blur = 0, spread = 0] = (t.replace(colour, '').match(/-?[\d.]+px/g) || []).map(parseFloat);
    return { colour: rgba(colour), x, y, blur, spread, inset: /\binset\b/.test(t) };
  }).filter((l) => l.colour[3] > 0);

  /* Movement, read from the computed styles */
  const curve = (t) => {                                        // how fast it sets off: under 1 is a slow start
    if (t === 'linear') return 'linear';
    const m = t.match(/cubic-bezier\(([^)]*)\)/);
    const [x1, y1, x2, y2] = m ? m[1].split(',').map(Number) : { ease: [.25, .1, .25, 1], 'ease-in': [.42, 0, 1, 1], 'ease-out': [0, 0, .58, 1], 'ease-in-out': [.42, 0, .58, 1] }[t] || [0, 1, 0, 1];
    return (x1 ? y1 / x1 : y1 ? 9 : y2 / (x2 || 1)) < .95 ? 'slow' : 'good';
  };
  const arrives = (t) => {                                      // share of the time needed to get nine tenths of the way
    if (t.startsWith('linear(')) { const v = t.slice(7, -1).split(',').map((x) => parseFloat(x)), i = v.findIndex((x) => x >= .9); return i < 1 ? .9 : (i - 1 + (.9 - v[i - 1]) / (v[i] - v[i - 1])) / (v.length - 1); }
    const m = t.match(/cubic-bezier\(([^)]*)\)/), [x1, y1, x2, y2] = m ? m[1].split(',').map(Number) : t === 'ease' ? [.25, .1, .25, 1] : t === 'ease-out' ? [0, 0, .58, 1] : t === 'ease-in' ? [.42, 0, 1, 1] : t === 'ease-in-out' ? [.42, 0, .58, 1] : [0, 0, 1, 1];
    const at = (a, b, k) => 3 * a * k * (1 - k) ** 2 + 3 * b * k * k * (1 - k) + k ** 3;
    for (let k = 0; k <= 1; k += .005) if (at(y1, y2, k) >= .9) return at(x1, x2, k);
    return 1;
  };
  const COLOUR = /colou?r|opacity|shadow|fill|stroke|filter|visibility|background/;
  const everything = [], slow = [], flat = [], sluggish = [], long = [], layout = [];
  for (const e of shown) for (const part of ['', '::before', '::after']) {
    const s = part ? getComputedStyle(e, part) : css.get(e);
    if (part && (s.content === 'none' || s.content === 'normal')) continue;
    const label = name(e) + part, d = split(s.transitionDuration), t = split(s.transitionTimingFunction);
    split(s.transitionProperty).forEach((p, i) => {
      const ms = num(d[i % d.length]) * (/[\d.]ms$/.test(d[i % d.length]) ? 1 : 1000);
      if (ms < 20) return;
      if (p === 'all') everything.push(label);
      const k = curve(t[i % t.length]);
      if (k === 'slow' && !/visibility|display/.test(p)) slow.push(`${label} ${p} ${t[i % t.length]}`);
      if (k === 'linear' && !COLOUR.test(p) && ms > 80) flat.push(`${label} ${p}`);
      const r = e.getBoundingClientRect(), t90 = ms * arrives(t[i % t.length]);
      if (t90 > 215 && r.width * r.height < vw * vh * .4 && !/visibility|display/.test(p)) sluggish.push(`${label} ${p} ${Math.round(t90)}ms`);
      if (ms > 1000) long.push(`${label} ${p} ${ms}ms`);
      if (/^(width|height|top|left|right|bottom|margin.*|padding.*|inset.*|font-.*|letter-spacing)$/.test(p) && !(/absolute|fixed/.test(s.position) && num(s.width) <= 64)) layout.push(`${label} ${p}`);
    });
  }
  say(fail, 'transition: all. Name the properties', everything);
  say(fail, 'Starts slowly (ease, ease-in or ease-in-out). Use a curve that eases out', slow);
  say(warn, 'Moves at a constant speed', flat);
  say(warn, 'Takes more than 200ms to get nine tenths of the way, feels slow', sluggish);
  say(warn, 'Takes more than a second', long);
  say(warn, 'Animates layout, use transform or clip-path', layout);

  /* Hover and press, read from the stylesheets */
  const rules = []; let unread = 0;
  const walk = (rs, media) => { for (const r of rs) { const m = r.media ? media + ' ' + r.conditionText : media; if (r.selectorText) rules.push({ sel: r.selectorText, style: r.style, media: m, text: r.cssText }); if (r.cssRules) walk(r.cssRules, m); if (r.media && /reduced-motion/.test(r.conditionText)) info.reducedMotion = true; } };
  for (const s of document.styleSheets) { try { walk(s.cssRules, s.media.mediaText || ''); } catch { unread++; } }
  if (unread) info.styleSheetsNotReadable = unread;
  const parts = (r, state) => split(r.sel).filter((q) => q.replace(/:not\([^)]*\)/g, '').includes(state));
  const base = (q, state) => q.split(state)[0].replace(/[\s>+~]+$/, '') || '*';
  const hits = (e, q) => { try { return e.matches(q) || !!e.closest('label')?.matches(q); } catch { return false; } };
  const stuck = [], runaway = [], faded = [], presses = new Map(), styled = { ':hover': [], ':active': [] };
  for (const r of rules) {
    for (const q of parts(r, ':hover')) {
      styled[':hover'].push(base(q, ':hover'));
      if (!/hover\s*:\s*hover|\(hover\)/.test(r.media)) stuck.push(q);
      const own = /:hover[^\s>+~]*$/.test(q.replace(/:(not|has)\((?:[^()]|\([^)]*\))*\)/g, '')), on = own && controls.find((e) => hits(e, base(q, ':hover')));
      if (on) {
        const t = r.style.transform + ' ' + r.style.translate;
        if (/translate|px|%|em/.test(t) || r.style.top || r.style.margin || r.style.marginTop || r.style.fontWeight || r.style.borderWidth) runaway.push(q);
        if (r.style.opacity && +r.style.opacity < 1) faded.push(q);
      }
    }
    for (const q of parts(r, ':active')) {
      const b = base(q, ':active'); styled[':active'].push(b);
      const t = `${r.style.transform} ${r.style.translate && 'translate'} ${r.style.scale && 'scale'}`, kind = /translate/.test(t) ? 'sinks' : /scale/.test(t) ? 'shrinks' : '';
      if (kind && controls.some((e) => e.matches('button, a, [role=button], summary') && hits(e, b))) presses.set(kind, [...(presses.get(kind) || []), q]);
    }
  }
  if (rules.length) {
    const has = (state) => (e) => styled[state].some((q) => hits(e, q)) || [...e.querySelectorAll('input, button')].some((c) => styled[state].some((q) => hits(c, q)));
    say(fail, 'Hover outside @media (hover: hover), stays on after a tap', stuck);
    say(fail, 'Hover moves the control away from under the pointer', runaway);
    say(warn, 'Hover fades the control', faded);
    say(warn, 'No hover style', controls.filter((e) => !e.matches('label, [aria-current=true], [aria-current=page], [aria-pressed=true], [aria-selected=true]') && !has(':hover')(e)).map(name));
    say(warn, 'No pressed style', controls.filter((e) => e.matches('button, [role=button], [data-cta], summary') && !has(':active')(e)).map(name));
    if (presses.size > 1) warn.push(`Two kinds of press on one page. Sinks: ${list(presses.get('sinks'), 3)}. Shrinks: ${list(presses.get('shrinks'), 3)}`);
    if (!info.reducedMotion) fail.push('No rule for prefers-reduced-motion');
  }
  say(warn, 'No touch-action: manipulation, so a double tap may zoom', controls.filter((e) => e.matches('button, [role=button], [data-cta]') && css.get(e).touchAction === 'auto').map(name), 3);

  // Focus: visible, and strong enough against the ground
  const before = document.activeElement, noRing = [], weakRing = []; let focusWorked = false;
  const still = Object.assign(document.createElement('style'), { textContent: '*, ::before, ::after { transition: none !important }' });
  document.head.append(still);
  for (const e of controls.filter((c) => c.matches('a, button, input, select, textarea, summary, [tabindex]')).slice(0, 80)) {
    const near = [e, e.closest('label'), e.nextElementSibling].filter(Boolean), was = near.map((n) => getComputedStyle(n).boxShadow + getComputedStyle(n).borderColor);
    e.focus({ preventScroll: true, focusVisible: true });
    if (!e.matches(':focus-visible')) continue;
    focusWorked = true;
    const ring = near.map((n) => getComputedStyle(n)).find((s) => s.outlineStyle !== 'none' && num(s.outlineWidth) >= 1.5 && s.outlineStyle !== 'auto');
    if (ring) { const b = e.parentElement && behind(e.parentElement), c = rgba(ring.outlineColor); if (b && ratio(over(c, b), b) < 3) weakRing.push(`${name(e)} ${ratio(over(c, b), b).toFixed(1)}:1`); }
    else if (near.every((n, i) => getComputedStyle(n).boxShadow + getComputedStyle(n).borderColor === was[i]) && getComputedStyle(e).outlineStyle !== 'auto') noRing.push(name(e));
  }
  document.activeElement?.blur?.(); before?.focus?.({ preventScroll: true }); still.remove();
  if (!focusWorked) { info.focus = 'could not be checked here, tab through by hand'; if (rules.length && !rules.some((r) => r.sel.includes(':focus'))) fail.push('No focus style anywhere in the stylesheets'); }
  say(fail, 'No visible focus', noRing);
  say(warn, 'Focus ring under 3:1 against the ground', weakRing);

  /* Links, icons and subtitles */
  const ARROW = /[\u2190-\u21ff\u27a1\u203a\u00bb\u2794\u279c]/;
  const beside = shown.filter((e) => e.matches('a[href], button') && e.innerText.trim() && !e.matches('[aria-expanded], [aria-pressed], [aria-selected], [aria-checked], [aria-haspopup], [role=tab], [role=radio], [class*=logo], [class*=brand], [rel=home]')).filter((e) => {
    if (['::before', '::after'].some((p) => ARROW.test(getComputedStyle(e, p).content))) return true;
    if (/^\s*[\u2190-\u21ff\u203a\u00bb]|[\u2190-\u21ff\u27a1\u203a\u00bb]\s*$/.test(e.textContent)) return true;
    return [...e.querySelectorAll('svg, img, i:empty')].some((i) => { const r = i.getBoundingClientRect(); return visible(i) && r.width <= 28 && r.height <= 28 && r.width > 5; });
  }).map(name);
  say(fail, 'Icon or arrow beside the words of a link or button', beside);
  say(warn, 'Icon beside a heading', shown.filter((e) => e.matches('h1, h2, h3') && !e.closest(CONTROL) && !e.querySelector('[aria-haspopup], [aria-expanded]') && [...e.querySelectorAll('svg, img'), e.previousElementSibling].some((i) => i && i.matches('svg, img') && visible(i) && i.getBoundingClientRect().width <= 32 && Math.abs(i.getBoundingClientRect().top - e.getBoundingClientRect().top) < 24)).map(name));
  say(warn, 'Label or pill above a heading, keep it only if it tells something the heading does not', shown.filter((e) => { const b = e.matches('h1, h2') && e.previousElementSibling, t = b && (b.innerText || '').trim(); return t && t.length < 40 && visible(b) && !b.matches('h1, h2, h3, nav, form, ' + CONTROL) && b.getBoundingClientRect().bottom <= e.getBoundingClientRect().top + 4; }).map(name));

  /* One filled button at a time. Scroll to each section and run again to check a fixed header */
  const main = controls.filter((e) => e.matches('[data-cta], [class*=cta], [class*=btn], [class*=button], button') && fillOf(e) && e.getBoundingClientRect().width >= 64 && e.getBoundingClientRect().height >= 30);
  const lead = main.find((e) => e.matches('[data-cta=primary]')) || null, same = lead ? main.filter((e) => near(fillOf(e), fillOf(lead))) : [];
  const now = same.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; });
  if (now.length > 1) warn.push(`${now.length} filled main buttons on this screen: ${list(now.map(name))}`);

  /* Choices and fields */
  say(warn, 'Dropdown with two to four options, show them instead', controls.filter((e) => e.matches('select') && [...e.options].filter((o) => o.value && !o.disabled).length < 5).map(name));
  const fields = controls.filter((e) => e.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=button]), textarea'));
  say(fail, 'Placeholder used in place of a visible label', fields.filter((e) => e.placeholder && ![...(e.labels || [])].some((l) => visible(l) && l.innerText.trim() && l.getBoundingClientRect().width > 4 && getComputedStyle(l).clipPath === 'none')).map(name));
  say(warn, 'Field much wider than its answer', fields.filter((e) => e.getBoundingClientRect().width > 220 && !e.matches('textarea') && ((e.maxLength > 0 && e.maxLength <= 10) || e.type === 'number' || /postal-code|bday-(day|month|year)|one-time-code|cc-csc|cc-exp/.test(e.autocomplete))).map((e) => `${e.name || e.id} ${Math.round(e.getBoundingClientRect().width)}px`));

  /* Words repeated in every row, small capitals, and pure black or white grounds */
  const echo = [];
  for (const p of shown.filter((e) => e.matches('ul, ol, nav, [role=list], [class*=grid], [class*=list]') && e.children.length > 2 && e.children.length < 30)) {
    const t = [...p.children].filter(visible).map((c) => ((c.querySelector('h3, h4, b, strong, a, button') || c).innerText || '').trim().toLowerCase()).filter((x) => x && x.split(/\s+/).length > 1 && x.split(/\s+/).length < 6);
    if (t.length < 3 || t.length < p.children.length * .8) continue;
    const words = t.map((x) => new Set(x.match(/\p{L}{4,}/gu) || [])), all = [...words[0]].filter((w) => words.every((s) => s.has(w)));
    if (all.length) echo.push(`"${all[0]}" in ${t.length} rows of ${name(p)}`);
  }
  say(warn, 'Same word in every row, move it to the title', echo);
  say(warn, 'Small capitals without extra tracking', shown.filter((e) => css.get(e).textTransform === 'uppercase' && num(css.get(e).fontSize) <= 13 && num(css.get(e).letterSpacing) < num(css.get(e).fontSize) * .03 && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).map(name));
  say(warn, 'Large text without negative tracking', shown.filter((e) => e.matches('h1, h2') && num(css.get(e).fontSize) >= 32 && num(css.get(e).letterSpacing) >= 0).map(name));
  say(warn, 'Pure black or pure white as a full-width ground', [document.documentElement, document.body, ...shown.filter((e) => e.getBoundingClientRect().width >= vw * .98 && e.getBoundingClientRect().height > vh * .5)].filter((e) => { const c = rgba(getComputedStyle(e).backgroundColor); return c[3] === 1 && (c[0] + c[1] + c[2] === 0 || c[0] + c[1] + c[2] === 765); }).map((e) => name(e).split(' ')[0]));
  const heads = shown.filter((e) => e.matches('h2'));
  const under = heads.filter((h) => { for (let n = h; n && !n.matches('section, article, main, form'); n = n.parentElement) { const s = n.nextElementSibling; if (s) return s.matches('p') || (!s.matches('form, ul, ol, dl, table') && s.children.length < 3 && !!s.querySelector(':scope > p') && !s.querySelector('button, input, h3')); } return false; });
  info.subtitles = `${under.length} of ${heads.length} section headings`;
  if (under.length > Math.ceil(heads.length / 3)) warn.push(`Text under ${under.length} of ${heads.length} section headings, aim for one in three at most: ${list(under.map(name))}`);

  /* Surfaces */
  const box = new Map(shown.map((e) => [e, e.getBoundingClientRect()]));
  const fill = (e) => rgba(css.get(e).backgroundColor), edged = (s) => ['Top', 'Right', 'Bottom', 'Left'].every((k) => num(s[`border${k}Width`]) > 0 && rgba(s[`border${k}Color`])[3] > .02);
  const own = (e) => { const s = css.get(e); return !!s && (fill(e)[3] > .03 || s.backgroundImage !== 'none' || edged(s) || shadows(s).length > 0); };
  const lifted = (e) => shadows(css.get(e)).some((l) => !l.inset && (l.y > 0 || l.blur > 0));
  const big = (e) => { const r = box.get(e); return r.width >= 120 && r.height >= 64 && r.width < vw * .97 && !e.matches(CONTROL + ', svg, img, canvas, video, i, em, b, s, span, small'); };
  const surfaces = shown.filter((e) => big(e) && own(e)), inside = (e) => { let n = 0; for (let p = e.parentElement; p; p = p.parentElement) if (surfaces.includes(p)) n++; return n; };
  info.surfaces = surfaces.length;
  say(warn, 'Raised box inside a raised box, probably one surface', surfaces.filter((e) => lifted(e) && surfaces.some((p) => p !== e && p.contains(e) && lifted(p))).map(name));
  say(warn, 'More than two boxes deep', surfaces.filter((e) => inside(e) > 1).map(name));
  const rows = new Map();
  for (const e of surfaces) if (!e.querySelector(CONTROL) && !e.closest(CONTROL) && css.get(e).cursor !== 'pointer') rows.set(e.parentElement, [...(rows.get(e.parentElement) || []), e]);
  say(warn, 'Three or more boxes side by side that nobody can press or pick. One surface with lines, or none', [...rows.values()].filter((r) => r.length > 2).map((r) => `${r.length} x ${name(r[0])}`));

  // Corners that share a corner should share a centre
  const round = (e) => { const r = box.get(e); return Math.min(num(css.get(e).borderTopLeftRadius), r.height / 2, r.width / 2); };
  const crooked = [];
  for (const e of shown) {
    if (!own(e) || round(e) < 2) continue;
    let p = e.parentElement; while (p && css.has(p) && !(own(p) && round(p) >= 2)) p = p.parentElement;
    if (!p || !css.has(p)) continue;
    const a = box.get(e), b = box.get(p), dx = a.left - b.left, dy = a.top - b.top;
    if (dx < .5 || dy < .5 || dx > 24 || Math.abs(dx - dy) > 3 || round(e) >= a.height / 2 - 1) continue;
    const want = round(e) + (dx + dy) / 2;
    if (Math.abs(round(p) - want) > 2.5) crooked.push(`${name(e)} ${Math.round(round(e))} + gap ${Math.round((dx + dy) / 2)} in ${name(p).split(' ')[0]} ${Math.round(round(p))}`);
  }
  say(warn, 'Corners that do not nest (outer = inner + gap)', crooked);

  // Shadow
  const blurry = [], twice = [], black = [];
  for (const e of shown) {
    const s = css.get(e), out = shadows(s).filter((l) => !l.inset);
    if (out.length === 1 && out[0].blur >= 16) blurry.push(name(e));
    if (edged(s) && out.some((l) => !l.blur && !l.x && !l.y && l.spread > 0 && l.spread <= 2)) twice.push(name(e));
    if (out.some((l) => l.blur > 2 && l.colour[0] + l.colour[1] + l.colour[2] < 6 && l.colour[3] > .12) && !(behind(e.parentElement || e) || [0, 0, 0]).every((v) => v < 90)) black.push(name(e));
  }
  say(warn, 'One big blurry shadow, build it in layers', blurry);
  say(warn, 'Border and ring on the same edge', twice);
  say(warn, 'Pure black shadow on a light ground, tint it', black);

  // Padding
  const lopsided = [], tight = [];
  for (const e of shown) {
    const s = css.get(e), [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map((k) => num(s['padding' + k]));
    if (e.matches('button, [data-cta], [role=button]') && own(e) && !e.querySelector('svg, img, canvas, i') && (Math.abs(l - r) > 2 || Math.abs(t - b) > 4)) lopsided.push(`${name(e)} ${t} ${r} ${b} ${l}`);
    const gap = Math.max(num(s.rowGap), num(s.columnGap));
    if (surfaces.includes(e) && /grid|flex/.test(s.display) && gap && l && Math.min(t, l) < gap - 1) tight.push(`${name(e)} padding ${Math.min(t, l)}, gap ${gap}`);
  }
  say(warn, 'Uneven padding in a button', lopsided);
  say(warn, 'Panel padding smaller than the gap inside it', tight);

  // Blur
  const glass = shown.filter((e) => css.get(e).backdropFilter && /blur/.test(css.get(e).backdropFilter));
  const floats = (e) => { for (let p = e; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return true; return false; };
  say(warn, 'Blur with nothing moving behind it', glass.filter((e) => !floats(e) && !e.closest('dialog')).map(name));
  say(warn, 'Blur behind a solid fill does nothing', glass.filter((e) => fill(e)[3] > .97).map(name));
  const onScreen = glass.filter((e) => { const r = box.get(e); return r.bottom > 0 && r.top < vh; });
  if (onScreen.length > 2) warn.push(`${onScreen.length} blurred layers on one screen, aim for two at most`);
  say(warn, 'See-through bar without blur, text behind it will show', shown.filter((e) => /fixed|sticky/.test(css.get(e).position) && box.get(e).width > vw * .6 && box.get(e).height < 140 && !css.get(e).backdropFilter.includes('blur') && fill(e)[3] > .05 && fill(e)[3] < .97).map(name));
  say(warn, 'Blurred text', shown.filter((e) => /blur\((?!0px)/.test(css.get(e).filter) && e.innerText?.trim()).map(name));

  // Edges of fields
  say(warn, 'Field edge under 3:1, hard to see as a field', controls.filter((e) => e.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), select, textarea')).filter((e) => {
    const g = e.parentElement && behind(e.parentElement), s = css.get(e);
    if (!g) return false;
    const edge = [over(fill(e), g), ...(num(s.borderTopWidth) || num(s.borderBottomWidth) ? [over(rgba(s.borderBottomColor), g)] : []), ...shadows(s).filter((l) => l.spread && !l.blur).map((l) => over(l.colour, l.inset ? over(fill(e), g) : g))];
    return Math.max(...edge.map((c) => ratio(c, g))) < 3;
  }).map(name));

  return { viewport: `${vw}x${vh}`, fail, warn, info };
})();

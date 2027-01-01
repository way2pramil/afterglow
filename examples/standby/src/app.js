const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const round = (v, d = 1) => +(+v).toFixed(d), sec = (v) => `${round(v)}s`, lin = (v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const LINEAR = GELS.map(([, h]) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255)));
const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 43.75em)'), KEY = 'standby-show';
const RANGE = { lv: [0, 100], s: [8, 100], f: [0, 1], x: [-5.5, 5.5] };

/* ---- the show, and every step back ---- */
let ids = 0, S = give(SHOW()), cur = 4 + 3, L = 5, past = [], next = [], lastKey = null, bad = new Set([3]);
function give(s) { s.cues.forEach((c) => { c.id = ++ids; }); return s; }
let kept = null; try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable: start from the example */ }
if (kept && Array.isArray(kept.cues)) { S = give(kept); cur = Math.min(cur, S.cues.length - 1); setTimeout(() => { safe = 'Saved in this browser'; $('#saved span').textContent = safe; $('#saved').classList.add('ok'); }); }
const cue = () => S.cues[cur], before = () => S.cues[cur - 1];
const shot = () => JSON.stringify({ S, cur, L }), TICK = '<svg class="tick" viewBox="0 0 16 16" aria-hidden="true"><path pathLength="1" d="M3.500 8.500l3 3L12.500 5"/></svg>';
function edit(key, fn, what = 'change') { if (!key || key !== lastKey) { past.push({ s: shot(), what }); if (past.length > 200) past.shift(); next = []; } lastKey = key; $('#toast').classList.remove('on'); gone = null; fn(); stop(); head = total(); save(); sync(); }
const settle = () => { lastKey = null; };
/* the tick goes while something is unsaved and draws itself when it is safe */
let saving, safe = 'Example show', telling; function save() { const s = $('#saved'); s.classList.remove('ok'); clearTimeout(saving); saving = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); safe = 'Saved in this browser'; s.classList.remove('bad'); s.classList.add('ok'); } catch { safe = 'Not saved, this browser’s storage is full'; s.classList.add('bad'); } if (!telling) $('span', s).textContent = safe; }, 300); }
function tell(t) { clearTimeout(telling); $('#saved span').textContent = t; telling = setTimeout(() => { telling = 0; $('#saved span').textContent = safe; }, 1800); }
function step(a, b, word) { if (!a.length) return; const e = a.pop(), o = JSON.parse(e.s); b.push({ s: shot(), what: e.what }); gone = null; $('#toast').classList.remove('on'); $$('input').forEach((f) => { f.dirty = false; }); leave(); S = o.S; ids = Math.max(ids, ...S.cues.map((c) => c.id)); cur = o.cur; L = o.L; settle(); stop(); head = total(); save(); sync(); reveal(); say(`${word}: ${e.what}`); tell(`${word}: ${e.what}`); }
const undo = () => step(past, next, 'Undone'), redo = () => step(next, past, 'Redone');
const say = (t) => { $('#said').textContent = t; };

/* ---- what the lights are doing at any moment of the fade ---- */
const DARK = LIGHTS.map((l, i) => ({ lv: 0, c: LINEAR[0], s: 26, f: .6, x: AIM[i][0], z: AIM[i][1] }));
const solid = (c) => c ? c.look.map((q) => ({ lv: q.lv / 100, c: LINEAR[q.g], s: q.s, f: q.f, x: q.x, z: q.z })) : DARK;
const same = (p, q) => p.lv === q.lv && (!q.lv || (p.g === q.g && p.s === q.s && p.f === q.f && p.x === q.x && p.z === q.z));
const changes = (i) => cue() && !(before() ? same(before().look[i], cue().look[i]) : !cue().look[i].lv);
const total = () => cue() ? Math.max(0, ...cue().look.map((q, i) => changes(i) ? q.d + q.t : 0)) || .5 : 0;
const wait = (c) => { const k = S.cues.indexOf(c), p = S.cues[k - 1]; return Math.max(0, ...c.look.map((q, i) => (p ? same(p.look[i], q) : !q.lv) ? 0 : q.d + q.t)) || .5; };
const smooth = (u) => u * u * (3 - 2 * u);
const blend = (a, b, u) => a.map((p, i) => { const q = b[i], v = typeof u === 'function' ? u(i) : u, m = smooth(v), P = p.lv ? p : { ...q, lv: 0 }, Q = q.lv ? q : { ...p, lv: 0 }; return { lv: mix(p.lv, q.lv, v), c: P.c.map((n, k) => mix(n, Q.c[k], v)), s: mix(P.s, Q.s, m), f: mix(P.f, Q.f, m), x: mix(P.x, Q.x, m), z: mix(P.z, Q.z, m) }; });
const people = (a, b, u) => { const o = {}; for (const k in b) { let p = a ? a[k] : b[k], q = b[k]; if (Math.abs(p[0]) > 8) p = [Math.sign(q[0] || 1) * 9, q[1], q[2]]; if (Math.abs(q[0]) > 8) q = [Math.sign(p[0] || 1) * 9, p[1], p[2]]; o[k] = [0, 1, 2, 3].map((i) => mix(p[i] || 0, q[i] || 0, u)); } return o; };
let checking = null, gone = null, peek = null, hot = -1, head = 0, playing = null, base = null, jump = null, shown = DARK, shownM = null, raf = 0, stage3d = null, drag = null, size = [1, 1];
const NOBODY = { leontes: [9, 0, 0], hermione: [9, 0, 0], perdita: [9, 0, 0], antigonus: [9, 0, 0], bear: [9, 0, 0] };
const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
function stop() { playing = null; base = null; press(false); goText(); }
function press(on) { const b = $('#play'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Stop' : 'Play the fade'); b.dataset.tip = on ? 'Stop, P' : 'Play the fade, P'; }
function goText() { const n = S.cues[cur + 1], c = cue(), g = $('#go'), run = !!playing?.go; g.classList.toggle('run', run); if (!run) $('#goHow').textContent = n ? (n.on ? `On “${n.on}”` : `${sec(wait(n))} fade`) : ''; else { g.style.setProperty('--p', clamp(head / total())); $('#goHow').textContent = `Cue ${c.n} running, ${(total() - head).toFixed(1)}s left`; } }
const leave = () => { jump = calm.matches ? null : { a: shown, m: shownM, t: 0 }; };
function tick(now) {
  raf = 0; const c = cue(), T = total();
  if (playing) { playing.t ||= now - head * 1000; head = Math.min(T, (now - playing.t) / 1000); if (head >= T) { const roll = playing.go && S.cues[cur + 1]?.fol; stop(); head = T; if (roll) return go(); } }
  const a = base?.look || solid(before()), b = solid(c); let look = c ? blend(a, b, (i) => { const q = c.look[i]; return clamp((head - q.d) / (q.t || .01)); }) : DARK, m = c ? people(base?.marks || before()?.marks, c.marks, smooth(clamp(head / (T || 1)))) : NOBODY;
  if (jump) { jump.t ||= now; const u = 1 - (1 - clamp((now - jump.t) / 300)) ** 3; look = blend(jump.a, look, u); m = people(jump.m || m, m, u); if (u >= 1) jump = null; }
  shown = look; shownM = m; const seen = look.map((q, i) => bad.has(i) ? { ...q, lv: 0 } : i === L && peek !== null && !playing ? { ...q, c: LINEAR[peek] } : q);
  if (document.body.classList.contains('no3d')) plan(seen); else stage3d?.draw(seen, m, drag === 'stage' ? L : hot);
  paint(); if (playing || jump) wake();
}
/* the parts that follow the clock */
function paint() {
  const c = cue(); if (!c) return;
  $('#head').style.setProperty('--h', head / axis); $('#head button').setAttribute('aria-valuenow', round(head)); $('#head button').setAttribute('aria-valuetext', `${round(head)} seconds`); $('#now').style.setProperty('--p', playing ? clamp(head / total()) : 1); if (playing?.go) goText();
  rows.forEach(({ chan, em }, i) => { const v = Math.round(shown[i].lv * 100), t = bad.has(i) ? 'No answer' : v ? v + '%' : 'Off'; if (em.textContent !== t) em.textContent = t; chan.style.setProperty('--lv', bad.has(i) ? 0 : shown[i].lv); });
  if (stage3d) pins.forEach((p, i) => { const q = shown[i], [x, y] = stage3d.at(i, q.x, q.z, ...size); p.style.setProperty('--x', x.toFixed(1)); p.style.setProperty('--y', clamp(y, 16, size[1] - 16).toFixed(1)); if (i === L) { const w = 148, k = $('#quick').style; k.setProperty('--x', (x + 26 + w > size[0] ? x - 26 - w : x + 26).toFixed(1)); k.setProperty('--y', clamp(y, 24, size[1] - 24).toFixed(1)); $('#read').style.setProperty('--x', clamp(x, 90, size[0] - 90).toFixed(1)); $('#read').style.setProperty('--y', (y > size[1] - 64 ? y - 78 : y).toFixed(1)); } });
}
function plan(look) { $('#plan').innerHTML = `<rect x="8" y="8" width="364" height="174" rx="8" fill="none" stroke="currentColor" stroke-opacity=".4"/>` + look.map((q, i) => q.lv ? `<circle cx="${190 + q.x * 30}" cy="${LIGHTS[i].cloth ? 14 : 100 + q.z * 20}" r="${8 + q.s * .5}" fill="${GELS[cue()?.look[i].g ?? 0][1]}" fill-opacity="${.15 + q.lv * .5}"/><text x="${190 + q.x * 30}" y="${LIGHTS[i].cloth ? 24 : 104 + q.z * 20}" text-anchor="middle" font-size="12" fill="#F1EBE6">${i + 1}</text>` : '').join(''); }

/* ---- running the show ---- */
function choose(i, quick = true) { if (!S.cues[i]) return; if (quick) leave(); settle(); stop(); cur = i; head = total(); sync(); reveal(); }
function reveal() { $('#cues [aria-current=true]')?.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); }
function go() { if (!S.cues[cur + 1]) return; const look = shown, marks = shownM; settle(); stop(); jump = null; cur++; base = { look, marks }; head = 0; playing = { go: true }; press(true); sync(); reveal(); say(`Cue ${cue().n}, ${cue().name}`); }
function play() { if (!cue()) return; if (playing) { stop(); head = total(); leave(); return wake(); } jump = null; if (head >= total() - .01) head = 0; playing = {}; press(true); wake(); }

/* ---- drawing the interface ---- */
let axis = 5, sig = '', tape = 0;
const fields = $$('[data-k]'), pins = [], rows = [];
LIGHTS.forEach((l, i) => {
  const p = document.createElement('button'); p.className = 'pin'; p.textContent = l.id; p.onclick = () => pick(i); $('#pins').append(p); pins.push(p);
  const chan = document.createElement('button'), lane = document.createElement('div'); chan.className = 'chan'; chan.innerHTML = `<i></i><b>${l.id}</b><span>${l.name}</span><em></em>`; chan.onclick = () => { pick(i); setEdit('light'); };
  lane.className = 'lane'; lane.innerHTML = '<p></p><div class="fx" role="slider" tabindex="0"><i></i><span class="end" role="slider" tabindex="0"></span></div><p class="tt"></p>'; $('#rows').append(chan, lane);
  /* the row and the lamp on stage point at each other */
  for (const el of [chan, p]) { el.onpointerenter = (e) => { if (e.pointerType !== 'touch' && !drag) warmUp(i); }; el.onpointerleave = () => warmUp(-1); }
  rows.push({ chan, lane, em: $('em', chan), hold: $('p', lane), fx: $('.fx', lane), end: $('.end', lane), tt: $('.tt', lane) });
});
$('#rows').insertAdjacentHTML('beforeend', '<div id="head"><button role="slider" aria-label="Moment in the fade" aria-valuemin="0"></button></div>');
$$('.gels').forEach((g, k) => { g.insertAdjacentHTML('beforeend', GELS.map(([n, h], i) => `<label style="--c:${h}"${k ? ` data-tip="${n}"` : ''}><input type="radio" name="gel${k}" value="${i}" aria-label="${n}"><i></i></label>`).join(''));
  /* passing over a colour shows it on stage, pressing keeps it */
  g.onpointerover = (e) => { const v = e.pointerType !== 'touch' && e.target.closest('label'); peek = v ? +$('input', v).value : null; $('#gelN').textContent = GELS[peek ?? cue().look[L].g][0]; wake(); }; g.onpointerleave = () => { peek = null; if (cue()) $('#gelN').textContent = GELS[cue().look[L].g][0]; wake(); };
  g.onchange = (e) => { settle(); peek = null; put0('g', +e.target.value); }; g.onclick = (e) => { if (k && e.detail && e.target.matches('input')) $('#gelpop').hidePopover(); }; });
function warmUp(i) { if (hot === i) return; hot = i; rows.forEach((r, k) => r.chan.classList.toggle('hot', k === i)); pins.forEach((p, k) => p.classList.toggle('hot', k === i)); wake(); }
const side = (x) => Math.abs(x) < .05 ? 'Centre' : `${round(Math.abs(x))} ${x < 0 ? 'left' : 'right'}`, place = (q) => LIGHTS[L].cloth ? `${side(q.x)}, ${round(q.z)} m up` : `${side(q.x)}, ${round(4 - q.z)} m from the front`;
const text = { lv: (q) => q.lv, s: (q) => round(q.s, 0), f: (q) => Math.round(q.f * 100), x: (q) => side(q.x), z: (q) => round(LIGHTS[L].cloth ? q.z : 4 - q.z) };
function thumb(g) { const all = $$('button', g).filter((b) => b.offsetWidth), i = all.findIndex((b) => b.getAttribute('aria-pressed') === 'true'); g.style.setProperty('--n', all.length || 1); g.style.setProperty('--i', Math.max(0, i)); }
const GONE = () => `<li class="gone"><div><span>Cue ${gone.n} deleted</span><button class="b" id="back">Undo</button></div></li>`;
function rule() {                                              // as many times over the lanes as there is room for, at the reader's text size
  const e = $('#ruler'), room = e.clientWidth / (parseFloat(getComputedStyle(e).fontSize) * 2.2) || 8, most = Math.max(1, Math.min(room, phone.matches ? 5 : 8)), gap = [.1, .25, .5, 1, 2, 5, 10, 30, 60, 120].find((v) => axis / v <= most) || 300; let r = '', gr = ''; for (let t = 0; t <= axis * .985; t += gap) { r += `<span style="left:${t / axis * 100}%">${round(t, 2)}s</span>`; gr += `<i style="left:${t / axis * 100}%"></i>`; } $('#ruler').innerHTML = r; $('#grid').innerHTML = gr;
}
function sync() {
  const c = cue(), p = before(), n = S.cues[cur + 1]; document.body.classList.toggle('empty', !c);
  $('#title').textContent = S.title; document.title = `${S.title}, lighting cues`; for (const [id, a, w, k] of [['undo', past, 'Undo', 'Ctrl Z'], ['redo', next, 'Redo', 'Ctrl Shift Z']]) { const b = $('#' + id), t = a.length ? `${w}: ${a.at(-1).what}` : `Nothing to ${w.toLowerCase()}`; b.setAttribute('aria-disabled', !a.length); b.setAttribute('aria-label', t); b.dataset.tip = a.length ? `${t}, ${k}` : t; if (tip.by === b && tip.matches(':popover-open')) { tip.textContent = b.dataset.tip; near(tip, b, false, 8); } }
  const now = JSON.stringify(S.cues.map((k) => [k.id, k.n, k.name, wait(k), k.fol]).concat([gone]));
  if (now !== sig || !c) { sig = now; const f = document.activeElement?.closest?.('#cues') && document.activeElement, id = f?.closest('li')?.dataset.id, cls = f?.classList.contains('more') ? '.more' : '.cue';
    $('#cues').innerHTML = S.cues.length ? S.cues.map((k, j) => (gone?.at === j ? GONE() : '') + `<li data-id="${k.id}"><button class="cue"><b>${k.n}</b><span>${esc(k.name)}</span><i>${k.fol ? 'Auto, ' : ''}${sec(wait(k))}</i></button><button class="b ic more" aria-haspopup="menu" aria-expanded="false" aria-label="More for cue ${k.n}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.500" cy="8" r="1.300"/><circle cx="8" cy="8" r="1.300"/><circle cx="12.500" cy="8" r="1.300"/></svg></button></li>`).join('') + (gone?.at === S.cues.length ? GONE() : '') + `<li id="now" aria-hidden="true" style="--y:${tape}"></li>` : '<li class="none"><div>A cue is one look on stage, and how long it takes to arrive.</div><button class="b line" id="first">Add the first cue</button></li>';
    if (id) $(`#cues li[data-id="${id}"] ${cls}`)?.focus({ preventScroll: true }); }
  $$('#cues .cue').forEach((b, i) => b.setAttribute('aria-current', i === cur)); const li = $$('#cues li[data-id]')[cur]; if (li) { tape = li.offsetTop - 2; $('#now').style.height = li.offsetHeight + 'px'; $('#now').style.setProperty('--y', tape); }
  const g = $('#go'); g.setAttribute('aria-disabled', !n); $('#goName').textContent = n ? `${n.n}  ${n.name}` : c ? 'End of the show' : 'No cues yet'; goText();
  $('#wName').textContent = c?.name || ''; $('#wOn').textContent = c?.on ? `“${c.on}”` : '';
  if (!c) return wake();
  const q = c.look[L], l = LIGHTS[L], T = total(); if (drag !== 'lane') axis = T <= 2 ? Math.max(.5, Math.ceil(T * 1.18 * 2) / 2) : Math.ceil(T * 1.18);
  rule();
  $('#fadeP').textContent = sec(T); $('#head button').setAttribute('aria-valuemax', round(T));
  rows.forEach((w, i) => { const v = c.look[i], o = p?.look[i] || { lv: 0, g: v.g }, ch = changes(i), A = o.lv ? o.g : v.g, B = v.lv ? v.g : o.g, nm = LIGHTS[i].name; w.chan.setAttribute('aria-pressed', i === L); w.chan.classList.toggle('bad', bad.has(i)); w.chan.style.setProperty('--c', GELS[B][1]); w.fx.style.display = ch ? '' : 'none'; w.tt.textContent = ch ? sec(v.t) : ''; w.hold.textContent = ch || !v.lv ? '' : 'Holds';
    for (const [k, x] of [['--d', v.d / axis], ['--t', v.t / axis], ['--p', Math.max(.08, o.lv / 100)], ['--q', Math.max(.08, v.lv / 100)], ['--a', GELS[A][1]], ['--b', GELS[B][1]]]) w.lane.style.setProperty(k, x);
    for (const [el, a, x] of [[w.fx, 'starts after', v.d], [w.end, 'takes', v.t]]) { el.setAttribute('aria-label', `${nm} ${a}`); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 600); el.setAttribute('aria-valuenow', round(x)); el.setAttribute('aria-valuetext', `${round(x)} seconds`); }
    pins[i].setAttribute('aria-pressed', i === L); pins[i].setAttribute('aria-label', `${nm}, arrow keys move it`); pins[i].style.setProperty('--c', GELS[v.g][1]); pins[i].classList.toggle('dark', !v.lv); pins[i].classList.toggle('off', !v.lv && i !== L); });
  $('#quick').style.setProperty('--c', GELS[q.g][1]); $('#quick').style.setProperty('--v', q.lv / 100); $('#qlvN').textContent = `${q.lv}%`;
  /* the light */
  $('#lName').textContent = `${l.id}  ${l.name}`; $('#lUse').textContent = `On in ${S.cues.filter((k) => k.look[L].lv).length} of ${S.cues.length}`; if (checking !== L) $('#fault').hidden = !bad.has(L); $('#faultP').textContent = `${l.name} isn’t answering. What you set here is kept, and shows once it does.`;
  fields.forEach((f) => { const k = f.dataset.k; if (f.type === 'range') { const [a, b] = [+f.min, +f.max], v = k === 'f' ? q.f * 100 : q[k]; f.value = v; f.style.setProperty('--v', (v - a) / (b - a)); if (k === 'lv') f.style.setProperty('--c', GELS[q.g][1]); f.setAttribute('aria-valuetext', k === 'lv' ? `${q.lv} percent` : k === 's' ? `${round(q.s, 0)} degrees` : `${Math.round(q.f * 100)} percent soft`); } else if (document.activeElement !== f || !f.dirty) { f.value = text[k](q); f.removeAttribute('aria-invalid'); } });
  $('#azL').textContent = l.cloth ? 'Height' : 'From the front'; if (peek === null) $('#gelN').textContent = GELS[q.g][0]; $$('.gels').forEach((g) => { g.style.setProperty('--gx', q.g % 6); g.style.setProperty('--gy', Math.floor(q.g / 6)); $$('input', g)[q.g].checked = true; });
  const o = p?.look[L], d = []; if (o) { const row = (a, b) => d.push(`<li><span>${a}</span><b>${b}</b></li>`); if (o.lv !== q.lv) row('Level', `${o.lv}% to ${q.lv}%`); if (q.lv && o.lv) { if (o.g !== q.g) row('Colour', `${GELS[o.g][0]} to ${GELS[q.g][0].toLowerCase()}`); if (o.s !== q.s) row('Spread', `${round(o.s, 0)}° to ${round(q.s, 0)}°`); if (o.f !== q.f) row('Edge', q.f > o.f ? 'Softer' : 'Sharper'); const m = Math.hypot(o.x - q.x, o.z - q.z); if (m > .04) row('Moves', `${round(m)} m`); } }
  const dh = !p ? '' : d.length ? `<h3>Changed since cue ${p.n}</h3><ul>${d.join('')}</ul><button class="b line" id="like">Same as cue ${p.n}</button>` : `<p class="alike">${TICK.replace('tick', 'tick ok')}Same as cue ${p.n}</p>`; if ($('#diff').dataset.h !== dh) { $('#diff').innerHTML = dh; $('#diff').dataset.h = dh; } $('#diff').hidden = !p; $('#diff').style.display = p ? '' : 'none';
  /* the cue */
  for (const [id, v] of [['cn', c.name], ['co', c.on], ['cu', c.n], ['ct', round(T)]]) { const f = $('#' + id); if (document.activeElement !== f || !f.dirty) { f.value = v; f.removeAttribute('aria-invalid'); if (id === 'cu') $('#cuE').textContent = ''; } }
  $('#fol').setAttribute('aria-checked', c.fol); $('#fol').setAttribute('aria-disabled', !p); $('#folN').textContent = p ? `cue ${p.n}` : 'the cue before';
  wake();
}
function pick(i) { if (i === L) return; settle(); L = i; fields.forEach((f) => { f.dirty = false; }); sync(); }
function setEdit(k) { $$('[data-edit]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.edit === k)); $('#pLight').hidden = k !== 'light'; $('#pCue').hidden = k !== 'cue'; thumb($('.look .seg')); tabs(); }
function tabs() { const at = document.body.dataset.tab, k = at !== 'look' ? at : $('#pCue').hidden ? 'light' : 'info'; $$('button[data-tab]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === k)); thumb($('.tabs')); }
function setTab(k) { const e = { light: 'light', info: 'cue' }[k]; document.body.dataset.tab = e ? 'look' : k; if (e) setEdit(e); else tabs(); if (k === 'cues') { sync(); reveal(); } if (k === 'fade') rule(); }
$$('[data-edit]').forEach((b) => { b.onclick = () => setEdit(b.dataset.edit); }); $$('button[data-tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });

/* ---- editing one light ---- */
const limits = (k) => k === 'z' ? (LIGHTS[L].cloth ? [0, 6] : [-3.5, 3.5]) : RANGE[k];
function put(k, v, key = k) { const [a, b] = limits(k); v = round(clamp(v, a, b), k === 'f' ? 2 : k === 'lv' || k === 's' ? 0 : 2); if (cue().look[L][k] === v) return; edit(`${key}${L}`, () => { cue().look[L][k] = v; }, of(k)); }
const of = (k) => `${{ lv: 'level', g: 'colour', s: 'spread', f: 'edge', x: 'place', z: 'place', d: 'start', t: 'time' }[k]} of ${LIGHTS[L].name.toLowerCase()}`;
function read(k, s) { s = s.trim().toLowerCase().replace(',', '.'); if (k === 'x' && /^cent/.test(s)) return 0; const m = s.match(/^([+-]?\d*\.?\d+)\s*(.*)$/); if (!m) return null; let v = +m[1]; if (k === 'x') { if (/^l/.test(m[2])) v = -Math.abs(v); else if (m[2] && !/^(r|m$)/.test(m[2])) return null; } else if (m[2] && !/^(%|°|m|deg.*)$/.test(m[2])) return null; return k === 'z' && !LIGHTS[L].cloth ? 4 - v : v; }
fields.forEach((f) => { const k = f.dataset.k;
  if (f.type === 'range') { f.oninput = () => put(k, k === 'f' ? f.value / 100 : +f.value); f.onchange = settle; return; }
  f.oninput = () => { f.dirty = true; f.toggleAttribute('aria-invalid', false); if (read(k, f.value) === null && f.value.trim()) f.setAttribute('aria-invalid', true); };
  const done = () => { if (!f.dirty) return; const v = read(k, f.value); f.dirty = false; settle(); if (v !== null) put(k, v); sync(); settle(); f.value = text[k](cue().look[L]); f.removeAttribute('aria-invalid'); };
  f.onfocus = () => f.select(); f.onblur = done; f.onkeydown = (e) => { if (e.key === 'Enter') { done(); f.select(); } if (e.key === 'Escape') { f.dirty = false; sync(); f.select(); e.stopPropagation(); } if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); done(); const s = (e.key === 'ArrowUp' ? 1 : -1) * (k === 'x' || k === 'z' ? .1 : 1) * (e.shiftKey ? 10 : 1); put(k, cue().look[L][k] + (k === 'z' && !LIGHTS[L].cloth ? -s : s)); f.select(); } };
});
function put0(k, v) { edit(null, () => { cue().look[L][k] = v; }, of(k)); }
$('#diff').onclick = (e) => { if (e.target.id === 'like') { leave(); edit(null, () => { const { lv, g, s, f, x, z } = before().look[L]; Object.assign(cue().look[L], { lv, g, s, f, x, z }); }, `look of ${LIGHTS[L].name.toLowerCase()}`); $('.alike')?.classList.add('new'); $('#lv').focus({ preventScroll: true }); } };
const turn = (b, n) => $$(':scope > span', b).forEach((s, i) => { s.className = i === n ? 'on' : i < n ? 'was' : ''; });
$('#check').onclick = (e) => { const b = e.currentTarget, i = L; if (b.getAttribute('aria-disabled') === 'true') return; b.setAttribute('aria-disabled', true); checking = i; turn(b, 1); say('Checking'); setTimeout(() => { turn(b, 2); bad.delete(i); leave(); rows[i].chan.classList.remove('bad'); wake(); say(`${LIGHTS[i].name} is answering`); setTimeout(() => $('#fault').classList.add('bye'), 1100); setTimeout(() => { $('#fault').classList.remove('bye'); b.setAttribute('aria-disabled', false); turn(b, 0); checking = null; sync(); }, 1320); }, 900); };

/* ---- editing the cue ---- */
const word = (id, k) => { const f = $(id); f.oninput = () => { f.dirty = true; edit(`${k}${cue().id}`, () => { cue()[k] = f.value; }, k === 'name' ? 'name' : 'call'); }; f.onblur = () => { f.dirty = false; if (k === 'name' && !f.value.trim()) edit(`${k}${cue().id}`, () => { cue().name = `Cue ${cue().n}`; }); settle(); sync(); }; f.onkeydown = (e) => { if (e.key === 'Enter') f.blur(); }; };
word('#cn', 'name'); word('#co', 'on');
const number = (id, fn) => { const f = $(id); let busy = false; const done = () => { if (!f.dirty || busy) return; busy = true; const ok = fn(f.value.trim().replace(',', '.'), f); if (ok) { f.dirty = false; sync(); } busy = false; }; f.oninput = () => { f.dirty = true; f.removeAttribute('aria-invalid'); if (id === '#cu') $('#cuE').textContent = ''; }; f.onblur = done; f.onfocus = () => f.select(); f.onkeydown = (e) => { if (e.key === 'Enter') done(); if (e.key === 'Escape') { f.dirty = false; sync(); e.stopPropagation(); } }; };
number('#cu', (s, f) => { const v = round(s, 2), c = cue(), no = (t) => { f.setAttribute('aria-invalid', true); $('#cuE').textContent = t; return false; }; if (!s || !(v > 0) || v > 9999) return no('Use a number, like 7 or 7.5.'); if (S.cues.some((k) => k !== c && k.n === v)) return no(`There’s already a cue ${v}.`); if (v !== c.n) edit(null, () => { c.n = v; S.cues.sort((a, b) => a.n - b.n); cur = S.cues.indexOf(c); }, 'number'); return true; });
number('#ct', (s) => { const v = parseFloat(s); if (v > 0) edit(null, () => { const r = clamp(v, .1, 600) / total(); cue().look.forEach((q) => { q.d = round(q.d * r, 2); q.t = Math.max(.1, round(q.t * r, 2)); }); }, 'whole fade'); return true; });
$('#fol').onclick = () => { if (before()) edit(null, () => { cue().fol = !cue().fol; }, 'runs by itself'); };
function between(a, b) { if (b === undefined) return Math.floor(a) + 1; if (Math.floor(a) + 1 < b) return Math.floor(a) + 1; for (const d of [1, 2]) { const m = round((a + b) / 2, d); if (m > a && m < b) return m; } return null; }
function add(copy) { const c = cue(), n = c ? between(c.n, S.cues[cur + 1]?.n) : 1; if (n === null) return toast(`No number is free between cue ${c.n} and ${S.cues[cur + 1].n}`);
  edit(`name${ids + 1}`, () => { const k = c ? JSON.parse(JSON.stringify(c)) : { on: '', fol: false, marks: NOBODY, look: look({ 1: [60, G['Straw'], 30, .8], 2: [60, G['Straw'], 30, .8] }) }; k.id = ++ids; k.n = n; k.name = copy ? `${c.name} again`.slice(0, 80) : 'New cue'; k.on = ''; k.fol = false; k.look.forEach((q) => { q.d = 0; }); S.cues.splice(cur + 1, 0, k); cur = S.cues.indexOf(k); }, `new cue ${n}`);
  reveal(); retitle(); }
/* the name is typed where it is read */
function retitle() { const c = cue(), li = $$('#cues li[data-id]')[cur]; if (!li) return; const key = lastKey, f = document.createElement('input'); f.className = 'in rn'; f.value = c.name; f.maxLength = 80; f.setAttribute('aria-label', `Name of cue ${c.n}`); li.append(f); f.focus({ preventScroll: true }); f.select(); let over = false;
  const end = (keep, back) => { if (over) return; over = true; const v = f.value.trim(); f.remove(); if (keep && v && v !== c.name && S.cues.includes(c)) { if (key !== `name${c.id}`) settle(); edit(`name${c.id}`, () => { c.name = v; }, 'name'); } settle(); const row = $(`#cues li[data-id="${c.id}"]`); if (keep && row) { row.classList.add('did'); row.insertAdjacentHTML('beforeend', TICK); setTimeout(() => { row.classList.remove('did'); $(':scope > .tick', row)?.remove(); }, 1100); } if (back) $('.cue', row || document)?.focus({ preventScroll: true }); };
  f.onblur = () => end(true); f.onkeydown = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(e.key === 'Enter', true); } }; }
let folding; function remove() { const c = cue(), at = cur; leave(); edit(null, () => { S.cues.splice(cur, 1); cur = Math.min(cur, S.cues.length - 1); if (!cur && S.cues[0]) S.cues[0].fol = false; }, `cue ${c.n} deleted`); if (S.cues.length) { const g = gone = { at, n: c.n }; sync(); say(`Cue ${c.n} deleted`); clearTimeout(folding); const fold = () => { folding = setTimeout(() => { const li = $('.gone'); if (gone !== g || !li) return; if (li.matches(':hover, :focus-within')) return fold(); li.classList.add('fold'); setTimeout(() => { if (gone === g) { gone = null; sync(); } }, 220); }, 6000); }; fold(); } else toast(`Cue ${c.n} deleted`, 'Undo', undo); ($('#cues [aria-current=true]') || $('#first'))?.focus({ preventScroll: true }); }
$('#add').onclick = () => add(false); $('#go').onclick = go; $('#play').onclick = play; $('#undo').onclick = undo; $('#redo').onclick = redo;
$('#cues').onclick = (e) => { if (e.target.id === 'first') return add(false); if (e.target.id === 'back') { const id = JSON.parse(past.at(-1).s); undo(); return $$('#cues .cue')[id.cur]?.focus({ preventScroll: true }); } const li = e.target.closest('li[data-id]'); if (!li) return; const i = $$('#cues li[data-id]').indexOf(li); if (i !== cur) choose(i); if (e.target.closest('.more')) menu($('.more', $$('#cues li[data-id]')[i]), [['Rename', retitle, 'F2'], ['Duplicate', () => add(true)], ['Delete', remove, 'Del']]); };
$('#cues').ondblclick = (e) => { if (e.target.closest('.cue')) retitle(); };
$('#cues').onkeydown = (e) => { const all = $$('#cues .cue'), i = all.indexOf(document.activeElement); if (i < 0) return; if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const j = clamp(i + (e.key === 'ArrowUp' ? -1 : 1), 0, all.length - 1); choose(j); $$('#cues .cue')[j].focus({ preventScroll: true }); } if (e.key === 'F2') { e.preventDefault(); if (i !== cur) choose(i); retitle(); } if (e.key === 'Delete') { if (i !== cur) choose(i); remove(); } };

/* ---- dragging: one pointer, one step back, Escape puts it back ---- */
function hold(el, kind, start, move) {
  el.addEventListener('pointerdown', (e) => { if (e.button || drag || !cue()) return; const ctx = start(e); if (!ctx) return; e.stopPropagation(); const before0 = shot(), n = past.length, x0 = e.clientX, y0 = e.clientY; let on = false; settle(); el.setPointerCapture?.(e.pointerId);
    const mv = (v) => { if (v.pointerId !== e.pointerId) return; if (!on && Math.hypot(v.clientX - x0, v.clientY - y0) < 3) return; if (!on) { on = true; drag = kind; $('#stage').classList.toggle('held', kind === 'stage'); } move(v, ctx, x0, y0); };
    const end = (v) => { if (v.pointerId !== undefined && v.pointerId !== e.pointerId) return; off(); drag = null; settle(); $('#read').classList.remove('on'); if (on) { sync(); addEventListener('click', (c) => { c.stopPropagation(); }, { capture: true, once: true }); setTimeout(() => dispatchEvent(new Event('click')), 0); } };
    const key = (v) => { if (v.key !== 'Escape') return; v.preventDefault(); off(); drag = null; $('#read').classList.remove('on'); if (past.length > n) { past.length = n; const o = JSON.parse(before0); leave(); S = o.S; cur = o.cur; settle(); head = total(); save(); sync(); } };
    const off = () => { $('#stage').classList.remove('held'); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); removeEventListener('keydown', key, true); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); addEventListener('keydown', key, true); });
}
const local = (e) => { const r = $('#stage').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const shine = (v, c) => { const [px, py] = local(v), [x, z] = stage3d.hit(L, px + c.dx, py + c.dy, ...size), lz = limits('z'); edit(`aim${L}`, () => { Object.assign(cue().look[L], { x: round(clamp(x, -5.5, 5.5), 2), z: round(clamp(z, ...lz), 2) }); }, of('x')); $('#read').textContent = place(cue().look[L]); $('#read').classList.add('on'); };
const grab = (e) => { if (!stage3d) return null; stop(); head = total(); const q = cue().look[L], p = stage3d.at(L, q.x, q.z, ...size), m = local(e); return { dx: p[0] - m[0], dy: p[1] - m[1] }; };
pins.forEach((p, i) => { hold(p, 'stage', (e) => { pick(i); setEdit('light'); return grab(e); }, shine); p.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); pick(i); const s = e.shiftKey ? 1 : .1, q = cue().look[L], up = LIGHTS[L].cloth ? -1 : 1; edit(`aim${L}`, () => { q.x = round(clamp(q.x + d[0] * s, -5.5, 5.5), 2); q.z = round(clamp(q.z + d[1] * s * up, ...limits('z')), 2); }, of('x')); say(place(q)); }; p.onblur = settle; });
hold($('#gl'), 'stage', grab, shine);
const wide = () => $('#ruler').clientWidth;
rows.forEach((w, i) => { const t = (el, k) => { hold(el, 'lane', () => { pick(i); return { v: cue().look[i][k] }; }, (v, c, x0) => { const lo = k === 't' ? .1 : 0, q = cue().look[i], n = round(clamp(c.v + (v.clientX - x0) / wide() * axis, lo, axis - (k === 't' ? q.d : q.t)), 1); if (n !== q[k]) edit(`${k}${i}`, () => { q[k] = n; }, of(k)); });
  el.onkeydown = (e) => { const s = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!s) return; e.preventDefault(); e.stopPropagation(); if (L !== i) pick(i); edit(`${k}${i}`, () => { const q = cue().look[i]; q[k] = round(clamp(q[k] + s * (e.shiftKey ? 1 : .1), k === 't' ? .1 : 0, 600), 1); }, of(k)); }; el.onblur = settle; }; t(w.fx, 'd'); t(w.end, 't');
  /* the number in the row is a handle too: pull it sideways */
  hold(w.em, 'lane', () => bad.has(i) ? null : { v: cue().look[i].lv }, (v, c, x0) => { pick(i); put('lv', c.v + (v.clientX - x0) * .5); }); });
const scrub = (v) => { stop(); jump = null; const r = $('#ruler').getBoundingClientRect(); head = clamp((v.clientX - r.left) / r.width * axis, 0, total()); wake(); };
$('#ruler').addEventListener('pointerdown', (e) => { if (!e.button) scrub(e); }); hold($('#ruler'), 'head', () => ({}), scrub); hold($('#head button'), 'head', () => ({}), scrub);
$('#head button').onkeydown = (e) => { const s = { ArrowLeft: -.1, ArrowRight: .1, Home: -999, End: 999 }[e.key]; if (!s) return; e.preventDefault(); stop(); head = clamp(head + s * (e.shiftKey ? 10 : 1), 0, total()); wake(); };

/* ---- menus, hints, messages ---- */
let opener = null; const M0 = $('#menu'), tip = $('#tip');
function near(el, to, right, below = 6) { const r = to.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight; el.style.left = clamp(right ? r.right - w : r.left, 8, innerWidth - w - 8) + 'px'; const up = r.bottom + below + h > innerHeight - 8; el.style.top = (up ? r.top - h - below : r.bottom + below) + 'px'; el.style.transformOrigin = `${right ? '100%' : '0'} ${up ? '100%' : '0'}`; }
function menu(by, list) { if (opener === by) { M0.hidePopover(); return; } hideTip(); M0.innerHTML = list.map(([t, , k, done]) => done ? `<button class="b act" role="menuitem" tabindex="-1"><span class="on">${t}</span><span>${done}${TICK}</span></button>` : `<button class="b" role="menuitem" tabindex="-1"><span>${t}</span>${k ? `<kbd>${k}</kbd>` : ''}</button>`).join(''); $$('button', M0).forEach((b, i) => { b.onclick = () => { if (list[i][3]) { if (b.ariaDisabled === 'true') return; b.ariaDisabled = 'true'; list[i][1](); turn(b, 1); say(list[i][3]); setTimeout(() => M0.contains(b) && M0.hidePopover(), 1100); return; } const back = opener; M0.hidePopover(); back?.focus({ preventScroll: true }); list[i][1](); }; }); M0.showPopover(); opener = by; by.setAttribute('aria-expanded', true); near(M0, by, by.classList.contains('more')); $('button', M0).focus({ preventScroll: true }); }
M0.addEventListener('beforetoggle', (e) => { if (e.newState === 'closed' && opener) { const o = opener; o.setAttribute('aria-expanded', false); setTimeout(() => { if (opener === o) opener = null; }, 0); } });
M0.onkeydown = (e) => { const all = $$('button', M0), i = all.indexOf(document.activeElement), j = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key]; if (e.key === 'Tab') M0.hidePopover(); if (j === undefined) return; e.preventDefault(); all[(j + all.length) % all.length].focus(); };
function swap(fn, t) { leave(); edit(null, fn, t.toLowerCase()); setEdit('light'); toast(t, 'Undo', undo); reveal(); }
function csv() { const q = (v) => `"${String(v).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`, t = [['Cue', 'Name', 'Called on', 'Fade (s)', ...LIGHTS.map((l) => `${l.id} ${l.name}`)], ...S.cues.map((c) => [c.n, c.name, c.on, round(wait(c)), ...c.look.map((l) => l.lv ? `${l.lv}% ${GELS[l.g][0]}` : '')])].map((r) => r.map(q).join(',')).join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = `${S.title.replace(/[^\w ’'-]/g, '')} cue sheet.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
$('#show').onclick = (e) => menu(e.currentTarget, [['Rename', rename], ['Download the cue sheet', csv, '', 'Downloaded'], ['Start an empty show', () => swap(() => { S = { title: 'Untitled show', cues: [] }; cur = -1; }, 'Empty show started')], ['Keyboard', keys], ['Open the example show', () => swap(() => { S = give(SHOW()); cur = 7; }, 'Example show opened')]]);
function keys() { const by = $('#show'); M0.innerHTML = `<dl>${[['Space', 'Run the next cue'], ['↑ ↓', 'Cue before, cue after'], ['1 to 8', 'Pick a light'], ['Arrows', 'Move the picked light, with Shift further'], ['P', 'Play the fade'], ['N', 'Add a cue'], ['F2', 'Rename'], ['Ctrl Z', 'Undo']].map(([k, t]) => `<dt>${k}</dt><dd>${t}</dd>`).join('')}</dl>`; M0.showPopover(); opener = by; by.setAttribute('aria-expanded', true); near(M0, by); }
function rename() { const b = $('#show'), f = document.createElement('input'); f.className = 'in'; f.value = S.title; f.maxLength = 80; f.setAttribute('aria-label', 'Show name'); f.style.width = '260px'; b.style.display = 'none'; b.after(f); f.focus(); f.select(); let over = false; const end = (keep) => { if (over) return; over = true; const v = f.value.trim(); f.remove(); b.style.display = ''; if (keep && v && v !== S.title) edit(null, () => { S.title = v; }, 'show name'); }; f.onblur = () => end(true); f.onkeydown = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { end(e.key === 'Enter'); b.focus(); e.stopPropagation(); } }; }
let bye; function toast(t, act, fn) { const el = $('#toast'), b = $('button', el); $('span', el).textContent = t; b.textContent = act || ''; b.onclick = () => { el.classList.remove('on'); fn?.(); }; el.classList.add('on'); clearTimeout(bye); const away = () => { bye = setTimeout(() => el.matches(':hover, :focus-within') ? away() : el.classList.remove('on'), act ? 6000 : 3000); }; away(); }
let later, warm = 0; function hideTip() { clearTimeout(later); if (tip.matches(':popover-open')) { tip.hidePopover(); warm = performance.now(); } }
document.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const t = e.target.closest?.('[data-tip]'); if (!t) return hideTip(); if (t === tip.by && tip.matches(':popover-open')) return; clearTimeout(later); later = setTimeout(() => { if (opener || drag) return; tip.by = t; tip.textContent = t.dataset.tip; if (!tip.matches(':popover-open')) tip.showPopover(); near(tip, t, false, 8); const g = t.closest('#gelpop'); if (g) tip.style.top = g.getBoundingClientRect().bottom + 6 + 'px'; }, tip.matches(':popover-open') || performance.now() - warm < 300 ? 0 : 450); });
document.addEventListener('pointerdown', hideTip, true);

/* ---- keys ---- */
const typing = (e) => e.matches?.('input:not([type=range], [type=radio])');
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(), t = e.target; if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { if (typing(t) && t.dirty && !t.matches('#cn, #co')) return; e.preventDefault(); t.dirty = false; (k === 'y' || e.shiftKey ? redo : undo)(); } else if (k === ' ' && !typing(t) && !opener && !t.matches?.('button:focus-visible, [type=radio]:focus-visible')) { e.preventDefault(); if (!e.repeat) go(); } });
addEventListener('keyup', (e) => { if (e.key === ' ' && e.target.matches?.('button:not(:focus-visible)')) e.preventDefault(); });
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || opener || !cue()) return; const k = e.key.toLowerCase(); if (/^[1-8]$/.test(k)) { pick(+k - 1); setEdit('light'); if (stage3d) pins[L].focus({ preventScroll: true }); } else if (k === 'p') play(); else if (k === 'n') { e.preventDefault(); add(false); } else if (/^arrow(up|down)$/.test(k) && e.target === document.body) { e.preventDefault(); choose(clamp(cur + (k === 'arrowup' ? -1 : 1), 0, S.cues.length - 1)); } });
$('#go').dataset.tip = 'Space bar'; $('#add').dataset.tip = 'N';
/* undo and redo lean the way they go */
for (const [id, a] of [['undo', -38], ['redo', 38]]) $('#' + id).addEventListener('click', (e) => { if (e.currentTarget.was && !calm.matches) $('svg', e.currentTarget).animate([{ rotate: '0deg' }, { rotate: `${a}deg`, offset: .3, easing: 'cubic-bezier(.16, 1, .3, 1)' }, { rotate: '0deg' }], { duration: 330, easing: 'cubic-bezier(.16, 1, .3, 1)' }); });
for (const id of ['undo', 'redo']) $('#' + id).addEventListener('pointerdown', (e) => { e.currentTarget.was = e.currentTarget.ariaDisabled !== 'true'; });
/* the colours open when the hand rests on the swatch, a press is not needed */
let rest, opened = 0; $('#qgel').addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') rest = setTimeout(() => { if (!drag && !$('#gelpop').matches(':popover-open')) { $('#gelpop').showPopover(); opened = e.timeStamp + 120; byRest = true; } }, 120); });
/* opened by resting, so it also goes by leaving */
let byRest = false, going; for (const q of ['#qgel', '#gelpop']) { $(q).addEventListener('pointerleave', () => { clearTimeout(rest); clearTimeout(going); if (byRest) going = setTimeout(() => $('#gelpop').hidePopover(), 280); }); $(q).addEventListener('pointerenter', () => clearTimeout(going)); }
$('#gelpop').addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) byRest = false; }); $('#qgel').addEventListener('click', (e) => { if (e.detail && e.timeStamp - opened < 700) e.preventDefault(); });
$('#gelpop').addEventListener('beforetoggle', (e) => { const p = $('#gelpop'); if (e.newState !== 'open') { peek = null; byRest = false; return wake(); } const r = $('#qgel').getBoundingClientRect(), up = r.bottom + 96 > innerHeight; p.style.left = clamp(r.left - 30, 8, innerWidth - 244) + 'px'; p.style.top = (up ? r.top - 90 : r.bottom + 6) + 'px'; p.style.transformOrigin = `44px ${up ? '100%' : '0'}`; });

/* ---- start ---- */
function fit() { const r = $('#stage').getBoundingClientRect(); size = [r.width, r.height]; stage3d?.size(...size); if (!phone.matches && document.body.dataset.tab === 'cues') setTab('light'); $$('.seg').forEach(thumb); rule(); wake(); }
phone.addEventListener('change', () => sync()); new ResizeObserver(fit).observe($('#stage')); head = total(); sync(); setTab('light'); reveal();
const flat = (on) => { document.body.classList.toggle('no3d', on); wake(); };
makeStage($('#gl')).then((s) => { stage3d = s; fit(); s.lost(flat); document.body.classList.add('ready'); }).catch((e) => { console.warn('Stage not drawn:', e.message); flat(true); });

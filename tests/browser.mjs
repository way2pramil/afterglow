// Runs the page scripts on small pages with known faults: node tests/browser.mjs
// Needs Node 22 or later and an installed Chrome, Edge or Chromium (or set CHROME to its path). It installs nothing.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scripts = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '../skills/afterglow/scripts');
const source = (n) => readFileSync(join(scripts, n), 'utf8');
const any = (list, text) => list.some((x) => x.includes(text));
const line = (list, text) => list.find((x) => x.includes(text)) || '';
const HOVER = '@media (hover: hover) { .b:hover { background: #124 } } .b:active { scale: .97 } .b:focus-visible { outline: 2px solid #06c }', CALM = '@media (prefers-reduced-motion: reduce) { * { transition: none } }';
const page = (css, body, head = '') => `<!DOCTYPE html><html lang=en><meta name=viewport content="width=device-width"><title>t</title>${head}<style>body{margin:0;background:#fefdfc;font:16px/1.5 sans-serif}button,input{font:inherit}${css}</style><body>${body}`;
const B = '<button class=b style="touch-action:manipulation">Save it</button>';
const tall = '<main><h1 style="font-size:60px">Title</h1><p>Text</p><div style="height:3000px"></div></main>';

// [what should be true, script, html, test of the result, options]
const cases = [
  // feel_page: curves
  ['a slow start written as linear() is found', 'feel_page.js', page('.b{transition:translate .2s linear(0, .01 20%, .05 40%, 1)}', B), (r) => any(r.fail, 'Starts slowly')],
  ['linear(0, 1) is a constant speed', 'feel_page.js', page('.b{transition:translate .2s linear(0, 1)}', B), (r) => any(r.warn, 'constant speed')],
  ['the spring tokens pass', 'feel_page.js', page('.b{transition:translate .33s linear(0, .09, .264, .441, .593, .712, .8, .863, .908, .938, .959, .973, .982, .989, .993, .995, 1)}' + HOVER + CALM, B), (r) => !any(r.fail, 'Starts slowly') && !any(r.warn, 'constant speed') && !any(r.warn, 'nine tenths')],
  ['steps() is left alone', 'feel_page.js', page('.b{transition:translate .2s steps(4)}', B), (r) => !any(r.fail, 'Starts slowly') && !any(r.warn, 'nine tenths')],
  ['ease is still found', 'feel_page.js', page('.b{transition:translate .2s ease}', B), (r) => any(r.fail, 'Starts slowly')],
  // feel_page: reading the styles
  ['nested hover and press count', 'feel_page.js', page('.b{ @media (hover: hover) { &:hover { background: #124 } } &:active { scale: .97 } }' + CALM, B), (r) => !any(r.warn, 'No hover') && !any(r.warn, 'No pressed') && !any(r.fail, 'Hover outside')],
  ['nested rules do not cover other controls', 'feel_page.js', page('.b{ @media (hover: hover) { &:hover { background: #124 } } &:active { scale: .97 } }' + CALM, B + '<button id=plain>Other one</button>'), (r) => any(r.warn, 'No hover style: button#plain') && any(r.warn, 'No pressed style: button#plain')],
  ['media inside :hover, as Tailwind 4 writes it', 'feel_page.js', page('.hover\\:x{ &:hover { @media (hover: hover) { background: #124 } } } .active\\:y{ &:active { scale: .97 } }' + CALM, '<button class="hover:x active:y">Save it</button>'), (r) => !any(r.fail, 'Hover outside') && !any(r.warn, 'No hover') && !any(r.warn, 'No pressed')],
  ['nested hover without a media query is found', 'feel_page.js', page('.b{ &:hover { background: #124 } }' + CALM, B), (r) => any(r.fail, 'Hover outside')],
  ['nested hover that moves the control is found', 'feel_page.js', page('.b{ @media (hover: hover) { &:hover { translate: 0 -4px } } }' + CALM, B), (r) => any(r.fail, 'Hover moves')],
  ['lists inside :is() are not cut in half', 'feel_page.js', page('@media (hover: hover) { :is(.a, :not(.z), .c):hover { background: #124 } } .b:active { scale: .97 }' + CALM, B), (r) => !any(r.warn, 'No hover')],
  ['@import is read', 'feel_page.js', page('', B, '<link rel=stylesheet href="/import.css">'), (r) => !any(r.warn, 'No hover') && !any(r.fail, 'reduced-motion')],
  ['adopted style sheets are read', 'feel_page.js', page('', B + `<script>const s=new CSSStyleSheet();s.replaceSync(${JSON.stringify(HOVER + CALM)});document.adoptedStyleSheets=[s]</script>`), (r) => !any(r.warn, 'No hover') && !any(r.fail, 'reduced-motion')],
  ['a sheet that cannot be read is said aloud, not blamed', 'feel_page.js', page('.z{color:red}', B, '<link rel=stylesheet href="http://127.0.0.1:OTHER/far.css">'), (r) => any(r.warn, 'could not be read') && !any(r.fail, 'reduced-motion') && !any(r.warn, 'No hover')],
  ['a sheet that only holds fonts does not stop the checks', 'feel_page.js', page('.z{color:red}', B, '<link rel=stylesheet href="http://use.typekit.net/far.css">'), (r) => any(r.warn, 'No hover') && !any(r.warn, 'could not be read')],
  [':is(:hover, :focus-visible) counts as a hover style', 'feel_page.js', page('@media (hover: hover) { .b:is(:hover, :focus-visible) { background: #124 } }', B), (r) => !any(r.warn, 'No hover')],
  ['moving only an ::after on hover is fine', 'feel_page.js', page('@media (hover: hover) { .b:hover::after { translate: 4px 0 } }', B), (r) => !any(r.fail, 'Hover moves') && !any(r.warn, 'No hover')],
  ['the same when no sheet can be read', 'feel_page.js', '<!DOCTYPE html><html lang=en><link rel=stylesheet href="http://127.0.0.1:OTHER/far.css"><body>' + B, (r) => any(r.warn, 'could not be read') && !any(r.fail, 'No focus style')],
  // feel_page: focus
  ['a ring on the wrapper counts', 'feel_page.js', page('input{outline:0;border:0}.w{display:inline-block;border:1px solid #777}.w:focus-within{box-shadow:0 0 0 3px #06c}', '<div class=w><input aria-label=Name></div>'), (r) => !any(r.fail, 'No visible focus')],
  ['a whole form that lights up is not a ring', 'feel_page.js', page('input{outline:0}form{padding:20px}form:focus-within{box-shadow:0 0 0 3px #06c}', '<form>' + '<label>Name <input></label>'.repeat(5) + '</form>'), (r) => any(r.fail, 'No visible focus')],
  ['a pale shadow ring is found', 'feel_page.js', page('.b{border:0}.b:focus-visible{outline:0;box-shadow:0 0 0 3px #dde6f5}', B), (r) => any(r.warn, 'Focus ring under 3:1')],
  ['a strong shadow ring with a gap passes', 'feel_page.js', page('.b{border:0}.b:focus-visible{outline:0;box-shadow:0 0 0 2px #fefdfc,0 0 0 4px #06c}', B), (r) => !any(r.warn, 'Focus ring') && !any(r.fail, 'No visible focus')],
  ['an outline the colour of the button passes', 'feel_page.js', page('.b{background:#06c;color:#fff;border:0}.b:focus-visible{outline:2px solid #06c;outline-offset:2px}', B), (r) => !any(r.warn, 'Focus ring')],
  ['a ring drawn by ::after counts', 'feel_page.js', page('.b{position:relative}.b:focus-visible{outline:0}.b:focus-visible::after{content:"";position:absolute;inset:-4px;border:2px solid #06c}', B), (r) => !any(r.fail, 'No visible focus')],
  ['no focus style at all is found', 'feel_page.js', page('.b:focus{outline:0}', B), (r) => any(r.fail, 'No visible focus')],
  // feel_page and the others on an older browser
  ...['feel_page.js', 'audit_page.js', 'stress_page.js'].map((s) => [`${s} runs without checkVisibility and :has`, s, page(HOVER, B + tall), (r) => !!r.viewport, { before: 'delete Element.prototype.checkVisibility; const m = Element.prototype.matches, c = Element.prototype.closest, s = CSS.supports; Element.prototype.matches = function (q) { if (/:has\\(/.test(q)) throw new SyntaxError(q); return m.call(this, q); }; Element.prototype.closest = function (q) { if (/:has\\(/.test(q)) throw new SyntaxError(q); return c.call(this, q); }; CSS.supports = (...a) => /:has/.test(a[0]) ? false : s.apply(CSS, a);' }]),
  // audit_page
  ['a page under an open dialog is still a page (body locked)', 'audit_page.js', page('body{overflow:hidden}', tall), (r) => r.info.kind === 'page'],
  ['the same when html and body are locked at full height', 'audit_page.js', page('html,body{height:100%;overflow:hidden}', tall), (r) => r.info.kind === 'page'],
  ['the same when body is fixed in place', 'audit_page.js', page('html{overflow:hidden}body{position:fixed;width:100%;top:-200px}', tall), (r) => r.info.kind === 'page'],
  ['an app screen is an app screen', 'audit_page.js', page('body{height:100dvh;overflow:hidden;display:grid;grid-template-columns:200px 1fr}aside{overflow:auto}', '<aside><div style="height:3000px">List</div></aside><main><h1>Tool</h1></main>'), (r) => r.info.kind === 'app screen'],
  ['shifts far apart are not added up', 'audit_page.js', page('', tall + '<script>window.PerformanceObserver=class{observe(o){this.t=o.type}disconnect(){}takeRecords(){return this.t==="layout-shift"?[{value:.06,startTime:100},{value:.06,startTime:4000},{value:.06,startTime:9000}]:[]}}</script>'), (r) => r.info.loading.layoutShift === .06],
  ['shifts close together are', 'audit_page.js', page('', tall + '<script>window.PerformanceObserver=class{observe(o){this.t=o.type}disconnect(){}takeRecords(){return this.t==="layout-shift"?[{value:.06,startTime:100},{value:.06,startTime:700}]:[]}}</script>'), (r) => r.info.loading.layoutShift === .12],
  ['a picture 2.4 times too large is found on any screen', 'audit_page.js', page('', '<img alt=x width=200 height=100 src="/w480.png">'), (r) => any(r.warn, 'Pictures much larger')],
  ['a picture twice as large is fine', 'audit_page.js', page('', '<img alt=x width=240 height=100 src="/w480.png">'), (r) => !any(r.warn, 'Pictures much larger')],
  ['a 3x picture chosen by srcset on a 3x phone is fine', 'audit_page.js', page('', '<img alt=x width=160 height=80 src="/w160.png" srcset="/w160.png 1x, /w480.png 3x">'), (r) => !any(r.warn, 'Pictures much larger'), { scale: 3 }],
  // type_page
  ['text cut by a box around it is found', 'type_page.js', page('.c{height:3rem;max-height:48px;overflow:hidden}p{margin:0;font-size:1rem}', '<div class=c><p>Two lines of text<br>that fit for now</p></div>'), (r) => any(r.large, 'Cut at 200% text')],
  ['text in a panel that scrolls is not cut', 'type_page.js', page('.c{height:48px;overflow:auto}p{margin:0;font-size:1rem}', '<div class=c><p>Two lines of text<br>that fit for now</p></div>'), (r) => !any(r.large, 'Cut')],
  ['a layout that switches in em is not called cut', 'type_page.js', page('.c{display:grid;grid-template-columns:28rem 1fr;overflow:hidden;white-space:nowrap}p{margin:0}@media (max-width: 60em){.c{display:block;white-space:normal}}', '<div class=c><p>First</p><p>A column of text that needs about three hundred pixels here and then quite a few more of them to fit on its one line, whole</p></div>'), (r) => !any(r.large, 'Cut at 200%')],
  ['px text is named for what it is', 'type_page.js', page('p{font-size:16px}', '<p>Sixteen pixels</p>'), (r) => any(r.large, 'browser zoom')],
  ['a headline in rem held back by the screen is fine', 'type_page.js', page('h1{font-size:clamp(min(3.5rem, 5vw), 4vw, 6rem)}', '<h1>Headline</h1>'), (r) => !any(r.large, 'Ignores')],
  ['the same when it has no room to grow at all', 'type_page.js', page('h1{font-size:clamp(2rem, 6vw, 5rem)}', '<h1>Headline</h1>'), (r) => !any(r.large, 'Ignores')],
  ['a headline in px is still found', 'type_page.js', page('h1{font-size:60px}', '<h1>Headline</h1>'), (r) => any(r.large, 'h1 "Headline"')],
  ['a headline sized only by the screen is still found', 'type_page.js', page('h1{font-size:6vw}', '<h1>Headline</h1>'), (r) => any(r.large, 'h1 "Headline"')],
  ['small text held back by the screen is still found', 'type_page.js', page('p{font-size:min(1rem, 1.3vw)}', '<p>Small words</p>'), (r) => any(r.large, 'p "Small words"')],
  ['the page is put back after an error', 'type_page.js', page('', '<p>Text</p>'), (r) => r.rootAfter === '' && r.stylesAfter === 1, { before: 'let n = 0; const g = window.getComputedStyle; window.getComputedStyle = (...a) => { if (document.documentElement.style.fontSize && ++n > 2) throw new Error("stop"); return g(...a); };', wrap: (s) => `(async () => { try { await ${s.trim().replace(/;$/, '')} } catch {} return { rootAfter: document.documentElement.style.fontSize, stylesAfter: document.querySelectorAll('style').length }; })()` }],
  // stress_page
  ['phrases that wrap in one sentence do not collide', 'stress_page.js', page('p{width:360px}', '<p><a href="#">Read the guide to moving</a> <b>before you call us</b></p>'), (r) => !any(r.longer, 'Text runs into text')],
  ['two labels that do collide are found', 'stress_page.js', page('.r{position:relative;height:30px;width:400px}.r span{position:absolute;white-space:nowrap}.r .k{left:150px}', '<div class=r><span>Eighteen letters ok</span><span class=k>Second</span></div>'), (r) => any(r.longer, 'Text runs into text')],
  ['text cut by a clip-path on the edge is found', 'stress_page.js', page('.r{clip-path:inset(0 round 8px);width:150px;white-space:nowrap}', '<div class=r>A label that fits</div>'), (r) => any(r.longer, 'Cut off at the side')],
  ['text wiped away by a clip-path is left alone', 'stress_page.js', page('.r{clip-path:inset(0 100% 0 0)}.k{width:150px;white-space:nowrap;background:#ddd}', '<div class=r><div class=k>A label that fits</div></div>'), (r) => !r.longer.length],
  // drive_frames
  ...[['the tall section', '.story'], ['the sticky part inside it', '.stage']].map(([t, q]) => [`beat() works on ${t}`, 'drive_frames.js', page('.story{height:400vh}.stage{position:sticky;top:0;height:100vh}', `<div style="height:500px"></div><div class=story><div class=stage>Hi</div></div><div style="height:900px"></div>`), (r) => Math.abs(r.y - (500 + .5 * 3 * r.h)) < 3, { wrap: (s) => `(async () => { await ${s.trim().replace(/;$/, '')}; scrollTo(0, 900); return { y: await beat('${q}', .5), h: innerHeight }; })()` }]),
  ['beat() says which selector is missing', 'drive_frames.js', page('', tall), (r) => r.error.includes('.nope'), { wrap: (s) => `(async () => { await ${s.trim().replace(/;$/, '')}; try { await beat('.nope', .5) } catch (e) { return { error: String(e.message) } } return { error: '' }; })()` }],
];

const files = { '/import.css': `@import url("/deep.css");`, '/deep.css': HOVER + CALM, '/far.css': HOVER + CALM };
const serve = (port = 0) => new Promise((r) => { const s = createServer((q, a) => {
  const u = decodeURIComponent(q.url).split('?')[0], c = u.match(/^\/case(\d+)$/), w = u.match(/^\/w(\d+)\.png$/);
  if (c) { a.setHeader('content-type', 'text/html; charset=utf-8'); return a.end(cases[c[1]][2].replaceAll('OTHER', String(far.address().port))); }
  if (w) { a.setHeader('content-type', 'image/svg+xml'); return a.end(`<svg xmlns="http://www.w3.org/2000/svg" width="${w[1]}" height="${w[1] / 2}"/>`); }
  a.setHeader('content-type', 'text/css'); a.end(files[u] || '');
}); s.listen(port, '127.0.0.1', () => r(s)); });
const far = await serve(), near = await serve();

const browser = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => p && existsSync(p));
if (!browser) { console.log('No Chrome, Edge or Chromium found. Set CHROME to its path'); process.exit(1); }
const profile = mkdtempSync(join(tmpdir(), 'afterglow-'));
const child = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-sandbox', `--host-resolver-rules=MAP use.typekit.net 127.0.0.1:${far.address().port}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const address = await new Promise((r, no) => { let t = ''; child.stderr.on('data', (d) => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) r(m[0]); }); setTimeout(() => no(new Error('The browser did not start')), 20000); });
const ws = new WebSocket(address); await new Promise((r) => { ws.onopen = r; });
let id = 0; const waiting = new Map(), loaded = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)(d); waiting.delete(d.id); } else if (d.method === 'Page.loadEventFired') loaded.get(d.sessionId)?.(); };
const send = (method, params = {}, sessionId) => new Promise((r, no) => { const n = ++id; waiting.set(n, (d) => d.error ? no(new Error(`${method}: ${d.error.message}`)) : r(d.result)); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });

const run = async ([, script, , test, o = {}], i) => {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  try {
    await send('Page.enable', {}, s); await send('Emulation.setFocusEmulationEnabled', { enabled: true }, s);
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: o.scale || 1, mobile: false }, s);
    const ready = new Promise((r) => loaded.set(s, r)); await send('Page.navigate', { url: `http://127.0.0.1:${near.address().port}/case${i}` }, s); await ready;
    if (o.before) await send('Runtime.evaluate', { expression: `{${o.before}}` }, s);
    const text = source(script), got = await send('Runtime.evaluate', { expression: o.wrap ? o.wrap(text) : text, awaitPromise: true, returnByValue: true }, s);
    if (got.exceptionDetails) return 'stopped: ' + (got.exceptionDetails.exception?.description || '').split('\n')[0];
    try { return test(got.result.value) ? '' : 'got ' + JSON.stringify(got.result.value, (k, v) => k === 'info' ? { kind: v.kind } : v).slice(0, 420); } catch (e) { return String(e); }
  } finally { await send('Target.closeTarget', { targetId }); }
};
let bad = 0; const started = Date.now(), results = [];
await Promise.all(Array.from({ length: 6 }, async (_, k) => { for (let i = k; i < cases.length; i += 6) results[i] = await run(cases[i], i).catch((e) => String(e)); }));
results.forEach((r, i) => { if (r) { bad++; console.log(`FAIL ${cases[i][1]}: ${cases[i][0]}\n     ${r}`); } });
console.log(`${cases.length - bad} of ${cases.length} passed in ${((Date.now() - started) / 1000).toFixed(1)}s`);
await send('Browser.close').catch(() => {}); near.close(); far.close();
await new Promise((r) => { child.on('exit', r); setTimeout(r, 3000); }); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
process.exit(bad ? 1 : 0);

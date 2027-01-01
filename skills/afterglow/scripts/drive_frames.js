/*
 * For a page that is open but not being drawn: a browser pane behind another window, or a headless tab that is not painting.
 * There, requestAnimationFrame never fires and scrolling sends no events, so scroll stories look broken when they are not.
 * This runs the page's frames from a timer and adds three helpers. Use it for testing only, never in the delivered page.
 *
 * How to run: load the page, take one screenshot (that draws the frame the page is already waiting for), then pass this
 * whole file as the code to evaluate. It returns "frames already run" if the page is being drawn normally, and then changes
 * nothing but adding the helpers. Otherwise use, each with await, and then take the screenshot:
 *   at('#price', -80)   scroll so that the element is 80px below the top of the window
 *   beat('.story', .4)  scroll to 40% of a pinned section (the tall one, or the part of it that sticks)
 *   rest(500)           wait half a second
 * Say in the delivery that smoothness and loading time could not be measured this way.
 */
(async () => {
  const runs = await Promise.race([new Promise((r) => requestAnimationFrame(() => r(true))), new Promise((r) => setTimeout(() => r(false), 600))]);
  const rest = (ms) => new Promise((r) => setTimeout(r, ms));
  const go = async (y) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, y); dispatchEvent(new Event('scroll')); await rest(1500); return Math.round(scrollY); };
  window.rest = rest;
  const need = (q) => { const e = document.querySelector(q); if (!e) throw new Error(`Nothing on this page matches ${q}`); return e; };
  const track = (e) => {                                       // the tall section. Given the part that sticks, the section it sticks in
    if (e.offsetHeight > innerHeight + 1) return e;
    for (let n = e; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === 'sticky' || n.parentElement.matches('.pin-spacer')) return n.parentElement;
    return e;
  };
  window.at = (q, offset = 0) => go(need(q).getBoundingClientRect().top + scrollY + offset);
  window.beat = (q, share) => { const e = track(need(q)), far = e.offsetHeight - innerHeight; if (far < 1) throw new Error(`${q} is no taller than the window, so it has no beats. Use at()`); return go(e.getBoundingClientRect().top + scrollY + share * far); };
  if (runs) return 'frames already run';
  const channel = new MessageChannel(), waiting = new Map();
  let id = 0, last = 0;
  channel.port1.onmessage = () => {
    const now = performance.now();
    if (now - last < 15) return channel.port2.postMessage(0);
    last = now;
    const due = [...waiting.values()]; waiting.clear();
    for (const f of due) { try { f(now); } catch (e) { console.error(e); } }
    if (waiting.size) channel.port2.postMessage(0);
  };
  window.requestAnimationFrame = (f) => { waiting.set(++id, f); if (waiting.size === 1) channel.port2.postMessage(0); return id; };
  window.framesDriven = true;                                  // audit_page.js then leaves loading time out
  window.cancelAnimationFrame = (n) => { waiting.delete(n); };
  await go(scrollY);
  return 'frames are now driven by a timer';
})()

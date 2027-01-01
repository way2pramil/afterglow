/*
 * Counts what a job costs the hand: presses, pointer travel, and how hard the targets are to hit.
 * Use it to compare two versions of a screen, or to find the job with the longest walk. For testing only.
 *
 * How to run: pass this whole file as the code to evaluate. It adds effort(), then call it with your own jobs:
 *   await effort({
 *     'Rename a cue': ['.cue[aria-current=true]', '.more', '#menu button'],
 *     'Set a level':  ['.chan:nth-of-type(3)', ['#lv', 'drag', 80]],
 *   }, '.stage')
 * A step is a selector, or [selector, kind, distance]:
 *   'click' (default)  the element is measured and then really clicked, so that the next step exists. Mind what it does
 *   'drag'             one press, and the distance in px is added to the travel. Nothing is moved
 *   'hover'            the hand stops there long enough for something to open, without a press
 *   'rest'             where the hand goes without pressing, for instance a field that should already have focus
 * The second argument is where the hand starts each job (default: the middle of the window).
 *
 * Returns per job: presses, travel in px, share of the window's diagonal, seconds (Fitts's law, .1 + .15 * log2(d / size + 1) a move:
 * an estimate to compare versions with, not a promise), and the longest single move.
 */
window.effort = async (jobs, from) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), diagonal = Math.hypot(innerWidth, innerHeight), out = {};
  const middle = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, Math.max(4, Math.min(r.width, r.height))]; };
  for (const [job, steps] of Object.entries(jobs)) {
    const start = from && document.querySelector(from);
    let at = start ? middle(start) : [innerWidth / 2, innerHeight / 2], travel = 0, presses = 0, seconds = 0, longest = [0, ''], missing = null;
    for (const step of steps) {
      const [q, kind = 'click', far = 0] = [].concat(step), e = typeof q === 'function' ? q() : document.querySelector(q);
      const r = e?.getBoundingClientRect();
      if (!r?.width || !r.height) { missing = String(q); break; }
      /* the hand stops as soon as it is over the target, so a wide target is nearer than its middle */
      const m = middle(e), p = [Math.min(r.right - 4, Math.max(r.left + 4, at[0])), Math.min(r.bottom - 4, Math.max(r.top + 4, at[1]))];
      const to = kind === 'drag' ? m : p, d = Math.hypot(to[0] - at[0], to[1] - at[1]);
      if (d > 2) seconds += .1 + .15 * Math.log2(d / m[2] + 1);
      if (d > longest[0]) longest = [d, String(q)];
      travel += d + far; at = [to[0] + far, to[1]];
      if (kind === 'hover') { for (const t of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter']) e.dispatchEvent(new (t[0] === 'p' ? PointerEvent : MouseEvent)(t, { bubbles: t.endsWith('over'), pointerType: 'mouse' })); await wait(450); seconds += .12; }
      if (kind === 'rest' || kind === 'hover') continue;
      presses++;
      if (kind === 'click') { e.click(); await wait(350); }
    }
    out[job] = missing ? { missing } : { presses, travel: Math.round(travel), ofScreen: Math.round(travel / diagonal * 100) + '%', seconds: +seconds.toFixed(2), longest: `${Math.round(longest[0])}px to ${longest[1]}` };
  }
  return out;
};
'effort() is ready'

# Microdetail

Contents: why this removes the AI look · type · materials · rest and awake · specific content · scroll reveals · the zoom pass · the detail inventory

Read this for every build, after the cut in `clarity.md`, and again after the first render. It finishes what is left. It is not a reason to add. It is the longest part of the work and the part that is usually skipped. Its two companions hold the exact values: `feel.md` for everything that moves or answers, `surfaces.md` for shadow, corners, padding, blur, contrast and when to use a box.

## Why this removes the AI look

A page looks machine-made when every part was drawn once, at one level of zoom, in one state. It is rarely the pattern's fault. clerk.com uses small coloured labels above headings, card grids and purple, all things people call slop, and still reads as careful professional work, because someone finished each part: the shadow, the corner inside the corner, the button going down, the date on the log entry, the edge where a mock-up fades out.

So removing patterns from a list is not enough. Take the patterns you need, and finish them to a depth nobody would reach by default. The test is a close crop: cut any 300 by 300 pixel square out of the page. There should be a decision in it.

Studied on clerk.com, January 2027. Learn the depth, not the look.

## Type at working size

Sizes and tracking are in `visual-direction.md`. At close range, also:

- A mock-up set in 17px body text looks like a toy. Product illustrations, tables and logs use the interface size. Running text that people must read does not.
- Inside an interface, hierarchy comes from weight (450, 560, 600) and two greys, at one size.
- Look at the numerals your font gives. Tabular figures in some fonts have slashed zeros that turn a price into code. Right-aligned normal figures are often better. Give a running timer a fixed-width box so that it does not jitter.

## Materials

- Surfaces that catch light have a slight gradient, about 2 to 4% from top to bottom. Nobody should notice it as a gradient.
- Borders inside a panel are lighter than the panel's own edge. Use dashed for "not yet" or "optional", hatching for "unavailable", a dot grid or fine guide lines for a working surface, and fade those out at the ends with a mask.
- Anything cropped should look deliberately cropped. Fade its edge with a mask or run it off the page. Never stop mid-row.
- Every illustration on the page shares one light direction, one radius family, one shadow set and one line weight.

## Rest and awake

Good product illustrations have two states. At rest they are quiet and half-filled. In view, or on hover, they wake with specific data: a toggle goes on, a row gets its tick, the booking lands in the open slot, the tag gets its colour. Design both. The change is the explanation, so it needs no caption.

Do not use grey bars for text. Write the text. The same goes for charts: a bar made of plain coloured blocks looks unfinished at any size. Put inside each block what it stands for, such as the amount and a small picture of the thing, and drop labels by container width when a block gets narrow.

## Specific content

Detail is mostly information. Compare "New booking" with "First visits, 2 children. 10:00 to 11:00, chair 1". For every artifact write:

- who, when, how long, which one, from where, and what happened next
- one awkward real-life case (a lunch hour, a cancelled slot, a caller who asks if this is a robot)
- something that agrees with another part of the page, because consistency is the proof that somebody thought about it

Use reserved values: 555-01xx phone numbers, example.com addresses, made-up names. Label invented content as an example. This freedom stops at the edge of the artifact: in headings, stories and proof, a charming invented detail is a false claim (`voice.md`).

Then let the page know things: the visitor's local time in the header, today's date on the receipt, their own opening hours on the door of the scene, their company name on the sign as they type it. One or two of these do more than any animation.

## Scroll reveals

Reveal sections with scrolling, and make every reveal explain something. "Everything fades up 20px" is the default and says nothing. Before writing one, finish this sentence: *as it comes into view, the visitor watches ___ happen.*

| The section says | The reveal |
|---|---|
| Here is how a call goes | Pin the panel. Scrolling plays it: playhead, timer, messages at their moments, result landing in the calendar |
| This is how big the problem is | A line sweeps across the data and counts as it goes, then leaves |
| Setup is three steps | Each panel's toggles, ticks and replies switch on in order, and the link to the next step lights |
| This is what it costs | The receipt prints out of a slot, in steps, with a torn edge |
| Before and after | A divider moves with the scroll and can then be dragged |

Rules that keep it professional:

- **Scrubbed, not triggered.** Progress comes from the section's position, so it runs backwards and at any speed. Native scrolling, never captured.
- **Finished by reading position.** Complete it by the time the section's top is about a third of the way down the window. Nobody should wait for content.
- **Never blank.** The container, heading and quiet version are visible from the start. Only the change is revealed.
- **No layout movement.** Reserve the full height, and change opacity, transform, clip-path and colour.
- **Two to four different reveals on a page,** each suited to its section. The other sections stand still, which is what makes these noticed. One pinned story and one pinned product demonstration is the limit.
- **Linear to the scroll, eased on the switch.** What is tied to the scroll position follows it directly. What is switched on at a point along the way, such as a tick, uses the curves in `feel.md`.
- **Static fallback.** Without script or with reduced motion, everything shows its finished state. On small screens, drive the same progress from position without pinning.

```js
const unit = (v) => Math.min(1, Math.max(0, v));
const parts = [...document.querySelectorAll('[data-scrub]')].map((el) => ({ el, kids: [...el.querySelectorAll('[data-at]')] }));
function follow() {                                   // called once per frame after a scroll event
  const vh = innerHeight;
  for (const s of parts) {
    const q = unit((vh * .9 - s.el.getBoundingClientRect().top) / (vh * .58));
    s.kids.forEach((k) => k.classList.toggle('in', q >= +k.dataset.at));   // data-at=".4"
    s.el.style.setProperty('--q', q);                 // for sweeps, clips and printing
  }
}
```

```js
// Pinned playback: a tall section, a sticky inner, n items
const r = section.getBoundingClientRect(), g = unit(-r.top / (r.height - innerHeight)) * n;
const i = Math.min(n - 1, Math.floor(g));
play(i, unit((g - i) / .82));                         // the last 18% holds still so the result can be read
```

Pin only when the whole panel fits the window (`min-width` and `min-height` query). Clicking an item scrolls to its moment, so that click and scroll never disagree. Hide start states only under a class that script adds, such as `.js .row:not(.in)`.

## The zoom pass

After the first render, do this for each section. Budget as much effort for it as for the first build.

1. Crop the section in quarters and look at each at full size or larger. Whole-page screenshots hide everything in this file.
2. In each crop ask: where is the light? do the corners nest? what is this text's job? is any line touching, missing or doubled? is anything clipped by accident? do the numbers add up?
3. Hover, press, focus and drag every control and capture each state. Run `scripts/feel_page.js` first, so that your eyes are free for what a script cannot see.
4. Scroll each reveal slowly, then backwards, and stop in the middle. The middle should look designed too.
5. Write down what you found. Fewer than five faults in a section on the first pass means you looked too quickly.

## The detail inventory

Before delivery, count for each section. Under the minimum means the section is unfinished, so go back to it.

| | Minimum |
|---|---|
| Real pieces of information in its artifact | 8 |
| Distinct states it can show | 2 |
| Levels of depth, used with a reason (recessed, flat, raised) | 2 |
| A reaction to the visitor (hover, scroll, input) | 1 |
| A detail only a careful person would notice | 1 |
| Something that agrees with another section | 1 |

Text-only sections such as questions are exempt from the first three. Detail does not mean more: fill the parts you have before adding any. The information belongs inside the artifact, where it is looked at, and not on the surface, where it has to be read. If a section gets busy, remove an element and finish the rest.

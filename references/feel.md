# Feel

Contents: one rule first · timing · curves · springs · hover · press · slide and drag · appearing and leaving · links and icons · icons that move · buttons that answer · every control, every state · how to test it

This file owns everything that moves or answers the visitor: hover, click, slide, easing, springs, control states and icons. `surfaces.md` owns everything that stands still. Scroll reveals are in `microdetail.md`. Other files may mention these things, but the numbers live here.

Measured on clerk.com, linear.app and vercel.com, January 2027: colour changes on controls take 100 to 200ms, all three press buttons by shrinking them to about .97, and most links carry no icon (1 in 4 or fewer do).

## One rule first

**The page answers at once, then settles softly.** A control changes within a frame or two of being touched. What follows slows down into place. So every movement a person starts is fast at the beginning and slow at the end. Nothing eases in, because a slow start feels like lag.

Then ask how often it will be seen. Something used a hundred times a day, or started from the keyboard, should be nearly instant. Keep the flourish for first visits, rare moments and the ending.

## Timing

**Nine tenths of the way within 200ms.** That is what people feel, not the length written in the code. A curve that leaves fast and settles slowly can be 330ms long and still feel instant, because it is nearly there after 160. Plain `ease` at 330ms only gets there after 205 and feels slow. So the table gives full lengths, and everything above the signature row passes this rule with the curves below.

| What | In | Out |
|---|---|---|
| Hover: colour, edge, underline | 120ms | 120ms |
| Press | 60ms down | spring back, about 300ms |
| Tooltip, menu, small popover | 180ms | 120ms |
| Something moving from one place to another: switch, selected pill, tab line | spring, about 330ms | the same |
| Accordion, drawer, sheet, dialog | 280ms | 200ms |
| Signature moment, once | 400 to 700ms | |
| Change in a whole scene, such as day to night | up to 1s | |

Things that leave are quicker than things that arrive, by about a quarter or more. Press is the one exception: it goes down at once and comes back softly, like a real key.

When two properties change in one control, let the second finish 60 to 100ms after the first. In a list, stagger by 30 to 40ms and stop at six items, so that nobody waits for the last row.

## Curves

Four curves for the whole page, as tokens:

```css
:root {
  --ease-hover:  cubic-bezier(.25, .46, .45, .94);  /* colour and edges */
  --ease-arrive: cubic-bezier(.16, 1, .3, 1);       /* things that appear, grow or settle */
  --ease-travel: cubic-bezier(.32, .72, 0, 1);      /* drawers, sheets, accordions, large movement */
  --spring: linear(0, .09, .264, .441, .593, .712, .8, .863, .908, .938, .959, .973, .982, .989, .993, .995, 1);  /* 330ms, no overshoot */
  --spring-lively: linear(0, .085, .269, .473, .658, .803, .907, .974, 1.012, 1.029, 1.033, 1.03, 1.024, 1.017, 1.011, 1.006, 1);  /* 300ms, 3% overshoot */
}
```

- All of them ease out. Do not use `ease-in`, and do not use `ease-in-out` or the browser's plain `ease` for anything a person starts.
- `linear` is for two things: progress that follows the scroll or a finger, and something that turns or plays at a constant speed.
- A loop inside a scene, such as a boat rocking, may use `ease-in-out`, since nobody started it.
- Mechanical things can move in `steps()`: a flap display, a printed receipt, a clock hand.

## Springs

A spring has no fixed length. It carries the speed it already had, so it can be caught and turned round halfway without a jerk. Use one wherever something is **dragged, thrown, switched or slid between places**. Use a curve for colour, opacity and anything that only appears.

- **No overshoot by default.** Text, panels, prices and anything that travels more than about 60px settle without bouncing.
- **A little overshoot, 3% at most,** for small solid things: a switch thumb, a tick, a press coming back, an item landing in its slot.
- No overshoot where a wall would stop it. A switch thumb must not leave its track, so leave room or use the plain spring.
- The CSS tokens above suit a simple A to B. Anything let go of by a hand needs the real thing, because it must start at the speed of the hand:

```js
// x follows target. Call to(target) at any time, even mid-flight. kick is the release speed in px/s
function spring(draw, { k = 600, c = 49, x = 0 } = {}) {          // c = 2 * sqrt(k) never overshoots, c = 36 is lively
  let v = 0, goal = x, last = 0, on = false;
  const step = (t) => {
    let dt = Math.min(.064, (t - last) / 1000); last = t;
    for (; dt > 0; dt -= .004) { const h = Math.min(.004, dt); v += (k * (goal - x) - c * v) * h; x += v * h; }
    if (Math.abs(v) < 5 && Math.abs(goal - x) < .1) { x = goal; v = 0; on = false; } else requestAnimationFrame(step);
    draw(x);
  };
  return { to(target, kick = v) { goal = target; v = kick; if (!on) { on = true; last = performance.now(); requestAnimationFrame(step); } }, set(at) { x = goal = at; v = 0; draw(x); }, get x() { return x; } };
}
```

With reduced motion, call `set` in place of `to`.

## Hover

Hover says "this can be pressed" and shows what will happen. So anything pressable reacts, and nothing else does.

- Change one or two things: ground, edge, underline, brightness. The item under the pointer never loses contrast. Fading it to 60% makes it look switched off at the moment of interest.
- **The hit area never moves.** If something lifts, move the part inside it. Otherwise it slides out from under the pointer and flickers at the edge.
- Nothing beside it moves either. No bold on hover, no border that adds a pixel.
- A card that is one link reacts as one surface, and its whole area can be pressed. A card with several controls inside does not react itself.
- Between neighbours, such as menu items or tabs, one shared highlight slides from item to item. It fades in on the first item and does not slide in from nowhere.
- **Or quiet the others.** In a small group of equals, such as a footer list, a legend or the parts of a chart, the rest can step back to about half strength while one is pointed at. It is calmer than making one louder. Use it only where the labels are short, not for text someone is reading, not on a whole menu while the pointer merely crosses it (wait 80ms), and do the same for keyboard focus. A group gets a sliding highlight or this, never both.
- Tooltips wait 400ms the first time, then open at once for the neighbours.
- Put hover changes inside `@media (hover: hover) and (pointer: fine)`, because a tap leaves them stuck on a phone. Touch gets the press state instead.

## Press

- React when the finger goes down, act when it comes up. Sliding off cancels. Native buttons do this already.
- Choose **one** press for the whole page and use it everywhere. Either it shrinks (`scale: .97`, for soft, flat controls) or it sinks (down 1 to 2px while the shadow under it closes, for controls drawn as solid objects). Not both.
- Shrink by about the same few pixels at every size: .97 for a button, .985 for a wide row, .995 for a card. A large panel at .97 lurches.
- The face gets slightly darker and its light top edge goes.
- `touch-action: manipulation`, and replace the grey tap flash with your own press state. Labels on controls are not selectable.
- If the answer takes more than about 300ms, show that it is working, and ignore further presses. The result appears where the person is already looking.
- **Nothing beside it moves when its words change.** "Copy" and "Copied" share one grid cell, so the button is always as wide as the longer one. The same for a spinner, a count and an error line: reserve the place.

## Slide and drag

- While held, it follows the finger exactly. No easing and no delay. On release, the spring takes over at the speed of the hand.
- Past an end it resists: move it `over / (1 + over / 60)` pixels, and let it come back.
- Decide where it lands from speed as well as distance. A quick flick of 30px is enough.
- Selected states **travel**. In a segmented control, one thumb moves between the options. Two boxes that fade in turn look like two separate things. Give the options equal widths, so that the thumb is one `translateX(calc(var(--i) * 100%))`. A sliding line of changing length is a 100px bar with `translateX` and `scaleX`. Made from a 1px bar, rounding makes it stick out.
- Content changed by a tab or a step moves 8 to 24px in the direction of travel while it fades. Going back reverses it. Not the full width of the page.
- Anything that reorders moves to its new place. It does not jump.
- Everything that can be dragged also works by click and by keyboard, and with those it moves at once.

## Appearing and leaving

- **Grow from the cause.** A menu or tooltip scales from the control that opened it, from .96 and never from zero. A dialog grows from its own centre. A new item comes from where it was made.
- It leaves the way it came.
- Use transitions for anything that can be reversed halfway, since keyframes start again from the beginning.
- Name the properties. Never `transition: all`. Animate `transform`, `opacity`, `clip-path` and colour. An accordion is the one exception: its height may animate, because the content below has to move.
- Changing numbers update at once while dragging, and count for at most 400ms after a single press. A price never bounces.
- If a cross-fade shows two ghosts, a 2px blur at the midpoint joins them.
- Closed but still in the page means `visibility: hidden`, or it can be tabbed into.
- With `prefers-reduced-motion`, movement goes and feedback stays: colours, ticks and focus still change, at once.

## Links and icons

**A link is words.** No arrow, chevron, outward arrow or symbol beside it, in running text, menus, cards, footers or buttons that have a label. The icon says "link" a second time, and a page full of small arrows is one of the clearest signs of a template. Make it look pressable another way: an underline in text, a line that draws in on hover in the menu, a surface on a button.

What belongs in the words:

- Where it goes: "Read the terms", not "Learn more".
- What opens: "Price list, PDF, 2 MB".

An icon is right in three cases only:

1. **It replaces the words** and everybody knows it: close, play, search, previous, next, plus, minus. Give it an `aria-label`.
2. **It shows a state** and changes with it: the sign on an accordion, the mark on a select, a tick.
3. **The brand mark is required**, as on "Continue with Google".

## Icons that move

An icon moves when something happened, to show what. It does not move to be noticed.

- **Change one shape into the other.** Play becomes stop, a plus turns into a minus, three dots turn on end while their menu is open. Keep the same box and the same optical centre. Swapping two pictures reads as a flicker.
- **Move the way the action goes.** Undo leans back, redo leans forward, download drops onto its line. About 3px or 15 degrees, once, 200 to 300ms, on press.
- On hover the surface of the button reacts and the icon keeps still. A row of icons that wiggle as the pointer crosses is noise.
- Only waiting may loop.
- An icon button has a name for screen readers and a tooltip with its key. When its meaning changes, the name changes too ("Play", "Stop").
- With reduced motion it changes at once.

## Buttons that answer

The button that was pressed is where the person is looking, so the answer belongs there and not in a corner.

1. **Press:** at once, under the finger.
2. **Working:** only after about 300ms, the words become "Checking" with a small ring. Same width, no second press, still readable.
3. **Done:** a tick that draws in about 200ms and a word that says what is now true: "Saved", "Sent", "Answering". Hold it for 1.2 to 1.6s, then go back to rest, or go away if the job cannot be repeated.
4. **Failed:** the words come back, with the reason beside the button. What was typed stays.

- **Long actions fill the button.** If the real progress is known, a quiet tint crosses the button from the left and the words count down: "Cue 8 running, 4.5s left". Never with invented progress.
- **If the result can be seen, it is the confirmation.** The light changed colour, so no tick is needed. Add a word only when the change is out of sight, such as saving.
- One confirmation for one action: in the button, or in the row, or a message. Not two of them.
- Say it to screen readers as well, through one polite live region.

## Every control, every state

Draw these before calling a control done. Missing states are what people feel when they say a page is flat.

| Control | Needs |
|---|---|
| Primary button | Rest with a lit top edge, hover, press, focus ring, working, done, failed. Words only, apart from the ring and the tick |
| Link in text | Underline at rest that thickens on hover |
| Link in the menu | Line that draws in from the left, current section |
| Switch | Recessed track, raised thumb that widens a little while held and then travels |
| Checkbox, radio | Redrawn on the native input, tick that draws |
| Slider | Filled part, raised thumb that grows while held, grab cursor, value in words |
| Text field | Hover edge, focus edge with a soft halo, error, filled, autofill |
| Segmented control, tabs | Recessed track, one raised thumb that travels |
| List row that can be picked | Hover ground, selected ground |
| Accordion | Sign that turns into its opposite, height that eases |
| Data cell | Tooltip that says it in words: "Tue 9:30 pm, nobody answers" |
| Anything that can be unavailable | Quiet, still readable, and a reason nearby |

Keep the real `<button>`, `<input>` and `<details>` underneath, restyled with `appearance: none`, so that keyboard and screen readers still work. The focus ring is 2px or more, sits 2 to 3px outside, follows the corner and appears at once.

## How to test it

1. Run `scripts/feel_page.js`. It reads the styles and lists slow starts, missing press states, hovers that move the hit area, icons beside links and more.
2. For a tool, run `scripts/effort.js` on the daily jobs (`product-ui.md`, Short paths).
3. Press everything with a mouse, then a finger, then the keyboard. Press and slide off. Press twice quickly. Reverse each movement halfway.
4. Play each movement at a fifth of its speed in the browser's animation panel. What feels slightly wrong at full speed is obvious there.
5. Come back the next day, or after other work, and use it again. Small delays that felt elegant often feel slow.

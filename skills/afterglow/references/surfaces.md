# Surfaces

Contents: when to use a surface · one or several · depth · shadow · corners · spacing and padding · blur · contrast · how to check it

This file owns everything that stands still: surfaces, separators, shadows, corners, padding, blur and contrast. `feel.md` owns everything that moves.

## When to use a surface

A surface is anything with its own fill, edge or shadow. **The default is none.** Space and alignment already group things, and each box adds four edges, four corners and two paddings for the eye to sort out.

Something earns a surface when at least one of these is true:

1. It can be pressed, picked or dragged as a whole.
2. It floats over something else: a menu, a dialog, a tray over a scene.
3. It is an object in its own right: a document, a receipt, a product screen.
4. It holds controls that work together on one result.
5. It is in a different state from what surrounds it: selected, warned, unavailable.

A heading, a paragraph, a list of facts and a customer quote are none of these. They sit on the ground.

## One or several

**Make it one surface when**

- the parts share one subject, or changing one changes another (controls and the total they produce)
- people read them together, or need both to decide
- they are rows of the same kind: one surface with lines between rows, not a stack of cards
- it is a label and its value, a field and its message, a picture and its caption
- two boxes side by side would have the same fill and the same job

**Keep them apart when**

- each can be picked, compared, moved or removed by itself
- each leads somewhere different
- they change independently, or scroll separately
- one is risky and the other is not, such as settings and "delete account"

Two questions settle most cases:

- *Would anyone want one without the other?* Yes means several. No means one.
- *If the gap between them closed, would anything be less clear?* No means one.

When they still seem equal, choose one.

**One separator at a time.** Space, a hairline, or a change of fill. Use the weakest that works, in that order. A gap with a line in it, or a line between two fills, says the same thing twice.

## Depth

- At most two levels inside a surface: the surface, and controls or wells in it. A raised box inside a raised box is the clearest sign that two things should be one.
- **Recessed** is where something goes in or moves along: tracks, wells, trays of controls. **Raised** is what can be pressed, or what floats, or is an object. **Flat** is everything else.
- The page has a ground, one raised surface and one contrast ground. Grounds of whole sections are not surfaces in this count.
- On a light ground, a raised surface is lighter than what it sits on, and a well is darker. On a dark ground too: lighter means closer, since shadows barely show there. Three steps are enough, such as `#0C0C0E` ground, `#141417` panel and `#1D1D22` menu, shifted toward the page's own hue.

## Shadow

One big blurry shadow is the clearest sign of a default. Real objects have a contact shadow, a middle one and a soft one. Three raised levels and one recessed, as tokens, and nothing else:

```css
:root { --s: 19 32 58;  /* the page's ink, never black */
  --e1: 0 0 0 1px rgb(var(--s)/.08), 0 1px 1px -.5px rgb(var(--s)/.08), 0 3px 3px -1.5px rgb(var(--s)/.06);
  --e2: 0 0 0 1px rgb(var(--s)/.06), 0 1px 1px -.5px rgb(var(--s)/.05), 0 3px 3px -1.5px rgb(var(--s)/.05), 0 6px 6px -3px rgb(var(--s)/.05), 0 12px 12px -6px rgb(var(--s)/.05), 0 24px 24px -12px rgb(var(--s)/.05);
  --e3: var(--e2), 0 48px 48px -24px rgb(var(--s)/.1);
  --inset: inset 0 1px 2px rgb(var(--s)/.1), inset 0 0 0 1px rgb(var(--s)/.07); }
```

| Token | For |
|---|---|
| `--e1` | Small controls that can be pressed, thumbs, chips |
| `--e2` | Panels and objects resting on the page |
| `--e3` | What floats over other content: menus, dialogs, trays over a scene |
| `--inset` | Tracks, wells, fields |

- Each layer doubles in distance and is pulled in by half, so that it stays under the object. The first layer is a 1px ring and replaces the border. An edge is drawn once, by a ring or by a border, never by both.
- All light comes from above, and from the same side as in the scene.
- On dark grounds use `inset 0 1px 0 rgb(255 255 255/.12)` as light on the top edge, with a lighter fill.
- To animate a shadow on something large, fade a second shadow in on a pseudo-element. Small controls can animate it directly.

## Corners

- **Outer radius = inner radius + the gap between them.** Pick gaps so that the sums land on the tokens. With 6, 10, 16 and 22, gaps of 4, 6 and 6 nest perfectly.
- Once the gap is over about 24px the corners are no longer read together. Use the nearest token.
- Small things get small corners. A 30px button with a 16px corner is a blob. Full pills are for things under about 48px tall, and a page chooses pills or corners for its buttons, not both.
- A smoother curve, where the browser has it, as an extra: `@supports (corner-shape: squircle) { .panel { corner-shape: squircle; border-radius: calc(var(--r4) * 1.5); } }`. Apply it to a nested set together or not at all.

## Spacing and padding

Steps: 2, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128. Section padding and the gap under headings are in `structure.md`.

- **Inside is tighter than outside.** The space around a group is at least twice the space within it. In a form: 6 to 8px from label to field, 16 between fields, 32 or more between groups. This does more for clarity than any line or box.
- Panel padding is at least as large as the largest gap inside the panel.
- The same kind of panel has the same padding everywhere.
- Buttons: height 32 in dense tools, 40 to 44 as standard, 52 to 56 for the main action. Side padding is about .4 to .5 of the height, which comes to roughly twice the padding above and below. Equal padding on all sides is for buttons with only an icon.
- **Optical, not arithmetic.** A line of text has empty space above and below its letters, so equal padding looks top-heavy. Trim it where supported with `text-box: trim-both cap alphabetic`, or take 1 to 2px off the top. A play triangle moves right by about 1/12 of its width. A circle looks smaller than a square of the same size, so make it 1 to 2px larger when they stand in one row.
- A control can look 32px tall and still be easy to hit. Extend its area to 44px on touch screens with a pseudo-element, without overlapping its neighbour's.
- Numbers, units and signs stay together. A label sits closer to its own field than to the one above.

## Blur

Blur means "something is behind this, and it is moving". Without something moving behind, it is fog. Use it for:

1. **A fixed header or bar with content passing under it.** `backdrop-filter: blur(16px) saturate(1.4)` with a fill of 80% or more in the ground colour. Without the blur the fill must be solid, because a see-through bar with readable ghosts of text behind it is the worst of both.
2. **The page behind a dialog.** A dark layer does the work. Blur up to 4px is an extra.
3. **The midpoint of a cross-fade,** 2px.
4. **Distance in a picture or scene.**

Not on cards over a still background, and not on text anyone has to read. No more than two blurred layers on screen. Do not animate the radius over a large area, since it is slow on phones. Check the text against the brightest and darkest thing that can pass behind.

## Contrast

| | At least | Aim |
|---|---|---|
| Main text | 4.5:1 | 12:1 and up, short of pure black on pure white |
| Quiet text, hints, placeholders | 4.5:1 | 5 to 7:1 |
| Large text, 24px and up | 3:1 | 7:1 |
| Edge of a field or control that has no other sign of being one | 3:1 | |
| Focus ring against both the control and the ground | 3:1 | |
| Unavailable controls | | 3:1, so that they can still be read |
| Hairlines and surface edges | | About 1.2 to 1.5:1. Visible when looked for |

- Measure quiet text on the surface it sits on. A grey that passes on white often fails on a tint or a selected row.
- **Edges and quiet text can be the ink with some transparency,** so that they fit every tint they land on: about 8% for hairlines and 65 to 75% for quiet text. Put it in the colour (`rgb(var(--ink) / .7)`), not in `opacity`. Under 60% text fails: white at 38% on near-black is 3.5:1, and black at 38% on off-white is 2.6:1, so that strength is for decoration only. Over a picture, use a solid colour.
- Two greys of text are enough. Show order with weight and position before adding a third.
- Contrast is also size and weight. One strong thing per section, and the rest calm.

## How to check it

1. Run `scripts/feel_page.js`. It counts surfaces inside surfaces, corners that do not nest, default shadows, uneven padding and blur with nothing behind it.
2. Hide every fill, edge and shadow for a moment (`* { background: none; box-shadow: none; border-color: transparent }`). If the grouping still reads, the spacing is right. Then bring back only the surfaces that are missed.
3. Count the boxes in each section. For each, say which of the five reasons it has.

# Pictures

Contents: where pictures come from · one language · using a photograph well · showing a product · loading them

Read this when a page needs photographs, screenshots, film or drawn pictures. Weak pictures undo good type and spacing faster than anything else, so settle them before the layout.

## Where pictures come from

Work down the list and stop at the first that truthfully shows the thing.

1. **The client's own.** Ask early and ask precisely: "the whole room from the door, in daylight" gets a usable file, "some photos" does not. Phone pictures with good light beat stock.
2. **The real product, running.** If it can be opened, put it in a telling state with safe sample data and capture it, or rebuild that screen as live HTML. Do not draw an imaginary version of a product that exists.
3. **Something made for this page:** the 3D scene, shape system or drawn world from `craft.md`.
4. **Licensed photographs of the right kind of thing,** as stand-ins. Check the licence, save the file into the project instead of linking to someone's server, credit it where required, and list each one in the delivery with the shot that should replace it. Ask before downloading if the user has not agreed to it.
5. **No picture.** Strong type and a useful table beat an unrelated photograph.

A stand-in may show a place, a material or hands at work. It must never pass for the client's staff, premises, customers, products or results. That rule covers generated images too.

## One language

Choose photographs, or drawings, or 3D as the page's main language. Product screens sit happily with any of them, the others rarely sit with each other. Within the one chosen:

- **One light.** Same direction, similar warmth and darkness. Put them all side by side at small size: the odd one out gets corrected, made smallest or dropped.
- **Few sizes.** Two or three frame shapes, on the page's grid. Equal boxes only for things people compare.
- **Few pictures.** Four strong ones beat nine. Drop the weakest first. Do not use one twice.

## Using a photograph well

- **Make it big or leave it out.** At thumbnail size beside a paragraph it is decoration. Let the lead picture own at least half its section and be cut by an edge.
- **Say what it proves.** Put it next to the sentence it supports. If it could be swapped without changing a word, it proves nothing.
- **Choose the crop.** Name the subject in three words, then set `object-position` so it sits off-centre and nothing important is cut. The default centre is nobody's decision.
- **Crop again for phones.** Use `<picture>` with a taller frame and its own position. A wide shot squeezed to 375px loses its subject.
- **Find the quiet part for words.** Sky, wall, table. If there is none, put the text beside the picture. If small text must cross a bright patch, use one short gradient under that text and not a dark film over everything.
- **Pair a wide view with a close one.** The room and the door handle. It makes a place feel real.

## Showing a product

- The whole screen, with its navigation and one thing selected, is more convincing than a floating card. Crop off an edge if space is short.
- Show one moment: one item done, one in progress, one colour for what matters.
- Keep interface text readable at the size shown. If it has to shrink below about 11px, show less of the screen.
- On phones, show fewer columns and rows. Do not scale the desktop picture down.
- Draw at most one device frame, and only if the device matters. Skip fake browser bars.

## Loading them

- Modern format, `width` and `height` set, `srcset` up to about twice the displayed size.
- The main first-screen picture: `fetchpriority="high"`, never lazy. Everything below the fold: `loading="lazy"`.
- Film: short, muted, `playsinline`, a real first frame as `poster`, a pause control if it runs past five seconds, and the poster alone under reduced motion.
- `alt` says what the picture tells the visitor. Empty `alt=""` for pure decoration.

# Holding up in real life

Contents: awkward content · other languages · things that jump · speed · interrupted use · how to test

Read this after the page looks right. Demo content is chosen, often without noticing, to make the design look good. Real people bring the rest, and a page that breaks on a long name looks cheaper than one that was plain to begin with.

## Awkward content

For every value that can change (typed by the visitor, loaded, translated, edited later by the client), try believable bad cases. Nonsense like "aaaaaaaa" proves nothing.

| Value | Try |
|---|---|
| Names | Jo, a single name, Aleksandra Wiśniewska-Kowalczyk, 王秀英, O'Brien, an emoji, none at all |
| Email, link, file name | A 60-character address with no place to break |
| Labels and buttons | 40% longer, as they would be in German |
| Numbers | 0, 1 ("1 calls"), 1,284, 12,345,678.90, negative, 142% |
| Lists | None, one, exactly one page, a thousand |
| Dates | Just now, yesterday, three years ago, a different time zone |
| Pictures | Missing, very tall, very wide, a dark logo on a dark ground |

Usual causes and cures:

- Text pushes out of a row: `min-width: 0` on the text, `minmax(0, 1fr)` on the column
- A row that is meant to scroll sideways (tabs, a tray of items, a calendar) makes the whole phone page wider instead: every grid above it needs `minmax(0, 1fr)`, since a plain `1fr` or `auto` column grows to fit its content. Flex parents need `min-width: 0`. If nothing visible sticks out, look for decoration that is never clipped
- Avatar or icon squashed: `flex-shrink: 0`
- Long address runs off the edge: `overflow-wrap: anywhere` on that element only
- Badge or button breaks over two lines: `white-space: nowrap`, and decide which neighbour gives way
- Growing text cut off: no fixed heights on anything that holds words. Use `min-height`
- Cut with an ellipsis: only if the full text is available another way, and never on a price, a date or an error
- "1 calls": `Intl.PluralRules`. Numbers, money and dates: `Intl.NumberFormat`, `Intl.DateTimeFormat`

## Other languages

Only when the product needs them, and then from the first day:

- Use logical properties (`margin-inline-start`, `inset-inline-end`), and set `lang` and `dir`. Mirror arrows and progress. Do not mirror logos, clocks, media controls or phone numbers.
- Arabic and Persian need more line height and no letter spacing. Chinese, Japanese and Korean need their own font stack, no italics and no tight tracking.
- Check that the chosen typeface has the characters, including ł, ő, ş and the client's currency sign.
- Never put words inside pictures.

## Things that jump

A page that moves by itself makes people press the wrong button. Movement is fine when the visitor caused it, at the moment they caused it.

- Reserve the final size of pictures, embeds, scenes and late data before they arrive.
- Match the fallback font with `size-adjust` and `ascent-override`, or the text reflows when the web font lands.
- Keep room under each field for its error message, so that the submit button stays put.
- "Copy" becoming "Copied" must not resize the button. Stack both labels in one grid cell.
- Banners and cookie notices overlay or push from the start. They do not slide in above what is being read.
- Fix the cause. Hiding the page until it is ready only makes it slow as well.

## Speed

Slow pages lose people before any of this is seen, mostly on phones. Aim for these on a mid-range phone and an ordinary connection:

| | Aim | Look again |
|---|---|---|
| Main content visible (LCP) | under 2.5s | over 4s |
| Response to a tap (INP) | under 200ms | over 500ms |
| Layout shift (CLS) | under 0.1 | over 0.25 |
| Total download, first visit | under 1.5MB | over 3MB |
| Fonts | 2 families, 4 files | over 300KB |
| Scrolling | 60 frames a second | long stretches under 45 |

- The headline and button must appear before a 3D scene or film does, and work without it. Load the scene afterwards, over a still picture or gradient that already looks finished.
- On low-memory devices, with `Save-Data` on, or when frames stay slow for a second or two, drop shadows and pixel ratio first, then show the still version.
- Pause everything that is off-screen or in a hidden tab.
- Every third-party script needs a reason. Chat widgets and tag managers often cost more than the whole page.

Figures from one laptop are a rough guide. Say what was measured and on what, and do not present them as field data.

## Interrupted use

- Press submit five times quickly. One request should go out.
- Reverse a toggle, menu or reveal halfway. It should turn round from where it is, not restart.
- During a drag: add a second finger, leave the window, let go outside. The next drag still works.
- Go back after submitting, reload halfway through a form, rotate the phone. Typed answers survive.
- Paste into every field, including phone numbers with spaces. Accept it and tidy it.
- Press Enter while typing Japanese or Chinese. It confirms a word and must not send the form.

## When a part is missing

Open the page three more times: with WebGL refused, with the script removed, and with reduced motion. Look at every section, not only the hero. What usually shows up:

- The scene has a fallback, but smaller things drawn by the same code do not, and leave blank boxes further down. Close those spaces up, and check that rows keep their columns.
- Controls that need the script are still there and dead. Hide them, and say in one `<noscript>` line what needs switching on.
- Sections sized for the scene stay a full screen tall with nothing in them.

## How to test

1. Run `scripts/stress_page.js` in the page at 1440×900 and at 320×640 or 375×812. It lengthens labels, puts an unbreakable word in headings and table cells, widens text spacing, mirrors the direction, reports what newly breaks, and puts everything back.
2. Type the awkward values above into the signature and the form. Screenshot the worst one.
3. Load once with the cache off and the network slowed, and watch it assemble.
4. Zoom the browser to 200%.
5. If a scroll story looks frozen or the first screen is missing, the browser may not be drawing the page. Run `scripts/drive_frames.js` before blaming the code. Do not quote smoothness or loading time from such a window.
6. Fix what real visitors could reach. List the rest in the delivery as known limits.

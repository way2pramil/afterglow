# Visual direction

This file covers the look: type, colour and layout. `craft.md` covers the world, scroll story and production level, `structure.md` the sizes of page parts, `surfaces.md` boxes, depth and spacing, and `feel.md` all movement.

Contents: deriving a look · four starting systems · type · colour · layout · finishing

## Deriving a look

Start from the subject, then borrow structure from a system below. Answer these first:

- What is this buyer's world made of? Steel, paper, enamel, fabric, soil, screens.
- What printed or physical thing do they already trust? Take its proportions, colour and type.
- What does every competitor's site look like? Open two or three if possible. Then leave that space on at least two axes, such as colour temperature, type character, density, image style or alignment.

Write one sentence that someone could design from: "A dental clinic's appointment book at closing time: pale green ledger paper, pencil grey, one red ring." If the sentence would suit another client, keep going.

## Four starting systems

These are structures, not finished looks. Pick one and replace its colours and type with choices from the subject. Used as written, each becomes a template.

**Swiss precision.** Light ground, strict grid, tight sans headings, tabular numerals, hairlines only where they separate real things. For buyers who compare: SaaS, finance, operations. Goes wrong when it becomes a grey wireframe. It needs one very large element.

**Editorial authority.** Long-form rhythm, strong text typography, asymmetric margins, captions and side notes, evidence set inside the argument. For consultants, services and high-ticket sales. Goes wrong as cream paper, a fashionable serif and a terracotta button. Change the ground colour, or use a sans or slab with real character.

**Tactile product.** Layered neutral surfaces, a real interface in the hero, controls with weight and crisp state changes. For product-led software. Goes wrong as a wall of rounded cards with the same shadow. Give depth only to what earns it in `surfaces.md`.

**Technical proof.** Dark ground, dense live data, exact borders, high-legibility text at 7:1 or better. Only for developers and technical operators, and only when the content really is code, telemetry or logs. Goes wrong as black with one neon green.

## Type

Type carries more identity than colour does, for less work. Choose for character, then check that it is readable at 16px and has the weights, figures and languages needed.

Starting points, all on Google Fonts:

| Character | Display options | Pairs with |
|---|---|---|
| Engineered, wide or narrow | Archivo (has a width axis), Sofia Sans Extra Condensed, Big Shoulders Display | Archivo, Libre Franklin |
| Warm and a little odd | Bricolage Grotesque, Familjen Grotesk, Gabarito | Hanken Grotesk, Figtree |
| Sober and bookish | Source Serif 4, Newsreader, Literata | Source Sans 3, Public Sans |
| Sturdy, trade, practical | Zilla Slab, Bitter, Barlow Condensed | Barlow, IBM Plex Sans |
| Loud and confident | Anybody (width axis), Special Gothic Expanded One, Unbounded | A quiet sans |

Overused right now, so they need a reason: Inter, Space Grotesk, Playfair Display, Instrument Serif, Fraunces, and a mono face for small labels.

- One family used with real range often beats two. A variable width axis gives a display cut and a text cut from one file.
- Display: line height .9 to 1.12. Tracking depends on size: about −.03 to −.04em at 50px and up, −.015em at 18px, zero at 13px. Small capitals go the other way, +.06 to +.08em. Condensed and serif faces need about a third of that. Check that letters do not collide.
- Two kinds of small: interface text of 12 to 14px, line height about 1.4, only inside product artifacts, tables and controls. Anything people read as sentences is 16px or more, and so is the text typed into a field.
- Body: 16 to 19px, line height 1.5 to 1.65, 55 to 68 characters a line. The CSS `ch` unit is the width of a zero, which is wider than an average letter, so 68 characters is usually about `48ch` to `55ch`. Measure it.
- Use `clamp()` for the headline, and check the break at 375, 768 and 1440. `text-wrap: balance` helps headings, `text-wrap: pretty` helps paragraphs.
- `font-variant-numeric: tabular-nums` on small numbers that change or line up, after checking that the font's tabular zero is not slashed. At headline sizes use `proportional-nums`, since tabular spacing leaves visible holes around a 1.
- Set a fallback with similar metrics, `font-display: swap`, and preconnect or self-host.
- Sentence case for labels and buttons. If everything small is all caps, nothing has priority.

### Text in an app screen

People scan these screens hundreds of times a day, so the type should be quiet, even and quick to find a way through.

- **Four sizes, each a clear step up.** 12 for notes, 14 for everything people work with, 18 for the name of what is picked, 24 to 30 for the one title. Neighbours less than 1.12 times apart, such as 13 and 14, look like a mistake. Fields on a phone are 16. A whole marketing page needs more (`structure.md`).
- **Three weights.** 400 for values, 500 for names and labels, 600 for headings and what is picked. Change weight or strength before adding a size.
- **Two strengths of ink.** Full for what people look for, quiet for what they check it against: numbers in a list, units, times. Quiet still reaches 4.5:1 on every ground it sits on, including hover and selected.
- **Line heights land on the grid:** 12 on 16, 14 on 20, 18 on 24, 30 on 34.
- **Names left, figures right.** A list of names shares one left edge, figures end on one right edge with equal-width digits, and units are quiet and outside the field. The eye then runs down one line.
- **Near means together.** About 8px from a label to its control, 20 to 24px to the next group. If both gaps are the same, the group disappears.
- **Labels are one to three words,** the word that differs first. Numbers are written the way the trade writes them ("3.8s", not "3.80 seconds").
- **Sizes and the boxes around them in `rem`,** and column widths and breakpoints too. Then the reader's own text size works. At 200% nothing is lost: lists wrap, and a wide layout turns into the narrow one.
- **Light on dark looks heavier and glows.** Use off-white on a near-black, not pure white on black, and no weight under 400.
- Answer `prefers-contrast: more` with stronger quiet text and lines, and check `forced-colors`, where backgrounds vanish and selection needs an outline.

`scripts/type_page.js` checks the sizes, steps, weights and what larger text does to the screen.

## Colour

- Roughly 60% ground, 30% surfaces and text, 10% detail, plus the action colour that appears only on the primary action and its direct feedback.
- Choose the ground first. A ground with a slight, deliberate hue does more for identity than any accent.
- Put the action colour far from the ground in both lightness and hue, and check the label on it reaches 4.5:1.
- Error and success colours must not be mistaken for the action colour.
- Tint neutrals toward the ground. Pure grey next to a tinted ground looks dirty. A shift of 2 to 4% is enough.
- No pure black or pure white as the ground of a page or a full-width section. The glare is tiring, and it leaves no room for a raised surface to be lighter. White is for the raised things. Start near `#F4F4F6` or `#0C0C0E` and add the hue.
- Define colours as custom properties named for their role (`--ground`, `--ink`, `--action`), and never hard-code them in components.
- Choose light or dark from where the page is used: who, in what room, at what hour. Not from the industry.
- Support both only if it is asked for or the product needs it. A half-finished one is worse than none. Dark is its own set of values: depth comes from lighter surfaces and not shadows, accents lose some strength, and logos and pictures are checked again.

## Layout

- Spacing steps and padding are in `surfaces.md`, section padding in `structure.md`. Even spacing everywhere hides the structure.
- The hero does not have to be text left, picture right. Alternatives: the signature full-width with the headline sitting inside it; the headline spanning the page with the action tucked beneath its last line; the form itself as the largest object; a narrow column of text beside one very tall artifact.
- Let something break the grid once, on purpose, at the most important moment.
- Put the action near the eye's resting point after the headline. On phones, keep it in the lower two thirds of the first screen.
- A card with an icon, a title and two lines is an empty box. `surfaces.md` says what earns one.

Before building, write the page as a list of section shapes (full-width dark band, narrow text, wide table, and so on). If two neighbours are the same shape, change one.

## Motion

Motion either answers the visitor's action or directs attention once. Everything else is cost. Spend most of the budget on the signature, then on the scroll reveals in `microdetail.md`. Twenty identical fades are worth nothing. Curves, durations, springs and states are in `feel.md`.

Any loop needs a reason, a pause control if it runs over five seconds, and must stop off-screen.

## Finishing

Small things that separate professional work from nearly:

- Align by eye, not by box. A symbol inside a control usually has to move 1px up or sideways to look centred.
- Designed `:focus-visible`, `::selection`, form autofill, empty and error states.
- Proper quotes, apostrophes and minus signs, and non-breaking spaces between numbers and units.
- No single-word last lines in headings. No button labels that wrap.
- One line weight for the whole page.
- Title, meta description, social image slot, favicon and `theme-color` set for this brand.
- Before delivery, remove anything that is unfinished and not worth finishing. Fewer parts, each complete, beats more parts.

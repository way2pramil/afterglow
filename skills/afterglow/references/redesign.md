# Working on something that exists

Contents: read it first · what must survive · how deep to go · brand facts · learning from a site the user admires · bolder, quieter, polish · writing the design down

Read this when there is already a page, a brand, a reference site, or a second round of feedback.

## Read it first

Before changing anything, look at it running, at desktop and phone size, and save those screenshots as the "before". Then write four lines:

- What the page is for, and its one action
- What already works and stays. There is always something, and naming it stops a redesign from throwing away the part that sells
- What looks generic or unfinished, by name
- What is broken

Then list what the page is wired to: links, form fields and their `name`s, where the form posts, `id`s, analytics events, test hooks, page titles, meta description, headings that rank in search, structured data, redirects. This list is the contract.

## What must survive

- **Facts.** Every price, date, name, claim and quote carries over as found. Doubtful ones are kept and flagged, not silently cut or improved. Nothing new is claimed.
- **Wiring.** Everything on the contract list works afterwards. Changing a URL, a field name or an event without saying so can cost a client months of search traffic or a day of leads.
- **Legal words.** Terms, consent lines and disclaimers are not reworded.
- **The brand,** if somebody chose it. A logo, a named colour, a licensed face. A framework's default purple is not a brand, so say you are replacing it in case they care.
- **Files.** No deleted pages or components without the user agreeing to a list.

Changed wording goes in the delivery as before and after, so the owner can object.

## How deep to go

Pick one depth, say which, and stay in it. Mixing them produces a new hero on an old page.

| Depth | Stays | Changes | Use when |
|---|---|---|---|
| Polish | Layout, look, words | States, spacing, contrast, shadows, broken parts | "Clean it up", "almost there" |
| Restyle | Layout, words | Type, colour, surfaces, motion | "Keep the structure", "new look" |
| Redesign | Facts, wiring, brand | Argument, signature, structure, look | "It is not converting", "start over on the design" |

If a polish shows that the idea itself is weak, finish the polish and say so. Do not turn it into a redesign unasked.

Afterwards, go through the contract list item by item, and show before and after at the same size.

## Brand facts

Never write a real company's colours or typeface from memory, since remembered values are often wrong and always sound certain. Read them from the project's files, the live stylesheet or a file the user supplies, and note the source. If none can be read, ask for the main colour and logo in one line. Never redraw someone's logo.

## Learning from a site the user admires

"Make it like X" means the level and the discipline, not the artwork. Open the site and measure it. Write down:

1. How many text sizes, and the largest, the body and the smallest
2. Page width, left edge, section padding, gap from heading to content
3. Number of surfaces, greys, accent colours and corner sizes
4. What a shadow, a button press and a card edge are actually made of
5. What moves, what sets it off, and what it explains
6. What the page refuses to do

Then pick three or four **relationships** to carry over, such as "headings are only three times body size, so the product image does the shouting", and translate them into this client's world. Leave the palette, typeface, layout, illustrations and words behind. Close the site before building. If a stranger would name the source on seeing the result, it is a copy.

Also note what the reference does badly, so that it is not inherited.

## Bolder, quieter, polish

Second-round feedback is usually one word. Translate it before touching CSS.

| They say | It usually means | Try first | Not |
|---|---|---|---|
| "Boring", "make it pop" | Everything has the same weight | Make one thing far larger and everything near it smaller. Give the signature more of the screen | More colours, more effects |
| "Too much", "busy", "confusing" | Several things compete, or nobody chose | The cut in `clarity.md`, then finish the rest | Shrinking everything evenly |
| "Looks AI" | Parts are unfinished or interchangeable | Crop pass from `microdetail.md`, then replace anything a competitor could use unchanged | Swapping the accent colour |
| "Not premium" | Loose edges, weak pictures, hasty type | Alignment, one light direction, better imagery, fewer sizes | Black, gold and a serif |
| "Something is off" | Alignment, or uneven space above and below | Overlay the column line, measure the gaps | Guessing |

Change the one thing, show it beside the old version, then ask. If three rounds move the same value the same way, the starting point was wrong: jump past it instead of creeping.

## Writing the design down

When there will be more pages, save `DESIGN.md` at the project root and read it first next time. Keep it to about a page:

```markdown
# Design: [name]
The idea: [signature in one sentence]   The world: [one sentence]
## Tokens      file that holds them, and each role (ground, ink, quiet, action, display face, text face, corners, shadows)
## Structure   page width, column line, section padding, heading pattern
## Parts       primary and secondary button, field, panel, row: where each lives and its states
## Motion      character in two words, curve, the reveals already used
## Voice       how it talks, words it uses, words it never uses
## Decisions   what the user asked for or rejected, with their reason
```

**Decisions** is the section that makes the next page better. When the user corrects something and another page could repeat the mistake, add it in their words with the value they settled on. Record only what they said. If you are guessing at the reason, mark it as a guess. Never overwrite an existing `DESIGN.md`; add to it.

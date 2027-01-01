# Structure

Contents: why it matters · the system · page anatomy · one section, one job · the subtitle test · header · how to check it

Read this for every page, before writing CSS. Art direction makes a page memorable. Structure makes it feel expensive. A spectacular scene above loosely assembled sections still reads as amateur, and the sections are where people decide.

Measured on details.so's own pages (not the sites it features), January 2027: two voices of type, headlines of 54 and 42px that never shout, 17px for most text, one near-black ground with one lighter surface, two greys of text, one 1320px measure, and headings that start on the same left edge from the first section to the footer. Almost no decoration. The colour comes from the content. The calm is produced by repetition, not by emptiness.

Learn the discipline from it, not the look. Do not reproduce its palette, typeface or layouts.

## The system

Set these as tokens first, then use nothing else. Every value outside the set needs a reason.

| Token | Amount | Notes |
|---|---|---|
| Text sizes | 6 to 8 on the whole page | Interface, small, body, lead, statement, section heading, hero, and one giant size if the idea needs it |
| Section headings | One size everywhere | 36 to 60px on desktop, up to 80px in a condensed face, at a medium to bold weight. Save larger for the hero, the key moment and the ending. If every heading shouts, none does |
| Corners | 4 to 6, plus pill | Small parts, controls, panels, page sections. Nesting rule in `surfaces.md` |
| Section padding | One value | `clamp(64px, 9.4vw, 136px)`, above and below |
| Heading to content gap | One value | `clamp(32px, 4vw, 56px)` |
| Measure | One width, about 1320px | Header, hero text, every section and the footer share it |
| Column line | One | The second column always starts at the same x |
| Surfaces and shadows | The sets in `surfaces.md` | |
| Text colours | Strong and quiet | The action colour is for actions only |

```css
:root {
  --gutter: clamp(18px, 3.4vw, 56px);
  --edge: max(var(--gutter), calc((100% - 1320px) / 2)); /* padding-inline of header, sections and footer */
  --col: clamp(24px, 3.4vw, 48px);
}
.split { display: grid; grid-template-columns: 1fr 1fr; gap: 24px var(--col); }
```

Because `--edge` is padding, a full-width scene and a contained section line up at every window width.

Large type has empty space built into its first letter, so it looks indented beside body text. Pull display type left by about `-.03` to `-.045em`, the same everywhere.

## Page anatomy

Draw the page as a list before designing any section. Each row needs all four answers.

| Section | The question it settles | What is shown | Ground |
|---|---|---|---|
| Hero | What is this, and is it for me? | The world, headline, action | Scene |
| Story | Why now? | The cost, then the turn | Scene |
| Proof of working | What do I actually get? | A believable artifact | Light |
| Mine | What about my case? | The visitor's own numbers | Dark |
| Setup | How hard is it? | Three steps | Light |
| Price | What does it cost? | One figure and its reasoning | Light |
| Questions | What could go wrong? | Four or five real doubts | Light |
| Ending | What do I do now? | The world again, and the form | Scene |

It is a list to think with, not a page to copy. If two clients would get the same rows in the same order, the order came from habit.

Cut a section that settles nothing new, and split one that settles two things. Vary the ground and density between neighbours, and keep the skeleton the same.

## One section, one job

- Every section opens the same way: heading on the left edge, content under it. People learn the pattern once and then read faster.
- Heading of two to nine words that says the point, so that nothing has to explain it. "Every appliance has a price on it", not "Our pricing".
- **No subtitle and no label above the heading, unless it passes the subtitle test below.**
- Lists, prices and questions use the split: heading left, rows right, starting on the same column line.
- Lines inside a large component should meet the page's column line too. An interface whose main divider lands under the paragraph above it looks placed. One that misses by 20px looks accidental.
- Repeat components exactly. The same button, row, tag and panel everywhere, never a near-copy.
- Space inside a group is clearly smaller than the space between groups.

**One filled button on screen at a time.** The eye goes to solid colour, so two of them cancel each other, even when they do the same thing. Everything else on that screen is an outline, a quiet surface or a text link. The header button is an outline while another filled button can be seen.

**Headings are words.** No icon beside them, no "New" or "AI-powered" pill above them. Status marks belong in rows where the status can change.

## The subtitle test

Generated pages put a sentence under every heading, and most of them repeat the heading in longer words. Cover it with your thumb. It stays only if the visitor has now lost **a fact they need here**: a condition, a price, a time, who it is for, what to do next. When it fails:

1. Delete it.
2. If one useful fact was in there, move that into the heading, or beside the thing it describes.
3. If the heading makes no sense alone, rewrite the heading.

The hero usually keeps one sentence, because a stranger needs what, how and for whom. Of the other sections, expect at most one in three to keep one, of two lines at most, set on the column line. The same test goes for text in cards, steps, form introductions and confirmations. When the paragraph goes, leave the space beside the heading empty. It is not a hole to fill.

## Header

Same height, same grid and same positions from top to bottom. It may take the ground colour of the section under it, and its button fills in only while no other filled button is on screen. It should not shrink, float or move over the headings, because then it covers what people are reading.

Keep the action reachable during a long scroll story, which is the easiest place to lose it. On a phone, a bar fixed to the bottom may hold it in place of the header button.

## How to check it

1. Run `scripts/audit_page.js`. It counts text sizes and corner radii and lists the left edges of the headings.
2. Take a screenshot of each section and flip through them quickly. Logo, headings and second columns should stay still while the content changes.
3. Blur your eyes at the whole page zoomed out. The rhythm of section, gap, section should be even.
4. At 1920px and 1000px wide, check that the scene text and the section text still share an edge.

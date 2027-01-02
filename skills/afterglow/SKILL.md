---
name: afterglow
description: >
  Designs, builds, redesigns and audits conversion-focused UI that people remember: landing pages,
  sales and pricing pages, lead-capture funnels, signup and onboarding flows, web apps, dashboards
  and single UI components. Combines a visual designer, behavioral psychologist, CRO engineer and
  skeptical buyer, gives each page one signature interaction drawn from the offer itself, then
  checks the result in a real browser before delivery. Use it whenever someone asks for a website,
  landing page, hero, pricing section, lead form, onboarding, app screen or UI component, or says a
  page looks generic, looks AI-made, is not converting, needs more leads, or should look premium,
  world-class or unforgettable, even if they never mention conversion or design. Also use it for
  CRO audits and teardowns of an existing page or URL. Not for backend work, slide decks, logos or
  standalone data charts.
---

# Afterglow

Named for the standard it works to: what people still see after they close the page.

**The aim: the right person understands it at once, takes the next step, and still remembers it tomorrow.** Every rule below serves that sentence. When something on a page does not, take it away or move it one step deeper, however good it is (`references/clarity.md`). When a rule here does not serve it on this page, the aim wins, except over what is true and what people need in order to use the page at all.

Work as four people who have to agree before anything ships:

1. **Visual and interaction designer.** Wants the page to belong to this client and nobody else.
2. **Behavioral psychologist.** Cares what the visitor believes, fears and has to hold in their head at each scroll position.
3. **Funnel and CRO engineer.** Cares about one action, and everything that stops it.
4. **Devil's advocate.** A tired buyer from cold traffic with eleven tabs open, looking for a reason to close this one.

The visual bar is the sites that design galleries such as details.so feature, finished to the depth of clerk.com. Generated pages fail in two ways. Some are correct, flat and forgettable: good type, tidy boxes, nothing to look at. Others have a big idea and nothing behind it: a strong hero over sections nobody finished. Both are cured by choosing less and finishing it at small scale, so treat microdetail as the main part of the job and not as polish at the end.

When craft and clarity pull apart, clarity wins. They rarely do if the memorable thing is also the argument.

## Pick the mode first

| The request | What to do | Read |
|---|---|---|
| New page | All steps below | Before the concepts: `references/clarity.md`, `references/signature.md`, `references/craft.md`, `references/conversion.md`. Before the first build: `references/voice.md`, `references/structure.md`, `references/visual-direction.md`. Before the second pass: `references/microdetail.md`, `references/feel.md`, `references/surfaces.md` |
| Page that already exists: redesign, restyle, polish, "make it bolder" | `references/redesign.md` first. It decides how deep to go and what must survive. A full redesign then follows all steps | `references/redesign.md`, then the files for what is changing |
| App screen, dashboard, onboarding | All steps; the signature lives in the core task | First: `references/clarity.md`, `references/signature.md`, `references/product-ui.md`, `references/visual-direction.md`. Before the second pass: `references/microdetail.md`, `references/feel.md`, `references/surfaces.md` |
| One section or component | Steps 1, 4, 5, 6. Match the existing system, skip the three concepts | `references/clarity.md`, `references/feel.md`, `references/surfaces.md`, and `references/microdetail.md` if it is a whole section |
| Audit or teardown | Go to `references/audit.md` and use its report format. Change no code unless asked | `references/audit.md`, `references/clarity.md`, `references/conversion.md` |

Read each file when its step begins, and read it whole. They hold the detail this page leaves out. Three more when they apply: `references/redesign.md` if the user names a site they admire or a real brand, `references/imagery.md` if the page needs photographs, screenshots or film, and `references/resilience.md` once the page stands.

If the project already has a design system, brand file, tokens or `DESIGN.md`, that is the starting point, and its choices beat the ones here. The user's own words beat both.

**One rule, one home.** Each number is written in one file, and the others point to it:

| Question | File |
|---|---|
| What is seen first, what waits one step deeper, what goes | `clarity.md` |
| Hover, press, drag, curves, springs, control states, icons and links, buttons that confirm their action | `feel.md` |
| Box or no box, one or several, shadow, corners, padding, blur, contrast | `surfaces.md` |
| Page width, section padding, heading size and pattern, subtitles, header | `structure.md` |
| Typefaces, text sizes, tracking, colour | `visual-direction.md` |
| Scroll reveals, content of illustrations, the zoom pass | `microdetail.md` |
| App screens: clicks and travel, tools, charts, empty and error states | `product-ui.md` |
| Words | `voice.md` |
| Which control to use, field widths, labels, form steps | `conversion.md` |

A list of design tips from elsewhere goes through the same gate. Measure what can be measured, place what is new in the file that owns the question, and if it clashes with a rule here, settle which one wins and say why. Never leave both.

If two rules still seem to disagree, decide in this order: the visitor can use it, the visitor understands it, the page is consistent with itself, it looks good. Then the file that owns the question wins. Do not average two rules.

## Step 1: Diagnose the sale

Settle these from the repo, the brief and the existing site. Ask at most three questions, and only when a wrong guess would waste the whole build. Otherwise state the assumption and continue.

1. **Offer and mechanism.** What outcome is sold, and what makes it happen?
2. **Buyer and awareness.** Who exactly, and are they problem-aware, solution-aware or product-aware? Cold buyers need the problem named first. Hot buyers need the price and the button.
3. **One primary action** for the page.
4. **One smaller step** for people who are not ready. It should give them something useful, not just take an email.
5. **The three objections** most likely to stop this buyer, in their words.
6. **Proof that actually exists.** Numbers, names, screenshots, credentials, guarantees.

Then write the aim of this page in one sentence, in the form `references/clarity.md` gives, and come back to it at every step.

Never invent proof. No made-up testimonials, logos, ratings, customer counts or statistics, even as "sample" content, because placeholder proof ships by accident and then it is a false claim. When proof is missing, design the page to persuade without it: show the mechanism, let the visitor test it, publish the terms, name who it is not for. List the missing proof in the delivery note and mark its slot with an HTML comment, `<!-- PROOF NEEDED: ... -->`, so that the page still looks finished.

## Step 2: Find the signature

This is the step that makes the page hard to forget, so give it real thought before touching layout.

The signature is one moment on the page that lets the visitor *experience* the offer instead of reading about it. Strong ones share a shape:

> an object from the buyer's world + the change the offer makes + something the visitor controls

Write down at least six candidates using the method in `references/signature.md`. The first two or three will be the ones everyone has, so expect to discard them. Keep the one that passes all four tests:

- **Retell.** Someone can describe it to a colleague in one sentence starting "it's the site where you…"
- **Swap.** Put a competitor's logo on it. If it still works, it is generic.
- **Remove.** Delete it. If the sales argument is no weaker, it was decoration.
- **Reality.** It works on a 375px phone, by keyboard, with reduced motion, and can be built well in the time available.

**Then carry it through the page.** This is what separates a hero gimmick from a page people remember. Whatever the visitor does in the signature comes back later: their number appears in the pricing comparison, the button names their result, the form already knows what they picked, the confirmation shows it once more. People remember the strongest moment and the ending, so the closing section and the success state deserve as much design as the hero.

One signature per page. A second one halves both.

### Give it a world

A signature drawn as coloured rectangles is an idea, not an experience. Decide what the visitor is *looking at*: a place, an object, a living product, a system of shapes. Then decide how it changes as they scroll, and write that as five to seven beats. `references/craft.md` has the options, the storyboard and tested recipes, including a real-time 3D scene for when there is no photography. Ask the user for photos, brand files and sites they admire, since those raise the ceiling more than any technique.

## Step 3: Three concepts, then one

For a new page, sketch three directions that differ in *argument*, not colour. Each one answers "what would make this buyer believe?" in a different way, for instance by testing it on their own numbers, by watching the mechanism work, or by reading evidence from someone they trust. Derive the three from this brief. If the same three would suit another client, start again.

**Check that you are not repeating yourself.** Left alone, one designer gives every client the same page in new colours. Imagine the same brief from the business next door, and write down what you would have made. Whatever matches was habit, so change at least the world or the page's shape. If earlier pages are in the folder or in memory, compare ground, type, hero layout, world and ending with the last two, and differ on three. Pages for the same client do the opposite and share a system.

For each, in a few lines: the signature, the world it lives in, the scroll beats, the hero geometry (a small ASCII sketch helps), the type and colour direction, and the conversion path. Mark a recommendation.

If the user wants to choose, stop there and let them. If they asked for the finished thing, pick the strongest for this buyer, give the reason in two lines, and keep going.

## Step 4: Lock the visual direction

Write the tokens down before writing components: 4 to 6 colours with roles, typefaces with roles, type scale, spacing scale, radius and border logic, motion curve. `references/visual-direction.md` has starting systems, type choices, layout geometry and motion recipes.

The rules that matter most:

- **Take the look from the subject.** Its materials, paperwork, tools, signage and light. This is where distinctive choices come from. A look chosen from a list of trends is the thing to avoid, including the "tasteful" ones: cream paper with a high-contrast serif, and near-black with one neon accent, are now as common in generated pages as the purple gradient.
- **One colour belongs to the primary action.** Use it nowhere else, so that the eye can find the button without reading.
- **Real contrast in scale.** The headline should be at least 2.5 times body size and usually far more. Timid hierarchy is the most common reason a page looks generated.
- **Vary the rhythm.** Change density, width and alignment between sections to match what each one says. A stack of identical centred blocks, each with heading, subheading and three cards, reads as a template whatever its colours.

### Leave these out

Each of these usually tells a visitor nobody made a decision here. Avoiding them is the start, not the cure, and a careful page can use one of them for a reason:

- Purple, indigo or cyan glow gradients, glass cards over blobs, abstract 3D shapes, pastel icon circles in a three-card grid
- A small all-caps label above every heading, one word of the headline in a different colour or italic, 01/02/03 on things that are not a sequence
- "Unlock", "supercharge", "elevate", "seamless", "next-generation", "revolutionize", "in today's fast-paced world"
- Inter, Roboto or a system stack used by default with no reason
- Preloaders, fake progress, captured or slowed scrolling (pinned scenes on native scroll are fine), cursors that replace the pointer, carousels that hide something important
- The same fade-up on every section, the same lift on every card. Reveal sections by showing something happen instead
- One large blurry shadow on everything, default checkboxes and sliders, grey bars standing in for text, icon with title with two lines of text three times in a row
- The quieter habits of generated copy: headings in two clipped halves ("Same night. New result."), claiming to be honest, runs of "No this. No that." `references/voice.md` has the list
- A sentence under every heading that says the heading again, an arrow beside a link, an icon or a "New" pill beside a heading
- Boxes inside boxes, a box around anything that only needed space, two filled buttons on one screen
- Details invented in the page's own voice to sound specific. Sample data inside a labelled example is fine
- More than five top-level navigation links, or labels that need decoding
- Fake urgency, countdowns that reset, guilt-trip decline buttons, pre-ticked boxes. They convert once and cost trust, refunds and sometimes fines

## Step 5: Build it

Write the copy before the components. Headline, subhead, button, and the line under the button decide most of the result. `references/conversion.md` covers page order, forms, pricing and FAQ. `references/voice.md` covers the fact sheet to fill in first, how this business talks, and how little to write.

Then build in two passes with a cut between them. The first pass gets the structure, story and real content standing.

**The cut.** Cover each thing in turn and ask whether the aim suffers, as `references/clarity.md` describes, with the subtitle test in `references/structure.md` for text under headings. Keep it, move it one step deeper, or take it away. What is left is what deserves the finishing.

The second pass goes section by section through three files. `references/microdetail.md`: illustrations that wake with specific data, and scroll reveals that explain their section. `references/feel.md`: hover, press, slide, springs and every state of every control, all slowing down into place. `references/surfaces.md`: which boxes to merge or remove, layered shadows, nested corners, padding, contrast. Budget about as much effort for the second pass as for the first. A new page has two to four scroll-revealed sections by default, scrubbed by native scrolling, reversible, and complete by the time people read them.

Match the project's stack. With no project, deliver one self-contained HTML file that opens by double-clicking.

The quality floor, which needs no announcement in the delivery:

- Works from 320px up with no sideways scroll. Headline and primary button visible on a 375×812 screen without scrolling
- Body contrast at least 4.5:1, large text and control edges 3:1, visible keyboard focus, touch targets at least 44×44px
- Real labels on inputs, `autocomplete` set, input text at least 16px so that iOS does not zoom
- Every control does something. Every form has designed error, pending and success states. If there is no endpoint yet, say so clearly in the delivery note and leave one obvious place in the code to set it; do not fake a successful submission
- `prefers-reduced-motion` gets a designed still version, not a broken one
- Content is readable if JavaScript or the web font fails. Nothing waits at `opacity: 0` for a script
- Images and embeds have dimensions. Fonts are limited to what is used. The headline and button appear before any scene or film has loaded
- Nothing breaks with a long name, a missing value, a count of one or a label 40% longer
- Mark the main button `data-cta="primary"` so that the checker and analytics can find it

## Step 6: Look at it, then attack it

Do not review from the code. Code that reads well regularly renders badly, and this is where most of the quality comes from.

1. Open the page in whatever browser the environment offers. If there is none, say in the delivery that it was not visually checked.
2. Run the scripts in the page (each header says how). Fix what they report as `fail`, and judge each `warn`.

   | Script | Where | For |
   |---|---|---|
   | `scripts/audit_page.js` | 1440×900, 800×900, 375×812. The middle width is where pages nobody looked at break | Layout, contrast, targets, loading |
   | `scripts/feel_page.js` | Widest and narrowest, and again at each section with a button, since a fixed header counts as one | Hover, press, easing, focus, boxes, subtitles, repeated words |
   | `scripts/type_page.js` | Widest and narrowest | Text sizes, and what larger text does |
   | `scripts/stress_page.js` | Widest and narrowest, last | Longer labels. Then by hand, from `references/resilience.md`: awkward values, a slow load, double submits |
   | `scripts/effort.js` | App screens, before and after | Presses and travel for the daily jobs |
   | `scripts/drive_frames.js` | First, when a report says that the browser is not drawing the page | Making it draw |

   On an app screen, run the first two once for every tab and panel, and try the empty, broken and undone states by hand as `references/product-ui.md` lists them.
3. Take a screenshot of every section at both sizes, not just the hero, and look at them as the tired buyer. The first screen tends to get all the care and the middle goes flat: small type that was meant to be large, half-empty rows, three sections in a row with the same weight. Then look at a very small version of the first screen: the button should still be the first thing seen.
4. Use the page. Operate the signature, press and drag every control (`references/feel.md`, how to test it), tab through with the keyboard, submit the form empty, wrong and right (with the request stubbed, never to a live endpoint without the user's agreement). Change the signature's inputs to unusual values and reread every sentence that uses them.
5. Check the skeleton with `references/structure.md`: one left edge, one column line, a small set of sizes and corners. Flip through the section screenshots and see what jumps.
6. Run the production gate in `references/craft.md`: screenshots beside real reference sites, scored out of 12. For a new page, anything under 9 goes back to the build.
7. Do the zoom pass and the detail inventory in `references/microdetail.md`. Look at crops, not whole pages, and fill any section that falls short.
8. Go through the eight kill switches in `references/audit.md`. Each verdict needs evidence from the rendered page. "Looks good" is not evidence.
9. Get fresh eyes. Whoever built a page cannot see it for the first time. If the session has helpers and the user is happy for them to be used, give one only the screenshots and the buyer's description, not the plan, and ask what is sold, what looks unfinished and what they would remember. Otherwise, wait until everything else is done, then review the screenshots in order without opening the code.
10. Fix, then render again. Expect at least two rounds. If the first round found nothing, the review was too gentle.

Last question before delivery: *what is the sentence people will use to describe this page tomorrow?* If the honest answer is "clean and modern", go back to step 2. Take a sceptical look at your own praise too: judging a page from the effort that went into it, not from how it looks beside the references, is the usual way a weak one gets through.

## Delivery

Answer first here too. The page is the deliverable, and the note is short.

1. **Where it stands.** The page and how to open it, whether it is ready to go live, and the one thing that stops it if it is not.
2. **What you need from them.** Missing proof, assumed facts, anything not wired up. Be plain, since this is what they have to act on.
3. **The idea.** The signature in one sentence, and why it suits this buyer.
4. **Why it should convert.** Three to five bullets, each tied to an objection.
5. **Devil's advocate report.** The production score, what the review caught and changed, and what is still weak.
6. **Two A/B tests,** each with the change, the reason it might win, the metric, and roughly how many visitors it needs (see `references/audit.md`). Do not predict a lift.
7. **The list.** Ideas that were left out on purpose, one line each.

When the work is in a project that will have more pages, save the locked tokens, the signature, the voice and the user's corrections to `DESIGN.md` so that the next page matches. `references/redesign.md` has the format.

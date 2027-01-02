# Web apps, onboarding and components

In a product, conversion means activation: the person reaches the first real result, comes back and eventually pays. Being memorable comes from the core task feeling unusually good, since people see these screens every day and decoration wears out within a week.

## The signature in a product

Find the action people repeat most, or the moment they first get value, and make that the signature. Examples: a schedule that reflows as a booking is dragged, a reconciliation that visibly closes to zero, a search that answers while typing. Apply the same four tests, plus one: would it still be pleasant the 200th time? It should then be fast, interruptible and quiet.

## Onboarding

- Define the first value moment in one sentence. Count the steps to it, then remove every step that does not change what the person gets.
- Let people see or do something real before asking for an account where possible.
- Ask one thing per screen, only if the answer visibly changes the next one.
- Start from a filled example or a template instead of an empty screen. Make the sample easy to clear, and clearly labelled.
- Teach in place at the moment of need. Skip product tours that cover the interface.
- Setup checklists: three to five items, each useful, real progress, can be dismissed.
- Put the upgrade prompt where the limit is met, naming what the person gets and keeping their work safe.
- Invitations, permissions and integrations come after value, unless the product cannot work without them.

## App screens

- Decide the one question the screen answers and the one action it leads to. Give those the most space.
- Show the usual way, already chosen, and put what few people change one named step deeper (`clarity.md`).
- Match density to use. People who live in a tool all day want more on the screen, not more padding.
- Keep navigation stable and plain: nouns people already use, the current place obvious, no more than about seven top-level items.
- Text sizes, weights and spacing: the app screen part of `visual-direction.md`.
- Tables: numbers aligned right (tabular figures if the font's zero is not slashed), keep headers visible, make row actions reachable by keyboard and touch, and plan the phone version.
- A dashboard starts from the decisions it supports. Show what changed and what needs attention before totals. If there is a dedicated data visualisation skill, use it for the charts.
- Choosing controls and field widths: the Forms part of `conversion.md`.
- Use the action colour for the main action only. Status colours are a separate set, always with text or shape as well.

## Short paths

Ease of use can be counted. Name the five to seven jobs people do most, then count presses and how far the hand travels for each, starting where the hand usually rests. `scripts/effort.js` does it. Write the numbers down before changing anything, since a path that looks shorter often is not.

**Budget for a daily job:** one or two presses, and travel of about a third of the screen's diagonal. A weekly job can take four. When a job is over budget, try these in order:

1. **Bring the control to the thing.** The one or two values changed most sit beside the picked object. The full panel stays where it is for exact work.
2. **Make what is shown editable.** A number in a row can be dragged, a name is edited where it is read. No trip to a form.
3. **Remove the press that only opens something.** A small picker may open when the pointer rests on its button for about 120ms, and close when it leaves. It must also open by press and by key, and a press right after it opened must not close it. Never do this for a main menu or for anything that hides what is being worked on.
4. **Try before choosing.** Pointing at a colour, font or layout shows it on the real thing, and a press keeps it. Leaving puts it back, and only the press counts for undo.
5. **Continue from where the last step ended.** After "Add", the name is already selected for typing. After "Delete", Undo is in the gap that the row left.
6. **A key for it.** That is no travel at all.

Keep what is rare or cannot be undone out of the short path. Distance is a fair guard for "Delete everything".

**Knowing where you are.** The same object carries the same number, name and colour in the list, on the canvas and in the panel, and pointing at one marks the others. What is picked stays picked through undo and through a change of panel. A name too long for a list wraps to two lines before it is cut.

## Tools and editors

For a screen where people make or adjust something: a planner, a desk, a designer, a configurator.

- **The thing being made gets the middle and the light.** Panels around it are ground and hairlines, not cards. If the content brings the colour, the interface has none, and the main button is the lightest solid shape on the screen.
- **Edit it where it is** (Short paths, above). Drag the thing itself. A panel beside it shows the same values for exact work, and both move together.
- **One drag is one step back.** Escape during a drag puts it back, undo after it does too, and a small label beside the pointer reads the value in the trade's own words ("2.9 right", not "x: 2.9").
- **The scale holds still under the hand.** If dragging changes the range of an axis or the order of a list, apply that on release. Labels on a scale sit beside their line, so that the marker never covers them.
- **Number fields are forgiving.** Accept the value with its unit, clamp what is too big, put back what cannot be read. Arrow keys step by one, with Shift by ten. Everything that drags also moves by arrow keys.
- **A mark for what is live, another for what is selected.** They are often the same row and sometimes not.
- **Every value says how it differs** from the one before, the default or the last save, when that is the question people have.
- **Keys** for the things done all day, shown in the hint beside the action and listed in one menu entry, never in a tour. A single key must not fire while someone types or has a button focused by keyboard.
- **A fault in one part stays in its row** and its own panel, with what was kept and a way to try again. The rest keeps working.
- **Fixed to the window.** The screen does not scroll, its panels do, and each gives up space in a set order: side panel first, then the list. On a phone the thing stays on top and the panels become one row of tabs. Never two rows of tabs stacked.
- **Targets** may be 24 to 32px tall for a mouse. Under a thumb they are 44px, which usually means fewer on screen and not smaller.

## Charts

- One chart answers one question, written as its title: "No-shows fell after reminders", not "No-shows".
- Change over time is a line, comparing things is bars, a share is one stacked bar. Start bars at zero.
- Name each line at its end and drop the legend. One series in the accent, the rest grey. Never colour alone.
- Empty, one point and missing days are states too. A gap is a gap, not a zero.
- Stat tiles are a label, a figure and a comparison. Leave out tiny charts that only fill the space.

## States

Most of the real experience is outside the ideal screenshot. Design each of these for every screen that can have it:

| State | What it needs |
|---|---|
| Empty | What goes here, why it is useful, one action to fill it |
| Hidden | `[hidden] { display: none !important }`, or a `display` rule brings an error back on every screen |
| Loading | Layout held steady. Skeletons only when the shape is known. Nothing at all under about 300ms |
| Partial or long | The awkward values in `resilience.md`: long and one-letter names, one item, 10,000 items |
| Error | What happened, what was kept, how to recover |
| Success | Confirmation where the person is looking, with the next step |
| No permission or offline | Why, and who or what can fix it |

Prefer undo to "Are you sure?". Put it where the thing was: a deleted row leaves "Cue 7 deleted, Undo" in its place for about six seconds. Use a message in the corner only when the whole screen changed. Either way it belongs to that one action, so it goes as soon as anything else changes. The undo button says what it will undo, and then what it undid. Save confirmations for things that cannot be undone, and name the thing being destroyed in the button.

Use optimistic updates when failure is rare and reversible. Never for payments.

## Components

- Start from native elements (`button`, `dialog`, `details`, `select`, range and radio inputs), which bring keyboard and screen reader behaviour with them. Replace one only when it truly cannot do the job, and then follow the matching ARIA pattern in full.
- Define every state: default, hover, focus-visible, active, disabled, pending, selected, error. Show them together when delivering a component.
- Finish each one to `feel.md` (states, press, movement) and `surfaces.md` (edges, corners, padding).
- Use the project's tokens, naming and file layout. A beautiful component that ignores the system creates work.
- Test with the longest realistic text, a 320px container, 200% zoom, and right-to-left if the product supports it.

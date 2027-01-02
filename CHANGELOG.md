# Changelog

## Unreleased

- New `clarity.md`: one aim for each page, the answer before the explanation, one step deeper for what few people need, and a cut before the finishing pass
- `SKILL.md` opens with the aim, says when to read each file, lists the scripts in a table, and starts the delivery note with where the page stands

## 1.0.2

- `type_page.js` no longer says a large headline in `rem` ignores the reader's text size when the width of the screen holds it back. Headlines in `px` or sized only by the screen are still named
- Load the lorry: text and layout follow the reader's own text size setting, checked from 320 to 2560px wide at 100, 125, 150 and 200%
- Load the lorry: the heading no longer runs through the logo as the scroll story ends

## 1.0.1

The page scripts were checked against 49 small pages with known faults, and the wrong answers fixed.

- `feel_page.js` reads nested rules, `@import` and adopted style sheets, judges `linear()` curves, and sees focus rings made with shadows, borders, `::after` or a wrapper. It measures how well each ring stands out. It says so when a style sheet cannot be read, where it used to report styles as missing
- `audit_page.js` no longer takes a page for an app screen because an open dialog has locked it, and counts layout shift the way browsers do
- `type_page.js` finds text cut by a box around it, switches layouts that depend on `em` as the real setting does, and always puts the page back
- `stress_page.js` no longer reports wrapped phrases in one sentence as colliding
- `drive_frames.js`: `beat()` also takes the part that sticks, and names a selector that matches nothing
- All of them run in browsers without `checkVisibility` or `:has()`
- New `tests/browser.mjs`
- Standby: at 200% text the Go button no longer leaves the screen on a laptop, and times and names stay readable on a phone
- Load the lorry: the first screen stops being pinned when larger spacing makes it taller than the window

## 1.0.0

- Landing pages, app screens, redesigns and audits
- Rules for feel, surfaces, structure, type, words and short paths
- Six browser scripts for checking a page
- Two examples: Load the lorry and Standby

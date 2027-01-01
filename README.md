# Afterglow

**The page they still see after they close the tab.**

Afterglow is a skill for Claude that designs, builds and audits landing pages, sales pages and app screens. It aims for two things at once: a stranger takes the next step, and someone who did not can still describe the page the next day.

## What it does

- Gives each page one signature moment, drawn from the offer itself
- Finishes the small things: hover, press, springs, shadows, spacing, every state of every control
- Counts clicks and mouse travel in app screens, and shortens them
- Never invents reviews, logos or numbers
- Checks the result in a real browser before handing it over

## Install

```
git clone https://github.com/way2pramil/afterglow ~/.claude/skills/afterglow
```

Update it later with `git -C ~/.claude/skills/afterglow pull`.

## Use

Ask for a page, an app screen or an audit, or type `/afterglow`:

```
/afterglow build a landing page for a two-van moving company
/afterglow this dashboard looks generic, fix it
/afterglow audit https://example.com
```

## Inside

| Path | What it holds |
|---|---|
| `SKILL.md` | The steps, and which file owns which question |
| `references/` | Signature, craft, feel, surfaces, structure, type and colour, words, conversion, app screens, resilience, audit |
| `scripts/audit_page.js` | Contrast, targets, layout and headings |
| `scripts/feel_page.js` | Hover, press, easing, focus and icons |
| `scripts/type_page.js` | Text sizes, and what larger text does |
| `scripts/effort.js` | Clicks and mouse travel for each job |
| `scripts/stress_page.js` | Long words, wide spacing and right-to-left |
| `scripts/drive_frames.js` | Keeps a page moving in a browser that is not drawing it |
| `evals/` | One test case with its graders |

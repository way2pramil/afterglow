# Afterglow

**The page they still see after they close the tab.**

A skill for Claude Code and other coding agents that builds landing pages and app screens around one thing people will remember, then finishes every small detail around it.

```sh
npx skills add way2pramil/afterglow
```

[![Dragging a light across a stage, trying colours on it, then pressing Go](assets/demo-standby.webp)](https://way2pramil.github.io/afterglow/examples/standby/)

*An app screen made with Afterglow. [Try it](https://way2pramil.github.io/afterglow/examples/standby/): drag the light, point at a colour, press Go.*

[![Loading furniture into a lorry while the price changes, then following the lorry down the street](assets/demo-load-the-lorry.webp)](https://way2pramil.github.io/afterglow/examples/load-the-lorry/)

*A landing page made with Afterglow. [Try it](https://way2pramil.github.io/afterglow/examples/load-the-lorry/): load the lorry and it tells you the price.*

## Why it looks different

Most generated pages fail in one of two ways. They are tidy and forgettable, or they have a big hero and nothing finished behind it. Afterglow works on both.

- **One signature, from the offer itself.** Before any layout, it looks for the moment you would tell a friend about: "it's the site where you load the lorry". Put a competitor's logo on it, and if it still works, it is thrown out.
- **Small things, with real numbers.** Hover, press, springs, shadows, corners, spacing and every state of every control have their own rules, and each number lives in one file, so the rules do not argue with each other.
- **Effort is counted.** For app screens it measures clicks and mouse travel for the daily jobs, then shortens them. In the stage example, seven jobs went from about 7,600 to 3,800 pixels of mouse travel.
- **Buttons answer for themselves.** Press, working, done and failed happen in the button, not in a corner.
- **It checks itself.** It opens the page in a real browser, runs its own checks on it, and reviews it as a tired buyer.
- **Nothing invented.** No fake reviews, logos, ratings or countdowns. Missing proof is listed for you to fill in.

## Install

**Any agent that reads skills**

```sh
npx skills add way2pramil/afterglow
```

**Claude Code, as a plugin**

```
/plugin marketplace add way2pramil/afterglow
/plugin install afterglow@afterglow
```

**By hand**

```sh
git clone https://github.com/way2pramil/afterglow
cp -r afterglow/skills/afterglow ~/.claude/skills/
```

## Use

Ask in your own words, or type the command:

```
/afterglow a landing page for a two-van moving company
/afterglow this dashboard looks generic, fix it
/afterglow audit https://example.com
/afterglow make the pricing section feel finished
```

It works best when you bring real material: photos, prices, numbers, and one or two sites you admire.

## What is inside

| File | What it decides |
|---|---|
| [`SKILL.md`](skills/afterglow/SKILL.md) | The steps, and which file answers which question |
| [`clarity.md`](skills/afterglow/references/clarity.md) | What comes first, what waits one step deeper, what goes |
| [`signature.md`](skills/afterglow/references/signature.md) | Finding the one thing people remember |
| [`craft.md`](skills/afterglow/references/craft.md) | The world it lives in, the scroll story, 3D without photos |
| [`microdetail.md`](skills/afterglow/references/microdetail.md) | Finishing a section up close |
| [`feel.md`](skills/afterglow/references/feel.md) | Hover, press, drag, curves, springs, icons |
| [`surfaces.md`](skills/afterglow/references/surfaces.md) | When to use a box, and when to remove it |
| [`structure.md`](skills/afterglow/references/structure.md) | Grid, headings and rhythm |
| [`visual-direction.md`](skills/afterglow/references/visual-direction.md) | Type and colour |
| [`product-ui.md`](skills/afterglow/references/product-ui.md) | App screens, tools, states, short paths |
| [`conversion.md`](skills/afterglow/references/conversion.md) | Page order, forms, pricing |
| [`voice.md`](skills/afterglow/references/voice.md) | Writing like a person |

The scripts run on any page, with or without the skill. Paste one into the browser console:

| Script | What it finds |
|---|---|
| [`audit_page.js`](skills/afterglow/scripts/audit_page.js) | Weak contrast, small targets, layout that drifts |
| [`feel_page.js`](skills/afterglow/scripts/feel_page.js) | Slow easing, missing press states, boxes inside boxes |
| [`type_page.js`](skills/afterglow/scripts/type_page.js) | Sizes too close together, text cut when the reader makes it larger |
| [`effort.js`](skills/afterglow/scripts/effort.js) | Clicks, mouse travel and time for each job |
| [`stress_page.js`](skills/afterglow/scripts/stress_page.js) | What breaks with long words or right-to-left |

## What it will not do

- It takes longer than a one-shot prompt, because it renders, checks and fixes.
- It cannot replace real photos or real customers. It asks for them.
- It does not promise a conversion rate. It gives you two tests to run.

## Contributing

The most useful thing you can send is a page that came out generic, with the prompt. See [CONTRIBUTING.md](CONTRIBUTING.md).

[MIT](LICENSE)

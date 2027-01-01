# Contributing

**A page that came out generic** is the best report. Open an issue with the prompt, a screenshot, and the part that gave it away.

**A new rule** has to pass four questions:

1. Is it already covered? Search `skills/afterglow/references/` first.
2. Which file owns the question? Each number lives in one file. The table in `SKILL.md` says which.
3. Does it clash with a rule that is there? Say which one should win and why. Never leave both.
4. Can it be measured or seen on a page? Add a before and after screenshot.

**An example** goes in `examples/<name>/` as one `index.html` that opens by itself, with a `DESIGN.md` that explains the idea. Invented businesses must say so on the page. No invented reviews or customer logos.

Before a pull request:

```sh
python tests/check.py
```

It checks the skill's header, the links between files, the scripts, and that each example matches its source. Add a line to `CHANGELOG.md` for anything a user would notice.

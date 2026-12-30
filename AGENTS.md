# AGENTS.md

## Standard

<!-- Bindery standard -->
This book follows the [QuadriviumPress MyST baseline](https://github.com/QuadriviumPress/bindery/blob/main/doc/myst-baseline.md) and the [presentation skill](https://github.com/QuadriviumPress/bindery/blob/main/skills/quadrivium-myst-presentation/SKILL.md).

Run `npm ci` before using the shared tools. Both `build` and `check` run
`myst-tools check-site`. Keep the page slugs in `scripts/site-check.json`
aligned with the TOC when renaming pages. For reviewed JPEG photographs,
`npx myst-tools photos images/photo.jpg` writes a sibling AVIF. Preserve
the original and its attribution.
<!-- End Bindery standard -->

## Commands

```bash
npm run start
npm run build
npm run verify
npm run check
npm run test
npm run import:cnx
npm run notation:audit
npm run notation:check
npm run notation:render
```

`npm run check` is the production-equivalent verification and HTML build.

## Intentional differences

- Print exports: `build:exports`, `build:pdf`, `build:docx`.

- `verify` runs `myst-tools structure` for labels, references, links, images, footnotes and fences. `check:project` (`scripts/verify-book.mjs`) holds the checks that only this book needs: the CNX modules, page licenses and conversion residue.
- `npm test` is an alias of `npm run check`.
- `import:cnx` and `notation:audit`, `notation:render`, and `notation:check` import and render music notation. They are not part of `verify`.
- `devDependencies` also includes `jsdom` and `vexflow`.
- `myst-tools pwa` uses theme color `#7b3f52` so the installed app matches this book's branding.
- `package.json` `license` is `MIT` for the tooling. The textbook content license is `CC-BY-2.0` in `myst.yml`.

## Presentation gap

Chapters do not use `{exercise}` or `{solution}`. Notation is rendered by the `notation:*` scripts. Exercise markup is deferred.

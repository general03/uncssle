# Contributing to uncssle

Thank you for your help! This page explains how to set up the project and how to send a change.

By contributing, you agree that your work is released under the project license
([MIT](LICENSE)). Please also follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

- **Bug**: open an [issue](https://github.com/general03/uncssle/issues) with the steps to reproduce it,
  the browser and its version.
- **New component or big change**: open an issue first, so we can agree on the idea before you write code.
- **Small fix** (typo, docs): open a pull request directly.

## Set up the project

You need [Node.js](https://nodejs.org/) (current LTS version).

```bash
git clone https://github.com/general03/uncssle.git
cd uncssle
npm install
npx playwright install chromium    # browser used by the tests
```

## Useful commands

| Command          | What it does                                            |
| ---------------- | ------------------------------------------------------- |
| `npm run lint`   | checks the CSS and the naming rules with stylelint      |
| `npm run build`  | builds `dist/uncssle.css` and `dist/uncssle.min.css`    |
| `npm run size`   | fails if the minified CSS is bigger than 10 KB gzip     |
| `npm test`       | runs the Playwright browser tests on the `demo/` pages  |
| `npm run check`  | runs all of the above, in this order                    |

`npm run check` must pass before you open a pull request. The CI runs it on every pull request.
After each green build of `main`, the CI also updates the "gzip size" badge of the README
(file `size.json` on the `badges` branch).

`dist/` is not in git: it is built locally, and before each npm release.
**Run `npm run build` before you open the demo pages** (`demo/*.html`): they load `../dist/uncssle.css`, so
without a build they show no styles.

## Project structure

```
src/
├── uncssle.css            entry point: layer order + imports
├── settings/              tokens (custom properties) and breakpoints (@custom-media)
├── reset/                 modern reset
├── base/                  plain HTML elements, no classes
├── objects/     o-*       layout only, no visual style
├── components/  c-*       components
└── utilities/   u-*       single-purpose helpers
demo/                      one demo page per component
docs/                      docs for contributors
tests/                     Playwright tests
scripts/size.js            size budget (10 KB gzip)
```

Each folder of `src/` is one `@layer`, declared in this order:
`settings, reset, base, objects, components, utilities`.
[docs/src-structure.md](docs/src-structure.md) explains each folder and how to add a new file.

## Rules for the code

- **Where to put the code**: read [docs/src-structure.md](docs/src-structure.md). Each new file must be
  imported in `src/uncssle.css`.
- **Class names**: follow the [naming rules](#naming-rules) below.
- **No JavaScript**: interactions use native browser features (Popover API, `<dialog>`, `<details>`,
  `:checked`…).
- **No `!important`**, no ID selectors. stylelint blocks them.
- **Use tokens and breakpoint aliases** (`var(--space-m)`, `@media (--bp-md)`), not raw values.
- **Accessibility**: keyboard use, visible focus, correct ARIA, and `prefers-reduced-motion` must work.
- **Right-to-left**: use logical properties (`inline-size`, `margin-inline-start`…), so RTL works with no
  extra code.
- **Comments and docs** are in simple English.

## Naming rules

Classes use BEM with a layer prefix (see [Class names](README.md#class-names) in the README):

```
.(o|c|u)-block
.(o|c|u)-block__element
.(o|c|u)-block--modifier
.(o|c|u)-block__element--modifier
```

- No element inside an element (`c-card__header__title` is not allowed): the BEM structure stays flat.
- States use native browser state (`:popover-open`, `[open]`, `:checked`, `[aria-current]`). No `is-*` classes.
- Custom properties:
  - `--token` for global tokens (in `settings/tokens.css`);
  - `--c-block-setting` for a public component setting (document it in the README);
  - `--_name` for a private variable, used only inside its own block.

stylelint checks these rules (`npm run lint`).

## A new component

1. Add the CSS file in `src/components/` and import it in `src/uncssle.css`.
2. Write the usage comment at the top of the file: expected HTML, modifiers, public settings.
3. Add a demo page in `demo/`.
4. Add Playwright tests in `tests/`.
5. Document the component in the README and update the roadmap.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add c-modal component
fix(c-nav): keep focus on the toggle after Esc
docs: explain the layer order
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `build`, `ci`, `chore`.

Commit messages are important: **they decide the next version number**, and they become the
[CHANGELOG](CHANGELOG.md). Do not edit the CHANGELOG by hand.

| Commit                                           | Next version (from 0.1.0) |
| ------------------------------------------------ | ------------------------- |
| `fix: …` or `perf: …`                            | 0.1.1 (patch)             |
| `feat: …`                                        | 0.2.0 (minor)             |
| `feat!: …`, or a `BREAKING CHANGE:` footer       | 1.0.0 (major)             |
| `docs:`, `test:`, `refactor:`, `build:`, `ci:`, `chore:` | no release        |

A breaking change is any change that can break a site that uses uncssle: a class, a token or a public setting
that is renamed or removed, or a change in the expected HTML.

## Releases

Only the maintainer makes releases. The **Release** workflow (`.github/workflows/release.yml`) is started by
hand from the GitHub "Actions" tab, on `main`. It uses [semantic-release](https://semantic-release.gitbook.io/)
to:

1. run `npm run check`;
2. read the commit messages since the last release and pick the next version;
3. update `package.json` and `CHANGELOG.md`, commit them, and create the `vX.Y.Z` tag;
4. publish the package on npm (trusted publishing, with provenance);
5. create the GitHub release.

If no commit since the last release needs a new version, the workflow does nothing.

## Pull requests

- One topic per pull request.
- Explain **what** changes and **why**. Add a screenshot for a visual change.
- Make sure `npm run check` passes.

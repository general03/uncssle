# The `src/` folder

This page explains how the `src/` folder is organized, what goes in each folder, and how to add a new file.

## Overview

```
src/
├── uncssle.css                  entry point: layer order + imports
├── settings/
│   ├── breakpoints.css          @custom-media aliases
│   └── tokens.css               global custom properties
├── reset/
│   └── reset.css                modern reset
├── base/
│   └── base.css                 plain HTML elements
├── objects/
│   └── container.css            o-container
├── components/
│   ├── btn.css                  c-btn
│   ├── cookie-banner.css        c-cookie-banner
│   ├── nav.css                  c-nav
│   ├── overlay.css              c-overlay
│   └── select.css               c-select
└── utilities/
    └── visually-hidden.css      u-visually-hidden
```

The structure follows **ITCSS** (Inverted Triangle CSS). Folders go from the most general to the most specific:

1. The first folders are wide: they style the whole page and have a low specificity.
2. The last folders are narrow: they style one element and must win over the folders before them.

## Layers: who wins

Each folder is one cascade layer (`@layer`). `src/uncssle.css` declares the order once:

```css
@layer settings, reset, base, objects, components, utilities;
```

A later layer always wins over an earlier one, **whatever the selector specificity**. So a utility
(`u-*`) always wins over a component (`c-*`), even with a simpler selector. You never need `!important`.

CSS written **outside any layer** wins over all layers. This is why your project's own CSS always wins over
uncssle.

## The entry point: `uncssle.css`

This file has no styles. It only:

- declares the layer order;
- imports every file of the framework, grouped by layer, in the same order.

At build time, Lightning CSS reads this file and puts all imports into one file (`dist/uncssle.css` and
`dist/uncssle.min.css`).

## The folders

### `settings/`: tokens and breakpoints

Values used everywhere. This folder makes **no visible style**.

- `tokens.css`: global custom properties on `:root` (colors, fonts, spacing, radius, motion, layout).
  Colors use `light-dark()`, so light and dark themes work with no extra code.
- `breakpoints.css`: `@custom-media` aliases such as `--bp-md` or `--motion-ok`. Browsers do not support
  `@custom-media` yet, so Lightning CSS (`--custom-media` option) replaces them with real media queries at build
  time. This file is the only place where breakpoint values live.

To change a token in your project, declare it again on `:root` in your own CSS (outside any layer).

### `reset/`: reset

Removes browser differences and default styles: `box-sizing`, margins, media sizes, form fonts, reduced
motion. No classes here.

### `base/`: plain HTML elements

Default look of HTML elements **without classes**: `html`, `a`, headings, `code`, focus outline.
Values always come from tokens.

### `objects/`: layout (`o-*`)

Layout patterns with **no visual style** (no color, no border, no shadow). They only place things: width,
centering, gaps, grids.

- `container.css`: `o-container` centers the content and limits its width. Modifiers: `--narrow`, `--full`.

### `components/`: components (`c-*`)

Interface pieces with their own look and behavior. One file per component. Interactions use native browser
features (Popover API, `<dialog>`, `<details>`, `:checked`), never JavaScript.

- `btn.css`: `c-btn`, a button for `<button>`, `<a>` and `<input type="submit">`.
- `select.css`: `c-select`, a drop-down list; a real `<select>`, with a styled list where the browser supports
  customizable select.
- `nav.css`: `c-nav`, a burger menu that opens a drawer on small screens and shows a horizontal list on
  large screens.
- `overlay.css`: `c-overlay`, a panel centered above the page on a dark backdrop (Popover API).
- `cookie-banner.css`: `c-cookie-banner`, a cookie consent banner fixed at the bottom of the screen
  (non-modal `<dialog open>`).

The comment at the top of each component file shows the expected HTML, the modifiers, and the public settings
(`--c-block-setting` custom properties).

### `utilities/`: helpers (`u-*`)

Small classes that do **one thing**. They come last, so they win over everything else.

- `visually-hidden.css`: `u-visually-hidden` hides an element on screen, but screen readers still read it.

## Class names: BEM

All classes use the **BEM** syntax (Block, Element, Modifier), with a prefix for the layer:

```
.c-nav              block      (c- = component)
.c-nav__link        element    (a part of the block)
.c-nav--start       modifier   (a variant of the block)
```

Only `objects/`, `components/` and `utilities/` have classes. `settings/`, `reset/` and `base/` have none.
See the [naming rules in CONTRIBUTING.md](../CONTRIBUTING.md#naming-rules) for the full rules.

## Quick guide: where does my CSS go?

| I want to…                                        | Folder         | Prefix |
| ------------------------------------------------- | -------------- | ------ |
| add a color, a size or a breakpoint               | `settings/`    | none   |
| change how a plain `<p>` or `<table>` looks       | `base/`        | none   |
| place elements (grid, stack, spacing)             | `objects/`     | `o-`   |
| build a piece of UI with its own look             | `components/`  | `c-`   |
| add a class that does one small thing             | `utilities/`   | `u-`   |

## Add a new file

1. Create the file in the right folder, named after its block: `components/modal.css` for `c-modal`.
2. Put all the rules inside the folder's layer:

   ```css
   @layer components {
     .c-modal { … }
   }
   ```

3. Import it in `src/uncssle.css`, in the section of its layer:

   ```css
   /* 5. Components */
   @import "./components/nav.css";
   @import "./components/modal.css";
   ```

4. Use tokens (`var(--space-m)`) and breakpoint aliases (`@media (--bp-md)`), not raw values.
5. Follow the [naming rules](../CONTRIBUTING.md#naming-rules). Run `npm run lint` to check them.
6. Add a demo page in `demo/` and Playwright tests in `tests/`.
7. Run `npm run check`: lint, build, size budget (10 KB gzip) and browser tests.

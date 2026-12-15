# uncssle

[![CI](https://github.com/general03/uncssle/actions/workflows/ci.yml/badge.svg)](https://github.com/general03/uncssle/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/uncssle)](https://www.npmjs.com/package/uncssle)
[![gzip size](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fgeneral03%2Funcssle%2Fbadges%2Fsize.json)](https://cdn.jsdelivr.net/npm/uncssle/dist/uncssle.min.css)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-fe5196)](https://www.conventionalcommits.org/)

A light CSS framework with BEM class names and interactive components that need **no JavaScript**.

- **No JavaScript**: menus and other interactive parts use native browser features (Popover API, `<dialog>`…).
- **Small**: about 2 KB gzip.
- **Easy to override**: everything lives in cascade layers, so your own CSS always wins, with no `!important`.
- **Light and dark themes** built in, following the user's system setting.
- **Right-to-left (RTL)** support with no extra code.
- **Accessible**: keyboard use, visible focus, correct ARIA, reduced motion.

It follows the ITCSS structure of [Tent CSS](https://github.com/sitetent/tentcss), rewritten in modern native CSS.

## Install

**With npm**

```bash
npm install uncssle
```

Then load it in the way that fits your project:

```css
/* In your CSS, with a bundler (Vite, webpack, Parcel…) */
@import "uncssle";
```

```js
// In your JavaScript entry file, with a bundler
import "uncssle/min";
```

```html
<!-- Without a bundler -->
<link rel="stylesheet" href="node_modules/uncssle/dist/uncssle.min.css">
```

**With a CDN**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/uncssle@0.1/dist/uncssle.min.css">
```

**Files**

| File                     | Use it for                       |
| ------------------------ | -------------------------------- |
| `dist/uncssle.min.css`   | production (minified)            |
| `dist/uncssle.css`       | development (readable)           |

## Quick start

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/uncssle@0.1/dist/uncssle.min.css">
</head>
<body>
  <header class="o-container">
    <nav class="c-nav" aria-label="Main">…</nav>
  </header>
  <main class="o-container">
    <h1>Hello</h1>
  </main>
</body>
</html>
```

Plain HTML elements (headings, links, code…) get clean default styles with no class.
The full `c-nav` HTML is in the [Components](#components) section.

## Customize

uncssle puts all its CSS in cascade layers. **Any CSS you write outside a layer wins over uncssle**,
whatever the selector. You never need `!important`.

**Change a global token**: declare it again on `:root` in your own CSS.

```css
:root {
  --color-primary: light-dark(#c2185b, #f48fb1);
  --font-sans: "Inter", system-ui, sans-serif;
  --container-max: 80rem;
}
```

Main tokens:

| Group       | Tokens                                                                                    |
| ----------- | ----------------------------------------------------------------------------------------- |
| Colors      | `--color-bg`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-border`, `--color-primary`, `--color-primary-contrast`, `--color-focus`, `--color-danger`, `--color-overlay` |
| Typography  | `--font-sans`, `--font-mono`, `--font-size-s` to `--font-size-xl`, `--line-height`         |
| Spacing     | `--space-2xs` to `--space-2xl`                                                             |
| Shapes      | `--radius-s`, `--radius-m`, `--border-width`, `--shadow-l`                                 |
| Motion      | `--duration-fast`, `--duration-m`, `--ease-out`                                            |
| Layout      | `--container-max`, `--container-gutter`, `--focus-ring`, `--focus-offset`                  |

Colors use `light-dark()`: the first value is for the light theme, the second for the dark theme.

**Change one component**: set its public settings on the element, or on a parent.

```css
.c-nav {
  --c-nav-drawer-size: 24rem;
}
```

Custom properties that start with `--_` are private. Do not use them: they can change in any version.

## Class names

uncssle uses the **BEM** syntax (Block, Element, Modifier) for all its class names.
BEM splits the interface into independent pieces with clear names:

| Part         | What it is                                     | Syntax               | Example                  |
| ------------ | ---------------------------------------------- | -------------------- | ------------------------ |
| **Block**    | a piece of UI that makes sense on its own      | `block`              | `c-nav`                  |
| **Element**  | a part of a block, with no meaning outside it  | `block__element`     | `c-nav__link`            |
| **Modifier** | a variant of a block or an element             | `block--modifier`    | `c-nav--start`           |

```html
<nav class="c-nav c-nav--start">
  <a class="c-nav__link" href="/">Home</a>
</nav>
```

Why BEM:
- each class has one flat selector, so specificity stays low and the same everywhere;
- the class name tells you which block an element belongs to;
- blocks do not depend on each other, so you can move or reuse them safely.

Each block has a prefix that tells you what kind of class it is (this mix of BEM and ITCSS is often called BEMIT):

| Prefix | Kind       | What it does                              |
| ------ | ---------- | ----------------------------------------- |
| `o-`   | object     | layout only, no visual style              |
| `c-`   | component  | a piece of UI with its own look           |
| `u-`   | utility    | one small job, wins over everything else  |

Two rules when you use the classes:
- always use a modifier **together with its block**: `class="c-nav c-nav--start"`, not `class="c-nav--start"`;
- states come from the browser (`:popover-open`, `[open]`, `:checked`, `[aria-current]`), so there are no
  `is-*` classes to add.

Learn more about BEM at [getbem.com](https://getbem.com/).

## Components

### `c-btn`: button

Works on `<button>`, `<a>` and `<input type="submit">`, with the same look on all three.

```html
<button class="c-btn" type="button">Save draft</button>
<button class="c-btn c-btn--primary" type="submit">Publish</button>
<a class="c-btn" href="/help">Help</a>
<button class="c-btn c-btn--icon" type="button" aria-label="Settings">
  <svg aria-hidden="true">…</svg>
</button>
```

| Class / property  | What it does                                                                 |
| ----------------- | ---------------------------------------------------------------------------- |
| `c-btn--primary`  | Main action: filled with `--color-primary`                                   |
| `c-btn--danger`   | Action that deletes or cannot be undone: text in `--color-danger`            |
| `c-btn--small`    | Smaller button (2rem high), for dense lists                                  |
| `c-btn--icon`     | Square button with only an icon. Give it an `aria-label`                     |
| `c-btn--link`     | Looks like a link, for a button inside a sentence                            |
| `--c-btn-size`    | Height, and width of `c-btn--icon` (default `2.75rem`, a comfortable touch target) |

Modifiers can be combined: `c-btn c-btn--icon c-btn--small`.

States come from the browser: `:hover`, `:focus-visible` and `:disabled`. A link cannot be disabled: remove its
`href` and add `aria-disabled="true"`.

**Known limits**
- `c-btn--small` is 2rem high, below the 2.75rem touch target: keep it for dense lists on large screens.
- `--c-btn-size` has no effect on `c-btn--small`.

### `c-select`: drop-down list

A real `<select>`: form submission, keyboard and screen readers work as usual, with no JavaScript.

```html
<select class="c-select" name="color">
  <button class="c-select__button"><selectedcontent></selectedcontent></button>
  <option class="c-select__option" value="teal">
    <span class="c-select__dot" style="--c-select-dot-color: #0f8a7e"></span>Teal
  </option>
</select>
```

In browsers with customizable select (`appearance: base-select`, Chrome 135+), the open list is styled too and
each option can hold more than text, here a colored dot. Other browsers show their native list, with the text of
the options only: the select still works. The `<button>` and the dots are optional.

| Class / property         | What it does                                                                    |
| ------------------------ | ------------------------------------------------------------------------------- |
| `c-select__button`       | Holds `<selectedcontent>`, which repeats the chosen option (dot included)       |
| `c-select__option`       | An option of the list                                                           |
| `c-select__dot`          | A small colored square before the option text                                   |
| `--c-select-size`        | Height of the closed select (default `2.75rem`, like `c-btn`)                   |
| `--c-select-dot-color`   | Color of one dot, set on `c-select__dot` (default: the text color)              |

States come from the browser: `:hover`, `:focus-visible`, `:disabled`, `:checked` for the chosen option, and
`:user-invalid`, which gives a danger border to a `required` select only after the user changed it.

**Known limits**
- Not made for `multiple` or `size` (list boxes).
- Without customizable select, the dots are not shown in the list.

### `c-nav`: burger menu with a slide-in drawer

Built on the Popover API. The browser handles opening and closing (button, Esc key, click on the backdrop),
`aria-expanded`, and moving the focus back to the button.

```html
<nav class="c-nav" aria-label="Main">
  <a class="c-nav__brand" href="/">Brand</a>
  <button class="c-nav__toggle" type="button" popovertarget="nav-main" aria-label="Menu">
    <span class="c-nav__burger" aria-hidden="true"></span>
  </button>
  <div class="c-nav__panel" id="nav-main" popover>
    <button class="c-nav__close" type="button" popovertarget="nav-main"
            popovertargetaction="hide" aria-label="Close menu"></button>
    <ul class="c-nav__list" role="list">
      <li><a class="c-nav__link" href="/" aria-current="page">Home</a></li>
    </ul>
  </div>
</nav>
```

| Class / property         | What it does                                              |
| ------------------------ | --------------------------------------------------------- |
| `c-nav--start`           | The drawer opens from the start side (left in LTR)        |
| `--c-nav-drawer-size`    | Drawer width (default `20rem`, never more than `85vw`)    |

Below 48 em: drawer. From 48 em and up: horizontal list, buttons hidden.
Right-to-left (RTL) works automatically (`:dir(rtl)`).

**Known limits**
- Each menu needs a unique `id` (for `popovertarget`).
- If the window grows past 48 em **while** the drawer is open, the drawer stays in the top layer until it is closed (Esc or click).

### `c-overlay`: a panel above the page

A panel centered on a dark backdrop, for help, details or a short form. Built on the Popover API: any button
with `popovertarget` opens it, and Esc, a click on the backdrop, or the close button closes it. Focus goes back
to the button that opened it.

```html
<button type="button" popovertarget="overlay-help">Help</button>

<div class="c-overlay" id="overlay-help" popover role="dialog" aria-labelledby="overlay-help-title">
  <div class="c-overlay__header">
    <h2 class="c-overlay__title" id="overlay-help-title">Help</h2>
    <button class="c-overlay__close" type="button" popovertarget="overlay-help"
            popovertargetaction="hide" aria-label="Close"></button>
  </div>
  <div class="c-overlay__body">…</div>
</div>
```

| Class / property         | What it does                                                         |
| ------------------------ | -------------------------------------------------------------------- |
| `--c-overlay-size`       | Panel width (default `32rem`, always keeps a margin on small screens) |

Page scrolling stops while the overlay is open.

**Known limits**
- Each overlay needs a unique `id` (for `popovertarget`).
- It is not a modal dialog: the page behind is not made inert, so a screen reader can still reach it.
  Use it for content the user can ignore, not for a choice they must make.

### `c-cookie-banner`: cookie consent banner

A banner fixed at the bottom of the screen. It is a non-modal `<dialog open>`, so it shows on page load
with no JavaScript and the page stays usable.

```html
<dialog class="c-cookie-banner" open aria-labelledby="cookie-title">
  <form class="c-cookie-banner__form" method="post" action="/cookies">
    <div class="c-cookie-banner__content">
      <h2 class="c-cookie-banner__title" id="cookie-title">Cookies</h2>
      <p class="c-cookie-banner__text">We use cookies to measure the audience. <a href="/privacy">Learn more</a></p>
    </div>
    <div class="c-cookie-banner__actions">
      <button class="c-cookie-banner__action" name="consent" value="reject">Reject all</button>
      <button class="c-cookie-banner__action" name="consent" value="accept">Accept all</button>
      <a class="c-cookie-banner__link" href="/cookies">Customize</a>
    </div>
  </form>
</dialog>
```

| Class / property            | What it does                                  |
| --------------------------- | --------------------------------------------- |
| `c-cookie-banner--overlay`  | Grey veil over the page until the user chooses (see below) |
| `--c-cookie-banner-size`    | Max width (default `60rem`)                   |
| `--c-cookie-banner-z-index` | Stacking order (default `100`)                |

**Saving the choice is your site's job.** uncssle only styles the banner:
- with `method="post"`, the form sends `consent=accept` or `consent=reject` to your server. The server saves
  the choice and stops sending the banner;
- with `method="dialog"`, the buttons only close the banner. Use it with your own script, which reads the
  choice in the dialog's `returnValue`.

"Accept all" and "Reject all" have the same look on purpose: privacy laws (GDPR) ask that refusing is as easy
as accepting.

On small screens the buttons are stacked. From 48 em and up, the text and the buttons are side by side.

**With an overlay**: add `c-cookie-banner--overlay` to cover the page with the same grey veil as `c-overlay`.
The page cannot be clicked or scrolled until the user accepts or rejects.

```html
<dialog class="c-cookie-banner c-cookie-banner--overlay" open aria-labelledby="cookie-title">…</dialog>
```

- Without JavaScript, a keyboard user can still reach the page behind with Tab. To make the page fully
  inert, open the banner with your own script, with `dialog.showModal()` instead of the `open` attribute.
- Use it only if "Reject all" stays as easy as "Accept all". Blocking the page until the user **accepts**
  (a "cookie wall") is not allowed in many countries.

### `o-container`: centered content with a max width

```html
<div class="o-container">…</div>
<div class="o-container o-container--narrow">…</div>
<div class="o-container o-container--full">…</div>
```

| Class / property         | What it does                                                    |
| ------------------------ | --------------------------------------------------------------- |
| `o-container--narrow`    | Max width `45rem`, good for long text                           |
| `o-container--full`      | No max width, only the side padding                             |
| `--o-container-max`      | Max width for one container (default `--container-max`)         |
| `--o-container-gutter`   | Side padding for one container (default `--container-gutter`)   |

## Utilities

| Class                 | What it does                                                                     |
| --------------------- | -------------------------------------------------------------------------------- |
| `u-visually-hidden`   | Hides an element on screen, but screen readers still read it. The element shows again when it gets the focus (useful for "Skip to content" links). |

## Browser support

Chrome/Edge 123+, Firefox 125+, Safari 17.5+ (desktop and iOS).
Main features used: Popover API, `light-dark()`, `:has()`, `@starting-style` (where it is missing, there is no
animation, but the component still works).

## Roadmap

- [x] Structure, tokens, reset, `o-container`
- [x] `c-nav` (burger drawer)
- [ ] `o-grid`, `o-stack`, `o-cluster`
- [x] `c-overlay` (popover panel with backdrop)
- [x] `c-cookie-banner` (non-modal `<dialog>`)
- [ ] `c-modal` (`<dialog>` + Invoker Commands)
- [ ] `c-accordion` (`<details name>`)
- [x] `c-btn` (button)
- [x] `c-select` (drop-down list, customizable select)
- [ ] `c-card`, forms
- [ ] One build per module (`dist/components/nav.css`)

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to set up the project, and follow the
[Code of Conduct](CODE_OF_CONDUCT.md).

## License

Copyright (C) 2026 RIGAUDIE David

uncssle is released under the [MIT License](LICENSE). You can use it in any project, free or commercial.
The only rule: keep the copyright notice (the `/*! … */` comment at the top of the CSS files) in your copies.

If you use uncssle, a credit or a link to this repository is appreciated, but not required.

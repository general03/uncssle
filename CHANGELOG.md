# Changelog

All notable changes to this project are listed in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-14

### Added

- Layer structure (ITCSS): `settings`, `reset`, `base`, `objects`, `components`, `utilities`.
- Global tokens with light and dark themes (`light-dark()`), and breakpoint aliases (`@custom-media`).
- `o-container` object, with the `--narrow` and `--full` modifiers.
- `c-nav` component: burger menu with a drawer, no JavaScript (Popover API), RTL support.
- `u-visually-hidden` utility.
- Build with Lightning CSS, stylelint naming rules, 10 KB gzip size budget, Playwright tests.

[Unreleased]: https://github.com/general03/uncssle/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/general03/uncssle/releases/tag/v0.1.0

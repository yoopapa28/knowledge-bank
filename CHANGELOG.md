# Changelog

All notable changes to the Knowledge Bank are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

For a knowledge bank, version bumps are about *what changed in the library*, not
just the code:

- **MAJOR** — restructure of categories or data shape (breaking change for any
  downstream consumer of `data/resources.js`).
- **MINOR** — new category, new feature on the site, or a meaningful batch of
  new entries.
- **PATCH** — adding/editing/removing individual entries, typo fixes, small
  styling tweaks.

Every PR must add an entry under `[Unreleased]` and bump `VERSION` accordingly.

## [Unreleased]

### Added
- `go-stop/`: a standalone site for learning Go-Stop (고스톱) with a browsable
  48-card deck, turn and scoring guides, four interactive drills (matching,
  ten practice hands, counting, go-or-stop simulations) and a full two-player
  game against the computer. Served at `/go-stop/`.
- Hwatu card drawings by Marcus Richert, based on hanafuda by Louie Mantia,
  under CC BY-SA 4.0. Credit and source in `go-stop/cards/LICENSE.md`.

## [0.1.0] - 2026-05-18

### Added
- Initial project scaffold: `index.html` rendering from `data/resources.js`.
- Six categories: Inspiration & Ideas, Project & Notes, Tools, To Read & Sort
  Later, How to Build, Positioning your Position.
- Search and category filtering, `/` keyboard shortcut, theme toggle with
  system-preference default and `localStorage` persistence.
- Repo conventions: `CLAUDE.md`, PR template, issue templates, GitHub Pages
  deploy, CI version+changelog gate.
- Seeded entries migrated from the original `Hercules.html` draft.

[Unreleased]: https://github.com/yoopapa28/knowledge-bank/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/yoopapa28/knowledge-bank/releases/tag/v0.1.0

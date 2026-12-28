# Knowledge Bank

A personal evergreen index of notes, links, and references — curated, searchable,
hosted as a static site on GitHub Pages.

> **Live:** _(set up GitHub Pages, then replace this with your URL — e.g.
> `https://peterwyoo.github.io/knowledge-bank/`)_

## What's here

A single static HTML page (`index.html`) that renders cards grouped into
categories, with full-text search, category filters, dark mode, and the `/`
keyboard shortcut to focus search. The data lives in `data/resources.js` so
adding an entry is a one-record change.

## Layout

```
knowledge-bank/
├── index.html              # The site. Pure HTML/CSS/JS, no build step.
├── data/
│   └── resources.js        # All entries + category definitions. Edit this to add a link.
├── go-stop/                # Standalone site: learn and play Go-Stop. Tests: node --test go-stop/engine.test.js
├── VERSION                 # Single line, semver. Bumped on every PR.
├── CHANGELOG.md            # Release notes. Updated on every PR.
├── CLAUDE.md               # Conventions for Claude Code sessions.
├── README.md               # You are here.
├── LICENSE
├── .gitignore
└── .github/
    ├── pull_request_template.md
    ├── ISSUE_TEMPLATE/
    │   ├── add-resource.md
    │   └── bug-or-idea.md
    └── workflows/
        ├── pages.yml             # Auto-deploy to GitHub Pages on push to main.
        └── version-check.yml     # CI fails any PR that doesn't bump VERSION + CHANGELOG.
```

## Running it locally

Two options:

```bash
# Easiest — just open the file in your browser:
open index.html

# Or serve it (closer to GitHub Pages, useful for testing fetch() of VERSION):
python3 -m http.server 8000
# then visit http://localhost:8000
```

No dependencies. No build step.

## Adding a resource

1. Open `data/resources.js`.
2. Append a record to the `resources` array, picking the right `category`:

   ```js
   { category: "tools", tag: "Editor", title: "Zed",
     url: "https://zed.dev/",
     description: "Fast, collaborative code editor." },
   ```

3. Bump `VERSION` (patch for a single entry, minor for a meaningful batch).
4. Add a one-line entry under `## [Unreleased]` in `CHANGELOG.md`.
5. Open a PR. The PR template has a checklist; CI will block merges that skip
   the version bump or changelog entry.

## Adding a category

1. Add a `{ id, label, filterLabel }` entry to `categories` in
   `data/resources.js`.
2. Add a `--cat-<id>` CSS variable in `index.html` for both the light and dark
   palettes (search for `--cat-inspiration` for the pattern).
3. This is a MINOR bump, not a patch.

## Versioning & release notes

Every PR must:

1. Bump the version in `VERSION` (`MAJOR.MINOR.PATCH`).
2. Add at least one line under `## [Unreleased]` in `CHANGELOG.md` (`### Added`,
   `### Changed`, `### Removed`, `### Fixed`).

The `version-check.yml` workflow enforces both on every PR.

When cutting a release, move the `[Unreleased]` block under a new `[X.Y.Z] -
YYYY-MM-DD` heading and tag the commit `vX.Y.Z`.

## Deploying

Pushing to `main` triggers `.github/workflows/pages.yml`, which publishes the
repo root to GitHub Pages. First-time setup:

1. Push the repo to GitHub.
2. Settings → Pages → **Source: GitHub Actions**.
3. The next push to `main` will deploy.

## License

MIT. See `LICENSE`.

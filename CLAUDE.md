# Claude Code instructions — Knowledge Bank

This file tells Claude Code how to work in this repo. Read it before making any
change.

## What this project is

A static, single-page knowledge bank (`index.html`) that renders cards from
`data/resources.js`. No build step, no framework, no dependencies. Hosted on
GitHub Pages.

Keep it that way unless the user explicitly asks otherwise. Resist the urge to
add bundlers, frameworks, or package managers — the appeal of this project is
its zero-friction edit loop.

## File responsibilities

- **`index.html`** — All markup, CSS, and rendering JS. One file on purpose.
- **`data/resources.js`** — Single source of truth for categories and entries.
  Assigns `window.KB = { categories, resources }`. No logic, just data.
- **`VERSION`** — One line, semver. Bumped on every PR.
- **`CHANGELOG.md`** — Keep-a-Changelog format. Every PR adds at least one line
  under `## [Unreleased]`.

## The hard rules (CI enforces these)

Every PR **must**:

1. **Bump `VERSION`** following semver:
   - **PATCH** — add/edit/remove individual entries, typo or small style fix.
   - **MINOR** — new category, new site feature, or a meaningful batch of entries.
   - **MAJOR** — restructure of categories or the data shape in
     `data/resources.js`.
2. **Add a `CHANGELOG.md` entry** under `## [Unreleased]` with the appropriate
   subsection (`### Added`, `### Changed`, `### Removed`, `### Fixed`).

CI (`.github/workflows/version-check.yml`) fails the PR if either is missing.
Do not bypass it.

## Workflow conventions

- **Branch per change.** Never commit directly to `main`. Branch names:
  `add/<topic>`, `fix/<thing>`, `chore/<thing>`, `feat/<thing>`.
- **Frequent semantic commits.** One logical change per commit. Use
  conventional prefixes (`add:`, `fix:`, `chore:`, `feat:`, `docs:`).
- **Ask before pushing or opening a PR.** The user prefers to review locally
  first.
- **No emojis** in code, commits, or markdown unless the user explicitly asks.
- **No new top-level files** without a reason. Keep the root tidy.

## Adding an entry

1. Open `data/resources.js`.
2. Append a new record to the appropriate category, matching existing shape:
   `{ category, tag, title, url, description }`.
3. Bump `VERSION` (`patch` for single entries, `minor` for batches).
4. Add a line under `## [Unreleased]` → `### Added` in `CHANGELOG.md`.
5. Commit, push the branch, open a PR via the template.

## Adding a category

1. Add a `{ id, label, filterLabel }` record to `categories` in
   `data/resources.js`.
2. Add `--cat-<id>: #hex;` in both palettes inside `index.html` (light at top,
   dark in the two dark-mode blocks). Search for `--cat-inspiration` for the
   pattern.
3. Bump `VERSION` minor.
4. CHANGELOG under `### Added`.

## Useful gstack skills for this project

- `/ship` — runs the full branch → review → version bump → CHANGELOG → commit
  → push → PR flow. Matches this project's rules; prefer it over ad-hoc git.
- `/review` — pre-landing diff review before merging.
- `/document-release` — post-merge doc sync (README + CHANGELOG voice polish).
- `/design-review` — visual QA when tweaking the look.
- `/browse` — for any URL verification (do not use other browser tools).

## What not to do

- Don't introduce a framework, bundler, or npm dependency.
- Don't refactor the rendering JS without a concrete reason — it's intentionally
  simple.
- Don't reformat unrelated files just because you were editing nearby.
- Don't bypass `version-check.yml`. If it fails, fix the PR.
- Don't push or open a PR without confirming with the user first.

<!--
Thanks for the change. Every PR ships a version bump and changelog entry —
CI enforces it. Walk through the checklist below before opening for review.
-->

## Summary

<!-- 1-3 sentences. What changed and why. -->

## Type of change

- [ ] New resource(s) added
- [ ] Resource(s) edited or removed
- [ ] New category
- [ ] Site feature / styling
- [ ] Docs / repo conventions
- [ ] Bug fix

## Version bump

`VERSION`: `X.Y.Z` → `X.Y.Z`

- [ ] **PATCH** — single-entry edit/add/remove, typo, small style fix
- [ ] **MINOR** — new category, new site feature, meaningful batch of entries
- [ ] **MAJOR** — data shape change in `data/resources.js`

## Changelog

- [ ] Added an entry under `## [Unreleased]` in `CHANGELOG.md`
- [ ] Used the right subsection (`Added` / `Changed` / `Removed` / `Fixed`)

## Sanity checks

- [ ] Opened `index.html` and confirmed the site still renders
- [ ] New URLs work and open in a new tab
- [ ] No personal info leaked in URLs (auth tokens, session IDs, etc.)

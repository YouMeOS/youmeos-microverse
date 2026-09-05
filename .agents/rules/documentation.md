---
trigger: always_on
---

# Documentation Standards

## 1. Context First
Before starting any task, consult relevant documentation in `docs/`:
- Architecture documentation: `docs/architecture/`
- Spark user and technical manuals: `docs/sparks/`
- Guides and workflows: `docs/guides/`
- References: `docs/reference/`

## 2. Required Documentation Updates
- **Bug Fix / Core Change**: Document changes in `docs/CHANGELOG.md`.
- **New Feature / Spark**: Add specification doc in `docs/sparks/`.
- **Refactor**: Update architecture docs in `docs/architecture/`.

## 3. Changelog Maintenance & Submodule Locality
- **Submodule Local Changelogs**: When working within or updating submodules (`apps/*`, `wp-content/plugins/*`), all changelog entries MUST be recorded in that submodule's local `docs/CHANGELOG.md` (e.g. `apps/youmeos/docs/CHANGELOG.md`, `apps/nook-phone/docs/CHANGELOG.md`).
- **Do Not Pollute Root Changelog**: Never append submodule-specific changes to the root monorepo changelog (`docs/reference/changelog.md`). The root changelog is reserved strictly for workspace-level orchestration, monorepo tooling, cross-submodule workflows, and core platform infrastructure.
- **Format Consistency**: Maintain standard Keep a Changelog formatting (`## [YYYY-MM-DD]`, `### Added`, `### Changed`, `### Fixed`, `### Removed`) with concise bulleted descriptions and accurate local file references.

## 4. Typography Hygiene
Never use em dashes in documentation, code comments, or commit messages. Use hyphens or colons.

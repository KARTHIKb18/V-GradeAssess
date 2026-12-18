# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Performance dashboard (`dashboard.html`) showing:
  - tests attended
  - average and total time taken
  - average and best marks
  - current rank
  - score trend chart with the predicted next score
  - test history
  - rank list
  - predicted performance for each skill
- `assets/js/assessments.js`: results store, deterministic sample attempts, simulated peer candidates, rank list and least-squares skill forecasts.
- `assets/js/dashboard.js`: dashboard rendering and an accessible SVG score chart.
- **Take aptitude test** button on the dashboard, with a hardcoded Google Form link. Only Google Forms `https://` links are accepted. When no link is set, the button opens `loading.html`: a 10-second loading screen followed by a **Back to dashboard** button.
- Project documentation: `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md` and `LICENSE` in the project root.
- Splash screen (`index.html`), now the entry page.
- Light and dark themes with a toggle on every page.

### Changed

- Redesigned every page with shared design tokens (`assets/css/core.css`), glass surfaces, page-transition and button loaders, and motion that respects `prefers-reduced-motion`.
- Moved stylesheets to `assets/css/`, scripts to `assets/js/` (presentation-only scripts in `assets/js/ui/`) and the logo to `assets/images/logo.png`.

### Removed

- Unused template assets: Bootstrap, Font Awesome, jQuery plugins, legacy CSS and template images.

### Security

- Accounts are stored with PBKDF2-SHA-256 password hashes and per-user salts. Dashboard content is rendered with `textContent` only.

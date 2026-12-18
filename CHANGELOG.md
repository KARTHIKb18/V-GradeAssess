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
- `js/assessments.js`: results store, deterministic sample attempts, simulated peer candidates, rank list and least-squares skill forecasts.
- `js/dashboard.js`: dashboard rendering and an accessible SVG score chart.
- **Take aptitude test** button on the dashboard, with a hardcoded Google Form link. Only Google Forms `https://` links are accepted. When no link is set, the button opens `loading.html`: a 10-second loading screen followed by a **Back to dashboard** button.
- Project documentation: `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md` and `LICENSE` in the project root.

### Security

- Accounts are stored with PBKDF2-SHA-256 password hashes and per-user salts. Dashboard content is rendered with `textContent` only.

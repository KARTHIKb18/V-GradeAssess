# Contributing to V-GradeAssess

Thanks for helping improve V-GradeAssess. This guide covers how to run the project, the conventions it follows, and what to check before opening a pull request.

## Running locally

There is no build step and nothing to install.

- **Quickest:** open `index.html` in a browser.
- **With a local server:** run `python -m http.server 8000` (or `npx serve .`) in the project root, then open <http://localhost:8000/>.

Changes to HTML, CSS or JS show up as soon as you reload the page.

To start from a clean state, open DevTools, go to **Application → Storage**, and select **Clear site data**. This removes all local accounts and results.

## Reporting bugs and requesting features

Open an issue and include:

- what you expected to happen, and what actually happened
- steps to reproduce
- browser and OS
- for layout bugs, a screenshot and the screen width

For security problems, **do not open a public issue**. Follow [SECURITY.md](SECURITY.md) instead.

## Branches and commits

- Branch from `main` and give the branch a clear name: `feature/rank-filter`, `fix/login-redirect`.
- Keep each pull request to one change.
- Write commit messages in the imperative mood: `Add skill filter to rank list`, not `Added…`.

## Coding conventions

### General

- Plain HTML, CSS and JavaScript. Don't add frameworks, bundlers or new runtime dependencies without discussing it in an issue first.
- Everything must keep working from `file://` (no `fetch` of local files, no ES module imports that need a server).
- Use 4-space indentation, single quotes in JS, and `const`/`let` (never `var`).

### JavaScript

- Keep the existing module pattern: each file exposes one global object (`Auth`, `Assessments`) or runs as a self-contained IIFE (`dashboard.js`).
- App logic lives in `assets/js/`; presentation-only scripts (theme, motion, page transitions, visuals) live in `assets/js/ui/` and must never change stored data.
- Use `'use strict'`.
- **Never insert user-supplied or stored data with `innerHTML`.** Build elements with `createElement` and set `textContent`.
- Treat element IDs, form field `name`s, and `data-field` attributes as contracts between the HTML and the scripts. If you rename one, update every place that uses it.
- External links must use `https://`, `target="_blank"` and `rel="noopener noreferrer"`.

### CSS

- Stylesheets live in `assets/css/`: shared tokens and components in `core.css`, then one stylesheet per page (`splash.css`, `log.css`, `regis.css`, `dashboard.css`, `loading.css`; login and registration also share `auth-shell.css`).
- Text must meet WCAG 2.2 AA contrast.
- Keep the visible `:focus-visible` outlines.
- Wrap every animation in `@media (prefers-reduced-motion: no-preference)`.
- Check layouts at **360px**, **768px** and **1280px** widths.

### Data

- Accounts are stored under `vga_users`, results under `vga_results` (`localStorage`), and the session under `vga_session` (`sessionStorage`). Changing any of these shapes needs a migration or a note in [CHANGELOG.md](CHANGELOG.md).
- Never store plaintext passwords.
- Sample and simulated data must always be labelled as such in the UI.

## Pull request checklist

Before you open a pull request:

- [ ] Registering a new account works, and registering a duplicate email shows an error.
- [ ] Logging in works; a wrong password shows an error.
- [ ] Opening `dashboard.html` while signed out redirects to `log.html`.
- [ ] The dashboard shows summary stats, the score trend, predictions, test history and the rank list.
- [ ] The **Take aptitude test** button:
  - opens the Google Form in a new tab when a valid link is set
  - shows the 10-second loading page, then **Back to dashboard**, when the link is empty
- [ ] Logout returns to `log.html`.
- [ ] No console errors.
- [ ] No horizontal scrolling at 360px width.
- [ ] Keyboard-only navigation works.
- [ ] [CHANGELOG.md](CHANGELOG.md) has an entry under **Unreleased**.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).

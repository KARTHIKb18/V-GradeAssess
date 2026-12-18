# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students preparing for aptitude tests (campus placement and competitive-exam style: quantitative aptitude, logical reasoning, verbal ability, data interpretation). They register, log in, and return to a personal dashboard to check how they are doing: on laptops in the evening and on phones between classes.

## Product Purpose

V-GradeAssess is an aptitude exam-taking web app. After registering and logging in, a student sees their dashboard: how many aptitude tests they attended, the time taken, marks scored, a rank list based on other candidates' performance, and predicted performance for each skill. Success means a student can read where they stand and what to work on next within seconds.

## Positioning

Every test is timed and ranked against peers, and the dashboard projects the next result per skill (a least-squares trend over the student's attempts), so the student sees their past and their likely next score in one view.

## Operating Context

- Entry: `log.html` (login); signed-in users are sent to the dashboard, signed-out users visiting the dashboard are sent to login.
- Pages: `log.html` (login), `regis.html` (register), `dashboard.html` (dashboard), `loading.html` (test loading screen shown when no form link is set).
- The aptitude test itself is a Google Form, linked from the dashboard's `#take-test` button (URL hardcoded in `dashboard.html`).
- Runs as static files, including straight from disk (`file://`), so everything must work without a server.

## Capabilities and Constraints

- Static HTML/CSS/vanilla JavaScript; no build step, no framework.
- Logic is frozen and must not change: `assets/js/auth.js` (accounts in localStorage, PBKDF2 hashing, session in sessionStorage), `assets/js/assessments.js` (results store, deterministic sample attempts, simulated peers, leaderboard, skill forecasts), `assets/js/dashboard.js` (dashboard rendering), and the inline scripts in `log.html`, `regis.html`, `dashboard.html` (take-test link fallback) and `loading.html` (10-second progress). Element IDs, form field names and classes these scripts read or write are contracts, and the take-test link line stays as documented in README.
- Users without recorded attempts see deterministic sample results; `#sample-note` tells them so.
- Pages use locally installed system fonts; no web fonts are loaded.
- No canvas pixel readback or CSS masks on local images (blocked on `file://`).

## Brand Commitments

- Name: V-GradeAssess.
- Logo: `assets/images/logo.png` (charcoal circular badge with a light V), used unmodified.

## Evidence on Hand

- No real testimonials, institutions, pass rates or user counts exist; do not invent any.
- Peer names and sample attempts come from `assets/js/assessments.js` and are simulated.

## Product Principles

1. Show where the student stands first: score, time, rank.
2. Make predictions readable and honest about being predictions.
3. Never hide that sample data is sample data.
4. Speed matters to test-takers; the interface should feel quick even when it animates.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast in both light and dark themes.
- Full keyboard use with visible focus.
- Every animation has a reduced-motion path (`prefers-reduced-motion`).

# V-GradeAssess

An aptitude-test web app for students preparing for campus placements and competitive exams. Students register, sign in, take the aptitude test, and see where they stand on a personal performance dashboard.

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Static site](https://img.shields.io/badge/build-none%20required-brightgreen.svg)
![Vanilla JS](https://img.shields.io/badge/JavaScript-vanilla-f7df1e.svg)

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [Setting the Google Form test link](#setting-the-google-form-test-link)
- [Dashboard data and predictions](#dashboard-data-and-predictions)
- [Project structure](#project-structure)
- [Browser support](#browser-support)
- [Known limitations](#known-limitations)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Student accounts**: register and log in. Passwords are hashed with PBKDF2-SHA-256 (100,000 iterations, random salt per user).
- **Take the aptitude test**: a dashboard button opens the test, which is hosted on Google Forms, in a new tab.
- **Performance dashboard**:
  - Number of tests attended
  - Average and total time taken
  - Average and best marks
  - Current rank among all candidates
  - Score trend chart with the predicted next score
  - Test history (test, date, time taken, marks)
  - Rank list (top 10, plus your own row if you're outside it)
  - Predicted performance for each skill: Quantitative Aptitude, Logical Reasoning, Verbal Ability and Data Interpretation
- **Accessible and responsive**: works on phones and laptops, can be used with the keyboard alone, and respects `prefers-reduced-motion`.
- **No build step and no server**: plain HTML, CSS and JavaScript. Runs straight from disk.

## How it works

```mermaid
flowchart LR
    R[regis.html<br/>Register] -->|account created| L[log.html<br/>Login]
    L -->|signed in| D[dashboard.html<br/>Dashboard]
    D -->|Take aptitude test| G[(Google Form)]
    D -.->|no form link set| W[loading.html<br/>Loading screen]
    W -->|Back to dashboard| D
    D -->|Logout| L
```

- `log.html` and `regis.html` send already signed-in users straight to the dashboard.
- `dashboard.html` and `loading.html` send signed-out users back to `log.html`.
- The session lasts until the browser tab is closed (`sessionStorage`).

## Getting started

### Option 1: open the file directly

Open `index.html` in Chrome, Edge or Firefox. Nothing needs to be installed.

### Option 2: run a local web server

From the project root, run either of these:

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

Then open <http://localhost:8000/>. If you use `npx serve`, use the port it prints.

> `index.html` is the entry page: a short splash screen that opens the dashboard if you are signed in, otherwise `log.html`.

### First run

1. Open `regis.html` and create an account.
2. Sign in on `log.html`.
3. The dashboard opens with sample results (see [Dashboard data and predictions](#dashboard-data-and-predictions)).

## Setting the Google Form test link

The test link is hardcoded in **one place**: the `Take aptitude test` button in [dashboard.html](dashboard.html).

1. In Google Forms, open your form and select **Send**, then the **link** tab. Optionally tick **Shorten URL**, then copy the link.
2. Open [dashboard.html](dashboard.html) and find the line under the `GOOGLE FORM LINK` comment:

   ```html
   <a id="take-test" class="take-test" href="" target="_blank" rel="noopener noreferrer">Take aptitude test</a>
   ```

3. Paste the link between the quotes of `href=""`:

   ```html
   <a id="take-test" class="take-test" href="https://forms.gle/your-form-id" target="_blank" rel="noopener noreferrer">Take aptitude test</a>
   ```

4. Save the file and reload the dashboard.

**Accepted link formats**

| Format | Example |
| --- | --- |
| Short link | `https://forms.gle/AbC123xyz` |
| Full link | `https://docs.google.com/forms/d/e/1FAIpQL.../viewform` |

If the `href` is empty or isn't a Google Forms `https://` link, the button opens `loading.html` instead. That page shows a 10-second loading screen, then a **Back to dashboard** button. A valid link opens in a new tab, so the dashboard stays open.

> Form responses stay in Google Forms (the **Responses** tab, or a linked Google Sheet). They are **not** imported into the dashboard automatically.

## Dashboard data and predictions

### Results

Results are stored in the browser's `localStorage` under `vga_results`. Until a student has real results recorded, the dashboard shows **deterministic sample attempts** generated from their email address. A note under the welcome heading says so.

To record a real attempt, a future test page can call `Assessments.recordAttempt(user, attempt)` from [assets/js/assessments.js](assets/js/assessments.js). The first real attempt replaces that student's sample data.

```js
Assessments.recordAttempt(Auth.getCurrentUser(), {
    testName: 'Aptitude Mock 6',
    date: new Date().toISOString(),
    durationSec: 2710,
    timeLimitSec: 3600,
    score: 72,
    maxScore: 100,
    sections: {
        'Quantitative Aptitude': 70,
        'Logical Reasoning': 78,
        'Verbal Ability': 66,
        'Data Interpretation': 74
    }
});
```

### Rank list

Candidates are ranked by average marks (as a percentage), highest first. Ties go to the faster average time. The list combines:

- 20 **simulated peer candidates** with generated results, and
- every student in this browser who has opened the dashboard.

### Predicted skill performance

For each skill, the dashboard fits a least-squares trend line through the student's section scores in test order, then extends it one test ahead:

$$
\text{slope} = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2}, \qquad
\hat{y}_{n} = \bar{y} + \text{slope}\,(n - \bar{x})
$$

- The prediction is clamped to 0–100%.
- **Now** is the average of the student's last three tests.
- Skills are labelled **Strong** (75% or more), **Developing** (50–74%) or **Needs focus** (below 50%).
- The predicted overall score is the average of the four skill predictions. The predicted rank is where that score would place the student in the current rank list.

## Project structure

```text
.
├── index.html                    Splash screen (entry page)
├── log.html                      Login page
├── regis.html                    Registration page
├── dashboard.html                Dashboard and the Google Form test link
├── loading.html                  Test loading screen (used when no form link is set)
├── assets/
│   ├── css/
│   │   ├── core.css              Design tokens, light and dark themes, shared components
│   │   ├── auth-shell.css        Shared login and registration layout
│   │   └── splash.css, log.css, regis.css, dashboard.css, loading.css
│   │                             One stylesheet per page
│   ├── js/
│   │   ├── auth.js               Accounts, password hashing, session
│   │   ├── assessments.js        Results store, sample data, rank list, predictions
│   │   ├── dashboard.js          Dashboard rendering and score chart
│   │   └── ui/                   Presentation only; never changes app data
│   │       ├── theme.js          Light and dark theme toggle
│   │       ├── motion.js         Animation helpers
│   │       ├── page.js           Page transitions, button loaders, form feedback
│   │       ├── splash.js         Splash screen sequence
│   │       ├── auth-stage.js     Animated previews on login and registration
│   │       ├── dashboard-ui.js   Dashboard visuals and chart tooltip
│   │       └── loading-ui.js     Loading screen orb
│   └── images/
│       └── logo.png
├── PRODUCT.md                    Product brief and design constraints
├── DESIGN.md                     Visual design system
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```

## Browser support

Current versions of Chrome, Edge, Firefox and Safari.

Password hashing uses the Web Crypto API (`crypto.subtle`), which browsers only allow in a **secure context**. The app works on these:

- `file://`
- `http://localhost`
- any `https://` site

It does **not** work over plain `http://` on another host, such as a LAN IP address.

## Known limitations

- **Accounts are local to one browser.** There is no backend. Accounts and results live in that browser's storage, and clearing site data removes them. This is a demo login, not real security. See [SECURITY.md](SECURITY.md).
- **Google Form scores are not synced** to the dashboard.
- **Peer candidates are simulated.**

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, coding conventions and the pre-PR checklist.

## License

Released under the [MIT License](LICENSE).

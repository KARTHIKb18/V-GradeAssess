# Security Policy

## Scope and current security model

V-GradeAssess is a **static, browser-only application**. It has no server, database or API. This affects what it can and cannot protect.

| Area | Current behaviour |
| --- | --- |
| Passwords | Hashed with PBKDF2-SHA-256, 100,000 iterations and a random 16-byte salt per user, using the Web Crypto API. Plaintext passwords are never stored. |
| Accounts and profiles | Stored in the browser's `localStorage` (`vga_users`). Anyone with access to the browser profile or its DevTools can read or change them. |
| Session | The signed-in email is kept in `sessionStorage` (`vga_session`) and cleared when the tab closes or the user logs out. |
| Test results | Stored in `localStorage` (`vga_results`). They can be changed in the browser, so they must not be used for grading decisions that matter. |
| Rendering | Stored data is inserted into the page with `textContent`, never `innerHTML`. |
| Google Form link | Only `https://forms.gle/` and `https://docs.google.com/forms/` links are opened, with `rel="noopener noreferrer"`. Any other value sends the user to the in-app loading page. |

**Login on this site is a demo, not real access control.** Before using V-GradeAssess for real assessments, move authentication and result storage to a server, for example a hosted identity provider and a database.

## Supported versions

Only the latest version on the `main` branch gets security fixes.

## Reporting a vulnerability

**Please don't report security issues in public GitHub issues.**

1. Use GitHub's **private vulnerability reporting** (the repository's **Security** tab, then **Report a vulnerability**). If that isn't enabled, contact the maintainer privately through their GitHub profile.
2. Include:
   - the affected file or page
   - steps to reproduce
   - the impact
   - a suggested fix, if you have one
3. You should get an acknowledgement within **7 days**. After a fix is released, you'll be credited unless you ask not to be.

## Out of scope

These follow from the design above and are not considered vulnerabilities:

- Reading or editing `localStorage` or `sessionStorage` from the same browser profile.
- Changing your own test results or rank in your own browser.
- Content of the Google Form itself. That is hosted and secured by Google.

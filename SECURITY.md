# Security

NurseShift is a static, client-only site served by GitHub Pages.

- **No server, accounts, keys or secrets.** Nothing about visitors is collected or sent anywhere. Progress lives
  only in the visitor's own browser (localStorage keys `ns.*` and `nurseshift-theme`).
- **Content Security Policy** (meta tag in `index.html`): scripts only from this site's own files, no eval,
  no network calls (`connect-src 'none'`), no frames, objects, forms or `<base>`.
- **No third parties:** fonts are self-hosted in `fonts/`; no CDN, analytics or trackers.
- **No referrer** is sent when following the reading links, and only `https:` links render.
- **Escaping:** all text reaching HTML is escaped; case data is tested to contain no markup.
- **Stored progress** is validated field by field before use, so a tampered entry cannot inject markup.
- **Hash routes** are only matched against known case ids, never rendered.
- HTTPS is enforced by GitHub Pages.

## Known trade-offs of a static site

- Reference answers and scoring are in the page source, so a determined student can read them.
- A student can edit their own localStorage and change their own score; activities are ungraded.
- GitHub Pages cannot set custom response headers, so the policy is delivered as a meta tag (which cannot
  include `frame-ancestors`). The site has no logins or sensitive actions, so framing is low risk.

## Reporting

If you find a security problem, please open a private security advisory on this repository.

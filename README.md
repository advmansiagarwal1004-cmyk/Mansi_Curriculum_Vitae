# Mansi Agarwal — legal recruitment portfolio

The **single source of truth is `docs/`**. GitHub Pages should publish from `main`, folder `/docs` (keep the existing Pages configuration if it already matches). The root index is a small link to the canonical source, not a second editable portfolio.

## Local preview (no npm or build required)

From the repository root:
- Windows: `py -m http.server 8767 --directory docs`
- macOS/Linux: `python3 -m http.server 8767 --directory docs`

Open http://localhost:8767/. For the optional browser regression suite, instead serve the repository root on port 8767 so `/docs/` exists. Install Playwright in an isolated test environment or use an existing installation; run `node tests/browser.cjs` (set `CHROMIUM_PATH` for an existing browser). Run `node tests/security.cjs` and `node tests/extended.cjs` on the same local server for policy and full gallery tests. The live website has no framework, third-party JavaScript, package-manager runtime requirements, or API keys.

## Edit

- `docs/index.html`: approved professional content, article archive, legal hypotheticals, case-reading register.
- `docs/assets/site.css`: responsive binder styling and accessibility.
- `docs/assets/site.js`: navigation, dialogs, carousels, fragment links, and quiz.
- `docs/assets/theme-init.js`: theme initialization only.
- `docs/assets/*.pdf`: public-safe CV variants. Keep their factual claims consistent; never add private CVs.
- `docs/privacy.html`: public-access and visitor privacy notice.

Run `python3 tests/check.py` and `node --check docs/assets/site.js` before a commit. The GitHub verification workflow runs the static checks; it does not deploy or request write tokens. Review and merge a tested PR to main; then verify Pages deployment and test the public URL on desktop and mobile. Rollback by reverting the merge commit; do not force push.

## Release gate

1. Keep dates and designations consistent with the approved CV. Retain only Young ICCA and WIPO ADR as affiliations.
2. Verify all public PDFs contain only approved recruitment information. Review externally sourced legal content against primary texts; do not rely solely on summaries. Confirm permission to publish any new imagery.
3. GitHub account: enable MFA/passkey, store recovery codes privately, review connected applications, personal access tokens, SSH keys, collaborators and security alerts. Enable main-branch protection/rulesets and require the verification check if available under the plan. Keep HTTPS enforced in Settings → Pages. These are account settings, not HTML features.
4. After merge, confirm correct Pages source, HTTPS, no mixed content, working links, and correct assets. Check response headers. GitHub Pages does not offer arbitrary header configuration within the site files: meta CSP blocks external loads and inline script but cannot enforce frame-ancestors/HSTS/Permissions-Policy. If strict header-level controls or true private access are required, migrate to an access-controlled host before uploading confidential files.
5. The homepage permits search indexing. Public PDFs may also be indexed. The CV HTML, 404 and privacy pages request no indexing. A public repo exposes all branches and historical commits. Never store phone numbers, home addresses, IDs, credentials, client records, or private work samples in this repository. If a secret is ever committed, revoke/rotate it immediately and plan a coordinated history cleanup. Do not assume deletion from the current tree removes old copies.
6. Share links such as `#experience` and `#clause-the-russian-roulette-clause` only as navigation, never as access control.

## Future work (not represented as completed professional experience)

Add independently prepared, clearly labelled original/simulated work samples only after the owner reviews them: DRHP disclosure analysis, corporate diligence checklist, lending-document review, LODR compliance matrix, insolvency analysis and dispute note. The five existing writing entries list publication details; add confirmed full-text URLs when supplied by the owner. Avoid fabricated credits or links.

Minimalist direction: retain the monogram, serif typography, cream/charcoal palette and portrait; use a single editorial column, understated section links, visible experience summaries and fewer visual ornaments. This release intentionally retains the binder design.

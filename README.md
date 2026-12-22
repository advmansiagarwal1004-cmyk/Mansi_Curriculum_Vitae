# Mansi Agarwal — legal recruitment portfolio

The repository root is the source published by GitHub Pages from main. Edit index.html directly. The Jekyll configuration excludes tests, maintenance notes and repository documentation from the published site. All committed files remain publicly visible in GitHub.

## Local preview (no npm or build required)

From the repository root:
- Windows: `py -m http.server 8767 --bind 127.0.0.1`
- macOS/Linux: `python3 -m http.server 8767 --bind 127.0.0.1`

Open http://localhost:8767/. For the optional browser regression suite, use the same server. Install Playwright in an isolated test environment or use an existing installation; run `node _tests/browser.cjs` (set `CHROMIUM_PATH` for an existing browser). Run `node _tests/security.cjs` and `node _tests/extended.cjs` on the same local server for policy and full gallery tests. The live website has no framework, third-party JavaScript, package-manager runtime requirements, or API keys.

## Edit

- `index.html`: approved professional content, article archive, legal hypotheticals, case-reading register.
- `assets/site.css`: responsive editorial styling and accessibility.
- `assets/site.js`: navigation, dialogs, interactive portrait, fragment links, and quiz.
- `assets/theme-init.js`: theme initialization only.
- `assets/*.pdf`: public-safe CV variants. Keep their factual claims consistent; never add private CVs.
- `privacy.html`: public-access and visitor privacy notice.

Run `python3 _tests/check.py` and `node --check assets/site.js` before a commit. The GitHub verification workflow runs the static checks; it does not deploy or request write tokens. Review and merge a tested PR to main; then verify Pages deployment and test the public URL on desktop and mobile. Rollback by reverting the merge commit; do not force push.

## Release gate

1. Keep dates and designations consistent with the approved CV. Retain only Young ICCA and WIPO ADR as affiliations.
2. Verify all public PDFs contain only approved recruitment information. Review externally sourced legal content against primary texts; do not rely solely on summaries. Confirm permission to publish any new imagery.
3. GitHub account: enable MFA/passkey, store recovery codes privately, review connected applications, personal access tokens, SSH keys, collaborators and security alerts. Enable main-branch protection/rulesets and require the verification check if available under the plan. Keep HTTPS enforced in Settings → Pages. These are account settings, not HTML features.
4. After merge, confirm correct Pages source, HTTPS, no mixed content, working links, and correct assets. Check response headers. GitHub Pages does not offer arbitrary header configuration within the site files: meta CSP blocks external loads and inline script but cannot enforce frame-ancestors/HSTS/Permissions-Policy. If strict header-level controls or true private access are required, migrate to an access-controlled host before uploading confidential files.
5. The homepage permits search indexing. Public PDFs may also be indexed. The CV HTML, 404 and privacy pages request no indexing. A public repo exposes all branches and historical commits. Never store phone numbers, home addresses, IDs, credentials, client records, or private work samples in this repository. If a secret is ever committed, revoke/rotate it immediately and plan a coordinated history cleanup. Do not assume deletion from the current tree removes old copies.
6. Share links such as `#experience` and `#clause-the-russian-roulette-clause` only as navigation, never as access control.

## Future work (not represented as completed professional experience)

Add independently prepared, clearly labelled original/simulated work samples only after the owner reviews them: DRHP disclosure analysis, corporate diligence checklist, lending-document review, LODR compliance matrix, insolvency analysis and dispute note. The five existing writing entries list publication details; add confirmed full-text URLs when supplied by the owner. Avoid fabricated credits or links.

Minimalist direction: retain the monogram, serif typography, cream/charcoal palette and portrait; use a single editorial column, understated section links, visible experience summaries and fewer visual ornaments. The portrait changes with the selected practice area. Both homepage downloads use the original two-page PDF. Verify any replacement and update the checksum in _tests/check.py.

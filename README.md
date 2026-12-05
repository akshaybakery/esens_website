# Esens Hospital — public website

Public website for Esens Hospital, Near New Bus Stand, Mathamangalam, Kannur.

- `index.html` — the homepage. Its script is `assets/site.js`: doctors, departments and OPD timings are in its `DATA` section.
- `assets/` — site script, logos and favicon.
- `privacy/`, `terms/`, `medical-disclaimer/` — legal pages; the same text also opens as pop-ups from `assets/site.js` (`PAGES`), so change both together.
- `ml/` — Malayalam pages. Longer Malayalam text for a department lives in `scripts/ml_extra/<slug>.html`. Generated from the data in `assets/site.js` by `scripts/build_ml.mjs`, which the deploy workflow runs on every push, so edit doctors and timings in `assets/site.js` only.
- Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`. Only the files listed in the workflow's copy step are published.
- Do **not** add the staff dashboard or any patient data to this repository.

Live at https://www.esens.in/ (custom domain set in Settings → Pages). DNS at GoDaddy: CNAME `www` → `akshaybakery.github.io`; A `@` → 185.199.108.153, .109.153, .110.153, .111.153. Do not change the Zoho email (MX/TXT) or `roster` records.

## Checks

- Every deploy runs `scripts/check_seo.py` and `scripts/check_site.py` (Malayalam pages + hreflang, Search Console file, form connection, Analytics). A failing check stops the deploy.
- `.github/workflows/monitor.yml` checks the live site and the form backend every Monday; a failed run shows as a red X in GitHub Actions.

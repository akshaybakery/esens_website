# Esens Hospital — public website

Public website for Esens Hospital, Near New Bus Stand, Mathamangalam, Kannur.

- `index.html` — the whole site (single file). Doctors, departments and OPD timings are in the `DATA` section of the script.
- `ml/` — Malayalam pages. Generated from the data in `index.html` by `scripts/build_ml.mjs`, which the deploy workflow runs on every push, so edit doctors and timings in `index.html` only.
- Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`. Only `index.html`, `404.html` (sends old esens.in links to the homepage), `robots.txt` and `sitemap.xml` are published.
- Do **not** add the staff dashboard or any patient data to this repository.

Live at https://www.esens.in/ (custom domain set in Settings → Pages). DNS at GoDaddy: CNAME `www` → `akshaybakery.github.io`; A `@` → 185.199.108.153, .109.153, .110.153, .111.153. Do not change the Zoho email (MX/TXT) or `roster` records.

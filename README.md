# Esens Hospital — public website

Public website for Esens Hospital, Near New Bus Stand, Mathamangalam, Kannur.

- `index.html` — the whole site (single file). Doctors, departments and OPD timings are in the `DATA` section of the script.
- Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`. Only `index.html`, `404.html` (sends old esens.in links to the homepage), `robots.txt` and `sitemap.xml` are published.
- Do **not** add the staff dashboard or any patient data to this repository.

Live at https://www.esens.in/ (custom domain set in Settings → Pages). DNS at GoDaddy: CNAME `www` → `akshaybakery.github.io`; A `@` → 185.199.108.153, .109.153, .110.153, .111.153. Do not change the Zoho email (MX/TXT) or `roster` records.

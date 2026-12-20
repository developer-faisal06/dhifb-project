# DHIFB Project — দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ

Live: **https://dhifb.pages.dev** (shortest domain; `dhifb.workers.dev` root is not assignable to a Worker)
Mirror Worker: https://dhifb-project.dhifb.workers.dev

- Cloudflare Pages project: `dhifb` (advanced mode `_worker.js`)
- Cloudflare Worker: `dhifb-project`
- Account workers.dev subdomain: `dhifb`
- D1 database: `dhifb-db` (binding `DB`)
- Single-file app: `worker.js` (SPA + API + admin, no secrets in code)

## Admin setup (one step)
Open https://dhifb.pages.dev/admin and create the first admin username + strong password (min 8 chars). After that, /admin shows login. CRUD: news, projects, publications, gallery, committee; view messages, volunteers, donations; edit settings.

## Deploy
`python3 scripts/deploy.py` — deploys Worker + Pages via the custom.cloudflare-dhifb surrogate (token never printed). Seed/repair DB: `python3 scripts/seed.py` (idempotent; only seeds empty tables).

## Replace demo data
Content marked `[ডেমো]` / ডেমো badge is placeholder (founding year, registration, bank, Nagad, stats, committee demo names, budgets). Replace via /admin (committee/projects/settings) or edit seed + redeploy. Fake bank/registration are masked/labelled demo and must be replaced with real info before public launch. Real public numbers shown: mobile/WhatsApp 01744-976077, bKash 01730-590728, Rocket 01748-304274+1.

## Pages
Home, About, Goals, Director, Committee, Departments, Activities, Projects + detail, Publications + detail, Education, Library, News + detail, Gallery, Video, Donate, Monthly donor, Volunteer, FAQ, Contact, Privacy, Terms, Admin.
Forms (contact/volunteer/donation) save to D1.

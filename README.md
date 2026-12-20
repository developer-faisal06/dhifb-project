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

## Update 2026-12-20 — logo, real images, marquee, gorgeous hero, responsive audit
- Real DHIFB circular logo from the organisation's Facebook Page (facebook.com/dhifb) profile picture, tight-cropped and optimised to WebP. Placed in header, footer, admin login/setup, favicon, Apple touch icon and OG/Twitter image.
- Real post images from Instagram @darulhadeethtv (same organisation's media): Tinoti Shikkha book, donation/office poster, Al-Falah coaching poster, Islamic conference poster, winter programme poster, director photos. Optimised WebP (640px, lazy-loaded) in `assets/`, embedded in worker.js and served from `/img/{name}` with immutable cache headers, so they survive redeploy on both Pages and the mirror Worker. D1 image/cover/photo fields updated via `scripts/update_images.py`.
- Header top bar is now a slow scrolling marquee (42s loop, pause on hover/touch, slower with prefers-reduced-motion).
- Hero: animated gradient + glow, floating Islamic geometric pattern, shimmer headline, stagger text reveal, rotating gold/emerald ring around the real logo, gentle logo float, button shine sweep. Pure CSS, respects prefers-reduced-motion.
- Responsive audit (headless Chromium, live site via local proxy): 25 page types x 8 widths (320/360/390/430/768/1024/1280/1440) = 200 checks, 0 horizontal-overflow/broken-image issues. Admin login/setup included; logged-in admin layout (sidebar tabs, CRUD form, table) mock-rendered at 320/360/390/768/1280 with no overflow (tables scroll inside their wrapper, sidebar becomes horizontal tab bar on mobile).
- Note: book-distribution and quiz-prize photos could not be downloaded as usable files from Facebook in this pass; relevant real posters/photos above are used instead. Demo data remains labelled [ডেমো] until replaced with real institution information.

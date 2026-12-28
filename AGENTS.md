# TutorServices website: guide for Claude (Code and Cowork)

Read this before changing anything in this folder.

## The owner's rules (always follow)

1. **Never publish without asking.** Pushing to `main` puts changes live on tutorservices.in within about a minute. Make the change, show the owner, and push only after a clear "yes, push live".
2. **Never invent numbers, reviews or testimonials.** The homepage stats ("5000+ students" and similar) are not yet confirmed by the owner.
3. **Social media:** free organic posts only, never paid ads. All images and videos must be custom-made, not website photos. Create drafts first and publish only after the owner approves. Post 5 a day in the evening and night only (IST): Stories at 18:30, 20:30 and 22:00, a feed post at 19:30 and a Reel at 21:00. Keep each batch visually varied.
4. **Keep the page URLs.** Redesign pages in place, never rename or move them, so Google rankings and links keep working.
5. Write for parents first: clear, calm and professional, with no hype.

## What the site is

- A plain static website (HTML, CSS and JS, no build step) hosted on **Vercel**. Every push to `main` on GitHub deploys live.
- `vercel.json` sets clean URLs (`/about` serves `about.html`), no trailing slash, redirects and cache headers. CSS and JS are cached for 1 hour, so returning visitors may see changes up to an hour late.
- About 133 page files (127 indexable as of 20 Dec 2026): main pages, plus guides at the top level, plus the folders `boards/`, `cities/`, `classes/`, `subjects/`, `languages/` and `competitive-exams/`.

## Current design (live since 5 Dec 2026)

- A gold, ivory and onyx "luxury" theme, applied by **`luxe.css`** and **`luxe.js`**, which every page loads (currently `?v=8`). Change the look there, not page by page.
- The homepage has one "Why choose TutorServices" section (the four promises).
- **The original blue website is saved** as the git tag **`og-blue-website`**. If the owner ever asks for the old or blue site back, restore from that tag, confirm with them, then push.

## Header, footer and popups (since 23 Dec 2026)

- Every page has the **same header menu** (Home, Locations, Online Classes, About, Blog, Contact, plus a "Book Free Demo" button) and the **same 3-column footer** (Popular Delhi Locations, Classes & Courses, Company & Legal). Both come from `scripts/site-chrome.py`: change them there and run `python scripts/site-chrome.py`. Run it after adding any new page too.
- Terms & Conditions lives in the footer, not the header.
- The homepage keeps only two forms (the hero shortlist form and the bottom contact form) plus the floating WhatsApp button. The exit popup, newsletter box, floating enquiry tab, chat bubble, demo modal and the bottom "Book free demo" dock were removed; do not add them back without asking the owner.

## Photos

- Site photos live in `assets/images/` (`.jpg` and `.webp` pairs) and in `assets/hero-students-*`. Since 5 Dec 2026 they are free-licence Pexels photos of Indian students, tutors and families.
- To swap a photo, **keep the same filename and the same pixel size**, so no HTML or layout changes.
- Plan: replace the ~19 main-page photos with AI-made ones once the owner's image account has credits.

## Forms (enquiries)

- All lead forms are handled in **`script.js`** and **`script.min.js`**. Both files must get the same change, because pages load `script.min.js`.
- Delivery order: **Web3Forms** first, then **FormSubmit** as a backup, then a green **"Send on WhatsApp"** button in the result popup if both fail.
- Enquiries go to tutorservices.in@gmail.com. Phone fields accept +91, spaces and a leading 0. Resume upload on tutor registration is optional, and the file itself is never emailed (only its name).
- After any form change, send one test enquiry clearly marked "TEST - please ignore".

## How to preview locally

Run the following from this folder, then open http://localhost:8080:

```
python scripts/dev-server.py 8080
```

It behaves like Vercel: clean URLs, redirects, and 404s for missing pages.

## How to publish (only after the owner says yes)

```
git pull --rebase origin main
git push origin main
```

- Pull first: a daily automated routine also pushes to `main`.
- Pushes use the repo's saved owner login. If pushing fails in Cowork, leave the changes committed and ask the owner to publish from Claude Code.
- End commit messages with: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Automations that change the site on their own

- **Daily Claude cloud routine** ("TutorServices daily website improvement", 6:00 AM IST). It makes small improvements and pushes straight to `main`; the owner chose this on 2 Dec 2026. Its changes are logged in `IMPROVEMENT_LOG.md`. This is why you always pull before pushing.
- **Old OpenAI blog bot: switched off on 27 Dec 2026** at the owner's request. Its nightly Vercel cron, the `/api/trigger-daily-blogs` function and the `daily-blogs.yml` GitHub Action were removed (they are in git history). `scripts/generate-daily-blogs.mjs` stays in the repo but nothing runs it. Do not bring the bot back without asking the owner.

## Which folder to work in

Since 15 Dec 2026 the real website folder sits **inside** an old copy of the site:

- **Work here (correct):** `C:\Users\Meenakshi Sharma\OneDrive\Documents\tutorservices.in\tutorservices.in`, with `tutorservices.in` twice. It has this AGENTS.md, `luxe.css` and a working `.git` that matches GitHub.
- **Do not use:** the outer folder `C:\Users\Meenakshi Sharma\OneDrive\Documents\tutorservices.in`. It is an outdated copy, frozen around 3 Oct 2026, with no `luxe.css` and a broken `.git` folder.
- The old `Documents\New project\tutorservices.in` location no longer exists.

If you were opened on the outer folder, switch to the inner one before changing anything.

## SEO structure (since the Dec 2026 consolidation)

Based on the 13 Dec 2026 SEO health check, pages that competed for the same search were merged:

- **`seo-redirect-map.json`** lists 92 retired URLs and the main page each one now 301-redirects to (the redirects live in `vercel.json`). These are the one exception to "keep the page URLs": **never recreate any URL in that file**, and never add a new guide that targets the same search as an existing main page. Improve the main page instead.
- **One main page per topic:** the `/cities/`, `/classes/`, `/boards/`, `/subjects/`, `/languages/` and `/competitive-exams/` pages are the main pages. Guides should answer a different, specific question (a how-to, a comparison, a checklist) and link to their main page.
- **Templated guides used to be `noindex, follow`** (all 12 were rewritten by 20 Dec 2026; the steps stay for any future case, e.g. `flexible-tuition-timings-for-students`). To bring one back: rewrite it with real, specific content (no repeated paragraphs, no swapped-in topic phrase), set robots to `index, follow`, update `dateModified`, add it to a group in `generate-blog-resource-index.js`, then run `node generate-blog-resource-index.js` and `node generate-sitemap.js`. If it cannot be made specific, add it to the redirect map instead.
- **Sitemap:** `generate-sitemap.js` skips noindexed and redirected pages and takes `lastmod` from each page's own `dateModified`. Change `dateModified` only when the content really changes.
- **Structured data:** do not add Review or AggregateRating markup about TutorServices itself (Google treats it as self-serving; `validate-trust-signals.js` now fails if it appears). Visible testimonials are fine.
- **Brand spelling:** always **TutorServices**.
- **No meta keywords tags** (removed sitewide). Keep meta descriptions around 120 to 155 characters.
- `scripts/generate-location-blogs.mjs` is retired (it produced the duplicate location guides).
- **27 Dec 2026 merge:** 16 more pages were folded into their main page (fees, verification, demo class, hiring questions, olympiad, tuition mode, online setup, CBSE board revision, home tuition benefits/choosing, CBSE near me, Class 10 and 12 board tuition into the class pages, `/locations` into `/cities`, `/courses` into `/subjects`). The header and footer "Locations" links now go to `/cities`. Before adding a new guide, check that no main page already answers the same question.

- **28 Dec 2026:** new area pages for central Noida, the Noida Expressway, NIT and Old Faridabad, Sarita Vihar/Jasola/Okhla, DLF City and MG Road, and old Gurugram and Palam Vihar (transit facts sourced in `IMPROVEMENT_LOG.md`). Keep area pages distinct: under about 25% shared text with any other area page. `/female-home-tutor` is the main page for female tutor requests (owner confirmed 28 Dec); female-tutor FAQs elsewhere link to it.

## Deep audit fixes (27 Dec 2026)

- `404.html` is the branded "page not found" page (noindex). Vercel serves it for any missing URL. Keep its header and footer in step with the rest of the site.
- Phone and app icons: `assets/apple-touch-icon.png` (180px), `assets/icon-192.png` and `assets/icon-512.png`, made from `assets/tutor-services-logo.jpeg` (1024px). Pages link the 180px icon.
- The menu icon in `style.min.css` and `style-home.min.css` is written as the escape `\2630`, not a raw character, so it can't turn into garbled text again.
- `.d-none` lives in `luxe.css`; the registration forms use it to hide the hourly fee box until "Hourly" is picked.
- Never show made-up numbers (the "98% parent satisfaction" and "50+ cities" boxes were removed from the student form).
- When you add an `<img>`, write the width and height in the same proportion as the real file, and use the `.webp` copy.

## Answer engines and IndexNow (since 20 Dec 2026)

- Every main page opens with a short "Quick answer" box (40 to 60 words) right under the hero or at the top of the article. Keep it there and keep it factual when editing a page.
- `llms.txt` describes the business, key facts and main pages for AI tools; update it when pages are added or removed.
- `robots.txt` names the main AI crawlers as allowed. Disallow rules end with a slash (`/private/`) so pages such as `/private-tutor-for-better-study-habits` are not blocked.
- **IndexNow:** the key file `bde30ba66e38e026d6da6f6b13bd6798.txt` must stay at the site root. After a change is live, run `node scripts/indexnow-submit.js` (all sitemap URLs), or start the manual GitHub Action "IndexNow submit", or `node scripts/indexnow-submit.js /page-path` to tell Bing and other IndexNow engines. Google does not use IndexNow; use Search Console for Google.

## Old reports

`crawlability-audit-report.md`, `url-audit-report.md`, `seo-discoverability-report.md`, `phase-2-*`, `seo-page-inventory.csv` and similar reports are old snapshots with outdated page counts and URLs. For current numbers, run `node audit-urls.js` and `node audit-seo-site.js`: on 19 Dec 2026 they reported 109 indexable pages, 3,742 internal links and 0 problems.

## Useful files

- `marketing/backlink-kit.md`: business details to copy exactly onto every site, a list of free listings, and Quora answer ideas.
- `scripts/social/`: generators for social media posts and Reels.
- `IMPROVEMENT_LOG.md`: log of the daily automated improvements.
- `validate-*.js` and `audit-*.js`: site checks. Run them with Node.
- `validate-structured-data.js` (Dec 2026): checks every page's JSON-LD against Google's rules, including FAQ markup matching the visible FAQs, breadcrumbs matching the visible trail, Article headline = H1, one consistent TutorServices entity, no Review/AggregateRating/Course/Offer/price data, plus title, description and social-tag lengths. Run it after any page change; `--verbose` shows warnings. When you add or edit visible FAQs, update the FAQPage JSON-LD to the same text.
- `marketing/off-site-seo-plan.md`: free off-site steps for the owner (Search Console, Bing, Google Business Profile, directories, reviews).

## Speed rules for new pages (Dec 2026)

- Load Google Fonts non-blocking: `media="print" onload="this.media='all'"` plus a `<noscript>` copy. Load `/script.min.js` with `defer`.
- Use the `.webp` twin of a photo in `<img>` (with `srcset` if an `-800.webp` exists); keep `.jpg` for og:image and JSON-LD. Add `loading="lazy" decoding="async"` below the fold, and width/height on every image.
- Font Awesome is subset to the icons defined in `vendor/fontawesome/css/all.min.css` (font files `fa-*-s1.woff2`). An icon not defined there shows blank: add its CSS rule and rebuild the subset fonts with `pyftsubset` under a new file name.

## Still open (as of 19 Dec 2026)

- SEO: a real author for guides. Articles are credited to the TutorServices Editorial Team; switching to a named person needs the owner's confirmed bio and qualifications.
- SEO: real local details for the city pages (areas where tutors are currently active, typical fee ranges by class). Do not invent these.
- SEO (done 20 Dec 2026): all 12 templated guides rewritten and back in the index. Six neighbourhood pages added: Noida Extension, Malviya Nagar and Saket, Pitampura, Janakpuri, Golf Course Road, Indirapuram. Fee ranges, real reviews and tutor counts for them still need the owner.
- SEO: after the merge goes live, check Google Search Console (Pages report) and resubmit the sitemap.

- AI photos for the main pages, waiting on image credits.
- Google Business Profile: the profile already exists under another Google account, which the owner needs to find.
- Real homepage numbers from the owner.
- The 21–31 Dec social media batch. A reminder is set for 17 Dec.

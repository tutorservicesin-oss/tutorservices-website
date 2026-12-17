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
- About 194 pages: main pages, plus guides and blog posts at the top level, plus the folders `boards/`, `cities/`, `classes/`, `subjects/`, `languages/` and `competitive-exams/`.

## Current design (live since 5 Dec 2026)

- A gold, ivory and onyx "luxury" theme, applied by **`luxe.css`** and **`luxe.js`**, which every page loads (currently `?v=3`). Change the look there, not page by page.
- The homepage has a promise section and a bottom "Book free demo" dock.
- **The original blue website is saved** as the git tag **`og-blue-website`**. If the owner ever asks for the old or blue site back, restore from that tag, confirm with them, then push.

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
- **Old OpenAI blog bot.** A Vercel cron (`/api/trigger-daily-blogs`) starts the GitHub Action `.github/workflows/daily-blogs.yml`, which writes blogs with OpenAI and commits and pushes them without approval. It has not published since 27 Oct 2026, because its OpenAI key was leaked and must be replaced. Do not restart or rely on it without asking the owner.

## Which folder to work in

Since 15 Dec 2026 the real website folder sits **inside** an old copy of the site:

- **Work here (correct):** `C:\Users\Meenakshi Sharma\OneDrive\Documents\tutorservices.in\tutorservices.in`, with `tutorservices.in` twice. It has this AGENTS.md, `luxe.css` and a working `.git` that matches GitHub.
- **Do not use:** the outer folder `C:\Users\Meenakshi Sharma\OneDrive\Documents\tutorservices.in`. It is an outdated copy, frozen around 3 Oct 2026, with no `luxe.css` and a broken `.git` folder.
- The old `Documents\New project\tutorservices.in` location no longer exists.

If you were opened on the outer folder, switch to the inner one before changing anything.

## Old reports

`crawlability-audit-report.md`, `url-audit-report.md`, `seo-discoverability-report.md`, `phase-2-*` and similar reports are old snapshots with outdated page counts. For current numbers, run `node audit-urls.js` and `node audit-seo-site.js`: on 5 Dec 2026 they reported 192 pages, 5,478 internal links and 0 problems.

## Useful files

- `marketing/backlink-kit.md`: business details to copy exactly onto every site, a list of free listings, and Quora answer ideas.
- `scripts/social/`: generators for social media posts and Reels.
- `IMPROVEMENT_LOG.md`: log of the daily automated improvements.
- `validate-*.js` and `audit-*.js`: site checks. Run them with Node.

## Still open (as of 9 Dec 2026)

- AI photos for the main pages, waiting on image credits.
- Google Business Profile: the profile already exists under another Google account, which the owner needs to find.
- Real homepage numbers from the owner.
- The 21–31 Dec social media batch. A reminder is set for 17 Dec.

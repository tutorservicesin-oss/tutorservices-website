# Improvement Log

## 2026-12-02
- Added `llms.txt` at the site root: business summary, how it works, contact details, and links to key hub, registration and policy pages (GEO/AEO). Uses only facts already on the site.
- Files: `llms.txt`, `IMPROVEMENT_LOG.md`.
- Pre-existing issues noted (not touched): `tutors-near-me.html` and `verified-tutors-build-parent-confidence.html` trust/AI-content gaps; unresolved `/cities/*` routes in tutors-near-me.html; sitemap/canonical mismatch.

## 2026-12-03
- Rewrote the templated blog article `home-tutor-near-me-local-matching-guide.html` into a genuinely helpful parent safety checklist ("How to Find a Home Tutor Near You Safely: Parent Checklist"): quick answer, what to ask a tutor, how to use a demo class, a step-by-step routine, a home/online/one-to-one comparison table and 7 new FAQs (HTML and FAQPage schema). Uses only facts already on the site (verification is profile review, not police verification; no guaranteed marks). Updated title, meta, schema, keywords, review dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors; the page no longer fails validate-ai-content (3 fewer failures); no new errors elsewhere.
- Finding: `how-to-find-home-tutor-near-me-safely` and `online-tuition-across-india-student-guide` are intentionally 301-redirected in vercel.json and excluded from audits, so do not rewrite them. About 100 other pages still carry the template text.
- Finding: `audit-urls.js` only scans root-level HTML, so its ~395 "unresolved internal route" errors for /subjects, /classes, /boards, /cities, /languages and /competitive-exams are false positives (those files exist). Making it recurse into subfolders is a worthwhile tooling fix.

## Next ideas
- FAQPage schema + direct-answer summaries on hub pages; fix the pre-existing validator failures above.

## 2026-12-02 (manual session)
- Shortened 3 page titles over 65 characters (academic-coaching-better-study-planning, one-to-one-tuition-slow-learners-parent-guide, online-tuition-small-town-students). SEO audit now 0 errors, 0 warnings.
- `scripts/generate-daily-blogs.mjs`: fallback article titles now drop the ": A Practical TutorServices Guide" suffix when the result would exceed 65 characters.
- Finding: about 100 blog pages contain the fallback template text (": A Practical TutorServices Guide"), meaning the OpenAI call failed and near-identical template articles were published. Rewriting these into genuinely distinct, helpful articles (one per run, highest-traffic topics first) is a high-priority next idea.
- Finding: `validate-trust-signals.js` and `validate-ai-content.js` fail on ~139 pages because `generate-trust-signals.js` / `generate-ai-content.js` expect the `<!-- Cluster architecture -->` marker that newer page templates do not have. Do not run those generators as-is; they throw part-way.

## Needs owner input
- Rotate the leaked OpenAI key and update the GitHub secret OPENAI_API_KEY (daily blog bot has been failing since 2026-10-27).
- Confirm homepage stats (5000+ students, 1000+ tutors, 50+ cities, 98% satisfaction) or provide real figures.
- Real parent testimonials (with permission) to replace or support existing ones.

## 2026-12-04
- Fixed the SEO audit baseline: the new internal tool page `scripts/social/video.html` (social video recorder, not a site page) made `audit-seo-site.js` report 5 errors and `validate-topic-clusters.js` report an orphan page. Both scripts now skip the `scripts/` (and `node_modules`) directories. Result: SEO audit passes (0 errors, 0 warnings, 192 pages); topic clusters valid. Other validators unchanged.
- Files: `audit-seo-site.js`, `validate-topic-clusters.js`, `comprehensive-seo-qa-report.md` (regenerated), `IMPROVEMENT_LOG.md`.
- Suggestion: add `scripts/` to a `.vercelignore` if the social tools should not be publicly served (needs owner decision).

## 2026-12-05
- Fixed `audit-urls.js` tooling: it now recurses into subfolders (same ignore list as `audit-seo-site.js`, plus the two intentionally redirected blog slugs) so `/subjects`, `/classes`, `/boards`, `/cities`, `/languages`, `/competitive-exams` routes resolve. Removed ~395 false "unresolved internal route" errors and the false sitemap/canonical mismatch. Result: URL audit now passes (192 pages, 5478 internal links). Other checks unchanged (SEO audit 0 errors; topic clusters valid).
- Files: `audit-urls.js`, `url-audit-report.md` (regenerated), `IMPROVEMENT_LOG.md`.
- Remaining pre-existing: validate-trust-signals and validate-ai-content failures on ~139 pages (generator marker issue noted above).

## 2026-12-06
- SEO: shortened the `<title>` of 9 pages that were over 65 characters (7 templated blog pages: dropped ": A Practical TutorServices Guide" for " | TutorServices"; 2 Noida sector pages: "| Find Tutors with TutorServices" -> "| TutorServices"). H1s unchanged.
- Files: the 9 pages above, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- Result: SEO audit 0 errors/0 warnings; topic clusters, URL audit pass; trust/AI validators unchanged (pre-existing failures).
- Finding: all 8 main hub pages already have FAQPage schema.

## 2026-12-07
- Rewrote the templated blog article `affordable-home-tuition-parent-guide.html` into a genuinely useful budget guide ("Affordable Home Tuition: How to Keep Costs Sensible"): quick answer, what affects tuition cost, ways to save without lowering quality, a 6-step choosing routine, a home/online/group/one-to-one comparison table, mistakes to avoid and 8 new FAQs (HTML + FAQPage schema). No prices or fee figures invented; links to existing fee guides. Updated title, meta, schema, keywords, review date and the matching card in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; validate-ai-content has 3 fewer failures; trust-signals unchanged (pre-existing).
- Files: `affordable-home-tuition-parent-guide.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 95 other pages still carry the template text.

## 2026-12-08
- Rewrote the templated blog article `how-to-choose-class-10-maths-tutor.html` into a genuinely helpful parent guide ("How to Choose a Class 10 Maths Tutor: Parent Guide"): quick answer, what to look for, questions to ask, a 6-step choosing routine, home/online/one-to-one/group comparison table, demo-class advice, mistakes to avoid, links to class, subject and board hubs, and 9 new FAQs (HTML + FAQPage schema). No prices, results or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; validate-ai-content failures for this page drop from 5 to 2 (answer guide, concise definition); trust-signals unchanged.
- Files: `how-to-choose-class-10-maths-tutor.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 94 other pages still carry the template text.

## 2026-12-09
- Rewrote the templated blog article `cbse-vs-icse-tuition.html` into a genuinely helpful parent guide ("CBSE vs ICSE Tuition: How to Choose the Right Support"): quick answer, how tuition focus differs by board, questions to ask a tutor, a 6-step choosing routine, CBSE/ICSE comparison table, advice for board changes, mistakes to avoid, links to the CBSE, ICSE and state-board hubs, and 9 new FAQs (HTML + FAQPage schema). No prices, results or counts invented; no guaranteed marks. Updated title, meta, schema, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; trust-signals unchanged; validate-ai-content failures for this page reduced.
- Files: `cbse-vs-icse-tuition.html`, `blog.html`, `IMPROVEMENT_LOG.md`.
- About 93 other pages still carry the template text.

## 2026-12-10
- Rewrote the templated blog article `verified-tutors-build-parent-confidence.html` into a genuinely helpful, honest trust guide ("Verified Tutors: What the Label Means and What to Ask"): quick answer, what a profile review covers, what "verified" does not mean (no police-check or marks claim), a 6-step routine, parent question table, home tuition safety, mistakes to avoid and 8 new FAQs (HTML + FAQPage schema). All claims are taken from the existing `/how-we-verify-tutors` page; no numbers, results or credentials invented. Updated title, meta, schema, keywords, dates and the matching card in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; validate-ai-content has 3 fewer failures; trust-signals unchanged (pre-existing marker issue).
- Files: `verified-tutors-build-parent-confidence.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 92 other pages still carry the template text.

## 2026-12-11
- Rewrote the templated blog article `choose-tuition-mode-home-online-group.html` into a genuinely helpful parent guide ("Home, Online or Group Tuition: How to Choose the Right Mode"): quick answer, what each mode is good at, questions about the child, a 6-step decision routine, home/online/group/one-to-one comparison table, mistakes to avoid, links to existing comparison and setup guides, and 8 new FAQs (HTML + FAQPage schema). No prices, results or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; validate-ai-content has 3 fewer failures; trust-signals unchanged (pre-existing marker issue).
- Files: `choose-tuition-mode-home-online-group.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 91 other pages still carry the template text.

## 2026-12-12
- Rewrote the templated blog article `demo-class-for-tuition-tutor-fit-guide.html` into a genuinely helpful parent guide ("Demo Class for Tuition: What to Watch and Ask"): quick answer, what a demo class is for, how to prepare, what to observe, questions to ask afterwards, a "what you noticed / next step" table, mistakes to avoid, links to related guides, and 10 new FAQs (HTML + FAQPage schema). The free-demo mention comes from the existing Request a Tutor page; no prices, results or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; trust-signals / AI-content validators unchanged for this page (pre-existing marker issue).
- Files: `demo-class-for-tuition-tutor-fit-guide.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 90 other pages still carry the template text.

## 2026-12-13
- Rewrote the templated blog article `cbse-board-exam-home-tuition-guide.html` into a genuinely helpful parent guide ("CBSE Board Exam Home Tuition: Revision Plan"): quick answer, what board exam tuition should add, a 6-step revision routine, questions to ask a tutor, home/online/group comparison table, mistakes to avoid, links to existing related guides, and 10 new FAQs (HTML + FAQPage schema). No prices, results, dates or counts invented; no guaranteed marks; parents are pointed to the official CBSE site for the syllabus and schedule. Title is under 65 characters. Updated meta, schema, keywords, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; trust-signals / AI-content validators unchanged (pre-existing marker issue).
- Files: `cbse-board-exam-home-tuition-guide.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 89 other pages still carry the template text.

## 2026-12-14
- Rewrote the templated blog article `tutor-matching-checklist-for-parents.html` into a genuinely helpful parent guide ("Tutor Matching Checklist for Parents: What to Share"): quick answer, details to share before matching, questions to ask about the tutor, a 6-step matching routine, home/online/one-to-one/group comparison table, how to review the match, mistakes to avoid, links to existing related guides, and 9 new FAQs (HTML + FAQPage schema). No prices, results, dates or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, review date and the matching card in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; validate-ai-content no longer flags this page; trust-signals unchanged (pre-existing marker issue).
- Files: `tutor-matching-checklist-for-parents.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 88 other pages still carry the template text.

## 2026-12-15
- Rewrote the templated blog article `tutor-verification-process-parent-confidence-guide.html` into a genuinely helpful, honest parent guide ("Tutor Verification Process: What Parents Should Check"): quick answer, what the profile review covers, what it does not mean (no police-check, no certificate-confirmation, no marks claim), a 6-step parent check, a question table, mistakes to avoid and 9 new FAQs (HTML + FAQPage schema). All claims come from the existing `/how-we-verify-tutors` page; no numbers, results or credentials invented. Updated title, meta, schema, keywords, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; validate-ai-content has 3 fewer failures for this page; trust-signals unchanged (pre-existing marker issue).
- Files: `tutor-verification-process-parent-confidence-guide.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 87 other pages still carry the template text.

## 2026-12-16
- Rewrote the templated blog article `demo-class-preparation-new-tutor.html` into a genuinely helpful parent guide ("How to Prepare for a Demo Class with a New Tutor"): quick answer, what to share with the tutor beforehand, getting the child ready, setting up the space (home/online), a 6-step routine for the day, a "what you noticed / next step" table, mistakes to avoid, links to the related demo-class, matching-checklist and verification guides, and 10 new FAQs (HTML + FAQPage schema). The free-demo mention comes from the existing Request a Tutor page; no prices, results or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, dates and the matching card in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; validate-ai-content has 3 fewer failures (this page no longer flagged); trust-signals unchanged (pre-existing marker issue).
- Files: `demo-class-preparation-new-tutor.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 86 other pages still carry the template text.

## 2026-12-17
- Rewrote the templated blog article `tuition-fees-discussion-parent-guide.html` into a genuinely helpful parent guide ("How to Discuss Tuition Fees with a Tutor: Parent Guide"): quick answer, what to agree before classes begin, why to speak up early, a 6-step conversation routine, an hourly/monthly/per-course comparison table, mistakes to avoid, links to the existing fee, tuition-mode and matching-checklist guides, and 10 new FAQs (HTML + FAQPage schema). The hourly/monthly/per-course options and "no online registration payment" come from the existing Student Registration page; no prices, fee figures, results or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, dates and the matching card in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; trust-signals unchanged (pre-existing marker issue); validate-ai-content failures for this page drop from 5 to 2 (answer guide, concise definition).
- Files: `tuition-fees-discussion-parent-guide.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 85 other pages still carry the template text.

## 2026-12-18
- Rewrote the templated blog article `how-parents-track-tuition-progress.html` into a genuinely helpful parent guide ("How Parents Can Track Tuition Progress: A Practical Guide"): quick answer, what to look at besides marks, why early signs matter, a 6-step review routine, a table of questions to ask the tutor, what to do if progress is slow, mistakes to avoid, links to the existing progress-report, assessment, demo-class and matching-checklist guides, and 10 new FAQs (HTML + FAQPage schema). No prices, results, dates or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; trust-signals unchanged (pre-existing marker issue); validate-ai-content flags this page for 2 items (answer guide, concise definition), down from the template baseline.
- Files: `how-parents-track-tuition-progress.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 84 other pages still carry the template text.

## 2026-12-19
- Rewrote the templated blog article `academic-coaching-vs-tuition-parent-guide.html` into a genuinely helpful parent guide ("Academic Coaching vs Tuition: How Parents Can Choose"): quick answer, key differences, when tuition vs coaching fits, a 6-step decision routine, comparison table, mistakes to avoid, links to the academic coaching, study-planning, format and progress-tracking pages, and 10 new FAQs (HTML + FAQPage schema). Definitions come from the existing `/academic-coaching` page; no prices, results or counts invented; no guaranteed marks. Updated title, meta, schema, keywords, dates and the matching link text in `blog.html`.
- Result: SEO audit 0 errors/0 warnings; topic clusters and URL audit pass; trust-signals unchanged (pre-existing marker issue); validate-ai-content flags this page for 2 items (answer guide, concise definition), down from 5.
- Files: `academic-coaching-vs-tuition-parent-guide.html`, `blog.html`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- About 83 other pages still carry the template text.

## 2026-12-19 (SEO consolidation, branch `seo/consolidation-dec-2026`, not yet live)
Work from the 13 Dec 2026 SEO health check, done in a manual session (not the daily routine).
- **Merged competing pages:** 73 guide URLs that competed with a main page for the same search now 301-redirect to it (list in `seo-redirect-map.json`, rules in `vercel.json`). Files, unused images and blog cards removed; internal links repointed. Covers the city/locality guides, class-wise, board, subject, competitive-exam, spoken English and grammar duplicates.
- **Rewrote 17 guides** around specific, useful content (no repeated paragraphs, no invented prices or results): questions before hiring a tutor, study timetable, revision planning, 12 grammar mistakes, spoken English routine, signs a child needs support, maths anxiety, online tuition setup, Class 11 physics numericals, chemistry formula revision, biology diagrams, maths olympiad, CUET English, NCERT study plan, home tuition vs coaching centre, one-to-one vs group, Greater Noida home tuition.
- **12 templated guides left** are stripped of the 10x repeated "Parent checklist" block and the stray Hindi line, and set to `noindex, follow` until rewritten.
- **City and locality pages:** replaced the copy-paste locality cards on Noida, Gurugram, Faridabad, Ghaziabad, South Delhi, Dwarka, Rohini and Connaught Place with checkable local facts (metro lines, layout, travel) and added a "practical notes" section to each. No fees or tutor counts.
- **Structured data and meta:** removed self-serving Review/AggregateRating markup from the homepage (visible testimonials kept); brand spelled TutorServices everywhere; removed 91 meta keywords tags; shortened 6 long descriptions; fixed `/subjects#...` links to real subject pages; removed the embedded article from the homepage; rebuilt the blog's `blogPost` list and guide directory (grouped by topic with local pages).
- **Sitemap:** 109 URLs; `generate-sitemap.js` now skips noindexed/redirected pages and uses each page's `dateModified` instead of file times.
- Result: URL audit, SEO audit and topic clusters pass (109 pages, 3,742 links, 0 errors). Trust-signal and AI-content validators have fewer failures than before.

## 2026-12-20
- Rewrote the noindexed templated guide `home-tuition-for-weak-students.html` into a specific parent guide ("Home Tuition for Weak Students: Rebuilding Foundations"): weak vs behind, what a good tutor does in the first four weeks, signs it is working, a 6-step setup routine, a "what you notice / why it helps" table, mistakes to avoid, links to existing related pages, and 10 new FAQs (HTML + FAQPage schema). No prices, results, counts or guaranteed marks; angle differs from `/how-to-know-child-needs-extra-academic-support` (signs) by focusing on rebuilding gaps.
- Set robots to `index, follow`, updated `dateModified`, added the page to the "Choosing and working with a tutor" group in `generate-blog-resource-index.js`, regenerated the blog directory and sitemap (110 URLs).
- Result: SEO audit 0 errors/0 warnings (110 pages, 3,772 links); topic clusters and URL audit pass; trust-signals failure count unchanged (197, pre-existing marker issue); validate-ai-content flags this page for 2 items (answer guide, concise definition), like other recent rewrites.
- Files: `home-tuition-for-weak-students.html`, `generate-blog-resource-index.js`, `blog.html`, `sitemap.xml`, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- 11 noindexed templated guides remain.

## 2026-12-20 (manual session, branch seo/dec20-parallel-push)
- Rewrote the remaining 11 noindexed templated guides into specific parent guides and set them back to index, follow; added them to blog.html groups.
- Added 6 neighbourhood pages (Noida Extension, Malviya Nagar and Saket, Pitampura, Janakpuri, Golf Course Road, Indirapuram) with checked local facts only, no fees, counts or reviews; linked from city pages. Two retired redirects now point to the matching new pages.
- About 300 new internal links between class, subject, board, exam and city hub pages; 30 placeholder links fixed.
- Homepage stats band: replaced unconfirmed counters (5000+ students etc., showing 0 without JS) with plain facts: Classes 1-12, 13 subjects, 3 boards, free demo.
- Speed: Google Fonts no longer block rendering on main pages; script.min.js deferred; header logo uses the webp.
- Usability (luxe.css/luxe.js, now ?v=4): readable ivory cards, phone overflow, table scrolling, 44px tap targets, focus outlines, skip link, dock padding.
- Forms (script.js/.min.js): success popup no longer always shows the failure text; FormSubmit "success:false" counted as failure; 20 s timeouts; more phone formats accepted.
- vercel.json: basic security headers. .vercelignore: internal reports, logs, scripts and tools no longer deployed.
- FAQ schema: removed questions not shown on the page (7 pages).
- Checks: audit-urls and audit-seo-site pass (127 pages, 4,673 links); topic clusters valid; validate-ai-content 51 fewer lines; trust-signals unchanged.

## 2026-12-20 (manual session, round 3, branch `seo/r3-combined`, not yet live)
Four parallel workstreams, merged and checked together:
- **Internal links:** 82 links added inside existing related-link lists on 56 pages; every indexable page now has 4+ inbound links and sits within 2 clicks of the homepage (crawl depth was 3 for /banke-sharma-sir).
- **Content:** online-tuition, exam-preparation, home-tuition-fees, locations and tutors-near-me roughly doubled with specific, useful sections (still no fee figures); locations is now the directory of all city and neighbourhood pages, tutors-near-me the how-to; Faridabad and Ghaziabad rewritten to be city-specific (shared text ~50% -> ~33%).
- **Speed:** Google Fonts non-blocking and script.min.js deferred on the remaining 124 pages; Font Awesome fonts subset (~300 KB -> 27 KB); webp covers/logo with srcset and lazy loading; luxe.js layout and canvas work reduced (theme ?v=5). Lab page weight down 41-62%, Lighthouse mobile 95-99.
- **Structured data and snippets:** new `validate-structured-data.js`; FAQ markup rebuilt from visible FAQs on 53 pages; one consistent Organization/EducationalOrganization entity (no LocalBusiness, since no address is published); breadcrumbs match the visible trail; Offer/price and duplicate Course markup removed; Banke Sharma page now a Person + Service from on-page facts; 78 titles and 20 descriptions improved, social tags synced.
- **Theme:** body-text links on dark sections are now gold and underlined (they were invisible).
- **Docs:** `marketing/off-site-seo-plan.md` (owner's free off-site steps); AGENTS.md speed rules and new checker.
- Checks: audit-urls and audit-seo-site pass (140 pages, 5,368 links); topic clusters valid (depth 2, no orphans); validate-structured-data passes; trust-signals failures 183 -> 132 lines; ai-content and theme-colors unchanged.

## 2026-12-21
- Added a visible breadcrumb (Home > page name) to the hero of 8 main pages that carried BreadcrumbList schema but showed no trail: about, blog, contact, courses, exam-preparation, locations, student-registration, tutor-registration. Markup matches the existing `.breadcrumb` pattern and the JSON-LD names, so schema and visible trail now agree (Google's rule) and parents get an easy way back to the homepage. No content, URLs or forms changed.
- Result: validate-structured-data warnings 16 -> 8 (remaining are brand-less titles); SEO audit 0 errors/0 warnings (140 pages, 5,376 links); topic clusters and URL audit pass; trust-signals (132 lines) and validate-ai-content (244 lines) unchanged.
- Files: the 8 pages above, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-22
- Added the TutorServices brand to the title (and og/twitter title) of 3 pages that lacked it, keeping each within 65 characters: `cities/noida/noida-extension-home-tuition`, `home-tuition-vs-offline-coaching-parent-guide`, `subjects/social-science-tuition` (now "Social Science Home Tuition | TutorServices"). Helps brand recognition in search results and for AI tools citing the page. No content, URLs or schema changed.
- Result: validate-structured-data warnings 8 -> 5 (remaining 5 titles are too long to add the brand, or would lose the "Banke Sir" name); SEO audit 0 errors/0 warnings (140 pages); topic clusters and URL audit pass; trust-signals and validate-ai-content line counts unchanged (132 / 244).
- Files: the 3 pages above, regenerated audit reports, `IMPROVEMENT_LOG.md`.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-23
- Updated `llms.txt` (answer-engine/GEO summary for AI tools): added 7 main pages that were in the sitemap but missing from the "Main pages" list: tutors-near-me, locations, courses, exam-preparation, academic-coaching, languages and offline-tuition. One-line descriptions come from each page's existing meta description; no new claims, numbers or prices.
- Checked and left alone: `frequently-asked-questions` is flagged by validate-ai-content for "missing FAQPage questions", but it uses valid FAQPage microdata (not JSON-LD), so no change was needed.
- Result: SEO audit 0 errors; topic clusters, URL audit and structured-data checks pass; trust-signals (132 lines) and validate-ai-content (267 lines) unchanged from baseline.
- Files: `llms.txt`, `IMPROVEMENT_LOG.md`.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-24
- Extended `llms.txt` (answer-engine/GEO summary for AI tools) with a new "More parent and student guides" section listing the 39 indexable guides that were in the sitemap but missing from the file. Each line uses the page's own H1 and meta description; no new claims, numbers or prices.
- Checked and left alone: titles/descriptions all within length limits (two titles looked long only because `&amp;` was counted); no images without alt or dimensions; no unlabelled form fields; no broken asset links; every indexable page except the policy pages has FAQPage JSON-LD; every main page has a Quick answer box. validate-ai-content failures come from an older fixed-template rule (class names like `ai-answer-section`) and were not chased.
- Result: SEO audit 0 errors, topic clusters and URL audit pass; trust-signals (132 lines) unchanged; validate-ai-content (281 lines) unchanged from this run's baseline.
- Files: `llms.txt`, `IMPROVEMENT_LOG.md`.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-24 (manual session, Gemini audit clean-up, live on owner's yes)
From a Gemini audit the owner shared, checked against the real pages first:
- One identical header menu on all 149 pages (Home, Locations, Online Classes, About, Blog, Contact, Book Free Demo); T&C moved to the footer. There were 7 different menus before.
- One shared 3-column footer on all pages (Popular Delhi Locations, Classes & Courses, Company & Legal), from new `scripts/site-chrome.py`. 125 pages had a bare copyright-only footer before.
- Homepage: removed exit popup, newsletter box, floating enquiry form, chat bubble, call bubble, unused demo modal; luxe.js booking dock removed sitewide. Merged the promise, "Built for families", "Why choose us" and "Find tutors faster" sections into one "Why choose TutorServices" grid; How it works now comes first. Dropped the "Explore Related" block on the homepage and the two link blocks at the bottom of /locations.
- Text: label and value in the business-info strip now have a hidden colon and a space (screen readers and text tools read "Founder-led serviceMeenakshi Sharma" before); subject ribbon gets spaces. 4 lowercase "tutorservices" brand spots fixed (homepage, form messages). `.visually-hidden` now defined in luxe.css, so the hidden "business information" heading is hidden on every page, not just the homepage. luxe assets bumped to ?v=6.
- Skipped on purpose: fee guide (owner: no fee ranges), sample tutor profiles and rewritten testimonials (would be made up), support@tutorservices.in (mailbox does not exist yet).
- Checks: audit-urls and audit-seo-site pass (149 pages, 9,050 internal links, up from 5,626); topic clusters valid, depth 2; structured data passes (5 warnings, unchanged); trust-signals 132 -> 124 lines.

## 2026-12-25
- Added the TutorServices brand to the title (and og/twitter title) of 4 guides that lacked it, each within 65 characters: `cash-flow-statement-classification-class-12`, `class-12-accountancy-economics-revision-plan`, `economics-diagrams-labelling-class-11-12`, `profit-and-loss-appropriation-account-class-12`. Helps brand recognition in search results and AI citations. No content, URLs or schema changed.
- Checked and left alone: descriptions/titles lengths, lang attributes, duplicate ids, target=_blank rel, icon-only links without names, llms.txt coverage of all sitemap pages: all clean.
- Result: validate-structured-data warnings 5 -> 1 (remaining: banke-sharma-sir, title would lose "Banke Sir"); SEO audit 0 errors/0 warnings (152 pages); topic clusters and URL audit pass; trust-signals and validate-ai-content unchanged.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-25 (manual session, ranking audit; branch ranking-fixes-2026-12-25, not live until the owner says yes)
- Homepage now targets the searches the business can win: title "Home Tutors in Delhi NCR & Online Tuition | TutorServices", meta/og/twitter description names Delhi, Noida, Gurugram, Ghaziabad and Faridabad, eyebrow and H1 say "Home tutors in Delhi NCR". WebPage schema name now matches the title (dropped the unsupported "India's Trusted Home Tuition Bureau").
- Homepage body now links the five city hubs (/cities/delhi, noida, gurugram, ghaziabad, faridabad); before, it linked none of them.
- Gurugram and Noida hubs shared 49% of their text (same FAQ answers, steps and cards with the city name swapped). Rewrote 7 FAQ answers on each (visible text and FAQPage JSON-LD together) with city-specific details (sectors, roads, HBSE / UP Board), and Noida's steps, cards and CTA lines. Overlap now 26% (mostly shared link cards). dateModified 2026-12-25 on the 3 pages; sitemap regenerated.
- Checks: audit-urls and audit-seo-site pass (152 pages, 9,258 links), structured data passes (1 warning, unchanged), topic clusters valid, trust-signals unchanged (124).

## 2026-12-25 (manual session, Delhi area coverage; branch delhi-areas-2026-12-25, not live until the owner says yes)
- 6 new Delhi area pages under /cities/delhi/, each with its own local travel notes (metro stations, roads, blocks), home vs online guidance, boards, enquiry list, 7 FAQs (visible + FAQPage JSON-LD) and related links, written separately so no two pages share more than a quarter of their text: model-town-mukherjee-nagar, mayur-vihar-patparganj, shahdara-dilshad-garden, vasant-kunj-vasant-vihar, greater-kailash-lajpat-nagar, karol-bagh-rajinder-nagar (each with -home-tuition).
- /cities/delhi: 6 new location cards and a new "Delhi Areas by Zone" section naming about 100 localities in 10 zones, each linked to its nearest area page (smaller colonies named there instead of thin pages of their own). dateModified 2026-12-25.
- Linked from /locations, blog index (generate-blog-resource-index.js), llms.txt; sitemap 158 URLs.
- No fees, numbers, reviews or office claims added. Checks: audit-urls/seo pass (158 pages, 9,707 links), structured data pass (1 warning, unchanged), clusters depth 2, trust-signals unchanged.

## 2026-12-25 (manual session, Delhi place names in search results; branch delhi-place-names-2026-12-25, not live until the owner says yes)
- Titles and meta descriptions (with og/twitter copies) now name the localities each page already covers, so they show in Google results: /cities/delhi, /locations, and the Connaught Place, Dwarka, Janakpuri, Laxmi Nagar, Paschim Vihar, Pitampura, Rajouri Garden, Rohini and Malviya Nagar area pages (titles changed on 6 of them, descriptions on all 11). Only places named in each page's own text were used; no keyword lists, no meta keywords.
- seo-keyword-targets.md: Delhi locality searches mapped to their pages, including the 6 new area pages.
- Checks pass (158 pages, 0 SEO warnings, structured data 1 warning unchanged).

## 2026-12-26
- Internal linking: the new Karol Bagh and Rajinder Nagar area page had only 3 inbound links (the fewest of any page besides the homepage). Added a "nearby" link to it from the Connaught Place and Rajouri Garden / Punjabi Bagh area pages, the two neighbouring localities on the Blue Line. Helps parents browsing nearby areas and gives search engines more paths to the page. No content claims, schema or URLs changed.
- Checked and left alone: titles/descriptions lengths, one h1 per page, image alt/size, llms.txt coverage of every sitemap URL, Quick answer boxes on Delhi area pages: all clean.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.
- Branch next-ranking-fixes-2026-12-26 (Claude thread, waiting for the owner's yes before going live):
  - Homepage: removed the testimonial signed "Banke Sharma", who is a tutor with his own page on the site, so it read as a self-review. The two other testimonials stay.
  - Internal links: the 5 newest Delhi area pages (Model Town, Mayur Vihar, Shahdara, Vasant Kunj, Greater Kailash) are now linked from their neighbouring area pages (Pitampura, Rohini, Laxmi Nagar, Malviya Nagar, South Delhi, Dwarka).
  - Delhi NCR city hubs (Faridabad, Ghaziabad, Gurugram, Noida): the three "nearby city" cards on each page had the same line; each now says what that city page covers.
  - /class-10-board-exam-preparation: added a last-eight-weeks plan, subject-wise focus and how a tutor helps in the final weeks, plus 2 FAQs (visible and JSON-LD), ahead of the February 2027 boards. Exam start date taken from the sourced 2027 two-exams page. dateModified 2026-12-26.
  - Checks pass (158 pages, 0 SEO warnings, structured data 1 warning unchanged).

## 2026-12-26 (manual session: free study timetable maker)
- New page `/study-timetable-maker`: a free, in-browser revision planner (class, daily minutes, subjects with exam dates and confidence). Weak subjects and nearer exams get more blocks; the day before each paper is final revision; one light day and a Sunday review each week; print or save as PDF. Nothing is stored or sent. Script: `assets/js/timetable-maker.js`.
- CBSE 2027 facts on the page come from the official date sheet link and News on AIR (exams from 16 Feb 2027; Class 10 ends 9 Mar, Class 12 ends 9 Apr; practicals 1 Jan to 13 Feb for most schools).
- Linked from the study timetable guide, revision planning guide, Class 10 board exam plan, Class 10 and 12 board tuition pages, blog index and llms.txt. Sitemap 162 URLs. All checks pass.
- Finding: public search (non-Google) shows tutorservices.in for no tested query, not even its own name; the main limits are off-site (Business Profile, listings, reviews, links).

## 2026-12-27
- Internal linking: the two Economics guides with the fewest inbound links (`consumer-equilibrium-utility-analysis` with 3, `balance-of-payments-class-12` with 4) each gained two more links from closely related guides' "Related TutorServices pages" block: consumer equilibrium from the price elasticity numericals and Economics diagrams guides; balance of payments from the money multiplier and national income numericals guides. Helps students move between connected topics and gives search engines more paths. No content, schema, dates or URLs changed.
- Result: SEO audit 0 errors/0 warnings (162 pages, 9,941 links), topic clusters valid, URL audit and structured data pass (1 warning, unchanged). Trust-signals and validate-ai-content failures are the same older template rules, not affected by link-only edits.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-27 (second run)
- Internal linking: the two newest Class 12 guides with the fewest inbound links (`dissolution-realisation-account-class-12`, `government-budget-deficits-class-12`, 4 each) gained two more links each from related guides' "Related TutorServices pages" block: dissolution from the revaluation account and sacrificing/gaining ratio guides; government budget from the national income numericals and balance of payments guides. No content, schema, dates or URLs changed.
- Result: SEO audit 0 errors/0 warnings (165 pages, 10,099 links), topic clusters valid, URL audit passes.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-27 (manual session: merge duplicate topic pages)
- Owner asked to merge pages that cover the same topic so Google sees one page per topic. 16 pages folded into their main page, each with a 301 in `vercel.json` and an entry in `seo-redirect-map.json`: affordable-home-tuition + fee discussion -> `/home-tuition-fees`; verified-tutors guide -> `/how-we-verify-tutors`; demo-class preparation -> `/demo-class-for-tuition-tutor-fit-guide`; tutor matching checklist -> `/questions-parents-should-ask-before-hiring-tutor`; maths olympiad guide -> `/competitive-exams/olympiad-preparation`; choose tuition mode -> `/online-tuition-vs-home-tuition`; online learning tips -> `/online-tuition-setup-checklist`; CBSE board exam tuition guide -> `/boards/cbse-tuition`; benefits of home tuition + best home tuition services -> `/home-tuition`; home tutor near me for CBSE -> `/tutors-near-me`; Class 10 and 12 board tuition -> `/classes/class-10-tuition` and `/classes/class-12-tuition`; `/locations` -> `/cities`; `/courses` -> `/subjects`.
- Unique sections and FAQs from each retired page were moved into the main page (FAQ JSON-LD kept in sync). No fee amounts or ranges added.
- Internal links site-wide now point to the main pages; header/footer "Locations" -> `/cities` (`scripts/site-chrome.py`); topic-cluster data, blog index generator, sitemap generator and llms.txt updated. Sitemap 149 URLs.
- Checks: structured data, SEO audit, URL audit and topic clusters pass; trust-signal and AI-content failures are pre-existing and fewer than before.

## 2026-12-28
- Internal linking: two parent-facing guides with the fewest inbound links gained two more each, from related guides' "Related TutorServices pages" block: `home-tuition-for-weak-students` (from the board exam stress guide and the questions-to-ask-before-hiring guide) and `academic-coaching-vs-tuition-parent-guide` (from the one-to-one vs group guide and the home tuition vs coaching centre guide). Helps parents move between connected questions and gives search engines more paths. No content, schema, dates or URLs changed.
- Result: SEO audit 0 errors/0 warnings (151 pages, 9,327 links), topic clusters valid, URL audit and structured data pass (1 warning, unchanged). Trust-signals and validate-ai-content failures are the same older template rules, unaffected by link-only edits.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-28 (manual session: four more area pages)
- New area pages for parts of Delhi NCR that had no page of their own: `/cities/noida/central-noida-home-tuition` (Sectors 15 to 62, Blue Line), `/cities/noida/noida-expressway-home-tuition` (expressway societies and Sectors 75 to 79, Aqua Line), `/cities/faridabad/nit-old-faridabad-home-tuition` (NIT, Old Faridabad, Mathura Road sectors, Ballabhgarh, Violet Line) and `/cities/delhi/sarita-vihar-jasola-okhla-home-tuition` (South East Delhi, Violet and Magenta Lines).
- Transit facts from Wikipedia (Noida Metro stations list; Violet Line) and housing.com (Blue and Magenta Line station order). No fees, office, reviews or counts claimed. Each page about 15% shared text with the others (8-word shingles).
- Linked from the Noida, Faridabad and Delhi hubs (new "area pages" cards and zone list), neighbouring area pages, blog index, llms.txt. Sitemap 155 URLs. All checks pass.

## 2026-12-28 (manual session: female tutor on request)
- Owner confirmed on 28 Dec that families can ask for a female tutor. New page `/female-home-tutor` explains how to ask (Additional Requirement box), that no reason is needed, honest availability and options if none fits, what tutor checks cover (links to how-we-verify-tutors), safety habits and areas. No counts or promises.
- FAQ "Can I get a female home tutor in ...?" (visible + JSON-LD) added to the Gurugram, Noida, Ghaziabad and Faridabad hubs and their 6 area pages; existing female-tutor answers on 10 pages now link to the new page.
- Gurugram and Ghaziabad hubs gained an "area pages" card block (like Noida and Faridabad). Sitemap 156 URLs; checks pass.

## 2026-12-28 (manual session: two Gurugram area pages)
- New `/cities/gurugram/dlf-city-mg-road-home-tuition` (DLF Phase 1 to 5, Cyber City, MG Road, Sikanderpur, Sushant Lok; Rapid Metro and Yellow Line stations from Wikipedia; Millennium City Centre renamed from HUDA City Centre in July 2023) and `/cities/gurugram/old-gurugram-palam-vihar-home-tuition` (old city west of NH-48, Sectors 4 to 23, New Colony, Civil Lines, Palam Vihar; HBSE noted).
- Linked from the Gurugram hub area cards, Golf Course Road, Dwarka Expressway, Dwarka (Delhi), Malviya Nagar and Saket, blog index and llms.txt. Sitemap 158 URLs.
- Fixed three icons that showed blank (fa-train, fa-store, fa-child are not in the Font Awesome subset) on the new Noida and female tutor pages.

## 2026-12-29
- Internal linking: three Class 12 Accountancy guides with the fewest inbound links gained more, from related guides' "Related TutorServices pages" block: `comparative-common-size-statements-class-12` (from accounting ratios and cash flow statement guides), `issue-of-debentures-class-12` (from accounting ratios and forfeiture/reissue of shares), `interest-on-drawings-calculation-class-12` (from profit and loss appropriation and goodwill valuation). No content, schema, dates or URLs changed.
- Result: SEO audit 0 errors/0 warnings, topic clusters valid, URL audit and structured data pass (1 warning, unchanged). Trust-signals and validate-ai-content failures are the same older template rules (tutors-near-me, tutor-code-of-conduct), unchanged.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-30
- Internal linking: the Class 11 and 12 guides with the fewest inbound links gained more, from related guides' "Related TutorServices pages" block: `bank-reconciliation-statement-class-11` and `depreciation-slm-wdv-class-11` (from the journal/ledger/trial balance guide and each other), `excess-deficient-demand-class-12` (from the investment multiplier and Economics diagrams guides). No content, schema, dates or URLs changed.
- Result: SEO audit 0 errors (162 pages, 10,112 links), topic clusters valid, URL audit passes. Trust-signals and validate-ai-content failures are the same older template rules (tutors-near-me, tutor-code-of-conduct), unchanged.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-31
- Titles: shortened three guide titles that were over 65 characters (title, og:title, twitter:title and JSON-LD name kept identical): `bank-reconciliation-statement-class-11`, `excess-deficient-demand-class-12`, `quadratic-equations-class-10`. Structured data check now passes (was 3 problems); SEO audit 0 warnings.
- Internal linking: `quadratic-equations-class-10` now linked from `how-to-choose-class-10-maths-tutor`; `cbse-vs-icse-tuition` now linked from `boards/state-board-tuition`. No other content, schema, dates or URLs changed.
- Result: SEO audit 0 errors/0 warnings (162 pages, 10,114 links), topic clusters valid, URL audit and structured data pass. Trust-signals and validate-ai-content failures unchanged (tutors-near-me, tutor-code-of-conduct, terms-and-conditions).
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2026-12-31 (manual session)
- Sitewide photo fix: `.img-fluid` had no `height: auto`, so photos in narrow columns were squashed (Lighthouse "incorrect aspect ratio" on area pages). Added to `luxe.css`. Local Lighthouse (mobile): performance 98, accessibility 100, SEO 100, best practices now 100 on tested pages.
- `/home-tuition-in-greater-noida-guide` deepened: Aqua Line stations in Greater Noida (Knowledge Park II, Pari Chowk, Alpha 1, Delta 1, GNIDA Office, Depot), sectors families enquire from, boards (CBSE, ICSE, UP board), 2 FAQs (nursery, female tutor). Title now "Home Tutor in Greater Noida: Parent Guide".
- New `/cities/ghaziabad/raj-nagar-kavi-nagar-home-tuition` (main city east of the Hindon; Red Line Ghaziabad extension opened 8 Mar 2019 and Namo Bharat stations from Wikipedia). Linked from the Ghaziabad hub, Raj Nagar Extension, Indirapuram and Shahdara pages, blog index and llms.txt. Sitemap 163 URLs.

## 2026-12-31 (manual session, evening)
- New `/cities/delhi/chhatarpur-mehrauli-home-tuition` (Chhatarpur, Mehrauli, Sultanpur, Ghitorni, Neb Sarai, Sainik Farm; Yellow Line stations Qutab Minar, Chhatarpur, Sultanpur, Ghitorni, Arjan Garh). Linked from the Delhi hub card list and South Delhi zone line, South Delhi, Malviya Nagar and Saket, Vasant Kunj, blog index and llms.txt. Sitemap 164 URLs.
- `/classes/class-9-tuition`: new section on what Class 9 means for the CBSE Class 10 two-exam system (facts from the sourced two-exams page), linking to it and to Class 10 tuition. dateModified 2026-12-31.
- Vercel Web Analytics is not switched on for the project, so page-level visit data was not available.

## 2026-12-31 (manual session, night: about 100 more areas)
- Owner asked for about 100 more areas. To avoid thin doorway pages: 6 new area pages for larger Delhi areas with their own metro facts (Wikipedia Grey, Pink and Green Line pages; Blue, Yellow and Violet station order), each about 75% unique text: Najafgarh/Nangli/Kakrola, Adarsh Nagar/Azadpur/Jahangirpuri, Tilak Nagar/Subhash Nagar/Hari Nagar, Kirti Nagar/Moti Nagar/Naraina, Jangpura/Nizamuddin/Lodhi Colony, Sarojini Nagar/INA/Kidwai Nagar (about 24 localities named on them).
- 100 smaller localities added as a "Nearby localities also covered" section on 27 existing area pages (Delhi, Noida, Gurugram, Ghaziabad, Faridabad), each with a one-line location note. Lines kept to what is well known (neighbouring colony or metro station); no fees, offices or counts.
- Delhi hub: new cards and zone-list links; neighbouring area pages, blog index and llms.txt updated. Sitemap 170 URLs. All checks pass.

## 2026-12-31 (AIO and SXO)
- FAQ page: added "Can I ask for a female home tutor?" (inside the existing FAQPage microdata) and linked the cities page from the areas answer.
- llms.txt: new "Common questions" section with short, direct answers (female tutor, areas, classes, fees not published, no charge to enquire, how to request, based in New Delhi, no marks guarantee).
- Phone homepage: removed about 200px of empty space above the headline and added "Request a tutor" and "Call now" buttons under the intro (shown below 992px only). Inner page heroes start higher on phones. luxe.css bumped to v=9 on all pages.

## 2027-01-01
- Internal linking: guides with the fewest inbound links gained more, from related guides' "Related TutorServices pages" block: `consumer-equilibrium-utility-analysis` (from the Economics diagrams and national income guides), `price-elasticity-of-demand-numericals` (from the Economics diagrams and mean/median/mode guides), `icse-english-preparation-school-students` and `english-tuition-writing-skills-students` (from the English grammar, spoken English routine and CUET English guides). No content, schema, dates or URLs changed.
- Checked first: no titles over 65 characters, every indexable page except terms-and-conditions has a Quick answer box, llms.txt covers all 170 sitemap URLs, no images without alt or size.
- Result: SEO audit 0 errors/0 warnings (170 pages, 10,728 links), topic clusters valid, URL audit and structured data pass. Trust-signals and validate-ai-content failures are the same older template rules, unchanged.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2027-01-01 (demo class is free)
- Hrishant confirmed the demo class is always free. Removed "free or paid" and "introductory-session charge" wording from the FAQ page, terms, tutor code of conduct and llms.txt; Gurugram and Noida demo answers now say free. Availability wording ("when a suitable tutor is available") kept.

## 2027-01-02
- Internal linking: guides with the fewest inbound links gained more, from related guides' "Related TutorServices links" block: `online-tuition-for-shy-students` (from board exam stress, academic coaching vs tuition, flexible timings guides), `maths-tutor-class-6-to-8-parent-guide` (from homework support and study habits guides), `regular-tuition-assessments-improve-learning` (from academic coaching vs tuition and Class 10 science revision plan), `after-school-home-tuition-support-students` (from the shy students guide). No content, schema, dates or URLs changed.
- Result: SEO audit 0 errors/0 warnings (170 pages, 10,736 links), topic clusters valid, URL audit and structured data pass. Trust-signals and validate-ai-content failures are the same older template rules (tutors-near-me, tutor-code-of-conduct), unchanged.
- Needs owner input (unchanged): named author/bio for guides, real fee ranges and tutor counts for city pages, confirmed homepage numbers.

## 2027-01-02 (Hindi pages for reach)
- New Hindi pages: /hindi/home-tutor-delhi-ncr (parents) and /hindi/become-a-home-tutor-delhi-ncr (tutors), lang="hi", FAQPage in Hindi, facts taken from the site's FAQ (demo always free, no fee list, no police-check claim, registration is not a job). Built by scripts/hindi_pages.py.
- Linked from the homepage panels, /home-tuition and /tutor-registration; added to llms.txt and the sitemap (172 URLs).
- luxe.css v=10: Hindi text keeps normal letter spacing and headings are not clipped.
- validate-structured-data.js now treats Unicode letters as words, so Hindi FAQs are matched against the visible FAQ.

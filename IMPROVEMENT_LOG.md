# Improvement Log

## 2026-12-02
- Added `llms.txt` at the site root: business summary, how it works, contact details, and links to key hub, registration and policy pages (GEO/AEO). Uses only facts already on the site.
- Files: `llms.txt`, `IMPROVEMENT_LOG.md`.
- Pre-existing issues noted (not touched): `tutors-near-me.html` and `verified-tutors-build-parent-confidence.html` trust/AI-content gaps; unresolved `/cities/*` routes in tutors-near-me.html; sitemap/canonical mismatch.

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

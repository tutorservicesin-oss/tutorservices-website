# Off-site SEO plan for TutorServices (free steps only)

These are the steps that only the owner can do, because they happen in your own Google and directory accounts. All of them are free. No ads, no paid tools, no bought links.

Do them in this order. The first three matter most.

---

## 1. Google Search Console (this week, about 30 minutes)

Search Console is already verified for www.tutorservices.in.

1. Open **Sitemaps**, enter `sitemap.xml` and press **Submit**. Do this again whenever many pages change.
2. Open **Pages**. Note two numbers today: "Duplicate, Google chose different canonical" and "Crawled, currently not indexed". After the December page merges, both should fall over the next 4 to 8 weeks.
3. Under **Pages → Page with redirect**, the 70+ merged guide URLs should appear there over time. That is expected and correct.
4. Use **URL Inspection** on your 5 most important pages (home, /home-tuition, /online-tuition, /cities/delhi, /cities/noida). Press **Request indexing** once for each. Don't repeat it daily; it does not help.
5. Open **Core Web Vitals** once a month. Real-visitor speed data appears here only after enough traffic; fix anything marked "Poor".
6. Once a month, open **Performance → Search results**, sort by **Impressions**, and send the top 20 queries to whoever edits the site. Pages that get impressions but few clicks usually need a better title.

## 2. Bing Webmaster Tools (10 minutes)

1. Sign in at bing.com/webmasters and choose **Import from Google Search Console**. It copies the site and sitemap in two clicks.
2. The site already sends new URLs to Bing automatically through IndexNow (the GitHub workflow added on 20 Dec), so nothing else is needed.

Bing's index is also used by Microsoft Copilot and some other AI search tools, so it is worth the 10 minutes.

## 3. Google Business Profile (most important for "home tutor near me")

A profile already exists under another Google account. **Do not create a second one.** Duplicates get suspended.

1. Find the account that owns it. If you can't, search for the business on Google Maps, open the profile and choose **Claim this business / Own this business?**, then **Request access**. The current owner has 3 days to reply; if they don't, Google lets you verify.
2. Business name: exactly **TutorServices**. Don't add keywords like "Best Home Tutor Delhi" to the name; that breaks Google's rules.
3. Category: **Tutoring service** (primary). Add **Educational consultant** only if it truly fits.
4. Address: TutorServices works at families' homes and online, so set it up as a **service-area business**: hide the street address and list service areas (Delhi, Noida, Greater Noida, Gurugram, Ghaziabad, Faridabad). Google still needs a real address privately for verification; video verification is the usual method now.
5. Phone +91 70110 90796, website https://www.tutorservices.in/, hours you actually answer calls.
6. Description: use the long description from `marketing/backlink-kit.md`.
7. Add 10+ **real photos** (logo, the team, a real tutoring session with permission). No stock photos.
8. **Reviews:** after a family has had a good month, send them the review link from the profile. Ask every happy family, not only some. Reply to every review, good or bad, politely. Never write reviews yourself or ask people who didn't use the service.
9. Post a short **update** once a week (reuse the evening social post with a link to a guide).

## 4. Free directory listings (one per week)

The full list with links is in `marketing/backlink-kit.md`, section 2. The order that matters most: Bing Places (imports from Google Business Profile), Justdial, Sulekha, UrbanPro, LinkedIn company page, Apple Business Connect, MapmyIndia.

The single most important rule: **name, phone and website must be exactly the same everywhere** (copy them from the table in the backlink kit). Mismatched details weaken local rankings.

## 5. Social profiles (one evening)

Make sure the website link `https://www.tutorservices.in/` is in the bio or About section of the Facebook page, Instagram and YouTube channel. These three are already linked from the website's structured data, so the connection works in both directions.

## 6. Monthly routine (30 minutes a month)

| When | Task |
|---|---|
| Every week | Ask happy families for a Google review; post one Google Business Profile update; answer 2 Quora questions (starters in the backlink kit) |
| Every month | Search Console: Pages report, Core Web Vitals, top queries (send to site editor) |
| Every month | Add one new directory listing until the list is done |
| Every 3 months | Check that name, phone and website are still identical on every listing |

## What not to do

- Don't buy backlinks, "SEO packages", reviews or followers.
- Don't create a second Google Business Profile, or one for each city.
- Don't add city names or keywords to the business name.
- Don't copy the same text into many directory descriptions word for word; vary the wording a little.

## How to tell it's working (after 6 to 12 weeks)

- Search Console impressions and clicks trending up.
- Fewer "Duplicate" and "Crawled, not indexed" pages.
- The business showing in the Google Maps results for searches like "home tutor Dwarka".
- More enquiries mentioning they found you on Google.

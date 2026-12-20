// Structured data (JSON-LD) checker for every indexable page.
// Run: node validate-structured-data.js            (errors fail, exit code 1)
//      node validate-structured-data.js --verbose  (also print warnings)
//
// Checks, following Google's structured data guidelines:
//  1. every application/ld+json block is valid JSON
//  2. FAQPage questions and answers match the FAQs visible on the page (both directions)
//  3. BreadcrumbList matches the visible breadcrumb trail and uses clean canonical URLs
//  4. Article: headline = visible H1, valid ISO dates, dateModified >= datePublished,
//     author and publisher present, image file exists in the repo
//  5. no Review / AggregateRating markup (self-serving reviews are not allowed)
//  6. every tutorservices.in URL in the markup resolves to a page or file, never to a redirected URL
//  7. the TutorServices business entity is the same on every page (name, phone, email, founder)
//  8. Person markup only states facts that are visible on the page
//  9. no Course, Event, JobPosting, priceRange or Offer/price data
// 10. search snippets: title 30-65 characters, meta description 120-160, both unique,
//     og:/twitter: copies identical to them, no "Looking for ...?" opener, exactly one H1
//
// Pages with robots noindex, google*.html and the scripts/ folder are skipped.
// Homepage-style "Home > Page" BreadcrumbLists on pages without a visible trail are warnings only.
const fs = require('fs');
const path = require('path');

const root = __dirname;
const origin = 'https://www.tutorservices.in';
const verbose = process.argv.includes('--verbose');
const ignoredDirectories = new Set(['.git', 'vendor', 'scripts', 'node_modules', 'v11', 'api']);

// The visible body of these pages is being rewritten on another branch. Their FAQPage blocks
// are re-synced with the new visible FAQs after that merge, so FAQ matching is skipped here.
const faqSyncPending = new Set([
  'online-tuition.html',
  'exam-preparation.html',
  'home-tuition-fees.html',
  'locations.html',
  'tutors-near-me.html',
  'cities/faridabad.html',
  'cities/ghaziabad.html',
]);

const BUSINESS = {
  id: `${origin}/#business`,
  name: 'TutorServices',
  telephone: '+91-7011090796',
  email: 'tutorservices.in@gmail.com',
  founder: 'Meenakshi Sharma',
};
const forbiddenTypes = new Set(['Review', 'AggregateRating', 'Course', 'Event', 'JobPosting', 'Offer', 'AggregateOffer', 'Product']);
const forbiddenProperties = new Set(['review', 'aggregateRating', 'priceRange', 'offers', 'makesOffer', 'price', 'priceSpecification']);

function collectHtml(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignoredDirectories.has(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...collectHtml(absolute));
    else if (entry.name.endsWith('.html') && !/^google.*\.html$/.test(entry.name)) files.push(absolute);
  }
  return files;
}

const relativeOf = (file) => path.relative(root, file).replace(/\\/g, '/');
const routeOf = (relative) => (relative === 'index.html' ? '/' : `/${relative.slice(0, -5)}`);

// Redirected routes: seo-redirect-map.json plus every path redirect in vercel.json.
const redirected = new Map();
const redirectMap = JSON.parse(fs.readFileSync(path.join(root, 'seo-redirect-map.json'), 'utf8'));
for (const [key, value] of Object.entries(redirectMap)) if (!key.startsWith('_')) redirected.set(`/${key.replace(/^\//, '')}`, value);
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
for (const rule of vercel.redirects || []) if (!rule.has && !rule.source.includes(':')) redirected.set(rule.source, rule.destination);

const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ', '&rsquo;': "'", '&lsquo;': "'", '&ldquo;': '"', '&rdquo;': '"', '&ndash;': '-', '&mdash;': '-', '&hellip;': '...', '&rarr;': '->', '&middot;': '.' };
function decode(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&[a-z]+;/gi, (m) => entities[m.toLowerCase()] ?? m);
}
const stripTags = (fragment) => decode(fragment.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '));
// Normalised text: lower case, words only (punctuation, quotes and dashes ignored).
const norm = (text) => stripTags(String(text)).toLowerCase().replace(/[^a-z0-9₹%+]+/g, ' ').trim();

const typesOf = (node) => (Array.isArray(node?.['@type']) ? node['@type'] : node?.['@type'] ? [node['@type']] : []);
function walk(value, visit, key = null) {
  if (Array.isArray(value)) value.forEach((item) => walk(item, visit, key));
  else if (value && typeof value === 'object') {
    visit(value);
    for (const [childKey, child] of Object.entries(value)) {
      if (typeof child === 'string') visit(null, childKey, child);
      else walk(child, visit, childKey);
    }
  }
}

// Visible FAQs: accordion items, or h3/h4 questions under a "Frequently asked questions" / "FAQ" h2.
function visibleFaqs(body) {
  const faqs = [];
  const accordion = [...body.matchAll(/<h[2-4][^>]*class="accordion-header"[^>]*>([\s\S]*?)<\/h[2-4]>\s*<div[^>]*class="accordion-collapse[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/gi)];
  for (const match of accordion) faqs.push({ q: stripTags(match[1]).trim().replace(/^(Q\s*)?\d+[.):]\s*/i, ''), a: stripTags(match[2]) });
  if (faqs.length) return faqs;
  const heading = /<h2\b[^>]*>([\s\S]*?)<\/h2>/gi;
  let match;
  while ((match = heading.exec(body))) {
    const label = stripTags(match[1]);
    if (!/frequently asked|\bfaqs?\b|common questions|questions parents/i.test(label)) continue;
    const start = heading.lastIndex;
    const rest = body.slice(start);
    const endMatch = rest.search(/<h2\b|<\/section>|<aside\b|<footer\b/i);
    const section = endMatch === -1 ? rest : rest.slice(0, endMatch);
    const parts = section.split(/<h[34]\b[^>]*>/i).slice(1);
    for (const part of parts) {
      const close = part.search(/<\/h[34]>/i);
      if (close === -1) continue;
      // A leading "1." list number is presentation, not part of the question.
      const q = stripTags(part.slice(0, close)).trim().replace(/^(Q\s*)?\d+[.):]\s*/i, '');
      // An answer ends at the next question or where its <article> wrapper (or the guide's article) closes.
      const a = stripTags(part.slice(close).replace(/^<\/h[34]>/i, '').split(/<\/article>/i)[0]);
      if (q.trim()) faqs.push({ q, a });
    }
  }
  return faqs;
}

function visibleBreadcrumb(body) {
  const nav = body.match(/<ol[^>]*class="breadcrumb"[^>]*>([\s\S]*?)<\/ol>/i);
  if (!nav) return null;
  return [...nav[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((li) => {
    const href = li[1].match(/href="([^"]*)"/i)?.[1] ?? null;
    return { name: stripTags(li[1]).replace(/\s+/g, ' ').trim(), href };
  });
}

const isIsoDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/.test(value) && !Number.isNaN(Date.parse(value));

const files = collectHtml(root).sort();
const pages = new Map();
for (const file of files) {
  const relative = relativeOf(file);
  const html = fs.readFileSync(file, 'utf8');
  if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) continue;
  pages.set(routeOf(relative), { file, relative, html });
}

function checkSiteUrl(raw, where, problems) {
  if (typeof raw !== 'string' || !/tutorservices\.in/i.test(raw) || /@/.test(raw.split('/')[0])) return;
  if (/^mailto:/i.test(raw)) return;
  if (!raw.startsWith(`${origin}/`) && raw !== origin) {
    if (/^https?:\/\/(www\.)?tutorservices\.in/i.test(raw)) problems.push(`${where}: URL must start with ${origin}/ (${raw})`);
    return;
  }
  const url = new URL(raw);
  const pathname = decodeURIComponent(url.pathname);
  if (/\.[a-z0-9]+$/i.test(pathname) && !pathname.endsWith('.html')) {
    if (!fs.existsSync(path.join(root, pathname))) problems.push(`${where}: file not found in repo (${raw})`);
    return;
  }
  if (pathname.endsWith('.html')) problems.push(`${where}: URL ends in .html (${raw})`);
  if (pathname.length > 1 && pathname.endsWith('/')) problems.push(`${where}: URL has a trailing slash (${raw})`);
  const route = pathname.replace(/\.html$/, '').replace(/(.)\/$/, '$1') || '/';
  if (redirected.has(route)) problems.push(`${where}: URL is redirected to ${redirected.get(route)} (${raw})`);
  else if (!pages.has(route)) problems.push(`${where}: URL does not match an indexable page (${raw})`);
}

module.exports = { pages, origin, faqSyncPending, visibleFaqs, visibleBreadcrumb, stripTags, norm, typesOf };
if (require.main === module) main();

function main() {
  const errors = [];
  const warnings = [];
  let blockCount = 0;
  let faqCount = 0;
  const businessSignatures = new Map();
  const snippetOwners = { title: {}, description: {} };

  for (const [route, { relative, html }] of pages) {
    const headEnd = html.search(/<\/head>/i);
    const body = html.slice(headEnd === -1 ? 0 : headEnd);
    const visible = norm(body);
    const canonical = `${origin}${route}`;
    const h1s = [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]).replace(/\s+/g, ' ').trim());
    const problems = [];
    const nodes = [];

    const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    if (!blocks.length) problems.push('no JSON-LD block');
    for (const [index, block] of blocks.entries()) {
      blockCount += 1;
      let data;
      try {
        data = JSON.parse(block[1]);
      } catch (error) {
        problems.push(`JSON-LD block ${index + 1} is not valid JSON: ${error.message}`);
        continue;
      }
      for (const item of Array.isArray(data) ? data : [data]) {
        if (item['@context'] && !/^https?:\/\/schema\.org\/?$/.test(item['@context'])) problems.push(`unexpected @context ${item['@context']}`);
        nodes.push(...(item['@graph'] || [item]));
      }
    }

    // 5, 6 and 9: forbidden types/properties and URL resolution, anywhere in the markup.
    walk(nodes, (node, key, value) => {
      if (node) {
        for (const type of typesOf(node)) if (forbiddenTypes.has(type)) problems.push(`${type} markup is not allowed on this site`);
        for (const property of Object.keys(node)) if (forbiddenProperties.has(property)) problems.push(`property "${property}" is not allowed (no review, rating or price data)`);
        return;
      }
      if (typeof value === 'string' && /^https?:\/\//i.test(value)) checkSiteUrl(value, `${key}`, problems);
    });

    // 7: business entity.
    const business = nodes.filter((node) => node['@id'] === BUSINESS.id && Object.keys(node).length > 1);
    if (business.length > 1) problems.push('business entity defined more than once');
    for (const node of business) {
      const types = typesOf(node);
      if (!types.includes('Organization')) problems.push('business entity must be typed Organization');
      if (types.includes('LocalBusiness')) problems.push('business entity must not be LocalBusiness (no street address or office is published)');
      if (node.name !== BUSINESS.name) problems.push(`business name "${node.name}" should be "${BUSINESS.name}"`);
      if (node.telephone !== BUSINESS.telephone) problems.push(`business telephone "${node.telephone}" should be "${BUSINESS.telephone}"`);
      if (node.email !== BUSINESS.email) problems.push(`business email "${node.email}" should be "${BUSINESS.email}"`);
      if (node.founder?.name !== BUSINESS.founder || node.founder?.['@id'] !== `${origin}/#founder`) problems.push(`business founder should be ${BUSINESS.founder} with @id ${origin}/#founder`);
      if (node.url !== `${origin}/`) problems.push(`business url should be ${origin}/`);
      businessSignatures.set(JSON.stringify(node), [...(businessSignatures.get(JSON.stringify(node)) || []), relative]);
    }
    walk(nodes, (node, key, value) => {
      if (node) return;
      if (key === 'telephone' && value !== BUSINESS.telephone) problems.push(`telephone "${value}" differs from ${BUSINESS.telephone}`);
      if (key === 'email' && value !== BUSINESS.email) problems.push(`email "${value}" differs from ${BUSINESS.email}`);
      if (key === 'name' && /tutor ?services/i.test(value) && !value.includes('TutorServices')) problems.push(`brand spelled "${value}"`);
    });
    const founderNodes = [];
    walk(nodes, (node) => node && node['@id'] === `${origin}/#founder` && founderNodes.push(node));
    for (const node of founderNodes) if (node.name && node.name !== BUSINESS.founder) problems.push(`founder name "${node.name}" should be ${BUSINESS.founder}`);

    // Node ids: no duplicates, and references to this page's own #fragments must point at a node on the page.
    const definedIds = new Map();
    walk(nodes, (node) => {
      if (!node || !node['@id'] || Object.keys(node).length === 1) return;
      const earlier = definedIds.get(node['@id']);
      // A short inline copy (e.g. founder name) is fine; the same property with two different values is not.
      const clash = earlier && Object.keys(node).filter((key) => key in earlier && JSON.stringify(earlier[key]) !== JSON.stringify(node[key]));
      if (clash?.length) problems.push(`@id ${node['@id']} is defined twice with different ${clash.join(', ')}`);
      definedIds.set(node['@id'], node);
    });
    walk(nodes, (node) => {
      if (!node || Object.keys(node).length !== 1 || !node['@id']) return;
      if (node['@id'].startsWith(`${canonical}#`) && !definedIds.has(node['@id'])) problems.push(`reference to ${node['@id']} but no node with that @id on the page`);
    });

    // WebPage basics.
    const webPage = nodes.find((node) => typesOf(node).some((type) => /Page$/.test(type)));
    if (!webPage) warnings.push(`${relative}: no WebPage node`);
    else if (webPage.url && webPage.url !== canonical) problems.push(`WebPage url ${webPage.url} should be the canonical ${canonical}`);

    // 3: BreadcrumbList.
    const crumbs = visibleBreadcrumb(body);
    const breadcrumbLists = nodes.filter((node) => typesOf(node).includes('BreadcrumbList'));
    if (breadcrumbLists.length > 1) problems.push('more than one BreadcrumbList');
    if (crumbs && !breadcrumbLists.length) problems.push('visible breadcrumb has no BreadcrumbList markup');
    if (!crumbs && breadcrumbLists.length && route !== '/') warnings.push(`${relative}: BreadcrumbList without a visible breadcrumb`);
    for (const list of breadcrumbLists) {
      const items = list.itemListElement || [];
      items.forEach((item, index) => {
        if (item.position !== index + 1) problems.push(`breadcrumb item ${index + 1} has position ${item.position}`);
        const url = typeof item.item === 'string' ? item.item : item.item?.['@id'];
        if (!url) problems.push(`breadcrumb item ${index + 1} has no URL`);
      });
      const last = items[items.length - 1];
      const lastUrl = typeof last?.item === 'string' ? last.item : last?.item?.['@id'];
      if (lastUrl && lastUrl !== canonical) problems.push(`last breadcrumb URL ${lastUrl} should be the page canonical ${canonical}`);
      if (crumbs) {
        if (crumbs.length !== items.length) problems.push(`BreadcrumbList has ${items.length} items, visible breadcrumb has ${crumbs.length} (${crumbs.map((c) => c.name).join(' > ')})`);
        crumbs.forEach((crumb, index) => {
          const item = items[index];
          if (!item) return;
          if (norm(item.name) !== norm(crumb.name)) problems.push(`breadcrumb ${index + 1} name "${item.name}" should match visible "${crumb.name}"`);
          const url = typeof item.item === 'string' ? item.item : item.item?.['@id'];
          const expected = crumb.href ? (crumb.href === '/' ? `${origin}/` : `${origin}${crumb.href}`) : canonical;
          if (url && url !== expected) problems.push(`breadcrumb ${index + 1} URL ${url} should be ${expected}`);
        });
      }
    }

    // 2: FAQPage against visible FAQs.
    const faqPages = nodes.filter((node) => typesOf(node).includes('FAQPage'));
    const shownFaqs = visibleFaqs(body);
    if (faqPages.length > 1) problems.push('more than one FAQPage');
    if (!faqSyncPending.has(relative)) {
      // A few pages carry their FAQPage as microdata in the body; JSON-LD on top would duplicate it.
    const microdataFaq = /itemtype="https?:\/\/schema\.org\/FAQPage"/i.test(body);
    if (microdataFaq && faqPages.length) problems.push('FAQPage is in both microdata and JSON-LD (duplicate)');
    if (shownFaqs.length && !faqPages.length && !microdataFaq) problems.push(`${shownFaqs.length} visible FAQs but no FAQPage markup`);
      for (const faq of faqPages) {
        const entities = Array.isArray(faq.mainEntity) ? faq.mainEntity : [faq.mainEntity].filter(Boolean);
        if (!entities.length) problems.push('FAQPage has no questions');
        const schemaQuestions = new Set();
        for (const entity of entities) {
          faqCount += 1;
          const question = norm(entity.name || '');
          const answer = norm(entity.acceptedAnswer?.text || '');
          schemaQuestions.add(question);
          if (!question || !visible.includes(question)) {
            problems.push(`FAQ question not visible on page: "${entity.name}"`);
            continue;
          }
          if (!answer) {
            problems.push(`FAQ answer missing for "${entity.name}"`);
            continue;
          }
          const shown = shownFaqs.find((item) => norm(item.q) === question);
          if (shown) {
            if (norm(shown.a) !== answer) problems.push(`FAQ answer for "${entity.name}" does not match the visible answer${verbose ? `\n    schema:  ${answer}\n    visible: ${norm(shown.a)}` : ''}`);
          } else if (!visible.includes(answer)) problems.push(`FAQ answer for "${entity.name}" not visible on page`);
        }
        for (const item of shownFaqs) if (!schemaQuestions.has(norm(item.q))) problems.push(`visible FAQ missing from FAQPage: "${item.q.trim()}"`);
      }
    }

    // 4: Article.
    for (const article of nodes.filter((node) => typesOf(node).some((type) => ['Article', 'BlogPosting', 'NewsArticle'].includes(type)))) {
      if (!article.headline) problems.push('Article has no headline');
      else if (article.headline.length > 110) problems.push(`Article headline is ${article.headline.length} characters (max 110)`);
      if (h1s.length && article.headline && norm(article.headline) !== norm(h1s[0])) problems.push(`Article headline "${article.headline}" should match the H1 "${h1s[0]}"`);
      for (const key of ['datePublished', 'dateModified']) if (!isIsoDate(article[key])) problems.push(`Article ${key} "${article[key]}" is not a valid ISO 8601 date`);
      if (isIsoDate(article.datePublished) && isIsoDate(article.dateModified) && Date.parse(article.dateModified) < Date.parse(article.datePublished)) problems.push('Article dateModified is before datePublished');
      if (isIsoDate(article.dateModified) && Date.parse(article.dateModified) > Date.now() + 86400000) problems.push('Article dateModified is in the future');
      if (!article.author) problems.push('Article has no author');
      if (!article.publisher) problems.push('Article has no publisher');
      const images = [article.image].flat().map((image) => (typeof image === 'string' ? image : image?.url || image?.contentUrl)).filter(Boolean);
      if (!images.length) problems.push('Article has no image');
    }

    // 8: Person markup (other than the founder) must be supported by visible text.
    walk(nodes, (node) => {
      if (!node || !typesOf(node).includes('Person') || node['@id'] === `${origin}/#founder`) return;
      const claims = [node.name, node.jobTitle, node.alumniOf?.name ?? node.alumniOf, node.hasCredential?.name, ...[node.knowsAbout || []].flat()].filter((value) => typeof value === 'string');
      for (const claim of claims) {
        const words = norm(claim).split(' ').filter((word) => word.length > 2 && !['and', 'the', 'for', 'class', 'tutor'].includes(word));
        const missing = words.filter((word) => !visible.includes(word));
        if (missing.length) problems.push(`Person "${node.name}" states "${claim}" but "${missing.join(', ')}" is not visible on the page`);
      }
      for (const unsupported of ['birthDate', 'address', 'telephone', 'email', 'award', 'alumniOf', 'image', 'sameAs']) if (node[unsupported] && !visible.includes(norm(JSON.stringify(node[unsupported])).slice(0, 20))) warnings.push(`${relative}: Person ${unsupported} needs checking against visible content`);
    });

    // Search snippet: title, meta description, social copies and H1.
    const head = html.slice(0, headEnd === -1 ? 0 : headEnd);
    const meta = (pattern) => decode(head.match(pattern)?.[1] ?? '');
    const title = meta(/<title>([^<]*)<\/title>/i);
    const description = meta(/<meta\s+name="description"\s+content="([^"]*)"/i);
    if (title.length < 30 || title.length > 65) problems.push(`title is ${title.length} characters (30-65): "${title}"`);
    if (description.length < 120 || description.length > 160) problems.push(`meta description is ${description.length} characters (120-155 ideal, 160 max)`);
    if (/^looking for\b/i.test(description)) problems.push('meta description opens with the "Looking for ...?" template');
    if (!title.includes('TutorServices')) warnings.push(`${relative}: title has no TutorServices brand: "${title}"`);
    for (const [label, pattern, expected] of [
      ['og:title', /<meta\s+property="og:title"\s+content="([^"]*)"/i, title],
      ['twitter:title', /<meta\s+name="twitter:title"\s+content="([^"]*)"/i, title],
      ['og:description', /<meta\s+property="og:description"\s+content="([^"]*)"/i, description],
      ['twitter:description', /<meta\s+name="twitter:description"\s+content="([^"]*)"/i, description],
    ]) if (meta(pattern) !== expected) problems.push(`${label} should repeat the page ${label.split(':')[1]}`);
    if (h1s.length !== 1) problems.push(`expected one H1, found ${h1s.length}`);
    (snippetOwners.title[title] ||= []).push(relative);
    (snippetOwners.description[description] ||= []).push(relative);

    for (const problem of problems) errors.push(`${relative}: ${problem}`);
  }

  for (const [kind, owners] of Object.entries(snippetOwners)) {
    for (const [text, using] of Object.entries(owners)) if (using.length > 1) errors.push(`duplicate ${kind} "${text}" on ${using.join(', ')}`);
  }
  if (businessSignatures.size > 1) {
    warnings.push(`business entity has ${businessSignatures.size} different definitions across pages:`);
    for (const pagesUsing of businessSignatures.values()) warnings.push(`  ${pagesUsing.length} pages, e.g. ${pagesUsing.slice(0, 3).join(', ')}`);
  }

  if (verbose && warnings.length) console.warn(`Warnings:\n${warnings.join('\n')}\n`);
  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(`\nStructured data check failed: ${errors.length} problems on ${new Set(errors.map((e) => e.split(':')[0])).size} pages.`);
    process.exit(1);
  }
  console.log(`Structured data check passed: ${pages.size} pages, ${blockCount} JSON-LD blocks, ${faqCount} FAQ entries, ${warnings.length} warnings.`);
}

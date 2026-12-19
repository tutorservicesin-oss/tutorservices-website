const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const excludedFiles = new Set(['google4e98645dcf787467.html']);
const excludedDirectories = new Set(['.git', 'node_modules', 'scripts', 'vendor', 'assets', 'api', 'marketing', 'v11', '.github', '.claude']);
// Merged pages (301-redirected in vercel.json) never belong in the sitemap.
const redirectedRoutes = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'seo-redirect-map.json'), 'utf8'))));
// Keep each URL's previous lastmod when a page has no date of its own, so dates only move when content changes.
const previousLastmod = new Map();
if (fs.existsSync(path.join(__dirname, 'sitemap.xml'))) {
  for (const m of fs.readFileSync(path.join(__dirname, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) previousLastmod.set(m[1], m[2]);
}
const mainPages = [
  'index.html',
  'about.html',
  'services.html',
  'home-tuition.html',
  'online-tuition.html',
  'offline-tuition.html',
  'one-to-one-tuition.html',
  'group-tuition.html',
  'academic-coaching.html',
  'computer-courses.html',
  'hobby-classes.html',
  'courses.html',
  'subjects.html',
  'languages.html',
  'classes.html',
  'competitive-exams.html',
  'exam-preparation.html',
  'student-registration.html',
  'tutor-registration.html',
  'contact.html',
  'cities.html',
  'locations.html',
  'blog.html'
];

function getCanonicalUrl(fileName) {
  const html = fs.readFileSync(path.join(projectRoot, fileName), 'utf8');
  const match = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);

  if (!match) {
    throw new Error(`Missing canonical URL in ${fileName}`);
  }

  return match[1];
}

function getPageSettings(fileName) {
  if (fileName === 'index.html') return { changefreq: 'weekly', priority: '1.0' };
  if (fileName === 'blog.html') return { changefreq: 'weekly', priority: '0.9' };
  if (fileName.startsWith('subjects/') || fileName.startsWith('competitive-exams/') || fileName.startsWith('cities/') || ['home-tuition.html', 'online-tuition.html', 'offline-tuition.html', 'one-to-one-tuition.html', 'group-tuition.html', 'academic-coaching.html', 'computer-courses.html', 'hobby-classes.html', 'courses.html', 'subjects.html', 'languages.html', 'classes.html', 'competitive-exams.html', 'exam-preparation.html', 'cities.html', 'locations.html'].includes(fileName)) return { changefreq: 'monthly', priority: '0.9' };
  if (fileName.includes('registration')) return { changefreq: 'monthly', priority: '0.8' };
  if (mainPages.includes(fileName)) return { changefreq: 'monthly', priority: '0.8' };
  return { changefreq: 'monthly', priority: '0.8' };
}

function findHtmlFiles(directory, relativeDirectory = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relativePath = path.join(relativeDirectory, entry.name);
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) return excludedDirectories.has(entry.name) ? [] : findHtmlFiles(absolutePath, relativePath);
    if (!entry.name.endsWith('.html') || excludedFiles.has(entry.name)) return [];
    const route = relativePath.replaceAll('\\', '/');
    if (redirectedRoutes.has(route.replace(/\.html$/, ''))) return [];
    const html = fs.readFileSync(absolutePath, 'utf8');
    if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) return [];
    return [route];
  });
}

const htmlFiles = findHtmlFiles(projectRoot)
  .sort((first, second) => {
    const firstIndex = mainPages.indexOf(first);
    const secondIndex = mainPages.indexOf(second);
    if (firstIndex !== -1 || secondIndex !== -1) {
      if (firstIndex === -1) return 1;
      if (secondIndex === -1) return -1;
      return firstIndex - secondIndex;
    }
    return first.localeCompare(second);
  });

const entries = htmlFiles.map((fileName) => {
  const canonicalUrl = getCanonicalUrl(fileName);
  const html = fs.readFileSync(path.join(projectRoot, fileName), 'utf8');
  // Use the page's own stated modified date (JSON-LD dateModified or article:modified_time), not the file time.
  const stated = html.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})/) || html.match(/article:modified_time"\s+content="(\d{4}-\d{2}-\d{2})/);
  const modifiedDate = stated ? stated[1] : (previousLastmod.get(canonicalUrl) || new Date().toISOString().slice(0, 10));
  const { changefreq, priority } = getPageSettings(fileName);
  return `  <url>\n    <loc>${canonicalUrl}</loc>\n    <lastmod>${modifiedDate}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

fs.writeFileSync(path.join(projectRoot, 'sitemap.xml'), sitemap, 'utf8');
console.log(`Generated sitemap.xml with ${entries.length} URLs.`);

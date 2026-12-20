// Tell IndexNow search engines (Bing, Yandex, Seznam, Naver and others) about the site's pages.
// Free, no account needed. Run from the site folder AFTER changes are live:
//   node scripts/indexnow-submit.js            (submits every URL in sitemap.xml)
//   node scripts/indexnow-submit.js /about /contact   (submits only these paths)
// The key file (<key>.txt) must stay at the site root, or engines will reject the submission.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const host = 'www.tutorservices.in';
const keyFile = fs.readdirSync(root).find((name) => /^[a-f0-9]{32}\.txt$/.test(name));
if (!keyFile) throw new Error('IndexNow key file not found at the site root.');
const key = fs.readFileSync(path.join(root, keyFile), 'utf8').trim();

const args = process.argv.slice(2);
const urlList = args.length
  ? args.map((p) => `https://${host}${p.startsWith('/') ? p : `/${p}`}`)
  : [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

const body = { host, key, keyLocation: `https://${host}/${keyFile}`, urlList };

fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body)
}).then((res) => {
  console.log(`IndexNow answered ${res.status} for ${urlList.length} URLs (200 or 202 means accepted).`);
  if (res.status >= 400) process.exitCode = 1;
}).catch((error) => { console.error(error.message); process.exitCode = 1; });

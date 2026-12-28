// Checks the built site in dist/ against the rules in CLAUDE.md. Part of `npm run check`; run it
// after `npm run build`. scripts/prerender.mjs already checks each page's key text.
// Usage: node scripts/check-dist.mjs [distDir]
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = resolve(process.argv[2] ?? join(root, 'dist'));
const SITE = 'https://swarupsnxt.com';

const failures = [];
const fail = (where, message) => failures.push(`${where}: ${message}`);

if (!existsSync(join(dist, 'sitemap.xml'))) {
  console.error(`check-dist: ${join(dist, 'sitemap.xml')} not found. Run \`npm run build\` first.`);
  process.exit(1);
}

const files = readdirSync(dist, { recursive: true })
  .map((f) => join(dist, f))
  .filter((f) => statSync(f).isFile());
const name = (file) => `/${relative(dist, file).replaceAll('\\', '/')}`;

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attrs = (tag) => Object.fromEntries(
  [...tag.replace(/^<[\w-]+/, '').matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)]
    .map(([, key, a, b]) => [key.toLowerCase(), decode(a ?? b ?? '')]),
);
const tags = (html, tag) => (html.match(new RegExp(`<${tag}\\b(?:"[^"]*"|'[^']*'|[^'">])*>`, 'gi')) ?? []).map(attrs);
const stripScripts = (html) => html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<!--[\s\S]*?-->/g, '');

// Pages: every sitemap URL has a file, and every HTML file is in the sitemap.
const paths = [...readFileSync(join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname);
if (paths.length === 0) fail('/sitemap.xml', 'no URLs listed');
const pages = new Map();
for (const path of paths) {
  const file = join(dist, path, 'index.html');
  if (!existsSync(file)) { fail(path, 'in the sitemap but has no index.html'); continue; }
  const html = stripScripts(readFileSync(file, 'utf8'));
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => decode(id)));
  pages.set(path, { html, ids });
}
for (const file of files.filter((f) => f.endsWith('.html'))) {
  const path = name(file).replace(/index\.html$/, '');
  if (!paths.includes(path)) fail(path, 'HTML file is missing from the sitemap');
}

const checkUrl = (page, value, what) => {
  if (!value || /^(mailto|tel|data|blob):/i.test(value)) return;
  let url;
  try { url = new URL(value, SITE + page); } catch { fail(page, `${what} is not a valid URL: ${value}`); return; }
  if (url.origin !== SITE) return;
  const path = decodeURIComponent(url.pathname);
  const target = pages.get(path);
  if (!target) {
    const file = join(dist, path);
    if (!existsSync(file) || !statSync(file).isFile()) fail(page, `${what} points to a missing page or file: ${value}`);
    return;
  }
  const hash = decodeURIComponent(url.hash.slice(1));
  if (hash && !target.ids.has(hash)) fail(page, `${what} points to a missing #anchor: ${value}`);
};

for (const [path, { html }] of pages) {
  const h1s = tags(html, 'h1').length;
  if (h1s !== 1) fail(path, `expected one <h1>, found ${h1s}`);
  if (!/<title>[^<]+<\/title>/.test(html)) fail(path, 'missing <title>');
  if (!tags(html, 'meta').some((m) => m.name === 'description' && m.content)) fail(path, 'missing meta description');
  const canonical = tags(html, 'link').filter((l) => l.rel === 'canonical').map((l) => l.href);
  if (canonical.length !== 1 || canonical[0] !== SITE + path) fail(path, `wrong canonical URL: ${canonical.join(', ') || 'none'}`);

  for (const img of tags(html, 'img')) {
    for (const attr of ['width', 'height']) if (!/^\d+$/.test(img[attr] ?? '')) fail(path, `<img src="${img.src}"> needs a numeric ${attr}`);
    if (!('alt' in img)) fail(path, `<img src="${img.src}"> has no alt`); // alt="" is fine for decoration
    checkUrl(path, img.src, '<img> src');
  }
  for (const el of [...tags(html, 'img'), ...tags(html, 'source')]) {
    for (const part of (el.srcset ?? '').split(',')) checkUrl(path, part.trim().split(/\s+/)[0], 'srcset');
  }
  for (const a of tags(html, 'a')) checkUrl(path, a.href, 'link');
  for (const l of tags(html, 'link')) checkUrl(path, l.href, '<link>');

  if (tags(html, 'video').length) fail(path, '<video> is not allowed (rule 14)');
  if (tags(html, 'iframe').some((f) => /youtu\.?be/i.test(f.src ?? ''))) fail(path, 'YouTube player must load only after a click (rule 14)');
}

const SECRET_NAMES = /TURNSTILE_SECRET_KEY|SESSION_SECRET|ZOHO_[A-Z_]+|GEMINI_API_KEY|generativelanguage\.googleapis|@google\/genai|\bgemini\b/i;
for (const file of files) {
  const ext = extname(file).toLowerCase();
  if (['.gif', '.mp4', '.webm', '.mov', '.m4v', '.ogv'].includes(ext)) fail(name(file), 'GIF and self-hosted video are not allowed (rule 14)');
  if (['.html', '.js', '.css', '.json', '.txt', '.map'].includes(ext)) {
    const found = readFileSync(file, 'utf8').match(SECRET_NAMES);
    if (found) fail(name(file), `contains "${found[0]}" (rules 5 and 12)`);
  }
}

if (failures.length) {
  console.error(`check-dist: ${failures.length} problem(s)\n${failures.map((f) => `  - ${f}`).join('\n')}`);
  process.exit(1);
}
console.log(`check-dist: OK (${pages.size} pages, ${files.length} files)`);

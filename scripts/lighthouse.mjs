// Mobile Lighthouse scores for rule 13. Not part of `npm run check`: it's slow, and scores vary.
// Serve the full build first: npm run build && npx wrangler@4 pages dev dist
// Usage: npm run lighthouse -- <baseUrl> [/path/ ...] [--out=report.md]
//   No paths = every page in <baseUrl>/sitemap.xml.
// Each page gets one full run plus two performance-only runs; performance figures come from the
// run with the median score. Runs go one at a time, because parallel runs slow each other down.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LIMITS = { performance: 95, accessibility: 96, 'best-practices': 100, seo: 100 };
const RUNS = 3;

const args = process.argv.slice(2);
const out = args.find((a) => a.startsWith('--out='))?.slice(6);
const [base, ...given] = args.filter((a) => !a.startsWith('--'));
if (!base) {
  console.error('Usage: npm run lighthouse -- <baseUrl> [/path/ ...] [--out=report.md]');
  process.exit(1);
}
const origin = new URL(base).origin;
const paths = given.length ? given : [...(await (await fetch(`${origin}/sitemap.xml`)).text())
  .matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
if (!paths.length || paths.some((p) => !/^\/[\w\-/.]*$/.test(p))) throw new Error('No pages, or an invalid path');

const dir = mkdtempSync(join(tmpdir(), 'lh-'));
const run = (path, categories) => {
  const file = join(dir, 'report.json');
  rmSync(file, { force: true });
  // `lighthouse` is on PATH through npx (see package.json). On Windows it can exit with an error
  // while deleting Chrome's temp folder, after a good report, so check the report instead.
  const { stderr } = spawnSync('lighthouse', [
    `${origin}${path}`, '--quiet', '--output=json', `--output-path="${file}"`,
    `--only-categories=${categories.join(',')}`, '--chrome-flags="--headless=new"',
  ], { shell: true, encoding: 'utf8' });
  if (!existsSync(file)) throw new Error(`Lighthouse failed on ${path}\n${stderr}`);
  const report = JSON.parse(readFileSync(file, 'utf8'));
  if (report.runtimeError) throw new Error(`${path}: ${report.runtimeError.message}`);
  return report;
};
const score = (report, category) => Math.round(report.categories[category].score * 100);
const kb = (report, type) => {
  const items = report.audits['network-requests'].details.items.filter((i) => !type || i.resourceType === type);
  return Math.round(items.reduce((sum, i) => sum + (i.transferSize || 0), 0) / 1024);
};

const rows = [];
const notes = [];
let version;
for (const path of paths) {
  const full = run(path, Object.keys(LIMITS));
  version = full.lighthouseVersion;
  const runs = [full];
  while (runs.length < RUNS) runs.push(run(path, ['performance']));
  runs.sort((a, b) => score(a, 'performance') - score(b, 'performance'));
  const mid = runs[Math.floor(RUNS / 2)];
  const scores = Object.fromEntries(Object.keys(LIMITS).map((c) => [c, score(c === 'performance' ? mid : full, c)]));
  const below = Object.keys(LIMITS).filter((c) => scores[c] < LIMITS[c]);
  for (const c of below.filter((c) => c !== 'performance')) {
    const failed = full.categories[c].auditRefs.filter((r) => r.weight > 0 && (full.audits[r.id].score ?? 1) < 1);
    notes.push(`- \`${path}\` ${c}: ${failed.map((r) => full.audits[r.id].title).join('; ')}`);
  }
  const row = [
    `\`${path}\``,
    ...Object.keys(LIMITS).map((c) => (below.includes(c) ? `**${scores[c]}**` : scores[c])),
    runs.map((r) => score(r, 'performance')).join(' / '),
    `${(mid.audits['largest-contentful-paint'].numericValue / 1000).toFixed(2)} s`,
    mid.audits['cumulative-layout-shift'].numericValue.toFixed(3),
    ...['Script', 'Stylesheet', 'Image', 'Font', null].map((t) => kb(mid, t)),
  ];
  rows.push(row);
  console.log(`${below.length ? 'BELOW' : 'ok   '} ${row.join(' | ')}`);
}
rmSync(dir, { recursive: true, force: true });

const table = [
  `Lighthouse ${version}, mobile, ${new Date().toISOString().slice(0, 10)}. Bold = below ${Object.values(LIMITS).join(' / ')}. Sizes are KB transferred.`,
  '',
  '| Page | Perf | A11y | Best practices | SEO | Perf runs | LCP | CLS | JS | CSS | Images | Fonts | Total |',
  `|---|${'---:|'.repeat(12)}`,
  ...rows.map((r) => `| ${r.join(' | ')} |`),
  ...(notes.length ? ['', 'Failed audits:', '', ...notes] : []),
  '',
].join('\n');
if (out) writeFileSync(out, table);
else console.log(`\n${table}`);
if (rows.some((r) => r.some((cell) => String(cell).startsWith('**')))) process.exitCode = 1;

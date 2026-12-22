/* Checks the built pages: unique titles and descriptions within limits, canonical, language pairs, share pictures, links and the sitemap. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : n === 'index.html' ? [join(dir, n)] : []));
const SITE = 'https://cvforge.dawidolko.pl';
const problems = [];
const seen = new Map();
const sitemap = readFileSync('out/sitemap.xml', 'utf8');
const decode = (s) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'");
let count = 0;

for (const file of walk('out')) {
  const path = file.slice(3, -'index.html'.length);
  if (/^\/(render|_not-found|404)\//.test(path)) continue;
  count++;
  const html = readFileSync(file, 'utf8');
  const bad = (text) => problems.push(`${path}: ${text}`);
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  if (!title || title.length >= 60) bad(`title is ${title.length} characters`);
  if (!description || description.length > 155) bad(`description is ${description.length} characters`);
  for (const key of [title, description]) {
    if (seen.has(key)) bad(`repeats ${seen.get(key)}`);
    seen.set(key, path);
  }
  if (!html.includes(`<link rel="canonical" href="${SITE}${path}"`)) bad('canonical');
  for (const lang of ['en', 'pl', 'x-default']) if (!new RegExp(`hrefLang="${lang}"`, 'i').test(html)) bad(`hreflang ${lang}`);
  const image = html.match(/property="og:image" content="([^"]*)"/)?.[1];
  if (!image || !existsSync(join('out', image.replace(SITE, '')))) bad(`share picture ${image}`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1 && !/builder|kreator/.test(path)) bad('not exactly one h1');
  if (!sitemap.includes(`<loc>${SITE}${path}</loc>`)) bad('missing from sitemap');
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) if (!url.startsWith('/_next') && !existsSync(join('out', url))) bad(`broken link ${url}`);
  if (!/builder|kreator/.test(path) && html.replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, ' ').split(/\s+/).length < 120) bad('little text without scripts');
}
console.log(`${count} pages, ${(sitemap.match(/<loc>/g) ?? []).length} sitemap entries`);
if (problems.length) {
  console.error([...new Set(problems)].join('\n'));
  process.exit(1);
}

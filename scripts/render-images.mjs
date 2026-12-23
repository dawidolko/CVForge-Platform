/*
 * Photographs the templates, the example CVs, the share pictures and the app icons
 * from the built site. Run after `npm run build`: npm run images, then build again.
 * PLAYWRIGHT_CORE and CHROME_PATH point to an existing Playwright and headless Chromium.
 */
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const root = 'out';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer((req, res) => {
  let file = join(root, normalize(new URL(req.url, 'http://x').pathname));
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const { list: pages, templates: TEMPLATES, examples: EXAMPLES } = JSON.parse(readFileSync(join(root, 'og-pages.json'), 'utf8'));
const only = process.argv[2];

mkdirSync('public/renders', { recursive: true });
mkdirSync('public/og', { recursive: true });
mkdirSync('public/shots', { recursive: true });
mkdirSync('docs/screenshots', { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
const pictures = {};

async function toWebp(png, width, height) {
  const url = await page.evaluate(async ([data, w, h]) => {
    const img = new Image();
    img.src = data;
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/webp', 0.82);
  }, [`data:image/png;base64,${png.toString('base64')}`, width, height]);
  return Buffer.from(url.split(',')[1], 'base64');
}

async function shoot(query, name) {
  await page.goto(`${base}/render/?${query}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.supb,.a11yp{display:none!important}' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.locator('#render').screenshot();
  pictures[name] = await toWebp(png, 900, 1273);
  writeFileSync(`public/renders/${name}.webp`, pictures[name]);
  writeFileSync(`public/renders/${name}-s.webp`, await toWebp(png, 560, 792));
  if (query.startsWith('template')) writeFileSync(`public/renders/${name}-n.webp`, await toWebp(png, 168, 238));
}

if (only !== 'shots') {
  for (const lang of ['en', 'pl']) {
    for (const id of TEMPLATES) await shoot(`template=${id}&lang=${lang}`, `${id}-${lang}`);
    for (const id of EXAMPLES) await shoot(`example=${id}&lang=${lang}`, `example-${id}-${lang}`);
  }

  /* Share pictures: the page heading beside the real sheet it shows. */
  const face = `@font-face{font-family:U;font-weight:400 700;src:url(data:font/woff2;base64,${readFileSync('public/fonts/instrument-sans.woff2').toString('base64')})}`;
  const mark = readFileSync('public/favicon.svg', 'utf8');
  const card = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const { file, title, sheets } of pages) {
    const img = sheets.slice(0, 2).reverse().map((s, i, all) => `<img src="data:image/webp;base64,${pictures[s].toString('base64')}" style="left:${all.length === 1 ? 700 : i ? 660 : 880}px;top:${all.length === 1 ? 56 : i ? 56 : 116}px">`).join('');
    await card.setContent(`<style>${face}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#eef0f3;color:#15181e;font-family:U}h1{position:absolute;left:64px;top:210px;width:540px;margin:0;font-size:${title.length > 44 ? 52 : 62}px;line-height:1.08;letter-spacing:-.03em;font-weight:660;text-wrap:balance}b{position:absolute;left:64px;top:64px;display:flex;align-items:center;gap:14px;font-size:32px;letter-spacing:-.02em}svg{width:44px;height:44px}p{position:absolute;left:64px;bottom:52px;margin:0;font-size:23px;color:#5b6472}img{position:absolute;width:440px;border-radius:4px;box-shadow:0 0 0 1px #dadee5,0 20px 50px #15181e2e}</style>${img}<b>${mark}CVForge</b><h1>${title}</h1><p>cvforge.dawidolko.pl</p>`);
    await card.evaluate(() => document.fonts.ready);
    await card.screenshot({ path: `public/og/${file}.jpg`, type: 'jpeg', quality: 80 });
  }
}

/* The editor at work, for the home page and the README. */
for (const lang of ['en', 'pl']) {
  const go = async (hash, name, steps, size = [1200, 820], docs) => {
    const p = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1.5, reducedMotion: 'reduce', isMobile: size[0] < 500, hasTouch: size[0] < 500 });
    await p.addInitScript(() => localStorage.setItem('cvforge:theme', 'light'));
    await p.goto(`${base}${lang === 'pl' ? '/pl/kreator/' : '/builder/'}${hash}`, { waitUntil: 'networkidle' });
    await steps(p);
    await p.waitForTimeout(500);
    const png = await p.screenshot();
    const image = await toWebp(png, Math.round(size[0] * 1.3), Math.round(size[1] * 1.3));
    if (docs) writeFileSync(`docs/screenshots/${name}.webp`, image);
    else writeFileSync(`public/shots/${name}-${lang}.webp`, image);
    await p.close();
  };
  const sample = (p) => p.locator('.starts button').nth(2).click();
  await go('', 'editor', async (p) => { await sample(p); await p.locator('#live-sheet [data-owner=x0][data-bullet="1"]').hover(); });
  await go('?template=portrait', 'photo', async (p) => { await p.locator('.photocard').click(); });
  const faulty = async (p) => { await sample(p); await p.locator('#live-sheet [data-path="b:x1:0"]').click(); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.insertText(lang === 'pl' ? 'Odpowiedzialna za obsługę zleceń krajowych i zagranicznych' : 'Responsible for domestic and export orders'); await p.locator('.ed-modes button').nth(1).click(); };
  await go('', 'check', async (p) => { await faulty(p); await p.locator('.find.warn .fhead').first().click(); });
  if (lang === 'en') {
    await go('', 'editor', async (p) => { await sample(p); await p.locator('#live-sheet [data-owner=x0][data-bullet="1"]').hover(); }, [1440, 900], true);
    await go('', 'check', async (p) => { await faulty(p); await p.locator('.find.warn .fhead').first().click(); }, [1440, 900], true);
    await go('?template=portrait', 'photo', async (p) => { await p.locator('.photocard').click(); }, [1440, 900], true);
    await go('', 'phone', async (p) => { await sample(p); }, [390, 844], true);
    for (const [path, name] of [['/', 'home'], ['/templates/', 'templates'], ['/examples/cook/', 'example']]) {
      const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await p.goto(base + path, { waitUntil: 'networkidle' });
      writeFileSync(`docs/screenshots/${name}.webp`, await toWebp(await p.screenshot(), 1440, 900));
      await p.close();
    }
  }
}

/* App icons from the same mark as the favicon. */
const icon = await browser.newPage();
const svg = readFileSync('public/favicon.svg', 'utf8');
for (const [file, size, pad] of [['icon-192', 192, 20], ['icon-512', 512, 54], ['apple-touch-icon', 180, 22], ['icon-maskable-512', 512, 110]]) {
  await icon.setViewportSize({ width: size, height: size });
  await icon.setContent(`<style>body{margin:0;background:#eef0f3}svg{display:block;width:${size - pad * 2}px;height:${size - pad * 2}px;padding:${pad}px}</style>${svg}`);
  await icon.screenshot({ path: `public/${file}.png` });
}

await browser.close();
server.close();
console.log(`rendered ${Object.keys(pictures).length} sheets and ${pages.length} share pictures`);

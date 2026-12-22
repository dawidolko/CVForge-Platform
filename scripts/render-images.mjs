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

const TEMPLATES = ['classic', 'sidebar', 'minimal', 'timeline', 'compact', 'modern', 'gazette', 'ledger', 'monogram', 'foundry'];
const EXAMPLES = ['software-developer', 'student', 'sales-assistant', 'driver', 'nurse', 'accountant', 'electrician', 'warehouse-worker', 'teacher', 'office-worker', 'waiter', 'project-manager'];

mkdirSync('public/renders', { recursive: true });
mkdirSync('public/og', { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 900, height: 1200 } });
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
  pictures[name] = await toWebp(png, 600, 849);
  writeFileSync(`public/renders/${name}.webp`, pictures[name]);
}

for (const lang of ['en', 'pl']) {
  for (const id of TEMPLATES) await shoot(`template=${id}&lang=${lang}`, `${id}-${lang}`);
  for (const id of EXAMPLES) await shoot(`example=${id}&lang=${lang}`, `example-${id}-${lang}`);
}

/* Share pictures: the page heading beside the real sheets it shows. */
const fonts = ['shoulders-latin', 'shoulders-latin-ext', 'archivo-latin', 'archivo-latin-ext']
  .map((f) => `@font-face{font-family:'${f.startsWith('s') ? 'S' : 'A'}';font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(`public/fonts/${f}.woff2`).toString('base64')})${f.endsWith('ext') ? ';unicode-range:U+0100-02BA,U+1E00-1EFF' : ';unicode-range:U+0000-00FF,U+2000-206F'}}`)
  .join('');
const card = await browser.newPage({ viewport: { width: 1200, height: 630 } });
async function og(file, title, sheets) {
  const img = sheets.map((s, i) => `<img src="data:image/webp;base64,${pictures[s].toString('base64')}" style="left:${[760, 900, 640][i]}px;top:${[60, 150, 190][i]}px;transform:rotate(${[-4, 6, -12][i]}deg);z-index:${[3, 2, 1][i]}">`).join('');
  await card.setContent(`<style>${fonts}body{margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(120% 90% at 75% 110%,#8a3006,#2a140a 45%,#141110 75%);color:#fbf5ee}h1{position:absolute;left:64px;top:60px;width:540px;margin:0;font:850 ${title.length > 34 ? 76 : 96}px/0.98 S}p{position:absolute;left:64px;bottom:52px;margin:0;font:700 34px A;color:#ffb347}img{position:absolute;width:330px;box-shadow:0 30px 60px #000a}</style><h1>${title}</h1><p>CVForge</p>${img}`);
  await card.evaluate(() => document.fonts.ready);
  await card.screenshot({ path: `public/og/${file}.jpg`, type: 'jpeg', quality: 80 });
}

const pages = JSON.parse(readFileSync(join(root, 'og-pages.json'), 'utf8'));
for (const { file, title, sheets } of pages) await og(file, title, sheets);

/* App icons from the same mark as the favicon. */
const icon = await browser.newPage();
const svg = readFileSync('public/favicon.svg', 'utf8');
for (const [file, size, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['apple-touch-icon', 180, 0], ['icon-maskable-512', 512, 56]]) {
  await icon.setViewportSize({ width: size, height: size });
  await icon.setContent(`<style>body{margin:0;background:#141110}svg{display:block;width:${size - pad * 2}px;height:${size - pad * 2}px;padding:${pad}px}</style>${svg.replace('rx="8"', 'rx="0"')}`);
  await icon.screenshot({ path: `public/${file}.png` });
}

await browser.close();
server.close();
console.log(`rendered ${Object.keys(pictures).length} sheets and ${pages.length} share pictures`);

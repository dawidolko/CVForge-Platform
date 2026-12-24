/*
 * Photographs the templates, the example CVs, the home page pictures, the share pictures, the README pictures and the app icons
 * from the built site. Run after `npm run build`: npm run images, then build again. `npm run images shots` redraws only the screens.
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
mkdirSync('docs/readme', { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
const pictures = {};
const HIDE = '.supb,.a11yp{display:none!important}';
const WALL = [['sidebar', 'receptionist'], ['gazette', 'teacher'], ['signal', 'graphic-designer'], ['quarter', 'electrician'], ['modern', 'marketing-specialist'], ['portrait', 'cook']];
const face = `@font-face{font-family:U;font-weight:400 800;font-stretch:100% 125%;src:url(data:font/woff2;base64,${readFileSync('public/fonts/ui.woff2').toString('base64')})}`;
const mark = readFileSync('public/favicon.svg', 'utf8');
const light = mark.replace('#fff', '#tick').replace('#0e6b54', '#fff').replace('#tick', '#0e6b54').replace('viewBox="0 0 28 28"', 'viewBox="5 0 28 28"');
const MAT = 'background:linear-gradient(90deg,#ffffff1c 1px,#0000 1px) 0 0/36px 36px,linear-gradient(#ffffff1c 1px,#0000 1px) 0 0/36px 36px,#0e6b54;color:#fff';

async function toWebp(png, width, height, quality = 0.82) {
  const url = await page.evaluate(async ([data, w, h, q]) => {
    const img = new Image();
    img.src = data;
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/webp', q);
  }, [`data:image/png;base64,${png.toString('base64')}`, width, height, quality]);
  return Buffer.from(url.split(',')[1], 'base64');
}

async function shoot(query, name) {
  await page.goto(`${base}/render/?${query}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: HIDE });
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
  const wall = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
  for (const lang of ['en', 'pl']) for (const [id, trade] of WALL) {
    await wall.goto(`${base}/render/?example=${trade}&template=${id}&lang=${lang}`, { waitUntil: 'networkidle' });
    await wall.addStyleTag({ content: HIDE });
    await wall.evaluate(() => document.fonts.ready);
    writeFileSync(`public/renders/wall-${id}-${lang}.webp`, await toWebp(await wall.locator('#render').screenshot(), 1240, 1754, 0.78));
  }
  await wall.close();

  /* Share pictures: the page heading beside the real sheet it shows. */
  const card = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const { file, title, sheets } of pages) {
    const img = sheets.slice(0, 2).reverse().map((s, i, all) => `<img src="data:image/webp;base64,${pictures[s].toString('base64')}" style="left:${all.length === 1 ? 700 : i ? 660 : 880}px;top:${all.length === 1 ? 56 : i ? 56 : 116}px">`).join('');
    await card.setContent(`<style>${face}body{margin:0;width:1200px;height:630px;overflow:hidden;${MAT};font-family:U}h1{position:absolute;left:64px;top:210px;width:540px;margin:0;font-size:${title.length > 44 ? 46 : 56}px;line-height:1.08;letter-spacing:-.035em;font-weight:770;font-stretch:116%;text-wrap:balance}b{position:absolute;left:64px;top:64px;display:flex;align-items:center;gap:14px;font-size:32px;font-weight:770;font-stretch:112%;letter-spacing:-.03em}svg{width:44px;height:44px}p{position:absolute;left:64px;bottom:52px;margin:0;font-size:23px;color:#d3e6df}img{position:absolute;width:440px;box-shadow:0 3px 8px #0003,0 24px 48px #0004}</style>${img}<b>${light}CVForge</b><h1>${title}</h1><p>cvforge.dawidolko.pl</p>`);
    await card.evaluate(() => document.fonts.ready);
    await card.screenshot({ path: `public/og/${file}.jpg`, type: 'jpeg', quality: 80 });
  }
}

/* The editor at work, for the home page and the README. Phone pictures are taken at the size they are shown at. */
const steps = {
  editor: async (p) => { await p.locator('.starts button').nth(2).click(); if (p.viewportSize().width < 500) await p.locator('.ed-bar button').first().click(); else await p.locator('#live-sheet [data-path="b:x0:1"]').click(); },
  photo: async (p) => { await p.locator('.starts button').nth(2).click(); await p.evaluate(() => document.querySelector('.photocard').click()); },
  check: async (p, lang) => {
    await p.locator('.starts button').nth(2).click();
    await p.locator('#live-sheet [data-path="b:x1:0"]').click();
    await p.keyboard.press('ControlOrMeta+a');
    await p.keyboard.insertText(lang === 'pl' ? 'Odpowiedzialna za obsługę zleceń krajowych i zagranicznych' : 'Responsible for domestic and export orders');
    await p.locator('.ed-modes button').nth(1).click();
    await p.locator('.find.warn .fhead').first().click();
    await p.waitForTimeout(700);
    await p.evaluate(() => {
      const up = (el, by) => { let box = el; while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement; box?.scrollBy({ top: el.getBoundingClientRect().top - by, behavior: 'instant' }); };
      const finding = document.querySelector('.find:has([aria-expanded=true])');
      const line = innerWidth < 500 ? innerHeight * 0.42 : 190;
      up(finding, line);
      if (innerWidth > 500) up(document.querySelector('#live-sheet [data-path="b:x1:0"]'), 250);
    });
  },
};
async function screen(path, size, run, lang = 'en', dense = 2) {
  const small = size[0] < 500;
  const p = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: dense, reducedMotion: 'reduce', isMobile: small, hasTouch: small });
  await p.addInitScript(() => localStorage.setItem('cvforge:theme', 'light'));
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: HIDE });
  if (run) await run(p, lang);
  await p.waitForTimeout(500);
  return p;
}
const middle = async (p, w, h) => { const b = await p.locator('.dlg').boundingBox(); return { x: Math.round(b.x + b.width / 2 - w / 2), y: Math.round(b.y + b.height / 2 - h / 2), width: w, height: h }; };
for (const lang of ['en', 'pl']) {
  const path = lang === 'pl' ? '/pl/kreator/' : '/builder/';
  for (const [name, clip, out] of [['editor', () => undefined, [2016, 1170]], ['photo', (p) => middle(p, 726, 572), [1320, 1040]], ['check', () => ({ x: 0, y: 60, width: 660, height: 520 }), [1320, 1040]]]) {
    const p = await screen(path, name === 'check' ? [1010, 640] : name === 'editor' ? [1344, 780] : [1344, 860], steps[name], lang);
    writeFileSync(`public/shots/${name}-${lang}.webp`, await toWebp(await p.screenshot({ clip: await clip(p) }), ...out));
    await p.close();
    const q = await screen(path, [390, 600], steps[name], lang);
    writeFileSync(`public/shots/${name}-${lang}-phone.webp`, await toWebp(await q.screenshot(), 780, 1200));
    await q.close();
  }
}
for (const [path, name, size, run] of [['/builder/', 'editor', [1440, 900], steps.editor], ['/builder/', 'check', [1440, 900], steps.check], ['/builder/', 'photo', [1440, 900], steps.photo], ['/builder/', 'phone', [390, 844], steps.editor], ['/', 'home', [1440, 900]], ['/templates/', 'templates', [1440, 900]], ['/examples/cook/', 'example', [1440, 900]]]) {
  const p = await screen(path, size, run, 'en', 1.5);
  writeFileSync(`docs/screenshots/${name}.webp`, await toWebp(await p.screenshot(), Math.round(size[0] * 1.3), Math.round(size[1] * 1.3)));
  await p.close();
}
for (const [name, size] of [['desktop', [1440, 900]], ['mobile', [390, 844]]]) {
  const p = await screen('/', size, null, 'en', 1.5);
  writeFileSync(`docs/readme/${name}.webp`, await toWebp(await p.screenshot(), ...(name === 'desktop' ? size : [520, 1125])));
  await p.close();
}
{
  const p = await browser.newPage({ viewport: { width: 1600, height: 500 } });
  const shot = readFileSync('public/shots/editor-en.webp').toString('base64');
  await p.setContent(`<style>${face}body{margin:0;width:1600px;height:500px;overflow:hidden;${MAT};font-family:U}b{position:absolute;left:80px;top:128px;display:flex;align-items:center;gap:20px;font-size:76px;font-weight:780;font-stretch:118%;letter-spacing:-.04em}svg{width:68px;height:68px}p{position:absolute;left:80px;top:236px;width:520px;margin:0;font-size:29px;line-height:1.35;color:#d3e6df;text-wrap:balance}img{position:absolute;left:720px;top:64px;width:1040px;box-shadow:0 3px 8px #0003,0 24px 48px #0005}</style><b>${light}CVForge</b><p>Write your CV on the finished page, check it against written rules and print it, all in your browser.</p><img src="data:image/webp;base64,${shot}">`);
  await p.evaluate(() => document.fonts.ready);
  writeFileSync('docs/readme/banner.webp', await toWebp(await p.screenshot(), 1600, 500, 0.86));
  await p.close();
}

/* App icons from the same mark as the favicon. */
const icon = await browser.newPage();
for (const [file, size, pad] of [['icon-192', 192, 20], ['icon-512', 512, 54], ['apple-touch-icon', 180, 22], ['icon-maskable-512', 512, 110]]) {
  await icon.setViewportSize({ width: size, height: size });
  await icon.setContent(`<style>body{margin:0;background:#fff}svg{display:block;width:${size - pad * 2}px;height:${size - pad * 2}px;padding:${pad}px}</style>${mark}`);
  await icon.screenshot({ path: `public/${file}.png` });
}

await browser.close();
server.close();
console.log(`rendered ${Object.keys(pictures).length} sheets and ${pages.length} share pictures`);

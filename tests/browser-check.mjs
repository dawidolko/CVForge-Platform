/* Walks through the exported site in a headless browser, including axe-core checks and loading metrics.
   Serves out/ on a free local port and uses installed playwright-core, axe-core and Chrome by default;
   BASE, PLAYWRIGHT_CORE, AXE and CHROME_PATH override them.
   toEnd: The End key only scrolls on a Mac.
   The picture of a CV is drawn with a font of this site, because system fonts differ and change what the
   text reader sees. */
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
  '.gz': 'application/gzip',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

async function serveOut() {
  const root = resolve('out');
  if (!existsSync(root)) throw new Error('Missing out/ directory; run npm run build first.');
  const notFound = join(root, '404.html');
  const server = createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (pathname.includes('\0')) {
      res.writeHead(400).end();
      return;
    }
    let file = resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (existsSync(file) && statSync(file).isFile()) {
      const body = readFileSync(file);
      res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream', 'content-length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }
    if (existsSync(notFound) && statSync(notFound).isFile()) {
      const body = readFileSync(notFound);
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8', 'content-length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }
    res.writeHead(404).end();
  });
  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', ok);
  });
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}

const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const started = process.env.BASE ? null : await serveOut();
const base = (process.env.BASE || started.base).replace(/\/$/, '');
const dir = mkdtempSync(join(tmpdir(), 'cvforge-'));
let browser;
const problems = [];
let failed = 0;
const step = async (name, run) => { try { await run(); console.log('ok  ', name); } catch (e) { failed++; console.log('FAIL', name, '\n    ', String(e.message).split('\n').slice(0, 7).join(' ')); } };
async function open(path, width = 1440, height = 900, theme = 'light') {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height }, hasTouch: width < 800, isMobile: width < 800, acceptDownloads: true, reducedMotion: 'reduce' });
  await context.addInitScript((t) => { localStorage.setItem('cvforge:theme', t); window.print = () => { window.printed = document.querySelector('#print-root')?.textContent; setTimeout(() => dispatchEvent(new Event('afterprint')), 50); }; }, theme);
  const page = await context.newPage();
  page.on('console', (m) => m.type() === 'error' && problems.push(`${path}: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`${path}: ${e}`));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return page;
}
const at = (p, path) => p.locator(`#live-sheet [data-path="${path}"]`);
const toEnd = async (p) => { await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('ArrowRight'); };
const doc = (p) => p.evaluate(async () => { await new Promise((r) => setTimeout(r, 900)); const l = JSON.parse(localStorage.getItem('cvforge:library')); return l.docs.find((d) => d.id === l.activeId); });
const entry = (d, id) => d.resume.sections.flatMap((s) => s.entries).find((e) => e.id === id);
async function dragTo(p, from, to, dy = -3) {
  await from.hover();
  const grip = await p.locator('.obar .grip').boundingBox();
  await p.mouse.move(grip.x + 12, grip.y + grip.height / 2);
  await p.mouse.down();
  const b = await to.boundingBox();
  await p.mouse.move(b.x + 60, b.y + dy, { steps: 8 });
  await p.waitForSelector('.oline');
  await p.mouse.up();
}

try {
browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const p = await open('/pl/kreator/');
await p.locator('.starts button').nth(2).click();
await step('typing on the sheet reaches the form', async () => { await at(p, 'c:jobTitle').click(); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type('Kierowniczka transportu'); await p.locator('.ed-left .row.first').nth(1).click(); assert.equal(await p.getByLabel('Stanowisko', { exact: true }).first().inputValue(), 'Kierowniczka transportu'); });
await step('typing in the form reaches the sheet', async () => { await p.locator('.ed-left').getByLabel('Miejscowość').fill('Krosno'); assert.equal(await at(p, 'c:location').innerText(), 'Krosno'); });
await step('undo and redo', async () => { await p.keyboard.press('ControlOrMeta+z'); assert.equal(await at(p, 'c:location').innerText(), 'Rzeszów'); await p.keyboard.press('ControlOrMeta+Shift+z'); assert.equal(await at(p, 'c:location').innerText(), 'Krosno'); });
await step('Enter splits a point, Backspace joins it', async () => { await at(p, 'b:x1:0').click(); await toEnd(p); await p.keyboard.press('Enter'); await p.keyboard.type('Nowy punkt'); assert.match(entry(await doc(p), 'x1').text, /tygodniowo\nNowy punkt\n/); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace'); assert.equal(entry(await doc(p), 'x1').text.split('\n').length, 2); });
await step('bold is stored', async () => { await at(p, 'b:x0:0').click(); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('ControlOrMeta+b'); assert.match(entry(await doc(p), 'x0').text, /^\*\*Planuję/); await p.keyboard.press('ControlOrMeta+z'); });
await step('link through the dialog and a paragraph as a list', async () => { await at(p, 's:sum:text').click(); await p.keyboard.press('ControlOrMeta+a'); await p.locator('.ed-right').getByRole('button', { name: 'Lista punktów' }).click(); assert.match((await doc(p)).resume.sections.find((s) => s.id === 'sum').text, /^• .*\n• /); await p.keyboard.press('ControlOrMeta+z'); await at(p, 'b:x1:1').click(); await p.keyboard.press('ControlOrMeta+a'); await p.locator('.ed-right').getByRole('button', { name: 'Link', exact: true }).click(); await p.locator('.dlg input').fill('example.com/oferta'); await p.locator('.dlg .primary').click(); assert.match((await doc(p)).resume.sections.flatMap((s) => s.entries).find((e) => e.id === 'x1').text, /\]\(https:\/\/example\.com\/oferta\)/); });
await step('drag a point into another job', async () => { await dragTo(p, at(p, 'b:x0:2'), at(p, 'b:x1:0')); assert.match(entry(await doc(p), 'x1').text, /^Wdrożyłam/); });
await step('drag an entry', async () => { await dragTo(p, at(p, 'e:x1:title'), at(p, 'e:x0:title')); assert.equal((await doc(p)).resume.sections.find((s) => s.kind === 'experience').entries[0].id, 'x1'); });
await step('drag a section', async () => { await dragTo(p, at(p, 's:edu:title'), at(p, 's:sum:title')); assert.equal((await doc(p)).resume.sections[0].id, 'edu'); });
await step('drag a skill', async () => { await dragTo(p, at(p, 'e:s5:title'), at(p, 'e:s0:title'), 4); assert.notEqual((await doc(p)).resume.sections.find((s) => s.id === 'ski').entries[5].id, 's5'); });
await step('drag a contact item', async () => { await dragTo(p, p.locator('#live-sheet [data-contact=location]'), p.locator('#live-sheet [data-contact=email]'), 4); assert.notDeepEqual((await doc(p)).resume.contact.order.slice(0, 2), ['email', 'phone']); });
await step('move a section into the side column', async () => { await p.mouse.click(700, 60); await p.locator('.ed-right .tpl').nth(12).click(); await dragTo(p, at(p, 's:edu:title'), at(p, 's:ski:title')); assert.equal((await doc(p)).resume.sections.find((s) => s.id === 'edu').col, 'side'); });
await step('keyboard move', async () => { await at(p, 'b:x0:1').click(); await p.keyboard.press('Alt+ArrowUp'); assert.match(entry(await doc(p), 'x0').text, /^Skróciłam/); });
await step('photo: file, crop, no metadata', async () => { await p.locator('.formhead .btn').first().click(); await p.locator('.photocard').click(); await p.locator('.dlg input[type=file]').setInputFiles('public/portraits/c.jpg'); await p.waitForTimeout(500); await p.locator('.dlg footer .primary').click(); const ph = (await doc(p)).resume.photo; assert.match(ph.src, /^data:image\/jpeg/); assert.ok(!Buffer.from(ph.src.split(',')[1], 'base64').includes('Exif')); });
await step('select control by keyboard', async () => { await p.locator('.ed-right [role=tab]').nth(2).click().catch(async () => { await p.locator('.ed-desk').click({ position: { x: 5, y: 5 } }); await p.locator('.ed-right [role=tab]').nth(2).click(); }); await p.locator('.ed-right [role=combobox]').first().focus(); for (const k of ['ArrowDown', 'End', 'Enter']) await p.keyboard.press(k); const font = (await doc(p)).settings.font; assert.equal(font, 'crimson', font); });
await step('before and after, ready photo look, suggested point', async () => {
  const q = await open('/pl/kreator/');
  await q.locator('.starts button').nth(2).click();
  await q.locator('.ed-menu').click(); await q.getByRole('menuitem', { name: 'Wersje' }).click(); await q.locator('.dlg form .primary').click(); await q.keyboard.press('Escape');
  await q.locator('.photocard').click(); await q.locator('.tones button').nth(6).click(); await q.locator('.dlg footer .primary').click();
  assert.equal((await doc(q)).resume.photo.saturation, 0);
  await q.locator('.toc .name', { hasText: 'Doświadczenie' }).click(); await q.getByRole('button', { name: 'Pokaż propozycje' }).click(); await q.locator('.ideas button').first().click(); await q.locator('.dlg footer .primary').click();
  assert.match((await doc(q)).resume.sections.find((s) => s.kind === 'experience').entries[0].text, /\[/);
  await q.locator('.ed-tools').getByRole('button', { name: 'Przed i po' }).click();
  await q.locator('.cmp input').focus(); await q.keyboard.press('Home'); assert.equal(await q.locator('.cmp input').inputValue(), '0');
  assert.equal(await q.locator('.cmp .cv').count(), 2);
  await q.context().close();
});
await step('exports', async () => { for (const [label, test] of [['DOCX', (b) => b.subarray(0, 2).toString() === 'PK'], ['TXT', (b) => b.toString().includes('DOŚWIADCZENIE')], ['PNG', (b) => b.length > 40000], ['JSON', (b) => JSON.parse(b).resume.sections.length > 4]]) { if (!(await p.locator('.exlist').count())) await p.locator('.ed-export').click(); await p.waitForTimeout(400); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.exlist button', { hasText: label }).first().click()]); const f = join(dir, d.suggestedFilename()); await d.saveAs(f); assert.ok(test(readFileSync(f)), label); } });
await step('print sheet', async () => { await p.locator('.exmain').click(); await p.waitForFunction(() => window.printed); assert.match(await p.evaluate(() => window.printed), /Krosno/); });
await step('real PDF with text and links', async () => { const q = await open('/pl/kreator/'); await q.locator('.starts button').nth(2).click(); await q.evaluate(() => { window.print = () => {}; }); await q.locator('.ed-export').click(); await q.locator('.exmain').click(); await q.waitForTimeout(900); const pdf = await q.pdf({ preferCSSPageSize: true, printBackground: true }); writeFileSync(join(dir, 'cv.pdf'), pdf); assert.equal((pdf.toString('latin1').match(/\/Type \/Page\b/g) ?? []).length, 1); assert.match(pdf.toString('latin1'), /mailto:/); await q.close(); });
await step('import the PDF back', async () => { await p.locator('input[type=file][accept*=".pdf"]').setInputFiles(join(dir, 'cv.pdf')); await p.waitForTimeout(2500); const d = await doc(p); assert.equal(d.resume.contact.fullName, 'Alicja Wrzosek'); assert.equal(d.resume.sections.find((s) => s.kind === 'experience')?.entries.length, 2); assert.equal(d.settings.template, 'own'); });
await step('an imported CV looks like its file, and comes back to that look', async () => {
  const q = await open('/render/?template=sidebar&lang=pl');
  const file = join(dir, 'sidebar.pdf');
  writeFileSync(file, await q.pdf({ format: 'A4', printBackground: true, pageRanges: '1' }));
  await q.close();
  await p.locator('input[type=file][accept*=".pdf"]').setInputFiles(file);
  await p.waitForTimeout(3000);
  const { settings, resume } = await doc(p);
  assert.equal(settings.template, 'own');
  assert.equal(settings.own.layout, 'left');
  assert.equal(settings.own.sideFill, '#17414a');
  assert.equal(settings.font, 'instrument');
  assert.ok(settings.own.photoRound);
  assert.match(resume.photo.src, /^data:image\/jpeg/);
  assert.equal(resume.sections.find((s) => s.kind === 'skills').col, 'side');
  assert.equal(await p.locator('#live-sheet .cv').evaluate((e) => Math.round(e.offsetHeight / (e.offsetWidth * Math.SQRT2))), 1);
  await p.locator('.ed-desk').click({ position: { x: 5, y: 5 } });
  await p.locator('.ed-right [role=tab]').first().click();
  await p.locator('.ed-right .tpl').nth(3).click();
  assert.notEqual((await doc(p)).settings.template, 'own');
  await p.locator('.ed-right .tpl').first().click();
  assert.equal((await doc(p)).settings.font, 'instrument');
  assert.equal((await doc(p)).settings.template, 'own');
});
await step('a CV saved as a picture is read into sections', async () => {
  const c = await open('/pl/sprawdz-cv/', 390, 844);
  const desk = await browser.newContext({ viewport: { width: 794, height: 1122 }, deviceScaleFactor: 2 });
  const image = await desk.newPage();
  const font = readFileSync('public/fonts/inter.woff2').toString('base64');
  await image.setContent(`<style>@font-face{font-family:Sheet;font-weight:100 900;src:url(data:font/woff2;base64,${font})}*{margin:0;box-sizing:border-box}body{width:794px;height:1122px;font:15px/24px Sheet;display:grid;grid-template-columns:300px 1fr;background:#fff}aside{background:#d8d2bd;padding:40px 24px}main{padding:40px 30px}h1{font-size:40px;line-height:48px}h2{font-size:20px;margin:18px 0 8px}ul{padding-left:18px}</style><aside><p>alicja@example.com</p><p>+48 600 100 200</p><p>35-001 Rzeszów</p><h2>WYKSZTAŁCENIE</h2><p>POLITECHNIKA PRZYKŁADOWA</p><ul><li>Logistyka, licencjat<br>(10.2019-07.2022)</li></ul><h2>UMIEJĘTNOŚCI</h2><ul><li>planowanie tras</li><li>obsługa kasy</li><li>praca w zespole</li></ul></aside><main><h1>Alicja Wrzosek</h1><h2>O MNIE</h2><p>Planuję trasy dostaw i lubię porządek w papierach.</p><h2>DOŚWIADCZENIE ZAWODOWE</h2><p>Dyspozytorka transportu</p><p>Zielona Dolina, Rzeszów</p><p>(11.2023 - nadal)</p><br><p>Recepcjonistka</p><p>Klub Sosna, Tarnobrzeg</p><p>(05.2021 - 09.2023)</p></main>`);
  await image.evaluate(() => document.fonts.ready);
  const shot = (await image.screenshot({ type: 'jpeg', quality: 92 })).toString('base64');
  await image.setContent(`<style>@page{size:A4;margin:0}*{margin:0}img{display:block;width:210mm;height:296mm}</style><img src="data:image/jpeg;base64,${shot}">`);
  const file = join(dir, 'picture.pdf');
  writeFileSync(file, await image.pdf({ preferCSSPageSize: true, printBackground: true }));
  await desk.close();
  await c.locator('.checkbox input[type=file]').setInputFiles(file);
  await c.locator('.scanned').waitFor({ timeout: 60000 });
  await c.locator('.reshead .primary').click();
  await c.waitForURL(/kreator/);
  await c.waitForTimeout(1500);
  const { resume, settings } = await doc(c);
  assert.equal(resume.contact.fullName, 'Alicja Wrzosek');
  assert.equal(resume.contact.email, 'alicja@example.com');
  assert.deepEqual(resume.sections.find((s) => s.kind === 'experience').entries.map((e) => e.from), ['11.2023', '05.2021']);
  assert.equal(resume.sections.find((s) => s.kind === 'skills').entries.length, 3);
  assert.equal(settings.template, 'own');
  assert.match(settings.own.sideFill, /^#d[789]d[123]b[bcde]$/);
  await c.context().close();
});
await step('check finds, corrects and undoes', async () => { await at(p, 'b:' + (await doc(p)).resume.sections.find((s) => s.kind === 'experience').entries[0].id + ':0').click(); await toEnd(p); await p.keyboard.type(' na na codzień'); await p.locator('.ed-modes button').nth(1).click(); const f = p.locator('.find', { hasText: 'na codzień' }).first(); await f.locator('.fhead').click(); await f.locator('.primary').click(); assert.match(JSON.stringify((await doc(p)).resume), /na co dzień/); });
await step('advert match', async () => { await p.locator('.check-panel [role=tab]').nth(1).click(); await p.locator('.check-panel textarea').fill('Wymagania:\n- doświadczenie w planowaniu tras\n- znajomość SAP EWM\n- prawo jazdy kat. C\nMile widziane:\n- język niemiecki'); await p.waitForTimeout(300); assert.equal(await p.locator('.needs li').count(), 4); assert.ok((await p.locator('.needs li.proven').count()) >= 2); assert.equal(await p.locator('.needs li.missing').count(), 1); });
await step('letter', async () => { await p.locator('.ed-modes button').nth(2).click(); await p.locator('.ed-left .primary').click(); await p.waitForTimeout(400); assert.match(await p.locator('#live-sheet').innerText(), /Szanowni Państwo/); });
await step('letter: typing on the sheet reaches the form and the DOCX', async () => { await p.locator('#live-sheet [data-letter=company]').click(); await p.keyboard.type('Zielona Dolina'); assert.equal((await doc(p)).letter.company, 'Zielona Dolina'); assert.equal(await p.locator('.ed-left').getByLabel('Firma').inputValue(), 'Zielona Dolina'); await p.locator('.ed-export').click(); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.exlist button', { hasText: 'DOCX' }).first().click()]); assert.match(d.suggestedFilename(), /list/); });
await p.context().close();

const m = await open('/builder/', 390, 844);
await m.locator('.starts button').nth(2).click();
await step('phone: tap, move, sheet, accessibility from the menu', async () => {
  await at(m, 'b:x0:1').tap();
  await m.locator('.obar button').nth(1).tap();
  assert.match(entry(await doc(m), 'x0').text, /^Cut average/);
  await m.locator('.ed-bar button').nth(1).tap();
  await m.locator('.ed-right .tpl').nth(4).tap();
  assert.equal((await doc(m)).settings.template, 'modern');
  await m.locator('.ed-grab button').first().tap();
  assert.ok((await m.locator('.ed-right').boundingBox()).height > 700);
  await m.locator('.ed-grab button').last().tap();
  await m.getByRole('button', { name: 'Full screen' }).tap();
  assert.equal(await m.locator('.ed-top').isVisible(), false);
  await m.getByRole('button', { name: 'Leave full screen' }).tap();
  await m.locator('.ed-menu').tap();
  await m.getByRole('menuitem', { name: 'Accessibility' }).tap();
  await m.locator('#a11yp-panel').waitFor({ state: 'visible', timeout: 4000 });
});
await step('versions and one-page fit', async () => {
  await m.reload({ waitUntil: 'networkidle' });
  await m.locator('.ed-menu').tap(); await m.getByRole('menuitem', { name: 'Versions' }).tap();
  await m.locator('.dlg input').fill('Sent'); await m.locator('.dlg form .primary').tap();
  assert.equal((await doc(m)).versions[0].name, 'Sent');
  await m.locator('.dlg header .btn').tap();
  await m.locator('.ed-bar button').nth(1).tap(); await m.locator('.ed-right [role=tab]').nth(2).tap();
  await m.locator('.ed-right .slider .input').first().fill('13'); await m.keyboard.press('Enter'); await m.locator('.ed-right .slider .input').nth(1).fill('1,8'); await m.keyboard.press('Enter');
  await m.locator('.ed-right .slider .input').nth(3).fill('28'); await m.keyboard.press('Enter');
  await m.waitForTimeout(400);
  assert.match(await m.locator('.ed-zoom').innerText(), /Pages: 2/);
  await m.locator('.ed-right button', { hasText: 'Fit on one page' }).tap();
  await m.waitForFunction(() => /Pages: 1/.test(document.querySelector('.ed-zoom').innerText), null, { timeout: 8000 });
});
await m.context().close();

const c = await open('/pl/sprawdz-cv/', 390, 844);
await step('checker page reads a PDF', async () => { await c.locator('input[type=file]').setInputFiles(join(dir, 'cv.pdf')); await c.waitForSelector('.result'); assert.ok((await c.locator('.result details').count()) === 5); await c.locator('.reshead .primary').click(); await c.waitForSelector('.check-panel', { state: 'attached' }); });
await c.context().close();

const h = await open('/pl/', 1440, 900);
await step('menus open, close with Escape and hold every example', async () => { await h.locator('#nav-examples').click(); assert.equal(await h.locator('#menu-examples li a').count(), 24); await h.keyboard.press('Escape'); assert.equal(await h.locator('#menu-examples').isVisible(), false); assert.equal(await h.evaluate(() => document.activeElement.id), 'nav-examples'); await h.locator('#nav-templates').click(); assert.ok(await h.locator('#menu-templates img').first().isVisible()); await h.keyboard.press('Escape'); });
await step('the sheet of the home page is editable and carries over to the editor', async () => {
  await h.locator('.hpicks label').nth(1).click(); await h.locator('.hcolours label').nth(1).click();
  await h.locator('.livesheet').hover();
  await h.locator('.livesheet [data-path="c:fullName"]').click(); await h.keyboard.press('ControlOrMeta+a'); await h.keyboard.type('Ewa Lis');
  await h.locator('.ctas a').click(); await h.waitForSelector('#live-sheet');
  const d = await doc(h);
  assert.deepEqual([d.settings.template, d.settings.accent, d.resume.contact.fullName], ['modern', '#1f3a5f', 'Ewa Lis']);
});
await step('a CV file opened on the home page joins the saved ones', async () => {
  await h.goto(`${base}/pl/`, { waitUntil: 'networkidle' });
  await h.locator('.hero input[type=file]').setInputFiles(join(dir, 'cv.pdf'));
  await h.waitForSelector('#live-sheet');
  assert.equal((await doc(h)).resume.contact.fullName, 'Alicja Wrzosek');
  assert.equal(await h.evaluate(() => JSON.parse(localStorage.getItem('cvforge:library')).docs.length), 2);
});
await step('an empty sheet replaces the sample of the first visit', async () => {
  await h.evaluate(() => localStorage.removeItem('cvforge:library'));
  const e = await open('/pl/kreator/'); await e.locator('.starts button').first().click();
  const d = await doc(e);
  assert.equal(d.resume.contact.fullName, ''); assert.equal(await e.evaluate(() => JSON.parse(localStorage.getItem('cvforge:library')).docs.length), 1);
  await e.context().close();
});
await h.context().close();
const n = await open('/pl/', 390, 844);
await step('phone: open accessibility panel hides the support button', async () => { assert.equal(await n.locator('.supb').isVisible(), true); await n.locator('.a11yp__toggle').tap(); await n.waitForTimeout(300); assert.equal(await n.evaluate(() => getComputedStyle(document.querySelector('.supb')).visibility), 'hidden'); await n.locator('.a11yp__toggle').tap(); await n.waitForTimeout(300); assert.equal(await n.locator('.supb').isVisible(), true); });
await step('phone: menu lists examples by field', async () => { await n.locator('.navtoggle').tap(); await n.locator('.navsheet summary').nth(1).tap(); assert.equal(await n.locator('.navsheet details').nth(1).locator('div').count(), 5); });
await n.context().close();

const axe = readFileSync(process.env.AXE || 'node_modules/axe-core/axe.min.js', 'utf8');
const pages = ['/', '/pl/', '/pl/szablony/', '/templates/passport/', '/pl/przyklady-cv/kucharz/', '/pl/poradniki/cv-ze-zdjeciem/', '/pl/sprawdz-cv/', '/pl/kreator/'];
for (const width of [320, 360, 390, 768, 1024, 1440]) await step(`no sideways scroll at ${width}`, async () => { for (const path of pages) { const q = await open(path, width, 800); const over = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth); await q.context().close(); assert.ok(over <= 0, `${path} ${over}`); } });
for (const theme of ['light', 'dark']) for (const path of pages) await step(`axe ${theme} ${path}`, async () => {
  const q = await open(path, path.length % 2 ? 1280 : 390, 900, theme);
  if (path.includes('kreator')) { await q.locator('.starts button').nth(2).click(); await q.waitForTimeout(300); }
  if (path === '/pl/kreator/' && theme === 'dark') { await q.locator('.ed-bar button').nth(3).click(); await q.waitForTimeout(300); }
  await q.evaluate(axe);
  const bad = await q.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => `${v.id} x${v.nodes.length} ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ''}`));
  await q.context().close();
  assert.equal(bad.join(' | '), '');
});
await step('content pages stay light and quick', async () => {
  for (const path of ['/pl/', '/pl/poradniki/cv-ze-zdjeciem/', '/examples/cook/']) {
    const q = await open('/pl/sprawdz-cv/', 390, 844);
    const cdp = await q.context().newCDPSession(q);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let script = 0;
    q.on('response', async (r) => { if (/\.js(\?|$)/.test(r.url())) { const b = await r.body().catch(() => ''); script += b.length; if (b.includes('ed-stage')) script += 1e9; } });
    await q.goto(base + path, { waitUntil: 'load' });
    await q.waitForTimeout(1500);
    const [lcp, cls] = await q.evaluate(() => new Promise((ok) => { let l = 0; let c = 0; new PerformanceObserver((x) => { l = x.getEntries().at(-1).startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((x) => { for (const e of x.getEntries()) if (!e.hadRecentInput) c += e.value; }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => ok([Math.round(l), c]), 300); }));
    console.log(`     ${path} LCP ${lcp} ms, CLS ${cls.toFixed(3)}, scripts ${Math.round(script / 1024)} kB unpacked`);
    await q.context().close();
    assert.ok(script < 1e9, 'editor code on a content page');
    assert.ok(cls < 0.02, `CLS ${cls}`);
  }
});
} finally {
  if (browser) await browser.close();
  if (started) {
    started.server.closeAllConnections?.();
    await new Promise((ok) => started.server.close(ok));
  }
}
console.log(problems.length ? `console:\n${[...new Set(problems)].slice(0, 8).join('\n')}` : 'no console errors', '\nfailed', failed);
process.exit(failed ? 1 : 0);

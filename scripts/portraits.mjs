/* Draws the four made-up portraits used in samples as SVG and saves them as small JPEGs. Needs PLAYWRIGHT_CORE and CHROME_PATH. */
import { writeFileSync } from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT_CORE);
const people = {
  a: { skin: ['#efc4a6', '#d99e7c'], hair: '#3b2720', top: '#2f4f5f', bg: ['#dfe5e8', '#b9c4ca'], long: true, lip: '#b8574f' },
  b: { skin: ['#e9b996', '#cf9068'], hair: '#5a3c28', top: '#27364a', bg: ['#e3e2dd', '#bdbbb2'], lip: '#b26a5a', shirt: true },
  c: { skin: ['#f3cfb6', '#dda988'], hair: '#b98a4e', top: '#6d2f3f', bg: ['#e6e4e0', '#c5c0b7'], long: true, tied: true, lip: '#bd5f5a' },
  d: { skin: ['#a8714d', '#83522f'], hair: '#1d1715', top: '#54604a', bg: ['#dde3df', '#b5c0b9'], beard: true, lip: '#7d4336', shirt: true },
};
const svg = (p) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 450" width="700" height="900"><defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/></linearGradient>
<radialGradient id="sk" cx=".4" cy=".38" r=".75"><stop stop-color="${p.skin[0]}"/><stop offset=".6" stop-color="${p.skin[0]}"/><stop offset="1" stop-color="${p.skin[1]}"/></radialGradient>
<linearGradient id="nk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.skin[1]}"/><stop offset="1" stop-color="${p.skin[0]}"/></linearGradient>
<linearGradient id="tp" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.top}"/><stop offset="1" stop-color="#14181d"/></linearGradient>
<linearGradient id="hr" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.hair}"/><stop offset="1" stop-color="#120d0b"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="7"/></filter></defs>
<rect width="350" height="450" fill="url(#bg)"/>
${p.long && !p.tied ? '<path d="M92 190C84 92 130 58 177 58s94 32 84 134c-3 40 12 88-10 112-30 22-120 22-150 0-20-24-6-72-9-114z" fill="url(#hr)"/>' : ''}
<path d="M18 450c4-74 50-96 104-112l106 0c56 16 100 40 106 112z" fill="url(#tp)"/>
<path d="M142 268h68v66c0 22-68 22-68 0z" fill="url(#nk)"/>
${p.shirt ? '<path d="M138 326l38 40 38-40 14 14-34 60-18-20-18 20-36-60z" fill="#f4f5f6"/><path d="M176 366l-9 14 9 70 9-70z" fill="#0000"/>' : `<path d="M136 330c10 34 70 34 82 0l12 6c-14 52-92 52-106 0z" fill="${p.skin[0]}"/>`}
<ellipse cx="177" cy="300" rx="38" ry="14" fill="#000" opacity=".16" filter="url(#s)"/>
<path d="M112 178c0-58 28-88 65-88s65 30 65 88c0 62-32 114-65 114s-65-52-65-114z" fill="url(#sk)"/>
<path d="M107 184c-8-4-12 6-9 18s8 22 15 20zM247 184c8-4 12 6 9 18s-8 22-15 20z" fill="${p.skin[1]}"/>
<g fill="none" stroke="${p.hair}" stroke-linecap="round"><path d="M132 168c9-7 21-7 30-3M192 165c9-4 21-4 30 3" stroke-width="5" opacity=".9"/></g>
<g><path d="M134 188c7-9 21-9 28 0-7 6-21 6-28 0zM192 188c7-9 21-9 28 0-7 6-21 6-28 0z" fill="#fbf8f5"/><circle cx="148" cy="187" r="6" fill="#4a3527"/><circle cx="206" cy="187" r="6" fill="#4a3527"/><circle cx="150" cy="185" r="1.800" fill="#fff"/><circle cx="208" cy="185" r="1.800" fill="#fff"/><path d="M133 188c7-10 22-10 30 0M191 188c7-10 22-10 30 0" fill="none" stroke="#2a1d17" stroke-width="2.400"/></g>
<path d="M179 190c4 16 9 26 7 32-3 5-13 5-17 1" fill="none" stroke="${p.skin[1]}" stroke-width="3" stroke-linecap="round"/>
${p.beard ? `<path d="M113 200c2 60 30 98 64 98s62-38 64-98c-10 26-22 32-40 32-12-6-36-6-48 0-18 0-30-6-40-32z" fill="${p.hair}" opacity=".92"/>` : ''}
<path d="M155 246c14 9 30 9 44 0-6 14-14 18-22 18s-16-4-22-18z" fill="${p.lip}"/><path d="M155 246c14 5 30 5 44 0" fill="none" stroke="#6d2f2a" stroke-width="1.600"/>
${p.long ? (p.tied ? '<path d="M110 184c-6-70 26-104 68-104 44 0 74 34 66 104-8-40-26-62-52-66-32 6-66 18-82 66z" fill="url(#hr)"/><ellipse cx="177" cy="72" rx="28" ry="20" fill="url(#hr)"/>' : '<path d="M106 200c-10-78 26-124 74-124 46 0 78 44 68 124-8-44-26-66-44-82-22 26-70 26-98 82z" fill="url(#hr)"/>') : '<path d="M108 178c-10-66 20-104 72-104 50 0 76 38 66 104-6-26-12-38-22-46-30 6-66 2-88-8-14 12-24 26-28 54z" fill="url(#hr)"/>'}
</svg>`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ viewport: { width: 700, height: 900 } });
for (const [id, p] of Object.entries(people)) {
  await page.setContent(`<style>body{margin:0}</style>${svg(p)}`);
  writeFileSync(`public/portraits/${id}.jpg`, await page.screenshot({ type: 'jpeg', quality: 82 }));
}
await browser.close();

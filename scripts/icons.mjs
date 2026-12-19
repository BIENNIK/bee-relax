// Erzeugt alle App-Icons und das Logo aus der selbst gezeichneten Biene (src/svg/biene.ts).
// Nur nötig, wenn du die Biene änderst. Aufruf: node scripts/icons.mjs
// Braucht Playwright (npm i -D playwright && npx playwright install chromium).
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
const { iconSvg, logoSvg } = await server.ssrLoadModule('/src/svg/biene.ts');
await server.close();
const svg = iconSvg();
writeFileSync('public/icons/icon.svg', svg);
writeFileSync('public/icons/logo.svg', logoSvg());

const browser = await chromium.launch();
const page = await browser.newPage();
const groessen = [
  ['favicon-32.png', 32, false],
  ['apple-touch-icon.png', 180, false],
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
];
for (const [name, g, maskable] of groessen) {
  const inhalt = maskable
    ? `<div style="width:${g}px;height:${g}px;background:#FFF6E3;display:flex;align-items:center;justify-content:center"><div style="width:${g * 0.8}px;height:${g * 0.8}px">${svg.replace('width="512" height="512"', 'width="100%" height="100%"')}</div></div>`
    : svg.replace('width="512" height="512"', `width="${g}" height="${g}"`);
  await page.setViewportSize({ width: g, height: g });
  await page.setContent(`<html><body style="margin:0">${inhalt}</body></html>`);
  await page.screenshot({ path: `public/icons/${name}`, clip: { x: 0, y: 0, width: g, height: g } });
  console.log('✓', name);
}
await browser.close();

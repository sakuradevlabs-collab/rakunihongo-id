// Pakai: node tools/render-scene.mjs <jalur playwright>. Hasilnya ditulis ke src/assets/scene.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.argv[2] ?? 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage();
await page.goto(new URL('scene.html', import.meta.url).href);
for (const [name, quality] of [['clouds', 0.72], ['fuji', 0.8], ['shore', 0.76], ['sakura', 0.62]]) {
  const url = await page.evaluate(([n, q]) => window.layers[n]().toDataURL('image/webp', q), [name, quality]);
  const data = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(new URL(`../src/assets/scene/${name}.webp`, import.meta.url), data);
  console.log(name, Math.round(data.length / 1024) + ' KB');
}
await browser.close();

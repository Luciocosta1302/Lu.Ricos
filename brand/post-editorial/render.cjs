// Gera o post editorial (feed 1080 × 1350). Uso: node brand/post-editorial/render.cjs
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto('file://' + path.join(__dirname, 'post-editorial.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(__dirname, 'post-editorial.jpg'), type: 'jpeg', quality: 92 });
  await b.close();
})();

// Gera o carrossel: a tela de 6480 × 1350 e os 6 slides de 1080 × 1350.
// Uso: node brand/carrossel-presente/render.cjs
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 6480, height: 1350 } });
  await p.goto('file://' + path.join(__dirname, 'carrossel.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(__dirname, 'panorama.png') });
  for (let i = 0; i < 6; i++)
    await p.screenshot({ path: path.join(__dirname, `slide-${i + 1}.jpg`), type: 'jpeg', quality: 92, clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } });
  await b.close();
})();

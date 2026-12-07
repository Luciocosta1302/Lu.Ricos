// Gera os posts femininos: carrossel (capa, 5 slides, fim) e 5 posts individuais. Uso: node brand/feed-femininos/render.cjs
const { chromium } = require('playwright');
const path = require('path');
const IDS = ['boxy', 'gold', 'silver', 'amber', 'casio'];
const JOBS = [['carrossel-1-capa', 'm=capa'], ...IDS.map((w, i) => [`carrossel-${i + 2}-${w}`, `m=slide&w=${w}`]), ['carrossel-7-fim', 'm=fim'], ...IDS.map(w => [`post-${w}`, `m=solo&w=${w}`])];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [nome, qs] of JOBS) {
    await p.goto('file://' + path.join(__dirname, 'posts.html') + '?' + qs);
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))));
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(__dirname, nome + '.jpg'), type: 'jpeg', quality: 92 });
  }
  await b.close(); console.log('ok', JOBS.length, 'imagens');
})();

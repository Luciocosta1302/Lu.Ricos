// Gera os posts femininos: carrossel "Repara nos detalhes" (capa, 5 slides, fim) e 5 posts individuais. Uso: node brand/feed-femininos/render.cjs
const { chromium } = require('playwright');
const path = require('path');
const IDS = ['boxy', 'gold', 'silver', 'amber', 'casio'];
// carrossel "Repara nos detalhes" (detalhes.html) e posts individuais (posts.html, modo solo)
const DET = ['amber', 'boxy', 'gold', 'silver', 'casio'];
const JOBS = [['carrossel-1-capa', 'm=capa', 'detalhes.html'], ...DET.map((w, i) => [`carrossel-${i + 2}-${w}`, `m=slide&w=${w}`, 'detalhes.html']), ['carrossel-7-fim', 'm=fim', 'detalhes.html'], ...IDS.map(w => [`post-${w}`, `m=solo&w=${w}`, 'posts.html'])];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [nome, qs, arq] of JOBS) {
    await p.goto('file://' + path.join(__dirname, arq) + '?' + qs);
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))));
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(__dirname, nome + '.jpg'), type: 'jpeg', quality: 92 });
  }
  await b.close(); console.log('ok', JOBS.length, 'imagens');
})();

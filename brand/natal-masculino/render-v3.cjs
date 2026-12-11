const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const so = process.argv.slice(2).map(Number); const lista = so.length ? so : [1,2,3,4,5,6,7];
  for (const s of lista) { await p.goto('file://' + path.join(__dirname, 'carrossel-v3-teste.html') + '?s=' + s);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
    await p.screenshot({ path: path.join(__dirname, `v3-teste-${s}.jpg`), type: 'jpeg', quality: 92 }); }
  await b.close(); })();

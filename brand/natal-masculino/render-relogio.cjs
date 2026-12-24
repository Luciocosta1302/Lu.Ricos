// node render-relogio.cjs [relogio...] → por-relogio/<relogio>-<s>.jpg (5 slides cada)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const ws = process.argv.slice(2).length ? process.argv.slice(2) : ['romano','retangular','esmeralda','serrilhado','riviera'];
  fs.mkdirSync(path.join(__dirname, 'por-relogio'), { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const w of ws) for (const s of [1,2,3,4,5]) {
    await p.goto('file://' + path.join(__dirname, 'carrossel-relogio.html') + `?w=${w}&s=${s}`);
    await p.evaluate(() => window.pronto); await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(__dirname, 'por-relogio', `${w}-${s}.jpg`), type: 'jpeg', quality: 92 }); }
  await b.close(); })();

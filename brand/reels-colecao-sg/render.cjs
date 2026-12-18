// Renderiza a camada de textos (PNG com transparência) quadro a quadro: node render.cjs <v> <segundos> [prova t1,t2,...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [v, dur, prova] = [process.argv[2], Number(process.argv[3]), process.argv[4]];
  const out = path.join(__dirname, 'quadros-' + v); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'overlay.html') + '?v=' + v); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const ts = prova ? prova.split(',').map(Number) : Array.from({ length: Math.round(dur * 30) }, (_, i) => i / 30);
  for (let i = 0; i < ts.length; i++) {
    await p.evaluate(t => quadro(t), ts[i]);
    await p.screenshot({ path: path.join(out, (prova ? 'prova-' + ts[i] : String(i).padStart(4, '0')) + '.png'), omitBackground: true });
  }
  await b.close();
})();

// node render-cenas.cjs [feed|reels] → cenas-<s>.jpg ou cenas-reels-<s>.jpg
const { chromium } = require('playwright'); const path = require('path');
(async () => { const f = process.argv[2] || 'feed', H = f === 'reels' ? 1920 : 1350;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: H } });
  for (const s of [1,2,3,4,5,6]) { await p.goto('file://' + path.join(__dirname, 'carrossel-cenas.html') + `?s=${s}&f=${f}`);
    await p.evaluate(() => window.pronto); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, f === 'reels' ? `cenas-reels-${s}.jpg` : `cenas-${s}.jpg`), type: 'jpeg', quality: 92 }); }
  await b.close(); })();

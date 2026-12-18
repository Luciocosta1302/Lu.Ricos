// node render.cjs  → stories 2,3,5,6 em JPG; 1 e 4: camada em quadros PNG (30 fps) que o ffmpeg põe sobre o vídeo
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const abre = async (s, extra = '') => { await p.goto('file://' + path.join(__dirname, 'stories.html') + `?s=${s}${extra}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700); };
  for (const s of [2, 3, 5, 6]) { await abre(s); await p.screenshot({ path: path.join(__dirname, `story-${s}.jpg`), type: 'jpeg', quality: 92 }); }
  await abre(5, '&guia=1'); await p.screenshot({ path: path.join(__dirname, 'story-5-com-guia.jpg'), type: 'jpeg', quality: 80 });
  for (const [s, dur] of [[1, 6.7], [4, 6.57]]) {
    const dir = path.join(__dirname, `q${s}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    await abre(s);
    for (let i = 0; i < Math.round(dur * 30); i++) { await p.evaluate(t => quadro(t), i / 30); await p.screenshot({ path: path.join(dir, String(i).padStart(4, '0') + '.png'), omitBackground: true }); }
  }
  await b.close();
})();

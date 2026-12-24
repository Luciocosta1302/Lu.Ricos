// Grava os Reels de 15 s (1080 × 1920, 30 fps) e exporta a lista de efeitos sonoros de cada um.
// Uso: node render.cjs houston esmeralda colmeia femininos      → reel-<nome>-video.mp4 + sfx-<nome>.json
//      node render.cjs prova houston 0.5 2 6 12               → quadros de prova (prova-<nome>-<t>.jpg)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const args = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const abre = async r => {
    await p.goto('file://' + path.join(__dirname, 'reel.html') + '?r=' + r);
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))));
    await p.waitForTimeout(300);
  };
  if (args[0] === 'prova') {
    await abre(args[1]);
    for (const t of args.slice(2)) { await p.evaluate(t => window.render(t), +t); await p.screenshot({ path: path.join(__dirname, `prova-${args[1]}-${t}.jpg`), type: 'jpeg', quality: 80 }); }
    await b.close(); return;
  }
  for (const r of args) {
    await abre(r);
    fs.writeFileSync(path.join(__dirname, `sfx-${r}.json`), JSON.stringify(await p.evaluate(() => ({ sfx: window.SFX, total: window.DUR_TOTAL }))));
    const FPS = 30, n = Math.round(await p.evaluate(() => window.DUR_TOTAL) * FPS);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(__dirname, `reel-${r}-video.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      await p.evaluate(t => window.render(t), i / FPS);
      const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('pronto', r);
  }
  await b.close();
})();

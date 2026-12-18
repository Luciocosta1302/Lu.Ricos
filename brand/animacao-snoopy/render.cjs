// Grava a animação em MP4 (1080 × 1920, 30 fps), quadro a quadro, com o Playwright e o ffmpeg.
// Uso: node brand/animacao-snoopy/render.cjs            → animacao-snoopy.mp4
//      node brand/animacao-snoopy/render.cjs prova 2 6.5 → só os quadros desses segundos (prova-*.jpg)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [modo, ...tempos] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'animacao.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  if (modo === 'prova') {
    for (const t of tempos) { await p.evaluate(t => window.render(t), +t); await p.screenshot({ path: path.join(__dirname, `prova-${t}.jpg`), type: 'jpeg', quality: 80 }); }
    await b.close(); return;
  }
  const FPS = 30, dur = await p.evaluate(() => window.DUR), n = Math.round(dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(__dirname, 'animacao-snoopy.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => window.render(t), i / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`quadro ${i}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await b.close(); console.log('pronto');
})();

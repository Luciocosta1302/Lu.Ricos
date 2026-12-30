// Reels sem áudio do carrossel v3: cada cena é o slide em 1080 × 1920 com as animações (&anim=1),
// gravado quadro a quadro (30 fps) e juntado no ffmpeg. node render-reels-v3.cjs [saida.mp4]
const { chromium } = require('playwright'); const path = require('path'); const { spawn } = require('child_process');
const FPS = 30;
const CENAS = [[0, 1.9], [1, 3.4], [2, 3.0], [3, 3.4], [4, 3.0], [5, 3.0], [6, 3.0], [7, 4.0]]; // [slide, segundos]
(async () => {
  const saida = path.join(__dirname, process.argv[2] || 'reels-natal-v3.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [s, seg] of CENAS) {
    await p.goto('file://' + path.join(__dirname, 'carrossel-v3.html') + `?s=${s}&f=reels&anim=1`);
    await p.evaluate(() => window.pronto); await p.waitForTimeout(400);
    const n = Math.round(seg * FPS);
    for (let k = 0; k < n; k++) {
      await p.evaluate(ms => window.quadro(ms), k * 1000 / FPS);
      const buf = await p.screenshot({ type: 'jpeg', quality: 94 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    console.log('cena', s, n, 'quadros');
  }
  await b.close(); ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('ok', saida);
})();

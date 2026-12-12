// Reels sem áudio das fotos de cena: cada slide em 1080 × 1920 com zoom lento e textos entrando,
// gravado quadro a quadro (30 fps); as cenas se juntam com fusão de 0,4 s (ffmpeg xfade).
const { chromium } = require('playwright'); const path = require('path'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs');
const FPS = 30, FUSAO = 0.4, CENAS = [[1, 3.4], [2, 3.0], [3, 3.0], [4, 3.0], [5, 3.0], [6, 4.4]];
const tmp = path.join(require('os').tmpdir(), 'reels-cenas'); fs.mkdirSync(tmp, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [s, seg] of CENAS) {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', path.join(tmp, `c${s}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    await p.goto('file://' + path.join(__dirname, 'carrossel-cenas.html') + `?s=${s}&f=reels&anim=1`);
    await p.evaluate(() => window.pronto); await p.waitForTimeout(300);
    for (let k = 0, n = Math.round(seg * FPS); k < n; k++) {
      await p.evaluate(ms => window.quadro(ms), k * 1000 / FPS);
      const buf = await p.screenshot({ type: 'jpeg', quality: 94 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('cena', s);
  }
  await b.close();
  // fusões encadeadas
  const ent = CENAS.flatMap(([s]) => ['-i', path.join(tmp, `c${s}.mp4`)]);
  let filtro = '', ult = '[0:v]', t = 0;
  CENAS.slice(0, -1).forEach(([, seg], i) => { t += seg - FUSAO; const out = i === CENAS.length - 2 ? '[v]' : `[x${i}]`;
    filtro += `${ult}[${i + 1}:v]xfade=transition=fade:duration=${FUSAO}:offset=${t.toFixed(2)}${out};`; ult = out; });
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...ent, '-filter_complex', filtro.slice(0, -1), '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(__dirname, 'reels-natal-cenas.mp4')]);
  console.log('ok');
})();

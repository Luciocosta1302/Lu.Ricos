"""Efeitos sonoros dos Reels de 15 s: lê sfx-<nome>.json (gerado pelo render.cjs), sintetiza os sons
(mesmo kit do vídeo do Snoopy) e junta com o vídeo. A música fica para o Instagram: escolha um áudio
em alta no app, com volume baixo, por cima destes efeitos.
Uso: python3 mix.py houston esmeralda colmeia femininos   → reel-<nome>.mp4
"""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

src = open('../animacao-snoopy/sfx.py').read().split('# ---------- roteiro')[0]
G = {}; exec(src, G)
SR = G['SR']

def hit(d=.45):  # batida grave curta (corte)
    t = np.arange(int(d * SR)) / SR; f = 110 * np.exp(-t * 14) + 42
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + .15 * np.random.default_rng(3).standard_normal(len(t)) * np.exp(-t * 60)
    return x / np.max(np.abs(x)) * .9
def riser(d=1.6):  # tensão subindo até o cartão final
    t = np.arange(int(d * SR)) / SR; f = 120 * (900 / 120) ** (t / d)
    n = sosfilt(butter(2, 1200, 'high', fs=SR, output='sos'), np.random.default_rng(5).standard_normal(len(t)))
    x = n * .6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * .4; env = (t / d) ** 2.2; env[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR))
    return x * env / np.max(np.abs(x * env)) * .9

som = {
    'hit': (hit, .30), 'riser': (riser, .16), 'whoosh': (lambda: G['whoosh'](.4), .20),
    'stamp': (lambda: G['explosao'](.3), .16), 'pop': (lambda: G['pop'](), .22), 'brilho': (lambda: G['brilho'](), .14),
}
for nome in sys.argv[1:]:
    d = json.load(open(f'sfx-{nome}.json')); total = d['total']
    out = np.zeros(int((total + .5) * SR))
    for e in d['sfx']:
        f, vol = som[e['s']]; x = f() * vol * e['v']
        o = int(max(0, e['t']) * SR); seg = x[:len(out) - o]; out[o:o + len(seg)] += seg
    out = np.tanh(out * 1.2) / 1.2
    wavfile.write(f'sfx-{nome}.wav', SR, (np.stack([out, out], 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'reel-{nome}-video.mp4', '-i', f'sfx-{nome}.wav',
                    '-filter_complex', f'[1:a]atrim=0:{total},loudnorm=I=-16:TP=-1.5:LRA=9[a]', '-map', '0:v', '-map', '[a]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', f'reel-{nome}.mp4'], check=True)
    print('ok', nome)

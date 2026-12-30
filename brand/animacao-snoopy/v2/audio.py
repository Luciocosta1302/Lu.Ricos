"""Áudio da versão 2: narração (13 falas nos tempos do vídeo) + efeitos discretos sintetizados.
Lê tempos.json (exportado do video.html) e usa os mesmos sons de ../sfx.py.
Gera voz.wav e sfx.wav. Uso: python3 audio.py
"""
import json, subprocess
import numpy as np
from scipy.io import wavfile

# carrega só as funções de som do sfx.py da versão 1
src = open('../sfx.py').read().split('# ---------- roteiro')[0]
G = {}; exec(src, G)
SR = G['SR']
d = json.load(open('tempos.json')); total = d['total']

# ---------- narração ----------
inp, flt = [], []
for k, t in enumerate(d['narra']):
    inp += ['-i', f'voz/l{k + 1:02d}.wav']; ms = int(t * 1000); flt.append(f'[{k}:a]adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(d['narra']))) + f'amix=inputs={len(d["narra"])}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16:TP=-1.5:LRA=11[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(flt), '-map', '[out]', '-ar', '48000', '-ac', '2', 'voz.wav'], check=True)

# ---------- efeitos ----------
som = {
    'pop': (lambda: G['pop'](), .20), 'stamp': (lambda: G['explosao'](.35), .14),  # carimbo: batida curta e grave
    'papel': (lambda: G['papel'](), .24), 'whoosh': (lambda: G['whoosh'](.45), .16), 'explosao': (lambda: G['explosao'](), .34),
    'splash': (lambda: G['splash'](), .30), 'brilho': (lambda: G['brilho'](), .16), 'ding': (lambda: G['ding'](1318, 1.6), .16),
    'tick': (lambda: G['tick'](), .22), 'voo': (lambda: G['whoosh'](1.4), .07),
}
out = np.zeros(int((total + .5) * SR))
for e in d['sfx']:
    if e['s'] not in som: continue
    f, vol = som[e['s']]; x = f() * vol * e['v']
    o = int(max(0, e['t']) * SR); seg = x[:len(out) - o]; out[o:o + len(seg)] += seg
out = np.tanh(out * 1.1) / 1.1
wavfile.write('sfx.wav', SR, (np.stack([out, out], 1) * 32767).astype(np.int16))
print('ok', round(total, 2), 's ·', len(d['sfx']), 'efeitos')

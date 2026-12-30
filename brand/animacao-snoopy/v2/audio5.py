"""Áudio da versão 5: igual à v4 + som sinistro (Bart), suspense (gato assustado) e vidro rachando.
Versão 4 (regras da skill edicao-reels-retencao): falas 1,2,3,5,6,7,8,9,10,12,13.
Versão 3 (dopamina máxima): mesma base da v2 com narração a 1,25x, batida grave nos cortes e riser antes do BUM.
Versão 2: narração (13 falas nos tempos do vídeo) + efeitos discretos sintetizados.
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
d = json.load(open('tempos5.json')); total = d['total']

# ---------- narração ----------
FALAS = [1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13]
inp, flt = [], []
for k, t in enumerate(d['narra']):
    inp += ['-i', f'voz3/l{FALAS[k]:02d}.wav']; ms = int(t * 1000); flt.append(f'[{k}:a]adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(d['narra']))) + f'amix=inputs={len(d["narra"])}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16:TP=-1.5:LRA=11[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(flt), '-map', '[out]', '-ar', '48000', '-ac', '2', 'voz5.wav'], check=True)

# ---------- efeitos ----------
def hit(d=.45):  # batida grave curta (corte de cena)
    t = np.arange(int(d * SR)) / SR; f = 110 * np.exp(-t * 14) + 42
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + .15 * np.random.default_rng(3).standard_normal(len(t)) * np.exp(-t * 60)
    return x / np.max(np.abs(x)) * .9
def riser(d=1.8):  # subida de tensão antes do BUM
    t = np.arange(int(d * SR)) / SR; f = 120 * (900 / 120) ** (t / d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .25 + np.random.default_rng(5).standard_normal(len(t)) * .6
    from scipy.signal import butter, sosfilt
    x = sosfilt(butter(2, 1200, 'high', fs=SR, output='sos'), x) * .6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * .4
    env = (t / d) ** 2.2; env[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR))
    return x * env / np.max(np.abs(x * env)) * .9
def creepy(d=1.1):  # caixinha de música desafinada + sopro: sinistro e curto
    t = np.arange(int(d * SR)) / SR; x = np.zeros(len(t))
    for k, f in enumerate((1318, 1244, 932, 988)):
        o = int(k * .12 * SR); tt = t[:len(t) - o]
        x[o:] += np.sin(2 * np.pi * f * tt * (1 - .004 * tt)) * np.exp(-tt * 5) * .6 + np.sin(2 * np.pi * f * 2.01 * tt) * np.exp(-tt * 8) * .2
    x += np.random.default_rng(9).standard_normal(len(t)) * .05 * np.sin(np.pi * t / d)
    return x / np.max(np.abs(x)) * .8
def terror(d=2.6):  # pancada grave + cluster dissonante que cresce (o susto do gato)
    t = np.arange(int(d * SR)) / SR
    hit = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 3) + 32) / SR) * np.exp(-t * 2.2)
    cl = sum(np.sin(2 * np.pi * f * t + k) for k, f in enumerate((392, 415.3, 440, 466.2))) / 4
    cl *= (np.minimum(1, t / 1.6) ** 2) * (1 + .5 * np.sin(2 * np.pi * 7 * t))
    ru = np.random.default_rng(4).standard_normal(len(t)) * .25 * np.minimum(1, t / 2)
    from scipy.signal import butter, sosfilt
    ru = sosfilt(butter(2, [300, 2500], 'band', fs=SR, output='sos'), ru)
    x = hit * .9 + cl * .5 + ru; f = int(.15 * SR); x[-f:] *= np.linspace(1, 0, f)
    return x / np.max(np.abs(x)) * .85
def crack(d=.7):  # vidro rachando: estalos curtos agudos
    n = int(d * SR); x = np.zeros(n); rng = np.random.default_rng(11)
    for k in range(18):
        o = int((k / 18) ** 1.6 * (n - 2000)); L = int(rng.uniform(200, 900))
        x[o:o + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 5)) * rng.uniform(.4, 1)
    from scipy.signal import butter, sosfilt
    x = sosfilt(butter(2, 2500, 'high', fs=SR, output='sos'), x)
    return x / np.max(np.abs(x)) * .8
som = {
    'creepy': (lambda: creepy(), .16), 'terror': (lambda: terror(), .22), 'crack': (lambda: crack(), .16),
    'hit': (lambda: hit(), .22), 'riser': (lambda: riser(), .14),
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
wavfile.write('sfx5.wav', SR, (np.stack([out, out], 1) * 32767).astype(np.int16))
print('ok', round(total, 2), 's ·', len(d['sfx']), 'efeitos')

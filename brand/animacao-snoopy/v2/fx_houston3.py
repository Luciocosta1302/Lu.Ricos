"""Efeito no trecho "Houston, tivemos um problema." da fala 6 (voz/l06), mais um realce leve no "BUM".
Leve: voz um pouco desafinada (dobra com +30 cents), bitcrush suave, saturação e duas falhas curtas de glitch
(repetição de 45-55 ms por cima do próprio áudio, sem mudar a duração). Janela com fade de 20 ms nas bordas.
Uso: python3 fx_houston.py  → recria voz3/l06.wav (versão 1,25x) a partir de voz/l06.mp3
"""
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample

SR = 44100
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voz/l06.mp3', '-af', 'atempo=1.25', '-ar', str(SR), '-ac', '1', 'voz3/l06-limpo.wav'], check=True)
sr, x = wavfile.read('voz3/l06-limpo.wav'); x = x.astype(np.float64) / 32768

# tempos da ElevenLabs (áudio original): "Houston" começa em 9.6 s e "problema." termina em 11.52 s → ÷ 1.18 pela aceleração
SP = 1.25
A, B = 9.6 / SP - .05, 11.52 / SP + .06
a, b = int(A * SR), int(B * SR)
seg = x[a:b].copy()

def filt(y, kind, fc): return sosfilt(butter(2, fc, kind, fs=SR, output='sos'), y)
# 1) desafinado: soma com uma cópia +30 cents
det = resample(seg, int(len(seg) / 2 ** (0.30 / 12)))
det = np.pad(det, (0, max(0, len(seg) - len(det))))[:len(seg)]
y = .62 * seg + .38 * det
# 2) bitcrush suave (10 bits, 14 kHz)
step = max(1, round(SR / 14000)); y = np.repeat(y[::step], step)[:len(seg)]; q = 2 ** 9; y = np.round(y * q) / q
# 3) saturação leve + faixa de rádio
y = np.tanh(2.4 * y) / np.tanh(2.4)
y = filt(filt(y, 'high', 160), 'low', 7500)
# 4) duas falhas de glitch: no começo de "Houston" e em "problema"
for t0, dur, reps in ((9.6 / SP + .01, .055, 2), (10.88 / SP + .02, .045, 1)):
    i0, n = int((t0 - A) * SR), int(dur * SR)
    for r in range(1, reps + 1):
        if i0 + (r + 1) * n < len(y): y[i0 + r * n:i0 + (r + 1) * n] = y[i0:i0 + n] * (.9 ** r)
# casa o volume com o original e mistura (80% efeito)
y = y / (np.max(np.abs(y)) + 1e-9) * np.max(np.abs(seg))
w = .8 * y + .2 * seg
# fades de 20 ms nas bordas da janela
f = int(.02 * SR); env = np.ones(len(seg)); env[:f] = np.linspace(0, 1, f); env[-f:] = np.linspace(1, 0, f)
out = x.copy(); out[a:b] = seg * (1 - env) + w * env
# "BUM": leve saturação e um pouco mais de corpo (pico de impacto, sem estourar)
ba, bb = int((6.96 / SP - .02) * SR), int((7.52 / SP + .04) * SR)
bum = out[ba:bb]; sat = np.tanh(3.0 * bum) / np.tanh(3.0); sat = sat / (np.max(np.abs(sat)) + 1e-9) * min(.98, np.max(np.abs(bum)) * 1.35)
fb = int(.015 * SR); envb = np.ones(len(bum)); envb[:fb] = np.linspace(0, 1, fb); envb[-fb:] = np.linspace(1, 0, fb)
out[ba:bb] = bum * (1 - envb) + sat * envb
wavfile.write('voz3/l06.wav', SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
print('ok: efeito de', round(A, 2), 'a', round(B, 2), 's')

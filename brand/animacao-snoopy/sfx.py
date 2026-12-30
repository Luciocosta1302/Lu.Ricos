"""Efeitos sonoros discretos da animação do Snoopy (LU.RICOS).
Sons sintetizados aqui mesmo (originais, sem Content ID), seguindo as receitas da skill sfx-viral-canal-dark,
mas em volume baixo e bem espaçados: só nos momentos que pedem som (entradas, explosão, cronômetro, mar, brilho).
Gera sfx_layer.wav com a mesma duração do vídeo. Uso: python3 sfx.py
"""
import json
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(7)

def lp(x, fc, order=2): return sosfilt(butter(order, min(fc, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def t_(d): return np.arange(int(d * SR)) / SR
def norm(x, p=.9): return x / (np.max(np.abs(x)) + 1e-9) * p
def fade(x, a=.005, b=.03):
    n = len(x); ia, ib = int(a * SR), int(b * SR)
    if ia: x[:ia] *= np.linspace(0, 1, ia)
    if ib: x[-ib:] *= np.linspace(1, 0, ib)
    return x

# ---------- sons ----------
def whoosh(d=.5):
    t = t_(d); env = np.sin(np.pi * t / d) ** 2
    n = rng.standard_normal(len(t))
    sweep = np.concatenate([lp(n[i:i + 2400], 600 + 3000 * np.sin(np.pi * (i / len(t)))) for i in range(0, len(t), 2400)])[:len(t)]
    return fade(norm(sweep * env, .8))

def pop(d=.12):
    t = t_(d); f = 900 * np.exp(-t * 28) + 220
    return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30), .8))

def ding(f1=1318, d=1.2):
    t = t_(d); x = np.sin(2 * np.pi * f1 * t) + .5 * np.sin(2 * np.pi * f1 * 2.01 * t) + .2 * np.sin(2 * np.pi * f1 * 3 * t)
    return fade(norm(x * np.exp(-t * 4.5), .7), .002, .2)

def brilho(d=1.4):  # cintilar: três "dings" altos em sequência
    x = np.zeros(int(d * SR))
    for k, f in enumerate((2093, 2637, 3136)):
        s = ding(f, .9) * .6; o = int(k * .09 * SR); x[o:o + len(s)] += s[:len(x) - o]
    return norm(x, .6)

def tick():  # tique de cronômetro
    t = t_(.05); x = bp(rng.standard_normal(len(t)), 2500, 6000) * np.exp(-t * 160) + .4 * np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 120)
    return fade(norm(x, .7), .0005, .01)

def ronco(d=4.0):  # lançamento: ronco grave do foguete
    t = t_(d); env = np.minimum(1, t / .6) * np.exp(-np.maximum(0, t - 2.2) * 1.4)
    n = lp(rng.standard_normal(len(t)), 220, 4) * 3 + lp(rng.standard_normal(len(t)), 900) * .4
    return fade(norm(n * env, .8), .01, .4)

def explosao(d=2.2):
    t = t_(d); boom = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 2.5) + 40) / SR) * np.exp(-t * 2.4)
    n = lp(rng.standard_normal(len(t)), 1200) * np.exp(-t * 3.2)
    return fade(norm(boom * .9 + n * .7, .85), .002, .3)

def splash(d=1.6):
    t = t_(d); n = bp(rng.standard_normal(len(t)), 300, 5000) * (np.exp(-t * 3.5) * np.minimum(1, t / .03))
    bub = sum(np.sin(2 * np.pi * (600 + 400 * k) * t) * np.exp(-((t - .25 - k * .12) * 30) ** 2) for k in range(5)) * .15
    return fade(norm(n + bub, .75), .003, .3)

def beep_radio(d=.9):  # bip de rádio da NASA (Quindar)
    t = t_(.25); b = np.sin(2 * np.pi * 2525 * t) * .6
    x = np.zeros(int(d * SR)); x[:len(b)] += b; s = bp(rng.standard_normal(int(.5 * SR)), 800, 3000) * .05
    x[int(.3 * SR):int(.3 * SR) + len(s)] += s
    return fade(norm(x, .5))

def papel(d=.35):  # folha de papel deslizando (fotos entrando)
    t = t_(d); n = hp(rng.standard_normal(len(t)), 1800) * np.sin(np.pi * t / d) ** 1.5
    return fade(norm(n, .5))

# ---------- roteiro de sons (segundos, som, volume) ----------
tl = {i: (a, b) for i, a, b in json.load(open('narracao/tempos.json'))['tl']}
S = lambda i, dt=0: tl[i][0] + dt
eventos = []
def add(t, som, vol): eventos.append((t, som, vol))

# transições de cena: um sopro leve
for i in tl:
    if i != 'c1': add(S(i) - .15, whoosh(.45), .16)
add(S('c1', .35), pop(), .30); add(S('c1', .45), ding(1568, 1.0), .12)            # relógio entra
add(S('c1b', 1.6), papel(), .28)                                                 # foto do módulo lunar
add(S('c2', .3), ronco(4.2), .30)                                                # lançamento
add(S('c3', .1), beep_radio(), .14); add(S('c3', 1.3), explosao(), .34)          # bip de rádio + explosão
add(S('c4', .3), papel(), .28)                                                   # foto do Controle da Missão
for k in range(15): add(S('c5', 1.0 + k * (3.6 / 14)), tick(), .22)              # cronômetro até 14 s
add(S('c5', 4.65), ding(1760, 1.2), .18)
add(S('c6', .6), splash(), .30)                                                  # pouso no mar
add(S('c7', 1.0), brilho(), .16); add(S('c7', 3.4), papel(), .22)                # broche brilhando, bolsinha
for i in ('c8o', 'c8t', 'c8s', 'c8m', 'c8r', 'c8a', 'c8f'):
    add(S(i, .45), pop(), .20)                                                   # relógio entra
for k in range(3): add(S('c8o', 1.25 + k * .3), pop(.08), .12)                    # anos 2003, 2015, 2020
add(S('c8o', 2.2), papel(), .2)                                                  # foto da caixa
for k in range(7): add(S('c8', .65 + k * .22), pop(.09), .12)                     # colagem final
add(S('c9', .35), ding(1318, 1.6), .16)                                          # logo
for a, b in ((21.63, 27.13), (52.86, 58.36), (84.55, 90.55)):                    # foguete do Snoopy passando
    add(a + .8, whoosh(1.2), .08); add((a + b) / 2, whoosh(1.0), .07)

dur = json.load(open('narracao/tempos.json'))['total']
out = np.zeros(int((dur + .5) * SR))
for t, x, v in eventos:
    o = int(max(0, t) * SR); seg = x[:len(out) - o] * v; out[o:o + len(seg)] += seg
out = np.tanh(out * 1.1) / 1.1
wavfile.write('narracao/sfx_layer.wav', SR, (np.stack([out, out], 1) * 32767).astype(np.int16))
print(len(eventos), 'efeitos ·', round(dur, 2), 's')

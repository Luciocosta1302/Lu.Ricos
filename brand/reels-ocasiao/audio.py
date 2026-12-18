"""Som do Reels: narração (1,12×, entra em 0,15 s) + whoosh sintetizado em cada corte + música com ducking. Saída: mix.wav"""
import json, subprocess, numpy as np
SR = 48000; T = json.load(open('tempos.json')); N = int(T['total'] * SR)
sfx = np.zeros(N)
rng = np.random.default_rng(7)
def whoosh(d=0.32):
    n = int(d * SR); x = rng.standard_normal(n)
    # ruído filtrado com varredura (passa-faixa simples por média móvel decrescente) + envelope
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    k = np.linspace(40, 4, n).astype(int); y = np.array([x[max(0, i - k[i]):i + 1].mean() for i in range(n)])
    return y * env * 0.55
w = whoosh()
for t in T['sfx']:
    i = int(max(0, t - 0.12) * SR); j = min(N, i + len(w)); sfx[i:j] += w[:j - i]
import wave
def grava(nome, x):
    x = np.clip(x, -1, 1); a = (x * 32767).astype(np.int16)
    with wave.open(nome, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(a.tobytes())
grava('sfx.wav', sfx)
D = T['total']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voz/narracao.mp3', '-i', 'sfx.wav', '-i', 'musica.mp3', '-filter_complex',
  f"[0:a]atempo=1.12,adelay=150|150,aresample={SR},asplit=2[v1][v2];"
  f"[2:a]volume=0.5,afade=t=out:st={D-1.6}:d=1.6,aresample={SR}[m];[m][v2]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[md];"
  f"[1:a]volume=0.7[s];[v1][s][md]amix=inputs=3:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=11",
  '-ar', str(SR), 'mix.wav'], check=True)
print('ok', D)

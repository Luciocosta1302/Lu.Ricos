"""Efeitos sonoros curtos sintetizados (poucos, por baixo da música): clique do cursor, tique das letras, batida do adesivo e pop do ponto.
Gera sfx.wav (16,8 s, 44,1 kHz)."""
import numpy as np, wave
SR=44100; DUR=24.3; out=np.zeros(int(SR*DUR))
rng=np.random.default_rng(1)
def put(t,s,g):
    i=int(t*SR); out[i:i+len(s)]+=g*s[:len(out)-i]
def env(n,dec): return np.exp(-np.arange(n)/SR*dec)
def clique():
    n=int(.05*SR); tt=np.arange(n)/SR
    return (rng.normal(0,1,n)*env(n,180)*.6 + np.sin(2*np.pi*3200*tt)*env(n,120)*.5 + np.sin(2*np.pi*1400*tt)*env(n,90)*.4)
def tique():
    n=int(.03*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*2400*tt)*env(n,160)
def batida():
    n=int(.25*SR); tt=np.arange(n)/SR; f=120*np.exp(-tt*18)+55
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,14) + rng.normal(0,1,n)*env(n,70)*.35
def pop():
    n=int(.14*SR); tt=np.arange(n)/SR; f=900*np.exp(-tt*22)+260
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,22)
M=7.5   # duração da cena de agradecimento, inserida aos 6 s
for t in [1.18,4.25,7.28,7.3+M,14.75+M]: put(t,clique(),.55)
for i in range(9): put(6+.05+i*.07+.45,tique(),.22)          # letras de "Obrigado."
for i in range(4): put(6+1.95+i*.14,tique(),.25)             # polaroides
for i in range(7): put(12+M+i*.2+.75,tique(),.28)           # letras da logo
for t in [0.75,9.75,9.7+M]: put(t,batida(),.7)              # adesivos e "VOCÊS"
put(15.0+M,pop(),.8)
out=np.clip(out,-1,1); pcm=(out*32767).astype(np.int16)
with wave.open('sfx3.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')

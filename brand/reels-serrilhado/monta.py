"""Reels do Pablo Raez Serrilhado, v2 (pedido do dono, 16/12):
- som do vídeo de referência SEM mudar nada (só para antes da vinheta do TikTok, em 8,9 s);
- transições suaves: fusão com desfoque (o que sai desfoca, o que entra vem do desfoque), sem chicote nem tela escura;
- o relógio sempre aparecendo; no fim, o último plano desfoca devagar e a tela final entra por cima.
Uso: python3 monta.py <pasta com c1..c7.mp4 e ref.mp4>"""
import sys, subprocess, numpy as np, cv2
B = sys.argv[1] if len(sys.argv) > 1 else 'brutos'
FPS, W, H = 30, 1080, 1920
GRADE = ("curves=master='0/0 0.14/0.01 0.30/0.13 0.45/0.36 0.56/0.62 0.66/0.86 0.74/0.96 1/1',"
         "colorbalance=rs=-0.03:bs=-0.025:rm=-0.025:bm=-0.02,eq=saturation=0.9,unsharp=5:5:0.6")
# (arquivo, início, duração): só trechos em que o relógio aparece inteiro e nítido
PLANOS = [('c1', 0.4, 2.2), ('c2', 0.0, 1.5), ('c3', 0.0, 1.5), ('c4', 1.0, 1.6), ('c6', 1.4, 1.8), ('c7', 0.5, 2.6)]
TR = 0.45          # duração de cada fusão
FIM_AUDIO = 8.9    # o som da referência acaba aqui (depois vem a vinheta do TikTok)

def frames(f, ini, dur):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ini), '-t', str(dur), '-i', f'{B}/{f}.mp4', '-an',
           '-vf', f'scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS},{GRADE}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    return list(np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3))

def blur(img, s):
    return img if s < .3 else cv2.GaussianBlur(img, (0, 0), s)

clips = [frames(*p) for p in PLANOS]
n = int(TR * FPS)
out = list(clips[0])
for c in clips[1:]:
    a = out[-n:]; out = out[:-n]
    for k in range(n):
        t = (k + 1) / (n + 1); e = t * t * (3 - 2 * t)          # suave (smoothstep)
        s = 14 * np.sin(np.pi * t)                                 # desfoque máximo no meio da fusão
        out.append(cv2.addWeighted(blur(a[k], s), 1 - e, blur(c[k], s), e, 0))
    out += c[n:]
total = int(FIM_AUDIO * FPS)
while len(out) < total: out.append(out[-1])
out = out[:total]

def rgba(p):
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED).astype(np.float32); return im[..., :3], im[..., 3:] / 255
g_rgb, g_a = rgba('txt-gancho.png'); f_rgb, f_a = rgba('txt-fim.png')
T_FIM = 7.2   # o último plano começa a desfocar e a tela final entra
for i in range(total):
    t = i / FPS; fr = out[i].astype(np.float32)
    if t >= T_FIM:                                   # fim: desfoque crescente + leve escurecida
        p = min(1, (t - T_FIM) / 0.8); p = p * p * (3 - 2 * p)
        fr = blur(fr, 16 * p) * (1 - .25 * p)
        fr = fr * (1 - f_a * p) + f_rgb * f_a * p
    if t < 2.0:                                      # gancho: some de 1,6 a 2,0 s
        q = 1 if t < 1.6 else 1 - (t - 1.6) / .4
        fr = fr * (1 - g_a * q) + g_rgb * g_a * q
    out[i] = np.clip(fr, 0, 255).astype(np.uint8)

enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', f'{B}/ref.mp4', '-map', '0:v', '-map', '1:a', '-t', str(FIM_AUDIO),
                        '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                        '-c:a', 'aac', '-b:a', '192k', 'reels-serrilhado.mp4'], stdin=subprocess.PIPE)
for fr in out: enc.stdin.write(fr.tobytes())
enc.stdin.close(); enc.wait(); print('ok', total / FPS, 's')

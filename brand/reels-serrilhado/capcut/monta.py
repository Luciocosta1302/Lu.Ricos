"""Reels do Serrilhado, versão montada pelo dono no CapCut (16/12): aqui só entram
color grading, a logo LU.RICOS em cima o vídeo todo (igual aos stories) e a vinheta final.
Sem texto no começo. O som é o do CapCut, sem mudança.
Uso: python3 monta.py <video_do_capcut.mp4>"""
import sys, subprocess, numpy as np, cv2
SRC = sys.argv[1]; FPS, W, H = 30, 1080, 1920
GRADE = ("curves=master='0/0 0.14/0.01 0.30/0.15 0.45/0.38 0.56/0.62 0.66/0.86 0.74/0.96 1/1',"
         "colorbalance=rs=-0.03:bs=-0.025:rm=-0.025:bm=-0.02,eq=saturation=0.9,unsharp=5:5:0.6")
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-an', '-vf', f'scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS},{GRADE}',
                      '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
fr = list(np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)); n = len(fr)
# o CapCut termina com quadros pretos: segura o último quadro bom no lugar deles
ok = [i for i in range(n) if fr[i].mean() > 8]; ult = ok[-1]
for i in range(ult + 1, n): fr[i] = fr[ult]
def rgba(p):
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED).astype(np.float32); return im[..., :3], im[..., 3:] / 255
l_rgb, l_a = rgba('txt-logo.png'); f_rgb, f_a = rgba('txt-fim.png')
T = n / FPS; T_FIM = T - 2.2     # vinheta: os últimos 2,2 s
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', SRC, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium',
                        '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', 'reels-serrilhado-capcut.mp4'], stdin=subprocess.PIPE)
for i, f in enumerate(fr):
    t = i / FPS; x = f.astype(np.float32)
    if t >= T_FIM:
        p = min(1, (t - T_FIM) / .8); p = p * p * (3 - 2 * p)
        if p > .02: x = cv2.GaussianBlur(x, (0, 0), 16 * p)
        x = x * (1 - .3 * p); x = x * (1 - f_a * p) + f_rgb * f_a * p
    x = x * (1 - l_a) + l_rgb * l_a
    enc.stdin.write(np.clip(x, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait(); print('ok', round(T, 2), 's · vinheta em', round(T_FIM, 2))

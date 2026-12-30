"""Recorta o relógio da foto real (rembg) e faz o adesivo: borda amarela grossa e suave em volta da silhueta.
Uso: python3 adesivo.py foto.jpg saida.png [borda_px]"""
import sys, numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
src, out = sys.argv[1], sys.argv[2]; borda = int(sys.argv[3]) if len(sys.argv) > 3 else 34
im = Image.open(src).convert('RGB')
cut = remove(im, session=new_session('isnet-general-use'))
a = np.array(cut)[..., 3]
_, m = cv2.threshold(a, 128, 255, cv2.THRESH_BINARY)
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
m = np.where(lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]), 255, 0).astype(np.uint8)   # maior peça
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
alfa = cv2.GaussianBlur(m, (5, 5), 0)
# silhueta do adesivo: dilata e arredonda
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (borda * 2 + 1, borda * 2 + 1))
sil = cv2.dilate(m, k); sil = cv2.GaussianBlur(sil, (0, 0), borda * .35); sil = np.where(sil > 127, 255, 0).astype(np.uint8)
sil = cv2.GaussianBlur(sil, (3, 3), 0)
pad = borda + 20
rgb = np.array(im); H, W = m.shape
canvas = np.zeros((H + 2 * pad, W + 2 * pad, 4), np.uint8)
S = np.zeros((H + 2 * pad, W + 2 * pad), np.uint8); S[pad:pad + H, pad:pad + W] = sil
A = np.zeros_like(S); A[pad:pad + H, pad:pad + W] = alfa
canvas[..., :3] = (242, 194, 48); canvas[..., 3] = S                       # amarelo do adesivo
foto = np.zeros((H + 2 * pad, W + 2 * pad, 3), np.uint8); foto[pad:pad + H, pad:pad + W] = rgb
af = A[..., None] / 255.0
canvas[..., :3] = (canvas[..., :3] * (1 - af) + foto * af).astype(np.uint8)
ys, xs = np.where(S > 0); canvas = canvas[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
Image.fromarray(canvas).save(out); print(out, canvas.shape)

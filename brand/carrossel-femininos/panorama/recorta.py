"""Recorte limpo (só o relógio, sem buracos) das fotos retocadas. Uso: python3 recorta.py"""
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
R = '../../../assets/img/relogios/'  # rodar de dentro de panorama/
F = {'gold': 'sg-mini-belle-gold-01', 'silver': 'sg-mini-belle-silver-01', 'boxy': 'sg-boxy-bicolor-01',
     'amber': 'sg-vintage-amber-01', 'casio': 'casio-digital-prateado-01', 'rose': 'rose-real-03', 'd21': 'design21-real-02'}
ses = new_session('isnet-general-use')
for k, f in F.items():
    im = Image.open(R + f + '.jpg').convert('RGB')
    m = np.asarray(remove(im, session=ses, only_mask=True)).astype(np.float32) / 255
    b = (m > .35).astype(np.uint8)
    b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cnt, _ = cv2.findContours(b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cnt, key=cv2.contourArea); z = np.zeros_like(b); cv2.drawContours(z, [c], -1, 1, -1)
    z = cv2.erode(z, np.ones((7, 7), np.uint8))  # tira a franja creme da almofada
    a = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.0)
    out = im.copy(); out.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    out = out.crop(out.getbbox()); out.save(f'rec/{k}.png'); print(k, out.size)

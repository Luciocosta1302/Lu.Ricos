"""Pôster em 5 passos: prepara a foto com meio-tom, o recorte alinhado e a cor do título.
Uso: python3 prepara.py ../../assets/img/relogios/riviera-02.jpg 0.27
     (o segundo número corta o topo da foto, em fração, para o relógio ficar perto do título)"""
import sys, colorsys, numpy as np
from PIL import Image, ImageOps, ImageDraw
from rembg import remove, new_session
arq, corte = sys.argv[1], float(sys.argv[2] if len(sys.argv) > 2 else .27)
src = ImageOps.exif_transpose(Image.open(arq)).convert('RGB'); w, h = src.size
src = src.crop((0, int(h * corte), w, h))
W = 1080; foto = src.resize((W, int(src.height * W / src.width)), Image.LANCZOS); H = foto.height
# recorte do assunto, no mesmo tamanho e lugar da foto
mask = remove(foto, session=new_session('isnet-general-use'), only_mask=True).convert('L')
rec = foto.copy(); rec.putalpha(mask); rec.save('recorte.png')
# meio-tom: pontos que crescem de cima para baixo até virar foto cheia (42% da altura)
img = Image.new('L', (W, H), 0); d = ImageDraw.Draw(img); fim = int(H * .42); cel = 14
for y in range(0, H, cel):
    g = min(1, y / fim)
    if g >= 1: d.rectangle([0, y, W, H], fill=255); break
    for x in range(0, W, cel):
        r = cel * .72 * g ** .9
        if r > .4: d.ellipse([x + cel / 2 - r, y + cel / 2 - r, x + cel / 2 + r, y + cel / 2 + r], fill=255)
foto.putalpha(img); foto.save('foto-meio-tom.png')
# cor do título: o tom saturado mais frequente da foto
q = np.asarray(src.resize((120, int(120 * src.height / src.width)))).reshape(-1, 3).astype(float)
hsv = np.array([colorsys.rgb_to_hsv(*(p / 255)) for p in q]); ok = (hsv[:, 1] > .45) & (hsv[:, 2] > .18) & (hsv[:, 2] < .75)
hues = (hsv[ok, 0] * 12).astype(int); cor = q[ok][hues == np.bincount(hues).argmax()].mean(0).astype(int)
open('cor.txt', 'w').write('#%02x%02x%02x' % tuple(cor))
print('altura da foto', H, '→ no poster.html, top =', 1350 - H + 40, '· cor', open('cor.txt').read())

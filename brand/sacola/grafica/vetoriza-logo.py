"""Vetoriza a logo LU.RICOS (PNG 2502 px) em SVG com potrace: letras e ponto vermelho em camadas separadas.
Uso: python3 vetoriza-logo.py  -> logo-lu-ricos-branca.svg (letras brancas) e logo-lu-ricos-grafite.svg"""
import numpy as np, potrace
from PIL import Image
im = np.array(Image.open('../../logo-lu-ricos-preta.png').convert('RGBA')).astype(int)
r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
vermelho = (a > 128) & (r > 120) & (g < 110)
letras = (a > 128) & ~vermelho & (r + g + b < 380)
H, W = a.shape
def caminho(mask):
    bm = potrace.Bitmap(~mask)  # o potracer trata False como tinta
    pl = bm.trace(turdsize=20, alphamax=1.0, opticurve=True, opttolerance=0.2)
    d = []
    for c in pl:
        s = c.start_point; d.append(f'M{s.x:.2f},{s.y:.2f}')
        for seg in c.segments:
            if seg.is_corner:
                d.append(f'L{seg.c.x:.2f},{seg.c.y:.2f}L{seg.end_point.x:.2f},{seg.end_point.y:.2f}')
            else:
                d.append(f'C{seg.c1.x:.2f},{seg.c1.y:.2f} {seg.c2.x:.2f},{seg.c2.y:.2f} {seg.end_point.x:.2f},{seg.end_point.y:.2f}')
        d.append('Z')
    return ''.join(d)
pl, pv = caminho(letras), caminho(vermelho)
ys, xs = np.where(letras | vermelho); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
for nome, cor in [('branca', '#ffffff'), ('grafite', '#1d1b18')]:
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {x1-x0} {y1-y0}">'
           f'<path fill="{cor}" fill-rule="evenodd" d="{pl}"/><path fill="#cc2744" d="{pv}"/></svg>')
    open(f'logo-lu-ricos-{nome}.svg', 'w').write(svg)
print('ok', W, H, 'recorte', x0, y0, x1, y1)

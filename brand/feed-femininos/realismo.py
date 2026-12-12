"""Deixa uma imagem de produto gerada por IA com cara de foto de celular de verdade.
O que faz (tudo sutil, nada que mude o relógio):
  1. Corta o brilho "estourado" e plástico dos reflexos (curva nas altas luzes).
  2. Textura de tecido/papel no fundo, com fiapos e pontinhos de poeira.
  3. Marca de dedo leve no vidro e microrriscos na caixa.
  4. Desfoque de profundidade: nítido no mostrador, suave nas pontas da pulseira.
  5. Aberração cromática de lente nas bordas, vinheta leve.
  6. Ruído de sensor (mais forte nas sombras), leve inclinação e compressão JPEG.
Uso: python3 realismo.py entrada.png saida.jpg cx cy   (cx, cy = centro do mostrador em fração da imagem)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ent, sai = sys.argv[1], sys.argv[2]
cx, cy = float(sys.argv[3]), float(sys.argv[4])
rng = np.random.default_rng(7)
im = Image.open(ent).convert('RGB')
im = im.rotate(-0.7, resample=Image.BICUBIC, expand=False, fillcolor=(40, 26, 16))
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255

# 1. altas luzes menos "perfeitas": comprime o topo e tira um pouco do brilho difuso (bloom)
lum = a.mean(axis=2, keepdims=True)
a = np.where(a > .78, .78 + (a - .78) * .55, a)
glow = ndimage.gaussian_filter(np.clip(lum - .7, 0, 1), 18)
a = a - glow * .25

# máscara do fundo (tecido marrom escuro, pouco saturado e escuro) x relógio (metal claro)
sat = a.max(2) - a.min(2)
fundo = ((a.mean(2) < .42) & (sat < .35)).astype(np.float32)
fundo = ndimage.gaussian_filter(ndimage.binary_opening(fundo > .5, iterations=3).astype(np.float32), 4)

# 2a. textura de tecido (ruído fino + trama quase invisível)
fino = ndimage.gaussian_filter(rng.standard_normal((H, W)), .8)
trama = np.sin(np.arange(W)[None, :] * .9 + rng.standard_normal((H, 1)) * .3) * np.sin(np.arange(H)[:, None] * .9)
tex = (fino * .022 + trama * .006)[..., None]
a = a + tex * fundo[..., None]
# manchinhas de luz desigual no tecido
manchas = ndimage.gaussian_filter(rng.standard_normal((H // 8 + 1, W // 8 + 1)), 6)
manchas = np.kron(manchas, np.ones((8, 8)))[:H, :W]
a = a * (1 + manchas[..., None] * .35 * fundo[..., None])

# 2b. fiapos (curvinhas claras, finas e semitransparentes) e poeira só no fundo
lay = np.zeros((H, W), np.float32)
for _ in range(9):
    x, y = rng.uniform(0, W), rng.uniform(0, H)
    if fundo[int(y), int(x)] < .8: continue
    ang = rng.uniform(0, np.pi * 2); L = rng.uniform(25, 70); curv = rng.uniform(-.05, .05)
    for s in np.linspace(0, L, int(L * 2)):
        ang += curv; x += np.cos(ang) * .5; y += np.sin(ang) * .5
        if 0 <= int(y) < H and 0 <= int(x) < W: lay[int(y), int(x)] = rng.uniform(.4, .9)
for _ in range(70):
    x, y = int(rng.uniform(0, W)), int(rng.uniform(0, H))
    if fundo[y, x] > .8: lay[y, x] = max(lay[y, x], rng.uniform(.3, 1.0))
lay = ndimage.gaussian_filter(lay, .7) * 1.6
a = a + lay[..., None] * np.array([.55, .5, .45]) * .5

# 3. marca de dedo no vidro (manchinha clara, baixa opacidade) e microrriscos no metal
X, Y = np.meshgrid(np.arange(W), np.arange(H))
px, py = cx * W - W * .035, cy * H - H * .03
dedo = np.exp(-(((X - px) / (W * .045)) ** 2 + ((Y - py) / (H * .028)) ** 2))
dedo *= (.6 + .4 * np.sin(np.hypot(X - px, Y - py) * .9)) * .045   # sulcos da digital
a = a + dedo[..., None]
riscos = np.zeros((H, W), np.float32)
metal = (a.mean(2) > .55) & (fundo < .2)
for _ in range(45):
    x, y = rng.uniform(0, W), rng.uniform(0, H)
    if not metal[int(y), int(x)]: continue
    ang = rng.uniform(0, np.pi); L = rng.uniform(6, 22)
    for s in np.linspace(0, L, int(L * 2)):
        xi, yi = int(x + np.cos(ang) * s), int(y + np.sin(ang) * s)
        if 0 <= yi < H and 0 <= xi < W: riscos[yi, xi] = .5
a = a + ndimage.gaussian_filter(riscos, .5)[..., None] * .12

# 4. profundidade de campo: nítido no mostrador, mais suave longe dele
d = np.hypot((X - cx * W) / W, (Y - cy * H) / H)
k = np.clip((d - .16) / .3, 0, 1)[..., None]
borrado = np.stack([ndimage.gaussian_filter(a[..., c], 2.6) for c in range(3)], 2)
a = a * (1 - k) + borrado * k

# 5. aberração cromática nas bordas e vinheta
desl = 1.4
r = ndimage.shift(a[..., 0], (0, 0), order=1)
zr = ndimage.zoom(a[..., 0], 1 + desl / W, order=1)
zb = ndimage.zoom(a[..., 2], 1 - desl / W, order=1)
def centra(z):
    h, w = z.shape
    if h >= H: y0, x0 = (h - H) // 2, (w - W) // 2; return z[y0:y0 + H, x0:x0 + W]
    out = np.pad(z, (((H - h) // 2, H - h - (H - h) // 2), ((W - w) // 2, W - w - (W - w) // 2)), mode='edge'); return out
a = np.stack([centra(zr), a[..., 1], centra(zb)], 2)
vin = 1 - .22 * np.clip(np.hypot((X / W - .5) * 1.1, (Y / H - .5)) * 1.6 - .2, 0, 1) ** 1.6
a = a * vin[..., None]

# 6. ruído de sensor (luminância + um pouco de cor), mais forte nas sombras; balanço levemente quente
sombra = 1.4 - np.clip(a.mean(2, keepdims=True), 0, 1)
ruido = ndimage.gaussian_filter(rng.standard_normal((H, W, 1)), .6) * .022 + rng.standard_normal((H, W, 3)) * .006
a = a + ruido * sombra
a = a * np.array([1.015, 1.0, .975])
out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=35, threshold=2))
out = out.resize((1080, int(1080 * H / W)), Image.LANCZOS)
out.save(sai, quality=86, subsampling=2)
print('ok', sai, out.size)

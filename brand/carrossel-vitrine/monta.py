"""Vitrine LU.RICOS v2: os 6 nichos vêm da IA (Nano Banana 3) com a FOTO REAL de cada relógio como referência,
todos no MESMO nicho vermelho e na mesma almofada alta (como nas caixas da loja). Daqui saem:
- fundos/bg-3..8: close de cada nicho, enquadrado pela almofada (mesmo tamanho em todos)
- fundos/bg-2 e bg-9: a parede montada com os 6 nichos reais da IA
- fundos/bg-1: a fachada com os 6 nichos na janela"""
import numpy as np, cv2
from PIL import Image, ImageEnhance
ESC = {'gold': 'ia/gold-a.jpg', 'silver': 'ia/silver-a.jpg', 'boxy': 'ia/boxy-a.jpg',
       'amber': 'ia/amber-a.jpg', 'casio': 'ia/casio-a.jpg', 'd21': 'ia/d21-b.jpg'}
ORDEM = ['gold', 'silver', 'boxy', 'amber', 'casio', 'd21']
NICHO = (184, 382, 1632, 1885)  # caixa do nicho com a moldura de bronze (igual em todos)

def almofada(path):
    im = cv2.imread(path); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 1] < 75) & (hsv[..., 2] > 140)).astype(np.uint8)
    m[:, :300] = 0; m[:, 1520:] = 0; m[:500] = 0; m[1860:] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, l, st, _ = cv2.connectedComponentsWithStats(m)
    x, y, w, h, a = st[1 + np.argmax(st[1:, 4])]
    return x, y, w, h

def close(path, out):
    x, y, w, h = almofada(path); im = Image.open(path).convert('RGB')
    cw = w * 2.55; ch = cw * 1.25; cx = x + w / 2; cy = y + h / 2
    x0 = min(max(cx - cw / 2, 0), im.width - cw); y0 = min(max(cy - ch * .56, 448), im.height - ch)  # começa dentro do vermelho (abaixo do bronze)
    im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((1080, 1350), Image.LANCZOS).save(out, quality=93)
    return (x, y, w, h)

for i, k in enumerate(ORDEM, 3):
    print(k, close(ESC[k], f'fundos/bg-{i}.jpg'))

def nicho(k):
    return Image.open(ESC[k]).convert('RGB').crop(NICHO)

# parede: os 6 nichos da IA no lugar dos buracos da parede gerada
p = Image.open('cenarios/parede.jpg').convert('RGB')
CENTROS = [(629, 541), (1188, 540), (629, 1087), (1188, 1086), (629, 1633), (1188, 1632)]
H = 470; W = round(H * (NICHO[2] - NICHO[0]) / (NICHO[3] - NICHO[1]))
for k, (cx, cy) in zip(ORDEM, CENTROS):
    n = nicho(k).resize((W, H), Image.LANCZOS)
    # sombra leve em volta, como nicho embutido na pedra
    sh = Image.new('L', (W + 40, H + 40), 0); sh.paste(255, (20, 26, W + 20, H + 26))
    from PIL import ImageFilter
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    p.paste(Image.new('RGB', sh.size, (60, 45, 35)), (cx - W // 2 - 20, cy - H // 2 - 20), sh.point(lambda v: int(v * .35)))
    p.paste(n, (cx - W // 2, cy - H // 2))
p.resize((1080, 1350), Image.LANCZOS).save('fundos/bg-9.jpg', quality=93)
p.save('fundos/parede-cheia.jpg', quality=93)

# fachada: os nichos da IA, pequenos, dentro da janela (com um véu de vidro por cima)
f = Image.open('cenarios/fachada.jpg').convert('RGB'); orig = f.copy()
JAN = [(759, 964), (1057, 964), (759, 1265), (1057, 1265), (759, 1565), (1057, 1565)]
h2 = 240; w2 = round(h2 * W / H)
for k, (cx, cy) in zip(ORDEM, JAN):
    n = ImageEnhance.Brightness(nicho(k).resize((w2, h2), Image.LANCZOS)).enhance(.92)
    f.paste(n, (cx - w2 // 2, cy - h2 // 2))
f = Image.blend(f, orig, .12)  # reflexo do vidro
f.save('fundos/fachada-cheia.jpg', quality=93)
f.resize((1080, 1350), Image.LANCZOS).save('fundos/bg-1.jpg', quality=93)
print('ok')

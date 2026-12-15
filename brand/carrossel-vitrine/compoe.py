"""Vitrine LU.RICOS: cola o RECORTE DA FOTO REAL de cada relógio na almofada do cenário feito por IA.
O cenário é ilustrativo; o relógio não é redesenhado. Saída: fundos/bg-N.jpg (1080×1350)."""
import numpy as np, cv2
from PIL import Image, ImageFilter
C = 'cenarios/'

def carrega(k):
    im = Image.open(f'rec/{k}.png').convert('RGBA'); a = np.asarray(im)[..., 3]
    larg = (a > 128).sum(1); h = len(larg); faixa = larg[int(h*.15):int(h*.85)]
    # centro da caixa = faixa de linhas mais largas (caixa + coroa)
    lim = faixa.max() * .9; rows = np.where(faixa >= lim)[0] + int(h*.15)
    return im, int(rows.mean())

def cola(bg, k, cx, top, bot, larg_alvo, quente=(1.0, 1.0, 1.0), clip=True):
    im, cy = carrega(k)
    s = larg_alvo / im.width
    im = im.resize((round(im.width*s), round(im.height*s)), Image.LANCZOS); cy = round(cy*s)
    arr = np.asarray(im).astype(np.float32)
    arr[..., :3] *= np.array(quente); arr = np.clip(arr, 0, 255)
    a = arr[..., 3] / 255
    if clip:
        # a pulseira dá a volta na almofada (cilindro): linha a uma distância d do centro aparece em R·sen(d/R)
        R = (bot - top) / 2 * .97
        yo = np.arange(-int(R), int(R) + 1)
        src = cy + R * np.arcsin(np.clip(yo / R, -1, 1))
        mapy = np.repeat(src[:, None], im.width, 1).astype(np.float32)
        mapx = np.repeat(np.arange(im.width)[None, :], len(yo), 0).astype(np.float32)
        arr = cv2.remap(arr, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        luz = np.sqrt(np.clip(1 - (yo / R) ** 2, 0, 1))[:, None]  # escurece onde a curva foge da luz
        arr[..., :3] *= (.55 + .45 * luz)[:, :, None]
        a = arr[..., 3] / 255
        borda = np.clip((R - np.abs(yo)) / (R * .05), 0, 1)[:, None]
        a = a * borda
        x0 = round(cx - im.width/2); y0 = round((top + bot) / 2 - R)
    else:
        x0 = round(cx - im.width/2); y0 = round((top+bot)/2 - cy)
    # sombra macia na almofada
    sh = Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(max(2, larg_alvo*.03)))
    shn = np.asarray(sh).astype(np.float32)/255*.38
    B = np.asarray(bg).astype(np.float32)
    dy = round(larg_alvo*.035)
    def blit(dst, src_rgb, alpha, ox, oy):
        h, w = alpha.shape; X0, Y0 = max(ox, 0), max(oy, 0); X1, Y1 = min(ox+w, dst.shape[1]), min(oy+h, dst.shape[0])
        sa = alpha[Y0-oy:Y1-oy, X0-ox:X1-ox][..., None]
        if src_rgb is None: dst[Y0:Y1, X0:X1] *= (1 - sa)
        else: dst[Y0:Y1, X0:X1] = dst[Y0:Y1, X0:X1]*(1-sa) + src_rgb[Y0-oy:Y1-oy, X0-ox:X1-ox]*sa
    blit(B, None, shn, x0, y0+dy)
    blit(B, arr[..., :3], a, x0, y0)
    return Image.fromarray(np.clip(B, 0, 255).astype(np.uint8))

def recorta(im, cx, cy, w, py=.55):  # janela 4:5; (cx, cy) fica a py da altura
    h = w*1.25; x0 = int(min(max(cx-w/2, 0), im.width-w)); y0 = int(min(max(cy-h*py, 0), im.height-h))
    return im.crop((x0, y0, int(x0+w), int(y0+h))).resize((1080, 1350), Image.LANCZOS)

QUENTE = (1.04, 1.0, 0.95)
# almofadas da parede (detectadas) e da fachada
PAREDE = [(634,1182,644,708), (1181,1182,644,706), (635,1183,1175,1242), (1181,1181,1175,1241), (635,1183,1690,1760), (1182,1181,1705,1765)]
FACH = [(762,1032,1010,1040), (1054,1032,1010,1039), (762,1032,1303,1335), (1055,1032,1303,1333), (762,1032,1597,1629), (1055,1032,1597,1629)]
ORDEM = ['gold', 'silver', 'boxy', 'amber', 'casio', 'd21']

# 1 · fachada
f = Image.open(C+'fachada.jpg').convert('RGB')
for k, (cx, _, t, b) in zip(ORDEM, FACH):
    f = cola(f, k, cx, t, b, 30 if k != 'casio' else 33, QUENTE)
f.resize((1080, 1350), Image.LANCZOS).save('fundos/bg-1.jpg', quality=93)
# 2 e 9 · parede (os dois slides usam a parede inteira)
p = Image.open(C+'parede.jpg').convert('RGB')
for k, (cx, _, t, b) in zip(ORDEM, PAREDE):
    p = cola(p, k, cx, t, b, 92 if k != 'casio' else 100, QUENTE)
p.save('fundos/parede-cheia.jpg', quality=93)
p.resize((1080, 1350), Image.LANCZOS).save('fundos/bg-9.jpg', quality=93)
# 3–8 · um nicho por relógio: (cenário, almofada x0,x1,top,bot)
NICHO = {'vermelho': (638, 1180, 1378, 1730), 'creme': (640, 1190, 1377, 1840), 'grafite': (609, 1202, 1450, 1805)}
PLANO = [('gold', 'grafite'), ('silver', 'vermelho'), ('boxy', 'creme'), ('amber', 'grafite'), ('casio', 'vermelho'), ('d21', 'creme')]
for i, (k, n) in enumerate(PLANO, 3):
    x0, x1, t, b = NICHO[n]; im = Image.open(C+f'nicho-{n}.jpg').convert('RGB')
    w = (x1-x0) * (.50 if k != 'casio' else .56)
    im = cola(im, k, (x0+x1)/2, t, b, w, QUENTE)
    recorta(im, (x0+x1)/2, (t+b)/2, 1000, .64).save(f'fundos/bg-{i}.jpg', quality=93)
print('ok')

#!/usr/bin/env python3
"""Realce de foto de produto (sem IA, a foto continua real).

Regras de foto de produto aplicadas (ver brand/fotos-realce/regras.md):
  1. Fundo neutro: tira o tom amarelado/esverdeado (balanço de branco pelo fundo claro).
  2. Exposição: o branco do fundo vira branco limpo, sem estourar o produto.
  3. Produto é a área mais viva: contraste local (CLAHE). SEM vinheta (parece sujeira).
  4. Nitidez: tira o ruído de pouca luz primeiro, depois afia.
  5. Cor fiel com um pouco de vida: vibrance só nas cores fracas (ouro, couro, ponteiro azul).

Uso: python3 scripts/realce-foto.py entrada.jpg saida.jpg [--forca 1.0]
"""
import sys, argparse
import numpy as np, cv2


def balanco_branco(img):
    """Acha os pixels claros e pouco saturados (o fundo/almofada) e deixa neutros."""
    f = img.astype(np.float32)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    lum = f.mean(axis=2)
    lim = np.percentile(lum, 75)
    m = (lum >= lim) & (hsv[..., 1] < 90) & (lum < 252)
    if m.sum() < 500:
        m = lum >= lim
    med = np.array([f[..., c][m].mean() for c in range(3)])  # B,G,R
    alvo = med.mean()
    # neutro com um fio de calor (branco "papel", não azulado)
    ganho = alvo / med * np.array([0.985, 1.0, 1.012])
    return np.clip(f * ganho, 0, 255), m


def exposicao(f, m, branco=246):
    """Leva o fundo claro ao branco limpo e abre os meios-tons."""
    lum = f.mean(axis=2)
    ref = np.percentile(lum[m], 60) if m.sum() else np.percentile(lum, 90)
    g = min(branco / max(ref, 1), 1.6)
    f = f * g
    # curva suave: protege as altas (reflexo do metal) e abre o meio
    x = np.clip(f / 255.0, 0, 1)
    x = np.where(x < 0.9, x, 0.9 + (x - 0.9) * 0.6 / (1 + (x - 0.9) * 4))
    x = x ** 0.94
    return np.clip(x * 255, 0, 255)


def contraste_local(img, clip=1.6):
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    l2 = cv2.createCLAHE(clipLimit=clip, tileGridSize=(8, 8)).apply(l)
    l = cv2.addWeighted(l, 0.45, l2, 0.55, 0)
    return cv2.cvtColor(cv2.merge([l, a, b]), cv2.COLOR_LAB2BGR)


def vibrance(img, k=0.22):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    s = hsv[..., 1] / 255.0
    s = s + k * s * (1 - s) * 1.6
    hsv[..., 1] = np.clip(s * 255, 0, 255)
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def nitidez(img):
    img = cv2.fastNlMeansDenoisingColored(img, None, 2, 2, 5, 13)
    f = img.astype(np.float32)
    # micro-contraste (clareza) + nitidez fina
    b1 = cv2.GaussianBlur(f, (0, 0), 12)
    f = f + 0.18 * (f - b1)
    b2 = cv2.GaussianBlur(f, (0, 0), 1.1)
    f = f + 0.6 * (f - b2)
    return np.clip(f, 0, 255).astype(np.uint8)


def vinheta(img, forca=0.10):
    h, w = img.shape[:2]
    y, x = np.ogrid[:h, :w]
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    v = 1 - forca * np.clip((d - 0.45) / 0.55, 0, 1) ** 1.6
    return np.clip(img.astype(np.float32) * v[..., None], 0, 255).astype(np.uint8)


def sombras(img, abre=0.45, detalhe=1.25):
    """Mapeamento de tons local: abre as sombras (luz de estúdio 'preenchendo')
    sem achatar, e reforça o detalhe do metal e do mostrador."""
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0] / 255.0
    base = cv2.bilateralFilter(L, 0, 0.12, 18)
    det = L - base
    # sombra sobe, alta quase parada
    base2 = base + abre * (1 - base) ** 2 * base ** 0.5 * (1 - base) * 1.6
    L2 = np.clip(base2 + det * detalhe, 0, 1)
    lab[..., 0] = L2 * 255
    return cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


_sessao = None


def mascara_produto(img):
    """Recorte do relógio (rembg/isnet). Nitidez só no produto, fundo liso."""
    global _sessao
    try:
        from rembg import remove, new_session
    except ImportError:
        return None
    if _sessao is None:
        _sessao = new_session("isnet-general-use")
    from PIL import Image
    rgb = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    a = np.array(remove(rgb, session=_sessao, only_mask=True)).astype(np.float32) / 255
    a = cv2.GaussianBlur(cv2.dilate(a, np.ones((5, 5), np.uint8)), (0, 0), 3)
    return np.clip(a, 0, 1)[..., None]


def fundo_liso(img):
    """Fundo (almofada) sem granulado: tira ruído forte, mantém a forma."""
    return cv2.bilateralFilter(cv2.fastNlMeansDenoisingColored(img, None, 6, 6, 7, 21), 9, 30, 9)


def realca(img, forca=1.0):
    f, m = balanco_branco(img)
    f = exposicao(f, m)
    out = f.astype(np.uint8)
    out = sombras(out, 0.45 * forca)
    out = contraste_local(out)
    out = vibrance(out, 0.28 * forca)
    a = mascara_produto(img)
    if a is not None:
        prod = nitidez(out)
        out = (prod * a + fundo_liso(out) * (1 - a)).astype(np.uint8)
    else:
        out = nitidez(out)
    # sem vinheta: o dono acha que parece sujeira na foto (15/12)
    if forca < 1:
        out = cv2.addWeighted(out, forca, img, 1 - forca, 0)
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada")
    ap.add_argument("saida")
    ap.add_argument("--forca", type=float, default=1.0)
    a = ap.parse_args()
    img = cv2.imread(a.entrada)
    if img is None:
        sys.exit("não abri " + a.entrada)
    cv2.imwrite(a.saida, realca(img, a.forca), [cv2.IMWRITE_JPEG_QUALITY, 92])

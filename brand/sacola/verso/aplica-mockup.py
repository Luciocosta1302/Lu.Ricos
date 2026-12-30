"""Aplica a arte do verso (arte-verso-transp.png) na frente lisa da sacola (sacola-lisa.jpg) com perspectiva
e a luz do próprio papel. Saída: sacola-verso.jpg. Os cantos da face foram medidos na imagem."""
import cv2, numpy as np
bag = cv2.imread('sacola-lisa.jpg').astype(np.float32)
# limpa o "fantasma" da logo antiga: no miolo da face, troca por uma versão bem desfocada (mantém a luz) + grão de papel
_face = np.float32([[404, 884], [1320, 924], [1272, 2064], [358, 1938]])
_m = np.zeros(bag.shape[:2], np.uint8); cv2.fillConvexPoly(_m, _face.astype(np.int32), 255)
_m = cv2.erode(_m, np.ones((61, 61), np.uint8)); _m[:1080] = 0; _m[1690:] = 0          # só a área entre as argolas e a dobra de baixo
_mf = cv2.GaussianBlur(_m.astype(np.float32) / 255, (0, 0), 20)[..., None]
_liso = cv2.GaussianBlur(bag, (0, 0), 28) + np.random.default_rng(7).normal(0, 2.6, bag.shape[:2] + (1,)).astype(np.float32)
bag = bag * (1 - _mf) + _liso * _mf
art = cv2.imread('arte-verso-transp.png', cv2.IMREAD_UNCHANGED).astype(np.float32)
h, w = art.shape[:2]
src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
dst = np.float32([[404, 884], [1320, 924], [1272, 2064], [358, 1938]])   # TL, TR, BR, BL da face da frente
M = cv2.getPerspectiveTransform(src, dst)
H, W = bag.shape[:2]
wa = cv2.warpPerspective(art, M, (W, H), flags=cv2.INTER_AREA, borderValue=(0, 0, 0, 0))
rgb, a = wa[..., :3], wa[..., 3:4] / 255.0
# luz do papel: luminância da sacola relativa à mediana da face
lum = cv2.cvtColor(bag.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
mask = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(mask, dst.astype(np.int32), 255)
med = np.median(lum[mask > 0])
shade = np.clip(cv2.GaussianBlur(lum, (0, 0), 18) / med, .72, 1.18)[..., None]
ink = np.clip(rgb * (0.86 + 0.14 * shade) * shade ** 0.6, 0, 255)
a = cv2.GaussianBlur(a, (0, 0), 0.7)[..., None] if a.ndim == 2 else cv2.GaussianBlur(a[..., 0], (0, 0), 0.7)[..., None]
out = bag * (1 - a * 0.97) + ink * (a * 0.97)
# grão leve do papel por cima da tinta
noise = np.random.default_rng(3).normal(0, 2.2, (H, W, 1)).astype(np.float32)
out = np.clip(out + noise * a, 0, 255).astype(np.uint8)
cv2.imwrite('sacola-verso.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 93])
print('QR lido no mockup:', cv2.QRCodeDetector().detectAndDecode(out)[0])

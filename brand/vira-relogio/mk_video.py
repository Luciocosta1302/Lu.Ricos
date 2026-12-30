"""Gera brand/vira-relogio/video.html ("Vira o seu relógio e olha o fundo") a partir do motor do vídeo do Snoopy
(brand/animacao-snoopy/v2/video-v6.html), no estilo do vídeo de referência "pinga uma gota d'água":
título no topo de cada cena, relógio real no centro, anotações à mão em vermelho e uma régua desenhada.
Tema: resistência à água e aço inox (o que está gravado no fundo dos relógios), fechando na LU.RICOS.
Uso: python3 mk_video.py
"""
import re

src = open('../animacao-snoopy/v2/video-v6.html', encoding='utf-8').read()

def troca(a, b, n=1):
    global src
    assert src.count(a) == n, (src.count(a), a[:90])
    src = src.replace(a, b)

def entre(ini, fim, novo):
    global src
    i = src.index(ini); j = src.index(fim, i)
    src = src[:i] + novo + src[j:]

V2 = '../animacao-snoopy/v2/'
troca('url(../ref/papel.jpg)', 'url(../animacao-snoopy/ref/papel.jpg)')
troca("const I5 = 'img5/';", f"const I5 = '{V2}img5/';")
troca("const N = 'nasa/', R = '../ref/', P = '../nasa/', I = 'img/';",
      "const R = '../../assets/img/relogios/', K = '../recortes-png/', H = 'img/', I = '" + V2 + "img/';")
troca('<img src="../ref/foguete-snoopy.png" style="width:100%;height:100%">', '')
src = re.sub(r"const DUR = \[[^\]]*\];[^\n]*", "const DUR = [3.343, 2.689, 3.73, 5.12, 7.178, 4.225, 7.439, 3.208];", src, count=1)

EXTRA = r'''
/* título fixo no topo, com marca-texto amarelo (como no vídeo de referência) */
const titulo = (t, tam = 86) => `<div style="text-align:center"><span class="head" style="display:inline;font-size:${tam}px;font-stretch:78%;text-transform:uppercase;letter-spacing:-.01em;background:linear-gradient(transparent 58%, #ffd93b 58%, #ffd93b 92%, transparent 92%);padding:0 10px">${t}</span></div>`;
/* fundo de relógio em aço, com texto gravado em volta */
const fundoRel = (grav, centro = '') => `<svg viewBox="0 0 400 400" width="100%" height="100%"><defs><radialGradient id="ac" cx="40%" cy="35%"><stop offset="0" stop-color="#f6f6f4"/><stop offset=".55" stop-color="#b9bab6"/><stop offset="1" stop-color="#7d7e7a"/></radialGradient><path id="anel" d="M200 200 m-138 0 a138 138 0 1 1 276 0 a138 138 0 1 1 -276 0"/></defs>
  <circle cx="200" cy="200" r="190" fill="url(#ac)" stroke="#5f605c" stroke-width="6"/>${Array.from({ length: 24 }, (_, i) => `<rect x="196" y="6" width="8" height="18" rx="2" fill="#8c8d89" transform="rotate(${i * 15} 200 200)"/>`).join('')}
  <circle cx="200" cy="200" r="160" fill="none" stroke="#8c8d89" stroke-width="2"/><circle cx="200" cy="200" r="112" fill="none" stroke="#8c8d89" stroke-width="2"/>
  <text font-family="Martian Mono" font-size="19" letter-spacing="3" fill="#4f504c"><textPath href="#anel" startOffset="0">${grav}</textPath></text>
  <text x="200" y="210" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="40" fill="#4f504c">${centro}</text></svg>`;
/* régua de resistência à água: 4 faixas com ícone */
const COLS = [['💧', 'WR · 30 m'], ['🖐️', '50 m'], ['🏊', '100 m'], ['🤿', '200 m']];
const regua = `<div style="position:relative;width:100%;height:100%">
  <div style="position:absolute;left:30px;right:30px;top:150px;height:10px;border-radius:5px;background:#1b1b1c"></div>
  ${COLS.map(([e, l], i) => `<div style="position:absolute;left:${30 + i * 260}px;width:240px;top:0;text-align:center"><div style="font-family:'Noto Color Emoji';font-size:90px;line-height:1">${e}</div>
    <div style="width:6px;height:44px;background:#1b1b1c;margin:16px auto 0"></div><div class="mono" style="font-size:30px;margin-top:22px;letter-spacing:.04em">${l}</div></div>`).join('')}</div>`;
const marcador = `<svg viewBox="0 0 100 120" width="100%" height="100%"><path d="M50 116 L12 40 A44 44 0 1 1 88 40 Z" fill="#cc2744"/><circle cx="50" cy="44" r="16" fill="#fff"/></svg>`;
/* ícone grande com selo de certo (verde) ou errado (vermelho) */
const icone = (e, ok) => `<div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-family:'Noto Color Emoji';font-size:150px;line-height:1">${e}
  <div style="position:absolute;right:6%;bottom:2%;width:96px;height:96px;border-radius:50%;background:${ok ? '#2f9e5b' : '#cc2744'};color:#fff;font:900 70px/96px Archivo;text-align:center;box-shadow:0 8px 16px rgba(0,0,0,.2)">${ok ? '✓' : '✕'}</div></div>`;
/* retângulo desenhado à mão (marca uma linha da página) */
const marca = (w, h) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%"><path class="traco" d="M14 ${h * .3} Q10 6 40 7 L${w - 30} 5 Q${w - 6} 6 ${w - 8} ${h * .45} L${w - 10} ${h - 18} Q${w - 8} ${h - 5} ${w - 40} ${h - 7} L36 ${h - 6} Q9 ${h - 6} 11 ${h * .6} Z" fill="none" stroke="#cc2744" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
/* celular com o print da página */
const celular = src => `<div style="width:100%;height:100%;border-radius:46px;background:#111214;padding:22px;box-sizing:border-box;box-shadow:0 30px 60px rgba(0,0,0,.3)"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:top;border-radius:26px;display:block"></div>`;
const interroga = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:900 460px/1 Archivo, sans-serif;color:#cc2744;text-shadow:0 20px 60px rgba(204,39,68,.4)">?</div>`;
const logoLR = txt('head', 'LU<span style="display:inline-block;width:24px;height:24px;background:#cc2744;margin:0 8px"></span>RICOS', 'font-size:130px;font-stretch:125%;letter-spacing:-.02em;text-align:center');
'''

CENAS = r'''const C = [
 /* 0 · Vira o seu relógio e olha o fundo. Tá escrito water resist? */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Vira o seu relógio'), out: W(3.05) },
   { x: 290, y: 600, w: 500, h: 500, at: 0, anim: 'grow', html: '<div class="sol" style="width:100%;height:100%"></div>', out: W(1.6), z: 1 },
   { x: 310, y: 470, w: 460, h: 820, at: 0, anim: 'flip', html: img(K + 'riviera.png'), out: W(1.6), sfx: 'whoosh' },
   { x: 160, y: 480, w: 760, h: 760, at: W(1.64), anim: 'up', html: foto(H + 'rosa-fundo.jpg', false, '50% 50%'), r: -3, out: W(3.05), sfx: 'papel' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(3.12), anim: 'pop', html: titulo('Tá escrito?') },
   { x: 190, y: 480, w: 700, h: 700, at: W(3.12), anim: 'spin', html: fundoRel('WATER RESIST 50M · STAINLESS STEEL BACK · ', 'WR 50M'), sfx: 'whoosh' },
   { x: 300, y: 720, w: 480, h: 220, at: W(3.56), anim: 'fade', html: circulo, fn: 'tracar', z: 4 },
 ]},
 /* 1 · Se não tiver nada escrito, nem lava a mão com ele. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Nada escrito?') },
   { x: 190, y: 460, w: 700, h: 700, at: 0, anim: 'pop', html: fundoRel(''), sfx: 'pop' },
   { x: 340, y: 560, w: 400, h: 500, at: W(1.08), anim: 'stamp', html: interroga, z: 3, sfx: 'stamp' },
   { x: 640, y: 950, w: 360, h: 300, at: W(2.16), anim: 'pop', html: icone('🖐️', false), z: 5, sfx: 'crack' },
 ]},
 /* 2 · Só water resist, ou trinta metros: aguenta respingo e chuva. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Escala da água') },
   { x: 0, y: 470, w: 1080, h: 320, at: 0, anim: 'up', html: regua, sfx: 'papel' },
   { x: 110, y: 330, w: 80, h: 100, at: W(1.92), anim: 'pop', html: marcador, z: 4, sfx: 'pop' },
   { x: 120, y: 900, w: 360, h: 300, at: W(3.52), anim: 'pop', html: icone('💦', true), sfx: 'pop' },
   { x: 600, y: 900, w: 360, h: 300, at: W(4.08), anim: 'pop', html: icone('🌧️', true), sfx: 'pop' },
 ]},
 /* 3 · Cinquenta metros: lavar a mão e pegar chuva, de boa. Banho quente e piscina, melhor não. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('50 metros') },
   { x: 0, y: 470, w: 1080, h: 320, at: 0, anim: 'fade', html: regua },
   { x: 110, y: 330, w: 80, h: 100, at: 0, anim: 'fade', html: marcador, fn: 'andar', dx: 260, z: 4, sfx: 'whoosh' },
   { x: 40, y: 880, w: 250, h: 230, at: W(1.32), anim: 'pop', html: icone('🖐️', true), sfx: 'pop' },
   { x: 290, y: 880, w: 250, h: 230, at: W(2.48), anim: 'pop', html: icone('🌧️', true), sfx: 'pop' },
   { x: 540, y: 880, w: 250, h: 230, at: W(4.0), anim: 'pop', html: icone('🚿', false), sfx: 'crack' },
   { x: 790, y: 880, w: 250, h: 230, at: W(4.64), anim: 'pop', html: icone('🏊', false), sfx: 'crack' },
 ]},
 /* 4 · E isso importa: esses metros não são profundidade de mergulho. É pressão de teste, em laboratório. Muita gente afoga o relógio... */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('E isso importa'), out: W(6.5) },
   { x: 60, y: 560, w: 960, h: 300, at: W(1.28), anim: 'stamp', html: `<div style="text-align:center">${txt('stamp', '50 M ≠ MERGULHO', 'font-size:84px;display:inline-block;background:#efefed;white-space:nowrap')}</div>`, r: -4, out: W(4.1), tit: 1, sfx: 'stamp' },
   { x: 360, y: 900, w: 360, h: 320, at: W(3.4), anim: 'pop', html: icone('🤿', false), out: W(4.1), sfx: 'crack' },
   { x: 0, y: 560, w: 1080, h: 140, at: W(4.4), anim: 'up', html: txt('head', 'pressão de teste', 'font-size:96px;text-align:center;color:#cc2744'), out: W(6.5), sfx: 'pop' },
   { x: 380, y: 760, w: 320, h: 300, at: W(5.52), anim: 'pop', html: icone('🧪', true), out: W(6.5), sfx: 'pop' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(6.56), anim: 'pop', html: titulo('Afogou?') },
   { x: 300, y: 460, w: 480, h: 860, at: W(7.12), anim: 'slam', html: img(K + 'colmeia.png'), fn: 'tremer', sfx: 'splash' },
 ]},
 /* 5 · Agora olha o fundo de novo: se for aço inoxidável, não enferruja com o suor. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Olha o fundo de novo') },
   { x: 160, y: 460, w: 760, h: 760, at: 0, anim: 'up', html: foto(H + 'rosa-fundo.jpg', false, '50% 50%'), r: 2, sfx: 'papel' },
   { x: 520, y: 880, w: 440, h: 360, at: W(.84), anim: 'fade', html: circulo, fn: 'tracar', z: 4, sfx: 'pop' },
   { x: 100, y: 560, w: 880, h: 240, at: W(2.4), anim: 'stamp', html: `<div style="text-align:center">${txt('stamp', 'AÇO INOX', 'font-size:150px;display:inline-block;background:#efefed')}</div>`, r: -5, z: 6, tit: 1, sfx: 'stamp' },
   { x: 640, y: 900, w: 360, h: 320, at: W(3.92), anim: 'pop', html: icone('💦', true), z: 7, sfx: 'pop' },
 ]},
 /* 6 · Aqui na Lu Ricos, cada relógio tem os detalhes escritos na página, com foto real. Tipo esse Technos Riviera: 50 metros e máquina japonesa. */
 { whip: 1, els: [
   { x: 0, y: 210, w: 1080, h: 170, at: 0, anim: 'pop', html: logoLR, out: W(5.2), sfx: 'ding' },
   { x: 70, y: 560, w: 940, h: 301, at: W(1.08), anim: 'up', html: `<div style="width:100%;height:100%;background:#f1f0ec;border-radius:18px;overflow:hidden;box-shadow:0 24px 50px rgba(0,0,0,.18)"><img src="${H}specs-linhas.png" style="width:100%;height:100%;display:block"></div>`, out: W(5.2), sfx: 'papel' },
   { x: 0, y: 900, w: 1080, h: 80, at: W(1.2), anim: 'fade', html: `<div style="text-align:center">${txt('tag', 'página do Technos Riviera · storeluricos.netlify.app', 'display:inline-block;font-size:22px')}</div>`, out: W(5.2) },
   { x: 55, y: 652, w: 970, h: 96, at: W(2.2), anim: 'fade', html: marca(970, 96), fn: 'tracar', out: W(5.2), z: 4, sfx: 'pop' },
   { x: 120, y: 380, w: 840, h: 1050, at: W(5.24), anim: 'right', html: foto(R + 'riviera-02.jpg', false, '50% 45%'), r: 2, sfx: 'papel' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(5.68), anim: 'pop', html: titulo('Technos Riviera', 80) },
   { x: 640, y: 1180, w: 300, h: 90, at: W(7.0), anim: 'pop', html: txt('tag', '50 m', 'display:inline-block;font-size:40px'), r: -4, z: 5, sfx: 'stamp' },
   { x: 120, y: 1290, w: 600, h: 90, at: W(8.16), anim: 'pop', html: txt('tag', 'máquina japonesa', 'display:inline-block;font-size:34px'), r: 3, z: 5, sfx: 'stamp' },
 ]},
 /* 7 · Segue a Lu Ricos pra não passar vergonha quando o assunto for relógio. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Segue a gente') },
   { x: 0, y: 470, w: 1080, h: 170, at: .1, anim: 'pop', html: logoLR, sfx: 'ding' },
   { x: 0, y: 650, w: 1080, h: 80, at: .3, anim: 'fade', html: `<div style="text-align:center">${txt('tag', '@lu.ricos', 'display:inline-block;font-size:36px')}</div>` },
   ...[['esmeralda', 110, -8], ['riviera', 400, 0], ['colmeia', 690, 8]].map(([n, x, r], i) => ({ x, y: 790, w: 280, h: 560, at: .45 + i * .15, anim: 'up', html: img(K + n + '.png'), r, sfx: 'pop' })),
 ]},
];

'''
entre('const C = [', '/* ---------- monta o DOM', EXTRA + CENAS)

# deslizar o marcador da régua (de 30 m para 50 m)
troca("  lento(el, e, lt) {", "  andar(el, e, lt) { const k = eOut(seg(lt, e.at + .2, e.at + .8)); el.style.transform += ` translate(${lerp(0, e.dx, k)}px, 0)`; },\n  lento(el, e, lt) {")

# abertura relâmpago (1,1 s): fundo gravado → 50 M → o relógio
entre('    <div class="fr" id="op0">', '  </div>\n  <div class="a legenda"',
      '''    <div class="fr" id="op0"><div style="position:absolute;left:190px;top:560px;width:700px;height:700px">${fundoRel('WATER RESIST 50M · STAINLESS STEEL BACK · ', 'WR 50M')}</div></div>
    <div class="fr" id="op1"><div class="head" style="position:absolute;left:0;width:1080px;text-align:center;top:620px;font-size:400px;letter-spacing:-.06em;color:#cc2744">50<span style="font-size:180px">m</span></div></div>
    <div class="fr" id="op2"><div class="sol" style="position:absolute;left:240px;top:600px;width:600px;height:600px"></div><img class="recorte" src="../recortes-png/riviera.png" style="position:absolute;left:330px;top:440px;height:1000px"></div>
''')
entre('const VOOS = [', 'const cr = ', 'const VOOS = [];\n')

TX = [
  'Vira o seu relógio e olha o fundo. Tá escrito water resist?',
  'Se não tiver nada escrito, nem lava a mão com ele.',
  'Só water resist, ou 30 metros: aguenta respingo e chuva.',
  '50 metros: lavar a mão e pegar chuva, de boa. Banho quente e piscina, melhor não.',
  'E isso importa: esses metros não são profundidade de mergulho. É pressão de teste, em laboratório. Muita gente afoga o relógio por causa disso.',
  'Agora olha o fundo de novo: se for aço inoxidável, não enferruja com o suor.',
  'Aqui na Lu Ricos, cada relógio tem os detalhes escritos na página, com foto real. Tipo esse Technos Riviera: 50 metros e máquina japonesa.',
  'Segue a Lu Ricos pra não passar vergonha quando o assunto for relógio.',
]
WT = [
  [0, .267, .32, .48, 1.12, 1.36, 1.547, 1.64, 2.24, 2.4, 3.12, 3.56],
  [0, .187, .32, .72, 1.08, 1.88, 2.16, 2.44, 2.56, 2.8, 2.96],
  [0, .32, .72, 1.52, 1.92, 2.24, 3.04, 3.52, 3.973, 4.08],
  [0, .48, 1.32, 1.64, 1.76, 2.04, 2.16, 2.48, 3.12, 3.28, 4.0, 4.28, 4.587, 4.64, 5.6, 6.0],
  [0, .16, .4, 1.28, 1.6, 2.0, 2.4, 2.56, 3.24, 3.4, 4.16, 4.4, 4.68, 5.04, 5.4, 5.52, 6.56, 6.88, 7.12, 7.56, 7.72, 8.08, 8.2, 8.48],
  [0, .56, .72, .84, 1.12, 1.24, 2.0, 2.16, 2.4, 2.64, 3.72, 3.92, 4.56, 4.667, 4.72],
  [0, .28, .4, .52, 1.08, 1.36, 1.88, 2.0, 2.2, 2.56, 3.04, 3.28, 3.84, 4.08, 4.4, 5.24, 5.48, 5.68, 6.08, 7.0, 7.44, 8.0, 8.16, 8.56],
  [0, .36, .48, .6, 1.12, 1.36, 1.64, 1.96, 2.48, 2.667, 2.72, 3.2, 3.4],
]
for t, w in zip(TX, WT): assert len(t.split(' ')) == len(w), (t, len(t.split(' ')), len(w))
js_tx = 'const TX_ALL = [\n' + ''.join(f"  {t!r},\n" for t in TX) + '];\n'
js_wt = 'const WT_ALL = [\n' + ''.join('  [' + ', '.join(str(x) for x in w) + '],\n' for w in WT) + '];\n'
entre('const TX_ALL = [', 'const KEEP', js_tx + js_wt)
src = re.sub(r"const KEEP = \[[^\]]*\];", "const KEEP = [0, 1, 2, 3, 4, 5, 6, 7];", src, count=1)
src = re.sub(r"const KW = /\^\([^)]*\)\$/;", "const KW = /^(WATER|RESIST\\?|RESIST|FUNDO|NADA|30|50|METROS|RESPINGO|CHUVA|PISCINA|MERGULHO|PRESSÃO|LABORATÓRIO|AFOGA|AÇO|INOXIDÁVEL|ENFERRUJA|LU|RICOS|TECHNOS|RIVIERA|JAPONESA|VERGONHA|REAL)$/;", src, count=1)
troca("const solo = /^(BUM|14|13H13|300)$/", "const solo = /^(50)$/")

entre('const EMO = [', '].map(([l, w, e, x, y, z])', '''const EMO = [
  [0, 3, '👀', 820, 1180, 140], [1, 6, '😬', 80, 1180, 130], [4, 18, '😱', 820, 1180, 150], [7, 7, '😅', 820, 1180, 130],
''')
troca("for (let i = 0; i < 15; i++) SFX.push({ t: INI[6] + W(.32) + (W(2.9) - W(.32)) * i / 14, s: 'tick', v: 1 });\n", '')
troca("SFX.push({ t: INI[4] + LEAD + 6.96 / SPEED - 1.8, s: 'riser', v: 1 }", "SFX.push({ t: INI[4] + LEAD + 1.28 / SPEED - 1.6, s: 'riser', v: 1 }")
src = re.sub(r"SFX\.push\(\{ t: 0, s: 'explosao', v: \.9 \}", "SFX.push({ t: 0, s: 'hit', v: 1.2 }", src, count=1)
troca("const WHIP = new Set([3, 7, 9]);", "const WHIP = new Set([2, 4, 6]);")
open('video.html', 'w', encoding='utf-8').write(src)
print('ok video.html')

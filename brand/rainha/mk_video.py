"""Gera brand/rainha/video.html ("O relógio de pulso foi inventado para uma mulher") a partir do motor
do vídeo do Snoopy (brand/animacao-snoopy/v2/video-v6.html): mesma legenda palavra por palavra, câmera,
emojis, transições chicote e fundos animados. Só troca o roteiro, os tempos das falas e as cenas.
Uso: python3 mk_video.py
"""
import re

src = open('../animacao-snoopy/v2/video-v6.html', encoding='utf-8').read()

def troca(a, b, n=1):
    global src
    assert src.count(a) == n, (src.count(a), a[:90])
    src = src.replace(a, b)

def entre(ini, fim, novo):
    """troca tudo entre as âncoras ini (inclusive) e fim (exclusive)"""
    global src
    i = src.index(ini); j = src.index(fim, i)
    src = src[:i] + novo + src[j:]

V2 = '../animacao-snoopy/v2/'
troca('url(../ref/papel.jpg)', 'url(../animacao-snoopy/ref/papel.jpg)')
troca("const I5 = 'img5/';", f"const I5 = '{V2}img5/';")
troca("const N = 'nasa/', R = '../ref/', P = '../nasa/', I = 'img/';",
      "const R = '../../assets/img/relogios/', K = '../recortes-png/', H = 'img/', I = '" + V2 + "img/', DT = '../feed-femininos/detalhes/';")
troca('<img src="../ref/foguete-snoopy.png" style="width:100%;height:100%">', '')

# falas a 1,25x (durações medidas dos arquivos voz/lNN.wav)
src = re.sub(r"const DUR = \[[^\]]*\];[^\n]*", "const DUR = [5.127, 6.919, 6.467, 6.02, 7.872, 8.836, 5.455, 7.103, 6.093, 2.375];", src, count=1)

# moldura oval desenhada (o relógio da rainha era oval)
EXTRA = r'''
const oval = `<svg viewBox="0 0 300 380" width="100%" height="100%"><ellipse class="traco" cx="150" cy="190" rx="120" ry="165" fill="none" stroke="#b8924f" stroke-width="10" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><ellipse class="traco" cx="150" cy="190" rx="98" ry="140" fill="none" stroke="#b8924f" stroke-width="4" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
const interroga = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:900 520px/1 Archivo, sans-serif;color:#cc2744;text-shadow:0 20px 60px rgba(204,39,68,.45)">?</div>`;
const sepia = (src, pos = '50% 30%') => `<div class="foto" style="width:100%;height:100%"><img src="${src}" style="object-position:${pos};filter:sepia(.35) contrast(1.05)"></div>`;
const logoLR = txt('head', 'LU<span style="display:inline-block;width:24px;height:24px;background:#cc2744;margin:0 8px"></span>RICOS', 'font-size:130px;font-stretch:125%;letter-spacing:-.02em;text-align:center');
'''


CENAS = r'''const C = [
 /* 0 · O relógio de pulso foi inventado pra uma mulher. E, por quase cem anos, homem tinha vergonha de usar. */
 { els: [
   { x: 290, y: 560, w: 500, h: 500, at: 0, anim: 'grow', html: '<div class="sol" style="width:100%;height:100%"></div>', out: W(3.7), z: 1 },
   { x: 300, y: 420, w: 480, h: 900, at: 0, anim: 'pop', html: img(K + 'sg-vintage-amber.png'), r: 4, out: W(3.7), sfx: 'pop' },
   { x: 40, y: 380, w: 380, h: 500, at: W(2.16), anim: 'left', html: sepia(H + 'rainha-ingres.jpg', '50% 22%'), r: -7, out: W(3.7), z: 3, sfx: 'papel' },
   { x: 0, y: 560, w: 1080, h: 420, at: W(3.8), anim: 'stamp', html: txt('head', '100<span style="font-size:130px;letter-spacing:0"> anos</span>', 'font-size:330px;letter-spacing:-.05em;color:#cc2744;text-align:center'), out: W(4.55), tit: 1, sfx: 'stamp' },
   { x: 170, y: 420, w: 740, h: 900, at: W(4.6), anim: 'pop', html: foto(H + 'bolso.jpg', false, '50% 50%'), r: -3, sfx: 'papel' },
   { x: 0, y: 0, w: 1080, h: 200, at: 0, html: '<div class="credito">Imagens: Saint Germain · Ingres · domínio público</div>' },
 ]},
 /* 1 · Em 1810, a rainha de Nápoles, irmã caçula do Napoleão, encomendou um relógio ao relojoeiro mais famoso da época: Breguet. */
 { els: [
   { x: 0, y: 600, w: 1080, h: 420, at: 0, anim: 'slam', html: txt('head', '1810', 'font-size:380px;letter-spacing:-.05em;text-align:center'), out: W(1.62), tit: 1, sfx: 'stamp' },
   { x: 190, y: 330, w: 700, h: 1000, at: W(1.76), anim: 'up', html: sepia(H + 'rainha-ingres.jpg', '50% 20%'), r: -2, fn: 'aproximar', out: W(8.05), sfx: 'papel' },
   { x: 210, y: 1150, w: 660, h: 90, at: W(2.16), anim: 'pop', html: `<div style="text-align:center">${txt('tag', 'Carolina Murat · rainha de Nápoles', 'display:inline-block')}</div>`, out: W(8.05), z: 4 },
   { x: 690, y: 300, w: 330, h: 470, at: W(3.813), anim: 'right', html: sepia(H + 'napoleao.jpg', '50% 25%'), r: 7, out: W(8.05), z: 5, sfx: 'papel' },
   { x: 700, y: 760, w: 320, h: 80, at: W(3.9), anim: 'pop', html: txt('tag', 'o irmão', 'display:inline-block'), out: W(8.05), z: 6 },
   { x: 240, y: 380, w: 600, h: 800, at: W(8.12), anim: 'stamp', html: sepia(H + 'breguet.jpg', '50% 30%'), r: 4, z: 7, sfx: 'stamp' },
   { x: 0, y: 1230, w: 1080, h: 120, at: W(8.3), anim: 'pop', html: `<div style="text-align:center">${txt('mao', 'Breguet, o relojoeiro', 'font-size:96px')}</div>`, z: 8 },
   { x: 0, y: 0, w: 1080, h: 200, at: 0, html: '<div class="credito">Pinturas: Ingres · David · domínio público</div>' },
 ]},
 /* 2 · Só que ela não queria no bolso. Queria no pulso. Oval, fininho, feito sob medida. Levou dois anos pra ficar pronto. */
 { els: [
   { x: 190, y: 420, w: 700, h: 880, at: 0, anim: 'pop', html: foto(H + 'bolso.jpg', false, '50% 50%'), r: 3, out: W(2.25), sfx: 'papel' },
   { x: 200, y: 460, w: 680, h: 800, at: W(1.04), anim: 'fade', html: xis, fn: 'tracar', out: W(2.25), z: 4, sfx: 'crack' },
   { x: 290, y: 520, w: 500, h: 500, at: W(2.32), anim: 'grow', html: '<div class="sol" style="width:100%;height:100%"></div>', out: W(6.3), z: 1 },
   { x: 330, y: 380, w: 420, h: 820, at: W(2.32), anim: 'pop', html: img(K + 'sg-vintage-amber.png'), r: -4, out: W(6.3), sfx: 'pop' },
   { x: 300, y: 500, w: 480, h: 610, at: W(3.12), anim: 'fade', html: oval, fn: 'tracar', out: W(6.3), z: 4, sfx: 'brilho' },
   { x: 0, y: 1210, w: 1080, h: 150, at: W(3.12), anim: 'pop', html: `<div style="text-align:center">${txt('mao', 'oval · fininho · sob medida', 'font-size:92px')}</div>`, out: W(6.3), z: 5 },
   { x: 0, y: 720, w: 1080, h: 140, at: W(6.4), anim: 'pop', html: txt('mono', '1810 → 1812', 'font-size:64px;text-align:center;letter-spacing:.08em'), out: W(8.1), z: 3, sfx: 'pop' },
   { x: 0, y: 940, w: 1080, h: 330, at: W(6.4), anim: 'stamp', html: txt('head', '2 anos', 'font-size:240px;letter-spacing:-.04em;color:#cc2744;text-align:center'), tit: 1, z: 6, sfx: 'stamp' },
 ]},
 /* 3 · Porém, por quase um século, relógio de pulso foi coisa de mulher. Homem de respeito usava relógio de bolso, na corrente. */
 { els: [
   { x: 160, y: 640, w: 760, h: 240, at: 0, anim: 'stamp', html: txt('stamp', 'PORÉM', 'font-size:190px;display:inline-block;background:#efefed'), out: W(.62), tit: 1, sfx: 'stamp' },
   { x: 60, y: 360, w: 440, h: 620, at: W(1.96), anim: 'left', html: sepia(H + 'rainha-2.jpg', '50% 25%'), r: -6, z: 3, sfx: 'papel' },
   { x: 80, y: 1000, w: 420, h: 90, at: W(3.04), anim: 'pop', html: txt('tag', 'coisa de mulher', 'display:inline-block'), z: 4 },
   { x: 560, y: 520, w: 460, h: 700, at: W(4.24), anim: 'right', html: sepia(H + 'napoleao.jpg', '50% 25%'), r: 5, z: 5, sfx: 'papel' },
   { x: 570, y: 1240, w: 440, h: 90, at: W(4.4), anim: 'pop', html: txt('tag', 'homem de respeito', 'display:inline-block'), z: 6 },
   { x: 220, y: 900, w: 640, h: 560, at: W(6.16), anim: 'down', html: foto(H + 'bolso.jpg', false, '50% 50%'), r: -4, fn: 'flutuar', z: 8, sfx: 'pop' },
   { x: 0, y: 0, w: 1080, h: 200, at: 0, html: '<div class="credito">Pinturas: domínio público</div>' },
 ]},
 /* 4 · Até que veio a Primeira Guerra. No meio da trincheira... Os soldados prenderam o relógio no pulso... e nunca mais tiraram. */
 { els: [
   { x: -60, y: -60, w: 1200, h: 2040, at: 0, anim: 'fade', html: fundo(H + 'trincheira.jpg', 'filter:grayscale(1) brightness(.55) contrast(1.2)'), fn: 'lento', z: 0 },
   { x: 0, y: 640, w: 1080, h: 360, at: W(.8), anim: 'slam', html: txt('head', '1914', 'font-size:330px;letter-spacing:-.05em;color:#fff;text-align:center;text-shadow:0 10px 40px rgba(0,0,0,.6)'), fn: 'tremer', out: W(2.25), tit: 1, sfx: 'explosao' },
   { x: 120, y: 400, w: 840, h: 640, at: W(2.32), anim: 'pop', html: foto(H + 'trincheira.jpg', true, '50% 50%'), r: -2, out: W(5.7), sfx: 'papel' },
   { x: 600, y: 980, w: 380, h: 300, at: W(5.08), anim: 'pop', html: foto(H + 'bolso.jpg', false, '50% 50%'), r: 6, out: W(7.45), z: 4, sfx: 'pop' },
   { x: 610, y: 990, w: 360, h: 280, at: W(5.3), anim: 'fade', html: xis, fn: 'tracar', out: W(7.45), z: 5 },
   { x: 160, y: 420, w: 760, h: 620, at: W(7.52), anim: 'stamp', html: foto(H + 'trench-watch.jpg', false, '50% 50%'), r: 3, z: 6, sfx: 'stamp' },
   { x: 600, y: 1000, w: 400, h: 520, at: W(8.56), anim: 'right', html: foto(H + 'anuncio-1918.jpg', true, '50% 40%'), r: -5, z: 7, sfx: 'papel' },
   { x: 0, y: 0, w: 1080, h: 200, at: 0, html: '<div class="credito" style="color:#ccc">Fotos: Imperial War Museum · domínio público</div>' },
 ]},
 /* 5 · E tem um detalhe que pouca gente sabe: o relógio da rainha sumiu. A última vez... 1855. Até hoje, ninguém sabe onde ele está. */
 { els: [
   { x: -60, y: -60, w: 1200, h: 2040, at: 0, anim: 'fade', html: preto, z: 0 },
   { x: 190, y: 360, w: 700, h: 1000, at: 0, anim: 'fade', html: sepia(H + 'rainha-ingres.jpg', '50% 20%') + '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at center, transparent 35%, #050506 80%)"></div>', fn: 'escuro', out: W(3.8), z: 2, sfx: 'terror' },
   { x: 300, y: 450, w: 480, h: 610, at: W(3.84), anim: 'fade', html: oval, fn: 'tracar', out: W(6.5), z: 3, sfx: 'creepy' },
   { x: 0, y: 1120, w: 1080, h: 200, at: W(3.84), anim: 'stamp', html: txt('stamp', 'SUMIU', 'font-size:150px;display:inline-block;background:#111;color:#fff;border-color:#fff'), r: -4, out: W(6.5), tit: 1, z: 5 },
   { x: 0, y: 640, w: 1080, h: 420, at: W(6.56), anim: 'slam', html: txt('head', '1855', 'font-size:380px;letter-spacing:-.05em;color:#fff;text-align:center'), fn: 'glitch', out: W(9.6), tit: 1, z: 6, sfx: 'hit' },
   { x: -60, y: -60, w: 1200, h: 2040, at: W(6.6), anim: 'fade', html: seq('g2', 24, 25, 0, 'mix-blend-mode:screen'), fn: 'seqPiscar', out: W(9.6), z: 7 },
   { x: 240, y: 480, w: 600, h: 700, at: W(9.68), anim: 'stamp', html: interroga, z: 8, sfx: 'stamp' },
 ]},
 /* 6 · Hoje, o relógio feminino voltou a ser o que era no começo: pequeno, delicado, uma joia no pulso. */
 { whip: 1, els: [
   { x: -60, y: -60, w: 1200, h: 2040, at: 0, anim: 'fade', html: seq('g1', 12, 20, 0, 'filter:saturate(1.2)'), fn: 'seqLento', out: W(1.6), z: 0 },
   { x: 0, y: 700, w: 1080, h: 300, at: 0, anim: 'slam', html: txt('head', 'Hoje', 'font-size:260px;letter-spacing:-.05em;color:#fff;text-align:center;text-shadow:0 10px 40px rgba(0,0,0,.4)'), out: W(1.6), tit: 1, z: 3, sfx: 'whoosh' },
   { x: 60, y: 560, w: 300, h: 600, at: W(3.72), anim: 'up', html: img(K + 'sg-mini-belle-gold.png'), r: -8, sfx: 'pop' },
   { x: 390, y: 500, w: 300, h: 640, at: W(4.48), anim: 'up', html: img(K + 'sg-boxy-bicolor.png'), r: 0, sfx: 'pop' },
   { x: 720, y: 560, w: 300, h: 600, at: W(5.48), anim: 'up', html: img(K + 'sg-mini-belle-silver.png'), r: 8, sfx: 'pop' },
   { x: 0, y: 1220, w: 1080, h: 150, at: W(5.76), anim: 'pop', html: `<div style="text-align:center">${txt('mao', 'uma joia no pulso', 'font-size:110px')}</div>`, z: 5 },
   { x: 0, y: 0, w: 1080, h: 200, at: W(3.7), html: '<div class="credito">Saint Germain · na LU.RICOS</div>' },
 ]},
 /* 7 · Igual esse aqui: Saint Germain Vintage Amber. Algarismos romanos, mostrador creme e pulseira croco. Parece saído de outra época. */
 { whip: 1, els: [
   { x: 240, y: 460, w: 600, h: 600, at: 0, anim: 'grow', html: '<div class="sol" style="width:100%;height:100%"></div>', out: W(3.2), z: 1 },
   { x: 290, y: 330, w: 500, h: 960, at: 0, anim: 'pop', html: img(K + 'sg-vintage-amber.png'), r: 3, out: W(3.2), sfx: 'pop' },
   { x: 120, y: 1260, w: 840, h: 90, at: W(1.2), anim: 'pop', html: `<div style="text-align:center">${txt('tag', 'Saint Germain Vintage Amber', 'display:inline-block')}</div>`, out: W(3.2), z: 4 },
   { x: 60, y: 380, w: 960, h: 764, at: W(3.28), anim: 'pop', html: foto(DT + 'amber.jpg', false, '50% 50%'), r: -2, fn: 'aproximar', out: W(5.8), sfx: 'papel' },
   { x: 330, y: 520, w: 420, h: 420, at: W(4.56), anim: 'fade', html: circulo, fn: 'tracar', out: W(5.8), z: 4, sfx: 'pop' },
   { x: 160, y: 360, w: 760, h: 1013, at: W(5.84), anim: 'right', html: foto(R + 'sg-vintage-amber-02.jpg', false, '50% 50%'), r: 2, sfx: 'papel' },
   { x: 40, y: 1180, w: 330, h: 440, at: W(8.0), anim: 'left', html: sepia(H + 'rainha-ingres.jpg', '50% 20%'), r: -8, z: 5, sfx: 'papel' },
   { x: 0, y: 0, w: 1080, h: 200, at: 0, html: '<div class="credito">Fotos reais da peça · LU.RICOS</div>' },
 ]},
 /* 8 · Se você gostou dessa história, e desse relógio, ele tá disponível agora na Lu Ricos, pra você comprar hoje. É peça única. */
 { els: [
   { x: 160, y: 300, w: 760, h: 1013, at: 0, anim: 'pop', html: foto(R + 'sg-vintage-amber-01.jpg', false, '50% 45%'), r: -2, sfx: 'papel' },
   { x: 0, y: 110, w: 1080, h: 170, at: W(4.4), anim: 'pop', html: logoLR, z: 4, sfx: 'ding' },
   { x: 180, y: 560, w: 720, h: 230, at: W(6.56), anim: 'stamp', html: `<div style="text-align:center">${txt('stamp', 'PEÇA ÚNICA', 'font-size:120px;display:inline-block;background:#efefed')}</div>`, r: -6, z: 6, tit: 1, sfx: 'stamp' },
   { x: 0, y: 1540, w: 1080, h: 80, at: W(5.0), anim: 'fade', html: `<div style="text-align:center">${txt('tag', 'Entrega em Marabá · chama no direct', 'display:inline-block')}</div>`, z: 5 },
 ]},
 /* 9 · E pensar que tudo começou com uma rainha. (volta ao começo) */
 { els: [
   { x: 190, y: 380, w: 700, h: 1000, at: 0, anim: 'fade', html: sepia(H + 'rainha-ingres.jpg', '50% 20%'), fn: 'aproximar' },
   { x: 0, y: 0, w: 1080, h: 200, at: 0, html: '<div class="credito">Pintura: Ingres · domínio público</div>' },
 ]},
];

'''
entre('const C = [', '/* ---------- monta o DOM', EXTRA + CENAS)

# abertura relâmpago (1,1 s): rainha → 1810 → o relógio
entre('    <div class="fr" id="op0">', '  </div>\n  <div class="a legenda"',
      '''    <div class="fr" id="op0"><div class="foto" style="position:absolute;left:190px;top:330px;width:700px;height:1000px"><img src="img/rainha-ingres.jpg" style="object-position:50% 20%;filter:sepia(.35)"></div><div class="stamp" style="position:absolute;left:200px;top:1240px;font-size:150px;background:#efefed;transform:rotate(-6deg)">RAINHA</div></div>
    <div class="fr" id="op1"><div class="head" style="position:absolute;left:0;width:1080px;text-align:center;top:620px;font-size:400px;letter-spacing:-.06em;color:#cc2744">1810</div></div>
    <div class="fr" id="op2"><div class="sol" style="position:absolute;left:240px;top:560px;width:600px;height:600px"></div><img class="recorte" src="../recortes-png/sg-vintage-amber.png" style="position:absolute;left:340px;top:380px;height:1000px"></div>
''')

# sem foguete
entre('const VOOS = [', 'const cr = ', 'const VOOS = [];\n')

# roteiro e tempos de cada palavra (ElevenLabs, áudio original)
TX = [
  'O relógio de pulso foi inventado pra uma mulher. E, por quase cem anos, homem tinha vergonha de usar.',
  'Em 1810, a rainha de Nápoles, irmã caçula do Napoleão, encomendou um relógio ao relojoeiro mais famoso da época: Breguet.',
  'Só que ela não queria no bolso. Queria no pulso. Oval, fininho, feito sob medida. Levou dois anos pra ficar pronto.',
  'Porém, por quase um século, relógio de pulso foi coisa de mulher. Homem de respeito usava relógio de bolso, na corrente.',
  'Até que veio a Primeira Guerra. No meio da trincheira, ninguém tinha tempo de tirar relógio do bolso. Os soldados prenderam o relógio no pulso... e nunca mais tiraram.',
  'E tem um detalhe que pouca gente sabe: o relógio da rainha sumiu. A última vez que alguém viu foi em 1855. Até hoje, ninguém sabe onde ele está.',
  'Hoje, o relógio feminino voltou a ser o que era no começo: pequeno, delicado, uma joia no pulso.',
  'Igual esse aqui: Saint Germain Vintage Amber. Algarismos romanos, mostrador creme e pulseira croco. Parece saído de outra época.',
  'Se você gostou dessa história, e desse relógio, ele tá disponível agora na Lu Ricos, pra você comprar hoje. É peça única.',
  'E pensar que tudo começou com uma rainha.',
]
WT = [
  [0, .2, .52, .72, 1.16, 1.28, 1.88, 2, 2.16, 3, 3.12, 3.413, 3.8, 4, 4.6, 4.96, 5.28, 5.8, 5.92],
  [0, .24, 1.64, 1.76, 2.04, 2.16, 2.92, 3.24, 3.72, 3.813, 4.56, 5.08, 5.2, 5.68, 5.84, 6.56, 6.84, 7.36, 7.52, 8.12],
  [0, .16, .32, .453, .64, .88, 1.04, 1.76, 2.12, 2.32, 3.12, 3.84, 4.68, 4.88, 5.12, 5.92, 6.4, 6.8, 7.12, 7.28, 7.6],
  [0, .64, .76, 1.16, 1.32, 1.96, 2.28, 2.48, 2.84, 3.04, 3.32, 3.44, 4.24, 4.52, 4.68, 5.28, 5.64, 6, 6.16, 6.76, 6.88],
  [0, .32, .48, .68, .8, 1.2, 1.88, 2, 2.2, 2.32, 3.16, 3.573, 3.84, 4.12, 4.24, 4.56, 4.88, 5.08, 5.72, 5.92, 6.4, 6.84, 6.96, 7.32, 7.52, 8.36, 8.56, 8.96, 9.253],
  [0, .16, .28, .48, .96, 1.2, 1.52, 1.84, 2.6, 2.8, 3.24, 3.44, 3.84, 4.773, 4.88, 5.2, 5.4, 5.48, 5.84, 6.16, 6.4, 6.56, 8.84, 9.04, 9.68, 10.16, 10.4, 10.52, 10.64],
  [0, .6, .72, 1.04, 1.72, 1.96, 2.08, 2.28, 2.4, 2.56, 2.68, 2.8, 3.72, 4.48, 5.48, 5.76, 6.08, 6.32],
  [0, .32, .52, 1.2, 1.44, 2, 2.48, 3.28, 3.84, 4.56, 5.12, 5.64, 5.84, 6.4, 7.173, 7.52, 7.92, 8, 8.4],
  [0, .16, .4, .693, .88, 1.68, 1.84, 2.08, 2.88, 3.04, 3.2, 3.68, 4.24, 4.4, 4.52, 5.04, 5.2, 5.44, 5.92, 6.56, 6.68, 7.04],
  [0, .24, .64, .92, 1.36, 1.84, 2, 2.24],
]
for t, w in zip(TX, WT): assert len(t.split(' ')) == len(w), (t, len(t.split(' ')), len(w))
js_tx = 'const TX_ALL = [\n' + ''.join(f"  {t!r},\n" for t in TX) + '];\n'
js_wt = 'const WT_ALL = [\n' + ''.join('  [' + ', '.join(str(x) for x in w) + '],\n' for w in WT) + '];\n'
entre('const TX_ALL = [', 'const KEEP', js_tx + js_wt)
src = re.sub(r"const KEEP = \[[^\]]*\];", "const KEEP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];", src, count=1)
src = re.sub(r"const KW = /\^\([^)]*\)\$/;", "const KW = /^(MULHER|CEM|ANOS|VERGONHA|1810|RAINHA|NÁPOLES|NAPOLEÃO|BREGUET|PULSO|OVAL|DOIS|PORÉM|SÉCULO|BOLSO|CORRENTE|GUERRA|TRINCHEIRA|NUNCA|SUMIU|1855|NINGUÉM|HOJE|JOIA|SAINT|GERMAIN|VINTAGE|AMBER|ROMANOS|CROCO|LU|RICOS|ÚNICA)$/;", src, count=1)
troca("const solo = /^(BUM|14|13H13|300)$/", "const solo = /^(1810|1855)$/")

# emojis só nos picos (fala, índice da palavra, emoji, x, y, tamanho)
entre('const EMO = [', '].map(([l, w, e, x, y, z])', '''const EMO = [
  [0, 8, '👑', 820, 330, 150], [0, 16, '😳', 820, 1150, 140], [4, 5, '💣', 820, 380, 150],
  [5, 12, '🕵️', 70, 300, 140], [6, 14, '💎', 820, 1100, 130], [8, 18, '🔥', 820, 420, 140],
''')

# efeitos sonoros específicos
troca("for (let i = 0; i < 15; i++) SFX.push({ t: INI[6] + W(.32) + (W(2.9) - W(.32)) * i / 14, s: 'tick', v: 1 });\n", '')
troca("SFX.push({ t: INI[4] + LEAD + 6.96 / SPEED - 1.8, s: 'riser', v: 1 }", "SFX.push({ t: INI[5] + LEAD + 3.84 / SPEED - 1.8, s: 'riser', v: 1 }")
src = re.sub(r"SFX\.push\(\{ t: 0, s: 'explosao', v: \.9 \}", "SFX.push({ t: 0, s: 'hit', v: 1.2 }", src, count=1)

# chicote nas cenas marcadas com whip (e na de "Porém")
troca("const WHIP = new Set([3, 7, 9]);", "const WHIP = new Set([3, 4, 6, 7]);")

open('video.html', 'w', encoding='utf-8').write(src)
print('ok video.html')

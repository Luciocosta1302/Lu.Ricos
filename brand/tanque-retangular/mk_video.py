"""Gera brand/tanque-retangular/video.html: "Esse relógio nasceu de um tanque de guerra" (LU.RICOS, voz do dono).
Mesmo motor e mesma linguagem do vídeo do IIII (../romano-tradicao), que veio de ../vira-relogio/video.html:
papel, marca-texto amarelo, desenhos próprios, legenda palavra por palavra e a foto real do Pablo Raez Retangular.
Não cita o joalheiro nem a marca do relógio original: só a história do formato.
Uso: python3 mk_video.py
"""
import re, json, subprocess

VOZ = json.load(open('vozes/lucio.json'))
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
DURS = [round(dur(f'voz/l{i:02d}.wav'), 3) for i in range(1, 9)]
src = open('../vira-relogio/video.html', encoding='utf-8').read()

def troca(a, b, n=1):
    global src
    assert src.count(a) == n, (src.count(a), a[:90])
    src = src.replace(a, b)

def entre(ini, fim, novo):
    global src
    i = src.index(ini); j = src.index(fim, i)
    src = src[:i] + novo + src[j:]

src = re.sub(r"const DUR = \[[^\]]*\];", "const DUR = [" + ", ".join(map(str, DURS)) + "];", src, count=1)

EXTRA = r'''
/* título fixo no topo, com marca-texto amarelo */
const titulo = (t, tam = 86) => `<div style="text-align:center"><span class="head" style="display:inline;font-size:${tam}px;font-stretch:78%;text-transform:uppercase;letter-spacing:-.01em;background:linear-gradient(transparent 58%, #ffd93b 58%, #ffd93b 92%, transparent 92%);padding:0 10px">${t}</span></div>`;
const logoLR = txt('head', 'LU<span style="display:inline-block;width:24px;height:24px;background:#cc2744;margin:0 8px"></span>RICOS', 'font-size:130px;font-stretch:125%;letter-spacing:-.02em;text-align:center');
const interroga = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:900 300px/1 Archivo, sans-serif;color:#cc2744;text-shadow:0 20px 60px rgba(204,39,68,.4)">?</div>`;
const RT = R + 'retangular-real-01.jpg';
const tag = (t, css = '') => `<div style="text-align:center">${txt('tag', t, 'display:inline-block;' + css)}</div>`;
const carimbo = (t, css = '') => `<div style="text-align:center">${txt('stamp', t, 'font-size:92px;display:inline-block;background:#efefed;white-space:nowrap;' + css)}</div>`;
/* tanque da Primeira Guerra, de lado (desenho próprio, traço grosso) */
const tanqueLado = `<svg viewBox="0 0 640 320" width="100%" height="100%"><g stroke="#1b1b1c" stroke-width="8" stroke-linejoin="round">
  <path d="M30 236 Q24 210 44 196 L150 60 Q160 48 176 48 L520 48 Q546 48 560 70 L620 196 Q634 224 606 244 L560 284 Q548 294 530 294 L80 294 Q56 294 44 276 Z" fill="#5d614f"/>
  <path d="M70 230 L166 98 L508 98 L582 222 L548 262 L96 262 Z" fill="#7b8066"/>
  ${Array.from({ length: 16 }, (_, i) => `<line x1="${92 + i * 30}" y1="276" x2="${92 + i * 30}" y2="292" stroke-width="4" opacity=".6"/>`).join('')}
  ${Array.from({ length: 6 }, (_, i) => `<circle cx="${150 + i * 66}" cy="240" r="14" fill="#43463a" stroke-width="5"/>`).join('')}
  <rect x="250" y="150" width="140" height="70" rx="8" fill="#6c7159"/><rect x="388" y="172" width="80" height="14" fill="#1b1b1c"/>
  <rect x="150" y="122" width="30" height="20" rx="4" fill="#1b1b1c"/><rect x="430" y="122" width="30" height="20" rx="4" fill="#1b1b1c"/>
  <path d="M30 236 L2 266 M60 282 L20 306" stroke-width="10"/><circle cx="16" cy="290" r="14" fill="#43463a" stroke-width="5"/></g></svg>`;
/* o mesmo tanque visto de cima, em pé: duas esteiras nas laterais, o casco no meio */
const esteira = x => `<rect x="${x}" y="20" width="92" height="560" rx="40" fill="#5d614f" stroke="#1b1b1c" stroke-width="8"/>${Array.from({ length: 13 }, (_, i) => `<line x1="${x + 10}" y1="${60 + i * 40}" x2="${x + 82}" y2="${60 + i * 40}" stroke="#1b1b1c" stroke-width="5" opacity=".55"/>`).join('')}`;
const tanqueCima = `<svg viewBox="0 0 400 600" width="100%" height="100%">${esteira(14)}${esteira(294)}
  <rect x="106" y="70" width="188" height="460" rx="10" fill="#7b8066" stroke="#1b1b1c" stroke-width="8"/>
  <line x1="200" y1="300" x2="200" y2="0" stroke="#1b1b1c" stroke-width="18"/>
  <circle cx="200" cy="300" r="74" fill="#6c7159" stroke="#1b1b1c" stroke-width="8"/></svg>`;
/* realce vermelho translúcido: esteiras (e) ou meio (m), no mesmo viewBox do tanque de cima */
const realce = q => `<svg viewBox="0 0 400 600" width="100%" height="100%">${q === 'e'
  ? '<rect x="8" y="14" width="104" height="572" rx="44" fill="rgba(204,39,68,.35)" stroke="#cc2744" stroke-width="7"/><rect x="288" y="14" width="104" height="572" rx="44" fill="rgba(204,39,68,.35)" stroke="#cc2744" stroke-width="7"/>'
  : '<rect x="100" y="64" width="200" height="472" rx="12" fill="rgba(204,39,68,.3)" stroke="#cc2744" stroke-width="7"/>'}</svg>`;
/* o relógio retangular desenhado no mesmo viewBox: laterais no lugar das esteiras, mostrador no lugar do casco */
const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const relogioRet = `<svg viewBox="0 0 400 600" width="100%" height="100%">
  <rect x="120" y="-40" width="160" height="110" fill="#1b1b1c"/><rect x="120" y="530" width="160" height="110" fill="#1b1b1c"/>
  <rect x="26" y="40" width="348" height="520" rx="34" fill="#d9dad6" stroke="#1b1b1c" stroke-width="8"/>
  <rect x="40" y="56" width="70" height="488" rx="22" fill="#eeeeec" stroke="#8c8d89" stroke-width="3"/><rect x="290" y="56" width="70" height="488" rx="22" fill="#eeeeec" stroke="#8c8d89" stroke-width="3"/>
  <rect x="110" y="84" width="180" height="432" fill="#f7f5ef" stroke="#1b1b1c" stroke-width="6"/>
  <rect x="140" y="130" width="120" height="340" fill="none" stroke="#1b1b1c" stroke-width="2"/>
  ${RN.map((n, i) => { const a = i / 12 * 2 * Math.PI, dx = Math.sin(a), dy = -Math.cos(a), k = Math.min(70 / Math.abs(dx || 1e-6), 190 / Math.abs(dy || 1e-6)); return `<text x="${200 + dx * k}" y="${300 + dy * k}" text-anchor="middle" dominant-baseline="central" font-family="Times New Roman, Georgia, serif" font-size="${n.length > 3 ? 22 : 28}" fill="#1b1b1c">${n}</text>`; }).join('')}
  <line x1="200" y1="300" x2="160" y2="345" stroke="#2848b8" stroke-width="7" stroke-linecap="round"/><line x1="200" y1="300" x2="252" y2="352" stroke="#2848b8" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="300" r="7" fill="#2848b8"/>
  <rect x="372" y="284" width="22" height="32" rx="6" fill="#c9cac6" stroke="#1b1b1c" stroke-width="4"/><circle cx="396" cy="300" r="10" fill="#2848b8"/></svg>`;
/* relógio redondo genérico (desenho) */
const redondo = `<svg viewBox="0 0 200 200" width="100%" height="100%"><circle cx="100" cy="100" r="92" fill="#d9dad6" stroke="#1b1b1c" stroke-width="7"/><circle cx="100" cy="100" r="74" fill="#f7f5ef" stroke="#1b1b1c" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<rect x="98" y="32" width="4" height="12" fill="#1b1b1c" transform="rotate(${i * 30} 100 100)"/>`).join('')}<line x1="100" y1="100" x2="100" y2="52" stroke="#1b1b1c" stroke-width="6" stroke-linecap="round"/><line x1="100" y1="100" x2="136" y2="114" stroke="#1b1b1c" stroke-width="5" stroke-linecap="round"/></svg>`;
const torre = `<svg viewBox="0 0 300 520" width="100%" height="100%"><g fill="none" stroke="#1b1b1c" stroke-width="7" stroke-linejoin="round"><path d="M150 10 L150 40 M140 40 L160 40 L172 170 L128 170 Z"/><path d="M118 170 L182 170 L206 300 L94 300 Z"/><path d="M84 300 L216 300 L280 510 L200 510 Q150 420 100 510 L20 510 Z"/><path d="M128 170 L182 300 M172 170 L118 300 M100 300 L200 510 M200 300 L100 510"/></g></svg>`;
const ano = `<div class="head" style="width:100%;text-align:center;font-size:250px;letter-spacing:-.05em;color:#cc2744;line-height:1"><span class="anoN">1917</span></div>`;
'''

# W(t) = tempo da palavra no áudio original (vozes/lucio.json)
CENAS = r'''const C = [
 /* 0 · Esse relógio nasceu de um tanque de guerra. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Nasceu de um tanque?') },
   { x: 190, y: 440, w: 700, h: 933, at: 0, anim: 'up', html: foto(RT, false), fn: 'lento', r: -2, sfx: 'papel' },
   { x: 560, y: 1050, w: 470, h: 250, at: W(1.6), anim: 'left', html: tanqueLado, z: 4, fn: 'tremerTanque', sfx: 'whoosh' },
   { x: 40, y: 980, w: 260, h: 320, at: W(2.08), anim: 'stamp', html: interroga, z: 5, sfx: 'stamp' },
 ]},
 /* 1 · Mil novecentos e dezessete, Primeira Guerra Mundial. O tanque era a arma mais nova da guerra. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Primeira Guerra') },
   { x: 0, y: 430, w: 1080, h: 270, at: W(.2), anim: 'slam', html: ano, tit: 1, out: W(3.6), sfx: 'stamp' },
   { x: 0, y: 720, w: 1080, h: 80, at: W(2.04), anim: 'pop', html: tag('Primeira Guerra Mundial', 'font-size:30px'), out: W(3.6), sfx: 'pop' },
   { x: 90, y: 560, w: 900, h: 480, at: W(3.92), anim: 'left', html: tanqueLado, fn: 'tremerTanque', sfx: 'whoosh' },
   { x: 90, y: 1130, w: 900, h: 200, at: W(4.64), anim: 'stamp', html: carimbo('ARMA NOVA'), r: -4, z: 6, tit: 1, sfx: 'stamp' },
 ]},
 /* 2 · Um joalheiro de Paris olhou pra ele… de cima. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Um joalheiro de Paris'), out: W(3.1) },
   { x: 360, y: 470, w: 360, h: 624, at: W(1.04), anim: 'up', html: torre, out: W(3.1), sfx: 'papel' },
   { x: 0, y: 1130, w: 1080, h: 80, at: W(1.36), anim: 'pop', html: tag('olhou pra ele…', 'font-size:32px'), out: W(3.1), sfx: 'pop' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(3.2), anim: 'pop', html: titulo('De cima') },
   { x: 340, y: 440, w: 400, h: 600, at: W(3.2), anim: 'spin', html: tanqueCima, sfx: 'whoosh' },
   { x: 0, y: 1110, w: 1080, h: 80, at: W(3.6), anim: 'pop', html: tag('visto de cima', 'font-size:30px'), sfx: 'pop' },
 ]},
 /* 3 · As duas esteiras viraram as laterais do relógio. E o meio virou o mostrador. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Esteiras'), out: W(1.7) },
   { x: 290, y: 440, w: 500, h: 750, at: 0, anim: 'fade', html: tanqueCima, out: W(1.76) },
   { x: 290, y: 440, w: 500, h: 750, at: W(.48), anim: 'fade', html: realce('e'), z: 3, out: W(1.76), sfx: 'pop' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(1.76), anim: 'pop', html: titulo('Viraram as laterais') },
   { x: 290, y: 440, w: 500, h: 750, at: W(1.76), anim: 'pop', html: relogioRet, sfx: 'whoosh' },
   { x: 290, y: 440, w: 500, h: 750, at: W(1.9), anim: 'fade', html: realce('e'), z: 3, out: W(3.3) },
   { x: 290, y: 440, w: 500, h: 750, at: W(3.44), anim: 'fade', html: realce('m'), z: 3, sfx: 'pop' },
   { x: 90, y: 1230, w: 900, h: 200, at: W(4.2), anim: 'stamp', html: carimbo('O MOSTRADOR'), r: -3, z: 6, tit: 1, sfx: 'stamp' },
 ]},
 /* 4 · Enquanto todo mundo usava relógio redondo, ele fez um retângulo. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Todo mundo: redondo'), out: W(2.8) },
   ...[0, 1, 2, 3, 4, 5].map(i => ({ x: 90 + (i % 3) * 320, y: 470 + Math.floor(i / 3) * 330, w: 260, h: 260, at: W(.48) + i * .12, anim: 'pop', html: redondo, fn: 'apagarRedondo', sfx: 'pop' })),
   { x: 0, y: 250, w: 1080, h: 140, at: W(3.2), anim: 'pop', html: titulo('Ele fez um retângulo'), z: 3 },
   { x: 340, y: 520, w: 400, h: 600, at: W(3.2), anim: 'slam', html: relogioRet, z: 5, sfx: 'stamp' },
 ]},
 /* 5 · E esse formato virou sinônimo de elegância por mais de cem anos. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Elegância') },
   { x: 0, y: 430, w: 1080, h: 270, at: W(.2), anim: 'pop', html: ano, fn: 'contarAno', tit: 1, sfx: 'tick' },
   { x: 240, y: 720, w: 600, h: 600, at: W(1.88), anim: 'up', html: foto(RT, false), r: 2, fn: 'lento', sfx: 'papel' },
   { x: 90, y: 1250, w: 900, h: 200, at: W(3.28), anim: 'stamp', html: carimbo('+100 ANOS'), r: -4, z: 6, tit: 1, sfx: 'stamp' },
 ]},
 /* 6 · Esse aqui acabou de chegar na Lu Ricos, aqui em Marabá. Mesmo formato, ponteiros azuis e uma pedrinha azul na coroa. */
 { els: [
   { x: 0, y: 330, w: 1080, h: 170, at: 0, anim: 'pop', html: logoLR, out: W(3.3), sfx: 'ding' },
   { x: 0, y: 540, w: 1080, h: 80, at: W(2.48), anim: 'pop', html: tag('📍 Marabá — PA', 'font-size:34px'), out: W(3.3), sfx: 'pop' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(3.4), anim: 'pop', html: titulo('Pablo Raez Retangular', 76) },
   { x: 150, y: 430, w: 780, h: 1040, at: W(3.4), anim: 'right', html: foto(RT, false), sfx: 'whoosh' },
   { x: 440, y: 900, w: 200, h: 190, at: W(4.373), anim: 'fade', html: circulo, fn: 'tracar', z: 4, sfx: 'pop' },
   { x: 700, y: 900, w: 130, h: 120, at: W(5.68), anim: 'fade', html: circulo, fn: 'tracar', z: 4, sfx: 'pop' },
   { x: 0, y: 1300, w: 1080, h: 90, at: W(6.08), anim: 'pop', html: tag('foto real', 'font-size:30px;background:#cc2744'), z: 5, sfx: 'pop' },
 ]},
 /* 7 · E agora você nunca mais vai olhar pra um relógio retangular do mesmo jeito. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Do mesmo jeito') },
   { x: 70, y: 520, w: 440, h: 660, at: W(.2), anim: 'up', html: tanqueCima, sfx: 'papel' },
   { x: 570, y: 520, w: 440, h: 660, at: W(.56), anim: 'up', html: relogioRet, sfx: 'papel' },
   { x: 470, y: 760, w: 140, h: 140, at: W(1.04), anim: 'pop', html: `<div class="head" style="font-size:120px;text-align:center;color:#cc2744">=</div>`, z: 4, sfx: 'pop' },
   { x: 0, y: 1260, w: 1080, h: 90, at: W(2.8), anim: 'pop', html: tag('@lu.ricos', 'font-size:36px'), z: 5, sfx: 'pop' },
 ]},
];

'''
entre('/* título fixo no topo', '/* ---------- monta o DOM', EXTRA + CENAS)

# comportamentos novos
troca("  lento(el, e, lt) {", """  contarAno(el, e, lt) { const n = Math.round(lerp(1917, 2026, eInOut(seg(lt, e.at + .2, W(3.6))))); const s = el.querySelector('.anoN'); if (s && s.textContent != n) s.textContent = n; },
  apagarRedondo(el, e, lt) { const k = seg(lt, W(3.1), W(3.4)); el.style.opacity = parseFloat(el.style.opacity) * (1 - k * .8); el.style.filter = k > 0 ? `grayscale(1) blur(${(k * 3).toFixed(1)}px)` : 'none'; },
  lento(el, e, lt) {""")

# abertura relâmpago (1,1 s): o tanque → 1917 → o relógio real
entre('    <div class="fr" id="op0">', '  </div>\n  <div class="a legenda"',
      '''    <div class="fr" id="op0"><div style="position:absolute;left:90px;top:700px;width:900px;height:480px">${tanqueLado}</div></div>
    <div class="fr" id="op1"><div style="position:absolute;left:0;top:780px;width:1080px">${ano}</div></div>
    <div class="fr" id="op2"><div style="position:absolute;left:190px;top:470px;width:700px;height:933px">${foto(RT, false)}</div></div>
''')

TX = [
  'Esse relógio nasceu de um tanque de guerra.',
  'Mil novecentos e dezessete, Primeira Guerra Mundial. O tanque era a arma mais nova da guerra.',
  'Um joalheiro de Paris olhou pra ele… de cima.',
  'As duas esteiras viraram as laterais do relógio. E o meio virou o mostrador.',
  'Enquanto todo mundo usava relógio redondo, ele fez um retângulo.',
  'E esse formato virou sinônimo de elegância por mais de cem anos.',
  'Esse aqui acabou de chegar na Lu Ricos, aqui em Marabá. Mesmo formato, ponteiros azuis e uma pedrinha azul na coroa.',
  'E agora você nunca mais vai olhar pra um relógio retangular do mesmo jeito.',
]
WT = VOZ['wt']
for t, w in zip(TX, WT): assert len(t.split(' ')) == len(w), (t, len(t.split(' ')), len(w))
js_tx = 'const TX_ALL = [\n' + ''.join(f"  {t!r},\n" for t in TX) + '];\n'
js_wt = 'const WT_ALL = [\n' + ''.join('  [' + ', '.join(str(x) for x in w) + '],\n' for w in WT) + '];\n'
entre('const TX_ALL = [', 'const KEEP', js_tx + js_wt)
src = re.sub(r"const KEEP = \[[^\]]*\];", "const KEEP = [0, 1, 2, 3, 4, 5, 6, 7];", src, count=1)
src = re.sub(r"const KW = /\^\([^)]*\)\$/;", "const KW = /^(TANQUE|GUERRA|DEZESSETE|PARIS|CIMA|ESTEIRAS|LATERAIS|MOSTRADOR|REDONDO|RETÂNGULO|ELEGÂNCIA|CEM|ANOS|LU|RICOS|MARABÁ|AZUIS|AZUL|COROA|RETANGULAR|JEITO)$/;", src, count=1)
troca("const solo = /^(50)$/", "const solo = /^(RETÂNGULO)$/")
entre('const EMO = [', '].map(([l, w, e, x, y, z])', '''const EMO = [
  [0, 5, '😳', 820, 1300, 140], [2, 3, '🇫🇷', 820, 1220, 130], [7, 3, '🤯', 820, 1330, 140],
''')
troca("SFX.push({ t: INI[4] + LEAD + 1.28 / SPEED - 1.6, s: 'riser', v: 1 }", "SFX.push({ t: INI[3] + LEAD + " + str(WT[3][4]) + " / SPEED - 1.6, s: 'riser', v: 1 }")
troca("const WHIP = new Set([2, 4, 6]);", "const WHIP = new Set([1, 3, 5, 7]);")
open('video.html', 'w', encoding='utf-8').write(src)
print('ok video.html ·', round(sum(DURS), 2), 's de fala')

"""Gera brand/romano-tradicao/video.html: "O 4 do relógio romano não é erro, é tradição" (LU.RICOS).
Base: o motor já adaptado do vídeo "Vira o seu relógio" (../vira-relogio/video.html, que veio do Snoopy v6).
Estrutura inspirada num Reels de referência (IIII x IV), com arte própria na identidade da loja:
papel, vermelho da marca, mostrador desenhado do zero, o Pablo Raez Romano real (foto e vídeo no pulso).
Uso: python3 mk_video.py
"""
import re, sys, json, subprocess

VERSAO = sys.argv[1] if len(sys.argv) > 1 else 'gabriel'
VOZ = json.load(open(f'vozes/{VERSAO}.json'))
BASE = json.load(open('vozes/gabriel.json'))  # as cenas foram marcadas nos tempos da voz do Gabriel
PASTA = VOZ.get('dir', f'voz-{VERSAO}')
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
DURS = [round(dur(f'{PASTA}/l{i:02d}.wav'), 3) for i in range(1, 9)]

src = open('../vira-relogio/video.html', encoding='utf-8').read()

def troca(a, b, n=1):
    global src
    assert src.count(a) == n, (src.count(a), a[:90])
    src = src.replace(a, b)

def entre(ini, fim, novo):
    global src
    i = src.index(ini); j = src.index(fim, i)
    src = src[:i] + novo + src[j:]

# durações das falas já a 1,25x (voz/lNN.wav)
src = re.sub(r"const DUR = \[[^\]]*\];", "const DUR = [" + ", ".join(map(str, DURS)) + "];", src, count=1)

EXTRA = r'''
/* título fixo no topo, com marca-texto amarelo */
const titulo = (t, tam = 86) => `<div style="text-align:center"><span class="head" style="display:inline;font-size:${tam}px;font-stretch:78%;text-transform:uppercase;letter-spacing:-.01em;background:linear-gradient(transparent 58%, #ffd93b 58%, #ffd93b 92%, transparent 92%);padding:0 10px">${t}</span></div>`;
const interroga = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:900 300px/1 Archivo, sans-serif;color:#cc2744;text-shadow:0 20px 60px rgba(204,39,68,.4)">?</div>`;
const logoLR = txt('head', 'LU<span style="display:inline-block;width:24px;height:24px;background:#cc2744;margin:0 8px"></span>RICOS', 'font-size:130px;font-stretch:125%;letter-spacing:-.02em;text-align:center');
const D = 'img/';
/* algarismo romano grande, com serifa (o "risquinho") */
const romano = (t, cor = '#1b1b1c', tam = 300) => `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:400 ${tam}px/1 'Times New Roman', Georgia, serif;color:${cor};letter-spacing:-.02em">${t}</div>`;
const risco = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:400 380px/1 'Times New Roman', Georgia, serif;color:#1b1b1c">I</div>`;
/* placa de pedra da Roma antiga */
const pedra = `<div style="width:100%;height:100%;border-radius:10px;background:radial-gradient(circle at 30% 25%, #d9d4c7, #b9b2a1 60%, #9c9584);box-shadow:inset 0 0 0 10px rgba(0,0,0,.08), inset 0 0 40px rgba(0,0,0,.25), 0 26px 50px rgba(0,0,0,.22);display:flex;flex-direction:column;align-items:center;justify-content:center">
  <div style="font:400 250px/1 'Times New Roman', Georgia, serif;color:#4b463b;text-shadow:2px 3px 0 rgba(255,255,255,.35), -1px -2px 0 rgba(0,0,0,.25);letter-spacing:.02em">IIII</div>
  <div class="mono" style="font-size:26px;color:#4b463b;margin-top:10px">Roma antiga</div></div>`;
const setaR = `<svg viewBox="0 0 400 80" width="100%" height="100%"><path class="traco" d="M10 40 L360 40" stroke="#1b1b1c" stroke-width="8" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path class="traco" d="M330 12 L380 40 L330 68" stroke="#1b1b1c" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
/* mostrador desenhado (IIII no 4), viewBox 600 */
const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const pol = (h, r) => { const a = (h / 12) * 2 * Math.PI - Math.PI / 2; return [300 + r * Math.cos(a), 300 + r * Math.sin(a)]; };
const mostrador = (nums = NUM, ponteiros = true) => `<svg viewBox="0 0 600 600" width="100%" height="100%">
  <defs><radialGradient id="aro" cx="40%" cy="35%"><stop offset="0" stop-color="#f3f3f1"/><stop offset=".6" stop-color="#bdbeba"/><stop offset="1" stop-color="#7e7f7b"/></radialGradient></defs>
  <circle cx="300" cy="300" r="292" fill="url(#aro)"/><circle cx="300" cy="300" r="262" fill="#f7f5ef" stroke="#8c8d89" stroke-width="3"/>
  ${Array.from({ length: 60 }, (_, i) => { const [x1, y1] = pol(i / 5, 252), [x2, y2] = pol(i / 5, i % 5 ? 244 : 236); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1b1b1c" stroke-width="${i % 5 ? 2 : 4}"/>`; }).join('')}
  ${nums.map((n, i) => { const [x, y] = pol(i, 196); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Times New Roman, Georgia, serif" font-size="${n.length > 3 ? 50 : 58}" fill="#1b1b1c" >${n}</text>`; }).join('')}
  ${ponteiros ? `<line x1="300" y1="300" x2="${pol(10.1, 130)[0]}" y2="${pol(10.1, 130)[1]}" stroke="#1b1b1c" stroke-width="12" stroke-linecap="round"/><line x1="300" y1="300" x2="${pol(2, 200)[0]}" y2="${pol(2, 200)[1]}" stroke="#1b1b1c" stroke-width="8" stroke-linecap="round"/><circle cx="300" cy="300" r="14" fill="#1b1b1c"/>` : ''}
</svg>`;
/* fatia do mostrador (das horas h1 a h2), em vermelho translúcido */
const fatia = (h1, h2) => { const [x1, y1] = pol(h1, 262), [x2, y2] = pol(h2, 262); return `<svg viewBox="0 0 600 600" width="100%" height="100%"><path d="M300 300 L${x1} ${y1} A262 262 0 0 1 ${x2} ${y2} Z" fill="rgba(204,39,68,.18)" stroke="#cc2744" stroke-width="4"/></svg>`; };
const divisoes = `<svg viewBox="0 0 600 600" width="100%" height="100%">${[.5, 4.5, 8.5].map(h => { const [x, y] = pol(h, 270); return `<line class="traco" x1="300" y1="300" x2="${x}" y2="${y}" stroke="#cc2744" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; }).join('')}</svg>`;
const eixo = `<svg viewBox="0 0 600 600" width="100%" height="100%"><line class="traco" x1="300" y1="20" x2="300" y2="580" stroke="#cc2744" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/></svg>`;
/* Torre do Big Ben (desenho simples) com o IV no mostrador */
const NUM_IV = NUM.map(n => n === 'IIII' ? 'IV' : n);
const bigben = `<div style="position:relative;width:100%;height:100%">
  <svg viewBox="0 0 500 900" width="100%" height="100%"><path d="M250 20 L330 250 L170 250 Z" fill="#3f4b45"/><rect x="150" y="250" width="200" height="40" fill="#c9b98f"/>
  <rect x="120" y="290" width="260" height="610" fill="#d8c79b" stroke="#a8966b" stroke-width="6"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${140 + i * 38}" y="660" width="22" height="200" fill="#b8a676"/>`).join('')}</svg>
  <div style="position:absolute;left:14%;top:34%;width:72%;aspect-ratio:1">${mostrador(NUM_IV)}</div></div>`;
/* vídeo do dono no pulso, em quadros (filme/f001..f103.jpg), dentro de um cartão branco */
const NQ = 103;
const filme = `<div class="foto" style="width:100%;height:100%;position:relative">${Array.from({ length: NQ }, (_, i) => `<img class="qd" src="img/filme/f${String(i + 1).padStart(3, '0')}.jpg" style="position:absolute;inset:13px;width:calc(100% - 26px);height:calc(100% - 26px);object-fit:cover;opacity:${i ? 0 : 1}">`).join('')}</div>`;
'''

CENAS = r'''const C = [
 /* 0 · Olha o número quatro desse relógio. Tá escrito errado? */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Olha o quatro') },
   { x: 140, y: 430, w: 800, h: 800, at: 0, anim: 'up', html: foto(D + 'romano-dial.jpg', false), fn: 'lento', sfx: 'papel' },
   { x: 600, y: 850, w: 230, h: 160, at: W(.64), anim: 'fade', html: circulo, fn: 'tracar', z: 4, sfx: 'pop' },
   { x: 760, y: 1010, w: 240, h: 300, at: W(2.6), anim: 'stamp', html: interroga, z: 5, sfx: 'stamp' },
 ]},
 /* 1 · Não tá. Quase todo relógio com algarismo romano escreve o quatro com quatro risquinhos. E é de propósito. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Não tá errado') },
   { x: 190, y: 470, w: 700, h: 700, at: W(.8), anim: 'spin', html: mostrador(), out: W(4.3), sfx: 'whoosh' },
   { x: 638, y: 859, w: 200, h: 150, at: W(3.8), anim: 'fade', html: circulo, fn: 'tracar', out: W(4.3), z: 4, sfx: 'pop' },
   ...[0, 1, 2, 3].map(i => ({ x: 170 + i * 190, y: 520, w: 170, h: 560, at: W(4.44) + i * .16, anim: 'pop', html: risco, sfx: 'pop' })),
   { x: 90, y: 1130, w: 900, h: 200, at: W(6.0), anim: 'stamp', html: `<div style="text-align:center">${txt('stamp', 'DE PROPÓSITO', 'font-size:92px;display:inline-block;background:#efefed;white-space:nowrap')}</div>`, r: -4, z: 6, tit: 1, sfx: 'stamp' },
 ]},
 /* 2 · Na Roma antiga, o quatro era escrito assim mesmo. Aquele quatro da escola, com I e V, só virou padrão bem depois. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Roma antiga') },
   { x: 140, y: 480, w: 800, h: 460, at: 0, anim: 'up', html: pedra, r: -2, sfx: 'papel' },
   { x: 0, y: 1010, w: 1080, h: 60, at: W(3.16), anim: 'fade', html: `<div style="text-align:center">${txt('tag', 'antes', 'display:inline-block;font-size:26px')}</div>` },
   { x: 340, y: 1090, w: 400, h: 80, at: W(3.48), anim: 'fade', html: setaR, fn: 'tracar', sfx: 'whoosh' },
   { x: 330, y: 1150, w: 420, h: 260, at: W(4.8), anim: 'pop', html: romano('IV', '#cc2744', 230), z: 4, sfx: 'pop' },
   { x: 640, y: 1330, w: 360, h: 80, at: W(6.64), anim: 'pop', html: txt('tag', 'bem depois', 'display:inline-block;font-size:28px'), r: -3, z: 5, sfx: 'stamp' },
 ]},
 /* 3 · E o motivo tá no próprio mostrador. Do um ao quatro, só tem I. Do cinco ao oito, entra o V. Do nove ao doze, o X. Três partes iguais. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('O motivo') },
   { x: 140, y: 470, w: 800, h: 800, at: 0, anim: 'spin', html: mostrador(), sfx: 'whoosh' },
   { x: 140, y: 470, w: 800, h: 800, at: W(2.48), anim: 'fade', html: fatia(.5, 4.5), z: 3, sfx: 'pop' },
   { x: 617, y: 715, w: 180, h: 220, at: W(4.08), anim: 'pop', html: romano('I', '#cc2744', 200), z: 4, sfx: 'pop' },
   { x: 140, y: 470, w: 800, h: 800, at: W(4.68), anim: 'fade', html: fatia(4.5, 8.5), z: 3, sfx: 'pop' },
   { x: 405, y: 927, w: 180, h: 220, at: W(6.16), anim: 'pop', html: romano('V', '#cc2744', 200), z: 4, sfx: 'pop' },
   { x: 140, y: 470, w: 800, h: 800, at: W(6.76), anim: 'fade', html: fatia(8.5, 12.5), z: 3, sfx: 'pop' },
   { x: 328, y: 638, w: 180, h: 220, at: W(8.0), anim: 'pop', html: romano('X', '#cc2744', 200), z: 4, sfx: 'pop' },
   { x: 140, y: 470, w: 800, h: 800, at: W(8.8), anim: 'fade', html: divisoes, fn: 'tracar', z: 5, sfx: 'whoosh' },
   { x: 60, y: 1290, w: 960, h: 170, at: W(9.12), anim: 'stamp', html: `<div style="text-align:center">${txt('stamp', '3 PARTES IGUAIS', 'font-size:84px;display:inline-block;background:#efefed;white-space:nowrap')}</div>`, r: -3, z: 6, tit: 1, sfx: 'stamp' },
 ]},
 /* 4 · E os quatro risquinhos ainda fazem par com o oito, do outro lado. O mostrador fica equilibrado. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Equilíbrio') },
   { x: 140, y: 470, w: 800, h: 800, at: 0, anim: 'fade', html: mostrador(NUM, false) },
   { x: 656, y: 926, w: 220, h: 150, at: W(.32), anim: 'fade', html: circulo, fn: 'tracar', z: 4, sfx: 'pop' },
   { x: 204, y: 926, w: 220, h: 150, at: W(2.48), anim: 'fade', html: circulo, fn: 'tracar', z: 4, sfx: 'pop' },
   { x: 140, y: 470, w: 800, h: 800, at: W(3.87), anim: 'fade', html: eixo, fn: 'tracar', z: 3, sfx: 'whoosh' },
   { x: 0, y: 1300, w: 1080, h: 130, at: W(4.8), anim: 'up', html: txt('head', 'IIII ⟷ VIII', "font-size:96px;text-align:center;color:#cc2744;font-family:'Times New Roman', Georgia, serif;font-weight:400"), z: 5, tit: 1, sfx: 'pop' },
 ]},
 /* 5 · Tem exceção, claro: o Big Ben, em Londres, usa o quatro da escola. */
 { els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Tem exceção'), out: W(1.5) },
   { x: 290, y: 420, w: 500, h: 900, at: W(.2), anim: 'up', html: bigben, sfx: 'papel' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(1.64), anim: 'pop', html: titulo('Big Ben usa IV'), z: 2 },
   { x: 572, y: 910, w: 140, h: 110, at: W(3.4), anim: 'fade', html: circulo, fn: 'tracar', z: 4, sfx: 'pop' },
 ]},
 /* 6 · Mas nos relógios clássicos, os quatro risquinhos continuam lá. Não é erro. É tradição. */
 { whip: 1, els: [
   { x: 0, y: 250, w: 1080, h: 140, at: 0, anim: 'pop', html: titulo('Nos clássicos') },
   { x: 160, y: 430, w: 760, h: 818, at: 0, anim: 'up', html: filme, fn: 'filme', r: -1, sfx: 'papel' },
   { x: 80, y: 1180, w: 920, h: 190, at: W(3.92), anim: 'stamp', html: `<div style="text-align:center">${txt('stamp', 'NÃO É ERRO', 'font-size:100px;display:inline-block;background:#efefed;white-space:nowrap')}</div>`, r: -4, z: 6, tit: 1, out: W(4.8), sfx: 'stamp' },
   { x: 80, y: 1180, w: 920, h: 190, at: W(4.8), anim: 'stamp', html: `<div style="text-align:center">${txt('stamp', 'É TRADIÇÃO', 'font-size:100px;display:inline-block;background:#efefed;white-space:nowrap;color:#1b1b1c;border-color:#1b1b1c')}</div>`, r: 3, z: 7, tit: 1, sfx: 'stamp' },
 ]},
 /* 7 · E aqui na Lu Ricos a gente preza isso: relógio que respeita os detalhes. Esse é o Pablo Raez Romano. Agora confere no seu e comenta: tem os quatro risquinhos? */
 { els: [
   { x: 0, y: 260, w: 1080, h: 170, at: 0, anim: 'pop', html: logoLR, out: W(4.9), sfx: 'ding' },
   { x: 0, y: 470, w: 1080, h: 80, at: W(2.64), anim: 'pop', html: `<div style="text-align:center">${txt('tag', 'relógio que respeita os detalhes', 'display:inline-block;font-size:30px')}</div>`, out: W(4.9), sfx: 'pop' },
   { x: 190, y: 620, w: 700, h: 700, at: W(.4), anim: 'up', html: foto(D + 'romano-dial.jpg', false), out: W(4.9), r: 2, sfx: 'papel' },
   { x: 0, y: 250, w: 1080, h: 140, at: W(5.0), anim: 'pop', html: titulo('Pablo Raez Romano', 76) },
   { x: 150, y: 430, w: 780, h: 1040, at: W(5.0), anim: 'right', html: foto(R + 'romano-01.jpg', false, '50% 50%'), r: -2, sfx: 'whoosh' },
   { x: 0, y: 1300, w: 1080, h: 110, at: W(8.32), anim: 'pop', html: `<div style="text-align:center">${txt('tag', 'comenta: IIII ou IV?', 'display:inline-block;font-size:54px;padding:18px 34px;background:#cc2744')}</div>`, z: 6, tit: 1, sfx: 'pop' },
 ]},
];

'''
def reancora(cenas):
    partes = re.split(r'(/\* \d+ · )', cenas)
    out, k = [partes[0]], -1
    for p in partes[1:]:
        m = re.match(r'/\* (\d+) · ', p)
        if m: k = int(m.group(1)); out.append(p); continue
        def troca_w(mm):
            x = float(mm.group(1)); b = BASE['wt'][k]
            i = min(range(len(b)), key=lambda j: abs(b[j] - x))
            return f"W({round(VOZ['wt'][k][i] + (x - b[i]), 3)})"
        out.append(re.sub(r'W\(([0-9.]+)\)', troca_w, p))
    return ''.join(out)
entre('/* título fixo no topo', '/* ---------- monta o DOM', EXTRA + reancora(CENAS))

# quadros do vídeo do pulso (30 fps)
troca("  lento(el, e, lt) {", "  filme(el, e, lt) { const qd = el.querySelectorAll('.qd'), i = Math.max(0, Math.min(qd.length - 1, Math.floor((lt - e.at) * 30))); qd.forEach((q, j) => q.style.opacity = j === i ? 1 : 0); },\n  lento(el, e, lt) {")

# abertura relâmpago (1,1 s): IIII → IV riscado → o Romano
entre('    <div class="fr" id="op0">', '  </div>\n  <div class="a legenda"',
      '''    <div class="fr" id="op0"><div style="position:absolute;left:0;top:560px;width:1080px;height:700px">${romano('IIII', '#cc2744', 420)}</div></div>
    <div class="fr" id="op1"><div style="position:absolute;left:0;top:560px;width:1080px;height:700px">${romano('IV', '#1b1b1c', 460)}</div><div style="position:absolute;left:250px;top:880px;width:580px;height:22px;background:#cc2744;transform:rotate(-12deg);border-radius:11px"></div></div>
    <div class="fr" id="op2"><div style="position:absolute;left:140px;top:520px;width:800px;height:800px">${foto(D + 'romano-dial.jpg', false)}</div></div>
''')

TX = [
  'Olha o número quatro desse relógio. Tá escrito errado?',
  'Não tá. Quase todo relógio com algarismo romano escreve o quatro com quatro risquinhos. E é de propósito.',
  'Na Roma antiga, o quatro era escrito assim mesmo. Aquele quatro da escola, com I e V, só virou padrão bem depois.',
  'E o motivo tá no próprio mostrador. Do um ao quatro, só tem I. Do cinco ao oito, entra o V. Do nove ao doze, o X. Três partes iguais.',
  'E os quatro risquinhos ainda fazem par com o oito, do outro lado. O mostrador fica equilibrado.',
  'Tem exceção, claro: o Big Ben, em Londres, usa o quatro da escola.',
  'Mas nos relógios clássicos, os quatro risquinhos continuam lá. Não é erro. É tradição.',
  'E aqui na Lu Ricos a gente preza isso: relógio que respeita os detalhes. Esse é o Pablo Raez Romano. Agora confere no seu e comenta: tem os quatro risquinhos?',
]
WT = VOZ['wt']
for t, w in zip(TX, WT): assert len(t.split(' ')) == len(w), (t, len(t.split(' ')), len(w))
js_tx = 'const TX_ALL = [\n' + ''.join(f"  {t!r},\n" for t in TX) + '];\n'
js_wt = 'const WT_ALL = [\n' + ''.join('  [' + ', '.join(str(x) for x in w) + '],\n' for w in WT) + '];\n'
entre('const TX_ALL = [', 'const KEEP', js_tx + js_wt)
src = re.sub(r"const KEEP = \[[^\]]*\];", "const KEEP = [0, 1, 2, 3, 4, 5, 6, 7];", src, count=1)
src = re.sub(r"const KW = /\^\([^)]*\)\$/;", "const KW = /^(QUATRO|ERRADO\\?|RISQUINHOS|PROPÓSITO|ROMA|ESCOLA|PADRÃO|MOSTRADOR|I|V|X|IGUAIS|OITO|EQUILIBRADO|BIG|BEN|ERRO|TRADIÇÃO|LU|RICOS|DETALHES|ROMANO|RISQUINHOS\\?)$/;", src, count=1)
troca("const solo = /^(50)$/", "const solo = /^(I|V|X)$/")

entre('const EMO = [', '].map(([l, w, e, x, y, z])', '''const EMO = [
  [0, 8, '🤔', 820, 1180, 140], [5, 4, '🇬🇧', 80, 1180, 130], [6, 13, '🕰️', 830, 420, 130],
''')
troca("SFX.push({ t: INI[4] + LEAD + 1.28 / SPEED - 1.6, s: 'riser', v: 1 }", "SFX.push({ t: INI[6] + LEAD + " + str(VOZ['wt'][6][9]) + " / SPEED - 1.6, s: 'riser', v: 1 }")
troca("const WHIP = new Set([2, 4, 6]);", "const WHIP = new Set([2, 4, 6]);")
open('video.html', 'w', encoding='utf-8').write(src)
print('ok video.html ·', VERSAO, '·', round(sum(DURS), 2), 's de fala')

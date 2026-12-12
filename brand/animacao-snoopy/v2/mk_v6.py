"""Gera video-v6.html a partir do video-v5.html: troca os fundos estáticos por fundos animados.
Os fundos são sequências de quadros JPG (img5/bg/*), trocadas quadro a quadro em sincronia com o tempo
do vídeo (o Chromium do Playwright não toca H.264 e GIF não dá para controlar pelo tempo).
Também: transição chicote (whip pan) nas cenas 3, 7 e 9 e grão animado.
Uso: python3 mk_v6.py
"""
src = open('video-v5.html', encoding='utf-8').read()

def troca(a, b, n=1):
    global src
    assert src.count(a) == n, (src.count(a), a[:80])
    src = src.replace(a, b)

# helper de sequência de quadros + cacos com a cidade de vidro
troca("const I5 = 'img5/';",
      "const I5 = 'img5/';\n"
      "/* fundo animado: sequência de quadros (dir, n quadros, fps, primeiro índice, css extra) */\n"
      "const seq = (dir, n, fps, first, css = '') => `<img class=\"seqimg\" data-dir=\"${I5}bg/${dir}/\" data-n=\"${n}\" data-fps=\"${fps}\" data-first=\"${first}\" "
      "src=\"${I5}bg/${dir}/f${String(first).padStart(4, '0')}.jpg\" style=\"width:100%;height:100%;object-fit:cover;${css}\">`;")
troca("url(img5/listras.jpg) ${pos}/260% auto", "url(img5/cidade-vidro.jpg) ${pos}/260% auto")

# 3 · Apollo 13: astronauta atravessando as faixas de luz
troca("html: fundo(I5 + 'astro-tesseract.jpg', 'filter:brightness(.6) saturate(1.1)'), fn: 'lento', z: 0 },",
      "html: seq('v3', 285, 30, 1, 'filter:brightness(.55) saturate(1.15)'), fn: 'seqLento', z: 0 },")
# 4 · 300 mil km: campo de estrelas → anel de luz → nebulosa
troca("html: fundo(I5 + 'glitch.jpg', 'filter:brightness(.75)'), out: W(6.9), fn: 'lento', z: 0 },",
      "html: seq('v2', 180, 30, 1, 'filter:brightness(.85)'), out: W(6.9), fn: 'seqLento', z: 0 },")
# 4 · Houston: faíscas de glitch por cima do gato
troca("html: fundo(I5 + 'glitch.jpg', 'mix-blend-mode:screen'), fn: 'piscar', z: 13 },",
      "html: seq('g2', 24, 25, 0, 'mix-blend-mode:screen'), fn: 'seqPiscar', z: 13 },")
# 8 · já foi ao espaço: túnel de luz
troca("html: fundo(I5 + 'listras.jpg'), fn: 'lento', out: W(6.55), z: 0 },",
      "html: seq('g1', 12, 20, 0, 'filter:saturate(1.2)'), fn: 'seqLento', out: W(6.55), z: 0 },")
# 9 · colagem: cidade de vidro (foto) com Ken Burns
troca("html: fundo(I5 + 'listras.jpg', 'filter:blur(8px) brightness(.8)'), fn: 'lento', out: W(2.7), z: 0 },",
      "html: fundo(I5 + 'cidade-vidro.jpg', 'filter:blur(3px) brightness(.7)'), fn: 'kenBurns', out: W(2.7), z: 0 },")

# comportamentos novos
troca("  lento(el, e, lt) {",
      "  quadro(el, e, lt) {\n"
      "    const im = el.querySelector('.seqimg'); if (!im) return;\n"
      "    const n = +im.dataset.n, i = Math.floor(Math.max(0, lt - e.at) * +im.dataset.fps) % n + +im.dataset.first;\n"
      "    const s = `${im.dataset.dir}f${String(i).padStart(4, '0')}.jpg`;\n"
      "    if (!im.src.endsWith(s)) { im.src = s; (window._pend = window._pend || []).push(im.decode().catch(() => 0)); }\n"
      "  },\n"
      "  seqLento(el, e, lt) { FN.quadro(el, e, lt); FN.lento(el, e, lt); },\n"
      "  seqPiscar(el, e, lt) { FN.quadro(el, e, lt); const f = Math.floor(lt * 30), r = ((Math.sin(f * 12.9898) * 43758.5) % 1 + 1) % 1; el.style.opacity = (r > .7 ? .85 : r > .45 ? .5 : .25) * seg(lt, e.at, e.at + .2); },\n"
      "  kenBurns(el, e, lt) { const u = eInOut(seg(lt, e.at, e.at + 3)); el.style.transform += ` translate(${lerp(0, -30, u)}px, ${lerp(0, -18, u)}px) scale(${lerp(1, 1.1, u)})`; },\n"
      "  lento(el, e, lt) {")

# chicote: entrada com 1400 px de deslocamento + desfoque em ~0,2 s (cenas 3, 7 e 9)
troca("    cena.style.transform = `scale(${1 + .12 * (1 - eOut(seg(lt, 0, .25)))})`;",
      "    const wk = WHIP.has(k) ? 1 - eOut(seg(lt, 0, .2)) : 0;\n"
      "    cena.style.transform = `translateX(${-1400 * wk}px) scale(${1 + .12 * (1 - eOut(seg(lt, 0, .25)))})`;\n"
      "    cena.style.filter = wk > .02 ? `blur(${(18 * wk).toFixed(1)}px)` : 'none';")
troca("window.render = t => {", "const WHIP = new Set([3, 7, 9]);\nwindow.render = t => {")
# grão animado (desloca o ruído a cada quadro) e espera os quadros dos fundos decodificarem
troca("  const L = $('leg'); if (L.textContent !== leg && leg) L.textContent = leg; L.style.opacity = leg ? legO : 0;\n};",
      "  const L = $('leg'); if (L.textContent !== leg && leg) L.textContent = leg; L.style.opacity = leg ? legO : 0;\n"
      "  const f = Math.round(t * 30); document.querySelector('.grain').style.backgroundPosition = `${(f * 71) % 300}px ${(f * 137) % 300}px`;\n"
      "  return Promise.all((window._pend || []).splice(0));\n};")

troca("<div class=\"credito\" style=\"color:#ccc\">Emblema: NASA</div>", "<div class=\"credito\" style=\"color:#ccc\">Emblema: NASA · Fundo: @particles63 (TikTok)</div>")
troca("<div class=\"credito\">Fotos: NASA · reprodução</div>", "<div class=\"credito\" style=\"color:#ccc\">Fotos: NASA · Fundo: @mateojkr89 (TikTok) · reprodução</div>")
open('video-v6.html', 'w', encoding='utf-8').write(src)
print('ok video-v6.html')

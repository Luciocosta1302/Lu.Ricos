/* ============================================================
   Painel LU.RICOS — catálogo, estoque, preços, fotos e
   verificação. Conversa só com /api/admin/* (sessão em cookie).
   ============================================================ */
(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const PASTA = 'assets/img/relogios/';
  const VERIF = { nao_informada: 'Verificação não informada', pendente: 'Verificação pendente', verificada: 'Verificado', nao_se_aplica: 'Verificação não se aplica' };
  const STATUS = { disponivel: 'Disponível', encomenda: 'Encomenda', esgotado: 'Esgotado' };

  let estado = { publicados: [], colecoes: [], alteracoes: {}, fotosNovas: [], modo: '' };
  let filtro = 'todos', busca = '';
  let editando = null; // { idOriginal, fotos: [] }

  /* ---------- API ---------- */
  async function api(metodo, rota, corpo) {
    const r = await fetch(`/api/admin/${rota}`, {
      method: metodo, credentials: 'same-origin',
      headers: { ...(corpo ? { 'content-type': 'application/json' } : {}), ...(metodo !== 'GET' ? { 'x-lr-admin': '1' } : {}) },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    const dados = await r.json().catch(() => ({}));
    if (r.status === 401 && rota !== 'login') { mostrar('login'); throw new Error(dados.mensagem || 'Sessão expirada.'); }
    if (r.status === 403 && dados.erro === 'configurar2fa') { iniciar2fa(); throw new Error(dados.mensagem); }
    if (!r.ok) { const e = new Error(dados.mensagem || 'Não foi possível concluir.'); e.dados = dados; throw e; }
    return dados;
  }

  const mostrar = v => $$('[data-view]').forEach(el => { el.hidden = el.dataset.view !== v; });
  const msg = (nome, texto, ok) => { const el = $(`[data-msg="${nome}"]`); el.textContent = texto || ''; el.classList.toggle('is-ok', !!ok); };

  /* ---------- Catálogo combinado: publicado + alterações ---------- */
  function itens() {
    const lista = estado.publicados.map(p => {
      const alt = estado.alteracoes[p.id];
      return { chave: p.id, publicado: p, alt, produto: alt?.produto || p, estado: alt ? (alt.acao === 'remover' ? 'remover' : alt.acao === 'publicar' ? 'alterado' : 'rascunho-edicao') : 'vitrine' };
    });
    for (const [chave, alt] of Object.entries(estado.alteracoes)) {
      if (estado.publicados.some(p => p.id === chave) || !alt.produto) continue;
      lista.push({ chave, publicado: null, alt, produto: alt.produto, estado: alt.acao === 'publicar' ? 'alterado' : 'rascunho' });
    }
    return lista;
  }
  const prontos = () => Object.values(estado.alteracoes).filter(a => a.acao === 'remover' || (a.acao === 'publicar' && a.produto?.verificacao !== 'pendente'));

  const fotoUrl = caminho => {
    const nome = caminho.slice(PASTA.length).replace(/\.jpg$/, '');
    return estado.fotosNovas.includes(nome) ? `/api/admin/foto/${nome}-600.jpg` : `/${caminho.replace(/\.jpg$/, '-600.jpg')}`;
  };
  const fotoNova = caminho => estado.fotosNovas.includes(caminho.slice(PASTA.length).replace(/\.jpg$/, ''));

  const passa = (it, f) => ({
    todos: true, vitrine: !!it.publicado, rascunho: it.estado === 'rascunho' || it.estado === 'rascunho-edicao',
    alterado: it.estado === 'alterado' || it.estado === 'remover', pendente: it.produto.verificacao === 'pendente', esgotado: it.produto.status === 'esgotado',
  }[f]);

  function render() {
    const todos = itens();
    $$('[data-filtro]').forEach(b => { b.querySelector('b').textContent = todos.filter(it => passa(it, b.dataset.filtro)).length; b.classList.toggle('is-on', b.dataset.filtro === filtro); });
    const q = busca.trim().toLowerCase();
    const lista = todos.filter(it => passa(it, filtro) && (!q || `${it.produto.name} ${it.produto.brand} ${it.produto.code}`.toLowerCase().includes(q)));
    const TAG = { vitrine: ['vitrine', 'Na vitrine'], alterado: ['alterado', 'A publicar'], remover: ['remover', 'Sai da vitrine'], rascunho: ['rascunho', 'Rascunho'], 'rascunho-edicao': ['rascunho', 'Edição em rascunho'] };
    $('[data-lista]').innerHTML = lista.map(it => {
      const p = it.produto, [cl, tx] = TAG[it.estado];
      const v = p.verificacao || 'nao_informada';
      return `<button type="button" class="item" data-chave="${esc(it.chave)}">
        <img src="${esc(p.images?.[0] ? fotoUrl(p.images[0]) : '')}" alt="" loading="lazy">
        <span><h3>${esc(p.name)}</h3><span class="mono">${esc(p.code || '')} · ${esc(p.brand)}</span>
          <span class="linha"><span class="preco">${brl(p.price)}</span><span class="tag">Estoque ${Number(p.stock)}</span>${p.status !== 'disponivel' ? `<span class="tag ${p.status === 'esgotado' ? 'esgotado' : ''}">${STATUS[p.status]}</span>` : ''}</span>
          <span class="linha"><span class="tag ${cl}">${tx}</span>${v === 'pendente' || v === 'verificada' ? `<span class="tag ${v}">${VERIF[v]}</span>` : ''}</span></span></button>`;
    }).join('');
    $('[data-vazio]').hidden = lista.length > 0;
    const n = prontos().length;
    $('[data-n-publicar]').textContent = n;
    $('[data-acao="publicar"]').disabled = n === 0;
    $('[data-modo]').textContent = { github: 'Publica no GitHub', local: 'Modo local', 'somente-leitura': 'Sem GITHUB_TOKEN: só rascunhos' }[estado.modo] || estado.modo;
    $('#marcas').innerHTML = [...new Set(todos.map(it => it.produto.brand))].map(m => `<option value="${esc(m)}">`).join('');
  }

  async function carregar() {
    estado = await api('GET', 'catalogo');
    $('[data-colecoes]').innerHTML = '<option value="">Escolha…</option>' + estado.colecoes.map(c => `<option value="${esc(c.slug)}">${esc(c.name || c.slug)}</option>`).join('');
    render();
  }

  /* ---------- Editor ---------- */
  const ed = $('[data-editor]'), form = $('[data-form="produto"]');

  function abrir(chave) {
    const it = chave ? itens().find(i => i.chave === chave) : null;
    const p = it?.produto || { status: 'disponivel', stock: 1, collection: '', category: 'Aço', specs: {}, images: [], verificacao: 'nao_informada' };
    editando = { idOriginal: it ? it.chave : null, publicado: !!it?.publicado, fotos: [...(p.images || [])] };
    for (const campo of ['name', 'brand', 'code', 'subtitle', 'collection', 'category', 'badge', 'price', 'stock', 'status', 'desc', 'escolha', 'para', 'verificacao', 'verificacaoNota']) {
      if (form.elements[campo]) form.elements[campo].value = p[campo] ?? '';
    }
    form.elements.colors.value = (p.colors || []).join(', ');
    $('[data-specs]').innerHTML = '';
    for (const [k, v] of Object.entries(p.specs || {})) linhaSpec(k, v);
    if (!Object.keys(p.specs || {}).length) linhaSpec('Marca', p.brand || '');
    $('[data-ed-titulo]').textContent = it ? p.name : 'Novo relógio';
    $('[data-ed-estado]').textContent = !it ? 'Rascunho novo' : it.publicado ? (it.alt ? 'Na vitrine · com alteração guardada' : 'Na vitrine') : 'Rascunho';
    $('[data-endereco]').textContent = it?.publicado ? `Endereço fixo: relogio-${it.chave}.html` : 'O endereço da página é criado a partir do nome.';
    $('[data-acao="remover"]').hidden = !it;
    $('[data-acao="remover"]').textContent = it?.publicado ? 'Tirar da vitrine' : 'Excluir rascunho';
    $('[data-acao="descartar"]').hidden = !(it?.publicado && it.alt);
    msg('produto', ''); $('[data-upload-msg]').textContent = '';
    renderFotos(); rotuloEstoque();
    ed.showModal();
  }

  function renderFotos() {
    $('[data-fotos]').innerHTML = editando.fotos.map((f, i) => `<div class="foto">
      <img src="${esc(fotoUrl(f))}" alt="Foto ${i + 1}">${fotoNova(f) ? '<span class="chip nova">Nova</span>' : ''}
      <div class="ops"><button type="button" data-mover="${i}" data-dir="-1" aria-label="Mover para a esquerda" ${i ? '' : 'disabled'}>‹</button>
      <button type="button" data-tirar="${i}" aria-label="Tirar foto">×</button>
      <button type="button" data-mover="${i}" data-dir="1" aria-label="Mover para a direita" ${i < editando.fotos.length - 1 ? '' : 'disabled'}>›</button></div></div>`).join('');
  }

  function linhaSpec(k = '', v = '') {
    const d = document.createElement('div'); d.className = 'spec';
    d.innerHTML = `<input placeholder="Característica" value="${esc(k)}" maxlength="40" aria-label="Característica"><input placeholder="Valor" value="${esc(v)}" maxlength="160" aria-label="Valor"><button type="button" aria-label="Tirar linha">×</button>`;
    d.querySelector('button').onclick = () => d.remove();
    $('[data-specs]').appendChild(d);
  }

  function rotuloEstoque() {
    const n = Number(form.elements.stock.value);
    $('[data-rotulo-estoque]').textContent = n === 0 ? 'Na loja: "Esgotado" (o status muda sozinho).' : n === 1 ? 'Na loja: "Peça única".' : n <= 3 ? `Na loja: "Últimas ${n} unidades".` : 'Na loja: sem aviso de estoque.';
  }

  function lerForm() {
    const f = form.elements, specs = {};
    for (const l of $$('.spec', form)) { const [k, v] = $$('input', l).map(i => i.value.trim()); if (k && v) specs[k] = v; }
    return {
      name: f.name.value, brand: f.brand.value, code: f.code.value, subtitle: f.subtitle.value, collection: f.collection.value, category: f.category.value,
      badge: f.badge.value, colors: f.colors.value, price: Number(f.price.value), stock: Number(f.stock.value), status: f.status.value, para: f.para.value,
      desc: f.desc.value, escolha: f.escolha.value, specs, images: editando.fotos, verificacao: f.verificacao.value, verificacaoNota: f.verificacaoNota.value,
      ...(editando.publicado ? { id: editando.idOriginal } : {}),
    };
  }

  /* ---------- Fotos: recorte 3:4 e quatro versões (1200 e 600 px, JPG e WebP) no próprio aparelho ---------- */
  async function preparar(arquivo) {
    const bmp = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
    const alvo = 3 / 4, r = bmp.width / bmp.height;
    const sw = r > alvo ? bmp.height * alvo : bmp.width, sh = r > alvo ? bmp.height : bmp.width / alvo;
    const sx = (bmp.width - sw) / 2, sy = (bmp.height - sh) / 2;
    const gerar = async (w, tipo, q) => {
      const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w / alvo);
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
      const blob = await new Promise(ok => c.toBlob(ok, tipo, q));
      return blob;
    };
    const b64 = async blob => { const s = new Uint8Array(await blob.arrayBuffer()); let t = ''; for (let i = 0; i < s.length; i += 0x8000) t += String.fromCharCode(...s.subarray(i, i + 0x8000)); return btoa(t); };
    const j12 = await gerar(1200, 'image/jpeg', .86), j6 = await gerar(600, 'image/jpeg', .84);
    let w12 = await gerar(1200, 'image/webp', .82), w6 = await gerar(600, 'image/webp', .8);
    // navegador sem codificador WebP (devolve PNG): usa o JPG, que os navegadores abrem pelo conteúdo
    if (w12.type !== 'image/webp') { w12 = j12; w6 = j6; }
    return { jpg: await b64(j12), '600.jpg': await b64(j6), webp: await b64(w12), '600.webp': await b64(w6) };
  }

  $('[data-upload]').addEventListener('change', async e => {
    const arquivos = [...e.target.files]; e.target.value = '';
    const nomeBase = form.elements.name.value || 'relogio';
    for (const [i, a] of arquivos.entries()) {
      $('[data-upload-msg]').textContent = `Preparando foto ${i + 1} de ${arquivos.length}…`;
      try {
        const r = await api('POST', 'foto', { nome: nomeBase, variantes: await preparar(a) });
        estado.fotosNovas.push(r.caminho.slice(PASTA.length).replace(/\.jpg$/, ''));
        editando.fotos.push(r.caminho); renderFotos();
      } catch (err) { $('[data-upload-msg]').textContent = `Foto ${i + 1}: ${err.message}`; return; }
    }
    $('[data-upload-msg]').textContent = 'Fotos prontas. Elas só ficam públicas quando você publicar.';
  });

  $('[data-fotos]').addEventListener('click', e => {
    const m = e.target.closest('[data-mover]'), t = e.target.closest('[data-tirar]');
    if (m) { const i = +m.dataset.mover, j = i + +m.dataset.dir; [editando.fotos[i], editando.fotos[j]] = [editando.fotos[j], editando.fotos[i]]; renderFotos(); }
    if (t) { editando.fotos.splice(+t.dataset.tirar, 1); renderFotos(); }
  });

  form.addEventListener('click', e => {
    const p = e.target.closest('[data-passo]');
    if (p) { const s = form.elements.stock; s.value = Math.max(0, Number(s.value || 0) + Number(p.dataset.passo)); rotuloEstoque(); }
  });
  form.elements.stock.addEventListener('input', rotuloEstoque);
  $('[data-acao="spec"]').onclick = () => linhaSpec();
  $('[data-acao="fechar"]').onclick = () => ed.close();

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const acao = e.submitter?.value === 'publicar' ? 'publicar' : 'rascunho';
    msg('produto', 'Salvando…', true);
    try {
      const r = await api('PUT', 'produto', { produto: lerForm(), idOriginal: editando.idOriginal, acao });
      await carregar();
      if (r.aviso) { msg('produto', r.aviso); editando.idOriginal = r.produto.id; return; }
      ed.close();
    } catch (err) { msg('produto', err.dados?.erros ? err.dados.erros.join(' ') : err.message); }
  });

  $('[data-acao="remover"]').onclick = async () => {
    const pub = editando.publicado;
    if (!confirm(pub ? 'Tirar este relógio da vitrine na próxima publicação?' : 'Excluir este rascunho?')) return;
    try { await api('DELETE', `produto/${editando.idOriginal}`); await carregar(); ed.close(); } catch (err) { msg('produto', err.message); }
  };
  $('[data-acao="descartar"]').onclick = async () => {
    try { await api('POST', `descartar/${editando.idOriginal}`); await carregar(); ed.close(); } catch (err) { msg('produto', err.message); }
  };

  /* ---------- Publicar ---------- */
  const conf = $('[data-confirma]');
  $('[data-acao="publicar"]').onclick = () => {
    const ACAO = { publicar: 'Publicar', remover: 'Tirar da vitrine' };
    $('[data-confirma-lista]').innerHTML = Object.entries(estado.alteracoes)
      .filter(([, a]) => a.acao === 'remover' || (a.acao === 'publicar' && a.produto?.verificacao !== 'pendente'))
      .map(([k, a]) => `<li><b>${ACAO[a.acao]}</b>: ${esc(a.produto?.name || k)}${a.produto ? ` · ${brl(a.produto.price)} · estoque ${a.produto.stock}` : ''}</li>`).join('');
    msg('publicar', ''); conf.showModal();
  };
  $('[data-acao="confirmar"]').onclick = async e => {
    e.preventDefault(); msg('publicar', 'Publicando…', true);
    try {
      const r = await api('POST', 'publicar');
      await carregar();
      msg('publicar', `Publicado (${r.aplicadas.length} alteração(ões), ${r.fotos} foto(s)). O site atualiza em 1 a 3 minutos.`, true);
      setTimeout(() => conf.close(), 2500);
    } catch (err) { msg('publicar', err.message); }
  };

  /* ---------- Entrada: senha + código do aplicativo ---------- */
  const formLogin = $('[data-form="login"]');
  formLogin.addEventListener('submit', async e => {
    e.preventDefault(); msg('login', '');
    const el = formLogin.elements;
    try {
      const r = await api('POST', 'login', { senha: el.senha.value, codigo: el.codigo.value });
      formLogin.reset(); $('[data-campo-codigo]').hidden = true;
      if (r.configurar2fa) return iniciar2fa();
      mostrar('painel'); await carregar();
    } catch (err) {
      if (err.dados?.pedirCodigo) {
        $('[data-campo-codigo]').hidden = false; el.codigo.value = ''; el.codigo.focus();
        if (!err.dados.erro || el.codigo.dataset.tentou) msg('login', err.message); else msg('login', 'Agora digite o código de 6 dígitos do aplicativo.', true);
        el.codigo.dataset.tentou = '1';
      } else msg('login', err.message);
    }
  });

  /* ---------- Primeiro acesso: QR do aplicativo autenticador ---------- */
  async function iniciar2fa() {
    mostrar('config2fa'); msg('config2fa', '');
    try {
      const r = await api('POST', '2fa/iniciar');
      const qr = qrcode(0, 'M'); qr.addData(r.uri); qr.make();
      $('[data-qr]').innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
      $('[data-chave]').textContent = r.chave.match(/.{1,4}/g).join(' ');
      $('[data-form="config2fa"]').elements.codigo.focus();
    } catch (err) { msg('config2fa', err.message); }
  }
  $('[data-form="config2fa"]').addEventListener('submit', async e => {
    e.preventDefault();
    try { await api('POST', '2fa/ativar', { codigo: e.target.elements.codigo.value }); e.target.reset(); mostrar('painel'); await carregar(); }
    catch (err) { msg('config2fa', err.message); }
  });

  /* ---------- Segurança ---------- */
  const seg = $('[data-seg]');
  $('[data-acao="seguranca"]').onclick = async () => {
    const r = await api('GET', 'seguranca');
    const EV = { entrada: 'Entrou', falha: 'Tentativa errada', '2FA ativado': 'Aplicativo autenticador ativado', 'saiu de todos': 'Saiu de todos os aparelhos', 'senha certa, configurando 2FA': 'Senha certa, configurando o aplicativo' };
    $('[data-seg-status]').innerHTML = `Verificação em duas etapas: <b>${r.doisFatores ? 'ativa' : 'desligada'}</b>${r.desde ? ` desde ${new Date(r.desde).toLocaleDateString('pt-BR')}` : ''}. Aviso de entrada: <b>${r.alerta ? 'ligado' : 'desligado (defina ADMIN_ALERTA_URL)'}</b>.`;
    $('[data-seg-lista]').innerHTML = r.registro.map(x => `<li class="${x.evento === 'falha' ? 'falha' : x.evento === 'entrada' ? 'entrada' : ''}"><b>${esc(EV[x.evento] || x.evento)}</b><span>${esc(new Date(x.em).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }))}</span><span class="mono">IP ${esc(x.ip || '?')}${x.extra ? ' · ' + esc(x.extra) : ''}</span></li>`).join('') || '<li>Nada registrado.</li>';
    seg.showModal();
  };
  $('[data-acao="sair-todos"]').onclick = async () => {
    if (!confirm('Encerrar o acesso em todos os aparelhos, inclusive este?')) return;
    await api('POST', 'sair-todos').catch(() => {}); seg.close(); mostrar('login');
  };
  $('[data-acao="sair"]').onclick = async () => { await api('POST', 'sair').catch(() => {}); mostrar('login'); };
  $('[data-acao="novo"]').onclick = () => abrir(null);
  $('[data-lista]').addEventListener('click', e => { const b = e.target.closest('[data-chave]'); if (b) abrir(b.dataset.chave); });
  $$('[data-filtro]').forEach(b => b.onclick = () => { filtro = b.dataset.filtro; render(); });
  $('[data-busca]').addEventListener('input', e => { busca = e.target.value; render(); });

  api('GET', 'sessao').then(r => { if (r.configurar2fa) return iniciar2fa(); mostrar('painel'); return carregar(); }).catch(() => mostrar('login'));
})();

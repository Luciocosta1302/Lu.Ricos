/* Painel LU.RICOS — estoque, edição dos relógios, vendas, lucro e caixa.
   Produtos: o mesmo assets/data.js do site (window.LR) + os ajustes gravados aqui (tabela catalogo),
   que o site também aplica ao abrir. Custos, vendas, lançamentos e ajustes: Supabase, só o dono (RLS).
   Toda alteração passa por "Tem certeza?" antes de gravar. */
'use strict';

const SUPABASE_URL = 'https://stqspnpwhcwkhpgvxgcr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_zY5RpEIoqxW4R5dpNcn3Wg_w24sgN2Z';
const SITE = 'https://storeluricos.netlify.app/';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = v => `${(Number(v) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%`;
const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const mesDe = d => String(d).slice(0, 7);
const nomeMes = ym => { const [a, m] = ym.split('-').map(Number); return new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
const addDias = (d, n) => { const t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const dataBR = d => String(d || '').split('-').reverse().join('/');
// valores digitados: aceita "1.234,56", "1234,56", "1234.56" e "R$ 99"
const num = v => {
  let s = String(v ?? '').replace(/[R$\s]/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};
const paraCampo = v => v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? '' : String(r2(v)).replace('.', ',');

const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito', parcelado: 'Parcelado', troca: 'Troca' };
const CATS = {
  saida: { compra_estoque: 'Compra de relógios', embalagem: 'Embalagem', frete: 'Frete / envio', anuncio: 'Anúncios', pro_labore: 'Pró-labore (retirada)', taxas: 'Taxas e impostos (DAS)', pagamento_divida: 'Pagamento de dívida', outros: 'Outros' },
  entrada: { aporte: 'Aporte (dinheiro seu na loja)', emprestimo: 'Empréstimo', outros: 'Outros' },
};
// campos do relógio que o painel pode mudar no site (a mesma lista de LR.AJUSTES no data.js)
const CAMPOS = {
  name: ['Nome', 'texto'], subtitle: ['Subtítulo', 'texto'], price: ['Preço no site', 'preco'], stock: ['Estoque', 'qtd'],
  status: ['Situação', ['disponivel', 'esgotado', 'encomenda']], para: ['Público', ['ela', 'ele']], badge: ['Selo', ['', 'Novidade', 'Destaque']],
  desc: ['Descrição', 'texto'], escolha: ['Por que escolher', 'texto'],
};
const NOMES_VALOR = { disponivel: 'Disponível', esgotado: 'Esgotado', encomenda: 'Sob encomenda', ela: 'Feminino', ele: 'Masculino', '': 'Nenhum' };
const valido = (k, v) => {
  const t = CAMPOS[k]?.[1];
  if (Array.isArray(t)) return t.includes(v);
  if (t === 'texto') return typeof v === 'string' && v.length <= 2000;
  if (t === 'preco') return typeof v === 'number' && v > 0 && v < 100000;
  if (t === 'qtd') return Number.isInteger(v) && v >= 0 && v < 1000;
  return false;
};
const mostrar = (k, v) => {
  if (v === undefined || v === null) return '—';
  if (k === 'price' || k === 'custo') return v === '' ? '—' : brl(v);
  if (k in NOMES_VALOR || Array.isArray(CAMPOS[k]?.[1])) return NOMES_VALOR[v] ?? String(v);
  return String(v) || '(vazio)';
};

const S = {
  base: [], produtos: [], ajustes: {}, custos: {}, vendas: [], lancs: [],
  cfg: { pro_labore_mensal: 0, meta_reserva: 0, taxas: { pix: 0, dinheiro: 0, debito: 1.99, credito: 4.99, parcelado: 8.99, troca: 0 } },
  view: 'estoque', filtro: 'todos', esgotados: false, busca: '', periodo: mesDe(hoje()), carregadoEm: 0,
};

/* ---------- avisos (por cima até das janelas abertas) ---------- */
function aviso(msg, ms = 2800) {
  const a = $('#aviso'); a.textContent = msg;
  if (a.showPopover) { try { if (a.matches(':popover-open')) a.hidePopover(); a.showPopover(); } catch { /* sem popover */ } }
  a.classList.add('on'); clearTimeout(aviso.t);
  aviso.t = setTimeout(() => { a.classList.remove('on'); setTimeout(() => { try { a.hidePopover?.(); } catch { /* ok */ } }, 260); }, ms);
}
function tela(id) { $$('.tela').forEach(t => t.hidden = t.id !== id); }
function erroDe(error) {
  const m = String(error?.message || error || '');
  if (/JWT|token|not authenticated|401/i.test(m)) { aviso('Sua sessão expirou. Entre de novo.'); sb.auth.signOut(); return true; }
  aviso('Não deu para salvar: ' + m, 5000); return false;
}
// trava o botão enquanto grava (evita salvar duas vezes)
async function ocupado(btn, fn) {
  if (btn?.disabled) return;
  const txt = btn?.textContent; if (btn) { btn.disabled = true; btn.textContent = 'Salvando…'; }
  try { return await fn(); } finally { if (btn) { btn.disabled = false; btn.textContent = txt; } }
}

/* ---------- "Tem certeza?" ----------
   confirmar({ titulo, texto, mudancas: [[rótulo, antes, depois]], opcao: { texto, marcado }, botao, perigo })
   → { ok, opcao } */
function confirmar({ titulo = 'Tem certeza?', texto = '', mudancas = [], opcao = null, botao = 'Sim, confirmar', perigo = false } = {}) {
  const d = $('#d-confirma');
  $('#conf-titulo').textContent = titulo;
  $('#conf-corpo').innerHTML = (texto ? `<p>${texto}</p>` : '') + (mudancas.length ? `<ul class="mudancas">${mudancas.map(([r, a, b]) => {
    const longo = String(a).length > 60 || String(b).length > 60;
    return `<li><small>${esc(r)}</small>${a === null ? `<ins class="${longo ? 'longo' : ''}">${esc(b)}</ins>` : `<del class="${longo ? 'longo' : ''}">${esc(a)}</del> → <ins class="${longo ? 'longo' : ''}">${esc(b)}</ins>`}</li>`;
  }).join('')}</ul>` : '');
  const op = $('#conf-opcao'); op.hidden = !opcao;
  if (opcao) { op.querySelector('span').textContent = opcao.texto; op.querySelector('input').checked = !!opcao.marcado; op.querySelector('input').disabled = !!opcao.travado; }
  const sim = $('#conf-sim'); sim.textContent = botao; sim.classList.toggle('perigo', perigo);
  return new Promise(res => {
    const fim = ok => { d.removeEventListener('cancel', cancelar); $$('#d-confirma [data-r]').forEach(b => b.onclick = null); if (d.open) d.close(); res({ ok, opcao: !op.hidden && op.querySelector('input').checked }); };
    const cancelar = e => { e.preventDefault(); fim(false); };
    d.addEventListener('cancel', cancelar);
    $$('#d-confirma [data-r]').forEach(b => b.onclick = () => fim(b.dataset.r === 'sim'));
    d.showModal(); sim.focus();
  });
}

/* janelas com formulário: fechar com alteração não salva pergunta antes */
const retrato = f => JSON.stringify([...f.elements].filter(e => e.name).map(e => e.type === 'checkbox' ? e.checked : e.value).concat($$(`#${f.id} .chips .on`).map(b => b.dataset.v ?? b.dataset.f ?? b.dataset.t)));
const fotoForm = {};
function abrirJanela(d) { const f = d.querySelector('form'); d.showModal(); fotoForm[d.id] = retrato(f); }
async function fecharJanela(d, forcar = false) {
  const f = d.querySelector('form');
  if (!forcar && fotoForm[d.id] !== undefined && retrato(f) !== fotoForm[d.id]) {
    const r = await confirmar({ titulo: 'Descartar alterações?', texto: 'Você mudou alguma coisa e ainda não salvou.', botao: 'Descartar', perigo: true });
    if (!r.ok) return;
  }
  delete fotoForm[d.id]; d.close();
}
$$('dialog:not(.confirma)').forEach(d => {
  d.addEventListener('cancel', e => { e.preventDefault(); fecharJanela(d); });
  d.querySelector('.fechar')?.addEventListener('click', () => fecharJanela(d));
});

/* ---------- login ---------- */
async function iniciar() {
  if (!window.LR || !Array.isArray(window.LR.products)) { document.body.innerHTML = '<p style="padding:30px">Não consegui carregar o catálogo da loja. Verifique a internet e recarregue.</p>'; return; }
  S.base = JSON.parse(JSON.stringify(window.LR.products));
  S.produtos = S.base;
  const { data } = await sb.auth.getSession();
  if (!data.session) return tela('tela-login');
  await entrar(data.session.user);
}
async function entrar(user) {
  if (user?.user_metadata?.trocar_senha) return tela('tela-senha');
  tela('tela-app');
  $('#v-estoque').innerHTML = '<p class="vazio">Carregando…</p>';
  await carregar();
}
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') { $$('dialog[open]').forEach(d => d.close()); tela('tela-login'); } });
$('.ver-senha').onclick = e => { const i = e.target.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; e.target.textContent = i.type === 'password' ? 'Ver' : 'Ocultar'; };
$('#form-login').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button[type=submit], .btn');
  b.disabled = true; $('#erro-login').textContent = '';
  const { data, error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.senha.value });
  b.disabled = false;
  if (error) { $('#erro-login').textContent = /fetch|network/i.test(error.message) ? 'Sem conexão. Verifique a internet.' : 'E-mail ou senha incorretos.'; return; }
  f.senha.value = '';
  entrar(data.user);
});
$('#form-senha').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  if (f.s1.value !== f.s2.value) { $('#erro-senha').textContent = 'As senhas não são iguais.'; return; }
  const { data, error } = await sb.auth.updateUser({ password: f.s1.value, data: { trocar_senha: false } });
  if (error) { $('#erro-senha').textContent = 'Não deu para salvar: ' + error.message; return; }
  f.reset(); aviso('Senha criada!'); entrar(data.user);
});

/* ---------- dados ---------- */
async function carregar() {
  const [c, v, l, g, a] = await Promise.all([
    sb.from('custos').select('*'),
    sb.from('vendas').select('*').order('data', { ascending: false }).order('criado_em', { ascending: false }),
    sb.from('lancamentos').select('*').order('data', { ascending: false }),
    sb.from('config').select('*'),
    sb.from('catalogo').select('*'),
  ]);
  const erro = c.error || v.error || l.error || g.error || a.error;
  if (erro) { if (!erroDe(erro)) aviso('Erro ao carregar: ' + erro.message, 5000); return; }
  S.custos = Object.fromEntries(c.data.map(x => [x.produto_id, Number(x.custo)]));
  S.vendas = v.data; S.lancs = l.data;
  for (const x of g.data) S.cfg[x.chave] = x.valor;
  S.ajustes = Object.fromEntries(a.data.map(x => [x.produto_id, x.dados || {}]));
  montarProdutos();
  S.carregadoEm = Date.now();
  if (!c.data.length) aviso('Sem acesso aos dados desta conta.');
  montarPeriodos(); render();
}
// relógios = data.js do site + ajustes do painel (igual ao que o site mostra)
function montarProdutos() {
  S.produtos = S.base.map(p => {
    const q = { ...p }, d = S.ajustes[p.id] || {};
    for (const k of Object.keys(CAMPOS)) if (k in d && valido(k, d[k])) q[k] = d[k];
    return q;
  });
}
// volta ao app depois de um tempo: atualiza sozinho (se nenhuma janela estiver aberta)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !$('#tela-app').hidden && !$$('dialog[open]').length && Date.now() - S.carregadoEm > 60000) carregar();
});
const custoDe = id => S.custos[id] ?? 0;
const prodDe = id => S.produtos.find(p => p.id === id);
const fem = p => p.para === 'ela';
const foto = p => SITE + String(p.images?.[0] || '').replace(/\.jpg$/, '-600.jpg');
const lucroVenda = v => r2(v.preco_venda - v.custo - v.preco_venda * v.taxa_pct / 100 - v.outros_custos);
const taxaVenda = v => r2(v.preco_venda * v.taxa_pct / 100);

/* quando o dinheiro de cada venda cai na conta (para o fluxo de caixa) */
function recebimentos(v) {
  const liq = v.preco_venda - taxaVenda(v);
  if (v.recebido_na_hora) return [{ data: v.data, valor: liq }]; // antecipado: cai tudo no dia da venda
  if (v.forma === 'credito') return [{ data: addDias(v.data, 30), valor: liq }];
  if (v.forma === 'parcelado') { const n = v.parcelas || 1; return Array.from({ length: n }, (_, k) => ({ data: addDias(v.data, 30 * (k + 1)), valor: liq / n })); }
  return [{ data: v.data, valor: liq }];
}
const noPeriodo = d => S.periodo === 'tudo' || mesDe(d) === S.periodo;

/* ---------- período ---------- */
function montarPeriodos() {
  const meses = new Set([mesDe(hoje()), ...S.vendas.map(v => mesDe(v.data)), ...S.lancs.map(l => mesDe(l.data))]);
  const sel = $('#periodo');
  sel.innerHTML = [...meses].sort().reverse().map(m => `<option value="${m}">${m === mesDe(hoje()) ? 'Este mês' : nomeMes(m)}</option>`).join('') + '<option value="tudo">Tudo</option>';
  if (![...sel.options].some(o => o.value === S.periodo)) S.periodo = mesDe(hoje());
  sel.value = S.periodo;
}
$('#periodo').addEventListener('change', e => { S.periodo = e.target.value; render(); });

/* ---------- navegação ---------- */
$$('.abas button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.acao === 'vender') return abrirVenda();
  S.view = b.dataset.v;
  $$('.abas button[data-v]').forEach(x => x.classList.toggle('ativa', x === b));
  render(); window.scrollTo(0, 0);
}));
function render() {
  $$('.view').forEach(v => v.hidden = v.id !== 'v-' + S.view);
  ({ estoque: renderEstoque, vendas: renderVendas, financas: renderFinancas })[S.view]();
}

/* ---------- estoque ---------- */
function renderEstoque() {
  const doFiltro = p => S.filtro === 'todos' || (S.filtro === 'ela') === fem(p);
  const disp = S.produtos.filter(p => p.status !== 'esgotado' && doFiltro(p));
  const pecas = disp.reduce((a, p) => a + (p.stock || 0), 0);
  const venda = disp.reduce((a, p) => a + p.price * (p.stock || 0), 0);
  const invest = disp.reduce((a, p) => a + custoDe(p.id) * (p.stock || 0), 0);
  $('#v-estoque').innerHTML = `
    <div class="segmento">${[['todos', 'Todos'], ['ela', 'Femininos'], ['ele', 'Masculinos']].map(([k, l]) => `<button data-f="${k}" class="${S.filtro === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="grade2 k4" style="margin-top:12px">
      <div class="kpi"><small>Peças à venda</small><b>${pecas}</b><em>${disp.length} modelos</em></div>
      <div class="kpi"><small>Valor na vitrine</small><b>${brl(venda)}</b><em>preço do site</em></div>
      <div class="kpi"><small>Dinheiro parado</small><b>${brl(invest)}</b><em>o que custaram</em></div>
      <div class="kpi destaque"><small>Lucro se vender tudo</small><b class="pos">${brl(venda - invest)}</b><em>margem ${pct(venda ? (venda - invest) / venda * 100 : 0)}</em></div>
    </div>
    <div class="busca"><input type="search" id="buscar" placeholder="Buscar por nome, código ou cor" value="${esc(S.busca)}" aria-label="Buscar relógio"></div>
    <label class="troca"><input type="checkbox" id="ver-esg" ${S.esgotados ? 'checked' : ''}> Mostrar esgotados</label>
    <p class="dica" style="margin:6px 4px 0">Toque num relógio para editar preço, estoque e descrição.</p>
    <div class="produtos" id="lista-produtos"></div>`;
  $$('#v-estoque .segmento button').forEach(b => b.onclick = () => { S.filtro = b.dataset.f; renderEstoque(); });
  $('#ver-esg').onchange = e => { S.esgotados = e.target.checked; renderListaProdutos(); };
  $('#buscar').oninput = e => { S.busca = e.target.value; renderListaProdutos(); };
  renderListaProdutos();
}
function renderListaProdutos() {
  const q = S.busca.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const casa = p => !q || [p.name, p.code, p.subtitle, ...(p.colors || [])].join(' ').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(q);
  const lista = S.produtos.filter(p => (S.filtro === 'todos' || (S.filtro === 'ela') === fem(p)) && (S.esgotados || q || p.status !== 'esgotado') && casa(p));
  const vendidos = id => S.vendas.filter(v => v.produto_id === id).length;
  $('#lista-produtos').innerHTML = lista.map(p => {
    const c = custoDe(p.id), l = p.price - c, n = vendidos(p.id);
    return `<article class="prod" data-editar="${esc(p.id)}" role="button" tabindex="0" aria-label="Editar ${esc(p.name)}">
      <img src="${esc(foto(p))}" alt="" loading="lazy">
      <div>
        <div class="cod">${esc(p.code)} · <span class="tag ${fem(p) ? 'ela' : 'ele'}">${fem(p) ? 'Feminino' : 'Masculino'}</span> ${p.status === 'esgotado' ? '<span class="tag esg">Esgotado</span>' : p.status === 'encomenda' ? '<span class="tag">Encomenda</span>' : ''}</div>
        <h3>${esc(p.name)}</h3><p class="sub">${esc(p.subtitle)}</p>
        <div class="numeros"><span>Site <b>${brl(p.price)}</b></span><span>Custo <b class="${c ? '' : 'alerta-custo'}">${c ? brl(c) : 'falta'}</b></span><span>Lucro <b class="${l >= 0 ? 'pos' : 'neg'}">${c ? brl(l) : '—'}</b></span></div>
        <div class="acoes"><span class="sub">Em estoque: <b>${p.stock ?? 0}</b>${n ? ` · ${n} venda${n > 1 ? 's' : ''}` : ''}</span>${p.status !== 'esgotado' ? `<button class="mini" data-vender="${esc(p.id)}">Vender</button>` : ''}</div>
      </div></article>`;
  }).join('') || `<p class="vazio">${q ? 'Nada encontrado para essa busca.' : 'Nenhum relógio aqui.'}</p>`;
  $$('#lista-produtos [data-editar]').forEach(el => {
    el.onclick = e => { if (e.target.closest('[data-vender]')) return; abrirProduto(el.dataset.editar); };
    el.onkeydown = e => { if (e.key === 'Enter' && e.target === el) abrirProduto(el.dataset.editar); };
  });
  $$('#lista-produtos [data-vender]').forEach(b => b.onclick = e => { e.stopPropagation(); abrirVenda(null, b.dataset.vender); });
}

/* ---------- editar relógio ---------- */
let prodAtual = null;
const escolhas = { status: 'disponivel', para: 'ele', badge: '' };
function marcarChip(campo, v) {
  escolhas[campo] = v;
  $$(`#f-produto [data-campo="${campo}"] button`).forEach(b => b.classList.toggle('on', b.dataset.v === v));
}
function abrirProduto(id) {
  const p = prodDe(id); if (!p) return;
  prodAtual = p;
  const f = $('#f-produto');
  $('#foto-produto').src = foto(p); $('#cod-produto').textContent = `${p.code} · ${p.brand || ''}`;
  f.name.value = p.name || ''; f.subtitle.value = p.subtitle || '';
  f.price.value = paraCampo(p.price); f.stock.value = p.stock ?? 0;
  f.desc.value = p.desc || ''; f.escolha.value = p.escolha || '';
  f.custo.value = S.custos[p.id] !== undefined ? paraCampo(S.custos[p.id]) : '';
  marcarChip('status', p.status || 'disponivel'); marcarChip('para', p.para === 'ela' ? 'ela' : 'ele'); marcarChip('badge', p.badge || '');
  $('#ver-no-site').href = `${SITE}relogio-${encodeURIComponent(p.id)}.html`;
  $('#hist-produto').textContent = ''; $('#desfazer-produto').hidden = true;
  resumoProduto();
  abrirJanela($('#d-produto'));
  carregarHistorico(p.id);
}
async function carregarHistorico(id) {
  const { data } = await sb.from('catalogo_historico').select('*').eq('produto_id', id).order('quando', { ascending: false }).limit(1);
  if (!data?.length || prodAtual?.id !== id) return;
  const h = data[0], q = new Date(h.quando);
  $('#hist-produto').textContent = `Última alteração no site: ${q.toLocaleDateString('pt-BR')} às ${q.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`;
  const b = $('#desfazer-produto'); b.hidden = false; b.onclick = () => desfazer(h);
}
$$('#f-produto .chips button').forEach(b => b.onclick = () => { marcarChip(b.parentElement.dataset.campo, b.dataset.v); resumoProduto(); });
$$('#f-produto [data-passo]').forEach(b => b.onclick = () => {
  const i = $('#f-produto').stock; i.value = Math.max(0, Math.min(999, (parseInt(i.value, 10) || 0) + Number(b.dataset.passo))); estoqueMudou();
});
$('#f-produto').stock.addEventListener('input', estoqueMudou);
// estoque 0 deixa o relógio esgotado no site; voltar a ter estoque o deixa disponível
function estoqueMudou() {
  const n = parseInt($('#f-produto').stock.value, 10) || 0;
  if (n === 0 && escolhas.status === 'disponivel') { marcarChip('status', 'esgotado'); aviso('Estoque 0: a situação mudou para Esgotado.'); }
  if (n > 0 && escolhas.status === 'esgotado') { marcarChip('status', 'disponivel'); aviso('Com estoque, a situação voltou para Disponível.'); }
  resumoProduto();
}
$('#f-produto').addEventListener('input', e => { if (e.target.name !== 'stock') resumoProduto(); });
function lerProduto() {
  const f = $('#f-produto');
  return {
    name: f.name.value.trim(), subtitle: f.subtitle.value.trim(), price: r2(num(f.price.value)), stock: parseInt(f.stock.value, 10),
    status: escolhas.status, para: escolhas.para, badge: escolhas.badge, desc: f.desc.value.trim(), escolha: f.escolha.value.trim(),
    custo: f.custo.value.trim() === '' ? null : r2(num(f.custo.value)), _precoTxt: f.price.value, _custoTxt: f.custo.value,
  };
}
function resumoProduto() {
  const d = lerProduto();
  if (!(d.price > 0)) { $('#resumo-produto').innerHTML = '<span class="dica">Digite o preço do site.</span>'; return; }
  if (d.custo === null || Number.isNaN(d.custo)) { $('#resumo-produto').innerHTML = '<span class="dica">Coloque o preço de compra para ver o lucro.</span>'; return; }
  const l = d.price - d.custo;
  $('#resumo-produto').innerHTML = `<div class="linhas"><div><span>Lucro por peça</span><b class="${l >= 0 ? 'pos' : 'neg'}">${brl(l)} · ${pct(l / d.price * 100)}</b></div>${d.stock > 0 ? `<div><span>Se vender as ${d.stock}</span><b>${brl(l * d.stock)}</b></div>` : ''}</div>`;
}
$('#f-produto').addEventListener('submit', async e => {
  e.preventDefault();
  const p = prodAtual, d = lerProduto(), btn = e.submitter || $('#f-produto [type=submit]');
  if (d.name.length < 2) return aviso('O nome precisa ter pelo menos 2 letras.');
  if (!(d.price > 0) || d.price >= 100000) { $('#f-produto').price.focus(); return aviso('Preço inválido. Exemplo: 159,99'); }
  if (!Number.isInteger(d.stock) || d.stock < 0 || d.stock > 999) { $('#f-produto').stock.focus(); return aviso('Estoque inválido.'); }
  if (d.custo !== null && (Number.isNaN(d.custo) || d.custo < 0)) { $('#f-produto').custo.focus(); return aviso('Preço de compra inválido.'); }
  const atual = { name: p.name, subtitle: p.subtitle || '', price: p.price, stock: p.stock ?? 0, status: p.status || 'disponivel', para: p.para === 'ela' ? 'ela' : 'ele', badge: p.badge || '', desc: p.desc || '', escolha: p.escolha || '' };
  const mudou = Object.keys(CAMPOS).filter(k => d[k] !== atual[k]);
  const custoAntes = S.custos[p.id] ?? null, custoMudou = d.custo !== null && d.custo !== custoAntes;
  if (!mudou.length && !custoMudou) { fecharJanela($('#d-produto'), true); return aviso('Nada mudou.'); }
  const mudancas = mudou.map(k => [CAMPOS[k][0], mostrar(k, atual[k]), mostrar(k, d[k])]);
  if (custoMudou) mudancas.push(['Preço de compra (só você vê)', custoAntes === null ? '—' : brl(custoAntes), brl(d.custo)]);
  const r = await confirmar({ texto: `Alterar <b>${esc(p.code)} · ${esc(p.name)}</b>${mudou.length ? '. O site muda em alguns segundos.' : '.'}`, mudancas, botao: 'Sim, salvar' });
  if (!r.ok) return;
  await ocupado(btn, async () => {
    if (mudou.length) {
      const dados = { ...(S.ajustes[p.id] || {}) };
      for (const k of mudou) dados[k] = d[k];
      const { error } = await sb.from('catalogo').upsert({ produto_id: p.id, dados });
      if (error) return erroDe(error);
    }
    if (custoMudou) {
      const { error } = await sb.from('custos').upsert({ produto_id: p.id, codigo: p.code, custo: d.custo, atualizado_em: new Date().toISOString() });
      if (error) return erroDe(error);
    }
    fecharJanela($('#d-produto'), true);
    aviso(mudou.length ? 'Salvo! O site já mostra a mudança.' : 'Preço de compra salvo.');
    await carregar();
  });
});
async function desfazer(h) {
  const p = prodAtual; if (!p) return;
  const antes = h.antes || {}, depois = h.depois || {};
  const ks = [...new Set([...Object.keys(antes), ...Object.keys(depois)])].filter(k => CAMPOS[k] && JSON.stringify(antes[k]) !== JSON.stringify(depois[k]));
  const base = S.base.find(x => x.id === p.id) || {};
  const mudancas = ks.map(k => [CAMPOS[k][0], mostrar(k, k in depois ? depois[k] : base[k]), mostrar(k, k in antes ? antes[k] : base[k])]);
  const r = await confirmar({ titulo: 'Desfazer a última alteração?', texto: `${esc(p.code)} · ${esc(p.name)} volta a ficar assim:`, mudancas, botao: 'Sim, desfazer' });
  if (!r.ok) return;
  const { error } = h.antes ? await sb.from('catalogo').upsert({ produto_id: p.id, dados: h.antes }) : await sb.from('catalogo').delete().eq('produto_id', p.id);
  if (error) return erroDe(error);
  fecharJanela($('#d-produto'), true); aviso('Alteração desfeita.'); carregar();
}

/* muda o estoque do site de um relógio (venda registrada ou excluída) */
async function mudarEstoque(id, delta) {
  const p = prodDe(id); if (!p) return;
  const novo = Math.max(0, (p.stock ?? 0) + delta);
  const dados = { ...(S.ajustes[id] || {}), stock: novo };
  if (novo === 0 && p.status === 'disponivel') dados.status = 'esgotado';
  if (novo > 0 && p.status === 'esgotado') dados.status = 'disponivel';
  const { error } = await sb.from('catalogo').upsert({ produto_id: id, dados });
  if (error) throw error;
}

/* ---------- vendas ---------- */
function renderVendas() {
  const vs = S.vendas.filter(v => noPeriodo(v.data));
  const t = vs.reduce((a, v) => ({ venda: a.venda + Number(v.preco_venda), custo: a.custo + Number(v.custo), lucro: a.lucro + lucroVenda(v) }), { venda: 0, custo: 0, lucro: 0 });
  const larga = window.innerWidth >= 700;
  const linhaTab = v => { const p = prodDe(v.produto_id); return `<tr data-id="${v.id}"><td>${esc(dataBR(v.data).slice(0, 5))}</td><td>${esc(v.codigo)}</td><td>${esc(v.nome)}</td><td>${esc(v.cor || p?.colors?.[0] || '')}</td><td>${FORMAS[v.forma]}${v.recebido_na_hora ? ' · na hora' : ''}</td><td class="n">${brl(v.custo)}</td><td class="n">${brl(v.preco_venda)}</td><td class="n ${lucroVenda(v) >= 0 ? 'pos' : 'neg'}">${brl(lucroVenda(v))}</td></tr>`; };
  const cartao = v => `<div class="venda" data-id="${v.id}"><div class="t">${esc(v.codigo)} · ${esc(v.nome)}</div><div class="v">${brl(v.preco_venda)}</div>
    <div class="s">${esc(dataBR(v.data))} · ${FORMAS[v.forma]}${v.forma === 'parcelado' ? ` ${v.parcelas}x` : ''}${v.recebido_na_hora ? ' (na hora)' : ''} · custo ${brl(v.custo)}${v.cliente ? ' · ' + esc(v.cliente) : ''}</div><div class="l ${lucroVenda(v) >= 0 ? 'pos' : 'neg'}">${lucroVenda(v) >= 0 ? '+' : ''}${brl(lucroVenda(v))}</div></div>`;
  $('#v-vendas').innerHTML = `
    <div class="grade2">
      <div class="kpi"><small>Vendas</small><b>${vs.length}</b><em>${S.periodo === 'tudo' ? 'desde o começo' : nomeMes(S.periodo)}</em></div>
      <div class="kpi"><small>Faturamento</small><b>${brl(t.venda)}</b><em>soma das vendas</em></div>
      <div class="kpi"><small>Custo das peças</small><b>${brl(t.custo)}</b><em>o que você pagou</em></div>
      <div class="kpi destaque"><small>Lucro</small><b class="pos">${brl(t.lucro)}</b><em>já sem taxas e extras</em></div>
    </div>
    <h2 class="secao">Vendas registradas</h2>
    ${!vs.length ? '<p class="vazio">Nenhuma venda neste período.<br>Toque em <b>＋ Vender</b> para registrar.</p>' : larga
      ? `<table class="tabela"><thead><tr><th>Data</th><th>Código</th><th>Relógio</th><th>Cor</th><th>Pgto</th><th class="n">Compra</th><th class="n">Venda</th><th class="n">Lucro</th></tr></thead><tbody>${vs.map(linhaTab).join('')}</tbody>
         <tfoot><tr class="total"><td colspan="5">Total</td><td class="n">${brl(t.custo)}</td><td class="n">${brl(t.venda)}</td><td class="n">${brl(t.lucro)}</td></tr></tfoot></table>`
      : `<div class="vendas-lista">${vs.map(cartao).join('')}</div>`}
    ${vs.length ? '<p class="dica" style="text-align:center">Toque numa venda para editar ou excluir.</p>' : ''}
    <div class="barra-acoes"><button class="btn ghost" id="csv" ${vs.length ? '' : 'disabled'}>Baixar planilha (CSV)</button></div>`;
  $$('#v-vendas [data-id]').forEach(el => el.onclick = () => abrirVenda(S.vendas.find(v => v.id === el.dataset.id)));
  $('#csv').onclick = () => baixarCSV(vs);
}
function baixarCSV(vs) {
  const cab = ['data', 'codigo', 'relogio', 'cor', 'pagamento', 'parcelas', 'preco_site', 'preco_venda', 'custo', 'taxa_pct', 'taxa_rs', 'outros_custos', 'lucro', 'cliente', 'obs', 'recebido_na_hora'];
  const linhas = vs.map(v => [dataBR(v.data), v.codigo, v.nome, v.cor || '', FORMAS[v.forma], v.parcelas, v.preco_site ?? '', v.preco_venda, v.custo, v.taxa_pct, taxaVenda(v), v.outros_custos, lucroVenda(v), v.cliente || '', v.obs || '', v.recebido_na_hora ? 'sim' : 'não']);
  const cel = x => typeof x === 'number' || /^-?\d+(\.\d+)?$/.test(String(x)) ? String(x).replace('.', ',') : `"${String(x).replace(/"/g, '""')}"`;
  const csv = [cab, ...linhas].map(l => l.map(cel).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `vendas-luricos-${S.periodo}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- registrar / editar venda ---------- */
let vendaAtual = null, formaAtual = 'pix';
function abrirVenda(venda = null, produtoId = null) {
  vendaAtual = venda;
  const f = $('#f-venda');
  const ativos = S.produtos.filter(p => p.status !== 'esgotado');
  const esgot = S.produtos.filter(p => p.status === 'esgotado');
  const opt = p => `<option value="${esc(p.id)}">${esc(p.code)} · ${esc(p.name)}${p.status !== 'esgotado' ? ` (${p.stock ?? 0} em estoque)` : ''}</option>`;
  f.produto_id.innerHTML = '<option value="">Escolha o relógio…</option>' + [['Femininos', ativos.filter(fem)], ['Masculinos', ativos.filter(p => !fem(p))], ['Esgotados (registrar venda antiga)', esgot]]
    .filter(([, ps]) => ps.length).map(([g, ps]) => `<optgroup label="${g}">${ps.map(opt).join('')}</optgroup>`).join('');
  $('#titulo-venda').textContent = venda ? 'Editar venda' : 'Registrar venda';
  $('#excluir-venda').hidden = !venda;
  f.produto_id.value = venda?.produto_id || produtoId || '';
  f.data.value = venda?.data || hoje();
  f.preco_venda.value = venda ? paraCampo(venda.preco_venda) : paraCampo(prodDe(f.produto_id.value)?.price);
  f.cliente.value = venda?.cliente || ''; f.obs.value = venda?.obs || '';
  f.outros_custos.value = paraCampo(venda?.outros_custos ?? 0);
  f.parcelas.value = venda?.parcelas > 1 ? venda.parcelas : 2;
  f.na_hora.checked = !!venda?.recebido_na_hora;
  f.baixar.checked = true;
  escolherForma(venda?.forma || 'pix', venda ? venda.taxa_pct : null);
  campoBaixa(); resumoVenda();
  abrirJanela($('#d-venda'));
}
function campoBaixa() {
  const f = $('#f-venda'), p = prodDe(f.produto_id.value), c = $('#campo-baixa');
  c.hidden = !!vendaAtual || !p;
  if (!p) return;
  const n = p.stock ?? 0;
  f.baixar.disabled = n <= 0; if (n <= 0) f.baixar.checked = false;
  $('#txt-baixa').textContent = n > 0 ? `Baixar 1 do estoque do site (fica ${n - 1}${n - 1 === 0 ? ', esgotado' : ''})` : 'Estoque do site já está em 0';
}
function escolherForma(fm, taxa = null) {
  formaAtual = fm;
  $$('#formas button').forEach(b => b.classList.toggle('on', b.dataset.f === fm));
  $('#campo-parcelas').hidden = fm !== 'parcelado';
  $('#campo-na-hora').hidden = !(fm === 'credito' || fm === 'parcelado');
  $('#f-venda').taxa_pct.value = paraCampo(taxa ?? (S.cfg.taxas?.[fm] ?? 0));
  resumoVenda();
}
$$('#formas button').forEach(b => b.onclick = () => escolherForma(b.dataset.f));
$('#f-venda').addEventListener('input', e => {
  if (e.target.name === 'produto_id') { if (!vendaAtual) { const p = prodDe(e.target.value); if (p) e.target.form.preco_venda.value = paraCampo(p.price); } campoBaixa(); }
  resumoVenda();
});
$('#f-venda').produto_id.addEventListener('change', () => { campoBaixa(); resumoVenda(); });
function lerVenda() {
  const f = $('#f-venda'), p = prodDe(f.produto_id.value);
  return {
    produto_id: f.produto_id.value, codigo: p?.code || '', nome: p?.name || '', cor: p?.colors?.[0] || null,
    preco_site: p?.price ?? null, data: f.data.value, preco_venda: r2(num(f.preco_venda.value)), custo: vendaAtual?.produto_id === f.produto_id.value ? Number(vendaAtual.custo) : custoDe(f.produto_id.value),
    forma: formaAtual, parcelas: formaAtual === 'parcelado' ? Math.max(2, Math.min(24, parseInt(f.parcelas.value, 10) || 2)) : 1,
    recebido_na_hora: (formaAtual === 'credito' || formaAtual === 'parcelado') && f.na_hora.checked,
    taxa_pct: r2(num(f.taxa_pct.value) || 0), outros_custos: r2(num(f.outros_custos.value) || 0), cliente: f.cliente.value.trim() || null, obs: f.obs.value.trim() || null,
  };
}
function resumoVenda() {
  const v = lerVenda(), p = prodDe(v.produto_id);
  if (!p) { $('#resumo-venda').innerHTML = '<span class="dica">Escolha o relógio para ver o lucro.</span>'; $('#dica-preco').textContent = ''; return; }
  if (!(v.preco_venda > 0)) { $('#resumo-venda').innerHTML = '<span class="dica">Digite o preço de venda. Exemplo: 159,99</span>'; $('#dica-preco').textContent = `Preço no site: ${brl(p.price)}`; return; }
  const dif = r2(v.preco_venda - p.price);
  $('#dica-preco').textContent = `Preço no site: ${brl(p.price)}${dif ? ` · ${dif < 0 ? 'desconto de ' + brl(-dif) : 'acréscimo de ' + brl(dif)}` : ''}`;
  const l = lucroVenda(v);
  $('#resumo-venda').innerHTML = `<div class="linhas">
    <div><span>Venda</span><b>${brl(v.preco_venda)}</b></div>
    <div><span>Custo do relógio</span><b>${v.custo ? '− ' + brl(v.custo) : '<span class="neg">falta o custo</span>'}</b></div>
    <div><span>Taxa (${v.taxa_pct.toLocaleString('pt-BR')}%)</span><b>− ${brl(taxaVenda(v))}</b></div>
    ${v.outros_custos ? `<div><span>Outros custos</span><b>− ${brl(v.outros_custos)}</b></div>` : ''}
    ${(v.forma === 'credito' || v.forma === 'parcelado') ? `<div><span>Dinheiro na conta</span><b>${v.recebido_na_hora ? 'hoje (antecipado)' : v.forma === 'credito' ? 'em ~30 dias' : `em ${v.parcelas}x, a cada 30 dias`}</b></div>` : ''}
    <div class="sep"><span>Lucro</span><b class="${l >= 0 ? 'pos' : 'neg'}">${brl(l)} · ${pct(v.preco_venda ? l / v.preco_venda * 100 : 0)}</b></div></div>`;
}
const descreverVenda = v => ({
  'Relógio': `${v.codigo} · ${v.nome}`, 'Data': dataBR(v.data), 'Preço de venda': brl(v.preco_venda),
  'Pagamento': FORMAS[v.forma] + (v.forma === 'parcelado' ? ` ${v.parcelas}x` : '') + (v.recebido_na_hora ? ' · recebido na hora' : ''), 'Taxa': `${String(v.taxa_pct).replace('.', ',')}%`,
  'Outros custos': brl(v.outros_custos), 'Cliente': v.cliente || '—', 'Observação': v.obs || '—', 'Lucro': brl(lucroVenda(v)),
});
$('#f-venda').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, v = lerVenda(), btn = e.submitter || f.querySelector('[type=submit]');
  if (!v.produto_id) return aviso('Escolha o relógio.');
  if (!v.data) return aviso('Escolha a data.');
  if (!(v.preco_venda > 0)) { f.preco_venda.focus(); return aviso('Preço de venda inválido. Exemplo: 159,99'); }
  if (v.taxa_pct < 0 || v.taxa_pct > 100) return aviso('Taxa inválida.');
  const p = prodDe(v.produto_id), baixar = !vendaAtual && f.baixar.checked && !f.baixar.disabled;
  let mudancas;
  if (vendaAtual) {
    const a = descreverVenda(vendaAtual), b = descreverVenda(v);
    mudancas = Object.keys(b).filter(k => a[k] !== b[k]).map(k => [k, a[k], b[k]]);
    if (!mudancas.length) { fecharJanela($('#d-venda'), true); return aviso('Nada mudou.'); }
  } else {
    mudancas = Object.entries(descreverVenda(v)).filter(([, x]) => x !== '—').map(([k, x]) => [k, null, x]);
    if (baixar) mudancas.push(['Estoque no site', String(p.stock ?? 0), String((p.stock ?? 0) - 1) + ((p.stock ?? 0) - 1 === 0 ? ' (esgotado)' : '')]);
  }
  const r = await confirmar({ titulo: vendaAtual ? 'Salvar as mudanças nesta venda?' : 'Registrar esta venda?', mudancas, botao: vendaAtual ? 'Sim, salvar' : 'Sim, registrar' });
  if (!r.ok) return;
  await ocupado(btn, async () => {
    const { error } = vendaAtual ? await sb.from('vendas').update(v).eq('id', vendaAtual.id) : await sb.from('vendas').insert({ ...v, baixou_estoque: baixar });
    if (error) return erroDe(error);
    if (baixar) { try { await mudarEstoque(v.produto_id, -1); } catch (err) { aviso('Venda salva, mas o estoque do site não mudou: ' + err.message, 5000); } }
    fecharJanela($('#d-venda'), true);
    aviso(vendaAtual ? 'Venda atualizada.' : `Venda registrada: lucro de ${brl(lucroVenda(v))}`);
    await carregar();
  });
});
$('#excluir-venda').onclick = async () => {
  const v = vendaAtual; if (!v) return;
  const r = await confirmar({ titulo: 'Excluir esta venda?', texto: `${esc(v.codigo)} · ${esc(v.nome)}, ${esc(dataBR(v.data))}, ${brl(v.preco_venda)}. Isso não tem volta.`,
    opcao: { texto: 'Devolver 1 ao estoque do site', marcado: !!v.baixou_estoque }, botao: 'Sim, excluir', perigo: true });
  if (!r.ok) return;
  const { error } = await sb.from('vendas').delete().eq('id', v.id);
  if (error) return erroDe(error);
  if (r.opcao) { try { await mudarEstoque(v.produto_id, 1); } catch (err) { aviso('Venda excluída, mas o estoque não mudou: ' + err.message, 5000); } }
  fecharJanela($('#d-venda'), true); aviso('Venda excluída.'); carregar();
};

/* ---------- finanças (a ordem do vídeo: separar → lucro → fluxo de caixa → capital de giro → dívidas) ---------- */
function renderFinancas() {
  const vs = S.vendas.filter(v => noPeriodo(v.data));
  const ls = S.lancs.filter(l => noPeriodo(l.data));
  const soma = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const fat = soma(vs, v => +v.preco_venda), custo = soma(vs, v => +v.custo), taxas = soma(vs, taxaVenda), extras = soma(vs, v => +v.outros_custos);
  const lucro = fat - custo - taxas - extras, margem = fat ? lucro / fat * 100 : 0;
  const cat = (tipo, c) => soma(ls.filter(l => l.tipo === tipo && (!c || l.categoria === c)), l => +l.valor);
  const proLab = Number(S.cfg.pro_labore_mensal) || 0;
  const retirado = cat('saida', 'pro_labore');
  const nMeses = S.periodo === 'tudo' ? Math.max(1, new Set([mesDe(hoje()), ...S.vendas.map(v => mesDe(v.data))]).size) : 1;
  // fluxo de caixa do período: o que caiu na conta x o que saiu
  const recebs = S.vendas.flatMap(v => recebimentos(v).map(r => ({ ...r, venda: v })));
  const recebidoPer = soma(recebs.filter(r => noPeriodo(r.data) && r.data <= hoje()), r => r.valor);
  const aReceber = soma(recebs.filter(r => r.data > hoje()), r => r.valor);
  const entradasOutras = cat('entrada');
  const saidas = cat('saida') + soma(vs, v => +v.outros_custos);
  const saldoPer = recebidoPer + entradasOutras - saidas;
  // capital de giro (tudo até hoje)
  const caixa = soma(recebs.filter(r => r.data <= hoje()), r => r.valor) + soma(S.lancs.filter(l => l.tipo === 'entrada' && l.data <= hoje()), l => +l.valor)
    - soma(S.lancs.filter(l => l.tipo === 'saida' && l.data <= hoje()), l => +l.valor) - soma(S.vendas.filter(v => v.data <= hoje()), v => +v.outros_custos);
  const estoqueCusto = soma(S.produtos.filter(p => p.status !== 'esgotado'), p => custoDe(p.id) * (p.stock || 0));
  const meta = Number(S.cfg.meta_reserva) || 0;
  const divida = soma(S.lancs.filter(l => l.categoria === 'emprestimo'), l => +l.valor) - soma(S.lancs.filter(l => l.categoria === 'pagamento_divida'), l => +l.valor);
  // lucro por relógio
  const porProd = Object.values(vs.reduce((a, v) => { (a[v.produto_id] ||= { nome: `${v.codigo} · ${v.nome}`, n: 0, l: 0, f: 0 }); a[v.produto_id].n++; a[v.produto_id].l += lucroVenda(v); a[v.produto_id].f += +v.preco_venda; return a; }, {})).sort((x, y) => y.l - x.l);
  // histórico por mês
  const meses = [...new Set(S.vendas.map(v => mesDe(v.data)))].sort().reverse();
  const hist = meses.map(m => { const vm = S.vendas.filter(v => mesDe(v.data) === m); const f = soma(vm, v => +v.preco_venda), l = soma(vm, lucroVenda); return { m, n: vm.length, f, l }; });
  const per = S.periodo === 'tudo' ? 'desde o começo' : nomeMes(S.periodo);
  const barra = (v, max, cls = '') => `<div class="barra ${cls}"><i style="width:${Math.min(100, max ? v / max * 100 : 0)}%"></i></div>`;

  $('#v-financas').innerHTML = `
    <div class="grade2 k4">
      <div class="kpi"><small>Faturamento</small><b>${brl(fat)}</b><em>${per}</em></div>
      <div class="kpi destaque"><small>Lucro</small><b class="pos">${brl(lucro)}</b><em>margem ${pct(margem)}</em></div>
      <div class="kpi"><small>Caixa da loja</small><b class="${caixa >= 0 ? '' : 'neg'}">${brl(caixa)}</b><em>hoje</em></div>
      <div class="kpi"><small>A receber</small><b>${brl(aReceber)}</b><em>cartão e parcelas</em></div>
    </div>
    <p class="frase">"Faturamento é vaidade, margem de lucro é realidade."</p>

    <div class="passo"><h3><span class="n1">1</span>O seu dinheiro e o da loja</h3><p class="q">Você tira um valor fixo (pró-labore) ou mexe no caixa quando aperta?</p>
      <div class="linhas"><div><span>Pró-labore definido${nMeses > 1 ? ` (${nMeses} meses)` : ''}</span><b>${proLab ? brl(proLab * nMeses) : 'não definido'}</b></div>
      <div><span>Retirado ${per}</span><b>${brl(retirado)}</b></div></div>
      ${proLab ? barra(retirado, proLab * nMeses, retirado > proLab * nMeses ? 'alerta' : 'ok') : ''}
      <p class="alerta-txt ${proLab && retirado <= proLab * nMeses ? 'bom' : ''}">${!proLab ? 'Defina o seu pró-labore em ⚙ Ajustes e lance cada retirada como "Pró-labore". Assim dá para saber se a loja dá lucro de verdade.' : retirado > proLab * nMeses ? 'Você tirou mais do que o pró-labore. Esse excesso sai do capital de giro da loja.' : 'Retiradas dentro do pró-labore. Bom sinal de dinheiro separado.'}</p>
    </div>

    <div class="passo"><h3><span class="n1">2</span>A loja dá lucro?</h3><p class="q">Quanto sobra de cada venda depois do custo do relógio.</p>
      <div class="linhas">
        <div><span>Faturamento (${vs.length} venda${vs.length === 1 ? '' : 's'})</span><b>${brl(fat)}</b></div>
        <div><span>Custo dos relógios</span><b>− ${brl(custo)}</b></div>
        <div><span>Taxas da maquininha</span><b>− ${brl(taxas)}</b></div>
        <div><span>Embalagem, frete e outros da venda</span><b>− ${brl(extras)}</b></div>
        <div class="sep"><span>Lucro das vendas</span><b class="${lucro >= 0 ? 'pos' : 'neg'}">${brl(lucro)}</b></div>
        <div><span>Margem média</span><b>${pct(margem)}</b></div>
        <div><span>Ticket médio</span><b>${brl(vs.length ? fat / vs.length : 0)}</b></div>
      </div>
      ${porProd.length ? `<h2 class="secao" style="margin-top:16px">Lucro por relógio</h2><div class="linhas">${porProd.map(x => `<div><span>${esc(x.nome)}${x.n > 1 ? ` (${x.n})` : ''}</span><b class="${x.l >= 0 ? 'pos' : 'neg'}">${brl(x.l)} · ${pct(x.f ? x.l / x.f * 100 : 0)}</b></div>`).join('')}</div>` : ''}
      ${vs.length && margem < 25 ? '<p class="alerta-txt">Margem abaixo de 25%. Antes de cortar gastos, veja se o preço cobre o custo com folga.</p>' : ''}
    </div>

    <div class="passo"><h3><span class="n1">3</span>Fluxo de caixa</h3><p class="q">O que entrou e saiu ${per}, e quando o dinheiro do cartão cai.</p>
      <div class="linhas">
        <div><span>Vendas que caíram na conta</span><b>${brl(recebidoPer)}</b></div>
        ${entradasOutras ? `<div><span>Outras entradas (aporte, empréstimo)</span><b>${brl(entradasOutras)}</b></div>` : ''}
        ${Object.entries(CATS.saida).map(([k, n]) => { const x = cat('saida', k); return x ? `<div><span>${n}</span><b>− ${brl(x)}</b></div>` : ''; }).join('')}
        ${extras ? `<div><span>Custos lançados nas vendas</span><b>− ${brl(extras)}</b></div>` : ''}
        <div class="sep"><span>Saldo ${per}</span><b class="${saldoPer >= 0 ? 'pos' : 'neg'}">${brl(saldoPer)}</b></div>
        <div><span>Ainda vai cair (cartão/parcelas)</span><b>${brl(aReceber)}</b></div>
      </div>
      <div class="barra-acoes"><button class="btn ghost" id="novo-lanc">＋ Lançar entrada ou saída</button></div>
    </div>

    <div class="passo"><h3><span class="n1">4</span>Capital de giro</h3><p class="q">Fôlego para repor estoque sem aperto.</p>
      <div class="linhas">
        <div><span>Caixa da loja hoje</span><b class="${caixa >= 0 ? '' : 'neg'}">${brl(caixa)}</b></div>
        <div><span>Dinheiro parado em estoque (custo)</span><b>${brl(estoqueCusto)}</b></div>
        <div><span>Reserva desejada</span><b>${meta ? brl(meta) : 'não definida'}</b></div>
      </div>
      ${meta ? barra(Math.max(0, caixa), meta, caixa >= meta ? 'ok' : '') + `<p class="dica">${caixa >= meta ? 'Reserva atingida.' : `Faltam ${brl(meta - Math.max(0, caixa))} para a reserva.`}</p>` : '<p class="dica">Defina uma reserva em ⚙ Ajustes (por exemplo, o custo de repor 3 relógios).</p>'}
      ${!S.lancs.some(l => l.tipo === 'entrada') ? '<p class="dica">Dica: lance o dinheiro que a loja já tem hoje como entrada "Aporte" para o caixa começar certo.</p>' : ''}
    </div>

    <div class="passo"><h3><span class="n1">5</span>Dívidas</h3><p class="q">Crédito só para crescer, nunca para pagar o dia a dia.</p>
      <div class="linhas"><div><span>Em aberto</span><b class="${divida > 0 ? 'neg' : ''}">${brl(Math.max(0, divida))}</b></div></div>
    </div>

    ${hist.length ? `<h2 class="secao">Mês a mês</h2><table class="tabela"><thead><tr><th>Mês</th><th class="n">Vendas</th><th class="n">Faturamento</th><th class="n">Lucro</th></tr></thead><tbody>${hist.map(h => `<tr><td>${nomeMes(h.m)}</td><td class="n">${h.n}</td><td class="n">${brl(h.f)}</td><td class="n pos">${brl(h.l)}</td></tr>`).join('')}</tbody></table>` : ''}

    ${ls.length ? `<h2 class="secao">Lançamentos ${per}</h2><div class="vendas-lista">${ls.map(l => `<div class="venda" data-lanc="${l.id}"><div class="t">${esc(CATS[l.tipo][l.categoria] || l.categoria)}</div><div class="l ${l.tipo === 'entrada' ? 'pos' : 'neg'}">${l.tipo === 'entrada' ? '+' : '−'} ${brl(l.valor)}</div><div class="s">${esc(l.data.split('-').reverse().join('/'))}${l.descricao ? ' · ' + esc(l.descricao) : ''}</div><div></div></div>`).join('')}</div>` : ''}`;
  $('#novo-lanc').onclick = () => abrirLanc();
  $$('#v-financas [data-lanc]').forEach(el => el.onclick = () => abrirLanc(S.lancs.find(l => l.id === el.dataset.lanc)));
}


/* ---------- lançamentos ---------- */
let lancAtual = null, tipoAtual = 'saida';
function abrirLanc(l = null) {
  lancAtual = l;
  const f = $('#f-lanc');
  escolherTipo(l?.tipo || 'saida');
  f.categoria.value = l?.categoria || (tipoAtual === 'saida' ? 'compra_estoque' : 'aporte');
  f.data.value = l?.data || hoje(); f.valor.value = l ? paraCampo(l.valor) : ''; f.descricao.value = l?.descricao || '';
  $('#excluir-lanc').hidden = !l;
  abrirJanela($('#d-lanc'));
}
function escolherTipo(t) {
  tipoAtual = t;
  $$('#tipos button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $('#f-lanc').categoria.innerHTML = Object.entries(CATS[t]).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
}
$$('#tipos button').forEach(b => b.onclick = () => escolherTipo(b.dataset.t));
const descreverLanc = l => ({ 'Tipo': l.tipo === 'entrada' ? 'Entrada' : 'Saída', 'Categoria': CATS[l.tipo][l.categoria] || l.categoria, 'Data': dataBR(l.data), 'Valor': brl(l.valor), 'Descrição': l.descricao || '—' });
$('#f-lanc').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, btn = e.submitter || f.querySelector('[type=submit]');
  const l = { tipo: tipoAtual, categoria: f.categoria.value, data: f.data.value, valor: r2(num(f.valor.value)), descricao: f.descricao.value.trim() || null };
  if (!(l.valor > 0)) { f.valor.focus(); return aviso('Valor inválido. Exemplo: 250,00'); }
  if (!l.data) return aviso('Escolha a data.');
  let mudancas;
  if (lancAtual) {
    const a = descreverLanc(lancAtual), b = descreverLanc(l);
    mudancas = Object.keys(b).filter(k => a[k] !== b[k]).map(k => [k, a[k], b[k]]);
    if (!mudancas.length) { fecharJanela($('#d-lanc'), true); return aviso('Nada mudou.'); }
  } else mudancas = Object.entries(descreverLanc(l)).filter(([, x]) => x !== '—').map(([k, x]) => [k, null, x]);
  const r = await confirmar({ titulo: lancAtual ? 'Salvar as mudanças?' : 'Lançar no caixa?', mudancas, botao: 'Sim, salvar' });
  if (!r.ok) return;
  await ocupado(btn, async () => {
    const { error } = lancAtual ? await sb.from('lancamentos').update(l).eq('id', lancAtual.id) : await sb.from('lancamentos').insert(l);
    if (error) return erroDe(error);
    fecharJanela($('#d-lanc'), true); aviso('Lançamento salvo.'); await carregar();
  });
});
$('#excluir-lanc').onclick = async () => {
  const l = lancAtual; if (!l) return;
  const r = await confirmar({ titulo: 'Excluir este lançamento?', texto: `${esc(CATS[l.tipo][l.categoria] || l.categoria)}, ${esc(dataBR(l.data))}, ${brl(l.valor)}. Isso não tem volta.`, botao: 'Sim, excluir', perigo: true });
  if (!r.ok) return;
  const { error } = await sb.from('lancamentos').delete().eq('id', l.id);
  if (error) return erroDe(error);
  fecharJanela($('#d-lanc'), true); aviso('Lançamento excluído.'); carregar();
};

/* ---------- ajustes ---------- */
$('#abrir-ajustes').onclick = () => {
  const f = $('#f-ajustes'), t = S.cfg.taxas || {};
  f.pro_labore.value = Number(S.cfg.pro_labore_mensal) ? paraCampo(S.cfg.pro_labore_mensal) : ''; f.meta_reserva.value = Number(S.cfg.meta_reserva) ? paraCampo(S.cfg.meta_reserva) : '';
  f.t_debito.value = paraCampo(t.debito ?? 0); f.t_credito.value = paraCampo(t.credito ?? 0); f.t_parcelado.value = paraCampo(t.parcelado ?? 0);
  $('#lista-custos').innerHTML = S.produtos.map(p => `<div class="custo-linha"><span>${esc(p.code)} · ${esc(p.name)}</span><input type="text" inputmode="decimal" autocomplete="off" data-custo="${esc(p.id)}" data-cod="${esc(p.code)}" aria-label="Preço de compra de ${esc(p.name)}" value="${S.custos[p.id] !== undefined ? paraCampo(S.custos[p.id]) : ''}"></div>`).join('');
  abrirJanela($('#d-ajustes'));
};
$('#f-ajustes').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, btn = e.submitter || f.querySelector('[type=submit]');
  const ler = (i, nome) => { const v = i.value.trim() === '' ? 0 : num(i.value); if (Number.isNaN(v) || v < 0) { i.focus(); aviso(`${nome}: valor inválido.`); throw new Error('inválido'); } return r2(v); };
  let pl, mr, td, tc, tp; const custos = [];
  try {
    pl = ler(f.pro_labore, 'Pró-labore'); mr = ler(f.meta_reserva, 'Reserva'); td = ler(f.t_debito, 'Taxa de débito'); tc = ler(f.t_credito, 'Taxa de crédito'); tp = ler(f.t_parcelado, 'Taxa do parcelado');
    for (const i of $$('#lista-custos [data-custo]')) { if (i.value.trim() === '') continue; const v = ler(i, i.dataset.cod); if (v !== S.custos[i.dataset.custo]) custos.push({ produto_id: i.dataset.custo, codigo: i.dataset.cod, custo: v, atualizado_em: new Date().toISOString() }); }
  } catch { return; }
  const t = S.cfg.taxas || {}, mudancas = [];
  const comp = (rot, a, b, fmt = brl) => { if (r2(a) !== r2(b)) mudancas.push([rot, fmt(a || 0), fmt(b)]); };
  const fp = x => `${String(r2(x)).replace('.', ',')}%`;
  comp('Pró-labore mensal', Number(S.cfg.pro_labore_mensal) || 0, pl); comp('Reserva desejada', Number(S.cfg.meta_reserva) || 0, mr);
  comp('Taxa do débito', t.debito ?? 0, td, fp); comp('Taxa do crédito', t.credito ?? 0, tc, fp); comp('Taxa do parcelado', t.parcelado ?? 0, tp, fp);
  for (const c of custos) mudancas.push([`Preço de compra ${c.codigo}`, S.custos[c.produto_id] !== undefined ? brl(S.custos[c.produto_id]) : '—', brl(c.custo)]);
  if (!mudancas.length) { fecharJanela($('#d-ajustes'), true); return aviso('Nada mudou.'); }
  const r = await confirmar({ titulo: 'Salvar os ajustes?', mudancas, botao: 'Sim, salvar' });
  if (!r.ok) return;
  await ocupado(btn, async () => {
    const cfg = [{ chave: 'pro_labore_mensal', valor: pl }, { chave: 'meta_reserva', valor: mr }, { chave: 'taxas', valor: { ...t, debito: td, credito: tc, parcelado: tp } }];
    const r1 = await sb.from('config').upsert(cfg);
    if (r1.error) return erroDe(r1.error);
    if (custos.length) { const r3 = await sb.from('custos').upsert(custos); if (r3.error) return erroDe(r3.error); }
    fecharJanela($('#d-ajustes'), true); aviso('Ajustes salvos.'); await carregar();
  });
});
$('#sair').onclick = async () => {
  const r = await confirmar({ titulo: 'Sair do painel?', texto: 'Para entrar de novo, vai precisar do e-mail e da senha.', botao: 'Sim, sair' });
  if (!r.ok) return;
  await sb.auth.signOut(); fecharJanela($('#d-ajustes'), true); tela('tela-login');
};

window.addEventListener('resize', () => { if (S.view === 'vendas' && !$('#tela-app').hidden) renderVendas(); });
iniciar();

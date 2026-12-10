/* Painel LU.RICOS — estoque, vendas, lucro e caixa.
   Produtos e preços: window.LR (o mesmo assets/data.js do site, carregado no index.html).
   Custos, vendas, lançamentos e ajustes: Supabase (tabelas com acesso só do dono, RLS). */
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

const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito', parcelado: 'Parcelado', troca: 'Troca' };
const CATS = {
  saida: { compra_estoque: 'Compra de relógios', embalagem: 'Embalagem', frete: 'Frete / envio', anuncio: 'Anúncios', pro_labore: 'Pró-labore (retirada)', taxas: 'Taxas e impostos (DAS)', pagamento_divida: 'Pagamento de dívida', outros: 'Outros' },
  entrada: { aporte: 'Aporte (dinheiro seu na loja)', emprestimo: 'Empréstimo', outros: 'Outros' },
};

const S = { produtos: [], custos: {}, vendas: [], lancs: [], cfg: { pro_labore_mensal: 0, meta_reserva: 0, taxas: { pix: 0, dinheiro: 0, debito: 1.99, credito: 4.99, parcelado: 8.99, troca: 0 } }, view: 'estoque', filtro: 'todos', esgotados: false, periodo: mesDe(hoje()) };

function aviso(msg) { const a = $('#aviso'); a.textContent = msg; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 2600); }
function tela(id) { $$('.tela').forEach(t => t.hidden = t.id !== id); }

/* ---------- login ---------- */
async function iniciar() {
  if (!window.LR || !Array.isArray(window.LR.products)) { document.body.innerHTML = '<p style="padding:30px">Não consegui carregar o catálogo da loja. Verifique a internet e recarregue.</p>'; return; }
  S.produtos = window.LR.products;
  const { data } = await sb.auth.getSession();
  if (!data.session) return tela('tela-login');
  await entrar(data.session.user);
}
async function entrar(user) {
  if (user?.user_metadata?.trocar_senha) return tela('tela-senha');
  tela('tela-app');
  await carregar();
}
$('#form-login').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button');
  b.disabled = true; $('#erro-login').textContent = '';
  const { data, error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.senha.value });
  b.disabled = false;
  if (error) { $('#erro-login').textContent = 'E-mail ou senha incorretos.'; return; }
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
  const [c, v, l, g] = await Promise.all([
    sb.from('custos').select('*'),
    sb.from('vendas').select('*').order('data', { ascending: false }).order('criado_em', { ascending: false }),
    sb.from('lancamentos').select('*').order('data', { ascending: false }),
    sb.from('config').select('*'),
  ]);
  const erro = c.error || v.error || l.error || g.error;
  if (erro) { aviso('Erro ao carregar: ' + erro.message); return; }
  S.custos = Object.fromEntries(c.data.map(x => [x.produto_id, Number(x.custo)]));
  S.vendas = v.data; S.lancs = l.data;
  for (const x of g.data) S.cfg[x.chave] = x.valor;
  if (!c.data.length) aviso('Sem acesso aos dados desta conta.');
  montarPeriodos(); render();
}
const custoDe = id => S.custos[id] ?? 0;
const prodDe = id => S.produtos.find(p => p.id === id);
const fem = p => p.para === 'ela';
const foto = p => SITE + String(p.images?.[0] || '').replace(/\.jpg$/, '-600.jpg');
const lucroVenda = v => r2(v.preco_venda - v.custo - v.preco_venda * v.taxa_pct / 100 - v.outros_custos);
const taxaVenda = v => r2(v.preco_venda * v.taxa_pct / 100);

/* quando o dinheiro de cada venda cai na conta (para o fluxo de caixa) */
function recebimentos(v) {
  const liq = v.preco_venda - taxaVenda(v);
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
  const lista = S.produtos.filter(p => (S.filtro === 'todos' || (S.filtro === 'ela') === fem(p)) && (S.esgotados || p.status !== 'esgotado'));
  const disp = S.produtos.filter(p => p.status !== 'esgotado' && (S.filtro === 'todos' || (S.filtro === 'ela') === fem(p)));
  const pecas = disp.reduce((a, p) => a + (p.stock || 0), 0);
  const venda = disp.reduce((a, p) => a + p.price * (p.stock || 0), 0);
  const invest = disp.reduce((a, p) => a + custoDe(p.id) * (p.stock || 0), 0);
  const vendidos = id => S.vendas.filter(v => v.produto_id === id).length;
  $('#v-estoque').innerHTML = `
    <div class="segmento">${[['todos', 'Todos'], ['ela', 'Femininos'], ['ele', 'Masculinos']].map(([k, l]) => `<button data-f="${k}" class="${S.filtro === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="grade2 k4" style="margin-top:12px">
      <div class="kpi"><small>Peças à venda</small><b>${pecas}</b><em>${disp.length} modelos</em></div>
      <div class="kpi"><small>Valor na vitrine</small><b>${brl(venda)}</b><em>preço do site</em></div>
      <div class="kpi"><small>Dinheiro parado</small><b>${brl(invest)}</b><em>o que custaram</em></div>
      <div class="kpi destaque"><small>Lucro se vender tudo</small><b class="pos">${brl(venda - invest)}</b><em>margem ${pct(venda ? (venda - invest) / venda * 100 : 0)}</em></div>
    </div>
    <label class="troca"><input type="checkbox" id="ver-esg" ${S.esgotados ? 'checked' : ''}> Mostrar esgotados</label>
    <div class="produtos">${lista.map(p => {
      const c = custoDe(p.id), l = p.price - c, n = vendidos(p.id);
      return `<article class="prod">
        <img src="${esc(foto(p))}" alt="" loading="lazy">
        <div>
          <div class="cod">${esc(p.code)} · <span class="tag ${fem(p) ? 'ela' : 'ele'}">${fem(p) ? 'Feminino' : 'Masculino'}</span> ${p.status === 'esgotado' ? '<span class="tag esg">Esgotado</span>' : ''}</div>
          <h3>${esc(p.name)}</h3><p class="sub">${esc(p.subtitle)}</p>
          <div class="numeros"><span>Site <b>${brl(p.price)}</b></span><span>Custo <b>${c ? brl(c) : '—'}</b></span><span>Lucro <b class="${l >= 0 ? 'pos' : 'neg'}">${c ? brl(l) : '—'}</b></span></div>
          <div class="acoes"><span class="sub">Estoque no site: <b>${p.stock ?? 0}</b>${n ? ` · ${n} venda${n > 1 ? 's' : ''} registrada${n > 1 ? 's' : ''}` : ''}</span>${p.status !== 'esgotado' ? `<button class="mini" data-vender="${esc(p.id)}">Vender</button>` : ''}</div>
        </div></article>`;
    }).join('') || '<p class="vazio">Nenhum relógio aqui.</p>'}</div>`;
  $$('#v-estoque .segmento button').forEach(b => b.onclick = () => { S.filtro = b.dataset.f; renderEstoque(); });
  $('#ver-esg').onchange = e => { S.esgotados = e.target.checked; renderEstoque(); };
  $$('#v-estoque [data-vender]').forEach(b => b.onclick = () => abrirVenda(null, b.dataset.vender));
}

/* ---------- vendas ---------- */
function renderVendas() {
  const vs = S.vendas.filter(v => noPeriodo(v.data));
  const t = vs.reduce((a, v) => ({ venda: a.venda + Number(v.preco_venda), custo: a.custo + Number(v.custo), lucro: a.lucro + lucroVenda(v) }), { venda: 0, custo: 0, lucro: 0 });
  const larga = window.innerWidth >= 700;
  const linhaTab = v => { const p = prodDe(v.produto_id); return `<tr data-id="${v.id}"><td>${esc(v.data.split('-').reverse().slice(0, 2).join('/'))}</td><td>${esc(v.codigo)}</td><td>${esc(v.nome)}</td><td>${esc(v.cor || p?.colors?.[0] || '')}</td><td>${FORMAS[v.forma]}</td><td class="n">${brl(v.custo)}</td><td class="n">${brl(v.preco_venda)}</td><td class="n ${lucroVenda(v) >= 0 ? 'pos' : 'neg'}">${brl(lucroVenda(v))}</td></tr>`; };
  const cartao = v => `<div class="venda" data-id="${v.id}"><div class="t">${esc(v.codigo)} · ${esc(v.nome)}</div><div class="v">${brl(v.preco_venda)}</div>
    <div class="s">${esc(v.data.split('-').reverse().join('/'))} · ${FORMAS[v.forma]}${v.forma === 'parcelado' ? ` ${v.parcelas}x` : ''} · custo ${brl(v.custo)}${v.cliente ? ' · ' + esc(v.cliente) : ''}</div><div class="l ${lucroVenda(v) >= 0 ? 'pos' : 'neg'}">${lucroVenda(v) >= 0 ? '+' : ''}${brl(lucroVenda(v))}</div></div>`;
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
    <div class="barra-acoes"><button class="btn ghost" id="csv">Baixar planilha (CSV)</button></div>`;
  $$('#v-vendas [data-id]').forEach(el => el.onclick = () => abrirVenda(S.vendas.find(v => v.id === el.dataset.id)));
  $('#csv').onclick = () => baixarCSV(vs);
}
function baixarCSV(vs) {
  const cab = ['data', 'codigo', 'relogio', 'cor', 'pagamento', 'parcelas', 'preco_site', 'preco_venda', 'custo', 'taxa_pct', 'taxa_rs', 'outros_custos', 'lucro', 'cliente', 'obs'];
  const linhas = vs.map(v => [v.data, v.codigo, v.nome, v.cor || '', FORMAS[v.forma], v.parcelas, v.preco_site ?? '', v.preco_venda, v.custo, v.taxa_pct, taxaVenda(v), v.outros_custos, lucroVenda(v), v.cliente || '', v.obs || '']);
  const csv = [cab, ...linhas].map(l => l.map(x => `"${String(x).replace(/"/g, '""').replace(/\./g, /^\d+(\.\d+)?$/.test(String(x)) ? ',' : '.')}"`).join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = `vendas-luricos-${S.periodo}.csv`; a.click();
}

/* ---------- registrar / editar venda ---------- */
let vendaAtual = null, formaAtual = 'pix';
function abrirVenda(venda = null, produtoId = null) {
  vendaAtual = venda;
  const f = $('#f-venda');
  const disp = S.produtos.filter(p => p.status !== 'esgotado' || (venda && p.id === venda.produto_id));
  f.produto_id.innerHTML = '<option value="">Escolha o relógio…</option>' + [['Femininos', disp.filter(fem)], ['Masculinos', disp.filter(p => !fem(p))]].map(([g, ps]) => `<optgroup label="${g}">${ps.map(p => `<option value="${esc(p.id)}">${esc(p.code)} · ${esc(p.name)}</option>`).join('')}</optgroup>`).join('');
  $('#titulo-venda').textContent = venda ? 'Editar venda' : 'Registrar venda';
  $('#excluir-venda').hidden = !venda;
  f.produto_id.value = venda?.produto_id || produtoId || '';
  f.data.value = venda?.data || hoje();
  f.preco_venda.value = venda?.preco_venda ?? (prodDe(f.produto_id.value)?.price ?? '');
  f.cliente.value = venda?.cliente || ''; f.obs.value = venda?.obs || '';
  f.outros_custos.value = venda?.outros_custos ?? 0;
  f.parcelas.value = venda?.parcelas > 1 ? venda.parcelas : 2;
  escolherForma(venda?.forma || 'pix', venda ? venda.taxa_pct : null);
  resumoVenda();
  $('#d-venda').showModal();
}
function escolherForma(fm, taxa = null) {
  formaAtual = fm;
  $$('#formas button').forEach(b => b.classList.toggle('on', b.dataset.f === fm));
  $('#campo-parcelas').hidden = fm !== 'parcelado';
  $('#f-venda').taxa_pct.value = taxa ?? (S.cfg.taxas?.[fm] ?? 0);
  resumoVenda();
}
$$('#formas button').forEach(b => b.onclick = () => escolherForma(b.dataset.f));
$('#f-venda').addEventListener('input', e => {
  if (e.target.name === 'produto_id' && !vendaAtual) { const p = prodDe(e.target.value); if (p) e.target.form.preco_venda.value = p.price; }
  resumoVenda();
});
function lerVenda() {
  const f = $('#f-venda'), p = prodDe(f.produto_id.value);
  return {
    produto_id: f.produto_id.value, codigo: p?.code || '', nome: p?.name || '', cor: p?.colors?.[0] || null,
    preco_site: p?.price ?? null, data: f.data.value, preco_venda: r2(f.preco_venda.value), custo: vendaAtual?.produto_id === f.produto_id.value ? Number(vendaAtual.custo) : custoDe(f.produto_id.value),
    forma: formaAtual, parcelas: formaAtual === 'parcelado' ? Math.max(2, Number(f.parcelas.value) || 2) : 1,
    taxa_pct: r2(f.taxa_pct.value), outros_custos: r2(f.outros_custos.value), cliente: f.cliente.value.trim() || null, obs: f.obs.value.trim() || null,
  };
}
function resumoVenda() {
  const v = lerVenda(), p = prodDe(v.produto_id);
  if (!p) { $('#resumo-venda').innerHTML = '<span class="dica">Escolha o relógio para ver o lucro.</span>'; $('#dica-preco').textContent = ''; return; }
  const dif = v.preco_venda - p.price;
  $('#dica-preco').textContent = `Preço no site: ${brl(p.price)}${dif ? ` · ${dif < 0 ? 'desconto de ' + brl(-dif) : 'acréscimo de ' + brl(dif)}` : ''}`;
  const l = lucroVenda(v);
  $('#resumo-venda').innerHTML = `<div class="linhas">
    <div><span>Venda</span><b>${brl(v.preco_venda)}</b></div>
    <div><span>Custo do relógio</span><b>− ${brl(v.custo)}</b></div>
    <div><span>Taxa (${v.taxa_pct.toLocaleString('pt-BR')}%)</span><b>− ${brl(taxaVenda(v))}</b></div>
    ${v.outros_custos ? `<div><span>Outros custos</span><b>− ${brl(v.outros_custos)}</b></div>` : ''}
    <div class="sep"><span>Lucro</span><b class="${l >= 0 ? 'pos' : 'neg'}">${brl(l)} · ${pct(v.preco_venda ? l / v.preco_venda * 100 : 0)}</b></div></div>`;
}
$('#f-venda').addEventListener('submit', async e => {
  e.preventDefault();
  const v = lerVenda();
  if (!v.produto_id) return aviso('Escolha o relógio.');
  const { error } = vendaAtual ? await sb.from('vendas').update(v).eq('id', vendaAtual.id) : await sb.from('vendas').insert(v);
  if (error) return aviso('Erro: ' + error.message);
  $('#d-venda').close(); aviso(vendaAtual ? 'Venda atualizada' : `Venda registrada: lucro de ${brl(lucroVenda(v))}`);
  await carregar();
});
$('#excluir-venda').onclick = async () => {
  if (!vendaAtual || !confirm('Excluir esta venda?')) return;
  const { error } = await sb.from('vendas').delete().eq('id', vendaAtual.id);
  if (error) return aviso('Erro: ' + error.message);
  $('#d-venda').close(); aviso('Venda excluída'); carregar();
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
  f.data.value = l?.data || hoje(); f.valor.value = l?.valor || ''; f.descricao.value = l?.descricao || '';
  $('#excluir-lanc').hidden = !l;
  $('#d-lanc').showModal();
}
function escolherTipo(t) {
  tipoAtual = t;
  $$('#tipos button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $('#f-lanc').categoria.innerHTML = Object.entries(CATS[t]).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
}
$$('#tipos button').forEach(b => b.onclick = () => escolherTipo(b.dataset.t));
$('#f-lanc').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const l = { tipo: tipoAtual, categoria: f.categoria.value, data: f.data.value, valor: r2(f.valor.value), descricao: f.descricao.value.trim() || null };
  const { error } = lancAtual ? await sb.from('lancamentos').update(l).eq('id', lancAtual.id) : await sb.from('lancamentos').insert(l);
  if (error) return aviso('Erro: ' + error.message);
  $('#d-lanc').close(); aviso('Lançamento salvo'); carregar();
});
$('#excluir-lanc').onclick = async () => {
  if (!lancAtual || !confirm('Excluir este lançamento?')) return;
  const { error } = await sb.from('lancamentos').delete().eq('id', lancAtual.id);
  if (error) return aviso('Erro: ' + error.message);
  $('#d-lanc').close(); carregar();
};

/* ---------- ajustes ---------- */
$('#abrir-ajustes').onclick = () => {
  const f = $('#f-ajustes'), t = S.cfg.taxas || {};
  f.pro_labore.value = Number(S.cfg.pro_labore_mensal) || ''; f.meta_reserva.value = Number(S.cfg.meta_reserva) || '';
  f.t_debito.value = t.debito ?? 0; f.t_credito.value = t.credito ?? 0; f.t_parcelado.value = t.parcelado ?? 0;
  $('#lista-custos').innerHTML = S.produtos.map(p => `<div class="custo-linha"><span>${esc(p.code)} · ${esc(p.name)}</span><input type="number" step="0.01" min="0" inputmode="decimal" data-custo="${esc(p.id)}" data-cod="${esc(p.code)}" value="${S.custos[p.id] ?? ''}"></div>`).join('');
  $('#d-ajustes').showModal();
};
$('#f-ajustes').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const taxas = { ...S.cfg.taxas, debito: r2(f.t_debito.value), credito: r2(f.t_credito.value), parcelado: r2(f.t_parcelado.value) };
  const cfg = [{ chave: 'pro_labore_mensal', valor: r2(f.pro_labore.value) }, { chave: 'meta_reserva', valor: r2(f.meta_reserva.value) }, { chave: 'taxas', valor: taxas }];
  const custos = $$('#lista-custos [data-custo]').filter(i => i.value !== '' && Number(i.value) !== S.custos[i.dataset.custo]).map(i => ({ produto_id: i.dataset.custo, codigo: i.dataset.cod, custo: r2(i.value), atualizado_em: new Date().toISOString() }));
  const r1 = await sb.from('config').upsert(cfg);
  const r2_ = custos.length ? await sb.from('custos').upsert(custos) : { error: null };
  if (r1.error || r2_.error) return aviso('Erro: ' + (r1.error || r2_.error).message);
  $('#d-ajustes').close(); aviso('Ajustes salvos'); carregar();
});
$('#sair').onclick = async () => { await sb.auth.signOut(); $('#d-ajustes').close(); tela('tela-login'); };

$$('dialog .fechar').forEach(b => b.onclick = () => b.closest('dialog').close());
window.addEventListener('resize', () => { if (S.view === 'vendas') renderVendas(); });
iniciar();

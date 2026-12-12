/* ============================================================
   Painel /admin — edição do catálogo em assets/data.js
   O bloco de produtos fica entre os marcadores @catalogo:inicio
   e @catalogo:fim, em JSON (que também é JavaScript válido).
   Este módulo lê, valida e regrava só esse bloco; o resto do
   arquivo (marca, coleções, Natal, artigos) não é tocado.
   ============================================================ */
import { parseCatalog } from '../catalog.mjs';

export const MARCA_INICIO = '// @catalogo:inicio';
export const MARCA_FIM = '// @catalogo:fim';
export const PASTA_FOTOS = 'assets/img/relogios/';

export const STATUS = ['disponivel', 'esgotado', 'encomenda'];
/* Verificação de procedência/autenticidade — informação interna, nunca aparece no site.
   nao_informada: ninguém registrou nada (padrão dos produtos antigos)
   pendente: aguarda documentos; o produto não pode ir para a vitrine
   verificada: procedência confirmada (nota, garantia, número de série…)
   nao_se_aplica: peça sem marca de terceiros a verificar */
export const VERIFICACAO = ['nao_informada', 'pendente', 'verificada', 'nao_se_aplica'];
/** Público do relógio no filtro "Para ele / Para ela" do Natal. Vazio: entra em "Para ele". */
export const PARA = ['ela', 'ele'];
export const PODE_PUBLICAR = v => (v || 'nao_informada') !== 'pendente';

export class ErroValidacao extends Error {
  constructor(erros) { super(erros.join(' ')); this.erros = erros; }
}

/** Localiza o bloco de produtos. */
function bloco(fonte) {
  const i = fonte.indexOf(MARCA_INICIO), f = fonte.indexOf(MARCA_FIM);
  if (i < 0 || f < 0 || f < i) throw new Error('assets/data.js sem os marcadores @catalogo:inicio/@catalogo:fim');
  const corpoIni = fonte.indexOf('\n', i) + 1;
  return { corpoIni, corpoFim: f };
}

/** Lê produtos e coleções do data.js. */
export function lerCatalogo(fonte) {
  bloco(fonte); // garante que o arquivo está no formato editável
  const c = parseCatalog(fonte);
  return { products: c.products, collections: c.collections, brand: c.brand };
}

/** Regrava só o bloco de produtos e confere que o arquivo continua válido. */
export function gravarCatalogo(fonte, produtos) {
  const { corpoIni, corpoFim } = bloco(fonte);
  const limpos = produtos.map(limparInternos);
  const novo = fonte.slice(0, corpoIni) + `LR.products = ${JSON.stringify(limpos, null, 2)};\n` + fonte.slice(corpoFim);
  const conferido = parseCatalog(novo);
  if (JSON.stringify(conferido.products) !== JSON.stringify(limpos)) throw new Error('Falha ao regravar o catálogo');
  return novo;
}

const limparInternos = p => Object.fromEntries(Object.entries(p).filter(([k]) => !k.startsWith('_')));

const texto = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const slug = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

/** Próximo código LR-NN livre. */
export function proximoCodigo(produtos) {
  const n = produtos.map(p => Number(/^LR-(\d+)$/.exec(p.code || '')?.[1] || 0));
  return `LR-${String(Math.max(0, ...n) + 1).padStart(2, '0')}`;
}

/**
 * Valida e normaliza um produto vindo do painel. Mantém a mesma estrutura dos produtos já
 * cadastrados (id, stock, escolha, code, brand, name, subtitle, collection, category, price,
 * status, badge, images, colors, sizes, desc, para, specs) e acrescenta verificacao/verificacaoNota.
 */
export function validarProduto(entrada, { colecoes = [], produtos = [] } = {}) {
  const e = entrada || {}, erros = [];
  // a página já se chama relogio-<id>.html: evita relogio-relogio-…
  const id = e.id ? slug(e.id) : slug(e.name).replace(/^relogio-/, '');
  if (!id) erros.push('Informe o nome do relógio.');
  if (id && produtos.some(p => p.id === id)) erros.push(`Já existe um produto com o endereço "${id}".`);
  const name = texto(e.name, 80); if (!name) erros.push('Informe o nome.');
  const brand = texto(e.brand, 40); if (!brand) erros.push('Informe a marca.');
  const price = Math.round(Number(e.price) * 100) / 100;
  if (!Number.isFinite(price) || price <= 0) erros.push('Preço inválido.');
  const stock = Number(e.stock);
  if (!Number.isInteger(stock) || stock < 0 || stock > 999) erros.push('Estoque deve ser um número inteiro de 0 a 999.');
  let status = STATUS.includes(e.status) ? e.status : 'disponivel';
  if (stock === 0 && status === 'disponivel') status = 'esgotado';
  const collection = texto(e.collection, 40);
  if (colecoes.length && !colecoes.some(c => c.slug === collection)) erros.push('Escolha uma coleção.');
  const images = (Array.isArray(e.images) ? e.images : []).map(String)
    .filter(s => s.startsWith(PASTA_FOTOS) && /^[a-z0-9/_.-]+\.jpg$/i.test(s) && !s.includes('..'));
  if (!images.length) erros.push('Adicione pelo menos uma foto.');
  const specs = {};
  for (const [k, v] of Object.entries(e.specs && typeof e.specs === 'object' ? e.specs : {})) {
    const kk = texto(k, 40), vv = texto(v, 160); if (kk && vv) specs[kk] = vv;
  }
  const verificacao = VERIFICACAO.includes(e.verificacao) ? e.verificacao : 'nao_informada';
  if (erros.length) throw new ErroValidacao(erros);
  return {
    id, stock,
    escolha: texto(e.escolha, 160),
    code: texto(e.code, 12) || proximoCodigo(produtos),
    brand, name,
    subtitle: texto(e.subtitle, 90),
    collection, category: texto(e.category, 30) || 'Aço',
    price, status, badge: texto(e.badge, 24),
    images: [...new Set(images)].slice(0, 8),
    colors: (Array.isArray(e.colors) ? e.colors : String(e.colors || '').split(',')).map(c => texto(c, 30)).filter(Boolean),
    sizes: ['Único'],
    desc: texto(e.desc, 900),
    ...(PARA.includes(e.para) ? { para: e.para } : {}),
    specs,
    verificacao,
    verificacaoNota: texto(e.verificacaoNota, 300),
  };
}

/**
 * Aplica as alterações pendentes aos produtos publicados.
 * alteracoes: { [id]: { acao: 'publicar'|'remover'|'rascunho', produto, idOriginal } }
 * Rascunhos e produtos com verificação pendente não entram.
 */
export function aplicarAlteracoes(publicados, alteracoes) {
  let lista = publicados.slice();
  const aplicadas = [], ignoradas = [];
  for (const [chave, alt] of Object.entries(alteracoes)) {
    if (alt.acao === 'remover') {
      const antes = lista.length; lista = lista.filter(p => p.id !== chave);
      (lista.length < antes ? aplicadas : ignoradas).push({ id: chave, acao: 'remover' });
      continue;
    }
    if (alt.acao !== 'publicar') { ignoradas.push({ id: chave, acao: alt.acao, motivo: 'rascunho' }); continue; }
    if (!PODE_PUBLICAR(alt.produto.verificacao)) { ignoradas.push({ id: chave, acao: 'publicar', motivo: 'verificacao_pendente' }); continue; }
    const i = lista.findIndex(p => p.id === (alt.idOriginal || alt.produto.id));
    if (i >= 0) lista[i] = alt.produto; else lista.push(alt.produto);
    aplicadas.push({ id: alt.produto.id, acao: i >= 0 ? 'atualizar' : 'incluir' });
  }
  return { produtos: lista, aplicadas, ignoradas };
}

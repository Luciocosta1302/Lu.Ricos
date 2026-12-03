/* Testes do painel /admin — sem Netlify nem GitHub (armazém e repositório em memória). Rodar: npm test */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { lerCatalogo, gravarCatalogo, validarProduto, aplicarAlteracoes, proximoCodigo, ErroValidacao } from '../netlify/lib/admin/catalogo.mjs';
import { criarToken, tokenValido, senhaConfere, limitadorLogin } from '../netlify/lib/admin/sessao.mjs';
import { handleAdmin } from '../netlify/lib/admin/api.mjs';
import { armazemMemoria, repositorioGitHub } from '../netlify/lib/admin/armazenamento.mjs';

const root = path.resolve(import.meta.dirname, '..');
const FONTE = fs.readFileSync(path.join(root, 'assets/data.js'), 'utf8');
const CAT = lerCatalogo(FONTE);

/* JPEG mínimo válido (só a assinatura importa para o servidor) */
const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1]).toString('base64');
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 ')]).toString('base64');

const novo = (extra = {}) => ({
  name: 'Relógio Teste', brand: 'Marca Teste', subtitle: 'Preto · aço', price: 249.9, stock: 1, status: 'disponivel',
  collection: 'aco', category: 'Aço', images: ['assets/img/relogios/teste-1.jpg'], colors: 'Preto', desc: 'Descrição observável.',
  specs: { Mostrador: 'Preto' }, ...extra,
});

function ambiente() {
  const arquivos = { 'assets/data.js': FONTE };
  const commits = [];
  const repositorio = {
    modo: 'teste',
    async lerTexto(f) { return arquivos[f]; },
    async publicar(lista, msg) { commits.push({ lista, msg }); for (const a of lista) arquivos[a.caminho] = a.texto ?? a.base64; return { commit: 'abc123' }; },
  };
  const deps = { armazem: armazemMemoria(), repositorio, senha: 'segredo-forte', segredo: 'x', agora: () => 1_000_000 };
  let cookie = '';
  const chamar = async (metodo, rota, corpo, extra = {}) => {
    const headers = { 'content-type': 'application/json', origin: 'https://loja.test', ...(metodo !== 'GET' ? { 'x-lr-admin': '1' } : {}), ...(cookie ? { cookie } : {}), ...extra };
    const r = await handleAdmin(new Request(`https://loja.test/api/admin/${rota}`, { method: metodo, headers, body: corpo ? JSON.stringify(corpo) : undefined }), deps);
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    const tipo = r.headers.get('content-type') || '';
    return { status: r.status, corpo: tipo.includes('json') ? await r.json() : Buffer.from(await r.arrayBuffer()) };
  };
  return { arquivos, commits, deps, chamar, entrar: () => chamar('POST', 'login', { senha: 'segredo-forte' }) };
}

/* ---------- Catálogo ---------- */
test('lê e regrava o bloco de produtos sem mudar nada', () => {
  assert.ok(CAT.products.length >= 1);
  assert.equal(gravarCatalogo(FONTE, CAT.products), FONTE);
});

test('valida produto: campos obrigatórios, coleção, fotos e id único', () => {
  assert.throws(() => validarProduto({}, { colecoes: CAT.collections }), ErroValidacao);
  assert.throws(() => validarProduto(novo({ images: ['https://fora.com/x.jpg'] }), { colecoes: CAT.collections }), /foto/);
  assert.throws(() => validarProduto(novo({ collection: 'inexistente' }), { colecoes: CAT.collections }), /coleção/);
  assert.throws(() => validarProduto(novo({ name: 'Technos Riviera' }), { colecoes: CAT.collections, produtos: CAT.products }), /Já existe/);
  const p = validarProduto(novo({ stock: 0 }), { colecoes: CAT.collections, produtos: CAT.products });
  assert.equal(p.id, 'teste', 'sem o prefixo relogio-');
  assert.equal(p.status, 'esgotado', 'estoque 0 vira esgotado');
  assert.equal(p.verificacao, 'nao_informada');
  assert.equal(p.code, proximoCodigo(CAT.products));
  assert.deepEqual(p.colors, ['Preto']);
});

test('aplica alterações: pendente de verificação e rascunho não vão para a vitrine', () => {
  const a = validarProduto(novo({ name: 'A' }), { colecoes: CAT.collections });
  const b = validarProduto(novo({ name: 'B', verificacao: 'pendente' }), { colecoes: CAT.collections });
  const c = validarProduto(novo({ name: 'C' }), { colecoes: CAT.collections });
  const r = aplicarAlteracoes(CAT.products, { a: { acao: 'publicar', produto: a }, b: { acao: 'publicar', produto: b }, c: { acao: 'rascunho', produto: c } });
  assert.deepEqual(r.aplicadas.map(x => x.id), ['a']);
  assert.deepEqual(r.ignoradas.map(x => x.motivo), ['verificacao_pendente', 'rascunho']);
  assert.equal(r.produtos.length, CAT.products.length + 1);
});

/* ---------- Sessão ---------- */
test('sessão: token assinado, expira e não aceita senha errada', () => {
  const cfg = { senha: 's', segredo: 'k' };
  const t = criarToken(cfg, 0);
  assert.ok(tokenValido(t, cfg, 1000));
  assert.ok(!tokenValido(t, cfg, 13 * 3600 * 1000), 'expira em 12 h');
  assert.ok(!tokenValido(t, { senha: 'outra', segredo: 'k' }, 1000), 'trocar a senha derruba as sessões');
  assert.ok(!tokenValido(t.replace(/.$/, c => (c === 'A' ? 'B' : 'A')), cfg, 1000));
  assert.ok(senhaConfere('s', 's') && !senhaConfere('x', 's') && !senhaConfere('s', ''));
  const lim = limitadorLogin({ max: 2 });
  assert.ok(lim('1') && lim('1') && !lim('1'));
});

/* ---------- API ---------- */
test('API exige login e o cabeçalho do painel', async () => {
  const { chamar, entrar } = ambiente();
  assert.equal((await chamar('GET', 'catalogo')).status, 401);
  assert.equal((await chamar('POST', 'login', { senha: 'errada' })).status, 401);
  assert.equal((await chamar('POST', 'login', { senha: 'segredo-forte' }, { 'x-lr-admin': '' })).status, 403);
  assert.equal((await chamar('POST', 'login', { senha: 'segredo-forte' }, { origin: 'https://outro.site' })).status, 403);
  assert.equal((await entrar()).status, 200);
  assert.equal((await chamar('GET', 'catalogo')).status, 200);
});

test('sem ADMIN_PASSWORD o painel fica desligado', async () => {
  const { deps } = ambiente();
  const r = await handleAdmin(new Request('https://loja.test/api/admin/catalogo'), { ...deps, senha: '' });
  assert.equal(r.status, 503);
});

test('fluxo completo: foto, rascunho privado, publicar com foto num commit', async () => {
  const { chamar, entrar, commits, arquivos } = ambiente();
  await entrar();
  const f = await chamar('POST', 'foto', { nome: 'relogio teste', variantes: { jpg: JPG, '600.jpg': JPG, webp: WEBP, '600.webp': WEBP } });
  assert.equal(f.status, 200);
  const caminho = f.corpo.caminho;
  assert.match(caminho, /^assets\/img\/relogios\/relogio-teste-[a-z0-9]+\.jpg$/);
  const nome = caminho.split('/').pop();
  const preview = await chamar('GET', `foto/${nome}`);
  assert.equal(preview.status, 200);
  assert.equal(preview.corpo[0], 0xff);

  // rascunho: não entra no data.js
  assert.equal((await chamar('PUT', 'produto', { produto: novo({ images: [caminho] }), acao: 'rascunho' })).status, 200);
  assert.equal((await chamar('POST', 'publicar')).status, 400, 'só rascunho: nada a publicar');
  assert.equal(commits.length, 0);

  // publicar
  const s = await chamar('PUT', 'produto', { produto: novo({ images: [caminho] }), idOriginal: 'teste', acao: 'publicar' });
  assert.equal(s.status, 200);
  const p = await chamar('POST', 'publicar');
  assert.equal(p.status, 200);
  assert.equal(p.corpo.fotos, 1);
  assert.equal(commits.length, 1);
  const caminhos = commits[0].lista.map(a => a.caminho);
  assert.ok(caminhos.includes('assets/data.js'));
  assert.equal(caminhos.filter(c => c.startsWith('assets/img/relogios/relogio-teste-')).length, 4, 'jpg, -600.jpg, .webp e -600.webp');
  const pub = lerCatalogo(arquivos['assets/data.js']).products.find(x => x.id === 'teste');
  assert.equal(pub.price, 249.9);
  assert.equal(pub.verificacao, 'nao_informada');
  const cat = (await chamar('GET', 'catalogo')).corpo;
  assert.deepEqual(cat.alteracoes, {});
  assert.deepEqual(cat.fotosNovas, []);
});

test('verificação pendente: pedido de publicar vira rascunho e não sai no commit', async () => {
  const { chamar, entrar, commits } = ambiente();
  await entrar();
  const r = await chamar('PUT', 'produto', { produto: novo({ verificacao: 'pendente' }), acao: 'publicar' });
  assert.equal(r.status, 200);
  assert.match(r.corpo.aviso, /pendente/);
  assert.equal((await chamar('GET', 'catalogo')).corpo.alteracoes['teste'].acao, 'rascunho');
  assert.equal((await chamar('POST', 'publicar')).status, 400);
  assert.equal(commits.length, 0);
});

test('editar estoque e preço de um publicado mantém o endereço; remover tira da vitrine', async () => {
  const { chamar, entrar, arquivos } = ambiente();
  await entrar();
  const atual = CAT.products.find(p => p.id === 'technos-riviera');
  const r = await chamar('PUT', 'produto', { produto: { ...atual, name: 'Outro nome', price: 819.9, stock: 0 }, idOriginal: 'technos-riviera', acao: 'publicar' });
  assert.equal(r.corpo.produto.id, 'technos-riviera');
  assert.equal(r.corpo.produto.code, atual.code);
  await chamar('POST', 'publicar');
  let pub = lerCatalogo(arquivos['assets/data.js']).products.find(x => x.id === 'technos-riviera');
  assert.equal(pub.price, 819.9);
  assert.equal(pub.status, 'esgotado');
  await chamar('DELETE', 'produto/technos-riviera');
  await chamar('POST', 'publicar');
  pub = lerCatalogo(arquivos['assets/data.js']).products.find(x => x.id === 'technos-riviera');
  assert.equal(pub, undefined);
});

test('foto inválida é recusada', async () => {
  const { chamar, entrar } = ambiente();
  await entrar();
  const r = await chamar('POST', 'foto', { nome: 'x', variantes: { jpg: Buffer.from('<svg/>').toString('base64'), '600.jpg': JPG, webp: WEBP, '600.webp': WEBP } });
  assert.equal(r.status, 400);
});

test('GitHub: publica tudo num único commit', async () => {
  const chamadas = [];
  const fetchFn = async (url, o = {}) => {
    chamadas.push([o.method || 'GET', url.replace('https://api.github.com/repos/dono/repo', '')]);
    const corpo = url.includes('/git/ref/') ? { object: { sha: 'c0' } } : url.endsWith('/git/commits/c0') ? { tree: { sha: 't0' } } : { sha: `s${chamadas.length}` };
    return new Response(JSON.stringify(corpo), { status: 200 });
  };
  const repo = repositorioGitHub({ token: 't', repo: 'dono/repo', fetchFn });
  const r = await repo.publicar([{ caminho: 'assets/data.js', texto: 'x' }, { caminho: 'assets/img/relogios/a.jpg', base64: JPG }], 'msg');
  assert.ok(r.commit);
  assert.deepEqual(chamadas.map(c => c.join(' ')), [
    'GET /git/ref/heads/main', 'GET /git/commits/c0', 'POST /git/blobs', 'POST /git/blobs', 'POST /git/trees', 'POST /git/commits', 'PATCH /git/refs/heads/main',
  ]);
});

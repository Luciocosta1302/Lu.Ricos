/* Testes do painel /admin — sem Netlify nem GitHub (armazém e repositório em memória). Rodar: npm test */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { lerCatalogo, gravarCatalogo, validarProduto, aplicarAlteracoes, proximoCodigo, ErroValidacao } from '../netlify/lib/admin/catalogo.mjs';
import { criarToken, tokenValido, senhaConfere, limitadorLogin } from '../netlify/lib/admin/sessao.mjs';
import { handleAdmin } from '../netlify/lib/admin/api.mjs';
import { armazemMemoria, repositorioGitHub } from '../netlify/lib/admin/armazenamento.mjs';
import { codigo, conferirCodigo, base32, deBase32, PASSO } from '../netlify/lib/admin/seguranca.mjs';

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

function ambiente(extraDeps = {}) {
  const arquivos = { 'assets/data.js': FONTE };
  const commits = [];
  const repositorio = {
    modo: 'teste',
    async lerTexto(f) { return arquivos[f]; },
    async publicar(lista, msg) { commits.push({ lista, msg }); for (const a of lista) arquivos[a.caminho] = a.texto ?? a.base64; return { commit: 'abc123' }; },
  };
  const relogio = { t: 1_800_000_000_000 };
  const alertas = [];
  const deps = { armazem: armazemMemoria(), repositorio, senha: 'segredo-forte', segredo: 'x', agora: () => relogio.t, alerta: async t => { alertas.push(t); }, ...extraDeps };
  let cookie = '', ip = '1.1.1.1';
  const chamar = async (metodo, rota, corpo, extra = {}) => {
    const headers = { 'content-type': 'application/json', origin: 'https://loja.test', ...(metodo !== 'GET' ? { 'x-lr-admin': '1' } : {}), ...(cookie ? { cookie } : {}), ...extra };
    const r = await handleAdmin(new Request(`https://loja.test/api/admin/${rota}`, { method: metodo, headers, body: corpo ? JSON.stringify(corpo) : undefined }), { ...deps, ip });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    const tipo = r.headers.get('content-type') || '';
    return { status: r.status, corpo: tipo.includes('json') ? await r.json() : Buffer.from(await r.arrayBuffer()) };
  };
  const passoAtual = () => Math.floor(relogio.t / 1000 / PASSO);
  let chave = null;
  /** Primeiro acesso completo: senha → QR → código → sessão total. */
  const configurar = async () => {
    const l = await chamar('POST', 'login', { senha: 'segredo-forte' });
    assert.equal(l.corpo.configurar2fa, true);
    const i = await chamar('POST', '2fa/iniciar');
    chave = i.corpo.chave;
    const a = await chamar('POST', '2fa/ativar', { codigo: codigo(chave, passoAtual()) });
    assert.equal(a.status, 200);
    return chave;
  };
  /** Login normal depois de configurado (avança 30 s para não repetir código). */
  const login = async (cod) => { relogio.t += PASSO * 1000; return chamar('POST', 'login', { senha: 'segredo-forte', codigo: cod ?? codigo(chave, passoAtual()) }); };
  return {
    arquivos, commits, deps, chamar, relogio, alertas, configurar, login, passoAtual,
    get chave() { return chave; }, setIp: v => { ip = v; }, limparCookie: () => { cookie = ''; }, getCookie: () => cookie, setCookie: c => { cookie = c; },
    entrar: configurar,
  };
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
  assert.equal(p.para, undefined, 'sem público, o campo não é gravado');
  assert.equal(validarProduto(novo({ para: 'ela' }), { colecoes: CAT.collections, produtos: CAT.products }).para, 'ela');
  assert.equal(validarProduto(novo({ para: 'todos' }), { colecoes: CAT.collections, produtos: CAT.products }).para, undefined);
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
  await entrar();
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

/* ---------- Segurança: 2FA, bloqueio, sessões ---------- */
test('TOTP confere com o vetor do RFC 6238', () => {
  const chave = base32(Buffer.from('12345678901234567890'));
  assert.equal(chave, 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  assert.equal(deBase32(chave).toString(), '12345678901234567890');
  assert.equal(codigo(chave, Math.floor(59 / 30)), '287082');
  assert.equal(codigo(chave, Math.floor(1111111109 / 30)), '081804');
  assert.equal(conferirCodigo(chave, '287 082', 59_000), 1);
  assert.equal(conferirCodigo(chave, '287082', 61_000), 1, 'aceita o código do passo anterior (relógio atrasado)');
  assert.equal(conferirCodigo(chave, '287082', 59_000 + 120_000), null);
  assert.equal(conferirCodigo(chave, '12345', 59_000), null);
});

test('primeiro acesso: a senha só libera a configuração do aplicativo', async () => {
  const { chamar } = ambiente();
  const l = await chamar('POST', 'login', { senha: 'segredo-forte' });
  assert.equal(l.status, 200);
  assert.equal(l.corpo.configurar2fa, true);
  assert.equal((await chamar('GET', 'catalogo')).status, 403, 'sem 2FA não vê o catálogo');
  assert.equal((await chamar('POST', 'publicar')).status, 403);
  const i = await chamar('POST', '2fa/iniciar');
  assert.match(i.corpo.uri, /^otpauth:\/\/totp\/LU\.RICOS:painel\?secret=[A-Z2-7]+/);
  assert.equal((await chamar('POST', '2fa/ativar', { codigo: '000000' })).status, 400);
});

test('com 2FA ativo: sem código, código errado e código repetido não entram', async () => {
  const env = ambiente();
  await env.configurar();
  env.limparCookie();
  env.relogio.t += 30_000;
  const semCodigo = await env.chamar('POST', 'login', { senha: 'segredo-forte' });
  assert.equal(semCodigo.status, 401); assert.equal(semCodigo.corpo.pedirCodigo, true);
  assert.equal((await env.login('123456')).status, 401);
  const cod = codigo(env.chave, env.passoAtual() + 1);
  env.relogio.t += 30_000;
  assert.equal((await env.chamar('POST', 'login', { senha: 'segredo-forte', codigo: cod })).status, 200);
  env.limparCookie();
  assert.equal((await env.chamar('POST', 'login', { senha: 'segredo-forte', codigo: cod })).status, 401, 'o mesmo código não serve duas vezes');
  assert.equal((await env.chamar('POST', 'login', { senha: 'errada', codigo: codigo(env.chave, env.passoAtual()) })).status, 401);
});

test('bloqueio fica guardado: 5 erros no mesmo IP travam 30 min, mesmo com a senha certa', async () => {
  const env = ambiente();
  await env.configurar(); env.limparCookie();
  for (let i = 0; i < 5; i++) await env.chamar('POST', 'login', { senha: 'x' });
  const r = await env.login();
  assert.equal(r.status, 429);
  // outra "instância" da função, mesmo armazém: continua bloqueado
  const outra = await handleAdmin(new Request('https://loja.test/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-lr-admin': '1' }, body: JSON.stringify({ senha: 'segredo-forte', codigo: codigo(env.chave, env.passoAtual()) }) }), { ...env.deps, ip: '1.1.1.1' });
  assert.equal(outra.status, 429);
  env.setIp('2.2.2.2');
  assert.equal((await env.login()).status, 200, 'outro aparelho não é afetado');
  env.setIp('1.1.1.1'); env.relogio.t += 31 * 60_000; env.limparCookie();
  assert.equal((await env.login()).status, 200, 'libera depois de 30 min');
  assert.ok(env.alertas.some(a => /bloqueado/.test(a)));
});

test('20 erros em 1 h, de vários IPs, trancam o painel', async () => {
  const env = ambiente();
  await env.configurar(); env.limparCookie();
  for (let i = 0; i < 20; i++) { env.setIp(`9.9.9.${i}`); await env.chamar('POST', 'login', { senha: 'x' }); }
  env.setIp('3.3.3.3');
  assert.equal((await env.login()).status, 429);
  assert.ok(env.alertas.some(a => /trancado/.test(a)));
});

test('registro de acessos, alerta na entrada e "sair de todos os aparelhos"', async () => {
  const env = ambiente();
  await env.configurar();
  assert.ok(env.alertas.some(a => /entrada/.test(a)));
  const s = await env.chamar('GET', 'seguranca');
  assert.equal(s.corpo.doisFatores, true);
  assert.ok(s.corpo.registro.some(r => r.evento === 'entrada'));
  const antigo = env.getCookie();
  await env.chamar('POST', 'sair-todos');
  env.setCookie(antigo);
  assert.equal((await env.chamar('GET', 'catalogo')).status, 401, 'sessão antiga deixa de valer');
});

test('ADMIN_2FA_RESET: configuração anterior é ignorada e o app é configurado de novo', async () => {
  const env = ambiente();
  await env.configurar(); env.limparCookie();
  env.deps.resetar2fa = new Date(env.relogio.t + 60_000).toISOString();
  env.relogio.t += 120_000;
  const l = await env.chamar('POST', 'login', { senha: 'segredo-forte' });
  assert.equal(l.corpo.configurar2fa, true);
  const i = await env.chamar('POST', '2fa/iniciar');
  assert.equal((await env.chamar('POST', '2fa/ativar', { codigo: codigo(i.corpo.chave, env.passoAtual()) })).status, 200);
  env.limparCookie(); env.relogio.t += 30_000;
  const l2 = await env.chamar('POST', 'login', { senha: 'segredo-forte' });
  assert.equal(l2.corpo.pedirCodigo, true, 'a nova configuração vale');
});

test('senha guardada como hash (ADMIN_PASSWORD_HASH)', async () => {
  const { gerarHash, hashConfere } = await import('../netlify/lib/admin/sessao.mjs');
  const h = gerarHash('uma senha bem longa');
  assert.match(h, /^scrypt\$[\w-]+\$[\w-]+$/);
  assert.ok(hashConfere('uma senha bem longa', h));
  assert.ok(!hashConfere('outra', h) && !hashConfere('x', 'lixo'));
  const env = ambiente({ senha: '', senhaHash: h });
  assert.equal((await env.chamar('POST', 'login', { senha: 'segredo-forte' })).status, 401);
  const r = await env.chamar('POST', 'login', { senha: 'uma senha bem longa' });
  assert.equal(r.status, 200); assert.equal(r.corpo.configurar2fa, true);
});

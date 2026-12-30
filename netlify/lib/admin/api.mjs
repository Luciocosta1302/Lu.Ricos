/* ============================================================
   Painel /admin — API (testável sem Netlify).
   Rotas (todas em /api/admin/…):
     POST login (senha + código do app) · POST sair · POST sair-todos · GET sessao
     POST 2fa/iniciar · POST 2fa/ativar   primeiro acesso: QR do aplicativo
     GET  seguranca                últimos acessos e tentativas
     GET  catalogo                 publicados + alterações + fotos novas
     PUT  produto                  salva como rascunho ou marca para publicar
     DELETE produto/:id            remove rascunho ou marca publicado para sair
     POST descartar/:chave         desfaz uma alteração pendente
     POST foto · GET foto/:arquivo fotos novas (privadas até publicar)
     POST publicar                 um commit com catálogo + fotos
   ============================================================ */
import { lerCatalogo, gravarCatalogo, validarProduto, aplicarAlteracoes, ErroValidacao, PASTA_FOTOS, PODE_PUBLICAR, slug } from './catalogo.mjs';
import { senhaConfere, hashConfere, criarToken, lerToken, lerCookie, cookieSessao, cookieSaida } from './sessao.mjs';
import { criarSeguranca, conferirCodigo, novaChave, uriApp } from './seguranca.mjs';

const DATA_JS = 'assets/data.js';
const MAX_FOTO = 2_500_000; // bytes por arquivo
const VARIANTES = { jpg: '.jpg', '600.jpg': '-600.jpg', webp: '.webp', '600.webp': '-600.webp' };

const json = (status, data, extra = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra },
});

/** Confere a assinatura do arquivo (JPEG ou WebP). */
function ehImagem(buf) {
  if (buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8;
  const webp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return jpeg || webp;
}

export async function handleAdmin(req, { armazem, repositorio, senha, senhaHash = '', segredo, ip = '', limiteLogin = () => true, alerta = async () => {}, alertaConfigurado = false, resetar2fa = '', agora = Date.now, log = console }) {
  const url = new URL(req.url);
  const rota = url.pathname.replace(/^\/api\/admin\/?/, '');
  const metodo = req.method;
  const seguro = url.protocol === 'https:';
  // a senha pode vir pronta (ADMIN_PASSWORD) ou como hash (ADMIN_PASSWORD_HASH, preferível)
  const credencial = senhaHash || senha;
  const cfg = { senha: credencial, segredo };
  const senhaCerta = t => (senhaHash ? hashConfere(t, senhaHash) : senhaConfere(t, senha));

  if (!credencial) return json(503, { erro: 'config', mensagem: 'Defina ADMIN_PASSWORD_HASH (ou ADMIN_PASSWORD) no Netlify para usar o painel.' });

  // Mudanças só do próprio site (cookie SameSite=Strict + cabeçalho próprio + mesma origem)
  if (metodo !== 'GET') {
    const origem = req.headers.get('origin');
    if (req.headers.get('x-lr-admin') !== '1' || (origem && origem !== url.origin)) return json(403, { erro: 'proibido' });
  }

  const seg = criarSeguranca({ armazem, alerta, agora });
  // ADMIN_2FA_RESET=<data e hora ISO>: ignora a configuração feita antes disso (celular perdido)
  const ler2fa = async () => { const d = (await armazem.ler('2fa')) || {}; return resetar2fa && d.desde && d.desde < resetar2fa ? {} : d; };
  const entrar = async (passo, v) => {
    await seg.sucesso(ip, passo);
    return json(200, { ok: true }, { 'set-cookie': cookieSessao(criarToken(cfg, agora(), { v }), seguro) });
  };

  /* ---------- Login: senha + código do aplicativo (2FA) ---------- */
  if (rota === 'login' && metodo === 'POST') {
    const bloqueio = await seg.bloqueio(ip);
    if (bloqueio || !limiteLogin(ip)) return json(429, { erro: 'tentativas', mensagem: bloqueio || 'Muitas tentativas. Aguarde.' });
    let corpo = {}; try { corpo = await req.json(); } catch { /* corpo vazio */ }
    if (!senhaCerta(corpo.senha)) { await seg.falha(ip, 'senha errada'); return json(401, { erro: 'senha', mensagem: 'Senha ou código incorreto.' }); }
    const dois = await ler2fa(), estado = await seg.ler();
    if (!dois.ativo) {
      // primeiro acesso (ou 2FA reiniciado): sessão curta que só serve para configurar o aplicativo
      await seg.evento(ip, 'senha certa, configurando 2FA');
      return json(200, { ok: true, configurar2fa: true }, { 'set-cookie': cookieSessao(criarToken(cfg, agora(), { v: estado.versaoSessao, esc: 'config2fa' }), seguro, 600) });
    }
    if (!String(corpo.codigo || '').trim()) return json(401, { erro: 'codigo', pedirCodigo: true, mensagem: 'Digite o código de 6 dígitos do aplicativo.' });
    const passo = conferirCodigo(dois.chave, corpo.codigo, agora());
    if (passo == null || passo <= (estado.ultimoPasso || 0)) { await seg.falha(ip, passo == null ? 'código errado' : 'código já usado'); return json(401, { erro: 'codigo', pedirCodigo: true, mensagem: 'Senha ou código incorreto.' }); }
    return entrar(passo, estado.versaoSessao);
  }

  const sessao = lerToken(lerCookie(req), cfg, agora());
  const estadoSeg = sessao ? await seg.ler() : null;
  if (!sessao || sessao.v !== estadoSeg.versaoSessao) return json(401, { erro: 'sessao', mensagem: 'Entre com a senha do painel.' }, sessao ? { 'set-cookie': cookieSaida(seguro) } : {});

  /* ---------- Configuração do aplicativo (só com a sessão curta) ---------- */
  if (sessao.esc === 'config2fa') {
    if (rota === '2fa/iniciar' && metodo === 'POST') {
      const chave = novaChave();
      await armazem.gravar('2fa-pendente', { chave, em: agora() });
      return json(200, { ok: true, chave, uri: uriApp(chave) });
    }
    if (rota === '2fa/ativar' && metodo === 'POST') {
      let corpo = {}; try { corpo = await req.json(); } catch { /* vazio */ }
      const pend = await armazem.ler('2fa-pendente');
      const passo = pend && agora() - pend.em < 10 * 60_000 ? conferirCodigo(pend.chave, corpo.codigo, agora()) : null;
      if (passo == null) { await seg.falha(ip, 'código errado ao configurar 2FA'); return json(400, { erro: 'codigo', mensagem: 'Código não confere. Confira o horário do celular e tente o código novo.' }); }
      await armazem.gravar('2fa', { chave: pend.chave, ativo: true, desde: new Date(agora()).toISOString() });
      await armazem.apagar('2fa-pendente');
      await seg.evento(ip, '2FA ativado');
      return entrar(passo, estadoSeg.versaoSessao);
    }
    if (rota === 'sessao' && metodo === 'GET') return json(200, { ok: true, configurar2fa: true });
    return json(403, { erro: 'configurar2fa', mensagem: 'Configure a verificação em duas etapas primeiro.' });
  }

  if (rota === 'sair' && metodo === 'POST') return json(200, { ok: true }, { 'set-cookie': cookieSaida(seguro) });
  if (rota === 'sessao' && metodo === 'GET') return json(200, { ok: true, modo: repositorio.modo });
  if (rota === 'seguranca' && metodo === 'GET') {
    const d = await ler2fa();
    return json(200, { registro: estadoSeg.registro, doisFatores: !!d.ativo, desde: d.desde || null, alerta: !!alertaConfigurado });
  }
  if (rota === 'sair-todos' && metodo === 'POST') { await seg.novaVersaoSessao(ip); return json(200, { ok: true }, { 'set-cookie': cookieSaida(seguro) }); }

  const lerAlteracoes = async () => (await armazem.ler('alteracoes')) || {};
  const lerFotos = async () => (await armazem.ler('fotos')) || [];
  const fonteAtual = () => repositorio.lerTexto(DATA_JS);

  try {
    if (rota === 'catalogo' && metodo === 'GET') {
      const { products, collections } = lerCatalogo(await fonteAtual());
      return json(200, { publicados: products, colecoes: collections, alteracoes: await lerAlteracoes(), fotosNovas: await lerFotos(), modo: repositorio.modo });
    }

    if (rota === 'produto' && metodo === 'PUT') {
      const corpo = await req.json();
      const { products, collections } = lerCatalogo(await fonteAtual());
      const alteracoes = await lerAlteracoes();
      const idOriginal = corpo.idOriginal || null;
      const publicado = idOriginal && products.some(p => p.id === idOriginal);
      if (idOriginal && !publicado && !alteracoes[idOriginal]) return json(404, { erro: 'nao_encontrado' });
      // o endereço (id) de um produto já publicado não muda: links, Google e pedidos antigos apontam para ele
      const entrada = publicado ? { ...corpo.produto, id: idOriginal } : corpo.produto;
      const outros = [...products, ...Object.values(alteracoes).filter(a => a.produto).map(a => a.produto)]
        .filter(p => p.id !== idOriginal);
      const atual = publicado ? products.find(p => p.id === idOriginal) : alteracoes[idOriginal]?.produto;
      const produto = validarProduto({ code: atual?.code, ...entrada }, { colecoes: collections, produtos: outros });
      const pedida = corpo.acao === 'publicar' ? 'publicar' : 'rascunho';
      const aviso = pedida === 'publicar' && !PODE_PUBLICAR(produto.verificacao)
        ? 'Salvo como rascunho: com a verificação pendente, o produto não vai para a vitrine.' : null;
      if (idOriginal && !publicado) delete alteracoes[idOriginal]; // rascunho pode trocar de endereço
      alteracoes[produto.id] = { acao: aviso ? 'rascunho' : pedida, produto, idOriginal: publicado ? idOriginal : null, atualizadoEm: new Date(agora()).toISOString() };
      await armazem.gravar('alteracoes', alteracoes);
      return json(200, { ok: true, produto, aviso });
    }

    let m;
    if ((m = rota.match(/^produto\/([a-z0-9-]+)$/)) && metodo === 'DELETE') {
      const id = m[1];
      const { products } = lerCatalogo(await fonteAtual());
      const alteracoes = await lerAlteracoes();
      if (products.some(p => p.id === id)) alteracoes[id] = { acao: 'remover', produto: null, idOriginal: id, atualizadoEm: new Date(agora()).toISOString() };
      else if (alteracoes[id]) delete alteracoes[id];
      else return json(404, { erro: 'nao_encontrado' });
      await armazem.gravar('alteracoes', alteracoes);
      return json(200, { ok: true });
    }

    if ((m = rota.match(/^descartar\/([a-z0-9-]+)$/)) && metodo === 'POST') {
      const alteracoes = await lerAlteracoes();
      delete alteracoes[m[1]];
      await armazem.gravar('alteracoes', alteracoes);
      return json(200, { ok: true });
    }

    if (rota === 'foto' && metodo === 'POST') {
      const corpo = await req.json();
      const base = `${slug(corpo.nome) || 'foto'}-${agora().toString(36)}`;
      const arquivos = {};
      for (const [variante, sufixo] of Object.entries(VARIANTES)) {
        const buf = Buffer.from(String(corpo.variantes?.[variante] || ''), 'base64');
        if (!ehImagem(buf) || buf.length > MAX_FOTO) return json(400, { erro: 'foto', mensagem: `Arquivo de foto inválido (${variante}).` });
        arquivos[base + sufixo] = buf.toString('base64');
      }
      for (const [nome, b64] of Object.entries(arquivos)) await armazem.gravar(`foto:${nome}`, { base64: b64 });
      const fotos = await lerFotos(); fotos.push(base); await armazem.gravar('fotos', fotos);
      return json(200, { ok: true, caminho: `${PASTA_FOTOS}${base}.jpg` });
    }

    if ((m = rota.match(/^foto\/([a-z0-9-]+(?:-600)?\.(?:jpg|webp))$/)) && metodo === 'GET') {
      const f = await armazem.ler(`foto:${m[1]}`);
      if (!f) return json(404, { erro: 'nao_encontrado' });
      const buf = Buffer.from(f.base64, 'base64');
      const tipo = buf[0] === 0xff ? 'image/jpeg' : 'image/webp';
      return new Response(buf, { status: 200, headers: { 'content-type': tipo, 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' } });
    }

    if (rota === 'publicar' && metodo === 'POST') {
      const fonte = await fonteAtual();
      const { products } = lerCatalogo(fonte);
      const alteracoes = await lerAlteracoes();
      const { produtos, aplicadas, ignoradas } = aplicarAlteracoes(products, alteracoes);
      if (!aplicadas.length) return json(400, { erro: 'nada', mensagem: 'Nenhuma alteração pronta para publicar.', ignoradas });

      // fotos novas usadas pelos produtos que vão ao ar
      const fotosNovas = await lerFotos();
      const usadas = new Set(produtos.flatMap(p => p.images).map(i => i.slice(PASTA_FOTOS.length).replace(/\.jpg$/, '')));
      const enviar = fotosNovas.filter(b => usadas.has(b));
      const arquivos = [{ caminho: DATA_JS, texto: gravarCatalogo(fonte, produtos) }];
      for (const b of enviar) for (const sufixo of Object.values(VARIANTES)) {
        const f = await armazem.ler(`foto:${b}${sufixo}`);
        if (f) arquivos.push({ caminho: `${PASTA_FOTOS}${b}${sufixo}`, base64: f.base64 });
      }
      const resumo = aplicadas.map(a => `${a.acao} ${a.id}`).join(', ');
      const { commit } = await repositorio.publicar(arquivos, `Painel: ${resumo}`);

      // limpa o que foi publicado; rascunhos e pendentes continuam guardados
      for (const a of aplicadas) {
        const chave = Object.keys(alteracoes).find(k => k === a.id || alteracoes[k].produto?.id === a.id);
        if (chave) delete alteracoes[chave];
      }
      await armazem.gravar('alteracoes', alteracoes);
      for (const b of enviar) for (const sufixo of Object.values(VARIANTES)) await armazem.apagar(`foto:${b}${sufixo}`);
      await armazem.gravar('fotos', fotosNovas.filter(b => !enviar.includes(b)));
      return json(200, { ok: true, commit, aplicadas, ignoradas, fotos: enviar.length });
    }

    return json(404, { erro: 'rota' });
  } catch (e) {
    if (e instanceof ErroValidacao) return json(400, { erro: 'validacao', mensagem: e.message, erros: e.erros });
    if (e instanceof SyntaxError) return json(400, { erro: 'formato', mensagem: 'Formato inválido.' });
    log.error?.('admin', e);
    return json(500, { erro: 'interno', mensagem: 'Não foi possível concluir. Tente de novo.' });
  }
}

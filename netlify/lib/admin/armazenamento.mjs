/* ============================================================
   Painel /admin — onde ficam rascunhos e fotos ainda não publicadas
   e onde o catálogo publicado é lido/gravado.

   Armazém (rascunhos, fotos novas): privado, fora do site público.
     - Netlify Blobs em produção
     - pasta .admin-data/ no computador (npm run dev)
   Repositório (catálogo publicado): assets/data.js + fotos.
     - GitHub (um commit por publicação → o Netlify recompila o site)
     - disco local no computador
   ============================================================ */
import fs from 'node:fs/promises';
import path from 'node:path';

/* ---------- Armazém ---------- */

/** Armazém em memória (testes). */
export function armazemMemoria() {
  const m = new Map();
  return {
    async ler(chave) { return m.has(chave) ? structuredClone(m.get(chave)) : null; },
    async gravar(chave, valor) { m.set(chave, structuredClone(valor)); },
    async apagar(chave) { m.delete(chave); },
  };
}

/** Armazém em arquivos (desenvolvimento local). */
export function armazemArquivos(pasta) {
  const caminho = chave => path.join(pasta, chave.replace(/[^a-z0-9._-]/gi, '_') + '.json');
  return {
    async ler(chave) { try { return JSON.parse(await fs.readFile(caminho(chave), 'utf8')); } catch { return null; } },
    async gravar(chave, valor) { await fs.mkdir(pasta, { recursive: true }); await fs.writeFile(caminho(chave), JSON.stringify(valor)); },
    async apagar(chave) { await fs.rm(caminho(chave), { force: true }); },
  };
}

/** Netlify Blobs (produção). Carregado só quando roda no Netlify. */
export async function armazemNetlify(nome = 'lu-ricos-admin') {
  const { getStore } = await import('@netlify/blobs');
  const s = getStore({ name: nome, consistency: 'strong' });
  return {
    async ler(chave) { return (await s.get(chave, { type: 'json' })) ?? null; },
    async gravar(chave, valor) { await s.setJSON(chave, valor); },
    async apagar(chave) { await s.delete(chave); },
  };
}

/* ---------- Repositório ---------- */

/** Repositório no disco (desenvolvimento local): grava direto nos arquivos do projeto. */
export function repositorioLocal(raiz) {
  return {
    modo: 'local',
    async lerTexto(arquivo) { return fs.readFile(path.join(raiz, arquivo), 'utf8'); },
    async publicar(arquivos) {
      for (const a of arquivos) {
        const destino = path.join(raiz, a.caminho);
        if (!destino.startsWith(raiz + path.sep)) throw new Error('caminho inválido');
        await fs.mkdir(path.dirname(destino), { recursive: true });
        await fs.writeFile(destino, a.base64 != null ? Buffer.from(a.base64, 'base64') : a.texto);
      }
      return { commit: null };
    },
  };
}

/**
 * Repositório no GitHub. Publica todos os arquivos num único commit (API Git Data):
 * blobs → árvore → commit → avança a branch. O Netlify recompila ao ver o commit.
 * Precisa de GITHUB_TOKEN com permissão "Contents: read and write" só neste repositório.
 */
export function repositorioGitHub({ token, repo, branch = 'main', fetchFn = fetch }) {
  const api = async (rota, opcoes = {}) => {
    const r = await fetchFn(`https://api.github.com/repos/${repo}${rota}`, {
      ...opcoes,
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'lu-ricos-admin', ...(opcoes.body ? { 'content-type': 'application/json' } : {}) },
    });
    if (!r.ok) throw new Error(`GitHub ${r.status} em ${rota}`);
    return r.status === 204 ? null : r.json();
  };
  return {
    modo: 'github',
    async lerTexto(arquivo) {
      const d = await api(`/contents/${arquivo}?ref=${encodeURIComponent(branch)}`);
      return Buffer.from(d.content, 'base64').toString('utf8');
    },
    async publicar(arquivos, mensagem) {
      const ref = await api(`/git/ref/heads/${encodeURIComponent(branch)}`);
      const base = await api(`/git/commits/${ref.object.sha}`);
      const tree = [];
      for (const a of arquivos) {
        const blob = await api('/git/blobs', { method: 'POST', body: JSON.stringify(a.base64 != null ? { content: a.base64, encoding: 'base64' } : { content: a.texto, encoding: 'utf-8' }) });
        tree.push({ path: a.caminho, mode: '100644', type: 'blob', sha: blob.sha });
      }
      const arvore = await api('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree }) });
      const commit = await api('/git/commits', { method: 'POST', body: JSON.stringify({ message: mensagem, tree: arvore.sha, parents: [ref.object.sha] }) });
      await api(`/git/refs/heads/${encodeURIComponent(branch)}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
      return { commit: commit.sha };
    },
  };
}

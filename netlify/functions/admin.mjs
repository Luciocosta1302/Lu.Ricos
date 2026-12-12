/* ============================================================
   Netlify Function — /api/admin/* (painel administrativo)
   Variáveis de ambiente (Netlify → Site configuration → Environment variables):
     ADMIN_PASSWORD_HASH senha do painel em hash (gere com: npm run admin:senha), preferível
     ADMIN_PASSWORD  alternativa: a senha em texto (use uma ou outra)
     ADMIN_SECRET    texto aleatório longo para assinar a sessão (recomendado)
     GITHUB_TOKEN    token "fine-grained" só deste repositório, Contents: read and write
     GITHUB_REPO     dono/repositório (padrão: Luciocosta1302/Lu.Ricos)
     GITHUB_BRANCH   branch publicada pelo Netlify (padrão: main)
     ADMIN_ALERTA_URL aviso a cada entrada e bloqueio (ex.: https://ntfy.sh/<tópico-secreto>)
     ADMIN_2FA_RESET  só se perder o celular: data/hora ISO (ex.: 2026-12-03T15:00); o próximo
                      login pede para configurar o aplicativo de novo. Depois, apague a variável.
   ============================================================ */
import fs from 'node:fs/promises';
import path from 'node:path';
import { handleAdmin } from '../lib/admin/api.mjs';
import { armazemNetlify, repositorioGitHub } from '../lib/admin/armazenamento.mjs';
import { limitadorLogin } from '../lib/admin/sessao.mjs';
import { alertaHttp } from '../lib/admin/seguranca.mjs';

const limiteLogin = limitadorLogin();
const env = process.env;

/* Sem GITHUB_TOKEN o painel abre e salva rascunhos, mas não publica. */
const somenteLeitura = {
  modo: 'somente-leitura',
  async lerTexto(arquivo) {
    for (const p of [path.resolve(process.cwd(), arquivo), path.resolve(process.cwd(), '..', arquivo)]) {
      try { return await fs.readFile(p, 'utf8'); } catch { /* próximo */ }
    }
    throw new Error('catálogo indisponível');
  },
  async publicar() { throw new Error('Defina GITHUB_TOKEN no Netlify para publicar pelo painel.'); },
};

export default async (req, context) => handleAdmin(req, {
  armazem: await armazemNetlify(),
  repositorio: env.GITHUB_TOKEN
    ? repositorioGitHub({ token: env.GITHUB_TOKEN, repo: env.GITHUB_REPO || 'Luciocosta1302/Lu.Ricos', branch: env.GITHUB_BRANCH || 'main' })
    : somenteLeitura,
  senha: env.ADMIN_PASSWORD,
  senhaHash: env.ADMIN_PASSWORD_HASH || '',
  segredo: env.ADMIN_SECRET,
  ip: context?.ip || req.headers.get('x-nf-client-connection-ip') || '',
  limiteLogin, // limite rápido em memória; o bloqueio que vale fica no armazém
  alerta: alertaHttp(env.ADMIN_ALERTA_URL),
  alertaConfigurado: !!env.ADMIN_ALERTA_URL,
  resetar2fa: env.ADMIN_2FA_RESET || '',
});

export const config = { path: '/api/admin/*' };

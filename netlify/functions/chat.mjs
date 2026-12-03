/* ============================================================
   Netlify Function — POST /api/chat
   A chave da IA fica só aqui (variável de ambiente no Netlify).
   ============================================================ */
import { handleChat } from '../lib/http.mjs';
import { loadCatalog } from '../lib/catalog.mjs';
import { createPersistentRateLimiter } from '../lib/agent.mjs';
import { armazemNetlify } from '../lib/admin/armazenamento.mjs';
import { getProvider, classifyError } from '../lib/providers/index.mjs';

// limite por IP guardado no Netlify Blobs (não zera quando a função reinicia).
// O armazém é aberto na primeira chamada (o Netlify só fornece o acesso durante a requisição).
let armazem = null;
const armazemChat = {
  async ler(k) { armazem ??= await armazemNetlify('lu-ricos-chat'); return armazem.ler(k); },
  async gravar(k, v) { armazem ??= await armazemNetlify('lu-ricos-chat'); return armazem.gravar(k, v); },
};
const rateLimit = createPersistentRateLimiter(armazemChat);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

export default async (req, context) => handleChat(req, {
  ip: context?.ip || req.headers.get('x-nf-client-connection-ip') || '',
  provider: getProvider(process.env),
  loadCatalog,
  rateLimit,
  classifyError,
  allowedOrigins,
});

export const config = { path: '/api/chat' };

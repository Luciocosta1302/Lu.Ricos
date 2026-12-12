/* ============================================================
   Painel /admin — login por senha (ADMIN_PASSWORD) e sessão em
   cookie HttpOnly assinado (HMAC-SHA256). Sem banco de usuários:
   a loja tem um único administrador.
   ============================================================ */
import crypto from 'node:crypto';

export const COOKIE = 'lr_admin';
const DURACAO_MS = 12 * 60 * 60 * 1000; // 12 h

const b64 = s => Buffer.from(s).toString('base64url');
const chave = ({ segredo, senha }) => crypto.createHash('sha256').update(`${segredo || ''}|${senha}|lu.ricos-admin`).digest();
const assinar = (dados, cfg) => crypto.createHmac('sha256', chave(cfg)).update(dados).digest('base64url');

/** Compara a senha sem vazar tempo. */
export function senhaConfere(tentativa, senha) {
  if (!senha || typeof tentativa !== 'string') return false;
  const a = crypto.createHash('sha256').update(tentativa).digest(), b = crypto.createHash('sha256').update(senha).digest();
  return crypto.timingSafeEqual(a, b);
}

/* v: versão das sessões ("sair de todos os aparelhos" aumenta e derruba as antigas)
   esc: 'total' ou 'config2fa' (só pode configurar a verificação em duas etapas, vale 10 min) */
export function criarToken(cfg, agora = Date.now(), { v = 1, esc = 'total' } = {}) {
  const exp = agora + (esc === 'total' ? DURACAO_MS : 10 * 60_000);
  const dados = b64(JSON.stringify({ exp, v, esc }));
  return `${dados}.${assinar(dados, cfg)}`;
}

/** Devolve o conteúdo da sessão ({ exp, v, esc }) ou null. */
export function lerToken(token, cfg, agora = Date.now()) {
  if (!cfg.senha || typeof token !== 'string' || !token.includes('.')) return null;
  const [dados, ass] = token.split('.');
  const esperado = assinar(dados, cfg);
  if (!ass || ass.length !== esperado.length || !crypto.timingSafeEqual(Buffer.from(ass), Buffer.from(esperado))) return null;
  try { const t = JSON.parse(Buffer.from(dados, 'base64url').toString()); return t.exp > agora ? { v: 1, esc: 'total', ...t } : null; } catch { return null; }
}
export const tokenValido = (token, cfg, agora) => !!lerToken(token, cfg, agora);

export function lerCookie(req, nome = COOKIE) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${nome}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export const cookieSessao = (token, seguro, maxAgeS = DURACAO_MS / 1000) =>
  `${COOKIE}=${encodeURIComponent(token)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAgeS}${seguro ? '; Secure' : ''}`;
export const cookieSaida = seguro => `${COOKIE}=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0${seguro ? '; Secure' : ''}`;

/** Limita tentativas de login por IP (10 a cada 15 min). */
export function limitadorLogin({ max = 10, janelaMs = 15 * 60 * 1000 } = {}) {
  const t = new Map();
  return (ip, agora = Date.now()) => {
    const l = (t.get(ip) || []).filter(x => agora - x < janelaMs);
    if (l.length >= max) { t.set(ip, l); return false; }
    l.push(agora); t.set(ip, l); return true;
  };
}

/* ---------- Senha guardada como hash (ADMIN_PASSWORD_HASH) ----------
   Formato: scrypt$<sal base64url>$<hash base64url>. Gere com: npm run admin:senha
   Assim nem quem vê as variáveis do Netlify enxerga a senha. */
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 };
export function gerarHash(senha, sal = crypto.randomBytes(16)) {
  const h = crypto.scryptSync(String(senha), sal, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return `scrypt$${sal.toString('base64url')}$${h.toString('base64url')}`;
}
export function hashConfere(tentativa, hash) {
  const [tipo, sal, esperado] = String(hash || '').split('$');
  if (tipo !== 'scrypt' || !sal || !esperado || typeof tentativa !== 'string') return false;
  const h = crypto.scryptSync(tentativa, Buffer.from(sal, 'base64url'), SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  const e = Buffer.from(esperado, 'base64url');
  return e.length === h.length && crypto.timingSafeEqual(h, e);
}

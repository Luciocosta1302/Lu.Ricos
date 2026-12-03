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

export function criarToken(cfg, agora = Date.now()) {
  const dados = b64(JSON.stringify({ exp: agora + DURACAO_MS }));
  return `${dados}.${assinar(dados, cfg)}`;
}

export function tokenValido(token, cfg, agora = Date.now()) {
  if (!cfg.senha || typeof token !== 'string' || !token.includes('.')) return false;
  const [dados, ass] = token.split('.');
  const esperado = assinar(dados, cfg);
  if (ass.length !== esperado.length || !crypto.timingSafeEqual(Buffer.from(ass), Buffer.from(esperado))) return false;
  try { return JSON.parse(Buffer.from(dados, 'base64url').toString()).exp > agora; } catch { return false; }
}

export function lerCookie(req, nome = COOKIE) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${nome}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export const cookieSessao = (token, seguro) =>
  `${COOKIE}=${encodeURIComponent(token)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${DURACAO_MS / 1000}${seguro ? '; Secure' : ''}`;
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

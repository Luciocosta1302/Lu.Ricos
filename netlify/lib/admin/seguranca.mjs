/* ============================================================
   Painel /admin — segunda etapa de login e proteção contra
   tentativas, guardados no armazém (sobrevivem ao reinício da função).

   2FA (TOTP, RFC 6238): código de 6 dígitos do Google Authenticator,
   Microsoft Authenticator, 1Password etc. A chave é criada no próprio
   painel no primeiro acesso e fica só no armazém privado.
   Bloqueio: 5 erros seguidos no mesmo IP → 30 min; 20 erros em 1 h
   no total → painel trancado por 1 h (protege contra vários IPs).
   Registro: últimos 30 acessos e tentativas, com alerta opcional
   (ADMIN_ALERTA_URL, ex.: https://ntfy.sh/<tópico-secreto>).
   ============================================================ */
import crypto from 'node:crypto';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const PASSO = 30; // segundos por código

export function base32(buf) {
  let bits = 0, valor = 0, out = '';
  for (const b of buf) { valor = (valor << 8) | b; bits += 8; while (bits >= 5) { out += B32[(valor >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(valor << (5 - bits)) & 31];
  return out;
}
export function deBase32(txt) {
  const s = String(txt).toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, valor = 0; const out = [];
  for (const c of s) { valor = (valor << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((valor >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
}

export const novaChave = () => base32(crypto.randomBytes(20));

/** Código TOTP de um passo de tempo (SHA-1, 6 dígitos). */
export function codigo(chave, passo) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(passo));
  const h = crypto.createHmac('sha1', deBase32(chave)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

/** Confere o código aceitando 30 s de diferença no relógio. Devolve o passo usado ou null. */
export function conferirCodigo(chave, tentativa, agoraMs) {
  const t = String(tentativa || '').replace(/\D/g, '');
  if (!chave || t.length !== 6) return null;
  const atual = Math.floor(agoraMs / 1000 / PASSO);
  for (const d of [0, -1, 1]) {
    const esperado = codigo(chave, atual + d);
    if (crypto.timingSafeEqual(Buffer.from(esperado), Buffer.from(t))) return atual + d;
  }
  return null;
}

export const uriApp = (chave, conta = 'painel') =>
  `otpauth://totp/${encodeURIComponent('LU.RICOS')}:${encodeURIComponent(conta)}?secret=${chave}&issuer=${encodeURIComponent('LU.RICOS')}&algorithm=SHA1&digits=6&period=${PASSO}`;

/* ---------- Bloqueio e registro (no armazém) ---------- */
const POR_IP = { max: 5, bloqueioMs: 30 * 60_000 };
const GERAL = { max: 20, janelaMs: 60 * 60_000, bloqueioMs: 60 * 60_000 };

export function criarSeguranca({ armazem, alerta = async () => {}, agora = Date.now }) {
  const ler = async () => (await armazem.ler('seguranca')) || { ips: {}, erros: [], trancadoAte: 0, registro: [], versaoSessao: 1, ultimoPasso: 0 };
  const gravar = s => armazem.gravar('seguranca', s);
  const registrar = (s, evento, ip, extra = '') => { s.registro.unshift({ em: new Date(agora()).toISOString(), evento, ip, extra }); s.registro = s.registro.slice(0, 30); };

  return {
    ler,
    /** Pode tentar entrar? Devolve null ou a mensagem de bloqueio. */
    async bloqueio(ip) {
      const s = await ler(), t = agora();
      if (s.trancadoAte > t) return `Painel trancado por excesso de tentativas. Tente depois das ${new Date(s.trancadoAte).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' })}.`;
      const i = s.ips[ip];
      if (i && i.ate > t) return 'Muitas tentativas erradas deste aparelho. Aguarde 30 minutos.';
      return null;
    },
    async falha(ip, motivo) {
      const s = await ler(), t = agora();
      const i = s.ips[ip] = s.ips[ip] || { falhas: 0, ate: 0 };
      i.falhas += 1;
      s.erros = s.erros.filter(x => t - x < GERAL.janelaMs); s.erros.push(t);
      let extra = motivo;
      if (i.falhas >= POR_IP.max) { i.ate = t + POR_IP.bloqueioMs; i.falhas = 0; extra += ' · IP bloqueado 30 min'; }
      if (s.erros.length >= GERAL.max) { s.trancadoAte = t + GERAL.bloqueioMs; s.erros = []; extra += ' · painel trancado 1 h'; }
      // limpa IPs antigos para o registro não crescer sem fim
      for (const [k, v] of Object.entries(s.ips)) if (v.ate < t && v.falhas === 0) delete s.ips[k];
      registrar(s, 'falha', ip, extra);
      await gravar(s);
      if (/bloqueado|trancado/.test(extra)) await alerta(`LU.RICOS painel: tentativas erradas (${extra}). IP ${ip}.`).catch(() => {});
    },
    async sucesso(ip, passo) {
      const s = await ler();
      delete s.ips[ip];
      if (passo != null) s.ultimoPasso = passo;
      registrar(s, 'entrada', ip);
      await gravar(s);
      await alerta(`LU.RICOS painel: entrada às ${new Date(agora()).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}, IP ${ip}. Se não foi você, troque a senha.`).catch(() => {});
    },
    async evento(ip, evento) { const s = await ler(); registrar(s, evento, ip); await gravar(s); },
    /** "Sair de todos os aparelhos": invalida todas as sessões. */
    async novaVersaoSessao(ip) { const s = await ler(); s.versaoSessao = (s.versaoSessao || 1) + 1; registrar(s, 'saiu de todos', ip); await gravar(s); return s.versaoSessao; },
  };
}

/** Alerta por HTTP (ntfy.sh, webhook…). Sem URL, não faz nada. */
export const alertaHttp = (url, fetchFn = fetch) => async texto => {
  if (!url) return;
  await fetchFn(url, { method: 'POST', body: texto, headers: { 'content-type': 'text/plain; charset=utf-8', title: 'LU.RICOS painel' }, signal: AbortSignal.timeout(4000) });
};

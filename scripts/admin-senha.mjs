/* Gera o ADMIN_PASSWORD_HASH do painel. Uso: npm run admin:senha
   Digite a senha (não aparece na tela); copie a linha que começa com scrypt$ para a variável
   ADMIN_PASSWORD_HASH no Netlify e apague ADMIN_PASSWORD, se existir. */
import readline from 'node:readline';
import { gerarHash } from '../netlify/lib/admin/sessao.mjs';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let silencio = false;
rl._writeToOutput = s => { if (!silencio) rl.output.write(s); };
rl.question('Senha do painel (mínimo 12 caracteres): ', senha => {
  silencio = false; rl.close(); console.log();
  if (senha.length < 12) { console.error('Use pelo menos 12 caracteres.'); process.exit(1); }
  console.log(`\nADMIN_PASSWORD_HASH=${gerarHash(senha)}\n`);
});
silencio = true;

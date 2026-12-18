// Ajustes do painel aplicados por cima do catálogo (assets/data.js e netlify/lib/catalog.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { parseCatalog, buscarAjustes } from '../netlify/lib/catalog.mjs';

const fonte = readFileSync(new URL('../assets/data.js', import.meta.url), 'utf8');
const carregar = () => { const ctx = {}; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(fonte, ctx); return ctx.LR; };

test('aplica preço, estoque, status e textos válidos', () => {
  const LR = carregar(), p = LR.products[0];
  LR.aplicarAjustes([{ produto_id: p.id, dados: { price: 123.45, stock: 0, status: 'esgotado', name: 'Novo nome', desc: 'Outra descrição', badge: 'Novidade', para: 'ela' } }]);
  assert.equal(p.price, 123.45); assert.equal(p.stock, 0); assert.equal(p.status, 'esgotado');
  assert.equal(p.name, 'Novo nome'); assert.equal(p.desc, 'Outra descrição'); assert.equal(p.badge, 'Novidade'); assert.equal(LR.genero(p), 'Feminino');
});

test('ignora valores inválidos, campos fora da lista e produtos inexistentes', () => {
  const LR = carregar(), p = LR.products[0], antes = { price: p.price, stock: p.stock, status: p.status, code: p.code };
  LR.aplicarAjustes([
    { produto_id: p.id, dados: { price: -1, stock: 1.5, status: 'sumido', code: 'XX', images: [] } },
    { produto_id: 'nao-existe', dados: { price: 10 } }, null, { produto_id: p.id },
  ]);
  assert.deepEqual({ price: p.price, stock: p.stock, status: p.status, code: p.code }, antes);
});

test('ajuste apagado no painel volta ao valor original do data.js', () => {
  const LR = carregar(), p = LR.products[1], original = p.price;
  LR.aplicarAjustes([{ produto_id: p.id, dados: { price: 1 } }]); assert.equal(p.price, 1);
  LR.aplicarAjustes([]); assert.equal(p.price, original);
});

test('catálogo do assistente usa os ajustes e segue sem eles se o banco falhar', async () => {
  const id = carregar().products[0].id;
  assert.equal(parseCatalog(fonte, [{ produto_id: id, dados: { price: 50 } }]).products[0].price, 50);
  const A = carregar().AJUSTES;
  assert.deepEqual(await buscarAjustes(A, async () => { throw new Error('fora do ar'); }), []);
  assert.deepEqual(await buscarAjustes(A, async () => ({ ok: false, json: async () => [] })), []);
  const linhas = [{ produto_id: id, dados: { stock: 3 } }];
  assert.deepEqual(await buscarAjustes(A, async (url, o) => { assert.equal(o.headers.apikey, A.chave); return { ok: true, json: async () => linhas }; }), linhas);
});

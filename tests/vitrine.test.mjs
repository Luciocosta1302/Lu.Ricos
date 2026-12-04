// Busca e filtros da vitrine (assets/data.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../assets/data.js', import.meta.url), 'utf8'), ctx);
const LR = ctx.LR;
const ids = l => [...l].map(p => p.id); // cópia local: listas do vm vêm de outro "realm"
const fake = [
  { id: 'a', name: 'Riviera', brand: 'Technos', code: 'LR-01', category: 'Aço', price: 799.99, colors: ['Azul'], desc: 'Mostrador azul', collection: 'x' },
  { id: 'b', name: 'Mini Belle Gold', brand: 'Saint Germain', code: 'LR-10', category: 'Metal', price: 299.9, colors: ['Dourado'], para: 'ela', collection: 'y' },
  { id: 'c', name: 'Romano', brand: 'Pablo Raez', code: 'LR-05', category: 'Couro', price: 129.99, colors: ['Branco'], para: 'ele', collection: 'y' },
];

test('busca ignora acento e maiúsculas e exige todas as palavras', () => {
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'RIVIERA' })), ['a']);
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'relógio couro' })), ['c']);
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'saint gold' })), ['b']);
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'saint azul' })), []);
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'lr-05' })), ['c']);
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'dourados' })), ['b']);
  assert.equal(LR.filtrar(fake, { q: '   ' }).length, 3);
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'dour' })), ['b']);
});

test('busca casa pelo começo das palavras, não no meio', () => {
  const p = [{ id: 'r', name: 'Romano', brand: 'Pablo Raez', code: 'LR-05', category: 'Couro', price: 129.99, colors: [], desc: 'Bom para ocasiões formais.' }];
  assert.deepEqual(ids(LR.filtrar(p, { q: 'casio' })), []);
  assert.deepEqual(ids(LR.filtrar(p, { q: 'ocasioes' })), ['r']);
});

test('público: sem "para" conta como masculino', () => {
  assert.deepEqual(ids(LR.filtrar(fake, { para: 'ela' })), ['b']);
  assert.deepEqual(ids(LR.filtrar(fake, { para: 'ele' })), ['a', 'c']);
  assert.deepEqual(ids(LR.filtrar(fake, { q: 'feminino' })), ['b']);
});

test('faixas de preço cobrem os limites sem sobrepor', () => {
  assert.equal(LR.faixaPreco({ price: 150 }).k, 'ate-150');
  assert.equal(LR.faixaPreco({ price: 150.01 }).k, '150-250');
  assert.equal(LR.faixaPreco({ price: 400 }).k, '250-400');
  assert.equal(LR.faixaPreco({ price: 799.99 }).k, 'acima-400');
  assert.deepEqual(ids(LR.filtrar(fake, { preco: '250-400' })), ['b']);
});

test('filtros se somam', () => {
  assert.deepEqual(ids(LR.filtrar(fake, { marca: 'Pablo Raez', cat: 'Couro', para: 'ele', col: 'y' })), ['c']);
  assert.deepEqual(ids(LR.filtrar(fake, { marca: 'Technos', para: 'ela' })), []);
  assert.equal(LR.filtrar(fake, { cat: 'todos' }).length, 3);
});

test('catálogo real: todo relógio cai numa faixa de preço e o Casio aparece em feminino', () => {
  for (const p of LR.products) assert.ok(LR.PRECOS.includes(LR.faixaPreco(p)), p.id);
  assert.deepEqual(ids(LR.filtrar(LR.products, { q: 'casio' })), ['casio-digital-prateado']);
  assert.ok(ids(LR.filtrar(LR.products, { para: 'ela', q: 'casio' })).includes('casio-digital-prateado'));
});

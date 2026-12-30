'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { auditar, consolidar, auditarComIa, amostraParaConferir } = require('./auditoria');
const { conferir, kappa } = require('./leitura-ia');
const casos = require('./reunioes-exemplo.json');

const base = {
  id: 'C-01', realizadaEm: '2026-01-10T10:00:00Z', registradaEm: '2026-01-10T12:00:00Z', qualificadaNoCrm: true,
  evidencia: { link: 'gravacao-01', segmento: 'software', funcionarios: 120, temInteresse: true },
};

test('registro coerente com a evidência é conforme', () => {
  assert.strictEqual(auditar(base).status, 'conforme');
});

test('sem evidência não se julga a qualificação', () => {
  assert.strictEqual(auditar({ ...base, evidencia: null }).status, 'sem evidência');
});

test('aponta oportunidade possivelmente perdida', () => {
  assert.deepStrictEqual(auditar({ ...base, qualificadaNoCrm: false }).achados, ['possível oportunidade perdida']);
});

test('aponta atraso e qualificação fora do perfil', () => {
  const r = auditar({ ...base, registradaEm: '2026-01-13T10:00:00Z', evidencia: { ...base.evidencia, funcionarios: 5 } });
  assert.deepStrictEqual(r.achados, ['registro fora do prazo', 'qualificada fora do perfil ideal']);
});

test('consolida motivos para priorizar a causa', () => {
  const r = consolidar([base, { ...base, qualificadaNoCrm: false }]);
  assert.strictEqual(r.total, 2);
  assert.strictEqual(r.pareto[0][0], 'possível oportunidade perdida');
});

const NOTA = 'Empresa de software com 120 funcionários. Pediu proposta.';
const campo = (valor, trecho) => ({ valor, trecho });
const boa = { segmento: campo('software', 'Empresa de software'), funcionarios: campo(120, '120 funcionários'), temInteresse: campo(true, 'Pediu proposta') };

test('IA: aceita campo com prova e recusa número que não está no trecho', () => {
  assert.deepStrictEqual(conferir(boa, NOTA).pendencias, []);
  assert.deepStrictEqual(conferir({ ...boa, funcionarios: campo(300, '120 funcionários') }, NOTA).pendencias, ['funcionarios: valor não bate com o trecho']);
  assert.deepStrictEqual(conferir({ ...boa, segmento: campo('varejo', 'loja de varejo') }, NOTA).pendencias, ['segmento: trecho não encontrado']);
  assert.strictEqual(conferir('texto solto', NOTA).evidencia, null);
});

test('leitura incompleta fica pendente, não reprova a reunião', () => {
  const r = auditarComIa({ ...base, anotacao: NOTA, link: 'x' }, { ...boa, funcionarios: campo(null, '') });
  assert.strictEqual(r.status, 'revisar leitura');
});

test('kappa: concordar sempre vale 1 e chutar a maioria vale 0', () => {
  assert.strictEqual(kappa(['a', 'b', 'a'], ['a', 'b', 'a']), 1);
  const real = [...Array(9).fill('sim'), 'não'];
  assert.ok(Math.abs(kappa(real, Array(10).fill('sim'))) < 1e-9);
});

test('amostra leva todas as divergentes e parte das conformes', () => {
  const r = [{ id: '1', status: 'divergente' }, ...Array.from({ length: 10 }, (_, i) => ({ id: `c${i}`, status: 'conforme' }))];
  const a = amostraParaConferir(r, 0.2);
  assert.ok(a.includes('1'));
  assert.strictEqual(a.length, 3);
});

test('exemplos publicados: o único desacordo com a pessoa é o elogio lido como interesse', () => {
  const ruins = casos.filter((c) => auditarComIa(c, c.respostaIa).status !== c.humano).map((c) => c.id);
  assert.deepStrictEqual(ruins, ['C07']);
});

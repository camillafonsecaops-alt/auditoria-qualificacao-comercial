'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { auditar, consolidar } = require('./auditoria');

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

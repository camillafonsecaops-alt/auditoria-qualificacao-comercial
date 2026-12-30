'use strict';
const { mkdirSync, writeFileSync } = require('node:fs');
const { barras } = require('./grafico');
const { auditarComIa, amostraParaConferir } = require('./auditoria');
const { kappa } = require('./leitura-ia');
const casos = require('./reunioes-exemplo.json');

const lidos = casos.map((c) => ({ ...auditarComIa(c, c.respostaIa), humano: c.humano }));
console.table(lidos.map((r) => ({ id: r.id, sistema: r.status, pessoa: r.humano, achados: r.achados.join('; ') })));
const iguais = lidos.filter((r) => r.status === r.humano).length;
console.log(`Concordância: ${iguais} de ${lidos.length}. Kappa: ${kappa(lidos.map((r) => r.status), lidos.map((r) => r.humano)).toFixed(2)}`);
console.log('Para conferência humana:', amostraParaConferir(lidos).join(', '));

const motivos = {};
for (const r of lidos.filter((x) => x.status === 'divergente')) for (const a of r.achados) motivos[a] = (motivos[a] || 0) + 1;
console.table(motivos);
const pareto = Object.entries(motivos).sort((a, b) => b[1] - a[1]);
mkdirSync('imagens', { recursive: true });
writeFileSync('imagens/pareto.svg', barras({
  titulo: 'Qualificar fora do perfil é o erro mais frequente', apoio: 'Achados nas reuniões divergentes, em número de reuniões. Dados fictícios.',
  legenda: [['vermelho', 'Primeira causa a tratar'], ['cinza', 'Demais']],
  itens: pareto.map(([nome, n], i) => ({ nome: { 'qualificada fora do perfil ideal': 'Fora do perfil ideal', 'possível oportunidade perdida': 'Oportunidade perdida', 'qualificada sem interesse demonstrado': 'Sem interesse', 'registro fora do prazo': 'Registro atrasado' }[nome] || nome, valor: n, rotulo: String(n), cor: i ? 'cinza' : 'vermelho' })),
}));

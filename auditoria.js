'use strict';
const { conferir } = require('./leitura-ia');

// Confronta o que foi registrado no CRM com o que a evidência da reunião mostra.
const PERFIL_IDEAL = { segmentos: ['software', 'varejo', 'servicos'], minFuncionarios: 50 };
const SLA_REGISTRO_HORAS = 24;

const horas = (a, b) => (new Date(b) - new Date(a)) / 36e5;

function auditar(chamada, perfil = PERFIL_IDEAL) {
  const achados = [];
  const e = chamada.evidencia;

  if (!e || !e.link) {
    return { id: chamada.id, status: 'sem evidência', achados: ['reunião sem gravação ou anotação'] };
  }
  if (!chamada.registradaEm) achados.push('não registrada no CRM');
  else if (horas(chamada.realizadaEm, chamada.registradaEm) > SLA_REGISTRO_HORAS) achados.push('registro fora do prazo');

  const noPerfil = perfil.segmentos.includes(e.segmento) && e.funcionarios >= perfil.minFuncionarios;
  if (chamada.qualificadaNoCrm && !noPerfil) achados.push('qualificada fora do perfil ideal');
  if (!chamada.qualificadaNoCrm && noPerfil && e.temInteresse) achados.push('possível oportunidade perdida');
  if (chamada.qualificadaNoCrm && !e.temInteresse) achados.push('qualificada sem interesse demonstrado');

  return { id: chamada.id, status: achados.length ? 'divergente' : 'conforme', achados };
}

function consolidar(chamadas) {
  const resultados = chamadas.map((c) => auditar(c));
  const motivos = {};
  const status = {};
  for (const r of resultados) {
    status[r.status] = (status[r.status] || 0) + 1;
    for (const a of r.achados) motivos[a] = (motivos[a] || 0) + 1;
  }
  return { total: resultados.length, status, pareto: Object.entries(motivos).sort((a, b) => b[1] - a[1]), resultados };
}

// Leitura por IA incompleta não vira julgamento: a reunião fica pendente até alguém completar.
function auditarComIa(chamada, resposta) {
  const { evidencia, pendencias } = conferir(resposta, chamada.anotacao);
  if (!evidencia || pendencias.length) return { id: chamada.id, status: 'revisar leitura', achados: pendencias };
  return auditar({ ...chamada, evidencia: { ...evidencia, link: chamada.link } });
}

// Quem uma pessoa confere: tudo que divergiu e uma parte do que passou.
// Olhar só as divergências esconderia o erro mais caro, que é aprovar o que estava errado.
function amostraParaConferir(resultados, parcela = 0.2) {
  const obrigatorios = resultados.filter((r) => r.status !== 'conforme');
  const conformes = resultados.filter((r) => r.status === 'conforme').sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const passo = Math.max(1, Math.round(1 / parcela));
  return [...obrigatorios, ...conformes.filter((_, i) => i % passo === 0)].map((r) => r.id);
}

module.exports = { auditar, consolidar, auditarComIa, amostraParaConferir };

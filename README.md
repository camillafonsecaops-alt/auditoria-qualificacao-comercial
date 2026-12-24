# Auditoria de qualificação comercial

> Reconstrução com dados fictícios de um tipo de auditoria que já estruturei. Critérios, prazos e perfis são exemplos inventados. Código de demonstração escrito com apoio de IA.

## Problema

O CRM diz que a reunião foi qualificada. Ninguém confere se a conversa sustenta isso, nem se boas oportunidades foram descartadas.

## Solução

Cada reunião é comparada com a evidência em três frentes: **registro** (existe e no prazo), **perfil ideal** e **interesse demonstrado**.

```mermaid
flowchart LR
  A[Registro no CRM] --> C{Comparação}
  B[Evidência da reunião] --> C
  C --> D[Conforme]
  C --> E[Divergente]
  C --> F[Sem evidência]
  E --> G[Pareto de motivos]
  G --> H[Treinamento, ajuste de regra ou automação]
```

## Decisões de desenho

- **Sem evidência não vira conforme nem reprovado.** É um status próprio, porque pede outra ação.
- **Os dois erros contam.** Qualificar o que não devia custa tempo de vendas; descartar o que devia custa receita.
- **Saída em Pareto.** A auditoria existe para corrigir a causa mais frequente.

## Onde a IA entra

Um modelo de linguagem pode ler a transcrição e preencher os campos da evidência (segmento, porte, interesse), citando o trecho. A regra continua em código e a pessoa revisa as divergências.

## Executar

```bash
node --test auditoria.test.js
```

## Limites

Esta demonstração recebe a evidência já estruturada. A extração por IA não está implementada aqui.

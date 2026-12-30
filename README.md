# Auditoria de qualificação: a IA lê, a regra decide, a pessoa confere

> Reconstrução com dados fictícios de um tipo de auditoria que já estruturei. Critérios, prazos e perfis são exemplos inventados. Código escrito com apoio de IA.

## Em um minuto

O CRM diz que a reunião foi qualificada. Quase ninguém confere, porque ouvir gravação toma tempo. Aqui a IA lê a anotação e preenche a evidência, uma regra explícita julga, e a pessoa só olha o que importa.

Dois erros custam caro e a auditoria procura os dois:

- **Qualificar quem não devia** ocupa a agenda de vendas.
- **Descartar quem devia** joga receita fora sem ninguém perceber.

![Pareto dos motivos](imagens/pareto.svg)

```mermaid
flowchart LR
  A[Anotação da reunião] --> B[IA preenche segmento, porte e interesse, com trecho]
  B --> C{Cada campo tem prova?}
  C -- Não --> R[Revisar leitura]
  C -- Sim --> D[Regra compara com o CRM]
  D --> E[Conforme]
  D --> F[Divergente, com motivo]
  R & F --> P[Pessoa confere tudo]
  E --> Q[Pessoa confere uma parte]
```

## O que torna a leitura confiável

| Risco da IA | Tratamento |
|---|---|
| Inventar um trecho | O trecho precisa existir na anotação |
| Copiar um trecho real e errar o número | O número precisa estar escrito dentro do trecho |
| Deduzir o que não foi dito | "Não sei" é resposta válida e vai para revisão |
| Obedecer a uma frase escrita na anotação | O texto é tratado como dado, e só passam valores da lista |

A IA nunca decide se a reunião foi bem qualificada. Ela preenche três campos. A regra de negócio fica em código, onde qualquer pessoa consegue ler e contestar.

## Como sei se está funcionando

Uso o **kappa**, que mede a concordância com a pessoa descontando o acaso. Se 90% das reuniões são boas, dizer sempre "boa" acerta 90% e tem kappa zero.

No exemplo, o sistema concorda com a pessoa em 9 de 10 casos, kappa 0,82. As respostas da IA são simuladas, então isso exercita a conferência e **não mede nenhum modelo**.

O caso em que erra é o mais útil. Na reunião C07 o cliente "gostou muito da apresentação", e isso foi lido como interesse. O trecho existe, a conferência passa e a reunião sai como conforme. Duas consequências práticas:

1. A instrução passou a dizer que elogio não é interesse. Interesse é pedir um próximo passo.
2. **Conferir só as divergências nunca acharia esse erro.** Por isso uma parte das conformes também é lida. No primeiro mês, todas. Depois, 20%.

## Como implantar

| Fase | O que acontece | Critério para avançar |
|---|---|---|
| 1. Combinar | Vendas e pré-vendas definem perfil ideal, prazo e o que é interesse | Regra escrita e aceita pelos dois lados |
| 2. Medir pessoas | Duas pessoas auditam as mesmas 30 reuniões | Kappa entre elas de 0,7 ou mais. Abaixo disso, o problema é a regra |
| 3. Medir a IA | Ela lê as mesmas 30 | Kappa parecido com o das pessoas |
| 4. Rodar | Rotina semanal com amostra | Uma causa tratada por ciclo |

A fase 2 costuma ser pulada. Se duas pessoas não concordam, nenhuma IA vai acertar.

## Executar

```bash
npm run relatorio   # auditoria dos exemplos, concordância e gráfico
npm test            # 10 testes
```

Node.js 20 ou mais novo, sem dependências. A instrução enviada ao modelo está em [`leitura-ia.js`](leitura-ia.js).

## Limites

- Com 10 ou 30 reuniões, o kappa oscila bastante. Os cortes desta página são ponto de partida e pedem nova medição com mais casos.
- A chamada ao modelo não está incluída. O repositório traz a instrução, a conferência e a medição.
- A auditoria vale o que vale a anotação. Reunião sem registro continua sendo "sem evidência".
- Serve para melhorar processo e treinamento. Não deve virar punição individual, porque as pessoas passariam a escrever para o auditor.

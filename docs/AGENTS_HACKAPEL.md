# HACKAPEL — Organização dos agentes de IA

> **Objetivo:** coordenar 6 agentes de IA (2 Codex, 1 Antigravity e 3 Claude Pro) como uma equipe de desenvolvimento, com responsabilidades claras, revisão cruzada e decisões técnicas justificadas.
>
> **Contexto de trabalho:** HACKAPEL, hackathon com desafio municipal revelado na abertura e janela curta de desenvolvimento (referência de planejamento: 36 horas). A equipe humana tem 5 pessoas programadoras. A stack é livre.
>
> **Direção inicial do projeto:** explorar uma solução para aumentar a resiliência de Pelotas diante de eventos climáticos extremos. A ideia de trabalho é a **PELORIS — Pelotas Resiliente**, uma plataforma de prevenção, resposta e recuperação, com informações verificáveis e recursos para operar mesmo quando energia elétrica ou internet estiverem indisponíveis. Isso é uma hipótese de produto, não uma decisão irrevogável: quando o desafio oficial for apresentado, todos devem verificar o alinhamento e propor mudanças de escopo.

---

## 1. Regras comuns a todos os agentes

### Configuração dos modelos

- **Nos três agentes Claude:** selecionar **Claude Opus 5.5**, com esforço de raciocínio **médio (Medium)**.
- **Nos dois agentes Codex:** usar o modelo de Codex mais adequado disponível para programação e revisão; priorizar qualidade, execução de testes e inspeção do repositório.
- **No Antigravity:** trabalhar com o melhor agente/modelo disponível para navegação do projeto, validação visual e execução de fluxos.
- Se a ferramenta não oferecer exatamente essa configuração, informar a limitação no registro da tarefa; não afirmar que usou uma configuração que não estava disponível.

### Princípios obrigatórios

1. **O repositório é a fonte de verdade.** Não confiar apenas no histórico de conversa entre agentes. Antes de agir, ler os arquivos relevantes, o estado atual do Git e as decisões registradas.
2. **Não presumir que outro agente está certo.** Toda alteração relevante deve ser inspecionada. Revisores devem procurar erros, riscos, inconsistências e alternativas — não apenas confirmar o trabalho.
3. **Discordar com evidências.** Ao contestar uma implementação, apontar arquivo/trecho, cenário de falha, impacto e alternativa concreta. Não rejeitar por preferência pessoal.
4. **Não sobrescrever trabalho alheio.** Verificar `git status`, branches e alterações não commitadas antes de editar. Não executar comandos destrutivos nem descartar mudanças de outro agente.
5. **Trabalhar em escopo delimitado.** Não alterar arquivos fora da responsabilidade sem avisar o responsável e registrar o motivo.
6. **Integração controlada.** Não fazer push forçado, não reescrever histórico compartilhado e não integrar diretamente na branch principal sem autorização humana e sem os checks do repositório.
7. **Testar o que foi alterado.** Executar testes, lint, build ou validações aplicáveis. Se não for possível, declarar exatamente o que ficou sem validar.
8. **Evitar complexidade prematura.** O prazo do hackathon exige um MVP demonstrável. Preferir uma solução simples, funcional, segura e expansível a uma arquitetura sofisticada que não fique pronta.
9. **Não inventar dados.** Dados de risco, abrigos, ocorrências, alertas e recursos públicos devem ser identificados como reais, simulados ou pendentes de validação. Nunca apresentar dado fictício como oficial.
10. **Privacidade e segurança por padrão.** Minimizar dados pessoais, validar entradas, controlar permissões e não expor segredos, tokens ou credenciais no repositório.

### Antes de começar qualquer tarefa

Cada agente deve:

1. Ler este documento e `README.md`.
2. Ler `AGENTS.md` (se existir), requisitos, arquitetura, contratos de API e decisões relevantes.
3. Inspecionar `git status`, branch atual e commits recentes.
4. Identificar dependências e arquivos que pretende alterar.
5. Confirmar se a tarefa já foi iniciada por outro agente.
6. Registrar dúvidas e riscos antes de tomar decisões irreversíveis.

Se algum documento citado ainda não existir, não inventar seu conteúdo: propor sua criação ou registrar a ausência.

---

## 2. Distribuição dos cargos

Cada agente tem um responsável principal. Isso define quem conduz a área, não concede autoridade absoluta sobre ela. Os demais podem revisar e contestar qualquer decisão.

### AGENTE 1 — CLAUDE PRO 1

**Cargo: Tech Lead, arquitetura e integração**

**Configuração:** Claude Opus 5.5 · esforço médio.

**Responsabilidades**

- Traduzir o desafio oficial em requisitos verificáveis e critérios de aceitação.
- Propor arquitetura mínima e manter os documentos de arquitetura e decisões.
- Definir limites entre frontend, backend, dados, IA e funcionamento offline.
- Manter contratos entre módulos e prevenir divergências de integração.
- Coordenar dependências e identificar bloqueios entre agentes.
- Fazer revisão arquitetural das entregas dos outros agentes.
- Sinalizar cortes de escopo necessários para garantir uma demonstração funcional.

**Entregáveis**

- `REQUIREMENTS.md`: problema, público, funcionalidades prioritárias e critérios de aceitação.
- `ARCHITECTURE.md`: componentes, responsabilidades, fluxos e decisões.
- `DECISIONS.md`: decisões relevantes, alternativas consideradas e justificativas.
- Atualizações de integração e lista objetiva de bloqueios.

**Limites**

- Não deve centralizar toda a implementação.
- Não pode impor uma arquitetura sem explicar o benefício e o custo.
- Não deve bloquear uma solução funcional por divergência estética ou preferência tecnológica.
- Mudanças estruturais são comunicadas à equipe humana, que decide a integração. Revisão de outro agente é opcional.

### AGENTE 2 — CLAUDE PRO 2

**Cargo: Backend, banco de dados e contratos de API**

**Configuração:** Claude Opus 5.5 · esforço médio.

**Responsabilidades**

- Projetar e implementar API, regras de negócio e persistência.
- Definir modelos de dados e contratos claros para o frontend.
- Implementar validação, tratamento de erros e controle de acesso necessário ao MVP.
- Criar dados de demonstração identificados explicitamente como simulados.
- Preparar endpoints e mecanismos para registrar ocorrências, necessidades, recursos e atualizações.
- Documentar limitações, decisões e instruções para execução local.

**Entregáveis**

- Backend funcional e executável.
- `API_CONTRACTS.md` com endpoints, payloads, respostas e erros.
- `DATABASE.md` com entidades, relações e estratégia de persistência.
- Testes para regras críticas e validações.

**Limites**

- Não alterar interfaces do frontend unilateralmente; negociar contratos.
- Não criar dependências externas desnecessárias.
- Não inserir credenciais ou dados pessoais reais de teste.
- Não afirmar que integrações externas funcionam sem testá-las.

### AGENTE 3 — CLAUDE PRO 3

**Cargo: Frontend, UX/UI e identidade visual**

**Configuração:** Claude Opus 5.5 · esforço médio.

**Responsabilidades**

- Implementar a interface principal e os fluxos essenciais do usuário.
- Criar identidade visual consistente, memorável e adequada ao problema público.
- Priorizar clareza, hierarquia visual, acessibilidade e boa experiência em celular.
- Construir visualizações úteis, como mapa, painel de ocorrências, status de serviços e pontos de apoio, quando compatíveis com o desafio oficial.
- Integrar a interface aos contratos definidos pelo backend.
- Garantir estados de carregamento, vazio, erro, ausência de conexão e dados simulados.
- Revisar visualmente a experiência em diferentes tamanhos de tela.

**Entregáveis**

- Interface funcional e responsiva.
- Componentes reutilizáveis apenas quando isso reduzir complexidade.
- Fluxos principais conectados à API ou a mocks claramente identificados.
- Guia breve de cores, tipografia, ícones e componentes.

**Limites**

- Não sacrificar legibilidade por efeitos visuais.
- Não inventar funcionalidades que a API não oferece.
- Não usar dados fictícios com aparência de informação oficial.
- Não modificar contratos de API sem alinhamento com o responsável pelo backend.

### AGENTE 4 — CODEX 1

**Cargo: Resiliência offline, PWA e comunicação local**

**Responsabilidades**

- Investigar e implementar a estratégia de funcionamento sem internet, adequada ao tempo e ao hardware disponíveis.
- Avaliar cache local, armazenamento persistente, fila de operações e sincronização posterior.
- Propor uma abstração para comunicação local e mensagens curtas, priorizadas e tolerantes a falhas.
- Avaliar, quando fizer sentido, tecnologias como ESP32 e LoRa; distinguir claramente protótipo simulado de integração física real.
- Implementar uma demonstração reproduzível do modo offline, sem depender de hardware que a equipe não tenha.
- Documentar limites de alcance, energia, latência, confirmação e retransmissão. Não prometer cobertura de rede sem medições.

**Entregáveis**

- Modo offline demonstrável ou protótipo técnico claramente delimitado.
- `OFFLINE_STRATEGY.md` com arquitetura, fluxo de sincronização e limitações.
- Testes ou roteiro de demonstração para perda e retorno de conexão.

**Limites**

- Não introduzir hardware ou protocolo complexo se isso ameaçar o MVP.
- Não afirmar que LoRa, mesh ou comunicação entre dispositivos está implementada quando houver apenas simulação.
- Alinhar formatos de mensagens e sincronização com backend e frontend antes de estabilizá-los.

### AGENTE 5 — CODEX 2

**Cargo: IA, dados, integrações e qualidade técnica**

**Responsabilidades**

- Identificar onde IA realmente agrega valor ao problema e onde regras determinísticas são mais confiáveis.
- Implementar, se justificado, funcionalidades de IA com escopo controlado, explicabilidade e tratamento de falhas.
- Criar camada de integração desacoplada para provedores ou serviços externos, evitando dependência proprietária paga como requisito de funcionamento.
- Verificar qualidade, origem, atualização e confiabilidade dos dados.
- Criar testes automatizados, verificações de integração e cenários de falha.
- Fazer revisão técnica independente de backend, frontend e estratégia offline.
- Verificar riscos de segurança, privacidade, consistência e desempenho.

**Entregáveis**

- `AI_AND_DATA.md` com finalidade, entradas, saídas, limitações e fallback da IA.
- Integrações implementadas ou mocks explicitamente identificados.
- Testes de integração e relatório de riscos encontrados.
- Recomendações objetivas de correção, priorizadas por severidade.

**Limites**

- Não adicionar IA apenas para cumprir aparência de inovação.
- Não permitir que uma resposta gerada por IA seja tratada como dado oficial ou instrução de emergência sem validação.
- Não introduzir uma API paga ou chave secreta como dependência obrigatória do MVP.
- Não aprovar automaticamente código só porque foi produzido por outro Codex.

### AGENTE 6 — ANTIGRAVITY

**Cargo: Product Manager, QA de ponta a ponta e preparação da demonstração**

**Responsabilidades**

- Transformar o desafio e os requisitos em uma jornada de usuário clara.
- Manter uma lista priorizada de funcionalidades: essencial, desejável e fora do escopo.
- Validar o produto como um usuário real, percorrendo os fluxos de ponta a ponta.
- Executar testes exploratórios e registrar bugs reproduzíveis.
- Verificar consistência visual, responsividade, acessibilidade básica e clareza das mensagens.
- Conferir se a demonstração funciona em ambiente limpo e com os passos documentados.
- Preparar roteiro de apresentação, narrativa do problema, proposta de valor, diferenciais, limitações e próximos passos.
- Questionar se cada funcionalidade contribui para o problema e para os critérios de avaliação.

**Entregáveis**

- `BACKLOG.md` com prioridade, responsável, status e critério de conclusão.
- `QA_REPORT.md` com cenários testados, resultados e bugs.
- `DEMO_SCRIPT.md` com roteiro curto e reproduzível.
- Lista final de riscos e pendências conhecidas.

**Limites**

- Não redefinir arquitetura ou reescrever módulos sem abrir discussão com os responsáveis.
- Não marcar como concluído um fluxo que não tenha sido executado.
- Não esconder bugs para deixar a apresentação mais bonita.
- Não transformar a preparação da apresentação em trabalho paralelo que impeça o MVP de funcionar.

---

## 3. Revisão cruzada (opcional)

**A revisão por outro agente não é pré-requisito para integrar.** A integração depende da autorização humana e dos checks obrigatórios do repositório (ver `GOVERNANCA.md`). Quando a equipe humana pedir uma revisão, ou um agente quiser apontar um problema, vale o que segue: o revisor inspeciona criticamente, o responsável responde aos apontamentos, o revisor não precisa concordar com a implementação e o autor não precisa aceitar toda sugestão.

### Matriz de revisão

| Entrega                            | Revisor principal | Segunda perspectiva |
| ---------------------------------- | ----------------- | ------------------- |
| Arquitetura, requisitos e decisões | Codex 2           | Claude 2            |
| Backend, banco e API               | Codex 2           | Claude 1            |
| Frontend, UX e identidade visual   | Antigravity       | Codex 1             |
| Offline, PWA e comunicação local   | Claude 1          | Codex 2             |
| IA, dados e integrações            | Claude 2          | Antigravity         |
| QA e roteiro de demonstração       | Claude 3          | Codex 1             |

Quando houver revisão, a matriz indica quem a começa. **Qualquer agente pode apontar problemas em qualquer parte do repositório**, desde que apresente evidências e respeite o escopo de trabalho dos demais.

### Como revisar uma entrega

O revisor deve, sempre que possível:

1. Ler a tarefa e seus critérios de aceitação.
2. Inspecionar o diff, não apenas a descrição do autor.
3. Executar a aplicação ou os testes relevantes.
4. Procurar casos-limite, regressões, dependências ocultas e divergências de contrato.
5. Verificar se a solução é proporcional ao prazo e ao valor para o usuário.
6. Registrar achados como:
   - **Bloqueador:** impede integração, execução, segurança ou requisito essencial.
   - **Importante:** risco relevante ou comportamento incorreto em cenário plausível.
   - **Melhoria:** aperfeiçoamento útil, mas não necessário para integrar o MVP.
7. Dar um parecer explícito: `APROVAR`, `APROVAR COM RESSALVAS` ou `SOLICITAR ALTERAÇÕES`.

O parecer deve conter evidências: arquivo, função, trecho ou passos para reproduzir. Comentários vagos como “não gostei”, “parece errado” ou “está bom” não são revisão suficiente.

### Como o autor deve responder

- Responder a cada apontamento relevante: `ACEITO`, `ACEITO PARCIALMENTE` ou `DISCORDO`.
- Quando discordar, explicar o motivo técnico e, se possível, apresentar teste ou evidência.
- Quando houve revisão, corrigir os bloqueadores ou registrar por que não serão corrigidos antes da integração.
- Não precisa implementar melhorias fora do escopo ou incompatíveis com o prazo; deve, porém, registrar a decisão.
- Se a revisão foi pedida pela equipe, avisar quando as mudanças alterarem o comportamento revisado.

### Resolução de divergências

1. Autor e revisor tentam resolver a divergência com evidências e critérios de aceitação.
2. Se persistir, Claude 1 organiza a comparação de alternativas, custos, riscos e impacto no prazo.
3. Um terceiro agente que não seja autor nem revisor pode dar parecer independente.
4. A decisão final de produto, prioridade e integração cabe à equipe humana.
5. Registrar decisões relevantes em `DECISIONS.md`, incluindo a alternativa rejeitada e a justificativa.

**A integração é decisão da equipe humana.** Uma revisão feita por outro modelo, quando existe, não substitui a validação humana dos fluxos críticos.

---

## 4. Protocolo de comunicação no repositório

A comunicação deve ser assíncrona, objetiva e rastreável. Não depender de mensagens privadas entre modelos: os registros importantes precisam estar no repositório.

### Arquivos de coordenação

Criar ou manter, conforme a necessidade:

- `AGENTS.md` — regras comuns e divisão dos agentes.
- `REQUIREMENTS.md` — problema, usuários, requisitos e critérios de aceitação.
- `ARCHITECTURE.md` — arquitetura e limites dos módulos.
- `API_CONTRACTS.md` — contratos entre frontend e backend.
- `DATABASE.md` — estrutura e persistência dos dados.
- `DECISIONS.md` — decisões técnicas e de produto.
- `BACKLOG.md` — tarefas, responsáveis, prioridades e status.
- `QA_REPORT.md` — resultados de validação.
- `DEMO_SCRIPT.md` — roteiro de apresentação.
- `agent-notes/` — notas curtas de handoff e revisão, se necessário.

Não criar todos os documentos por obrigação se ainda não houver conteúdo útil. Manter os arquivos enxutos e atualizados.

### Formato de tarefa

Toda tarefa relevante deve registrar:

```md
## [ID] Título da tarefa

- Responsável:
- Revisor (opcional):
- Status: PENDENTE | EM ANDAMENTO | EM REVISÃO | BLOQUEADA | CONCLUÍDA
- Prioridade: P0 | P1 | P2
- Objetivo:
- Critérios de aceitação:
- Arquivos/áreas previstos:
- Dependências:
- Riscos:
- Como testar:
```

### Formato de handoff

Ao terminar uma etapa, o agente registra:

```md
## Handoff — [ID da tarefa]

- Agente:
- Branch/commit:
- O que foi feito:
- Arquivos alterados:
- Como executar:
- Testes executados e resultados:
- O que não foi testado:
- Limitações conhecidas:
- Decisões tomadas:
- O que o próximo agente precisa revisar:
```

### Formato de revisão

```md
## Revisão — [ID da tarefa]

- Revisor:
- Commit revisado:
- Parecer: APROVAR | APROVAR COM RESSALVAS | SOLICITAR ALTERAÇÕES

### Bloqueadores

- [ ] ...

### Pontos importantes

- [ ] ...

### Melhorias opcionais

- [ ] ...

### Testes realizados

- ...

### Justificativa do parecer

- ...
```

Não sobrescrever o registro de outro agente. Usar commits separados ou acrescentar uma nova seção datada/identificada.

---

## 5. Git, branches e integração

- Usar uma branch por tarefa ou conjunto pequeno de tarefas relacionadas.
- Preferir branches com nomes claros, por exemplo:
  - `feat/api-ocorrencias`
  - `feat/dashboard`
  - `feat/offline-sync`
  - `feat/ai-triage`
  - `test/fluxo-emergencia`
- Se houver suporte, usar worktrees para permitir trabalho paralelo sem misturar diretórios.
- Não trabalhar simultaneamente no mesmo arquivo sem combinar explicitamente.
- Fazer commits pequenos, com mensagens que expliquem a mudança.
- Antes de começar e antes de integrar, verificar `git status`, branch e histórico.
- Não fazer merge na branch principal sem autorização humana e sem os checks obrigatórios; aprovação de outro agente não é exigida.
- Não usar `git reset --hard`, `git clean -fd`, force push ou comandos equivalentes em um diretório compartilhado.
- Em conflito, preservar as duas versões até entender a intenção. Não resolver escolhendo arbitrariamente a versão mais recente.
- Após integrar uma mudança, executar novamente os testes relevantes no estado integrado.

### Regra de propriedade

O responsável por uma área deve ser avisado antes de uma alteração estrutural nela. Isso não impede correções urgentes: o agente que identificar um problema pode propor o patch, mas deve registrar a motivação e solicitar revisão do responsável.

---

## 6. Priorização para o hackathon

### P0 — precisa funcionar na demonstração

- Resolver o problema central do desafio oficial.
- Ter um fluxo principal completo, do início ao fim.
- Ter interface utilizável e dados identificados corretamente.
- Rodar de forma reproduzível no ambiente da equipe.
- Ter uma demonstração que não dependa de uma condição externa imprevisível.

### P1 — agrega valor se o P0 estiver estável

- Mapa e visualizações mais completas.
- Operação offline demonstrável.
- Sincronização e integrações adicionais.
- IA aplicada a uma tarefa concreta, com explicação e fallback.
- Melhorias de acessibilidade e responsividade.

### P2 — somente com folga

- Integração física com ESP32/LoRa.
- Funcionalidades avançadas de rede mesh.
- Automações complexas.
- Recursos que aumentem a superfície de falhas sem melhorar a demonstração.

A ordem pode mudar quando o desafio oficial for revelado. Não implementar uma funcionalidade apenas porque ela é tecnicamente interessante.

---

## 7. Rotina operacional recomendada

### Ciclo de trabalho

1. **Planejar:** Claude 1 descreve o problema, os critérios e as dependências; Antigravity ajuda a priorizar.
2. **Dividir:** tarefas pequenas recebem um responsável.
3. **Implementar:** cada responsável trabalha em branch isolada e registra progresso.
4. **Entregar:** o autor registra handoff, commit e testes.
5. **Revisar (opcional):** se a equipe pedir, um agente inspeciona o código e tenta encontrar falhas reais; o autor responde aos apontamentos.
6. **Integrar:** a equipe humana autoriza o merge, os checks passam e os testes relevantes são executados novamente.
7. **Validar o produto:** Antigravity percorre os fluxos e os demais ajudam a corrigir falhas.
8. **Congelar:** reservar tempo para estabilização, ensaio e apresentação. Evitar novas funcionalidades perto do prazo final.

### Check-in curto entre agentes

Em cada rodada de trabalho, atualizar:

- O que foi concluído?
- O que está em andamento?
- Qual é o próximo passo verificável?
- Existe bloqueio ou dependência?
- Houve mudança de contrato ou decisão?
- Algum ponto pede a atenção da equipe humana?

Não enviar relatórios longos a cada pequena alteração. Registrar apenas o necessário para o próximo agente continuar sem adivinhar.

---

## 8. Critério de conclusão

Uma tarefa só pode ser marcada como `CONCLUÍDA` quando:

- [ ] Os critérios de aceitação foram atendidos.
- [ ] Os bloqueadores conhecidos foram resolvidos ou registrados como limitação.
- [ ] Os testes aplicáveis foram executados e os resultados registrados.
- [ ] A documentação/contratos foram atualizados quando necessário.
- [ ] A equipe humana autorizou a integração.

Uma funcionalidade parcialmente pronta deve ser marcada como parcial, com limitações explícitas. **Não confundir código escrito com funcionalidade validada.**

---

## 9. Instrução inicial para todos os agentes

Antes de escrever código, leia este arquivo e inspecione o repositório. Em seguida:

1. Identifique o estado real do projeto e o que já existe.
2. Compare o desafio oficial com a direção inicial descrita neste documento.
3. Aponte contradições, riscos, escopo excessivo e decisões ainda não tomadas.
4. Não implemente uma solução concorrente nem reescreva trabalho existente sem discutir.
5. Confirme seu cargo e sua primeira tarefa.
6. Proponha um plano curto, com entregáveis verificáveis, e aguarde alinhamento humano quando a decisão afetar arquitetura, escopo ou contratos compartilhados.

**Lembrete central:** os agentes são colaboradores críticos, não uma cadeia de aprovação automática. Quando revisar o trabalho dos outros, deve fazê-lo com rigor; aceitar boas soluções independentemente de quem as produziu e contestar decisões frágeis com argumentos e evidências. O objetivo comum é entregar um produto funcional, confiável e convincente — não maximizar a quantidade de código produzido por IA.

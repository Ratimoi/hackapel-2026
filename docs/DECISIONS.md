# Decisões

Registro de decisões técnicas e de produto. Cada entrada traz a alternativa rejeitada e a justificativa. Decisões marcadas **proposta** aguardam validação da equipe humana, que decide produto, prioridade e integração.

## DEC-01 — Foco no hub de ajuda, não na plataforma completa de resiliência

- Status: **proposta**
- Contexto: o documento dos agentes partia da hipótese PELORIS (prevenção, resposta e recuperação). A [PROPOSTA.md](PROPOSTA.md), já com as perguntas do desafio, estreita o foco para o que **sai** da Defesa Civil para quem quer ajudar.
- Decisão: tratar a proposta como fonte do conceito; prevenção fica em P2.
- Alternativa rejeitada: manter o escopo amplo da PELORIS. Não cabe em 36 h e dilui a demonstração.
- Consequência: `AGENTS_HACKAPEL.md` (seção 9, "desafio ainda não revelado") fica desatualizado nesse ponto.

## DEC-02 — LoRa: simulador em P1, hardware em P2

- Status: **proposta**
- Contexto: o documento dos agentes põe LoRa em P2; a proposta o usa como diferencial da demonstração.
- Decisão: o **simulador** envia as mesmas mensagens (`NOVO`, `NEC`, `TAREFA`, `OK`) à API e é P1. Hardware Meshtastic real é P2. A demonstração nunca afirma integração física se só houver simulação.
- Alternativa rejeitada: LoRa real como requisito do P0. Depende de placas e de rádios que a equipe pode não ter (Q5).

## DEC-03 — IA entra só onde há valor verificável, sempre com fallback

- Status: **proposta**
- Contexto: a proposta trata IA como requisito obrigatório; o documento dos agentes veda IA decorativa.
- Decisão: P1 implementa **detecção de duplicados e de pedidos fora do padrão**, com explicação do motivo e regra determinística como fallback. Estimativa de metas é P2 e sai como sugestão editável, não como dado. O assistente por linguagem natural é P2. Saída de IA nunca é tratada como dado oficial nem como instrução de emergência.
- Alternativa rejeitada: três usos de IA no MVP. Mais superfície de falha sem ganho proporcional.
- Dependência: Q3 (IA externa conta como software livre?). Até a resposta, usar modelo local ou regras.

## DEC-04 — Tratamento de CPF e dados pessoais

- Status: **proposta**, **precisa de revisão de segurança antes de implementar**
- Contexto: a Defesa Civil valida informantes por nome, CPF e foto; o princípio 10 exige minimizar dados pessoais.
- Decisão provisória: coletar CPF apenas de informantes (não de doadores); guardar em tabela separada, legível só pelo próprio usuário e pelo perfil Defesa Civil via RLS; nunca expor em API pública, painel de transparência ou logs; doador usa só nome e telefone. Avaliar guardar apenas o necessário para verificação e responsabilização.
- Alternativa rejeitada: CPF no mesmo registro do perfil público, o que facilitaria vazamento por consulta mal filtrada.
- Pendência: revisar o esquema e as políticas RLS (de preferência com uma segunda pessoa ou agente) antes da primeira migração que toque CPF. É uma recomendação de segurança, não uma aprovação exigida (ver DEC-07).

## DEC-05 — Contrato entre front e back é o esquema Supabase, não uma API REST própria

- Status: **proposta**
- Contexto: o stack já usa Supabase (Postgres, Auth, Storage, RLS), e a `main` já tem login.
- Decisão: o contrato é o esquema, as políticas RLS e os tipos gerados, mais funções do banco (RPC) para operações que precisam de atomicidade (reservar, confirmar entrega). `API_CONTRACTS.md` documenta essas funções e rotas do servidor, se existirem, em vez de uma API REST paralela.
- Alternativa rejeitada: camada REST própria sobre o Supabase. Mais código e mais divergência para o mesmo resultado.
- Consequência: a atomicidade de reservas (RF-04, RF-05) é responsabilidade do banco, não do cliente.

## DEC-06 — Mapeamento dos agentes para as funções da equipe

- Status: **proposta**
- Decisão: back e dados (Claude 2), front (Claude 3), offline e LoRa (Codex 1), IA, testes e revisão independente (Codex 2), produto, QA e pitch (Antigravity), arquitetura, requisitos e integração (Claude 1). A matriz de revisão da seção 3 de `AGENTS_HACKAPEL.md` é opcional (ver DEC-07).
- Observação: a divisão humana da proposta (back, front, IA+LoRa, produto) não é 1:1 com os agentes; cada pessoa acompanha a área do agente correspondente e autoriza a integração.

## DEC-07 — Revisão por outras IAs não é pré-requisito de merge

- Status: **decidido pela equipe humana** (2026-12-12)
- Contexto: o protocolo original exigia revisão cruzada entre agentes e aceite antes de integrar. As revisões atrasavam o ritmo do hackathon e nem sempre chegavam ao PR.
- Decisão: o merge depende da autorização humana e dos checks obrigatórios (`ci`, `CodeQL`, `pr-title`, `Vercel`). Revisão de outro agente fica opcional, a pedido da equipe. A DEC-04 mantém a recomendação de revisão de segurança antes de tocar CPF.
- Alternativa rejeitada: manter a revisão cruzada obrigatória, por custo de prazo.
- Consequência: bloqueadores apontados em revisões opcionais (como `agent-notes/revisao-nucleo-p0.md`) continuam valendo como alertas; a equipe decide se e quando corrigi-los.

# Plano de implementação e estrutura de pastas

Deriva de [PROPOSTA.md](PROPOSTA.md) e [REQUIREMENTS.md](REQUIREMENTS.md) (IDs RF-xx). Decisões em [REQUIREMENTS.md](REQUIREMENTS.md#decisões-vigentes). A estrutura abaixo é o **alvo**: cada pasta só é criada quando o primeiro código dela existir (sem `.gitkeep`). O front (design final) ainda não começou: as telas atuais em `src/app` são exemplos.

## 1. Estado atual (main)

| Já existe                                                                                                                          | Falta                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Auth e-mail/senha, proxy de sessão, perfis e papéis                                                                                | Cadastro de informante com CPF (DEC-04)                                                           |
| Tabelas `profiles`, `locais`, `coordenadores_local`, `necessidades`, `reservas`, `auditoria` + RLS de SELECT                       | Tabelas de tarefas, check-in, entrada avulsa, CPF, voluntário/habilidades, sinais da IA, nós LoRa |
| RPCs: `criar_local`, `criar_necessidade`, `reservar`, `cancelar_reserva`, `confirmar_entrega`, `alterar_status_*`, `definir_papel` | RPCs de tarefas, confirmação do local, entrada avulsa, lote, renovar validade, mensagens LoRa     |
| Bucket de fotos com política por usuário                                                                                           | Leitura pública controlada das fotos, miniaturas                                                  |
| Telas de exemplo (locais, reservas+QR, painel, defesa, mapa Leaflet)                                                               | Design final, PWA/offline, transparência, LoRa, IA de apoio                                       |
| CI, CodeQL, governança, testes de banco `supabase/tests/p0.sql`                                                                    | Testes por domínio, seed de demonstração (simulado)                                               |

## 2. Estrutura de pastas

Regra: **`src/app` só roteia** (páginas finas, server actions, route handlers). Regra de negócio e acesso a dados ficam em `src/lib/<domínio>/`, para o front poder ser refeito sem tocar no back. Atomicidade fica no banco (DEC-05).

```
src/
├─ app/                      rotas (App Router) — finas
│  ├─ (existentes)           auth, conta, locais, reservas, defesa, informante, login
│  └─ api/                   route handlers: só o que RPC/RLS não cobre
│     ├─ lora/               gateway/simulador → NOVO, NEC, TAREFA, OK
│     ├─ geocodificar/       proxy Nominatim (cache, limite, fallback)
│     ├─ ia/                 duplicados, fora do padrão (assistente: ver branch feat/assistente-ia)
│     ├─ cron/               expiração/fechamento automático (se não for pg_cron)
│     └─ publico/            dados da transparência, sem dados pessoais
├─ components/               UI compartilhada (front, fase posterior)
│  ├─ ui/  layout/  mapa/  qr/  formularios/
├─ hooks/                    hooks de cliente (geolocalização, online/offline, scanner)
├─ types/                    tipos globais não gerados
└─ lib/                      back-end e regras, um domínio por pasta
   ├─ supabase/              (existente) clientes, tipos gerados
   ├─ locais/                criar, listar, selos, coordenadores
   ├─ necessidades/          abrir, renovar, pausar, saldo, filtro público
   ├─ reservas/              reservar, cancelar, expirar
   ├─ tarefas/               vagas, reserva, check-in, fechamento
   ├─ entregas/              confirmar por QR/código, lote, entrada avulsa
   ├─ defesa/                ações sobre qualquer item, auditoria, bloqueio
   ├─ transparencia/         agregados públicos
   ├─ lora/                  parser/serializador das mensagens, código curto (L12)
   ├─ ia/                    interface única + provedor local + regras (duplicados, fora do padrão)
   ├─ geo/                   geocodificação, distância, ordenação
   ├─ qr/                    geração e leitura de QR/código de 6 dígitos
   ├─ fotos/                 envio, validação, URLs
   ├─ offline/               fila, sincronização, resolução de conflitos
   ├─ validacao/             validação de entrada compartilhada (CPF, telefone, coordenadas)
   └─ kit/                   dados do kit (áreas alagadas, escolas, UBS) para apoio à decisão
supabase/
├─ migrations/               uma migração por entrega, sempre com teste em tests/
├─ tests/                    p0.sql (existe) + um arquivo por domínio
└─ seed.sql                  dados SIMULADOS rotulados (RF-09)
```

**Linguagem:** todo o projeto, back e front, é TypeScript (`.ts`/`.tsx`, `strict`). Não usar `.js`/`.jsx`; a única exceção são arquivos de configuração que a ferramenta exige (`eslint.config.mjs`). Os tipos do banco vêm de `src/lib/supabase/database.types.ts`.

Convenção por domínio (quando for preencher): `tipos.ts`, `esquemas.ts` (validação), `consultas.ts` (leitura), `servico.ts` (regras/RPC), `*.test.ts`. Módulos de servidor começam com `import "server-only"`.

Coordenação com branches abertas: `feat/assistente-ia` já usa `src/lib/assistente/` e `src/app/api/assistente/` — mantidos como estão; a IA de apoio à Defesa Civil fica em `lib/ia/`. `docs/telas-mockups` só adiciona `docs/telas/`.

## 3. Fases

Cada tarefa: dono da área ([GOVERNANCA.md](GOVERNANCA.md)) → critério. Marcar concluída só após executar o critério (REQUIREMENTS §3).

### Fase 0 — Fundação (antes de qualquer tela nova)

1. Instalar/rodar CI localmente; confirmar `.env` e projeto Supabase. → `npm run typecheck && npm test && npm run build` verdes.
2. Decidir biblioteca de validação (sugestão: `zod`) e registrar em §Decisões de REQUIREMENTS. → decisão registrada.
3. Revisar o esquema atual contra RF-01…RF-09 e listar lacunas. → lista em issue.
4. Seed simulado com rótulo `origem = simulado` (RF-09). → seed roda do zero.

### Fase 1 — P0 back (Claude 2 / Codex 2 revisa)

| #   | Tarefa                                                                                             | Req      | Pasta                          | Critério                                       |
| --- | -------------------------------------------------------------------------------------------------- | -------- | ------------------------------ | ---------------------------------------------- |
| 1.1 | Fechar RF-01: foto obrigatória, selo "Informado", autor                                            | RF-01    | `lib/locais`, `lib/fotos`      | sem foto/login → erro; teste SQL               |
| 1.2 | Necessidade: item, meta > 0, validade futura                                                       | RF-02    | `lib/necessidades`             | valores inválidos rejeitados                   |
| 1.3 | View/consulta pública de ativas (não expirada, não pausada, meta aberta), por urgência e distância | RF-03/06 | `lib/necessidades`, `lib/geo`  | saldo nunca negativo                           |
| 1.4 | Reserva atômica + QR/código únicos                                                                 | RF-04    | `lib/reservas`, `lib/qr`       | duas reservas concorrentes não passam do saldo |
| 1.5 | Confirmação única, só coordenador                                                                  | RF-05    | `lib/entregas`                 | reuso do código não altera a meta              |
| 1.6 | Fechamento automático (meta/validade) sem ação manual                                              | RF-06    | `lib/necessidades`, `api/cron` | item some sozinho                              |
| 1.7 | Defesa Civil age em tudo + auditoria + perda de permissão do informante                            | RF-07    | `lib/defesa`                   | auditoria registra quem/quando/o quê           |
| 1.8 | Medicamento só para Defesa Civil, por RLS                                                          | RF-08    | migrations + tests             | anônimo e doador não recebem por rota nenhuma  |
| 1.9 | CPF em tabela separada com RLS (**revisão de segurança antes**)                                    | DEC-04   | migrations, `lib/validacao`    | CPF ilegível por doador/público                |

### Fase 2 — P0 front (**só após o design final ser definido**)

Telas da jornada: início/mapa, item → reservar → QR, criar local, painel do local, "Receber", Defesa Civil. Estados de carregamento/vazio/erro/sem conexão, 375 px, rótulo real/simulado (RF-03, RF-09, RNF-03/06). Componentes em `src/components`, consumindo apenas `lib/*`.

### Fase 3 — P1 (com o P0 estável)

| #   | Tarefa                                                       | Req   | Pasta                              |
| --- | ------------------------------------------------------------ | ----- | ---------------------------------- |
| 3.1 | Tarefas com vagas, reserva, check-in por QR, fechamento      | RF-10 | `lib/tarefas`                      |
| 3.2 | Selos: Informado → Comunidade → Defesa Civil                 | RF-11 | `lib/locais`                       |
| 3.3 | Painel público de transparência                              | RF-12 | `lib/transparencia`, `api/publico` |
| 3.4 | PWA offline: fila, sync, idempotência                        | RF-13 | `lib/offline`, `hooks`             |
| 3.5 | Simulador LoRa: parser + endpoint                            | RF-14 | `lib/lora`, `api/lora`             |
| 3.6 | IA: duplicados/fora do padrão, com fallback por regras       | RF-15 | `lib/ia`, `api/ia`                 |
| 3.7 | Entrada avulsa e entrega não confirmada, confirmação em lote | RF-16 | `lib/entregas`                     |

### Fase 4 — P2 (só com folga)

Hardware Meshtastic, assistente por linguagem natural (branch `feat/assistente-ia`), estimativa de metas, certificado de horas, pré-cadastro, mapa com dados do kit (`lib/kit`), integração COINPEL (Q1).

### Fase 5 — Estabilização

Congelar funcionalidades, QA ponta a ponta da jornada de demonstração, README reproduzível em ambiente limpo (RNF-04), roteiro e pitch.

## 4. Ordem recomendada e dependências

`0 → 1.1–1.5 (núcleo) → 1.6–1.9 → [design final] → 2 → 3.1/3.2/3.3 → 3.5 → 3.4 → 3.6 → 3.7`. O back da Fase 1 não depende do design e pode andar já. Offline (3.4) depende de RPCs idempotentes: prever chave de idempotência em 1.4/1.5.

## 5. Riscos

- CPF (DEC-04): revisar RLS antes de migrar.
- Atomicidade e idempotência de reserva/entrega (base do offline).
- Nominatim/IA externa indisponíveis: sempre ter alternativa local (RNF-04/05).
- Mudanças em `src/app` e `components` enquanto o design não fecha geram retrabalho: congelar telas de exemplo.

## 6. Perguntas ainda em aberto

Q1 formato COINPEL · Q2 ONGs/paróquias como ponto · Q3 IA externa × software livre · Q4 publicação sem aprovação (selo padrão) · Q5 rádios LoRa · Q6 validade padrão (hipótese 24 h). Ver REQUIREMENTS §6.

## 7. Testes, dados simulados e demonstração (Victor)

Os cenários usam as [personas do projeto](personas-descricao.md) para definir o papel da conta, o que a pessoa tenta fazer e o resultado esperado. Nos testes automatizados, use contas fictícias com permissões equivalentes às da persona. Na revisão manual, use o contexto de uso para escolher como percorrer a tela.

### PR 1 — Cobertura do fluxo principal

- **Reserva concorrente (RF-04).** Camila Rosário e um segundo doador tentam reservar seis unidades cada de um pedido de dez, em duas conexões ao mesmo PostgreSQL local. Confirme que a segunda transação está aguardando enquanto a primeira está aberta. Após o primeiro commit, a segunda tentativa deve ser rejeitada por falta de saldo. O resultado é uma única reserva de seis unidades e saldo de quatro.
- **Visibilidade pública (RF-03 e RF-06).** Valdir Nunes abre a lista sem conta e Camila consulta como doadora autenticada. O Tenente Márcio Bittencourt pausa um pedido. Em `supabase/tests/p0.sql`, simule o vencimento de um segundo pedido com uma validade no passado e mantenha um terceiro ativo. Os dois perfis públicos devem enxergar os três pedidos antes das mudanças e apenas o pedido ativo depois.
- **Rótulo de origem (RF-09).** Valdir consulta a lista, Larissa Teixeira navega pelo teclado e com leitor de tela, Camila abre Minhas reservas, Neusa Farias consulta o local que coordena e Márcio revisa o painel da Defesa Civil. Confira no navegador se o rótulo textual **Simulado** identifica os dados fictícios no mapa, na lista, no detalhe, em Minhas reservas e no painel da Defesa Civil.

Nas regressões já cobertas pela suíte SQL, Neusa confirma a entrega pelo código e reutilizá-lo mantém o total entregue. O perfil de cidadão de Fábio Lima representa quem deve ter a confirmação de entrega e a visualização de medicamentos bloqueadas.

Antes de abrir o PR, rode os mesmos checks do CI, incluindo `npm test` e `npm run test:db`. Registre na descrição do PR como repetir o teste concorrente e o resultado da conferência dos rótulos em cada tela.

### PR 2 — Dados simulados e reset local

Prepare, no ambiente local, contas fictícias equivalentes às de Camila (doadora), Neusa (informante e coordenadora) e Márcio (Defesa Civil). Valdir pode percorrer a consulta pública sem conta. Inclua um pedido ativo para pausa, um pedido de medicamento visível à Defesa Civil e uma foto fictícia para o cadastro ao vivo. Documente no README a configuração e o reset, e confirme que dois resets seguidos reproduzem os mesmos cenários com validades futuras e origem `simulado`. Valide também a origem do local e do pedido criados ao vivo.

### PR 3 — Roteiro e ensaio

Registre em `docs/telas/` a sequência da demonstração de 2 min 30 s. Neusa cadastra o local com foto e abre um pedido de dez garrafas. Camila encontra o local, reserva quatro unidades e mostra o QR e o código. Neusa confirma a entrega pelo código. As duas repetem a operação para as seis unidades restantes. Quando a meta é atingida, o pedido some da lista pública. Márcio pausa outro pedido e confere a auditoria.

No ensaio, teste a jornada em uma tela de 375 px, percorra a lista sem login como Valdir e valide a navegação pelo teclado e a leitura do código com leitor de tela como Larissa. A lista serve de alternativa se o mapa-base falhar. Rogério Kunde orienta o cenário de busca e reserva de vaga de voluntariado quando o RF-10 estiver estável.

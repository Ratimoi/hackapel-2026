# Testes, dados simulados e demonstração

Dono: Victor (ver donos por área no [README](../README.md)). Requisitos e critérios de aceitação em [PROJETO.md](PROJETO.md).

Os cenários usam as [personas do projeto](PERSONAS.md) para definir o papel da conta, o que a pessoa tenta fazer e o resultado esperado. Nos testes automatizados, use contas fictícias com permissões equivalentes às da persona. Na revisão manual, use o contexto de uso para escolher como percorrer a tela.

## PR 1 — Cobertura do fluxo principal

- **Reserva concorrente (RF-04).** Camila Rosário e um segundo doador tentam reservar seis unidades cada de um pedido de dez, em duas conexões ao mesmo banco. O teste espera a segunda transação ficar bloqueada pela primeira. Após o primeiro commit, a segunda tentativa deve ser rejeitada por falta de saldo. O resultado é uma única reserva de seis unidades e saldo de quatro.
- **Visibilidade pública (RF-03 e RF-06).** Valdir Nunes abre a lista sem conta e Camila consulta como doadora autenticada. O Tenente Márcio Bittencourt pausa um pedido. Em `supabase/tests/p0.sql`, simule o vencimento de um segundo pedido com uma validade no passado e mantenha um terceiro ativo. Os dois perfis públicos devem enxergar os três pedidos antes das mudanças e apenas o pedido ativo depois.
- **Rótulo de origem (RF-09).** Valdir consulta a lista, Larissa Teixeira navega pelo teclado e com leitor de tela, Camila abre Minhas reservas, Neusa Farias consulta o local que coordena e Márcio revisa o painel da Defesa Civil. Confira no navegador se o rótulo textual **Simulado** identifica os dados fictícios no mapa, na lista, no detalhe, em Minhas reservas e no painel da Defesa Civil.

Nas regressões já cobertas pela suíte SQL, Neusa confirma a entrega pelo código e reutilizá-lo mantém o total entregue. O perfil de cidadão de Fábio Lima representa quem deve ter a confirmação de entrega e a visualização de medicamentos bloqueadas.

Antes de abrir o PR, rode os mesmos checks do CI, incluindo `npm test` e `npm run test:db`. O primeiro verifica os textos associados às origens e o segundo verifica a visibilidade e a origem retornada pela lista pública em PGlite.

Para repetir a disputa entre os doadores, rode `npm run test:db:concorrencia` com Bash, PostgreSQL 16 ou superior e a extensão `dblink` disponíveis. O comando cria e remove um banco PostgreSQL local descartável e usa duas conexões por um socket privado. Registre na descrição do PR o resultado desse teste e o da conferência dos rótulos em cada tela.

## PR 2 — Dados simulados e reset local

Prepare, no ambiente local, contas fictícias equivalentes às de Camila (doadora), Neusa (informante e coordenadora) e Márcio (Defesa Civil). Valdir pode percorrer a consulta pública sem conta. Inclua um pedido ativo para pausa, um pedido de medicamento visível à Defesa Civil e uma foto fictícia para o cadastro ao vivo. Documente no README a configuração e o reset, e confirme que dois resets seguidos reproduzem os mesmos cenários com validades futuras e origem `simulado`. Valide também a origem do local e do pedido criados ao vivo.

## PR 3 — Roteiro e ensaio

Registre neste arquivo a sequência da demonstração de 2 min 30 s. Neusa cadastra o local com foto e abre um pedido de dez garrafas. Camila encontra o local, reserva quatro unidades e mostra o QR e o código. Neusa confirma a entrega pelo código. As duas repetem a operação para as seis unidades restantes. Quando a meta é atingida, o pedido some da lista pública. Márcio pausa outro pedido e confere a auditoria.

No ensaio, teste a jornada em uma tela de 375 px, percorra a lista sem login como Valdir e valide a navegação pelo teclado e a leitura do código com leitor de tela como Larissa. A lista serve de alternativa se o mapa-base falhar. Rogério Kunde orienta o cenário de busca e reserva de vaga de voluntariado quando o RF-10 estiver estável.

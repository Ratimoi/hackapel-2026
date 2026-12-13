# Personas — Hub de ajuda "Pelotas Resiliente" (Hackapel 2026)

> Todos os nomes e dados são fictícios.

Usadas na demonstração do [PITCH.md](PITCH.md) (Camila, Neusa, Márcio e Valdir) e nos cenários da QA ponta a ponta em [TESTES_E_DEMO.md](TESTES_E_DEMO.md). Quem testa "faz o papel" da persona: aparelho, pressa, habilidade e erros comuns.

| Persona | Papel                     | Cenários da QA (`TESTES_E_DEMO.md` §5)        |
| ------- | ------------------------- | --------------------------------------------- |
| Camila  | Doadora                   | 1, 2, 8, 10, 11                               |
| Valdir  | Cidadão sem conta         | 3, 4, 5, 6                                    |
| Rogério | Voluntário                | 11 (tarefas)                                  |
| Larissa | Leitor de tela            | Repetir 4 e 8 só com teclado e leitor de tela |
| Neusa   | Informante e coordenadora | 7, 9, 16                                      |
| Márcio  | Defesa Civil              | 12, 13                                        |
| Fábio   | Atacante                  | 15, 17                                        |
| Jussara | Pessoa atingida           | 2 e passo 8 da jornada (DEC-14)               |

## 1. Camila Rosário: cidadã apressada e fluente em tecnologia

- **Idade e ocupação:** 29 anos, analista de dados (trabalho remoto)
- **Papel:** cidadão
- **Contexto de uso:** iPhone 14 com Safari (iOS 18), PWA instalado na tela inicial. Tem 5G em casa, no Centro, e 4G fraco no carro. Usa à noite e parada no semáforo.
- **Habilidade técnica:** 5
- **Objetivo:** descobrir em menos de 1 minuto o que falta e onde, reservar e entregar no mesmo dia.
- **Frustrações e expectativas:** não quer cadastro longo e espera que nome e telefone bastem. Quer filtrar por item e ver a distância. Fica irritada se chega ao local e o pedido já fechou. Espera que o QR funcione sem internet.
- **Comportamentos:** não lê instruções, toca duas vezes nos botões, abre vários locais em abas, usa o "voltar" no meio do fluxo e tira print do QR.

## 2. Valdir Nunes: idoso que chegou pelo WhatsApp

- **Idade e ocupação:** 71 anos, aposentado, mora no Fragata
- **Papel:** cidadão
- **Contexto de uso:** Galaxy A10 (Android 11) com Chrome desatualizado e fonte do sistema no máximo. O pacote de dados é limitado. Abre o link pelo navegador interno do WhatsApp, à tarde.
- **Habilidade técnica:** 1
- **Objetivo:** doar 10 kg de arroz e 6 cobertores "para onde precisar mais".
- **Frustrações e expectativas:** não entende "reserva", "meta" nem QR Code. Acha que precisa mandar Pix. Desiste se o site pedir e-mail ou senha. Espera um telefone para ligar.
- **Comportamentos:** lê devagar e ao pé da letra, digita com um dedo ou por voz, escreve perguntas longas com dados pessoais e fecha a aba sem querer.

## 3. Rogério Kunde: voluntário eletricista com caminhonete

- **Idade e ocupação:** 46 anos, eletricista autônomo, tem uma Hilux com caçamba
- **Papel:** cidadão (vagas de voluntário)
- **Contexto de uso:** Moto G54 (Android 14) com Chrome e 4G instável. Usa de manhã cedo e entre um serviço e outro, às vezes de luvas, no Laranjal e no Navegantes.
- **Habilidade técnica:** 3
- **Objetivo:** encontrar tarefas de transporte ou de elétrica em alojamentos e reservar vagas em dias diferentes.
- **Frustrações e expectativas:** quer filtrar as tarefas por habilidade e ver horário, duração e contato do coordenador. Fica bravo se a vaga some quando ele já está a caminho.
- **Comportamentos:** reserva várias vagas "para garantir", usa com o GPS ligado e pouca bateria, e tenta de novo quando o sinal cai.

## 4. Larissa Teixeira: baixa visão, usa leitor de tela

- **Idade e ocupação:** 34 anos, professora de História
- **Papel:** cidadão (às vezes informante, num alojamento na escola onde trabalha)
- **Contexto de uso:** Android com TalkBack e ampliação de tela. Em casa usa notebook Windows com NVDA e Firefox, só pelo teclado.
- **Habilidade técnica:** 4
- **Objetivo:** achar o ponto de coleta mais próximo e reservar sem ajuda de ninguém.
- **Frustrações e expectativas:** mapas costumam ser inacessíveis, então a lista precisa mostrar o mesmo que o mapa. Barras de progresso e selos que dependem só de cor não dizem nada para ela. O código de 6 dígitos precisa ser lido em voz alta.
- **Comportamentos:** navega por títulos e regiões da página, usa Tab, Enter e Espaço, amplia a tela entre 200% e 400% e usa alto contraste.

## 5. Neusa Farias: informante e coordenadora em campo

- **Idade e ocupação:** 58 anos, presidente da associação de moradores do Navegantes, coordena o alojamento no salão comunitário
- **Papel:** informante verificada e coordenadora do local
- **Contexto de uso:** Galaxy J5 Prime (Android 8.1) com 2 GB de RAM, memória cheia e bateria fraca. A rede cai o tempo todo. Usa na chuva, com a tela molhada, o dia inteiro.
- **Habilidade técnica:** 2
- **Objetivo:** cadastrar o alojamento, abrir pedidos, confirmar as entregas e fechar o que já sobra. Na demonstração, coordena a Quadra do Colégio Pelotense (ponto de coleta `…001` do seed).
- **Frustrações e expectativas:** as fotos pesadas travam o envio, ela perde o que digitou quando a rede cai e o QR não lê com pouca luz. Quer registrar quem chega sem reserva e espera que tudo "salve sozinho".
- **Comportamentos:** escreve o endereço do jeito que o povo fala, abre o mesmo pedido duas vezes, esquece a validade e divide o login com a filha.

## 6. Tenente Márcio Bittencourt: agente da Defesa Civil

- **Idade e ocupação:** 41 anos, agente da Defesa Civil municipal, cuida da triagem de abrigos
- **Papel:** defesa_civil
- **Contexto de uso:** usa a interface do painel /defesa num notebook Windows 11 com Chrome, no centro de operações, e num iPhone 12 em campo. A rede é boa no escritório e instável fora. Faz turnos de 12 horas, com rádio e telefone tocando e dezenas de locais ao mesmo tempo.
- **Habilidade técnica:** 3
- **Objetivo:** ver de relance o que está crítico, derrubar locais falsos, pausar pedidos já atendidos, bloquear informantes e acompanhar as necessidades de medicamento, que só ele vê.
- **Frustrações e expectativas:** quer ações em lote e filtros (como "só Informados" ou "pedidos com mais de 48 h"), sem precisar aprovar item por item. Precisa de um registro de quem fez o quê. Espera que uma pausa apareça na hora na lista pública.
- **Comportamentos:** trabalha com várias abas abertas e age rápido, às vezes clicando errado (pausa o local inteiro em vez de um item). Fica logado por horas, então a sessão pode expirar no meio de uma ação.

## 7. "Fábio Lima": usuário mal-intencionado

- **Idade e ocupação:** 24 anos, estudante de sistemas
- **Papel:** cidadão, tentando subir para informante, coordenador ou defesa_civil
- **Contexto de uso:** notebook Linux com Firefox e DevTools, Burp Suite e curl, mais um Android com root. Tem boa conexão e age de madrugada.
- **Habilidade técnica:** 5
- **Objetivo:** criar locais falsos, reservar além da meta, reaproveitar códigos, ver os pedidos de medicamento, descobrir o endereço de alojamentos e de casas atingidas (RF-18) e tirar dados pessoais pelo assistente de IA ou pela API.
- **Frustrações e expectativas:** espera achar regras checadas só na tela, tabelas sem RLS e IDs em sequência.
- **Comportamentos:** lê o código JavaScript do site, chama o Supabase direto, dispara requisições em paralelo, tenta enganar o assistente com instruções escondidas e cria várias contas.

## 8. Jussara Pereira: atingida pela cheia, está num alojamento

- **Idade e ocupação:** 52 anos, diarista; a casa no Navegantes alagou e ela está com a neta de 3 anos no alojamento do salão comunitário
- **Papel:** cidadão sem conta (quem precisa de ajuda)
- **Contexto de uso:** celular emprestado ou o próprio, um Moto E com a tela trincada, pouca bateria e crédito pré-pago; usa o Wi-Fi do alojamento quando funciona.
- **Habilidade técnica:** 2
- **Objetivo:** saber onde conseguir fraldas, leite em pó e um colchão hoje, sem precisar explicar tudo de novo.
- **Frustrações e expectativas:** tem vergonha de pedir e medo de que o endereço da casa vazia apareça na internet. Não quer criar conta nem dar CPF. Espera uma resposta direta: onde ir e a que horas.
- **Comportamentos:** escreve no assistente como fala ("preciso de fralda pra minha neta, perdi tudo"), às vezes com o endereço da casa; pergunta mais de uma vez; desiste se a resposta mandar "doar". O app deve orientar a retirar no ponto de coleta mais próximo, sem pedir nem repetir o endereço dela (DEC-14).

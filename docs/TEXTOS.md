# Textos do produto

Redação pronta para aplicar: o Miguel leva as seções 1 e 2 para `src/lib/assistente/`, e o Felipe leva a seção 3 para as telas. Nada aqui tem CPF, telefone pessoal, endereço de afetado ou segredo (o repositório é público). Decisões citadas: `docs/PROJETO.md`.

## 1. Contexto do assistente (#80, item 5)

O `contexto.ts` atual (#85) está bom. Ajustes para ficar de acordo com a DEC-09, a DEC-11 e a DEC-14:

**Trocar** a linha dos rótulos de origem por:

```text
- Todo dado mostra a origem: "Verificado em {data} · Fonte: {quem}" (dado real), "Simulado · dado de demonstração" ou "Aguardando confirmação".
```

**Trocar** a linha dos selos por:

```text
- Selos de confiança do local: "Informado" (registrado por um informante verificado), "Confirmado pela comunidade" (outro informante ou coordenador esteve no local, a até 300 m, e mandou foto) e "Confirmado pela Defesa Civil".
```

**Acrescentar** depois de "Tipos de local":

```text
- Endereços: ponto de coleta mostra o endereço completo; área em recuperação mostra só a rua e o bairro; alojamento mostra só o bairro. Isso protege quem foi atingido.
```

**Acrescentar** uma seção nova, antes de "Reservas de doação":

```text
Quem precisa de ajuda:
- Se a pessoa foi atingida e precisa de algo (comida, água, roupa, colchão, produtos de higiene), oriente a retirar no ponto de coleta mais próximo. Não peça nem repita o endereço dela.
- Texto da orientação: "Para proteger quem foi atingido, não pedimos nem mostramos endereços de pessoas afetadas. Você pode retirar o que precisa no ponto de coleta mais próximo." Em seguida, indique os pontos de coleta da lista, se houver.
- Se não houver ponto de coleta ativo: "No momento não há ponto de coleta ativo perto de você. Ligue para a Defesa Civil: 199."
- Se houver risco de vida, a resposta começa por: Defesa Civil 199, Bombeiros 193, SAMU 192.
```

**Trocar** a pergunta frequente do alojamento por:

```text
- "Posso levar direto no alojamento?" Não: as doações vão para os pontos de coleta, e de lá seguem para os alojamentos. O endereço de alojamento não é público, para proteger quem está lá.
```

## 2. FAQ do plano B (#80; `faq.ts`)

**Problema principal:** quem escreve "preciso de comida" ou "perdi tudo" cai na entrada de doação, porque "comida" e "agua" estão nas palavras de doar, e recebe "Leve só o que está faltando". Precisa de uma entrada de **pedir ajuda**, conferida **antes** das de doação (logo depois de emergência):

```ts
{
  palavras: ["preciso de", "precisamos", "perdi", "nao tenho", "estou sem", "fui atingid", "desabrigad", "onde pego", "onde retiro", "receber doacao", "pedir ajuda"],
  resposta: passos(
    "Para proteger quem foi atingido, não pedimos nem mostramos endereços de pessoas afetadas.",
    "Veja no mapa o ponto de coleta mais próximo.",
    "Vá até lá e diga o que você precisa: a doação é entregue no ponto.",
    "Sem ponto de coleta perto? Ligue para a Defesa Civil: 199.",
  ),
},
```

Outros ajustes de redação:

| Entrada                 | Hoje                                                             | Proposta                                                                        | Por quê                                    |
| ----------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------ |
| Voluntariado, passo 2   | "Escolha uma tarefa com vagas e toque em Reservar."              | "Escolha uma tarefa com vagas e toque em Inscrever-se."                         | A tela de tarefas fala em inscrição        |
| Voluntariado, passo 3   | "No local, mostre o QR Code para fazer o check-in."              | "Na chegada, mostre o código da inscrição para quem coordena fazer o check-in." | O contexto fala em código; igualar os dois |
| Onde entregar, passo 3  | "Leve até o endereço que aparece na reserva."                    | "Leve ao ponto de coleta que aparece na reserva."                               | DEC-14: endereço só de ponto de coleta     |
| Onde entregar, abertura | "As doações vão para pontos de coleta, não para os alojamentos." | Manter.                                                                         | Já está de acordo com a DEC-14             |

Teste sugerido em `assistente.test.ts`: `responderFaq("preciso de comida, perdi tudo")` contém "ponto de coleta" e não contém "Leve só o que está faltando".

## 3. Estados das telas (#78, itens 2 e 7)

Tom: frase curta, diz o que aconteceu e o que fazer. Sem culpar a pessoa.

### Páginas

| Onde                                         | Título                      | Texto                                                                                          | Botão            |
| -------------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------- | ---------------- |
| `not-found.tsx`                              | Não encontramos esta página | O local pode ter sido fechado ou o link está incompleto.                                       | Voltar ao mapa   |
| `error.tsx`                                  | Algo deu errado             | Não conseguimos carregar agora. Tente de novo em instantes.                                    | Tentar de novo   |
| Sem conexão                                  | Você está sem internet      | Mostramos o que já estava carregado. Reservas e confirmações precisam de conexão por enquanto. | Tentar de novo   |
| Área restrita (ex.: `/defesa` sem permissão) | Área só para a Defesa Civil | Esta página é usada pela Defesa Civil para acompanhar os locais.                               | Voltar ao início |
| Sessão expirada                              | Sua sessão terminou         | Entre de novo para continuar.                                                                  | Entrar           |

### Carregando

| Onde                | Texto (leitor de tela e abaixo do esqueleto) |
| ------------------- | -------------------------------------------- |
| Mapa e lista        | Carregando o que falta…                      |
| Reservar            | Reservando…                                  |
| Confirmar entrega   | Confirmando…                                 |
| Inscrição em tarefa | Inscrevendo…                                 |

### Vazio

| Onde                       | Texto                                                                                        | Ação            |
| -------------------------- | -------------------------------------------------------------------------------------------- | --------------- |
| "O que falta", sem pedidos | Nenhum pedido aberto agora. Quando um local precisar de algo, aparece aqui.                  | Ver tarefas     |
| Busca sem resultado        | Nada encontrado para "{termo}". Tente o nome do item ou do bairro.                           | Limpar busca    |
| Minhas reservas            | Você não tem reservas ativas.                                                                | Ver o que falta |
| Doar tempo                 | Nenhuma tarefa aberta agora. Quando um local precisar de voluntários, a tarefa aparece aqui. | —               |
| Receber (coordenador)      | Nenhuma entrega esperada agora.                                                              | —               |

### Erros de ação

| Situação                        | Texto                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------ |
| Reservar mais que o saldo       | Só faltam {saldo}. Ajuste a quantidade.                                                          |
| Limite de 5 reservas            | Você já tem 5 reservas abertas. Entregue ou cancele alguma antes de reservar outra.              |
| Pedido fechou durante a reserva | Este pedido acabou de ser atendido. Veja outros itens em "O que falta".                          |
| Código de entrega inválido      | Código não encontrado. Confira os 6 dígitos ou peça o QR.                                        |
| Código já usado                 | Esta entrega já foi confirmada.                                                                  |
| Tarefa lotada                   | As vagas acabaram. Veja outras tarefas em "Doar tempo".                                          |
| Foto grande ou formato inválido | Use uma foto JPG, PNG ou WEBP de até 5 MB.                                                       |
| Localização negada (DEC-11)     | Para confirmar o local precisamos saber que você está lá. Permita a localização e tente de novo. |
| Longe do local (DEC-11)         | Você está a mais de 300 m deste local. Chegue mais perto para confirmar.                         |

### Confirmações

| Ação                  | Pergunta                                                        | Botões                    |
| --------------------- | --------------------------------------------------------------- | ------------------------- |
| Cancelar reserva      | Cancelar a reserva de {qtd} × {item}?                           | Cancelar reserva / Voltar |
| Cancelar inscrição    | Sair da tarefa "{título}"? A vaga fica livre para outra pessoa. | Sair da tarefa / Voltar   |
| Pausar (Defesa Civil) | Pausar "{item}"? Ele some da lista pública na hora.             | Pausar / Voltar           |

Depois de reservar, o título "Reserva confirmada" vira **"Reserva feita"**, para não confundir com o passo "Confirmado por QR".

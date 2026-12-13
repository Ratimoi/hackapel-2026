# Paleta principal

Cores do AjudaAI, ligadas ao tema (água da enchente, ajuda que chega, alerta e a areia que fica depois). Os valores vivem em `src/app/globals.css` como variáveis e como classes do Tailwind (`bg-azul`, `text-verde-escuro`...). **Não use hex solto nos componentes:** use sempre o token.

| Papel     | Nome (token)             | Valor     | Quando usar                                         |
| --------- | ------------------------ | --------- | --------------------------------------------------- |
| Principal | Água (`azul`)            | `#0f6fdb` | Ações, links, botões primários, foco, marca         |
| Principal | Maré (`azul-escuro`)     | `#0b3f85` | Texto de marca, fundos escuros, apoio ao azul claro |
| Apoio     | Esperança (`verde`)      | `#0e8a5a` | Atendido, meta atingida, entrega confirmada         |
| Alerta    | Âmbar (`amarelo`)        | `#f5b700` | Avisos, "ambiente de demonstração", atenção         |
| Urgência  | Urgência (`vermelho`)    | `#d92d20` | Só para urgente, erro e ação destrutiva             |
| Fundo     | Areia (`areia`, `fundo`) | `#efebe3` | Fundo da página e do mapa enquanto carrega          |
| Texto     | Tinta (`tinta`)          | `#15171a` | Texto principal                                     |

Cada cor tem uma versão `-claro` (fundo de selo e aviso) e, quando precisa de texto legível sobre ela, uma `-escuro`:

- `azul-claro` `#dcebff`; `verde-claro` `#d9f2e6` com texto `verde-escuro` `#0a6b46`;
- `amarelo-claro` `#fff3c7` com texto `amarelo-escuro` `#5c4400`;
- `laranja-claro` `#fce9d2` com texto `laranja-escuro` `#8a4a05`;
- `vermelho-claro` `#fde3e0` com texto `vermelho-escuro` `#b42318`.

## Regras

1. Azul é a ação; verde é "resolvido"; âmbar é "atenção"; vermelho é só urgência. Não troque os significados.
2. Texto sobre fundo claro usa o par `-escuro` correspondente (contraste mínimo de 4,5:1).
3. Cor nunca é a única pista: urgente também diz "Urgente", atendido também diz "Confirmada".
4. O roxo (`roxo`) existe para o selo "Confirmado pela comunidade"; não é cor de marca.

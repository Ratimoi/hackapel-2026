# Assistente de IA

Responde a quem quer ajudar como doar itens ou ser voluntário. Fica no início do site.

## Como usar no front

`POST /api/assistente` (rota pública, sem login)

```json
{
  "pergunta": "Posso doar roupa?",
  "historico": [
    { "papel": "usuario", "texto": "Oi" },
    { "papel": "assistente", "texto": "Olá! Como posso ajudar?" }
  ]
}
```

| Status | Corpo                                            | Quando                                                        |
| ------ | ------------------------------------------------ | ------------------------------------------------------------- |
| 200    | `{ "resposta": string, "fonte": "ia" \| "faq" }` | Sempre que a pergunta é válida                                |
| 400    | `{ "erro": string }`                             | Pergunta vazia, acima de 500 caracteres ou histórico inválido |
| 429    | `{ "erro": string }`                             | Mais de 10 perguntas por minuto do mesmo visitante            |

- `historico` é opcional; só as últimas 6 mensagens são usadas.
- `fonte: "faq"` indica resposta fixa (plano B). O front pode mostrar um aviso discreto, como "resposta automática".
- Os tipos estão em `src/lib/assistente/tipos.ts`.

## Configuração

Em `.env.local` (nunca commitado):

```
GEMINI_API_KEY=sua-chave
GEMINI_MODEL=            # opcional, padrão gemini-3.5-flash-lite
```

Chave gratuita em https://aistudio.google.com/apikey. Na Vercel, cadastrar a mesma variável em Settings → Environment Variables. Nunca usar o prefixo `NEXT_PUBLIC_`.

## Como funciona

1. A rota valida a pergunta e aplica o limite por visitante.
2. Monta a instrução com as **regras da Defesa Civil** (`regras.ts`), o **contexto** (`contexto.ts`) e as **necessidades ativas** (`necessidades.ts`).
3. Remove CPF, telefone, e-mail, CEP e endereço com número do texto antes de enviar ao Gemini (no plano gratuito, o Google pode usar o conteúdo enviado).
4. Se a chave faltar, a API falhar, demorar mais de 10 s ou a cota acabar, responde pelo FAQ fixo (`faq.ts`). A rota nunca devolve erro por causa da IA.

## Contexto e formato das respostas

- **`contexto.ts`**: o que a IA precisa saber para orientar: abas do site, tipos de local e selos, regras de reserva (conta obrigatória, vale 2 h, até 5 abertas, cancelar em "Minhas reservas"), voluntariado (inscrição, código no check-in, o que levar), como virar informante, Pelotas e as cheias de 2024 (dados públicos do material do desafio) e perguntas frequentes. Ao mudar uma regra no banco, atualize este arquivo.
- **Regras de segurança** (medicamento, Pix, dados pessoais, ignorar pedidos para mudar as regras) ficam em `regras.ts`, antes do contexto, e não no contexto. O teste garante que continuam na instrução.
- **Formato:** uma frase curta e até 4 passos numerados, em texto simples (a tela não lê Markdown), com os nomes reais dos botões. Telefones de emergência só quando a pergunta fala de risco. O FAQ do plano B (`faq.ts`) segue o mesmo formato.

## Privacidade dos afetados (DEC-14, RF-18)

- Só o endereço de **ponto de coleta** vai ao Gemini (`necessidades.ts`). De área em recuperação e de alojamento vai só o nome do local, mesmo que o banco devolva o endereço.
- A instrução (`regras.ts`) traz a regra, a lista de pontos de coleta ativos e o texto da DEC-14 para quem diz precisar de ajuda: o bot não pergunta onde a pessoa mora e manda retirar no ponto de coleta mais próximo, ou ligar 199 se não houver ponto ativo. Sem a localização da pessoa, não cita distância.
- O FAQ tem a mesma orientação para "preciso de ajuda", "fui atingido", "desabrigado" e parecidos.
- O filtro de dados pessoais tira endereço com número ("Rua X, 120") e CEP da pergunta. Rua sem número (público pela DEC-14) fica.

- Não coloque CPF, telefone pessoal, e-mail ou segredo no contexto: o repositório é público (há teste para isso).

## Estado

**Pronto (na `main`):**

- Rota pública com validação, limite por visitante e remoção de dados pessoais.
- Gemini `gemini-3.5-flash-lite` (o `gemini-2.5-flash` não está mais disponível para contas novas).
- Plano B por FAQ, inclusive se o banco cair: sem a lista de necessidades a IA ainda responde, sem inventar itens.
- Leitura das necessidades ativas do Supabase, sem medicamentos.
- 20 testes em `assistente.test.ts`.

**Testado com chave real** (12/12): remédio e Pix recusados, voluntário com caminhonete orientado a reservar vaga, telefone removido antes de ir ao Google, pergunta fora do tema recusada. Todas com `fonte: "ia"`.

**Falta:**

- **Chat na tela inicial**: nenhuma página chama a rota ainda (tela: dono de `src/app/`).
- **`GEMINI_API_KEY` na Vercel**: sem ela, o site publicado responde só pelo FAQ.

## Pendências técnicas

- `buscarNecessidadesAtivas()` lê `necessidades` do Supabase com a sessão do visitante (nunca a `service_role`). O filtro `categoria <> medicamento` é explícito: se quem pergunta for da Defesa Civil, a RLS devolveria medicamentos, e eles não podem ir ao Gemini.
- O limite por visitante fica em memória: na Vercel cada instância tem o seu, então é uma proteção aproximada.
- Q3 respondida: a API do Gemini não é software livre, mas foi aceita para o Hackapel. Para adotar o sistema de verdade, trocar por um modelo local; a troca fica restrita a `gemini.ts`.
- Barreira extra de medicamento: `resumir()` descarta itens que parecem medicamento (`src/lib/ia/medicamento.ts`), mesmo que o banco devolva.
- IA de apoio à Defesa Civil (panorama por zona e sinais): ver `src/lib/ia/README.md`.

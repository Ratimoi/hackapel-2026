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
2. Monta a instrução com as **regras da Defesa Civil** (`regras.ts`) e as **necessidades ativas** (`necessidades.ts`).
3. Remove CPF, telefone e e-mail do texto antes de enviar ao Gemini (no plano gratuito, o Google pode usar o conteúdo enviado).
4. Se a chave faltar, a API falhar, demorar mais de 10 s ou a cota acabar, responde pelo FAQ fixo (`faq.ts`). A rota nunca devolve erro por causa da IA.

## Pendências

- `buscarNecessidadesAtivas()` lê `necessidades` do Supabase com a sessão do visitante (nunca a `service_role`). O filtro `categoria <> medicamento` é explícito: se quem pergunta for da Defesa Civil, a RLS devolveria medicamentos, e eles não podem ir ao Gemini.
- O limite por visitante fica em memória: na Vercel cada instância tem o seu, então é uma proteção aproximada.
- Q3 do `REQUIREMENTS.md`: confirmar se API de IA externa conta como software livre. A troca de provedor fica restrita a `gemini.ts`.

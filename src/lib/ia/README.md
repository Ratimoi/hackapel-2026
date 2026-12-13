# IA de apoio à Defesa Civil (RF-15)

Dá à Defesa Civil uma **situação geral das zonas afetadas** e aponta o que merece conferência. Quem decide é sempre a Defesa Civil: nada é removido ou alterado automaticamente.

## O que entrega

`panoramaDefesaCivil()` (em `index.ts`, só no servidor e só para o perfil `defesa_civil`) devolve:

```ts
{ saida: Panorama, explicacao: string, origem: "ia" | "regras" }
```

- **Zonas:** locais a até 1,5 km uns dos outros formam uma zona (o banco não tem bairro). Para cada zona: locais por tipo, pedidos abertos, % atendido, pedidos que vencem em 24 h, os 3 itens mais urgentes, pedidos de medicamento (só contagem) e se é dado simulado. As mais críticas vêm primeiro.
- **Sinais**, só por regras:
  - **duplicado:** nomes parecidos a até 200 m, mesmo endereço, ou nomes quase iguais sem coordenada;
    - **Endereço real (DEC-14):** alojamento e área em recuperação têm na tabela pública só o bairro (ou a rua sem número) e a coordenada do bairro. O painel troca por `local_completo` antes das regras (`endereco-real.ts`); sem o real, o local fica `aproximado` e não entra nas comparações de distância e endereço. O endereço real nunca vai ao Gemini.
  - **fora do padrão:** meta mais de 5x a mediana dos outros pedidos do mesmo item, ou 1.000+ quando não há com o que comparar.
- **Explicação:** a IA escreve o panorama em até 6 frases usando só os números calculados. Se a IA falhar (sem chave, timeout de 10 s, cota), sai um texto por regras com os mesmos números.

Para mostrar na tela: `src/components/panorama-ia.tsx`, dentro de `<Suspense>` em `/defesa`.

## Regras de segurança

- **Medicamentos (RF-08):** nunca vão ao Gemini. Há duas barreiras: a consulta e `pareceMedicamento()` (categoria ou nome, como "insulina" ou "dipirona"). A Defesa Civil vê só a contagem por zona.
- Nenhum dado pessoal vai à IA: só nomes de locais, itens e números.
- Saída de IA nunca é dado oficial nem instrução de emergência (DEC-03).

## Software livre (Q3)

A API do Gemini **não** é software livre. Foi aceita para o Hackapel. Para adotar o sistema de verdade, a IA precisa rodar localmente (por exemplo, um modelo aberto via Ollama). A troca fica restrita a `src/lib/assistente/gemini.ts`, que é o único ponto que chama o provedor. Números e sinais já não dependem de IA.

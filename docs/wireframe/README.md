# Wireframe de baixa fidelidade

Documenta o site como ele está (estrutura e fluxo), em tons de cinza: caixas, "X" no lugar de mapa/foto/QR e linhas no lugar de texto. Texto escrito só em títulos e botões.

A versão anterior, mais detalhada (média fidelidade, com textos reais), está em `media-fidelidade/`.

- `index.html`: todas as telas e o fluxo; abra no navegador.
- `png/`: uma imagem por tela, para a apresentação.
- `wireframe.excalidraw`: o mesmo conteúdo, editável em [excalidraw.com](https://excalidraw.com) (menu → Abrir).
- `telas/`: os SVGs.

| Arquivo               | Tela                                                               |
| --------------------- | ------------------------------------------------------------------ |
| `00-fluxo`            | Fluxo: doar, pedir ajuda, doar tempo e o que é só da equipe        |
| `01-inicio`           | Início (desktop): mapa, "Preciso de ajuda", filtros e assistente   |
| `01m-inicio-celular`  | Início no celular                                                  |
| `02-local`            | Detalhe do local: confirmar pela comunidade, editar pedido e local |
| `03-reservar`         | Reservar: prazo de 2 h e aviso sem internet                        |
| `04-qr`               | "Reserva feita" com QR e cancelamento com confirmação              |
| `05-doar-tempo`       | Doar tempo: tarefas com vagas e inscrição                          |
| `06-receber`          | Receber: QR, código e fila de confirmações sem internet            |
| `07-defesa-civil`     | Defesa Civil: panorama, lateral, origem e confirmações             |
| `08-preciso-de-ajuda` | Preciso de ajuda: ponto de coleta mais próximo e atalho da equipe  |
| `09-novo-local`       | Novo local com foto (aviso, confirmação e metadados removidos)     |
| `10-usuarios-papeis`  | Usuários e papéis (Defesa Civil)                                   |
| `11-transparencia`    | Transparência: pedido e entregue por local                         |

Estado de 2026-12-13 (marca AjudaAI). A tela 8 mostra o atalho da equipe, que ainda não foi para a `main`.

Números nos círculos escuros ligam o elemento à anotação ao lado (no máximo 4 por tela).

## Atualizar

```
python docs/wireframe/gerar.py
powershell -ExecutionPolicy Bypass -File docs/wireframe/exportar-png.ps1
```

O primeiro gera `telas/`, `index.html` e o `.excalidraw` (usa as formas de `media-fidelidade/gerar.py`); o segundo exporta os PNGs com o Edge.

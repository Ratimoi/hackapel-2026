"""Gera o wireframe de baixa fidelidade do Pelotas Resiliente.

Um único modelo de formas vira:
  - telas/*.svg + index.html (abre no navegador)
  - wireframe.excalidraw (abre e edita em excalidraw.com)
Os PNGs saem de exportar-png.ps1 (Edge headless).

Rodar:  python docs/wireframe/media-fidelidade/gerar.py
"""

import json
import random
import textwrap
from html import escape
from pathlib import Path

AQUI = Path(__file__).parent
random.seed(7)

# Tons de cinza
TINTA = "#222222"
TRACO = "#555555"
CLARO = "#f2f2f2"
MEDIO = "#d6d6d6"
ESCURO = "#4a4a4a"
NOTA = "#fafafa"
BRANCO = "#ffffff"


def quebra(texto, largura):
    linhas = []
    for par in texto.split("\n"):
        linhas += textwrap.wrap(par, largura) or [""]
    return linhas


class Prancha:
    """Uma prancha (tela ou fluxo). Coordenadas locais; o excalidraw recebe deslocamento."""

    def __init__(self, nome, titulo, w, h):
        self.nome, self.titulo, self.w, self.h = nome, titulo, w, h
        self.ops = []

    # ---------- primitivas ----------
    def ret(self, x, y, w, h, fill=BRANCO, stroke=TRACO, r=0, dash=False, sw=1.5):
        self.ops.append(("ret", dict(x=x, y=y, w=w, h=h, fill=fill, stroke=stroke, r=r, dash=dash, sw=sw)))

    def txt(self, x, y, s, size=14, bold=False, cor=TINTA, centro=False, mono=False):
        self.ops.append(("txt", dict(x=x, y=y, s=s, size=size, bold=bold, cor=cor, centro=centro, mono=mono)))

    def circ(self, cx, cy, r, fill=BRANCO, stroke=TRACO, dash=False):
        self.ops.append(("circ", dict(cx=cx, cy=cy, r=r, fill=fill, stroke=stroke, dash=dash)))

    def linha(self, pts, dash=False, seta=False, cor=TRACO, sw=1.5):
        self.ops.append(("linha", dict(pts=pts, dash=dash, seta=seta, cor=cor, sw=sw)))

    # ---------- compostos ----------
    def img(self, x, y, w, h, rotulo=None, fill=CLARO):
        self.ret(x, y, w, h, fill=fill)
        self.linha([(x, y), (x + w, y + h)], cor="#9a9a9a", sw=1)
        self.linha([(x + w, y), (x, y + h)], cor="#9a9a9a", sw=1)
        if rotulo:
            lw = len(rotulo) * 7 + 16
            self.ret(x + w / 2 - lw / 2, y + h / 2 - 13, lw, 26, fill=BRANCO, stroke="#9a9a9a")
            self.txt(x + w / 2, y + h / 2 - 8, rotulo, 12, cor=TRACO, centro=True)

    def btn(self, x, y, w, h, rotulo, tipo="pri", size=13):
        if tipo == "pri":
            self.ret(x, y, w, h, fill=ESCURO, stroke=ESCURO, r=h / 2)
            cor = BRANCO
        elif tipo == "off":
            self.ret(x, y, w, h, fill=BRANCO, stroke="#aaaaaa", r=h / 2, dash=True)
            cor = "#888888"
        else:
            self.ret(x, y, w, h, fill=BRANCO, stroke=TRACO, r=h / 2)
            cor = TINTA
        self.txt(x + w / 2, y + h / 2 - size * 0.62, rotulo, size, bold=True, cor=cor, centro=True)

    def pilula(self, x, y, rotulo, size=11, escura=False):
        w = len(rotulo) * size * 0.58 + 18
        self.ret(x, y, w, size + 10, fill=ESCURO if escura else MEDIO, stroke=ESCURO if escura else "#999", r=(size + 10) / 2)
        self.txt(x + w / 2, y + 4, rotulo, size, bold=True, cor=BRANCO if escura else TINTA, centro=True)
        return w

    def campo(self, x, y, w, h, texto, mono=False, size=14):
        self.ret(x, y, w, h, fill=CLARO, stroke="#999", r=10)
        if mono:
            self.txt(x + w / 2, y + h / 2 - size * 0.62, texto, size, cor=TINTA, centro=True, mono=True)
        else:
            self.txt(x + 12, y + h / 2 - size * 0.62, texto, size, cor="#777")

    def barra(self, x, y, w, entregue, reservado):
        self.ret(x, y, w, 9, fill=BRANCO, stroke="#999", r=4)
        self.ret(x, y, w * entregue, 9, fill=ESCURO, stroke=ESCURO, r=4)
        self.ret(x + w * entregue, y, w * reservado, 9, fill="#a8a8a8", stroke="#a8a8a8")

    def icone(self, x, y, s=30):
        self.ret(x, y, s, s, fill=MEDIO, stroke=TRACO, r=8)

    def check(self, x, y, rotulo):
        self.ret(x, y, 16, 16, fill=BRANCO, stroke=TRACO, r=3)
        self.txt(x + 24, y, rotulo, 13, cor=TINTA)

    def nota(self, n, alvo, caixa, texto, larg=300):
        """Marcador numerado no elemento + nota com o mesmo número na coluna lateral."""
        ax, ay = alvo
        nx, ny = caixa
        linhas = quebra(texto, int(larg / 7.2))
        h = 14 + len(linhas) * 17
        self.ret(nx, ny, larg, h, fill=NOTA, stroke="#888", dash=True, r=6)
        self.txt(nx + 34, ny + 8, "\n".join(linhas), 13, cor=TINTA)
        self.circ(nx + 16, ny + 15, 11, fill=ESCURO, stroke=ESCURO)
        self.txt(nx + 16, ny + 7, str(n), 12, bold=True, cor=BRANCO, centro=True)
        self.circ(ax, ay, 11, fill=ESCURO, stroke=BRANCO)
        self.txt(ax, ay - 8, str(n), 12, bold=True, cor=BRANCO, centro=True)
        return ny + h + 12

    # ---------- molduras ----------
    def cabecalho(self, sub):
        self.txt(20, 16, self.titulo, 22, bold=True)
        self.txt(20, 44, sub, 13, cor="#666")

    def navegador(self, x, y, w, h, url):
        self.ret(x, y, w, h, fill=BRANCO, stroke=TINTA, sw=2, r=6)
        self.ret(x, y, w, 32, fill=MEDIO, stroke=TINTA, sw=2, r=6)
        for i in range(3):
            self.circ(x + 16 + i * 16, y + 16, 5, fill=BRANCO)
        self.ret(x + 80, y + 7, 420, 18, fill=BRANCO, stroke="#999", r=9)
        self.txt(x + 92, y + 9, url, 11, cor="#666")
        return y + 32

    def nav(self, x, y, w, ativo="", logado=True, defesa=False, informante=False):
        """Topo do site: logo, menu em pílula e conta."""
        self.ret(x + 20, y + 16, 22, 22, fill=MEDIO, stroke=TRACO, r=6)
        self.txt(x + 50, y + 18, "Pelotas Resiliente", 16, bold=True)
        itens = ["Doar itens", "Doar tempo", "Receber", "Transparência"]
        if logado:
            itens.append("Minhas reservas")
        if defesa:
            itens.append("Defesa Civil")
        larg = [len(i) * 7.3 + 26 for i in itens]
        total = sum(larg) + 12
        px = x + w / 2 - total / 2
        self.ret(px, y + 10, total, 36, fill=CLARO, stroke=TRACO, r=18)
        cx = px + 6
        for i, lw in zip(itens, larg):
            if i == ativo:
                self.ret(cx, y + 14, lw, 28, fill=BRANCO, stroke=TINTA, r=14)
            self.txt(cx + lw / 2, y + 21, i, 12.5, bold=(i == ativo),
                     cor="#999" if i == "Doar tempo" and ativo != i else TINTA, centro=True)
            cx += lw
        rx = x + w - 20
        if logado:
            self.ret(rx - (130 if informante else 96), y + 10, 130 if informante else 96, 36, fill=CLARO, stroke=TRACO, r=18)
            if informante:
                self.circ(rx - 110, y + 28, 13, fill=ESCURO)
                self.txt(rx - 110, y + 19, "+", 15, bold=True, cor=BRANCO, centro=True)
            self.circ(rx - 76, y + 28, 13, fill=ESCURO)
            self.txt(rx - 76, y + 21, "MI", 11, bold=True, cor=BRANCO, centro=True)
            self.txt(rx - 54, y + 21, "Sair", 12.5)
        else:
            self.btn(rx - 80, y + 12, 72, 32, "Entrar")
        return px, total


# =====================================================================
# TELAS
# =====================================================================
FX, FY, FW, FH = 20, 70, 1280, 800  # moldura do navegador
NX = 1330  # coluna de notas
W, H = 1660, 900


def tela_inicio():
    p = Prancha("01-inicio", "1 · Início — mapa + \"Como você quer ajudar?\" + assistente de IA", W, H)
    p.cabecalho("Rota /  ·  desktop  ·  assistente aberto")
    top = p.navegador(FX, FY, FW, FH, "pelotas-resiliente.app/")
    p.img(FX, top, FW, FH - 32, None)
    p.txt(FX + 820, top + 520, "MAPA (Leaflet) — pinos dos locais de ajuda", 13, cor="#777", centro=True)
    for (px_, py_) in [(560, 300), (700, 420), (860, 360), (640, 560), (980, 520), (760, 650)]:
        p.circ(FX + px_, top + py_, 12, fill=MEDIO)
    p.circ(FX + 700, top + 420, 16, fill=ESCURO)
    nav_x, nav_w = p.nav(FX, top, FW, ativo="Doar itens", logado=False)

    # painel lateral
    ax, ay, aw = FX + 20, top + 92, 340
    p.ret(ax, ay, aw, 670, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(ax + 18, ay + 18, "Como você quer ajudar?", 18, bold=True)
    p.btn(ax + 18, ay + 50, 148, 42, "Doar itens")
    p.btn(ax + 174, ay + 50, 148, 42, "Doar tempo", "off")
    p.btn(ax + 18, ay + 104, 190, 32, "Ordenar por perto de mim", "sec", 12)
    p.campo(ax + 18, ay + 148, aw - 36, 44, "Buscar locais, ruas ou itens")
    cx = ax + 18
    for i, c in enumerate(["Todos 6", "Urgente 2", "Confirmados 4"]):
        cx += p.pilula(cx, ay + 206, c, 12, escura=(i == 0)) + 8
    p.txt(ax + 18, ay + 248, "Precisam agora", 15, bold=True)
    p.txt(ax + aw - 18 - 62, ay + 250, "Ver todos", 12.5, bold=True, cor=TRACO)
    linhas = [
        ("Escola Ferreira Vianna", "Ponto de coleta · Água 40/100 · a 1,2 km · urgente"),
        ("Salão Comunitário Navegantes", "Alojamento · Cobertores 12/50 · a 2,0 km"),
        ("Ginásio do Laranjal", "Alojamento · Fraldas G 8/30 · urgente"),
        ("Rua Gonçalves Chaves", "Área em recuperação · Rodos 3/20"),
        ("Igreja do Fragata", "Ponto de coleta · Arroz 5 kg 22/60"),
        ("Clube Brilhante", "Ponto de coleta · Ração 10/40"),
    ]
    ly = ay + 280
    for nome, sub in linhas:
        p.linha([(ax + 18, ly), (ax + aw - 18, ly)], cor="#ccc", sw=1)
        p.icone(ax + 20, ly + 10)
        p.txt(ax + 60, ly + 9, nome, 13.5, bold=True)
        p.txt(ax + 60, ly + 28, sub, 11, cor="#666")
        p.txt(ax + aw - 30, ly + 12, "›", 18, cor="#888")
        ly += 62

    # cartão do local selecionado
    sx, sy = ax + aw + 12, top + 520
    p.ret(sx, sy, 300, 236, fill=BRANCO, stroke=TINTA, r=22, sw=2)
    p.icone(sx + 14, sy + 14, 40)
    p.txt(sx + 64, sy + 14, "Salão Comunitário Navegantes", 14, bold=True)
    w1 = p.pilula(sx + 64, sy + 36, "Confirmado pela Defesa Civil", 10)
    p.txt(sx + 64 + w1 + 6, sy + 39, "Real", 11, cor="#666")
    p.txt(sx + 14, sy + 76, "Cobertores", 13, bold=True)
    p.txt(sx + 286, sy + 76, "12 de 50", 13, bold=True)
    p.ops[-1][1]["x"] -= 60
    p.barra(sx + 14, sy + 98, 272, 0.24, 0.16)
    p.txt(sx + 14, sy + 114, "8 reservados", 11.5, cor="#666")
    p.txt(sx + 230, sy + 114, "faltam 38", 11.5, cor="#666")
    p.btn(sx + 14, sy + 170, 272, 48, "Ver o que falta e reservar", size=14)

    # assistente
    bx = FX + FW - 12 - 360
    p.btn(FX + FW - 12 - 150, top + 92, 150, 40, "Fechar assistente", "pri", 12.5)
    py_ = top + 140
    p.ret(bx, py_, 360, 400, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(bx + 14, py_ + 14, "Respostas sobre doação e necessidades\nabertas. Não informe dados pessoais.", 12, cor="#555")
    p.ret(bx + 130, py_ + 62, 216, 34, fill=ESCURO, stroke=ESCURO, r=16)
    p.txt(bx + 142, py_ + 70, "Quero ajudar com meu tempo", 13, cor=BRANCO)
    p.ret(bx + 14, py_ + 108, 300, 150, fill=CLARO, stroke="#999", r=16)
    p.txt(bx + 26, py_ + 118,
          "Que bom que você quer ajudar!\n1. Toque em Doar tempo no topo.\n2. Escolha uma tarefa com vagas.\n3. Reserve a vaga.\n4. Faça check-in por QR no local.\nMedicamentos: só a Defesa Civil.", 13)
    p.txt(bx + 14, py_ + 270, "Pensando…", 12, cor="#888")
    p.campo(bx + 14, py_ + 338, 250, 44, "Sua pergunta")
    p.btn(bx + 272, py_ + 340, 74, 40, "Enviar")

    y = 70
    y = p.nota(1, (nav_x - 4, top + 28), (NX, y), "Menu do topo. \"Minhas reservas\" aparece só com login; \"Defesa Civil\" só para esse papel.")
    y = p.nota(2, (ax + 18 + 74, ay + 50), (NX, y), "Doar itens: abre a lista \"O que falta\".")
    y = p.nota(3, (ax + 174 + 74, ay + 92), (NX, y), "Doar tempo: hoje aparece \"Em breve\" (tela 5 está planejada).")
    y = p.nota(4, (ax + 208, ay + 120), (NX, y), "Ordena pela distância (pede a localização).")
    y = p.nota(5, (ax + aw - 18, ay + 216), (NX, y), "Busca e filtros mudam a lista e os pinos do mapa juntos.")
    y = p.nota(6, (ax + aw - 18, ay + 300), (NX, y), "Ordem: urgentes, depois mais perto, depois o que vence antes. Clicar seleciona o local.")
    y = p.nota(7, (FX + 700, top + 420), (NX, y), "Pino = local de ajuda. O pino escuro é o selecionado.")
    y = p.nota(8, (sx + 286, sy + 102), (NX, y), "Barra escura = entregue; clara = reservado. Item some ao atingir a meta.")
    y = p.nota(9, (FX + FW - 12 - 150, top + 112), (NX, y), "Abre o assistente de IA (Gemini). Plano B: respostas por FAQ.")
    y = p.nota(10, (bx + 314, py_ + 180), (NX, y), "Responde em passos curtos e leva a \"Doar tempo\" ou \"Doar itens\".")
    return p


def tela_inicio_celular():
    p = Prancha("01m-inicio-celular", "1m · Início no celular", 900, 940)
    p.cabecalho("Rota /  ·  celular (390 px)  ·  painel vira gaveta embaixo")
    x0, y0, w, h = 40, 80, 390, 820
    p.ret(x0 - 12, y0 - 12, w + 24, h + 24, fill=MEDIO, stroke=TINTA, r=40, sw=2)
    p.ret(x0, y0, w, h, fill=BRANCO, stroke=TINTA, r=28)
    p.img(x0, y0 + 30, w, h - 60, None)
    p.txt(x0 + w / 2, y0 + 250, "MAPA", 13, cor="#777", centro=True)
    for (a, b) in [(80, 200), (200, 300), (300, 210), (150, 380)]:
        p.circ(x0 + a, y0 + b, 11, fill=MEDIO)
    # topo
    p.ret(x0 + 14, y0 + 40, 20, 20, fill=MEDIO, stroke=TRACO, r=5)
    p.txt(x0 + 40, y0 + 41, "Pelotas Resiliente", 15, bold=True)
    p.btn(x0 + w - 84, y0 + 36, 70, 30, "Entrar", size=12)
    p.ret(x0 + 14, y0 + 76, w - 28, 64, fill=CLARO, stroke=TRACO, r=20)
    p.txt(x0 + w / 2, y0 + 86, "Doar itens · Doar tempo · Receber", 12.5, centro=True)
    p.txt(x0 + w / 2, y0 + 112, "Transparência", 12.5, centro=True)
    p.btn(x0 + w - 200, y0 + 152, 186, 36, "Perguntar ao assistente", size=12)
    # gaveta
    gy = y0 + 430
    p.ret(x0 + 10, gy, w - 20, 370, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(x0 + 26, gy + 16, "Como você quer ajudar?", 17, bold=True)
    p.btn(x0 + 26, gy + 46, 165, 40, "Doar itens")
    p.btn(x0 + 199, gy + 46, 165, 40, "Doar tempo", "off")
    p.btn(x0 + 26, gy + 96, 180, 30, "Ordenar por perto de mim", "sec", 11.5)
    p.campo(x0 + 26, gy + 136, w - 52, 40, "Buscar locais, ruas ou itens", size=13)
    cx = x0 + 26
    for i, c in enumerate(["Todos 6", "Urgente 2", "Confirmados 4"]):
        cx += p.pilula(cx, gy + 186, c, 11.5, escura=(i == 0)) + 8
    p.txt(x0 + 26, gy + 222, "Precisam agora", 14, bold=True)
    ly = gy + 248
    for nome, sub in [("Escola Ferreira Vianna", "Ponto de coleta · Água 40/100 · urgente"),
                      ("Salão Comunitário Navegantes", "Alojamento · Cobertores 12/50")]:
        p.linha([(x0 + 26, ly), (x0 + w - 26, ly)], cor="#ccc", sw=1)
        p.icone(x0 + 28, ly + 10, 28)
        p.txt(x0 + 66, ly + 8, nome, 13, bold=True)
        p.txt(x0 + 66, ly + 27, sub, 11, cor="#666")
        ly += 56
    NXm = 480
    y = 90
    y = p.nota(1, (x0 + w - 14, y0 + 108), (NXm, y), "O menu quebra em duas linhas no celular.", 380)
    y = p.nota(2, (x0 + w - 200, y0 + 170), (NXm, y), "Abre o assistente de IA (mesmo chat do desktop, sobre o mapa).", 380)
    y = p.nota(3, (x0 + w - 20, gy + 30), (NXm, y), "Painel \"Como você quer ajudar?\" vira gaveta na parte de baixo (até 45% da tela); a lista rola dentro dela.", 380)
    y = p.nota(4, (x0 + 220, y0 + 300), (NXm, y), "O mapa fica atrás, em tela cheia. Tocar num local abre o cartão no topo.", 380)
    return p


def tela_local():
    p = Prancha("02-local", "2 · Detalhe do local", W, H)
    p.cabecalho("Rota /locais/[id]  ·  visão de quem coordena o local (o doador não vê a parte de coordenação)")
    top = p.navegador(FX, FY, FW, FH, "pelotas-resiliente.app/locais/…")
    p.ret(FX, top, FW, FH - 32, fill=CLARO, stroke=CLARO)
    p.nav(FX, top, FW, ativo="Doar itens", informante=True)
    ax, ay = FX + 20, top + 66
    p.ret(ax, ay, 400, 690, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(ax + 16, ay + 16, "‹ Voltar à lista", 13, bold=True, cor=TRACO)
    p.img(ax + 16, ay + 44, 368, 190, "Foto do local")
    p.icone(ax + 16, ay + 250, 44)
    p.txt(ax + 70, ay + 248, "Salão Comunitário Navegantes", 20, bold=True)
    p.pilula(ax + 70, ay + 278, "Confirmado pela Defesa Civil", 11)
    p.txt(ax + 16, ay + 316, "Alojamento · Rua Benjamin Constant, 1200", 13.5, cor="#444")
    p.txt(ax + 16, ay + 338, "Informado por Neusa F.", 13.5, cor="#444")
    p.txt(ax + 16, ay + 360, "Verificado em 12/12 14:30 · Fonte: Defesa Civil", 13, cor="#777")
    p.btn(ax + 16, ay + 396, 368, 44, "Como chegar", "sec")

    rx, rw = ax + 416, FW - 40 - 416
    p.ret(rx, ay, rw, 400, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(rx + 22, ay + 18, "O que falta", 16, bold=True)
    cards = [("Cobertores", "12 de 50", "8 reservados · faltam 30", "Urgente · expira em 5 h", 0.24, 0.16),
             ("Água potável (1,5 L)", "40 de 100", "12 reservados · faltam 48", "Expira em 1 dia", 0.4, 0.12)]
    cy = ay + 48
    for item, qt, a, b, e, r in cards:
        p.ret(rx + 22, cy, rw - 44, 122, fill=BRANCO, stroke=TRACO, r=18)
        p.txt(rx + 38, cy + 12, item, 13.5, bold=True)
        p.txt(rx + rw - 110, cy + 12, qt, 13.5, bold=True)
        p.barra(rx + 38, cy + 34, rw - 76, e, r)
        p.txt(rx + 38, cy + 50, a, 11.5, cor="#666")
        p.txt(rx + rw - 210, cy + 50, b, 11.5, bold=item == "Cobertores", cor="#444")
        p.btn(rx + 38, cy + 74, (rw - 92) / 2, 38, "Reservar")
        p.btn(rx + 46 + (rw - 92) / 2, cy + 74, (rw - 92) / 2, 38, "Já temos o suficiente (pausar)", "sec", 12)
        cy += 134
    p.ret(rx + 22, cy, rw - 44, 44, fill=BRANCO, stroke="#aaa", r=18)
    p.txt(rx + 38, cy + 14, "Já temos o suficiente · Fraldas G (30 de 30)", 12.5, cor="#555")
    p.pilula(rx + rw - 140, cy + 11, "Meta atingida", 11)

    cy2 = ay + 412
    p.ret(rx, cy2, rw, 278, fill=BRANCO, stroke=TINTA, r=24, sw=2, dash=True)
    p.txt(rx + 22, cy2 + 16, "Coordenação do local", 16, bold=True)
    col = (rw - 66) / 2
    p.txt(rx + 22, cy2 + 50, "Código de 6 dígitos da entrega", 13, cor="#444")
    p.campo(rx + 22, cy2 + 72, col, 50, "4 8 2 9 1 3", mono=True, size=22)
    p.btn(rx + 22, cy2 + 134, col, 42, "Confirmar entrega")
    fx = rx + 44 + col
    p.txt(fx, cy2 + 50, "Item", 13, cor="#444")
    p.campo(fx, cy2 + 70, col, 36, "Ex.: Água potável (garrafas 1,5 L)", size=12.5)
    p.txt(fx, cy2 + 114, "Quantidade (meta)", 13, cor="#444")
    p.txt(fx + col / 2 + 6, cy2 + 114, "Vale por (horas)", 13, cor="#444")
    p.campo(fx, cy2 + 134, col / 2 - 6, 34, "50", size=12.5)
    p.campo(fx + col / 2 + 6, cy2 + 134, col / 2 - 6, 34, "24", size=12.5)
    p.check(fx, cy2 + 180, "Urgente (aparece primeiro na lista)")
    p.check(fx, cy2 + 204, "É medicamento (só a Defesa Civil verá)")
    p.btn(fx, cy2 + 230, col, 38, "Abrir necessidade", size=12.5)

    y = 70
    y = p.nota(1, (ax + 70 + 215, ay + 289), (NX, y), "Selo de confiança: Informado, Confirmado pela comunidade ou Confirmado pela Defesa Civil.")
    y = p.nota(2, (ax + 384, ay + 368), (NX, y), "Origem do dado: real (com fonte e hora), simulado ou aguardando confirmação.")
    y = p.nota(3, (ax + 384, ay + 418), (NX, y), "Abre a rota no Google Maps.")
    y = p.nota(4, (rx + 38 + 80, ay + 48 + 112), (NX, y), "Reservar: só com login; some quando tudo já está reservado. Sem login vira \"Entre para reservar\".")
    y = p.nota(5, (rx + rw - 22, ay + 48 + 92), (NX, y), "Coordenador pausa o pedido na hora (\"já temos o suficiente\").")
    y = p.nota(6, (rx + rw - 22, cy + 22), (NX, y), "Item some da lista ao atingir a meta; fica só este aviso.")
    y = p.nota(7, (rx + rw - 10, cy2 + 30), (NX, y), "Parte de coordenação: só quem coordena o local e a Defesa Civil veem.")
    y = p.nota(8, (fx + col, cy2 + 212), (NX, y), "Medicamentos só aparecem para a Defesa Civil (nunca na lista pública).")
    return p


def tela_reservar():
    p = Prancha("03-reservar", "3 · Reservar a doação", W, H)
    p.cabecalho("Rota /locais/[id]/reservar  ·  escolhe a quantidade e gera o QR")
    top = p.navegador(FX, FY, FW, FH, "pelotas-resiliente.app/locais/…/reservar")
    p.ret(FX, top, FW, FH - 32, fill=CLARO, stroke=CLARO)
    p.nav(FX, top, FW, ativo="Doar itens")
    x0, y0 = FX + 160, top + 150
    p.txt(x0, y0, "‹ Voltar ao local", 13, bold=True, cor=TRACO)
    lw = 520
    p.ret(x0, y0 + 30, lw, 380, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.icone(x0 + 22, y0 + 52, 44)
    p.txt(x0 + 78, y0 + 50, "Cobertores", 22, bold=True)
    p.txt(x0 + 78, y0 + 78, "Salão Comunitário Navegantes", 12, cor="#666")
    p.pilula(x0 + 78, y0 + 96, "Confirmado pela Defesa Civil", 10.5)
    p.ret(x0 + 22, y0 + 140, lw - 44, 96, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(x0 + 38, y0 + 154, "Andamento do pedido", 13, bold=True)
    p.txt(x0 + lw - 100, y0 + 154, "12 de 50", 13, bold=True)
    p.barra(x0 + 38, y0 + 178, lw - 76, 0.24, 0.16)
    p.txt(x0 + 38, y0 + 196, "Barra escura: entregue · clara: reservado", 11.5, cor="#666")
    p.txt(x0 + lw - 100, y0 + 196, "faltam 30", 11.5, cor="#666")
    p.ret(x0 + 22, y0 + 254, lw - 44, 60, fill=CLARO, stroke="#999", r=16)
    p.txt(x0 + 36, y0 + 264, "Este pedido expira em 5 h (sáb 12/12 20:00).\nEntregue dentro desse prazo.", 12.5, cor="#333")

    rx, rw = x0 + lw + 16, 430
    p.ret(rx, y0 + 30, rw, 470, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(rx + 22, y0 + 50, "Quanto você vai levar?", 18, bold=True)
    p.ret(rx + 22, y0 + 88, rw - 44, 64, fill=BRANCO, stroke=TRACO, r=18)
    p.circ(rx + 52, y0 + 120, 22, fill=CLARO)
    p.txt(rx + 52, y0 + 106, "−", 22, centro=True)
    p.txt(rx + rw / 2, y0 + 100, "6", 28, bold=True, centro=True)
    p.circ(rx + rw - 52, y0 + 120, 22, fill=CLARO)
    p.txt(rx + rw - 52, y0 + 106, "+", 22, centro=True)
    p.txt(rx + 22, y0 + 162, "Você pode reservar até 30 agora.", 12, cor="#666")
    p.ret(rx + 22, y0 + 190, rw - 44, 100, fill=BRANCO, stroke="#aaa", r=18)
    for i, (a, b) in enumerate([("Você leva", "6"), ("Saldo depois da sua reserva", "24"), ("Entregar até", "sáb 12/12 20:00")]):
        p.txt(rx + 38, y0 + 202 + i * 28, a, 13, cor="#666")
        p.txt(rx + rw - 38 - len(b) * 7.5, y0 + 202 + i * 28, b, 13, bold=True)
    p.btn(rx + 22, y0 + 310, rw - 44, 50, "Reservar 6 e gerar QR", size=14.5)
    p.txt(rx + rw / 2, y0 + 374, "Se não puder levar, cancele para liberar\na vaga a outra pessoa.", 12, cor="#666", centro=True)

    y = 70
    y = p.nota(1, (x0 + lw - 22, y0 + 182), (NX, y), "Mostra quanto já foi entregue e reservado do pedido.")
    y = p.nota(2, (x0 + lw - 22, y0 + 284), (NX, y), "Pedido tem validade: some sozinho ao vencer.")
    y = p.nota(3, (rx + rw - 30, y0 + 120), (NX, y), "− / +: não deixa passar do saldo que falta.")
    y = p.nota(4, (rx + rw - 22, y0 + 335), (NX, y), "Cria a reserva (vale 2 h, até 5 por pessoa) e abre a tela do QR.")
    y = p.nota(5, (x0 + 130, y0 + 8), (NX, y), "Se o pedido venceu, pausou ou lotou: \"Este pedido não está disponível\".")
    return p


def tela_qr():
    p = Prancha("04-qr", "4 · Reserva com QR Code e código de 6 dígitos", W, H)
    p.cabecalho("Rota /reservas/[id]  ·  o doador mostra isto no local")
    top = p.navegador(FX, FY, FW, FH, "pelotas-resiliente.app/reservas/…")
    p.ret(FX, top, FW, FH - 32, fill=CLARO, stroke=CLARO)
    p.nav(FX, top, FW, ativo="Minhas reservas")
    x0, y0, lw = FX + 140, top + 130, 590
    p.ret(x0, y0, lw, 400, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(x0 + 22, y0 + 20, "‹ Minhas reservas", 13, bold=True, cor=TRACO)
    p.txt(x0 + 22, y0 + 50, "Reserva confirmada", 24, bold=True)
    p.txt(x0 + 22, y0 + 84, "6 × Cobertores · Salão Comunitário Navegantes", 13.5, cor="#666")
    py_ = y0 + 126
    passos = [("✓", "Reservado"), ("2", "Entregar no local"), ("3", "Confirmado por QR")]
    px_ = x0 + 22
    for i, (n, rot) in enumerate(passos):
        p.circ(px_ + 10, py_ + 8, 10, fill=ESCURO if i < 2 else MEDIO)
        p.txt(px_ + 10, py_ + 1, n, 11, bold=True, cor=BRANCO if i < 2 else TINTA, centro=True)
        p.txt(px_ + 26, py_, rot, 12, bold=True)
        px_ += 26 + len(rot) * 7 + 10
        if i < 2:
            p.linha([(px_, py_ + 8), (px_ + 40, py_ + 8)], sw=2)
            px_ += 50
    p.ret(x0 + 22, y0 + 160, lw - 44, 100, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(x0 + 38, y0 + 174, "6 × Cobertores", 14, bold=True)
    p.txt(x0 + 38, y0 + 196, "Rua Benjamin Constant, 1200", 12, cor="#666")
    p.pilula(x0 + lw - 230, y0 + 172, "Confirmado pela Defesa Civil", 10.5)
    p.txt(x0 + 38, y0 + 228, "Entregar até sáb 12/12 16:30", 12, cor="#666")
    p.btn(x0 + 22, y0 + 290, (lw - 54) / 2, 48, "Imprimir QR")
    p.btn(x0 + 32 + (lw - 54) / 2, y0 + 290, (lw - 54) / 2, 48, "Cancelar reserva", "sec")

    rx, rw = x0 + lw + 16, 380
    p.ret(rx, y0, rw, 480, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(rx + rw / 2, y0 + 22, "Mostre a quem recebe no local", 15, bold=True, centro=True)
    p.img(rx + 60, y0 + 56, 260, 260, "QR CODE")
    p.txt(rx + rw / 2, y0 + 334, "Código de 6 dígitos", 12, cor="#666", centro=True)
    p.txt(rx + rw / 2, y0 + 356, "482 913", 34, bold=True, centro=True, mono=True)
    p.txt(rx + rw / 2, y0 + 410, "Sem câmera, quem recebe digita o código.", 12, cor="#666", centro=True)

    y = 70
    y = p.nota(1, (x0 + lw - 30, py_ + 8), (NX, y), "Passos: Reservado → Entregar no local → Confirmado por QR.")
    y = p.nota(2, (rx + 320, y0 + 186), (NX, y), "QR lido pela câmera do coordenador (tela 6).")
    y = p.nota(3, (rx + rw - 70, y0 + 376), (NX, y), "Código de 6 dígitos: plano B sem câmera; dá para ler em voz alta.")
    y = p.nota(4, (x0 + 22 + (lw - 54) / 2, y0 + 314), (NX, y), "Imprimir ou tirar print para levar.")
    y = p.nota(5, (x0 + lw - 22, y0 + 314), (NX, y), "Cancelar devolve a quantidade ao pedido para outra pessoa.")
    y = p.nota(6, (x0 + lw - 22, y0 + 62), (NX, y), "Depois da entrega o título vira \"Entrega confirmada\" e o QR some.")
    return p


def tela_tempo():
    p = Prancha("05-doar-tempo", "5 · Doar tempo — tarefas com vagas", W, H)
    p.cabecalho("PLANEJADA (RF-10): banco pronto (criar_tarefa, inscrever_tarefa, fazer_checkin); hoje o botão mostra \"Em breve\"")
    top = p.navegador(FX, FY, FW, FH, "pelotas-resiliente.app/tarefas")
    p.ret(FX, top, FW, FH - 32, fill=CLARO, stroke=CLARO)
    p.nav(FX, top, FW, ativo="Doar tempo")
    x0, y0, lw = FX + 160, top + 80, 600
    p.txt(x0, y0, "Doar tempo", 26, bold=True)
    p.txt(x0, y0 + 36, "Escolha uma tarefa com vagas, reserve e faça check-in por QR no local.", 13.5, cor="#555")
    cx = x0
    for i, c in enumerate(["Todas", "Motorista", "Barco", "Enfermagem", "Eletricista"]):
        cx += p.pilula(cx, y0 + 66, c, 12, escura=(i == 0)) + 8
    tarefas = [
        ("Limpeza do salão", "Salão Comunitário Navegantes · sáb 13/12 9h · 3 h", "4 de 10 vagas", 0.4, True),
        ("Transporte de doações", "Ponto de coleta Centro · hoje 15h · precisa: motorista", "1 de 3 vagas", 0.33, True),
        ("Triagem de roupas", "Igreja do Fragata · hoje 14h · 2 h", "10 de 10 vagas · lotada", 1.0, False),
    ]
    ty = y0 + 106
    for nome, sub, vagas, f, abre in tarefas:
        p.ret(x0, ty, lw, 128, fill=BRANCO, stroke=TINTA if abre else "#aaa", r=20, sw=1.5, dash=not abre)
        p.icone(x0 + 16, ty + 16, 36)
        p.txt(x0 + 64, ty + 14, nome, 15, bold=True, cor=TINTA if abre else "#888")
        p.txt(x0 + 64, ty + 36, sub, 12, cor="#666")
        p.txt(x0 + 16, ty + 64, vagas, 12, bold=True)
        p.barra(x0 + 180, ty + 68, lw - 196, f, 0)
        if abre:
            p.btn(x0 + 16, ty + 84, 180, 34, "Reservar vaga", size=12.5)
        else:
            p.txt(x0 + 16, ty + 92, "Fechada: lotou", 12, cor="#888")
        ty += 140

    rx, rw = x0 + lw + 20, 360
    p.ret(rx, y0 + 106, rw, 404, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(rx + rw / 2, y0 + 124, "Sua vaga: Limpeza do salão", 15, bold=True, centro=True)
    p.txt(rx + rw / 2, y0 + 148, "sáb 13/12 9h · Salão Comunitário Navegantes", 12, cor="#666", centro=True)
    p.img(rx + 70, y0 + 176, 220, 220, "QR de check-in")
    p.txt(rx + rw / 2, y0 + 410, "Código 731 204", 20, bold=True, centro=True, mono=True)
    p.btn(rx + 22, y0 + 450, rw - 44, 42, "Cancelar vaga", "sec")

    y = 70
    y = p.nota(1, (x0 + 425, y0 + 78), (NX, y), "Filtra por habilidade (motorista, barco, enfermagem, eletricista).")
    y = p.nota(2, (x0 + lw - 10, y0 + 106 + 72), (NX, y), "Vagas ocupadas / total. Tarefa fecha ao lotar ou ao passar do horário.")
    y = p.nota(3, (x0 + 196, y0 + 106 + 101), (NX, y), "Reservar vaga gera QR de check-in, como na doação de itens.")
    y = p.nota(4, (rx + 290, y0 + 286), (NX, y), "Coordenador faz o check-in na tela Receber (tela 6).")
    y = p.nota(5, (x0 + lw - 10, y0 + 106 + 300), (NX, y), "Lotada: sai da lista de tarefas abertas.")
    y = p.nota(6, (x0 + 170, y0 + 16), (NX, y), "Chega aqui pelo menu ou pelo assistente de IA (\"Toque em Doar tempo\").")
    return p


def tela_receber():
    p = Prancha("06-receber", "6 · Receber — coordenador escaneia o QR", W, H)
    p.cabecalho("Rota /receber  ·  só quem coordena um local (ou a Defesa Civil)")
    top = p.navegador(FX, FY, FW, FH, "pelotas-resiliente.app/receber")
    p.ret(FX, top, FW, FH - 32, fill=CLARO, stroke=CLARO)
    p.nav(FX, top, FW, ativo="Receber", informante=True)
    x0, lw = FX + FW / 2 - 288, 576
    y0 = top + 76
    p.txt(x0, y0, "Receber doação", 26, bold=True)
    p.txt(x0, y0 + 36, "Escaneie o QR de quem chegou ou digite o código.\nA meta do pedido avança na hora.", 13.5, cor="#555")
    cy = y0 + 86
    p.ret(x0, cy, lw, 590, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.img(x0 + 20, cy + 20, lw - 40, 250, "CÂMERA lendo o QR")
    p.btn(x0 + 20, cy + 284, lw - 40, 44, "Fechar câmera", "sec")
    p.txt(x0 + 20, cy + 344, "Ou digite o código de 6 dígitos", 13, cor="#444")
    p.campo(x0 + 20, cy + 366, lw - 40, 58, "4 8 2 9 1 3", mono=True, size=28)
    p.ret(x0 + 20, cy + 438, lw - 40, 52, fill=CLARO, stroke=TRACO, r=12)
    p.txt(x0 + 36, cy + 446, "✓ Entrega confirmada: 6 × Cobertores (18/50).", 13.5, bold=True)
    p.txt(x0 + 36, cy + 467, "A barra do pedido avançou.", 12, cor="#555")
    p.btn(x0 + 20, cy + 510, lw - 40, 48, "Confirmar entrega", size=14.5)

    y = 70
    y = p.nota(1, (x0 + lw - 20, cy + 140), (NX, y), "Câmera lê o QR e preenche o código sozinha.")
    y = p.nota(2, (x0 + lw - 20, cy + 395), (NX, y), "Sem câmera ou sem leitor no navegador: digita o código de 6 dígitos.")
    y = p.nota(3, (x0 + lw - 20, cy + 534), (NX, y), "Confirma a entrega: entregue sobe e a reserva sai do \"reservado\".")
    y = p.nota(4, (x0 + lw - 20, cy + 464), (NX, y), "Ao bater a meta o item some do mapa e da lista.")
    y = p.nota(5, (x0 + 215, y0 + 16), (NX, y), "Sem login: botão Entrar. Doador logado vê: \"mostre o QR de Minhas reservas\".")
    return p


def tela_defesa():
    HD = 1240
    p = Prancha("07-defesa-civil", "7 · Painel da Defesa Civil — panorama por zona e sinais da IA", W, HD)
    p.cabecalho("Rota /defesa  ·  só o papel Defesa Civil  ·  panorama: componente pronto (panorama-ia.tsx), entra no topo da página")
    top = p.navegador(FX, FY, FW, HD - 100, "pelotas-resiliente.app/defesa")
    p.ret(FX, top, FW, HD - 132, fill=CLARO, stroke=CLARO)
    p.nav(FX, top, FW, ativo="Defesa Civil", defesa=True, informante=True)
    lw = 720
    x0 = FX + FW / 2 - lw / 2
    y0 = top + 70
    p.txt(x0, y0, "Defesa Civil", 26, bold=True)
    p.txt(x0, y0 + 36, "Pause, edite ou remova qualquer local ou pedido. Tudo fica registrado.", 13.5, cor="#555")

    # panorama
    py_ = y0 + 70
    p.ret(x0, py_, lw, 330, fill=BRANCO, stroke=TINTA, r=10, sw=2)
    p.txt(x0 + 16, py_ + 14, "Panorama das zonas afetadas", 17, bold=True)
    p.txt(x0 + lw - 230, py_ + 18, "Resumo por IA (apoio à decisão)", 11.5, cor="#666")
    p.txt(x0 + 16, py_ + 44, "Navegantes é a zona mais crítica: 4 pedidos abertos, 30% atendido,\n2 vencem em 24 h. Centro está quase atendido.", 13, cor="#333")
    cols = ["Zona", "Locais", "Pedidos abertos", "Atendido", "Vencem em 24 h", "Medicamentos"]
    cx = [x0 + 16, x0 + 190, x0 + 260, x0 + 390, x0 + 470, x0 + 590]
    ty = py_ + 94
    for c, xx in zip(cols, cx):
        p.txt(xx, ty, c, 11.5, bold=True, cor="#555")
    linhas = [("Navegantes", "2", "4", "30%", "2", "1"),
              ("Laranjal", "1", "2", "45%", "1", "0"),
              ("Centro (simulado)", "3", "3", "85%", "0", "1")]
    for i, l in enumerate(linhas):
        yy = ty + 22 + i * 26
        p.linha([(x0 + 16, yy - 4), (x0 + lw - 16, yy - 4)], cor="#ccc", sw=1)
        for v, xx in zip(l, cx):
            p.txt(xx, yy, v, 12.5)
    sy = ty + 112
    p.txt(x0 + 16, sy, "Para revisar", 13.5, bold=True)
    p.txt(x0 + 16, sy + 22, "• Possível local duplicado: \"Salão Navegantes\" e \"Salão Comunitário\n   Navegantes\", a 80 m um do outro.\n• Pedido fora do padrão em \"Igreja do Fragata\": 2000 de Arroz 5 kg,\n   mais de 5x a mediana dos outros pedidos desse item.", 12.5)

    # informantes
    iy = py_ + 346
    p.txt(x0, iy, "Informantes aguardando verificação", 17, bold=True)
    p.ret(x0, iy + 30, lw, 120, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(x0 + 16, iy + 44, "Neusa Farias", 14, bold=True)
    p.txt(x0 + 16, iy + 64, "(53) 9xxxx-xxxx · enviado em 12/12 09:10", 12.5, cor="#666")
    p.btn(x0 + lw - 136, iy + 42, 120, 30, "Ver CPF", "sec", 12)
    p.btn(x0 + 16, iy + 98, (lw - 44) / 2, 38, "Verificar e liberar", size=12.5)
    p.btn(x0 + 28 + (lw - 44) / 2, iy + 98, (lw - 44) / 2, 38, "Recusar", "sec", 12.5)

    # locais
    ly = iy + 170
    p.txt(x0, ly, "Todos os locais", 17, bold=True)
    p.ret(x0, ly + 30, lw, 262, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(x0 + 16, ly + 44, "Salão Comunitário Navegantes", 15, bold=True)
    p.txt(x0 + 16, ly + 66, "Alojamento · por Neusa F.", 12.5, cor="#666")
    px_ = x0 + 16
    for t in ["ativo", "Confirmado pela Defesa Civil", "Real"]:
        px_ += p.pilula(px_, ly + 88, t, 10.5) + 6
    p.btn(x0 + 16, ly + 116, 120, 30, "Pausar local", "sec", 12)
    p.btn(x0 + 144, ly + 116, 130, 30, "Remover local", "sec", 12)
    for i, (t, med) in enumerate([("Cobertores — 12/50 · ativa", False),
                                  ("Insulina — 0/20 · ativa · medicamento (privado)", True)]):
        yy = ly + 158 + i * 64
        p.ret(x0 + 16, yy, lw - 32, 56, fill=CLARO, stroke="#bbb", r=14)
        p.txt(x0 + 30, yy + 8, t, 13, bold=True)
        p.btn(x0 + 30, yy + 26, 80, 24, "Pausar", "sec", 11)
        p.btn(x0 + 118, yy + 26, 86, 24, "Remover", "sec", 11)

    ay = ly + 310
    p.txt(x0, ay, "Últimas ações registradas", 17, bold=True)
    p.ret(x0, ay + 30, lw, 74, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(x0 + 16, ay + 42, "12/12 15:02 · alterar_status (necessidade)\n12/12 14:30 · definir_origem (local)", 12.5, cor="#444")

    y = 70
    y = p.nota(1, (x0 + lw - 10, py_ + 22), (NX, y), "IA resume por zona e põe a mais crítica primeiro. Sem IA: resumo por regras (mesma tabela).")
    y = p.nota(2, (x0 + lw - 16, py_ + 150), (NX, y), "Zonas = locais próximos agrupados. Dado simulado vem marcado.")
    y = p.nota(3, (x0 + lw - 16, sy + 40), (NX, y), "Sinais da IA: local duplicado e pedido fora do padrão, com explicação. Só sugere; quem decide é a Defesa Civil.")
    y = p.nota(4, (x0 + lw - 4, iy + 57), (NX, y), "CPF só aparece aqui, ao clicar. Verificar libera o informante a criar locais.")
    y = p.nota(5, (x0 + 274, ly + 131), (NX, y), "Liberdade total: pausa, reativa ou remove qualquer local, sem justificar.")
    y = p.nota(6, (x0 + lw - 20, ly + 250), (NX, y), "Medicamentos só aparecem para a Defesa Civil.")
    y = p.nota(7, (x0 + 204, ly + 196), (NX, y), "Pausar ou remover tira o item do mapa público na hora.")
    y = p.nota(8, (x0 + lw - 16, ay + 66), (NX, y), "Toda ação fica registrada (auditoria).")
    return p


def tela_fluxo():
    p = Prancha("00-fluxo", "Fluxo — do mapa até a entrega confirmada", W, 900)
    p.cabecalho("Setas = o que a pessoa toca. Números = telas deste wireframe.")
    cw, ch = 330, 150
    col = [40, 450, 860, 1270]
    row = [120, 420, 690]

    def no(c, r, num, titulo, desc, tipo="tela"):
        x, y = col[c], row[r]
        if tipo == "fim":
            p.ret(x, y, cw, ch, fill=MEDIO, stroke=TINTA, r=40, sw=2)
        elif tipo == "ia":
            p.ret(x, y, cw, ch, fill=BRANCO, stroke=TINTA, r=16, sw=2, dash=True)
        else:
            p.ret(x, y, cw, ch, fill=BRANCO, stroke=TINTA, r=10, sw=2)
        if num:
            p.circ(x + 24, y + 24, 14, fill=ESCURO, stroke=ESCURO)
            p.txt(x + 24, y + 15, num, 13, bold=True, cor=BRANCO, centro=True)
        p.txt(x + (48 if num else 16), y + 14, titulo, 15, bold=True)
        p.txt(x + 16, y + 50, "\n".join(quebra(desc, 40)), 12.5, cor="#444")

    no(0, 0, "1", "Início: mapa", "Escolhe um local no mapa ou em \"Precisam agora\".")
    no(1, 0, "2", "Detalhe do local", "Vê o que falta, o selo de confiança e a barra de cada pedido.")
    no(2, 0, "3", "Reservar", "Escolhe a quantidade (até o saldo).")
    no(3, 0, "4", "QR + código de 6 dígitos", "Leva a doação ao local e mostra o QR.")
    no(0, 1, "", "Assistente de IA", "\"Quero ajudar com meu tempo\" → responde em passos: \"Toque em Doar tempo\".", "ia")
    no(1, 1, "5", "Doar tempo", "Escolhe uma tarefa com vagas e reserva. (planejada)")
    no(2, 1, "", "QR de check-in da vaga", "Mostra no local, como na doação.")
    no(3, 1, "6", "Receber (coordenador)", "Escaneia o QR ou digita o código e confirma.")
    no(3, 2, "", "Meta avança", "Bateu a meta, venceu ou foi pausado: o item some do mapa e da lista.", "fim")
    no(0, 2, "7", "Defesa Civil", "Panorama por zona e sinais da IA; pausa ou remove qualquer item.")

    def seta(a, b, rot, dash=False, dy=-20):
        p.linha([a, b], seta=True, dash=dash, sw=2, cor=TINTA)
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        p.txt(mx, my + dy, rot, 11.5, cor="#333", centro=True)

    def mid_y(r):
        return row[r] + ch / 2

    seta((col[0] + cw, mid_y(0)), (col[1], mid_y(0)), "toca no local", dy=-34)
    p.txt((col[0] + cw + col[1]) / 2, mid_y(0) + 8, "\"Ver o que\nfalta e reservar\"", 11, cor="#555", centro=True)
    seta((col[1] + cw, mid_y(0)), (col[2], mid_y(0)), "\"Reservar\"")
    seta((col[2] + cw, mid_y(0)), (col[3], mid_y(0)), "\"Reservar N\ne gerar QR\"", dy=-40)
    seta((col[3] + cw / 2, row[0] + ch), (col[3] + cw / 2, row[1]), "")
    p.txt(col[3] + cw / 2 + 12, row[0] + ch + 50, "no local, o coordenador\nescaneia o QR", 11.5, cor="#333")
    seta((col[0] + cw / 2, row[0] + ch), (col[0] + cw / 2, row[1]), "")
    p.txt(col[0] + cw / 2 + 12, row[0] + ch + 50, "botão \"Perguntar\nao assistente\"", 11.5, cor="#333")
    seta((col[0] + cw, mid_y(1)), (col[1], mid_y(1)), "\"Doar tempo\"")
    seta((col[1] + cw, mid_y(1)), (col[2], mid_y(1)), "\"Reservar vaga\"")
    seta((col[2] + cw, mid_y(1)), (col[3], mid_y(1)), "check-in\npor QR", dy=-40)
    seta((col[3] + cw / 2, row[1] + ch), (col[3] + cw / 2, row[2]), "")
    p.txt(col[3] + cw / 2 + 12, row[1] + ch + 32, "\"Confirmar entrega\"", 11.5, cor="#333")
    seta((col[0] + cw, mid_y(2)), (col[3], mid_y(2)), "\"Pausar\" / \"Remover\"")
    # volta ao mapa
    p.linha([(col[3] + cw, mid_y(2)), (W - 14, mid_y(2)), (W - 14, 96), (col[0] + cw / 2, 96), (col[0] + cw / 2, row[0])],
            seta=True, dash=True, sw=1.5, cor="#666")
    p.txt(W / 2, 80, "o mapa e a lista se atualizam (item atendido some)", 11.5, cor="#555", centro=True)
    return p


# =====================================================================
# SAÍDAS
# =====================================================================
FONTE = "'Segoe UI', Arial, sans-serif"
MONO = "Consolas, 'Courier New', monospace"


def svg(p):
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{p.w}" height="{p.h}" viewBox="0 0 {p.w} {p.h}" font-family="{FONTE}">',
           '<defs><marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">'
           f'<path d="M0,0 L10,5 L0,10 z" fill="{TINTA}"/></marker></defs>',
           f'<rect width="{p.w}" height="{p.h}" fill="#ffffff"/>']
    for tipo, o in p.ops:
        if tipo == "ret":
            d = ' stroke-dasharray="6 4"' if o["dash"] else ""
            out.append(f'<rect x="{o["x"]:.1f}" y="{o["y"]:.1f}" width="{max(o["w"],0):.1f}" height="{o["h"]:.1f}" rx="{o["r"]:.1f}" fill="{o["fill"]}" stroke="{o["stroke"]}" stroke-width="{o["sw"]}"{d}/>')
        elif tipo == "circ":
            d = ' stroke-dasharray="4 3"' if o["dash"] else ""
            out.append(f'<circle cx="{o["cx"]:.1f}" cy="{o["cy"]:.1f}" r="{o["r"]}" fill="{o["fill"]}" stroke="{o["stroke"]}" stroke-width="1.5"{d}/>')
        elif tipo == "linha":
            pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in o["pts"])
            d = ' stroke-dasharray="6 4"' if o["dash"] else ""
            m = ' marker-end="url(#ponta)"' if o["seta"] else ""
            out.append(f'<polyline points="{pts}" fill="none" stroke="{o["cor"]}" stroke-width="{o["sw"]}"{d}{m}/>')
        elif tipo == "txt":
            anc = ' text-anchor="middle"' if o["centro"] else ""
            fam = f' font-family="{MONO}"' if o["mono"] else ""
            wt = ' font-weight="700"' if o["bold"] else ""
            linhas = o["s"].split("\n")
            lh = o["size"] * 1.3
            tsp = "".join(
                f'<tspan x="{o["x"]:.1f}" y="{o["y"] + o["size"] * 0.95 + i * lh:.1f}">{escape(l)}</tspan>'
                for i, l in enumerate(linhas))
            out.append(f'<text font-size="{o["size"]}" fill="{o["cor"]}"{anc}{fam}{wt}>{tsp}</text>')
    out.append("</svg>")
    return "\n".join(out)


def _id():
    return "%016x" % random.getrandbits(64)


def _base(tipo, x, y, w, h, **kw):
    e = dict(id=_id(), type=tipo, x=x, y=y, width=w, height=h, angle=0,
             strokeColor=TRACO, backgroundColor="transparent", fillStyle="solid",
             strokeWidth=1, strokeStyle="solid", roughness=1, opacity=100,
             groupIds=[], frameId=None, roundness=None, seed=random.randint(1, 2**31),
             version=1, versionNonce=random.randint(1, 2**31), isDeleted=False,
             boundElements=None, updated=1, link=None, locked=False)
    e.update(kw)
    return e


def excalidraw(pranchas):
    els = []
    oy = 0
    for p in pranchas:
        ox = 0
        fid = _id()
        els.append(_base("frame", ox, oy, p.w, p.h, id=fid, name=p.titulo, strokeColor="#bbbbbb", roughness=0))
        for tipo, o in p.ops:
            if tipo == "ret":
                els.append(_base("rectangle", ox + o["x"], oy + o["y"], max(o["w"], 1), max(o["h"], 1),
                                 strokeColor=o["stroke"], backgroundColor=o["fill"],
                                 strokeStyle="dashed" if o["dash"] else "solid", strokeWidth=1 if o["sw"] < 2 else 2,
                                 roundness={"type": 3} if o["r"] else None, frameId=fid))
            elif tipo == "circ":
                r = o["r"]
                els.append(_base("ellipse", ox + o["cx"] - r, oy + o["cy"] - r, 2 * r, 2 * r,
                                 strokeColor=o["stroke"], backgroundColor=o["fill"], frameId=fid,
                                 strokeStyle="dashed" if o["dash"] else "solid"))
            elif tipo == "linha":
                x0, y0 = o["pts"][0]
                pts = [[x - x0, y - y0] for x, y in o["pts"]]
                xs = [q[0] for q in pts]
                ys = [q[1] for q in pts]
                els.append(_base("arrow" if o["seta"] else "line", ox + x0, oy + y0,
                                 max(xs) - min(xs), max(ys) - min(ys), points=pts,
                                 strokeColor=o["cor"], strokeWidth=2 if o["sw"] >= 2 else 1,
                                 strokeStyle="dashed" if o["dash"] else "solid",
                                 lastCommittedPoint=None, startBinding=None, endBinding=None,
                                 startArrowhead=None, endArrowhead="arrow" if o["seta"] else None,
                                 frameId=fid, roundness=None))
            elif tipo == "txt":
                linhas = o["s"].split("\n")
                fs = o["size"]
                tw = max(len(l) for l in linhas) * fs * 0.56
                th = len(linhas) * fs * 1.25
                x = o["x"] - tw / 2 if o["centro"] else o["x"]
                els.append(_base("text", ox + x, oy + o["y"], tw, th, text=o["s"], originalText=o["s"],
                                 fontSize=fs, fontFamily=3 if o["mono"] else 2,
                                 textAlign="center" if o["centro"] else "left", verticalAlign="top",
                                 containerId=None, lineHeight=1.25, autoResize=True,
                                 strokeColor=o["cor"], roughness=0, frameId=fid))
        oy += p.h + 120
    return {"type": "excalidraw", "version": 2, "source": "https://excalidraw.com",
            "elements": els, "appState": {"viewBackgroundColor": "#ffffff", "gridSize": None}, "files": {}}


def index_html(pranchas):
    itens = "\n".join(
        f'<section id="{p.nome}"><img src="telas/{p.nome}.svg" alt="{escape(p.titulo)}" width="{p.w}"></section>'
        for p in pranchas)
    sumario = " · ".join(f'<a href="#{p.nome}">{escape(p.titulo.split("—")[0].strip())}</a>' for p in pranchas)
    return f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Wireframe — Pelotas Resiliente</title>
<style>
body{{margin:0;font-family:{FONTE};background:#e9e9e9;color:#222}}
header{{position:sticky;top:0;background:#fff;border-bottom:1px solid #bbb;padding:10px 20px;z-index:1}}
header h1{{margin:0;font-size:18px}} header nav{{font-size:13px;margin-top:4px}} a{{color:#333}}
section{{margin:24px auto;width:max-content;max-width:calc(100vw - 40px)}}
section h2{{font-size:14px;color:#555;margin:0 0 6px}}
img{{display:block;max-width:100%;height:auto;background:#fff;border:1px solid #bbb}}
</style></head><body>
<header><h1>Wireframe de baixa fidelidade — Pelotas Resiliente (Hackapel 2026)</h1>
<nav>{sumario}</nav></header>
{itens}
</body></html>
"""


def main():
    pranchas = [tela_fluxo(), tela_inicio(), tela_inicio_celular(), tela_local(), tela_reservar(),
                tela_qr(), tela_tempo(), tela_receber(), tela_defesa()]
    (AQUI / "telas").mkdir(exist_ok=True)
    for p in pranchas:
        (AQUI / "telas" / f"{p.nome}.svg").write_text(svg(p), encoding="utf-8")
    (AQUI / "index.html").write_text(index_html(pranchas), encoding="utf-8")
    (AQUI / "wireframe.excalidraw").write_text(json.dumps(excalidraw(pranchas), ensure_ascii=False), encoding="utf-8")
    print("ok:", ", ".join(p.nome for p in pranchas))


if __name__ == "__main__":
    main()

"""Wireframe de BAIXA fidelidade do AjudaAI (estado de 2026-12-13).

Só estrutura: caixas, "X" no lugar de mapa/foto/QR, linhas cinza no lugar de
texto corrido. Texto escrito só em títulos e botões. Poucas notas por tela.
Reaproveita as primitivas de media-fidelidade/gerar.py.

Rodar:  python docs/wireframe/gerar.py
Depois: powershell -ExecutionPolicy Bypass -File docs/wireframe/exportar-png.ps1
"""

import importlib.util
import json
from pathlib import Path

AQUI = Path(__file__).parent
_spec = importlib.util.spec_from_file_location("media", AQUI / "media-fidelidade" / "gerar.py")
m = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(m)

Prancha = m.Prancha
BRANCO, CLARO, MEDIO, ESCURO, TINTA, TRACO = m.BRANCO, m.CLARO, m.MEDIO, m.ESCURO, m.TINTA, m.TRACO
FX, FY, FW, FH, NX, W, H = m.FX, m.FY, m.FW, m.FH, m.NX, m.W, m.H
RABISCO = "#cfcfcf"


class Baixa(Prancha):
    def linhas(self, x, y, w, n=2, gap=16, alt=8, ultima=0.6):
        """Linhas cinza no lugar de texto."""
        for i in range(n):
            lw = w * (ultima if i == n - 1 and n > 1 else 1)
            self.ret(x, y + i * gap, lw, alt, fill=RABISCO, stroke=RABISCO, r=alt / 2, sw=1)

    def titulo_linha(self, x, y, w):
        self.ret(x, y, w, 14, fill="#a9a9a9", stroke="#a9a9a9", r=7, sw=1)

    def chips(self, x, y, n, w=64):
        for i in range(n):
            self.ret(x + i * (w + 8), y, w, 24, fill=ESCURO if i == 0 else BRANCO, stroke=TRACO, r=12)

    def item(self, x, y, w, barra=False):
        self.icone(x, y, 30)
        self.linhas(x + 42, y + 4, w - 60, n=2, gap=14, ultima=0.7)
        if barra:
            self.barra(x + 42, y + 40, w - 60, 0.35, 0.15)

    def nav_simples(self, x, y, w, ativo=None, logado=True, defesa=False):
        """Topo do AjudaAI: marca, menu em pílula e grupo da conta."""
        itens = ["Doar itens", "Doar tempo", "Receber", "Transparência"]
        if logado:
            itens.append("Minhas reservas")
        if defesa:
            itens.append("Defesa Civil")
        self.ret(x + 20, y + 16, 22, 22, fill=MEDIO, stroke=TRACO, r=6)
        self.txt(x + 50, y + 18, "AjudaAI", 16, bold=True)
        larg = [len(i) * 7.3 + 26 for i in itens]
        total = sum(larg) + 12
        px = x + w / 2 - total / 2
        self.ret(px, y + 10, total, 36, fill=BRANCO, stroke=TRACO, r=18)
        cx = px + 6
        for i, lw in zip(itens, larg):
            if i == ativo:
                self.ret(cx, y + 14, lw, 28, fill=MEDIO, stroke=TINTA, r=14)
            self.txt(cx + lw / 2, y + 21, i, 12.5, bold=(i == ativo), centro=True)
            cx += lw
        rx = x + w - 20
        # grupo da direita: informações gerais (i) + novo local (+) + conta + Sair
        if logado:
            self.ret(rx - 150, y + 10, 150, 36, fill=BRANCO, stroke=TRACO, r=18)
            self.circ(rx - 130, y + 28, 12, fill=BRANCO)
            self.txt(rx - 130, y + 20, "i", 12, bold=True, centro=True)
            self.circ(rx - 100, y + 28, 12, fill=ESCURO)
            self.txt(rx - 100, y + 19, "+", 14, bold=True, cor=BRANCO, centro=True)
            self.circ(rx - 70, y + 28, 12, fill=MEDIO)
            self.txt(rx - 40, y + 21, "Sair", 12)
        else:
            self.ret(rx - 120, y + 10, 120, 36, fill=BRANCO, stroke=TRACO, r=18)
            self.circ(rx - 100, y + 28, 12, fill=BRANCO)
            self.txt(rx - 100, y + 20, "i", 12, bold=True, centro=True)
            self.btn(rx - 80, y + 14, 72, 28, "Entrar", size=12)

    def tela(self, url, ativo=None, logado=True, fundo=True, fh=FH, defesa=False):
        top = self.navegador(FX, FY, FW, fh, url)
        if fundo:
            self.ret(FX, top, FW, fh - 32, fill=CLARO, stroke=CLARO)
        self.nav_simples(FX, top, FW, ativo, logado, defesa)
        return top

    def detalhes(self, x, y, rotulo):
        """Seção recolhida (<details>): só o título com a seta."""
        self.txt(x, y, "▸ " + rotulo, 13, bold=True, cor=TRACO)


def nota(p, n, alvo, y, texto):
    return p.nota(n, alvo, (NX, y), texto)


# ---------------------------------------------------------------------
def inicio():
    p = Baixa("01-inicio", "1 · Início", W, H)
    p.cabecalho("Mapa + painel \"Como você quer ajudar?\" + assistente de IA")
    top = p.navegador(FX, FY, FW, FH, "/")
    p.img(FX, top, FW, FH - 32, "MAPA com os locais (bolinhas C · A · R)")
    p.nav_simples(FX, top, FW, "Doar itens", logado=False)

    ax, ay, aw = FX + 20, top + 92, 340
    p.ret(ax, ay, aw, 660, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(ax + 18, ay + 18, "Como você quer ajudar?", 18, bold=True)
    p.btn(ax + 18, ay + 52, aw - 36, 40, "Doar itens")
    p.btn(ax + 18, ay + 100, aw - 36, 40, "Como posso ajudar?", "sec")
    p.txt(ax + aw / 2, ay + 152, "Preciso de ajuda", 13, bold=True, centro=True, cor="#555")
    p.btn(ax + 18, ay + 180, 180, 32, "Ordenar por perto de mim", "sec", 11.5)
    p.campo(ax + 18, ay + 222, aw - 36, 40, "Buscar locais, ruas ou itens", size=12)
    p.chips(ax + 18, ay + 274, 3, 92)
    p.txt(ax + 18, ay + 314, "Precisam agora", 15, bold=True)
    for i in range(5):
        y = ay + 344 + i * 62
        p.linha([(ax + 18, y), (ax + aw - 18, y)], cor="#ddd", sw=1)
        p.item(ax + 20, y + 10, aw - 36)

    sx, sy = ax + aw + 12, top + 560
    p.ret(sx, sy, 300, 196, fill=BRANCO, stroke=TINTA, r=22, sw=2)
    p.icone(sx + 14, sy + 14, 40)
    p.linhas(sx + 64, sy + 20, 200, 2)
    p.barra(sx + 14, sy + 80, 272, 0.3, 0.15)
    p.linhas(sx + 14, sy + 100, 272, 1)
    p.btn(sx + 14, sy + 134, 272, 46, "Ver o que falta e reservar")

    bx = FX + FW - 12 - 340
    py = top + 144
    p.ret(bx, py, 340, 380, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.linhas(bx + 16, py + 18, 300, 1)
    p.ret(bx + 150, py + 50, 174, 34, fill=MEDIO, stroke=TRACO, r=16)
    p.linhas(bx + 164, py + 63, 140, 1)
    p.ret(bx + 16, py + 100, 260, 130, fill=BRANCO, stroke=TRACO, r=16)
    for i in range(3):
        p.txt(bx + 30, py + 110 + i * 28, f"{i + 1}.", 12, bold=True)
        p.linhas(bx + 50, py + 115 + i * 28, 200, 1)
    p.campo(bx + 16, py + 316, 230, 44, "Pergunta")
    p.btn(bx + 254, py + 318, 70, 40, "Enviar")

    y = 70
    y = nota(p, 1, (ax + aw / 2 + 70, ay + 158), y, "Preciso de ajuda: quem foi atingido acha o ponto de coleta mais próximo, sem informar onde mora (tela 8).")
    y = nota(p, 2, (ax + 18 + 3 * 100, ay + 286), y, "Todos · Urgente · Confirmados. Urgente = marcado ou vence em 24 h.")
    y = nota(p, 3, (ax + aw - 30, ay + 120), y, "Abre o assistente de IA: responde em passos curtos como ajudar.")
    y = nota(p, 4, (sx + 286, sy + 84), y, "Barra da meta. O local só fica no mapa com pedido aberto.")
    return p


def inicio_celular():
    p = Baixa("01m-inicio-celular", "1m · Início no celular", 900, 940)
    p.cabecalho("Painel vira gaveta embaixo; mapa atrás; menu em duas linhas")
    x0, y0, w, h = 40, 80, 390, 820
    p.ret(x0 - 12, y0 - 12, w + 24, h + 24, fill=MEDIO, stroke=TINTA, r=40, sw=2)
    p.ret(x0, y0, w, h, fill=BRANCO, stroke=TINTA, r=28)
    p.img(x0, y0 + 30, w, h - 60, "MAPA com os locais")
    p.ret(x0 + 14, y0 + 40, 20, 20, fill=MEDIO, stroke=TRACO, r=5)
    p.txt(x0 + 42, y0 + 40, "AjudaAI", 14, bold=True)
    p.ret(x0 + w - 130, y0 + 34, 116, 32, fill=BRANCO, stroke=TRACO, r=16)
    p.btn(x0 + w - 84, y0 + 37, 66, 26, "Entrar", size=11)
    p.ret(x0 + 14, y0 + 80, w - 28, 40, fill=BRANCO, stroke=TRACO, r=20)
    p.linhas(x0 + 30, y0 + 96, w - 60, 1, ultima=1)
    gy = y0 + 420
    p.ret(x0 + 10, gy, w - 20, 380, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(x0 + 26, gy + 16, "Como você quer ajudar?", 17, bold=True)
    p.btn(x0 + 26, gy + 48, w - 52, 38, "Doar itens")
    p.btn(x0 + 26, gy + 94, w - 52, 38, "Como posso ajudar?", "sec")
    p.txt(x0 + w / 2, gy + 142, "Preciso de ajuda", 13, bold=True, centro=True, cor="#555")
    p.campo(x0 + 26, gy + 170, w - 52, 38, "Buscar", size=13)
    p.chips(x0 + 26, gy + 220, 3, 92)
    p.txt(x0 + 26, gy + 258, "Precisam agora", 14, bold=True)
    for i in range(2):
        p.item(x0 + 28, gy + 288 + i * 46, w - 56)
    y = 90
    y = p.nota(1, (x0 + w - 14, gy + 20), (480, y), "Painel \"Como você quer ajudar?\" vira gaveta embaixo.", 380)
    y = p.nota(2, (x0 + w - 20, y0 + 100), (480, y), "Menu em linha própria, com rolagem lateral; cabeçalho logado cabe em duas linhas a 375 px.", 380)
    y = p.nota(3, (x0 + w / 2 + 60, gy + 148), (480, y), "Preciso de ajuda logo abaixo dos botões principais.", 380)
    return p


def local():
    p = Baixa("02-local", "2 · Detalhe do local", W, H)
    p.cabecalho("Público vê foto, selo e pedidos; Defesa Civil e coordenação veem também \"Coordenação\"")
    top = p.tela("/locais/[id]", "Doar itens", defesa=True)
    ax, ay = FX + 20, top + 70
    p.ret(ax, ay, 400, 680, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(ax + 16, ay + 16, "‹ Voltar à lista", 13, bold=True, cor=TRACO)
    p.img(ax + 16, ay + 44, 368, 170, "FOTO")
    p.icone(ax + 16, ay + 230, 44)
    p.titulo_linha(ax + 70, ay + 234, 240)
    p.ret(ax + 70, ay + 258, 110, 20, fill=MEDIO, stroke=TRACO, r=10)
    p.ret(ax + 188, ay + 258, 150, 20, fill=CLARO, stroke=TRACO, r=10)
    p.linhas(ax + 16, ay + 296, 360, 2, gap=20)
    p.ret(ax + 16, ay + 344, 368, 54, fill=CLARO, stroke="#999", r=14, dash=True)
    p.txt(ax + 30, ay + 352, "Endereço completo", 12, bold=True)
    p.linhas(ax + 30, ay + 374, 300, 1)
    p.btn(ax + 16, ay + 414, 368, 44, "Como chegar", "sec")
    p.ret(ax + 16, ay + 476, 368, 180, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(ax + 30, ay + 490, "Confirmar pela comunidade", 14, bold=True)
    p.linhas(ax + 30, ay + 516, 320, 2)
    p.btn(ax + 30, ay + 556, 340, 38, "Usar minha localização", "sec", 12)
    p.campo(ax + 30, ay + 604, 340, 36, "Foto tirada agora", size=12)

    rx, rw = ax + 416, FW - 40 - 416
    p.ret(rx, ay, rw, 360, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(rx + 22, ay + 18, "O que falta", 16, bold=True)
    cy = ay + 50
    for _ in range(2):
        p.ret(rx + 22, cy, rw - 44, 120, fill=BRANCO, stroke=TRACO, r=18)
        p.linhas(rx + 38, cy + 14, 260, 1)
        p.barra(rx + 38, cy + 36, rw - 76, 0.3, 0.15)
        p.btn(rx + 38, cy + 62, 150, 34, "Reservar", size=12)
        p.btn(rx + 196, cy + 62, 230, 34, "Já temos o suficiente", "sec", 11.5)
        p.detalhes(rx + 440, cy + 70, "Editar pedido")
        cy += 132
    p.ret(rx + 22, cy, rw - 44, 40, fill=BRANCO, stroke="#aaa", r=18, dash=True)
    p.linhas(rx + 38, cy + 16, 300, 1)
    p.txt(rx + rw - 150, cy + 12, "Meta atingida", 12, bold=True, cor="#666")

    cy2 = ay + 374
    p.ret(rx, cy2, rw, 306, fill=BRANCO, stroke=TINTA, r=24, sw=2, dash=True)
    p.txt(rx + 22, cy2 + 16, "Coordenação do local", 16, bold=True)
    p.detalhes(rx + 22, cy2 + 48, "Editar local")
    p.detalhes(rx + 180, cy2 + 48, "Remover foto")
    col = (rw - 66) / 2
    p.campo(rx + 22, cy2 + 84, col, 50, "000000", mono=True, size=20)
    p.btn(rx + 22, cy2 + 146, col, 42, "Confirmar entrega")
    fx = rx + 44 + col
    for i in range(3):
        p.ret(fx, cy2 + 84 + i * 44, col, 34, fill=CLARO, stroke="#999", r=10)
    p.check(fx, cy2 + 220, "Urgente")
    p.check(fx + 120, cy2 + 220, "Medicamento")
    p.btn(fx, cy2 + 250, col, 38, "Abrir necessidade")

    y = 70
    y = nota(p, 1, (ax + 200, ay + 370), y, "Alojamento e área em recuperação: público vê só bairro/rua. Defesa Civil e coordenação veem o endereço completo.")
    y = nota(p, 2, (ax + 370, ay + 500), y, "Confirmar pela comunidade: informante ou coordenador, a até 300 m, com foto (selo \"Confirmado pela comunidade\").")
    y = nota(p, 3, (rx + 568, cy - 132 + 78), y, "Editar pedido (item, meta, prazo) para Defesa Civil e coordenação. Abre recolhido.")
    y = nota(p, 4, (rx + 300, cy2 + 56), y, "Só Defesa Civil: editar nome, endereço e selo; remover foto com motivo.")
    return p


def reservar():
    p = Baixa("03-reservar", "3 · Reservar", W, H)
    p.cabecalho("Escolhe a quantidade e gera o QR")
    top = p.tela("/locais/[id]/reservar", "Doar itens")
    x0, y0, lw = FX + 160, top + 150, 520
    p.ret(x0, y0, lw, 380, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.icone(x0 + 22, y0 + 24, 44)
    p.titulo_linha(x0 + 78, y0 + 30, 220)
    p.linhas(x0 + 78, y0 + 54, 160, 1)
    p.ret(x0 + 22, y0 + 100, lw - 44, 80, fill=BRANCO, stroke=TRACO, r=18)
    p.linhas(x0 + 38, y0 + 116, 200, 1)
    p.barra(x0 + 38, y0 + 140, lw - 76, 0.25, 0.15)
    p.ret(x0 + 22, y0 + 200, lw - 44, 60, fill=CLARO, stroke="#999", r=16, dash=True)
    p.linhas(x0 + 38, y0 + 216, 400, 2)

    rx, rw = x0 + lw + 16, 430
    p.ret(rx, y0, rw, 420, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(rx + 22, y0 + 22, "Quanto você vai levar?", 18, bold=True)
    p.ret(rx + 22, y0 + 62, rw - 44, 64, fill=BRANCO, stroke=TRACO, r=18)
    p.circ(rx + 52, y0 + 94, 22, fill=CLARO)
    p.txt(rx + 52, y0 + 80, "−", 22, centro=True)
    p.txt(rx + rw / 2, y0 + 74, "N", 28, bold=True, centro=True)
    p.circ(rx + rw - 52, y0 + 94, 22, fill=CLARO)
    p.txt(rx + rw - 52, y0 + 80, "+", 22, centro=True)
    p.ret(rx + 22, y0 + 148, rw - 44, 90, fill=BRANCO, stroke="#aaa", r=18)
    p.txt(rx + 38, y0 + 162, "Entregar até", 12, cor="#555")
    p.txt(rx + rw - 38 - 70, y0 + 160, "agora + 2 h", 12, bold=True)
    p.linhas(rx + 38, y0 + 192, rw - 76, 2, gap=20, ultima=1)
    p.ret(rx + 22, y0 + 252, rw - 44, 34, fill=CLARO, stroke="#999", r=12, dash=True)
    p.txt(rx + 36, y0 + 260, "Você está sem internet", 12, bold=True, cor="#555")
    p.btn(rx + 22, y0 + 302, rw - 44, 50, "Reservar e gerar QR", size=14.5)

    y = 70
    y = nota(p, 1, (rx + rw - 30, y0 + 94), y, "Não deixa passar do que falta.")
    y = nota(p, 2, (rx + rw - 38, y0 + 168), y, "Prazo da reserva: 2 h (ou a validade do pedido, se vier antes), igual à página do QR.")
    y = nota(p, 3, (rx + rw - 22, y0 + 269), y, "Aviso de sem internet. Tocar de novo não duplica a reserva (chave de idempotência).")
    return p


def qr():
    p = Baixa("04-qr", "4 · QR + código de 6 dígitos", W, H)
    p.cabecalho("O doador mostra no local")
    top = p.tela("/reservas/[id]", "Minhas reservas")
    x0, y0, lw = FX + 140, top + 130, 590
    p.ret(x0, y0, lw, 470, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(x0 + 22, y0 + 22, "Reserva feita", 24, bold=True)
    p.linhas(x0 + 22, y0 + 62, 300, 1)
    for i in range(3):
        cx = x0 + 40 + i * 180
        p.circ(cx, y0 + 108, 12, fill=ESCURO if i < 1 else MEDIO)
        if i < 2:
            p.linha([(cx + 14, y0 + 108), (cx + 166, y0 + 108)], sw=2)
    p.ret(x0 + 22, y0 + 146, lw - 44, 90, fill=BRANCO, stroke=TRACO, r=18)
    p.linhas(x0 + 38, y0 + 166, 360, 3, gap=18)
    p.btn(x0 + 22, y0 + 260, (lw - 54) / 2, 48, "Imprimir QR")
    p.btn(x0 + 32 + (lw - 54) / 2, y0 + 260, (lw - 54) / 2, 48, "Cancelar reserva", "sec")
    cx0 = x0 + 32 + (lw - 54) / 2
    p.ret(cx0, y0 + 322, (lw - 54) / 2, 120, fill=CLARO, stroke="#999", r=14, dash=True)
    p.linhas(cx0 + 14, y0 + 336, (lw - 54) / 2 - 28, 1, ultima=1)
    p.btn(cx0 + 14, y0 + 362, 150, 34, "Cancelar reserva", size=11.5)
    p.txt(cx0 + 180, y0 + 370, "Voltar", 12, bold=True, cor=TRACO)

    rx, rw = x0 + lw + 16, 380
    p.ret(rx, y0, rw, 460, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.linhas(rx + 80, y0 + 26, 220, 1, ultima=1)
    p.img(rx + 60, y0 + 56, 260, 260, "QR CODE")
    p.txt(rx + rw / 2, y0 + 340, "000 000", 34, bold=True, centro=True, mono=True)
    p.linhas(rx + 80, y0 + 400, 220, 1, ultima=1)

    y = 70
    y = nota(p, 1, (x0 + 200, y0 + 36), y, "\"Reserva feita\" (antes \"Reserva confirmada\"), para não confundir com \"Confirmado por QR\".")
    y = nota(p, 2, (rx + 320, y0 + 186), y, "O coordenador escaneia este QR (tela 6) ou digita o código.")
    y = nota(p, 3, (cx0 + (lw - 54) / 2 - 14, y0 + 380), y, "Cancelar pergunta antes: \"Cancelar a reserva de N × item?\" · Cancelar reserva / Voltar.")
    return p


def tempo():
    p = Baixa("05-doar-tempo", "5 · Doar tempo", W, H)
    p.cabecalho("Tarefas de voluntariado com vagas; inscrição e check-in no local")
    top = p.tela("/tarefas", "Doar tempo")
    x0, y0, lw = FX + 160, top + 80, 600
    p.txt(x0, y0, "Doar tempo", 26, bold=True)
    p.linhas(x0, y0 + 42, 420, 1, ultima=1)
    ty = y0 + 80
    for i in range(3):
        aberta = i < 2
        p.ret(x0, ty, lw, 150, fill=BRANCO, stroke=BRANCO, r=20)
        p.ret(x0 + 2, ty + 100, lw - 4, 48, fill=CLARO, stroke=CLARO, r=18)
        p.ret(x0 + 2, ty + 100, lw - 4, 24, fill=CLARO, stroke=CLARO, r=0)
        p.ret(x0, ty, lw, 150, fill="none", stroke=TINTA if aberta else "#aaa", r=20, dash=not aberta)
        p.linha([(x0, ty + 100), (x0 + lw, ty + 100)], cor="#ddd", sw=1)
        p.titulo_linha(x0 + 16, ty + 18, 280)
        p.ret(x0 + lw - 170, ty + 16, 150, 20, fill=CLARO, stroke=TRACO, r=10)
        p.linhas(x0 + 16, ty + 50, 300, 2)
        p.linhas(x0 + 16, ty + 118, 120, 1, ultima=1)
        if aberta:
            p.btn(x0 + lw - 220, ty + 108, 200, 34, "Entre para se inscrever", size=11.5)
        else:
            p.txt(x0 + lw - 120, ty + 116, "Lotada", 12.5, bold=True, cor="#888")
        ty += 162

    rx, rw = x0 + lw + 20, 360
    p.ret(rx, y0 + 80, rw, 360, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.txt(rx + rw / 2, y0 + 98, "Sua inscrição", 15, bold=True, centro=True)
    p.img(rx + 70, y0 + 132, 220, 220, "QR")
    p.txt(rx + rw / 2, y0 + 370, "000 000", 22, bold=True, centro=True, mono=True)

    y = 70
    y = nota(p, 1, (x0 + lw - 20, y0 + 106), y, "Pílula de origem: Simulado, Aguardando confirmação ou Verificado.")
    y = nota(p, 2, (x0 + lw - 24, ty - 162 + 124), y, "Tarefa fecha ao lotar ou ao passar do horário.")
    y = nota(p, 3, (rx + 290, y0 + 242), y, "Check-in por QR no local, em \"Receber\".")
    return p


def receber():
    p = Baixa("06-receber", "6 · Receber", W, H)
    p.cabecalho("Só para quem coordena um local (ou a Defesa Civil)")
    top = p.tela("/receber", "Receber")
    x0, lw = FX + FW / 2 - 288, 576
    y0 = top + 70
    p.txt(x0, y0, "Receber doação", 26, bold=True)
    p.linhas(x0, y0 + 42, 420, 1, ultima=1)
    cy = y0 + 66
    p.ret(x0, cy, lw, 620, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.ret(x0 + 20, cy + 18, lw - 40, 46, fill=CLARO, stroke="#999", r=14, dash=True)
    p.txt(x0 + 34, cy + 24, "Você está sem internet", 12, bold=True, cor="#555")
    p.linhas(x0 + 34, cy + 46, 380, 1, ultima=1)
    p.img(x0 + 20, cy + 78, lw - 40, 210, "CÂMERA")
    p.btn(x0 + 20, cy + 300, lw - 40, 44, "Escanear QR com a câmera", "sec")
    p.campo(x0 + 20, cy + 358, lw - 40, 58, "000000", mono=True, size=28)
    p.btn(x0 + 20, cy + 430, lw - 40, 48, "Confirmar entrega", size=14.5)
    p.ret(x0 + 20, cy + 494, lw - 40, 52, fill=CLARO, stroke="#999", r=14)
    p.txt(x0 + 34, cy + 502, "2 confirmações esperando internet", 12, bold=True)
    p.txt(x0 + 34, cy + 522, "123456 · 654321", 12, mono=True, cor="#555")
    p.ret(x0 + 20, cy + 556, lw - 40, 48, fill=BRANCO, stroke=TRACO, r=14)
    p.linhas(x0 + 34, cy + 574, 300, 1)

    y = 70
    y = nota(p, 1, (x0 + lw - 20, cy + 41), y, "Sem internet dá para continuar: a confirmação fica guardada no aparelho.")
    y = nota(p, 2, (x0 + lw - 20, cy + 387), y, "Câmera lê o QR, ou digita o código de 6 dígitos.")
    y = nota(p, 3, (x0 + lw - 20, cy + 520), y, "Fila: enviada sozinha quando a conexão volta, com a mesma chave (não entrega duas vezes).")
    y = nota(p, 4, (x0 + lw - 20, cy + 580), y, "Check-in de voluntário logo abaixo.")
    return p


def defesa():
    p = Baixa("07-defesa-civil", "7 · Defesa Civil", W, H)
    p.cabecalho("Só para a Defesa Civil · no computador, lateral + locais em duas colunas")
    top = p.tela("/defesa", "Defesa Civil", defesa=True)
    x0, lw = FX + 40, FW - 80
    y0 = top + 66
    p.txt(x0, y0, "Defesa Civil", 24, bold=True)
    for i, r in enumerate(["Simulador LoRa", "Entradas avulsas", "Usuários e papéis"]):
        p.btn(x0 + 200 + i * 170, y0, 160, 30, r, "sec", 11.5)

    py = y0 + 44
    p.ret(x0, py, lw, 150, fill=BRANCO, stroke=TINTA, r=14, sw=2)
    p.txt(x0 + 16, py + 12, "Panorama das zonas afetadas", 15, bold=True)
    ty = py + 40
    p.ret(x0 + 16, ty, lw - 32, 20, fill=MEDIO, stroke=MEDIO)
    for i in range(3):
        yy = ty + 26 + i * 22
        for c in range(6):
            p.ret(x0 + 24 + c * 190, yy + 4, 80 if c else 150, 8, fill=RABISCO, stroke=RABISCO, r=4, sw=1)
    p.detalhes(x0 + 16, py + 124, "Ver detalhes")

    ly = py + 166
    sw_ = 330
    p.ret(x0, ly, sw_, 200, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(x0 + 16, ly + 14, "Informantes aguardando", 14, bold=True)
    p.linhas(x0 + 16, ly + 44, 200, 1)
    p.txt(x0 + 16, ly + 60, "(53) 99999-0000", 12, mono=True, cor="#555")
    p.btn(x0 + 16, ly + 86, 120, 30, "Ver CPF", "sec", 11)
    p.btn(x0 + 16, ly + 126, 140, 34, "Verificar", size=12)
    p.btn(x0 + 166, ly + 126, 140, 34, "Recusar", "sec", 12)
    ay2 = ly + 214
    p.ret(x0, ay2, sw_, 150, fill=BRANCO, stroke=TRACO, r=18)
    p.txt(x0 + 16, ay2 + 14, "Últimas ações", 14, bold=True)
    for i, t in enumerate(["Pedido pausado: Cobertores · Ginásio", "Origem classificada: Escola X", "Papel de usuário alterado"]):
        p.txt(x0 + 16, ay2 + 44 + i * 30, t, 11.5, cor="#444")

    cx = x0 + sw_ + 20
    cw = (lw - sw_ - 20 - 16) / 2
    p.txt(cx, ly - 2, "Todos os locais (18)", 14, bold=True)
    for k in range(2):
        bx = cx + k * (cw + 16)
        by = ly + 24
        p.ret(bx, by, cw, 340, fill=BRANCO, stroke=TRACO, r=18)
        p.titulo_linha(bx + 14, by + 14, 220)
        p.ret(bx + 14, by + 38, 60, 18, fill=MEDIO, stroke=TRACO, r=9)
        p.ret(bx + 80, by + 38, 80, 18, fill=CLARO, stroke=TRACO, r=9)
        p.ret(bx + 166, by + 38, 120, 18, fill=CLARO, stroke=TRACO, r=9)
        p.btn(bx + 14, by + 66, 120, 30, "Pausar local", "sec", 11)
        p.btn(bx + 142, by + 66, 130, 30, "Remover local", "sec", 11)
        p.detalhes(bx + 14, by + 108, "Classificar origem")
        p.ret(bx + 14, by + 136, cw - 28, 190, fill=CLARO, stroke="#bbb", r=12)
        p.linhas(bx + 28, by + 150, 240, 1, ultima=1)
        p.ret(bx + 28, by + 170, 120, 16, fill=BRANCO, stroke=TRACO, r=8)
        if k == 0:
            p.ret(bx + 28, by + 196, cw - 56, 84, fill=BRANCO, stroke="#999", r=12, dash=True)
            p.txt(bx + 40, by + 206, "Pausar \"Cobertores\"?", 12, bold=True)
            p.btn(bx + 40, by + 232, 90, 30, "Pausar", size=11)
            p.txt(bx + 146, by + 240, "Voltar", 12, bold=True, cor=TRACO)
        else:
            p.btn(bx + 28, by + 196, 90, 30, "Pausar", "sec", 11)
            p.btn(bx + 126, by + 196, 90, 30, "Remover", "sec", 11)
            p.detalhes(bx + 28, by + 240, "Classificar origem")

    y = 70
    y = nota(p, 1, (x0 + 200 + 2 * 170 + 150, y0 + 15), y, "Novo: Usuários e papéis (tela 10).")
    y = nota(p, 2, (x0 + 140, py + 130), y, "Panorama: só a tabela à vista; resumo da IA em \"Ver detalhes\".")
    y = nota(p, 3, (cx + 160, ly + 140), y, "Classificar origem: real (com fonte), aguardando ou simulado.")
    y = nota(p, 4, (cx + 260, ly + 230), y, "Pausar e remover pedem confirmação; cada botão diz o item (leitor de tela).")
    return p


def preciso():
    p = Baixa("08-preciso-de-ajuda", "8 · Preciso de ajuda", W, H)
    p.cabecalho("Para quem foi atingido: ponto de coleta mais próximo, sem gravar onde mora")
    top = p.tela("/locais/preciso-de-ajuda", logado=True, defesa=True)
    x0, lw = FX + FW / 2 - 300, 600
    y0 = top + 70
    p.txt(x0, y0, "‹ Voltar ao mapa", 13, bold=True, cor=TRACO)
    p.txt(x0, y0 + 26, "Preciso de ajuda", 26, bold=True)
    p.linhas(x0, y0 + 68, 520, 1, ultima=1)
    cy = y0 + 96
    p.btn(x0, cy, lw, 48, "Achar o ponto de coleta mais próximo", size=14)
    p.ret(x0, cy + 62, lw, 150, fill=BRANCO, stroke=TINTA, r=20, sw=2)
    p.icone(x0 + 16, cy + 78, 40)
    p.titulo_linha(x0 + 68, cy + 84, 260)
    p.linhas(x0 + 68, cy + 108, 400, 1)
    p.btn(x0 + 16, cy + 146, 200, 40, "Como chegar", "sec", 12.5)
    p.ret(x0, cy + 226, lw, 56, fill=CLARO, stroke="#999", r=16, dash=True)
    p.txt(x0 + 16, cy + 236, "Em risco agora? Bombeiros 193 · Defesa Civil 199", 13, bold=True)
    ey = cy + 300
    p.ret(x0, ey, lw, 170, fill=BRANCO, stroke=TINTA, r=20, sw=2, dash=True)
    p.txt(x0 + 16, ey + 14, "Você é da Defesa Civil", 15, bold=True)
    p.linhas(x0 + 16, ey + 44, 520, 1)
    p.btn(x0 + 16, ey + 68, lw - 32, 40, "Cadastrar ponto de coleta", size=13)
    p.btn(x0 + 16, ey + 116, lw - 32, 40, "Editar ou pausar locais no painel", "sec", 12.5)

    y = 70
    y = nota(p, 1, (x0 + lw - 10, cy + 24), y, "Usa a localização só para calcular a distância; não é gravada (DEC-14).")
    y = nota(p, 2, (x0 + lw - 16, cy + 100), y, "Mostra só ponto de coleta (endereço público). Sem ponto perto: ligar 199.")
    y = nota(p, 3, (x0 + lw - 16, ey + 20), y, "Só para Defesa Civil, coordenação e informante: atalho para cadastrar um ponto. Anônimo não vê.")
    y = nota(p, 4, (x0 + 220, y0 + 40), y, "O assistente de IA manda para cá quem diz que foi atingido.")
    return p


def novo_local():
    p = Baixa("09-novo-local", "9 · Novo local (com foto)", W, H)
    p.cabecalho("Pelo \"+\" do topo · informante, coordenação ou Defesa Civil")
    top = p.tela("/informante/novo", logado=True, defesa=True)
    x0, lw = FX + FW / 2 - 300, 600
    y0 = top + 66
    p.txt(x0, y0, "Novo local", 26, bold=True)
    p.linhas(x0, y0 + 42, 460, 1, ultima=1)
    fy = y0 + 76
    p.ret(x0, fy, lw, 450, fill=BRANCO, stroke=TINTA, r=24, sw=2)
    p.chips(x0 + 20, fy + 20, 3, 170)
    p.campo(x0 + 20, fy + 60, lw - 40, 40, "Nome", size=12)
    p.campo(x0 + 20, fy + 110, lw - 180, 40, "Endereço", size=12)
    p.campo(x0 + lw - 150, fy + 110, 130, 40, "Bairro", size=12)
    p.btn(x0 + 20, fy + 162, 240, 36, "Usar minha localização", "sec", 12)
    p.campo(x0 + 20, fy + 214, lw - 40, 44, "Foto do local (obrigatória)", size=12)
    p.ret(x0 + 20, fy + 268, lw - 40, 40, fill=CLARO, stroke="#999", r=12, dash=True)
    p.txt(x0 + 34, fy + 278, "Fotografe o lugar e o que falta. Evite rostos e placas.", 12, bold=True)
    p.check(x0 + 20, fy + 324, "Confirmo: sem rostos nem placas de carro")
    p.linhas(x0 + 20, fy + 356, 440, 1, ultima=1)
    p.btn(x0 + 20, fy + 382, lw - 40, 48, "Criar local", size=14)

    y = 70
    y = nota(p, 1, (x0 + 20 + 3 * 178 - 10, fy + 32), y, "Tipo: ponto de coleta · alojamento · área em recuperação (define a bolinha C · A · R).")
    y = nota(p, 2, (x0 + lw - 20, fy + 130), y, "Bairro obrigatório em alojamento: o público vê só o bairro.")
    y = nota(p, 3, (x0 + lw - 20, fy + 288), y, "Aviso + confirmação obrigatória. A foto é regravada no navegador: perde GPS, data e modelo.")
    y = nota(p, 4, (x0 + lw - 20, fy + 406), y, "Quem cria vira coordenador. O local entra no mapa ao abrir o primeiro pedido.")
    return p


def usuarios():
    p = Baixa("10-usuarios-papeis", "10 · Usuários e papéis", W, H)
    p.cabecalho("Só Defesa Civil · promove contas e libera quem foi bloqueado")
    top = p.tela("/defesa/usuarios", "Defesa Civil", defesa=True)
    x0, lw = FX + FW / 2 - 440, 880
    y0 = top + 66
    p.txt(x0, y0, "‹ Defesa Civil", 13, bold=True, cor=TRACO)
    p.txt(x0, y0 + 24, "Usuários e papéis", 26, bold=True)
    p.campo(x0, y0 + 74, lw - 130, 42, "Buscar pelo nome", size=12)
    p.btn(x0 + lw - 120, y0 + 74, 120, 42, "Buscar", "sec")
    cw = (lw - 16) / 2
    for i in range(4):
        bx = x0 + (i % 2) * (cw + 16)
        by = y0 + 134 + (i // 2) * 200
        p.ret(bx, by, cw, 184, fill=BRANCO, stroke=TRACO, r=18)
        p.titulo_linha(bx + 16, by + 16, 200)
        p.linhas(bx + 16, by + 40, 160, 1, ultima=1)
        p.ret(bx + 16, by + 58, 90, 18, fill=MEDIO, stroke=TRACO, r=9)
        if i == 0:
            p.txt(bx + 16, by + 96, "Seu próprio papel não muda por aqui.", 12, cor="#555")
        else:
            p.campo(bx + 16, by + 90, cw - 130, 36, "Papel ▾", size=12)
            p.btn(bx + cw - 104, by + 90, 88, 36, "Salvar", "sec", 12)
        if i == 3:
            p.ret(bx + 112, by + 58, 150, 18, fill=CLARO, stroke=TRACO, r=9)
            p.btn(bx + 16, by + 136, 220, 34, "Liberar criação de locais", "sec", 11.5)

    y = 70
    y = nota(p, 1, (x0 + cw + 16 + 200, y0 + 134 + 108), y, "Cidadão · Informante · Coordenador · Defesa Civil. Informante e coordenador exigem cadastro verificado.")
    y = nota(p, 2, (x0 + 230, y0 + 134 + 102), y, "A própria conta não tem o seletor (não perde o acesso ao painel).")
    y = nota(p, 3, (bx + 236, by + 152), y, "Aparece só em quem foi bloqueado de criar locais.")
    y = nota(p, 4, (x0 + lw - 10, y0 + 95), y, "Tudo vai para \"Últimas ações\" no painel.")
    return p


def transparencia():
    p = Baixa("11-transparencia", "11 · Transparência", W, H)
    p.cabecalho("Público · o que foi pedido e entregue em cada local, sem dados pessoais")
    top = p.tela("/transparencia", "Transparência", logado=False)
    x0, lw = FX + FW / 2 - 330, 660
    y0 = top + 70
    p.txt(x0, y0, "Transparência", 26, bold=True)
    p.linhas(x0, y0 + 42, 520, 1, ultima=1)
    for i in range(3):
        p.ret(x0 + i * 224, y0 + 72, 212, 80, fill=BRANCO, stroke=TRACO, r=16)
        p.txt(x0 + i * 224 + 16, y0 + 84, "000", 24, bold=True)
        p.linhas(x0 + i * 224 + 16, y0 + 122, 150, 1, ultima=1)
    for i in range(3):
        by = y0 + 172 + i * 140
        p.ret(x0, by, lw, 128, fill=BRANCO, stroke=TRACO, r=18)
        p.titulo_linha(x0 + 16, by + 16, 260)
        p.ret(x0 + lw - 200, by + 14, 184, 20, fill=CLARO, stroke=TRACO, r=10)
        p.linhas(x0 + 16, by + 42, 140, 1, ultima=1)
        p.barra(x0 + 16, by + 70, lw - 32, 0.4, 0)
        p.linhas(x0 + 16, by + 92, 200, 1, ultima=1)

    y = 70
    y = nota(p, 1, (x0 + 3 * 224 - 20, y0 + 112), y, "Totais: pedidos, entregues, locais.")
    y = nota(p, 2, (x0 + lw - 16, y0 + 196), y, "Pílula de origem em todo dado: simulado, aguardando ou verificado (com fonte).")
    y = nota(p, 3, (x0 + lw - 16, y0 + 252), y, "Entregue em relação à meta, por local.")
    return p


def fluxo():
    p = Baixa("00-fluxo", "Fluxo", W, 960)
    p.cabecalho("Setas = o que a pessoa toca · números = telas · tracejado = só para a equipe")
    cw, ch = 300, 80
    col = [50, 470, 890, 1310]
    row = [140, 330, 520, 720]

    def no(c, r, num, titulo, tipo="tela"):
        x, y = col[c], row[r]
        if tipo == "fim":
            p.ret(x, y, cw, ch, fill=MEDIO, stroke=TINTA, r=40, sw=2)
        else:
            p.ret(x, y, cw, ch, fill=BRANCO, stroke=TINTA, r=10, sw=2, dash=tipo in ("ia", "equipe"))
        if num:
            p.circ(x + 26, y + ch / 2, 14, fill=ESCURO, stroke=ESCURO)
            p.txt(x + 26, y + ch / 2 - 9, num, 13, bold=True, cor=BRANCO, centro=True)
        p.txt(x + (50 if num else 20), y + ch / 2 - 11, titulo, 16, bold=True)

    no(0, 0, "1", "Mapa")
    no(1, 0, "2", "Local")
    no(2, 0, "3", "Reservar")
    no(3, 0, "4", "QR + código")
    no(0, 1, "", "Assistente de IA", "ia")
    no(1, 1, "8", "Preciso de ajuda")
    no(2, 1, "", "Ponto de coleta mais próximo")
    no(3, 1, "6", "Coordenador recebe")
    no(0, 2, "5", "Doar tempo")
    no(1, 2, "", "Inscrição + QR")
    no(3, 2, "", "Meta avança · item some", "fim")
    no(0, 3, "7", "Defesa Civil", "equipe")
    no(1, 3, "9", "Novo local + pedido", "equipe")
    no(2, 3, "10", "Usuários e papéis", "equipe")
    no(3, 3, "11", "Transparência")

    def seta(a, b, rot="", lx=0, ly=-22):
        p.linha([a, b], seta=True, sw=2, cor=TINTA)
        if rot:
            p.txt((a[0] + b[0]) / 2 + lx, (a[1] + b[1]) / 2 + ly, rot, 12, cor="#444", centro=not lx)

    my = lambda r: row[r] + ch / 2
    seta((col[0] + cw, my(0)), (col[1], my(0)), "toca no local")
    seta((col[1] + cw, my(0)), (col[2], my(0)), "Reservar")
    seta((col[2] + cw, my(0)), (col[3], my(0)), "gerar QR")
    seta((col[3] + cw / 2, row[0] + ch), (col[3] + cw / 2, row[1]), "no local", lx=12, ly=-8)
    seta((col[0] + cw, my(1)), (col[1], my(1)), "\"fui atingido\"")
    seta((col[1] + cw, my(1)), (col[2], my(1)), "Achar ponto")
    seta((col[3] + cw / 2, row[1] + ch), (col[3] + cw / 2, row[2]), "Confirmar", lx=12, ly=-8)
    seta((col[0] + cw, my(2)), (col[1], my(2)), "Inscrever")
    seta((col[1] + cw, my(2)), (col[3], my(2)), "check-in no local")
    seta((col[0] + cw, my(3)), (col[1], my(3)), "+")
    seta((col[1] + cw, my(3)), (col[2], my(3)), "")
    seta((col[0] + cw / 2, row[0] + ch), (col[0] + cw / 2, row[1]), "pergunta", lx=12, ly=-8)
    p.txt(col[1] + 20, row[3] + ch + 12, "volta ao Mapa (1) quando tiver pedido aberto", 12, cor="#555")
    return p


def main():
    pranchas = [fluxo(), inicio(), inicio_celular(), local(), reservar(), qr(), tempo(), receber(), defesa(),
                preciso(), novo_local(), usuarios(), transparencia()]
    (AQUI / "telas").mkdir(exist_ok=True)
    for p in pranchas:
        (AQUI / "telas" / f"{p.nome}.svg").write_text(m.svg(p), encoding="utf-8")
    html = m.index_html(pranchas).replace(
        "Wireframe de baixa fidelidade —",
        "Wireframe de baixa fidelidade —").replace(
        "</nav></header>",
        ' · <a href="media-fidelidade/index.html">versão detalhada</a></nav></header>')
    html = html.replace("Pelotas Resiliente", "AjudaAI")
    (AQUI / "index.html").write_text(html, encoding="utf-8")
    dados = json.dumps(m.excalidraw(pranchas), ensure_ascii=False)
    # Excalidraw usa "transparent" para caixa sem fundo (o SVG aceita "none").
    dados = dados.replace('"backgroundColor": "none"', '"backgroundColor": "transparent"')
    (AQUI / "wireframe.excalidraw").write_text(dados, encoding="utf-8")
    print("ok:", ", ".join(p.nome for p in pranchas))


if __name__ == "__main__":
    main()

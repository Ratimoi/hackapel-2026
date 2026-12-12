/** Mensagens curtas do rádio LoRa (RF-14). Formato em docs/PROJETO.md, seção LoRa. */

export type TipoLocal = "alojamento" | "ponto_coleta" | "area_recuperacao";

export type Comando =
  | { cmd: "NOVO"; tipo: TipoLocal; nome: string; endereco: string }
  | {
      cmd: "NEC";
      codigo: string;
      itens: { item: string; meta: number }[];
      urgente: boolean;
    }
  | {
      cmd: "TAREFA";
      codigo: string;
      titulo: string;
      vagas: number;
      inicio: Date;
    }
  | { cmd: "OK"; codigo: string; item: string };

export class MensagemInvalida extends Error {}

const TIPOS: Record<string, TipoLocal> = {
  ALOJ: "alojamento",
  COLETA: "ponto_coleta",
  PONTO: "ponto_coleta",
  AREA: "area_recuperacao",
};
const NOME_TIPO: Record<TipoLocal, string> = {
  alojamento: "Alojamento",
  ponto_coleta: "Ponto de coleta",
  area_recuperacao: "Área de recuperação",
};
const DIAS = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SAB"];
const CODIGO = /^L\d{1,6}$/;

function capitalizar(texto: string): string {
  const t = texto.trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function codigoValido(campo: string | undefined): string {
  const c = (campo ?? "").trim().toUpperCase();
  if (!CODIGO.test(c))
    throw new MensagemInvalida(`Código de local inválido: "${campo ?? ""}".`);
  return c;
}

/** "ARROZ 15KG" -> { item: "Arroz (kg)", meta: 15 }. */
function interpretarItem(campo: string): { item: string; meta: number } {
  const m = /^(.+?)\s+(\d{1,6})\s*([A-Za-z]{0,10})$/.exec(campo.trim());
  if (!m) throw new MensagemInvalida(`Item sem quantidade: "${campo}".`);
  const meta = Number(m[2]);
  if (meta <= 0) throw new MensagemInvalida(`Quantidade inválida: "${campo}".`);
  const unidade = m[3] ? ` (${m[3].toLowerCase()})` : "";
  return { item: capitalizar(m[1]) + unidade, meta };
}

/** Próxima ocorrência do dia da semana (ou hoje, se ainda não passou) à hora dada. */
export function proximaData(dia: string, hora: number, agora: Date): Date {
  const alvo = DIAS.indexOf(dia);
  if (alvo < 0) throw new MensagemInvalida(`Dia inválido: "${dia}".`);
  if (!Number.isInteger(hora) || hora < 0 || hora > 23)
    throw new MensagemInvalida(`Hora inválida: "${hora}".`);
  const data = new Date(agora);
  data.setHours(hora, 0, 0, 0);
  let dias = (alvo - agora.getDay() + 7) % 7;
  if (dias === 0 && data <= agora) dias = 7;
  data.setDate(data.getDate() + dias);
  return data;
}

export function interpretar(texto: string, agora = new Date()): Comando {
  const partes = texto.split(";").map((p) => p.trim());
  const cmd = (partes[0] ?? "").toUpperCase();

  if (cmd === "NOVO") {
    const tipo = TIPOS[(partes[1] ?? "").toUpperCase()];
    if (!tipo)
      throw new MensagemInvalida(
        `Tipo de local desconhecido: "${partes[1] ?? ""}".`,
      );
    const endereco = partes[2] ?? "";
    if (endereco.length < 3) throw new MensagemInvalida("NOVO sem endereço.");
    const pessoas = /^(\d{1,5})P$/i.exec(partes[3] ?? "");
    const nome = `${NOME_TIPO[tipo]} (rádio)${pessoas ? `, ${pessoas[1]} pessoas` : ""}`;
    return { cmd, tipo, nome, endereco: capitalizar(endereco) };
  }

  if (cmd === "NEC") {
    const codigo = codigoValido(partes[1]);
    const resto = partes.slice(2).filter(Boolean);
    const urgente = resto.some((p) => p.toUpperCase() === "URG");
    const itens = resto
      .filter((p) => p.toUpperCase() !== "URG")
      .map(interpretarItem);
    if (itens.length === 0) throw new MensagemInvalida("NEC sem itens.");
    return { cmd, codigo, itens, urgente };
  }

  if (cmd === "TAREFA") {
    const codigo = codigoValido(partes[1]);
    const titulo = capitalizar(partes[2] ?? "");
    if (titulo.length < 2) throw new MensagemInvalida("TAREFA sem título.");
    const vagas = /^(\d{1,4})P$/i.exec(partes[3] ?? "");
    if (!vagas || Number(vagas[1]) <= 0)
      throw new MensagemInvalida(`Vagas inválidas: "${partes[3] ?? ""}".`);
    const quando = /^([A-Za-z]{3})\s+(\d{1,2})H$/i.exec(partes[4] ?? "");
    if (!quando)
      throw new MensagemInvalida(`Horário inválido: "${partes[4] ?? ""}".`);
    return {
      cmd,
      codigo,
      titulo,
      vagas: Number(vagas[1]),
      inicio: proximaData(quando[1].toUpperCase(), Number(quando[2]), agora),
    };
  }

  if (cmd === "OK") {
    const codigo = codigoValido(partes[1]);
    const item = (partes[2] ?? "").trim();
    if (!item) throw new MensagemInvalida("OK sem item.");
    return { cmd, codigo, item };
  }

  throw new MensagemInvalida(`Comando desconhecido: "${partes[0] ?? ""}".`);
}

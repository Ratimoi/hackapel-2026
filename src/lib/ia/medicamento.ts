/**
 * Segunda barreira do RF-08: nada de medicamento vai para um serviço externo
 * de IA, mesmo que o banco devolva (categoria errada, perfil Defesa Civil etc.).
 */
const TERMOS = [
  "medicament",
  "remedio",
  "farmac",
  "insulina",
  "antibiotic",
  "analgesic",
  "dipirona",
  "paracetamol",
  "ibuprofeno",
  "amoxicilina",
  "losartana",
  "captopril",
  "metformina",
  "comprimido",
  "xarope",
  "pomada",
  "vacina",
  "receita medica",
];

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function pareceMedicamento(item: string, categoria?: string | null) {
  if (categoria === "medicamento") return true;
  const texto = normalizar(item);
  return TERMOS.some((t) => texto.includes(t));
}

// Funções pequenas de formatação usadas pelas telas.

// A API devolve datas como "2026-01-10T00:00:00.000Z". Cortamos o texto em vez de usar
// new Date() para não deslocar o dia por causa do fuso horário.
export function dataBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

// valor para <input type="date">
export function dataParaInput(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 10) : "";
}

export function hoje(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

// 12345678901 -> 123.456.789-01 (a coluna aceita no máximo 14 caracteres)
export function mascaraCpf(valor: string): string {
  const n = valor.replace(/\D/g, "").slice(0, 11);
  return n
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

export function moeda(valor: string | number | undefined): string {
  if (valor === undefined) return "—";
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export const rotuloStatus: Record<string, string> = {
  ATIVO: "Ativo",
  INATIVO: "Inativo",
  AFASTADO: "Afastado",
};

import type { ReactNode } from "react";

interface Props {
  carregando: boolean;
  erro: string | null;
  vazio?: boolean;
  textoVazio?: string;
  children: ReactNode;
}

// Trata os três estados de interface: carregando, erro e lista vazia.
export default function Estado({ carregando, erro, vazio, textoVazio, children }: Props) {
  if (carregando) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-fr-azul border-t-transparent" />
        Carregando...
      </div>
    );
  }
  if (erro) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">Não foi possível carregar os dados</p>
        <p className="mt-1 text-sm">{erro}</p>
      </div>
    );
  }
  if (vazio) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        {textoVazio ?? "Nenhum registro encontrado."}
      </div>
    );
  }
  return <>{children}</>;
}

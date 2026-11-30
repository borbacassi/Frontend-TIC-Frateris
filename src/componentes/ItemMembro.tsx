import { Link } from "react-router";
import { dataBR, rotuloStatus } from "../formatar";
import type { Membro } from "../tipos";

interface Props {
  membro: Membro;
  onRemover: (id: string) => void;
  removendo: boolean;
}

const cores: Record<string, string> = {
  ATIVO: "bg-emerald-100 text-emerald-800",
  INATIVO: "bg-slate-200 text-slate-700",
  AFASTADO: "bg-amber-100 text-amber-800",
};

export default function ItemMembro({ membro, onRemover, removendo }: Props) {
  const grupos = membro.participacoes.map((p) => p.grupo?.nome).filter(Boolean);
  return (
    <tr className="border-t border-slate-100 hover:bg-slate-50">
      <td className="px-4 py-3">
        <Link to={`/membros/${membro.id}`} className="font-medium text-fr-azul hover:underline">
          {membro.pessoa.nome}
        </Link>
      </td>
      <td className="px-4 py-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cores[membro.statusMembro]}`}>
          {rotuloStatus[membro.statusMembro]}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-slate-600">{grupos.length ? grupos.join(", ") : "Sem grupo"}</td>
      <td className="px-4 py-3 text-sm text-slate-600">{dataBR(membro.dataIngresso)}</td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={() => onRemover(membro.id)}
          disabled={removendo}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          Remover
        </button>
      </td>
    </tr>
  );
}

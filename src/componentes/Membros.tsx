import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listarMembros, removerMembro } from "../api";
import type { Membro } from "../tipos";
import { useAviso } from "./Aviso";
import Estado from "./Estado";
import ItemMembro from "./ItemMembro";

// Este componente é o dono da lista (state principal): o filho avisa por onRemover
// e quem chama a API e atualiza a lista é o pai.
export default function Membros() {
  const [membros, setMembros] = useState<Membro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [removendo, setRemovendo] = useState(false);
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");
  const avisar = useAviso();

  useEffect(() => {
    listarMembros()
      .then(setMembros)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  async function onRemover(id: string) {
    const nome = membros.find((m) => m.id === id)?.pessoa.nome ?? "este membro";
    if (!window.confirm(`Remover ${nome}? Essa ação não pode ser desfeita.`)) return;
    setErroAcao(null);
    setRemovendo(true);
    try {
      await removerMembro(id);
      setMembros((atual) => atual.filter((m) => m.id !== id)); // sem alterar o array existente
      avisar("Membro removido com sucesso.");
    } catch (e) {
      setErroAcao((e as Error).message); // ex.: 409 quando o membro tem vínculos
    } finally {
      setRemovendo(false);
    }
  }

  const filtrados = membros.filter(
    (m) =>
      m.pessoa.nome.toLowerCase().includes(busca.toLowerCase()) && (status === "" || m.statusMembro === status),
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-fr-azul">Membros</h1>
          <p className="text-slate-600">Cadastro e consulta dos membros da fraternidade.</p>
        </div>
        <Link to="/membros/novo" className="rounded-lg bg-fr-dourado px-4 py-2.5 text-sm font-semibold text-fr-azul hover:brightness-95">
          + Novo membro
        </Link>
      </div>

      <Estado
        carregando={carregando}
        erro={erro}
        vazio={membros.length === 0}
        textoVazio="Nenhum membro cadastrado ainda. Clique em “Novo membro” para fazer o primeiro cadastro."
      >
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome"
            className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Todos os status</option>
            <option value="ATIVO">Ativo</option>
            <option value="INATIVO">Inativo</option>
            <option value="AFASTADO">Afastado</option>
          </select>
        </div>

        {erroAcao && (
          <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {erroAcao}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Grupos</th>
                <th className="px-4 py-3">Ingresso</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtrados.map((m) => (
                <ItemMembro key={m.id} membro={m} onRemover={onRemover} removendo={removendo} />
              ))}
            </tbody>
          </table>
          {filtrados.length === 0 && <p className="p-6 text-center text-sm text-slate-500">Nenhum membro corresponde à busca.</p>}
        </div>
      </Estado>
    </div>
  );
}

import { useEffect, useState } from "react";
import { atualizarGrupo, criarGrupo, listarGrupos, listarUsuarios, removerGrupo } from "../api";
import type { Grupo, GrupoEntrada, Usuario } from "../tipos";
import { useAviso } from "./Aviso";
import Estado from "./Estado";
import FormGrupo from "./FormGrupo";

const porNome = (a: Grupo, b: Grupo) => a.nome.localeCompare(b.nome, "pt-BR");

// Dono da lista de grupos: o formulário e os botões avisam o pai (onCriar, onAtualizar, onRemover).
export default function Grupos() {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [editando, setEditando] = useState<Grupo | null>(null);
  const avisar = useAviso();

  useEffect(() => {
    Promise.all([listarGrupos(), listarUsuarios()])
      .then(([g, u]) => {
        setGrupos(g);
        setUsuarios(u);
      })
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  async function onCriar(dados: GrupoEntrada) {
    const novo = await criarGrupo(dados);
    // o POST devolve o grupo sem a lista de participações: um grupo novo não tem membros ainda
    setGrupos((atual) => [...atual, { ...novo, participacoes: [] }].sort(porNome));
    avisar("Grupo criado com sucesso.");
  }

  async function onAtualizar(dados: GrupoEntrada) {
    if (!editando) return;
    const atualizado = await atualizarGrupo(editando.id, dados);
    setGrupos((atual) => atual.map((g) => (g.id === atualizado.id ? atualizado : g)).sort(porNome));
    setEditando(null);
    avisar("Grupo atualizado com sucesso.");
  }

  async function onRemover(id: string) {
    const nome = grupos.find((g) => g.id === id)?.nome ?? "este grupo";
    if (!window.confirm(`Remover o grupo ${nome}? Essa ação não pode ser desfeita.`)) return;
    setErroAcao(null);
    try {
      await removerGrupo(id);
      setGrupos((atual) => atual.filter((g) => g.id !== id));
      avisar("Grupo removido com sucesso.");
    } catch (e) {
      setErroAcao((e as Error).message); // 409: o grupo ainda tem membros vinculados
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-fr-azul">Grupos</h1>
      <p className="mb-6 text-slate-600">Grupos de formação da fraternidade.</p>

      <Estado carregando={carregando} erro={erro}>
        <h2 className="mb-3 text-lg font-semibold text-fr-azul">{editando ? `Editar “${editando.nome}”` : "Novo grupo"}</h2>
        {usuarios.length === 0 ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Para criar grupos é preciso ter ao menos um usuário cadastrado na API.
          </p>
        ) : (
          <FormGrupo
            key={editando?.id ?? "novo"}
            usuarios={usuarios}
            inicial={editando ?? undefined}
            rotuloBotao={editando ? "Salvar alterações" : "Criar grupo"}
            onSalvar={editando ? onAtualizar : onCriar}
            onCancelar={editando ? () => setEditando(null) : undefined}
          />
        )}

        <h2 className="mb-3 mt-8 text-lg font-semibold text-fr-azul">Grupos cadastrados</h2>
        {erroAcao && (
          <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {erroAcao}
          </p>
        )}
        {grupos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            Nenhum grupo cadastrado ainda.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
            {grupos.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="font-medium">{g.nome}</p>
                  <p className="text-sm text-slate-500">{g.descricao || "Sem descrição"}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditando(g)} className="rounded-md px-3 py-1.5 text-sm font-medium text-fr-azul-claro hover:bg-slate-50">
                    Editar
                  </button>
                  <button onClick={() => onRemover(g.id)} className="rounded-md px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50">
                    Remover
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Estado>
    </div>
  );
}

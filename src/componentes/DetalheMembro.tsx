import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  atualizarMembro,
  buscarMembro,
  listarGrupos,
  listarUsuarios,
  removerMembro,
  removerParticipacao,
  vincularMembroAoGrupo,
} from "../api";
import { dataBR, hoje, rotuloStatus } from "../formatar";
import type { Grupo, Membro, MembroEntrada, Usuario } from "../tipos";
import { useAviso } from "./Aviso";
import Estado from "./Estado";
import FormMembro from "./FormMembro";

export default function DetalheMembro() {
  const { id } = useParams(); // useParams devolve texto
  const navegar = useNavigate();
  const avisar = useAviso();
  const [membro, setMembro] = useState<Membro | null>(null);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [editando, setEditando] = useState(false);

  const [grupoId, setGrupoId] = useState("");
  const [dataEntrada, setDataEntrada] = useState(hoje());
  const [vinculando, setVinculando] = useState(false);

  useEffect(() => {
    setCarregando(true);
    setErro(null);
    // O id da rota é convertido para número; um valor inválido (ex.: /membros/abc) vira NaN
    // e o backend responde 400 com a mensagem "Id do membro inválido".
    const idNumero = Number(id);
    Promise.all([buscarMembro(String(idNumero)), listarGrupos(), listarUsuarios()])
      .then(([m, g, u]) => {
        setMembro(m);
        setGrupos(g);
        setUsuarios(u);
      })
      .catch((e: Error) => setErro(e.message)) // 400 / 404 do backend aparecem aqui
      .finally(() => setCarregando(false));
  }, [id]);

  async function onAtualizar(dados: MembroEntrada) {
    if (!membro) return;
    const atualizado = await atualizarMembro(membro.id, dados);
    setMembro(atualizado);
    setEditando(false);
    avisar("Membro atualizado com sucesso.");
  }

  async function onRemover() {
    if (!membro) return;
    if (!window.confirm(`Remover ${membro.pessoa.nome}? Essa ação não pode ser desfeita.`)) return;
    setErroAcao(null);
    try {
      await removerMembro(membro.id);
      avisar("Membro removido com sucesso.");
      navegar("/membros");
    } catch (e) {
      setErroAcao((e as Error).message);
    }
  }

  async function vincular(e: FormEvent) {
    e.preventDefault();
    if (!membro || !grupoId) return;
    setErroAcao(null);
    setVinculando(true);
    try {
      await vincularMembroAoGrupo({ membroId: membro.id, grupoId, dataEntrada });
      setMembro(await buscarMembro(membro.id)); // recarrega para trazer o grupo no include
      setGrupoId("");
      avisar("Membro adicionado ao grupo.");
    } catch (err) {
      setErroAcao((err as Error).message);
    } finally {
      setVinculando(false);
    }
  }

  async function desvincular(participacaoId: string) {
    if (!membro) return;
    setErroAcao(null);
    try {
      await removerParticipacao(participacaoId);
      setMembro({ ...membro, participacoes: membro.participacoes.filter((p) => p.id !== participacaoId) });
      avisar("Vínculo com o grupo removido.");
    } catch (err) {
      setErroAcao((err as Error).message);
    }
  }

  const jaVinculados = new Set(membro?.participacoes.map((p) => p.grupoId));
  const gruposDisponiveis = grupos.filter((g) => !jaVinculados.has(g.id));

  return (
    <div>
      <Link to="/membros" className="text-sm text-fr-azul-claro hover:underline">
        ← Voltar para membros
      </Link>
      <Estado carregando={carregando} erro={erro}>
        {membro && (
          <>
            <div className="mb-6 mt-2 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-fr-azul">{membro.pessoa.nome}</h1>
                <p className="text-slate-600">{rotuloStatus[membro.statusMembro]} · ingresso em {dataBR(membro.dataIngresso)}</p>
              </div>
              {!editando && (
                <div className="flex gap-2">
                  <button onClick={() => setEditando(true)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50">
                    Editar
                  </button>
                  <button onClick={onRemover} className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
                    Remover
                  </button>
                </div>
              )}
            </div>

            {erroAcao && (
              <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {erroAcao}
              </p>
            )}

            {editando ? (
              <FormMembro usuarios={usuarios} inicial={membro} rotuloBotao="Salvar alterações" onSalvar={onAtualizar} onCancelar={() => setEditando(false)} />
            ) : (
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
                <Dado rotulo="CPF" valor={membro.pessoa.cpf} />
                <Dado rotulo="Data de nascimento" valor={dataBR(membro.pessoa.dataNascimento)} />
                <Dado rotulo="Cadastrado por" valor={usuarios.find((u) => u.id === membro.cadastradoPorId)?.pessoa.nome ?? `Usuário ${membro.cadastradoPorId}`} />
                <Dado rotulo="Observação" valor={membro.observacao ?? "—"} />
              </div>
            )}

            <h2 className="mb-3 mt-8 text-lg font-semibold text-fr-azul">Grupos</h2>
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              {membro.participacoes.length === 0 ? (
                <p className="p-5 text-sm text-slate-500">Sem grupo.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {membro.participacoes.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                      <div>
                        <p className="font-medium">{p.grupo?.nome ?? `Grupo ${p.grupoId}`}</p>
                        <p className="text-sm text-slate-500">
                          Entrada: {dataBR(p.dataEntrada)} · Saída: {p.dataSaida ? dataBR(p.dataSaida) : "em andamento"}
                        </p>
                      </div>
                      <button onClick={() => desvincular(p.id)} className="text-sm font-medium text-red-700 hover:underline">
                        Remover vínculo
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={vincular} className="flex flex-wrap items-end gap-3 border-t border-slate-100 p-5">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Adicionar a um grupo</span>
                  <select value={grupoId} onChange={(e) => setGrupoId(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option value="">Escolha um grupo</option>
                    {gruposDisponiveis.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nome}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Data de entrada</span>
                  <input type="date" value={dataEntrada} onChange={(e) => setDataEntrada(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                </label>
                <button type="submit" disabled={!grupoId || vinculando} className="rounded-lg bg-fr-azul px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                  {vinculando ? "Salvando..." : "Adicionar"}
                </button>
              </form>
            </div>
          </>
        )}
      </Estado>
    </div>
  );
}

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-500">{rotulo}</p>
      <p className="mt-1 text-sm">{valor}</p>
    </div>
  );
}

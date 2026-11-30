import { useState, type FormEvent } from "react";
import type { Grupo, GrupoEntrada, Usuario } from "../tipos";

interface Props {
  usuarios: Usuario[];
  inicial?: Grupo;
  rotuloBotao: string;
  onSalvar: (dados: GrupoEntrada) => Promise<void>;
  onCancelar?: () => void;
}

const campo = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-fr-azul-claro focus:outline-none";

export default function FormGrupo({ usuarios, inicial, rotuloBotao, onSalvar, onCancelar }: Props) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [criadoPorId, setCriadoPorId] = useState(inicial?.criadoPorId ?? usuarios[0]?.id ?? "");
  const [administradorId, setAdministradorId] = useState(inicial?.administradorId ?? usuarios[0]?.id ?? "");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await onSalvar({ nome, descricao, criadoPorId, administradorId });
      if (!inicial) {
        setNome("");
        setDescricao("");
      }
    } catch (err) {
      setErro((err as Error).message); // ex.: 409 "Já existe um grupo com esse nome"
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium">Nome do grupo *</span>
          <input className={campo} value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium">Descrição *</span>
          <textarea className={campo} rows={2} maxLength={500} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Criado por *</span>
          <select className={campo} value={criadoPorId} onChange={(e) => setCriadoPorId(e.target.value)}>
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>{u.pessoa.nome} ({u.login})</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Administrador *</span>
          <select className={campo} value={administradorId} onChange={(e) => setAdministradorId(e.target.value)}>
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>{u.pessoa.nome} ({u.login})</option>
            ))}
          </select>
        </label>
      </div>
      {erro && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{erro}</p>
      )}
      <div className="flex gap-3">
        <button type="submit" disabled={enviando} className="rounded-lg bg-fr-azul px-5 py-2.5 text-sm font-semibold text-white hover:bg-fr-azul-claro disabled:opacity-60">
          {enviando ? "Salvando..." : rotuloBotao}
        </button>
        {onCancelar && (
          <button type="button" onClick={onCancelar} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium hover:bg-slate-50">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

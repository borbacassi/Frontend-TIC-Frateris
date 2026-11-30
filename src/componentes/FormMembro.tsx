import { useState, type FormEvent } from "react";
import { dataParaInput, hoje, mascaraCpf } from "../formatar";
import type { Membro, MembroEntrada, StatusMembro, Usuario } from "../tipos";

interface Props {
  usuarios: Usuario[];
  inicial?: Membro;
  rotuloBotao: string;
  onSalvar: (dados: MembroEntrada) => Promise<void>;
  limparAoSalvar?: boolean;
  onCancelar?: () => void;
}

const campo = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-fr-azul-claro focus:outline-none";

// Formulário com campos controlados: value vem do state e onChange atualiza o state.
export default function FormMembro({ usuarios, inicial, rotuloBotao, onSalvar, limparAoSalvar, onCancelar }: Props) {
  const [nome, setNome] = useState(inicial?.pessoa.nome ?? "");
  const [cpf, setCpf] = useState(inicial?.pessoa.cpf ?? "");
  const [dataNascimento, setDataNascimento] = useState(dataParaInput(inicial?.pessoa.dataNascimento));
  const [dataIngresso, setDataIngresso] = useState(dataParaInput(inicial?.dataIngresso) || hoje());
  const [statusMembro, setStatusMembro] = useState<StatusMembro>(inicial?.statusMembro ?? "ATIVO");
  const [observacao, setObservacao] = useState(inicial?.observacao ?? "");
  const [cadastradoPorId, setCadastradoPorId] = useState(inicial?.cadastradoPorId ?? usuarios[0]?.id ?? "");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await onSalvar({
        nome,
        cpf,
        dataNascimento,
        dataIngresso,
        statusMembro,
        // na edição, campo vazio vira null para limpar a observação
        ...(observacao.trim() || inicial ? { observacao: observacao.trim() || null } : {}),
        cadastradoPorId,
      });
      if (limparAoSalvar) {
        setNome("");
        setCpf("");
        setDataNascimento("");
        setObservacao("");
      }
    } catch (err) {
      setErro((err as Error).message); // mensagem vinda do backend; os campos continuam preenchidos
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium">Nome completo *</span>
          <input className={campo} value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">CPF *</span>
          <input className={campo} value={cpf} onChange={(e) => setCpf(mascaraCpf(e.target.value))} placeholder="000.000.000-00" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Data de nascimento *</span>
          <input type="date" className={campo} value={dataNascimento} onChange={(e) => setDataNascimento(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Data de ingresso *</span>
          <input type="date" className={campo} value={dataIngresso} onChange={(e) => setDataIngresso(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Status *</span>
          <select className={campo} value={statusMembro} onChange={(e) => setStatusMembro(e.target.value as StatusMembro)}>
            <option value="ATIVO">Ativo</option>
            <option value="INATIVO">Inativo</option>
            <option value="AFASTADO">Afastado</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium">Cadastrado por *</span>
          <select className={campo} value={cadastradoPorId} onChange={(e) => setCadastradoPorId(e.target.value)}>
            {usuarios.length === 0 && <option value="">Nenhum usuário cadastrado na API</option>}
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>
                {u.pessoa.nome} ({u.login})
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium">Observação</span>
          <textarea className={campo} rows={3} maxLength={500} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
        </label>
      </div>

      {erro && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {erro}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={enviando}
          className="rounded-lg bg-fr-azul px-5 py-2.5 text-sm font-semibold text-white hover:bg-fr-azul-claro disabled:opacity-60"
        >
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

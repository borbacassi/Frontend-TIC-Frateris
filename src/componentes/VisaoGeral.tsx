import { useEffect, useState } from "react";
import { Link } from "react-router";
import { buscarSaldo, listarGrupos, listarMembros } from "../api";
import { moeda } from "../formatar";
import type { Grupo, Membro, Saldo } from "../tipos";
import Estado from "./Estado";

export default function VisaoGeral() {
  const [membros, setMembros] = useState<Membro[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [saldo, setSaldo] = useState<Saldo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    // as três consultas são independentes: Promise.all espera as respostas juntas
    Promise.all([
      listarMembros(),
      listarGrupos(),
      buscarSaldo().catch(() => null), // o saldo é opcional na tela
    ])
      .then(([m, g, s]) => {
        setMembros(m);
        setGrupos(g);
        setSaldo(s);
      })
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  const ativos = membros.filter((m) => m.statusMembro === "ATIVO").length;

  return (
    <div>
      <h1 className="text-2xl font-bold text-fr-azul">Visão geral</h1>
      <p className="mb-6 text-slate-600">Resumo da fraternidade.</p>
      <Estado carregando={carregando} erro={erro}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Cartao titulo="Membros cadastrados" valor={String(membros.length)} />
          <Cartao titulo="Membros ativos" valor={String(ativos)} />
          <Cartao titulo="Grupos" valor={String(grupos.length)} />
          <Cartao titulo="Saldo financeiro" valor={saldo ? moeda(saldo.saldoAtual) : "—"} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/membros/novo" className="rounded-lg bg-fr-dourado px-4 py-2.5 text-sm font-semibold text-fr-azul hover:brightness-95">
            Novo membro
          </Link>
          <Link to="/membros" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50">
            Ver membros
          </Link>
          <Link to="/grupos" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50">
            Gerenciar grupos
          </Link>
        </div>
      </Estado>
    </div>
  );
}

function Cartao({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{titulo}</p>
      <p className="mt-2 text-2xl font-bold text-fr-azul">{valor}</p>
    </div>
  );
}

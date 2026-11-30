import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { criarMembro, listarUsuarios } from "../api";
import type { MembroEntrada, Usuario } from "../tipos";
import { useAviso } from "./Aviso";
import Estado from "./Estado";
import FormMembro from "./FormMembro";

export default function NovoMembro() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const navegar = useNavigate();
  const avisar = useAviso();

  useEffect(() => {
    listarUsuarios()
      .then(setUsuarios)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  async function onCriar(dados: MembroEntrada) {
    await criarMembro(dados);
    avisar("Membro cadastrado com sucesso.");
    navegar("/membros"); // depois de salvar, volta para a lista
  }

  return (
    <div>
      <Link to="/membros" className="text-sm text-fr-azul-claro hover:underline">
        ← Voltar para membros
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-fr-azul">Cadastro de membro</h1>
      <Estado carregando={carregando} erro={erro}>
        <FormMembro usuarios={usuarios} rotuloBotao="Salvar membro" onSalvar={onCriar} />
      </Estado>
    </div>
  );
}

import { Link } from "react-router";

export default function NaoEncontrada() {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl font-bold text-fr-dourado">404</p>
      <h1 className="mt-2 text-xl font-semibold text-fr-azul">Página não encontrada</h1>
      <p className="mt-1 text-slate-600">O endereço acessado não existe no Frateris.</p>
      <Link to="/" className="mt-6 inline-block rounded-lg bg-fr-azul px-4 py-2.5 text-sm font-semibold text-white">
        Voltar para a visão geral
      </Link>
    </div>
  );
}

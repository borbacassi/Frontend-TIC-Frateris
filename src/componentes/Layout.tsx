import { NavLink, Outlet } from "react-router";
import { AvisoProvider } from "./Aviso";

const itens = [
  { para: "/", rotulo: "Visão geral", fim: true },
  { para: "/membros", rotulo: "Membros", fim: false },
  { para: "/grupos", rotulo: "Grupos", fim: false },
];

// O menu fica fixo; a área central troca conforme a rota (Outlet).
export default function Layout() {
  return (
    <AvisoProvider>
    <div className="min-h-screen lg:flex">
      <aside className="bg-fr-azul text-white lg:flex lg:min-h-screen lg:w-64 lg:flex-col">
        <div className="flex items-center gap-3 px-6 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-fr-dourado text-lg font-bold text-fr-azul">
            F
          </span>
          <div>
            <p className="text-lg font-semibold leading-tight">Frateris</p>
            <p className="text-xs text-blue-200">Gestão da fraternidade</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {itens.map((item) => (
            <NavLink
              key={item.para}
              to={item.para}
              end={item.fim}
              className={({ isActive }) =>
                "rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap transition " +
                (isActive ? "bg-white/15 text-fr-dourado" : "text-blue-100 hover:bg-white/10")
              }
            >
              {item.rotulo}
            </NavLink>
          ))}
        </nav>
        <p className="hidden px-6 pb-6 text-xs text-blue-300 lg:mt-auto lg:block">
          Fraternidade da Ordem Franciscana Secular de Franca
        </p>
      </aside>
      <main className="flex-1 px-5 py-8 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
    </AvisoProvider>
  );
}

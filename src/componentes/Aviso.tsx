import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Tipo = "sucesso" | "erro";

interface AvisoAtual {
  texto: string;
  tipo: Tipo;
}

const AvisoContext = createContext<(texto: string, tipo?: Tipo) => void>(() => {});

// Fica no Layout (que não desmonta ao trocar de rota), então o aviso continua
// na tela depois de um navigate("/membros").
export function AvisoProvider({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<AvisoAtual | null>(null);
  const temporizador = useRef<number>(undefined);

  const avisar = useCallback((texto: string, tipo: Tipo = "sucesso") => {
    window.clearTimeout(temporizador.current);
    setAviso({ texto, tipo });
    temporizador.current = window.setTimeout(() => setAviso(null), 5000);
  }, []);

  const cor =
    aviso?.tipo === "erro"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <AvisoContext.Provider value={avisar}>
      {children}
      {aviso && (
        <div
          role="status"
          className={`fixed right-5 top-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${cor}`}
        >
          <span>{aviso.texto}</span>
          <button onClick={() => setAviso(null)} aria-label="Fechar aviso" className="text-lg leading-none opacity-60 hover:opacity-100">
            ×
          </button>
        </div>
      )}
    </AvisoContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAviso() {
  return useContext(AvisoContext);
}

import type {
  Grupo,
  GrupoEntrada,
  Membro,
  MembroEntrada,
  Participacao,
  ParticipacaoEntrada,
  Saldo,
  Usuario,
} from "./tipos";

// Endereço base da API em um só lugar.
const BASE = (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "");

// Função genérica de requisição: todas as chamadas passam por aqui.
async function requisicao<T>(rota: string, opcoes: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${rota}`, opcoes);
  } catch {
    // fetch só lança erro quando não chega resposta (backend desligado, rede, CORS)
    throw new Error("Não foi possível conectar ao servidor. Verifique se a API está rodando.");
  }

  if (!res.ok) {
    // a API devolve os erros no formato { "message": "..." }
    let mensagem = `Erro ${res.status}`;
    try {
      const corpo = await res.json();
      if (corpo?.message) mensagem = corpo.message;
    } catch {
      /* resposta sem corpo JSON: mantém a mensagem padrão */
    }
    throw new Error(mensagem);
  }

  // DELETE responde 204 sem corpo; chamar res.json() aqui daria erro
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function comJson(metodo: "POST" | "PUT", dados: unknown): RequestInit {
  return {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  };
}

// ---- Membros
export const listarMembros = () => requisicao<Membro[]>("/membros");
export const buscarMembro = (id: string) => requisicao<Membro>(`/membros/${id}`);
export const criarMembro = (dados: MembroEntrada) => requisicao<Membro>("/membros", comJson("POST", dados));
export const atualizarMembro = (id: string, dados: Partial<MembroEntrada>) =>
  requisicao<Membro>(`/membros/${id}`, comJson("PUT", dados));
export const removerMembro = (id: string) => requisicao<void>(`/membros/${id}`, { method: "DELETE" });

// ---- Grupos
export const listarGrupos = () => requisicao<Grupo[]>("/grupos");
export const buscarGrupo = (id: string) => requisicao<Grupo>(`/grupos/${id}`);
export const criarGrupo = (dados: GrupoEntrada) => requisicao<Grupo>("/grupos", comJson("POST", dados));
export const atualizarGrupo = (id: string, dados: Partial<GrupoEntrada>) =>
  requisicao<Grupo>(`/grupos/${id}`, comJson("PUT", dados));
export const removerGrupo = (id: string) => requisicao<void>(`/grupos/${id}`, { method: "DELETE" });

// ---- Relacionamento Membro x Grupo (N:N)
export const vincularMembroAoGrupo = (dados: ParticipacaoEntrada) =>
  requisicao<Participacao>("/participacoes-grupo", comJson("POST", dados));
export const removerParticipacao = (id: string) =>
  requisicao<void>(`/participacoes-grupo/${id}`, { method: "DELETE" });

// ---- Apoio
export const listarUsuarios = () => requisicao<Usuario[]>("/usuarios");
export const buscarSaldo = () => requisicao<Saldo>("/movimentacoes-financeiras/saldo");

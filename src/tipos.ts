// Tipos do frontend, derivados dos DTOs e das consultas do backend.
// Os ids vêm como string porque a API converte BigInt em texto no JSON.

export type StatusMembro = "ATIVO" | "INATIVO" | "AFASTADO";

export interface Pessoa {
  id: string;
  nome: string;
  dataNascimento: string;
  cpf: string;
}

export interface Grupo {
  id: string;
  nome: string;
  descricao: string;
  criadoPorId: string;
  administradorId: string;
  // só vem preenchido no GET /grupos/:id
  participacoes?: Participacao[];
}

export interface Participacao {
  id: string;
  dataEntrada: string;
  dataSaida: string | null;
  observacao: string | null;
  membroId: string;
  grupoId: string;
  // vem preenchido conforme o include da consulta
  grupo?: Grupo;
  membro?: { id: string; pessoa: Pessoa };
}

export interface Membro {
  id: string;
  statusMembro: StatusMembro;
  dataIngresso: string;
  observacao: string | null;
  cadastradoPorId: string;
  pessoa: Pessoa;
  participacoes: Participacao[];
}

export interface Usuario {
  id: string;
  login: string;
  ativo: boolean;
  pessoa: Pessoa;
}

// O que o frontend envia (criar / atualizar)
export interface MembroEntrada {
  nome: string;
  dataNascimento: string;
  cpf: string;
  observacao?: string | null;
  statusMembro: StatusMembro;
  dataIngresso: string;
  cadastradoPorId: string;
}

export interface GrupoEntrada {
  nome: string;
  descricao: string;
  criadoPorId: string;
  administradorId: string;
}

export interface ParticipacaoEntrada {
  membroId: string;
  grupoId: string;
  dataEntrada: string;
  dataSaida?: string | null;
  observacao?: string | null;
}

export interface Saldo {
  totalEntradas: string;
  totalSaidas: string;
  saldoAtual: string;
}

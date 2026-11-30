# Frateris – Frontend

Interface web do Frateris, sistema de gestão da Fraternidade da Ordem Franciscana Secular de Franca.
Consome a API do repositório do backend (Node.js + Express + Prisma).

**Tecnologias:** React 19, TypeScript, Vite, Tailwind CSS 4 e React Router (pacote `react-router`).

## Telas

| Rota | Componente | O que faz |
|---|---|---|
| `/` | `VisaoGeral` | Totais de membros, grupos e saldo financeiro |
| `/membros` | `Membros` + `ItemMembro` | Lista, busca, filtro por status e remoção |
| `/membros/novo` | `NovoMembro` + `FormMembro` | Cadastro de membro |
| `/membros/:id` | `DetalheMembro` | Dados do membro, edição, remoção e vínculo com grupos |
| `/grupos` | `Grupos` + `FormGrupo` | Criar, editar e remover grupos |
| `*` | `NaoEncontrada` | Página 404 |

## Estrutura de `src/`

- `tipos.ts`: interfaces dos dados (o que a API devolve e o que o front envia)
- `api.ts`: todas as chamadas à API (`BASE` + função genérica `requisicao`)
- `formatar.ts`: datas, CPF e moeda
- `componentes/`: telas e componentes
- `App.tsx`: rotas; `main.tsx`: `BrowserRouter`

## Como rodar

1. Suba o backend (porta 3000) e o PostgreSQL.
2. Neste projeto:
   ```
   npm install
   copy .env.example .env     (Windows)  /  cp .env.example .env  (Linux/Mac)
   npm run dev
   ```
3. Abra http://localhost:5173

A API precisa ter ao menos **um usuário cadastrado** (`POST /usuarios`), porque os formulários de membro e de
grupo pedem "cadastrado por" / "criado por" / "administrador".

## GitHub Pages

Por não possuir login ou autenticação, a API não foi exposta no Pages, sendo possível visualizar somente o front-end de forma parcial.

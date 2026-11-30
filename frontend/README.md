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

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie este projeto (branch `main`).
2. Em **Settings → Pages**, em *Source*, escolha **GitHub Actions**.
3. Em **Settings → Secrets and variables → Actions → Variables**, crie `VITE_API_URL` com o endereço público
   da API (ex.: `https://minha-api.onrender.com`). Sem isso o site abre, mas mostrará
   "Não foi possível conectar ao servidor".
4. A cada push na `main`, o workflow `.github/workflows/deploy.yml` faz o build e publica em
   `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Observações importantes:

- O GitHub Pages hospeda só arquivos estáticos. **A API não roda lá**: ela precisa estar hospedada em outro
  lugar (Render, Railway, VPS etc.) com HTTPS e com o banco PostgreSQL.
- O backend já usa `cors()`, então aceita chamadas vindas do domínio `github.io`.
- O `build` copia `index.html` para `404.html` para que rotas como `/membros` funcionem ao recarregar a página.
- Para testar localmente apenas o visual do build: `npm run build && npm run preview`.

## Observação sobre a API

A API ainda não tem login nem autenticação. Não exponha publicamente uma API com dados reais antes de
implementar essa camada.

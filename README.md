# Frateris — Sistema de Gestão da Fraternidade da Ordem Franciscana Secular de Franca

Sistema web para centralizar o cadastro de membros, os grupos de formação e, nas próximas etapas, presença, formação e financeiro da Fraternidade da Ordem Franciscana Secular de Franca.

Projeto da Unidade Curricular de Extensão (UCE) de **Paradigmas de Programação II** — Engenharia de Software, Uni-FACEF Centro Universitário Municipal de Franca.

Este guia explica, passo a passo, como instalar e executar o sistema completo: **banco de dados (PostgreSQL)**, **backend (API)** e **frontend (interface web)**.

---

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Tecnologias](#2-tecnologias)
3. [Estrutura dos projetos](#3-estrutura-dos-projetos)
4. [Pré-requisitos](#4-pré-requisitos)
5. [Passo a passo](#5-passo-a-passo)
   - [5.1 Obter o código](#51-obter-o-código)
   - [5.2 Banco de dados](#52-banco-de-dados)
   - [5.3 Backend](#53-backend)
   - [5.4 Criar o primeiro usuário](#54-criar-o-primeiro-usuário)
   - [5.5 Frontend](#55-frontend)
   - [5.6 Resumo: ordem de execução](#56-resumo-ordem-de-execução)
6. [Variáveis de ambiente](#6-variáveis-de-ambiente)
7. [Scripts disponíveis](#7-scripts-disponíveis)
8. [O que o sistema oferece hoje](#8-o-que-o-sistema-oferece-hoje)
9. [Publicação do frontend no GitHub Pages](#9-publicação-do-frontend-no-github-pages)
10. [Solução de problemas](#10-solução-de-problemas)
11. [Limitações conhecidas](#11-limitações-conhecidas)
12. [Equipe](#12-equipe)

---

## 1. Visão geral

O sistema é dividido em três partes que se comunicam em sequência:

```
┌───────────────┐    HTTP / JSON     ┌───────────────┐      SQL      ┌───────────────┐
│   Frontend    │ ─────────────────► │    Backend    │ ────────────► │  PostgreSQL   │
│ React + Vite  │ ◄───────────────── │ Express + TS  │ ◄──────────── │   (Prisma)    │
│ localhost:5173│                    │ localhost:3000│               │ localhost:5432│
└───────────────┘                    └───────────────┘               └───────────────┘
```

- O **frontend** mostra as telas e chama a API pelo navegador.
- O **backend** valida os dados, aplica as regras de negócio e acessa o banco, em camadas: `routes → controllers → services → repositories`.
- O **banco de dados** guarda as informações. O acesso é feito pelo ORM Prisma.

Para o sistema funcionar, as três partes precisam estar ligadas ao mesmo tempo, **nesta ordem: banco, backend e frontend**.

## 2. Tecnologias

| Camada | Tecnologias |
|---|---|
| Banco de dados | PostgreSQL |
| Backend | Node.js, TypeScript, Express 5, Prisma 7 (adapter `pg`), CORS, Swagger (swagger-jsdoc e swagger-ui-express) |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router (pacote `react-router`) |

## 3. Estrutura dos projetos

O código fica em dois projetos independentes. Coloque as duas pastas lado a lado:

```
frateris/
├── tic_frateris/              # BACKEND
│   ├── prisma/
│   │   ├── schema.prisma      # modelo do banco
│   │   └── migrations/
│   ├── src/
│   │   ├── routes/            # endpoints e documentação OpenAPI
│   │   ├── controllers/       # recebem a requisição e devolvem a resposta
│   │   ├── services/          # validações e regras de negócio
│   │   ├── repositories/      # acesso ao banco com Prisma
│   │   ├── middlewares/       # AppError e tratamento central de erros
│   │   ├── types/             # DTOs
│   │   ├── utils/             # validação, serialização e hash de senha
│   │   └── server.ts          # ponto de entrada
│   ├── .env.example
│   └── package.json
│
└── frateris-frontend/         # FRONTEND
    ├── src/
    │   ├── main.tsx           # BrowserRouter
    │   ├── App.tsx            # rotas
    │   ├── api.ts             # chamadas à API (fetch)
    │   ├── tipos.ts           # tipos que espelham o JSON da API
    │   ├── formatar.ts        # datas, CPF e moeda
    │   └── componentes/       # telas e componentes
    ├── .env.example
    └── package.json
```

## 4. Pré-requisitos

Instale antes de começar:

| Ferramenta | Versão recomendada | Para quê |
|---|---|---|
| [Node.js](https://nodejs.org/) | 22 (LTS) ou superior | backend e frontend (o npm já vem junto) |
| [PostgreSQL](https://www.postgresql.org/download/) | 14 ou superior | banco de dados |
| [Git](https://git-scm.com/) | qualquer versão atual | baixar o código |
| pgAdmin ou DBeaver (opcional) | — | ver e administrar o banco |

Confira as versões instaladas:

```bash
node -v
npm -v
psql --version
```

## 5. Passo a passo

### 5.1 Obter o código

Baixe os dois repositórios na mesma pasta:

```bash
mkdir frateris
cd frateris

git clone https://github.com/marixccs/tic_frateris.git
git clone <endereço-do-repositório-do-frontend> frateris-frontend
```

> Se você recebeu o código em arquivos `.zip`, descompacte cada um em uma pasta, lado a lado, como na seção 3.

### 5.2 Banco de dados

Crie um banco vazio para o projeto. Pelo pgAdmin (botão direito em *Databases* → *Create* → *Database*) ou pelo terminal:

```bash
psql -U postgres -c "CREATE DATABASE frateris;"
```

Em seguida, escolha **uma** das duas opções para criar as tabelas.

#### Opção A — Restaurar o backup do grupo (recomendada)

Use esta opção se o grupo forneceu um arquivo de backup do banco, com a estrutura e os dados.

Para um backup em SQL (`.sql`):

```bash
psql -U postgres -d frateris -f backup.sql
```

Para um backup no formato customizado (`.backup` ou `.dump`):

```bash
pg_restore -U postgres -d frateris --no-owner backup.dump
```

No pgAdmin também é possível: botão direito no banco → *Restore...*.

#### Opção B — Criar as tabelas a partir do schema do Prisma

Use esta opção se você não tem um backup e quer um banco novo, sem dados. Faça este passo **depois** de configurar o backend (seção 5.3, passos 1 a 4), porque ele usa o Prisma:

```bash
# dentro da pasta tic_frateris
npx prisma db push
```

O comando cria no banco todas as tabelas do schema (`pessoa`, `membro`, `grupo`, `participacao_grupo` e as demais).

> ⚠️ **Atenção:** o `schema.prisma` avisa para **não executar `prisma db push` nem `prisma migrate dev` em um banco que já existe e tem dados**, porque o schema foi escrito a partir de um banco real. Rode o `db push` **somente em um banco novo e vazio**, como o `frateris` criado acima. Não use `migrate dev`: as migrations da pasta `prisma/migrations` cobrem apenas parte das tabelas.

### 5.3 Backend

Abra um terminal na pasta `tic_frateris`.

**1. Instale as dependências**

```bash
npm ci
```

> Use `npm ci` (e não `npm install`) para instalar exatamente as versões do `package-lock.json`, incluindo o Prisma 7.

**2. Crie o arquivo `.env`**

Windows (Prompt de Comando):

```bat
copy .env.example .env
```

Linux ou macOS:

```bash
cp .env.example .env
```

**3. Preencha a conexão com o banco**

Abra o `.env` e ajuste a `DATABASE_URL` com o seu usuário, senha e o nome do banco criado:

```env
DATABASE_URL=postgres://postgres:SUA_SENHA@localhost:5432/frateris
```

Formato: `postgres://USUARIO:SENHA@HOST:PORTA/NOME_DO_BANCO`. Se a senha tiver caracteres especiais (como `@` ou `#`), codifique-os em URL (por exemplo, `@` vira `%40`).

> Confira que o arquivo se chama exatamente `.env`. No Windows, o Bloco de Notas pode salvá-lo como `.env.txt`, e o Prisma não o lê.

**4. Gere o client do Prisma**

```bash
npm run db:generate
```

Esse comando cria a pasta `src/generated/prisma`, que não vai para o Git. **É preciso repeti-lo** depois de instalar as dependências em uma máquina nova.

**5. (Somente na Opção B do banco)** rode agora o `npx prisma db push`, como descrito na seção 5.2.

**6. Inicie a API**

```bash
npm run dev
```

**7. Verifique se está funcionando**

| Endereço | O que deve aparecer |
|---|---|
| http://localhost:3000/ | resposta da API indicando que ela está no ar |
| http://localhost:3000/docs | documentação Swagger, onde dá para testar todos os endpoints |

Deixe este terminal aberto: a API só responde enquanto o comando estiver rodando.

### 5.4 Criar o primeiro usuário

Os formulários do frontend pedem *"quem cadastrou"* o membro e *"quem criou e quem administra"* o grupo, e essas opções vêm da lista de usuários. Em um banco novo ainda não existe nenhum usuário, então crie o primeiro **antes** de usar o frontend. (Se você restaurou o backup com dados, pode pular este passo.)

**Pelo Swagger:** abra http://localhost:3000/docs, escolha `POST /usuarios`, clique em *Try it out*, cole o corpo abaixo e execute.

**Ou pelo terminal:**

```bash
curl -X POST http://localhost:3000/usuarios \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Administrador",
    "dataNascimento": "1990-01-01",
    "cpf": "111.111.111-11",
    "login": "admin",
    "senha": "troque-esta-senha",
    "ativo": true
  }'
```

A API responde com status `201` e os dados do usuário (a senha não é devolvida). Todos os campos são obrigatórios, e o `login` e o `cpf` não podem se repetir.

### 5.5 Frontend

Abra **outro terminal**, na pasta `frateris-frontend` (o backend continua rodando no primeiro).

**1. Instale as dependências**

```bash
npm install
```

**2. (Opcional) Aponte para a API**

Por padrão o frontend procura a API em `http://localhost:3000`, que é a porta do backend. Se a API estiver em outro endereço, crie um `.env` na pasta do frontend:

```env
VITE_API_URL=http://localhost:3000
```

Não é preciso alterar nenhum arquivo de código.

**3. Inicie o frontend**

```bash
npm run dev
```

**4. Abra no navegador**

http://localhost:5173

Você deve ver o menu lateral do Frateris (Visão geral, Membros e Grupos). Se aparecer a mensagem *"Não foi possível conectar ao servidor"*, a API não está rodando ou o endereço está errado (veja a seção 10).

### 5.6 Resumo: ordem de execução

| Ordem | O que | Onde | Comando | Endereço |
|---|---|---|---|---|
| 1 | Banco de dados | PostgreSQL ligado, banco `frateris` criado | — | `localhost:5432` |
| 2 | Backend | pasta `tic_frateris` | `npm run dev` | http://localhost:3000 |
| 3 | Frontend | pasta `frateris-frontend` | `npm run dev` | http://localhost:5173 |

Os três precisam estar ligados ao mesmo tempo. Para encerrar o backend e o frontend, use `Ctrl + C` em cada terminal.

## 6. Variáveis de ambiente

**Backend** (`tic_frateris/.env`)

| Variável | Obrigatória | Padrão | Descrição |
|---|---|---|---|
| `DATABASE_URL` | Sim | — | Conexão com o PostgreSQL: `postgres://usuario:senha@host:porta/banco` |
| `PORT` | Não | `3000` | Porta em que a API sobe |

**Frontend** (`frateris-frontend/.env`)

| Variável | Obrigatória | Padrão | Descrição |
|---|---|---|---|
| `VITE_API_URL` | Não | `http://localhost:3000` | Endereço da API, sem barra no final |
| `VITE_BASE` | Não | `/` | Caminho base do site. Usado na publicação no GitHub Pages |

> Nunca envie o arquivo `.env` ao GitHub: ele tem a senha do banco. Ele já está no `.gitignore`.

## 7. Scripts disponíveis

**Backend**

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe a API em modo de desenvolvimento, reiniciando ao salvar arquivos |
| `npm run build` | Compila o TypeScript para a pasta `dist` |
| `npm start` | Executa a versão compilada (`dist/server.js`) |
| `npm run db:generate` | Gera o client do Prisma |

**Frontend**

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor de desenvolvimento do Vite (porta 5173) |
| `npm run build` | Verifica os tipos e gera o site estático na pasta `dist` |
| `npm run preview` | Serve localmente o resultado do build |
| `npm run typecheck` | Só verifica os tipos do TypeScript |

## 8. O que o sistema oferece hoje

**Telas do frontend**

| Endereço | Tela | O que faz |
|---|---|---|
| `/` | Visão geral | Indicadores de membros, grupos e saldo, e atalhos |
| `/membros` | Membros | Lista com busca por nome e filtro por status |
| `/membros/novo` | Cadastro de membro | Formulário de cadastro |
| `/membros/:id` | Perfil do membro | Editar, remover e vincular o membro a grupos |
| `/grupos` | Grupos | Criar, editar e remover grupos |

Qualquer outro endereço mostra a página de "não encontrada".

**API (backend)**

Cada recurso tem `GET /`, `GET /:id`, `POST /`, `PUT /:id` e `DELETE /:id`. Os principais prefixos:

`/membros`, `/grupos`, `/usuarios`, `/participacoes-grupo`, `/etapas-formacao`, `/historicos-formacao`, `/reunioes`, `/presencas`, `/justificativas`, `/solicitacoes`, `/aprovacoes`, `/documentos`, `/funcoes`, `/usuarios-funcoes`, `/movimentacoes-financeiras`, `/entradas-financeiras` e `/saidas-financeiras`.

Endpoints extras: `GET /presencas/frequencia/:membroId` e `GET /movimentacoes-financeiras/saldo`. A lista completa, com os campos e exemplos, está no Swagger (`/docs`).

**Convenções da API**

- Os erros vêm no formato `{ "message": "..." }`.
- Os ids (`BigInt`) são enviados como texto no JSON.
- As datas são enviadas no formato `AAAA-MM-DD`.
- `DELETE` responde `204` sem corpo.
- Apagar um registro que ainda é usado por outro devolve `409`.

## 9. Publicação do frontend no GitHub Pages

O repositório do frontend inclui o workflow `.github/workflows/deploy.yml`, que gera o site e o publica a cada envio para a branch `main`.

1. Em **Settings → Pages**, escolha **GitHub Actions** como *Source*.
2. Envie o código para a branch `main`. O workflow roda sozinho (aba **Actions**).
3. O site fica em `https://<usuario>.github.io/<nome-do-repositorio>/`.

O workflow passa o nome do repositório ao Vite (`VITE_BASE`) e ao roteador, e o comando de build copia `index.html` para `404.html`, para que atualizar a página (F5) em um endereço como `/membros` continue funcionando.

> ⚠️ **O GitHub Pages hospeda só arquivos estáticos. A API não roda lá.** Para a página publicada funcionar para qualquer pessoa, a API precisa estar hospedada em outro serviço, com endereço **HTTPS**. Depois, em **Settings → Secrets and variables → Actions → Variables**, crie a variável `VITE_API_URL` com o endereço público da API (sem barra no final) e rode o workflow de novo. Sem isso, a página publicada tenta falar com `localhost:3000` e só funciona no computador em que o backend estiver rodando.

## 10. Solução de problemas

| Problema | Causa provável | Como resolver |
|---|---|---|
| *"Não foi possível conectar ao servidor"* no frontend (ou `Failed to fetch` no console) | A API está desligada, em outra porta ou em outro endereço | Confirme que o `npm run dev` do backend está rodando e abra http://localhost:3000. Se a porta for outra, defina `VITE_API_URL` no frontend |
| Erro ao iniciar o backend por falta de `generated/prisma` | O client do Prisma não foi gerado | Rode `npm run db:generate` |
| `password authentication failed` ou `database "frateris" does not exist` | `DATABASE_URL` com usuário, senha ou nome de banco errados | Corrija a `DATABASE_URL` no `.env` e reinicie o backend |
| A `DATABASE_URL` parece correta, mas o Prisma não a encontra | O arquivo foi salvo como `.env.txt` ou fora da pasta do backend | Renomeie para `.env` e deixe-o na raiz de `tic_frateris` |
| `relation "pessoa" does not exist` (ou outra tabela) | As tabelas não foram criadas no banco | Faça a seção 5.2 (restaurar o backup ou `npx prisma db push` em banco vazio) |
| Aviso amarelo *"Para criar grupos é preciso ter ao menos um usuário"* ou lista de usuários vazia no cadastro de membro | Ainda não há usuário cadastrado | Crie o primeiro usuário (seção 5.4) |
| `EADDRINUSE: address already in use :::3000` | Outro programa usa a porta 3000 | Feche o outro programa ou defina `PORT=3001` no `.env` do backend (e `VITE_API_URL` no frontend) |
| Erro de versão do Prisma depois de `npm install` | O `npm install` pode baixar uma versão mais nova que a do projeto | Apague `node_modules` e rode `npm ci` |
| `409` ao remover um grupo ou um membro | O registro ainda tem vínculos (ex.: membros no grupo) | Remova os vínculos antes. É o comportamento esperado |
| Tela do GitHub Pages abre em branco ou dá 404 ao atualizar | `VITE_BASE` ausente ou build sem o `404.html` | Use o workflow do repositório (ele já define os dois) e confirme que o Pages usa *GitHub Actions* |
| `GET` aparece duas vezes na aba *Network* | O `React.StrictMode` executa os efeitos duas vezes em desenvolvimento | Comportamento normal do `npm run dev`; não acontece no build |

## 11. Limitações conhecidas

- O frontend cobre as entidades **Membro** e **Grupo** (5 telas). Formação, reuniões, presença, financeiro, documentos e usuários existem na API, mas ainda não têm interface.
- A API **ainda não tem login nem controle de permissões por perfil**. Não a exponha publicamente sem essa camada.
- Não existe exclusão lógica (RF039): as exclusões são físicas.
- Documentos guardam apenas os metadados; **não há upload de arquivos**.
- Não há exportação de relatórios em PDF ou Excel.
- O CPF é único no banco, mas não tem validação de formato nem de dígitos verificadores.
- A situação do membro aceita apenas `ATIVO`, `INATIVO` e `AFASTADO`.
- O frontend não pede confirmação antes de remover um registro.

O backend tem um detalhamento maior desses pontos no arquivo `README_BACKEND.md`.

## 12. Equipe

| Integrante |
|---|
| Cassiano Estevão Gouveia Borba |
| Felipe dos Santos Silva |
| Maria Gabriela Orlandini |
| Mariana Cruz Carvalho Soares |

**Disciplina:** Paradigmas de Programação II — UCE
**Professor:** Dr. Daniel Facciolo Pires
**Instituição:** Uni-FACEF Centro Universitário Municipal de Franca

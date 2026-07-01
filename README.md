# Bolão Copa — API (Back-end)

API REST do sistema de bolão da Copa do Mundo 2026.

**Repositório:** https://github.com/Dev-ThiagoParreira/Bolao-copa-do-mundo-backend

**Front-end (repositório separado):** https://github.com/Dev-ThiagoParreira/Bolao-copa-do-mundo-frontend

## Tecnologias

- Node.js + Express 5
- Prisma ORM + PostgreSQL
- JWT + bcryptjs
- Zod (validação)
- Swagger OpenAPI 3 (`/api-docs`)

## Estrutura

```
src/
├── config/          # env, prisma, swagger
├── middlewares/     # auth, validate, errorHandler
├── modules/         # auth, campanhas, apostas, usuarios, etc.
├── routes/          # agregador /api
├── utils/           # comprovante, campanhaJogo, response
└── server.js
prisma/
├── schema.prisma
├── migrations/
└── seed.js          # jogos do mata-mata, usuários, PIX
docs/
└── bolao-copa.postman_collection.json
docker-compose.yml
```

## Como executar

### Pré-requisitos

- Node.js 20+
- Docker Desktop ou PostgreSQL local

```bash
npm install
cp .env.example .env
npm run db:up
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

- API: http://localhost:3333  
- Swagger: http://localhost:3333/api-docs  

> Pare o servidor antes de `npx prisma generate` no OneDrive (evita erro `EPERM`).

## Variáveis de ambiente

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | Conexão PostgreSQL |
| `JWT_SECRET` | Chave do token JWT |
| `JWT_EXPIRES_IN` | Expiração do token (ex: `8h`) |
| `PORT` | Porta da API (padrão: `3333`) |
| `FRONTEND_URL` | URL do front para CORS (ex: `http://localhost:5173`) |

## Usuários demo (seed)

| Perfil | E-mail | Senha |
|--------|--------|-------|
| Admin | admin@bolao.com | admin123 |
| Usuários | joao@, maria@, pedro@, ana@bolao.com | usuario123 |

## Endpoints principais

### Autenticação (público, exceto onde indicado)

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/auth/register` | Cadastro |
| `POST` | `/api/auth/login` | Login (retorna JWT) |
| `POST` | `/api/auth/esqueci-senha` | Solicitar redefinição de senha |
| `POST` | `/api/auth/redefinir-senha` | Redefinir senha com token |
| `GET` | `/api/auth/me` | Perfil (JWT) |
| `PATCH` | `/api/auth/alterar-senha` | Alterar senha logado (JWT) |

### Campanhas e apostas

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/campanhas` | Listar jogos (encerra vencidos automaticamente) |
| `GET` | `/api/campanhas/:id` | Detalhe do jogo |
| `GET` | `/api/campanhas/:id/ganhadores` | Ganhadores do confronto apurado |
| `GET` | `/api/campanhas/:id/opcoes` | Opções do jogo |
| `POST` | `/api/campanhas` | Criar jogo (admin) |
| `POST` | `/api/apostas` | Criar aposta (JWT) |
| `PATCH` | `/api/apostas/:id/status` | Validar aposta (admin) |

### Swagger

1. Faça login em `POST /api/auth/login`
2. Copie o `token` da resposta
3. Clique em **Authorize** e cole só o token (sem `Bearer`)
4. Base URL do Swagger: `http://localhost:3333/api`

## Regras de negócio (resumo)

- Meio de pagamento: apenas **PIX** (comprovante obrigatório)
- Campanha `ABERTA` com `dtFim` passado → vira `ENCERRADA` ao listar
- Aposta exige usuário ativo, campanha aberta no período, opção ativa
- Admin confirma/rejeita apostas após conferir comprovante manualmente
- Ganhador = aposta `CONFIRMADA` na opção com `ehResultadoFinal`

## Migrations

| Migration | Conteúdo |
|-----------|----------|
| `init` | Schema inicial |
| `add_confronto_jogo` | Times e tipo de resultado |
| `add_valor_pago_aposta` | Campo valor pago |
| `add_placar_fase_campanha` | Placar, fase, observação |
| `add_reset_token_usuario` | Token de recuperação de senha |

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Desenvolvimento com hot reload |
| `npm run start` | Produção |
| `npm run db:up` | Sobe PostgreSQL no Docker |
| `npm run prisma:migrate` | Nova migration (dev) |
| `npm run prisma:deploy` | Aplica migrations (prod) |
| `npm run prisma:seed` | Dados da Copa (mata-mata + apostas) |

## Testes de API

Importe `docs/bolao-copa.postman_collection.json` no Postman ou Insomnia.

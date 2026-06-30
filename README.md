# Bolão Copa — API (Back-end)

API REST do sistema de bolão da Copa do Mundo.

**Repositório:** `https://github.com/Dev-ThiagoParreira/Bolao-copa-do-mundo-backend`

**Front-end (repositório separado):** `https://github.com/Dev-ThiagoParreira/Bolao-copa-do-mundo-frontend`

## Tecnologias

- Node.js + Express
- Prisma ORM + PostgreSQL
- JWT + bcryptjs
- Zod (validação)
- Swagger (`/api-docs`)

## Estrutura

```
src/
├── config/          # env, prisma, swagger
├── middlewares/     # auth, validação, erros
├── modules/         # auth, campanhas, apostas, etc.
├── routes/          # rotas centralizadas
└── server.js
prisma/
├── schema.prisma
├── migrations/
└── seed.js
docs/
└── bolao-copa.postman_collection.json
docker-compose.yml   # PostgreSQL local
```

## Como executar

### Pré-requisitos

- Node.js 20+
- Docker Desktop ou PostgreSQL local

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar ambiente

```bash
cp .env.example .env
```

Ajuste `DATABASE_URL` com seu usuário/senha do PostgreSQL.

### 3. Subir banco (Docker)

```bash
npm run db:up
```

### 4. Migrations e seed

```bash
npx prisma migrate deploy
npm run prisma:seed
```

### 5. Rodar API

```bash
npm run dev
```

- API: `http://localhost:3333`
- Swagger: `http://localhost:3333/api-docs`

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
| Usuário | joao@bolao.com | usuario123 |

## Endpoints principais

- `POST /api/auth/login` — login
- `POST /api/auth/register` — cadastro
- `GET /api/campanhas` — listar jogos
- `POST /api/apostas` — criar aposta (JWT)
- `PATCH /api/apostas/:id/status` — validar aposta (admin)

## Testes de API

Importe `docs/bolao-copa.postman_collection.json` no Postman ou Insomnia.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Desenvolvimento com hot reload |
| `npm run start` | Produção |
| `npm run db:up` | Sobe PostgreSQL no Docker |
| `npm run prisma:migrate` | Nova migration (dev) |
| `npm run prisma:deploy` | Aplica migrations (prod) |
| `npm run prisma:seed` | Dados de demonstração |

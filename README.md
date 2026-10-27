# Focus STT — Sistema de Gestão de Atendimentos

Sistema full-stack de gestão de atendimentos com **formulário público** de abertura de demanda e **painel administrativo** com alteração de status, exclusão segura e trilha de auditoria.

## Stack Tecnológica

- **Frontend:** HTML5 Semântico, CSS3, JavaScript Vanilla/ES6+
- **Backend:** Node.js, Express
- **Banco de Dados:** SQLite (`better-sqlite3`) com Prepared Statements
- **Segurança:** JWT (issuer/audience + revogação), bcrypt, CSRF, CSP, CORS allowlist, rate limiting, sanitização XSS, soft delete

## Separação Frontend / Backend

O projeto é dividido em duas camadas independentes:

```
focus-st/
├── frontend/               ← FRONTEND (estático, sem dependência de Node)
│   ├── index.html          → Formulário público de atendimento
│   ├── admin/              → Login + Painel administrativo
│   ├── css/                → Estilos (style, admin, componentes)
│   └── js/                 → config.js (runtime), api.js (contrato da API) e scripts
├── server/                 ← BACKEND (Node.js/Express)
│   ├── server.js           → Bootstrap, bind de host/porta e timeouts
│   ├── app.js              → Composition root (helmet, CORS, CSP, rotas)
│   ├── config/             → env.js (validação de ambiente), database.js
│   ├── routes/             → rotasPublicas, rotasAuth, rotasAdmin
│   ├── controllers/        → atendimentoController, authController
│   ├── services/           → lógica de negócio
│   ├── models/             → acesso a dados (Prepared Statements)
│   ├── middlewares/        → auth, csrf, seguranca, sanitização, rate limit, erros
│   └── utils/              → enums, validadores, seguranca (JWT, revogação)
├── scripts/                → gerar-secrets.js (geração/rotação de segredos)
├── migrations/             → DDL das tabelas (SQL)
├── seeds/                  → Seed do administrador
├── database/               → Banco SQLite (gerado em runtime, ignorado pelo Git)
├── doc/                    → Documentação completa
└── legado/                 → Aplicação antiga preservada
```

O backend serve o frontend a partir de `FRONTEND_DIR` (padrão `./frontend`) e injeta a URL da API em tempo de execução via `GET /js/config.js`, permitindo hospedar o frontend em outro domínio sem rebuild:

```bash
PUBLIC_API_BASE_URL=https://api.exemplo.com
```

## Requisitos

- Node.js ≥ 18
- npm

## Configuração

```bash
# 1. Instalar dependências
npm install

# 2. Gerar o .env com segredos aleatórios (o arquivo fica fora do Git)
npm run secrets:generate
# (o comando imprime a senha do administrador criada)

# 3. Criar as tabelas e o usuário administrador
npm run db:setup        # = db:init + db:seed
```

Rotação de segredos:

```bash
npm run secrets:generate -- --rotacionar
```

## Execução

```bash
npm start          # inicia o servidor (host/porta vindos do .env)
npm run dev        # modo desenvolvimento (com watch)
```

## Acesso

- **Formulário público:** http://localhost:3000/ (qualquer visitante)
- **Login admin:** http://localhost:3000/admin/login
- **Dashboard admin:** http://localhost:3000/admin/dashboard

As credenciais do administrador são definidas em `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD` no `.env` (geradas por `npm run secrets:generate`). **Não existem credenciais fixas no código.**

## API REST

| Método | Rota | Descrição | Autenticação |
|--------|------|-----------|--------------|
| GET | `/api/health` | Health check | Não |
| GET | `/api/auth/csrf` | Emite o token CSRF (cookie + corpo) | Não |
| POST | `/api/atendimentos` | Cria atendimento | CSRF + rate limit |
| POST | `/api/auth/login` | Login → JWT | CSRF + rate limit |
| POST | `/api/auth/logout` | Logout (revoga o token) | JWT + CSRF |
| GET | `/api/auth/me` | Usuário autenticado | JWT |
| GET | `/api/admin/atendimentos` | Lista (paginada) | JWT (admin) |
| GET | `/api/admin/atendimentos/:id` | Detalhes | JWT (admin) |
| PATCH | `/api/admin/atendimentos/:id/status` | Altera status | JWT (admin) + CSRF |
| DELETE | `/api/admin/atendimentos/:id` | Exclui (soft delete) | JWT (admin) + CSRF |

### Contrato de erros

```json
{ "erro": "mensagem legível", "erros": [{ "campo": "email", "mensagem": "E-mail inválido." }], "requestId": "uuid" }
```

O frontend consome `erro` (mensagem), `erros` (lista de validações) e `requestId` (correlação com o log do servidor).

### Fluxo de requisição com CSRF

1. `GET /api/auth/csrf` → recebe `{ "csrfToken": "..." }` e o cookie `focus_csrf`.
2. Toda requisição de escrita (POST/PATCH/DELETE) envia o header `X-CSRF-Token` com o token.
3. O servidor valida a assinatura HMAC do token e a igualdade com o cookie (double submit).

O `frontend/js/api.js` faz isso automaticamente e renova o token uma única vez em caso de expiração.

## Máquina de Estados (Status)

- `Pendente` → `Em Andamento` | `Cancelado`
- `Em Andamento` → `Concluido` | `Cancelado`
- `Concluido` e `Cancelado` são absorventes (não podem ser alterados)

## Segurança

### Proteção da API

- **Segredos fora do código:** `JWT_SECRET` e `SEED_ADMIN_PASSWORD` vivem apenas no `.env` (ignorado pelo `.gitignore`, permissão `600`).
- **Validação de ambiente:** em produção o servidor **não sobe** com segredo ausente/curto, segredo placeholder, senha de seed fraca ou CORS inseguro.
- **JWT:** HS256 com pin de algoritmo, `issuer`/`audience`, `jti` único e expiração de 1 h. O logout revoga o token em memória; tokens revogados são rejeitados.
- **RBAC:** middleware de roles (`admin`, `viewer`) por rota.
- **CSRF:** double submit cookie assinado com HMAC, aplicado a todas as requisições de escrita.
- **CORS:** allowlist explícita por `CORS_ORIGIN`, com bloqueio de origens externas (403) e liberação automática de same-origin.
- **Rate limiting:** geral, login (10/15 min, somente falhas contabilizadas) e criação de atendimento.
- **Headers HTTP:** CSP (`script-src 'self'`), HSTS em produção, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`.
- **Sanitização:** XSS no servidor (middleware `xss`) + escape de HTML no cliente.
- **SQL Injection:** 100% das queries usam Prepared Statements com parâmetros.
- **Erros:** mensagens internas e stack traces nunca são expostos em produção.
- **Auditoria:** trilha append-only (triggers no banco impedem UPDATE/DELETE) com IP e User-Agent.
- **Isolamento de rede:** `HOST` define a interface de escuta (`127.0.0.1` em dev, `0.0.0.0` em produção) e `TRUST_PROXY` evita spoofing de IP no rate limiting.

### Variáveis de ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `PORT` | `3000` | Porta HTTP do servidor |
| `HOST` | `127.0.0.1` (dev) / `0.0.0.0` (prod) | Interface de escuta |
| `NODE_ENV` | `development` | Ambiente de execução |
| `TRUST_PROXY` | `0` | Nº de proxies reversos confiáveis |
| `JWT_SECRET` | — (obrigatório) | Chave HMAC do JWT (mín. 32 chars) |
| `JWT_EXPIRATION` | `3600` | Validade do token em segundos |
| `JWT_ISSUER` / `JWT_AUDIENCE` | `focus-stt` / `focus-stt-api` | Escopo do token |
| `BCRYPT_ROUNDS` | `12` | Custo do hash de senha |
| `DB_FILE` | `./database/focus_stt.db` | Arquivo SQLite |
| `CORS_ORIGIN` | `http://localhost:3000,http://127.0.0.1:3000` | Origens permitidas |
| `FRONTEND_DIR` | `./frontend` | Diretório do frontend estático |
| `PUBLIC_API_BASE_URL` | `/api` | URL da API injetada no frontend |
| `SEED_ADMIN_*` | — | Credenciais do administrador inicial |
| `RATE_LIMIT_*` | ver `.env.example` | Limites de requisições |
| `CSRF_*` | ver `.env.example` | Cookie/header de CSRF |
| `BODY_LIMIT` | `16kb` | Tamanho máximo do corpo |
| `HSTS_ENABLED` | `false` (dev) / `true` (prod) | HSTS |
| `COOKIE_SECURE` / `COOKIE_SAME_SITE` | `false` / `strict` | Flags de cookie |
| `REQUEST_TIMEOUT_MS` e afins | `30000`/`35000`/`10000` | Timeouts do servidor |

A lista completa e comentada está em [`.env.example`](./.env.example).

### Checklist de produção

```bash
NODE_ENV=production
HOST=0.0.0.0
TRUST_PROXY=1                       # conforme a topologia de proxies
JWT_SECRET=<64 chars hex>           # npm run secrets:generate
SEED_ADMIN_PASSWORD=<12+ chars>
CORS_ORIGIN=https://app.exemplo.com
HSTS_ENABLED=true
COOKIE_SECURE=true
```

## Documentação

Consulte a pasta [`doc/`](./doc/) com:
- `requisitos_de_usuario.md`
- `requisitos_de_sistema.md`
- `escopo_do_projeto.md`
- Diagramas UML (PNG) e ZIPs de diagramas
- `PLANO_DE_REESTRUTURACAO.md`

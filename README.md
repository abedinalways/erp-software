# ExpoTrims Enterprise ERP

A modern, high-performance, security-hardened **Garments Trims & Accessories Manufacturing ERP** built for **ExpoTrims House** (Uttara Head Office & Savar Factory, Dhaka, Bangladesh).

Designed to replace legacy workflows with full relational integrity (`Orders -> Consolidated PI -> Master BBLC`), multi-currency precision (`USD`/`BDT` with 4-decimal trims pricing), variant-aware Raw Material stock (color/shade/lot), granular RBAC, immutable audit logging, and high-speed analytics.

---

## Architecture & Tech Stack

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Frontend** | Next.js 15 (App Router, TypeScript), Redux Toolkit, RTK Query, Tailwind CSS v4 | Fast SSR/CSR UI, normalized cache invalidation, `async-mutex` silent token refresh, `Ctrl+K` command palette |
| **Core Backend** | NestJS 11 (TypeScript), Zod, Swagger, Helmet, Class-Validator | Modular ERP API (`/api/v1`), strict validation, ACID transactions, RBAC guards, audit logs |
| **Shared Domain** | `@expotrims/shared-types` | Single source of truth for Trims UOMs, currencies, account types, lifecycle enums, and 50+ permission keys |
| **Database & Cache** | PostgreSQL 16 + Redis 7 | ACID financial/inventory records, session revocation, token blacklisting, KPI caching, queues |
| **Analytics & Excel** | Python 3.12, FastAPI, Pandas, OpenPyXL | Heavy MIS reports, Job Costing/Profitability, AR/AP Aging, bulk Excel import/export |
| **Gateway & DevOps** | Nginx, Docker Compose, GitHub Actions | Single reverse-proxy entrypoint, rate limiting, security headers, automated CI checks |

---

## Monorepo Directory Map

```text
expotrims-erp/
├── apps/
│   ├── web/                 # Next.js 15 + Redux Toolkit + RTK Query (port 3000)
│   └── api/                 # NestJS 11 Core ERP API (port 4000)
├── services/
│   └── analytics/           # FastAPI + Pandas Analytics & Excel Engine (port 8000)
├── packages/
│   └── shared-types/        # Shared domain enums, UOMs, RBAC matrix & API envelopes
├── infra/
│   └── nginx/               # Nginx reverse proxy & rate-limiting config
├── .github/
│   ├── workflows/ci.yml     # CI pipeline for Node monorepo & Python analytics
│   └── pull_request_template.md
├── docker-compose.yml       # Full stack orchestration
└── .env.example             # Root environment template
```

---

## Gitflow Branching Strategy

We follow strict feature-branch Gitflow with Conventional Commits (enforced via **Husky** + **Commitlint**):

- `main`: Protected production branch (milestone releases only, tagged `v0.1.0`, `v1.0.0`, ...).
- `development`: Integration branch where verified feature branches are merged via `--no-ff`.
- `feature/<scope>-<name>`: One branch per feature or phase (branched from `development`).
- `fix/<scope>-<issue>`: Bug fixes merged back into `development`.
- `hotfix/<issue>`: Urgent production fixes branched from `main`.

### Commit Format
```text
<type>(<scope>): <imperative summary>
```
Allowed types: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `perf`, `ci`, `build`, `revert`.

---

## Getting Started

### Prerequisites
- **Node.js** `>=22.0.0`
- **pnpm** `12.x` (`corepack enable` or npm global)
- **Git** (for branching & Husky hooks)
- **Optional for Phase 1+:** Docker Desktop (PostgreSQL 16 + Redis 7 + Nginx), Python 3.12+ (FastAPI analytics service)

### Common Commands
```bash
# Install monorepo dependencies
pnpm install

# Build shared types, NestJS API, and Next.js Web
pnpm run build

# Type-check all workspace packages
pnpm run typecheck

# Run API unit tests
pnpm run test

# Start development servers
pnpm run dev:api
pnpm run dev:web
```

### Full Stack with Docker Compose
```bash
cp .env.example .env
docker compose up --build
```
- Web UI: `http://localhost` (proxied via Nginx to `:3000`)
- Core API: `http://localhost/api/v1/health` (Swagger docs at `/api/docs`)
- Analytics API: `http://localhost/api/analytics/health`

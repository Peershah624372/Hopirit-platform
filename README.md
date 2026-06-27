# Hopirit Platform

A monorepo for the Hopirit emergency management platform, containing a React frontend, an Express API server, and shared libraries.

---

## Project Structure

```
hopirit-platform/
├── artifacts/
│   ├── hopirit/          # React frontend (Vite + TypeScript)
│   └── api-server/       # Express API server (TypeScript)
├── lib/
│   ├── api-spec/         # OpenAPI specification & Orval config
│   ├── api-client-react/ # Auto-generated React API client
│   ├── api-zod/          # Auto-generated Zod schemas & types
│   └── db/               # Drizzle ORM schema & database client
├── scripts/              # Workspace utility scripts
├── package.json          # Root workspace config
├── pnpm-workspace.yaml   # pnpm workspace definition
└── tsconfig.base.json    # Shared TypeScript base config
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/) v8+ (`npm install -g pnpm`)

---

## Getting Started

### Install dependencies

```bash
pnpm install
```

### Build all packages

```bash
pnpm build
```

### Type-check everything

```bash
pnpm typecheck
```

---

## Running the Apps

### API Server

```bash
cd artifacts/api-server
pnpm dev
```

### Frontend

```bash
cd artifacts/hopirit
pnpm dev
```

---

## Libraries

| Package | Description |
|---|---|
| `lib/api-spec` | OpenAPI YAML spec — source of truth for the API contract |
| `lib/api-client-react` | Auto-generated React Query hooks (via Orval) |
| `lib/api-zod` | Auto-generated Zod validators & TypeScript types |
| `lib/db` | Drizzle ORM schema and database utilities |

### Regenerating the API client

After updating `lib/api-spec/openapi.yaml`, regenerate the client and Zod schemas:

```bash
cd lib/api-spec
pnpm generate
```

---

## Tech Stack

- **Frontend:** React, Vite, TypeScript, Tailwind CSS, shadcn/ui, React Query
- **Backend:** Node.js, Express, TypeScript
- **Database:** Drizzle ORM
- **API:** OpenAPI 3, Orval (code generation)
- **Package manager:** pnpm workspaces

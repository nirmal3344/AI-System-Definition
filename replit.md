# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2 for legal document generation)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Artifacts

### Legal Document Generator (`artifacts/legal-doc-gen`)
- **Preview path**: `/`
- **Description**: AI-powered legal document generator that creates jurisdiction-aware Privacy Policies, Terms of Service, Cookie Policies, and Data Processing Agreements
- **Features**:
  - Multi-step generation form (business info, jurisdictions, data types, third-party services)
  - Supports GDPR (EU), CCPA (California), PIPEDA (Canada), LGPD (Brazil), PDPA (Thailand), APPI (Japan)
  - Document library with stats and full document viewer
  - Copy to clipboard and download as .txt

### API Server (`artifacts/api-server`)
- **Preview path**: `/api`
- **Routes**: `/api/documents`, `/api/generate`, `/api/healthz`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## DB Schema

- `documents` table — stores generated legal documents with business info and content

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

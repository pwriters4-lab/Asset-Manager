# Tutor Platform

A white-label e-learning platform for Kiamaina Senior School (Kenya). Students pay a KES 3,000 term fee via simulated M-Pesa to access base curriculum videos. Premium content requires additional unlocks — single video (KES 100) or 30-day teacher pass (KES 1,000).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/tutor-platform run dev` — run the React frontend (port 22020)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (Wouter routing, TanStack React Query, Tailwind v4, Framer Motion)
- API: Express 5, OpenAPI-first with Orval codegen
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — Drizzle schema (users, videos, purchases, subscriptions)
- `artifacts/api-server/src/routes/` — Express route handlers (users, admin, videos, teacher, payments)
- `artifacts/tutor-platform/src/` — React frontend (MainApp, views/Admin, views/Teacher, views/Student)
- `lib/api-client-react/src/generated/` — auto-generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — auto-generated Zod schemas used in server routes (do not edit)

## Architecture decisions

- **No auth — role switching via dropdown**: The app uses a mock-login dropdown to simulate admin/teacher/student perspectives. All data is real from the DB; only the displayed view changes.
- **OpenAPI-first contract**: All endpoints and types flow from `lib/api-spec/openapi.yaml` → codegen → hooks (frontend) and Zod schemas (backend). Never hand-write types that codegen produces.
- **M-Pesa simulation only**: Payment flows are simulated in-DB; no real payment gateway is integrated.
- **Tiered video access**: Base videos are unlocked for any paid-term student. Premium videos require a per-video purchase or a 30-day teacher subscription.

## Product

- **Admin view**: Metrics (total students, faculty, revenue in KES), student roster with payment compliance status and M-Pesa STK push simulation per unpaid student
- **Teacher view**: Video upload form (title, description, tier/price), weekly upload count target, earnings dashboard, published video library
- **Student view**: Full-screen paywall if term unpaid; base curriculum with HTML5 video player; premium content with paywall modal (single unlock or teacher subscription)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After editing `lib/db/src/schema/`, run `pnpm run typecheck:libs` then `pnpm --filter @workspace/db run push`
- After editing `lib/api-spec/openapi.yaml`, re-run codegen before touching generated files
- Import API types from `@workspace/api-client-react` (the public barrel), never from `@workspace/api-client-react/src/generated/api.schemas` (internal path)
- Verify artifacts with `pnpm --filter @workspace/<slug> run typecheck`, not `build` (build needs workflow-provided PORT/BASE_PATH)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

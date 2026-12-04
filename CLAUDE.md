# CLAUDE.md

Instructions for AI agents working on this repo. The challenge statement is `enunciado.pdf`; the API
contract is `openapi.yaml` (never modify it, nor `provider/`).

## Git

**Never create commits, branches or pushes.** The developer commits manually.

## Repo layout

- `api/` — our service (everything below lives here; run npm commands from `api/`).
- `provider/` — fake messaging provider given by the challenge. Do not modify.
- `docker-compose.yml` — `api` + `db` (Postgres) + `provider`.
- `openapi.yaml` — API contract the graders test against.

## Stack

Node 22+, TypeScript (strict, ESM/NodeNext → relative imports end in `.js`), Express 5, Prisma 7
(`prisma-client` generator + `@prisma/adapter-pg`, client generated into
`api/src/shared/db/generated/`, git-ignored), PostgreSQL, Zod, Vitest, ESLint, Prettier.

Use the **context7** MCP (`.mcp.json`) to check current docs before using an API of Express, Prisma,
Zod or Vitest — several of them had breaking majors recently (Express 5, Prisma 7, Zod 4).

## Architecture (bounded contexts, clean architecture inside each) — inside `api/src/`

Each bounded context is one folder: `clinics/`, `patients/`, `appointments/`, `reminders/`, `inbound/`.
Inside a context there are four layers, and dependencies point inwards only:

```
<context>/
  domain/          entities, value objects, business rules. Pure: no Express, Prisma, DB or HTTP.
  application/     use cases (one class per use case, method `execute()`) and ports/ (interfaces
                   for repositories and external services the use cases need).
  infrastructure/  adapters that implement the ports: Prisma repositories, HTTP clients, mappers.
  presentation/    Express routers, controllers, Zod input schemas.
```

Rules:

- **Dependency rule:** `presentation → application → domain`; `infrastructure` implements the
  application ports. `domain` imports nothing from other layers. `application` never imports
  `infrastructure` or `presentation`. ESLint (`api/eslint.config.js`, `no-restricted-imports`) enforces
  it for `reminders/domain` and `reminders/application`; extend that block when another context migrates.
- **Request flow:** `routes → controller → use case → port → repository`. The controller validates
  (Zod), calls one use case and builds the response (status + body). No business rules in controllers.
- **Use cases** receive their dependencies (ports) through the constructor. Time comes from the
  injected `Clock` port, never from `new Date()`.
- **Domain types never carry Prisma types.** Mapping happens in `infrastructure/`.
- **Between contexts:** a context may import another context's **domain** (types and pure rules, e.g.
  appointments uses `reminders/domain/reminder-schedule.ts`). It never imports another context's
  application, infrastructure or presentation. Dependencies go one way; avoid cycles. Appointments
  reaches clinics and patients through the `ClinicLookup`/`PatientLookup` ports (`appointments/application/ports/lookups.ts`);
  the composition root passes their repositories.
- **Shared transactional writes:** an operation that must run inside a transaction spanning two
  contexts' tables lives in `shared/db/` (e.g. `shared/db/cancel-appointment.ts`), not in one context's
  infrastructure.
- **Migration state:** all five contexts (`clinics/`, `patients/`, `appointments/`, `reminders/`, `inbound/`)
  follow this layout.

`shared/` — the kernel shared by every context: `clock.ts` (`Clock` port + `SystemClock`/`TestClock`),
`errors.ts` (domain errors), `error-handler.ts` (404 and errors → `{ "error": "<message>" }`),
`validation.ts`/`schemas.ts` (Zod helpers), `db/prisma.ts` (shared client) and `db/generated/`
(Prisma client, git-ignored). Outside `shared/clock.ts`, never call `new Date()` / `Date.now()` for
the current time: use the injected `Clock`.

- `routes.ts` — joins every context's routes (`app.ts` just mounts it).
- `env.ts` — env validation.
- `wiring.ts` — composition root: the only place that calls `new` on adapters, use cases and
  controllers (no DI container), and defines the `Controllers` type. `main.ts` calls it with the real
  DB and the HTTP provider client; integration tests with the test DB and `FakeMessageProvider`.
  `app.ts` builds Express from those controllers.

Folders are created when their first file is added. Dates in responses are UTC ISO with `Z`.

## Tests

Test only what the requirements ask for (`enunciado.pdf`, `openapi.yaml`) or a behaviour we
explicitly decided (documented in the README). No tests for internals, framework behaviour or
cases nobody asked for.

Tests mirror `src/`: one folder per bounded context (`test/clinics/`, `test/reminders/`, `test/health/`…),
and the file name says the kind of test:

- `<feature>.routes.test.ts` — HTTP tests without database (`fakeControllers()` + overrides).
- `<feature>.integration.test.ts` — real app (`useTestApp()`: same wiring as main.ts +
  `TestClock`) against the `clinicsay_test` database, created/migrated by `test/global-setup.ts`
  and emptied before each test. Override its URL with `TEST_DATABASE_URL`.
- `<name>.unit.test.ts` — pure unit tests of the domain rules (`test/<context>/`, or `test/shared/`
  for `shared/clock.ts`).
- `test/helpers/` — shared test utilities (`fake-controllers.ts`, `test-app.ts`, `fake-message-provider.ts`…).

New migration: change `prisma/schema.prisma`, then `npx prisma migrate dev --name <what>` and
`npx prisma generate` (Prisma 7 no longer generates on migrate).

## Commands

From the repo root:

    docker compose up --build        # full stack, migrations run on start (api on :3000)
    docker compose up -d db provider # only dependencies, for local dev (db on host port 5433)

From `api/`:

    npm run dev          # local server (needs .env, copy from .env.example)
    npm test             # vitest: unit + integration (needs `docker compose up -d db`)
    npm run lint         # eslint (type-checked rules + dependency rule of the reminders context)
    npm run typecheck
    npm run format       # prettier

Before finishing a task: `npm run format:check && npm run typecheck && npm run lint && npm test` must
pass (in `api/`). CI (`.github/workflows/ci.yml`) runs exactly these plus `npm run build` and a
`docker compose up` smoke test (`/health` + `PUT /test/clock`) on every push to `main` and every PR.

# Repository Guidelines

## Project Structure & Module Organization
Source lives in `src/`. `server.ts` boots Fastify and wires `routes.ts`, while domain folders keep controllers in `src/controllers/**`, use cases in `src/use-cases/**`, and persistence adapters in `src/repositories/prisma` (Postgres) plus `src/repositories/in-memory` for tests. Helpers stay in `src/utils`, custom typings in `src/@types`, Prisma assets (schema, migrations, seed) in `prisma/`, and bundled output in `build/`.

## Build, Test, and Development Commands
- `pnpm install` – installs dependencies and runs `prisma generate`.
- `pnpm dev` – hot-reload server via `tsx watch src/server.ts`.
- `pnpm build && pnpm start` – bundle with `tsup` then run `node build/server.js`.
- `pnpm lint` / `pnpm lint:fix` – lint `src/` with the shared ESLint config.
- `pnpm test`, `pnpm test:e2e`, `pnpm test:coverage` – run Vitest unit, e2e, or coverage suites defined in `vite.config.ts`.
- `pnpm db:seed` – reseed Postgres; `docker compose up newcycle-pg` brings up the default database.

## Coding Style & Naming Conventions
Use TypeScript ES modules, 2-space indentation, and `camelCase` identifiers; keep classes/use-case files in `PascalCase` and env constants in `SCREAMING_SNAKE_CASE`. Favor `tsconfig` path aliases such as `@/use-cases/...` over deep relative imports. Run `pnpm lint:fix` before committing so formatting, import order, and unused symbol checks stay aligned with `@zinnone/eslint-config`.

## Testing Guidelines
Vitest defines two projects in `vite.config.ts`: `unit` targets `src/use-cases`, and `e2e` targets `src/controllers` while booting the Prisma test environment at `prisma/vitest-eviroment-prisma/prisma-test-enviroment.ts`. Co-locate specs as `*.spec.ts` next to the subject (`src/use-cases/products/products-list-use-case.spec.ts`). Mock persistence with the in-memory repositories for unit tests, let e2e specs hit a clean database, and keep `pnpm test:coverage` near the current baseline.

## Commit & Pull Request Guidelines
Commits follow Conventional Commits (`feat:`, `fix:`, `chore:`) with imperative subjects under ~70 characters, as seen in `feat: new get by slug routes`. Reference issues inline when relevant (`fix: sanitize media slugs (#123)`). Pull requests should summarize changes, list risks, show test output (`pnpm test` or HTTP samples), and call out Prisma or env updates. Request a maintainer review and wait for CI before merging.

## Security & Configuration Tips
Keep secrets exclusively in `.env` (see `env.example`) and never commit credentials. When updating Prisma models, run `pnpm prisma migrate dev`, commit the new folder under `prisma/migrations`, and rerun `pnpm db:seed`. For local parity, start the bundled Postgres container with `docker compose up newcycle-pg` while running `pnpm dev`.

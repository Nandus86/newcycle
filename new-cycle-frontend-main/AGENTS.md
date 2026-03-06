# Repository Guidelines

## Project Structure & Module Organization
This Next.js 15 app uses the App Router split into `src/app/(public)` for marketing pages and `src/app/(private)` for the admin dashboard protected by `src/middleware.ts`. Server Actions live in `src/app/actions/<resource>/` and should own all network calls via the typed clients in `src/lib/api`. Shared UI sits in `src/components/ui` (shadcn exports managed by `components.json`), while feature widgets live under `src/components/(public|private)` and reuse hooks from `src/hooks` and context providers in `src/contexts`. Global styles and editor skins live in `src/styles`, and static assets belong in `public/`.

## Build, Test, and Development Commands
- `pnpm dev` — run the Turbo dev server with both public and admin routes hot-reloading.
- `pnpm build` — produce the optimized Next.js output; run before pushing infra changes.
- `pnpm start` — serve the `.next` build in production mode for smoke tests.
- `pnpm lint` / `pnpm lint:fix` — execute the shared @zinnone ESLint config; the fixer also applies Prettier + Tailwind class sorting.

## Coding Style & Naming Conventions
Code is TypeScript-first with strict mode and the `@/*` alias configured in `tsconfig.json`. Prefer function components with React Server Components by default, marking interactive islands with `"use client"`. Indent with two spaces and keep Tailwind classes grouped from layout → spacing → color so the Prettier Tailwind plugin stays stable. Name files with kebab-case for routes (`page.tsx`) and camelCase for utilities (`lib/api/http-client.ts`). Export hooks and helpers from `index.ts` barrels inside each folder so imports stay short.

## Testing Guidelines
A dedicated test runner is not yet wired up, so linting plus manual verification in both `(public)` and `(private)` routes is required before opening a PR. When adding tests, colocate `*.test.ts(x)` files next to the module and rely on React Testing Library + Vitest (add deps as needed) so future automation can run via `pnpm test`. Document manual QA steps in the PR when touching auth, forms, or server actions.

## Commit & Pull Request Guidelines
The available Git metadata is thin in this workspace, so follow Conventional Commits (`feat(admin): add quotes list`) to preserve semantic meaning. Keep subjects imperative and under 72 characters. Each PR should link its Linear/Jira ticket, include a summary of backend impacts, screenshots or screen recordings for UI work, and the exact command output (`pnpm lint`, `pnpm build` when relevant). Never commit `.env*`; reference the required `SERVER_TOKEN` and `BACKEND_ENDPOINT` variables in the description if they change.

## Security & Configuration Tips
Use the typed env loaders in `src/lib/env.server.ts` and `src/lib/env.client.ts`; never access `process.env` directly in components. Rotate `SERVER_TOKEN` credentials whenever server actions touching `/admin` data change. Lock incoming file uploads to the validated MIME helpers in `src/lib/uploads` (or create them next to the consuming feature) and sanitize rich text through the configured Tiptap toolchain before rendering.

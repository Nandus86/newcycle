# New Cycle Frontend

Aplicação App Router Next.js 15 que serve o site público e o painel administrativo da New Cycle Reabilitação. O projeto usa React Server Components por padrão e server actions para conectar com o backend proprietário.

## Tecnologias principais

- **Next.js 15.5** com App Router, React 19 e Turbo dev server.
- **TypeScript** em modo estrito e aliases via `@/*`.
- **Tailwind CSS 4** com presets shadcn/ui e componentes Radix.
- **React Hook Form + Zod** para formulários e validações.
- **Server Actions** centralizadas em `src/app/actions/**` consumindo o backend via `src/lib/api`.
- **Recursos de segurança anti-spam**: honeypot em formulários públicos.

## Estrutura do projeto

```
src/
├─ app/
│  ├─ (public)/        # Marketing e páginas abertas
│  ├─ (private)/       # Admin protegida por middleware
│  ├─ actions/         # Server actions por recurso
│  └─ layout.tsx       # Layout raiz com provedores e scripts globais
├─ components/
│  ├─ forms/           # Formulários reutilizáveis (cart, contato, etc.)
│  ├─ shared/          # Componentes cross-app (header, footer)
│  └─ ui/              # shadcn/ui gerenciado por components.json
├─ hooks/              # Hooks customizados (ex.: `use-server-action`)
├─ lib/                # API clients, env loaders, SEO helpers e utilidades
├─ contexts/           # Contextos como carrinho
├─ styles/             # Tailwind + resets globais
└─ types/              # Tipagens compartilhadas e declarações globais
```

## Requisitos

- Node.js ≥ 18
- pnpm (forçado via `preinstall`)
- Credenciais do backend e do Gmail SMTP (ver `.env.example` se existir)

## Variáveis de ambiente

Defina os valores em `.env.local` (client) e `.env`/variáveis do servidor. Principais chaves:

| Variável | Descrição |
| --- | --- |
| `NEXT_PUBLIC_SPACE_ENDPOINT` | Base das imagens/assets em Spaces |
| `NEXT_PUBLIC_WHATSAPP` | Número usado nos links `wa.me` |
| `NEXT_PUBLIC_SITE_URL` | URL pública do site |
| `SERVER_TOKEN` | Token assinado usado nos server actions |
| `BACKEND_ENDPOINT` | API HTTP do backend |
| `GMAIL_*` | Credenciais para envio via Gmail API |
| `ADMIN_EMAIL` | Destinatário dos alertas internos |

> Nunca consuma `process.env` diretamente em componentes. Use apenas `envClient` e `envServer`.

## Scripts

- `pnpm dev` – Inicia o Next.js em modo Turbo com hot reload para áreas pública e admin.
- `pnpm build` – Gera o build de produção (executa type-check + lint).
- `pnpm start` – Sobe o build compilado para smoke tests.
- `pnpm lint` / `pnpm lint:fix` – ESLint com o preset compartilhado `@zinnone`.

## Desenvolvimento

1. Instale as dependências: `pnpm install`.
2. Crie o arquivo `.env.local` com as variáveis descritas.
3. Rode `pnpm dev` e acesse:
   - Marketing: http://localhost:3000/
   - Admin: http://localhost:3000/admin (protegido pelo `middleware.ts`).
4. Para testar formulários públicos:
   - O honeypot precisa estar ativo para bloquear spam básico.
   - As server actions já disparam toasts de sucesso/erro via `useServerAction`.

### Fluxo de formulários anti-spam

- Cada form público possui `<input>` honeypot oculto antes do submit.
- Server actions (`createContactAction`, `createPublicQuoteAction`) validam o honeypot antes de gravar no backend/enviar e-mails.

## Qualidade

Não há runner automatizado de testes, então:

1. Sempre rode `pnpm lint` (ou `pnpm lint:fix`) antes de abrir PR.
2. Execute `pnpm build` para garantir que não houve regressão no App Router (render estática + server actions).
3. Faça QA manual nas rotas tocadas (marketing e admin). Documente no PR, principalmente para fluxos de auth, formulários e server actions.

## Deploy

1. Rode `pnpm build`.
2. Faça upload do conteúdo de `.next`, `public` e arquivos de configuração padrão do Next.js conforme o provedor (Vercel, Render, etc.).
3. Configure as variáveis de ambiente no provedor (não comite `.env*`).

## Suporte

- Ajustes em UI devem seguir o padrão Tailwind (ordem de classes: layout → spacing → cor).
- Componentes client devem começar com `"use client"`; mantenha server components por padrão para performance.
- Use `src/lib/api/http-client.ts` e os caches tags (`src/lib/api/cache-tags.ts`) sempre que criar novas server actions.

Contribuições, sugestões de melhorias ou dúvidas devem ser discutidas nas issues/PRs com links para os tickets no Linear/Jira e, quando aplicável, screenshots ou gravações.

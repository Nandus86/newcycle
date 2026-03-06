# Backend – Site New Cycle

API responsável por todo o conteúdo público e administrativo do ecossistema **New Cycle**. Ela expõe endpoints REST sob o prefixo `/api`, centraliza regras de negócio de produtos, categorias, posts, banners, logos de parceiros, mídias e cotações e integra com PostgreSQL (via Prisma) e com um bucket S3/DigitalOcean Spaces para armazenar arquivos.

---

## Sumário

1. [Stack principal](#stack-principal)
2. [Arquitetura e organização](#arquitetura-e-organização)
3. [Preparando o ambiente](#preparando-o-ambiente)
4. [Executando a aplicação](#executando-a-aplicação)
5. [Testes](#testes)
6. [Variáveis de ambiente](#variáveis-de-ambiente)
7. [Fluxo de autenticação e segurança](#fluxo-de-autenticação-e-segurança)
8. [Escopo funcional](#escopo-funcional)

---

## Stack principal

| Categoria | Tecnologias |
| --- | --- |
| Runtime e Server | Node.js + Fastify 5, TypeScript, TSX (watch) |
| Database & ORM | PostgreSQL, Prisma ORM, Docker (Bitnami image) |
| Storage | AWS SDK v3 (compatível com DigitalOcean Spaces / S3) |
| Autenticação & Segurança | @fastify/jwt, bcryptjs, validação com Zod |
| Build & Tools | tsup, pnpm, path aliases do `tsconfig`, Vitest, ESLint (`@zinnone/eslint-config`) |

---

## Arquitetura e organização

A estrutura segue uma separação propositada por domínio:

| Caminho | Descrição |
| --- | --- |
| `src/server.ts` | Inicia o Fastify e expõe o health check em `/api/health`. |
| `src/app.ts` | Registra middlewares (CORS, multipart, JWT) e o roteador principal. |
| `src/routes.ts` | Todas as rotas públicas e privadas, incluindo contatos, produtos, posts, cotações, banners, logos de parceiros e mídias. |
| `src/controllers/**` | Camada HTTP (entrada/saída e validação) organizada por domínio. |
| `src/use-cases/**` | Regras de negócio e orquestração do domínio. |
| `src/repositories/prisma` | Implementações que persistem no PostgreSQL. |
| `src/repositories/in-memory` | Adapters em memória para testes unitários. |
| `src/utils` e `src/config` | Helpers (por exemplo, manipulação de mídia) e configuração de ambiente/S3. |
| `prisma/` | Schema, migrations, seed e ambiente de testes e2e. |

Arquitetura orientada ao domínio com separação entre controller → use case → repository facilita trocar a camada de persistência (por exemplo, usar adapter in-memory nos testes unitários) sem tocar nas regras de negócio.

---

## Preparando o ambiente

Pré-requisitos: **Node.js 20+**, **pnpm 8+** e Docker (para subir o PostgreSQL local).

1. Instale dependências e gere os clientes Prisma:
   ```bash
   pnpm install
   ```
2. Copie o arquivo de variáveis e ajuste-o:
   ```bash
   cp .env.example .env
   ```
3. Suba o banco local:
   ```bash
   docker compose up newcycle-pg -d
   ```
4. Execute migrations e gere o schema:
   ```bash
   pnpm prisma migrate dev
   ```
5. Popule um usuário administrador padrão (usa variáveis `ADMIN_EMAIL` e `ADMIN_PASSWORD`):
   ```bash
   pnpm db:seed
   ```

> Dica: sempre que alterar o schema Prisma, rode novamente `pnpm prisma migrate dev` e comite o diretório dentro de `prisma/migrations`.

---

## Executando a aplicação

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Sobe o servidor em modo desenvolvimento com `tsx watch src/server.ts` e recarregamento instantâneo. |
| `pnpm build` | Gera o bundle em `build/` usando `tsup`. |
| `pnpm start` | Executa o bundle gerado (`node build/server.js`), indicado para produção. |
| `pnpm lint` / `pnpm lint:fix` | Lint em `src/` e correção automática seguindo `@zinnone/eslint-config`. |

Após subir em dev, o health check fica disponível em `http://localhost:3333/api/health` (porta configurável via `.env`).

---

## Testes

- `pnpm test`: roda o projeto **unit** do Vitest, que foca em `src/use-cases` usando os repositórios in-memory.
- `pnpm test:e2e`: executa os testes **e2e** definidos em `src/controllers`, inicializando o ambiente Prisma em `prisma/vitest-eviroment-prisma/prisma-test-enviroment.ts`.
- `pnpm test:coverage`: garante a cobertura mínima estabelecida.

Para os testes e2e, certifique-se de que o PostgreSQL esteja limpo ou utilize um banco dedicado em `DATABASE_URL`.

---

## Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `NODE_ENV` | Ambiente de execução (`dev`, `test`, `production`). Controla logs e validações. |
| `PORT` | Porta HTTP do Fastify (default `3333`). |
| `DATABASE_URL` | URL do PostgreSQL utilizada pelo Prisma. |
| `JWT_SECRET` | Segredo usado pelo `@fastify/jwt` para assinar tokens dos administradores. |
| `SERVER_TOKEN` | Token compartilhado com o front (Next.js) para acessar rotas públicas (`verifyServer`). Enviar em `Authorization: Bearer <token>`. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credenciais usadas pela seed para criar o usuário administrador inicial. |
| `SPACES_ENDPOINT`, `SPACES_CDN_ENDPOINT`, `SPACES_REGION` | Configuração de endpoint público/CDN do bucket S3/DigitalOcean Spaces. |
| `SPACES_BUCKET` | Nome do bucket padrão para uploads. |
| `SPACES_KEY` / `SPACES_SECRET` | Credenciais usadas pelo AWS SDK v3. |
| `SPACES_URL_TTL` | TTL (segundos) para URLs assinadas (default `900`). |

Todas as variáveis são validadas via Zod em `src/config/env.ts` no boot da aplicação; faltas ou formatos inválidos interrompem o startup.

---

## Fluxo de autenticação e segurança

- **Token do servidor (SERVER_TOKEN):** todas as rotas públicas (produtos, categorias, posts, contato, etc.) exigem o header `Authorization: Bearer <SERVER_TOKEN>` através do middleware `verifyServer`. Isso garante que somente o front autorizado consuma a API pública.
- **Token JWT:** rotas privadas (cadastro e manutenção de catálogos, cotações, banners, logos de parceiros e mídias) exigem `Authorization: Bearer <JWT>` emitido pela rota `POST /api/sessions`.
- **Uploads de mídia:** a API gera chaves temporárias e se comunica com o bucket S3/Spaces através dos clientes definidos em `src/config/spaces.ts`. URLs públicas são servidas via CDN quando configurada.
- **Validação:** todas as entradas passam por schemas Zod; erros retornam status 400 com detalhes.

---

## Escopo funcional

Funcionalidades implementadas:

- [x] CRUD de produtos, categorias, especificações, banners e logos de parceiros, com destaque e status específicos.
- [x] Catálogo de posts do blog com publicação por slug e controle de status.
- [x] Cadastro e listagem de clientes, contatos e cotações com filtros por cliente, status e data.
- [x] Autenticação de administradores, recuperação de perfil e atualização de dados.
- [x] Upload, atualização e remoção de mídias com armazenamento S3/CDN.
- [x] Exportação CSV de contatos e fluxo completo de cotações (inclusão, atualização e exclusão).

Regras e restrições de domínio:

- Cotações exigem nome, e-mail e telefone e precisam estar vinculadas a pelo menos um produto.
- Somente produtos ativos podem ser destacados.
- Posts precisam conter título, banner, conteúdo e data de publicação.
- Apenas usuários autenticados gerenciam conteúdo; visitantes autenticados apenas pelo `SERVER_TOKEN` consultam dados públicos e criam cotações.

Requisitos não funcionais atendidos:

- Código em Node.js + TypeScript com path aliases (`@/...`).
- Banco relacional PostgreSQL com Prisma e migrations versionadas em `prisma/migrations/`.
- Senhas com hash `bcrypt`, autenticação JWT, logs de acesso/erros e validação com Zod.
- Preparado para Docker (ver `docker-compose.yml` e `Dockerfile`) e com testes unitários/e2e automatizados.

---

## Próximos passos

- Acompanhe commits com Conventional Commits (`feat:`, `fix:`...) e valide lintes com `pnpm lint:fix` antes de abrir PR.
- Em alterações de schema Prisma, lembre-se de atualizar a seed, rodar `pnpm db:seed` e compartilhar instruções no PR.
- Para deploys, rode `pnpm build && pnpm start` e garanta que as variáveis sensíveis estejam presentes na infraestrutura alvo.

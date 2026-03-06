# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a Node.js + TypeScript backend for the New Cycle website, built with Fastify. It manages products, blog posts, contacts, quotes, and media assets using PostgreSQL with Prisma ORM and AWS S3-compatible storage (DigitalOcean Spaces).

## Development Commands

### Running the application
```bash
pnpm dev              # Start development server with hot reload (tsx watch)
pnpm start            # Start production server
pnpm build            # Build for production (creates build/server.js)
```

### Database operations
```bash
pnpm db:seed          # Seed the database with initial data
npx prisma migrate dev # Create and apply new migration
npx prisma studio     # Open Prisma Studio GUI
npx prisma generate   # Regenerate Prisma Client (runs automatically on postinstall)
```

### Testing
```bash
pnpm test             # Run unit tests (vitest in src/use-cases)
pnpm test:e2e         # Run E2E tests (vitest in src/controllers)
pnpm test:watch       # Run unit tests in watch mode
pnpm test:watch:e2e   # Run E2E tests in watch mode
pnpm test:ui          # Open Vitest UI
pnpm test:coverage    # Run tests with coverage report
```

### Code quality
```bash
pnpm lint             # Lint code with ESLint
pnpm lint:fix         # Fix auto-fixable linting issues
```

### Docker
```bash
docker-compose up -d  # Start PostgreSQL database
```

## Architecture

### Directory Structure
```
src/
├── controllers/          # HTTP request handlers (E2E tests here)
├── use-cases/           # Business logic (unit tests here)
│   ├── factories/       # Dependency injection factories
│   └── errors/          # Custom error classes
├── repositories/        # Data access layer
│   ├── prisma/         # Prisma implementations
│   └── in-memory/      # In-memory implementations for testing
├── middlewares/         # Fastify middleware (JWT, server token)
├── config/             # Configuration (env, prisma, spaces)
├── utils/              # Utility functions
└── @types/             # TypeScript type definitions
```

### Architectural Patterns

**Clean Architecture with Dependency Injection**:
- Controllers handle HTTP layer only (validation, request/response)
- Use cases contain all business logic
- Repositories abstract data access
- Factories in `use-cases/factories/` instantiate use cases with dependencies

**Example flow** for authenticating a user:
1. `controllers/users/users-authenticate-controller.ts` validates request
2. Calls `make-user-authenticate-use-case.ts` factory
3. Factory creates `AuthenticateUseCase` with `PrismaUsersRepository`
4. Use case executes business logic and returns data
5. Controller generates JWT and sends response

### Authentication & Authorization

Two middleware systems:
- `verifyJWT`: Validates JWT tokens for admin routes (checks `@fastify/jwt`)
- `verifyServer`: Validates `SERVER_TOKEN` for public API routes (expects `Authorization: Bearer <SERVER_TOKEN>`)

Public routes require `verifyServer`, admin routes require `verifyJWT`.

### Database Schema (Prisma)

Core models:
- `User`: Admin users with JWT authentication
- `Product`: Products with categories, specifications, gallery images, featured image
- `ProductCategory`: Product categories with slugs
- `ProductSpecification`: Key-value specs for products
- `Contact`: Customer contact information
- `Quote`: Quote requests with status workflow
- `QuoteItem`: Products included in quotes
- `Post`: Blog posts with rich text content
- `Media`: File uploads with S3 storage metadata

Key relationships:
- Products → ProductCategory (many-to-one)
- Products → Media (many-to-many via gallery, one-to-one via featuredImage)
- Quotes → Contact (many-to-one)
- Quotes → QuoteItem → Product (one-to-many → many-to-one)

### Media/File Upload System

Two-step upload process:
1. `POST /api/medias/init` - Creates Media record, returns presigned upload URL
2. Client uploads to S3 using presigned URL
3. `GET /api/medias/:id/upload` - Generates presigned URL for upload completion
4. `PATCH /api/medias/:id` - Updates media metadata (status, title, etc.)

Media is stored in DigitalOcean Spaces (S3-compatible) configured via environment variables.

### Testing Strategy

- **Unit tests**: Test use cases in isolation with in-memory repositories
- **E2E tests**: Test full request/response cycle using custom Prisma test environment
- Tests are separated via Vitest projects configuration in `vite.config.ts`
- E2E tests use `prisma/vitest-eviroment-prisma/prisma-test-enviroment.ts` for database isolation

### Path Aliases

Defined in `tsconfig.json`:
- `@/*` → `./src/*`
- `@/controllers/*` → `src/controllers/*`
- `@/config/*` → `src/config/*`
- `@/repositories/*` → `src/repositories/*`
- `@/use-cases/*` → `src/use-cases/*`

Always use these aliases for imports, never relative paths across directories.

### Environment Variables

Required variables (see `.env.example`):
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for JWT token signing
- `SERVER_TOKEN`: Static token for public API authentication
- `SPACES_*`: DigitalOcean Spaces (S3) configuration
- Optional: `ADMIN_EMAIL`, `ADMIN_PASSWORD` for seeding

All environment variables are validated via Zod schema in `src/config/env.ts`.

## Common Tasks

### Adding a new resource

1. Define Prisma model in `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name <description>`
3. Create repository interface in `src/repositories/<resource>-repository.ts`
4. Create Prisma implementation in `src/repositories/prisma/prisma-<resource>-repository.ts`
5. Create in-memory implementation in `src/repositories/in-memory/in-memory-<resource>-repository.ts`
6. Create use cases in `src/use-cases/<resource>/`
7. Create factories in `src/use-cases/factories/<resource>/`
8. Create controllers in `src/controllers/<resource>/`
9. Register routes in `src/routes.ts`

### Running a single test file

```bash
# Unit test
npx vitest run src/use-cases/users/users-authenticate.spec.ts

# E2E test
npx vitest run src/controllers/users/users-authenticate-controller.spec.ts
```

### Slug Generation

Use `makeUniqueSlug()` utility from `src/utils/make-unique-slug.ts` for generating unique slugs. This function handles slug conflicts by appending numbers.

### Rich Text Content

Posts use rich text content with HTML sanitization via `isomorphic-dompurify`. Specific tags are allowed (div, class attributes) for formatting.

### Error Handling

Custom error classes in `src/use-cases/errors/`:
- Extend base `Error` class
- Set appropriate HTTP status codes in controllers
- Global error handler in `src/app.ts` handles Zod validation errors

## Business Rules

- Products can only be featured (`isFeatured=true`) if status is `PUBLISHED`
- Quotes must have at least one `QuoteItem` (product)
- Contacts require name and phone at minimum
- Posts and products support status workflow: `DRAFT` → `PUBLISHED`
- Media has status workflow: `PENDING` → `UPLOADED` (or `ERROR`)
- Slugs must be unique (handled automatically by `makeUniqueSlug()`)

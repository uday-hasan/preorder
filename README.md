# Preorder Manager

A preorder list (filter, sort, pagination — all server-side) and a create/update form,
built with Next.js App Router + Prisma.

This repo uses two branches with two different databases:

| Branch       | Database            | Driver adapter           |
| ------------ | ------------------- | ------------------------ |
| `main`       | SQLite (local file) | `@prisma/adapter-libsql` |
| `production` | PostgreSQL          | `@prisma/adapter-pg`     |

Everything else — API routes, pages, components, validation — is identical between the
two branches. Only `prisma/schema.prisma`, `src/lib/prisma.ts`, `prisma/seed.ts`,
`package.json` (driver deps), and `.env` differ.

## Tech stack

- Next.js 16 (App Router, TypeScript)
- Tailwind CSS v4
- Prisma 7 (driver adapters — SQLite locally, PostgreSQL in production)
- shadcn/ui-style components (Radix UI + Tailwind)
- Zod for request validation
- Bun as package manager / runtime
- REST API under `/api/v1/preorders`

---

## 1. Local development (`main` branch)

Requires [Bun](https://bun.sh) installed.

\`\`\`bash
git clone <repo-url>
cd preorder-manager
git checkout main

# 1. Install dependencies

bun install

# 2. Set up your env file

cp .env.example .env

# .env should contain:

# DATABASE_URL="file:./prisma/dev.db"

# 3. Generate the Prisma client

bunx prisma generate

# 4. Create the SQLite database + table

bunx prisma db push

# 5. Seed sample data

bun run db:seed

# 6. Run the dev server

bun run dev
\`\`\`

Open http://localhost:3000 (redirects to `/preorders`).

### Local dev scripts

| Script                | What it does                                          |
| --------------------- | ----------------------------------------------------- |
| `bun run dev`         | Start the dev server                                  |
| `bun run lint`        | ESLint                                                |
| `bun run db:generate` | `prisma generate`                                     |
| `bun run db:push`     | `prisma db push` (sync schema → SQLite, no migration) |
| `bun run db:seed`     | Reset + seed sample preorders                         |
| `bun run db:studio`   | Open Prisma Studio (browse the SQLite data visually)  |

Use `db:push` on `main` — it's faster for local iteration and you don't need a real
migration history for a throwaway local SQLite file.

---

## 2. Production setup (`production` branch)

The `production` branch points at PostgreSQL instead of SQLite, and uses proper Prisma
migrations instead of `db push` (migrations are what you want in production — they're
versioned, repeatable, and reviewable, unlike `db push` which just force-syncs schema).

\`\`\`bash
git clone <repo-url>
cd preorder-manager
git checkout production

# 1. Install dependencies

bun install

# 2. Set the production DATABASE_URL

cp .env.example .env

# .env should contain a real Postgres connection string, e.g.:

# DATABASE_URL="postgresql://user:password@host:5432/preorder_manager?schema=public"

# 3. Generate the Prisma client

bunx prisma generate

# 4. Apply migrations (does NOT prompt, does NOT reset data — safe for prod)

bunx prisma migrate deploy

# 5. Build and start

bun run build
bun run start
\`\`\`

The app is now running on port 3000 (or whatever `$PORT` your host sets).

> Do **not** run `bun run db:seed` against production — it deletes all rows first. It's
> meant for local sample data only.

> Do **not** run `prisma migrate dev` or `prisma db push` against production — `migrate dev`
> can prompt for destructive resets, and `db push` has no migration history at all. Always
> use `prisma migrate deploy` for production.

### Creating a new migration

1. Make your schema change in `prisma/schema.prisma`.
2. Run `bunx prisma migrate dev --name <change-description>` against a local Postgres
   instance (e.g. `docker run -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:16`)
   to generate the SQL migration file under `prisma/migrations/`.
3. Commit the generated migration folder.
4. On deploy, run `prisma migrate deploy` to apply it.

### Environment variables (production)

| Variable       | Example                                                               |
| -------------- | --------------------------------------------------------------------- |
| `DATABASE_URL` | `postgresql://user:password@host:5432/preorder_manager?schema=public` |

If your Postgres provider uses a self-signed/managed cert and you hit an SSL handshake
error (`P1010`), set it explicitly in `src/lib/prisma.ts`:

\`\`\`ts
const adapter = new PrismaPg({
connectionString: process.env.DATABASE_URL,
ssl: { rejectUnauthorized: false },
});
\`\`\`

---

## API

All endpoints live under `/api/v1/preorders` (identical on both branches):

- `GET /api/v1/preorders?filter=all|active|inactive&sortBy=name|createdAt|startsAt|endsAt&order=asc|desc&page=1&pageSize=8`
- `POST /api/v1/preorders`
- `GET /api/v1/preorders/:id`
- `PATCH /api/v1/preorders/:id`
- `DELETE /api/v1/preorders/:id`

The list page itself reads the DB directly via a Server Component (no HTTP round trip);
the API above is what the browser-side status switch, delete button, and create/update
form call.

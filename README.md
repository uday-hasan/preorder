# Preorder Manager

A small full-stack feature: a preorder list (filter, sort, pagination — all handled
server-side) and a create/update form, built with Next.js App Router, Prisma, and SQLite.

## Tech stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Prisma 7** with the **SQLite** driver adapter (`@prisma/adapter-libsql`)
- **shadcn/ui**-style components (Radix UI primitives + Tailwind, added by hand)
- **Zod** for request validation
- **Bun** as package manager / runtime
- A small custom `fetcher` (`src/lib/fetcher.ts`) wrapping `fetch` for client calls
- REST API under `/api/v1/preorders` (Next.js Route Handlers)

## Project structure

```
prisma/
  schema.prisma        # Preorder model (SQLite)
  seed.ts               # sample data, matches the assessment screenshots
src/
  app/
    preorders/          # list, /new, /[id]/edit pages
    api/v1/preorders/    # REST API (GET/POST list, GET/PATCH/DELETE by id)
  components/
    ui/                  # shadcn-style primitives (button, input, select, switch, table, ...)
    preorders/            # feature components (table, form, filters, sort menu, pagination, ...)
  lib/
    prisma.ts             # PrismaClient singleton (libsql adapter)
    preorders.ts           # server-side data access used by the pages
    fetcher.ts              # typed fetch wrapper used by client components
    validations.ts           # zod schemas shared by all API routes
  types/preorder.ts          # shared types/constants
```

## Setup

Requires [Bun](https://bun.sh) installed locally.

```bash
# 1. Install dependencies
bun install

# 2. Copy the env file (SQLite path is already fine as-is)
cp .env.example .env

# 3. Generate the Prisma client
bunx prisma generate

# 4. Create the SQLite database + table
bunx prisma db push

# 5. Seed sample data (8 preorders, matching the assessment screenshots)
bun run db:seed

# 6. Run the app
bun run dev
```

Then open http://localhost:3000 — it redirects to `/preorders`.

> **Note on this build:** this project was put together in a sandboxed environment whose
> network egress only allows a handful of domains (npm registry, GitHub, etc.). Prisma's
> CLI needs to download a `schema-engine` binary from `binaries.prisma.sh` for `generate`,
> `db push`, and `migrate`, and that domain wasn't reachable, so those three commands
> couldn't be run/verified inside that sandbox. They're written correctly per Prisma 7's
> documented API and will work normally with regular internet access — just run steps 3–5
> above on your machine.

### Re-seeding

`bun run db:seed` always clears the table first, so it's safe to re-run any time you want
to reset back to the sample data.

### Useful scripts

| Script               | What it does                                     |
| --------------------- | ------------------------------------------------- |
| `bun run dev`         | Start the dev server                              |
| `bun run build`       | Production build                                  |
| `bun run start`       | Run the production build                           |
| `bun run db:generate` | `prisma generate`                                   |
| `bun run db:push`     | `prisma db push` (create/sync the SQLite schema)     |
| `bun run db:migrate`  | `prisma migrate dev` (if you prefer migrations)       |
| `bun run db:seed`     | Reset + seed sample preorders                          |
| `bun run db:studio`   | Open Prisma Studio                                      |
| `bun run lint`        | ESLint                                                   |

## API

All endpoints live under `/api/v1/preorders`.

- `GET /api/v1/preorders?filter=all|active|inactive&sortBy=name|createdAt|startsAt|endsAt&order=asc|desc&page=1&pageSize=8`
  — filtering, sorting, and pagination are all applied in the Prisma query, not in the client.
- `POST /api/v1/preorders` — create a preorder.
- `GET /api/v1/preorders/:id` — fetch one.
- `PATCH /api/v1/preorders/:id` — partial update (used for the status switch and the edit form).
- `DELETE /api/v1/preorders/:id` — delete.

The list page itself (`/preorders`) is a Server Component that reads the URL's search
params and queries Prisma directly (so a page refresh/shared link reproduces the exact
same filtered/sorted/paginated view); the REST API above is what client-side mutations
(status toggle, delete, create/update form) call, and is also there as a standalone API
surface per the assessment's requirements.

## Notes / assumptions

- `preorderWhen` is stored as a plain `String` column (not a native enum), since SQLite
  has no enum type — the allowed values (`regardless-of-stock`, `in-stock`,
  `out-of-stock`) are enforced in the Zod schema instead.
- The status switch and delete button update the database immediately (optimistic UI +
  toast feedback on success/failure), then `router.refresh()`s the server-rendered list.
- Selection checkboxes are client-side UI state only, per the requirements (no bulk
  actions needed).
- A loading spinner appears on "Save changes" while the create/update request is in flight.

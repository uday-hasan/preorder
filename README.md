# Preorder Manager

A preorder list (filter, sort, pagination — all server-side) and a create/update form,
built with Next.js, Prisma, and Bun.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Prisma 7 · shadcn/ui · Zod · Bun

---

## Local development setup

Requires [Bun](https://bun.sh).

```bash
git clone https://github.com/uday-hasan/preorder.git
cd preorder
bun install
cp .env.example .env
bunx prisma generate
bunx prisma db push
bun run db:seed
bun run dev
```

Open http://localhost:3000.

**Scripts:**

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `bun run dev`       | Start the dev server                 |
| `bun run lint`      | Run ESLint                           |
| `bun run db:push`   | Sync the database schema             |
| `bun run db:seed`   | Reset and load sample data           |
| `bun run db:studio` | Browse the database in Prisma Studio |

---

## Production setup

```bash
git clone https://github.com/uday-hasan/preorder.git
cd preorder
git checkout production
bun install
cp .env.example .env # set DATABASE_URL to your PostgreSQL connection string
bunx prisma generate
bunx prisma migrate deploy
bun run build
bun run start
```

The app runs on port 3000 (or `$PORT`, depending on your host).

**.env**

```
DATABASE_URL="postgresql://user:password@host:5432/preorder_manager?schema=public"
```

> Don't run `bun run db:seed` or `prisma db push` against production — `db:seed` clears
> existing data, and `db push` skips migration history. Always use `prisma migrate deploy`
> to apply schema changes safely.

---

## API

| Method   | Endpoint                | Description                           |
| -------- | ----------------------- | ------------------------------------- |
| `GET`    | `/api/v1/preorders`     | List preorders (filter/sort/paginate) |
| `POST`   | `/api/v1/preorders`     | Create a preorder                     |
| `GET`    | `/api/v1/preorders/:id` | Get a single preorder                 |
| `PATCH`  | `/api/v1/preorders/:id` | Update a preorder                     |
| `DELETE` | `/api/v1/preorders/:id` | Delete a preorder                     |

Query params for the list endpoint: `filter` (`all` | `active` | `inactive`), `sortBy`
(`name` | `createdAt` | `startsAt` | `endsAt`), `order` (`asc` | `desc`), `page`, `pageSize`.

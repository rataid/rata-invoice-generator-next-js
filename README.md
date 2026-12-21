# Invoice Generator

Builds Rata, Tanam and Vinir invoices and receipts from Metabase orders, gives each document a number, and downloads it as a PDF. People sign in with their own Metabase account.

## Tech stack

- **App:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** plain CSS modules, no UI library
- **Data:** Metabase saved questions through Metabase's MCP server (OAuth sign-in)
- **Database:** PostgreSQL 17 with Prisma 6, for document numbers and download counts
- **PDF:** jsPDF and jspdf-autotable
- **Tests:** Vitest
- **Tooling:** pnpm, Docker and Docker Compose

## Run with Docker

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | Value |
|---|---|
| `METABASE_URL` | your Metabase address |
| `SESSION_SECRET` | 32+ random characters (`openssl rand -base64 32`) |
| `APP_URL` | `http://localhost:3000` |
| `POSTGRES_USER` | any user name except `postgres` |
| `POSTGRES_PASSWORD` | letters and digits only |
| `POSTGRES_DB` | `db` |

```bash
docker compose up --build
```

Open <http://localhost:3000> and sign in with Metabase. Migrations run on start. The database lives in the `postgres_data` volume: `docker compose down` keeps it, `docker compose down -v` deletes it.

## Run without Docker

You need Node 20+, pnpm and a Postgres database.

```bash
pnpm install
cp .env.example .env.local
```

In `.env.local` set `METABASE_URL`, `SESSION_SECRET` and `DATABASE_URL` (`postgresql://USER:PASSWORD@localhost:5432/db`). Then create the tables and start:

```bash
set -a; . ./.env.local; set +a
pnpm prisma migrate deploy
pnpm dev
```

Open <http://localhost:3000>.

## Metabase

Each user needs access to the collection with questions 1962-1971, data permissions on what those questions read, and MCP access. Metabase must accept `<APP_URL>/api/auth/callback` as a redirect address.

## Other commands

`pnpm build`, `pnpm start`, `pnpm typecheck`, `pnpm test`. Do not run `pnpm build` while `pnpm dev` is running; if the dev server breaks, stop it, delete `.next` and start again.

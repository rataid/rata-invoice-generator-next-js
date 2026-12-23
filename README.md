# Invoice Generator

Builds Rata, Tanam and Vinir invoices and receipts from Metabase orders, gives each document a number, and downloads it as a PDF.

## Tech stack

- **App:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** plain CSS modules, no UI library
- **Data:** Metabase saved questions through the Metabase REST API (API key)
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
| `METABASE_API_KEY` | API key from Metabase (Admin > Authentication > API keys) |
| `APP_USERNAME` | user name for the app's login page |
| `APP_PASSWORD` | password for the app's login page |
| `POSTGRES_USER` | any user name except `postgres` |
| `POSTGRES_PASSWORD` | letters and digits only |
| `POSTGRES_DB` | `db` |

```bash
docker compose up --build
```

Open <http://localhost:3000>. Migrations run on start. The database lives in the `postgres_data` volume: `docker compose down` keeps it, `docker compose down -v` deletes it.

## Run without Docker

You need Node 20+, pnpm and a Postgres database.

```bash
pnpm install
cp .env.example .env.local
```


```bash
set -a; . ./.env.local; set +a
pnpm prisma migrate deploy
pnpm dev
```

Open <http://localhost:3000>.

## Metabase

The API key's group needs access to the collection with questions 1962-1971 and data permissions on what those questions read.

## Other commands

`pnpm build`, `pnpm start`, `pnpm typecheck`, `pnpm test`. Do not run `pnpm build` while `pnpm dev` is running; if the dev server breaks, stop it, delete `.next` and start again.

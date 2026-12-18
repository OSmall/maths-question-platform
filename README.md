# Maths Question Platform

A platform for independent maths practice. Authors publish questions and worked solutions in Payload, and students practise in Study Sessions. The app uses Next.js, Payload CMS, Neon Postgres and Vercel Blob.

## Start here

- [LLM wiki in Notion](https://app.notion.com/p/436146f7d19781bbb7b5f000c630362c) explains the business strategy, team, student MVP, roadmap and question authoring.
- [Glossary](GLOSSARY.md) defines the shared language. [Decision records](docs/adr/) explain durable design choices.
- [Issue tracker and planning](docs/agents/issue-tracker.md) explains how GitHub Issues, the Maths Project board and Notion meeting notes fit together.
- [AGENTS.md](AGENTS.md) documents repository conventions, schema changes and verification.

## Local development

Install Bun and start Docker Desktop with Docker Compose v2 on Windows or macOS. Docker Engine with Compose v2 also works on Linux. From a fresh checkout, run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open [the local app](http://localhost:3000) or [Payload admin](http://localhost:3000/admin).

`bun run dev` starts or reuses PostgreSQL 17 at `127.0.0.1:5432`, applies pending migrations, and starts Next.js. Port 5432 must be available. The database lives in a Docker volume for this checkout. Payload uploads and the local signing secret live in the ignored `.local` directory. `bun run db:stop` stops PostgreSQL and retains the volume. Start the dev server again to resume work.

The Next.js development server runs on Bun. Playwright uses Node.js for its test runner. If `node` is absent from `PATH`, Bun fetches and caches the platform's Node.js 24 binary when you run the browser suite or install Chromium.

Seeding is opt-in. Run `bun run db:seed` to start the local database if needed, apply pending migrations, and add the original sample data. It adds 19 Questions including two drafts, an uploaded diagram, version history, taxonomy, coverage and two Study Sessions. It leaves existing sample records in place on rerun. Sign in at `/admin` as `admin@maths.example` or at `/login` as `student@maths.example` using `Local-Maths-2026!`. For an empty database without the seed, create the first admin at `/admin`.

### Connect a database client

In WebStorm or another PostgreSQL client, use host `127.0.0.1`, port `5432`, and `postgres` for the database, username, and password. If your client accepts a PostgreSQL connection URL, use:

```text
postgresql://postgres:postgres@127.0.0.1:5432/postgres
```

## Code map

- [`src/app`](src/app/) contains the Next.js routes and server actions. The frontend contains student Study Sessions and the admin question preview.
- [`src/lib`](src/lib/) contains domain schemas, services, repositories and mappings.
- [`src/payload`](src/payload/) contains CMS collections, authoring tools and access rules. [`src/migrations`](src/migrations/) contains the checked-in schema migrations.
- [`tests`](tests/) contains unit, Payload integration and Playwright tests.

## Verification and database changes

For the browser suite, run `bun run test:e2e:install` once (on Linux pass `--with-deps` to install the system libraries too). Run `bun run typecheck`, `bun run lint` and `bun run test`. Integration and browser tests each create a fresh local PostgreSQL 17 instance and temporary media directory, apply migrations, and remove those resources afterward. The browser suite builds the app before it starts the server.

Start Docker Desktop or your local Docker Engine before running integration or browser tests. `docker version` should show a Server section once the engine is ready.

For focused runs, use `bun run test:unit`, `bun run test:int tests/int/api.test.ts` or `bun run test:e2e --grep 'logs in a student'`. `bun run migrate` and `bun run migrate:create` target this checkout's local database. See [the repository verification and migration rules](AGENTS.md).

The browser workflows run on all supported platforms. Screenshot assertions use the checked-in Windows baselines on Windows.

Vercel runs `bun run ci:build` with the deployment's configured database and Blob credentials. See [the migration rehearsal process](docs/adr/0011-check-changes-before-production-migrations.md) and [UUID cutover notes](docs/payload-uuid-cutover.md).

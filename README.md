# Maths Question Platform

A platform for independent maths practice. Authors publish questions and worked solutions in Payload, and students practise in Study Sessions. The app uses Next.js, Payload CMS, Neon Postgres and Vercel Blob.

## Start here

- [LLM wiki in Notion](https://app.notion.com/p/436146f7d19781bbb7b5f000c630362c) explains the business strategy, team, student MVP, roadmap and question authoring.
- [Glossary](GLOSSARY.md) defines the shared language. [Decision records](docs/adr/) explain durable design choices.
- [Issue tracker and planning](docs/agents/issue-tracker.md) explains how GitHub Issues, the Maths Project board and Notion meeting notes fit together.
- [AGENTS.md](AGENTS.md) documents repository conventions, schema changes and verification.

## Local development

Use Bun and a checkout linked to the Vercel project. Install dependencies, pull the Development variables and start Next.js.

```sh
bun install
bunx vercel env pull .env.local --environment=development
bun run dev
```

Open [the local app](http://localhost:3000) or [Payload admin](http://localhost:3000/admin).

The Vercel Development pull supplies the app settings in `.env.local`, including `APP_ENV=local` and the development database connection. Unit and integration scripts set their own `APP_ENV`. See [the environment schema](src/env.ts) for the required variable names.

## Code map

- [`src/app`](src/app/) contains the Next.js routes and server actions. The frontend contains student Study Sessions and the admin question preview.
- [`src/lib`](src/lib/) contains domain schemas, services, repositories and mappings.
- [`src/payload`](src/payload/) contains CMS collections, authoring tools and access rules. [`src/migrations`](src/migrations/) contains the checked-in schema migrations.
- [`tests`](tests/) contains unit, Payload integration and Playwright tests.

## Verification and database changes

Run lint, build and the applicable tests for code changes. Use `bun run test:unit`, `bun run test:int` or `bun run test:e2e` for a focused suite. Follow [the repository verification and migration rules](AGENTS.md) for schema and user-flow changes.

Vercel runs `bun run ci:build`, which applies migrations before building. See [the Payload smoke test runbook](docs/payload-smoke-tests.md) for real Neon verification and [the UUID cutover notes](docs/payload-uuid-cutover.md) for the historical migration procedure.

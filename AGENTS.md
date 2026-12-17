# AGENTS.md

## Verification

- Before running database-backed commands, check their effective target. Today's `bun run test` includes E2E.
  E2E and `bun run smoke:payload` can write fixtures to the application database selected by local configuration.
  Use a disposable database and isolated media for these runs. Never point fixture writers at production.
- Use the named test scripts, including for focused runs. Bare `bun test` bypasses the integration preload.
  [Local PostgreSQL](docs/adr/0010-isolate-development-and-tests.md) and
  [required checks](docs/adr/0011-check-changes-before-production-migrations.md) describe planned changes.
- For meaningful code changes, run `bun run lint`, `bun run build`, and/or `bun run test`.
- If UI or user flows change, run `bun run test:e2e`.
- When behavior is unclear, start with the smallest documented behavior, confirm it with a focused test or inspection,
  and build up from there. Do not assume third-party or framework behavior; check the official docs first, then verify
  the observed shape in code before layering on broader integration tests.

## Test Architecture

- Characterise existing behaviour before changing it. Test the smallest public interface that proves the rule.
  Record intended differences. Cover invalid combinations with type assertions where possible.
- Unit tests live under `tests/unit` and run with `bun run test:unit`. They should keep business logic fast and isolated,
  using mocked repositories or pure domain/service inputs rather than Payload or database state.
- Integration tests live under `tests/int` and run with `bun run test:int`. They boot Payload against an in-memory PGlite
  database through `tests/int/setup-int-test.ts`, apply the checked-in migrations, and exercise repository/service behavior
  against real Payload collections and hooks.
- End-to-end tests run with `bun run test:e2e`. They use Playwright against the Next.js app and should be reserved for UI
  flows or cross-boundary behavior that cannot be covered reliably at the unit or integration level.
- Integration tests use `@electric-sql/pglite-socket` as a lightweight Postgres substitute. PGlite is fundamentally
  single-connection and the socket server defaults to one connection/no concurrency, while Payload's local Postgres adapter
  uses a normal connection pool. Avoid concurrent integration-test database writes such as `Promise.all` around
  `payload.create`/`payload.update`; create fixture data sequentially unless the test is specifically validating concurrency
  against an explicitly selected disposable PostgreSQL database.

## Frontend Browser Access

- Playwright MCP is available for interactive frontend inspection; before using it against the local app, check whether `http://localhost:3000` is reachable.
- If the app is not running and browser access is needed, start it with `bun run dev` and wait for `localhost:3000` before navigating.

## Repo Context

- This project uses Neon branch-based environments with Vercel previews.
- The default Neon branch is `staging`, so preview database branches are created from `staging`.
- The `production` database branch is a separate root branch, not a child of `staging`.
- There is a `vercel-dev` branch used for local development environments. This is a child of `staging`.

## Generated Files and Schema Work

- Do not manually edit generated files such as `src/payload/payload-types.ts`.
- After changing Payload collections, blocks, or fields, regenerate artifacts with `bun run generate:types` and
  `bun run generate:importmap` when needed.
- For Payload schema or data-model changes, create a migration with `bun run migrate:create`.
  - When pushing a commit that contains these Payload changes, the preview deployment needs this migration created to
    deploy properly.
  - Payload's automatic DB migration push is turned off in the local environment. When making a change to the schema,
    run `bun run migrate` against the intended local database.
- Vercel's `ci:build` runs migrations before the application build. Rehearse populated upgrades and recovery
  before release. Obtain explicit approval for production data or schema changes before triggering deployment.

## Project Code Shape

Apply these conventions to new and changed code. Migrate one operation at a time. Use the
[glossary](GLOSSARY.md) and [capability boundaries](docs/adr/0004-organise-code-by-capability.md).

| Area | Responsibility |
| --- | --- |
| Domain | Own pure rules and immutable domain values. Define each rule once. |
| Application | Coordinate operations through focused interfaces independent of Next.js and Payload. |
| Payload | Map records, enforce access and write invariants, select fields and manage transactions through supported APIs. Reserve direct database work for migrations. |
| Pages and actions | Parse input, authenticate, translate failures and handle Next.js navigation such as `notFound()`. |
| Presentation | Prepare safe view data on the server. Keep answer keys out of attempts, including serialised props. |

- [Parse at boundaries](docs/adr/0005-parse-domain-values-at-boundaries.md). Derive types from schemas.
  Preserve distinct IDs, one-based positions and zero-based indexes. Prefer discriminated unions and exhaustive
  matching. Check constraints such as membership against the actual locked version.
- Return [expected failures](docs/adr/0006-return-expected-failures-as-values.md) as operation-specific tagged
  values in `neverthrow` Results. Handle every case. Propagate unexpected exceptions and invariant failures.
- Preserve invariants across retries, stale pages and competing writes. Verify committed results on real PostgreSQL.
  Student operations always require ownership, including for admins. Keep administrative editing separate.
- Consider the cost across a complete workflow. Avoid reading or rewriting every entry for each submission.
  Prefer simple Payload queries and measure before adding complexity. Share domain knowledge where it is the same.
- In project source, prefer object spread over `.extend()` when composing Zod object schemas.
  Use plain shape objects or `Schema.shape` as appropriate.
- Prefer Zod 4 top-level format validators such as `z.email()`, `z.uuid()`, and `z.iso.datetime()` over deprecated
  string method validators.
- Do not import Payload collection config into domain schemas just to avoid duplicated literals. Keep domain and Payload
  schema layers separate.

## UI Philosophy

- Use shadcn/ui components.
  - Install them via the CLI.
  - They are kept pure by touching them as little as possible, sometimes just adding functionality.
  - Styling of the components are handled at the project level.
- Dark mode and light mode UX should both be considered when designing UI. They should both look good.
- Prefer the use of server components whenever possible
- Make everything React Server Components (RSC) if possible. Reserve client components for tiny client-only behavior,
  e.g. a submit button showing pending state during a server action.
- If a POC depends on state that does not exist yet, do not invent client-side state. Pass temporary state through
  searchParams in a shape that can later be replaced by DB-backed state.
- Keep services/domain canonical. After canonical data is fetched, server UI components may decide display concerns such
  as seeded ordering and SSR review rendering.
- Prefer server actions for sending client data to the server.
  - Always implement server actions through `next-safe-action`, including auth and no-input actions.
  - Always use `next-safe-action` schemas to validate incoming data before server actions reach business logic.
- Parse search parameters in the page and pass data to components. Keep business rules out of components.

## Official Docs

- Bun: https://bun.sh/docs
- Next.js App Router: https://nextjs.org/docs/app
- Payload CMS: https://payloadcms.com/docs
- shadcn/ui: https://ui.shadcn.com/docs

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

This repo uses a single-context layout. See `docs/agents/domain.md`.

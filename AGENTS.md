# AGENTS.md

## Architecture

### Runtime

- Run the local Next.js app on Bun for development, builds, and serving the built app.
  Get Oliver Small's approval before adding or expanding use of a second JavaScript runtime, including automatic
  downloads for tools. See the [Bun documentation](https://bun.sh/docs).

### Application boundaries

Use the [project glossary](GLOSSARY.md) and [capability boundaries](docs/adr/0004-organise-code-by-capability.md)
when changing an operation. Migrate one operation at a time.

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

### Frontend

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

See the [Next.js App Router](https://nextjs.org/docs/app) and [shadcn/ui](https://ui.shadcn.com/docs) documentation.

## Development and verification

### Local development

- `bun run dev`, `bun run db:seed` and `bun run migrate` use the checkout's persistent local PostgreSQL volume.
  See the [local PostgreSQL decision](docs/adr/0010-isolate-development-and-tests.md).
- Check that `http://localhost:3000` is reachable before inspecting the local app with Playwright MCP.
  If the app is down and browser access is needed, start it with `bun run dev` and wait for the URL to respond.

### Running checks

- Before running database-backed commands, check their effective target. The named integration and E2E scripts each
  provision their own local PostgreSQL 17 database and media directory. `bun run test` includes E2E.
- Use the named test scripts, including for focused runs. Bare `bun test` bypasses the integration preload.
  See the [required checks decision](docs/adr/0011-check-changes-before-production-migrations.md).
- For meaningful code changes, run `bun run lint`, `bun run build`, and/or `bun run test`.
- If UI or user flows change, run `bun run test:e2e`.
- When behavior is unclear, start with the smallest documented behavior, confirm it with a focused test or inspection,
  and build up from there. For third-party or framework behavior, check the official docs first, then verify
  the observed shape in code before layering on broader integration tests.

### Test design

- Characterise existing behaviour before changing it. Test the smallest public interface that proves the rule.
  Record intended differences. Cover invalid combinations with type assertions where possible.
- Unit tests live under `tests/unit` and run with `bun run test:unit`. They should keep business logic fast and isolated,
  using mocked repositories or pure domain/service inputs rather than Payload or database state.
- Integration tests live under `tests/int` and run with `bun run test:int`. The runner applies the checked-in migrations
  to a fresh PostgreSQL database and `tests/int/setup-int-test.ts` boots Payload to exercise repository/service behavior
  against real Payload collections and hooks.
- End-to-end tests run with `bun run test:e2e`. They use Playwright against the Next.js app and should be reserved for UI
  flows or cross-boundary behavior that cannot be covered reliably at the unit or integration level.
- Create fixture prerequisites in order. In a fresh database, create an admin before creating Students. Exercise competing
  writes explicitly when concurrency is the behavior under test.

### Commit messages

- Start commit subjects with `#N`, where `N` is the GitHub issue number for the work.
  Follow the prefix with a space and a short summary. For example, `#40 Document the Bun runtime`.

## Schema and deployment

### Payload schema changes

- Do not manually edit generated files such as `src/payload/payload-types.ts`.
- After changing Payload collections, blocks, or fields, regenerate artifacts with `bun run generate:types` and
  `bun run generate:importmap` when needed.
- For Payload schema or data-model changes, create a migration with `bun run migrate:create`.
  - When pushing a commit that contains these Payload changes, the preview deployment needs this migration created to
    deploy properly.
  - Payload's automatic DB migration push is turned off. Apply schema changes in this checkout with `bun run migrate`
    or restart `bun run dev`.

See the [Payload documentation](https://payloadcms.com/docs).

### Remote environments

- Vercel previews use Neon branches created from `staging`, the default Neon branch.
- Neon `production` is a separate root branch. The `vercel-dev` branch descends from `staging` and serves local
  development environments that use Neon.
- For an approved remote rehearsal, review the target before running `bun run payload migrate`.
- Vercel's `ci:build` runs migrations before the application build. Rehearse populated upgrades and recovery
  before release. Obtain explicit approval for production data or schema changes before triggering deployment.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

This repo uses a single-context layout. See `docs/agents/domain.md`.

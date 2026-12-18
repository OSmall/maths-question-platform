# Isolate development and tests

Decision for [#40](https://github.com/OSmall/maths-question-platform/issues/40). See the [repository setup](../../README.md) for commands.

A browser run can write fixtures to an application database selected by local environment files. PGlite is convenient for serial tests but cannot establish that competing PostgreSQL writes are safe. Give development and tests separate storage and make the common path independent of cloud credentials.

## Development

Use Docker Compose with PostgreSQL 17. From a fresh checkout with Bun and Docker, `bun run dev` starts or reuses a healthy local database, applies pending migrations and starts Next.js. Persist development data across restarts. Use local filesystem media and local configuration. Require no Vercel link, Neon account or IDE settings. Keep commands portable across Windows, macOS and Linux.

Make `bun run db:seed` optional and repeatable. Create the first admin before creating a Student. Include taxonomy, coverage, sessions and about 15–20 representative Questions spanning response types, prompt combinations, methods, media, drafts and older versions. Use original or cleared content in the public repository. Exclude private records and credentials.

## Automated tests

Give each database-backed suite its own disposable PostgreSQL database and isolated media. Pass the connection directly to every consumer, including migration setup, build, app server and browser workers. Arrange configuration before loading Payload. Fail closed if setup fails. Focused tests use the same isolation. Clean up even after a failure. Explicitly target any separate remote rehearsal.

| Suite | What it proves |
| --- | --- |
| `test:unit` | Pure behaviour, properties and operations with small fakes. |
| `test:int` | Payload persistence, hooks, access, populated migrations, transactions and competing writes on real PostgreSQL. |
| `test:e2e` | Browser behaviour across boundaries, including Live Preview and Student workflows. Existing visual baselines run on Windows. The pinned Linux visual baseline belongs to the [CI work](0011-check-changes-before-production-migrations.md). |

Keep type assertions in type checking. The fixture-writing smoke command has been retired. Integration tests cover UUIDs, versions, coverage, media and Study Session relationships through Payload and the service APIs.

On Windows with Bun 1.3.11, the same focused integration run with one test selected and two migrations took 12.33 seconds on PGlite and 12.43 seconds on Docker PostgreSQL 17, including container creation and cleanup. Both used an already installed dependency set and a downloaded PostgreSQL image.

An isolated empty-database run confirmed that competing first-user creations can grant an unintended admin role. The seed and test setup now finish creating an admin before creating Students.

Verify a cold start, restart, seed rerun, isolated focused test, failed setup and full run. Include a harmless decoy application connection and verify no fixtures reach it. Check upload and reload locally and exercise the first-user race from an empty database.

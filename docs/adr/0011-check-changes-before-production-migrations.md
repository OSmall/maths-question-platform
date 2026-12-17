# Check changes before production migrations

Target for [#41](https://github.com/OSmall/maths-question-platform/issues/41) and [#48](https://github.com/OSmall/maths-question-platform/issues/48). The existing Vercel build runs `payload migrate` before `bun run build`. A failed build can therefore leave the database ahead of the deployed application. A promotion check comes too late to prevent that migration.

## Automated checks

Use GitHub Actions on pull requests and pushes to `main`. Run the same commands as local development with [isolated test resources](0010-isolate-development-and-tests.md) and no deployment credentials.

- `bun run test:fast` checks types, lint and unit tests.
- `bun run test` includes the fast checks, integration and browser suites exactly once. Reuse the Playwright application build.
- Keep each suite independently runnable. Establish a green baseline and review intended screenshot changes.

Require a pull request and passing checks before merge to `main`, without requiring a second reviewer. Demonstrate that a deliberately failing check prevents merge. Keep Vercel previews and the main deployment integration. Checks on a push to `main` give feedback after merge. They cannot enforce the pre-merge requirement.

## Populated migrations

1. Start from the previous schema and known records. Run the actual migrations and read through Payload. Compare counts and identities, ordering, current and draft content, version history, media, taxonomy, locks, raw responses, timestamps and original marks. Test recovery and the previous application's behaviour against the upgraded schema.
2. Rehearse from a local checkout on a dedicated Neon branch with representative historical data. Independently rehearse through a Vercel preview. Verify ancestry first. Preview branches normally descend from `staging`. Production is a separate root, so a successful preview alone cannot demonstrate production compatibility.
3. Inventory production exceptions read-only. Record expected presentation changes separately from lost or altered data. Stop on unexplained differences. Record the source revision, targets, comparisons, recovery procedure, cleanup and release decision on [#38](https://github.com/OSmall/maths-question-platform/issues/38). State whether the change is ready for production or what still needs to be fixed or verified. Never publish private data.
4. Keep changes compatible with the running application while backfilling and switching readers. Separate destructive cleanup until reconciliation and recovery are proven. Obtain explicit approval for the specific production write before merging a change that triggers it. A passing check does not authorise that write.

State the checkout, branch, target, fixtures and cleanup before remote work. The documentation change adopting this decision introduces no migrations, workflows or repository settings.

import { isAbsolute } from 'node:path'

import { postgresHost, postgresUser, testDatabaseName } from '../scripts/postgres-target'

export function requireIsolatedTestEnvironment(suite: 'integration-test' | 'test') {
  const { APP_ENV, DATABASE_URL, PAYLOAD_MEDIA_DIR, PLATFORM_TEST_ID } = process.env
  const databaseUrl = DATABASE_URL && URL.canParse(DATABASE_URL) ? new URL(DATABASE_URL) : undefined
  if (
    APP_ENV !== suite ||
    !PLATFORM_TEST_ID ||
    !/^[a-f0-9]{16}$/.test(PLATFORM_TEST_ID) ||
    databaseUrl?.protocol !== 'postgresql:' ||
    databaseUrl.hostname !== postgresHost ||
    !databaseUrl.port ||
    databaseUrl.username !== postgresUser ||
    !/^[a-f0-9]{64}$/.test(databaseUrl.password) ||
    databaseUrl.pathname !== `/${testDatabaseName(PLATFORM_TEST_ID)}` ||
    databaseUrl.search ||
    !PAYLOAD_MEDIA_DIR ||
    !isAbsolute(PAYLOAD_MEDIA_DIR)
  ) {
    throw new Error(
      `Run the suite with bun run ${suite === 'integration-test' ? 'test:int' : 'test:e2e'} to provision isolated PostgreSQL and media.`,
    )
  }
}

import { randomBytes } from 'node:crypto'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import lockfile from 'proper-lockfile'

import { appEnvironment, localPostgres, run } from './local-postgres'
import { nodeCommand } from './node-runtime'
import { testDatabaseName } from './postgres-target'

const [suite, ...args] = process.argv.slice(2)
if (suite !== 'int' && suite !== 'e2e') throw new Error('Choose test:int or test:e2e.')

const id = randomBytes(8).toString('hex')
const database = testDatabaseName(id)
const postgres = await localPostgres(`maths-test-${id}`, database, randomBytes(32).toString('hex'))
const scratch = await mkdtemp(join(tmpdir(), 'maths-test-'))
const mediaDir = join(scratch, 'media')
const abort = new AbortController()
const onInterrupt = () => abort.abort(new Error('Test run interrupted.'))
process.on('SIGINT', onInterrupt)
process.on('SIGTERM', onInterrupt)
let releaseBuild: Awaited<ReturnType<typeof lockfile.lock>> | undefined

try {
  if (suite === 'e2e') {
    // Playwright's web server and its Next build share a checkout-local output directory.
    releaseBuild = await lockfile.lock('.next-e2e', { realpath: false })
  }
  await mkdir(mediaDir)
  const databaseUrl = await postgres.start(abort.signal)
  const env = {
    ...appEnvironment({
      appEnv: suite === 'int' ? 'integration-test' : 'test',
      databaseUrl,
      mediaDir,
      payloadSecret: randomBytes(32).toString('hex'),
      appUrl: suite === 'int' ? 'http://localhost:3000' : 'http://127.0.0.1:3100',
    }),
    PLATFORM_TEST_ID: id,
    PLATFORM_E2E_BUILD: suite === 'e2e' ? '1' : '',
  }

  const options = { signal: abort.signal }
  await run(['bun', 'run', '--bun', 'payload', '--disable-transpile', 'migrate'], env, options)
  if (suite === 'int') {
    const files = args.some((arg) => /(?:^|[\\/])tests[\\/]int(?:[\\/]|$)/.test(arg))
      ? []
      : ['tests/int']
    await run(
      [
        'bun',
        '--no-env-file',
        'test',
        '--preload',
        'tests/int/setup-int-test.ts',
        ...files,
        ...args,
      ],
      env,
      options,
    )
  } else {
    await run(
      [
        ...nodeCommand(),
        'node_modules/playwright/cli.js',
        'test',
        '--config=playwright.config.ts',
        ...args,
      ],
      env,
      options,
    )
  }
} finally {
  try {
    await postgres.dispose()
  } finally {
    try {
      await rm(scratch, { recursive: true, force: true })
    } finally {
      process.off('SIGINT', onInterrupt)
      process.off('SIGTERM', onInterrupt)
      await releaseBuild?.()
    }
  }
}

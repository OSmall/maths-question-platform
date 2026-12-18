import { createHash, randomBytes } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import lockfile from 'proper-lockfile'

import { appEnvironment, localPostgres, run } from './local-postgres'

const [command, ...args] = process.argv.slice(2)
if (
  command !== 'dev' &&
  command !== 'preview' &&
  command !== 'seed' &&
  command !== 'payload' &&
  command !== 'stop'
) {
  throw new Error(`Unknown local command: ${command}`)
}
const localDir = resolve('.local')
const project = `maths-dev-${createHash('sha256').update(localDir).digest('hex').slice(0, 12)}`
const mediaDir = resolve(localDir, 'media')
const secretFile = resolve(localDir, 'secret')
const setupLock = resolve(localDir, 'setup')

await mkdir(mediaDir, { recursive: true })
const releaseSetup = await lockfile.lock(localDir, { lockfilePath: setupLock })
let env: ReturnType<typeof appEnvironment> | undefined

try {
  try {
    await writeFile(secretFile, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) throw error
  }
  const payloadSecret = (await readFile(secretFile, 'utf8')).trim()
  if (!/^[a-f0-9]{64}$/.test(payloadSecret))
    throw new Error(`Invalid local secret in ${secretFile}`)
  const postgres = await localPostgres(project, 'postgres', 'postgres', {
    user: 'postgres',
    hostPort: 5432,
  })

  if (command === 'stop') {
    await postgres.stop()
  } else {
    env = appEnvironment({
      appEnv: 'local',
      databaseUrl: await postgres.start(),
      mediaDir,
      payloadSecret,
      appUrl: 'http://localhost:3000',
    })

    await run(
      [
        'bun',
        'run',
        '--bun',
        'payload',
        '--disable-transpile',
        ...(command === 'payload' ? args : ['migrate']),
      ],
      env,
    )
    if (command === 'seed') {
      Object.assign(process.env, env, { DISABLE_PAYLOAD_HMR: 'true' })
      const { seedLocalData } = await import('./seed')
      await seedLocalData()
    }
  }
} finally {
  await releaseSetup()
}

// Match the Payload CLI lifecycle after the seed releases its connection and setup lock.
if (command === 'seed') process.exit(0)

if (command === 'dev' && env) {
  // Turbopack creates its aliases after startup. Give Bun their directory up front.
  const devModulesDir = resolve('.next/dev/node_modules')
  await mkdir(devModulesDir, { recursive: true })
  await run(['bun', '--bun', 'next', 'dev', '--hostname', 'localhost', '--port', '3000', ...args], {
    ...env,
    NODE_PATH: devModulesDir,
  })
} else if (command === 'preview' && env) {
  await run(['bun', 'run', '--bun', 'build'], env)
  await run(
    ['bun', 'run', '--bun', 'start', '--hostname', 'localhost', '--port', '3000', ...args],
    env,
  )
}

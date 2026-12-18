import { resolve } from 'node:path'

import { postgresHost, postgresUser } from './postgres-target'

export async function run(
  command: string[],
  env = process.env,
  { capture = false, signal }: { capture?: boolean; signal?: AbortSignal } = {},
) {
  signal?.throwIfAborted()
  const child = Bun.spawn(command, {
    env,
    signal,
    stdin: 'inherit',
    stdout: capture ? 'pipe' : 'inherit',
    stderr: 'inherit',
  })
  const output = capture ? await new Response(child.stdout).text() : undefined
  const exit = await child.exited
  if (exit !== 0) throw new Error(`${command.slice(0, 2).join(' ')} exited with code ${exit}`)
  return output?.trim() ?? ''
}

export async function localPostgres(
  project: string,
  database: string,
  password: string,
  { hostPort = 0, user = postgresUser }: { hostPort?: number; user?: string } = {},
) {
  const context = await run(['docker', 'context', 'show'], process.env, { capture: true })
  const endpoint = await run(
    ['docker', 'context', 'inspect', context, '--format', '{{.Endpoints.docker.Host}}'],
    process.env,
    { capture: true },
  )
  if (!/^(npipe|unix):\/\//.test(endpoint)) {
    throw new Error('Select a local Docker context before running the platform package scripts.')
  }

  try {
    await run(
      ['docker', '--context', context, 'version', '--format', '{{.Server.Version}}'],
      process.env,
      {
        capture: true,
      },
    )
  } catch (cause) {
    throw new Error(
      `Docker Engine is unavailable in context "${context}". Start Docker Desktop or your local Docker Engine, then retry once \`docker version\` shows a Server section.`,
      { cause },
    )
  }

  const composeEnv = {
    ...process.env,
    COMPOSE_DISABLE_ENV_FILE: '1',
    PLATFORM_POSTGRES_DB: database,
    PLATFORM_POSTGRES_USER: user,
    PLATFORM_POSTGRES_PASSWORD: password,
    PLATFORM_POSTGRES_HOST_PORT: String(hostPort),
  }
  const compose = (args: string[], options?: Parameters<typeof run>[2]) =>
    run(
      [
        'docker',
        '--context',
        context,
        'compose',
        '--project-directory',
        '.',
        '-f',
        'docker/local-postgres.compose.yaml',
        '-p',
        project,
        ...args,
      ],
      composeEnv,
      options,
    )

  return {
    async start(signal?: AbortSignal) {
      await compose(['up', '-d', '--wait', '--wait-timeout', '120', 'postgres'], { signal })
      const address = await compose(['port', 'postgres', '5432'], { capture: true, signal })
      const [host, port, extra] = address.split(':')
      if (host !== postgresHost || !/^\d+$/.test(port) || extra !== undefined) {
        throw new Error('Compose did not publish PostgreSQL on an IPv4 loopback port.')
      }
      if (hostPort !== 0 && Number(port) !== hostPort) {
        throw new Error(`Compose published PostgreSQL on port ${port} instead of ${hostPort}.`)
      }
      return `postgresql://${user}:${password}@${address}/${database}`
    },
    stop: () => compose(['stop', 'postgres']),
    dispose: () => compose(['down', '--volumes']),
  }
}

export function appEnvironment(options: {
  appEnv: 'local' | 'test' | 'integration-test'
  databaseUrl: string
  mediaDir: string
  payloadSecret: string
  appUrl: string
}) {
  return {
    ...process.env,
    APP_ENV: options.appEnv,
    DATABASE_URL: options.databaseUrl,
    PAYLOAD_CONFIG_PATH: resolve('src/payload/payload.config.ts'),
    PAYLOAD_MEDIA_DIR: options.mediaDir,
    PAYLOAD_SECRET: options.payloadSecret,
    PAYLOAD_DROP_DATABASE: 'false',
    NEXT_PUBLIC_PAYLOAD_URL: options.appUrl,
    BLOB_READ_WRITE_TOKEN: '',
    PLATFORM_E2E_BUILD: '',
    DISABLE_PAYLOAD_HMR: options.appEnv === 'local' ? '' : 'true',
    VERCEL_ENV: '',
    NODE_OPTIONS: '--no-deprecation',
  }
}

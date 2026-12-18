import { afterAll } from 'bun:test'

import { USER_ROLES } from '@/lib/auth/roles'

import { requireIsolatedTestEnvironment } from '../isolated-test-environment'

requireIsolatedTestEnvironment('integration-test')

const [{ getPayload }, { default: config }] = await Promise.all([
  import('payload'),
  import('@payload-config'),
])
export const payload = await getPayload({ config })

afterAll(async () => {
  await payload.destroy()
})

await payload.create({
  collection: 'users',
  depth: 0,
  data: {
    email: 'integration-admin@example.com',
    password: 'Payload-integration-password',
    roles: [USER_ROLES.admin],
  },
})

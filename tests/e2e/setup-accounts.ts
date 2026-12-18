import { USER_ROLES } from '@/lib/auth/roles'

import { requireIsolatedTestEnvironment } from '../isolated-test-environment'
import { adminEmail, password, studentEmail } from './accounts'

export default async function setupAccounts() {
  requireIsolatedTestEnvironment('test')
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
  ])
  const payload = await getPayload({ config })
  try {
    await payload.create({
      collection: 'users',
      data: { email: adminEmail, password, roles: [USER_ROLES.admin] },
    })
    await payload.create({
      collection: 'users',
      data: { email: studentEmail, password, roles: [USER_ROLES.student] },
    })
  } finally {
    await payload.destroy()
  }
}

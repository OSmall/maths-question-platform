import { expect, test as base } from '@playwright/test'

import { requireIsolatedTestEnvironment } from '../isolated-test-environment'

requireIsolatedTestEnvironment('test')

export { expect, base as test }

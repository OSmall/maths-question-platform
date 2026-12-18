import { expect, test } from './test'
import type { Page } from '@playwright/test'
import { getPayload } from 'payload'

import { USER_ROLES, type UserRole } from '@/lib/auth/roles'
import type { Question, User } from '@/payload/payload-types'

import { adminEmail, password, studentEmail } from './accounts'

type QuestionKind = 'multipleChoice' | 'shortText'
const hasScreenshotBaselines = process.platform === 'win32'

test.describe('Frontend', () => {
  test('serves uploaded media after reload', async ({ page }) => {
    await loginAs(page, adminEmail)
    const content = 'Original test upload for the local Payload media route.\n'
    const upload = await page.request.post('/api/media', {
      multipart: {
        _payload: JSON.stringify({ alt: 'Local media fixture' }),
        file: { name: 'local-media.txt', mimeType: 'text/plain', buffer: Buffer.from(content) },
      },
    })
    expect(upload.ok()).toBe(true)
    const { doc } = await upload.json()
    expect(doc.url).toMatch(/^\/api\/media\/file\//)

    await page.goto(doc.url)
    await expect(page.getByText(content.trim())).toBeVisible()
    await page.reload()
    await expect(page.getByText(content.trim())).toBeVisible()
  })

  test('refreshes Question Live Preview after the editor autosaves', async ({ page }) => {
    const question = await createPublishedQuestion('shortText')
    await loginAs(page, adminEmail)
    await page.goto(`/admin/collections/question/${question.id}`)
    await page.getByRole('button', { name: 'Live Preview', exact: true }).click()

    const preview = page.frameLocator('iframe')
    await expect(preview.getByText('Prompt text').first()).toBeVisible()
    await page.locator('[contenteditable="true"]').first().fill('Updated question prompt')
    await expect(preview.getByText('Updated question prompt')).toBeVisible()
  })

  test('can go on homepage', async ({ page }) => {
    await page.goto('/')

    expect(page.url().startsWith(test.info().project.use.baseURL ?? '')).toBe(true)
    await expect(page).toHaveTitle(/Payload Blank Template/)

    const heading = page.locator('h1').first()

    await expect(heading).toHaveText('Welcome to your new project.')
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Admin' })).toBeHidden()
    if (hasScreenshotBaselines) {
      await expect(page).toHaveScreenshot('homepage.png', { fullPage: true })
    }
  })

  test('shows failed login feedback', async ({ page }) => {
    await page.goto('/login')

    await page.getByLabel('Email').fill(studentEmail)
    await page.getByLabel('Password').fill('not-the-password')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL(/\/login\?error=invalid/)
    await expect(page.getByText('We could not sign you in with those details.')).toBeVisible()
  })

  test('logs in a student and logs out', async ({ page }) => {
    await page.goto('/login')

    await page.getByLabel('Email').fill(studentEmail)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { name: `Welcome back, ${studentEmail}` })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Admin' })).toBeHidden()
    await page.getByRole('button', { name: 'Logout' }).click()

    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
  })

  test('redirects protected routes through login and honors the destination', async ({ page }) => {
    const question = await createPublishedQuestion('multipleChoice')
    const questionPath = `/question/${question.id}`

    await page.goto(questionPath)

    await expect(page).toHaveURL(new RegExp(`/login\\?redirect=${encodeURIComponent(questionPath)}`))
    await page.getByLabel('Email').fill(adminEmail)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL(new RegExp(`${questionPath}(?:\\?|$)`))
  })

  test('returns not found for authenticated users without the admin role', async ({ page }) => {
    const question = await createPublishedQuestion('multipleChoice')

    await page.goto('/login')
    await page.getByLabel('Email').fill(studentEmail)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/')

    await page.goto(`/question/${question.id}`)

    await expect(page.getByRole('heading', { name: 'Question Not Found' })).toBeVisible()
  })

  test('persists study session flag changes after reload', async ({ page }) => {
    const student = await createUser({ password, roles: [USER_ROLES.student] })
    const { session } = await createStudySessionFixture(student)

    await page.goto('/login')
    await page.getByLabel('Email').fill(student.email)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/')

    await page.goto(`/study-session/${session.id}/question/1`)
    await expect(page.getByRole('button', { name: 'Flag' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    const flagResponsePromise = waitForStudySessionActionResponse(page, session.id)
    await page.getByRole('button', { name: 'Flag' }).click()
    await expect(page.getByRole('button', { name: 'Flagged' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect((await flagResponsePromise).ok()).toBe(true)

    await page.reload()
    await expect(page.getByRole('button', { name: 'Flagged' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    const unflagResponsePromise = waitForStudySessionActionResponse(page, session.id)
    await page.getByRole('button', { name: 'Flagged' }).click()
    await expect(page.getByRole('button', { name: 'Flag' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect((await unflagResponsePromise).ok()).toBe(true)

    await page.reload()
    await expect(page.getByRole('button', { name: 'Flag' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  test('submits a study session answer and shows the persisted review state', async ({ page }) => {
    const student = await createUser({ password, roles: [USER_ROLES.student] })
    const { session } = await createStudySessionFixture(student)

    await loginAs(page, student.email)
    await page.goto(`/study-session/${session.id}/question/1`)

    await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible()
    if (hasScreenshotBaselines) {
      await prepareStableVisualViewport(page)
      await expect(page.getByRole('region', { name: 'Question actions' })).toHaveScreenshot(
        'study-session-action-bar-unanswered.png',
      )
    }

    await page.getByLabel('4').check()
    const submitResponsePromise = waitForStudySessionActionResponse(page, session.id)
    await page.getByRole('button', { name: 'Check answer' }).click()
    expect((await submitResponsePromise).status()).toBeLessThan(400)

    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
    await expect(page.getByText('Review mode is a read-only snapshot')).toBeVisible()
    if (hasScreenshotBaselines) await stabilizeStudySessionTimer(session.id)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
    if (hasScreenshotBaselines) {
      await prepareStableVisualViewport(page)
      await expect(page).toHaveScreenshot('study-session-question-review-page.png', { fullPage: true })
      await expect(page.getByRole('region', { name: 'Question actions' })).toHaveScreenshot(
        'study-session-action-bar-answered.png',
      )
    }
  })

  test('skips a study session question and persists the skipped state', async ({ page }) => {
    const student = await createUser({ password, roles: [USER_ROLES.student] })
    const { session } = await createStudySessionFixture(student, ['multipleChoice', 'shortText'])

    await loginAs(page, student.email)
    await page.goto(`/study-session/${session.id}/question/1`)

    const skipResponsePromise = waitForStudySessionActionResponse(page, session.id)
    await page.getByRole('button', { name: 'Skip' }).click()
    expect((await skipResponsePromise).status()).toBeLessThan(400)

    await expect(page).toHaveURL(new RegExp(`/study-session/${session.id}/question/2$`))
    await expect(page.getByRole('heading', { name: 'Question 2' })).toBeVisible()

    const payload = await getPayloadInstance()
    const reloadedSession = await payload.findByID({
      collection: 'studySession',
      id: session.id,
      depth: 0,
    })
    expect(reloadedSession.questions[0]?.status).toBe('skipped')
    expect(reloadedSession.questions[0]?.skippedAt).toEqual(expect.any(String))
  })

  test('returns not found when a student opens another student study session', async ({ page }) => {
    const owner = await createUser({ password, roles: [USER_ROLES.student] })
    const stranger = await createUser({ password, roles: [USER_ROLES.student] })
    const { session } = await createStudySessionFixture(owner)

    await loginAs(page, stranger.email)
    const response = await page.goto(`/study-session/${session.id}/question/1`)

    expect(response?.status()).toBe(404)
  })

  test('returns not found for invalid study session route parameters', async ({ page }) => {
    const student = await createUser({ password, roles: [USER_ROLES.student] })
    const { session } = await createStudySessionFixture(student)

    await loginAs(page, student.email)

    const invalidSessionResponse = await page.goto('/study-session/not-a-number/question/1')
    expect(invalidSessionResponse?.status()).toBe(404)

    const invalidQuestionResponse = await page.goto(`/study-session/${session.id}/question/nope`)
    expect(invalidQuestionResponse?.status()).toBe(404)

    const outOfRangeQuestionResponse = await page.goto(`/study-session/${session.id}/question/999`)
    expect(outOfRangeQuestionResponse?.status()).toBe(404)
  })
})

function waitForStudySessionActionResponse(page: Page, sessionId: string) {
  return page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes(`/study-session/${sessionId}/question/1`),
  )
}

async function createStudySessionFixture(
  user: User,
  questionKinds: readonly QuestionKind[] = ['multipleChoice'],
) {
  const payload = await getPayloadInstance()
  const questions: Question[] = []

  for (const kind of questionKinds) {
    questions.push(await createPublishedQuestion(kind))
  }

  const session = await payload.create({
    collection: 'studySession',
    data: {
      state: 'started',
      user: user.id,
      questions: questions.map((question) => ({
        question: question.id,
        questionVersionId: 'pending-lock',
        status: 'notStarted',
        flagged: false,
        answers: [{ partId: 'pending-lock', type: 'unanswered' }],
      })),
    },
    depth: 0,
    draft: false,
  })

  return { questions, session }
}

async function createUser({ password, roles }: { password: string; roles: UserRole[] }) {
  const payload = await getPayloadInstance()
  const email = `e2e-student-${crypto.randomUUID()}@example.com`

  return payload.create({
    collection: 'users',
    data: {
      email,
      password,
      roles,
    },
    depth: 0,
  }) as Promise<User>
}

async function createPublishedQuestion(kind: QuestionKind) {
  const payload = await getPayloadInstance()
  const idSuffix = crypto.randomUUID()

  return payload.create({
    collection: 'question',
    data: {
      prompt: nonEmptyRichText,
      parts: [createQuestionPart(kind, idSuffix)],
      _status: 'published',
    },
    depth: 0,
  })
}

function createQuestionPart(kind: QuestionKind, idSuffix: string): Question['parts'][number] {
  if (kind === 'shortText') {
    return {
      id: `short-part-${idSuffix}`,
      prompt: nonEmptyRichText,
      response: {
        type: 'shortText',
        shortText: {
          acceptedAnswers: [{ value: '42' }],
        },
      },
    }
  }

  return {
    id: `mc-part-${idSuffix}`,
    prompt: nonEmptyRichText,
    response: {
      type: 'multipleChoice',
      multipleChoice: {
        choices: [
          { id: `mc-a-${idSuffix}`, text: '3', isCorrect: false },
          { id: `mc-b-${idSuffix}`, text: '4', isCorrect: true },
        ],
        shuffle: false,
      },
    },
  }
}

async function loginAs(page: Page, email: string) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page).toHaveURL('/')
}

async function prepareStableVisualViewport(page: Page) {
  await page.setViewportSize({ height: 1100, width: 1000 })
  await page.evaluate(() => window.scrollTo(0, 0))
}

async function stabilizeStudySessionTimer(sessionId: string) {
  const payload = await getPayloadInstance()

  await payload.update({
    collection: 'studySession',
    id: sessionId,
    data: {
      begunAt: '2026-05-04T10:00:00.000Z',
      endedAt: '2026-05-04T10:02:00.000Z',
    },
    depth: 0,
  })
}

async function getPayloadInstance() {
  const { default: config } = await import('@payload-config')

  return getPayload({ config })
}

const nonEmptyRichText = {
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [
          {
            type: 'text',
            version: 1,
            text: 'Prompt text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
} satisfies NonNullable<Question['prompt']>

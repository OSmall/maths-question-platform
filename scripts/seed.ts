import { getPayload, type Where } from 'payload'
import sharp from 'sharp'

import { USER_ROLES, type UserRole } from '@/lib/auth/roles'
import type { Config, SyllabusSubTopic } from '@/payload/payload-types'
import config from '@payload-config'

import { exampleQuestions, taxonomy, type SeedSubtopic } from './seed-content'

const adminEmail = 'admin@maths.example'
const studentEmail = 'student@maths.example'
const password = 'Local-Maths-2026!'

export async function seedLocalData() {
  const payload = await getPayload({ config })
  try {
    const first = async <T extends keyof Config['collections']>(collection: T, where: Where) => {
      const result = await payload.find({
        collection,
        where,
        depth: 0,
        limit: 1,
        pagination: false,
      })
      return result.docs[0]
    }

    const ensureUser = async (email: string, role: UserRole) =>
      (await first('users', { email: { equals: email } })) ??
      (await payload.create({
        collection: 'users',
        data: { email, password, roles: [role] },
        depth: 0,
      }))

    await ensureUser(adminEmail, USER_ROLES.admin)
    const student = await ensureUser(studentEmail, USER_ROLES.student)

    const subtopicIds = new Map<SeedSubtopic, string>()
    for (const [name, subtopics] of Object.entries(taxonomy)) {
      const topic =
        (await first('topic', { name: { equals: name } })) ??
        (await payload.create({ collection: 'topic', data: { name }, depth: 0 }))
      for (const subtopic of subtopics) {
        const existing = await first('subTopic', {
          name: { equals: subtopic },
          topic: { equals: topic.id },
        })
        const record =
          existing ??
          (await payload.create({
            collection: 'subTopic',
            data: { name: subtopic, topic: topic.id },
            depth: 0,
          }))
        subtopicIds.set(subtopic, record.id)
      }
    }

    const coverage: Record<string, Partial<Record<SeedSubtopic, SyllabusSubTopic['status']>>> = {
      'Local Mathematics Foundations': {
        Fractions: 'included',
        Percentages: 'included',
        Measurement: 'included',
        Equations: 'optional',
      },
      'Local Mathematics Extension': {
        Fractions: 'assumedKnowledge',
        Percentages: 'assumedKnowledge',
        Equations: 'included',
        Sequences: 'included',
        Angles: 'included',
        Measurement: 'optional',
      },
    }
    for (const [name, statuses] of Object.entries(coverage)) {
      const syllabus =
        (await first('syllabus', { name: { equals: name } })) ??
        (await payload.create({ collection: 'syllabus', data: { name }, depth: 0 }))
      for (const [subtopic, id] of subtopicIds) {
        const status = statuses[subtopic]
        if (
          status &&
          !(await first('syllabusSubTopic', {
            syllabus: { equals: syllabus.id },
            subTopic: { equals: id },
          }))
        ) {
          await payload.create({
            collection: 'syllabusSubTopic',
            data: { syllabus: syllabus.id, subTopic: id, status },
            depth: 0,
          })
        }
      }
    }

    const filename = 'local-seed-rectangle.png'
    const alt = 'A rectangle 5 centimetres wide and 3 centimetres high'
    const media =
      (await first('media', {
        or: [{ filename: { equals: filename } }, { alt: { equals: alt } }],
      })) ??
      (await payload.create({
        collection: 'media',
        data: { alt },
        file: await rectangleFile(filename),
        depth: 0,
      }))

    const questions = new Map<string, string>()
    const examples = exampleQuestions(media.id)
    for (const example of examples) {
      const subtopic = subtopicIds.get(example.subtopic)
      if (!subtopic) throw new Error(`Missing seed subtopic ${example.subtopic}`)

      const parts = example.parts.map((part, index) => ({
        ...part,
        id: `local-seed-${example.key}-${index + 1}`,
      }))
      // Stable part IDs are stored on the root Question, including for draft-only records.
      const existing = await first('question', { 'parts.id': { equals: parts[0].id } })
      const question =
        existing ??
        (await payload.create({
          collection: 'question',
          draft: example.draft ?? false,
          depth: 0,
          data: {
            parts,
            prompt: example.prompt,
            subTopics: [subtopic],
            _status: example.draft ? 'draft' : 'published',
          },
        }))
      questions.set(example.key, question.id)
    }

    for (const keys of [
      ['fraction-sum', 'sale-price', 'linear-equation'],
      ['rectangle-diagram', 'right-triangle', 'sequence-parts'],
    ]) {
      const ids = keys.map((key) => {
        const id = questions.get(key)
        if (!id) throw new Error(`Missing seed Question ${key}`)
        return id
      })
      if (
        !(await first('studySession', {
          user: { equals: student.id },
          'questions.question': { equals: ids[0] },
        }))
      ) {
        await payload.create({
          collection: 'studySession',
          depth: 0,
          draft: false,
          data: {
            user: student.id,
            state: 'started',
            questions: ids.map((question) => ({ question, status: 'notStarted', flagged: false })),
          },
        })
      }
    }

    for (const { key, revisedPrompt } of examples) {
      if (!revisedPrompt) continue
      const id = questions.get(key)
      if (!id) throw new Error(`Missing seed Question ${key}`)
      const history = await payload.findVersions({
        collection: 'question',
        where: { parent: { equals: id } },
        depth: 0,
        limit: 1,
      })
      if (history.totalDocs === 1) {
        await payload.update({
          collection: 'question',
          id,
          draft: false,
          data: { prompt: revisedPrompt, _status: 'published' },
        })
      }
    }

    console.log(
      `Local sample data is ready. Sign in as ${adminEmail} or ${studentEmail} with ${password}.`,
    )
  } finally {
    await payload.destroy()
  }
}

async function rectangleFile(name: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
    <rect width="480" height="320" fill="white"/>
    <rect x="75" y="45" width="300" height="180" fill="#dcefe9" stroke="#164438" stroke-width="4"/>
    <text x="225" y="270" text-anchor="middle" font-family="sans-serif" font-size="22">5 cm</text>
    <text x="390" y="142" font-family="sans-serif" font-size="22">3 cm</text>
  </svg>`
  const data = await sharp(Buffer.from(svg)).png().toBuffer()
  return { name, data, mimetype: 'image/png', size: data.length }
}

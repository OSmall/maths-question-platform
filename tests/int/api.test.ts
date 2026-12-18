import { describe, expect, it } from 'bun:test'
import { z } from 'zod'

import { payload } from './setup-int-test'

describe('Payload integration environment', () => {
  it('can write and reload a topic through the Local API', async () => {
    const name = `Integration Topic ${crypto.randomUUID()}`

    const topic = await payload.create({
      collection: 'topic',
      data: {
        name,
      },
    })

    const result = await payload.find({
      collection: 'topic',
      depth: 0,
      limit: 1,
      where: {
        name: {
          equals: name,
        },
      },
    })

    expect(topic.name).toBe(name)
    expect(result.docs).toHaveLength(1)
    expect(result.docs[0]?.id).toBe(topic.id)
  }, 60_000)

  it('reloads coverage with its populated Syllabus and Subtopic', async () => {
    const topic = await payload.create({
      collection: 'topic',
      data: { name: 'Integration Algebra' },
    })
    const subtopic = await payload.create({
      collection: 'subTopic',
      data: { name: 'Integration Sequences', topic: topic.id },
    })
    const syllabus = await payload.create({
      collection: 'syllabus',
      data: { name: 'Integration Mathematics' },
    })
    const coverage = await payload.create({
      collection: 'syllabusSubTopic',
      data: { syllabus: syllabus.id, subTopic: subtopic.id, status: 'assumedKnowledge' },
      depth: 0,
    })

    expect(z.uuidv7().safeParse(coverage.id).success).toBe(true)
    expect(coverage).toMatchObject({ syllabus: syllabus.id, subTopic: subtopic.id })

    const loaded = await payload.findByID({
      collection: 'syllabusSubTopic',
      id: coverage.id,
      depth: 2,
    })
    expect(loaded).toMatchObject({
      status: 'assumedKnowledge',
      syllabus: { id: syllabus.id, name: 'Integration Mathematics' },
      subTopic: { id: subtopic.id, topic: { id: topic.id, name: 'Integration Algebra' } },
    })
  })

  it('stores upload metadata and reloads it by Media ID', async () => {
    const data = Buffer.from('Original local integration media.\n')
    const media = await payload.create({
      collection: 'media',
      data: { alt: 'Integration upload' },
      file: { name: 'integration.txt', mimetype: 'text/plain', data, size: data.length },
    })

    expect(z.uuidv7().safeParse(media.id).success).toBe(true)
    const loaded = await payload.findByID({ collection: 'media', id: media.id, depth: 0 })
    expect(loaded).toMatchObject({
      alt: 'Integration upload',
      filename: 'integration.txt',
      filesize: data.length,
      url: '/api/media/file/integration.txt',
    })
  })
})

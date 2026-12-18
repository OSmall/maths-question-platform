import type { Question } from '@/payload/payload-types'

type RichText = NonNullable<Question['prompt']>
type Part = Question['parts'][number]

export function richText(text: string, ...extra: RichText['root']['children']): RichText {
  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: [
        {
          type: 'paragraph',
          version: 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          children: [
            { type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' },
          ],
        },
        ...extra,
      ],
    },
  }
}

function short(...answers: string[]): Part['response'] {
  return { type: 'shortText', shortText: { acceptedAnswers: answers.map((value) => ({ value })) } }
}

function choice(correct: string, ...distractors: string[]): Part['response'] {
  return {
    type: 'multipleChoice',
    multipleChoice: {
      shuffle: true,
      choices: [
        { text: correct, isCorrect: true },
        ...distractors.map((text) => ({ text, isCorrect: false })),
      ],
    },
  }
}

const selfReport = { type: 'selfReport' } satisfies Part['response']
const withPrompt = (text: string, response: Part['response']): Part => ({
  prompt: richText(text),
  response,
})
const worked = (...methods: string[]) => methods.map((text) => ({ prompt: richText(text) }))

export const taxonomy = {
  Numbers: ['Fractions', 'Percentages'],
  Algebra: ['Equations', 'Sequences'],
  Geometry: ['Measurement', 'Angles'],
} as const

export type SeedSubtopic = (typeof taxonomy)[keyof typeof taxonomy][number]

type Example = {
  key: string
  prompt?: RichText
  parts: Part[]
  subtopic: SeedSubtopic
  draft?: boolean
  revisedPrompt?: RichText
}

function single(
  key: string,
  subtopic: SeedSubtopic,
  prompt: string,
  response: Part['response'],
  ...methods: string[]
): Example {
  return {
    key,
    subtopic,
    prompt: richText(prompt),
    parts: [{ response, workedSolutions: worked(...methods) }],
  }
}

export function exampleQuestions(mediaId: string): Example[] {
  return [
    {
      ...single(
        'fraction-sum',
        'Fractions',
        'Add 1/4 and 3/8.',
        short('5/8'),
        'Rewrite 1/4 as 2/8, then add the numerators.',
      ),
      revisedPrompt: richText('Add 1/4 and 3/8. Give the fraction in simplest form.'),
    },
    single(
      'fraction-order',
      'Fractions',
      'Which fraction is largest?',
      choice('5/6', '3/4', '2/3', '7/12'),
      'Compare the numerators 10, 9, 8 and 7 after converting to twelfths.',
    ),
    single(
      'half-equivalent',
      'Fractions',
      'Give 3/6 as a fraction in simplest form.',
      short('1/2'),
      'Divide the numerator and denominator by 3.',
    ),
    single(
      'sale-price',
      'Percentages',
      'A $48 jacket is reduced by 25%. What is the sale price?',
      short('36', '$36'),
      'Find 25% of $48 by dividing by 4. Subtract $12 from $48.',
      'The buyer pays 75% of the original price. Multiply 48 by 0.75.',
    ),
    single(
      'percentage-change',
      'Percentages',
      'A seedling grows from 20 cm to 23 cm. What is the percentage increase?',
      choice('15%', '3%', '13%', '23%'),
    ),
    single(
      'percentage-explain',
      'Percentages',
      'Explain why a 10% increase followed by a 10% decrease does not return to the starting amount.',
      selfReport,
      'Start with 100. The increase gives 110. The second change subtracts 11 because it acts on 110, leaving 99.',
    ),
    single(
      'linear-equation',
      'Equations',
      'Solve 3x + 7 = 25.',
      short('6', 'x = 6'),
      'Subtract 7 to obtain 3x = 18. Divide by 3.',
    ),
    single(
      'linear-brackets',
      'Equations',
      'Which value of x satisfies 2(x − 3) = 14?',
      choice('10', '4', '7', '11'),
    ),
    single(
      'equations-explain',
      'Equations',
      'Explain why subtracting the same number from both sides of an equation preserves its solutions.',
      selfReport,
      'Equal values remain equal after the same subtraction. Adding that number back recovers the original equation.',
    ),
    single('sequence-next', 'Sequences', 'Find the next term in 6, 11, 16, 21, …', short('26')),
    single(
      'sequence-rule',
      'Sequences',
      'Which rule gives the nth term of 4, 7, 10, 13, … for n starting at 1?',
      choice('3n + 1', '4n', '3n − 1', 'n + 3'),
    ),
    {
      key: 'sequence-parts',
      subtopic: 'Sequences',
      prompt: richText('Tiles in successive rows number 2, 5, 8, 11, …'),
      parts: [
        withPrompt('How many tiles are in the fifth row?', short('14')),
        withPrompt('Which row contains 20 tiles?', choice('7', '6', '8', '9')),
      ],
    },
    {
      ...single(
        'rectangle-diagram',
        'Measurement',
        'Find the area of the rectangle.',
        short('15', '15 cm²'),
        'Multiply the 5 cm width by the 3 cm height.',
      ),
      prompt: richText('Find the area of the rectangle.', {
        type: 'upload',
        version: 3,
        format: '',
        id: 'local-seed-rectangle-upload',
        relationTo: 'media',
        value: mediaId,
        fields: {},
      }),
    },
    single(
      'distance-conversion',
      'Measurement',
      'Convert 1.8 kilometres to metres.',
      short('1800', '1800 m'),
    ),
    single(
      'straight-angle',
      'Angles',
      'Two adjacent angles on a straight line include a 68° angle. Find the other angle.',
      choice('112°', '22°', '68°', '122°'),
    ),
    single(
      'angle-argument',
      'Angles',
      'Explain why opposite angles at an intersection are equal.',
      selfReport,
      'Each opposite angle is supplementary to the same adjacent angle, so both equal 180° minus that angle.',
    ),
    {
      key: 'right-triangle',
      subtopic: 'Angles',
      parts: [
        withPrompt(
          'One acute angle in a right triangle is 34°. Find the other acute angle.',
          short('56', '56°'),
        ),
        withPrompt('Explain your calculation.', selfReport),
      ],
    },
    {
      key: 'draft-fractions',
      subtopic: 'Fractions',
      draft: true,
      prompt: richText('Draft: compare 5/8 and 7/12.'),
      parts: [{ response: { type: 'shortText' } }],
    },
    {
      key: 'draft-angles',
      subtopic: 'Angles',
      draft: true,
      prompt: richText('Draft: investigate angles in a regular hexagon.'),
      parts: [
        withPrompt('Find one interior angle.', short('120', '120°')),
        { response: selfReport },
      ],
    },
  ]
}

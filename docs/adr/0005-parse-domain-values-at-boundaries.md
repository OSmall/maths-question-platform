# Parse domain values at boundaries

Decision for [#38](https://github.com/OSmall/maths-question-platform/issues/38). Payload must permit incomplete drafts. A Student renderer needs a complete Question. Passing the editable record through the application makes every caller rediscover which fields exist.

## Preserve what a successful parse establishes

Use Zod schemas and inferred immutable types for external values. Parse route parameters, action input and records where they enter trusted code. Distinguish Student, Question, Question Version, part, choice, session and entry IDs where a mix-up could compile. Parse positive one-based positions and convert explicitly to zero-based indexes. Keep these distinctions through lookups and transformations.

Represent mutually exclusive cases with discriminated unions and exhaustive matches. Use a runtime check for facts that depend on values or other records, such as membership in a particular Question Version. Pass the checked result on. Avoid assertions that simply rename unchecked data.

## One publication rule

Use one parser for publication, preview readiness and reading a published Question. A draft can be incomplete. Return actionable issues identifying the field and part to the editor. Reject invalid publication through the admin UI, direct API writes, edits and restoration. Invalid persisted published content violates an invariant.

| Shape | Valid prompts | Render order |
| --- | --- | --- |
| One part | Question Prompt, Part Prompt or both | Question Prompt then Part Prompt when present, without a part label |
| Multiple parts | Optional Question Prompt and a required Part Prompt on every part | Shared context once, then labelled parts in authored order |

Count meaningful text, maths or supported media. Ignore empty formatting and whitespace. Keep both authored prompts even when they look identical. A prompted part refines the part's own prompt field so callers still read `part.id`. This distinction needs no second Payload collection. See [the Blocks experiment](0009-model-response-variants-with-payload-blocks.md).

Keep the editor hint to put a single prompt at Question level. If an editor removes all but one part, leave its Part Prompt visible and editable. Require at least two choices with exactly one correct choice for multiple choice, and at least one non-blank, distinct accepted answer for short text. Use the [evaluator's comparison](0008-record-outcomes-on-submission.md) for uniqueness.

## Apply the same principle to coverage

An observed matrix difference knows the previous and next status. A requested change needs only the Syllabus, Subtopic and desired status. The planner reads persisted coverage to choose create, update, delete or no change. Absence means excluded. Included, assumed knowledge and optional are explicit. Preserve [shared Subtopics](0003-use-shared-subtopics-for-syllabus-coverage.md).

Use type tests for swapped IDs, indexes and impossible variants. Test real parsers with incomplete drafts, malformed input, media-only content and sparse coverage changes. Verify publication and coverage persistence through Payload.

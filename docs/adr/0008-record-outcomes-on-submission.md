# Record outcomes on submission

Decision for [#38](https://github.com/OSmall/maths-question-platform/issues/38). Locking authored content alone cannot preserve a mark if review runs a newer evaluator. A timestamp also cannot reliably distinguish simultaneous deployments or a rollback.

## Evaluation

Use one pure evaluator with the complete Question and submitted responses. Require exactly one response per part. Reject missing, duplicate, extra or incompatible responses and choices outside their part.

| Response | Rule |
| --- | --- |
| Multiple choice | Resolve the selected ID against the locked choices and compare with the correct choice. |
| Short text | Trim and collapse whitespace for comparison only. Preserve case and raw input. Apply the same comparison when checking accepted answers for duplicates. |
| Self-report | Record the Student's judgment. A negative judgment is a valid response. |

For example, with `2x + 1` accepted, ` 2x   + 1 ` matches. Neither `2X + 1` nor `2x+1` matches unless separately authored. The original input remains visible in review.

Evaluate under the rules in effect at submission. Persist the responses and their individual outcomes together with the submission time. Record the server's `VERCEL_GIT_COMMIT_SHA` once per Submission when available. Derive totals from recorded outcomes. A commit identifies source for investigation. It does not reproduce runtime configuration. Avoid a manual policy version or historical evaluator dispatch.

Admins may correct a response or override an outcome against the same lock. Keep the submitted value and result distinct, including for Self-report. Clear the source SHA on manual corrections so it cannot imply the evaluator produced the corrected result.

## Student review and Live Preview

Create distinct server-side views. An attempt must omit correct choices, accepted answers and unrevealed methods from HTML, serialised props and action responses. Review shows the submitted values, recorded outcomes, correct choices, all accepted text answers, Self-report judgment and ordered Worked Solutions from the lock. Never mark again during ordinary review.

Live Preview is temporary and creates no Student activity. Parse one snapshot of the current draft or publication. Show field feedback for incomplete content. Retain compatible responses by part ID and valid choice ID across changes. Drop incompatible values, leave review when incomplete and re-evaluate complete preview responses against the new snapshot. Verify preview and practice agree given identical inputs.

## Transition

Before switching reads or enabling whitespace normalisation, backfill historical outcomes using the previous exact matching rules and the original locked versions. Preserve raw values and timestamps. Leave unknown provenance absent. Stop on unresolvable locks or responses. Test a historical answer whose result would change under the new rules, then change the evaluator and verify the stored result survives reload.

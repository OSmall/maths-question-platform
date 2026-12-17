# Return expected failures as values

Decision for [#38](https://github.com/OSmall/maths-question-platform/issues/38). A stale page is an ordinary outcome of editing a session. An unavailable database or missing locked version needs investigation. Treating all three as an error string loses information that the caller needs.

## Decision

Return a `neverthrow` Result from each fallible operation. Give that operation its own closed union of expected failures. Use tagged plain data with the fields needed for recovery. For instance, an invalid Submission can identify the affected part IDs and reasons. A stale entry can request a refresh. Keep unrelated errors out of the signature.

| Where the failure occurs | Handling |
| --- | --- |
| Bad request shape | Reject through the `next-safe-action` input schema before calling the operation. Preserve field feedback. |
| Valid shape, unacceptable operation | Return a typed failure. Match each case explicitly in the page or action adapter. |
| Missing or inaccessible Student resource | Apply the same outward behaviour to both where revealing existence would leak data. A page can call `notFound()`. |
| Unexpected exception or corrupt trusted data | Fail fast. Preserve the cause for diagnosis and let the framework error boundary provide safe feedback. |

Translate Results to serialisable, safe output at the server boundary. Keep diagnostics, answer keys and internal records on the server. Preserve useful identifiers and correction details. A client must distinguish validation, an expected conflict and a server failure without interpreting message text.

## Consequences

Adding a case should expose missing handlers at compile time. Use exhaustive matching and verify tooling for discarded Results on [a real operation](https://github.com/OSmall/maths-question-platform/issues/43). Do not hide new cases behind a default branch or convert all thrown exceptions into business failures.

Test the returned data, outward feedback and propagation of unexpected failures independently. Verify that partial writes roll back when an operation cannot complete.

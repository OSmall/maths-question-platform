# Store Study Session Questions independently

Decision for [#38](https://github.com/OSmall/maths-question-platform/issues/38). The concurrency mechanism requires [a PostgreSQL experiment](https://github.com/OSmall/maths-question-platform/issues/42) before implementation.

Updating an array on the parent session can overwrite another tab's flag or answer. Reading every entry on each Submission can also turn a session of n Questions into n² records transferred.

## Identity and access

Keep the session owner and lifecycle on the parent. Store each Study Session Question separately with a stable ID, a [locked version](0002-lock-question-versions-in-study-sessions.md) and a one-based position. Require unique positions and unique Questions within a session. Keep numbered URLs and preserve the existing choice order during migration. Choice order follows the entry when an admin reorders the session. For example, if Question 4 moves to position 2, its choices appear in the same order as before.

Resolve the requested position for the authenticated Student. On mutation verify the owner, session, expected entry identity, position and applicable state against current data. Reject stale requests after replacement, reassignment or reordering. Enforce ownership in the student interface even for admins. Constrain direct collection access so it cannot bypass these rules.

## Lifecycle

| Event | Effect |
| --- | --- |
| Admin creates a session | Choose a Student and an ordered, non-empty set of published Questions. Start immediately with a start time. Preserve legacy `notStarted` records but disallow Student reads and mutations on them. |
| Student skips | Record the skip independently. The entry remains open for submission. |
| Student submits | Accept one [complete Submission](0008-record-outcomes-on-submission.md) and retain prior skip history. Prevent subsequent Student edits. |
| Last outstanding entry is submitted | Finish the session in the same transaction. Use the final submission time as the end time. |
| Student changes a flag | Change only the flag, including after completion. |

Give admins a separate editing path. Allow reassignment, reordering, addition, removal, replacement, correcting answers and overriding outcomes. Enforce structural validity on all writes. Every edit must leave at least one Question in the session. Replacement can discard submitted work and creates a fresh entry and lock with no inherited activity. Warn about loss. No correction audit log is planned.

Reconcile completion after admin edits. Reopen a finished session when an entry becomes outstanding, preserving the original start time and clearing the end time. If all remaining entries are submitted, use the latest remaining submission time. This gives admins the power to reopen without creating contradictory status and answer data.

## Cost and concurrency

Read and update just the targeted entry for routine actions. For completion, try an indexed Payload lookup scoped to that session and unsubmitted entries, selecting one ID with `limit: 1` and pagination counts disabled. Verify the query actually bounds work as the session grows. Avoid loading all siblings, a second mutable progress counter or direct database access for a marginal optimisation.

Run dependent reads and writes in one Payload transaction using the same request. A transaction alone does not guarantee that concurrent final submissions will see each other. Prove the conflict or serialisation behaviour using supported Payload APIs. A filtered update also needs evidence that the condition holds at write time.

Race two submissions to one entry, final submissions to different entries, a flag against submission and a skip against submission. Reload committed records through a separate request. Require one accepted Submission per entry, no lost independent changes and a correct final session state. If the experiment fails, revisit the design before adopting the schema.

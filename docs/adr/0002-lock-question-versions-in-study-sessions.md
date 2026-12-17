# Lock question versions in Study Sessions

Study Sessions reference a specific published Question Version so students can return to the prompts, answer rules and Worked Solutions they originally saw. Resolving the latest version on each visit would let an author’s edit change the meaning or evaluation of an answer already submitted. New sessions can use the updated version while existing sessions depend on the versions they reference remaining available.

See [StudySession issue #14](https://github.com/OSmall/maths-question-platform/issues/14) for the original implementation scope.

## Retention and corrections

The [#38](https://github.com/OSmall/maths-question-platform/issues/38) baseline showed that 100 further publications could remove a locked revision. The following decisions extend the original lock and still require implementation.

- Capture a published revision when assigning the Question. Keep that lock through skips, reordering, admin corrections and later publications. An unanswered entry also depends on its lock. A missing revision is an integrity failure. Never silently load the latest publication.
- Disable automatic Question version pruning (`maxPerDoc: 0`). Protect referenced Questions, versions and required media from deletion. Accept the storage cost until a retention policy can prove which revisions are safe to remove.
- Replacing a Question creates a [new entry](0007-store-study-session-questions-independently.md) and lock. The admin deliberately discards the previous attempt. Correcting an answer in place keeps the lock and follows the [marking decision](0008-record-outcomes-on-submission.md).

The lock fixes the authored content. This prelaunch change uses one renderer across revisions. Inspect affected prompts during migration and record intentional differences. Revisit presentation compatibility once Students depend on historical rendering.

Exercise the original failure by publishing at least 100 more revisions, then loading the original attempt and review. Verify deletion protection and check that replacement alone changes the assignment.

# Organise code by capability

Decision for [#38](https://github.com/OSmall/maths-question-platform/issues/38). Adopt incrementally, starting with [one Study Session operation](https://github.com/OSmall/maths-question-platform/issues/43).

A change to how a Question is marked currently requires following the same rule across mappers, services, action handlers and components. Group code by the capability that owns the rule. Keep the existing app usable as individual operations move.

## Responsibilities

| Owner | Responsibility |
| --- | --- |
| Question Bank | Interpret authored content, establish publication readiness and evaluate complete responses. |
| Study Sessions | Assign versions, enforce ownership and lifecycle rules, record Student activity and return practice data. |
| Taxonomy and Syllabus Coverage | Share Topics and Subtopics and plan changes to the coverage of a Syllabus. |

Give each capability a small public interface. Other capabilities use its operations or stable domain types. Keep implementation details private. For example, a Study Session submits answers against a locked Question Version using the same evaluator as Live Preview. Neither caller reconstructs the marking rules.

Keep domain transformations pure. Application operations decide what to read and write through narrow interfaces, such as loading an owned entry or committing its Submission. The Payload adapter owns selections, population depth, access settings, mapping and transactions. Use supported Payload APIs for application work. Database-specific migration work belongs in migrations.

Pages and actions translate authentication, URLs, form input, navigation and safe feedback. Server presentation code prepares the view, including seeded order. React components render that data. Services and domain rules depend on neither Next.js nor Payload.

## Consequences

A focused operation may have its own query and return shape. This avoids fetching an entire session to toggle one flag. Prefer a straightforward Payload operation when a faster alternative adds substantial coupling. Measure the cost across a full session. Introduce a shared abstraction when operations share a rule, without requiring an interchangeable backend or a generic repository for every collection.

Test rules directly, operations through their public interface and adapters against real collections. Keep a browser test for interactions that depend on the framework. See [boundary parsing](0005-parse-domain-values-at-boundaries.md) and [failure handling](0006-return-expected-failures-as-values.md).

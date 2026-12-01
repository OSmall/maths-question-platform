# Product and team

The Maths Question Platform helps students practise maths independently. Students work through questions, check their answers and use worked solutions to understand the method. One question bank serves multiple courses through a shared topic and subtopic taxonomy. See the [glossary](../GLOSSARY.md) for the domain terms.

## Ownership

- **Oliver Read** co-owns the project equally with Oliver Small, originated the idea and drives product ideas. He leads question authoring and curriculum coverage, including which syllabus to prioritise and how questions should fit each course.
- **Oliver Small** leads engineering and operations and contributes to product choices from a technical perspective.
- The two co-owners are the initial team. Students are the intended users.

See [issue tracker and planning](agents/issue-tracker.md) for how Notion meeting notes, GitHub Issues and the GitHub Project board fit together.

## What works today

- Admins use Payload to draft, preview and publish questions and to edit syllabus coverage through a matrix. Each question can have multiple parts. A part supports multiple choice, short text or self-report, and can have several worked solutions.
- Admins create Study Sessions for students. A signed-in student opens a session by direct link, submits or skips questions, flags them and reviews submitted answers. A skipped question remains available to answer later. Today a session finishes when every question has an answer.
- A Study Session uses the published question versions selected for it. Later edits can appear in new sessions while existing answers remain tied to the original material. See [the versioning decision](adr/0002-lock-question-versions-in-study-sessions.md).
- The student-facing session generator and home page are still planned. The prototype landing page is a design demo.

## Product direction

- Give students a home page where they can create or return to a Study Session. Students choose what they want to practise and generate a session from the question bank using criteria such as their syllabus and selected subtopics.
- Start with fixed-length sessions, with the number of questions set up front. Keep endless practice in mind as a potential mode. The [2 June 2026 meeting notes](https://app.notion.com/p/373146f7d197800391e6f5ac49aec661) use “Exam mode” as a name for the fixed-length option.
- Keep feedback and worked solutions available once an automatically checked response is submitted. For self-report, let the student see the answer or worked solution before reporting whether they were correct. The current flow asks for the report first.
- Use the shared taxonomy for syllabus coverage. The same question can serve several syllabuses. In future, filter individual worked solutions for syllabus suitability when a valid question has a solution that uses material outside the student's course.
- Make repetitive question authoring fast. The editor already carries subtopic tags into the next draft. The board tracks further improvements to question entry and media uploads.

## Curriculum and session generation decisions

- A question is tagged with the subtopics it tests. Each syllabus assigns coverage statuses to the shared subtopics. See [the shared taxonomy decision](adr/0003-use-shared-subtopics-for-syllabus-coverage.md).
- The [2 June 2026 meeting notes](https://app.notion.com/p/373146f7d197800391e6f5ac49aec661) propose selectable Included and Optional subtopics, with Optional marked in the UI. They treat Assumed Knowledge as background that can accompany selected material and Excluded tags as a veto. Confirm the eligibility contract with Oliver Read when specifying the generator.
- Matching across multiple subtopics is open. If a student chooses Subtopic A, a question testing A and another in-syllabus Subtopic B may be valuable practice or may introduce material they have yet to learn. Consider an explicit mixed-question control or AND/OR selection when the team designs this flow.
- NSW Year 12 practice should account for relevant Year 11 content. Production coverage already marks most Year 11 included subtopics as Assumed Knowledge in the corresponding Year 12 course. Confirm which are selectable with Oliver Read and use the curated mappings when defining the picker.
- Oliver Read will decide the first syllabus to prioritise. Existing production coverage spans NSW and Victoria.

## Sources

- [Maths Project backlog](https://github.com/users/OSmall/projects/3) and [StudySession implementation issue](https://github.com/OSmall/maths-question-platform/issues/14) for delivered work and planned generation.
- [8 March 2026 notes](https://app.notion.com/p/31d146f7d197808baddbee2765eeff96), [9 April 2026 notes](https://app.notion.com/p/33d146f7d19780e2a907e083ab3a6369) and [2 June 2026 notes](https://app.notion.com/p/373146f7d197800391e6f5ac49aec661) for syllabus coverage, authoring feedback and session generation options.
- [17 September 2026 notes](https://app.notion.com/p/3de146f7d197809a9638fd7ecccb1621) for the self-report bug and the need for faster question entry.
- [Worked solutions issue](https://github.com/OSmall/maths-question-platform/issues/5) for filtering solutions by the student's course.

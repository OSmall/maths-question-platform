# Issue tracker: GitHub

Issues and specs live in GitHub Issues for OSmall/maths-question-platform.
Use the `gh` CLI for issue operations.

## Planning and notes

- Use the **2Oliver** Notion workspace for project notes. Open **2Oliver space HQ** in the sidebar to find current and future pages, including [Catch Up Meetings](https://app.notion.com/p/33d146f7d197803d9910ccaa861d08cd) and [Ideas](https://app.notion.com/p/2b1146f7d19780e8b56ee9a3db7adce4). Link relevant notes from issues when they explain a decision.
- [Maths Project](https://github.com/users/OSmall/projects/3) is the working board for ideas, priorities and progress. Draft cards can hold early ideas. When a card becomes actionable, convert it to a repository issue or link the existing issue so the board and skills refer to the same work.
- `to-spec` and `to-tickets` publish GitHub issues. `triage` uses issue labels to communicate readiness. Use the project Status field to track progress on the board.
- When adding an existing issue to the board is part of the requested work, use `gh project item-add 3 --owner OSmall --url <issue-url>`. Check for an existing card first.

- Create: `gh issue create --title "..." --body "..."`
- Read: `gh issue view <number> --json number,title,body,labels,comments`
- List: `gh issue list --state open`, using label and state filters as needed.
- Comment: `gh issue comment <number> --body "..."`
- Label: `gh issue edit <number> --add-label "..."` or `--remove-label "..."`
- Close: comment with the explanation, then run `gh issue close <number>`.

Use GitHub's native sub-issues and issue dependencies for parent-child and
blocking relationships when available. Otherwise, record `Part of #<parent>`
or `Blocked by: #<number>` in the issue body. A ticket is unblocked when
all its blockers are closed.

Infer the target repository from the Git remote. Before the first issue
creation in a session, check the target with
`gh repo view --json nameWithOwner`; confirm with the user if it is not
their repository.

## Pull requests as a triage surface

**PRs as a request surface: no.** Set to `yes` if external PRs should be
treated as feature requests.

## Skill operations

- “Publish to the issue tracker” means create a GitHub issue.
- “Fetch the relevant ticket” means read the issue with `gh issue view`.
- For `/wayfinder`, use an issue labelled `wayfinder:map` as the map and
  linked sub-issues as its tickets. Label tickets `wayfinder:<type>`;
  claim by assigning `@me`, and resolve by commenting and closing.

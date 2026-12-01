# Issue tracker: GitHub

Issues and specs live in GitHub Issues for OSmall/maths-question-platform.
Use the `gh` CLI for issue operations.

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

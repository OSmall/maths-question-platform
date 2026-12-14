# Domain docs

## Before exploring

Read the root `GLOSSARY.md` and any ADRs in `docs/adr/` relevant to the
area being explored. If they do not exist, proceed without raising their
absence; domain-modeling creates them when terms or decisions are resolved.

Start at the [LLM wiki in Notion](https://app.notion.com/p/436146f7d19781bbb7b5f000c630362c) before proposing changes to
student practice, question authoring or syllabus coverage. Follow the relevant
page for the current workflow and open decisions.

## Layout

This is a single-context repo:

- `GLOSSARY.md`: shared domain vocabulary.
- `docs/adr/`: architectural decision records.

## Use the vocabulary

Use glossary terms when naming domain concepts in issues, proposals,
hypotheses, and tests. If a concept is missing, reconsider the term or
note the gap for domain-modeling.

## Flag ADR conflicts

Explicitly identify any proposed output that contradicts an existing ADR
and explain why the decision may need reopening.

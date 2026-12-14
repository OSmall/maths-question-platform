---
name: llm-wiki
description: Read the Maths Question Platform wiki in Notion when work needs context on product intent, user needs, business strategy, product philosophy, priorities, or the rationale for past decisions. When new information could change that context, check the relevant pages and proactively propose a refresh for user approval.
---

# LLM wiki

## Read the wiki

Open the [Maths Question Platform LLM Wiki](https://app.notion.com/p/436146f7d19781bbb7b5f000c630362c) in Notion. Follow the child pages under Business, Student Product, or Content for the topic at hand. Distinguish shipped behaviour, agreed direction, proposals, and open decisions. Cite the source and the owning issue or draft card when someone needs to pick up work.

## Writing for Notion

Use native Notion person mentions. Check the people who have access to the wiki’s Notion space where that information is available, and use Notion’s user lookup to find the right account. Use `<mention url="user://…">Name</mention>`. Keep the name in plain text if you can’t identify the account confidently.

Read the connector’s `notion://docs/notion-flavored-markdown-spec` before preparing Notion content. [Notion’s editing guide](https://www.notion.com/help/writing-and-editing-basics) describes the available blocks. Choose formats according to what helps the reader.

- Short paragraphs suit rationale. Headings mark topic changes, bullets group related points, and numbered lists help when the order matters.
- A simple pipe table makes comparable values easy to scan. Date mentions (`<date start="YYYY-MM-DD" />`) give dated decisions and snapshots a visible time reference.
- Callouts can highlight a decision, constraint, or key takeaway. Quote blocks can set off a quotation or a guiding statement. A blank-line-separated `---` is a divider. An emoji can help identify a callout or section when its meaning is clear from the text.
- A table of contents helps on longer pages. A toggle can keep supporting detail available while leaving the main thread visible. The connector spec gives the syntax for these and for callouts, quotes, and other blocks.

## Refresh the wiki

1. When asked to refresh, or when you learn a relevant decision, rationale, correction, or verified change, check the affected wiki pages and sources. Propose an update if it adds or corrects durable context. Use repo code and ADRs for system behaviour and standing technical decisions, Notion meeting notes and Ideas for source discussion, GitHub issues for requirements and acceptance criteria, and the project board for priorities and progress. See the [planning guide](../../../docs/agents/issue-tracker.md).
2. Prepare edits in Notion-flavoured Markdown against the fetched pages. Put each claim on its owning page and link related pages. Cite the source near the claim, date and attribute interview context, and keep unresolved decisions open. Keep rough material in the original notes and Ideas.
3. Present the proposed changes and wait for explicit approval before changing live page content. Choose the review format that fits the edit.

   - **Chat preview** suits changes across pages or to layout, callouts, tables, and other rich blocks. Link the affected pages and show the proposed wording or structure and any material removals in readable form. An exact Markdown diff is available if the user wants one.
   - **Notion suggested edits** suit localised text changes when the connector, workspace plan, and target block support them. Use the connector’s create suggested edit tool, copy the old text exactly from the fetched page, and create one suggestion per localised change. Link the suggestion so the user can review it in Notion. See [Notion suggested edits](https://www.notion.com/help/suggested-edits).

4. For an approved chat proposal, refetch the affected content and apply the edit if the proposal still matches. If the relevant text changed, present the revised proposal for approval. For a Notion suggestion, use the connector’s get suggested edit tool to inspect its status, exact content, and URL. If the user already accepted it in Notion, verify the result. If it is still pending, resolve that specific suggestion only after the user explicitly approves or rejects it. Preserve unrelated blocks and child pages. Read back the affected pages and report what changed, with links.

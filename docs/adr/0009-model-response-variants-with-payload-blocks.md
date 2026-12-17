# Model response variants with Payload Blocks

Decision for [#38](https://github.com/OSmall/maths-question-platform/issues/38). Use Blocks for persisted Student answers. The authoring shape remains conditional on [editor and migration evidence](https://github.com/OSmall/maths-question-platform/issues/42).

A selector with conditional fields can leave unrelated values on a record. Generated types then allow combinations that have no meaning. Use the Block discriminator to narrow each response through persistence and mapping. Domain parsing still establishes cross-record facts such as choice membership.

## Authored Questions

Keep a single collection. Compare these designs on the same Question, using generated TypeScript and a real admin session.

| Candidate | What to verify |
| --- | --- |
| Ordered parts with one nested response Block each, tried first | The part owns its ID, prompt and ordered methods. Replacing just the Block preserves them. Can the editor change type comfortably and can the parser require exactly one Block at publication? |
| A Block per whole part | Does a direct generated union justify the risk of recreating shared fields or losing identity on type change? |
| Existing selector | How much simpler is switching, and what parsing and stale-field handling are needed to recover the same guarantees? |

Try native remove and add first. Make loss of type-specific fields explicit before discarding them. Verify switching both ways, reordering, choice IDs, adding a second part and removing it again. Exercise the 375 ms autosave interval, including a temporarily empty response, refresh, Live Preview, publication and Save and add another. Preserve incomplete drafts. Apply the [same publication rule](0005-parse-domain-values-at-boundaries.md) through every write path.

## Student answers

Use an ordered set of answer Blocks for actual submitted values, each carrying a stable part reference and an outcome. Store the selected choice ID, raw text or Self-report judgment in its matching variant. An unsubmitted entry has no Submission and needs no placeholder answer. Validate the whole set against the lock. Keep flags and skip history independent.

## Evidence required

Inspect generated discriminants and database layout before choosing the authoring shape. Compare populated current and version tables, including draft-only records. Map parent references, Block paths, order, part and choice IDs, version row identity (including `_uuid` where present), rich text, media and relationships. Preserve hidden data until its disposition is known. Never infer identity from array position alone.

Round-trip real shapes through Payload and compare rendered output, locks and marks. Record the winning design, limitations and migration evidence here before [adopting it](https://github.com/OSmall/maths-question-platform/issues/45).

---
name: user-outcome-first
description: Anchor any feature, refactor, or bugfix in who feels it and when before writing code. Use when scoping work, comparing solution sizes on the lightest-form ladder, checking for overengineering or rabbit holes, or proving value with an end-to-end user walkthrough.
---

# User Outcome First

Code changes exist to change someone's experience. Before opening files to edit or adding abstractions, name the person affected, the moment they hit friction, and the smallest change that solves it.

## 1. Anchor in who feels it and when

Write three short, plain-word lines before touching code:

- **Who:** the real role or persona feeling the issue (for example, an Orchard grower checking harvest alerts on a phone, or a maintainer triaging a failed import).
- **Moment:** the exact step in their journey where things break, stall, or confuse them.
- **After:** what they can see, do, or skip once the change ships.

Compare a technical pitch with an outcome anchor:

- *Technical pitch:* "Add a normalized alert-dedupe layer and retry queue."
- *Outcome anchor:* "**Who:** Orchard grower. **Moment:** receives six duplicate frost alerts during a bad cell signal. **After:** sees one clear alert with the latest reading."

**Done when:** a reader who never opens the diff can tell from those three lines whether the finished change actually helped.

## 2. Climb the lightest-form ladder

Pick the lowest rung that genuinely solves the anchored moment. Move up a rung only when every lower rung leaves the user blocked:

1. **Copy, defaults, or config** — clearer wording, a safer default value, an existing toggle, or a config change.
2. **Prompt, script, or tool wiring** — reuse an existing CLI command, helper function, or instruction without changing core architecture.
3. **Data model or contract** — add or reshape a field, validation rule, API payload, or persisted record.
4. **New subsystem or UI flow** — introduce a new service, table, queue, or screen only when rungs 1–3 cannot fix the moment.

When you choose rung 3 or 4, write one sentence explaining which concrete need broke rung 2.

## 3. Run the rabbit-hole check

Before expanding scope or introducing a new layer, pause and test your plan:

- **Real moment check:** point to the specific user step this work serves. Park work aimed at hypothetical future cases in a short follow-up note.
- **Shrink test:** look for one layer of indirection, option flag, or wrapper you can remove while keeping the outcome intact.
- **Side-quest split:** when you spot an unrelated cleanup, rename, or refactor, record it separately and finish the current slice first.
- **Plain-words test:** if a design takes three paragraphs to explain to a teammate, check whether the user even perceives the difference; simplify until the value stays legible in two sentences.

**Done when:** every planned file edit traces back to the **Moment** and **After** lines, and unrelated ideas sit safely in a parked list.

## 4. Prove it with an end-to-end walkthrough

Unit tests verify internal rules; they cannot prove the user's journey works smoothly. Close the slice with a repeatable end-to-end walkthrough:

1. Start from a realistic initial state (sample fixture, clean workspace, or fresh screen).
2. Run 3–6 concrete steps the way the user or caller actually runs them.
3. Observe the real output: rendered page text, CLI stdout, saved file, or API response.
4. Verify the **After** line is visibly true and error states stay understandable.
5. Paste the exact steps and observed result into your summary so anyone can replay them.

Lead your summary with what the user can now do differently. Mention test counts as supporting detail, never as the headline proof.

## Quick template

Copy this block into a task note, plan, or PR description:

```text
Who:       <person or caller>
Moment:    <step where friction happens>
After:     <visible change once shipped>
Rung:      <1 copy/config | 2 prompt/tool | 3 data/contract | 4 new subsystem> — <why lower rungs fall short>
Parked:    <unrelated cleanups or future ideas left out of this slice>
Walkthrough:
  1. <starting state>
  2. <action> -> <observed outcome>
```

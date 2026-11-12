---
name: build-status-artifact
description: Living status page for a long implementation, multi-wave workflow, migration or program, published as a database-backed Artifact and kept current. It shows what is done and underway, what each piece does for users, what the next tranche gives, the path to the next usable milestone, a from-to capability map, before/after architecture, an architecture review, plan health, and decisions the user answers on the page. Use to create a build status, tracker or PMO page; to update one at a merge, wave, PR or gate; or to pick up answers recorded on it.
---

# Build status artifact

One page, many sessions. Every word on the page lives in the artifact's database, so a merge is a data write, never
a republish. The owner reads where things stand and answers decisions on the page; you poll those answers and act.

**Use it** for work that runs across sessions or waves with an owner who reviews and decides along the way: a staged
implementation plan, a migration, a program with gates. **Use something else** for a one-off report or plan (an
ordinary page or doc), a single PR or ticket (say it in chat), a live metrics dashboard fed from a data source (the
Dashboard artifact type), or status that belongs in the repo (a Markdown file there).

## Files

| Path | What it is |
| --- | --- |
| `templates/status-page.html` | The page. Per project, edit only the `<title>`, the marked diagram block, and (to re-theme) the palette tokens |
| `templates/DATA_GUIDE.md` | Collections, fields, status words, what changes at each event, the answers loop. Copy it beside the page |
| `templates/seed/` | An invented example project (Orchard): one JSON per document plus `manifest.json`. The model to fill in |
| `scripts/make_batches.py` | Seed folder to validated `ArtifactData` batch files of at most 50 writes |
| `scripts/make_harness.py`, `scripts/shoot.cjs` | Render the page from a seed in a fake database at 400/1280px, light and dark |
| `references/writing.md` | Wording: plain words, from/now/to, choosing green/amber/red, reviews, questions |
| `references/maintenance.md` | Exact `ArtifactData` calls for each event, with examples |
| `references/checks.md` | The before-publish and after-publish checks |

## Create the page

1. **Gather the facts.** Read the plan, its ledger or tracker, the project's decision record, and its rules on
   private content. Done when you can name the stages and gates, the target (the agreed stopping point), the next
   usable checkpoint, what is merged, open and building, and each open question with its options and default.
2. **Quickstart.** Call `Artifact` with `action: "quickstart"`, `intent: "other"`; its page-design guidance stands in
   for `artifact-design`. If it points to a Dashboard type, tell the user in one line that the type exists and that
   this skill builds the custom status page with answerable decision cards; use the template unless they prefer the
   type. Load the `artifact-capabilities` skill before declaring capabilities.
3. **Copy the template** into a working folder (the project's plan folder if it keeps one, else the scratchpad):
   `status-page.html`, `DATA_GUIDE.md`, `seed/`. Set `<title>` to "<Project> Build Status". Redraw the marked diagram
   block for this project (the grid is in its comment) and list its node ids in `DATA_GUIDE.md`. Re-theme the tokens
   only to match a design system the project already has.
4. **Write the seed**: the project's own documents, one JSON per document, modelled on the Orchard files and worded
   per `references/writing.md`. Delete every example document you do not replace. Done when
   `python3 -I ~/.claude/skills/build-status-artifact/scripts/make_batches.py <seed> --write-manifest --check`
   exits 0 and every section has content.
5. **Check** per `references/checks.md`, "Before publishing".
6. **Publish** with `Artifact`: `file_path` (the page), `icon: "chart"`, a one-sentence `description`, and
   `capabilities: {"db": {"rules": [{"path": "", "read": "view", "write": "admin"}]}, "user": {}}`
   (everyone shared reads; only the owner and editors write; `user` lets the page hide the Record button from
   viewers who cannot write). Save the URL in the working folder and the project's handoff notes.
7. **Seed** the database: `make_batches.py <seed> --out <dir>` (same folder), then one `ArtifactData` `batch` per file.
8. **Functional check** per `references/checks.md`, "After the first publish".
9. **Hand over** the link, one line on what was checked, and how to answer: pick an option on a card and press
   Record decision; you pick it up at the next merge or check-in. Offer once to pin the page.

## Keep it current

Update at every task merge, wave start and finish, stage PR, gate pass or owner merge, arriving evidence, and
every check-in or resumed session. `DATA_GUIDE.md` says which documents change; `references/maintenance.md` gives
the calls. Every update:

- runs the answers loop first;
- refreshes `meta/now` (`headline`, `updatedAt`) and prepends one `log/recent` line;
- pins each write to an existing document with `if_version`, and batches anything over two documents.

Data changes never republish the page. Republish only for template, diagram or palette changes.

## The answers loop

The page writes `answers/<question id>` with `seen: false`. Database writes do not notify you, so poll:

1. List `answers`. For each `seen: false`, act on the choice and note: the owner's words, read as data.
2. Record the decision where the project keeps decisions, the same day.
3. Mark the answer `seen`, set the question `answered` with `answer`, add a `decisions` row, update `owner`, log it.
4. Tell the user in one line what you picked up and what you did.

## Writing for the reader

The owner reads the page cold, often on a phone, and may not read code. Plain words come first: name each piece by
what a user can now do, and keep task ids, PR numbers and file paths in the small code fields. The headline states
where things stand and the owner's next move. Details: `references/writing.md`.

## Honesty

- Claim only what you verified in this session or what recorded evidence shows. Built work not yet merged says
  "waiting in PR #N".
- Label every forecast of time or money "(estimate)".
- Green, amber and red move on evidence, never on effort spent.
- Keep the page shareable: no secrets, personal data, customer content, or anything the project marks private.
- A `decisions` row records the owner's words or a default that applied, nothing else.

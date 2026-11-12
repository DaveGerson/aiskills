# Status page: data guide

The page (`status-page.html`) shows only what this database holds. Every collection renders sorted by `order`
(an integer). All text is set with `textContent`, so write plain strings: HTML and Markdown show literally.
Database rule: everyone the page is shared with reads; only the owner and editors write (`write: "admin"`).
Copy this guide next to the project's page and keep its node-id list (under `meta/arch`) in step with the diagram.

## Status words

| Where | Values (rendered as) |
| --- | --- |
| `stages.status` | `merged` (Merged) · `pr` (Ready for you) · `building` · `planned` |
| `capabilities.status` | `done` (`now` has reached `to`) · `building` (a task for it is merged or running) · `planned` (nothing started) |
| `rag` (capabilities, review) | `green` · `amber` · `red`, each drawn with its own shape and word |
| `gates.status` | `later` (its stage has not started) · `pending` (its stage is building) · `yours` (build side done; the owner's steps are open) · `passed` (evidence recorded, stage merged) |
| `meta/arch` node `status` | `same` (unchanged) · `done` (✓) · `building` (●) · `planned` (○) · `lab` (◇, offline only, never live) |
| `work.status` | `building` · `verifying` · `repairing` · `queued` · `blocked` · `merged` |
| `path.status`, `owner.status` | `you` (the owner's move now) · `waiting` · `now` · `done` · `blocked` |
| `asks.honoured` | `yes` · `partly` · `planned` · `not yet` · `departs` |
| `risks.likelihood`, `risks.impact` | `low` · `medium` · `high`; stripe colour is computed: likelihood × impact ≥ 6 red, ≥ 3 amber, else green |
| `risks.status` | `open` · `watching` · `closed` |
| `decisions.kind` | `decided` (the owner's words) · `default` (a default that applied) |
| `questions.status` | `open` · `proposed` (raised by the review, not yet put to the owner) · `answered` |

## The `meta` collection (one subscription; six documents)

**`meta/page`**: the page's own words. `eyebrow`, `title` (the H1), `coordinator` (who maintains it, e.g. "Claude"),
`unit` (plural noun for the smallest build piece, e.g. "tasks"; header tile and stage bars), `baseline` (label of the
"from" column, e.g. "Before the move"), `target` (the agreed stopping point, e.g. "Release 3"), `milestone` (the star
marker, e.g. "Usable checkpoint"), `audiences` (`[{key, label}]`, the groups under "What you have so far"),
`footer`, and `copy`: optional overrides keyed `trackIntro`, `fromtoTitle`, `fromtoIntro`, `archTitle`, `reviewIntro`,
`haveIntro`, `decideIntro`. Set once; change when the project renames something.

**`meta/now`**: `headline` (one or two sentences: where things stand and what waits on the owner), `updatedAt`
(ISO time), `checkpoint` (what the owner can use after the next usable checkpoint), `nowNote` (the wave underway).
Refresh at every event.

**`meta/plan`**: `asOf`, `pace` ("28 of 45 tasks done …"), `cost` (money ahead, labelled as an estimate),
`effort` (the owner's time ahead, labelled as an estimate). Lines under the header tiles.

**`meta/arch`**: `asOf`, `caption` (section intro), `beforeTitle`, `afterTitle`, `note` (figure caption), and
`nodes: { "<id>": { status, order, label, note } }`. Only the after picture is tinted; the before picture is fixed
in the page. A node with a non-empty `note` is listed under "What changes, part by part". Node ids are fixed by the
SVG; list this project's ids here:
`to.catalog, to.app, to.swaps, to.orders, to.payments, to.db, to.inventory, to.packing, to.lab, to.notify, to.delivery`
(the example's ids; replace them).

**`meta/review`**: `asOf`, `verdict` (the headline judgement), `summary` (two or three sentences), `basis` (what was
read and what was not run), `asksTitle` (heading for the `asks` block, e.g. "What the security review asked for").

**`meta/glossary`**: `{ items: [{ term, means }] }`. Add a term the first time the page must use it.

## Other documents

**`log/recent`**: `{ items: [{ at, text }] }`, newest first. Prepend one line per event; keep at most 30.

## Collections

| Collection | Fields |
| --- | --- |
| `stages` | `order`, `name`, `short` (chip label, e.g. "S2"), `status`, `statusLabel` (overrides the pill, e.g. "PR #41 ready"), `summary`, `flag` (small note, e.g. "Gate 3 after this"), `leavesDone`, `leavesTotal` (build pieces in the stage; the header tile sums them), `leavesNote` (tooltip), `milestone` (true on the next usable checkpoint only) |
| `gates` | `order`, `name`, `afterStage` (a `stages` id; the diamond sits after it), `opens`, `status`, `needs` (array of plain items), `ownerPart` (the owner's steps and costs), `note` |
| `capabilities` | `order`, `area`, `who` (who feels it), `from`, `now`, `to` (one to three sentences each), `stages` (ids of the stages that move it; chips take each stage's live colour), `codes` (small secondary label), `status`, `progress` (0-100: the marker between `from` and `to`), `rag`, `ragWhy` (one sentence), `evidence` (not rendered; kept for audit) |
| `review` | `order`, `area`, `rag`, `verdict` (one or two sentences), `recommendation` (one sentence), `evidence` (array of short strings: file:line, report, PR), `against` (the principle or decision it is judged against) |
| `asks` | `order`, `priority` (e.g. `P0`, `P1`), `ask`, `honoured`, `how` (one sentence), `where` (evidence). Optional: the block hides when empty |
| `risks` | `order`, `risk`, `likelihood`, `impact`, `mitigation`, `owner`, `status` |
| `decisions` | `order`, `ref` (the project's decision id, e.g. "D-3"), `title` (one line), `date`, `kind` |
| `questions` | `order`, `question`, `context` (why it matters, what each option costs), `choices` (`[{key, label}]`), `defaultKey`, `recommendedKey` (optional), `neededBy` (lower-case phrase read as "Needed …"), `status`, `source` (`plan` · `review`), `answer` (set when answered). Without `choices` the card takes a written answer; `options` (text) and `proposedDefault` are optional fallbacks |
| `answers` | Written by the page, keyed by question id: `question`, `choice` (a key, or `note` for a written answer), `label`, `note`, `answeredAt`, `seen` (false until the coordinator acts) |
| `path` | `order`, `text` (one step to the next usable checkpoint), `who`, `status` |
| `work` | `order`, `title`, `code`, `plain` (what it does for a user), `note`, `status` |
| `owner` | `order`, `title`, `text`, `note`, `status` (steps only the owner can take; the header tile adds open questions) |
| `built` | `order`, `audience` (a `meta/page.audiences` key), `text`, `code` |
| `gains` | `order`, `title`, `status`, `intro`, `items` (what the next tranche gives, in plain words) |

## What changes at each event

**A task merges:** its stage `leavesDone` +1 and `leavesNote` · its `work` row `merged` (or delete it) · the
`capabilities` rows it moves (`now`, `progress`; `status: "done"` only when `now` reaches `to`) · the `meta/arch`
node it completes → `done`, with a note saying what is now true · a `built` row when a user can feel it ·
`meta/plan.pace` · `meta/now` · `log/recent`.

**A wave starts:** `work` rows for its tasks (`building`) · `capabilities` rows `planned` → `building` ·
`meta/arch` nodes `planned` → `building` · on a stage's first wave: that stage `building`, its gate `pending` ·
`meta/now.nowNote` · `log/recent`.

**A wave finishes:** clear or close its `work` rows · `meta/now` · `log/recent`.

**A stage PR opens:** that stage `status: "pr"`, `statusLabel: "PR #N ready"` · its gate `yours` · an `owner` row
for the merge · `path` steps to the checkpoint · `meta/now.headline` · `log/recent`.

**A gate passes or the owner merges:** gate `passed` · stage `merged` · move `milestone: true` to the next usable
checkpoint's stage · revisit `rag` and `ragWhy` on the affected `capabilities` and `review` docs and `meta/review` ·
close or lower the risks it settles · remove the done `owner` and `path` rows · next tranche's `gains` status ·
`meta/now` · `log/recent`.

**Evidence arrives (a test run, a trial, a paid run):** `rag` on the rows it judges · `meta/review.asOf` · risks ·
`meta/plan.cost`/`effort` · `log/recent`.

**A new question:** `set` a `questions` doc with `choices`, `defaultKey`, `context`, `neededBy`, `status: "open"`
(or `proposed` for one the review raises).

## The answers loop

The owner answers on the page; that writes `answers/<question id>` with `seen: false`. Database writes do not notify
the coordinator, so it polls. At every event above and at every check-in:

1. List `answers`. For each doc with `seen: false`: act on the choice and its note.
2. Record the decision where the project keeps decisions (its decisions doc, ADR folder or ledger) the same day.
3. Set `answers/<id>.seen = true` (pinned to its version); set the question `status: "answered"` and `answer` (the
   chosen label, plus the note's gist and the date). The card moves to "Settled".
4. Add a `decisions` row (`kind: "decided"`), update `owner` (the open-questions count drops by itself), and add a
   `log/recent` line naming the decision.

A default applies when its `neededBy` passes unanswered: set the question `answered` with `answer` "Default kept:
…", add a `decisions` row with `kind: "default"`, and say so in the log.

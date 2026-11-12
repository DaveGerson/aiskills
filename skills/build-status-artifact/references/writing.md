# Writing the page's words

The reader is the owner: they open the page cold between sessions, often on a phone, and may not read code. Every
line answers "what does this mean for me, and what do I do next?" The value lists for every status field are in
`DATA_GUIDE.md`; this file is how to choose among them and how to word the text.

## Plain words first, codes second

- Name things by what a user recognises: "Change this week's box", not "swap-service v2". The project's codes
  (task ids, PR numbers, ticket keys) go only in `code`, `codes`, `where` and `evidence`, which render small and grey.
- One idea per sentence; short sentences; active voice; past tense in the log, present tense elsewhere.
- Define a term in `meta/glossary` the first time the page must use it (a "wave", a "gate", the project's unit).
- Real numbers with units ("4 of 12 tasks", "about 2 hours", "$0.01 a text"). Label every forecast "(estimate)".
- Leave out mannered devices: dash asides, "not X but Y", colon reveals, scare quotes, "worth noting".

## The headline (`meta/now.headline`)

Where things stand, then the owner's next move, in one or two sentences.
Good: "Ordering and swaps is ready for your trial and merge (PR #41). Packing and delivery is building: 4 of 12 tasks done."
Weak: "Stage 2 complete; S3 W2 in progress; see PR."

## From, now, to (`capabilities`)

Write the three columns about the same subject so they compare at a glance.

- `from`: how it worked before the plan. Fixed history: written once at seeding, corrected only if wrong.
- `now`: only what is true today. Built work waiting in an open PR says so ("…, waiting in PR #41"). "Not started"
  is a fine `now`.
- `to`: the agreed target from the plan, not a wish list.
- `progress`: the share of the row's planned work that is done, weighted toward what a user feels. Move it only
  when `now` changes; `status: "done"` only when `now` has reached `to`.
- `who`: the person who feels it ("Member", "Packing team"); `area`: the outcome in their words.

## Green, amber, red

RAG judges the design and its delivery risk on evidence, never on effort spent.

- **Green**: on track, and evidence shows it (a test, a trial, a measurement, a reviewed design).
- **Amber**: a known risk with a mitigation in hand, or evidence that is still pending.
- **Red**: blocked, overdue for a decision, or resting on a claim nobody has checked yet.

`ragWhy` names the evidence or its absence in one sentence. Change a colour when evidence arrives (a gate, a run,
a trial), and say in the log what moved it.

## The architecture review (`review`, `meta/review`)

Write as an honest second reader of the from → to design.

- `meta/review.verdict`: one sentence the owner could repeat to someone else.
- `summary`: what holds, what is weak, and the one or two things to do before the next stage.
- `basis`: what was read and what was not run ("No tests or live traffic"), so the reader knows the review's reach.
- Each area: `verdict` (what is true and why it matters), `recommendation` (one action, with who and when),
  `evidence` (pointers a reader can follow: file:line, PR, report), `against` (the principle or decision it is
  judged by). Flag machinery no user will feel and building ahead of evidence; those are the common reds and ambers.

## Questions (`questions`)

- One decision per card. `question` is answerable as written.
- `choices` are concrete and mutually exclusive; each label carries its cost or consequence.
- `defaultKey` is what happens if the owner stays silent; `recommendedKey` only when you have a reason, given in
  `context`.
- `neededBy` names a real moment ("before Gate 3"), never "soon".
- Check the project's decision record before asking: a question already settled there is a decision row, not a card.

## Status detail

- `path`: the steps to the next usable checkpoint, in order, each with `who`. `you` marks only the owner's move
  right now.
- `work`: `plain` says what the piece does for a user; `note` says how it is being checked. `verifying` means a
  second checker is on it.
- `built`: what a user can do now; "(waiting in PR #N)" until merged.
- `gains`: what the next tranche lets people do, not the tasks inside it.
- Log lines: one fact each, past tense, newest first. "You kept the default swap deadline: Thursday noon."

---
name: program-docs
description: Standard doc set for a large effort spanning several sessions or agents (a migration, a platform move, a program split into parallel tracks) - one running decision log, a lead brief, architecture map, status and tracks, and per-track brief, design and status docs, in one dated plan folder. Use when starting or picking up such an effort or a lead-and-tracks split, or when asked for a decision log, an architecture doc, sub-architecture docs or "the program docs".
---

# Program docs

A long effort loses its thread between sessions: what was asked, what the owner ruled, what is true in the code, who
builds what, and where it stands. This skill keeps all of that in one dated folder in the repo, in plain words, so the
owner can read it and any fresh agent can pick it up. Every doc has a template in `templates/`.

For a published live view the owner reads and answers on, add the `build-status-artifact` skill on top. That page
mirrors `STATUS.md` and the decision log; the docs here stay the source.

## When to use it

- **Full shape:** a lead session splits the work into parallel tracks, each with its own branch and track lead.
- **Lighter shape:** one track. Drop `TRACKS.md`, `BRIEF-<TRACK>.md` and `STATUS-<TRACK>.md`. The design doc is
  `DESIGN.md`, from the `DESIGN-TRACK.md` template, and `STATUS.md` holds the decisions taken.
- **Use something else** for a single slice (`/implement`), a spec for one feature (`/to-spec`), a foggy map of open
  decisions on a tracker (`/wayfinder`), or a note for the next session alone (`/handoff`).

## The folder

```
docs/plan/YYYY-MM-DD-<slug>/   dated by the day the effort starts
├── BRIEF.md                   the task, for the lead
├── MAP.md                     the architecture map, critic first
├── STATUS.md                  where the whole effort stands
├── TRACKS.md                  the split: tracks, owners, the seam, how to work
├── INDEX.md                   every doc, branch and page, one line each
├── DECISIONS.md               the decision log, only if the project has none
├── <TOPIC>.md                 optional runbook for a shared tool or environment
├── BRIEF-<TRACK>.md           per track, on the lead branch
├── DESIGN-<TRACK>.md          per track, on the track branch
└── STATUS-<TRACK>.md          per track, on the track branch
```

`<TRACK>` is one short upper-case word (`BRIEF-STORAGE.md`). Read a doc on another branch with
`git show <ref>:<path>`; `INDEX.md` says which ref holds it.

## What each doc is for

| Doc | Keeper | What it holds | Template |
| --- | --- | --- | --- |
| Decision log | everyone appends | Every owner ruling in their words, and every default taken for them to check | `DECISIONS.md` |
| `BRIEF.md` | whoever launches the lead | The task in the requester's words, where things stand, work to borrow, a suggested shape, hard rules | `BRIEF.md` |
| `MAP.md` | lead | Today's state as facts with file references, the options, the critic's review, the corrected order | `MAP.md` |
| `STATUS.md` | lead | Phase, done, findings, what runs, decisions taken, the one list of questions for the owner | `STATUS.md` |
| `TRACKS.md` | lead | What is settled, changes since the launch, the tracks, who owns what, the seam, how to work | `TRACKS.md` |
| `BRIEF-<TRACK>.md` | lead | One track's goal, the owner's words, done means, design questions, limits, how to show it | `BRIEF-TRACK.md` |
| `DESIGN-<TRACK>.md` | track lead | The sub-architecture: the review's rulings, the design, slices, risks, the losing options | `DESIGN-TRACK.md` |
| `STATUS-<TRACK>.md` | track lead | The track's status, its own decision log, and its seam changes | `STATUS-TRACK.md` |
| `INDEX.md` | lead | Every doc, branch and page with one line each, and what to read first by question | `INDEX.md` |
| `<TOPIC>.md` | its writer | How to run a shared tool or environment, and the proof that it stays isolated | `RUNBOOK.md` |

## The decision log

**Where it lives.** If the project already keeps a decision log (a file, a live doc, a tracker), use it. When it lives
outside the repo, keep a dated snapshot in the repo that names the revision it copies; the live log wins. A session
that cannot write to the live log appends rows to a pending file beside the snapshot (`<log>-pending.md`), and the
next session with access copies them in and removes the rows it moved. With no log at all, start `DECISIONS.md` in the
program folder from the template.

- **Append-only.** Rows are numbered, newest last, and cited as "row N". A newer ruling on the same point is a new row
  whose Replaces cell names the old one; the old row stays.
- **The owner's exact words,** typos included, with the date. When they picked an option, quote the option.
- **Check before asking.** Search the log and its pending file first. An answered question is cited, never re-asked.
- **Record the same day,** whoever heard it. A track lead the owner spoke to writes the row in the top log.
- **Write only your own rows.** The one in-place edit is the State cell of a default you wrote.
- **Two tables, kept apart:** *Rulings* (the owner's) and *Defaults taken, for the owner to check* (an agent's, each
  with its cost). A default stays open until the owner answers. The answer arrives as a new ruling row, and the
  default's writer sets its State to `confirmed, row N` or `overturned, row N`.
- **Scope.** A ruling the owner limits to one track says so in its Scope cell.
- **The log wins.** Where any doc disagrees with a ruling, follow the ruling and say so in your status.

## Order of work

1. **Read the log.** Done when you know where rulings go and have read every row on the task's subject.
2. **Brief.** Write `BRIEF.md` and start `INDEX.md`. Done when the task is quoted verbatim with its date and the hard
   rules are listed.
3. **Map, with no code changes.** One reader per domain writes a `MAP.md` section: facts with `file:line` and evidence
   marks, the options, the unknowns. Then the **critic**, an agent that wrote no section, checks the claims against
   the code and puts its section first. Done when the critic's corrected order and its "not asked" list exist.
4. **Ask the owner** what the map and the log leave open. Record each answer the same day.
5. **Split** (full shape only). Write `TRACKS.md`, then one `BRIEF-<TRACK>.md` per track. Done when every path the work
   touches has one owner or is marked frozen, and the seam between tracks is named.
6. **Design each track** in `DESIGN-<TRACK>.md` with Design-It-Twice (method in the `codebase-design` skill): two or
   more designs from separate agents, one review that rules between them, and each losing option's offer recorded.
   Then an **independent test**: a fresh agent with only the brief, the design and the code runs the plan and patches
   it. Done when the review's rulings and the test's verdict are in the doc.
7. **Build and check** in slices. Each track lead updates `STATUS-<TRACK>.md` at every slice.
8. **Finish.** Each track's status states what works, the proof, what it did not do, and every default it took. The
   lead integrates, reruns the checks on the combined result, and writes the outcome in `STATUS.md`.

**At the end of every phase:** update the status docs, roll up, update `INDEX.md`, then commit by name and push.

## Rolling up

| Item | Written first | Rolls up to | When |
| --- | --- | --- | --- |
| An owner ruling, to anyone | The decision log, by whoever heard it; status docs cite the row | (already at the top) | Same day |
| A default taken | The taker's status, "Decisions taken, for the owner to check" | The log's defaults table, by the lead | Each phase end |
| A question for the owner | The asker's status, "Waiting on the owner" | `STATUS.md` "Waiting on the owner", the one list | Each phase end |
| A seam change | `STATUS-<TRACK>.md` "Seam changes" | Other tracks read it at each phase start; the lead at integration | Before the push |
| A change of scope, branch or owner after launch | `TRACKS.md` "Changes since the launch", by the lead | (stays there; it beats the briefs) | Same day |

## Conventions

- **Plain words.** The owner reads these docs. Say what a user feels, and put codes and row numbers beside the words.
- **Owner questions are multiple choice with a proposed default,** asked only after checking the log.
- **Keep going on defaults.** Where no ruling covers a choice, take the safer default, record it with its cost, and
  continue. Stop only at a one-way door (spending, real data, anything irreversible): write the spec or script it
  needs, list it under "Waiting on the owner", and carry on with the rest.
- **Evidence marks** in `MAP.md` and design docs: [V] read the code or ran it, [I] inferred, [U] unknown. Say who
  verified each result ("the agent reported it; the lead did not rerun it").
- **Every doc opens with a header:** keeper, branch, base commit, updated date.
- **One keeper per doc.** To change another keeper's doc, write what and why in your own status; the keeper edits.
- **Banners, not rewrites.** When a ruling overtakes part of a doc, add a dated banner at its top naming the row and
  what it supersedes. Newer and more specific wins: the log over every doc, "Changes since the launch" over the
  briefs, the critic over the readers.
- **Commit and push the docs at the end of each phase,** staged by name, and record the commit in the status.
- **Private content stays out.** Follow the project's privacy rules, and refer to real data by neutral ids.

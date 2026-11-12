# <Effort>: <n> parallel tracks

> Kept by <lead>. Read this, then `BRIEF.md` (its hard rules still bind you), `MAP.md` and your own brief.

The owner, <YYYY-MM-DD> (row <N>):

> "<exact words that authorize the split>"

## What is settled

<!-- The rulings every track builds on, each with its row. -->

- **<point>** (row <N>): "<owner's words>"

## Changes since the launch

<!-- Added the same day, with the owner's words. Where these differ from the briefs, these win. -->

## The tracks

| | <Track A> | <Track B> |
| --- | --- | --- |
| Goal | | |
| Worktree | | |
| Branch | | |
| Brief | `BRIEF-<A>.md` | `BRIEF-<B>.md` |
| Status it keeps | `STATUS-<A>.md` | `STATUS-<B>.md` |
| Own resources | <ports, test databases, environment file> | |

## Who owns what

| Area (files, folders, docs) | Owner |
| --- | --- |
| `<path>`, `<path>` | <Track A> |
| `<path>` | <Track B> |
| `<path>` | Nobody: frozen for this effort |

**The seam between tracks** is <the contracts: interfaces, protocols, schemas>. <Track A> calls them as they are;
<Track B> may change what sits behind them. A track that must change the seam keeps the old form working where it can,
and writes the change under "Seam changes" in its status before pushing. Other tracks read that section at the start
of each phase.

**Shared pieces:** <what one track builds for both, where it is pushed, how the other takes it (by merging that commit),
and how changes are proposed (through status)>.

**One variable at a time:** each track compares only against `<base>` at `<sha>`. The combined result is compared at
integration. Tracks take shared pieces only by the route above; the lead integrates everything else.

## How to work

- **Design first:** Design-It-Twice, one design review, the result in `DESIGN-<TRACK>.md`, pushed.
- **Build in slices,** test-first at public seams. Commit small, stage by name, push after each slice.
- **End each stage** with one adversarial review and one patch pass, then the project's merge gate.
- **Keep going.** Where no ruling covers a choice, check the log, take the safer default, record it under "Decisions
  taken, for the owner to check" with its cost, and continue. Stop only at a one-way door: <spending, real data,
  anything irreversible>. Write what it needs, list it under "Waiting on the owner", and carry on with the rest.
- **Keep your status current** at every slice, in plain words.

## Owner answers

If the owner speaks to you directly, add a row to the decision log the same day, with their exact words, the date and
the scope they gave. Write only your own rows.

## Finishing a track

1. Open a draft pull request from the track branch into `<lead branch>`.
2. In your status: what now works, the proof, what you did not do, and every default you took.
3. <any run spec or script the owner must approve>

The lead then merges the tracks into `<lead branch>`, reruns the checks together, and reports in `STATUS.md`.

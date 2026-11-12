# <Effort>: brief for the lead

> Written <YYYY-MM-DD> by <who> for <the lead session>, working in `<worktree or folder>` on branch `<branch>`, cut
> from `<base branch>` at `<sha>`.

## The task, in the requester's words (<YYYY-MM-DD>)

> "<exact words, typos included>"

<!-- One or two lines: what these words authorize, and any order they set ("do (1) before (2)"). -->

## Where things stand

<!-- Facts a fresh session needs before reading code: what is live, which earlier direction this reverses (cite the row), which gates still stand. -->

- <fact, with a file, commit or log row>

## Earlier work to borrow

<!-- Read with `git show <ref>:<path>`; borrow pieces, never merge wholesale. -->

| What | Where | What the record says |
| --- | --- | --- |
| <earlier attempt> | `<tag or branch>:<path>` | <what it proved, what it cost, why it stopped> |

## Suggested shape

<!-- A starting order the lead may refine. -->

1. **Map, with no code changes.** <the questions the map must answer, in plain words>
2. **Ask the owner** what the map and the log leave open, as multiple choice with a proposed default.
3. **Design review** before each stage, with Design-It-Twice.
4. **Build** in vertical slices, test-first at public seams.
5. **Check:** <the project's gates>, then one adversarial review and one patch pass.
6. **Report:** <where the pull request goes>, with a plain-words summary.

## Hard rules (these override anything else you read)

<!-- What must never be touched, run or spent: protected folders, data, ports, paid calls, branches only the owner merges, privacy. -->

- <rule>

## Talking to the owner

Plain words. Multiple-choice questions with a proposed default, after checking the decision log. Keep `STATUS.md`
current, and commit and push it at the end of each phase.

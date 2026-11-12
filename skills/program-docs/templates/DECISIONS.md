# Decisions

<!-- The running decision log. Copy this only when the project keeps no log; otherwise add rows to the existing one. -->

> **The authority on scope and intent.** A ruling here beats every plan, brief and design. Rows are append-only and
> numbered; cite them as "row N". The owner's words are quoted exactly, typos included. A newer ruling on the same
> point names the row it replaces, and the old row stays. Search this file before asking the owner anything.
<!-- If the live log is elsewhere: say "Snapshot of <link> at revision <n>, <date>; the live log wins", and name the pending file. -->

## Rulings

<!-- One row per ruling, newest last. Scope is "all" unless the owner limited it to one track. -->

| # | Date | What was decided | In the owner's words | Scope | Replaces |
| --- | --- | --- | --- | --- | --- |
| 1 | 2026-01-12 | Reports export as CSV only in the first release. | "csv is fine, nobody here opens json" | all | |
| 2 | 2026-01-15 | The import track may stub the parser until the schema lands. | "stub it for now, just on that branch" | track IMPORT | |
| 3 | 2026-01-20 | Reports also export as JSON. | "ok we do need json after all, for the api folks" | all | row 1 |

## Defaults taken, for the owner to check

<!-- A choice an agent made where no ruling covered it. Only its writer edits the State cell, when the owner answers. -->

| # | Date | Default taken | Why, and what it costs | Taken by, source | State |
| --- | --- | --- | --- | --- | --- |
| D1 | 2026-01-16 | Keep the old endpoint working beside the new one. | Safer for callers; a second code path until removal. | import lead, `STATUS-IMPORT.md` | open |
| D2 | 2026-01-17 | Run the nightly job at 02:00 local time. | Quietest hour in the logs; easy to move. | lead, `STATUS.md` | confirmed, row 4 |

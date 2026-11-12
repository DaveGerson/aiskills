# Skills

Original agent skills maintained in this repository. Each skill lives directly one level under `skills/` so it can be discovered natively by Claude Code, Antigravity (`skills.json`), OpenAI Codex, Gemini CLI, and `skills.sh`.

## Included Skills

| Skill | Scope | Description |
| :--- | :--- | :--- |
| [`program-docs`](./program-docs/SKILL.md) | Claude Code, Antigravity, Codex, any Markdown-capable agent | Standard in-repo documentation set for large multi-session or multi-track engineering programs (`docs/plan/YYYY-MM-DD-<slug>/`): an append-only decision log (`DECISIONS.md`), lead `BRIEF.md`, critic-verified `MAP.md`, `STATUS.md`, `TRACKS.md`, `INDEX.md`, optional `RUNBOOK.md`, and per-track `BRIEF-<TRACK>.md`, `DESIGN-<TRACK>.md` (Design-It-Twice + independent test), and `STATUS-<TRACK>.md`. |
| [`build-status-artifact`](./build-status-artifact/SKILL.md) | Claude Artifacts (`Artifact` + `ArtifactData`) | Living, database-backed HTML status page (`status-page.html`) for multi-wave programs and migrations. Displays capability progress, before/after architecture, plan health, and interactive decision cards the owner answers directly on the page (polled via the answers loop). Includes the invented **Orchard** seed project and `make_batches.py` validator. |

## How They Pair Together

- **[`program-docs`](./program-docs/SKILL.md)** is the **in-repository source of truth**. Every owner ruling (quoted verbatim with row numbers), default taken (with its cost), critic-verified codebase map, seam change, and slice checkpoint lives in plain Markdown committed per phase.
- **[`build-status-artifact`](./build-status-artifact/SKILL.md)** is the **optional live executive/owner view** layered on top of `program-docs`. It mirrors `STATUS.md` and the decision log into a shareable database-backed page where stakeholders read progress on desktop or mobile and record rulings that roll back into `DECISIONS.md`.

## Adding a New Skill

1. Create `skills/<skill-name>/SKILL.md` with YAML frontmatter (`name` and `description`), plus any `templates/`, `references/`, or `scripts/` subdirectories.
2. Add `"./skills/<skill-name>"` to [`.claude-plugin/plugin.json`](../.claude-plugin/plugin.json).
3. Add the skill to the table above and to the root [`README.md`](../README.md).
4. Verify no personal paths, tokens, or private project names appear in the skill directory.

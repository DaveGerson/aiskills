# Global Agent Instructions

## 1. Tool Layering Framework

[Agent Baton](https://github.com/DaveGerson/agent-baton) is the multi-agent orchestration engine. [`program-docs`](https://github.com/DaveGerson/aiskills/tree/master/skills/program-docs) and [`build-status-artifact`](https://github.com/DaveGerson/aiskills/tree/master/skills/build-status-artifact) govern multi-session architecture, parallel tracks, and running decision logs. Matt Pocock's skills (`mattpocock/skills`) and `/brainstorming` (`obra/superpowers`) provide human-in-the-loop discovery, spec/ticket shaping, and model-invoked engineering craft (Ousterhout deep modules, seam-based TDD, deterministic bug diagnosis, and 2-axis code review).

| Layer | Concern | Tool / Skill Suite | Role |
|-------|---------|--------------------|------|
| **1. Discovery, Shaping & Program Governance** | *What* to build, *why*, and *how multi-session decisions stay aligned* | **`program-docs` + Matt Pocock Flow Skills + `/brainstorming`** | `/brainstorming` (open-ended exploration & visual companion), `/grill-with-docs` or `/grill-me` (Socratic decision-frontier interview + `GLOSSARY.md`/ADRs), `/wayfinder` (foggy tracker maps), `program-docs` + `build-status-artifact` (multi-session / multi-track briefs, critic-verified `MAP.md`, append-only decision log, and live owner status page), `/to-spec` (pins public test seams), `/to-tickets` (vertical tracer-bullet slices). |
| **2. Orchestration & Execution** (core) | *Who* does the work, *when*, with what guardrails | **Agent Baton** (`baton plan` → `baton execute`) & **`/implement`** | Use `/implement` for a single vertical slice in one context window. Use **Agent Baton** for complex cross-cutting work (3+ files across domains, parallel worktree dispatch, QA gates, execution tracing). |
| **3. Engineering Craft** (model-invoked) | *How* each agent writes, tests, debugs, and reviews code | **Matt Pocock Discipline Skills + UI & A11y Craft** | `codebase-design` (Ousterhout deep modules + Design-It-Twice), `tdd` (Red→Green vertical slices at public seams; no tautological tests), `diagnosing-bugs` (Phase 1 tight red repro loop), `code-review` (parallel Standards + Spec subagents), `domain-modeling`, `improve-codebase-architecture`, `pr`, `frontend-design`, `web-design-guidelines`, AccessLint WCAG skills (`a11y-refactor`, `contrast-checker`, `link-purpose`, `use-of-color`), `writing-clearly-and-concisely`. |

### Decision Guide

| Situation | Use |
|-----------|-----|
| Exploring an open-ended idea, product vision, or UI mockup | **`/brainstorming`** |
| Stress-testing requirements, domain terms, and architectural trade-offs | **`/grill-with-docs`** (in repo) or **`/grill-me`** (stateless) → **`/to-spec`** → **`/to-tickets`** |
| Large multi-session migration, platform move, or lead-and-tracks split | **`program-docs`** (+ **`build-status-artifact`** for a live owner status & decision page) |
| Huge, foggy multi-session initiative on an issue tracker before shaping a spec | **`/wayfinder`** |
| Complex cross-cutting change (3+ files, multiple domains, risk gates) | **Agent Baton** (`baton plan` → `baton execute`) |
| Single vertical-slice ticket or focused feature | **`/implement`** (drives `tdd` at agreed seams + `code-review`) |
| Auditing shallow modules / leaky seams or planning a structural refactor | **`/improve-codebase-architecture`** |
| Post-session cleanup to turn mistakes into linters/hooks & prune `AGENTS.md` | **`/retro`** |

---

## 2. Core Engineering & Safety Discipline

- **Repository Instructions First:** Always check and follow the repository's root `CLAUDE.md` and `AGENTS.md` (plus any subdirectory guides and `docs/plan/` program or handoff docs if present). Project-specific safety boundaries supersede generic defaults.
- **CLI Code Intelligence First (0 Token Tax):**
  - Use **`cymbal`** for fast symbol indexing, file outlines, caller/impact graphs, and reference lookup before broad text searches.
  - Use **`ast-grep` (`sg`)** for structural AST searches and safe multi-file code patterns (`sg -p '<pattern>' -l ts`).
  - Use **`knip`** (`knip` / `npx knip`) to detect dead code, unused exports, and orphaned types in TypeScript/React projects.
  - Use **`gh`** (GitHub CLI) for PRs, issues, and CI checks.
- **Surgical Edits & Git Hygiene:** Stage files explicitly by name (`git add <file>`). Never run `git add -A`, `git add .`, `git clean`, `git reset --hard`, `git stash`, `git checkout .`, or `git push --force` unless explicitly instructed by the user.
- **Secret & Data Protection:** Never open, read, print, or stage `.env*` files, `~/.secrets`, credential files, or live user databases.
- **Validation First:** Always run the narrowest relevant typecheck, linter, and unit test suite for the specific area you are changing before declaring success. Never claim a check passed without running it in the current session.
- **Documentation Integrity:** Preserve existing comments and docstrings unrelated to your changes. After completing significant structural work, update the repository's documented architecture/API files (per its root `CLAUDE.md` / `AGENTS.md`) before merging.

---

## 3. Project Orchestration Rules (Agent Baton)

When the `orchestrator` agent is invoked for multi-domain tasks:

1. **Create a plan** using `baton plan "task description" --save --explain`. It writes `plan.json` and `plan.md` to `.claude/team-context/`.
2. **Start execution** with `baton execute start`.
3. **Drive the execution loop** across `DISPATCH`, `GATE`, `APPROVAL`, `COMPLETE`, `FAILED`, `WAIT`, `FEEDBACK`, `INTERACT`, `SWARM_DISPATCH`, or `CHECKPOINT`. When dispatching 2+ agents in parallel, every Agent call MUST include `isolation: "worktree"`.
4. **Finalize** with `baton execute complete` (or resume interrupted runs with `baton execute resume`).
5. **Regulated Domain Rules:** Work touching regulated/audit-controlled data must involve `subject-matter-expert` and `auditor`.

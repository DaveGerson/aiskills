# AI Skills & Multi-Agent Setup

Original agent skills and cross-harness configuration templates I use daily across **Claude Code**, **Google Antigravity (AGY)**, and **OpenAI Codex** to run multi-session engineering programs, keep parallel agent tracks aligned, and ship production software without losing context between sessions.

---

## Featured Skills

Every skill lives one level deep under [`skills/`](./skills/) so it works cleanly as a plugin, symlink, or `skills.json` mount.

### 1. [`program-docs`](./skills/program-docs/SKILL.md)
**In-repository governance, architecture maps, and decision logs for multi-session or multi-track efforts.**

Long migrations, platform moves, and parallel-track builds lose their thread between sessions: what was asked, what the owner ruled, what is actually true in the code, who owns which seam, and where things stand. `program-docs` keeps the entire record in plain words inside one dated folder (`docs/plan/YYYY-MM-DD-<slug>/`) backed by 10 ready-to-use templates in [`skills/program-docs/templates/`](./skills/program-docs/templates/):

```text
docs/plan/YYYY-MM-DD-<slug>/
├── BRIEF.md                   # Exact task in the requester's words + hard rules
├── MAP.md                     # Fact-checked codebase map (independent critic section first)
├── STATUS.md                  # Overall phase, verified results, and the single owner-question list
├── TRACKS.md                  # Parallel track split, path ownership, and seam contracts
├── INDEX.md                   # One-line directory of every doc, branch, and ref
├── DECISIONS.md               # Append-only rulings (verbatim) + agent defaults with their cost
├── <TOPIC>.md                 # Optional shared environment/tool runbook (from RUNBOOK.md)
├── BRIEF-<TRACK>.md           # Per-track goal, done criteria, and constraints
├── DESIGN-<TRACK>.md          # Sub-architecture via Design-It-Twice + independent fresh-agent test
└── STATUS-<TRACK>.md          # Per-track slice progress, defaults taken, and seam changes
```

- **Supports two shapes:** **Full shape** (lead + parallel track branches/worktrees) and **Lighter shape** (single track: `BRIEF.md`, `MAP.md`, `DESIGN.md`, `STATUS.md`, `DECISIONS.md`).
- **Evidence & authority rules:** Append-only numbered rulings (`row N`) always beat stale docs; claims carry `[V]` (verified), `[I]` (inferred), or `[U]` (unknown) marks; agents continue on safe recorded defaults and stop only at irreversible one-way doors.

### 2. [`build-status-artifact`](./skills/build-status-artifact/SKILL.md)
**Living, database-backed status page and interactive decision loop for stakeholders.**

Pairs on top of `program-docs` (or any multi-wave plan) to publish a persistent HTML status artifact ([`status-page.html`](./skills/build-status-artifact/templates/status-page.html)) backed by document collections rather than static HTML rewrites:

- **Plain-language progress:** Shows what users can do today vs. next tranche, capability map, before/after architecture diagram, architecture review, and plan health.
- **Interactive answers loop:** Stakeholders answer open multiple-choice decision cards directly on the page (desktop or mobile); the agent polls `answers/*` at each merge or check-in and records rulings back into the project's decision log.
- **Validated batch tooling:** Includes [`make_batches.py`](./skills/build-status-artifact/scripts/make_batches.py), local light/dark viewport harness scripts (`make_harness.py`, `shoot.cjs`), and a complete example seed project (**Orchard**) in [`templates/seed/`](./skills/build-status-artifact/templates/seed/).

### 3. [`user-outcome-first`](./skills/user-outcome-first/SKILL.md)
**Plain-language scoping, lightest-form sizing, and end-to-end proof for any change.**

Anchors every feature, refactor, or bugfix in **Who** feels it, the **Moment** friction hits, and what changes **After**. Walks the lightest-form solution ladder (copy/config → prompt/tool → data model → new subsystem), checks for scope rabbit holes, and proves value with a repeatable end-to-end walkthrough rather than test-count vanity.

### 4. [`offline-safe-testing`](./skills/offline-safe-testing/SKILL.md)
**`$0` offline-safe test sandbox discipline.**

Isolates test runs across five layers: temp `HOME` and state directories, blank-wins secret shadowing (`API_KEY=""` so `.env` loaders cannot re-populate real keys), non-loopback socket fencing, ephemeral `port=0` / dedicated spare ports, and sanitized local fixtures so live user data and paid APIs stay untouched.

### 5. [`cross-repo-handoffs`](./skills/cross-repo-handoffs/SKILL.md)
**Thin, explicit boundaries across decoupled repositories or domain packages.**

Keeps multi-repo changes safe with zero accidental cross-imports, explicit contract diffs (field changes, compatibility, validation owner), shared golden fixture parity tested on both sides, and exporter-first rollout sequencing.

### 6. [`worktree-fleet-hygiene`](./skills/worktree-fleet-hygiene/SKILL.md)
**Read-only fleet audits, safe worktree pruning, and clean merge-time snapshots.**

Orients across parallel git worktrees read-only, sorts every tree into `Safe to prune` (`0` ahead, clean, unlocked, idle), `Needs owner review`, or `Protected (hands-off)`, removes approved trees without `--force`, and regenerates auto-generated snapshot files from merged sources instead of hand-resolving conflict markers.

---

## Quick Installation

For full file-by-file placement tables and workstation setup instructions, see **[`docs/INSTALLATION.md`](./docs/INSTALLATION.md)**.

### Install via Plugin / Skill CLI

| Harness | Command |
| :--- | :--- |
| **Claude Code** | `claude plugin marketplace add DaveGerson/aiskills && claude plugin install davegerson-skills@davegerson` |
| **OpenAI Codex** | `codex plugin marketplace add DaveGerson/aiskills && codex plugin add davegerson-skills@davegerson` |
| **Gemini CLI** | `gemini skills install https://github.com/DaveGerson/aiskills.git --path skills` |
| **Cursor / Windsurf / Amp / Other (`skills.sh`)** | `npx skills@latest add DaveGerson/aiskills` |

### Or Mount Directly from a Git Checkout (Claude Code, Antigravity, Codex)

```bash
git clone https://github.com/DaveGerson/aiskills.git ~/.local/share/davegerson-aiskills

# Link individual skills into Claude Code or Codex:
ln -sfn ~/.local/share/davegerson-aiskills/skills/program-docs ~/.claude/skills/program-docs
ln -sfn ~/.local/share/davegerson-aiskills/skills/build-status-artifact ~/.claude/skills/build-status-artifact
ln -sfn ~/.local/share/davegerson-aiskills/skills/user-outcome-first ~/.claude/skills/user-outcome-first
ln -sfn ~/.local/share/davegerson-aiskills/skills/offline-safe-testing ~/.claude/skills/offline-safe-testing
ln -sfn ~/.local/share/davegerson-aiskills/skills/cross-repo-handoffs ~/.claude/skills/cross-repo-handoffs
ln -sfn ~/.local/share/davegerson-aiskills/skills/worktree-fleet-hygiene ~/.claude/skills/worktree-fleet-hygiene
```

In **Google Antigravity (AGY)**, point `~/.gemini/config/skills.json` at `~/.claude/skills` (or directly at `~/.local/share/davegerson-aiskills/skills`) so both harnesses share one skill tree cleanly — see [`setup/antigravity/skills.json`](./setup/antigravity/skills.json).

---

## Cross-Harness AI Setup & Tool Layering

Alongside `skills/`, [`setup/`](./setup/README.md) contains the sanitized global instruction files and hooks I run across harnesses:

- **Claude Code:** [`setup/claude/CLAUDE.md`](./setup/claude/CLAUDE.md), [`setup/claude/hooks/statusline.cjs`](./setup/claude/hooks/statusline.cjs), [`setup/claude/settings.snippet.json`](./setup/claude/settings.snippet.json)
- **Google Antigravity (AGY):** [`setup/antigravity/GEMINI.md`](./setup/antigravity/GEMINI.md), [`setup/antigravity/skills.json`](./setup/antigravity/skills.json), [`setup/antigravity/mcp_config.snippet.json`](./setup/antigravity/mcp_config.snippet.json)
- **OpenAI Codex:** [`setup/codex/AGENTS.md`](./setup/codex/AGENTS.md), [`setup/codex/config.snippet.toml`](./setup/codex/config.snippet.toml)

### External Dependencies (Referenced, Not Mirrored)

Rather than copying third-party repositories into this repo, [`docs/STACK_AND_DEPENDENCIES.md`](./docs/STACK_AND_DEPENDENCIES.md) documents how these skills compose with the rest of my stack:

1. **Orchestration:** [**Agent Baton**](https://github.com/DaveGerson/agent-baton) (`baton plan` → `baton execute`, worktree dispatch, and `baton install` for specialist agents/references) + **Antigravity Native Swarm**.
2. **Discovery, Specs & Engineering Craft:** [**Matt Pocock's Skills**](https://github.com/mattpocock/skills) (`/grill-with-docs`, `/wayfinder`, `/to-spec`, `/to-tickets`, `/implement`, `codebase-design`, `tdd`, `diagnosing-bugs`, `code-review`, `retro`) + [**Superpowers**](https://github.com/obra/superpowers) (`/brainstorming`).
3. **UI, Prose & WCAG Accessibility:** `frontend-design` (Anthropic), `web-design-guidelines` (Vercel), AccessLint WCAG suite (`a11y-refactor`, `contrast-checker`, `link-purpose`, `use-of-color`), and `writing-clearly-and-concisely`.
4. **Zero-Token-Tax CLI & MCPs:** [`cymbal`](https://github.com/1broseidon/cymbal), [`ast-grep` (`sg`)](https://github.com/ast-grep/ast-grep), [`knip`](https://github.com/webpro-nl/knip), [`gh`](https://github.com/cli/cli), **Context7 MCP**, and Pyright / TypeScript LSPs.

---

## Repository Structure

```text
.
├── .claude-plugin/            # Plugin & self-hosted marketplace manifests
├── docs/
│   ├── INSTALLATION.md        # File-by-file installation & linking guide (Claude, AGY, Codex)
│   └── STACK_AND_DEPENDENCIES.md # Full dependency map & upstream links
├── setup/                     # Sanitized global instructions, statusline hook & config snippets
│   ├── antigravity/           # GEMINI.md, skills.json, mcp_config.snippet.json
│   ├── claude/                # CLAUDE.md, hooks/statusline.cjs, settings.snippet.json
│   └── codex/                 # AGENTS.md, config.snippet.toml
├── skills/
│   ├── build-status-artifact/ # Live DB-backed status page, Orchard seed & batch validator
│   ├── cross-repo-handoffs/   # Contract diffs, golden fixtures & exporter-first rollouts
│   ├── offline-safe-testing/  # $0 test isolation: temp HOME, blank secrets & socket fencing
│   ├── program-docs/          # Multi-session / multi-track program doc set & 10 templates
│   ├── user-outcome-first/    # Outcome anchoring, lightest-form ladder & e2e walkthroughs
│   └── worktree-fleet-hygiene/ # Read-only fleet audits, safe pruning & snapshot regeneration
├── CLAUDE.md                  # Maintainer & agent conventions for this repository
├── AGENTS.md                  # Symlink to CLAUDE.md
└── LICENSE                    # MIT
```

## License

[MIT](./LICENSE)

# Stack & External Dependencies

This repository intentionally ships **only original skills and sanitized harness configuration templates**. The broader daily-driver workflow across **Claude Code**, **Google Antigravity (AGY)**, and **OpenAI Codex** composes several open-source orchestration engines, skill suites, plugins, MCP servers, and CLI tools.

Use this document as the canonical dependency manifest and reference map when setting up a workstation or understanding how the skills in this repo interact with the rest of the stack.

---

## Architecture Overview

```mermaid
flowchart TD
    subgraph L1["Layer 1: Discovery, Shaping & Program Governance"]
        B["/brainstorming (obra/superpowers)"]
        G["/grill-me & /grill-with-docs (mattpocock/skills)"]
        W["/wayfinder, /to-spec, /to-tickets (mattpocock/skills)"]
        PD["program-docs + build-status-artifact (THIS REPO)"]
    end

    subgraph L2["Layer 2: Orchestration & Execution"]
        AB["Agent Baton: baton plan -> baton execute (DaveGerson/agent-baton)"]
        AGYS["Antigravity Native Swarm / Subagents (AGY Built-in)"]
        IMP["/implement (mattpocock/skills)"]
    end

    subgraph L3["Layer 3: Engineering, UI & Accessibility Craft"]
        MPD["codebase-design, tdd, diagnosing-bugs, code-review, domain-modeling, retro (mattpocock/skills)"]
        UIA["frontend-design (Anthropic), web-design-guidelines (Vercel)"]
        A11Y["a11y-refactor, contrast-checker, link-purpose, use-of-color (AccessLint)"]
        PROSE["writing-clearly-and-concisely (Strunk / agent-toolkit)"]
    end

    subgraph INFRA["Zero-Token-Tax CLI & MCP Foundation"]
        CLI["cymbal | ast-grep (sg) | knip | gh"]
        MCP["Context7 MCP + Pyright / TypeScript LSP"]
    end

    L1 --> L2 --> L3 --> INFRA
```

---

## 1. Multi-Agent Orchestration

| Tool | Used In | Role | Source & Install |
| :--- | :--- | :--- | :--- |
| **Agent Baton** (`baton`) | Claude Code, CLI | Multi-agent planning (`baton plan`), gated execution (`baton execute`), worktree isolation, bead memory, PMO trace, and specialist agent/reference installer (`~/.claude/agents/` & `~/.claude/references/`). | [`DaveGerson/agent-baton`](https://github.com/DaveGerson/agent-baton)<br>`uv tool install git+https://github.com/DaveGerson/agent-baton.git && baton install` |
| **Antigravity Swarm & Slash Workflows** | Antigravity (AGY) | Native multi-agent message-board `swarm` (`workspace: "share"` / `"branch"`), subagents (`research`, `self`), and built-in workflows (`/plan`, `/grill-me`, `/boost`, `/goal`). | Built into Google Antigravity IDE & `agy` CLI |

---

## 2. Companion Skill Suites & Plugins (Not Vendored Here)

`program-docs` references concepts such as **Design-It-Twice** (from `codebase-design`) and explicitly routes single-slice or pre-spec work to `/implement`, `/to-spec`, `/wayfinder`, and `/handoff`. Install these directly from their upstream sources:

### Core Engineering & Flow Skills
- **[Matt Pocock's Skills (`mattpocock/skills`)](https://github.com/mattpocock/skills)** — Used across Claude Code, Antigravity, and Codex:
  - *Discovery & Shaping:* `/grill-me`, `/grill-with-docs`, `/wayfinder`, `/to-spec`, `/to-tickets`, `/triage`, `/ask-matt`
  - *Execution & Craft:* `/implement`, `/implement-spec`, `codebase-design` (Ousterhout deep modules & Design-It-Twice), `tdd`, `diagnosing-bugs`, `code-review`, `domain-modeling`, `improve-codebase-architecture`, `pr`, `retro`, `handoff`, `writing-for-agents`
  - *Install:*
    - Claude Code: `claude plugin install mattpocock-skills@claude-plugins-official`
    - Codex: `codex plugin marketplace add mattpocock/skills && codex plugin add mattpocock-skills@mattpocock`
    - Local git clone + symlink: clone `https://github.com/mattpocock/skills.git` and run its `scripts/link-skills.sh` (links into `~/.claude/skills` and `~/.agents/skills`, which Antigravity also picks up via `skills.json`).

### Collaborative Brainstorming & Prose Craft
- **[Superpowers (`obra/superpowers`)](https://github.com/obra/superpowers)** — Provides `/brainstorming` (with interactive browser visual companion) alongside structured debugging and collaboration workflows.
  - *Install (Claude Code):* `claude plugin install superpowers@claude-plugins-official`
- **`writing-clearly-and-concisely`** ([`softaworks/agent-toolkit`](https://github.com/softaworks/agent-toolkit/tree/main/skills/writing-clearly-and-concisely)) — Applies William Strunk Jr.'s *The Elements of Style* to human-facing documentation, status pages, commit messages, and UI copy.

### Frontend Design & WCAG Accessibility Suite
- **`frontend-design`** ([`anthropics/claude-plugins-official`](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design)) — Intentional typography, palette, layout, and motion direction for web UIs and HTML artifacts.
- **`web-design-guidelines`** ([`vercel-labs/web-interface-guidelines`](https://github.com/vercel-labs/web-interface-guidelines)) — Audits UI components against Vercel's Web Interface Guidelines.
- **AccessLint Accessibility Skills** ([`AccessLint/claude-marketplace`](https://github.com/AccessLint/claude-marketplace)) — WCAG 2.1/2.2 compliance skills used during frontend reviews and refactors:
  - `a11y-refactor` — Component and ARIA refactoring across files
  - `contrast-checker` — Foreground/background WCAG AA/AAA contrast verification and palette-preserving alternatives
  - `link-purpose` — WCAG 2.4.4 Link Purpose (In Context) analyzer
  - `use-of-color` — WCAG 1.4.1 Use of Color compliance checker

### Language Server Plugins (Claude Code)
- `pyright-lsp@claude-plugins-official` — Python static type intelligence
- `typescript-lsp@claude-plugins-official` — TypeScript/JavaScript language server diagnostics and symbol resolution

---

## 3. MCP Servers & Platform Capabilities

| Capability / MCP | Harnesses | Purpose & Source |
| :--- | :--- | :--- |
| **Context7 MCP** (`@upstash/context7-mcp`) | Antigravity, Codex, Claude Code | Fetches current, version-specific library and framework documentation (`resolve-library-id`, `query-docs`). Upstream: [`upstash/context7`](https://github.com/upstash/context7). |
| **Claude Artifacts (`Artifact` & `ArtifactData`)** | Claude Desktop / claude.ai | Powers [`build-status-artifact`](../skills/build-status-artifact/SKILL.md) with persistent `window.claude` document collections (`db` and `user` capabilities) so status updates write JSON batches without republishing HTML. |

---

## 4. Zero-Token-Tax CLI Code Intelligence

All three global instruction files (`CLAUDE.md`, `GEMINI.md`, `AGENTS.md`) instruct agents to reach for fast local CLI structural tools **before** broad text grep, saving context tokens and improving accuracy:

| Binary | Repository | Purpose | Typical Install |
| :--- | :--- | :--- | :--- |
| **`cymbal`** | [`1broseidon/cymbal`](https://github.com/1broseidon/cymbal) | Tree-sitter + SQLite symbol indexer (`cymbal index`, `cymbal context`, `cymbal impact`, `cymbal importers`, `cymbal diff`). | `go install github.com/1broseidon/cymbal@latest` (or prebuilt release binary) |
| **`sg`** (`ast-grep`) | [`ast-grep/ast-grep`](https://github.com/ast-grep/ast-grep) | Structural AST search and multi-file syntax-aware rewrites (`sg -p '<pattern>' -l ts`). | `cargo install ast-grep --locked` or `npm i -g @ast-grep/cli` |
| **`knip`** | [`webpro-nl/knip`](https://github.com/webpro-nl/knip) | Detects dead files, unused exports, and orphaned TypeScript types before/after refactors. | `npm i -g knip` (or `npx knip`) |
| **`gh`** | [`cli/cli`](https://github.com/cli/cli) | Pull requests, issue inspection, review comments, and CI run checks. | OS package manager (`apt`, `brew`, `snap`) |

---

## 5. Attributions

- [`setup/claude/hooks/statusline.cjs`](../setup/claude/hooks/statusline.cjs) builds on [`ilia-pluzhnikov/claude-code-statusline`](https://github.com/ilia-pluzhnikov/claude-code-statusline), extended with Agent Baton active-task telemetry and 1M-context-window token thresholds.

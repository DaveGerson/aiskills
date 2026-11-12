# Harness Setup Templates

Sanitized global instruction files, hooks, and configuration snippets used across **Claude Code**, **Google Antigravity (AGY)**, and **OpenAI Codex**.

> [!NOTE]
> Third-party skill suites, plugins, MCP servers, and CLI tools referenced in these instructions are **not** vendored into this repository. See [`docs/STACK_AND_DEPENDENCIES.md`](../docs/STACK_AND_DEPENDENCIES.md) for links and install commands for every external dependency, and [`docs/INSTALLATION.md`](../docs/INSTALLATION.md) for exact target file paths.

## Contents

| Path | Target Location | Purpose |
| :--- | :--- | :--- |
| [`claude/CLAUDE.md`](./claude/CLAUDE.md) | `~/.claude/CLAUDE.md` | Global instructions for Claude Code: 3-layer Tool Layering Framework, Engineering & Safety Discipline, and Agent Baton orchestration rules. |
| [`claude/hooks/statusline.cjs`](./claude/hooks/statusline.cjs) | `~/.claude/hooks/statusline.cjs` | Zero-dependency (<15ms) Claude Code statusline showing model/effort, git branch/worktree/dirty state, context window bar, cache stats, rate limits, and active Agent Baton task. (Adapted from `ilia-pluzhnikov/claude-code-statusline`.) |
| [`claude/settings.snippet.json`](./claude/settings.snippet.json) | Merge into `~/.claude/settings.json` | Wires up `statusline.cjs` and enables official plugins (`superpowers`, `pyright-lsp`, `typescript-lsp`). |
| [`antigravity/GEMINI.md`](./antigravity/GEMINI.md) | `~/.gemini/GEMINI.md` | Global agent instructions tailored for Antigravity IDE & `agy` CLI. |
| [`antigravity/skills.json`](./antigravity/skills.json) | `~/.gemini/config/skills.json` | Declares shared skill directories (1-level scan) so AGY loads skills from `~/.claude/skills` and/or a local checkout of this repo while excluding synced desktop bundles. |
| [`antigravity/mcp_config.snippet.json`](./antigravity/mcp_config.snippet.json) | Merge into `~/.gemini/config/mcp_config.json` | Configures Context7 MCP for live library documentation lookup. |
| [`codex/AGENTS.md`](./codex/AGENTS.md) | `~/.codex/AGENTS.md` | Global agent instructions for OpenAI Codex CLI / app. |
| [`codex/config.snippet.toml`](./codex/config.snippet.toml) | Merge into `~/.codex/config.toml` | Configures Context7 MCP for Codex. |

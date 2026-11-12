# Installation & File Placement Reference

Rather than wrapping file placement in an opaque installer script, this guide documents **where each skill and configuration file belongs** across **Claude Code**, **Google Antigravity (AGY)**, and **OpenAI Codex**, so you (or an agent) can install one skill, mount the repository directly, or replicate the full setup on a new machine.

---

## 1. Installing Skills Only

### Option A: Native Plugin / CLI Installers (Auto-Updating)

#### Claude Code
```bash
claude plugin marketplace add DaveGerson/aiskills
claude plugin install davegerson-skills@davegerson
```

#### OpenAI Codex
```bash
codex plugin marketplace add DaveGerson/aiskills
codex plugin add davegerson-skills@davegerson
```

#### GitHub Copilot (CLI & VS Code)
```bash
copilot plugin marketplace add DaveGerson/aiskills
copilot plugin install davegerson-skills@davegerson
```

#### Gemini CLI
```bash
gemini skills install https://github.com/DaveGerson/aiskills.git --path skills
```

#### `skills.sh` (Cursor, Windsurf, Amp, OpenCode, Devin, or editable local copies)
```bash
npx skills@latest add DaveGerson/aiskills
```

---

### Option B: Direct Git Checkout + Symlinks or `skills.json` (Editable & Git-Tracked)

Clone this repository once to a stable path on your machine:

```bash
git clone https://github.com/DaveGerson/aiskills.git ~/.local/share/davegerson-aiskills
```

Then wire in either a single skill (e.g. `program-docs`) or all skills:

| Harness | Where Skills Live | Command / Config |
| :--- | :--- | :--- |
| **Claude Code** | `~/.claude/skills/<skill-name>` | `mkdir -p ~/.claude/skills && ln -sfn ~/.local/share/davegerson-aiskills/skills/program-docs ~/.claude/skills/program-docs` |
| **OpenAI Codex** | `~/.codex/skills/<skill-name>` *(or `~/.agents/skills/<skill-name>`)* | `mkdir -p ~/.codex/skills && ln -sfn ~/.local/share/davegerson-aiskills/skills/program-docs ~/.codex/skills/program-docs` |
| **Antigravity (AGY) — Global** | `~/.gemini/config/skills.json` *(scans each `entries[].path` one level deep)* | Add `{"path": "~/.local/share/davegerson-aiskills/skills"}` to `entries` in `~/.gemini/config/skills.json` (or point AGY at `~/.claude/skills` — see below). |
| **Antigravity (AGY) — Per-Repo** | `<repo>/.agents/skills/<skill-name>` | Copy or symlink `skills/program-docs` into `.agents/skills/program-docs` inside a project repository. |

#### Sharing One Skill Directory Across Claude Code & Antigravity

Because every skill in `skills/` sits one level deep, Antigravity can share `~/.claude/skills` directly via `~/.gemini/config/skills.json` (excluding Claude Desktop's `synced` folder):

```json
{
  "entries": [
    {
      "path": "~/.claude/skills",
      "exclude": ["synced"]
    }
  ]
}
```

With that single file in place, anything linked or copied into `~/.claude/skills/` becomes immediately available to both Claude Code and Antigravity.

---

## 2. Loading Up the Full Cross-Harness AI Setup

If you are bootstrapping a fresh workstation with the complete multi-agent environment, follow these four steps.

### Step 1: Place Global Instructions & Hooks

Copy (or symlink) the sanitized templates from [`setup/`](../setup/README.md) into each harness's user config directory:

| Source File in This Repo | Destination on Workstation | Notes |
| :--- | :--- | :--- |
| [`setup/claude/CLAUDE.md`](../setup/claude/CLAUDE.md) | `~/.claude/CLAUDE.md` | Global instructions + Agent Baton orchestration rules for Claude Code. |
| [`setup/claude/hooks/statusline.cjs`](../setup/claude/hooks/statusline.cjs) | `~/.claude/hooks/statusline.cjs` | Zero-dependency statusline (`chmod +x ~/.claude/hooks/statusline.cjs`). |
| [`setup/claude/settings.snippet.json`](../setup/claude/settings.snippet.json) | `~/.claude/settings.json` | Merge the `statusLine` and `enabledPlugins` keys into your existing `settings.json` (do not overwrite existing auth/env keys). |
| [`setup/antigravity/GEMINI.md`](../setup/antigravity/GEMINI.md) | `~/.gemini/GEMINI.md` | Global rules loaded across Antigravity IDE and `agy` CLI workspaces. |
| [`setup/antigravity/skills.json`](../setup/antigravity/skills.json) | `~/.gemini/config/skills.json` | Registers `~/.claude/skills` (excluding `synced`) for 1-level skill discovery. |
| [`setup/antigravity/mcp_config.snippet.json`](../setup/antigravity/mcp_config.snippet.json) | `~/.gemini/config/mcp_config.json` | Merge `mcpServers.context7` into your existing MCP config. |
| [`setup/codex/AGENTS.md`](../setup/codex/AGENTS.md) | `~/.codex/AGENTS.md` | Global instructions loaded by OpenAI Codex. |
| [`setup/codex/config.snippet.toml`](../setup/codex/config.snippet.toml) | `~/.codex/config.toml` | Append `[mcp_servers.context7]` to your existing `config.toml`. |

> [!TIP]
> Keep machine-specific notes (such as local OS audio routing, GPU flags, or workstation paths) in a private tail section of your local `~/.claude/CLAUDE.md` / `~/.gemini/GEMINI.md` rather than committing them to shared templates.

### Step 2: Install External Skill Suites & Plugins

Install the companion skill repositories and official plugins documented in [`docs/STACK_AND_DEPENDENCIES.md`](./STACK_AND_DEPENDENCIES.md) (such as [`mattpocock/skills`](https://github.com/mattpocock/skills), [`obra/superpowers`](https://github.com/obra/superpowers), and UI/accessibility skills) rather than copying third-party skill trees into this repo.

### Step 3: Install Agent Baton (Orchestration Agents & References)

Instead of copying `~/.claude/agents/` and `~/.claude/references/` by hand, install [**Agent Baton**](https://github.com/DaveGerson/agent-baton) and let it populate its specialist agent definitions and reference playbooks directly:

```bash
uv tool install git+https://github.com/DaveGerson/agent-baton.git
baton install
baton doctor
```

### Step 4: Install Zero-Token-Tax CLI Tools

Install [`cymbal`](https://github.com/1broseidon/cymbal), [`ast-grep` (`sg`)](https://github.com/ast-grep/ast-grep), [`knip`](https://github.com/webpro-nl/knip), and [`gh`](https://cli.github.com/) onto your `PATH` (see [`docs/STACK_AND_DEPENDENCIES.md`](./STACK_AND_DEPENDENCIES.md#4-zero-token-tax-cli-code-intelligence) for exact install commands).

---

## 3. Verifying Skill Integrity

To validate the `build-status-artifact` example seed (`Orchard`) and batch generator locally (requires only Python 3 standard library):

```bash
python3 -I skills/build-status-artifact/scripts/make_batches.py \
  skills/build-status-artifact/templates/seed \
  --check
```

If you have Claude Code CLI installed, you can also validate the plugin manifests at the repository root:

```bash
claude plugin validate .
```

# Repository Instructions (`aiskills`)

This public repository holds **original agent skills** (`skills/`) and **sanitized cross-harness setup templates** (`setup/`) for **Claude Code**, **Google Antigravity (AGY)**, and **OpenAI Codex**.

## Repository Rules

1. **Flat 1-Level `skills/` Layout:** Every skill MUST live directly at `skills/<skill-name>/SKILL.md` (never nested inside intermediate category folders). Antigravity's `skills.json` scans declared directories one level deep, and `gemini skills install --path skills` + `npx skills` expect this structure.
2. **Original Work Only — Link, Never Vendor:** Do **not** copy third-party skill repositories (`mattpocock/skills`, `obra/superpowers`, AccessLint, Vercel, Anthropic plugins, or `agent-baton`'s generated `agents/` and `references/`) into this repository. Credit and link external tools in [`docs/STACK_AND_DEPENDENCIES.md`](./docs/STACK_AND_DEPENDENCIES.md).
3. **Public-Repo Privacy & Sanitization:** Every file in this repository is public. Never include:
   - Secrets, tokens, API keys, `.env*` files, or auth configs
   - Machine-local usernames, `/home/<user>` paths, or workstation hardware notes
   - Private project names, customer identifiers, or internal URLs (use neutral invented examples such as `Orchard`)
4. **Keep Manifests & Docs Synchronized:** When adding, renaming, or removing a skill under `skills/`:
   - Update `.claude-plugin/plugin.json` (`skills` array)
   - Update `skills/README.md` and the root `README.md`
5. **Validation Before Committing:**
   - Validate the `build-status-artifact` seed and batch builder:
     ```bash
     python3 -I skills/build-status-artifact/scripts/make_batches.py skills/build-status-artifact/templates/seed --check
     ```
   - Validate plugin manifests (when `claude` CLI is installed):
     ```bash
     claude plugin validate .
     ```
   - Stage files explicitly by name (`git add <file>`).

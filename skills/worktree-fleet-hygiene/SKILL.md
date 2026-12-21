---
name: worktree-fleet-hygiene
description: Audit, classify, and safely clean up multiple git worktrees across parallel tasks or agents. Use when checking which worktrees are safe to prune, protecting active or dirty checkouts, removing merged trees after sign-off, or regenerating merge-time snapshot files.
---

# Worktree Fleet Hygiene

Parallel git worktrees keep concurrent tasks isolated, yet stale checkouts quickly pile up disk space, hide unmerged commits, and confuse agents about which copy is live. Always audit read-only first, classify every tree into explicit buckets, and wait for owner sign-off before removing anything.

## 1. Orient read-only before touching anything

Collect facts across all worktrees without deleting, pruning, resetting, or switching branches:

```bash
git worktree list --porcelain
```

For each listed worktree path, inspect four signals:

1. **Directory & lock status:** confirm the folder still exists on disk and whether git marked it `locked`.
2. **Cleanliness:** `git -C "<path>" status --short` (untracked files count as dirty).
3. **Branch position:** `git -C "<path>" rev-list --left-right --count <base>...HEAD` (replace `<base>` with `origin/main` or `origin/master`) to see behind/ahead commit counts.
4. **Active listeners or processes:** check whether a dev server, watcher, or live service is running from that path (for example with `lsof +D "<path>"` or your project's status command).

Stay read-only during orientation, and skip `.env*` files, credential stores, and private runtime folders.

## 2. Sort every worktree into three buckets

Account for 100% of listed worktrees — the bucket counts must add up to the total:

| Bucket | Criteria | Action |
| --- | --- | --- |
| **Safe to prune** | Clean (`status --short` empty), `0` commits ahead of base, unlocked, directory exists, zero active listeners, and not a primary/live/active-track checkout. | List with grouped copy-paste `git worktree remove` commands; wait for owner sign-off. |
| **Needs owner review** | Any modified or untracked files, `ahead > 0` commits, locked tree, missing directory, or detached HEAD with unique commits. | Report path, branch, and exact reason. Leave untouched until the owner decides. |
| **Protected (hands-off)** | Primary checkout, live/production clone, active dev instance, or worktree assigned to an active task/track. | Never include in prune commands. |

Include a short summary line for the primary checkout too (for example, whether `main` is behind `origin/main` or holds untracked notes).

## 3. Prune safely after owner sign-off

Once the owner approves the exact **Safe to prune** list:

1. Remove each approved tree **without** `--force`:
   ```bash
   git worktree remove "<path>"
   ```
   If git refuses (new dirty file or lock appeared since the audit), stop on that tree and move it back to **Needs owner review**.
2. Preview stale metadata cleanup before applying it:
   ```bash
   git worktree prune --dry-run
   ```
   Run `git worktree prune` only after confirming the dry-run lines match missing/removed entries.
3. Delete merged local branches separately with lowercase `-d` so unmerged work stays protected:
   ```bash
   git branch -d "<branch>"
   ```

## 4. Regenerate merge-time snapshot files

When two worktrees touch an auto-generated snapshot file — such as a doc coverage map, API index, lockfile, bundle manifest, or catalog export — **regenerate the snapshot instead of hand-merging conflict markers**:

1. Resolve conflicts in the **source files** first (code, docs, manifests, or dependency specs).
2. Reset or take one side of the conflicting generated snapshot file.
3. Re-run the repo's generator command (for example, lockfile install, schema/OpenAPI export, or docs index builder) so the snapshot reflects the exact merged sources.
4. Run the repo's freshness check (confirm zero drift) before committing the merge.

Hand-editing generated conflict markers risks silently dropping entries or creating invalid hashes that look clean in a diff.

## Done criteria

An audit or cleanup is complete when:

1. Every worktree appears in exactly one bucket and bucket counts sum to the total.
2. Protected and unreviewed worktrees remain completely untouched.
3. Any removed worktree was clean, `0` ahead, unlocked, idle, and explicitly approved.
4. Any merged generated snapshot was regenerated from merged sources and passed its freshness check.

# Checks

Two passes: one before the first publish (and before any republish of the template), one functional pass after it.
Neither becomes a loop: fix what a check shows once, re-run only the automated part, and hand over the link.

`SK=~/.claude/skills/build-status-artifact`, `WORK` = the project's working folder (page, `DATA_GUIDE.md`, `seed/`).

## Before publishing

1. **Seed valid.** `python3 -I $SK/scripts/make_batches.py $WORK/seed --write-manifest --check` exits 0 with no
   placeholder warnings. It checks paths, JSON objects, the 256 KiB and 32-level limits, and duplicates.
2. **Page contract.** All of these hold for `$WORK/status-page.html`:

   ```bash
   F=$WORK/status-page.html
   head -1 $F                                                      # <title>Name Build Status</title>, 2-4 words
   grep -ciE '<!doctype|<html[ >]|<head>|<body|</body|</html' $F   # 0
   grep -cE 'innerHTML|outerHTML|insertAdjacentHTML|document.write' $F   # 0: text via textContent only
   grep -oE 'https?://[a-zA-Z0-9.-]+' $F | sort -u                 # only fonts.googleapis.com, fonts.gstatic.com
   node -e "const s=require('fs').readFileSync('$F','utf8');new Function(s.match(/<script>([\s\S]*)<\/script>/)[1]);console.log('parses')"
   ```

   After re-theming: every colour token is defined on bare `:root`, and the `prefers-color-scheme: dark` block
   (guarded by `:root:not([data-theme="light"])`) and `:root[data-theme="dark"]` carry identical dark values. The
   `claude:viewport-fit-sides` meta stays only beside the two `max(16px, env(safe-area-inset-*))` body paddings.
3. **Diagram ids match.** Every `data-node` in the after SVG has a `meta/arch.nodes` entry and the reverse:

   ```bash
   python3 -I -c "import re,json,sys; h=open(sys.argv[1]).read(); a=set(re.findall(r'data-node=\"([^\"]+)\"',h)); b=set(json.load(open(sys.argv[2]))['nodes']); print('svg only:',a-b,'data only:',b-a)" $WORK/status-page.html $WORK/seed/meta__arch.json
   ```

   Both sets print empty.
4. **Nothing private.** The page is meant to be shared. Grep the seed and page for the people, secrets, private
   paths, customer data and anything the project's own rules mark private; replace them with plain descriptions.
5. **One look at the filled page.** The platform preview renders before the database answers, so it shows only the
   empty states; the harness shows the page filled from the seed:

   ```bash
   python3 -I $SK/scripts/make_harness.py $WORK/status-page.html $WORK/seed $WORK/harness --answer <an open question id>
   PLAYWRIGHT=<path to node_modules/playwright> node $SK/scripts/shoot.cjs $WORK/harness
   ```

   Pass: exit 0, meaning no script errors and no page-level horizontal scroll at 400px and 1280px in light and
   dark (the stage track and the diagrams scroll inside their own boxes by design), and no section still showing its
   empty state. Then look once at `shot-light-1280.png` and `shot-dark-400.png` for clipped text, overlapping diagram
   labels and unreadable colours, make one pass of fixes, and re-run only `shoot.cjs`. With no Playwright to hand,
   skip this step and say so when you hand over the link.

## After the first publish (one functional pass)

1. Seed: one `batch` call per file from `make_batches.py --out`; each result reports its writes applied.
2. `{"action": "list", "url": U, "collection": "meta"}` returns the six meta documents; save their versions.
3. The same `list` with `"as_level": "view"` still returns them: people the page is shared with can read it.
4. `{"action": "list", "url": U, "collection": "answers"}` answers (empty on a new page): the collection the page
   writes is reachable.
5. Tell the user in one line what you exercised (seed applied, owner read, viewer read, answers reachable) and what
   you could not: the Record decision button runs on the owner's first answer, and the rule refusing writes from
   non-editors is not probed (that would need a test write; make one only if the user asks, and delete it after).

## At each later update

Nothing extra: a pinned batch either applies or names the stale document. When it names one, re-read that document,
merge, and redo the batch. At the start of a new session, re-list before writing (see `maintenance.md`).

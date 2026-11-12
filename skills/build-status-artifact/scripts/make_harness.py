#!/usr/bin/env python3
"""Build a standalone test page: the status page plus a fake window.claude db filled from a seed folder.

Usage: make_harness.py PAGE.html SEED_DIR OUT_DIR [--answer QUESTION_ID]
Writes OUT_DIR/h-light.html and OUT_DIR/h-dark.html (data-theme set on <html>). --answer adds one recorded,
unseen answer so the "You chose" state renders. The fake db supports onSnapshot on docs and collections and
set() on answers, which re-fires listeners. Open the files in a browser or run shoot.cjs on OUT_DIR.
"""
import argparse
import json
import pathlib

ap = argparse.ArgumentParser()
ap.add_argument("page", type=pathlib.Path)
ap.add_argument("seed", type=pathlib.Path)
ap.add_argument("out", type=pathlib.Path)
ap.add_argument("--answer")
a = ap.parse_args()

data = {}
for row in json.loads((a.seed / "manifest.json").read_text()):
    if row.get("op") == "delete":
        continue
    body = json.loads((a.seed / row["file"]).read_text())
    col = data.setdefault(row["collection"], {})
    if row.get("op") == "update":
        col.setdefault(row["doc_id"], {}).update(body)
    else:
        col[row["doc_id"]] = body
if a.answer:
    q = data.get("questions", {}).get(a.answer, {})
    ch = (q.get("choices") or [{"key": "A", "label": "Example choice"}])[0]
    data.setdefault("answers", {})[a.answer] = {"question": q.get("question", ""), "choice": ch["key"], "label": ch.get("label", ""),
                                                "note": "Example note.", "answeredAt": "2026-01-01T12:00:00Z", "seen": False}

fake = """<script>
window.__DATA = %s;
(function () {
  const subs = [];
  const snapDoc = (c, d) => { const v = (window.__DATA[c] || {})[d]; return { id: d, exists: !!v, data: () => v, metadata: {} }; };
  const snapCol = (c) => { const docs = Object.keys(window.__DATA[c] || {}).map(d => snapDoc(c, d)); return { docs, size: docs.length, empty: !docs.length, metadata: {} }; };
  const fire = (c) => subs.filter(s => s.c === c).forEach(s => s.cb(s.d ? snapDoc(c, s.d) : snapCol(c)));
  const db = {
    doc: (p) => { const [c, d] = p.split('/'); return {
      onSnapshot: (cb) => { subs.push({ c, d, cb }); setTimeout(() => cb(snapDoc(c, d)), 0); return () => {}; } }; },
    collection: (c) => ({
      onSnapshot: (cb) => { subs.push({ c, cb }); setTimeout(() => cb(snapCol(c)), 0); return () => {}; },
      doc: (d) => ({ set: async (body) => { (window.__DATA[c] = window.__DATA[c] || {})[d] = body; setTimeout(() => fire(c), 0); } }),
    }),
  };
  const user = { canEdit: async () => true, isOwner: async () => true };
  window.claude = { use: async (name) => name === 'db' ? db : name === 'user' ? user : null };
})();
</script>""" % json.dumps(data)

page = a.page.read_text()
a.out.mkdir(parents=True, exist_ok=True)
for theme in ("light", "dark"):
    out = a.out / f"h-{theme}.html"
    out.write_text(f"<!doctype html><html data-theme=\"{theme}\"><head><meta charset=utf-8>"
                   f"<meta name=viewport content='width=device-width,initial-scale=1,viewport-fit=cover'></head><body>{fake}{page}</body></html>")
    print("wrote", out)

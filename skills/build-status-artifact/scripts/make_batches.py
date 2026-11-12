#!/usr/bin/env python3
"""Turn a status-page seed folder into ArtifactData batch files.

A seed folder holds one JSON object per database document, named <collection>__<doc_id>.json
(<collection>__<doc_id>.update.json merges into an existing document), plus manifest.json:
    [{"collection": "stages", "doc_id": "s1", "file": "stages__s1.json", "op": "update"}, ...]
"op" is optional: "set" (replace), "update" (merge into an existing doc) or "delete". Without it a document
the versions map knows is merged with "update"; an unknown one is created with "set".

Usage:
  make_batches.py SEED_DIR --write-manifest
      Rebuild SEED_DIR/manifest.json from the file names, then validate.
  make_batches.py SEED_DIR --out OUT_DIR [--versions versions.json] [--only stages,work] [--check]
      Validate every document, then write OUT_DIR/batch-01.json ... each {"writes": [...]} with at most 50
      entries and under 900 KiB of document bodies. Pass each file's "writes" array to ArtifactData
      action "batch". --check validates and writes nothing.

versions.json maps existing documents to the version a list/get showed, either flat
{"stages/s1": 4} or nested {"stages": {"s1": 4}}. Every write to an existing document needs it.
"""
import argparse
import json
import pathlib
import re
import sys

SEGMENT = re.compile(r"^[A-Za-z0-9_\-.~:@+]{1,200}$")
MAX_DOC = 256 * 1024
MAX_BATCH_WRITES = 50
MAX_BATCH_BYTES = 900 * 1024
ORDER = ["meta", "log", "stages", "gates", "capabilities", "review", "asks", "risks", "decisions", "questions",
         "path", "work", "owner", "built", "gains"]


def depth(value, level=1):
    if isinstance(value, dict):
        return max([depth(v, level + 1) for v in value.values()] or [level])
    if isinstance(value, list):
        return max([depth(v, level + 1) for v in value] or [level])
    return level


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for v in value.values():
            yield from strings(v)
    elif isinstance(value, list):
        for v in value:
            yield from strings(v)


def good_path(path, odd):
    parts = path.split("/")
    if odd and len(parts) % 2 == 0:
        return False
    return all(SEGMENT.match(p) and p not in (".", "..") for p in parts)


def write_manifest(seed):
    rows = []
    for f in sorted(seed.glob("*.json")):
        if f.name == "manifest.json":
            continue
        stem = f.name[: -len(".json")]
        op = None
        if stem.endswith(".update"):
            stem, op = stem[: -len(".update")], "update"
        if "__" not in stem:
            print(f"skip {f.name}: name is not <collection>__<doc_id>.json", file=sys.stderr)
            continue
        collection, doc_id = stem.split("__", 1)
        row = {"collection": collection, "doc_id": doc_id, "file": f.name}
        if op:
            row["op"] = op
        rows.append(row)
    rank = {c: i for i, c in enumerate(ORDER)}
    rows.sort(key=lambda r: (rank.get(r["collection"], len(ORDER)), r["collection"], r["doc_id"]))
    (seed / "manifest.json").write_text(json.dumps(rows, indent=2) + "\n")
    print(f"manifest.json: {len(rows)} documents")


def load_versions(path):
    if not path:
        return {}
    raw = json.loads(pathlib.Path(path).read_text())
    flat = {}
    for k, v in raw.items():
        if isinstance(v, dict):
            for d, n in v.items():
                flat[f"{k}/{d}"] = int(n)
        else:
            flat[k] = int(v)
    return flat


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("seed", type=pathlib.Path)
    ap.add_argument("--out", type=pathlib.Path)
    ap.add_argument("--versions")
    ap.add_argument("--only", help="comma-separated collections to include")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--write-manifest", action="store_true")
    a = ap.parse_args()
    seed = a.seed.resolve()
    if a.write_manifest:
        write_manifest(seed)
    manifest = json.loads((seed / "manifest.json").read_text())
    versions = load_versions(a.versions)
    only = set(a.only.split(",")) if a.only else None

    errors, warnings, writes, seen = [], [], [], set()
    for row in manifest:
        col, doc, op = row.get("collection", ""), row.get("doc_id", ""), row.get("op")
        if only and col not in only:
            continue
        where = f"{col}/{doc}"
        if not good_path(col, odd=True):
            errors.append(f"{where}: collection path breaks the grammar (odd segment count; letters, digits, _-.~:@+)")
        if not SEGMENT.match(doc or "") or doc in (".", ".."):
            errors.append(f"{where}: doc_id breaks the grammar")
        if where in seen:
            errors.append(f"{where}: listed twice; a batch may address a document only once")
        seen.add(where)
        version = versions.get(where)
        if op == "delete":
            if version is None:
                warnings.append(f"{where}: delete skipped; not in the versions map (already absent?)")
                continue
            writes.append(({"op": "delete", "collection": col, "doc_id": doc, "if_version": version}, 0))
            continue
        f = seed / row.get("file", "")
        if not f.is_file():
            alt = seed.parent / row.get("file", "")
            f = alt if alt.is_file() else f
        if not f.is_file():
            errors.append(f"{where}: file not found: {row.get('file')}")
            continue
        try:
            body = json.loads(f.read_text())
        except json.JSONDecodeError as e:
            errors.append(f"{where}: not valid JSON ({e})")
            continue
        if not isinstance(body, dict):
            errors.append(f"{where}: top level must be a JSON object")
            continue
        size = len(json.dumps(body, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
        if size > MAX_DOC:
            errors.append(f"{where}: {size} bytes, over the 256 KiB document limit")
        if depth(body) > 32:
            errors.append(f"{where}: nested deeper than 32 levels")
        for s in strings(body):
            if "{{" in s or "TODO" in s:
                warnings.append(f"{where}: placeholder text left in: {s[:60]!r}")
                break
        if op is None:
            op = "update" if version is not None else "set"
        if op == "update" and version is None:
            errors.append(f"{where}: 'update' needs an existing document; add its version to the versions map or use set")
            continue
        entry = {"op": op, "collection": col, "doc_id": doc, "file_path": str(f.resolve())}
        if version is not None:
            entry["if_version"] = version
        writes.append((entry, size))

    for w in warnings:
        print("warning:", w, file=sys.stderr)
    if errors:
        for e in errors:
            print("error:", e, file=sys.stderr)
        sys.exit(1)

    batches, cur, cur_bytes = [], [], 0
    for entry, size in writes:
        if cur and (len(cur) >= MAX_BATCH_WRITES or cur_bytes + size > MAX_BATCH_BYTES):
            batches.append(cur)
            cur, cur_bytes = [], 0
        cur.append(entry)
        cur_bytes += size
    if cur:
        batches.append(cur)

    counts = {}
    for entry, _ in writes:
        counts[entry["op"]] = counts.get(entry["op"], 0) + 1
    print(f"{len(writes)} writes ({', '.join(f'{k} {v}' for k, v in sorted(counts.items()))}) in {len(batches)} batch(es); all valid")
    if a.check or not a.out:
        return
    a.out.mkdir(parents=True, exist_ok=True)
    for old in a.out.glob("batch-*.json"):
        old.unlink()
    for i, b in enumerate(batches, 1):
        p = a.out / f"batch-{i:02d}.json"
        p.write_text(json.dumps({"writes": b}, indent=1) + "\n")
        print(f"{p}: {len(b)} writes")


if __name__ == "__main__":
    main()

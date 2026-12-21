---
name: cross-repo-handoffs
description: Keep decoupled repositories, services, or domain packages cleanly separated when one change spans both sides. Use when changing a shared contract, syncing golden fixtures, sequencing an exporter-first rollout, or stopping accidental cross-imports.
---

# Cross-Repo Handoffs

Decoupled repos stay fast to change only while the boundary between them is thin, explicit, and versioned. When one user outcome spans two repos (for example, `orchard-core` exporting harvest bundles consumed by `orchard-web`), move the change across the contract instead of reaching into the other repo's internals.

## 1. Keep zero accidental cross-imports

Each repo builds, tests, and ships from its own checkout and declared dependencies:

- Reference the other repo only through its published boundary (schema, JSON/OpenAPI spec, CLI stdout, HTTP API, or versioned package artifact).
- Keep source imports strictly inside the current repo root; avoid relative `../other-repo/` imports, shared mutable temp paths, or undocumented env vars pointing into another repo's source tree.
- When both sides need the same validation rule or data shape, declare it once in the contract schema and validate both sides against it.

## 2. Lead with an explicit contract diff

Before editing consumer code, write the boundary change clearly in the producer PR or handoff note:

- **Producer & consumer:** exact repo/package names and the boundary surface (endpoint, file format, CLI command, or event).
- **Field diff:** every added, changed, renamed, or removed field with type, required/optional status, and default value.
- **Compatibility:** label the change **additive** (existing consumers keep working unchanged) or **breaking** (requires a version bump or dual-write overlap).
- **Validation owner:** name which side rejects malformed payloads and what error the caller sees.

Example (`orchard-core` → `orchard-web` harvest bundle `v1`):

```text
Surface:   harvest-bundle.json (schema v1)
Added:     moisture_pct (number | null, optional, default null)
Unchanged: orchard_id, picked_at, crate_count
Compat:    additive (older orchard-web ignores unknown field)
Owner:     orchard-core rejects values outside 0..100 on export
```

## 3. Prove shared fixture parity

Keep a small, sanitized golden fixture covering the real shape crossing the boundary (request/response, exported file, or CLI payload):

1. Store the fixture with the contract (or mirror a copy tagged with its source commit/version when repos live separately).
2. **Producer test:** asserts its real serializer/exporter produces output matching the schema and golden fixture.
3. **Consumer test:** loads the exact same fixture and verifies parsing, defaults, and user-facing output.
4. When the contract changes, update the fixture explicitly and re-run both sides' checks against the updated version. Avoid editing the consumer's copy in isolation.

## 4. Roll out exporter-first

Sequence the changes so neither repo breaks while deploys or branches are skewed:

1. **Additive export (producer repo):** emit the new field, endpoint, or format alongside the existing one (or accept both old and new inputs). Update the schema and golden fixture.
2. **Consumer switch (consumer repo):** adopt the new shape, prove it passes against the updated fixture, and handle the older producer shape cleanly during the overlap window.
3. **Cleanup (follow-up):** once all live consumers read the new shape, remove the deprecated path in its own small commit.

When a breaking change is genuinely unavoidable, bump the contract version (`v1` → `v2`), run both versions side-by-side or behind a switch, and document the cutover and rollback step before merging the consumer.

## Handoff note template

Post this concise block when handing work from Repo A to Repo B:

```text
From -> To:     <producer-repo> -> <consumer-repo>
Contract diff:  <additive | breaking> — <added/changed/removed fields>
Fixture:        <path + commit SHA or contract version>
Rollout step:   <1 exporter | 2 consumer | 3 cleanup>
Verify check:   <exact offline command to run in consumer repo>
Rollback:       <how to revert cleanly if consumer fails>
```

## Done criteria

A cross-repo handoff is ready when:

1. Both repos build and pass tests independently offline.
2. The contract diff matches the actual serialized payload field for field.
3. Producer and consumer tests both pass against the same golden fixture version.
4. The rollout step leaves already-deployed counterparts working.
5. Zero relative cross-repo source imports or hidden file-path couplings were added.

---
name: offline-safe-testing
description: Run and design $0 offline-safe tests that never touch live user data, shared dev ports, or paid APIs. Use when building test harnesses, isolating HOME and state dirs, shadowing secrets with blank values, fencing non-loopback sockets, or binding ephemeral test ports.
---

# Offline-Safe Testing

Tests that read live user folders, hit paid APIs, or collide on shared dev ports flake unpredictably and can corrupt real data or run up charges. Wrap every test suite in a `$0` offline sandbox so any contributor or agent can run it safely anywhere.

## The five isolation layers

Apply all five layers at the test harness boundary rather than relying on individual tests to remember:

| Layer | What to configure | Why it holds |
| --- | --- | --- |
| **1. Temp `HOME` & state** | Set `HOME`, `XDG_CONFIG_HOME`, `XDG_DATA_HOME`, `TMPDIR`, and app data paths to a fresh temp directory created for the run and removed on teardown. | Stops tools from reading or overwriting real user configs, caches, or databases. |
| **2. Blank-wins secret shadowing** | Explicitly set every API key and credential env var to empty string `""` (e.g., `OPENAI_API_KEY=""`, `ANTHROPIC_API_KEY=""`, `STRIPE_API_KEY=""`) and disable `.env` auto-loading in test mode. | Unsetting a variable lets `.env` loaders or parent defaults re-populate it; a blank string wins and keeps real credentials out of the process. |
| **3. Non-loopback socket fence** | Intercept raw outbound sockets so only `127.0.0.1`, `::1`, and `localhost` connect; fail immediately on any external host with the attempted target in the error. | Catches unexpected network calls even when a dependency bypasses your HTTP mocking library. |
| **4. Ephemeral or spare ports** | Bind test servers to port `0` and read back the OS-assigned port. When an external tool needs a fixed port, use a documented spare port outside standard dev ports, verify it is free first, and stop only the PID you launched. | Eliminates port collisions with running dev servers and lets parallel runs stay isolated. |
| **5. Local fakes & fixture copies** | Drive external services, clocks, and randomness through in-repo fakes or sanitized fixtures. Copy any seed database into the temp dir before opening it. | Keeps runs deterministic, `$0`, and repeatable offline. |

## Invocation pattern

Launch the suite with an explicit clean environment so child subprocesses inherit the sandbox too:

```bash
TEST_ROOT="$(mktemp -d)"
trap 'rm -rf "$TEST_ROOT"' EXIT

HOME="$TEST_ROOT/home" \
XDG_CONFIG_HOME="$TEST_ROOT/config" \
XDG_DATA_HOME="$TEST_ROOT/data" \
TMPDIR="$TEST_ROOT/tmp" \
ORCHARD_ENV="test" \
ORCHARD_DB_PATH="$TEST_ROOT/orchard.db" \
ORCHARD_API_KEY="" \
OPENAI_API_KEY="" \
ANTHROPIC_API_KEY="" \
  npm test
```

Adapt the variable names to match your repo's real config and secret names (`git grep -E 'API_KEY|TOKEN|SECRET'` helps spot them without printing values).

## Non-loopback socket fencing pattern

Place the fence in the suite's global setup hook so it runs before application code imports HTTP clients:

```python
import socket

_LOOPBACK = {"127.0.0.1", "::1", "localhost"}
_orig_create_connection = socket.create_connection

def _offline_create_connection(address, *args, **kwargs):
    host = address[0]
    if host not in _LOOPBACK:
        raise RuntimeError(f"Blocked non-loopback connection in offline test: {host}")
    return _orig_create_connection(address, *args, **kwargs)

socket.create_connection = _offline_create_connection
```

In Node or other runtimes, patch the equivalent socket/DNS connect primitive or run inside a network-isolated container/namespace when available.

## Common leak paths to check

- **`.env` loaders:** confirm test mode skips auto-loading `.env` files or points at an empty fixture file so blank env vars stay blank.
- **Subprocesses:** verify spawned CLIs and workers inherit the shadowed env and temp `HOME` rather than reconstructing a clean host env.
- **Implicit user files:** watch for SDKs reading `~/.netrc`, `~/.aws`, or global config files when env vars are blank.
- **Hard-coded ports:** replace fixed `localhost:3000` / `5432` URLs in tests with the dynamic port returned from `port=0` binding (or a dedicated spare port from config).
- **Seed mutations:** assert fixtures remain clean in `git status` after the suite finishes.

## Done criteria

A test run is offline-safe when:

1. It passes with external network fenced (zero non-loopback attempts).
2. No real credentials or live `.env` files are loaded.
3. Live user directories and checked-in fixture files remain untouched.
4. Two test runs execute back-to-back or concurrently without port or temp-path collisions.
5. Total external API spend is `$0`.

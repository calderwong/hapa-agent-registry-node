# Hapa Agent Registry Node Agent Guide

## Node Role

`hapa-agent-registry-node` is the local registry for Hapa agent identity, runtime state, avatar-job status, and Hypercore-backed event projection. It answers "which agents exist here right now?" for nearby Hapa services.

## Source Of Truth

- `README.md` defines the verified API, CLI, storage, and auth behavior.
- `src/` owns the Fastify server, config, event log, projection database, port leasing, avatar client, and CLI.
- `web/index.html` is the local registry UI.
- `test/` covers isolated self-test behavior.
- `SECURITY.md` defines publication secret checks.
- `package.json` defines the runnable scripts.

## Safe Edit Boundaries

- Keep the server loopback-first and bearer-token gated for `/v1/*`.
- Do not commit `.node_token`, `.env`, runtime files, Hypercore storage, SQLite projections, self-test artifacts, or local agent secrets.
- Preserve append-only event semantics when changing registry/projection logic.
- Keep avatar integration optional and explicit; do not require a remote Avatar Node for the base registry to boot.
- Do not overclaim full capability matching until schema and search routes exist.

## Hapa Connectivity

- Reads agent records, avatar job requests, local runtime leases, and optional Avatar Node responses.
- Produces registry records, Hypercore events, SQLite projections, avatar status, and runtime metadata.
- Related nodes: `hapa-avatar-node`, `hapa-telemetry-node`, `hapa-quest-keeper`, `hapa-overwatch-kanban`, Hapa wiki, and Overwatch operations.
- Durable registry/event snapshots should be vault-manifested before transfer; this repo should publish code, docs, tests, and tiny fixtures only.

## Verification

```bash
npm test
./hapa-agent-registry self-test
```

Before public release, run the publication preflight and inspect runtime/storage directories for accidental tracked state.

# CAMPFIRE — Hapa Agent Registry Node

## Signal

This repository is the local Hapa agent registry service. It records agent entries, projects event history into SQLite, exposes a browser UI and bearer-token API, and brokers optional Avatar Node flows.

## Verified evidence

- `package.json` defines `npm start` as `node src/server.js` and `npm test` as `node --test`.
- `src/server.js` implements Fastify routes for health, capabilities, system state, events, agent CRUD-lite, and avatar expand/status/preview/export.
- `src/config.js` sets the default host to `127.0.0.1` and default port to `8737`.
- `src/portLease.js` uses `HAPA_RUNTIME_DIR` or `~/.hapa/runtime` for cooperative lease/runtime files.
- `test/self_test.test.js` starts the service with temporary storage and stub avatar mode, then verifies HTTP auth, agent writes, avatar flow, event log, and SQLite projection.

## Ecosystem objective

Make local Hapa agents discoverable and auditable before broader network discovery is attempted. The current node is strongest as a local operational registry; richer capability matching and Phamiliar identity schemas are future work, not verified current behavior.

## Inputs

- Local HTTP/API calls from Hapa tools, other nodes, or the web UI.
- Environment configuration for host, port, token, storage, runtime, and avatar integration.
- Optional Avatar Node API when `HAPA_AGENT_REGISTRY_AVATAR_MODE=remote` and a base URL/token are configured.

## Outputs

- Hypercore event log under the configured storage directory.
- SQLite projection database at the configured DB path.
- Runtime metadata and port leases under repo artifacts and the shared Hapa runtime directory.
- Self-test JSON reports under `artifacts/self_test/`.

## Runbook

```bash
npm install
npm start
npm test
./hapa-agent-registry start --daemon
./hapa-agent-registry status
./hapa-agent-registry stop
./hapa-agent-registry self-test
```

Default loopback URL when the preferred port is free: `http://127.0.0.1:8737`.

## Auth / safety

- `/health` and `/` are public.
- `/v1/*` routes require bearer token auth.
- The repo-local `.node_token` file is generated if no token is supplied and must remain uncommitted.
- Runtime state in `storage/`, `artifacts/runtime/`, and `artifacts/self_test/` is local state and should remain out of commits except for intentional fixtures.

## License / Bananas

Project license is MIT under Hapa.ai / Calder Wong. Contributors may opt into Bananas work-contribution tracking for attribution; Bananas does not alter the MIT license grant or third-party package licenses.

## Links

- Repo: `/Users/calderwong/Desktop/hapa-agent-registry-node`
- Wiki: `/Users/calderwong/Desktop/Hapa_Worldbuilding_Wiki/Nodes/Existing/hapa-agent-registry-node.md`
- Obsidian wikilink: `[[Nodes/Existing/hapa-agent-registry-node]]`

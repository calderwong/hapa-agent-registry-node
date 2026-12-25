# Hapa Agent Registry Node

<!-- HAPA_ECOSYSTEM_CONTEXT_START -->
## Hapa ecosystem context

Unless this repository explicitly declares a narrower, evidence-backed maturity for a particular capability, treat its Hapa-facing work as **First Pass / Prototype Stage**. Interfaces and workflows may change. There is no general promise of stability, compatibility, uptime, production support, or fitness for a particular use. A label such as **Core** describes current ecosystem importance, not production readiness; a declared release, verified state, MVP, scaffold, or archive status applies only to the named surface and supporting evidence.

Use Hapa as an artist kit. Apps and nodes are work surfaces or specialized paints; Cards and Decks are reusable swatches, recipes, constraints, and remembered techniques; agents are paintbrushes that apply and combine them; Hapa protocols keep the canvas attributable, bounded, and reversible. Start from the closest existing app, Card, agent pattern, or protocol as a **jump-off point**, adapt that pre-existing wisdom to the new problem, verify the result, and preserve source ownership, custody, licenses, attribution, and lineage.

Calder welcomes **for-profit and nonprofit teams and organizations** to suggest a clearly attributed ecosystem presence, service integration, public-interest pilot, connector, Card/Deck, agent route, or future decentralized-commerce experiment. This is an open invitation to explore, not a promise of partnership, acceptance, compatibility, decentralization, funding, commerce capability, or commercial outcome. Canonical guidance: `$HAPA_FRONT_DOOR_ROOT/docs/ECOSYSTEM_STAGE_AND_PARTICIPATION.md` ([public copy](https://github.com/calderwong/hapa/blob/main/docs/ECOSYSTEM_STAGE_AND_PARTICIPATION.md)).
<!-- HAPA_ECOSYSTEM_CONTEXT_END -->

Universal Hapa Card Plane v1 is released. This registry owns stable agent identity and capability discovery, not Card history. Agent/registry-originated Card events publish through authenticated Overwind origin identities; Overwind Postgres owns their acknowledged append-only history and lineage. Registry placement or capability discovery never grants Card mutation authority.

[Interface coverage and verification](docs/FEATURE_PARITY.md)

Hapa Agent Registry Node is a local-first Node.js service for registering Hapa agents, exposing their runtime state through a small Fastify API, and projecting an append-only Hypercore event log into SQLite. In the Hapa node ecosystem, it is the coordination surface for "which agents exist here right now?" and a bridge between operational agent records and future Phamiliar identity/capability discovery.

**Direct arrival note:** For the complete ecosystem orientation, quickstart commands, architecture, and glossary (including agent/phamiliar concepts), start at the **Hapa front door**: `$HAPA_DESKTOP_ROOT/hapa/README.md` (see `NEW_AGENT_QUICKSTART.md`, `ECOSYSTEM_ARCHITECTURE.md`, `GLOSSARY.md`).

Verified in this repository: Fastify server, browser UI, CLI wrapper, bearer-token auth, Hypercore event log, SQLite projection, cooperative port leasing, optional Avatar Node integration, and the versioned `hapa.registry-business-capability.v1` advertisement/search contract.

## Hapa ecosystem role

- Node layer: Coordination / Trust / Operations.
- Current role: local agent registry and avatar job broker.
- Upstream/downstream fit: other Hapa nodes can use this service to discover registered agents, read event/projection state, and coordinate runtime ports without hard-coding process state.
- Global wiki note: `../Hapa_Worldbuilding_Wiki/Nodes/Existing/hapa-agent-registry-node.md` from this repo's Desktop workspace.
- Related wiki concepts: [[Nodes/Existing/hapa-agent-registry-node]], [[Nodes/Node Capability Matrix]], [[Systems/Phamiliars Field Guide]].

## What is implemented

- `src/server.js` runs a Fastify HTTP service.
- `web/index.html` serves a browser UI at `/` for local registry management.
- `src/config.js` loads local host/port/storage/auth/avatar settings.
- `src/portLease.js` leases ports under the shared Hapa runtime directory.
- `src/eventLog.js` opens a Hypercore event log.
- `src/db.js` and `src/projector.js` maintain SQLite projections.
- `src/cli.js` powers `./hapa-agent-registry start|stop|status|self-test`.
- `test/self_test.test.js` starts an isolated stub-avatar node flow and verifies auth, agent create/update, avatar status/preview/export, event log state, and SQLite projection.
- Business capability records advertise allowlisted capabilities, endpoints, action/artifact types, owner/lifecycle, and `.hapaCatalog` Shell references under one canonical `agent_id`.
- Capability discovery is stable-sorted and permission-filtered; private-memory and credential-shaped fields are rejected from the searchable contract.

## Requirements

- Node.js 18+.
- npm 9+.
- macOS/Linux/Windows should work where the native dependencies install; this repo has been verified here only by the commands recorded below.

## Install

```bash
npm install
```

## Run

```bash
npm start
# equivalent:
node src/server.js

# CLI wrapper:
./hapa-agent-registry start
./hapa-agent-registry start --daemon
./hapa-agent-registry status
./hapa-agent-registry stop
```

Default service URL is loopback only:

```text
http://127.0.0.1:8737
```

The server uses the preferred configured port when available and the cooperative port lease helper can move to another available port if needed. Check the runtime file or CLI status for the actual port.

## Configuration

Environment variables read by the current code:

```bash
# Server identity and listen address
HAPA_AGENT_REGISTRY_HOST=127.0.0.1
HAPA_AGENT_REGISTRY_PORT=8737
HAPA_AGENT_REGISTRY_INSTANCE=<optional-instance-name>

# Auth
HAPA_AGENT_REGISTRY_TOKEN=<bearer-token>
HAPA_AGENT_REGISTRY_ALLOW_QUERY_TOKEN=0

# Storage
HAPA_AGENT_REGISTRY_STORAGE_DIR=./storage
HAPA_AGENT_REGISTRY_DB_PATH=./storage/agent_registry.db
HAPA_AGENT_REGISTRY_RUNTIME_FILE=./artifacts/runtime/agent_registry_node_runtime.json
HAPA_RUNTIME_DIR=~/.hapa/runtime
HAPA_RUNTIME_STALE_SECONDS=600

# Avatar integration
HAPA_AGENT_REGISTRY_AVATAR_MODE=remote   # remote, stub, or disabled/unconfigured behavior
HAPA_AGENT_REGISTRY_AVATAR_BASE_URL=http://127.0.0.1:<avatar-node-port>
HAPA_AGENT_REGISTRY_AVATAR_TOKEN=<avatar-node-token>
# Also accepted for avatar integration:
HAPA_AVATAR_NODE_BASE_URL=...
HAPA_AVATAR_NODE_TOKEN=...
```

If no `HAPA_AGENT_REGISTRY_TOKEN` is supplied, the service creates or reuses `.node_token` in the repository root. Treat that file as a local secret; it is ignored by git.

## API surface

Public endpoints:

- `GET /` — browser UI from `web/index.html`.
- `GET /health` — health check.

Bearer-token endpoints:

- `GET /v1/capabilities` — service metadata, storage/auth/avatar mode, and endpoint map.
- `GET /v1/system` — runtime port, event-log length, projection sequence, agent count, lease paths.
- `GET /v1/events?since=0&limit=200` — projected event stream rows.
- `GET /v1/agents` — list registered agents.
- `GET /v1/agents/:agent_id` — read one agent.
- `GET /v1/agents/search/capabilities` — search public/authorized capability projections by text, capability, action type, or artifact type.
- `GET /v1/agents/:agent_id/business-capabilities` — read one permission-filtered business capability projection.
- `POST /v1/agents` — create an agent record with `name`, optional canonical `agent_id`, optional `actor`, and an optional versioned business-capability contract.
- `PATCH /v1/agents/:agent_id` — update `name` and/or the business-capability contract.
- `POST /v1/agents/:agent_id/avatar/expand` — request an avatar job through the configured avatar client.
- `GET /v1/agents/:agent_id/avatar/status` — poll avatar job status and update projection on success/failure.
- `GET /v1/agents/:agent_id/avatar/preview` — fetch preview from the avatar client.
- `POST /v1/agents/:agent_id/avatar/export` — export through the avatar client.

Auth format:

```bash
curl -H "Authorization: Bearer $HAPA_AGENT_REGISTRY_TOKEN" \
  http://127.0.0.1:8737/v1/system
```

## Data inputs and outputs

Inputs:

- HTTP requests from local Hapa tooling, the web UI, or other nodes.
- Environment variables listed above.
- Optional Avatar Node HTTP API when avatar mode is remote.

Outputs/artifacts:

- Hypercore log under `storage/hypercore/` by default.
- SQLite projection at `storage/agent_registry.db` by default.
- Local token at `.node_token` if no token is supplied by env.
- Runtime metadata under `artifacts/runtime/` and shared Hapa runtime lease files under `~/.hapa/runtime/` by default.
- Self-test reports under `artifacts/self_test/`.

These runtime files are local state and should not be committed.

## Verification

Cheap checks for this repo:

```bash
npm test
./hapa-agent-registry self-test
```

Both commands run the Node test harness. The self-test uses temporary storage/runtime directories and `HAPA_AGENT_REGISTRY_AVATAR_MODE=stub`, then writes `artifacts/self_test/agent_registry_self_test_latest.json`.

## Current gaps / do not overclaim

- The code stores agent identity, avatar status, and a deliberately narrow business-capability advertisement; it is not a full Phamiliar schema or private Shell-memory store.
- Capability discovery advertises where and how to interact. Full A2A task, message, artifact, cancellation, and long-running-update semantics are a separate contract.
- Runtime status depends on local launch state. Use `./hapa-agent-registry status` or `GET /health` against the actual runtime URL before claiming the node is running.

## License and attribution

Project-level license: MIT under Hapa.ai / Calder Wong. See `LICENSE`.

Contributors may also opt into Bananas work-contribution tracking for attribution. Bananas is an optional attribution/accounting layer for recording meaningful contributions; opting into Bananas does not change the MIT license grant or remove existing third-party license notices. Third-party packages remain governed by their own licenses.

## Support / provenance

- Local repository: `${HAPA_NODE_ROOT}`.
- Hapa wiki node page: `${HAPA_SYSTEM_ROOT}/canon/wiki/hapa-worldbuilding-wiki/SOURCE/Nodes/Existing/hapa-agent-registry-node.md`.
- Overwatch reference, if present in the workspace: `${HAPA_SYSTEM_ROOT}/ops/overwatch/overwatch/SOURCE/nodes/MAC_HAPA_AGENT_REGISTRY_NODE.md`.

<!-- HAPA-README-SCREENSHOT-2026-05-22 -->

## Screenshot

![hapa-agent-registry-node UI screenshot](docs/assets/screenshots/readme-hapa-agent-registry-node.png)

Hapa Agent Registry token-gated registry UI.


<!-- HAPA-README-QUALITY-PASS-2026-05-22 -->

## Hapa ecosystem context

<p>
  <img src="docs/assets/hapa-ecosystem-context/overview.jpg" alt="Hapa ecosystem context visual showing modular nodes, human and AI-agent interfaces, Hapa Cards, avatar-agents, Second Brain, and wiki enrichment loop" width="100%">
</p>

### Shared ecosystem pattern

Hapa is built as a constellation of modular nodes. Each node owns a focused capability, but participates in a shared protocol for provenance, handoff, cards, memory, and operations.

Every node is designed for both human operators and AI agents. The target contract is three surfaces: a UI for direct human review/control, an API for node-to-node and agent calls, and a CLI for scripted runs, audits, and handoffs. Individual repos may be at different maturity levels, but the public contract is that humans and agents can inspect, operate, and verify the node.

Hapa nodes power AI agents and avatar-agents that build new nodes and enhance existing ones. As work moves through the ecosystem, it is mined for utility, wisdom, and repeatable logic, then distilled into Hapa Cards: portable packets of skills, context, memories, and operational patterns.

Humans and AIs use Hapa Cards to discuss, ideate, prototype, and deploy increasingly complex workflows through a playable, card-collecting mechanic. Collaboration history, skills, work artifacts, and canonical decisions are stored in [hapa-second-brain](https://github.com/calderwong/hapa-second-brain), enriched into [Hapa Worldbuilding Wiki](https://github.com/calderwong/hapa-worldbuilding-wiki) entries, and converted back into cards. Avatar-agents can also be combined or specialized into purpose-built identities with their own storage, lore, canon, card decks, skills, and protocols.

### Purpose

Registry for Hapa agents, agent profiles, avatar jobs, and identity/onboarding metadata.

### Current status

- Status: **active registry node**.
- Local source root: `${HAPA_NODE_ROOT}`.
- This README is intended to be useful to both human operators and future agents: it should explain what the node is for, what it consumes, what it emits, how it connects to other Hapa nodes, and what should stay out of git.

### Inputs

- Agent definitions, profile metadata, avatar job requests, token-gated registry changes

### Outputs

- Agent registry views, profile records, avatar job status, and projection data

### Interfaces

- Fastify API
- Browser registry UI
- Hypercore event log
- SQLite projection

### Related Hapa nodes

- [Hapa AG / Dev Proto](https://github.com/calderwong/hapa-dev-proto-private) — Primary local-first app; many nodes feed it cards, assets, chat, debug, or projection data.
- [Hapa Worldbuilding Wiki](https://github.com/calderwong/hapa-worldbuilding-wiki) — Canonical Markdown graph for lore, nodes, names, cards, systems, and provenance.
- [Overwatch](https://github.com/calderwong/overwatch) — Operations map: inventory, source index, task inbox, protocols, and runbooks.
- [Hapa Telemetry Node](https://github.com/calderwong/hapa-telemetry-node) — Discovery/monitoring hub for node health, capabilities, launchers, and relationships.
- [Hapa Keys Node](https://github.com/calderwong/hapa-keys-node) — Local key vault used by authenticated nodes and tools.
- [Hapa Lore Node](https://github.com/calderwong/hapa-lore-node) — Chronicle/canon service for daily progress, lore, and searchable wisdom.
- [Hapa Anvil Node](https://github.com/calderwong/hapa-anvil-node) — Card standardization/evaluation/forge node for turning raw card ideas into usable artifacts.
- [Hapa Janus World Node](https://github.com/calderwong/hapa-janus-world-node) — World-state truth kernel and event tape for Janus/desktop simulation work.
- [Hapa MLX Station](https://github.com/calderwong/hapa-mlx-station) — Apple Silicon media-generation station that produces visual/audio assets for cards, wiki, and production runs.
- [Hapa Lance Node](https://github.com/calderwong/hapa-lance-node) — Local indexing/projection layer for cards, wiki chunks, embeddings, and multimodal records.

### Operating contract

- Treat generated media, local databases, model weights, dependency folders, build outputs, app bundles, and secrets as runtime artifacts unless this README explicitly says otherwise.
- Prefer loopback/local operation first; expose network services only with explicit auth and operator intent.
- When this node produces artifacts for another node, record enough provenance for the receiving node or wiki page to recover the source path, command, prompt, or API request.
- Keep `README.md`, `LICENSE`, `NOTICE.md` where applicable, and repo-local screenshots current as the node evolves.

<!-- HAPA_NODE_ATLAS_DEMO:START -->
## See It In Action

<a href="https://calderwong.github.io/hapa-node-atlas/">
  <img src="https://calderwong.github.io/hapa-node-atlas/assets/atalas-hero-loop-poster.jpg" alt="Hapa Node Atlas live demo" width="360">
</a>

[Open the Hapa Node Atlas demo](https://calderwong.github.io/hapa-node-atlas/)
<!-- HAPA_NODE_ATLAS_DEMO:END -->

See the [interface contract](docs/INTERFACES.md) for local routes and operator commands.

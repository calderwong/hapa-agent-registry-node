# Hapa Agent Registry Node Agent Guide

<!-- HAPA_ECOSYSTEM_AGENT_CONTEXT_START -->
## Ecosystem stage and claim discipline

- Treat this repository's Hapa-facing work as **First Pass / Prototype Stage** unless the owning docs explicitly declare a narrower, evidence-backed maturity for the capability in scope. Never imply a general stability, compatibility, availability, support, or production-readiness guarantee.
- `Core` means important to current ecosystem operation, not production-ready. Preserve explicit local states such as released, verified, MVP, scaffold, deprecated, or archive/reference, and keep each claim bounded to its evidence.
- Use Hapa as an artist kit: apps/nodes are work surfaces or specialized paints, Cards/Decks are reusable swatches and recipes, agents are paintbrushes, and protocols keep the canvas attributable and reversible. Begin from the nearest existing app, Card, agent pattern, or protocol as a jump-off point; inspect it, adapt it, verify it, and write useful evidence back.
- Preserve origin ownership, custody, authority, privacy, licenses, upstream attribution, and lineage. Hapa presence or integration never transfers upstream ownership.
- The open invite to for-profit and nonprofit teams is exploratory. Do not imply partnership, endorsement, acceptance, compatibility, decentralization, funding, nonprofit status, commerce capability, or commercial terms without separate evidence and explicit human approval.
- Canonical guidance: `$HAPA_FRONT_DOOR_ROOT/docs/ECOSYSTEM_STAGE_AND_PARTICIPATION.md` ([public copy](https://github.com/calderwong/hapa/blob/main/docs/ECOSYSTEM_STAGE_AND_PARTICIPATION.md)).
<!-- HAPA_ECOSYSTEM_AGENT_CONTEXT_END -->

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

## Completion Commit Protocol

- A source or documentation task is not complete until its scoped changes have passed the required verification and are recorded in a focused commit.
- Before committing, inspect `git status` and the staged diff. Stage only intended source, documentation, tests, and approved fixtures; never sweep unrelated or pre-existing work into the commit.
- Never commit credentials, runtime state, local databases or logs, generated media or build outputs, private source payloads, or workstation-specific paths.
- Use a commit message that names the completed capability and verification. Preserve the repository's configured identity and never rewrite global Git identity.
- Push what you commit, at once. Code and documentation always sync to this repository's home on GitHub, public or private, and nobody asks Calder about it. Data that a running copy made follows `.hapa/sync.json`; without a rule it stays. Keys never go. Never force. The rule: [Code, documentation and data](https://github.com/calderwong/hapa/blob/main/docs/CODE_DOCS_AND_DATA.md).
- If verification fails or a safe focused commit cannot be created, the task is not done: leave the affected work uncommitted and report the blocker explicitly.

## Verification

```bash
npm test
./hapa-agent-registry self-test
```

Before a commit, look for runtime or storage state that got tracked by accident.


## New Application Build Gate

Whenever an agent picks up, resumes, or receives a handoff for a new application build task, it MUST complete this gate before implementation:

1. Re-read `$HAPA_FRONT_DOOR_ROOT/docs/HAPA_PROTOCOL_STANDARDS.md` on every pickup, resume, or handoff; a prior task review does not carry forward.
2. Confirm the intended app root and repository boundary. Every new standalone app MUST be initialized as its own Git repository before implementation files are created. If the app intentionally belongs in a monorepo, verify that the app path is tracked by that repository before implementation; do not create an accidental nested repository.
3. Inspect `git status --short --branch`, then establish or update the app README and `AGENTS.md` so Hapa standards remain visible inside the repository.
4. Record the standards review and verified repository root in the task, handoff, session note, or append-only board evidence.

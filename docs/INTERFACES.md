# Hapa Agent Registry Interfaces

The registry defaults to `http://127.0.0.1:8737`. `GET /health` is public;
`/v1/*` discovery and mutation routes require a bearer token. Start with
`npm start` or `./hapa-agent-registry start`; use `status`, `stop`, and
`self-test` through the same CLI.

| Surface | Entry | Verified scope |
| --- | --- | --- |
| API | `/health`, `/v1/capabilities`, `/v1/system`, `/v1/agents`, `/v1/events` | Agent identity, runtime leases, capability discovery, append-only projection. |
| CLI | `./hapa-agent-registry <start|stop|status|self-test>` | Local lifecycle/status and isolated self-test. |
| UI | `/` → `web/index.html` | Local registry operator view. |

Run `npm test` and `./hapa-agent-registry self-test` for the deterministic
loopback and stub-avatar evidence path. Never record bearer tokens, storage,
or runtime artifacts in source documentation.

## Business-capability discovery status

The native registry bearer authenticates access to the local service.
Business-capability discovery returns rows with no required permissions.
Rows that require grants are withheld until the registry has a trusted
subject-grant binding. Caller labels do not confer authority.

HTTP event responses omit business contract fields from agent create and
update events. Use the capability discovery endpoints for the filtered
projection. The owner’s append-only ledger keeps the source events intact.

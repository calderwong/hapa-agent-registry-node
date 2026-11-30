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

The native source includes the business-capability projection and search.
The registry bearer authenticates access to the local service. The additional
permission names used to filter capability rows are supplied by the caller.
There is no verified binding between those names and an authenticated subject's
grants in this revision. Use this surface for trusted local discovery only.
Permission-scoped discovery needs a server-owned grant binding and negative
authorization checks before it is ready for broader publication or operation.

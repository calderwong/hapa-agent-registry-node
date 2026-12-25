# Agent Registry interfaces

The [server](../src/server.js) writes an event log and projects it into SQLite. The [CLI](../src/cli.js) manages the process. It does not implement the [browser's](../web/index.html) full editing workflow. The UI uses a manually supplied token. A first-party browser session remains a gap.

| Capability | API | CLI | UI | Data source | Auth | Verification | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Discover service | `GET /health`, `GET /v1/capabilities` | `./hapa-agent-registry status` checks lifecycle only | Refresh | Live server and configuration | Health is public. Capabilities require a bearer. | Compare the reported port to the running service, then check capabilities independently. | partial |
| Create and find an agent | `POST /v1/agents`, `GET /v1/agents` | No edit command | New Agent then Details | Hypercore events and SQLite projection | Registry bearer | Run `npm test` with the isolated test service. Match the created ID to the list. | partial |
| Inspect an Avatar result | `GET /v1/agents/:agent_id/avatar/preview` | `self-test` uses a stub | Preview and Poll Status | Registry link and upstream Avatar result | Registry bearer and upstream service access | Check the [fixture](../test/self_test.test.js). A stub cannot confirm live media generation. | partial |

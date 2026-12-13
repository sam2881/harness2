# Estate Document Services — Developer Guide

> Manifest `INH` · release 1.0.0 · harness Enterprise Agent Harness v5.2.0 · generated 2026-12-13

## 1. How this project plugs into the harness

You deliver a **manifest** (`inh-manifest.yaml`, schema 3.1) plus the tool adapters and prompts it references. The harness supplies intake, routing, policy, screening, validation, approvals, state and audit. You do **not** write that code.

| You own | The harness owns |
|---|---|
| Agents (persona, pattern), tool adapters, workflows, prompts, fixtures | Request validation, release pinning, policy, tool gateway, content screening, HITL, durable state, evidence |

Suggested repository layout:

```text
inh-agents/
  manifest.yaml            # this contract (source of truth)
  agents/<agent_id>/       # instructions, persona, pattern config
  tools/<tool_id>.py       # adapter behind the trusted tool gateway (READ/DRAFT)
  fixtures/<tool_id>.json  # synthetic examples used by the simulator and tests
  tests/                   # scenario tests generated from the manifest
```

## 2. Capabilities (API contract)

### `claim` — Executor document request

Entry workflow: `claim_flow`

| Field | Type | Required | Example | Label |
|---|---|---|---|---|
| estate_ref | string | yes | "SYN-ESTATE-01" | Estate reference |

Example request
```json
{
  "project": "INH",
  "capability": "claim",
  "release": "1.0.0",
  "request": {
    "estate_ref": "SYN-ESTATE-01"
  },
  "idempotency_key": "<unique per task>"
}
```

Possible outcomes: `SUCCEEDED`, `NEEDS_HUMAN`, `DENIED`, `REROUTE`, `FAILED`.

## 3. Agents

| id | DU | Name | Pattern | Role |
|---|---|---|---|---|
| estate | DU-07 | Estate Document Runtime | deterministic | Verify executor and assemble authorized documents |

## 4. Tools

### `estate` — Look up estate and executor

- System: **Estate Registry** · Effect: **READ**
- Used by: claim_flow/estate

Synthetic response fixture
```json
{
  "verified": true
}
```

### `certificate` — Verify certificate and scope

- System: **Certificate Checker** · Effect: **READ**
- Used by: claim_flow/cert

Synthetic response fixture
```json
{
  "valid": true,
  "in_scope": true
}
```

### `document` — Retrieve authorized document

- System: **Document Repository** · Effect: **READ**
- Used by: claim_flow/retrieve

Synthetic response fixture
```json
{
  "recipient_verified": true
}
```

## 5. Workflows

Step types: `tool` (call a registered tool), `model` (bounded model draft), `rule` (deterministic check on a fact), `human` (approval gate), `system` (harness/BPM action), `call` (delegate a sub-workflow), `end` (typed outcome).

### `claim_flow` — Executor verification and document preparation

Owner: Estate Document Runtime · entry: `estate`

```mermaid
flowchart TD
  estate["Look up estate and executor · Estate Registry"]
  executor{"Executor verified?"}
  cert["Verify estate certificate · Certificate Checker"]
  valid{"Certificate valid?"}
  scope{"Authority in scope?"}
  retrieve["Retrieve authorized document · Document Repository"]
  recipient{"Recipient verified?"}
  approval[/"Independent review"/]
  done(["Succeeded · SUCCEEDED"])
  review_required(["Needs Human · NEEDS_HUMAN"])
  rejected(["Reroute · REROUTE"])
  estate --> executor
  executor -->|"yes"| cert
  executor -->|"no"| review_required
  cert --> valid
  valid -->|"yes"| scope
  valid -->|"no"| review_required
  scope -->|"yes"| retrieve
  scope -->|"no"| review_required
  retrieve --> recipient
  recipient -->|"yes"| approval
  recipient -->|"no"| review_required
  approval -->|"approve"| done
  approval -->|"reject"| rejected
```

| Step | Type | Label | Detail | Saves fact | Next |
|---|---|---|---|---|---|
| estate | tool | Look up estate and executor | estate → Estate Registry | estate | executor |
| executor | rule | Executor verified? | facts.estate.verified == true |  | yes→cert, no→review_required |
| cert | tool | Verify estate certificate | certificate → Certificate Checker | certificate | valid |
| valid | rule | Certificate valid? | facts.certificate.valid == true |  | yes→scope, no→review_required |
| scope | rule | Authority in scope? | facts.certificate.in_scope == true |  | yes→retrieve, no→review_required |
| retrieve | tool | Retrieve authorized document | document → Document Repository | document | recipient |
| recipient | rule | Recipient verified? | facts.document.recipient_verified == true |  | yes→approval, no→review_required |
| approval | human | Independent review |  |  | approve→done, reject→rejected |
| done | end | Succeeded | SUCCEEDED |  | — |
| review_required | end | Needs Human | NEEDS_HUMAN |  | — |
| rejected | end | Reroute | REROUTE |  | — |

## 6. Implementation mapping (Google ADK guidance)

| Manifest element | Typical implementation |
|---|---|
| agent (pattern: deterministic) | ADK SequentialAgent / custom BaseAgent with deterministic nodes |
| agent (pattern: hybrid) | Deterministic workflow with bounded LlmAgent steps |
| tool step | FunctionTool or MCP toolset registered in the tool gateway |
| model step | LlmAgent call through the harness Model Gateway; DSPy module where prompts are optimised |
| rule step | Plain code predicate on session state (no LLM) |
| human step | Long-running tool / HITL callback to the BPM task |
| call step | Delegated task via the External Task Resolver |
| end step | Typed outcome returned to the BPM callback |

_Guidance only: confirm against your platform team’s ADK version and harness SDK._

## 7. Test scenarios (generated)

The simulator generates these from the manifest: happy path, each missing required input, each rule failing, each tool/model unavailable, first approval rejected and duplicate delivery.

| Capability | Scenario id | Description | Expected | Observed | Verdict |
|---|---|---|---|---|---|
| claim | happy | Happy path · approve decisions | SUCCEEDED | SUCCEEDED | pass |
| claim | missing/estate_ref | Missing Estate reference | DENIED | DENIED | pass |
| claim | rule/claim_flow/executor | Rule fails · Executor verified? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | rule/claim_flow/valid | Rule fails · Certificate valid? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | rule/claim_flow/scope | Rule fails · Authority in scope? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | rule/claim_flow/recipient | Rule fails · Recipient verified? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | fault/claim_flow/estate | Unavailable · Look up estate and executor | FAILED | FAILED | pass |
| claim | fault/claim_flow/cert | Unavailable · Verify estate certificate | FAILED | FAILED | pass |
| claim | fault/claim_flow/retrieve | Unavailable · Retrieve authorized document | FAILED | FAILED | pass |
| claim | reject | Reject first human decision | not SUCCEEDED | REROUTE | pass |
| claim | duplicate | Duplicate delivery · replay | SUCCEEDED | SUCCEEDED | pass |
| claim | control/unauthenticated | Identity rejected | DENIED | DENIED | pass |
| claim | control/unentitled | Entitlement denied | DENIED | DENIED | pass |
| claim | control/wrong_tenant | Tenant isolation | DENIED | DENIED | pass |
| claim | control/wrong_region | Residency mismatch | DENIED | DENIED | pass |
| claim | control/killed | Kill switch | DENIED | DENIED | pass |
| claim | control/revoked | Revoked permission | DENIED | DENIED | pass |
| claim | control/stale_worker | Stale attempt | DENIED | DENIED | pass |
| claim | control/invalid_output | Invalid outcome | DENIED | DENIED | pass |
| claim | control/incomplete_evidence | Incomplete evidence | DENIED | DENIED | pass |
| claim | control/toolversion | Unapproved tool version | DENIED | DENIED | pass |
| claim | control/screen | Unsafe tool content | DENIED | DENIED | pass |
| claim | control/revocation | Live policy revocation | DENIED | DENIED | pass |
| claim | recovery/crash | Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| claim | control/four-eyes | Same reviewer and initiator | DENIED | DENIED | pass |

## 7a. Sequence diagrams (happy path)

### Executor document request

```mermaid
sequenceDiagram
  autonumber
  participant p_channel as Channel / caller
  participant p_harness as Harness pipeline
  participant p_controls as Policy, screening & validation
  participant p_agent as Project agent (DU)
  participant p_tool as Tool gateway
  participant p_systems as Systems of record
  participant p_human as Human reviewer
  participant p_state as State & evidence
  p_channel->>p_harness: Receive request through API gateway
  p_harness->>p_harness: Typed request validation
  p_harness->>p_harness: Identity and entitlement
  p_controls->>p_controls: Tenant/domain isolation
  p_controls->>p_controls: Approved residency
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Resolve explicit capability
  p_harness->>p_harness: Resolve workload
  p_harness->>p_harness: Release binding
  p_harness->>p_harness: Pin immutable simulation configuration
  p_harness->>p_harness: Resolve configured pattern
  p_harness->>p_harness: Compose configured workflow
  p_harness->>p_harness: Use prescribed workflow
  p_harness->>p_agent: Start workload DU-07 · Estate Document Runtime
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Allowed tool effect
  p_tool->>p_tool: Registered tool version
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_tool: Look up estate and executor
  p_tool->>p_systems: Estate Registry
  p_systems-->>p_tool: Synthetic result
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Executor verified?
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Allowed tool effect
  p_tool->>p_tool: Registered tool version
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_tool: Verify estate certificate
  p_tool->>p_systems: Certificate Checker
  p_systems-->>p_tool: Synthetic result
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Certificate valid?
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Authority in scope?
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Allowed tool effect
  p_tool->>p_tool: Registered tool version
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_tool: Retrieve authorized document
  p_tool->>p_systems: Document Repository
  p_systems-->>p_tool: Synthetic result
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Recipient verified?
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_human: Independent review
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_human->>p_human: Independent decision
  p_human->>p_harness: Independent review · approve
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_state->>p_state: Stale attempt fencing
  p_controls->>p_controls: Output validation
  p_state->>p_state: Evidence completeness
  p_harness->>p_channel: Return typed outcome
```

## 8. Reference trace — `claim` happy path

| # | Harness role | Owner | Event |
|---|---|---|---|
| 1 | intake | Harness | Receive request through API gateway |
| 2 | intake | Harness | Typed request validation |
| 3 | intake | Harness | Identity and entitlement |
| 4 | policy | Harness | Tenant/domain isolation |
| 5 | policy | Harness | Approved residency |
| 6 | kill | Harness | Kill switch |
| 7 | policy | Harness | Live policy revocation |
| 8 | intent | Harness | Resolve explicit capability |
| 9 | resolver | Harness | Resolve workload |
| 10 | runlock | Harness | Release binding |
| 11 | runlock | Harness | Pin immutable simulation configuration |
| 12 | pattern | Harness | Resolve configured pattern |
| 13 | composition | Harness | Compose configured workflow |
| 14 | pattern | Harness | Use prescribed workflow |
| 15 | duslot | Estate Document Runtime | Start workload DU-07 · Estate Document Runtime |
| 16 | kill | Harness | Kill switch |
| 17 | policy | Harness | Live policy revocation |
| 18 | policy | Harness | Allowed tool effect |
| 19 | tool | Harness | Registered tool version |
| 20 | controller | Harness | Execution budgets |
| 21 | armor | Harness | Content screening fixture |
| 22 | tool | Estate Document Runtime | Look up estate and executor |
| 23 | kill | Harness | Kill switch |
| 24 | policy | Harness | Live policy revocation |
| 25 | validation | Estate Document Runtime | Executor verified? |
| 26 | kill | Harness | Kill switch |
| 27 | policy | Harness | Live policy revocation |
| 28 | policy | Harness | Allowed tool effect |
| 29 | tool | Harness | Registered tool version |
| 30 | controller | Harness | Execution budgets |
| 31 | armor | Harness | Content screening fixture |
| 32 | tool | Estate Document Runtime | Verify estate certificate |
| 33 | kill | Harness | Kill switch |
| 34 | policy | Harness | Live policy revocation |
| 35 | validation | Estate Document Runtime | Certificate valid? |
| 36 | kill | Harness | Kill switch |
| 37 | policy | Harness | Live policy revocation |
| 38 | validation | Estate Document Runtime | Authority in scope? |
| 39 | kill | Harness | Kill switch |
| 40 | policy | Harness | Live policy revocation |
| 41 | policy | Harness | Allowed tool effect |
| 42 | tool | Harness | Registered tool version |
| 43 | controller | Harness | Execution budgets |
| 44 | armor | Harness | Content screening fixture |
| 45 | tool | Estate Document Runtime | Retrieve authorized document |
| 46 | kill | Harness | Kill switch |
| 47 | policy | Harness | Live policy revocation |
| 48 | validation | Estate Document Runtime | Recipient verified? |
| 49 | kill | Harness | Kill switch |
| 50 | policy | Harness | Live policy revocation |
| 51 | hitl | Harness HITL connector | Independent review |
| 52 | kill | Harness | Kill switch |
| 53 | policy | Harness | Live policy revocation |
| 54 | hitl | Harness | Independent decision |
| 55 | hitl | Independent reviewer | Independent review · approve |
| 56 | kill | Harness | Kill switch |
| 57 | policy | Harness | Live policy revocation |
| 58 | state | Harness | Stale attempt fencing |
| 59 | validation | Harness | Output validation |
| 60 | audit | Harness | Evidence completeness |
| 61 | outcome | Harness | Return typed outcome |

## 9. Local workflow

1. Edit `manifest.yaml`.
2. Open the simulator → **Projects → Onboard project**, upload the manifest, review validation and harness fit.
3. Run scenarios in **Simulator**; download the refreshed artifact pack.
4. CI: `node tools/export-pack.js projects/<file>.yaml out/` regenerates these documents and the draw.io file.

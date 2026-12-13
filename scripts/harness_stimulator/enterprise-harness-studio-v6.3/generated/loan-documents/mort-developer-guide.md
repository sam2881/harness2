# Loan Document Services — Developer Guide

> Manifest `MORT` · release 1.0.0 · harness Enterprise Agent Harness v5.2.0 · generated 2026-12-13

## 1. How this project plugs into the harness

You deliver a **manifest** (`mort-manifest.yaml`, schema 3.1) plus the tool adapters and prompts it references. The harness supplies intake, routing, policy, screening, validation, approvals, state and audit. You do **not** write that code.

| You own | The harness owns |
|---|---|
| Agents (persona, pattern), tool adapters, workflows, prompts, fixtures | Request validation, release pinning, policy, tool gateway, content screening, HITL, durable state, evidence |

Suggested repository layout:

```text
mort-agents/
  manifest.yaml            # this contract (source of truth)
  agents/<agent_id>/       # instructions, persona, pattern config
  tools/<tool_id>.py       # adapter behind the trusted tool gateway (READ/DRAFT)
  fixtures/<tool_id>.json  # synthetic examples used by the simulator and tests
  tests/                   # scenario tests generated from the manifest
```

## 2. Capabilities (API contract)

### `build` — Generate skills and workflows

Entry workflow: `factory_flow`

| Field | Type | Required | Example | Label |
|---|---|---|---|---|
| source_ref | string | yes | "SYN-HANDBOOK-01" | Source reference |

Example request
```json
{
  "project": "MORT",
  "capability": "build",
  "release": "1.0.0",
  "request": {
    "source_ref": "SYN-HANDBOOK-01"
  },
  "idempotency_key": "<unique per task>"
}
```

Possible outcomes: `SUCCEEDED`, `NEEDS_HUMAN`, `DENIED`, `REROUTE`, `FAILED`.

### `copy` — Duplicate loan contract

Entry workflow: `case_flow`

| Field | Type | Required | Example | Label |
|---|---|---|---|---|
| customer_ref | string | yes | "SYN-001" | Customer reference |

Example request
```json
{
  "project": "MORT",
  "capability": "copy",
  "release": "1.0.0",
  "request": {
    "customer_ref": "SYN-001"
  },
  "idempotency_key": "<unique per task>"
}
```

Possible outcomes: `SUCCEEDED`, `NEEDS_HUMAN`, `DENIED`, `REROUTE`, `FAILED`.

## 3. Agents

| id | DU | Name | Pattern | Role |
|---|---|---|---|---|
| factory | DU-01 | Skill Factory | hybrid | Generate candidate artifacts from handbook and SOP |
| runtime | DU-02 | Loan Document Runtime | hybrid | Execute approved document and drafting tasks |

## 4. Tools

### `handbook` — Read process handbook

- System: **Source Repository** · Effect: **READ**
- Used by: factory_flow/read

Synthetic response fixture
```json
{
  "classified_steps": true
}
```

### `customer` — Find customer and contract

- System: **Customer Registry** · Effect: **READ**
- Used by: assemble/lookup

Synthetic response fixture
```json
{
  "verified": true
}
```

### `documents` — Retrieve document set

- System: **Document Repository** · Effect: **READ**
- Used by: assemble/retrieve

Synthetic response fixture
```json
{
  "available": true,
  "type": "SignedContract"
}
```

### `summary` — Prepare summary

- System: **Case Management** · Effect: **DRAFT**
- Used by: close_summary/summary

Synthetic response fixture
```json
{
  "draft": "Synthetic case summary"
}
```

## 5. Workflows

Step types: `tool` (call a registered tool), `model` (bounded model draft), `rule` (deterministic check on a fact), `human` (approval gate), `system` (harness/BPM action), `call` (delegate a sub-workflow), `end` (typed outcome).

### `factory_flow` — Artifact generation

Owner: Skill Factory · entry: `read`

```mermaid
flowchart TD
  read["Read handbook and SOP · Source Repository"]
  classify{"Classify and group consecutive agent steps"}
  generate["Generate candidate task workflows, skills and tools"]
  test["Synthetic contract and sandbox checks"]
  review[/"Independent reviewer approves candidate release"/]
  publish["Simulate publication of approved release"]
  done(["Succeeded · SUCCEEDED"])
  fail(["Needs Human · NEEDS_HUMAN"])
  read --> classify
  classify -->|"yes"| generate
  classify -->|"no"| fail
  generate --> test
  test --> review
  review -->|"approve"| publish
  review -->|"reject"| fail
  publish --> done
```

| Step | Type | Label | Detail | Saves fact | Next |
|---|---|---|---|---|---|
| read | tool | Read handbook and SOP | handbook → Source Repository | handbook | classify |
| classify | rule | Classify and group consecutive agent steps | facts.handbook.classified_steps == true |  | yes→generate, no→fail |
| generate | model | Generate candidate task workflows, skills and tools |  | candidate | test |
| test | system | Synthetic contract and sandbox checks |  |  | review |
| review | human | Independent reviewer approves candidate release |  |  | approve→publish, reject→fail |
| publish | system | Simulate publication of approved release |  |  | done |
| done | end | Succeeded | SUCCEEDED |  | — |
| fail | end | Needs Human | NEEDS_HUMAN |  | — |

### `case_flow` — Business process · duplicate contract

Owner: Business Process Engine (BPM) · entry: `intake`

```mermaid
flowchart TD
  intake["Register case and check entitlement"]
  task_a[["Delegate Task A: assemble documents"]]
  missing[/"Specialist supplies missing document"/]
  task_a2[["Delegate Task A2: draft and validate"]]
  approve[/"Approve dispatch independently"/]
  dispatch["Workflow Engine simulates sending approved letter"]
  task_b[["Delegate Task B: draft case summary"]]
  close["Workflow Engine closes case"]
  done(["Succeeded · SUCCEEDED"])
  denied(["Reroute · REROUTE"])
  intake --> task_a
  task_a -->|"SUCCEEDED"| task_a2
  task_a -->|"NEEDS_HUMAN"| missing
  missing -->|"approve"| task_a2
  missing -->|"reject"| denied
  task_a2 -->|"SUCCEEDED"| approve
  approve -->|"approve"| dispatch
  approve -->|"reject"| denied
  dispatch --> task_b
  task_b -->|"SUCCEEDED"| close
  close --> done
```

| Step | Type | Label | Detail | Saves fact | Next |
|---|---|---|---|---|---|
| intake | system | Register case and check entitlement |  |  | task_a |
| task_a | call | Delegate Task A: assemble documents | calls assemble |  | SUCCEEDED→task_a2, NEEDS_HUMAN→missing |
| missing | human | Specialist supplies missing document |  | docs | approve→task_a2, reject→denied |
| task_a2 | call | Delegate Task A2: draft and validate | calls draft |  | SUCCEEDED→approve |
| approve | human | Approve dispatch independently |  |  | approve→dispatch, reject→denied |
| dispatch | system | Workflow Engine simulates sending approved letter |  |  | task_b |
| task_b | call | Delegate Task B: draft case summary | calls close_summary |  | SUCCEEDED→close |
| close | system | Workflow Engine closes case |  |  | done |
| done | end | Succeeded | SUCCEEDED |  | — |
| denied | end | Reroute | REROUTE |  | — |

### `assemble` — Task A · Assemble documents

Owner: Loan Document Runtime · entry: `lookup`

```mermaid
flowchart TD
  lookup["Find customer and contract · Customer Registry"]
  verify{"Customer verified?"}
  retrieve["Retrieve document set · Document Repository"]
  check{"Document set complete?"}
  done(["Succeeded · SUCCEEDED"])
  missing(["Needs Human · NEEDS_HUMAN"])
  denied(["Denied · DENIED"])
  lookup --> verify
  verify -->|"yes"| retrieve
  verify -->|"no"| denied
  retrieve --> check
  check -->|"yes"| done
  check -->|"no"| missing
```

| Step | Type | Label | Detail | Saves fact | Next |
|---|---|---|---|---|---|
| lookup | tool | Find customer and contract | customer → Customer Registry | customer | verify |
| verify | rule | Customer verified? | facts.customer.verified == true |  | yes→retrieve, no→denied |
| retrieve | tool | Retrieve document set | documents → Document Repository | docs | check |
| check | rule | Document set complete? | facts.docs.available == true |  | yes→done, no→missing |
| done | end | Succeeded | SUCCEEDED |  | — |
| missing | end | Needs Human | NEEDS_HUMAN |  | — |
| denied | end | Denied | DENIED |  | — |

### `draft` — Task A2 · Draft and validate

Owner: Loan Document Runtime · entry: `check`

```mermaid
flowchart TD
  check{"Document set complete?"}
  draft["Generate synthetic cover letter"]
  quality["Validate draft and redact sensitive fields"]
  done(["Succeeded · SUCCEEDED"])
  missing(["Needs Human · NEEDS_HUMAN"])
  check -->|"yes"| draft
  check -->|"no"| missing
  draft --> quality
  quality --> done
```

| Step | Type | Label | Detail | Saves fact | Next |
|---|---|---|---|---|---|
| check | rule | Document set complete? | facts.docs.available == true |  | yes→draft, no→missing |
| draft | model | Generate synthetic cover letter |  | letter | quality |
| quality | system | Validate draft and redact sensitive fields |  |  | done |
| done | end | Succeeded | SUCCEEDED |  | — |
| missing | end | Needs Human | NEEDS_HUMAN |  | — |

### `close_summary` — Task B · Draft case summary

Owner: Loan Document Runtime · entry: `summary`

```mermaid
flowchart TD
  summary["Draft CRM summary · Case Management"]
  done(["Succeeded · SUCCEEDED"])
  summary --> done
```

| Step | Type | Label | Detail | Saves fact | Next |
|---|---|---|---|---|---|
| summary | tool | Draft CRM summary | summary → Case Management | summary | done |
| done | end | Succeeded | SUCCEEDED |  | — |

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
| build | happy | Happy path · approve decisions | SUCCEEDED | SUCCEEDED | pass |
| build | missing/source_ref | Missing Source reference | DENIED | DENIED | pass |
| build | rule/factory_flow/classify | Rule fails · Classify and group consecutive agent steps | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| build | fault/factory_flow/read | Unavailable · Read handbook and SOP | FAILED | FAILED | pass |
| build | fault/factory_flow/generate | Unavailable · Generate candidate task workflows, skills and tools | FAILED | FAILED | pass |
| build | reject | Reject first human decision | not SUCCEEDED | NEEDS_HUMAN | pass |
| build | duplicate | Duplicate delivery · replay | SUCCEEDED | SUCCEEDED | pass |
| build | control/unauthenticated | Identity rejected | DENIED | DENIED | pass |
| build | control/unentitled | Entitlement denied | DENIED | DENIED | pass |
| build | control/wrong_tenant | Tenant isolation | DENIED | DENIED | pass |
| build | control/wrong_region | Residency mismatch | DENIED | DENIED | pass |
| build | control/killed | Kill switch | DENIED | DENIED | pass |
| build | control/revoked | Revoked permission | DENIED | DENIED | pass |
| build | control/stale_worker | Stale attempt | DENIED | DENIED | pass |
| build | control/invalid_output | Invalid outcome | DENIED | DENIED | pass |
| build | control/incomplete_evidence | Incomplete evidence | DENIED | DENIED | pass |
| build | control/toolversion | Unapproved tool version | DENIED | DENIED | pass |
| build | control/screen | Unsafe tool content | DENIED | DENIED | pass |
| build | control/revocation | Live policy revocation | DENIED | DENIED | pass |
| build | recovery/crash | Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| build | control/four-eyes | Same reviewer and initiator | DENIED | DENIED | pass |
| build | control/certification | Certification failed | DENIED | DENIED | pass |
| build | control/sandbox | Sandbox denied | DENIED | DENIED | pass |
| copy | happy | Happy path · approve decisions | SUCCEEDED | SUCCEEDED | pass |
| copy | missing/customer_ref | Missing Customer reference | DENIED | DENIED | pass |
| copy | rule/assemble/verify | Rule fails · Customer verified? | DENIED | DENIED | pass |
| copy | rule/assemble/check | Rule fails · Document set complete? | SUCCEEDED | SUCCEEDED | pass |
| copy | rule/draft/check | Rule fails · Document set complete? | SUCCEEDED | SUCCEEDED | pass |
| copy | fault/assemble/lookup | Unavailable · Find customer and contract | FAILED | FAILED | pass |
| copy | fault/assemble/retrieve | Unavailable · Retrieve document set | FAILED | FAILED | pass |
| copy | fault/draft/draft | Unavailable · Generate synthetic cover letter | FAILED | FAILED | pass |
| copy | fault/close_summary/summary | Unavailable · Draft CRM summary | FAILED | FAILED | pass |
| copy | reject | Reject first human decision | not SUCCEEDED | REROUTE | pass |
| copy | duplicate | Duplicate delivery · replay | SUCCEEDED | SUCCEEDED | pass |
| copy | control/unauthenticated | Identity rejected | DENIED | DENIED | pass |
| copy | control/unentitled | Entitlement denied | DENIED | DENIED | pass |
| copy | control/wrong_tenant | Tenant isolation | DENIED | DENIED | pass |
| copy | control/wrong_region | Residency mismatch | DENIED | DENIED | pass |
| copy | control/killed | Kill switch | DENIED | DENIED | pass |
| copy | control/revoked | Revoked permission | DENIED | DENIED | pass |
| copy | control/stale_worker | Stale attempt | DENIED | DENIED | pass |
| copy | control/invalid_output | Invalid outcome | DENIED | DENIED | pass |
| copy | control/incomplete_evidence | Incomplete evidence | DENIED | DENIED | pass |
| copy | control/toolversion | Unapproved tool version | DENIED | DENIED | pass |
| copy | control/screen | Unsafe tool content | DENIED | DENIED | pass |
| copy | control/revocation | Live policy revocation | DENIED | DENIED | pass |
| copy | recovery/crash | Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| copy | control/four-eyes | Same reviewer and initiator | DENIED | DENIED | pass |

## 7a. Sequence diagrams (happy path)

### Generate skills and workflows

```mermaid
sequenceDiagram
  autonumber
  participant p_channel as Channel / caller
  participant p_harness as Harness pipeline
  participant p_controls as Policy, screening & validation
  participant p_agent as Project agent (DU)
  participant p_model as Model gateway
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
  p_harness->>p_harness: Bind deterministic graph and bounded model fixtures
  p_harness->>p_agent: Start workload DU-01 · Skill Factory
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Allowed tool effect
  p_tool->>p_tool: Registered tool version
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_tool: Read handbook and SOP
  p_tool->>p_systems: Source Repository
  p_systems-->>p_tool: Synthetic result
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Classify and group consecutive agent steps
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_model: Generate candidate task workflows, skills and tools
  p_state->>p_state: Generate candidate artifact bundle
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Sandbox restriction
  p_controls->>p_controls: Certify candidate
  p_harness->>p_harness: Synthetic contract and sandbox checks
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_human: Independent reviewer approves candidate release
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_human->>p_human: Independent decision
  p_human->>p_harness: Independent reviewer approves candidate release · approve
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Simulate publication of approved release
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_state->>p_state: Stale attempt fencing
  p_controls->>p_controls: Output validation
  p_state->>p_state: Evidence completeness
  p_state->>p_state: Publish approved synthetic release
  p_harness->>p_channel: Return typed outcome
```

### Duplicate loan contract

```mermaid
sequenceDiagram
  autonumber
  participant p_channel as Channel / caller
  participant p_bpm as Business process (BPM)
  participant p_resolver as Task Resolver / Bridge
  participant p_gateway as API gateway
  participant p_harness as Harness pipeline
  participant p_controls as Policy, screening & validation
  participant p_agent as Project agent (DU)
  participant p_model as Model gateway
  participant p_tool as Tool gateway
  participant p_systems as Systems of record
  participant p_human as Human reviewer
  participant p_state as State & evidence
  p_channel->>p_bpm: Start process instance · Business process · duplicate contract
  p_bpm->>p_bpm: Typed request validation
  p_bpm->>p_bpm: Register case and check entitlement
  p_bpm->>p_bpm: Delegate Task A  assemble documents · external task created
  p_resolver->>p_bpm: Fetch and lock external task
  p_resolver->>p_resolver: Prepare typed task request from process variables
  p_resolver->>p_gateway: Invoke harness through API gateway
  p_gateway->>p_harness: Validate typed task request
  p_harness->>p_harness: Identity and entitlement
  p_controls->>p_controls: Tenant/domain isolation
  p_controls->>p_controls: Approved residency
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Resolve task capability from topic
  p_harness->>p_harness: Resolve workload
  p_harness->>p_harness: Release binding
  p_harness->>p_harness: Consume published artifact release
  p_harness->>p_harness: Pin immutable simulation configuration
  p_harness->>p_harness: Resolve configured pattern
  p_harness->>p_harness: Compose configured workflow
  p_harness->>p_harness: Bind deterministic graph and bounded model fixtures
  p_harness->>p_agent: Start workload DU-02 · Loan Document Runtime
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Allowed tool effect
  p_tool->>p_tool: Registered tool version
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_tool: Find customer and contract
  p_tool->>p_systems: Customer Registry
  p_systems-->>p_tool: Synthetic result
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Customer verified?
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Allowed tool effect
  p_tool->>p_tool: Registered tool version
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_tool: Retrieve document set
  p_tool->>p_systems: Document Repository
  p_systems-->>p_tool: Synthetic result
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Document set complete?
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Output validation
  p_state->>p_state: Stale attempt fencing
  p_harness->>p_resolver: Return typed task outcome · SUCCEEDED
  p_resolver->>p_resolver: Map task result to process variables · SUCCEEDED
  p_resolver->>p_bpm: Complete external task
  p_bpm->>p_bpm: Delegate Task A2  draft and validate · external task created
  p_resolver->>p_bpm: Fetch and lock external task
  p_resolver->>p_resolver: Prepare typed task request from process variables
  p_resolver->>p_gateway: Invoke harness through API gateway
  p_gateway->>p_harness: Validate typed task request
  p_harness->>p_harness: Identity and entitlement
  p_controls->>p_controls: Tenant/domain isolation
  p_controls->>p_controls: Approved residency
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Resolve task capability from topic
  p_harness->>p_harness: Resolve workload
  p_harness->>p_harness: Release binding
  p_harness->>p_harness: Pin immutable simulation configuration
  p_harness->>p_harness: Resolve configured pattern
  p_harness->>p_harness: Compose configured workflow
  p_harness->>p_harness: Bind deterministic graph and bounded model fixtures
  p_harness->>p_agent: Start workload DU-02 · Loan Document Runtime
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Document set complete?
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_model: Generate synthetic cover letter
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Validate draft and redact sensitive fields
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Output validation
  p_state->>p_state: Stale attempt fencing
  p_harness->>p_resolver: Return typed task outcome · SUCCEEDED
  p_resolver->>p_resolver: Map task result to process variables · SUCCEEDED
  p_resolver->>p_bpm: Complete external task
  p_bpm->>p_human: Approve dispatch independently
  p_human->>p_bpm: Independent decision
  p_human->>p_bpm: Approve dispatch independently · approve
  p_bpm->>p_bpm: Workflow Engine simulates sending approved letter
  p_bpm->>p_bpm: Delegate Task B  draft case summary · external task created
  p_resolver->>p_bpm: Fetch and lock external task
  p_resolver->>p_resolver: Prepare typed task request from process variables
  p_resolver->>p_gateway: Invoke harness through API gateway
  p_gateway->>p_harness: Validate typed task request
  p_harness->>p_harness: Identity and entitlement
  p_controls->>p_controls: Tenant/domain isolation
  p_controls->>p_controls: Approved residency
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_harness->>p_harness: Resolve task capability from topic
  p_harness->>p_harness: Resolve workload
  p_harness->>p_harness: Release binding
  p_harness->>p_harness: Pin immutable simulation configuration
  p_harness->>p_harness: Resolve configured pattern
  p_harness->>p_harness: Compose configured workflow
  p_harness->>p_harness: Bind deterministic graph and bounded model fixtures
  p_harness->>p_agent: Start workload DU-02 · Loan Document Runtime
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Allowed tool effect
  p_tool->>p_tool: Registered tool version
  p_harness->>p_harness: Execution budgets
  p_controls->>p_controls: Content screening fixture
  p_agent->>p_tool: Draft CRM summary
  p_tool->>p_systems: Case Management
  p_systems-->>p_tool: Synthetic result
  p_controls->>p_controls: Kill switch
  p_controls->>p_controls: Live policy revocation
  p_controls->>p_controls: Output validation
  p_state->>p_state: Stale attempt fencing
  p_harness->>p_resolver: Return typed task outcome · SUCCEEDED
  p_resolver->>p_resolver: Map task result to process variables · SUCCEEDED
  p_resolver->>p_bpm: Complete external task
  p_bpm->>p_bpm: Workflow Engine closes case
  p_state->>p_state: Evidence completeness
  p_bpm->>p_bpm: Process instance ended · SUCCEEDED
```

## 8. Reference trace — `build` happy path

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
| 14 | pattern | Harness | Bind deterministic graph and bounded model fixtures |
| 15 | duslot | Skill Factory | Start workload DU-01 · Skill Factory |
| 16 | kill | Harness | Kill switch |
| 17 | policy | Harness | Live policy revocation |
| 18 | policy | Harness | Allowed tool effect |
| 19 | tool | Harness | Registered tool version |
| 20 | controller | Harness | Execution budgets |
| 21 | armor | Harness | Content screening fixture |
| 22 | tool | Skill Factory | Read handbook and SOP |
| 23 | kill | Harness | Kill switch |
| 24 | policy | Harness | Live policy revocation |
| 25 | validation | Skill Factory | Classify and group consecutive agent steps |
| 26 | kill | Harness | Kill switch |
| 27 | policy | Harness | Live policy revocation |
| 28 | controller | Harness | Execution budgets |
| 29 | armor | Harness | Content screening fixture |
| 30 | model | Skill Factory | Generate candidate task workflows, skills and tools |
| 31 | candidate | Skill Factory | Generate candidate artifact bundle |
| 32 | kill | Harness | Kill switch |
| 33 | policy | Harness | Live policy revocation |
| 34 | sandbox | Harness | Sandbox restriction |
| 35 | certification | Independent certification | Certify candidate |
| 36 | controller | Skill Factory | Synthetic contract and sandbox checks |
| 37 | kill | Harness | Kill switch |
| 38 | policy | Harness | Live policy revocation |
| 39 | hitl | Harness HITL connector | Independent reviewer approves candidate release |
| 40 | kill | Harness | Kill switch |
| 41 | policy | Harness | Live policy revocation |
| 42 | hitl | Harness | Independent decision |
| 43 | hitl | Independent reviewer | Independent reviewer approves candidate release · approve |
| 44 | kill | Harness | Kill switch |
| 45 | policy | Harness | Live policy revocation |
| 46 | controller | Skill Factory | Simulate publication of approved release |
| 47 | kill | Harness | Kill switch |
| 48 | policy | Harness | Live policy revocation |
| 49 | state | Harness | Stale attempt fencing |
| 50 | validation | Harness | Output validation |
| 51 | audit | Harness | Evidence completeness |
| 52 | registry | Release authority | Publish approved synthetic release |
| 53 | outcome | Harness | Return typed outcome |

## 9. Local workflow

1. Edit `manifest.yaml`.
2. Open the simulator → **Projects → Onboard project**, upload the manifest, review validation and harness fit.
3. Run scenarios in **Simulator**; download the refreshed artifact pack.
4. CI: `node tools/export-pack.js projects/<file>.yaml out/` regenerates these documents and the draw.io file.

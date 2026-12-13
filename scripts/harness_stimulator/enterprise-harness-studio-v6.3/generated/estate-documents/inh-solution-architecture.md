# Estate Document Services — Solution Architecture

| | |
|---|---|
| Project | **Estate Document Services** (`INH`) |
| Owner | Estate Document Services team |
| Domain | Retail banking · Estates |
| Data classification | Confidential (synthetic data only) |
| Release | INH-R1 · v1.0.0 · SIMULATION_ONLY |
| Harness | Enterprise Agent Harness v5.2.0 |
| Generated | 2026-12-13 |

## 1. Summary

Verify executor authority and prepare an approved contract copy. No account actions.

The project runs **on** the shared harness and does not modify it. It contributes 1 workload(s), 3 tool contract(s), 1 capability(ies) and 1 workflow(s). Harness fit: **required roles, paths and gate checks passed**. Simulation: **25 of 25 generated scenarios pass their asserted outcome**, 0 are observe-only (rule variants or faults not on the executed path).

## 2. Scope

**Business capabilities**

| Capability | Entry workflow | Inputs |
|---|---|---|
| Executor document request (`claim`) | claim_flow | estate_ref:string* |

**Out of scope / guardrails**

- Tools are limited to **READ** and **DRAFT** effects. No write, payment, account or customer-status changes are performed by the agents.
- Final business decisions stay with people through approval gates (1 human step(s)).
- Synthetic data only in this release state (SIMULATION_ONLY).

## 3. Architecture on the harness

Green nodes are contributed by this project; everything else is the shared harness (only components this project uses are shown).

```mermaid
flowchart TB
  subgraph L_business["Business & channel plane"]
    channels["Business Channels"]
  end
  subgraph L_edge["Ingress & platform plane"]
    apigee["API Gateway (Apigee)"]
  end
  subgraph L_core["Harness execution pipeline"]
    intake["1. Request Intake / Validate"]
    intent["2. Intent & Capability / Process Discovery"]
    resolver["3. Deployment Unit Resolver"]
    runlock["4. Run Lock · approved release"]
    pattern["5. Pattern Engine & Capability Scope"]
    composition["6. Agent Composition"]
    controller["7. Execution Controller (ADK Runner)"]
    validation["8. Output Validation & Evidence Generation"]
    outcome["9. Validated Outcome"]
  end
  subgraph L_shared["Shared runtime services"]
    state["Durable Execution Ledger"]
    hitl["HITL & External Task Connector"]
  end
  subgraph L_execution["Inline enforcement"]
    policy["Policy Enforcement & Access Control"]
    armor["Model Armor Screening"]
    tool["Trusted Tool Gateway (MCP / API / A2A)"]
  end
  subgraph L_workloads["Project workload plane · Consumer team"]
    duslot["Deployment Unit Slots"]
    agent_estate(["DU-07 · Estate Document Runtime"])
  end
  subgraph L_governance["Registries, policy & persistence"]
    audit["Audit & Lineage Store (WORM)"]
    guard["Guardrails, Kill Switch & Revocation List"]
  end
  subgraph L_systems["Enterprise systems plane"]
    extslot["Enterprise System Connectors"]
    sys_45_73_74_61_74_65_20_52_65_67_69_73_74_72_79[("Estate Registry")]
    sys_43_65_72_74_69_66_69_63_61_74_65_20_43_68_65_63_6b_65_72[("Certificate Checker")]
    sys_44_6f_63_75_6d_65_6e_74_20_52_65_70_6f_73_69_74_6f_72_79[("Document Repository")]
  end
  apigee ==>|"authenticated"| intake
  intake ==> intent
  intent ==> resolver
  pattern ==> composition
  composition ==> controller
  controller ==>|"run workload"| duslot
  controller ==>|"authorize"| policy
  policy ==>|"allowed call"| tool
  tool ==>|"registered contract"| extslot
  tool -.->|"screen output"| armor
  controller ==>|"validate"| validation
  validation ==>|"evidence"| outcome
  controller -.->|"approval"| hitl
  controller -->|"checkpoint"| state
  guard -.->|"kill switch"| controller
  resolver ==>|"bind approved release"| runlock
  runlock ==>|"pinned configuration"| pattern
  validation -->|"decision evidence"| audit
  duslot -.->|hosts| agent_estate
  extslot -.->|binds| sys_45_73_74_61_74_65_20_52_65_67_69_73_74_72_79
  extslot -.->|binds| sys_43_65_72_74_69_66_69_63_61_74_65_20_43_68_65_63_6b_65_72
  extslot -.->|binds| sys_44_6f_63_75_6d_65_6e_74_20_52_65_70_6f_73_69_74_6f_72_79
  classDef project fill:#2E8B57,color:#fff,stroke:#1E6B42
  class agent_estate,sys_45_73_74_61_74_65_20_52_65_67_69_73_74_72_79,sys_43_65_72_74_69_66_69_63_61_74_65_20_43_68_65_63_6b_65_72,sys_44_6f_63_75_6d_65_6e_74_20_52_65_70_6f_73_69_74_6f_72_79 project
```

## 4. Harness components used

| Role | Why this project needs it | Harness component(s) | Key controls |
|---|---|---|---|
| intake | Every request passes the core pipeline | Request Intake / Validate | Reject malformed, unauthorized or duplicate requests. |
| intent | Every request passes the core pipeline | Intent & Capability / Process Discovery | Do not invent process IDs; enforce domain authorization. |
| resolver | Every request passes the core pipeline | Deployment Unit Resolver | Only published, authorized deployments; no arbitrary endpoints. |
| runlock | Every request passes the core pipeline | Run Lock · approved release | Immutable config, not a mutable execution lease. Reauthorize every call and resume. |
| pattern | Every request passes the core pipeline | Pattern Engine & Capability Scope | The agent cannot call anything outside the scope; mandatory checks and hand-offs cannot be skipped; loop budgets apply. |
| composition | Every request passes the core pipeline | Agent Composition | Resolve only pinned artifacts; minimum necessary customer data. |
| controller | Every request passes the core pipeline | Execution Controller (ADK Runner) | Time, retry, token and action budgets; external process ownership stays with Workflow Engine. |
| outcome | Every request passes the core pipeline | Validated Outcome | Draft only; no automatic letter dispatch. |
| state | Every request passes the core pipeline | Durable Execution Ledger | No exactly-once claim across systems; stable keys, bounded retry and stale-worker rejection. |
| validation | Every request passes the core pipeline | Output Validation & Evidence Generation | No unverified completion claims; evidence store retention and integrity controls. |
| policy | Every request passes the core pipeline | Policy Enforcement & Access Control | Fail closed; deny or request human approval for disallowed actions. |
| kill | Every request passes the core pipeline | Guardrails, Kill Switch & Revocation List | Fail closed; allow authorized emergency stop by scope. |
| audit | Every request passes the core pipeline | Audit & Lineage Store (WORM) | Independent write/read roles; no raw PII or secrets; immutability subject to storage and retention configuration. |
| duslot | Hosts 1 project workload(s) | Deployment Unit Slots | Build-time and runtime privileges stay separated; each domain has its own permissions and release controls. |
| tool | Calls 3 registered tool(s) | Trusted Tool Gateway (MCP / API / A2A) | Default deny, approved endpoints only, scoped credentials, effect ledger and revocation check. |
| extslot | Reaches 3 system(s) of record | Enterprise System Connectors | Contract pinning, scoped identity, quotas, data minimisation and circuit breakers. |
| armor | Tool output is screened | Model Armor Screening | INSPECT_AND_BLOCK in production. Fail closed if unreachable. Compile step rejects a template looser than the enterprise floor; Sensitive Data Protection comes from the template, not the floor. |
| hitl | Human approval gates | HITL & External Task Connector | Approval not inferred from LLM; signed callbacks and deduplication. |

## 5. Workloads (deployment units)

| DU | Agent | Pattern | Responsibility | Workflows |
|---|---|---|---|---|
| DU-07 | Estate Document Runtime | deterministic | Verify executor and assemble authorized documents | Executor verification and document preparation |

## 6. Integration catalogue

| System of record | Owner | Interface | Tools | Effects | Notes |
|---|---|---|---|---|---|
| Estate Registry | Estates operations | REST (read-only) | estate | READ | Estate records and appointed executors. |
| Certificate Checker | Legal operations | REST (read-only) | certificate | READ | Validates estate certificates and authority scope. |
| Document Repository | Document management | REST (read-only) | document | READ | Authorized estate documents. |

All calls go through the harness Trusted Tool Gateway with scoped, short-lived credentials; no direct connections.

## 7. Business workflows

**Runtime sequence · Executor document request** (happy path)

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

### Executor verification and document preparation

Owner: **Estate Document Runtime**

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

## 8. Security, risk and controls

| Control | Harness component | What is enforced |
|---|---|---|
| Typed request validation | Request Intake / Validate | Synthetic typed request validation evaluation |
| Identity and entitlement | Request Intake / Validate | Synthetic identity and entitlement evaluation |
| Tenant/domain isolation | Policy Enforcement & Access Control | Synthetic tenant/domain isolation evaluation |
| Approved residency | Policy Enforcement & Access Control | Synthetic approved residency evaluation |
| Release binding | Run Lock · approved release | Synthetic release binding evaluation |
| Kill switch | Guardrails, Kill Switch & Revocation List | Synthetic kill switch evaluation |
| Live policy revocation | Policy Enforcement & Access Control | Synthetic live policy revocation evaluation |
| Allowed tool effect | Policy Enforcement & Access Control | Synthetic allowed tool effect evaluation |
| Registered tool version | Trusted Tool Gateway (MCP / API / A2A) | Synthetic registered tool version evaluation |
| Content screening fixture | Model Armor Screening | Synthetic content screening fixture evaluation |
| Independent decision | HITL & External Task Connector | Synthetic independent decision evaluation |
| Execution budgets | Execution Controller (ADK Runner) | Synthetic execution budgets evaluation |
| Sandbox restriction | Sandbox Controller | Synthetic sandbox restriction evaluation |
| Stale attempt fencing | Durable Execution Ledger | Synthetic stale attempt fencing evaluation |
| Output validation | Output Validation & Evidence Generation | Synthetic output validation evaluation |
| Evidence completeness | Audit & Lineage Store (WORM) | Synthetic evidence completeness evaluation |

## 9. Non-functional requirements

| Attribute | Target |
|---|---|
| availability | 99.5% |
| latency p95 | < 20 s per task |
| rto | 8 h |
| rpo | 1 h |
| retention | Evidence 10 years |

## 10. Architecture decisions to confirm

| # | Decision | Status |
|---|---|---|
| AD-1 | Project uses the shared harness without modification; extension only via DU slots and system connectors | Proposed |
| AD-2 | Tool effects limited to READ/DRAFT; business writes stay in the system owner / BPM | Proposed |
| AD-3 | Orchestration pattern: deterministic | Proposed |
| AD-4 | Human approval required before any outward-facing action | Proposed |
| AD-5 | Evidence retained in the harness audit store (Evidence 10 years) | Proposed |

## 11. Simulation evidence

| Capability | Scenario | Expected | Observed | Verdict |
|---|---|---|---|---|
| claim | Happy path · approve decisions | SUCCEEDED | SUCCEEDED | pass |
| claim | Missing Estate reference | DENIED | DENIED | pass |
| claim | Rule fails · Executor verified? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | Rule fails · Certificate valid? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | Rule fails · Authority in scope? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | Rule fails · Recipient verified? | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| claim | Unavailable · Look up estate and executor | FAILED | FAILED | pass |
| claim | Unavailable · Verify estate certificate | FAILED | FAILED | pass |
| claim | Unavailable · Retrieve authorized document | FAILED | FAILED | pass |
| claim | Reject first human decision | not SUCCEEDED | REROUTE | pass |
| claim | Duplicate delivery · replay | SUCCEEDED | SUCCEEDED | pass |
| claim | Identity rejected | DENIED | DENIED | pass |
| claim | Entitlement denied | DENIED | DENIED | pass |
| claim | Tenant isolation | DENIED | DENIED | pass |
| claim | Residency mismatch | DENIED | DENIED | pass |
| claim | Kill switch | DENIED | DENIED | pass |
| claim | Revoked permission | DENIED | DENIED | pass |
| claim | Stale attempt | DENIED | DENIED | pass |
| claim | Invalid outcome | DENIED | DENIED | pass |
| claim | Incomplete evidence | DENIED | DENIED | pass |
| claim | Unapproved tool version | DENIED | DENIED | pass |
| claim | Unsafe tool content | DENIED | DENIED | pass |
| claim | Live policy revocation | DENIED | DENIED | pass |
| claim | Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| claim | Same reviewer and initiator | DENIED | DENIED | pass |

_Simulation is synthetic and deterministic; it demonstrates control flow, not production readiness._

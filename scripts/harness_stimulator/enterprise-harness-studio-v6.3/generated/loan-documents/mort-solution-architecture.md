# Loan Document Services — Solution Architecture

| | |
|---|---|
| Project | **Loan Document Services** (`MORT`) |
| Owner | Loan Document Services team |
| Domain | Retail banking · Loan documents |
| Data classification | Confidential (synthetic data only) |
| Release | MORT-R1 · v1.0.0 · SIMULATION_ONLY |
| Harness | Enterprise Agent Harness v5.2.0 |
| Generated | 2026-12-13 |

## 1. Summary

Duplicate loan contract copy (process PX001) and governed skill generation from the process handbook. Synthetic reference project.

The project runs **on** the shared harness and does not modify it. It contributes 2 workload(s), 4 tool contract(s), 2 capability(ies) and 5 workflow(s). Harness fit: **required roles, paths and gate checks passed**. Simulation: **48 of 48 generated scenarios pass their asserted outcome**, 0 are observe-only (rule variants or faults not on the executed path).

## 2. Scope

**Business capabilities**

| Capability | Entry workflow | Inputs |
|---|---|---|
| Generate skills and workflows (`build`) | factory_flow | source_ref:string* |
| Duplicate loan contract (`copy`) | case_flow | customer_ref:string* |

**Out of scope / guardrails**

- Tools are limited to **READ** and **DRAFT** effects. No write, payment, account or customer-status changes are performed by the agents.
- Final business decisions stay with people through approval gates (3 human step(s)).
- Synthetic data only in this release state (SIMULATION_ONLY).

## 3. Architecture on the harness

Green nodes are contributed by this project; everything else is the shared harness (only components this project uses are shown).

```mermaid
flowchart TB
  subgraph L_business["Business & channel plane"]
    channels["Business Channels"]
    workflowengine["Business Process Engine (BPM)"]
  end
  subgraph L_integration["Event & integration plane"]
    requestedge["Task Topic"]
    taskresolver["External Task Resolver"]
    callbackedge["Workflow Bridge · typed outcome"]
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
    model["Model Gateway"]
    state["Durable Execution Ledger"]
    hitl["HITL & External Task Connector"]
  end
  subgraph L_execution["Inline enforcement"]
    policy["Policy Enforcement & Access Control"]
    armor["Model Armor Screening"]
    tool["Trusted Tool Gateway (MCP / API / A2A)"]
    sandboxctl["Sandbox Controller"]
  end
  subgraph L_workloads["Project workload plane · Consumer team"]
    duslot["Deployment Unit Slots"]
    agent_factory(["DU-01 · Skill Factory"])
    agent_runtime(["DU-02 · Loan Document Runtime"])
  end
  subgraph L_control["Platform control plane"]
    candidate["Candidate Artifacts"]
    certification["Certification & Approval"]
    approved["Approved Artifact Registry"]
  end
  subgraph L_governance["Registries, policy & persistence"]
    audit["Audit & Lineage Store (WORM)"]
    guard["Guardrails, Kill Switch & Revocation List"]
  end
  subgraph L_systems["Enterprise systems plane"]
    extslot["Enterprise System Connectors"]
    sys_53_6f_75_72_63_65_20_52_65_70_6f_73_69_74_6f_72_79[("Source Repository")]
    sys_43_75_73_74_6f_6d_65_72_20_52_65_67_69_73_74_72_79[("Customer Registry")]
    sys_44_6f_63_75_6d_65_6e_74_20_52_65_70_6f_73_69_74_6f_72_79[("Document Repository")]
    sys_43_61_73_65_20_4d_61_6e_61_67_65_6d_65_6e_74[("Case Management")]
    sys_44_6f_63_75_6d_65_6e_74_20_41_72_63_68_69_76_65[("Document Archive")]
    sys_44_65_6c_69_76_65_72_79_20_53_65_72_76_69_63_65[("Delivery Service")]
  end
  channels ==>|"business request"| workflowengine
  workflowengine -.->|"publish task"| requestedge
  requestedge -.->|"fetch & lock"| taskresolver
  taskresolver ==>|"invoke harness"| apigee
  apigee ==>|"authenticated"| intake
  intake ==> intent
  intent ==> resolver
  pattern ==> composition
  composition ==> controller
  outcome ==>|"typed result"| callbackedge
  controller ==>|"run workload"| duslot
  controller ==>|"authorize"| policy
  policy ==>|"allowed call"| tool
  policy ==>|"allowed inference"| model
  tool ==>|"registered contract"| extslot
  tool -.->|"screen output"| armor
  model -.->|"screen I/O"| armor
  controller -.->|"untrusted code"| sandboxctl
  controller ==>|"validate"| validation
  validation ==>|"evidence"| outcome
  controller -.->|"approval"| hitl
  hitl -.->|"human task"| workflowengine
  controller -->|"checkpoint"| state
  guard -.->|"kill switch"| controller
  candidate -->|"submit"| certification
  certification -->|"publish"| approved
  resolver ==>|"bind approved release"| runlock
  runlock ==>|"pinned configuration"| pattern
  callbackedge ==>|"typed task result"| taskresolver
  taskresolver -.->|"complete / fail with lease"| workflowengine
  runlock -->|"approved release lookup"| approved
  validation -->|"decision evidence"| audit
  duslot -.->|hosts| agent_factory
  duslot -.->|hosts| agent_runtime
  extslot -.->|binds| sys_53_6f_75_72_63_65_20_52_65_70_6f_73_69_74_6f_72_79
  extslot -.->|binds| sys_43_75_73_74_6f_6d_65_72_20_52_65_67_69_73_74_72_79
  extslot -.->|binds| sys_44_6f_63_75_6d_65_6e_74_20_52_65_70_6f_73_69_74_6f_72_79
  extslot -.->|binds| sys_43_61_73_65_20_4d_61_6e_61_67_65_6d_65_6e_74
  extslot -.->|binds| sys_44_6f_63_75_6d_65_6e_74_20_41_72_63_68_69_76_65
  extslot -.->|binds| sys_44_65_6c_69_76_65_72_79_20_53_65_72_76_69_63_65
  classDef project fill:#2E8B57,color:#fff,stroke:#1E6B42
  class agent_factory,agent_runtime,sys_53_6f_75_72_63_65_20_52_65_70_6f_73_69_74_6f_72_79,sys_43_75_73_74_6f_6d_65_72_20_52_65_67_69_73_74_72_79,sys_44_6f_63_75_6d_65_6e_74_20_52_65_70_6f_73_69_74_6f_72_79,sys_43_61_73_65_20_4d_61_6e_61_67_65_6d_65_6e_74,sys_44_6f_63_75_6d_65_6e_74_20_41_72_63_68_69_76_65,sys_44_65_6c_69_76_65_72_79_20_53_65_72_76_69_63_65 project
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
| duslot | Hosts 2 project workload(s) | Deployment Unit Slots | Build-time and runtime privileges stay separated; each domain has its own permissions and release controls. |
| tool | Calls 4 registered tool(s) | Trusted Tool Gateway (MCP / API / A2A) | Default deny, approved endpoints only, scoped credentials, effect ledger and revocation check. |
| extslot | Reaches 6 system(s) of record | Enterprise System Connectors | Contract pinning, scoped identity, quotas, data minimisation and circuit breakers. |
| armor | Tool output is screened | Model Armor Screening | INSPECT_AND_BLOCK in production. Fail closed if unreachable. Compile step rejects a template looser than the enterprise floor; Sensitive Data Protection comes from the template, not the floor. |
| model | Model-drafted steps | Model Gateway | No unapproved model or region; redact sensitive traces. |
| hitl | Human approval gates | HITL & External Task Connector | Approval not inferred from LLM; signed callbacks and deduplication. |
| taskresolver | Delegated tasks | External Task Resolver | Own workload identity; may fetch only subscribed topics; never decides business transitions; completion is idempotent. |
| workflowengine | Business process owns the case | Business Process Engine (BPM) | Single authoritative parent process; deduplicate callbacks. |
| bridge | Translate delegated task outcome | Workflow Bridge · typed outcome | No customer data in callback unless explicitly permitted. |
| candidate | Governed artifact lifecycle | Candidate Artifacts | Not discoverable by production runtime. |
| certification | Governed artifact lifecycle | Certification & Approval | Separation of duties: generator cannot approve its own release. |
| registry | Governed artifact lifecycle | Approved Artifact Registry | Immutable content hashes; reject PENDING or RETIRED releases. |
| sandbox | Governed artifact lifecycle | Sandbox Controller | Deny network and production credentials by default; separate build/runtime identities, resource limits, approved images and artifact-only transfer. |

## 5. Workloads (deployment units)

| DU | Agent | Pattern | Responsibility | Workflows |
|---|---|---|---|---|
| DU-01 | Skill Factory | hybrid | Generate candidate artifacts from handbook and SOP | Artifact generation |
| DU-02 | Loan Document Runtime | hybrid | Execute approved document and drafting tasks | Task A · Assemble documents, Task A2 · Draft and validate, Task B · Draft case summary |

## 6. Integration catalogue

| System of record | Owner | Interface | Tools | Effects | Notes |
|---|---|---|---|---|---|
| Source Repository | Process excellence | Git / GCS | handbook | READ | Process handbook and SOP sources used by the Skill Factory. |
| Customer Registry | Customer data platform | REST (read-only) | customer | READ | Look up customer and associated loan contracts. Verify case entitlement; mask identifiers in logs. |
| Document Repository | Document management | REST (read-only) | documents | READ | Retrieve indexed loan documents for the contract. |
| Case Management | Operations CRM | REST (draft only) | summary | DRAFT | CRM case notes; the harness only drafts, the case worker commits. |
| Document Archive | Records management | REST (read-only) | — | — | Archive metadata or fallback document candidates (not used in the synthetic happy path). |
| Delivery Service | Output management | Owned by BPM | — | — | Downstream dispatch owned by the business process engine, never called by the harness. |

All calls go through the harness Trusted Tool Gateway with scoped, short-lived credentials; no direct connections.

## 7. Business workflows

**Runtime sequence · Generate skills and workflows** (happy path)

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

**Runtime sequence · Duplicate loan contract** (happy path)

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

### Artifact generation

Owner: **Skill Factory**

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

### Business process · duplicate contract

Owner: **Business Process Engine (BPM)**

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

### Task A · Assemble documents

Owner: **Loan Document Runtime**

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

### Task A2 · Draft and validate

Owner: **Loan Document Runtime**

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

### Task B · Draft case summary

Owner: **Loan Document Runtime**

```mermaid
flowchart TD
  summary["Draft CRM summary · Case Management"]
  done(["Succeeded · SUCCEEDED"])
  summary --> done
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
| availability | 99.9% business hours |
| latency p95 | < 30 s per task (excluding human waits) |
| rto | 4 h |
| rpo | 15 min |
| retention | Evidence 7 years (WORM) |

## 10. Architecture decisions to confirm

| # | Decision | Status |
|---|---|---|
| AD-1 | Project uses the shared harness without modification; extension only via DU slots and system connectors | Proposed |
| AD-2 | Tool effects limited to READ/DRAFT; business writes stay in the system owner / BPM | Proposed |
| AD-3 | Orchestration pattern: hybrid | Proposed |
| AD-4 | Human approval required before any outward-facing action | Proposed |
| AD-5 | Evidence retained in the harness audit store (Evidence 7 years (WORM)) | Proposed |

## 11. Simulation evidence

| Capability | Scenario | Expected | Observed | Verdict |
|---|---|---|---|---|
| build | Happy path · approve decisions | SUCCEEDED | SUCCEEDED | pass |
| build | Missing Source reference | DENIED | DENIED | pass |
| build | Rule fails · Classify and group consecutive agent steps | NEEDS_HUMAN | NEEDS_HUMAN | pass |
| build | Unavailable · Read handbook and SOP | FAILED | FAILED | pass |
| build | Unavailable · Generate candidate task workflows, skills and tools | FAILED | FAILED | pass |
| build | Reject first human decision | not SUCCEEDED | NEEDS_HUMAN | pass |
| build | Duplicate delivery · replay | SUCCEEDED | SUCCEEDED | pass |
| build | Identity rejected | DENIED | DENIED | pass |
| build | Entitlement denied | DENIED | DENIED | pass |
| build | Tenant isolation | DENIED | DENIED | pass |
| build | Residency mismatch | DENIED | DENIED | pass |
| build | Kill switch | DENIED | DENIED | pass |
| build | Revoked permission | DENIED | DENIED | pass |
| build | Stale attempt | DENIED | DENIED | pass |
| build | Invalid outcome | DENIED | DENIED | pass |
| build | Incomplete evidence | DENIED | DENIED | pass |
| build | Unapproved tool version | DENIED | DENIED | pass |
| build | Unsafe tool content | DENIED | DENIED | pass |
| build | Live policy revocation | DENIED | DENIED | pass |
| build | Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| build | Same reviewer and initiator | DENIED | DENIED | pass |
| build | Certification failed | DENIED | DENIED | pass |
| build | Sandbox denied | DENIED | DENIED | pass |
| copy | Happy path · approve decisions | SUCCEEDED | SUCCEEDED | pass |
| copy | Missing Customer reference | DENIED | DENIED | pass |
| copy | Rule fails · Customer verified? | DENIED | DENIED | pass |
| copy | Rule fails · Document set complete? | SUCCEEDED | SUCCEEDED | pass |
| copy | Rule fails · Document set complete? | SUCCEEDED | SUCCEEDED | pass |
| copy | Unavailable · Find customer and contract | FAILED | FAILED | pass |
| copy | Unavailable · Retrieve document set | FAILED | FAILED | pass |
| copy | Unavailable · Generate synthetic cover letter | FAILED | FAILED | pass |
| copy | Unavailable · Draft CRM summary | FAILED | FAILED | pass |
| copy | Reject first human decision | not SUCCEEDED | REROUTE | pass |
| copy | Duplicate delivery · replay | SUCCEEDED | SUCCEEDED | pass |
| copy | Identity rejected | DENIED | DENIED | pass |
| copy | Entitlement denied | DENIED | DENIED | pass |
| copy | Tenant isolation | DENIED | DENIED | pass |
| copy | Residency mismatch | DENIED | DENIED | pass |
| copy | Kill switch | DENIED | DENIED | pass |
| copy | Revoked permission | DENIED | DENIED | pass |
| copy | Stale attempt | DENIED | DENIED | pass |
| copy | Invalid outcome | DENIED | DENIED | pass |
| copy | Incomplete evidence | DENIED | DENIED | pass |
| copy | Unapproved tool version | DENIED | DENIED | pass |
| copy | Unsafe tool content | DENIED | DENIED | pass |
| copy | Live policy revocation | DENIED | DENIED | pass |
| copy | Crash and checkpoint restore | SUCCEEDED | SUCCEEDED | pass |
| copy | Same reviewer and initiator | DENIED | DENIED | pass |

_Simulation is synthetic and deterministic; it demonstrates control flow, not production readiness._

# Enterprise Agent Harness — Architecture Reference

> Version **5.2.0** · generated 2026-12-13 by the Enterprise Agent Harness simulator.
> Project-neutral reference architecture for governed agentic workloads. Projects plug in through extension points; they never change the harness.

## 1. Principles

- The harness is **project-neutral**. Projects never change it; they bind through extension points (roles `duslot` and `extslot`).
- Every model, tool and code action passes **policy decision → screening → validation** before it produces a typed outcome.
- The business process engine owns the case; the harness owns only the delegated task and returns evidence.
- Build-time (artifact generation) and runtime privileges are separated; only certified artifacts are executable.

## 2. Layered view

```mermaid
flowchart TB
  subgraph L_business["Business & channel plane"]
    channels["Business Channels"]
    a2a["External Agents (A2A)"]
    workflowengine["Business Process Engine (BPM)"]
  end
  subgraph L_integration["Event & integration plane"]
    requestedge["Task Topic"]
    taskresolver["External Task Resolver"]
    callbackedge["Workflow Bridge · typed outcome"]
  end
  subgraph L_edge["Ingress & platform plane"]
    apigee["API Gateway (Apigee)"]
    iam["IAM / Workload & On-behalf-of Identity"]
    credbroker["Credential Broker"]
    entroot["Enterprise Policy Root (L1)"]
    tenant["Tenant / Domain Config (L2)"]
    cloudrun["Runtime Hosting (Cloud Run)"]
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
    context["Context Window Manager"]
    model["Model Gateway"]
    memory["Session & Governed Memory"]
    state["Durable Execution Ledger"]
    hitl["HITL & External Task Connector"]
    artifacts["Workspace & Artifact Service"]
    events["Session Log & Event Stream"]
    ontology["Ontology & Semantic API"]
  end
  subgraph L_execution["Inline enforcement"]
    policy["Policy Enforcement & Access Control"]
    hooks["Hook Chain"]
    armor["Model Armor Screening"]
    tool["Trusted Tool Gateway (MCP / API / A2A)"]
    sandboxctl["Sandbox Controller"]
    sandbox["Isolated Ephemeral Sandbox"]
  end
  subgraph L_workloads["Project workload plane · Consumer team"]
    duslot["Deployment Unit Slots"]
  end
  subgraph L_control["Platform control plane"]
    candidate["Candidate Artifacts"]
    certification["Certification & Approval"]
    approved["Approved Artifact Registry"]
    evalh["Eval & Red-team Harness"]
  end
  subgraph L_governance["Registries, policy & persistence"]
    dureg["Deployment Unit Registry"]
    agentreg["Agent & Persona Registry"]
    graph["Process & Capability Graph"]
    skillreg["Skills / Workflow / Tool / Policy Registry"]
    plugins["Plugin & Extension Registry"]
    repo["Artifact Repository (Git / GCS)"]
    statestore["PostgreSQL State & Outbox"]
    audit["Audit & Lineage Store (WORM)"]
    obs["Observability & Evaluation"]
    guard["Guardrails, Kill Switch & Revocation List"]
  end
  subgraph L_systems["Enterprise systems plane"]
    extslot["Enterprise System Connectors"]
  end
  channels ==>|"business request"| workflowengine
  workflowengine -.->|"publish task"| requestedge
  requestedge -.->|"fetch & lock"| taskresolver
  taskresolver ==>|"invoke harness"| apigee
  a2a ==>|"A2A request"| apigee
  apigee ==>|"authenticated"| intake
  iam -.->|"workload identity"| apigee
  intake ==> intent
  intent ==> resolver
  pattern ==> composition
  composition ==> controller
  outcome ==>|"typed result"| callbackedge
  intent -->|"narrow search"| graph
  resolver -->|"lookup DU"| dureg
  composition -->|"persona"| agentreg
  composition -->|"skills/tools"| skillreg
  composition -->|"build context"| context
  controller ==>|"run workload"| duslot
  controller ==>|"authorize"| policy
  policy ==>|"allowed call"| tool
  policy ==>|"allowed inference"| model
  controller -.->|"lifecycle hooks"| hooks
  tool ==>|"registered contract"| extslot
  tool -.->|"scoped token"| credbroker
  tool -.->|"screen output"| armor
  model -.->|"screen I/O"| armor
  controller -.->|"untrusted code"| sandboxctl
  sandboxctl -.->|"provision"| sandbox
  controller ==>|"validate"| validation
  validation ==>|"evidence"| outcome
  controller -.->|"approval"| hitl
  hitl -.->|"human task"| workflowengine
  controller -->|"checkpoint"| state
  state -->|"persist"| statestore
  controller -->|"trace"| obs
  obs -->|"evidence"| audit
  events -->|"project"| audit
  guard -.->|"kill switch"| controller
  entroot -.->|"ceilings"| tenant
  tenant -.->|"domain rules"| policy
  repo -->|"source"| candidate
  candidate -->|"submit"| certification
  evalh -->|"eval gate"| certification
  certification -->|"publish"| approved
  approved -->|"register"| skillreg
  resolver ==>|"bind approved release"| runlock
  runlock ==>|"pinned configuration"| pattern
  callbackedge ==>|"typed task result"| taskresolver
  taskresolver -.->|"complete / fail with lease"| workflowengine
  runlock -->|"approved release lookup"| approved
  validation -->|"decision evidence"| audit
```

## 3. Zones and planes

Legend for the diagram above: thick arrows = request path, dotted arrows = control/approval or async events, thin arrows = data and lifecycle.

| Zone | Plane | Row | Purpose | Components |
|---|---|---|---|---|
| Enterprise edge | Business & channel plane — BUSINESS · process ownership | 1 | Where business work starts and ends. The process engine owns the case; the harness owns only the delegated task. | Business Channels, External Agents (A2A), Business Process Engine (BPM) |
| Enterprise edge | Event & integration plane — EVENTS · async task hand-off via topics | 1 | Asynchronous, at-least-once task hand-off between the process engine and the harness. | Task Topic, External Task Resolver, Workflow Bridge · typed outcome |
| Enterprise edge | Ingress & platform plane — INGRESS · gateway · identity · hosting | 2 | Gateway, workload identity, credentials, policy ceilings and hosting. No business routing decisions here. | API Gateway (Apigee), IAM / Workload & On-behalf-of Identity, Credential Broker, Enterprise Policy Root (L1), Tenant / Domain Config (L2), Runtime Hosting (Cloud Run) |
| COMMON HARNESS PLANE · Provider team | Harness execution pipeline — HARNESS RUNTIME · 9-stage request pipeline | 3 | The reusable request pipeline every project goes through, in order. | Request Intake / Validate, Intent & Capability / Process Discovery, Deployment Unit Resolver, Run Lock · approved release, Pattern Engine & Capability Scope, Agent Composition, Execution Controller (ADK Runner), Output Validation & Evidence Generation, Validated Outcome |
| COMMON HARNESS PLANE · Provider team | Shared runtime services — HARNESS RUNTIME · reused by every DU | 4 | Common services workloads use selectively. Shared code does not imply shared sensitive state. | Context Window Manager, Model Gateway, Session & Governed Memory, Durable Execution Ledger, HITL & External Task Connector, Workspace & Artifact Service, Session Log & Event Stream, Ontology & Semantic API |
| COMMON HARNESS PLANE · Provider team | Inline enforcement — HARNESS RUNTIME · policy · tools · sandbox · evidence | 4 | Every model, tool and code action is authorized, screened and validated here. | Policy Enforcement & Access Control, Hook Chain, Model Armor Screening, Trusted Tool Gateway (MCP / API / A2A), Sandbox Controller, Isolated Ephemeral Sandbox |
| Project workloads & shared lifecycle services | Project workload plane · Consumer team — AGENTS · deployment units plug in here | 5 | Extension point: project agents run as independently deployable, versioned workloads. | Deployment Unit Slots |
| Project workloads & shared lifecycle services | Platform control plane — LIFECYCLE · certify before use | 5 | Generated artifacts are staged, certified and published before any runtime can use them. | Candidate Artifacts, Certification & Approval, Approved Artifact Registry, Eval & Red-team Harness |
| Project workloads & shared lifecycle services | Registries, policy & persistence — GOVERNANCE · discovery · state · evidence | 6 | Policy hierarchy, registries, durable stores and evidence. | Deployment Unit Registry, Agent & Persona Registry, Process & Capability Graph, Skills / Workflow / Tool / Policy Registry, Plugin & Extension Registry, Artifact Repository (Git / GCS), PostgreSQL State & Outbox, Audit & Lineage Store (WORM), Observability & Evaluation, Guardrails, Kill Switch & Revocation List |
| Systems of record | Enterprise systems plane — OUTSIDE THE HARNESS · reached only via the Tool Gateway | 7 | Extension point: project systems of record are reached only through the trusted tool gateway. | Enterprise System Connectors |

## 4. Components

### Business & channel plane

#### Business Channels `channels`

- **Type:** Outside harness
- **Purpose:** Entry points for business requests and task events.
- **In short:** Portals · advisor UI
- **Deployed on:** Business applications
- **Responsibilities:** Accept authenticated requests from supported channels.
- **Controls:** Channel identity and request authorization.
- **Provides roles:** `channel`

<details><summary>Example interface</summary>

Input
```json
{
  "source": "business UI",
  "request_type": "task"
}
```

Output
```json
{
  "request_envelope": "normalized at intake"
}
```
</details>

#### External Agents (A2A) `a2a`

- **Type:** Outside harness
- **Purpose:** Optional entry for approved agent-to-agent requests.
- **In short:** Partner / internal agents
- **Category:** MULTI-AGENT (A2A)
- **Deployed on:** Partner network
- **Responsibilities:** Authenticate partner, validate agent contract, dispatch request. v1.6: mutual TLS, signed agent cards from the registry, signed messages with nonce and timestamp, delegated scope narrower than the caller.
- **Controls:** Partner allowlist; scoped delegation.

<details><summary>Example interface</summary>

Input
```json
{
  "agent_id": "partner-agent",
  "capability": "document_review"
}
```

Output
```json
{
  "task_ref": "A2A-001"
}
```
</details>

#### Business Process Engine (BPM) `workflowengine`

- **Type:** Outside harness
- **Purpose:** Owns the business case, process transitions and human business tasks. The harness never owns the parent case.
- **In short:** Case creation, task orchestration, human business steps
- **Deployed on:** BPM platform
- **Responsibilities:** Submit task, wait for result, validate callback and advance its own process.
- **Controls:** Single authoritative parent process; deduplicate callbacks.
- **Provides roles:** `workflowengine`

<details><summary>Example interface</summary>

Input
```json
{
  "case_id": "CASE-001",
  "task_id": "T-01"
}
```

Output
```json
{
  "case_status": "TASK_COMPLETED"
}
```
</details>

### Event & integration plane

#### Task Topic `requestedge`

- **Type:** Interface
- **Purpose:** Named topic on which Workflow Engine publishes external tasks. It decouples the business process from agent availability: the agent pulls work, Workflow Engine never calls the agent directly.
- **In short:** Named topic · at-least-once delivery
- **Deployed on:** BPM platform
- **Responsibilities:** Workflow Engine creates an external task bound to a topic; subscribed workers fetch-and-lock it. Delivery is at-least-once, so every consumer must be idempotent.
- **Controls:** Topic-level authorization: only registered workers may fetch; business key and task variables are minimized.
- **Artifact / contract:** `topic-registry.yaml`
- **Provides roles:** `tasktopic`

<details><summary>Example interface</summary>

Input
```json
{
  "topic": "domain.px-nnn.assemble-documents",
  "external_task_id": "ET-7781",
  "business_key": "CASE-001"
}
```

Output
```json
{
  "state": "AVAILABLE",
  "subscribers": [
    "ext-task-dispatcher"
  ]
}
```
</details>

#### External Task Resolver `taskresolver`

- **Type:** Harness service
- **Purpose:** Subscribes to Workflow Engine task topics, fetches and locks tasks, maps each topic to a harness task contract, and completes the task with the result.
- **In short:** Fetch & lock · map topic · complete
- **Deployed on:** Cloud Run · task-resolver
- **Responsibilities:** Long-poll fetch-and-lock → map topic to process / capability → call the harness through Apigee with idempotency key = external task ID → extend the lock while the agent runs → complete the task, or report failure / BPMN error.
- **Controls:** Own workload identity; may fetch only subscribed topics; never decides business transitions; completion is idempotent.
- **Artifact / contract:** `resolver-config.yaml (topic → capability map)`
- **Provides roles:** `taskresolver`

<details><summary>Example interface</summary>

Input
```json
{
  "worker_id": "ext-resolver-01",
  "topics": [
    "domain.px-nnn.*"
  ],
  "lock_duration_ms": 600000
}
```

Output
```json
{
  "external_task_id": "ET-7781",
  "locked": true
}
```
</details>

#### Workflow Bridge · typed outcome `callbackedge`

- **Type:** Interface
- **Purpose:** Translate canonical result to the external task contract. Task Resolver owns lease and completion; no direct business transition by the harness.
- **In short:** Completion → BPM external-task API
- **Deployed on:** Cloud Run · task-resolver
- **Responsibilities:** Map outcome and correlation to delegated task; return to Task Resolver.
- **Controls:** No customer data in callback unless explicitly permitted.
- **Provides roles:** `bridge`

<details><summary>Example interface</summary>

Input
```json
{
  "external_task_id": "ET-7781",
  "status": "COMPLETED"
}
```

Output
```json
{
  "acknowledged": true
}
```
</details>

### Ingress & platform plane

#### API Gateway (Apigee) `apigee`

- **Type:** Gateway · **Technology:** Apigee
- **Purpose:** Common gateway only; does not select the business agent or process.
- **In short:** AuthN · AuthZ · quotas — gateway only, no agent routing
- **Deployed on:** Apigee X
- **Responsibilities:** Authenticate, enforce quotas and forward to the common harness entry endpoint.
- **Controls:** Gateway authorization, rate limit, redacted logs.
- **Provides roles:** `gateway`

<details><summary>Example interface</summary>

Input
```json
{
  "authorization": "Bearer [redacted]",
  "path": "/harness/v1/tasks"
}
```

Output
```json
{
  "authenticated_request": true,
  "correlation_id": "TRACE-DEMO"
}
```
</details>

#### IAM / Workload & On-behalf-of Identity `iam`

- **Type:** Security / control
- **Purpose:** Separate workload identities (factory, runtime, release) plus the end user's on-behalf-of identity and entitlements.
- **In short:** Identity · SoD · workload identity
- **Category:** IDENTITY
- **Deployed on:** Cloud IAM
- **Responsibilities:** Effective permission = user entitlement ∩ persona tool slice ∩ DU policy.
- **Controls:** Segregation of duties; no embedded credentials.

<details><summary>Example interface</summary>

Input
```json
{
  "principal": "du02-runtime",
  "resource": "domain-documents"
}
```

Output
```json
{
  "allowed_scope": [
    "documents.read",
    "letter.draft"
  ],
  "on_behalf_of": "user:case-worker-17",
  "entitlements": {
    "booking_centre": [
      "IN"
    ]
  }
}
```
</details>

#### Credential Broker `credbroker`

- **Type:** Security / control
- **Purpose:** Mints short-lived, call-scoped tokens on behalf of the user; the agent, prompt and sandbox never hold credentials.
- **In short:** Short-lived scoped tokens
- **Category:** IDENTITY
- **Deployed on:** Cloud Run · credential-broker
- **Responsibilities:** Token exchange at the Tool Gateway; long-lived secrets stay in Secret Manager and rotate.
- **Controls:** Agent credentials treated like privileged access: least privilege, short TTL, full audit.
- **Artifact / contract:** `token audit records`

<details><summary>Example interface</summary>

Input
```json
{
  "tool": "customer.lookup@1"
}
```

Output
```json
{
  "token_ttl_s": 300,
  "visible_to_agent": false
}
```
</details>

#### Enterprise Policy Root (L1) `entroot`

- **Type:** Security / control
- **Purpose:** Ceilings for everything below: policy engine rules, model allowlist, Model Armor org floor, signed registry trust, revocation list.
- **In short:** Ceilings · model allowlist · org floor
- **Category:** POLICY ROOT
- **Deployed on:** Policy service
- **Responsibilities:** Authored by risk, security and architecture. Children may only tighten.
- **Controls:** Fails closed. Changes go through change control and are versioned.
- **Artifact / contract:** `enterprise-policy.yaml · org floor setting`

<details><summary>Example interface</summary>

Input
```json
{
  "scope": "enterprise",
  "version": "ent-2026.12"
}
```

Output
```json
{
  "max_cost_usd": 1,
  "side_effects": "draft_only",
  "model_armor_floor": "org-floor@3",
  "require_approval": false
}
```
</details>

#### Tenant / Domain Config (L2) `tenant`

- **Type:** Security / control
- **Purpose:** Business-line boundary: secrets, MCP connectors, cross-domain rules, data classes and residency, cost pool, Model Armor folder/project floor and templates.
- **In short:** Secrets · MCP · residency · cost pool
- **Category:** TENANT
- **Deployed on:** Policy service
- **Responsibilities:** Tightens L1 for one domain; secrets come from Secret Manager, never from prompts.
- **Controls:** Never relaxes an enterprise ceiling.
- **Artifact / contract:** `tenant.yaml`

<details><summary>Example interface</summary>

Input
```json
{
  "tenant": "tenant-domain"
}
```

Output
```json
{
  "residency": "approved-region",
  "cross_domain": "deny_by_default",
  "cost_pool": "PB-MORT",
  "model_armor_templates": [
    "ma-tpl-tenant-domain@v3"
  ]
}
```
</details>

#### Runtime Hosting (Cloud Run) `cloudrun`

- **Type:** Platform · **Technology:** Cloud Run
- **Purpose:** Approved hosting for the harness entry service and independently deployable workloads, in isolated landing zones.
- **In short:** Harness and DU services
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Deploy independently versioned services from a common harness codebase.
- **Controls:** Bank-approved runtime, private ingress and service identity.

<details><summary>Example interface</summary>

Input
```json
{
  "image_digest": "sha256:demo",
  "du": "DU-02"
}
```

Output
```json
{
  "service_revision": "domain-runtime-r1"
}
```
</details>

### Harness execution pipeline

#### Request Intake / Validate `intake`

- **Type:** Harness service
- **Purpose:** Normalize and validate incoming requests.
- **In short:** Normalize, enrich, security checks
- **Category:** INTERFACE
- **Deployed on:** Cloud Run · harness-runtime
- **Inline checks:** Schema & type validation; Idempotency key; Caller entitlement
- **Responsibilities:** Validate schema, identity, entitlement and idempotency key.
- **Controls:** Reject malformed, unauthorized or duplicate requests.
- **Artifact / contract:** `TaskSpec.json`
- **Provides roles:** `intake`

<details><summary>Example interface</summary>

Input
```json
{
  "source": "Workflow Engine",
  "case_id": "CASE-001",
  "task_id": "T-07",
  "customer_number": "000123"
}
```

Output
```json
{
  "request_id": "REQ-002",
  "correlation_id": "TRACE-DEMO",
  "validated": true
}
```
</details>

#### Intent & Capability / Process Discovery `intent`

- **Type:** Harness service
- **Purpose:** Resolve the requested capability or process, without needless LLM calls.
- **In short:** Exact lookup → retrieval → bounded LLM
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Known authorized process uses exact lookup. Unknown intent uses approved retrieval and optional LLM classification; ambiguous results require clarification.
- **Controls:** Do not invent process IDs; enforce domain authorization.
- **Artifact / contract:** `RouteDecision.json`
- **Provides roles:** `intent`

<details><summary>Example interface</summary>

Input
```json
{
  "intent": "Need duplicate contract copy",
  "process_id": "PX-NNN"
}
```

Output
```json
{
  "capability": "duplicate_contract_copy",
  "process_id": "PX-NNN",
  "match": "exact"
}
```
</details>

#### Deployment Unit Resolver `resolver`

- **Type:** Harness service
- **Purpose:** Bind the approved deployment and agent version to the resolved capability.
- **In short:** Select approved DU & pinned agent version
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Lookup deployment registry, verify state, select pinned revision and dispatch.
- **Controls:** Only published, authorized deployments; no arbitrary endpoints.
- **Artifact / contract:** `ExecutionLock.json`
- **Provides roles:** `resolver`

<details><summary>Example interface</summary>

Input
```json
{
  "capability": "duplicate_contract_copy",
  "process_id": "PX-NNN"
}
```

Output
```json
{
  "deployment_unit": "DU-02",
  "agent_version": "1.0.0",
  "release": "R1",
  "runtime": "ADK"
}
```
</details>

#### Run Lock · approved release `runlock`

- **Type:** Harness service
- **Purpose:** Immutable, compiled configuration for one run: effective policy, catalog digest, tool registry snapshot, hook chain, Model Armor template.
- **In short:** Compiled once · reused on resume
- **Category:** CONFIG
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Compile before privileged context; pin manifest digest, persona, pattern, skills, tools, policy, model, region and budgets. Resume reuses pin, but live revocation wins.
- **Controls:** Immutable config, not a mutable execution lease. Reauthorize every call and resume.
- **Artifact / contract:** `run-lock.yaml`
- **Provides roles:** `runlock`

<details><summary>Example interface</summary>

Input
```json
{
  "deployment_unit": "DU-02",
  "release": "R1",
  "catalog_digest": "registry/skills@sha256:4b9e…"
}
```

Output
```json
{
  "lock_id": "LOCK-002",
  "effective_policy": {
    "side_effects": "draft_only",
    "approval": "four_eyes"
  },
  "model_armor_template": "ma-tpl-tenant-domain@v3"
}
```
</details>

#### Pattern Engine & Capability Scope `pattern`

- **Type:** Harness service
- **Purpose:** Resolve the approved orchestration pattern: deterministic workflow, bounded agent loop, generator–critic, planner–executor or hybrid.
- **In short:** Chosen first · persona slots · capability scope narrows the search
- **Category:** ORCHESTRATION
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Mandatory workflow DAG fixes business gates; capability graph scopes optional agentic discovery. Pattern is selected from approved manifest before persona composition.
- **Controls:** The agent cannot call anything outside the scope; mandatory checks and hand-offs cannot be skipped; loop budgets apply.
- **Artifact / contract:** `workflow.yaml / compiled-graph.json`
- **Provides roles:** `pattern`

<details><summary>Example interface</summary>

Input
```json
{
  "pattern": "bounded_agent_loop",
  "process": "PX-NNN@1.0.0"
}
```

Output
```json
{
  "pattern": "hybrid",
  "mandatory_graph": "PX-NNN@2",
  "bounded_subgraph": "document_discovery",
  "required_checks": [
    "eligibility",
    "selection",
    "final_validation"
  ]
}
```
</details>

#### Agent Composition `composition`

- **Type:** Harness service
- **Purpose:** Fill the pattern's persona slots, load skills progressively and build authorized context.
- **In short:** Fills the pattern's persona slots · progressive skills · context
- **Category:** CONTEXT · SKILLS
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Agent Factory loads definition, persona if configured, progressive skills and context.
- **Controls:** Resolve only pinned artifacts; minimum necessary customer data.
- **Artifact / contract:** `agent.yaml / SKILL.md / ContextPacket.json`
- **Provides roles:** `composition`

<details><summary>Example interface</summary>

Input
```json
{
  "du": "DU-02",
  "process": "PX-NNN",
  "release": "R1"
}
```

Output
```json
{
  "persona": "domain-ops (optional)",
  "skills": [
    "customer_lookup",
    "contract_retrieval",
    "letter_draft"
  ],
  "context_ref": "CTX-002"
}
```
</details>

#### Execution Controller (ADK Runner) `controller`

- **Type:** Harness service · **Technology:** Google ADK Runner
- **Purpose:** ADK Runner executes approved agent patterns and deterministic business nodes, not a second general-purpose orchestration engine.
- **In short:** Typed steps · ADK Runner · bounded loops
- **Category:** AGENT LOOP
- **Deployed on:** Cloud Run · harness-runtime
- **Inline checks:** Typed steps, bounded loops; Budgets: time · tokens · actions; Checkpoint & fence transitions
- **Responsibilities:** Dispatch typed workflow steps; enforce budgets and cancellation in gateway. Optional bounded reasoning only for permitted subgraphs. Checkpoint and fence transitions.
- **Controls:** Time, retry, token and action budgets; external process ownership stays with Workflow Engine.
- **Artifact / contract:** `execution-state.json`
- **Provides roles:** `controller`

<details><summary>Example interface</summary>

Input
```json
{
  "execution_lock": "LOCK-002",
  "scope_id": "PX-NNN-S1"
}
```

Output
```json
{
  "execution_id": "EX-002",
  "state": "RUNNING",
  "turn": 1
}
```
</details>

#### Output Validation & Evidence Generation `validation`

- **Type:** Harness service
- **Purpose:** Verify result against schema, business rules and policies; produce auditable evidence.
- **In short:** Result verification, policy checks, immutable evidence package
- **Category:** VERIFICATION
- **Deployed on:** Cloud Run · harness-runtime
- **Inline checks:** Schema & business rules; Policy re-check on result; Evidence package hashed
- **Responsibilities:** Validate output, record tool calls, artifact/model versions and policy decisions.
- **Controls:** No unverified completion claims; evidence store retention and integrity controls.
- **Artifact / contract:** `DecisionEvidencePackage.json`
- **Provides roles:** `validation`

<details><summary>Example interface</summary>

Input
```json
{
  "result": "candidate or domain draft",
  "trace_id": "TRACE-DEMO"
}
```

Output
```json
{
  "valid": true,
  "evidence_ref": "EV-DEMO",
  "checks": [
    "schema",
    "policy",
    "business_rules"
  ]
}
```
</details>

#### Validated Outcome `outcome`

- **Type:** Harness service
- **Purpose:** Produce a typed result only after validation.
- **In short:** Typed business result + evidence
- **Category:** INTERFACE
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Validate output and deliver approved result to caller.
- **Controls:** Draft only; no automatic letter dispatch.
- **Artifact / contract:** `TaskResult.json`
- **Provides roles:** `outcome`

<details><summary>Example interface</summary>

Input
```json
{
  "execution_id": "EX-002",
  "draft_ref": "draft://PX-NNN/001",
  "evidence_ref": "EV-002"
}
```

Output
```json
{
  "status": "SUCCEEDED",
  "result": "draft_ready"
}
```
</details>

### Shared runtime services

#### Context Window Manager `context`

- **Type:** Harness service
- **Purpose:** Build bounded, relevant model context with pinning and trimming.
- **In short:** Authorized after Run Lock
- **Category:** CONTEXT
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** After identity, scoped policy and immutable Run Lock, retrieve minimum authorized context; pin rules and evidence, offload large outputs; use token budgets.
- **Controls:** Data minimization, tenant isolation, residency; all external content untrusted.

<details><summary>Example interface</summary>

Input
```json
{
  "source_refs": [
    "policy",
    "handbook"
  ],
  "token_budget": 8000
}
```

Output
```json
{
  "context_ref": "CTX-001",
  "pinned": [
    "policy"
  ],
  "estimated_tokens": 2400
}
```
</details>

#### Model Gateway `model`

- **Type:** Gateway · **Technology:** Approved model profiles
- **Purpose:** Select approved model profile and enforce inference constraints.
- **In short:** Approved LLMs, budgets, fallback
- **Category:** LLM INTEGRATION
- **Deployed on:** Vertex AI endpoints
- **Responsibilities:** Pin model/profile, enforce budgets, approved fallback and logging policy. RC-09: structured output validated against a schema, one bounded repair, then fallback to an approved secondary model.
- **Controls:** No unapproved model or region; redact sensitive traces.
- **Provides roles:** `model`

<details><summary>Example interface</summary>

Input
```json
{
  "profile": "approved-gemini-profile",
  "context_ref": "CTX-001"
}
```

Output
```json
{
  "model_profile": "gemini-approved@1",
  "response_ref": "MODEL-001"
}
```
</details>

#### Session & Governed Memory `memory`

- **Type:** Harness service
- **Purpose:** Optional governed long-term memory, distinct from ADK session and business state.
- **In short:** Session, profile, long-term
- **Category:** MEMORY
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** RC-04: short-term session state plus long-term memory with a write policy (no client identifiers or opinions), scope per customer and domain, retention, and entitlement-filtered retrieval.
- **Controls:** No unapproved cross-customer or cross-tenant recall; consent/purpose, expiry and provenance.

<details><summary>Example interface</summary>

Input
```json
{
  "session": "S-002",
  "domain": "domain"
}
```

Output
```json
{
  "session_context": "authorized previous task context"
}
```
</details>

#### Durable Execution Ledger `state`

- **Type:** Harness service
- **Purpose:** Separate execution lease, checkpoints, effect idempotency and transactional outbox from ADK session events.
- **In short:** Lease · effect ledger · outbox
- **Category:** SESSION
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** PostgreSQL transaction with fencing epoch, unique tenant/task and effect keys. Reconcile unknown effects; use downstream idempotency or manual resolution.
- **Controls:** No exactly-once claim across systems; stable keys, bounded retry and stale-worker rejection.
- **Artifact / contract:** `execution_ledger / effect_ledger / outbox`
- **Provides roles:** `state`

<details><summary>Example interface</summary>

Input
```json
{
  "execution_id": "EX-002",
  "node": "retrieve",
  "event": "completed"
}
```

Output
```json
{
  "checkpoint": "CP-002",
  "resume_node": "select"
}
```
</details>

#### HITL & External Task Connector `hitl`

- **Type:** Harness service
- **Purpose:** Coordinate approvals, waits and Workflow Engine task callbacks.
- **In short:** Approvals, BPM callbacks
- **Category:** HUMAN-IN-LOOP
- **Deployed on:** Cloud Run · harness-runtime
- **Inline checks:** Four-eyes where required; Timeout & escalation; Decision is evidence
- **Responsibilities:** Persist wait state; authenticate external completion; resume matching task.
- **Controls:** Approval not inferred from LLM; signed callbacks and deduplication.
- **Provides roles:** `hitl`

<details><summary>Example interface</summary>

Input
```json
{
  "execution_id": "EX-002",
  "event": "task_complete",
  "task_id": "T-07"
}
```

Output
```json
{
  "callback_status": "ACK",
  "case_owner": "Workflow Engine"
}
```
</details>

#### Workspace & Artifact Service `artifacts`

- **Type:** Harness service
- **Purpose:** Run workspace for scratch files and offloaded tool output; artifacts referenced by URI + hash, never pasted into prompts.
- **In short:** Scratch · offloaded output · TTL
- **Category:** WORKSPACE
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** ADK ArtifactService. Large tool output is stored here and paged by range; scratch files expire with the run.
- **Controls:** TTL per run; evidence retained, scratch deleted; same access policy as the case.
- **Artifact / contract:** `artifact:// URIs`

<details><summary>Example interface</summary>

Input
```json
{
  "execution_id": "EX-250"
}
```

Output
```json
{
  "workspace": "ws://EX-250",
  "ttl": "P1D"
}
```
</details>

#### Session Log & Event Stream `events`

- **Type:** Registry / store
- **Purpose:** Persistent ADK session events and redacted live stream; not an external effect ledger or immutable audit store.
- **In short:** Typed events · stream · rewind
- **Category:** SESSION
- **Deployed on:** Cloud SQL (PostgreSQL)
- **Responsibilities:** Use persistent SessionService and EventActions state deltas. Restore authorized session and execution pointer; reconcile pending effects through the execution ledger.
- **Controls:** Scoped sessions, redacted stream, retention and separate protected audit projection.
- **Artifact / contract:** `event schema v1`

<details><summary>Example interface</summary>

Input
```json
{
  "execution_id": "EX-250"
}
```

Output
```json
{
  "stream": "sse://EX-250"
}
```
</details>

#### Ontology & Semantic API `ontology`

- **Type:** Harness service
- **Purpose:** Federated business meaning over structured and unstructured sources, with policy per entity and attribute.
- **In short:** Federated meaning · attribute policy
- **Category:** KNOWLEDGE
- **Deployed on:** Semantic API service
- **Responsibilities:** Resolve business terms to source fields across domains; apply entity and attribute policy before returning values. Reached through MCP like any other tool.
- **Controls:** Deny by default across domains; attribute-level masking; no raw source credentials exposed to agents.
- **Artifact / contract:** `ontology.yaml · semantic.yaml`

<details><summary>Example interface</summary>

Input
```json
{
  "query": "Customer{contract_ref, booking_centre, net_worth}",
  "on_behalf_of": "user:case-worker-17"
}
```

Output
```json
{
  "entity": "Customer",
  "returned": [
    "contract_ref",
    "booking_centre"
  ],
  "withheld": [
    "net_worth"
  ],
  "policy": "attribute-level"
}
```
</details>

### Inline enforcement

#### Policy Enforcement & Access Control `policy`

- **Type:** Security / control
- **Purpose:** Authorize model, tool, data and execution actions independent of LLM reasoning.
- **In short:** Decides every model, tool and code action
- **Category:** SAFETY · PERMISSIONS
- **Deployed on:** Cloud Run · harness-runtime
- **Inline checks:** User entitlement ∩ persona slice; Data-class & model routing; Revocation list · kill switch; Execution limits
- **Responsibilities:** Apply tool allowlists, PII rules, residency, kill switches and execution budgets. Checks the on-behalf-of user entitlement, the persona tool slice and the revocation list on every action.
- **Controls:** Fail closed; deny or request human approval for disallowed actions.
- **Artifact / contract:** `PolicyDecision.json`
- **Provides roles:** `policy`

<details><summary>Example interface</summary>

Input
```json
{
  "principal": "du02-runtime",
  "action": "documents.read",
  "data_class": "restricted"
}
```

Output
```json
{
  "decision": "ALLOW",
  "scope": "READ",
  "policy_version": "bank-policy@1"
}
```
</details>

#### Hook Chain `hooks`

- **Type:** Harness service
- **Purpose:** before_run · before_agent · before_model · before_tool · after_tool · after_model · after_agent · after_run.
- **In short:** before_run … after_run · plugins + callbacks
- **Category:** HOOKS
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Enterprise and tenant checks register as ADK Runner plugins and run first for every agent; DU and persona checks are agent callbacks.
- **Controls:** A child cannot remove an inherited hook (ordered append).
- **Artifact / contract:** `hooks in run-lock.yaml`

<details><summary>Example interface</summary>

Input
```json
{
  "lock_id": "LOCK-002"
}
```

Output
```json
{
  "plugins": [
    "ent.residency",
    "ent.revocation",
    "ma.prompt",
    "ma.tool_output",
    "ma.response",
    "audit"
  ],
  "callbacks": [
    "du.idempotency",
    "persona.tool_slice",
    "user.entitlement",
    "du.output_contract"
  ]
}
```
</details>

#### Model Armor Screening `armor`

- **Type:** Security / control · **Technology:** Model Armor
- **Purpose:** Screen prompts, retrieved documents, tool and MCP output, and model responses for prompt injection, jailbreak, sensitive data and malicious URLs.
- **In short:** Prompt · document · tool · response screening
- **Category:** GUARDRAILS
- **Deployed on:** Model Armor
- **Responsibilities:** Called from the hook chain: before_model (sanitizeUserPrompt), after_tool (tool / MCP / document output), after_model (sanitizeModelResponse), after_agent (final output). Template bound per DU in the run lock; org floor settings set the minimum.
- **Controls:** INSPECT_AND_BLOCK in production. Fail closed if unreachable. Compile step rejects a template looser than the enterprise floor; Sensitive Data Protection comes from the template, not the floor.
- **Artifact / contract:** `ModelArmorTemplate · FloorSetting · ScreeningFinding.json`
- **Provides roles:** `armor`

<details><summary>Example interface</summary>

Input
```json
{
  "hook": "before_model",
  "template": "ma-tpl-tenant-domain@v3",
  "text_ref": "PROMPT-001"
}
```

Output
```json
{
  "match": "NO_MATCH",
  "filters": [
    "prompt_injection",
    "jailbreak",
    "sdp",
    "malicious_uri",
    "rai"
  ],
  "action": "ALLOW"
}
```
</details>

#### Trusted Tool Gateway (MCP / API / A2A) `tool`

- **Type:** Gateway · **Technology:** MCP / REST / A2A
- **Purpose:** Invoke approved enterprise tools and connectors.
- **In short:** MCP · API · A2A — READ / DRAFT / WRITE / SEND enforced
- **Category:** TOOLS · MCP
- **Deployed on:** Cloud Run · harness-runtime
- **Inline checks:** Single-use authorization per call; Argument digest & effect check; Scoped short-lived credential; Output screened before use
- **Responsibilities:** Enforce a single-use authorization bound to call ID, argument digest, effect, identity, lease epoch and manifest; validate result and screen untrusted output before use.
- **Controls:** Default deny, approved endpoints only, scoped credentials, effect ledger and revocation check.
- **Artifact / contract:** `ToolManifest.json / tool-call-evidence.json`
- **Provides roles:** `tool`

<details><summary>Example interface</summary>

Input
```json
{
  "tool": "contract.search",
  "customer_ref": "C-000123",
  "effect": "READ"
}
```

Output
```json
{
  "tool_result_ref": "TOOL-002",
  "status": "OK"
}
```
</details>

#### Sandbox Controller `sandboxctl`

- **Type:** Harness service
- **Purpose:** Provision and dispose an isolated execution environment for untrusted code.
- **In short:** Ephemeral · no network · CPU & time limits
- **Category:** SAFETY · ISOLATION
- **Deployed on:** Cloud Run · harness-runtime
- **Responsibilities:** Create sandbox with bounded resources, temporary file mounts and restricted network; destroy after execution.
- **Controls:** Deny network and production credentials by default; separate build/runtime identities, resource limits, approved images and artifact-only transfer.
- **Artifact / contract:** `SandboxJob.json`
- **Provides roles:** `sandbox`

<details><summary>Example interface</summary>

Input
```json
{
  "job": "validate_generated_workflow",
  "cpu_limit": 1,
  "timeout_seconds": 30,
  "network": "deny"
}
```

Output
```json
{
  "sandbox_id": "SBX-001",
  "status": "READY"
}
```
</details>

#### Isolated Ephemeral Sandbox `sandbox`

- **Type:** Platform
- **Purpose:** Run generated code or tests in isolation; not mandatory for trusted API calls.
- **In short:** Generated code & tests · bank-approved isolation
- **Category:** SAFETY · ISOLATION
- **Deployed on:** Isolated sandbox project
- **Responsibilities:** Execute test harness with read-only fixtures and capture bounded outputs.
- **Controls:** Bank-approved isolation required; Cloud Run sandbox feature status must be verified separately.
- **Artifact / contract:** `test-results.json`

<details><summary>Example interface</summary>

Input
```json
{
  "sandbox_id": "SBX-001",
  "code_ref": "candidate-tests.py",
  "fixtures": "synthetic-only"
}
```

Output
```json
{
  "exit_code": 0,
  "tests_passed": 8,
  "sandbox_destroyed": true
}
```
</details>

### Project workload plane · Consumer team

#### Deployment Unit Slots `duslot`

- **Type:** Extension point
- **Purpose:** Extension point where each onboarded project registers its agents as independently deployable, versioned workloads (DU-01..DU-N).
- **In short:** DU-01 … DU-N · one versioned workload per agent
- **Deployed on:** Cloud Run · per-DU services
- **Responsibilities:** Common harness code, per-workload identity, configuration, evaluation and release lifecycle.
- **Controls:** Build-time and runtime privileges stay separated; each domain has its own permissions and release controls.
- **Artifact / contract:** `agent.yaml / deployment-unit manifest`
- **Provides roles:** `duslot`

<details><summary>Example interface</summary>

Input
```json
{
  "du": "DU-NN",
  "release": "x.y.z"
}
```

Output
```json
{
  "workload": "pinned and resolvable"
}
```
</details>

### Platform control plane

#### Candidate Artifacts `candidate`

- **Type:** Registry / store
- **Purpose:** Stage generated outputs before certification.
- **In short:** Skills, workflow, tools, tests
- **Deployed on:** Cloud Storage + Git
- **Responsibilities:** Persist candidate bundle with source lineage and content hashes.
- **Controls:** Not discoverable by production runtime.
- **Artifact / contract:** `candidate-manifest.json`
- **Provides roles:** `candidate`

<details><summary>Example interface</summary>

Input
```json
{
  "bundle": "CAND-PX-NNN-001",
  "source_hash": "sha256:demo"
}
```

Output
```json
{
  "state": "PENDING",
  "artifact_refs": [
    "skill.yaml",
    "workflow.yaml",
    "tools.yaml",
    "tests.json"
  ]
}
```
</details>

#### Certification & Approval `certification`

- **Type:** Harness service
- **Purpose:** Independent release gate for candidate artifacts.
- **In short:** SME review · risk · four-eyes · tests
- **Deployed on:** Registry service
- **Responsibilities:** Validate schemas, security, dependencies and regression tests; obtain appropriate approvals.
- **Controls:** Separation of duties: generator cannot approve its own release.
- **Artifact / contract:** `certification-report.json / approval-record.json`
- **Provides roles:** `certification`

<details><summary>Example interface</summary>

Input
```json
{
  "candidate": "CAND-PX-NNN-001",
  "test_result": "PASS"
}
```

Output
```json
{
  "approval": "APPROVED",
  "release_authority": "simulated independent reviewer"
}
```
</details>

#### Approved Artifact Registry `approved`

- **Type:** Registry / store
- **Purpose:** Expose only certified, published and version-pinned artifacts.
- **In short:** Versioned · PUBLISHED
- **Deployed on:** Registry service
- **Responsibilities:** Publish manifest and dependency graph atomically; resolve approved releases.
- **Controls:** Immutable content hashes; reject PENDING or RETIRED releases.
- **Artifact / contract:** `release-manifest.json`
- **Provides roles:** `registry`

<details><summary>Example interface</summary>

Input
```json
{
  "approval": "APPROVED",
  "bundle": "CAND-PX-NNN-001"
}
```

Output
```json
{
  "process": "PX-NNN@1.0.0",
  "release": "R1",
  "state": "PUBLISHED"
}
```
</details>

#### Eval & Red-team Harness `evalh`

- **Type:** Harness service
- **Purpose:** Golden sets per DU, online sampling of live runs, canary gates and red-team suites.
- **In short:** Golden · online · canary · red-team
- **Category:** EVALS
- **Deployed on:** Batch evaluation jobs
- **Responsibilities:** Offline: golden cases + thresholds before traffic. Online: score a sample of live runs; roll back on regression. Red-team: any successful attack blocks release.
- **Controls:** Release service owns promotion; evals run in sandboxes with synthetic data.
- **Artifact / contract:** `golden.jsonl · redteam-bank@4`

<details><summary>Example interface</summary>

Input
```json
{
  "release": "DU-02@R3"
}
```

Output
```json
{
  "gate": "PASS"
}
```
</details>

### Registries, policy & persistence

#### Deployment Unit Registry `dureg`

- **Type:** Registry / store
- **Purpose:** Versioned workload manifests; logical deployment units distinct from physical Cloud Run services and revisions.
- **In short:** DU, agent, version, config
- **Deployed on:** Registry service
- **Responsibilities:** Find published revision and configuration, including identity and runtime.
- **Controls:** Only approved deployment references.

<details><summary>Example interface</summary>

Input
```json
{
  "capability": "duplicate_contract_copy"
}
```

Output
```json
{
  "du": "DU-02",
  "agent": "domain-runtime@1.0.0",
  "endpoint_ref": "approved-internal"
}
```
</details>

#### Agent & Persona Registry `agentreg`

- **Type:** Registry / store
- **Purpose:** Store approved definitions, instructions and optional personas.
- **In short:** Agents, personas, instructions
- **Category:** EXTENSIBILITY
- **Deployed on:** Registry service
- **Responsibilities:** Load approved definition and optional persona; verify version.
- **Controls:** Do not allow persona to override policy.

<details><summary>Example interface</summary>

Input
```json
{
  "agent": "domain-runtime@1.0.0"
}
```

Output
```json
{
  "persona_ref": "domain-ops@1",
  "pattern": "bounded_agent_loop"
}
```
</details>

#### Process & Capability Graph `graph`

- **Type:** Registry / store
- **Purpose:** Link processes, skills, tools, policies and evidence. At runtime it narrows the search space for intent and for the candidate skills and tools.
- **In short:** Process → skill → tool → policy
- **Deployed on:** Registry service
- **Responsibilities:** Resolve the dependency graph under the published release; return the candidate set for an intent (search narrowing, not an execution order).
- **Controls:** No unpublished dependencies.

<details><summary>Example interface</summary>

Input
```json
{
  "process_id": "PX-NNN"
}
```

Output
```json
{
  "process_version": "1.0.0",
  "dependencies": [
    "skill:contract_retrieval@1",
    "tool:contract.search@1",
    "policy:domain@1"
  ]
}
```
</details>

#### Skills / Workflow / Tool / Policy Registry `skillreg`

- **Type:** Registry / store
- **Purpose:** Discover versioned, approved runtime artifacts.
- **In short:** Versioned approved artifacts
- **Category:** EXTENSIBILITY
- **Deployed on:** Registry service
- **Responsibilities:** Resolve manifest and verify content hashes before use.
- **Controls:** Only published version-pinned assets.

<details><summary>Example interface</summary>

Input
```json
{
  "release": "R1",
  "process_id": "PX-NNN"
}
```

Output
```json
{
  "workflow": "PX-NNN@1.0.0",
  "skills": [
    "contract_retrieval@1",
    "letter_draft@1"
  ],
  "tools": [
    "contract.search@1"
  ]
}
```
</details>

#### Plugin & Extension Registry `plugins`

- **Type:** Registry / store
- **Purpose:** Four extension types, each signed, owned and risk-classed: skills (instructions), tools (functions), connectors (MCP / A2A servers) and harness plugins (cross-cutting code on hooks).
- **In short:** Skills · tools · MCP · harness plugins
- **Category:** PLUGINS
- **Deployed on:** Registry service
- **Responsibilities:** Harness plugins are ADK Runner plugins: they declare the hooks they use and what they may change, and load in a fixed order. Enterprise plugins (L1) cannot be removed or reordered by a DU.
- **Controls:** Signed bundle, declared hooks and permissions, tests and independent approval before registration.
- **Artifact / contract:** `plugin.yaml · signature · SBOM`

<details><summary>Example interface</summary>

Input
```json
{
  "plugin": "pii-redaction@2.0.0"
}
```

Output
```json
{
  "types": [
    "skill",
    "tool",
    "connector",
    "harness_plugin"
  ],
  "signature": "VALID"
}
```
</details>

#### Artifact Repository (Git / GCS) `repo`

- **Type:** Registry / store · **Technology:** Git / GCS
- **Purpose:** Store source, candidate and approved versioned files.
- **In short:** Files & releases
- **Deployed on:** Cloud Storage + Git
- **Responsibilities:** Fetch pinned artifact bytes or stage candidate files by namespace.
- **Controls:** Immutable releases; candidate write access separate from approved write access.

<details><summary>Example interface</summary>

Input
```json
{
  "artifact_ref": "PX-NNN@1.0.0/workflow.yaml"
}
```

Output
```json
{
  "content_hash": "sha256:demo",
  "location": "artifact://approved/PX-NNN/R1"
}
```
</details>

#### PostgreSQL State & Outbox `statestore`

- **Type:** Registry / store · **Technology:** PostgreSQL
- **Purpose:** Persist ADK sessions separately from execution, effect and outbox ledgers.
- **In short:** Sessions + execution ledgers
- **Category:** SESSION
- **Deployed on:** Cloud SQL (PostgreSQL)
- **Responsibilities:** Use managed database with HA, backup, tested restore; commit state and outbox in one transaction. Evidence projected separately.
- **Controls:** Regional controls, encryption, retention, least privilege and recovery tests.

<details><summary>Example interface</summary>

Input
```json
{
  "execution_id": "EX-002",
  "checkpoint": "CP-002"
}
```

Output
```json
{
  "persisted": true,
  "revision": 2
}
```
</details>

#### Audit & Lineage Store (WORM) `audit`

- **Type:** Registry / store
- **Purpose:** Protected append-only evidence projection, separate from operational ADK session/state.
- **In short:** Append-only · replayable
- **Category:** OBSERVABILITY
- **Deployed on:** BigQuery / WORM bucket
- **Responsibilities:** Record minimal metadata, hashes, policy decisions, artifacts and release lineage; reconcile projection and apply retention/legal hold.
- **Controls:** Independent write/read roles; no raw PII or secrets; immutability subject to storage and retention configuration.
- **Artifact / contract:** `AuditRecord.json`
- **Provides roles:** `audit`

<details><summary>Example interface</summary>

Input
```json
{
  "lock_id": "LOCK-002",
  "step": "draft",
  "input_sha256": "9a3f…"
}
```

Output
```json
{
  "audit_ref": "AUD-002",
  "retained": true,
  "replayable": true
}
```
</details>

#### Observability & Evaluation `obs`

- **Type:** Harness service
- **Purpose:** Trace execution and evaluate quality, cost and performance.
- **In short:** Traces, evals, cost
- **Category:** OBSERVABILITY
- **Deployed on:** Cloud Trace · Monitoring
- **Responsibilities:** Link build/runtime evidence, record latency, token budget and evaluations.
- **Controls:** Redact sensitive payloads; restrict trace access.

<details><summary>Example interface</summary>

Input
```json
{
  "trace_id": "TRACE-DEMO",
  "span": "tool.invoke"
}
```

Output
```json
{
  "trace_ref": "trace://demo",
  "evaluation": "PASS"
}
```
</details>

#### Guardrails, Kill Switch & Revocation List `guard`

- **Type:** Security / control
- **Purpose:** Cross-cutting security controls and emergency stop.
- **In short:** PII, prompt guard, shutdown
- **Category:** SAFETY · LIMITS
- **Deployed on:** Policy service
- **Responsibilities:** Enforce rules at intake, model, tool, sandbox, output and resume. Revocation list blocks a revoked skill or tool version mid-run, even if the run lock pins it.
- **Controls:** Fail closed; allow authorized emergency stop by scope.
- **Provides roles:** `kill`

<details><summary>Example interface</summary>

Input
```json
{
  "scope": "DU-02",
  "action": "READ",
  "kill_switch": "OFF"
}
```

Output
```json
{
  "allowed": true
}
```
</details>

### Enterprise systems plane

#### Enterprise System Connectors `extslot`

- **Type:** Extension point
- **Purpose:** Extension point for systems of record that projects declare. Reached only through the trusted tool gateway with registered contracts.
- **In short:** Registered contracts · MCP / REST · per-system auth
- **Deployed on:** Enterprise network (via PSC / interconnect)
- **Responsibilities:** Invoke approved API/MCP contracts through the gateway; never direct connections.
- **Controls:** Contract pinning, scoped identity, quotas, data minimisation and circuit breakers.
- **Artifact / contract:** `ToolManifest.json`
- **Provides roles:** `extslot`

<details><summary>Example interface</summary>

Input
```json
{
  "tool": "registered tool id"
}
```

Output
```json
{
  "result": "typed, screened"
}
```
</details>

## 5. Connections

| From | To | Type | Meaning |
|---|---|---|---|
| Business Channels | Business Process Engine (BPM) | Request / response | business request |
| Business Process Engine (BPM) | Task Topic | Async event | publish task |
| Task Topic | External Task Resolver | Async event | fetch & lock |
| External Task Resolver | API Gateway (Apigee) | Request / response | invoke harness |
| External Agents (A2A) | API Gateway (Apigee) | Request / response | A2A request |
| API Gateway (Apigee) | Request Intake / Validate | Request / response | authenticated |
| IAM / Workload & On-behalf-of Identity | API Gateway (Apigee) | Control / policy / approval | workload identity |
| Request Intake / Validate | Intent & Capability / Process Discovery | Request / response |  |
| Intent & Capability / Process Discovery | Deployment Unit Resolver | Request / response |  |
| Pattern Engine & Capability Scope | Agent Composition | Request / response |  |
| Agent Composition | Execution Controller (ADK Runner) | Request / response |  |
| Validated Outcome | Workflow Bridge · typed outcome | Request / response | typed result |
| Intent & Capability / Process Discovery | Process & Capability Graph | Data / state / evidence | narrow search |
| Deployment Unit Resolver | Deployment Unit Registry | Data / state / evidence | lookup DU |
| Agent Composition | Agent & Persona Registry | Data / state / evidence | persona |
| Agent Composition | Skills / Workflow / Tool / Policy Registry | Data / state / evidence | skills/tools |
| Agent Composition | Context Window Manager | Data / state / evidence | build context |
| Execution Controller (ADK Runner) | Deployment Unit Slots | Request / response | run workload |
| Execution Controller (ADK Runner) | Policy Enforcement & Access Control | Request / response | authorize |
| Policy Enforcement & Access Control | Trusted Tool Gateway (MCP / API / A2A) | Request / response | allowed call |
| Policy Enforcement & Access Control | Model Gateway | Request / response | allowed inference |
| Execution Controller (ADK Runner) | Hook Chain | Control / policy / approval | lifecycle hooks |
| Trusted Tool Gateway (MCP / API / A2A) | Enterprise System Connectors | Request / response | registered contract |
| Trusted Tool Gateway (MCP / API / A2A) | Credential Broker | Control / policy / approval | scoped token |
| Trusted Tool Gateway (MCP / API / A2A) | Model Armor Screening | Control / policy / approval | screen output |
| Model Gateway | Model Armor Screening | Control / policy / approval | screen I/O |
| Execution Controller (ADK Runner) | Sandbox Controller | Control / policy / approval | untrusted code |
| Sandbox Controller | Isolated Ephemeral Sandbox | Control / policy / approval | provision |
| Execution Controller (ADK Runner) | Output Validation & Evidence Generation | Request / response | validate |
| Output Validation & Evidence Generation | Validated Outcome | Request / response | evidence |
| Execution Controller (ADK Runner) | HITL & External Task Connector | Control / policy / approval | approval |
| HITL & External Task Connector | Business Process Engine (BPM) | Control / policy / approval | human task |
| Execution Controller (ADK Runner) | Durable Execution Ledger | Data / state / evidence | checkpoint |
| Durable Execution Ledger | PostgreSQL State & Outbox | Data / state / evidence | persist |
| Execution Controller (ADK Runner) | Observability & Evaluation | Data / state / evidence | trace |
| Observability & Evaluation | Audit & Lineage Store (WORM) | Data / state / evidence | evidence |
| Session Log & Event Stream | Audit & Lineage Store (WORM) | Data / state / evidence | project |
| Guardrails, Kill Switch & Revocation List | Execution Controller (ADK Runner) | Control / policy / approval | kill switch |
| Enterprise Policy Root (L1) | Tenant / Domain Config (L2) | Control / policy / approval | ceilings |
| Tenant / Domain Config (L2) | Policy Enforcement & Access Control | Control / policy / approval | domain rules |
| Artifact Repository (Git / GCS) | Candidate Artifacts | Artifact lifecycle | source |
| Candidate Artifacts | Certification & Approval | Artifact lifecycle | submit |
| Eval & Red-team Harness | Certification & Approval | Artifact lifecycle | eval gate |
| Certification & Approval | Approved Artifact Registry | Artifact lifecycle | publish |
| Approved Artifact Registry | Skills / Workflow / Tool / Policy Registry | Artifact lifecycle | register |
| Deployment Unit Resolver | Run Lock · approved release | Request / response | bind approved release |
| Run Lock · approved release | Pattern Engine & Capability Scope | Request / response | pinned configuration |
| Workflow Bridge · typed outcome | External Task Resolver | Request / response | typed task result |
| External Task Resolver | Business Process Engine (BPM) | Async event | complete / fail with lease |
| Run Lock · approved release | Approved Artifact Registry | Data / state / evidence | approved release lookup |
| Output Validation & Evidence Generation | Audit & Lineage Store (WORM) | Data / state / evidence | decision evidence |

## 5a. Physical deployment (illustrative)

| Deployment target | Components |
|---|---|
| Business applications | Business Channels |
| Partner network | External Agents (A2A) |
| BPM platform | Business Process Engine (BPM), Task Topic |
| Cloud Run · task-resolver | External Task Resolver, Workflow Bridge · typed outcome |
| Apigee X | API Gateway (Apigee) |
| Cloud IAM | IAM / Workload & On-behalf-of Identity |
| Cloud Run · credential-broker | Credential Broker |
| Policy service | Enterprise Policy Root (L1), Tenant / Domain Config (L2), Guardrails, Kill Switch & Revocation List |
| Cloud Run · harness-runtime | Runtime Hosting (Cloud Run), Request Intake / Validate, Intent & Capability / Process Discovery, Deployment Unit Resolver, Run Lock · approved release, Pattern Engine & Capability Scope, Agent Composition, Execution Controller (ADK Runner), Output Validation & Evidence Generation, Validated Outcome, Context Window Manager, Session & Governed Memory, Durable Execution Ledger, HITL & External Task Connector, Workspace & Artifact Service, Policy Enforcement & Access Control, Hook Chain, Trusted Tool Gateway (MCP / API / A2A), Sandbox Controller |
| Vertex AI endpoints | Model Gateway |
| Cloud SQL (PostgreSQL) | Session Log & Event Stream, PostgreSQL State & Outbox |
| Semantic API service | Ontology & Semantic API |
| Model Armor | Model Armor Screening |
| Isolated sandbox project | Isolated Ephemeral Sandbox |
| Cloud Run · per-DU services | Deployment Unit Slots |
| Cloud Storage + Git | Candidate Artifacts, Artifact Repository (Git / GCS) |
| Registry service | Certification & Approval, Approved Artifact Registry, Deployment Unit Registry, Agent & Persona Registry, Process & Capability Graph, Skills / Workflow / Tool / Policy Registry, Plugin & Extension Registry |
| Batch evaluation jobs | Eval & Red-team Harness |
| BigQuery / WORM bucket | Audit & Lineage Store (WORM) |
| Cloud Trace · Monitoring | Observability & Evaluation |
| Enterprise network (via PSC / interconnect) | Enterprise System Connectors |

## 6. Role coverage (what the simulator and projects rely on)

| Role | Meaning | Provided by |
|---|---|---|
| intake | Request validation | Request Intake / Validate |
| intent | Capability resolution | Intent & Capability / Process Discovery |
| resolver | Workload resolution | Deployment Unit Resolver |
| runlock | Release pinning | Run Lock · approved release |
| pattern | Pattern selection | Pattern Engine & Capability Scope |
| composition | Agent composition | Agent Composition |
| controller | Execution control | Execution Controller (ADK Runner) |
| outcome | Typed outcome | Validated Outcome |
| state | Durable state & replay | Durable Execution Ledger |
| taskresolver | Task delegation | External Task Resolver |
| policy | Policy decision | Policy Enforcement & Access Control |
| armor | Content screening | Model Armor Screening |
| validation | Output validation | Output Validation & Evidence Generation |
| hitl | Human approval | HITL & External Task Connector |
| model | Model access | Model Gateway |
| workflowengine | Business process ownership | Business Process Engine (BPM) |
| tool | Tool invocation | Trusted Tool Gateway (MCP / API / A2A) |
| duslot | Project workload hosting | Deployment Unit Slots |
| extslot | System of record access | Enterprise System Connectors |
| bridge | Workflow task contract translation | Workflow Bridge · typed outcome |
| candidate | Candidate Artifacts | Candidate Artifacts |
| certification | Certification & Approval | Certification & Approval |
| registry | Approved Artifact Registry | Approved Artifact Registry |
| kill | Guardrails, Kill Switch & Revocation List | Guardrails, Kill Switch & Revocation List |
| sandbox | Sandbox Controller | Sandbox Controller |
| audit | Audit & Lineage Store (WORM) | Audit & Lineage Store (WORM) |
| channel | Business channel or caller that starts a case | Business Channels |
| tasktopic | External task topic between the process engine and the resolver | Task Topic |
| gateway | API gateway in front of harness ingress | API Gateway (Apigee) |

## 7. Changes against reference v5.2.0

No changes: this is the reference architecture.


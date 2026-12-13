# Enterprise Agent Harness — Architecture Reference

> Version **5.0.0** · generated 2026-12-13 by the Enterprise Agent Harness simulator.
> Project-neutral reference architecture for governed agentic workloads. Projects plug in through extension points; they never change the harness.

## 1. Principles

- The harness is **project-neutral**. Projects never change it; they bind through extension points (roles `duslot` and `extslot`).
- Every model, tool and code action passes **policy decision → screening → validation** before it produces a typed outcome.
- The business process engine owns the case; the harness owns only the delegated task and returns evidence.
- Build-time (artifact generation) and runtime privileges are separated; only certified artifacts are executable.

## 2. Layered view

```mermaid
flowchart TB
  subgraph L_entry["Channels & Business Process"]
    channels["Business Channels"]
    a2a["External Agents (A2A)"]
    workflowengine["Business Process Engine (BPM)"]
    requestedge["Task Topic"]
    taskresolver["External Task Resolver"]
    callbackedge["Outcome Callback"]
  end
  subgraph L_edge["Edge, Identity & Hosting"]
    apigee["API Gateway (Apigee)"]
    iam["IAM / Workload & On-behalf-of Identity"]
    credbroker["Credential Broker"]
    cloudrun["Runtime Hosting (Cloud Run)"]
  end
  subgraph L_core["Harness Core Pipeline"]
    intake["1. Request Intake / Validate"]
    intent["2. Intent & Capability / Process Discovery"]
    resolver["3. Deployment Unit Resolver"]
    pattern["4. Pattern Engine & Capability Scope"]
    composition["5. Agent Composition"]
    controller["6. Execution Controller (ADK Runner)"]
    outcome["7. Validated Outcome"]
  end
  subgraph L_workloads["Workload Slots & Artifact Lifecycle"]
    duslot["Deployment Unit Slots"]
    candidate["Candidate Artifacts"]
    certification["Certification & Approval"]
    approved["Approved Artifact Registry"]
  end
  subgraph L_execution["Execution Path & Controls"]
    policy["Policy Enforcement & Access Control"]
    hooks["Hook Chain"]
    armor["Model Armor Screening"]
    tool["Trusted Tool Gateway (MCP / API / A2A)"]
    sandboxctl["Sandbox Controller"]
    sandbox["Isolated Ephemeral Sandbox"]
    validation["Output Validation & Evidence Generation"]
  end
  subgraph L_shared["Shared Runtime Services"]
    context["Context Window Manager"]
    model["Model Gateway"]
    memory["Session & Governed Memory"]
    state["Durable Execution Ledger"]
    hitl["HITL & External Task Connector"]
    obs["Observability & Evaluation"]
    guard["Guardrails, Kill Switch & Revocation List"]
    evalh["Eval & Red-team Harness"]
    artifacts["Workspace & Artifact Service"]
    events["Session Log & Event Stream"]
    ontology["Ontology & Semantic API"]
    component1["New component"]
  end
  subgraph L_governance["Governance, Registries & Persistence"]
    entroot["Enterprise Policy Root (L1)"]
    tenant["Tenant / Domain Config (L2)"]
    runlock["Run Lock & Lineage"]
    dureg["Deployment Unit Registry"]
    agentreg["Agent & Persona Registry"]
    graph["Process & Capability Graph"]
    skillreg["Skills / Workflow / Tool / Policy Registry"]
    plugins["Plugin & Extension Registry"]
    repo["Artifact Repository (Git / GCS)"]
    statestore["PostgreSQL State & Outbox"]
    audit["Audit & Lineage Store (WORM)"]
  end
  subgraph L_systems["Enterprise Systems"]
    extslot["Enterprise System Connectors"]
  end
  channels -->|"business request"| workflowengine
  workflowengine -->|"publish task"| requestedge
  requestedge -->|"fetch & lock"| taskresolver
  taskresolver -->|"invoke harness"| apigee
  a2a -->|"A2A request"| apigee
  apigee -->|"authenticated"| intake
  iam -->|"workload identity"| apigee
  intake --> intent
  intent --> resolver
  resolver --> pattern
  pattern --> composition
  composition --> controller
  controller --> outcome
  outcome -->|"typed result"| callbackedge
  callbackedge -->|"complete task"| workflowengine
  intent -->|"narrow search"| graph
  resolver -->|"lookup DU"| dureg
  resolver -->|"pin release"| runlock
  composition -->|"persona"| agentreg
  composition -->|"skills/tools"| skillreg
  composition -->|"build context"| context
  controller -->|"run workload"| duslot
  controller -->|"authorize"| policy
  policy -->|"allowed call"| tool
  policy -->|"allowed inference"| model
  controller -->|"lifecycle hooks"| hooks
  tool -->|"registered contract"| extslot
  tool -->|"scoped token"| credbroker
  tool -->|"screen output"| armor
  model -->|"screen I/O"| armor
  controller -->|"untrusted code"| sandboxctl
  sandboxctl -->|"provision"| sandbox
  controller -->|"validate"| validation
  validation -->|"evidence"| outcome
  controller -->|"approval"| hitl
  hitl -->|"human task"| workflowengine
  controller -->|"checkpoint"| state
  state -->|"persist"| statestore
  controller -->|"trace"| obs
  obs -->|"evidence"| audit
  events -->|"project"| audit
  guard -->|"kill switch"| controller
  entroot -->|"ceilings"| tenant
  tenant -->|"domain rules"| policy
  repo -->|"source"| candidate
  candidate -->|"submit"| certification
  evalh -->|"eval gate"| certification
  certification -->|"publish"| approved
  approved -->|"register"| skillreg
```

## 3. Layers

| # | Layer | Purpose | Components |
|---|---|---|---|
| 1 | Channels & Business Process | Where work enters the harness and where outcomes return. The business process engine owns the case; the harness owns only the task. | Business Channels, External Agents (A2A), Business Process Engine (BPM), Task Topic, External Task Resolver, Outcome Callback |
| 2 | Edge, Identity & Hosting | Gateway, workload identity, credentials and hosting. No business routing decisions are made here. | API Gateway (Apigee), IAM / Workload & On-behalf-of Identity, Credential Broker, Runtime Hosting (Cloud Run) |
| 3 | Harness Core Pipeline | The reusable request pipeline every project goes through, in order. | 1. Request Intake / Validate, 2. Intent & Capability / Process Discovery, 3. Deployment Unit Resolver, 4. Pattern Engine & Capability Scope, 5. Agent Composition, 6. Execution Controller (ADK Runner), 7. Validated Outcome |
| 4 | Workload Slots & Artifact Lifecycle | Extension point: project agents plug in as deployment units. Generated artifacts are certified before use. | Deployment Unit Slots, Candidate Artifacts, Certification & Approval, Approved Artifact Registry |
| 5 | Execution Path & Controls | Every model, tool and code action is authorized, screened and validated here. | Policy Enforcement & Access Control, Hook Chain, Model Armor Screening, Trusted Tool Gateway (MCP / API / A2A), Sandbox Controller, Isolated Ephemeral Sandbox, Output Validation & Evidence Generation |
| 6 | Shared Runtime Services | Common services that workloads use selectively. Shared code does not imply shared sensitive state. | Context Window Manager, Model Gateway, Session & Governed Memory, Durable Execution Ledger, HITL & External Task Connector, Observability & Evaluation, Guardrails, Kill Switch & Revocation List, Eval & Red-team Harness, Workspace & Artifact Service, Session Log & Event Stream, Ontology & Semantic API, New component |
| 7 | Governance, Registries & Persistence | Policy hierarchy, registries, durable stores and evidence. | Enterprise Policy Root (L1), Tenant / Domain Config (L2), Run Lock & Lineage, Deployment Unit Registry, Agent & Persona Registry, Process & Capability Graph, Skills / Workflow / Tool / Policy Registry, Plugin & Extension Registry, Artifact Repository (Git / GCS), PostgreSQL State & Outbox, Audit & Lineage Store (WORM) |
| 8 | Enterprise Systems | Extension point: project systems of record are reached only through the trusted tool gateway. | Enterprise System Connectors |

## 4. Components

### Channels & Business Process

#### Business Channels `channels`

- **Type:** Outside harness
- **Purpose:** Entry points for business requests and task events.
- **Responsibilities:** Accept authenticated requests from supported channels.
- **Controls:** Channel identity and request authorization.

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

#### Task Topic `requestedge`

- **Type:** Interface
- **Purpose:** Named topic on which Workflow Engine publishes external tasks. It decouples the business process from agent availability: the agent pulls work, Workflow Engine never calls the agent directly.
- **Responsibilities:** Workflow Engine creates an external task bound to a topic; subscribed workers fetch-and-lock it. Delivery is at-least-once, so every consumer must be idempotent.
- **Controls:** Topic-level authorization: only registered workers may fetch; business key and task variables are minimized.
- **Artifact / contract:** `topic-registry.yaml`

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

#### Outcome Callback `callbackedge`

- **Type:** Interface
- **Purpose:** Return task completion, status and evidence references to Workflow Engine through the external-task API.
- **Responsibilities:** Send authenticated callback using the registered endpoint; retry safely.
- **Controls:** No customer data in callback unless explicitly permitted.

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

### Edge, Identity & Hosting

#### API Gateway (Apigee) `apigee`

- **Type:** Gateway · **Technology:** Apigee
- **Purpose:** Common gateway only; does not select the business agent or process.
- **Responsibilities:** Authenticate, enforce quotas and forward to the common harness entry endpoint.
- **Controls:** Gateway authorization, rate limit, redacted logs.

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

#### Runtime Hosting (Cloud Run) `cloudrun`

- **Type:** Platform · **Technology:** Cloud Run
- **Purpose:** Approved hosting for the harness entry service and independently deployable workloads, in isolated landing zones.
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

### Harness Core Pipeline

#### 1. Request Intake / Validate `intake`

- **Type:** Harness service
- **Purpose:** Normalize and validate incoming requests.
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

#### 2. Intent & Capability / Process Discovery `intent`

- **Type:** Harness service
- **Purpose:** Resolve the requested capability or process, without needless LLM calls.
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

#### 3. Deployment Unit Resolver `resolver`

- **Type:** Harness service
- **Purpose:** Bind the approved deployment and agent version to the resolved capability.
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

#### 4. Pattern Engine & Capability Scope `pattern`

- **Type:** Harness service
- **Purpose:** Resolve the approved orchestration pattern: deterministic workflow, bounded agent loop, generator–critic, planner–executor or hybrid.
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

#### 5. Agent Composition `composition`

- **Type:** Harness service
- **Purpose:** Fill the pattern's persona slots, load skills progressively and build authorized context.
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

#### 6. Execution Controller (ADK Runner) `controller`

- **Type:** Harness service · **Technology:** Google ADK Runner
- **Purpose:** ADK Runner executes approved agent patterns and deterministic business nodes, not a second general-purpose orchestration engine.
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

#### 7. Validated Outcome `outcome`

- **Type:** Harness service
- **Purpose:** Produce a typed result only after validation.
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

### Workload Slots & Artifact Lifecycle

#### Deployment Unit Slots `duslot`

- **Type:** Extension point
- **Purpose:** Extension point where each onboarded project registers its agents as independently deployable, versioned workloads (DU-01..DU-N).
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

#### Candidate Artifacts `candidate`

- **Type:** Registry / store
- **Purpose:** Stage generated outputs before certification.
- **Responsibilities:** Persist candidate bundle with source lineage and content hashes.
- **Controls:** Not discoverable by production runtime.
- **Artifact / contract:** `candidate-manifest.json`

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
- **Responsibilities:** Validate schemas, security, dependencies and regression tests; obtain appropriate approvals.
- **Controls:** Separation of duties: generator cannot approve its own release.
- **Artifact / contract:** `certification-report.json / approval-record.json`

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
- **Responsibilities:** Publish manifest and dependency graph atomically; resolve approved releases.
- **Controls:** Immutable content hashes; reject PENDING or RETIRED releases.
- **Artifact / contract:** `release-manifest.json`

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

### Execution Path & Controls

#### Policy Enforcement & Access Control `policy`

- **Type:** Security / control
- **Purpose:** Authorize model, tool, data and execution actions independent of LLM reasoning.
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
- **Responsibilities:** Create sandbox with bounded resources, temporary file mounts and restricted network; destroy after execution.
- **Controls:** Deny network and production credentials by default; separate build/runtime identities, resource limits, approved images and artifact-only transfer.
- **Artifact / contract:** `SandboxJob.json`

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

#### Output Validation & Evidence Generation `validation`

- **Type:** Harness service
- **Purpose:** Verify result against schema, business rules and policies; produce auditable evidence.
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

### Shared Runtime Services

#### Context Window Manager `context`

- **Type:** Harness service
- **Purpose:** Build bounded, relevant model context with pinning and trimming.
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

#### Observability & Evaluation `obs`

- **Type:** Harness service
- **Purpose:** Trace execution and evaluate quality, cost and performance.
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
- **Responsibilities:** Enforce rules at intake, model, tool, sandbox, output and resume. Revocation list blocks a revoked skill or tool version mid-run, even if the run lock pins it.
- **Controls:** Fail closed; allow authorized emergency stop by scope.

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

#### Eval & Red-team Harness `evalh`

- **Type:** Harness service
- **Purpose:** Golden sets per DU, online sampling of live runs, canary gates and red-team suites.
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

#### Workspace & Artifact Service `artifacts`

- **Type:** Harness service
- **Purpose:** Run workspace for scratch files and offloaded tool output; artifacts referenced by URI + hash, never pasted into prompts.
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

#### New component `component1`

- **Type:** Harness service
- **Purpose:** 

### Governance, Registries & Persistence

#### Enterprise Policy Root (L1) `entroot`

- **Type:** Security / control
- **Purpose:** Ceilings for everything below: policy engine rules, model allowlist, Model Armor org floor, signed registry trust, revocation list.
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

#### Run Lock & Lineage `runlock`

- **Type:** Harness service
- **Purpose:** Immutable, compiled configuration for one run: effective policy, catalog digest, tool registry snapshot, hook chain, Model Armor template.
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

#### Deployment Unit Registry `dureg`

- **Type:** Registry / store
- **Purpose:** Versioned workload manifests; logical deployment units distinct from physical Cloud Run services and revisions.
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
- **Responsibilities:** Record minimal metadata, hashes, policy decisions, artifacts and release lineage; reconcile projection and apply retention/legal hold.
- **Controls:** Independent write/read roles; no raw PII or secrets; immutability subject to storage and retention configuration.
- **Artifact / contract:** `AuditRecord.json`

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

### Enterprise Systems

#### Enterprise System Connectors `extslot`

- **Type:** Extension point
- **Purpose:** Extension point for systems of record that projects declare. Reached only through the trusted tool gateway with registered contracts.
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

| From | To | Meaning |
|---|---|---|
| Business Channels | Business Process Engine (BPM) | business request |
| Business Process Engine (BPM) | Task Topic | publish task |
| Task Topic | External Task Resolver | fetch & lock |
| External Task Resolver | API Gateway (Apigee) | invoke harness |
| External Agents (A2A) | API Gateway (Apigee) | A2A request |
| API Gateway (Apigee) | 1. Request Intake / Validate | authenticated |
| IAM / Workload & On-behalf-of Identity | API Gateway (Apigee) | workload identity |
| 1. Request Intake / Validate | 2. Intent & Capability / Process Discovery |  |
| 2. Intent & Capability / Process Discovery | 3. Deployment Unit Resolver |  |
| 3. Deployment Unit Resolver | 4. Pattern Engine & Capability Scope |  |
| 4. Pattern Engine & Capability Scope | 5. Agent Composition |  |
| 5. Agent Composition | 6. Execution Controller (ADK Runner) |  |
| 6. Execution Controller (ADK Runner) | 7. Validated Outcome |  |
| 7. Validated Outcome | Outcome Callback | typed result |
| Outcome Callback | Business Process Engine (BPM) | complete task |
| 2. Intent & Capability / Process Discovery | Process & Capability Graph | narrow search |
| 3. Deployment Unit Resolver | Deployment Unit Registry | lookup DU |
| 3. Deployment Unit Resolver | Run Lock & Lineage | pin release |
| 5. Agent Composition | Agent & Persona Registry | persona |
| 5. Agent Composition | Skills / Workflow / Tool / Policy Registry | skills/tools |
| 5. Agent Composition | Context Window Manager | build context |
| 6. Execution Controller (ADK Runner) | Deployment Unit Slots | run workload |
| 6. Execution Controller (ADK Runner) | Policy Enforcement & Access Control | authorize |
| Policy Enforcement & Access Control | Trusted Tool Gateway (MCP / API / A2A) | allowed call |
| Policy Enforcement & Access Control | Model Gateway | allowed inference |
| 6. Execution Controller (ADK Runner) | Hook Chain | lifecycle hooks |
| Trusted Tool Gateway (MCP / API / A2A) | Enterprise System Connectors | registered contract |
| Trusted Tool Gateway (MCP / API / A2A) | Credential Broker | scoped token |
| Trusted Tool Gateway (MCP / API / A2A) | Model Armor Screening | screen output |
| Model Gateway | Model Armor Screening | screen I/O |
| 6. Execution Controller (ADK Runner) | Sandbox Controller | untrusted code |
| Sandbox Controller | Isolated Ephemeral Sandbox | provision |
| 6. Execution Controller (ADK Runner) | Output Validation & Evidence Generation | validate |
| Output Validation & Evidence Generation | 7. Validated Outcome | evidence |
| 6. Execution Controller (ADK Runner) | HITL & External Task Connector | approval |
| HITL & External Task Connector | Business Process Engine (BPM) | human task |
| 6. Execution Controller (ADK Runner) | Durable Execution Ledger | checkpoint |
| Durable Execution Ledger | PostgreSQL State & Outbox | persist |
| 6. Execution Controller (ADK Runner) | Observability & Evaluation | trace |
| Observability & Evaluation | Audit & Lineage Store (WORM) | evidence |
| Session Log & Event Stream | Audit & Lineage Store (WORM) | project |
| Guardrails, Kill Switch & Revocation List | 6. Execution Controller (ADK Runner) | kill switch |
| Enterprise Policy Root (L1) | Tenant / Domain Config (L2) | ceilings |
| Tenant / Domain Config (L2) | Policy Enforcement & Access Control | domain rules |
| Artifact Repository (Git / GCS) | Candidate Artifacts | source |
| Candidate Artifacts | Certification & Approval | submit |
| Eval & Red-team Harness | Certification & Approval | eval gate |
| Certification & Approval | Approved Artifact Registry | publish |
| Approved Artifact Registry | Skills / Workflow / Tool / Policy Registry | register |

## 6. Role coverage (what the simulator and projects rely on)

| Role | Meaning | Provided by |
|---|---|---|
| intake | Request validation | 1. Request Intake / Validate |
| intent | Capability resolution | 2. Intent & Capability / Process Discovery |
| resolver | Workload resolution | 3. Deployment Unit Resolver |
| runlock | Release pinning | Run Lock & Lineage |
| pattern | Pattern selection | 4. Pattern Engine & Capability Scope |
| composition | Agent composition | 5. Agent Composition |
| controller | Execution control | 6. Execution Controller (ADK Runner) |
| outcome | Typed outcome | 7. Validated Outcome |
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

## 7. Changes against reference v5.0.0

| Change | Item | Name | Fields |
|---|---|---|---|
| added | component | New component |  |


# 6.3 release: clean architecture diagrams

**Problem.** In Harness architecture (all planes, logical view), connectors were drawn as fixed elbows straight from card to card. They ran through plane titles, along the canvas border, across other connectors, and in places formed rectangles around cards. Edge labels sat over cards and were cut off between pipeline steps. The result read as boxes drawn on top of each other.

**Fix**
- New **obstacle-aware orthogonal router** (A* on an 8 px grid with bend and congestion costs), the approach used by diagram tools such as draw.io and ELK. Cards are hard obstacles; plane and zone titles are strongly avoided. Ports are spread along card sides, and previously routed connectors make a channel more expensive, so lines take parallel lanes instead of stacking.
- **Wider channels** between cards (28 px) and between rows (26 px), so every connector has a corridor.
- **Edge labels** go only where they fit: centred above a horizontal segment or beside a vertical one, never over a card, title or another label. Labels that don't fit stay in the tooltip and inspector.
- **Layouts are cached** per architecture and project, so switching plane or view stays instant (9 view switches in about 1 s in Chrome). A new layout is computed only after a harness edit.
- The **draw.io export uses the same routes**: fixed exit/entry ports and the same waypoints, so the editable file matches the screen.
- Direct capability requests now enter through the **API gateway** (channel → Apigee → intake), like delegated tasks. Project focus includes the entry hops (Business Channels, API Gateway, and the Task Topic for process-owned projects).

**Result** (logical and physical, with and without each project overlay): 0 card overlaps, 0 connectors through cards, 0 unrouted connectors, 0 label collisions. New `tests/layout.test.js` locks this in.

# 6.2 release: works for any manifest shape, verified across every tab and combination

**Engine: call semantics by who calls whom**

| Caller → callee | Modelled as |
|---|---|
| Process (BPMN) → agent | External task on a topic → Task Resolver fetch and lock → API gateway → harness ingress → agent → typed outcome → bridge → complete/fail task |
| Process → process | BPMN call activity inside the process engine (no harness, no gateway) |
| Agent → agent | Sub-agent delegation inside the harness session (no external task, no new ingress; output validated on return) |
| Agent → process | Rejected at onboarding: an agent may not start or own a business process |

- Optional `topic` on a call step overrides the default `<project>.<workflow>` topic (validated).
- Verdicts for process-owned cases: when BPMN routes a denied or failed task to another path (e.g. manual handling), a control or fault scenario passes at the task boundary ("DENIED at task · handled by process"). If no task ever reached the harness, the verdict is "not reached".

**Simulator UI**
- The Workflow tab builds the parent chain from the recorded trace (process → agent → sub-agent), labelled with what each level is waiting on. Direct capabilities no longer show a false parent.
- Workflow diagrams merge parallel outcome edges into one labelled edge and keep labels from overlapping.
- The Export trace menu opens to the right, so it is never hidden under the side navigation when the toolbar wraps.

**Verification**
- `tests/fixtures/bpmn-variants.yaml` adds a new manifest shape: human first step, handled task failures, BPMN call activity, sub-agent delegation, topic override, no start inputs, and a direct capability. `tests/fixtures/agent-calls-bpmn.yaml` must be rejected.
- `tests/matrix.test.js` covers 3 projects × every capability × every scenario (112 runs, 4,248 events), 1,053 view × plane × layout combinations, 36 export files, every breakpoint, comparisons, OpenTelemetry export, and removal of every harness role (a gap denies with a clear reason; otherwise the run still renders).
- `tests/browser_matrix.py` (about 5 minutes) drives Chrome through every project × tab × view × plane × overlay, every scenario to completion, a step-through of every event, run-to, compare, all downloads and "Test all scenarios". Result: 1,156 checks, 0 issues, 0 JavaScript errors.

# 6.1 release: correct BPMN external-task flow in the simulator

**What was wrong.** For capabilities owned by the business process (Duplicate loan contract), the engine ran the BPMN process *inside* the harness:
- harness intake and intent ran before the process existed;
- delegated tasks skipped harness ingress;
- harness kill-switch and policy checks wrapped plain BPMN steps;
- the run ended with a "complete delegated task" for a task that did not exist.

**What happens now** (the same path that `harness/architecture.json` already draws):

1. Channel → **Start process instance** in BPMN → process API validates the start request.
2. For each delegated task: BPMN creates an **external task on a topic** → **Task Resolver fetch and lock** → resolver prepares the typed request from process variables → **invoke harness through the API gateway (Apigee)**.
3. **Harness ingress** per task: typed request, identity, tenant, residency, kill switch, revocation, intent (task resolved from topic), workload, release binding (published Skill Factory release), pattern, composition.
4. The agent workload runs its steps under per-step controls.
5. **Return typed task outcome** → **Workflow Bridge** maps the result to process variables → Task Resolver **completes or fails the external task** → BPMN continues on the matching path.
6. Human approval is a BPMN user task with four-eyes enforced by the process engine.
7. The process ends in BPMN ("Process instance ended"), with the evidence-completeness check.

**Other changes**
- New roles `channel`, `tasktopic` and `gateway` (provided by Business Channels, Task Topic and API Gateway), so these hops light up on the diagram. The hot connector follows the real path (channels→BPM→topic→resolver→Apigee→intake).
- Sequence diagram gains *Channel / caller* and *API gateway* lanes.
- The Workflow tab shows the owning BPMN process (with the waiting external-task step) above the delegated task workflow.
- Timeline groups are named Process start / step / Hand-back / Process end.
- Direct (agent-owned) capabilities such as Generate skills and workflows and Estate Document Services keep the direct harness flow and return a typed outcome to the caller.
- New `tests/bpmn_flow.test.js`, covering hop order for every delegated task, no harness controls on BPMN steps, denial fails the external task, rejected start, and no-release denial. All 73 scenario expectations unchanged and passing.

# 6.0 release: modular codebase and simulator tooling

**Codebase**
- The 75 KB `app.js` is split into a Studio core (`ui/studio.js`), shared lens UI (`ui/lens.js`), one module per screen (`ui/views/*.js`) and `ui/boot.js`. Shared names were resolved automatically with a scope analyser, so there are no hidden globals. Screens register in `Studio.views`; routing looks them up there.
- All sources are formatted for readability (they were previously single-line dense code).
- View lens rules (security, data, request, build/release, hierarchy L1–L9, ownership) moved from code into `harness/architecture.json` → `lenses`. Output is identical across all 702 view/plane/layout combinations (verified). `Harness.lensIssues` reports references to missing components, layers or roles, and the Harness panel shows them.
- `build.py` writes one file (`dist/index.html`). `index.html` opens it. The version comes from `VERSION`, a content digest is embedded (hover the version in the top bar), and `--check` syntax-checks every module.
- `docs/ARCHITECTURE.md` describes the module contract, data flow and how to add a screen.

**Simulator**
- **Run to** breakpoints: next human decision, denial/failure, tool call, model call, agent step, hand-off, workflow step (key B). A pending approval always stops the run.
- **Timeline** grouped by workflow step, with a **Business steps / All events** filter. Business steps hide harness control checks but keep every issue. Each row shows the event kind, and issues are marked.
- **Compare scenarios**: two isolated runs aligned on business steps, showing the first difference, the steps unique to each run and both outcomes.
- **Export trace**: OpenTelemetry (OTLP JSON shape) with a root span per run, one span per workflow step and one span event per engine event, plus raw events and a copyable business-step list.
- The event card shows the event kind and an issue flag.

**Quality**
- New `tests/trace_tools.test.js`. `tests/run_all.js` runs all five Node suites. The Chromium check covers breakpoints, the timeline filter, OpenTelemetry download and comparison. JavaScript errors: 0.
- Artifact packs in `generated/` regenerated from current sources.

# 5.5 release: simulator highlighting fixes

- **Capability-aware focus.** The simulator used to keep every component of the whole project in full colour, whichever capability was selected. Now only the components that the selected capability's scenarios actually reach stay in colour (`ViewControls.reach`, cached with the heatmap). Plane and View selections narrow that set further. *Generate skills and workflows* no longer shows Task Resolver, Workflow Engine or the loan runtime as in use, and *Duplicate loan contract* no longer shows the Skill Factory, certification or sandbox.
- **The executing agent lights up with its own steps.** Before, the agent was highlighted only on "Start workload". Its tool, model and rule steps lit only the harness component. `Binding.nodesFor(arch, event, project)` now adds the agent that owns the workflow step. Harness-owned checks inside a step, such as the kill switch and policy, still light only the harness component.
- **The most specific node is centred.** For tool calls the system of record is now the last id, so *Follow active step* centres on the system, not the extension slot.
- **One hot connector per event.** Before, every edge from any visited node into the current node turned orange. Now only the hop from the previous event's nodes is hot, and the packet animation uses the same hop.
- **Visited components stay readable outside the selected plane** (60 % opacity instead of 18 %).
- **Locate on diagram** in the event card zooms to everything the current event lights. The card also says when those components are outside the selected plane or view.
- **Colour key in the simulator note**: current event, already visited, not used by the selected capability.
- Tests: new `tests/highlight.test.js` (2,864 events across both projects map to existing nodes in the logical and physical layouts and stay within capability reach; agent-owned steps light their agent; capability and plane focus). `tests/run_all.js` runs every Node test. The browser check now finds Chromium or Chrome automatically and asserts capability fading, a single hot hop and the Locate button.

# 5.4 release — visual and simulator regression fixes

- Preserve 5.3 architecture model, editor, two neutral project examples and existing exports.
- Independent active project, plane and view selectors; restore semantic plane focus, reuse heatmap, hierarchy and ownership overlays; retain logical, physical, request, security, data and build/release views.
- Heatmap uses distinct scenario reach counts from the isolated synthetic engine; coverage is computed per project and cached per architecture object/configuration fingerprint.
- Extract playback controller: bounded engine execution to decision/completion, one event per Next, historical Back without changing run mode, visible decision strip, explicit return to pending decision and reset.
- Explain missing release denial and offer a jump to the Skill Factory; keep published artifacts on trace reset. Custom request outcomes are observed rather than compared against an unrelated default fixture.
- Improve card height and text spacing, focus fitting, toolbar wrapping, connector crossing avoidance and reduce continuous SVG animation. Packet animation is shown only for a defined directed edge.
- Validation: 73 existing scenario assertions, harness/export suite, player/view suite, expanded Chromium browser regression (including gate review, reject, view change and reset) passed. No JavaScript errors in tested interactions.
- No live LLM/chatbot, production system integration or new project examples. Simulator remains synthetic. No claim of completely overlap-free rendering for arbitrary custom layouts.

# 5.3 release

- Renamed example projects to Loan Document Services and Estate Document Services; stable project IDs and deployment units retained.
- Simplified player to Run All, Back, Next and Reset; Run All pauses for approval and resumes after a decision.
- No change to the core simulation, governance, visual renderer or project workflow rules.
- Refreshed generated artifacts and archived labels.

# 5.2 release

- Preserves the v5.1 visual canvas, typed connections, editor, inspector, sequence/workflow views and playback.
- Explicit common harness plane, nine mandatory pipeline stages, Workflow Bridge and Task Resolver hand-back.
- Directed fit and ambiguity checks, contract version validation, gate bypass detection, onboarding and execution denial on fit gaps.
- Versioned synthetic Skill Factory candidate, certification, independent approval and published release consumed by runtime.
- Sixteen control evaluators, scenario assertions, real second-delivery replay, in-memory fenced recovery, task input/output mappings.
- Proposed deployment metadata, isolated harness view, redo and impact preview.
- Six additional project pack documents, preserving original export types.
- Only Loan Document Services and Estate Document Services examples; no chatbot or live model integration.
- 73 generated scenario assertions pass; independent engine, harness/export and selected browser regression tests pass. See README for limitations.

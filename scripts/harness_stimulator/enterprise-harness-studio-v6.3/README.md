# Agent Harness Studio 6.3

An offline workbench for designing a shared agent harness, onboarding projects onto it, and simulating requests end to end with full traceability. One HTML file, no server, no network, no credentials.

## Quick start

1. Unzip and open `index.html`, which opens `dist/index.html`. Everything runs in the browser.
2. **Harness architecture**: view or edit the common harness. **Plane** isolates a part of the platform; **View** switches lens (logical, physical, request flow, security, data, build and release, reuse heatmap, ownership, hierarchy).
3. **Projects**: onboard a YAML/JSON manifest. Fit checks run before onboarding; incompatible projects are blocked.
4. **Simulator**: pick a capability and scenario, then step through the run (see below).
5. **Governance & controls** and **Artifacts & exports**: control results, draw.io diagrams and the 12-document project pack.

## Simulator

| Need | How |
|---|---|
| Step through a run | **Next** (one event), **Back** (review history without undoing), **Run All** (to the next human decision or the end), **Reset**. Keys: → ← End Home. |
| Jump to what matters | **Run to** stops at the next human decision, denial or failure, tool call, model call, agent step, hand-off or workflow step. Key: B. A pending approval always stops the run. |
| Read a 200-event trace | The timeline groups events by workflow step. **Business steps** hides the harness control checks and keeps every denial and failure, which are marked as issues. |
| See where an event runs | The diagram lights the harness component, the agent that owns the step and the system of record. Only components that the selected capability can reach stay in colour. **Locate on diagram** zooms to the lit components. |
| Explain a different outcome | **Compare scenarios** runs two scenarios in isolation and aligns their business steps. It shows the first difference and the steps unique to each run. |
| Hand evidence to others | **Export trace**: OpenTelemetry JSON (root span per run, one span per workflow step, one event per trace event; synthetic timestamps), raw engine events, or a plain-text list of business steps. |
| Regression-test a project | **Test all scenarios** runs every generated scenario against its independent expectation. |

Two execution styles are modelled:
- **Process-owned (BPMN):** e.g. *Duplicate loan contract*. Channel → process start → external task on topic → Task Resolver fetch and lock → API gateway → harness ingress → agent → typed outcome → Workflow Bridge → complete/fail external task → process continues → process ends.
- **Direct:** e.g. *Generate skills and workflows*. The caller invokes the harness, which runs ingress, then the agent, then returns a typed outcome.

Delegation inside a workflow depends on who calls whom: process → agent is an external task; process → process is a BPMN call activity; agent → agent is a sub-agent delegation inside the harness. An agent may not start a process (rejected at onboarding). A call step may set `topic` to override the default `<project>.<workflow>` topic.

All runs are synthetic and deterministic. Releases published by the Skill Factory persist in browser storage when it is available.

## Project layout

```
VERSION                     product version used by the build
build.py                    builds dist/index.html  (python build.py --check also syntax-checks modules)
dist/index.html             the application (generated, single file)
index.html                  opens dist/index.html
harness/architecture.json   harness model: roles, planes, components, connections, zones, lens definitions
projects/*.yaml             built-in example projects (Loan Document Services, Estate Document Services)
src/core/                   manifest contract, control evaluators, release registry, engine, batch simulation
src/harness/                harness model (edit, undo, validation, lens checks) and project binding
src/render/                 layout, SVG diagram, sequence diagram
src/export/                 draw.io, markdown, extended documents, ZIP
src/ui/view-controls.js     plane/view rules (data-driven), capability reach, reuse heatmap
src/ui/player.js            trace cursor, Run All, breakpoints, decision gating
src/ui/trace-tools.js       event classification, step groups, OpenTelemetry export, comparison
src/ui/studio.js            shared state, storage, project registry, helpers, shell, routing
src/ui/lens.js              Plane/View selectors shared by Harness and Simulator
src/ui/views/*.js           one module per screen: overview, harness, projects, simulator, governance, exports, help
src/ui/boot.js              starts the app after all modules registered
tests/                      Node unit/regression tests, cross-combination matrix, Chromium checks; tests/fixtures holds extra manifest shapes
generated/                  artifact packs regenerated from the current sources
reference/                  archived 39-page reference diagram (historical, not synchronised)
```

See `docs/ARCHITECTURE.md` for how the modules fit together and how to extend them.

## Build and test

```
python build.py --check          # build dist/index.html and syntax-check every module
node tests/run_all.js            # engine, harness/export, player/views, highlighting, trace tools, BPMN flow, cross-combination matrix, diagram geometry
python tests/browser_check.py    # end-to-end smoke in Chromium/Chrome (needs Python Playwright)
python tests/browser_matrix.py   # full UI matrix: every tab × view × plane × project × scenario (about 5 min)
node tools/export-pack.js projects/loan-documents.yaml out/loan-documents
node tools/export-pack.js --harness out/harness
```

## Changing views without code

Lens rules live in `harness/architecture.json` under `lenses`. Each rule lists the connector types to keep bright (`edges`) and the components to keep in focus (`match`: kinds, layers, roles, component ids, edge endpoints, project agents). `hierarchy.levels` drives the L1–L9 badges and `ownership.owners` drives the ownership badges. If a lens names a component, layer or role that no longer exists, the Harness panel shows a warning (`Harness.lensIssues`). Architectures saved before 6.0 fall back to the reference lenses.

## Scope and limitations

- The updated architecture is a proposed provider/consumer contract, not a commitment by the actual harness team. Interface fit checks role availability, directed paths, version identifiers and bypasses; full protocol/schema semantic compatibility and production deployment/network checks are not implemented.
- Skill Factory creates a candidate from configured synthetic process/workflow metadata, not arbitrary Excel/SOP extraction. Certification checks are synthetic. The registry pins a deterministic configuration fingerprint (not a cryptographic signature) and publishes only after the simulated gates. It is local, not an enterprise repository.
- The result ledger is exercised by a second delivery; browser local storage is used for completed releases/results when available. Checkpoint recovery models an in-memory restart with a fenced attempt, not durable distributed crash recovery or external task leases. All requests and tool/model results are synthetic; no real dispatch is performed.
- The pattern registry provides six bounded synthetic planning policy demonstrations. They use one interpreter; full distinct ADK, parallel or ReAct execution is not implemented. Explicit delegated input/output lists are supported; older manifests without lists retain shared-fact semantics.
- The original 39 detailed pages are archived and not automatically synchronized with the new generated views. Current generated pages are authoritative for the simulator. New interactive lenses and the heatmap are available in HTML and can be exported as SVG or PNG from Harness architecture; the master Draw.io retains 20 generated and 39 archived pages. The draw.io export reuses the routed connector geometry from the SVG view. No live LLM, chatbot, or enterprise connectivity.
- Browser validation (`tests/browser_check.py`) loads the built HTML content into Chromium/Chrome; it does not navigate a file:// URL. Trace timestamps in the OpenTelemetry export are synthetic (10 ms per event). Persistent storage across browser restarts, formal accessibility conformance, production security, performance and actual ADK deployment have not been certified.

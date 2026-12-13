# Agent Harness Studio: code architecture

## Principles

- **One file to run, many files to maintain.** Sources are small modules; `build.py` concatenates them in a fixed order with the data and styles into `dist/index.html`. A module may only use modules loaded before it.
- **Domain logic has no DOM.** `src/core`, `src/harness`, `src/render/layout.js`, `src/export`, `view-controls.js`, `player.js` and `trace-tools.js` run unchanged in Node, which is how the tests exercise them.
- **Data over code.** Harness structure, roles and view lenses are in `harness/architecture.json`; projects are manifests. Screens render from data and never hard-code component ids.
- **Deterministic and synthetic.** The engine uses fixtures only. The same inputs produce the same trace, so traces can be compared, exported and asserted.

## Layers

```
data        harness/architecture.json, projects/*.yaml
core        Contract → Engine (+ ControlEngine, ArtifactRegistry, PatternRegistry) → Simulate
harness     Harness (model, edit, validate, lensIssues) · Binding (fit, event → diagram nodes)
render      Theme · Layout (logical / physical) · Diagram (SVG canvas) · Sequence
export      DrawioExport · MarkdownExport · ExtendedExport · Pack
ui logic    ViewControls (lenses, reach, heatmap) · TracePlayer · TraceTools
ui shell    Studio (state, storage, helpers, routing) · lens · views/* · boot
```

## Studio module contract

`src/ui/studio.js` creates `window.Studio`. It holds shared state (`S`), the harness model (`H`), the project registry, the release registry and helpers (`$`, `e` for HTML escaping, `modal`, `toast`, `download`, `guard`, `go`, `render`). `Studio.active` is a read-only getter for the active project id.

Each screen module:

1. takes what it needs: `const {$, e, H, S, ...} = Studio;`
2. defines its view function `(container) => void`
3. registers it: `Object.assign(Studio.views, {simulator: simulatorView})`

Routing calls `Studio.views[S.view]`. To add a screen, create `src/ui/views/<name>.js`, add it to `MODULES` in `build.py` before `ui/boot`, and add a NAV entry in `studio.js`.

## Simulator data flow

```
Engine.create(project, capability, scenario, request)  →  run.trace[]   (events: role, owner, step_key, system, detail)
TracePlayer   advance / runAll / runTo(breakpoint) / decision      moves the cursor, never repeats effects
Binding.nodesFor(arch, event, project)                             harness component(s) → owning agent → system
ViewControls.simSpec(arch, layout, project, plane, view, cap)      lens focus ∩ capability reach
Diagram.state({focus, active, visited, previous})                  current (orange), visited (blue), hot hop, faded
TraceTools  kind / issue / groups / otel / compare                 timeline, breakpoints, export, comparison
```

## Tests

| Test | Covers |
|---|---|
| `engine.test.js` | 73 scenarios with independent expectations, lifecycle, replay, recovery |
| `harness_export.test.js` | harness/project separation, edit/undo, gaps, draw.io and document integrity |
| `player_views.test.js` | cursor, review, decision gating, publish/consume, heatmap, planes, hierarchy |
| `highlight.test.js` | every event lights existing nodes in both layouts, within capability reach; agent steps light the agent; lens definitions valid |
| `trace_tools.test.js` | breakpoints, classification, step groups, OpenTelemetry structure, comparison |
| `browser_check.py` | end-to-end UI in Chromium/Chrome with zero JavaScript errors |

# Simulator and architecture-view gap analysis (v5.4)

Basis: v5.3 source ZIP, v4.1 HTML source, v5.3 baseline browser regression, expanded v5.4 regression. The exact reported malfunction on the user's machine was not reproduced. The earlier baseline smoke test passed; a new test with Back during a pending Run All approval reproduced the mode-switch problem. No changes were made to domain rules, interface contract version, provider architecture metadata, release fingerprint rules or control policies.

| Finding | Impact | Correction | Verification |
|---|---|---|---|
| Back set runMode to step while reviewing an already-recorded gate | Approve no longer resumed Run All | Preserve mode during historical review; provide Return to decision | Expanded Chromium regression and player tests |
| Run All loop counted both advancing and cursor synchronization against 500 iterations | Long traces could stop silently | Dedicated bounded player executes engine ticks, explicitly errors if still running | Player tests; existing engine limits preserved |
| Human decisions rendered in scrolling inspector | Approval may be out of sight | Pin gate strip outside scrollable workspace, make pending state visible | Chromium approval/reject/review |
| Runtime requires published release, denial hidden in event details | Expected guard can appear to be a malfunction | Explicit denial reason and Open Skill Factory shortcut | Chromium unpublished-release test; engine tests |
| Missing v4.1 plane and reuse overlays | Cannot isolate reusable architecture | Separate Plane and View dropdowns, preserve project selector | Chromium plane, heatmap, hierarchy checks |
| View changes and simulator not consistently linked | Hard to inspect one trace across lenses | Shared lens settings; same run/cursor across view changes | Chromium completed trace view switch |
| Fixed card height, compressed content, long orthogonal edges | Labels can clip and lines may cross nodes | Increase card height; compare perimeter routes when crossings are detected; wrap controls and scope fit | Screenshot review; draw.io integrity tests |
| Consecutive event animation inferred a connection | Could imply a nonexistent network hop | Draw packet only along a defined directed edge | Code inspection |
| Custom input still compared with default fixture expectation | Misleading result verdict | Mark custom runs observed | Code inspection |
| Infinite SVG pulse and detached observers | Unnecessary rendering overhead | Finite pulse; disconnect detached resize observer | Browser regression; not performance benchmarked |

## Retained
- Four playback buttons; mandatory human decisions, no automatic approval.
- Loan Document Services and Estate Document Services only, existing 51 shared components, 16 synthetic evaluators, editor, project onboarding/removal, 12-file artifact packs.
- 59 Draw.io pages (20 regenerated current, 39 archived); current interactive heatmap and lenses can be exported separately as SVG/PNG.

## Limitations
This is an offline synthetic architecture workbench. Coverage is a count of distinct scenarios emitting mapped events, not observed production utilization. Heatmaps cannot establish whether every architectural dependency is exercised. Plane selection is a logical focus, not a physical network boundary. Physical view uses deployment groups rather than semantic planes. Architecture editor can create layouts with remaining connector overlaps; the geometry heuristic reduces crossings, not an optimal graph layout solver. No live LLM, chatbot, enterprise API or production ADK integration. Browser regression loads HTML content, not the user's Windows browser or ZIP temporary directory.

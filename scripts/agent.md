# Prompt pack: Agentic process platform architecture simulator

These prompts rebuild **Architecture simulator - final.html**, the single-file simulator with the questions layer.

## Read first

- **Prompt 11 is the complete page.** It holds the entire HTML file, unchanged. Copy the code block into a text file, save it as `simulator.html` and open it in a browser. You don't need Copilot for that. It is about 140 KB, which is too long for one message in most Copilot chats. In GitHub Copilot (VS Code), you can paste it into a new file or ask Copilot to create the file from it.
- **Prompts 1–10 rebuild the same page from scratch** as nine small files, in an order where each answer is short enough to come back complete. They give Copilot the exact layout, events, questions, gaps and styles as data, plus the hard parts of the code (Excel writer and reader) word for word. Copilot writes the rest of the logic, so expect a very close result, not a guaranteed identical one. Use the checklist in Prompt 10 to find and fix differences.
- **Where to run Prompts 1–10:** GitHub Copilot in VS Code (agent or edit mode) works best. In Copilot Chat (Teams, Edge, Office), send one prompt at a time and add: *"Return the complete file. If it is too long, split it into parts and wait for me to say continue."*
- **Files you end up with from Prompts 1–10:** index.html, styles.css, data-layout.js, data-events.js, data-questions.js, layers.js, engine.js, questions.js, export.js. Keep them in one folder and open index.html.
- **Network:** the only external resource is Google Fonts (Inter, JetBrains Mono). If it is blocked, the page falls back to system fonts.
- **Storage:** your own questions, removed questions and statuses are saved in the browser (localStorage keys `pap-q-custom-v1`, `pap-q-removed-v1`, `pap-q-status-v2`, `pap-seed-applied`, theme in `pap-theme`). To keep or share them, use **⬇ Save page with my questions** (a copy of the page with them built in), or **Export all to Excel** and **Load from Excel**.
- **Save page with my questions** works best in the single-file page (Prompt 11): the copy it downloads is one self-contained HTML file. In the nine-file rebuild from Prompts 1–10, the saved copy still needs the .css and .js files in the same folder.
- **Names:** this pack uses the internal names (uFlow, Ada). For a neutral copy, replace uFlow → BPM, "Ada LZ" → "Agent platform", "outside Ada LZ" → "outside the agent platform", "Ada Apigee" → "Apigee", and the sample addresses in Pune → Springfield.

---

## Prompt 1 · index.html (page skeleton)

```
Create index.html for an offline, single-page "architecture simulator". Use exactly this <head> (keep the font link) and this <body> markup, which defines every element id the scripts use. Link styles.css in <head>. At the end of <body>, load these scripts in this order with plain <script src> tags: data-layout.js, data-events.js, data-questions.js, layers.js, engine.js, questions.js, export.js. Do not add or rename any id.

HEAD:
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Agentic process platform simulator</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
</head>

BODY:
<body>
<main>
<h1>Process Agent Platform: watch one process flow through the architecture</h1>
<p class="mu" style="margin:0 0 4px">Left to right: users and design time on top, run time below. Packets move along each call. Sample names and values.</p>
<div class="bar">
<div class="ctl">
<button class="pri" id="play">▶ Play</button><button id="back" aria-label="Back one event">◀ Back</button><button id="step" aria-label="Next event">Next ▶</button><button id="jump">Jump to run</button><button id="reset">Reset</button><button id="zoom">Zoom 100%</button><button id="theme" aria-label="Change colour theme">Theme: Night</button><button id="qbtn" aria-pressed="false" style="border-color:var(--hu);color:var(--bg);background:var(--hu)">? Questions layer</button>
<label class="tg">Speed <input type="range" id="spd" min="0.5" max="3" step="0.5" value="1" style="width:80px"></label>
<label class="tg"><input type="checkbox" id="t1"> Incomplete request</label>
<label class="tg"><input type="checkbox" id="t2"> Low confidence at step 3</label>
<div class="phases" id="phases"><span>0 Setup</span><span>1 Handbook</span><span>2 Package</span><span>3 Run</span></div>
</div>
<div class="now" id="now"></div>
<div class="appr" id="appr"><b>Clerk tasklist:</b> <span>Step 5 · approve the draft for CASE-1042?</span><button class="pri" id="ok">Approve</button><button id="no">Reject</button></div>
</div>
<div class="key" id="key"><b style="color:var(--ink)">Colour key</b><span><i style="--c:var(--uf)"></i>uFlow</span><span><i style="--c:var(--wk)"></i>Deterministic worker</span><span><i style="--c:var(--ag)"></i>Agents / harness</span><span><i style="--c:var(--hu)"></i>Human</span><span><i style="--c:var(--sy)"></i>Apigee, MCP, systems</span><span><i style="--c:var(--st)"></i>Stores &amp; registries</span><span><i class="ring"></i>Active now (others dimmed)</span><span><i class="line"></i>Active call</span><span><i class="dash"></i>Handoff route</span></div>
<div class="stage" id="stage"><div class="cv" id="cv">
<div class="ltt" style="top:2px">Layer 1 · uFlow workflow: who does each step, and every handoff down and back up</div>
<div class="lc" id="lc"><svg id="lq"></svg><div id="lnodes"></div><svg id="lp"></svg><div id="co1"></div></div>
<div class="band"></div>
<div class="ltt" style="top:530px">Handoff contracts · how work crosses from the workflow (Layer 1) to the runtime (Layer 2) <span>(amber lines: every handoff passes through one of these)</span></div>
<div class="pt" id="pt-ext" style="left:250px;width:400px"><b>⇅ Camunda external task</b><i>uFlow ↔ deterministic worker · fetch &amp; lock → complete</i><div class="pp" id="pp-ext"></div></div>
<div class="pt" id="pt-a2a" style="left:720px;width:430px"><b>⇅ A2A via Apigee</b><i>uFlow ↔ Execution Agent · message/stream + agent config → result / input-required</i><div class="pp" id="pp-a2a"></div></div>
<div class="pt" id="pt-ut" style="left:1220px;width:380px"><b>⇅ uFlow user task</b><i>uFlow ↔ clerk · tasklist → decision · hand-backs</i><div class="pp" id="pp-ut"></div></div>
<div class="ltt" style="top:666px">Layer 2 · Platform architecture: where each call actually goes</div>
<div class="l2" id="l2"><svg id="ed"></svg><div id="nodes"></div><svg id="pk"></svg><div id="co2"></div></div>
<svg id="xb"></svg><svg id="xl"></svg><div id="qil0"></div><div id="co0"></div>
</div></div>
<section class="box" style="margin-top:12px"><h2>Handoff ledger <span class="mu" style="font-weight:400;font-size:13px">· every call between uFlow, the worker, the Execution Agent, clerks and systems, newest first</span></h2>
<div class="led"><table><thead><tr><th>#</th><th>Direction</th><th>From → to</th><th>What is handed over</th><th>Via</th></tr></thead><tbody id="ledb"><tr><td colspan="5" class="mu">No handoffs yet. They start when uFlow runs the case.</td></tr></tbody></table></div></section>
<div class="below">
<section class="box"><h2 id="xt">Call detail</h2><div class="io"><div><span>Request / input</span><pre id="xi">—</pre></div><div><span>Response / output</span><pre id="xo">—</pre></div></div><div class="pol" id="pol"></div></section>
<section class="box"><h2>Event log</h2><ul id="log"></ul><dl class="cd" id="data"></dl><div class="res" id="res"></div></section>
</div>
</main>
<aside class="qp" id="qp" aria-label="Questions">
<div class="qh"><h2><span id="qtitle">General questions</span><span style="display:flex;gap:6px"><button id="qmin" aria-label="Minimise panel">▾</button><button id="qclose" aria-label="Close questions layer">✕</button></span></h2><p id="qminhint" class="mu" style="display:none;margin:4px 0 0;font-size:13px">Tap a <b style="color:var(--hu)">?</b> on any box to see its questions and type your own, or open the panel.</p><p id="qsub">Platform-wide questions. Click a ? on any box to see the questions for that box.</p>
<div class="row" role="tablist"><button id="qbox" disabled>Selected box</button><button id="qgen">0 · General questions</button><button id="qmine">✎ My questions (0)</button><button id="qall">All boxes</button><button id="qgap">Gap analysis</button></div><div class="row" id="qboxtools" style="display:none"><button id="qprev" aria-label="Previous question stop">◀ Prev stop</button><button id="qnext" aria-label="Next question stop">Next stop ▶</button><button id="qpin">Pin on diagram</button><button id="qcloseall">Clear pins</button></div></div>
<div class="qcats" id="qcats"></div>
<div class="ql" id="ql"><div id="qaddw"></div><div id="qlist"></div></div>
<div class="qexp"><button id="qx" class="pri">⬇ Export all to Excel</button><button id="qxm">⬇ My questions only</button><button id="qsp">⬇ Save page with my questions</button><button id="qimp">⬆ Load from Excel</button><input type="file" id="qfile" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden><button id="qcopy">Copy as table</button></div><div id="qmsg" class="qmsg" role="status"></div>
<div class="qsave" id="qsave" role="status">Your questions and statuses are saved in this browser.</div>
<div class="qsum" id="qsum"></div>
</aside>
</body>
```

---

## Prompt 2 · styles.css (themes, layout, highlight, panel)

```
Create styles.css with exactly this content. It defines three themes with CSS variables on :root (dark is the default, [data-theme=light] is Day, [data-theme=corp] is Corporate blue with deep blue #0018A8); the 1760px-wide canvas; nodes (.nd, .q, .pt); edges and packets; the highlight ring and spotlight dimming (.cv.spot); numbered question icons (.qi); the side panel (.qp), which becomes a bottom sheet on small screens with sideways-scrolling button rows; callouts (.co); the add-question form (.qadd, #qaddw); the remove, undo and restore controls (.qrm, .qundo, .qremd); and the export bar (.qexp, .qmsg, .qsave).

:root{color-scheme:dark;--bg:#121619;--p:#1b2024;--p2:#262c31;--ln:#343a3f;--bd:#6f777f;--zb:#555c63;--zf:rgba(255,255,255,.025);--ink:#f2f4f8;--mu:#a9b0b8;--cv:#171b1f;--in:#1f2429;--edge:#79818a;--lab:#a9b0b8;--row:#2f363c;--port:#2a2722;--porth:#3a342a;--amberd:#9a7d43;--uf:#a7b3c4;--wk:#a991e0;--ag:#78a9ff;--hu:#d9a74a;--ok:#56c271;--rd:#ff8389;--sy:#4dbdb6;--st:#d391b1;--hl:#ffffff;--act:#f2f4f8;--pk:#ffffff;--pks:#121619;--btn:#0f62fe;--btnb:#0f62fe;--sh:rgba(0,0,0,.55)}
:root[data-theme=corp]{color-scheme:light;--bg:#f3f5fa;--p:#ffffff;--p2:#ffffff;--ln:#d6dcea;--bd:#77839f;--zb:#9ea8c0;--zf:rgba(0,24,168,.025);--ink:#0b1533;--mu:#47516b;--cv:#e8edf6;--in:#f6f8fc;--edge:#6f7b97;--lab:#47516b;--row:#edf1f8;--port:#f8f5ee;--porth:#f1e7cf;--amberd:#9a6b14;--uf:#56657e;--wk:#6b4fbb;--ag:#0072c3;--hu:#9a6200;--ok:#198038;--rd:#da1e28;--sy:#007d79;--st:#a8457a;--hl:#0018a8;--act:#0018a8;--pk:#0018a8;--pks:#ffffff;--btn:#0018a8;--btnb:#0018a8;--sh:rgba(0,24,168,.16)}
:root[data-theme=corp] .bar{border-bottom:3px solid #0018a8}:root[data-theme=corp] h1{color:#0018a8}
:root[data-theme=light]{color-scheme:light;--bg:#f2f4f8;--p:#ffffff;--p2:#ffffff;--ln:#dde1e6;--bd:#7a8089;--zb:#a2a9b0;--zf:rgba(18,22,25,.025);--ink:#121619;--mu:#4d5358;--cv:#e9ecf1;--in:#f7f8fa;--edge:#737a83;--lab:#4d5358;--row:#eef1f5;--port:#fbf6ec;--porth:#f6e9cc;--amberd:#9a6b14;--uf:#56657a;--wk:#6e4fc4;--ag:#0f62fe;--hu:#9a6200;--ok:#198038;--rd:#da1e28;--sy:#007d79;--st:#a8457a;--hl:#161616;--act:#161616;--pk:#161616;--pks:#ffffff;--btn:#0f62fe;--btnb:#0f62fe;--sh:rgba(18,22,25,.18)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 Inter,system-ui,sans-serif;overflow-x:clip}
pre,code{font-family:"JetBrains Mono",ui-monospace,monospace}
main{max-width:1840px;margin:0 auto;padding:0 16px 60px}
h1{font-size:clamp(22px,3vw,32px);line-height:1.1;margin:16px 0 4px}
h2{font-size:16px;margin:0 0 8px}
.mu{color:var(--mu)}
.box{background:var(--p);border:1px solid var(--ln);border-radius:12px;padding:14px}
pre{margin:2px 0 0;background:var(--bg);border:1px solid var(--row);border-radius:6px;padding:8px;font-size:11.5px;line-height:1.45;max-height:240px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink)}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
.bar{background:color-mix(in srgb,var(--bg) 95%,transparent);border-bottom:1px solid var(--ln);padding:8px 0;margin-bottom:10px;z-index:9}
@media(min-width:900px){.bar{position:sticky;top:0}}
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button{font:600 14px Inter,sans-serif;min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--ln);background:var(--p2);color:var(--ink);cursor:pointer}
button:focus-visible,input:focus-visible{outline:2px solid var(--ag);outline-offset:2px}
button.pri{background:var(--btn);border-color:var(--btnb);color:#fff}
button:disabled{opacity:.4;cursor:default}
label.tg{display:flex;gap:6px;align-items:center;font-size:13px;color:var(--mu);min-height:40px}
label.tg input[type=checkbox]{width:18px;height:18px}
.phases{display:flex;flex-wrap:wrap;gap:6px}
.phases span{font-size:12.5px;padding:3px 11px;border-radius:99px;border:1px solid var(--ln);color:var(--mu)}
.phases span.on{color:var(--bg);background:var(--ag);border-color:var(--ag);font-weight:600}
.phases span.dn{color:var(--ok);border-color:var(--btn)}
.now{margin-top:6px;font-size:14px;display:flex;gap:10px;align-items:baseline}
.now b{font-size:11px;padding:1px 7px;border-radius:4px;color:var(--bg);background:var(--c,var(--mu));white-space:nowrap}
.appr{display:none;gap:8px;align-items:center;flex-wrap:wrap;background:color-mix(in srgb,var(--hu) 13%,transparent);border:1px solid var(--hu);border-radius:10px;padding:6px 10px;margin-top:6px}
.appr.on{display:flex}.appr b{color:var(--hu)}
.stage{position:relative;overflow:hidden;border:1px solid var(--ln);border-radius:12px;background:var(--cv)}
.stage.full{overflow-x:auto}
.cv{position:absolute;left:0;top:0;width:1760px;height:1690px;transform-origin:0 0}
.l2{position:absolute;left:0;top:690px;width:1760px;height:1000px}
.ltt{position:absolute;left:16px;font-size:17px;font-weight:800;color:var(--ink);z-index:2}
.ltt span{font-size:13px;font-weight:500;color:var(--hu)}
svg#xl{position:absolute;left:0;top:0;width:1760px;height:1690px;z-index:5;pointer-events:none;overflow:visible}
svg#xb{position:absolute;left:0;top:0;width:1760px;height:1690px;z-index:1;pointer-events:none;overflow:visible}
svg#xb path{fill:none;stroke:var(--hu);stroke-opacity:.35;stroke-width:2.5;stroke-dasharray:7 6}
svg#xb path.on{stroke-opacity:1;stroke-width:4;stroke-dasharray:10 6;animation:xd 1s linear infinite}
.band{position:absolute;left:0;top:520px;width:1760px;height:150px;background:color-mix(in srgb,var(--hu) 6%,transparent);border-top:1px dashed color-mix(in srgb,var(--hu) 40%,transparent);border-bottom:1px dashed color-mix(in srgb,var(--hu) 40%,transparent)}
.pt{position:absolute;top:566px;height:92px;background:var(--port);border:2px solid var(--amberd);border-radius:12px;padding:8px 12px;font-size:12.5px;line-height:1.3;z-index:3;transition:all .25s}
.pt b{display:block;font-size:14px;color:var(--hu)}
.pt i{display:block;font-style:normal;color:var(--mu);font-size:11.5px}
.pt .pp{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--ink);margin-top:3px;min-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pt.hot{border-color:var(--hu);box-shadow:0 0 0 5px color-mix(in srgb,var(--hu) 33%,transparent);background:var(--porth)}
svg#xl path{fill:none;stroke:var(--hu);stroke-width:3;stroke-dasharray:10 7;animation:xd 1s linear infinite}
svg#xl text{fill:var(--hu);font:700 12px Inter,sans-serif;paint-order:stroke;stroke:var(--cv);stroke-width:4px}
@keyframes xd{to{stroke-dashoffset:-17}}
.zn{position:absolute;border:1.5px dashed var(--zb);border-radius:14px;background:var(--zf)}
.zn>span{position:absolute;top:-11px;left:14px;background:var(--cv);padding:0 8px;font-size:12.5px;font-weight:700;color:var(--mu);white-space:nowrap}
.nd{position:absolute;background:var(--p2);border:1.5px solid var(--bd);box-shadow:0 1px 2px var(--sh);border-radius:10px;padding:8px 10px;font-size:12px;line-height:1.3;transition:border-color .25s,box-shadow .25s,opacity .25s;z-index:2;overflow:hidden}
.nd>b{display:block;font-size:13.5px}
.nd>i{display:block;font-style:normal;color:var(--mu);font-size:11.5px}
.nd.hot{border-color:var(--ag);box-shadow:0 0 0 4px color-mix(in srgb,var(--ag) 25%,transparent)}
.nd.k-ag{border-left:4px solid var(--ag)}.nd.k-wk{border-left:4px solid var(--wk)}.nd.k-hu{border-left:4px solid var(--hu)}.nd.k-uf{border-left:4px solid var(--uf)}.nd.k-sy{border-left:4px solid var(--sy)}.nd.k-st{border-left:4px solid var(--st)}
.nd.k-wk.hot{border-color:var(--wk);box-shadow:0 0 0 4px color-mix(in srgb,var(--wk) 25%,transparent)}.nd.k-hu.hot{border-color:var(--hu);box-shadow:0 0 0 4px color-mix(in srgb,var(--hu) 25%,transparent)}.nd.k-sy.hot{border-color:var(--sy);box-shadow:0 0 0 4px color-mix(in srgb,var(--sy) 25%,transparent)}.nd.k-st.hot{border-color:var(--st);box-shadow:0 0 0 4px color-mix(in srgb,var(--st) 25%,transparent)}.nd.k-uf.hot{border-color:var(--uf);box-shadow:0 0 0 4px color-mix(in srgb,var(--uf) 25%,transparent)}
.v{margin-top:5px;font-size:11px;display:grid;gap:2px}
.v div{padding:2px 6px;border-radius:4px;background:var(--bg);overflow-wrap:anywhere}
.v div.on{background:var(--ag);color:var(--bg);font-weight:600}
.v div.dn{color:var(--ok)}.v div.dn::before{content:"✓ "}
.v div.fl{color:var(--rd)}.v div.fl::before{content:"✕ "}
.v div.rn{background:var(--ag);color:var(--bg);font-weight:600}.v div.rn::before{content:"▶ "}
.v div.nw{background:color-mix(in srgb,var(--ok) 30%,transparent)}
.v div.rn .mu,.v div.on .mu{color:inherit}
.v .m{font-family:"JetBrains Mono",monospace;font-size:10.5px}
.vert{display:flex;align-items:center;justify-content:center}
.vert b{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}
.cov{position:absolute;inset:58px 8px 8px;background:color-mix(in srgb,var(--cv) 90%,transparent);border-radius:6px;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--mu);font-weight:600;padding:8px;font-size:12px}
svg#ed{position:absolute;left:0;top:0;width:1760px;height:1000px;z-index:1;overflow:visible}
svg#ed path{fill:none;stroke:var(--edge);stroke-width:2}
svg#ed path.on{stroke:var(--act);stroke-width:4.5}
svg#ed text{fill:var(--lab);font:600 10.5px Inter,sans-serif}
svg#ed text.on{fill:var(--ag)}
svg#pk{position:absolute;left:0;top:0;width:1760px;height:1000px;z-index:4;overflow:visible;pointer-events:none}
svg#pk text{font:700 11px Inter,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--cv);stroke-width:4px}
.lw{position:relative;overflow:hidden;border:1px solid var(--ln);border-radius:12px;background:var(--cv);margin-bottom:12px}
.lw.full{overflow-x:auto}
.lc{position:absolute;left:0;top:30px;width:1760px;height:480px;border-bottom:1px dashed var(--edge)}
.ln{position:absolute;left:0;width:1760px;border-top:1px solid var(--ln)}
.ln b{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:14px;width:140px;line-height:1.2}
.ln small{display:block;font-size:11px;font-weight:400;color:var(--mu)}
.ln.uf{background:color-mix(in srgb,var(--uf) 5%,transparent)}
.q{position:absolute;background:var(--p2);border:1.5px solid var(--bd);box-shadow:0 1px 2px var(--sh);border-radius:10px;font-size:12.5px;line-height:1.25;padding:6px 8px;display:flex;flex-direction:column;justify-content:center;text-align:center;transition:all .25s;z-index:2}
.q i{font-style:normal;font-size:11px;color:var(--mu)}
.q.ev{border-radius:50%}
.q.gwy{transform:rotate(45deg)}.q.gwy span{transform:rotate(-45deg)}
.q.rn{opacity:1;border-color:var(--ag);box-shadow:0 0 0 5px color-mix(in srgb,var(--ag) 25%,transparent)}
.q.dn{opacity:1;border-color:var(--ok);border-width:2px}
.q.fl{opacity:1;border-color:var(--rd);border-width:2px}
.q.hot{opacity:1;box-shadow:0 0 0 5px color-mix(in srgb,var(--ag) 25%,transparent);border-color:var(--ag)}
.q.x-wk{border-left:5px solid var(--wk)}.q.x-ag{border-left:5px solid var(--ag)}.q.x-hu{border-left:5px solid var(--hu)}
.q.x-wk.hot{border-color:var(--wk);box-shadow:0 0 0 5px color-mix(in srgb,var(--wk) 25%,transparent)}.q.x-hu.hot{border-color:var(--hu);box-shadow:0 0 0 5px color-mix(in srgb,var(--hu) 25%,transparent)}
.q .act{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:"JetBrains Mono",monospace;font-size:10.5px;color:var(--ag);min-height:13px}
svg#lq,svg#lp{position:absolute;left:0;top:0;width:1760px;height:480px;overflow:visible}
svg#lq{z-index:1}svg#lp{z-index:4;pointer-events:none}
svg#lq path{fill:none;stroke:var(--edge);stroke-width:2}
svg#lq path.on{stroke:var(--act);stroke-width:4.5}
svg#lq path.sf{stroke:var(--lab)}
svg#lq path.sf.on{stroke:var(--uf)}
svg#lq text{fill:var(--lab);font:600 11px Inter,sans-serif}
svg#lq text.on{fill:var(--ag)}
svg#lp text{font:700 11px Inter,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--cv);stroke-width:4px}
.led{max-height:230px;overflow:auto}
.led table{width:100%;border-collapse:collapse;font-size:12.5px}
.led th,.led td{text-align:left;padding:5px 8px;border-bottom:1px solid var(--row);vertical-align:top}
.led th{color:var(--mu);font-weight:600;position:sticky;top:0;background:var(--p)}
.led tr:first-child td{background:color-mix(in srgb,var(--ag) 8%,transparent)}
.led td.d{font-weight:700;white-space:nowrap}

/* strong highlight + spotlight */
.nd.hot,.q.hot,.q.rn{opacity:1!important;border-width:2px!important;box-shadow:0 0 0 3px var(--hl),0 0 0 8px color-mix(in srgb,var(--hl) 18%,transparent),0 6px 16px var(--sh)!important;z-index:3}
.pt.hot{box-shadow:0 0 0 3px var(--hl),0 0 0 8px color-mix(in srgb,var(--hl) 18%,transparent),0 6px 16px var(--sh)!important}
.cv.spot .nd:not(.hot){opacity:.62}
.cv.spot .q:not(.hot):not(.rn){opacity:.58}
.cv.spot .pt:not(.hot){opacity:.7}
.cv.spot svg#ed path:not(.on),.cv.spot svg#lq path:not(.on){opacity:.5}
.cv.spot svg#ed text:not(.on),.cv.spot svg#lq text:not(.on){opacity:.6}
svg#ed text.on,svg#lq text.on{fill:var(--act);font-weight:800}
.nd,.q,.pt{transition:opacity .25s,box-shadow .25s,border-color .25s}
.key{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;font-size:12.5px;color:var(--mu);margin:2px 0 8px}
.key span{display:inline-flex;align-items:center;gap:6px}
.key i{width:16px;height:12px;border-radius:3px;border:2px solid var(--c);background:color-mix(in srgb,var(--c) 18%,transparent);display:inline-block}
.key i.ring{border:2px solid var(--bd);box-shadow:0 0 0 3px var(--hl)}
.key i.dash{border:0;border-top:3px dashed var(--hu);height:0;border-radius:0;background:none}
.key i.line{border:0;border-top:4px solid var(--act);height:0;border-radius:0;background:none}
.below{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px;margin-top:12px}
@media(max-width:900px){.below{grid-template-columns:minmax(0,1fr)}}
.io{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
@media(max-width:600px){.io{grid-template-columns:minmax(0,1fr)}}
.io span{font-size:11px;color:var(--mu);font-weight:600}
.pol{font-size:12.5px;margin-top:8px;color:var(--sy)}
#log{list-style:none;margin:0;padding:0;max-height:300px;overflow:auto;font-size:13px}
#log li{display:grid;grid-template-columns:100px minmax(0,1fr);gap:10px;padding:5px 0;border-bottom:1px solid var(--row)}
#log li:first-child{background:color-mix(in srgb,var(--ag) 6%,transparent)}
#log .t{font-size:11px;font-weight:700;padding:1px 6px;border-radius:4px;align-self:start;text-align:center;color:var(--bg);background:var(--c,var(--mu))}
dl.cd{margin:10px 0 0;font-size:13px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 12px}
dl.cd dt{color:var(--mu)}dl.cd dd{margin:0;font-family:"JetBrains Mono",monospace;font-size:12px;overflow-wrap:anywhere}
.res{margin-top:10px;padding:10px;border-radius:8px;border:1px solid var(--ln);font-size:13px;display:none}
.res.on{display:block}
.qi{display:none;position:absolute;width:var(--qs,26px);height:var(--qs,26px);min-height:0;padding:0;border-radius:50%;border:calc(var(--qs,26px)*.08) solid var(--hu);background:var(--port);color:var(--hu);font-family:Inter,sans-serif;font-weight:800;font-size:calc(var(--qs,26px)*.55);line-height:1;text-align:center;cursor:pointer;z-index:6;box-shadow:0 0 0 calc(var(--qs,26px)*.12) color-mix(in srgb,var(--hu) 25%,transparent)}
.qi:hover,.qi:focus-visible{background:var(--hu);color:var(--bg);outline:none}
.qi{z-index:9;font-size:calc(var(--qs,26px)*.5)!important;font-variant-numeric:tabular-nums}
body.qon .nd>b,body.qon .nd>i,body.qon .q>b,body.qon .q>i{padding-right:min(calc(var(--qs,26px)*.6),34px)}
.qi em{position:absolute;top:-8%;right:-8%;width:calc(var(--qs,26px)*.3);height:calc(var(--qs,26px)*.3);background:var(--rd);border-radius:50%;border:1.5px solid var(--cv);font-size:0}
body.qon .qi{display:block}
.qsel{outline:3px solid var(--hu)!important;outline-offset:3px}
.qp{position:fixed;top:0;right:0;width:400px;height:100vh;background:var(--p);border-left:1px solid var(--ln);z-index:30;display:none;flex-direction:column}
body.qon .qp{display:flex}
@media(min-width:1100px){body.qon main{margin-right:400px}}
@media(max-width:1099px){.qp{top:auto;bottom:0;width:100%;height:72vh;border-left:0;border-top:2px solid var(--hu);border-radius:14px 14px 0 0}}
.qh{padding:14px 16px 10px;border-bottom:1px solid var(--ln)}
.qh h2{margin:0;font-size:17px;display:flex;gap:8px;align-items:center;justify-content:space-between}
.qh p{margin:4px 0 0;font-size:12.5px;color:var(--mu)}
.qh .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.qh button{min-height:34px;font-size:12.5px;padding:0 10px}
.qcats{display:flex;gap:5px;flex-wrap:wrap;padding:8px 16px;border-bottom:1px solid var(--ln)}
.qcats button{min-height:30px;font-size:12px;padding:0 9px;border-radius:99px}
.qcats button.on{background:var(--hu);color:var(--bg);border-color:var(--hu)}
.ql{overflow:auto;padding:6px 16px 20px;flex:1}
.ql h3{font-size:13px;margin:14px 0 6px;color:var(--hu)}
.qq{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start;padding:8px 10px;border:1px solid var(--ln);border-radius:8px;margin-bottom:6px;font-size:13.5px;background:var(--p2)}
.qq small{display:block;color:var(--mu);font-size:11.5px;margin-top:2px}
.qs{min-height:30px;font-size:11.5px;padding:0 9px;border-radius:99px;white-space:nowrap}
.qs.s0{color:var(--mu)}.qs.s1{color:var(--ok);border-color:var(--btn)}.qs.s2{color:var(--rd);border-color:var(--rd)}
.qsum{font-size:12px;color:var(--mu);padding:8px 16px;border-top:1px solid var(--ln)}
.qq.cus{border-style:dashed;border-color:var(--ag)}
.qdel{display:inline-block;margin-top:4px;min-height:28px;font-size:12px;padding:0 9px;color:var(--rd);border-color:var(--rd)}
.qadd{margin:16px 0 8px;padding:12px;border:1px solid var(--ag);border-radius:10px;display:grid;gap:8px;background:color-mix(in srgb,var(--ag) 6%,transparent)}
.qadd b{font-size:13.5px}
.qadd textarea,.qadd input,.qadd select{font:16px Inter,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--ln);border-radius:8px;padding:8px 10px;width:100%}
.qadd textarea:focus,.qadd input:focus,.qadd select:focus{outline:2px solid var(--ag)}
.qrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.qrow button{grid-column:1/-1}
@media(max-width:420px){.qrow{grid-template-columns:minmax(0,1fr)}}
.qexp{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 16px;border-top:1px solid var(--ln)}
.qexp button{min-height:34px;font-size:12.5px;padding:0 10px}
#qmsg{font-size:12px;color:var(--mu)}
body.qon .lw:not(.full),body.qon .stage:not(.full){overflow:visible}
body.qmin .qp{height:auto}
body.qmin .qp .row,body.qmin .qp .qcats,body.qmin .qp .ql,body.qmin .qp .qsum,body.qmin #qsub,body.qmin .qp .qsave{display:none!important}
body.qmin #qminhint{display:block!important}
@media(max-width:1099px){body.qon main{padding-bottom:75vh}body.qmin main{padding-bottom:120px}}
.co{position:absolute;z-index:8;width:350px;background:var(--p2);border:2px solid var(--hu);border-radius:12px;box-shadow:0 12px 32px var(--sh);font-size:14px;line-height:1.4;display:flex;flex-direction:column;max-height:360px}
.co header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 10px 8px 14px;border-bottom:1px solid var(--ln);background:var(--port);border-radius:10px 10px 0 0}
.co header b{font-size:15px;color:var(--hu)}
.co header span{font-size:12px;color:var(--mu)}
.co header button{min-height:30px;width:30px;padding:0;font-size:14px}
.co .cb{overflow:auto;padding:4px 12px 10px}
.co h4{margin:10px 0 4px;font-size:12.5px;color:var(--hu)}
.co .ci{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start;padding:6px 0;border-bottom:1px solid color-mix(in srgb,var(--ln) 55%,transparent)}
.co .ci button{min-height:28px;font-size:12px;padding:0 9px;border-radius:99px;white-space:nowrap}
.co::before{content:"";position:absolute;top:18px;width:14px;height:14px;background:var(--port);border:2px solid var(--hu);transform:rotate(45deg)}
.co.r::before{left:-9px;border-top:0;border-right:0}
.co.l::before{right:-9px;border-bottom:0;border-left:0}
.co.b::before{display:none}
.qtools{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.qh .row button.on{background:var(--hu);color:var(--bg);border-color:var(--hu)}
body.qon .nd,body.qon .q,body.qon .pt{cursor:pointer}
.qsel2{outline:3px solid var(--hu)!important;outline-offset:3px;box-shadow:0 0 0 8px color-mix(in srgb,var(--hu) 20%,transparent)!important}
.qhint{margin:0;padding:6px 16px 0;font-size:12.5px;color:var(--mu)}
#qaddw{margin:10px 0 6px;position:relative}
#qaddw.edit{border-color:var(--hu);background:color-mix(in srgb,var(--hu) 8%,transparent)}
.qadd label{font-size:12px;color:var(--mu);display:grid;gap:3px}
.qbtns{display:flex;gap:8px;flex-wrap:wrap}.qbtns button{flex:1 1 140px;min-height:38px}
.qacts{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
.qacts button{min-height:28px;font-size:12px;padding:0 9px}
.qedt{color:var(--ag);border-color:var(--ag)}
.qrm{color:var(--mu);border-color:var(--ln)}.qrm:hover{color:var(--rd);border-color:var(--rd)}
.qundo{min-height:26px;font-size:12px;padding:0 9px;margin-left:4px;color:var(--ag);border-color:var(--ag)}
.qremd{margin-top:14px;border:1px dashed var(--ln);border-radius:8px;padding:6px 10px}.qremd summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--mu);padding:4px 0}.qremd h4{font-size:12.5px;margin:10px 0 4px;color:var(--ink)}.qq.qrmd{opacity:.75}
.qmsg{font-size:12.5px;padding:0 16px 6px;color:var(--ink)}.qmsg:empty{display:none}
.qsave{font-size:12px;padding:5px 16px;color:var(--mu);border-top:1px solid var(--ln)}
.qsave.ok{color:var(--ok)}.qsave.warn{color:var(--hu)}
.qnew{animation:qnew 1.6s ease-out}
@media(max-width:1099px){.qp{height:84vh}#qsub{display:none}.qh{padding:10px 12px 8px}.qh h2{font-size:15.5px}
.qh .row,.qcats,.qexp{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
.qh .row button,.qcats button,.qexp button{flex:0 0 auto;white-space:nowrap}.qh .row{margin-top:6px}
.qcats{padding:6px 12px!important}.qexp{padding:6px 12px}.qmsg{padding:0 12px 4px}.ql{padding:4px 12px 16px}.qsave{padding:4px 12px;font-size:11.5px}#qaddw{margin-top:6px}}
@keyframes qnew{from{box-shadow:0 0 0 3px var(--ag)}to{box-shadow:0 0 0 0 transparent}}
@media(prefers-reduced-motion:reduce){.qnew{animation:none}}
```

---

## Prompt 3 · data-layout.js (exact layout data)

```
Create data-layout.js containing exactly these constants (global scope, no modules). They define the architecture canvas:
- ZN zones [x,y,w,h,title]
- ND nodes [id,x,y,w,h,kind,title,subtitle], in Layer 2 coordinates (Layer 2 is drawn at top 690px of a 1760×1690 canvas)
- HB and WF: Handbook Agent and Workflow Agent step lists
- UF: uFlow step list
- SYS: bank systems and their MCP tools
- EG edges (id: [points..., label]; a label starting "L:" sits left of a vertical segment)
- Layer 1 swimlane data: LCOL columns, cx(), lane y-ranges LY, uFlow nodes UQ, executor nodes XQ, handoff labels HL and the handoff-to-port mapping BMAP
Also define: const $=id=>document.getElementById(id); const J=o=>typeof o==='string'?o:JSON.stringify(o,null,2); const txt=(el,v)=>{el.textContent=v}; const C={uf:'var(--uf)',wk:'var(--wk)',ag:'var(--ag)',hu:'var(--hu)',sy:'var(--sy)',ok:'var(--ok)',st:'var(--st)'};

const ZN=[[195,70,205,250,'Frontend LZ'],[595,40,1160,416,'Ada LZ · Process Design project (design time) · ADK on Cloud Run'],[745,465,610,405,'Ada LZ · Process Execution (run time)'],[1495,465,260,420,'MCP servers · bank systems'],[20,895,1735,100,'Shared services · used by every agent, harness and MCP server']];
/* nodes: id,x,y,w,h,kind,title,sub */
const ND=[
['biz',20,140,150,110,'hu','Business + IT','process owners'],
['fe',215,100,170,80,'','Frontend','review front-end (web)'],
['be',215,210,170,90,'','Backend','upload, review, approve'],
['apx',425,90,130,230,'sy','Ada Apigee','A2A / REST entry · auth, quotas, keys, logs'],
['hb',620,70,300,225,'ag','Handbook Agent','orchestrator + sub-agents'],
['wf',960,70,300,225,'ag','Workflow Agent','builds the process package'],
['mreg',1500,70,240,230,'sy','MCP tool registry','Apigee API products + tool schemas'],
['src',620,315,170,126,'st','Process Sources','gs://process-sources'],
['hbk',805,315,170,126,'st','Process Handbooks','gs://process-handbooks'],
['pkg',990,315,170,126,'st','Process Packages','gs://process-packages'],
['rc',1175,315,280,134,'st','Reuse catalogue · agent registry','Cloud SQL · agent cards'],
['clk',20,690,150,100,'hu','Clerks','uFlow tasklist'],
['uf',205,470,345,400,'uf','uFlow (Camunda 7)','controls the workflow · outside Ada LZ'],
['apa',588,520,128,200,'sy','Ada Apigee','A2A entry to harnesses'],
['har',770,495,410,260,'ag','Process Agent Harness · cluster A','ADK · Cloud Run'],
['art',1200,500,145,140,'st','Artifacts · cluster A','Cloud Storage'],
['wk',770,775,410,80,'wk','Deterministic worker','exact call from the workflow config, no LLM'],
['mgw',1380,480,95,380,'sy','Ada Apigee · MCP gateway',''],
['dms',1510,488,230,120,'sy','System A · DMS','dms-mcp'],
['cm',1510,614,230,114,'sy','System B · Customer master','custmaster-mcp'],
['cb',1510,734,230,146,'sy','System C · Core banking','corebank-mcp'],
['log',35,910,260,78,'','Logging','Cloud Logging'],
['mon',315,910,260,78,'','Monitoring','alerts'],
['trc',595,910,260,78,'','Cloud Trace','one trace per run'],
['sec',875,910,260,78,'','Secret Manager','system credentials, API keys'],
['areg',1155,910,280,78,'','Artifact Registry','agent and harness images'],
['evl',1455,910,285,78,'','Eval datasets & results','golden sets, LLM-as-judge']];
const HB=['Load sources','Parse rows (code)','Extract steps, rules, systems','Find gaps','Assemble handbook JSON','Evaluation 1','Business approval'];
const WF=['Read approved handbook','Query reuse catalogue','Map steps to MCP tools','Write BPMN + DMN','Write agent configs','Evaluation 2','Business + IT approval','Deploy to uFlow'];
const UF=[['s1','1 Read request','worker'],['s2','2 Validate','DMN rule in uFlow'],['gw','complete?','gateway'],['s3','3 Extract data','agent · config S03'],['s4','4 Prepare outcome','agent · config S04'],['s5','5 Approve outcome','clerk task'],['s6','6 Write result','worker'],['end','Completed','']];
const HB=['Load sources','Parse rows (code)','Extract steps, rules, systems','Find gaps','Assemble handbook JSON','Evaluation 1','Business approval'];
const WF=['Read approved handbook','Query reuse catalogue','Map steps to MCP tools','Write BPMN + DMN','Write agent configs','Evaluation 2','Business + IT approval','Deploy to uFlow'];
const UF=[['s1','1 Read request','worker'],['s2','2 Validate','DMN rule in uFlow'],['gw','complete?','gateway'],['s3','3 Extract data','agent · config S03'],['s4','4 Prepare outcome','agent · config S04'],['s5','5 Approve outcome','clerk task'],['s6','6 Write result','worker'],['end','Completed','']];
const SYS={dms:['get_request · read','get_document · read'],cm:['get_customer_address · read'],cb:['create_change_draft · draft','commit_change · write (worker only)']};
const EG={
e1:[[170,190],[215,140]],e2:[[300,180],[300,210]],e3:[[385,255],[425,255]],e4:[[555,150],[620,150],'upload'],
e5:[[700,295],[700,315],'load'],e6:[[880,295],[880,315],'write'],e7:[[940,315],[940,305],[1000,305],[1000,295],''],
e8:[[1240,295],[1240,315],'reuse'],e9:[[1090,295],[1090,315],'publish'],e10:[[1260,120],[1500,120],'tool lookup'],
e11:[[1050,441],[1050,458],[380,458],[380,470],'deploy workflow config'],e12:[[1120,441],[1120,495],'L:config (read-only)'],
e13:[[1185,495],[1185,476],[1330,476],[1330,441],'agent cards'],e14:[[1620,300],[1620,458],[1427,458],[1427,480],'registered tools'],
e15:[[205,740],[170,740],''],e16:[[550,620],[590,620],'A2A'],e17:[[716,620],[770,620],'A2A'],
e18:[[1180,672],[1380,672],'MCP'],e19:[[1180,545],[1200,545],''],e20:[[550,815],[770,815],'external task'],e21:[[1180,815],[1380,815],'MCP'],
e22:[[1475,545],[1510,545],''],e23:[[1475,662],[1510,662],''],e24:[[1475,790],[1510,790],'']};
const LCOL=['start','s1','s2','gw','s3','s4','s5','s6','end'];
const cx=c=>170+LCOL.indexOf(c)*176+88;
const LY={uf:[20,130],wk:[140,240],ag:[250,350],hu:[360,470]};
const UQ={start:['Request arrives','','ev'],s1:['1 Read request','service task'],s2:['2 Validate','DMN, runs in uFlow'],gw:['complete?','','gwy'],s3:['3 Extract data','service task · A2A'],s4:['4 Prepare outcome','service task · A2A'],s5:['5 Approve','user task'],s6:['6 Write result','service task'],end:['End','','ev']};
const XQ={s1:['wk','Worker','DMS · get_request'],s3:['ag','Harness · orchestrator','sub-agents A + B · read'],s4:['ag','Harness · orchestrator','sub-agent C · draft'],s5:['hu','Clerk','approve DRAFT-5531'],s6:['wk','Worker','Core banking · commit (write)'],hbgw:['hu','Hand back','incomplete request'],hbs3:['hu','Hand back','low confidence']};
const HL={wk:['external task','complete'],ag:['A2A + config','A2A result'],hu:['user task','decision']};
const BMAP={s1:'ext',s6:'ext',s3:'a2a',s4:'a2a',s5:'ut',hbgw:'ut',hbs3:'ut'};const PMAP={ext:'wk',a2a:'apa',ut:'clk'};
```

---

## Prompt 4 · data-events.js (the event script)

```
Create data-events.js with exactly this code. build() fills the global array E with every event of the simulation: platform setup (phase 0), Handbook Agent (1), Workflow Agent (2) and the run (3). Branches: inc = #t1 checked (incomplete request → hand back at step 2), low = #t2 checked (confidence 0.62 → hand back at step 3). After the wait event, events with br:'ok' or br:'rej' run only on that approval branch. Above build(), declare "let E=[];", "const ev=o=>E.push(o);" and "const mcp=(sys,tool,caller,step,access,req,res)=>({sys,tool,caller,step,access,req,res});". Do not change any text or field.

Event fields:
- ph phase; tag + c: log tag and colour; msg
- on: node ids to highlight; pk: edges to animate ("-" = reverse)
- hs/ws: current Handbook/Workflow step index; hdone/wdone
- u0 then u: uFlow step statuses (rn running, dn done, fl failed); ol: orchestrator line 0–3
- reg: registry/store entries per node id; sysreg, harness, deploy flags
- call: MCP call shown as tools/call JSON; xt/xi/xo: detail title/input/output; d: case data
- hf: [column, direction dn|up|wk|hb|in, action text, packet label] for Layer 1 handoffs
- led: [from,to,what,via] for the handoff ledger
- run:1 marks where "Jump to run" stops; wait:1 pauses for Approve/Reject; end: result banner text

const CFG3='agent_config:\n  id: ACM-S03\n  harness: cluster-a\n  requires_harness: ">=2.3"\n  sub_agents: [doc-reader, address-validator]\n  tools:\n    - dms-mcp.get_document (read)\n    - custmaster-mcp.get_customer_address (read)\n  output: {new_address, effective_date, confidence}\n  hand_back: confidence < 0.7 → clerk\n  limits: {max_turns: 15, timeout_s: 120}';
function build(){
E=[];const inc=$('t1').checked,low=$('t2').checked;
ev({ph:0,tag:'Engineering',c:'sy',msg:'System teams register their MCP servers behind the Apigee MCP gateway: tools, schemas and access levels go into the MCP tool registry',on:['mreg','mgw','dms','cm','cb','sec'],pk:[['-e14','register']],reg:{mreg:['dms-mcp · 2 tools · read','custmaster-mcp · 1 tool · read','corebank-mcp · draft + write (worker only)']},sysreg:1,
xt:'MCP tool registry record',xo:{server:'corebank-mcp',gateway_path:'/mcp/corebank',api_product:'mcp-corebank',tools:[{name:'create_change_draft',access:'draft',allowed_callers:['sa-harness-cluster-a']},{name:'commit_change',access:'write',allowed_callers:['sa-det-worker']}],auth:'OAuth client credentials · secret in Secret Manager',status:'approved'}});
ev({ph:0,tag:'CI/CD',c:'sy',msg:'Agent images built, evaluated on golden sets and pushed to Artifact Registry; harness cluster A carries agent definitions A, B, C',on:['areg','evl','har','hb','wf'],reg:{areg:['handbook-agent:1.0.0','workflow-agent:1.0.0','harness-cluster-a:2.3.0']},harness:1,
xt:'Artifact Registry · harness image',xo:{image:'harness-cluster-a:2.3.0',agent_definitions:[{name:'doc-reader',mcp:['dms-mcp.get_document'],skills:['read-customer-letter']},{name:'address-validator',mcp:['custmaster-mcp.get_customer_address'],skills:['validate-postal-address']},{name:'outcome-drafter',mcp:['corebank-mcp.create_change_draft'],scripts:['format_change_request.py']}],eval:{golden_set:'cluster-a-gs-v3',score:0.95,threshold:0.9},rollout:'candidate 0% → promoted DEV → UAT → PRD'}});
ev({ph:0,tag:'Registry',c:'ok',msg:'Harness publishes its agent card (GET /agent/card); the reuse catalogue indexes sub-agents A, B, C',on:['har','rc'],pk:[['e13','agent card']],reg:{rc:['doc-reader @ cluster-a 2.3','address-validator @ cluster-a 2.3','outcome-drafter @ cluster-a 2.3']},
xt:'GET /agent/card → reuse catalogue row',xo:{name:'address-validator',harness:'cluster-a',endpoint:'apigee:/a2a/cluster-a',skills:['validate-postal-address'],mcp_tools:['custmaster-mcp.get_customer_address'],category:'address · validation',eval_score:0.96,reusable:true}});
/* phase 1 */
ev({ph:1,tag:'Business',c:'hu',msg:'Process owner uploads ACM.xlsx (6 rows, one per step) in the Frontend; it travels through Apigee to the Handbook Agent',on:['biz','fe','be','apx','hb','src'],pk:[['e1','ACM.xlsx'],['e2','upload'],['e3','upload'],['e4','ACM.xlsx'],['e5','store']],hs:0,reg:{src:['ACM/ACM.xlsx · gen 1']},
xt:'Upload → gs://process-sources',xi:{file:'ACM.xlsx',rows:6,via:'Frontend LZ → Apigee → Handbook Agent'},xo:{stored:'gs://process-sources/ACM/ACM.xlsx',generation:1},d:{source:'ACM.xlsx · 6 rows'}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Parser reads the 6 rows with code (no LLM) and gives each a src_ref',on:['hb','src'],pk:[['-e5','rows']],hs:1,
xt:'Parse row 5',xi:'| 3 | Extract data | Clerk | DMS, Customer master | read | letter → new address |',xo:{step_id:'ACM-S03',seq:3,actor:'Clerk',systems_raw:'DMS, Customer master',access:'read',src_ref:'ACM.xlsx#Steps!R5'}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Extractor proposes step types and looks up every named system in the MCP tool registry',on:['hb','mreg'],hs:2,
xt:'Extract steps, rules, systems',xi:{systems_named:['DMS','Customer master','Core banking']},xo:{step_types:{S1:'deterministic',S2:'rule',S3:'agentic',S4:'agentic',S5:'human',S6:'deterministic'},registry_matches:['dms-mcp','custmaster-mcp','corebank-mcp'],rule_S2:'signature present AND address filled → complete'}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Gap finder raises 1 question: who approves step 5?',on:['hb'],hs:3,xt:'Find gaps',xo:{open_questions:[{id:'Q1',step:'S5',question:'Which role approves the outcome?'}]}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Assembler writes handbook JSON v1.0 (draft) with every statement traced to a row',on:['hb','hbk'],pk:[['e6','handbook v1.0']],hs:4,reg:{hbk:['ACM v1.0 · draft']},
xt:'gs://process-handbooks/ACM/v1.0/handbook.json',xo:{handbook_id:'HB-ACM',version:'1.0',status:'draft',steps:6,traced:'100%'},d:{handbook:'ACM v1.0 · draft'}});
ev({ph:1,tag:'Evaluation 1',c:'wk',msg:'Hard gates pass and the LLM judge scores 0.93',on:['hb','evl'],hs:5,xt:'Evaluation 1',xo:{schema_valid:true,rows_covered:'6/6',traced:'100%',llm_judge:0.93,result:'pass → in_review'}});
ev({ph:1,tag:'Business',c:'hu',msg:'Process owner answers Q1 in the Frontend and approves handbook ACM v1.0',on:['biz','fe','be','apx','hb','hbk','log'],pk:[['e1','approve'],['e2','approve'],['e3','approve'],['e4','approve']],hs:6,hdone:1,reg:{hbk:['ACM v1.0 · approved'],log:['audit · handbook approved']},
xt:'Handbook approved',xo:{handbook:'ACM v1.0',status:'approved',approved_by:'process owner',hash:'sha256:9f2c…',audit:'Cloud Logging'},d:{handbook:'ACM v1.0 · approved'}});
/* phase 2 */
ev({ph:2,tag:'Workflow',c:'ag',msg:'Workflow Agent reads the approved handbook',on:['wf','hbk'],pk:[['e7','handbook v1.0']],ws:0,xt:'Read handbook',xo:{steps:6,agentic:['S3','S4'],deterministic:['S1','S6'],rule:['S2'],human:['S5']}});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Reuse catalogue: doc-reader, address-validator and outcome-drafter already exist on cluster A',on:['wf','rc'],pk:[['-e8','matches']],ws:1,
xt:'Query reuse catalogue',xi:{needs:['read customer letter','validate address','draft core banking change']},xo:{matches:['doc-reader','address-validator','outcome-drafter'],harness:'cluster-a 2.3',new_agents_needed:0}});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Maps steps to registered MCP tools; agents get read and draft only, the write goes to the worker',on:['wf','mreg'],pk:[['e10','lookup']],ws:2,
xt:'Map steps to MCP tools',xo:{S1:'dms-mcp.get_request · worker',S3:['dms-mcp.get_document','custmaster-mcp.get_customer_address'],S4:'corebank-mcp.create_change_draft',S6:'corebank-mcp.commit_change · worker only'}});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Writes the BPMN workflow (6 steps + gateway) and the DMN table for step 2',on:['wf'],ws:3,xt:'workflow.bpmn (extract)',
xo:'<serviceTask id="S1" camunda:topic="det-worker"/>\n<businessRuleTask id="S2" camunda:decisionRef="acm_complete"/>\n<exclusiveGateway id="GW1" name="complete?"/>\n<serviceTask id="S3" camunda:topic="agent-a2a" agentConfig="ACM-S03"/>\n<serviceTask id="S4" camunda:topic="agent-a2a" agentConfig="ACM-S04"/>\n<userTask id="S5" camunda:candidateGroups="backoffice-lead"/>\n<serviceTask id="S6" camunda:topic="det-worker"/>'});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Writes agent configs ACM-S03 and ACM-S04, one per agentic step',on:['wf'],ws:4,xt:'agents/ACM-S03.yaml',xo:CFG3,d:{agent_configs:'ACM-S03, ACM-S04'}});
ev({ph:2,tag:'Evaluation 2',c:'wk',msg:'Package checks pass',on:['wf','evl'],ws:5,xt:'Evaluation 2',xo:{bpmn_valid:true,every_agentic_step_has_config:true,tools_registered:true,harness_compatible:'cluster-a 2.3',write_only_by_worker:true,result:'pass'}});
ev({ph:2,tag:'Business + IT',c:'hu',msg:'Business and IT approve in the Frontend; package ACM-pkg v1.0 is published',on:['biz','fe','be','wf','pkg','log'],pk:[['e9','ACM-pkg v1.0']],ws:6,reg:{pkg:['ACM-pkg v1.0 · approved'],log:['audit · package approved']},
xt:'gs://process-packages/ACM/v1.0/manifest.json',xo:{package:'ACM-pkg v1.0',files:['workflow.bpmn','acm_complete.dmn','agents/ACM-S03.yaml','agents/ACM-S04.yaml'],traces_to:'handbook ACM v1.0',requires:{harness:'cluster-a >=2.3'}},d:{package:'ACM-pkg v1.0'}});
ev({ph:2,tag:'Deploy',c:'uf',msg:'Workflow config deployed to uFlow (mechanism still open in the design)',on:['pkg','uf'],pk:[['e11','BPMN + DMN']],ws:7,wdone:1,deploy:1,xt:'Deploy to uFlow',xo:{process_key:'ACM',version:1,deployed:true}});
/* phase 3 */
ev({ph:3,run:1,tag:'uFlow',c:'uf',msg:'Case CASE-1042 arrives; uFlow starts process ACM v1',on:['uf','trc'],u:{start:'rn'},reg:{trc:['trace CASE-1042']},d:{case:'CASE-1042'},xt:'Process instance started',xo:{process:'ACM',version:1,business_key:'CASE-1042'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s1','dn','','S1 task'],led:['uFlow','Deterministic worker','external task S1 (topic det-worker, case_id)','Camunda external task'],msg:'Step 1 is deterministic: uFlow publishes an external task; the worker picks it up',u0:{start:'dn'},on:['uf','wk'],pk:[['e20','S1 task']],u:{s1:'rn'},xt:'External task S1',xi:{topic:'det-worker',activity:'S1',variables:{case_id:'CASE-1042'}},xo:'locked by det-worker'});
ev({ph:3,tag:'Worker',c:'wk',hf:['s1','wk','MCP → DMS get_request'],led:['Deterministic worker','DMS','tools/call get_request','MCP via Apigee gateway'],msg:'Worker calls DMS through the MCP gateway: get_request (no LLM)',on:['wk','mgw','dms','sec'],pk:[['e21','MCP'],['e22','get_request']],call:mcp('dms','get_request','sa-det-worker','S1','read',{case_id:'CASE-1042'},{request_document_id:'DOC-88213',request_type:'address change',signature:true}),d:{request_doc:'DOC-88213'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s1','up','','result'],led:['Deterministic worker','uFlow','complete task S1 + request_document_id','Camunda REST'],msg:'Worker completes the task; step 1 done',on:['uf','wk'],pk:[['-e20','result']],u:{s1:'dn'},xt:'Complete external task S1',xi:{variables:{request_document_id:'DOC-88213'}},xo:'ok'});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s2','in'],led:['uFlow','uFlow','DMN acm_complete evaluated, no handoff','inside the engine'],msg:'Step 2 is a rule: uFlow evaluates the DMN table itself',on:['uf'],u:{s2:'rn'},xt:'DMN acm_complete',xi:{signature:!inc,address_field:'filled'},xo:{result:inc?'incomplete':'complete'}});
if(inc){
ev({ph:3,tag:'uFlow',c:'uf',hf:['gw','hb','','hand back'],led:['uFlow','Clerk','hand-back task: incomplete request','uFlow tasklist'],msg:'Rule result: incomplete. uFlow hands the case back to a clerk',on:['uf','clk'],pk:[['e15','hand back']],u:{s2:'dn',gw:'fl',hb:'rn'},d:{complete:'no'}});
ev({ph:3,tag:'Human',c:'hu',msg:'Clerk takes over from the tasklist',on:['clk','log'],u:{hb:'dn'},reg:{log:['audit · handed back at S2']},end:'Handed back at step 2: the request was incomplete. No agent and no write were involved.'});return}
ev({ph:3,tag:'uFlow',c:'uf',msg:'Rule result: complete, continue',on:['uf'],u:{s2:'dn',gw:'rn'},d:{complete:'yes'}});
ev({ph:3,tag:'uFlow → A2A',c:'uf',hf:['s3','dn','A2A task received','A2A + S03'],led:['uFlow','Execution Agent','A2A message/stream: step input + agent config ACM-S03','Apigee A2A'],msg:'Step 3 is agentic: uFlow calls harness cluster A through Apigee (A2A) with the step input and agent config ACM-S03',u0:{gw:'dn'},on:['uf','apa','har','orc'],pk:[['e16','A2A'],['e17','S03']],u:{s3:'rn'},ol:0,
xt:'POST /agent/stream (A2A)',xi:{jsonrpc:'2.0',method:'message/stream',params:{message:{role:'user',parts:[{kind:'data',data:{case_id:'CASE-1042',step_id:'ACM-S03',agent_config:'gs://process-packages/ACM/v1.0/agents/ACM-S03.yaml',input:{request_document_id:'DOC-88213'}}}]}}},xo:{task_id:'t-7781',status:'working'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','load config ACM-S03'],led:['Execution Agent','Package store','read agents/ACM-S03.yaml','GCS, read-only'],msg:'Orchestrator loads agent config ACM-S03 read-only from the package store',on:['har','orc','pkg'],pk:[['e12','ACM-S03.yaml']],ol:0,xt:'Load agent config ACM-S03',xi:'gs://process-packages/ACM/v1.0/agents/ACM-S03.yaml',xo:CFG3});
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','delegate → A, B'],led:['Orchestrator','Sub-agents A, B','delegate tasks','inside the harness'],msg:'Orchestrator splits the work between sub-agents A and B',on:['har','orc','sA','sB'],ol:1,xt:'Plan and delegate',xo:{plan:[{to:'A · doc-reader',task:'extract address and date from DOC-88213'},{to:'B · address-validator',task:'compare with current address, validate'}]}});
ev({ph:3,tag:'Agent A',c:'ag',hf:['s3','wk','A: MCP → DMS'],led:['Sub-agent A','DMS','tools/call get_document (read)','MCP via Apigee gateway'],msg:'Sub-agent A reads the letter from DMS through the MCP gateway',on:['har','sA','mgw','dms','sec'],pk:[['e18','MCP'],['e22','get_document']],ol:1,call:mcp('dms','get_document','sa-harness-cluster-a','S03','read',{document_id:'DOC-88213'},{doc_id:'DOC-88213',pages:2,text:'…please update my address to 12 MG Road, Pune 411001 from 1 January 2027…'})});
ev({ph:3,tag:'Agent B',c:'ag',hf:['s3','wk','B: MCP → customer master'],led:['Sub-agent B','Customer master','tools/call get_customer_address (read)','MCP via Apigee gateway'],msg:'Sub-agent B reads the current address from customer master and validates the new one',on:['har','sB','mgw','cm','sec'],pk:[['e18','MCP'],['e23','get_customer_address']],ol:1,call:mcp('cm','get_customer_address','sa-harness-cluster-a','S03','read',{customer_id:'C-55120'},{current_address:'4 FC Road, Pune 411004'})});
if(low){
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','combine: 0.62 < 0.7'],msg:'Orchestrator combines results: confidence 0.62 < 0.7, so the hand-back rule applies',on:['har','orc'],ol:2,xt:'Combine and check',xo:{confidence:0.62,reason:'effective date unclear',decision:'hand back'},d:{confidence:'0.62'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','up','','hand back'],led:['Execution Agent','uFlow','A2A status input-required: hand back, low confidence','A2A response via Apigee'],msg:'Harness returns a hand-back over A2A',on:['har','apa','uf'],pk:[['-e17','hand back'],['-e16','A2A']],ol:3,u:{s3:'fl'},xt:'A2A response',xo:{task_id:'t-7781',status:'input-required',hand_back:{to_role:'clerk',reason:'low confidence'}}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s3','hb','','clerk task'],led:['uFlow','Clerk','hand-back task: low confidence on step 3','uFlow tasklist'],msg:'uFlow sends the case to a clerk',on:['uf','clk'],pk:[['e15','task']],u:{hb:'rn'},xt:'A2A response',xo:{task_id:'t-7781',status:'input-required',hand_back:{to_role:'clerk',reason:'low confidence'}}});
ev({ph:3,tag:'Human',c:'hu',msg:'Clerk completes the extraction manually',on:['clk','log'],u:{hb:'dn'},reg:{log:['audit · handed back at S3']},end:'Handed back at step 3: the agent was not confident enough. Nothing was written.'});return}
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','combine: 0.94 ✓'],led:['Execution Agent','Artifacts bucket','write result.json','GCS'],msg:'Orchestrator combines and checks: confidence 0.94; result artifact saved',on:['har','orc','art'],pk:[['e19','result.json']],ol:2,reg:{art:['CASE-1042/S03/result.json']},xt:'Combine and check',xo:{new_address:'12 MG Road, Pune 411001',effective_date:'2027-01-01',confidence:0.94,decision:'return result'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s3','up','','result'],led:['Execution Agent','uFlow','A2A result: address, date, confidence 0.94','A2A response via Apigee'],msg:'Result returned to uFlow over A2A; step 3 done',on:['har','apa','uf','trc'],pk:[['-e17','result'],['-e16','A2A']],ol:3,u:{s3:'dn'},reg:{trc:['S03 · 3 LLM · 2 MCP · 6.1k tokens']},
xt:'A2A response',xo:{task_id:'t-7781',status:'completed',artifact:{new_address:'12 MG Road, Pune 411001',effective_date:'2027-01-01',confidence:0.94}},d:{new_address:'12 MG Road, Pune 411001',effective_date:'2027-01-01'}});
ev({ph:3,tag:'uFlow → A2A',c:'uf',hf:['s4','dn','A2A task received','A2A + S04'],led:['uFlow','Execution Agent','A2A message/stream: input + agent config ACM-S04','Apigee A2A'],msg:'Step 4 is agentic: uFlow calls the harness with agent config ACM-S04',on:['uf','apa','har','orc'],pk:[['e16','A2A'],['e17','S04']],u:{s4:'rn'},ol:0,xt:'POST /agent/stream (A2A)',xi:{step_id:'ACM-S04',agent_config:'agents/ACM-S04.yaml',input:{customer_id:'C-55120',new_address:'12 MG Road, Pune 411001'}},xo:{task_id:'t-7782',status:'working'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s4','wk','load config ACM-S04'],led:['Execution Agent','Package store','read agents/ACM-S04.yaml','GCS, read-only'],msg:'Orchestrator loads agent config ACM-S04 read-only from the package store',on:['har','orc','pkg'],pk:[['e12','ACM-S04.yaml']],ol:0,xt:'Load agent config ACM-S04',xi:'gs://process-packages/ACM/v1.0/agents/ACM-S04.yaml',xo:'agent_config:\n  id: ACM-S04\n  harness: cluster-a\n  requires_harness: ">=2.3"\n  sub_agents: [outcome-drafter]\n  tools:\n    - corebank-mcp.create_change_draft (draft)\n  output: {draft_id, summary}\n  hand_back: draft rejected by system → clerk\n  limits: {max_turns: 8, timeout_s: 60}'});
ev({ph:3,tag:'Execution',c:'ag',hf:['s4','wk','delegate → C'],led:['Orchestrator','Sub-agent C','delegate task','inside the harness'],msg:'Orchestrator delegates the draft to sub-agent C',on:['har','orc','sC'],ol:1,xt:'Plan and delegate',xo:{plan:[{to:'C · outcome-drafter',task:'create a change draft in core banking for the new address'}]}});
ev({ph:3,tag:'Agent C',c:'ag',hf:['s4','wk','C: MCP → core banking (draft)'],led:['Sub-agent C','Core banking','tools/call create_change_draft (draft)','MCP via Apigee gateway'],msg:'Sub-agent C creates a change draft in core banking: a draft only, no final write',on:['har','sC','mgw','cb','sec'],pk:[['e18','MCP'],['e24','create_change_draft']],ol:1,call:mcp('cb','create_change_draft','sa-harness-cluster-a','S04','draft',{customer_id:'C-55120',change:{address:'12 MG Road, Pune 411001',effective:'2027-01-01'}},{draft_id:'DRAFT-5531',status:'pending_approval'}),d:{draft:'DRAFT-5531'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s4','wk','check draft ✓'],led:['Execution Agent','Artifacts bucket','write result.json (draft summary)','GCS'],msg:'Orchestrator checks the draft and saves the result artifact',on:['har','orc','art'],pk:[['e19','result.json']],ol:2,reg:{art:['CASE-1042/S04/result.json']},xt:'Combine and check',xo:{draft_id:'DRAFT-5531',status:'pending_approval',summary:'Change address from 4 FC Road to 12 MG Road from 1 Jan 2027',decision:'return result'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s4','up','','result'],led:['Execution Agent','uFlow','A2A result: DRAFT-5531','A2A response via Apigee'],msg:'Result returned to uFlow; step 4 done',on:['har','apa','uf','trc'],pk:[['-e17','result'],['-e16','A2A']],ol:3,u:{s4:'dn'},reg:{trc:['S04 · 1 LLM · 1 MCP · 1.8k tokens']},xt:'A2A response',xo:{task_id:'t-7782',status:'completed',artifact:{draft_id:'DRAFT-5531'}}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s5','dn','','user task'],led:['uFlow','Clerk','user task: approve DRAFT-5531','uFlow tasklist'],msg:'Step 5 is a human task: it appears in the clerks\' tasklist',on:['uf','clk'],pk:[['e15','user task']],u:{s5:'rn'},xt:'uFlow user task',xi:{task:'Approve outcome',group:'backoffice-lead',draft:'DRAFT-5531'},xo:'waiting'});
ev({ph:3,wait:1,tag:'Human',c:'hu',hf:['s5','wk','waiting for decision'],msg:'Waiting for the clerk to approve or reject…',on:['clk']});
ev({br:'ok',ph:3,tag:'Human',c:'hu',hf:['s5','up','','approved'],led:['Clerk','uFlow','decision: approved','tasklist complete'],msg:'Clerk approves DRAFT-5531',on:['clk','uf','log'],pk:[['-e15','approved']],u:{s5:'dn'},reg:{log:['audit · S5 approved']},d:{approved_by:'back-office lead'}});
ev({br:'ok',ph:3,tag:'uFlow',c:'uf',hf:['s6','dn','','S6 task'],led:['uFlow','Deterministic worker','external task S6 (draft_id)','Camunda external task'],msg:'Step 6 is deterministic: external task for the worker',on:['uf','wk'],pk:[['e20','S6 task']],u:{s6:'rn'},xt:'External task S6',xi:{topic:'det-worker',variables:{draft_id:'DRAFT-5531'}},xo:'locked by det-worker'});
ev({br:'ok',ph:3,tag:'Worker',c:'wk',hf:['s6','wk','MCP → core banking commit'],led:['Deterministic worker','Core banking','tools/call commit_change (write)','MCP via Apigee gateway'],msg:'Worker commits the change in core banking: the only write, and only the worker may make it',on:['wk','mgw','cb','sec'],pk:[['e21','MCP'],['e24','commit_change']],call:mcp('cb','commit_change','sa-det-worker','S6','write',{draft_id:'DRAFT-5531'},{change_id:'CHG-90017',status:'committed'}),d:{committed:'CHG-90017'}});
ev({br:'ok',ph:3,tag:'uFlow',c:'uf',hf:['s6','up','','done'],led:['Deterministic worker','uFlow','complete task S6 → end event','Camunda REST'],msg:'Case CASE-1042 completed',on:['uf','trc','log','mon'],pk:[['-e20','done']],u:{s6:'dn',end:'rn'},reg:{trc:['CASE-1042 completed · ≈7.9k tokens'],log:['audit · case completed']},
xt:'Run record',xo:{trace:'CASE-1042',package:'ACM-pkg v1.0',handbook:'ACM v1.0',steps:{uflow_rule:1,worker:2,agent:2,human:1},mcp_calls:5,writes:[{tool:'corebank-mcp.commit_change',by:'sa-det-worker'}]},
end:'Completed. uFlow ran 1 rule, the worker 2 steps, the harness 2 agentic steps and a clerk 1 approval. Agents only read and drafted; the worker made the one write.'});
ev({br:'rej',ph:3,tag:'Human',c:'hu',hf:['s5','up','','rejected'],led:['Clerk','uFlow','decision: rejected → hand back','tasklist complete'],msg:'Clerk rejects the draft; the case is handed back',on:['clk','uf','log'],pk:[['-e15','rejected']],u:{s5:'fl',hb:'dn'},reg:{log:['audit · S5 rejected']},end:'Rejected at step 5: the human approval stopped the agent\'s draft from being written.'});
}
```

---

## Prompt 5 · data-questions.js (questions, gaps, stop order)

```
Create data-questions.js with exactly these constants:
- QC: question categories, including Scalability
- QN: display names of every question stop: the architecture boxes; Layer 1 steps "L-s1".."L-s6"; the decision "L-gw"; the hand-back "L-hb"; and the three handoff contracts "X-ext", "X-a2a", "X-ut"
- Q: questions per stop, as [category, question, who to ask]. Never reorder or insert into these arrays: a question's id is "<stop>:<index>", and saved statuses and removals use that id. Add new questions only at the end.
- GQ: general questions not tied to a box (id "g:<index>")
- GAPS: [severity, area, gap text, stop id], with helpers GCAT, gapsFor() and gapEl(). gapsFor and gapEl read the globals qCat and QL that questions.js defines.
- QORD: the suggested order of the 38 question stops

const QC={fea:'Feasibility',arc:'Architecture',grd:'Guardrails',pol:'Policy',acc:'Access',fmt:'Format',dep:'Deployment',cr:'CR (change request)',scl:'Scalability',ovr:'Overall architecture feasibility'};
const QN={biz:'Business + IT',fe:'Frontend',be:'Backend',apx:'Ada Apigee (entry)',hb:'Handbook Agent',wf:'Workflow Agent',mreg:'MCP tool registry',src:'Process Sources',hbk:'Process Handbooks',pkg:'Process Packages',rc:'Reuse catalogue',clk:'Clerks',uf:'uFlow',apa:'Ada Apigee (A2A)',har:'Process Agent Harness',art:'Artifacts bucket',wk:'Deterministic worker',mgw:'Apigee MCP gateway',dms:'System A · DMS',cm:'System B · Customer master',cb:'System C · Core banking',log:'Logging',mon:'Monitoring',trc:'Cloud Trace',sec:'Secret Manager',areg:'Artifact Registry',evl:'Eval datasets & results','L-s1':'Step 1 · Read request','L-s2':'Step 2 · Validate (DMN)','L-s3':'Step 3 · Extract data','L-s4':'Step 4 · Prepare outcome','L-s5':'Step 5 · Approve','L-s6':'Step 6 · Write result','L-gw':'Decision · complete?','L-hb':'Hand back to clerk','X-ext':'Handoff · Camunda external task','X-a2a':'Handoff · A2A via Apigee','X-ut':'Handoff · uFlow user task'};
const Q={
biz:[['pol','Who is the single accountable process owner for each process, and who may approve a handbook versus a process package?','Business sponsor'],['fea','Do subject-matter experts have enough time for two review rounds on each of the 6 processes in year 1?','Business sponsor'],['cr','How does a business-requested process change enter the flow: as a new handbook version, a formal CR, or both?','Change management']],
fe:[['arc','Is the review front-end a new build or part of an existing bank portal, and which Frontend LZ standards apply?','Platform architect'],['fmt','Do reviewers see a readable view generated from the handbook JSON, with comments attached to individual fields?','Business analyst'],['acc','Which SSO groups can upload sources, comment and approve?','IAM team']],
be:[['arc','Does the backend store review state itself, or only in Cloud Storage object versions and Session Storage?','Platform architect'],['grd','How are uploads checked (malware scan, file type, size limit) before any agent reads them?','Security'],['scl','How many concurrent reviewers and uploads must the backend handle at peak?','Platform architect']],
apx:[['scl','What peak upload and review traffic is expected through the design-time entry, and are file-size limits set?','Apigee team'],['acc','Which authentication flow connects the Frontend to the agents (OAuth, mTLS), and is the end-user identity passed through for audit?','Apigee team'],['pol','What quotas and rate limits apply per user and per team?','Apigee team'],['arc','Do design-time calls use A2A or plain REST through Apigee?','Platform architect']],
hb:[['scl','How long does one handbook take to generate, and can several processes be handled in parallel?','Agent engineering'],['fea','Is one Excel template (one row per step) fixed for all 6 processes, and who owns it?','Business analyst'],['fmt','Who signs off handbook JSON schema v1, and in what format is the readable view produced?','Platform architect'],['grd','Is every handbook statement traced to a source row, so invented steps are caught before review?','Agent engineering'],['pol','Is personal data in the source sheets masked before any LLM call?','Data protection'],['dep','Are model and prompt versions pinned, and is a prompt change released through candidate, evaluation and promotion?','Agent engineering']],
wf:[['scl','How long does package generation take, and how will it scale towards hundreds of processes?','Agent engineering'],['fea','Can the agent generate Camunda 7 BPMN and DMN that uFlow accepts without manual fixes?','uFlow team'],['arc','Does the Workflow Agent also draft skills for engineering, or only the workflow config and agent configs?','Platform architect'],['grd','Is the agent restricted to tools in the MCP registry and agents in the current harness image?','Agent engineering'],['cr','When a step needs a sub-agent that does not exist yet, is the package blocked, or is a CR raised to engineering?','Change management']],
mreg:[['arc','Is the MCP tool registry only a set of Apigee API products, or a separate catalogue that also stores tool schemas?','Apigee team'],['acc','How are allowed callers enforced per tool and per step, and not only per cluster service account?','Security'],['pol','Who approves registering a new tool, and is a stricter approval required for write tools?','Security'],['fmt','Which tool schema standard is used (JSON Schema version, naming convention, access-level field)?','Integration team']],
src:[['fmt','Can "step sheets (Excel/CSV)" be added to gs://process-sources? The design currently lists only ADONIS exports, interviews and documents.','Platform architect'],['pol','Which retention period and data classification apply to uploaded sources?','Data protection'],['acc','Who can upload or replace a source file, and is every upload logged?','IAM team']],
hbk:[['fmt','What is the versioning rule (minor versus major version), and is a content hash stored with each version?','Platform architect'],['pol','Who can see draft handbooks before they are approved?','Business sponsor'],['grd','Is an approved handbook locked, so that only a new version can change it?','Platform architect']],
pkg:[['dep','How is the workflow config deployed to uFlow? The design marks this as open.','uFlow team'],['arc','How is compatibility between a package and a harness image version checked (for example requires_harness)?','Platform architect'],['cr','How is a package rolled back, and what happens to cases still running on the old version?','Change management']],
rc:[['scl','Will Cloud SQL connection limits and query load hold as more harnesses and agents read the catalogue?','Platform architect'],['arc','Is there one central agent library, or is each agent copied into every cluster image that needs it?','Platform architect'],['fmt','Which agent card fields are mandatory for reuse (category, evaluation score, tools, owner)?','Agent engineering'],['ovr','The reuse catalogue on Cloud SQL is marked "proposed". Is it confirmed for year 1?','Platform architect']],
clk:[['pol','Is four-eyes approval required, and what is the target turnaround time for clerk tasks?','Business sponsor'],['fmt','What does a clerk see for an agent output: evidence, confidence score and links to sources?','Business analyst'],['acc','Which clerk groups can see which processes and customers in the tasklist?','IAM team']],
uf:[['scl','What peak volume must uFlow handle (instances started per hour, instances active at once), and has it been load-tested at that level?','uFlow team'],['scl','How many external-task workers fetch in parallel, and which fetch-and-lock size, lock duration and backoff are configured?','uFlow team'],['scl','Is the Camunda job executor clustered across several nodes, and how is the shared database sized for runtime and history tables?','uFlow team'],['scl','Which history level and history-cleanup (time-to-live) policy keeps the database small as volumes grow?','uFlow team'],['scl','Are async continuations set before agentic and system steps, so one slow call does not hold a database transaction open?','uFlow team'],['fea','What is the support horizon for Camunda 7 in uFlow, and what is the upgrade path?','uFlow team'],['arc','Are agentic steps run as external tasks or as synchronous calls, and which timeouts apply to long agentic steps?','uFlow team'],['arc','How does uFlow pass the agent config reference to the harness (process variable or request header)?','uFlow team'],['dep','How are process versions deployed, and how are running instances migrated when a package changes?','uFlow team']],
apa:[['scl','What throughput and latency limits apply to Apigee for A2A traffic at peak, including long streaming connections?','Apigee team'],['acc','How does uFlow authenticate to Apigee A2A (service account, mTLS)?','Apigee team'],['arc','Is the A2A call synchronous, streaming (message/stream) or asynchronous with a callback for long steps?','Platform architect']],
har:[['scl','What are the Cloud Run settings per harness (min and max instances, concurrency, CPU and memory, request timeout), and how are cold starts handled?','Platform architect'],['scl','Which model quota (requests and tokens per minute) is reserved per cluster, and what happens when it runs out: queue, retry or hand back?','Agent engineering'],['scl','As the number of processes grows, when is a cluster split, and is there a limit on agents or tools per harness image?','Platform architect'],['arc','What happens when the model endpoint is unavailable: retry, fallback model or hand back?','Agent engineering'],['grd','How are agents protected against instructions hidden in customer documents (prompt injection)?','Security'],['arc','How are processes grouped into clusters, and how many clusters are expected?','Platform architect'],['grd','Are maximum turns, timeouts and token budgets enforced from the agent config?','Agent engineering'],['grd','How does an approval inside a step work: does the harness pause, create a uFlow task and resume?','Agent engineering'],['dep','Does a new harness image trigger re-evaluation of every process in that cluster?','Agent engineering'],['acc','With one service account per harness, how is a read-only step prevented from writing?','Security']],
art:[['scl','How many artifacts are kept per case, and is a lifecycle rule set to archive or delete old objects?','Platform architect'],['pol','Which retention period, personal-data rules and encryption (CMEK) apply to the artifact buckets?','Data protection'],['acc','Only the cluster harness writes artifacts. Who else may read them, for example clerks through the review UI?','IAM team']],
wk:[['scl','How does the worker scale out (instances, concurrency per instance), and what back-pressure applies when a system of record is slow?','Integration team'],['fea','Where does the deterministic worker run (GKE, Cloud Run or an existing integration platform)? The design marks this as open.','Platform architect'],['arc','Is the worker a Camunda external-task client, and are its writes idempotent when a task is retried?','Integration team'],['grd','Is the worker the only component allowed to write to systems of record?','Security']],
mgw:[['scl','Can the MCP gateway handle peak tool-call rates, and is a rate limit set per system so agents cannot overload a system of record?','Apigee team'],['grd','Does the gateway enforce tool policy per step (caller, step and access level)?','Apigee team'],['pol','Are request and response payloads logged, and is personal data masked in those logs?','Data protection'],['fea','How much latency does the gateway add to each MCP call?','Apigee team']],
dms:[['scl','What request rate can DMS serve for document reads at peak?','System owner'],['grd','Are documents treated as untrusted input, so text inside a letter cannot change what the agent does?','Security'],['fea','Does DMS expose an API that can be wrapped as an MCP server, and which team builds that server?','System owner'],['acc','Is the DMS read scope limited to the documents of the current case?','Security']],
cm:[['scl','What request rate can customer master serve for address lookups at peak?','System owner'],['acc','Is access read-only, with field-level filtering of customer data?','Security'],['fea','Is there an API to look up the current address with acceptable latency?','System owner']],
cb:[['scl','What write rate and concurrency limits does core banking accept for drafts and commits?','System owner'],['grd','Does core banking support a separate draft step before commit?','System owner'],['pol','Which controls apply to write tools (four-eyes, amount or field limits)?','Security'],['cr','What are the change windows and the CR process for the core banking MCP server?','Change management']],
log:[['scl','What log volume per case is expected, and what does it cost at peak volume?','Ops / SRE'],['pol','How long is the audit log kept, and is it immutable?','Data protection'],['fmt','Is there one structured log format (case ID, step, agent, tool, decision) across uFlow, the harnesses and the MCP servers?','Ops / SRE']],
mon:[['scl','Which capacity metrics trigger alerts (external-task backlog, quota errors, latency, Cloud Run max instances reached)?','Ops / SRE'],['dep','Which team owns alerts and on-call support for agents and harnesses?','Ops / SRE'],['fea','Are dashboards per process (volume, hand-back rate, cost per case) planned for the business owners?','Business sponsor']],
trc:[['fmt','Is there one trace per case across uFlow, the harness and MCP calls, and how is the trace ID passed along?','Ops / SRE'],['scl','How long are traces kept, and what share of cases is sampled at peak volume?','Ops / SRE'],['pol','Can traces or span attributes contain customer data or prompt text, and if so how is it masked?','Data protection']],
sec:[['acc','Who owns system credentials and API keys, and how often are they rotated?','Security'],['grd','Do agents ever see a secret, or do only the MCP gateway and the worker fetch credentials at call time?','Security'],['acc','Which service accounts can read which secrets, and is that access reviewed per environment (DEV, UAT, PRD)?','IAM team']],
areg:[['dep','Are images signed and scanned for vulnerabilities before promotion?','Security'],['cr','Which harness image changes need a CR, and how is an image version tied to the process packages that use it?','Change management'],['pol','How long are old images kept, so a past case can be reproduced or rolled back?','Platform architect']],
evl:[['scl','Can evaluation runs finish within the release window as golden sets grow?','Agent engineering'],['fea','What ground truth exists for process execution (for example real processed cases), and how large are the golden sets?','Agent engineering'],['pol','Does model risk management sign off the evaluation thresholds?','Model risk']],
'L-s1':[['arc','Which retry policy applies to the external task, and is the read call safe to repeat?','uFlow team'],['fmt','Which case variables does the worker return to uFlow, and is there a schema for them?','uFlow team'],['grd','What happens if the DMS document is missing or unreadable: a BPMN error, an incident, or a hand-back?','Business analyst']],
'L-s2':[['fmt','The DMN table is generated by an agent. Who checks that the rules are correct before release?','Business analyst'],['arc','Which inputs must be present for the rule to pass, and are they all available as uFlow variables at this point?','Business analyst'],['cr','When the rule changes, is a new DMN version deployed on its own or only with a new package version?','uFlow team']],
'L-s3':[['scl','What happens to the A2A call and the external-task lock when the harness is already at maximum instances?','uFlow team'],['grd','Who sets the hand-back confidence threshold for each agentic step?','Business sponsor'],['arc','Does the A2A timeout fit inside the uFlow external-task lock duration?','uFlow team']],
'L-s4':[['grd','The agent may only create a draft. Does the target system support drafts for this change?','System owner'],['pol','Is the drafted outcome kept as evidence even when the clerk rejects it?','Data protection'],['fea','What accuracy must the draft reach to save clerk time, and how is it measured?','Business sponsor']],
'L-s5':[['pol','Who approves the outcome, is four-eyes required, and which evidence is shown to the approver?','Business sponsor'],['scl','How many approval tasks per day are expected, and how many clerks are needed at peak?','Business sponsor'],['fmt','What exactly does the approval form show: the draft, the evidence, the confidence and the sources?','Business analyst']],
'L-s6':[['grd','Is the commit run only after approval, with draft_id used as the idempotency key?','Integration team'],['arc','If the commit times out, how is a partial write detected and reported back to uFlow?','Integration team'],['pol','Which identity is recorded in the core banking audit trail: the worker, the approving clerk, or both?','Security']],
'L-gw':[['arc','Where does the "complete?" decision run: in the DMN table, a BPMN gateway condition, or the worker?','uFlow team'],['fmt','Which variables does the gateway read, and are their names and values part of the package schema?','Business analyst'],['grd','If data needed for the decision is missing, does the case stop with an incident or take the hand-back path?','uFlow team']],
'L-hb':[['arc','After a hand-back, can the case return to the automated path, or does the clerk finish it by hand?','uFlow team'],['fmt','What does the clerk receive with a hand-back: the reason, partial results and the agent\'s confidence?','Business analyst'],['scl','What hand-back rate is acceptable per process, and how is it tracked?','Business sponsor']],
'X-ext':[['fmt','Is the external-task contract written down: topic names, input and output variables, BPMN errors and failure codes?','uFlow team'],['arc','Does the worker complete the task only after the system call succeeds, so a crash never loses a result?','Platform architect'],['grd','How does the worker authenticate to the uFlow REST API, and can it fetch only its own topics?','Security'],['cr','Who approves a change to a topic or its variables, since uFlow and the worker must change together?','Change management']],
'X-a2a':[['arc','Is the A2A call a single message or a stream, and how is a step that takes minutes reported back to uFlow?','Platform architect'],['fmt','Which fields travel with every call: case ID, step ID, agent config version and trace ID?','Platform architect'],['grd','How is "input-required" from the agent turned into a uFlow hand-back or user task?','uFlow team'],['scl','Which Apigee timeout and rate limit apply to A2A calls, and what happens when they are hit?','Platform architect']],
'X-ut':[['fmt','Which data does the user task carry to the clerk, and how is the decision returned (variables, outcome codes)?','uFlow team'],['pol','What is the target time for clerk tasks, and is there an escalation when it is missed?','Business sponsor'],['acc','How are user tasks assigned (candidate groups), and does uFlow enforce four-eyes?','IAM team']]};
const GQ=[
['scl','What are the target volumes for year 1 and year 3 (cases per day, peak per hour), and the response-time target per step?','Business sponsor'],
['scl','What is the disaster recovery and multi-region approach for uFlow, the harnesses, Cloud SQL and Cloud Storage (RTO and RPO)?','Platform architect'],
['scl','How does cost grow with volume (model tokens, Cloud Run, Apigee calls), and what is the expected cost per case?','FinOps'],
['scl','Is an end-to-end load test (uFlow → Apigee → harness → MCP → systems) planned before go-live?','Platform architect'],
['ovr','Is "uFlow controls the workflow, agents work only inside steps" agreed as the target pattern?','Platform architect'],
['ovr','Is year 1 limited to handbooks, or does it also include one thin end-to-end slice (one process, one agentic step) in a sandbox?','Business sponsor'],
['ovr','Which risks would block a production go-live, and who signs off overall architecture feasibility?','Architecture board'],
['fea','Is the Excel template (one row per step) workable for all 6 processes?','Business analyst'],
['fea','What FinOps budget applies per process and per agent?','FinOps'],
['arc','Is the contract between handbook and package (the schema) defined before Phase 2 starts?','Platform architect'],
['arc','Which one controls tool access: the agent config or the agent definition?','Platform architect'],
['arc','Who writes skills: engineering, or the Workflow Agent as drafts for engineering to review?','Platform architect'],
['grd','Is least privilege enforced per step, and not only per cluster service account?','Security'],
['grd','Do evaluation thresholds gate both design artifacts and agent releases?','Model risk'],
['pol','What is the model risk classification of each agent?','Model risk'],
['pol','For LLM calls, which region is used for data residency, and which models are allowed?','Data protection'],
['acc','Is identity carried end to end for audit (user to agent to system)?','IAM team'],
['fmt','Which standard formats are agreed: handbook JSON schema, agent config YAML, agent card, MCP tool schema?','Platform architect'],
['dep','Who approves each step of the release path DEV → UAT → PRD?','Change management'],
['dep','How is a process package deployed to uFlow?','uFlow team'],
['cr','Which changes need a formal CR: a new tool, new write access, a new harness image, a new process package?','Change management'],
['cr','How are running cases handled when a process changes?','uFlow team'],
['grd','How are prompt injection and untrusted document content handled across all agents, not only for System A?','Security'],
['grd','Is there a kill switch that stops one agent, one process or the whole platform, and who may use it?','Ops / SRE'],
['pol','How are model versions pinned, and what regression testing runs before a model upgrade?','Platform architect'],
['pol','How is an agent incident handled (a wrong output reached a customer or a system): who is called, and how is it reported?','Ops / SRE'],
['pol','What is kept for audit and for how long (prompts, outputs, tool calls, approvals), and can a past decision be explained to a regulator?','Data protection'],
['dep','Who runs the platform after go-live (L1, L2 and L3 support), and who owns each agent in production?','Business sponsor'],
['scl','What availability target applies, and what happens to running cases when the model or Apigee is down?','Ops / SRE'],
['fea','What is the test strategy before go-live: golden sets, UAT with clerks, and a parallel run against the manual process?','Business sponsor'],
['arc','How tied is the design to one agent framework and one model provider, and what would a move cost?','Platform architect'],
['ovr','Which measures decide whether year 2 scales beyond the 6 processes (time saved, accuracy, hand-back rate, cost per case)?','Business sponsor'],
['fmt','Is there one glossary and naming standard for processes, steps, agents and tools across all artifacts?','Business analyst']];
const GAPS=[
['High','Format','Excel/CSV step sheets, the main year-1 input, are not listed in gs://process-sources (only ADONIS, interviews and documents).','src'],
['High','Deployment','How a process package is deployed to uFlow is still open.','pkg'],
['High','Access','Tool permissions are enforced per cluster service account, not per step, so a "read-only" step could still write.','har'],
['High','Feasibility','No ground truth is defined for evaluating process execution (agents and end-to-end cases).','evl'],
['High','Architecture','Approval inside an agentic step is undefined: the harness would need to pause, create a uFlow task and resume.','har'],
['High','Scalability','No target volumes, peak load or load test are defined for uFlow (Camunda 7), Apigee, the harnesses or the systems of record.','uf'],
['High','Architecture','Long agentic steps vs synchronous A2A: timeouts and the external-task lock duration are not aligned.','X-a2a'],
['Medium','Architecture','No compatibility rule between a package (agent configs) and a harness image version.','pkg'],
['Medium','Architecture','Nobody is named to write skills; they exist only inside the harness image.','har'],
['Medium','Architecture','The process-cluster rule (which processes share a harness) is undefined.','har'],
['Medium','Deployment','Where the deterministic worker runs is still open.','wk'],
['Medium','Scalability','Camunda 7 support horizon, job-executor clustering, database sizing and history cleanup are not covered.','uf'],
['Medium','Scalability','Model quota per cluster (requests and tokens per minute) and the behaviour when it runs out are undefined.','har'],
['Medium','Architecture','The reuse catalogue on Cloud SQL is still marked "proposed".','rc'],
['Medium','CR','Migration of running cases when a package version changes is undefined.','uf'],
['Medium','Guardrails','Customer documents are not treated as untrusted input: no defence against prompt injection is described.','dms'],
['Medium','Policy','Masking of personal data before LLM calls and in gateway logs is not described.','mgw'],
['Medium','Format','No end-to-end trace ID across uFlow, the harness and MCP calls.','trc'],
['Medium','Format','The external-task contract (topics, variables, BPMN errors, failure codes) is not shown in the architecture.','X-ext'],
['Medium','Architecture','After a hand-back, how the case resumes (back to automation or finished by hand) is not defined.','L-hb'],
['Low','Scalability','No disaster recovery or multi-region design (RTO/RPO) for uFlow, harnesses, Cloud SQL and Cloud Storage.','har'],
['Low','Guardrails','Idempotency of worker writes on retry is not specified.','wk'],
['Low','Access','End-to-end identity (user → agent → system) for audit is not specified.','apx'],
['Low','Policy','FinOps budgets and cost per case are not set.','evl'],
['Low','Format','What a clerk sees (evidence, confidence, sources) for an agent output is not specified.','clk']];
const GCAT={Format:'fmt',Deployment:'dep',Access:'acc',Feasibility:'fea',Architecture:'arc',Scalability:'scl',CR:'cr',Guardrails:'grd',Policy:'pol'};
function gapsFor(key){return GAPS.filter(g=>g[3]===key&&(qCat==='all'||GCAT[g[1]]===qCat))}
function gapEl(g){const d=document.createElement('div');d.className='qq gapi';d.style.borderLeft='4px solid '+(g[0]==='High'?'var(--rd)':g[0]==='Medium'?'var(--hu)':'var(--mu)');const t=document.createElement('div');t.textContent=g[2];const sm=document.createElement('small');sm.textContent='Known gap · '+g[1];t.append(sm);const b=document.createElement('span');b.className='qs';b.style.cssText='display:inline-flex;align-items:center;border:1px solid currentColor;color:'+(g[0]==='High'?'var(--rd)':g[0]==='Medium'?'var(--hu)':'var(--mu)');b.textContent=g[0];d.append(t,b);return d}
const QORD=['biz','fe','be','apx','src','hb','hbk','mreg','rc','wf','pkg','uf','L-s1','X-ext','wk','mgw','dms','L-s2','L-gw','L-s3','X-a2a','apa','har','cm','art','L-s4','cb','L-s5','X-ut','clk','L-hb','L-s6','log','trc','mon','sec','areg','evl'];const QNUM={};QORD.forEach((k,j)=>QNUM[k]=j+1);const QL=k=>(QNUM[k]?QNUM[k]+' · ':'')+QN[k];
```

---

## Prompt 6 · layers.js (draw both layers, handoff band, packets)

```
Create layers.js. It draws everything inside #cv, a 1760×1690px canvas that is scaled to fit, from the data files. Use textContent for all text that comes from data.

1. Layer 2 (inside #l2, top 690px). For each ZN, make a div.zn (absolute, dashed border, title in a span). For each ND, make div.nd (absolute at x,y,w,h; class k-<kind> if kind) with <b>title</b>, <i>subtitle</i> and an empty div.v id "v-<id>". Node "mgw" gets class "vert". Then fill the nodes:
   - v-hb with HB rows (ids h-0..) and v-wf with WF rows (w-0..).
   - v-uf with UF rows (ids u-<key>, "<b>title</b> · muted note"), plus a dashed amber row u-hb "Hand back · clerk takes over". Add to n-uf a div.cov id "cov": "Not deployed yet: waits for the approved package".
   - v-har: a mono line id hv "image: not built", then a two-column grid. Left: box id n-orc "Orchestrator" with rows o-0..o-3 (reads config + input / splits work / combines, checks / returns or hands back). Right: n-sA "A · doc-reader / dms-mcp.get_document", n-sB "B · address-validator / custmaster-mcp.get_customer_address", n-sC "C · outcome-drafter / corebank-mcp.create_change_draft", and a dashed "… n more, added as needed".
   - Systems dms/cm/cb: row r-<id> "not registered", then one mono row per SYS tool (ids t-<id>-<j>).
2. Edges: in svg#ed draw each EG as <path id="p-<id>" d="M…L…">, with its label as <text id="l-<id>"> at the middle of the first segment (the second segment when there are 4+ points). Vertical segment: x+6 start-anchored (x-6 end-anchored for "L:"). Horizontal segment: centred, y-6.
3. Layer 1 (inside #lc, top 30px, 1760×480):
   - Four lanes from LY (uf, wk, ag, hu) with labels.
   - uFlow nodes from UQ at cx(column), with ids q-<key>: kind ev = 68px circle, gwy = rotated square (id q-gw), else a 136×70 box at top 40.
   - Executor nodes from XQ (ids x-<key>): 130 wide, top = lane top + 12, height 86 (hand-backs 76 and dashed), with an empty div.act id xa-<key>.
   - In svg#lq: sequence flow at y=75 between consecutive uFlow nodes (id sf-<col>). For s1, s3, s4, s5, s6: a down path hq-<c>-dn from (cx-30,110) to the executor top, and an up path hq-<c>-up from the executor top to (cx+30,110), labelled from HL (down label y wk126/ag168/hu250, end-anchored at cx-36; up label y wk126/ag222/hu320 at cx+36).
   - hq-gw-hb: straight down from (cx(gw),109) to 372, labelled "no → hand back" at y 335. hq-s3-hb: (cx-6,110)→(cx-6,122)→(cx-80,122)→(cx-80,360)→(cx-6,360)→(cx-6,372), labelled "clerk task".
4. Handoff band (.band, #pt-ext, #pt-a2a, #pt-ut are already in index.html). drawBridges() draws orthogonal routes into svg#xb using element offsets.
   - Layer 1 executor → port, ids xb-<key>: s1 straight down; s6 down to y506, left to port right-30, then down; s3 from node right-14 down to 392, right to node right+18, then down; s4 and s5 straight down; hbgw down to 512, then to port left+20; hbs3 down to 519, then to port left+40.
   - Port → Layer 2, ids xp-<port>:
     - ext: x566 down to worker top-12, right to worker left+30, then down.
     - a2a: from port left+210 down to 706, left to 584, down to Apigee-A2A top-14, right to its centre, then down.
     - ut: from port left+190 down to 697, left to 185, down to Clerks top-12, right to its centre, then down.
5. packets(list,dur,hf): clear svg#pk, #lp and #xl. For each [edge,label], animate a circle (r8, fill var(--pk), stroke var(--pks)) with a label along path p-<edge>, using getTotalLength/getPointAtLength and requestAnimationFrame ("-" reverses). If the hf direction is dn/up/hb, also animate on hq-<col>-<dir> (Layer 1) and on the bridge xb-<key> and xp-<port> (reversed for up). With prefers-reduced-motion, jump to the end.
```

---

## Prompt 7 · engine.js (state, playback, highlighting, themes)

```
Create engine.js.

STATE
fresh() → S={ph:-1,on:[],pk:[],hs:-1,hd:0,ws:-1,wd:0,u:{},ol:-1,reg:{},nw:[],sysreg:0,harness:0,dep:0,x:null,log:[],d:{},end:null,hf:null,led:[],hbc:null,ppt:{}}.

apply(e):
- Copy ph/on/pk/ol, hs, ws, hdone, wdone. Merge u0 then u into S.u.
- Append reg entries, and remember which nodes got a new entry. Copy the flags.
- e.call → detail title "MCP tools/call → <sys> · <tool>"; request {jsonrpc:'2.0',method:'tools/call',params:{name,arguments},_gateway:{caller,step}}; response {result:{structuredContent}}; policy line "Gateway policy: <caller> on step <step> → <tool> (<access>) ✓ allowed · credentials from Secret Manager · logged". Otherwise use xt/xi/xo.
- Merge d. S.hf=e.hf; an hb direction sets S.hbc.
- e.led → add a ledger row at the top (numbered, direction = hf[1]). For dn/up/hb handoffs, store the ledger text as the port payload S.ppt[port].
- Put {tag,c,msg} at the top of the log.

render(anim):
- Phase pills and the "now" line. Class .hot on ND nodes in S.on, and an outline on orc/sA/sB/sC.
- HB/WF row classes; uFlow rows and Layer 1 uFlow nodes from S.u. Hide #cov after deploy. Orchestrator lines.
- Registry rows: the last 4 (the last 1 for log, trc, areg, art), with the newest tinted. Systems: registered state and tool highlight.
- Active edges (class on) and their labels.
- Layer 1: sequence flow on when its source is done; executor nodes hot for the current hf column; hand-back nodes; xa-<col> action text; the active hq path.
- Bridges, port glow and port text ("now:" for the active port, "last:" for the others).
- Ledger table, call detail, event log, case data, result banner, and the approval box while waiting.
- Next disabled while waiting or at the end; Back disabled with no history; Jump disabled once phase 3.
- Add class "spot" on #cv when something is highlighted. If anim, call packets(S.pk, min(1300, delay()×0.75), S.hf).

PLAYBACK
- hist = indexes of applied events.
- next(): skip events whose br differs from choice; apply; push to hist. A wait event without a choice sets waiting and stops. An end event jumps i to the last index and stops.
- delay()=2000/speed. Playing flag: Play toggles "▶ Play" / "❚❚ Pause". While waiting with playing on, show "⏸ Waiting for approval". At the end show "↻ Replay" (restarts).
- Next = one event (stops play). Back: pop hist and rebuild with fresh()+apply of hist. If the last remaining event is the wait, clear choice and wait again; if no wait remains, clear choice.
- Approve/Reject set choice; continue playing if playing, else step once.
- Jump to run applies events until the next one has run:1. Reset rebuilds from the checkboxes; changing a checkbox resets.
- Arrow keys: → Next, ← Back (not inside inputs, textareas or selects).

VIEW
- The zoom button cycles "View: fit window" (scale = min(1, width/1760, (innerHeight - sticky bar - 16)/1690)), "View: fit width" and "View: 100%" (horizontal scroll).
- Centre the canvas. Set --qs on #cv to round(min(90,max(26,24/scale)))px. Use ResizeObserver + resize.

THEMES
#theme cycles dark → light → corp with labels "Theme: Night" / "Theme: Day" / "Theme: Corporate blue". It sets data-theme on <html> and is remembered in localStorage "pap-theme" (wrap in try/catch).

Start: drawBridges(); reset(); fit();
```

---

## Prompt 8 · questions.js (numbered stops, panel, your own questions, remove and restore)

```
Create questions.js. Wrap every localStorage call in try/catch, and set all text with textContent.

STORAGE
- QST statuses from "pap-q-status-v2" ({questionId: 1 Answered | 2 Risk}; Open = no entry).
- QCUS own questions from "pap-q-custom-v1" ({stopKey:[{id,cat,text,who,t}]}; key "__g" = general).
- QRM removed standard questions from "pap-q-removed-v1" (array of question ids).
- QBASE(key) = standard questions as [cat,text,who,id,false,null], with id "<key>:<index>" ("g:<index>" for general).
- QL2(key) = QBASE minus QRM, followed by own questions [cat,text,who,"c:"+key+":"+id,true,id].
- ROLES = unique "who" values (datalist). QNUM from QORD; QL(k) = "<number> · <name>"; BOXL("__g") = "0 · General".

ICONS
- For every stop, add a button.qi showing its stop number, at the top-right corner of its element: left = calc(<right>px - var(--qs)*.62), top = calc(<top>px - var(--qs)*.38).
  - ND boxes → overlay #qil2 (inside #l2).
  - "L-s1".."L-s6" and "L-gw" → #q-s1..#q-gw; "L-hb" → #x-hbgw; all in #qil1 (inside #lc).
  - "X-ext","X-a2a","X-ut" → #pt-ext/#pt-a2a/#pt-ut, in a #qil0 overlay directly inside #cv.
- A small red dot (em) shows when the stop has open questions; a red ring when it has a High gap. aria-label and title give the number, name and open count.
- boxEl(key) returns the element above. Pinned callouts go into #co0 (X- stops), #co1 (L- stops) or #co2 (boxes).

PANEL
- "? Questions layer" (#qbtn) toggles body.qon and the side panel. On narrow screens the panel starts minimised (body.qmin, ▾/▴ button #qmin). #qclose closes it.
- Clicking a box or its icon selects it. Clicking inside the harness selects the harness; a port selects its X- stop; x-hbgw or x-hbs3 selects L-hb; another x-<step> executor selects L-<step>.
- Tabs: #qbox "Selected: N · name", #qgen "0 · General questions", #qmine "✎ My questions (N)", #qall "All boxes" (in QORD order, each with "Show on diagram"), #qgap "Gap analysis" (High/Medium/Low with "Open box").
- Category chips (All + QC) filter the questions and known gaps.
- Box view: "Known gaps" first, then questions by category, each with a status button cycling Open → Answered → Risk.
  - Own questions are dashed, marked "Added by you", with Edit and Delete.
  - Standard questions have a "Remove" button.
  - At the end, a <details class="qremd"> "Removed questions (N) · restore" lists removed ones with Restore, plus "Restore all N".
- General view starts with "Start at 1 ▶" and a link to all gaps; it also has the removed section for general questions.
- ◀ Prev stop / Next stop ▶ move through QORD and scroll to the box. "Pin on diagram" adds a draggable callout (.co) next to the box with the same content; "Clear pins" removes them.

YOUR OWN QUESTIONS (form built once, never rebuilt)
- #ql holds #qaddw (the form) and #qlist (the list); only #qlist is re-rendered. The form is hidden in the All boxes and Gap analysis views.
- Fields: "Box (or tap a box on the diagram)" select #qa-b (0 · General + every stop in QORD), textarea #qa-t, category select #qa-c (default Architecture), "Ask (role)" input #qa-w with datalist ROLES, buttons #qa-add "Add question" and #qa-cancel "Cancel edit", and status text #qa-msg.
- When the view changes to a box, set #qa-b to that box (general view → "__g"), but keep the typed text.
- Add (or Ctrl/Cmd+Enter): push {id,cat,text,who,t} to QCUS[box], save, clear the textarea, keep its focus, and show "Added to <stop>. Type the next one, or tap another box."
- Edit: load the question into the form ("✎ Edit your question", "Save changes"). Saving may move it to another box, and its status moves with it.
- Delete removes an own question for good.
- Remove (standard question): add its id to QRM, save, re-render, and show "Removed 1 question from <stop>." with an Undo button in #qmsg. Restore and Restore all remove ids from QRM.
- "✎ My questions" view: your questions grouped by stop (0 · General first, then QORD order), each with status, Edit, Delete and "Open box"; then the removed section for all stops. Summary line: "<n> of your questions · answered · risk · open".
- #qsave shows "Your questions and statuses are saved in this browser."
- Saved copies: if the page contains <script type="application/json" id="pap-seed"> ({v:1,sid,saved,custom,status,removed}), merge it once per browser: add its questions unless the same id or the same text is already in that stop; take its statuses where the browser has none; add its removals. Remember the sid in localStorage "pap-seed-applied" so a reopened copy never adds again (and a question deleted later stays deleted). Show "This copy of the page was saved on <date> with N questions of its own. M were added here." in #qmsg.
- Make these global for export.js: QST, QCUS, QRM, findOwn(cid) → [key,item] or null, newId(), saveC(), saveQ(), saveR(), qrender(), removedOf(key), BOXL(key). Also declare "let SYNC=null;" (an optional sync hook that stays null offline; export.js checks it before calling SYNC.putQ/putS/putR).
```

---

## Prompt 9 · export.js (Excel export and Load from Excel, no library)

```
Create export.js. It must work offline, so do not load any library.

1. Use exactly this XLSX writer (ZIP "store" method with CRC-32 and inline strings):

/* ---- Excel export (self-contained .xlsx writer, no library) ---- */
function rmQ(id){QRM.add(id);saveR();if(SYNC)SYNC.putR(id);qrender();const k=id.slice(0,id.lastIndexOf(':'));note('Removed 1 question from '+BOXL(k==='g'?'__g':k)+'.',()=>restoreQ([id]))}
function restoreQ(ids){ids.forEach(id=>{QRM.delete(id);if(SYNC)SYNC.putR(id)});saveR();qrender();note('Restored '+ids.length+' question'+(ids.length===1?'':'s')+'.')}
function note(t,undo){const m=$('qmsg');m.textContent=t;if(undo){const b=document.createElement('button');b.className='qundo';b.textContent='Undo';b.addEventListener('click',ev=>{ev.stopPropagation();undo()});m.append(' ',b)}}
function removedOf(k){return QBASE(k).filter(q=>QRM.has(q[3]))}
function removedSection(ql,keys){const list=keys.flatMap(k=>removedOf(k).map(q=>[k,q]));if(!list.length)return;
const det=document.createElement('details');det.className='qremd';const sm=document.createElement('summary');sm.textContent='Removed questions ('+list.length+') · restore';det.append(sm);
let last=null;list.forEach(([k,q])=>{if(keys.length>1&&k!==last){last=k;const h=document.createElement('h4');h.textContent=BOXL(k);det.append(h)}const d=document.createElement('div');d.className='qq qrmd';const t=document.createElement('div');t.textContent=q[1];const sm2=document.createElement('small');sm2.textContent=(QC[q[0]]||q[0])+(q[2]?' · Ask: '+q[2]:'');t.append(sm2);const b=document.createElement('button');b.className='qs';b.textContent='Restore';b.addEventListener('click',ev=>{ev.stopPropagation();restoreQ([q[3]])});d.append(t,b);det.append(d)});
if(list.length>1){const ra=document.createElement('button');ra.textContent='Restore all '+list.length;ra.style.cssText='margin-top:4px;min-height:32px;font-size:12.5px';ra.addEventListener('click',ev=>{ev.stopPropagation();restoreQ(list.map(x=>x[1][3]))});det.append(ra)}ql.append(det)}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zipStore(files){const enc=new TextEncoder();const parts=[],cen=[];let off=0;
const u16=v=>[v&255,(v>>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
files.forEach(f=>{const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
const lh=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0)]);
parts.push(lh,name,data);cen.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),name);off+=lh.length+name.length+data.length});
const cdSize=cen.reduce((a,b)=>a+b.length,0);const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cdSize),...u32(off),...u16(0)]);
const all=parts.concat(cen,[end]);const out=new Uint8Array(all.reduce((a,b)=>a+b.length,0));let p=0;all.forEach(x=>{out.set(x,p);p+=x.length});return out}
function xlsx(sheets){const X=v=>String(v==null?'':v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',RN='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PK='http://schemas.openxmlformats.org/package/2006/relationships',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const files=[];
files.push({name:'[Content_Types].xml',data:H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'});
files.push({name:'_rels/.rels',data:H+'<Relationships xmlns="'+PK+'"><Relationship Id="rId1" Type="'+RN+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'});
files.push({name:'xl/workbook.xml',data:H+'<workbook xmlns="'+NS+'" xmlns:r="'+RN+'"><sheets>'+sheets.map((sh,i)=>'<sheet name="'+X(sh.name.slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'});
files.push({name:'xl/_rels/workbook.xml.rels',data:H+'<Relationships xmlns="'+PK+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+RN+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+RN+'/styles" Target="styles.xml"/></Relationships>'});
files.push({name:'xl/styles.xml',data:H+'<styleSheet xmlns="'+NS+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0018A8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'});
sheets.forEach((sh,i)=>{const rows=[sh.head].concat(sh.rows);const last=col(sh.head.length-1)+rows.length;
const body=rows.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((v,ci)=>{const ref=col(ci)+(ri+1),st=ri===0?1:2;return typeof v==='number'?'<c r="'+ref+'" s="'+st+'"><v>'+v+'</v></c>':'<c r="'+ref+'" s="'+st+'" t="inlineStr"><is><t xml:space="preserve">'+X(v)+'</t></is></c>'}).join('')+'</row>').join('');
files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:H+'<worksheet xmlns="'+NS+'" xmlns:r="'+RN+'"><dimension ref="A1:'+last+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+sh.widths.map((w,ci)=>'<col min="'+(ci+1)+'" max="'+(ci+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+body+'</sheetData>'+(sh.rows.length?'<autoFilter ref="A1:'+last+'"/>':'')+'</worksheet>'})});
return zipStore(files)}

2. Add mineRows() → [Stop (0 for general), Box ("General" or QN name), Category name, Question, Ask, Status, Ref = "c:<key>:<id>"] for your own questions in stop order.
   exportData() builds these sheets:
   - "My questions": Stop, Box, Category, Question, Ask, Status, "Ref (keep for Load from Excel)"
   - "Box questions": Stop, Box, Category, Question, Ask, Status, Source = Standard/Added, Known gaps in box, Ref. Every stop in QORD order, removed questions left out.
   - "General questions": Category, Question, Ask, Status, Source, Ref
   - "Gaps": Severity, Area, Gap, Stop, Box
   - "Removed questions": Stop, Box, Category, Question, Ref
   - "Summary": exported date; your questions; box and general totals; answered; removed by you; known gaps; high gaps; where it is saved; and "To continue later: use ⬆ Load from Excel with this file. Keep the Ref column."
   Header row bold white on #0018A8, frozen, with filters and column widths.
   - #qx "⬇ Export all to Excel" saves "Architecture review questions YYYY-MM-DD.xlsx" (local date).
   - #qxm "⬇ My questions only" saves "My architecture questions YYYY-MM-DD.xlsx" with only the first sheet (or says you have not added any yet).
   - Download with a Blob and a temporary <a download>, and show the result in #qmsg.
   - #qcopy "Copy as table": copy tab-separated rows (general questions as stop 0 first) with navigator.clipboard.writeText inside the click handler, and report success or failure in #qmsg.

3. #qimp "⬆ Load from Excel" opens the hidden file input #qfile (.xlsx). Use exactly this reader and merge logic. It also reads files that were saved again in Excel (deflate via DecompressionStream, shared strings), and rows typed by hand with only a Box name or Stop number:

/* ---- Load from Excel (reads .xlsx, also after it was saved again in Excel) ---- */
async function unzipX(buf){const u=new Uint8Array(buf),dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=-1;
for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}if(e<0)throw new Error('This is not an Excel (.xlsx) file.');
const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const ent={},dec=new TextDecoder();
for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)throw new Error('The file looks damaged.');const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);ent[dec.decode(u.subarray(p+46,p+46+nl)).toLowerCase()]={m,cs,lo};p+=46+nl+xl+cl}
return async name=>{const f=ent[name.toLowerCase()];if(!f)return null;const nl=dv.getUint16(f.lo+26,true),xl=dv.getUint16(f.lo+28,true),st=f.lo+30+nl+xl,d=u.subarray(st,st+f.cs);
if(f.m===0)return dec.decode(d);if(f.m===8){if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot read this file. Try a recent Chrome, Edge or Safari.');return await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}throw new Error('Unsupported compression in this file.')}}
async function readXlsx(buf){const get=await unzipX(buf);const P=x=>new DOMParser().parseFromString(x,'application/xml');const T=(d,t)=>Array.from(d.getElementsByTagNameNS('*',t));
const wbx=await get('xl/workbook.xml');if(!wbx)throw new Error('This is not an Excel workbook.');const wb=P(wbx),rel=P(await get('xl/_rels/workbook.xml.rels')||'<r/>');
const rm={};T(rel,'Relationship').forEach(r=>{let t=r.getAttribute('Target')||'';t=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'');rm[r.getAttribute('Id')]=t});
const sx=await get('xl/sharedStrings.xml');const sst=sx?T(P(sx),'si').map(si=>T(si,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('')):[];
const ci=ref=>{let n=0;for(const ch of ref){const c=ch.charCodeAt(0);if(c<65||c>90)break;n=n*26+c-64}return n-1};const out={};
for(const sh of T(wb,'sheet')){const a=Array.from(sh.attributes).find(x=>x.localName==='id');const path=a&&rm[a.value];const x=path&&await get(path);if(!x)continue;const rows=[];
T(P(x),'row').forEach(r=>{const row=[];let last=-1;T(r,'c').forEach(c=>{const ref=c.getAttribute('r');const i=ref?ci(ref):last+1;last=i;const t=c.getAttribute('t');const v=T(c,'v')[0];
row[i]=t==='s'?(sst[+(v&&v.textContent)]||''):t==='inlineStr'?T(c,'t').map(n=>n.textContent).join(''):(v?v.textContent:'')});rows.push(row)});out[sh.getAttribute('name')]=rows}return out}
function importBook(bk){let nq=0,uq=0,ns=0,sk=0;const H=r=>(r||[]).map(v=>String(v==null?'':v).trim().toLowerCase());
const col=(h,n)=>h.findIndex(x=>x===n||x.startsWith(n+' '));
const byName={general:'__g'};QORD.forEach(k=>{if(Q[k])byName[QN[k].toLowerCase()]=k});
const catK=v=>{v=String(v||'').trim().toLowerCase();for(const k in QC)if(QC[k].toLowerCase()===v||k===v)return k;return 'arc'};
const stv=v=>{v=String(v||'').trim().toLowerCase();return v==='answered'?1:v==='risk'?2:0};
const stdOk=ref=>{const m=ref.match(/^(.+):(\d+)$/);if(!m)return false;return m[1]==='g'?!!GQ[+m[2]]:!!(Q[m[1]]&&Q[m[1]][+m[2]])};
const setS=(id,v)=>{if(v&&(QST[id]||0)!==v){QST[id]=v;ns++;if(SYNC)SYNC.putS(id)}};
Object.values(bk).forEach(rows=>{const h=H(rows[0]);const ri=col(h,'ref'),si=col(h,'status');if(ri<0||si<0)return;rows.slice(1).forEach(r=>{const ref=String(r[ri]||'').trim();if(ref&&!ref.startsWith('c:')&&stdOk(ref))setS(ref,stv(r[si]))})});
const take=(key,cid,cat,text,who,st)=>{let f=cid?findOwn(cid):null;if(!f){const it=(QCUS[key]||[]).find(x=>x.text.trim().toLowerCase()===text.toLowerCase());if(it)f=[key,it]}
if(f){const [ok,it]=f;if(it.text!==text||it.cat!==cat||(it.who||'')!==who||ok!==key){if(ok!==key){QCUS[ok]=QCUS[ok].filter(x=>x!==it);if(!QCUS[ok].length)delete QCUS[ok];(QCUS[key]=QCUS[key]||[]).push(it)}it.text=text;it.cat=cat;it.who=who;uq++;if(SYNC)SYNC.putQ(key,it)}cid=it.id}
else{cid=(cid&&/^[A-Za-z0-9]{1,40}$/.test(cid))?cid:newId();const it={id:cid,cat,text,who,t:Date.now()+nq};(QCUS[key]=QCUS[key]||[]).push(it);nq++;if(SYNC)SYNC.putQ(key,it)}setS('c:'+key+':'+cid,st)};
const rowsOf=(rows,gen)=>{const h=H(rows[0]);const I=n=>col(h,n);const qI=I('question'),bI=I('box'),sI=I('stop'),cI=I('category'),aI=I('ask'),stI=I('status'),rI=I('ref'),srI=I('source');if(qI<0)return;
rows.slice(1).forEach(r=>{const text=String(r[qI]||'').trim();if(!text)return;if(srI>=0&&String(r[srI]||'').trim().toLowerCase()!=='added')return;
let key=null,cid=null;const ref=rI>=0?String(r[rI]||'').trim():'';const m=ref.match(/^c:(.+):([A-Za-z0-9]+)$/);
if(m&&(m[1]==='__g'||Q[m[1]])){key=m[1];cid=m[2]}else if(gen)key='__g';else{const sv=sI>=0?String(r[sI]==null?'':r[sI]).trim():'';if(/^\d+$/.test(sv))key=+sv===0?'__g':(QORD[+sv-1]||null);if(!key&&bI>=0){key=byName[String(r[bI]||'').trim().toLowerCase().replace(/^\d+\s*·\s*/,'')]||null}}
if(!key||(key!=='__g'&&!Q[key])){sk++;return}take(key,cid,catK(cI>=0?r[cI]:''),text,aI>=0?String(r[aI]||'').trim():'',stv(stI>=0?r[stI]:''))})};
const mine=Object.keys(bk).find(n=>n.toLowerCase()==='my questions');
if(mine)rowsOf(bk[mine],false);else{const b=Object.keys(bk).find(n=>n.toLowerCase()==='box questions'),g=Object.keys(bk).find(n=>n.toLowerCase()==='general questions');if(b)rowsOf(bk[b],false);if(g)rowsOf(bk[g],true);if(!b&&!g){const f=Object.keys(bk)[0];if(f)rowsOf(bk[f],false)}}
const rmS=Object.keys(bk).find(n=>n.toLowerCase()==='removed questions');let nr=0;if(rmS){const h=H(bk[rmS][0]);const ri=col(h,'ref');if(ri>=0)bk[rmS].slice(1).forEach(r=>{const ref=String(r[ri]||'').trim();if(ref&&stdOk(ref)&&!QRM.has(ref)){QRM.add(ref);nr++;if(SYNC)SYNC.putR(ref)}})}
saveC();saveQ();saveR();return {nq,uq,ns,sk,nr}}
$('qimp').addEventListener('click',()=>$('qfile').click());
$('qsp').addEventListener('click',async()=>{let pg;try{pg=pageWithQuestions()}catch(e){txt($('qmsg'),'Could not build the page copy: '+(e&&e.message||'unknown error'));return}txt($('qmsg'),'Preparing…');
const msg=await saveFile(pg.name,pg.bytes,'text/html','.');txt($('qmsg'),msg+(/^(Downloaded|Saved)/.test(msg)?' It carries '+pg.qn+' of your question'+(pg.qn===1?'':'s')+', '+pg.sn+' status'+(pg.sn===1?'':'es')+' and '+pg.rn+' removed question'+(pg.rn===1?'':'s')+'. Anyone who opens it sees them.':''))});
if(SEEDNOTE){txt($('qmsg'),SEEDNOTE);setTimeout(()=>{const e=$('qsave');if(e&&!/account/.test(e.textContent))e.textContent='Your questions and statuses are saved in this browser. '+SEEDNOTE},0)}
$('qfile').addEventListener('change',async()=>{const f=$('qfile').files[0];$('qfile').value='';if(!f)return;txt($('qmsg'),'Reading '+f.name+'…');
try{const r=importBook(await readXlsx(await f.arrayBuffer()));qView='mine';qCat='all';qrender();$('ql').scrollTop=0;
txt($('qmsg'),'Loaded '+f.name+': '+r.nq+' new question'+(r.nq===1?'':'s')+', '+r.uq+' updated, '+r.ns+' status'+(r.ns===1?'':'es')+(r.nr?', '+r.nr+' removed':'')+(r.sk?', '+r.sk+' row'+(r.sk===1?'':'s')+' skipped (box not found)':'')+'.')}
catch(e){txt($('qmsg'),'Could not load the file: '+(e&&e.message||'unknown error'))}});

   After loading, switch to the My questions view.

4. #qsp "⬇ Save page with my questions": download a copy of this page with QCUS, QST and QRM built in.
   - As the first statement of the first script, capture const PAGE_SRC=document.documentElement.outerHTML (before anything changes the DOM).
   - On click: parse PAGE_SRC with DOMParser. In <head> keep only meta charset, meta viewport, title, style and the Google Fonts stylesheet link. Remove any old #pap-seed script.
   - Add <script type="application/json" id="pap-seed"> holding JSON {v:1,sid:newId(),saved:ISO date,custom:QCUS,status:QST,removed:[...QRM]}, with every "<" written as <. Insert it before the first page script, so the page can read it when it loads.
   - Download "<!DOCTYPE html>" + the serialized document as "Architecture simulator - with my questions YYYY-MM-DD.html" (text/html). Report "Downloaded … It carries N of your questions, S statuses and R removed questions. Anyone who opens it sees them."
   - In the single-file page, the copy is complete. In the nine-file version, keep the <script src> tags so the copy works next to the other files.
```

---

## Prompt 10 · acceptance checklist (test until all pass)

```
Check every item. Report each as PASS or FAIL, and fix the code until all pass.

Playback
1. Next advances one event; Back returns to the previous event exactly; ← and → keys do the same.
2. Play / Pause / Waiting for approval / Replay labels are correct; Play progresses, Pause stops.
3. Jump to run stops at "Case CASE-1042 arrives", and the "Not deployed yet" cover is hidden.
4. Approve and Reject at step 5 work in play mode and in step mode; in step mode Approve advances only one event.
5. Going Back past the approval shows Approve/Reject again and allows the other branch.
6. The four paths end with: "Completed…", "Rejected at step 5…", "Handed back at step 2…", "Handed back at step 3…".
7. A full approved run has 22 handoff ledger rows.

Highlighting (check on every event of all four paths)
8. Every id in the event's "on" list has the highlight ring (sub-agents get an outline); every edge in "pk" is active; the Layer 1 path for hf is active; the executor box is highlighted; the bridge, port route and port glow are active for dn/up/wk/hb; uFlow statuses match u0/u in both layers.
9. "Request arrives" is running at the arrival event and done at step 1; the gateway is running when the rule decides; End lights up when the case completes.
10. Every box in both layers is highlighted at least once across the four paths.

Layout
11. At 100% view, no edge, Layer 1 path or bridge passes through a box other than its own two ends, and every path starts and ends on a box.
12. No edge label overlaps a box.
13. At 1700px and 1300px width, in all three views, with the questions layer on and off, and during and after a run: no text is cut off or covered (by an icon or the cover), and no row spills out of its box.

Questions
14. There are 38 numbered icons. Handbook Agent shows "6 · Handbook Agent"; Next stop → "7 · Process Handbooks"; "Start at 1" → "1 · Business + IT"; the Step 3 icon → "20 · Step 3 · Extract data".
15. Clicking the Camunda external task port → "14 · Handoff · Camunda external task"; a hand-back box → "31 · Hand back to clerk"; the worker under step 1 → "13 · Step 1 · Read request"; the decision icon → "19 · Decision · complete?". A pinned A2A callout appears on the handoff band.
16. The harness shows 6 known gaps, 2 of them with the Scalability chip. Gap analysis lists 25 gaps (7 high, 13 medium, 5 low).
17. The add form sits at the top of the list. Tapping a box switches its Box field without losing typed text. Add, Ctrl+Enter, Edit (including moving to another box with its status) and Delete all work. "My questions" shows the count and groups by stop.
18. Remove on a standard question hides it, updates the icon's open count and offers Undo. The removed section restores one or all. Removals, own questions and statuses survive a reload.
19. Export all gives 6 sheets (My questions, Box questions, General questions, Gaps, Removed questions, Summary) and opens in Excel. "My questions only" gives 1 sheet.
20. With storage cleared, Load from Excel brings back own questions, statuses and removals from an exported file, also after it was saved again in Excel. Loading the same file twice adds no duplicates. Hand-typed rows with a Box name or Stop number are added; rows with an unknown box are skipped and counted.
21. On a 390px-wide phone, tapping a box shows the add form on screen, with 16px inputs.
22. "Save page with my questions" downloads an HTML copy with exactly one #pap-seed. Opened in a fresh browser, it shows your questions, statuses and removed questions, with text such as <b>, & and </script> intact. Deleting one and reloading does not bring it back. Saving again replaces the seed instead of adding a second one. Opening it in a browser that already has questions merges them. A copy saved with no questions passes every check in this list.

Themes
23. The theme button cycles Night, Day and Corporate blue; the highlighted path stands out in each; primary buttons have white text. Box outlines reach at least 3:1 against the canvas, and text at least 4.5:1, in every theme.
24. No errors in the browser console.
```

---

## Prompt 11 · the complete page (entire HTML file)

```
Create a file named simulator.html with exactly the content below. Do not change, shorten or reformat anything; it is a complete, working single-file page.

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Agentic process platform simulator</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--bg:#121619;--p:#1b2024;--p2:#262c31;--ln:#343a3f;--bd:#6f777f;--zb:#555c63;--zf:rgba(255,255,255,.025);--ink:#f2f4f8;--mu:#a9b0b8;--cv:#171b1f;--in:#1f2429;--edge:#79818a;--lab:#a9b0b8;--row:#2f363c;--port:#2a2722;--porth:#3a342a;--amberd:#9a7d43;--uf:#a7b3c4;--wk:#a991e0;--ag:#78a9ff;--hu:#d9a74a;--ok:#56c271;--rd:#ff8389;--sy:#4dbdb6;--st:#d391b1;--hl:#ffffff;--act:#f2f4f8;--pk:#ffffff;--pks:#121619;--btn:#0f62fe;--btnb:#0f62fe;--sh:rgba(0,0,0,.55)}
:root[data-theme=corp]{color-scheme:light;--bg:#f3f5fa;--p:#ffffff;--p2:#ffffff;--ln:#d6dcea;--bd:#77839f;--zb:#9ea8c0;--zf:rgba(0,24,168,.025);--ink:#0b1533;--mu:#47516b;--cv:#e8edf6;--in:#f6f8fc;--edge:#6f7b97;--lab:#47516b;--row:#edf1f8;--port:#f8f5ee;--porth:#f1e7cf;--amberd:#9a6b14;--uf:#56657e;--wk:#6b4fbb;--ag:#0072c3;--hu:#9a6200;--ok:#198038;--rd:#da1e28;--sy:#007d79;--st:#a8457a;--hl:#0018a8;--act:#0018a8;--pk:#0018a8;--pks:#ffffff;--btn:#0018a8;--btnb:#0018a8;--sh:rgba(0,24,168,.16)}
:root[data-theme=corp] .bar{border-bottom:3px solid #0018a8}:root[data-theme=corp] h1{color:#0018a8}
:root[data-theme=light]{color-scheme:light;--bg:#f2f4f8;--p:#ffffff;--p2:#ffffff;--ln:#dde1e6;--bd:#7a8089;--zb:#a2a9b0;--zf:rgba(18,22,25,.025);--ink:#121619;--mu:#4d5358;--cv:#e9ecf1;--in:#f7f8fa;--edge:#737a83;--lab:#4d5358;--row:#eef1f5;--port:#fbf6ec;--porth:#f6e9cc;--amberd:#9a6b14;--uf:#56657a;--wk:#6e4fc4;--ag:#0f62fe;--hu:#9a6200;--ok:#198038;--rd:#da1e28;--sy:#007d79;--st:#a8457a;--hl:#161616;--act:#161616;--pk:#161616;--pks:#ffffff;--btn:#0f62fe;--btnb:#0f62fe;--sh:rgba(18,22,25,.18)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 Inter,system-ui,sans-serif;overflow-x:clip}
pre,code{font-family:"JetBrains Mono",ui-monospace,monospace}
main{max-width:1840px;margin:0 auto;padding:0 16px 60px}
h1{font-size:clamp(22px,3vw,32px);line-height:1.1;margin:16px 0 4px}
h2{font-size:16px;margin:0 0 8px}
.mu{color:var(--mu)}
.box{background:var(--p);border:1px solid var(--ln);border-radius:12px;padding:14px}
pre{margin:2px 0 0;background:var(--bg);border:1px solid var(--row);border-radius:6px;padding:8px;font-size:11.5px;line-height:1.45;max-height:240px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink)}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<main>

<style>
.bar{background:color-mix(in srgb,var(--bg) 95%,transparent);border-bottom:1px solid var(--ln);padding:8px 0;margin-bottom:10px;z-index:9}
@media(min-width:900px){.bar{position:sticky;top:0}}
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button{font:600 14px Inter,sans-serif;min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--ln);background:var(--p2);color:var(--ink);cursor:pointer}
button:focus-visible,input:focus-visible{outline:2px solid var(--ag);outline-offset:2px}
button.pri{background:var(--btn);border-color:var(--btnb);color:#fff}
button:disabled{opacity:.4;cursor:default}
label.tg{display:flex;gap:6px;align-items:center;font-size:13px;color:var(--mu);min-height:40px}
label.tg input[type=checkbox]{width:18px;height:18px}
.phases{display:flex;flex-wrap:wrap;gap:6px}
.phases span{font-size:12.5px;padding:3px 11px;border-radius:99px;border:1px solid var(--ln);color:var(--mu)}
.phases span.on{color:var(--bg);background:var(--ag);border-color:var(--ag);font-weight:600}
.phases span.dn{color:var(--ok);border-color:var(--btn)}
.now{margin-top:6px;font-size:14px;display:flex;gap:10px;align-items:baseline}
.now b{font-size:11px;padding:1px 7px;border-radius:4px;color:var(--bg);background:var(--c,var(--mu));white-space:nowrap}
.appr{display:none;gap:8px;align-items:center;flex-wrap:wrap;background:color-mix(in srgb,var(--hu) 13%,transparent);border:1px solid var(--hu);border-radius:10px;padding:6px 10px;margin-top:6px}
.appr.on{display:flex}.appr b{color:var(--hu)}
</style>
<h1>Process Agent Platform: watch one process flow through the architecture</h1>
<p class="mu" style="margin:0 0 4px">Left to right: users and design time on top, run time below. Packets move along each call. Sample names and values.</p>
<div class="bar">
<div class="ctl">
<button class="pri" id="play">▶ Play</button><button id="back" aria-label="Back one event">◀ Back</button><button id="step" aria-label="Next event">Next ▶</button><button id="jump">Jump to run</button><button id="reset">Reset</button><button id="zoom">Zoom 100%</button><button id="theme" aria-label="Change colour theme">Theme: Night</button><button id="qbtn" aria-pressed="false" style="border-color:var(--hu);color:var(--bg);background:var(--hu)">? Questions layer</button>
<label class="tg">Speed <input type="range" id="spd" min="0.5" max="3" step="0.5" value="1" style="width:80px"></label>
<label class="tg"><input type="checkbox" id="t1"> Incomplete request</label>
<label class="tg"><input type="checkbox" id="t2"> Low confidence at step 3</label>
<div class="phases" id="phases"><span>0 Setup</span><span>1 Handbook</span><span>2 Package</span><span>3 Run</span></div>
</div>
<div class="now" id="now"></div>
<div class="appr" id="appr"><b>Clerk tasklist:</b> <span>Step 5 · approve the draft for CASE-1042?</span><button class="pri" id="ok">Approve</button><button id="no">Reject</button></div>
</div>

<style>
.stage{position:relative;overflow:hidden;border:1px solid var(--ln);border-radius:12px;background:var(--cv)}
.stage.full{overflow-x:auto}
.cv{position:absolute;left:0;top:0;width:1760px;height:1690px;transform-origin:0 0}
.l2{position:absolute;left:0;top:690px;width:1760px;height:1000px}
.ltt{position:absolute;left:16px;font-size:17px;font-weight:800;color:var(--ink);z-index:2}
.ltt span{font-size:13px;font-weight:500;color:var(--hu)}
svg#xl{position:absolute;left:0;top:0;width:1760px;height:1690px;z-index:5;pointer-events:none;overflow:visible}
svg#xb{position:absolute;left:0;top:0;width:1760px;height:1690px;z-index:1;pointer-events:none;overflow:visible}
svg#xb path{fill:none;stroke:var(--hu);stroke-opacity:.35;stroke-width:2.5;stroke-dasharray:7 6}
svg#xb path.on{stroke-opacity:1;stroke-width:4;stroke-dasharray:10 6;animation:xd 1s linear infinite}
.band{position:absolute;left:0;top:520px;width:1760px;height:150px;background:color-mix(in srgb,var(--hu) 6%,transparent);border-top:1px dashed color-mix(in srgb,var(--hu) 40%,transparent);border-bottom:1px dashed color-mix(in srgb,var(--hu) 40%,transparent)}
.pt{position:absolute;top:566px;height:92px;background:var(--port);border:2px solid var(--amberd);border-radius:12px;padding:8px 12px;font-size:12.5px;line-height:1.3;z-index:3;transition:all .25s}
.pt b{display:block;font-size:14px;color:var(--hu)}
.pt i{display:block;font-style:normal;color:var(--mu);font-size:11.5px}
.pt .pp{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--ink);margin-top:3px;min-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pt.hot{border-color:var(--hu);box-shadow:0 0 0 5px color-mix(in srgb,var(--hu) 33%,transparent);background:var(--porth)}
svg#xl path{fill:none;stroke:var(--hu);stroke-width:3;stroke-dasharray:10 7;animation:xd 1s linear infinite}
svg#xl text{fill:var(--hu);font:700 12px Inter,sans-serif;paint-order:stroke;stroke:var(--cv);stroke-width:4px}
@keyframes xd{to{stroke-dashoffset:-17}}
.zn{position:absolute;border:1.5px dashed var(--zb);border-radius:14px;background:var(--zf)}
.zn>span{position:absolute;top:-11px;left:14px;background:var(--cv);padding:0 8px;font-size:12.5px;font-weight:700;color:var(--mu);white-space:nowrap}
.nd{position:absolute;background:var(--p2);border:1.5px solid var(--bd);box-shadow:0 1px 2px var(--sh);border-radius:10px;padding:8px 10px;font-size:12px;line-height:1.3;transition:border-color .25s,box-shadow .25s,opacity .25s;z-index:2;overflow:hidden}
.nd>b{display:block;font-size:13.5px}
.nd>i{display:block;font-style:normal;color:var(--mu);font-size:11.5px}
.nd.hot{border-color:var(--ag);box-shadow:0 0 0 4px color-mix(in srgb,var(--ag) 25%,transparent)}
.nd.k-ag{border-left:4px solid var(--ag)}.nd.k-wk{border-left:4px solid var(--wk)}.nd.k-hu{border-left:4px solid var(--hu)}.nd.k-uf{border-left:4px solid var(--uf)}.nd.k-sy{border-left:4px solid var(--sy)}.nd.k-st{border-left:4px solid var(--st)}
.nd.k-wk.hot{border-color:var(--wk);box-shadow:0 0 0 4px color-mix(in srgb,var(--wk) 25%,transparent)}.nd.k-hu.hot{border-color:var(--hu);box-shadow:0 0 0 4px color-mix(in srgb,var(--hu) 25%,transparent)}.nd.k-sy.hot{border-color:var(--sy);box-shadow:0 0 0 4px color-mix(in srgb,var(--sy) 25%,transparent)}.nd.k-st.hot{border-color:var(--st);box-shadow:0 0 0 4px color-mix(in srgb,var(--st) 25%,transparent)}.nd.k-uf.hot{border-color:var(--uf);box-shadow:0 0 0 4px color-mix(in srgb,var(--uf) 25%,transparent)}
.v{margin-top:5px;font-size:11px;display:grid;gap:2px}
.v div{padding:2px 6px;border-radius:4px;background:var(--bg);overflow-wrap:anywhere}
.v div.on{background:var(--ag);color:var(--bg);font-weight:600}
.v div.dn{color:var(--ok)}.v div.dn::before{content:"✓ "}
.v div.fl{color:var(--rd)}.v div.fl::before{content:"✕ "}
.v div.rn{background:var(--ag);color:var(--bg);font-weight:600}.v div.rn::before{content:"▶ "}
.v div.nw{background:color-mix(in srgb,var(--ok) 30%,transparent)}
.v div.rn .mu,.v div.on .mu{color:inherit}
.v .m{font-family:"JetBrains Mono",monospace;font-size:10.5px}
.vert{display:flex;align-items:center;justify-content:center}
.vert b{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}
.cov{position:absolute;inset:58px 8px 8px;background:color-mix(in srgb,var(--cv) 90%,transparent);border-radius:6px;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--mu);font-weight:600;padding:8px;font-size:12px}
svg#ed{position:absolute;left:0;top:0;width:1760px;height:1000px;z-index:1;overflow:visible}
svg#ed path{fill:none;stroke:var(--edge);stroke-width:2}
svg#ed path.on{stroke:var(--act);stroke-width:4.5}
svg#ed text{fill:var(--lab);font:600 10.5px Inter,sans-serif}
svg#ed text.on{fill:var(--ag)}
svg#pk{position:absolute;left:0;top:0;width:1760px;height:1000px;z-index:4;overflow:visible;pointer-events:none}
svg#pk text{font:700 11px Inter,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--cv);stroke-width:4px}
</style>
<style>
.lw{position:relative;overflow:hidden;border:1px solid var(--ln);border-radius:12px;background:var(--cv);margin-bottom:12px}
.lw.full{overflow-x:auto}
.lc{position:absolute;left:0;top:30px;width:1760px;height:480px;border-bottom:1px dashed var(--edge)}
.ln{position:absolute;left:0;width:1760px;border-top:1px solid var(--ln)}
.ln b{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:14px;width:140px;line-height:1.2}
.ln small{display:block;font-size:11px;font-weight:400;color:var(--mu)}
.ln.uf{background:color-mix(in srgb,var(--uf) 5%,transparent)}
.q{position:absolute;background:var(--p2);border:1.5px solid var(--bd);box-shadow:0 1px 2px var(--sh);border-radius:10px;font-size:12.5px;line-height:1.25;padding:6px 8px;display:flex;flex-direction:column;justify-content:center;text-align:center;transition:all .25s;z-index:2}
.q i{font-style:normal;font-size:11px;color:var(--mu)}
.q.ev{border-radius:50%}
.q.gwy{transform:rotate(45deg)}.q.gwy span{transform:rotate(-45deg)}
.q.rn{opacity:1;border-color:var(--ag);box-shadow:0 0 0 5px color-mix(in srgb,var(--ag) 25%,transparent)}
.q.dn{opacity:1;border-color:var(--ok);border-width:2px}
.q.fl{opacity:1;border-color:var(--rd);border-width:2px}
.q.hot{opacity:1;box-shadow:0 0 0 5px color-mix(in srgb,var(--ag) 25%,transparent);border-color:var(--ag)}
.q.x-wk{border-left:5px solid var(--wk)}.q.x-ag{border-left:5px solid var(--ag)}.q.x-hu{border-left:5px solid var(--hu)}
.q.x-wk.hot{border-color:var(--wk);box-shadow:0 0 0 5px color-mix(in srgb,var(--wk) 25%,transparent)}.q.x-hu.hot{border-color:var(--hu);box-shadow:0 0 0 5px color-mix(in srgb,var(--hu) 25%,transparent)}
.q .act{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:"JetBrains Mono",monospace;font-size:10.5px;color:var(--ag);min-height:13px}
svg#lq,svg#lp{position:absolute;left:0;top:0;width:1760px;height:480px;overflow:visible}
svg#lq{z-index:1}svg#lp{z-index:4;pointer-events:none}
svg#lq path{fill:none;stroke:var(--edge);stroke-width:2}
svg#lq path.on{stroke:var(--act);stroke-width:4.5}
svg#lq path.sf{stroke:var(--lab)}
svg#lq path.sf.on{stroke:var(--uf)}
svg#lq text{fill:var(--lab);font:600 11px Inter,sans-serif}
svg#lq text.on{fill:var(--ag)}
svg#lp text{font:700 11px Inter,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--cv);stroke-width:4px}
.led{max-height:230px;overflow:auto}
.led table{width:100%;border-collapse:collapse;font-size:12.5px}
.led th,.led td{text-align:left;padding:5px 8px;border-bottom:1px solid var(--row);vertical-align:top}
.led th{color:var(--mu);font-weight:600;position:sticky;top:0;background:var(--p)}
.led tr:first-child td{background:color-mix(in srgb,var(--ag) 8%,transparent)}
.led td.d{font-weight:700;white-space:nowrap}

/* strong highlight + spotlight */
.nd.hot,.q.hot,.q.rn{opacity:1!important;border-width:2px!important;box-shadow:0 0 0 3px var(--hl),0 0 0 8px color-mix(in srgb,var(--hl) 18%,transparent),0 6px 16px var(--sh)!important;z-index:3}
.pt.hot{box-shadow:0 0 0 3px var(--hl),0 0 0 8px color-mix(in srgb,var(--hl) 18%,transparent),0 6px 16px var(--sh)!important}
.cv.spot .nd:not(.hot){opacity:.62}
.cv.spot .q:not(.hot):not(.rn){opacity:.58}
.cv.spot .pt:not(.hot){opacity:.7}
.cv.spot svg#ed path:not(.on),.cv.spot svg#lq path:not(.on){opacity:.5}
.cv.spot svg#ed text:not(.on),.cv.spot svg#lq text:not(.on){opacity:.6}
svg#ed text.on,svg#lq text.on{fill:var(--act);font-weight:800}
.nd,.q,.pt{transition:opacity .25s,box-shadow .25s,border-color .25s}
.key{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;font-size:12.5px;color:var(--mu);margin:2px 0 8px}
.key span{display:inline-flex;align-items:center;gap:6px}
.key i{width:16px;height:12px;border-radius:3px;border:2px solid var(--c);background:color-mix(in srgb,var(--c) 18%,transparent);display:inline-block}
.key i.ring{border:2px solid var(--bd);box-shadow:0 0 0 3px var(--hl)}
.key i.dash{border:0;border-top:3px dashed var(--hu);height:0;border-radius:0;background:none}
.key i.line{border:0;border-top:4px solid var(--act);height:0;border-radius:0;background:none}
</style>
<div class="key" id="key"><b style="color:var(--ink)">Colour key</b><span><i style="--c:var(--uf)"></i>uFlow</span><span><i style="--c:var(--wk)"></i>Deterministic worker</span><span><i style="--c:var(--ag)"></i>Agents / harness</span><span><i style="--c:var(--hu)"></i>Human</span><span><i style="--c:var(--sy)"></i>Apigee, MCP, systems</span><span><i style="--c:var(--st)"></i>Stores &amp; registries</span><span><i class="ring"></i>Active now (others dimmed)</span><span><i class="line"></i>Active call</span><span><i class="dash"></i>Handoff route</span></div>
<div class="stage" id="stage"><div class="cv" id="cv">
<div class="ltt" style="top:2px">Layer 1 · uFlow workflow: who does each step, and every handoff down and back up</div>
<div class="lc" id="lc"><svg id="lq"></svg><div id="lnodes"></div><svg id="lp"></svg><div id="co1"></div></div>
<div class="band"></div>
<div class="ltt" style="top:530px">Handoff contracts · how work crosses from the workflow (Layer 1) to the runtime (Layer 2) <span>(amber lines: every handoff passes through one of these)</span></div>
<div class="pt" id="pt-ext" style="left:250px;width:400px"><b>⇅ Camunda external task</b><i>uFlow ↔ deterministic worker · fetch &amp; lock → complete</i><div class="pp" id="pp-ext"></div></div>
<div class="pt" id="pt-a2a" style="left:720px;width:430px"><b>⇅ A2A via Apigee</b><i>uFlow ↔ Execution Agent · message/stream + agent config → result / input-required</i><div class="pp" id="pp-a2a"></div></div>
<div class="pt" id="pt-ut" style="left:1220px;width:380px"><b>⇅ uFlow user task</b><i>uFlow ↔ clerk · tasklist → decision · hand-backs</i><div class="pp" id="pp-ut"></div></div>
<div class="ltt" style="top:666px">Layer 2 · Platform architecture: where each call actually goes</div>
<div class="l2" id="l2"><svg id="ed"></svg><div id="nodes"></div><svg id="pk"></svg><div id="co2"></div></div>
<svg id="xb"></svg><svg id="xl"></svg><div id="qil0"></div><div id="co0"></div>
</div></div>

<style>
.below{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px;margin-top:12px}
@media(max-width:900px){.below{grid-template-columns:minmax(0,1fr)}}
.io{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
@media(max-width:600px){.io{grid-template-columns:minmax(0,1fr)}}
.io span{font-size:11px;color:var(--mu);font-weight:600}
.pol{font-size:12.5px;margin-top:8px;color:var(--sy)}
#log{list-style:none;margin:0;padding:0;max-height:300px;overflow:auto;font-size:13px}
#log li{display:grid;grid-template-columns:100px minmax(0,1fr);gap:10px;padding:5px 0;border-bottom:1px solid var(--row)}
#log li:first-child{background:color-mix(in srgb,var(--ag) 6%,transparent)}
#log .t{font-size:11px;font-weight:700;padding:1px 6px;border-radius:4px;align-self:start;text-align:center;color:var(--bg);background:var(--c,var(--mu))}
dl.cd{margin:10px 0 0;font-size:13px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 12px}
dl.cd dt{color:var(--mu)}dl.cd dd{margin:0;font-family:"JetBrains Mono",monospace;font-size:12px;overflow-wrap:anywhere}
.res{margin-top:10px;padding:10px;border-radius:8px;border:1px solid var(--ln);font-size:13px;display:none}
.res.on{display:block}
</style>
<section class="box" style="margin-top:12px"><h2>Handoff ledger <span class="mu" style="font-weight:400;font-size:13px">· every call between uFlow, the worker, the Execution Agent, clerks and systems, newest first</span></h2>
<div class="led"><table><thead><tr><th>#</th><th>Direction</th><th>From → to</th><th>What is handed over</th><th>Via</th></tr></thead><tbody id="ledb"><tr><td colspan="5" class="mu">No handoffs yet. They start when uFlow runs the case.</td></tr></tbody></table></div></section>
<div class="below">
<section class="box"><h2 id="xt">Call detail</h2><div class="io"><div><span>Request / input</span><pre id="xi">—</pre></div><div><span>Response / output</span><pre id="xo">—</pre></div></div><div class="pol" id="pol"></div></section>
<section class="box"><h2>Event log</h2><ul id="log"></ul><dl class="cd" id="data"></dl><div class="res" id="res"></div></section>
</div>

</main>
<style>
.qi{display:none;position:absolute;width:var(--qs,26px);height:var(--qs,26px);min-height:0;padding:0;border-radius:50%;border:calc(var(--qs,26px)*.08) solid var(--hu);background:var(--port);color:var(--hu);font-family:Inter,sans-serif;font-weight:800;font-size:calc(var(--qs,26px)*.55);line-height:1;text-align:center;cursor:pointer;z-index:6;box-shadow:0 0 0 calc(var(--qs,26px)*.12) color-mix(in srgb,var(--hu) 25%,transparent)}
.qi:hover,.qi:focus-visible{background:var(--hu);color:var(--bg);outline:none}
.qi{z-index:9;font-size:calc(var(--qs,26px)*.5)!important;font-variant-numeric:tabular-nums}
body.qon .nd>b,body.qon .nd>i,body.qon .q>b,body.qon .q>i{padding-right:min(calc(var(--qs,26px)*.6),34px)}
.qi em{position:absolute;top:-8%;right:-8%;width:calc(var(--qs,26px)*.3);height:calc(var(--qs,26px)*.3);background:var(--rd);border-radius:50%;border:1.5px solid var(--cv);font-size:0}
body.qon .qi{display:block}
.qsel{outline:3px solid var(--hu)!important;outline-offset:3px}
.qp{position:fixed;top:0;right:0;width:400px;height:100vh;background:var(--p);border-left:1px solid var(--ln);z-index:30;display:none;flex-direction:column}
body.qon .qp{display:flex}
@media(min-width:1100px){body.qon main{margin-right:400px}}
@media(max-width:1099px){.qp{top:auto;bottom:0;width:100%;height:72vh;border-left:0;border-top:2px solid var(--hu);border-radius:14px 14px 0 0}}
.qh{padding:14px 16px 10px;border-bottom:1px solid var(--ln)}
.qh h2{margin:0;font-size:17px;display:flex;gap:8px;align-items:center;justify-content:space-between}
.qh p{margin:4px 0 0;font-size:12.5px;color:var(--mu)}
.qh .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.qh button{min-height:34px;font-size:12.5px;padding:0 10px}
.qcats{display:flex;gap:5px;flex-wrap:wrap;padding:8px 16px;border-bottom:1px solid var(--ln)}
.qcats button{min-height:30px;font-size:12px;padding:0 9px;border-radius:99px}
.qcats button.on{background:var(--hu);color:var(--bg);border-color:var(--hu)}
.ql{overflow:auto;padding:6px 16px 20px;flex:1}
.ql h3{font-size:13px;margin:14px 0 6px;color:var(--hu)}
.qq{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start;padding:8px 10px;border:1px solid var(--ln);border-radius:8px;margin-bottom:6px;font-size:13.5px;background:var(--p2)}
.qq small{display:block;color:var(--mu);font-size:11.5px;margin-top:2px}
.qs{min-height:30px;font-size:11.5px;padding:0 9px;border-radius:99px;white-space:nowrap}
.qs.s0{color:var(--mu)}.qs.s1{color:var(--ok);border-color:var(--btn)}.qs.s2{color:var(--rd);border-color:var(--rd)}
.qsum{font-size:12px;color:var(--mu);padding:8px 16px;border-top:1px solid var(--ln)}
.qq.cus{border-style:dashed;border-color:var(--ag)}
.qdel{display:inline-block;margin-top:4px;min-height:28px;font-size:12px;padding:0 9px;color:var(--rd);border-color:var(--rd)}
.qadd{margin:16px 0 8px;padding:12px;border:1px solid var(--ag);border-radius:10px;display:grid;gap:8px;background:color-mix(in srgb,var(--ag) 6%,transparent)}
.qadd b{font-size:13.5px}
.qadd textarea,.qadd input,.qadd select{font:16px Inter,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--ln);border-radius:8px;padding:8px 10px;width:100%}
.qadd textarea:focus,.qadd input:focus,.qadd select:focus{outline:2px solid var(--ag)}
.qrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.qrow button{grid-column:1/-1}
@media(max-width:420px){.qrow{grid-template-columns:minmax(0,1fr)}}
.qexp{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 16px;border-top:1px solid var(--ln)}
.qexp button{min-height:34px;font-size:12.5px;padding:0 10px}
#qmsg{font-size:12px;color:var(--mu)}
body.qon .lw:not(.full),body.qon .stage:not(.full){overflow:visible}
body.qmin .qp{height:auto}
body.qmin .qp .row,body.qmin .qp .qcats,body.qmin .qp .ql,body.qmin .qp .qsum,body.qmin #qsub,body.qmin .qp .qsave{display:none!important}
body.qmin #qminhint{display:block!important}
@media(max-width:1099px){body.qon main{padding-bottom:75vh}body.qmin main{padding-bottom:120px}}
.co{position:absolute;z-index:8;width:350px;background:var(--p2);border:2px solid var(--hu);border-radius:12px;box-shadow:0 12px 32px var(--sh);font-size:14px;line-height:1.4;display:flex;flex-direction:column;max-height:360px}
.co header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 10px 8px 14px;border-bottom:1px solid var(--ln);background:var(--port);border-radius:10px 10px 0 0}
.co header b{font-size:15px;color:var(--hu)}
.co header span{font-size:12px;color:var(--mu)}
.co header button{min-height:30px;width:30px;padding:0;font-size:14px}
.co .cb{overflow:auto;padding:4px 12px 10px}
.co h4{margin:10px 0 4px;font-size:12.5px;color:var(--hu)}
.co .ci{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start;padding:6px 0;border-bottom:1px solid color-mix(in srgb,var(--ln) 55%,transparent)}
.co .ci button{min-height:28px;font-size:12px;padding:0 9px;border-radius:99px;white-space:nowrap}
.co::before{content:"";position:absolute;top:18px;width:14px;height:14px;background:var(--port);border:2px solid var(--hu);transform:rotate(45deg)}
.co.r::before{left:-9px;border-top:0;border-right:0}
.co.l::before{right:-9px;border-bottom:0;border-left:0}
.co.b::before{display:none}
.qtools{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.qh .row button.on{background:var(--hu);color:var(--bg);border-color:var(--hu)}
body.qon .nd,body.qon .q,body.qon .pt{cursor:pointer}
.qsel2{outline:3px solid var(--hu)!important;outline-offset:3px;box-shadow:0 0 0 8px color-mix(in srgb,var(--hu) 20%,transparent)!important}
.qhint{margin:0;padding:6px 16px 0;font-size:12.5px;color:var(--mu)}
#qaddw{margin:10px 0 6px;position:relative}
#qaddw.edit{border-color:var(--hu);background:color-mix(in srgb,var(--hu) 8%,transparent)}
.qadd label{font-size:12px;color:var(--mu);display:grid;gap:3px}
.qbtns{display:flex;gap:8px;flex-wrap:wrap}.qbtns button{flex:1 1 140px;min-height:38px}
.qacts{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
.qacts button{min-height:28px;font-size:12px;padding:0 9px}
.qedt{color:var(--ag);border-color:var(--ag)}
.qrm{color:var(--mu);border-color:var(--ln)}.qrm:hover{color:var(--rd);border-color:var(--rd)}
.qundo{min-height:26px;font-size:12px;padding:0 9px;margin-left:4px;color:var(--ag);border-color:var(--ag)}
.qremd{margin-top:14px;border:1px dashed var(--ln);border-radius:8px;padding:6px 10px}.qremd summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--mu);padding:4px 0}.qremd h4{font-size:12.5px;margin:10px 0 4px;color:var(--ink)}.qq.qrmd{opacity:.75}
.qmsg{font-size:12.5px;padding:0 16px 6px;color:var(--ink)}.qmsg:empty{display:none}
.qsave{font-size:12px;padding:5px 16px;color:var(--mu);border-top:1px solid var(--ln)}
.qsave.ok{color:var(--ok)}.qsave.warn{color:var(--hu)}
.qnew{animation:qnew 1.6s ease-out}
@media(max-width:1099px){.qp{height:84vh}#qsub{display:none}.qh{padding:10px 12px 8px}.qh h2{font-size:15.5px}
.qh .row,.qcats,.qexp{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
.qh .row button,.qcats button,.qexp button{flex:0 0 auto;white-space:nowrap}.qh .row{margin-top:6px}
.qcats{padding:6px 12px!important}.qexp{padding:6px 12px}.qmsg{padding:0 12px 4px}.ql{padding:4px 12px 16px}.qsave{padding:4px 12px;font-size:11.5px}#qaddw{margin-top:6px}}
@keyframes qnew{from{box-shadow:0 0 0 3px var(--ag)}to{box-shadow:0 0 0 0 transparent}}
@media(prefers-reduced-motion:reduce){.qnew{animation:none}}
</style>
<aside class="qp" id="qp" aria-label="Questions">
<div class="qh"><h2><span id="qtitle">General questions</span><span style="display:flex;gap:6px"><button id="qmin" aria-label="Minimise panel">▾</button><button id="qclose" aria-label="Close questions layer">✕</button></span></h2><p id="qminhint" class="mu" style="display:none;margin:4px 0 0;font-size:13px">Tap a <b style="color:var(--hu)">?</b> on any box to see its questions and type your own, or open the panel.</p><p id="qsub">Platform-wide questions. Click a ? on any box to see the questions for that box.</p>
<div class="row" role="tablist"><button id="qbox" disabled>Selected box</button><button id="qgen">0 · General questions</button><button id="qmine">✎ My questions (0)</button><button id="qall">All boxes</button><button id="qgap">Gap analysis</button></div><div class="row" id="qboxtools" style="display:none"><button id="qprev" aria-label="Previous question stop">◀ Prev stop</button><button id="qnext" aria-label="Next question stop">Next stop ▶</button><button id="qpin">Pin on diagram</button><button id="qcloseall">Clear pins</button></div></div>
<div class="qcats" id="qcats"></div>
<div class="ql" id="ql"><div id="qaddw"></div><div id="qlist"></div></div>
<div class="qexp"><button id="qx" class="pri">⬇ Export all to Excel</button><button id="qxm">⬇ My questions only</button><button id="qsp">⬇ Save page with my questions</button><button id="qimp">⬆ Load from Excel</button><input type="file" id="qfile" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden><button id="qcopy">Copy as table</button></div><div id="qmsg" class="qmsg" role="status"></div>
<div class="qsave" id="qsave" role="status">Your questions and statuses are saved in this browser.</div>
<div class="qsum" id="qsum"></div>
</aside>
<script>
{
const PAGE_SRC=document.documentElement.outerHTML;
const $=id=>document.getElementById(id);
const J=o=>typeof o==='string'?o:JSON.stringify(o,null,2);
const txt=(el,v)=>{el.textContent=v};
const C={uf:'var(--uf)',wk:'var(--wk)',ag:'var(--ag)',hu:'var(--hu)',sy:'var(--sy)',ok:'var(--ok)',st:'var(--st)'};

/* zones: [x,y,w,h,title] */
const ZN=[[195,70,205,250,'Frontend LZ'],[595,40,1160,416,'Ada LZ · Process Design project (design time) · ADK on Cloud Run'],[745,465,610,405,'Ada LZ · Process Execution (run time)'],[1495,465,260,420,'MCP servers · bank systems'],[20,895,1735,100,'Shared services · used by every agent, harness and MCP server']];
/* nodes: id,x,y,w,h,kind,title,sub */
const ND=[
['biz',20,140,150,110,'hu','Business + IT','process owners'],
['fe',215,100,170,80,'','Frontend','review front-end (web)'],
['be',215,210,170,90,'','Backend','upload, review, approve'],
['apx',425,90,130,230,'sy','Ada Apigee','A2A / REST entry · auth, quotas, keys, logs'],
['hb',620,70,300,225,'ag','Handbook Agent','orchestrator + sub-agents'],
['wf',960,70,300,225,'ag','Workflow Agent','builds the process package'],
['mreg',1500,70,240,230,'sy','MCP tool registry','Apigee API products + tool schemas'],
['src',620,315,170,126,'st','Process Sources','gs://process-sources'],
['hbk',805,315,170,126,'st','Process Handbooks','gs://process-handbooks'],
['pkg',990,315,170,126,'st','Process Packages','gs://process-packages'],
['rc',1175,315,280,134,'st','Reuse catalogue · agent registry','Cloud SQL · agent cards'],
['clk',20,690,150,100,'hu','Clerks','uFlow tasklist'],
['uf',205,470,345,400,'uf','uFlow (Camunda 7)','controls the workflow · outside Ada LZ'],
['apa',588,520,128,200,'sy','Ada Apigee','A2A entry to harnesses'],
['har',770,495,410,260,'ag','Process Agent Harness · cluster A','ADK · Cloud Run'],
['art',1200,500,145,140,'st','Artifacts · cluster A','Cloud Storage'],
['wk',770,775,410,80,'wk','Deterministic worker','exact call from the workflow config, no LLM'],
['mgw',1380,480,95,380,'sy','Ada Apigee · MCP gateway',''],
['dms',1510,488,230,120,'sy','System A · DMS','dms-mcp'],
['cm',1510,614,230,114,'sy','System B · Customer master','custmaster-mcp'],
['cb',1510,734,230,146,'sy','System C · Core banking','corebank-mcp'],
['log',35,910,260,78,'','Logging','Cloud Logging'],
['mon',315,910,260,78,'','Monitoring','alerts'],
['trc',595,910,260,78,'','Cloud Trace','one trace per run'],
['sec',875,910,260,78,'','Secret Manager','system credentials, API keys'],
['areg',1155,910,280,78,'','Artifact Registry','agent and harness images'],
['evl',1455,910,285,78,'','Eval datasets & results','golden sets, LLM-as-judge']];
const HB=['Load sources','Parse rows (code)','Extract steps, rules, systems','Find gaps','Assemble handbook JSON','Evaluation 1','Business approval'];
const WF=['Read approved handbook','Query reuse catalogue','Map steps to MCP tools','Write BPMN + DMN','Write agent configs','Evaluation 2','Business + IT approval','Deploy to uFlow'];
const UF=[['s1','1 Read request','worker'],['s2','2 Validate','DMN rule in uFlow'],['gw','complete?','gateway'],['s3','3 Extract data','agent · config S03'],['s4','4 Prepare outcome','agent · config S04'],['s5','5 Approve outcome','clerk task'],['s6','6 Write result','worker'],['end','Completed','']];
let nh='';
ZN.forEach(z=>{nh+='<div class="zn" style="left:'+z[0]+'px;top:'+z[1]+'px;width:'+z[2]+'px;height:'+z[3]+'px"><span>'+z[4]+'</span></div>'});
ND.forEach(([id,x,y,w,h,k,t,s])=>{
const vert=id==='mgw';
nh+='<div class="nd'+(k?' k-'+k:'')+(vert?' vert':'')+'" id="n-'+id+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"><b>'+t+'</b>'+(s?'<i>'+s+'</i>':'')+'<div class="v" id="v-'+id+'"></div></div>'});
$('nodes').innerHTML=nh;
/* static inner content */
$('v-hb').innerHTML=HB.map((s,j)=>'<div id="h-'+j+'">'+(j+1)+'. '+s+'</div>').join('');
$('v-wf').innerHTML=WF.map((s,j)=>'<div id="w-'+j+'">'+(j+1)+'. '+s+'</div>').join('');
$('v-uf').innerHTML=UF.map(u=>'<div id="u-'+u[0]+'"><b>'+u[1]+'</b> <span class="mu">· '+u[2]+'</span></div>').join('')+'<div id="u-hb" style="border:1px dashed var(--hu)"><b>Hand back</b> <span class="mu">· clerk takes over</span></div>';
$('n-uf').insertAdjacentHTML('beforeend','<div class="cov" id="cov">Not deployed yet: waits for the approved package</div>');
$('v-har').innerHTML='<div class="m" id="hv">image: not built</div>'+
'<div style="display:grid;grid-template-columns:150px minmax(0,1fr);gap:8px;background:none;padding:0">'+
'<div style="background:var(--in);padding:6px" id="n-orc"><b style="font-size:12px">Orchestrator</b><div class="v" style="margin-top:3px"><div id="o-0">reads config + input</div><div id="o-1">splits work</div><div id="o-2">combines, checks</div><div id="o-3">returns or hands back</div></div></div>'+
'<div style="background:none;padding:0;display:grid;gap:5px">'+
[['A','doc-reader','dms-mcp.get_document'],['B','address-validator','custmaster-mcp.get_customer_address'],['C','outcome-drafter','corebank-mcp.create_change_draft']].map(a=>'<div id="n-s'+a[0]+'" style="background:var(--in);padding:5px 7px"><b>'+a[0]+' · '+a[1]+'</b><br><span class="m mu">'+a[2]+'</span></div>').join('')+
'<div style="background:none;border:1px dashed var(--ln);color:var(--mu)">… n more, added as needed</div></div></div>';
$('n-mgw').querySelector('b').insertAdjacentHTML('afterend','');
const SYS={dms:['get_request · read','get_document · read'],cm:['get_customer_address · read'],cb:['create_change_draft · draft','commit_change · write (worker only)']};
Object.entries(SYS).forEach(([k,t])=>{$('v-'+k).innerHTML='<div id="r-'+k+'" class="mu">not registered</div>'+t.map((x,j)=>'<div id="t-'+k+'-'+j+'" class="m">'+x+'</div>').join('')});

/* edges: id, points, label, label position index */
const EG={
e1:[[170,190],[215,140]],e2:[[300,180],[300,210]],e3:[[385,255],[425,255]],e4:[[555,150],[620,150],'upload'],
e5:[[700,295],[700,315],'load'],e6:[[880,295],[880,315],'write'],e7:[[940,315],[940,305],[1000,305],[1000,295],''],
e8:[[1240,295],[1240,315],'reuse'],e9:[[1090,295],[1090,315],'publish'],e10:[[1260,120],[1500,120],'tool lookup'],
e11:[[1050,441],[1050,458],[380,458],[380,470],'deploy workflow config'],e12:[[1120,441],[1120,495],'L:config (read-only)'],
e13:[[1185,495],[1185,476],[1330,476],[1330,441],'agent cards'],e14:[[1620,300],[1620,458],[1427,458],[1427,480],'registered tools'],
e15:[[205,740],[170,740],''],e16:[[550,620],[590,620],'A2A'],e17:[[716,620],[770,620],'A2A'],
e18:[[1180,672],[1380,672],'MCP'],e19:[[1180,545],[1200,545],''],e20:[[550,815],[770,815],'external task'],e21:[[1180,815],[1380,815],'MCP'],
e22:[[1475,545],[1510,545],''],e23:[[1475,662],[1510,662],''],e24:[[1475,790],[1510,790],'']};
let eh='';
Object.entries(EG).forEach(([id,pts])=>{const P=pts.filter(p=>Array.isArray(p));const lab=pts.find(p=>typeof p==='string')||'';
eh+='<path id="p-'+id+'" d="M'+P.map(p=>p.join(',')).join('L')+'"/>';
if(lab){let a=P[0],b=P[1];if(P.length>3){a=P[1];b=P[2]}const lx=(a[0]+b[0])/2,ly=(a[1]+b[1])/2;const vert=a[0]===b[0];const lf=lab.startsWith('L:');const t=lf?lab.slice(2):lab;
eh+='<text id="l-'+id+'" x="'+(vert?(lf?lx-6:lx+6):lx)+'" y="'+(vert?ly+4:ly-6)+'" text-anchor="'+(vert?(lf?'end':'start'):'middle')+'">'+t+'</text>'}});
$('ed').innerHTML=eh;


/* layer 1: uFlow workflow with handoffs */
const LCOL=['start','s1','s2','gw','s3','s4','s5','s6','end'];
const cx=c=>170+LCOL.indexOf(c)*176+88;
const LY={uf:[20,130],wk:[140,240],ag:[250,350],hu:[360,470]};
let lh='';
[['uf','uFlow','controls · rules · tasks'],['wk','Deterministic worker','exact calls, no LLM'],['ag','Execution Agent','harness cluster A'],['hu','Human','clerks · uFlow tasklist']].forEach(([k,t,sub])=>{lh+='<div class="ln '+k+'" style="top:'+LY[k][0]+'px;height:'+(LY[k][1]-LY[k][0])+'px"><b style="color:'+C[k]+'">'+t+'<small>'+sub+'</small></b></div>'});
const UQ={start:['Request arrives','','ev'],s1:['1 Read request','service task'],s2:['2 Validate','DMN, runs in uFlow'],gw:['complete?','','gwy'],s3:['3 Extract data','service task · A2A'],s4:['4 Prepare outcome','service task · A2A'],s5:['5 Approve','user task'],s6:['6 Write result','service task'],end:['End','','ev']};
LCOL.forEach(c=>{const [t,sub,k]=UQ[c];const x=cx(c);
if(k==='ev')lh+='<div class="q ev" id="q-'+c+'" style="left:'+(x-34)+'px;top:41px;width:68px;height:68px;font-size:11.5px"><span>'+t+'</span></div>';
else if(k==='gwy')lh+='<div class="q gwy" id="q-'+c+'" style="left:'+(x-34)+'px;top:41px;width:68px;height:68px;padding:0"><span style="font-size:11.5px">'+t+'</span></div>';
else lh+='<div class="q" id="q-'+c+'" style="left:'+(x-68)+'px;top:40px;width:136px;height:70px"><b>'+t+'</b><i>'+sub+'</i></div>'});
const XQ={s1:['wk','Worker','DMS · get_request'],s3:['ag','Harness · orchestrator','sub-agents A + B · read'],s4:['ag','Harness · orchestrator','sub-agent C · draft'],s5:['hu','Clerk','approve DRAFT-5531'],s6:['wk','Worker','Core banking · commit (write)'],hbgw:['hu','Hand back','incomplete request'],hbs3:['hu','Hand back','low confidence']};
Object.entries(XQ).forEach(([c,[ln,t,sub]])=>{const col=c.startsWith('hb')?c.slice(2):c;const x=cx(col);const y=LY[ln][0]+12;
lh+='<div class="q x-'+ln+'" id="x-'+c+'" style="left:'+(x-65)+'px;top:'+y+'px;width:130px;height:'+(c.startsWith('hb')?76:86)+'px'+(c.startsWith('hb')?';border-style:dashed':'')+'"><b>'+t+'</b><i>'+sub+'</i><div class="act" id="xa-'+c+'"></div></div>'});
$('lnodes').innerHTML=lh;
/* layer paths */
let lq='<defs><marker id="la" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" style="fill:var(--lab)" stroke="none"/></marker><marker id="la2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" style="fill:var(--ag)" stroke="none"/></marker></defs>';
LCOL.slice(0,-1).forEach((c,j)=>{const n=LCOL[j+1];const x1=cx(c)+(UQ[c][2]?34:68),x2=cx(n)-(UQ[n][2]?34:68);lq+='<path class="sf" id="sf-'+c+'" d="M'+x1+',75L'+x2+',75" marker-end="url(#la)"/>'});
const HL={wk:['external task','complete'],ag:['A2A + config','A2A result'],hu:['user task','decision']};
['s1','s3','s4','s5','s6'].forEach(c=>{const ln=XQ[c][0];const x=cx(c),yt=LY[ln][0]+12;
lq+='<path id="hq-'+c+'-dn" d="M'+(x-30)+',110L'+(x-30)+','+yt+'" marker-end="url(#la)"/><text id="ht-'+c+'-dn" x="'+(x-36)+'" y="'+({wk:126,ag:168,hu:250}[ln])+'" text-anchor="end">'+HL[ln][0]+' ↓</text>';
lq+='<path id="hq-'+c+'-up" d="M'+(x+30)+','+yt+'L'+(x+30)+',110" marker-end="url(#la)"/><text id="ht-'+c+'-up" x="'+(x+36)+'" y="'+({wk:126,ag:222,hu:320}[ln])+'">↑ '+HL[ln][1]+'</text>'});
lq+='<path id="hq-gw-hb" d="M'+cx('gw')+',109L'+cx('gw')+',372" marker-end="url(#la)"/><text id="ht-gw-hb" x="'+(cx('gw')+6)+'" y="335">no → hand back</text>';
lq+='<path id="hq-s3-hb" d="M'+(cx('s3')-6)+',110L'+(cx('s3')-6)+',122L'+(cx('s3')-80)+',122L'+(cx('s3')-80)+',360L'+(cx('s3')-6)+',360L'+(cx('s3')-6)+',372" marker-end="url(#la)"/><text id="ht-s3-hb" x="'+(cx('s3')-86)+'" y="232" text-anchor="end">clerk task</text>';
$('lq').innerHTML=lq;

/* scale */
let zmode=0;const ZL=['View: fit window','View: fit width','View: 100%'];
function fit(){const st=$('stage'),cv=$('cv');const w=st.clientWidth;const bar=document.querySelector('.bar');const bh=bar&&getComputedStyle(bar).position==='sticky'?bar.offsetHeight:0;
let s=zmode===2?1:zmode===1?Math.min(1,w/1760):Math.min(1,w/1760,Math.max(0.3,(innerHeight-bh-16)/1690));
cv.style.setProperty('--qs',Math.round(Math.min(90,Math.max(26,24/s)))+'px');cv.style.transform='scale('+s+')';
st.classList.toggle('full',zmode===2);
if(zmode===2){cv.style.position='relative';cv.style.left='0';st.style.height='1692px'}else{cv.style.position='absolute';cv.style.left=Math.max(0,(w-1760*s)/2)+'px';st.style.height=(1690*s)+'px'}
if(S)render(false,true)}
new ResizeObserver(()=>fit()).observe($('stage'));addEventListener('resize',()=>fit());
$('zoom').textContent=ZL[0];$('zoom').addEventListener('click',()=>{zmode=(zmode+1)%3;$('zoom').textContent=ZL[zmode];fit()});

/* packets */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let anims=[];
function packets(list,dur,hf){anims.forEach(a=>a.stop=1);anims=[];$('pk').innerHTML='';$('lp').innerHTML='';$('xl').innerHTML='';
const L2=(list||[]).map(x=>[x[0],x[1],'pk','p-']);if(hf&&['dn','up','hb'].includes(hf[1]))L2.push([hf[0]+'-'+hf[1],hf[3]||'','lp','hq-']);
{const k=bkey();if(k&&hf&&hf[1]!=='wk'){const pt=BMAP[k];const rev=hf[1]==='up';L2.push([(rev?'-':'')+'xb-'+k,'','xl','']);L2.push([(rev?'-':'')+'xp-'+pt,hf[3]||'','xl',''])}}
L2.forEach(([eid,lab,sv,pre])=>{const svg=$(sv);const rev=eid[0]==='-',id=rev?eid.slice(1):eid,p=$(pre+id);if(!p||!p.getTotalLength)return;
const L=p.getTotalLength();const g=document.createElementNS('http://www.w3.org/2000/svg','g');
g.innerHTML='<circle r="8" style="fill:var(--pk);stroke:var(--pks);stroke-width:2.5"/><text x="11" y="-9"></text>';g.querySelector('text').textContent=lab||'';svg.append(g);
const a={stop:0};anims.push(a);const t0=performance.now();
const f=now=>{if(a.stop)return;let t=RM?1:Math.min(1,(now-t0)/dur);const q=p.getPointAtLength((rev?1-t:t)*L);g.setAttribute('transform','translate('+q.x+','+q.y+')');if(t<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}

const CFG3='agent_config:\n  id: ACM-S03\n  harness: cluster-a\n  requires_harness: ">=2.3"\n  sub_agents: [doc-reader, address-validator]\n  tools:\n    - dms-mcp.get_document (read)\n    - custmaster-mcp.get_customer_address (read)\n  output: {new_address, effective_date, confidence}\n  hand_back: confidence < 0.7 → clerk\n  limits: {max_turns: 15, timeout_s: 120}';

/* events */
let E=[],i=-1,timer=null,choice=null,waiting=false,S=null;
const ev=o=>E.push(o);
const mcp=(sys,tool,caller,step,access,req,res)=>({sys,tool,caller,step,access,req,res});
function build(){
E=[];const inc=$('t1').checked,low=$('t2').checked;
ev({ph:0,tag:'Engineering',c:'sy',msg:'System teams register their MCP servers behind the Apigee MCP gateway: tools, schemas and access levels go into the MCP tool registry',on:['mreg','mgw','dms','cm','cb','sec'],pk:[['-e14','register']],reg:{mreg:['dms-mcp · 2 tools · read','custmaster-mcp · 1 tool · read','corebank-mcp · draft + write (worker only)']},sysreg:1,
xt:'MCP tool registry record',xo:{server:'corebank-mcp',gateway_path:'/mcp/corebank',api_product:'mcp-corebank',tools:[{name:'create_change_draft',access:'draft',allowed_callers:['sa-harness-cluster-a']},{name:'commit_change',access:'write',allowed_callers:['sa-det-worker']}],auth:'OAuth client credentials · secret in Secret Manager',status:'approved'}});
ev({ph:0,tag:'CI/CD',c:'sy',msg:'Agent images built, evaluated on golden sets and pushed to Artifact Registry; harness cluster A carries agent definitions A, B, C',on:['areg','evl','har','hb','wf'],reg:{areg:['handbook-agent:1.0.0','workflow-agent:1.0.0','harness-cluster-a:2.3.0']},harness:1,
xt:'Artifact Registry · harness image',xo:{image:'harness-cluster-a:2.3.0',agent_definitions:[{name:'doc-reader',mcp:['dms-mcp.get_document'],skills:['read-customer-letter']},{name:'address-validator',mcp:['custmaster-mcp.get_customer_address'],skills:['validate-postal-address']},{name:'outcome-drafter',mcp:['corebank-mcp.create_change_draft'],scripts:['format_change_request.py']}],eval:{golden_set:'cluster-a-gs-v3',score:0.95,threshold:0.9},rollout:'candidate 0% → promoted DEV → UAT → PRD'}});
ev({ph:0,tag:'Registry',c:'ok',msg:'Harness publishes its agent card (GET /agent/card); the reuse catalogue indexes sub-agents A, B, C',on:['har','rc'],pk:[['e13','agent card']],reg:{rc:['doc-reader @ cluster-a 2.3','address-validator @ cluster-a 2.3','outcome-drafter @ cluster-a 2.3']},
xt:'GET /agent/card → reuse catalogue row',xo:{name:'address-validator',harness:'cluster-a',endpoint:'apigee:/a2a/cluster-a',skills:['validate-postal-address'],mcp_tools:['custmaster-mcp.get_customer_address'],category:'address · validation',eval_score:0.96,reusable:true}});
/* phase 1 */
ev({ph:1,tag:'Business',c:'hu',msg:'Process owner uploads ACM.xlsx (6 rows, one per step) in the Frontend; it travels through Apigee to the Handbook Agent',on:['biz','fe','be','apx','hb','src'],pk:[['e1','ACM.xlsx'],['e2','upload'],['e3','upload'],['e4','ACM.xlsx'],['e5','store']],hs:0,reg:{src:['ACM/ACM.xlsx · gen 1']},
xt:'Upload → gs://process-sources',xi:{file:'ACM.xlsx',rows:6,via:'Frontend LZ → Apigee → Handbook Agent'},xo:{stored:'gs://process-sources/ACM/ACM.xlsx',generation:1},d:{source:'ACM.xlsx · 6 rows'}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Parser reads the 6 rows with code (no LLM) and gives each a src_ref',on:['hb','src'],pk:[['-e5','rows']],hs:1,
xt:'Parse row 5',xi:'| 3 | Extract data | Clerk | DMS, Customer master | read | letter → new address |',xo:{step_id:'ACM-S03',seq:3,actor:'Clerk',systems_raw:'DMS, Customer master',access:'read',src_ref:'ACM.xlsx#Steps!R5'}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Extractor proposes step types and looks up every named system in the MCP tool registry',on:['hb','mreg'],hs:2,
xt:'Extract steps, rules, systems',xi:{systems_named:['DMS','Customer master','Core banking']},xo:{step_types:{S1:'deterministic',S2:'rule',S3:'agentic',S4:'agentic',S5:'human',S6:'deterministic'},registry_matches:['dms-mcp','custmaster-mcp','corebank-mcp'],rule_S2:'signature present AND address filled → complete'}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Gap finder raises 1 question: who approves step 5?',on:['hb'],hs:3,xt:'Find gaps',xo:{open_questions:[{id:'Q1',step:'S5',question:'Which role approves the outcome?'}]}});
ev({ph:1,tag:'Handbook',c:'ag',msg:'Assembler writes handbook JSON v1.0 (draft) with every statement traced to a row',on:['hb','hbk'],pk:[['e6','handbook v1.0']],hs:4,reg:{hbk:['ACM v1.0 · draft']},
xt:'gs://process-handbooks/ACM/v1.0/handbook.json',xo:{handbook_id:'HB-ACM',version:'1.0',status:'draft',steps:6,traced:'100%'},d:{handbook:'ACM v1.0 · draft'}});
ev({ph:1,tag:'Evaluation 1',c:'wk',msg:'Hard gates pass and the LLM judge scores 0.93',on:['hb','evl'],hs:5,xt:'Evaluation 1',xo:{schema_valid:true,rows_covered:'6/6',traced:'100%',llm_judge:0.93,result:'pass → in_review'}});
ev({ph:1,tag:'Business',c:'hu',msg:'Process owner answers Q1 in the Frontend and approves handbook ACM v1.0',on:['biz','fe','be','apx','hb','hbk','log'],pk:[['e1','approve'],['e2','approve'],['e3','approve'],['e4','approve']],hs:6,hdone:1,reg:{hbk:['ACM v1.0 · approved'],log:['audit · handbook approved']},
xt:'Handbook approved',xo:{handbook:'ACM v1.0',status:'approved',approved_by:'process owner',hash:'sha256:9f2c…',audit:'Cloud Logging'},d:{handbook:'ACM v1.0 · approved'}});
/* phase 2 */
ev({ph:2,tag:'Workflow',c:'ag',msg:'Workflow Agent reads the approved handbook',on:['wf','hbk'],pk:[['e7','handbook v1.0']],ws:0,xt:'Read handbook',xo:{steps:6,agentic:['S3','S4'],deterministic:['S1','S6'],rule:['S2'],human:['S5']}});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Reuse catalogue: doc-reader, address-validator and outcome-drafter already exist on cluster A',on:['wf','rc'],pk:[['-e8','matches']],ws:1,
xt:'Query reuse catalogue',xi:{needs:['read customer letter','validate address','draft core banking change']},xo:{matches:['doc-reader','address-validator','outcome-drafter'],harness:'cluster-a 2.3',new_agents_needed:0}});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Maps steps to registered MCP tools; agents get read and draft only, the write goes to the worker',on:['wf','mreg'],pk:[['e10','lookup']],ws:2,
xt:'Map steps to MCP tools',xo:{S1:'dms-mcp.get_request · worker',S3:['dms-mcp.get_document','custmaster-mcp.get_customer_address'],S4:'corebank-mcp.create_change_draft',S6:'corebank-mcp.commit_change · worker only'}});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Writes the BPMN workflow (6 steps + gateway) and the DMN table for step 2',on:['wf'],ws:3,xt:'workflow.bpmn (extract)',
xo:'<serviceTask id="S1" camunda:topic="det-worker"/>\n<businessRuleTask id="S2" camunda:decisionRef="acm_complete"/>\n<exclusiveGateway id="GW1" name="complete?"/>\n<serviceTask id="S3" camunda:topic="agent-a2a" agentConfig="ACM-S03"/>\n<serviceTask id="S4" camunda:topic="agent-a2a" agentConfig="ACM-S04"/>\n<userTask id="S5" camunda:candidateGroups="backoffice-lead"/>\n<serviceTask id="S6" camunda:topic="det-worker"/>'});
ev({ph:2,tag:'Workflow',c:'ag',msg:'Writes agent configs ACM-S03 and ACM-S04, one per agentic step',on:['wf'],ws:4,xt:'agents/ACM-S03.yaml',xo:CFG3,d:{agent_configs:'ACM-S03, ACM-S04'}});
ev({ph:2,tag:'Evaluation 2',c:'wk',msg:'Package checks pass',on:['wf','evl'],ws:5,xt:'Evaluation 2',xo:{bpmn_valid:true,every_agentic_step_has_config:true,tools_registered:true,harness_compatible:'cluster-a 2.3',write_only_by_worker:true,result:'pass'}});
ev({ph:2,tag:'Business + IT',c:'hu',msg:'Business and IT approve in the Frontend; package ACM-pkg v1.0 is published',on:['biz','fe','be','wf','pkg','log'],pk:[['e9','ACM-pkg v1.0']],ws:6,reg:{pkg:['ACM-pkg v1.0 · approved'],log:['audit · package approved']},
xt:'gs://process-packages/ACM/v1.0/manifest.json',xo:{package:'ACM-pkg v1.0',files:['workflow.bpmn','acm_complete.dmn','agents/ACM-S03.yaml','agents/ACM-S04.yaml'],traces_to:'handbook ACM v1.0',requires:{harness:'cluster-a >=2.3'}},d:{package:'ACM-pkg v1.0'}});
ev({ph:2,tag:'Deploy',c:'uf',msg:'Workflow config deployed to uFlow (mechanism still open in the design)',on:['pkg','uf'],pk:[['e11','BPMN + DMN']],ws:7,wdone:1,deploy:1,xt:'Deploy to uFlow',xo:{process_key:'ACM',version:1,deployed:true}});
/* phase 3 */
ev({ph:3,run:1,tag:'uFlow',c:'uf',msg:'Case CASE-1042 arrives; uFlow starts process ACM v1',on:['uf','trc'],u:{start:'rn'},reg:{trc:['trace CASE-1042']},d:{case:'CASE-1042'},xt:'Process instance started',xo:{process:'ACM',version:1,business_key:'CASE-1042'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s1','dn','','S1 task'],led:['uFlow','Deterministic worker','external task S1 (topic det-worker, case_id)','Camunda external task'],msg:'Step 1 is deterministic: uFlow publishes an external task; the worker picks it up',u0:{start:'dn'},on:['uf','wk'],pk:[['e20','S1 task']],u:{s1:'rn'},xt:'External task S1',xi:{topic:'det-worker',activity:'S1',variables:{case_id:'CASE-1042'}},xo:'locked by det-worker'});
ev({ph:3,tag:'Worker',c:'wk',hf:['s1','wk','MCP → DMS get_request'],led:['Deterministic worker','DMS','tools/call get_request','MCP via Apigee gateway'],msg:'Worker calls DMS through the MCP gateway: get_request (no LLM)',on:['wk','mgw','dms','sec'],pk:[['e21','MCP'],['e22','get_request']],call:mcp('dms','get_request','sa-det-worker','S1','read',{case_id:'CASE-1042'},{request_document_id:'DOC-88213',request_type:'address change',signature:true}),d:{request_doc:'DOC-88213'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s1','up','','result'],led:['Deterministic worker','uFlow','complete task S1 + request_document_id','Camunda REST'],msg:'Worker completes the task; step 1 done',on:['uf','wk'],pk:[['-e20','result']],u:{s1:'dn'},xt:'Complete external task S1',xi:{variables:{request_document_id:'DOC-88213'}},xo:'ok'});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s2','in'],led:['uFlow','uFlow','DMN acm_complete evaluated, no handoff','inside the engine'],msg:'Step 2 is a rule: uFlow evaluates the DMN table itself',on:['uf'],u:{s2:'rn'},xt:'DMN acm_complete',xi:{signature:!inc,address_field:'filled'},xo:{result:inc?'incomplete':'complete'}});
if(inc){
ev({ph:3,tag:'uFlow',c:'uf',hf:['gw','hb','','hand back'],led:['uFlow','Clerk','hand-back task: incomplete request','uFlow tasklist'],msg:'Rule result: incomplete. uFlow hands the case back to a clerk',on:['uf','clk'],pk:[['e15','hand back']],u:{s2:'dn',gw:'fl',hb:'rn'},d:{complete:'no'}});
ev({ph:3,tag:'Human',c:'hu',msg:'Clerk takes over from the tasklist',on:['clk','log'],u:{hb:'dn'},reg:{log:['audit · handed back at S2']},end:'Handed back at step 2: the request was incomplete. No agent and no write were involved.'});return}
ev({ph:3,tag:'uFlow',c:'uf',msg:'Rule result: complete, continue',on:['uf'],u:{s2:'dn',gw:'rn'},d:{complete:'yes'}});
ev({ph:3,tag:'uFlow → A2A',c:'uf',hf:['s3','dn','A2A task received','A2A + S03'],led:['uFlow','Execution Agent','A2A message/stream: step input + agent config ACM-S03','Apigee A2A'],msg:'Step 3 is agentic: uFlow calls harness cluster A through Apigee (A2A) with the step input and agent config ACM-S03',u0:{gw:'dn'},on:['uf','apa','har','orc'],pk:[['e16','A2A'],['e17','S03']],u:{s3:'rn'},ol:0,
xt:'POST /agent/stream (A2A)',xi:{jsonrpc:'2.0',method:'message/stream',params:{message:{role:'user',parts:[{kind:'data',data:{case_id:'CASE-1042',step_id:'ACM-S03',agent_config:'gs://process-packages/ACM/v1.0/agents/ACM-S03.yaml',input:{request_document_id:'DOC-88213'}}}]}}},xo:{task_id:'t-7781',status:'working'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','load config ACM-S03'],led:['Execution Agent','Package store','read agents/ACM-S03.yaml','GCS, read-only'],msg:'Orchestrator loads agent config ACM-S03 read-only from the package store',on:['har','orc','pkg'],pk:[['e12','ACM-S03.yaml']],ol:0,xt:'Load agent config ACM-S03',xi:'gs://process-packages/ACM/v1.0/agents/ACM-S03.yaml',xo:CFG3});
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','delegate → A, B'],led:['Orchestrator','Sub-agents A, B','delegate tasks','inside the harness'],msg:'Orchestrator splits the work between sub-agents A and B',on:['har','orc','sA','sB'],ol:1,xt:'Plan and delegate',xo:{plan:[{to:'A · doc-reader',task:'extract address and date from DOC-88213'},{to:'B · address-validator',task:'compare with current address, validate'}]}});
ev({ph:3,tag:'Agent A',c:'ag',hf:['s3','wk','A: MCP → DMS'],led:['Sub-agent A','DMS','tools/call get_document (read)','MCP via Apigee gateway'],msg:'Sub-agent A reads the letter from DMS through the MCP gateway',on:['har','sA','mgw','dms','sec'],pk:[['e18','MCP'],['e22','get_document']],ol:1,call:mcp('dms','get_document','sa-harness-cluster-a','S03','read',{document_id:'DOC-88213'},{doc_id:'DOC-88213',pages:2,text:'…please update my address to 12 MG Road, Pune 411001 from 1 January 2027…'})});
ev({ph:3,tag:'Agent B',c:'ag',hf:['s3','wk','B: MCP → customer master'],led:['Sub-agent B','Customer master','tools/call get_customer_address (read)','MCP via Apigee gateway'],msg:'Sub-agent B reads the current address from customer master and validates the new one',on:['har','sB','mgw','cm','sec'],pk:[['e18','MCP'],['e23','get_customer_address']],ol:1,call:mcp('cm','get_customer_address','sa-harness-cluster-a','S03','read',{customer_id:'C-55120'},{current_address:'4 FC Road, Pune 411004'})});
if(low){
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','combine: 0.62 < 0.7'],msg:'Orchestrator combines results: confidence 0.62 < 0.7, so the hand-back rule applies',on:['har','orc'],ol:2,xt:'Combine and check',xo:{confidence:0.62,reason:'effective date unclear',decision:'hand back'},d:{confidence:'0.62'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','up','','hand back'],led:['Execution Agent','uFlow','A2A status input-required: hand back, low confidence','A2A response via Apigee'],msg:'Harness returns a hand-back over A2A',on:['har','apa','uf'],pk:[['-e17','hand back'],['-e16','A2A']],ol:3,u:{s3:'fl'},xt:'A2A response',xo:{task_id:'t-7781',status:'input-required',hand_back:{to_role:'clerk',reason:'low confidence'}}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s3','hb','','clerk task'],led:['uFlow','Clerk','hand-back task: low confidence on step 3','uFlow tasklist'],msg:'uFlow sends the case to a clerk',on:['uf','clk'],pk:[['e15','task']],u:{hb:'rn'},xt:'A2A response',xo:{task_id:'t-7781',status:'input-required',hand_back:{to_role:'clerk',reason:'low confidence'}}});
ev({ph:3,tag:'Human',c:'hu',msg:'Clerk completes the extraction manually',on:['clk','log'],u:{hb:'dn'},reg:{log:['audit · handed back at S3']},end:'Handed back at step 3: the agent was not confident enough. Nothing was written.'});return}
ev({ph:3,tag:'Execution',c:'ag',hf:['s3','wk','combine: 0.94 ✓'],led:['Execution Agent','Artifacts bucket','write result.json','GCS'],msg:'Orchestrator combines and checks: confidence 0.94; result artifact saved',on:['har','orc','art'],pk:[['e19','result.json']],ol:2,reg:{art:['CASE-1042/S03/result.json']},xt:'Combine and check',xo:{new_address:'12 MG Road, Pune 411001',effective_date:'2027-01-01',confidence:0.94,decision:'return result'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s3','up','','result'],led:['Execution Agent','uFlow','A2A result: address, date, confidence 0.94','A2A response via Apigee'],msg:'Result returned to uFlow over A2A; step 3 done',on:['har','apa','uf','trc'],pk:[['-e17','result'],['-e16','A2A']],ol:3,u:{s3:'dn'},reg:{trc:['S03 · 3 LLM · 2 MCP · 6.1k tokens']},
xt:'A2A response',xo:{task_id:'t-7781',status:'completed',artifact:{new_address:'12 MG Road, Pune 411001',effective_date:'2027-01-01',confidence:0.94}},d:{new_address:'12 MG Road, Pune 411001',effective_date:'2027-01-01'}});
ev({ph:3,tag:'uFlow → A2A',c:'uf',hf:['s4','dn','A2A task received','A2A + S04'],led:['uFlow','Execution Agent','A2A message/stream: input + agent config ACM-S04','Apigee A2A'],msg:'Step 4 is agentic: uFlow calls the harness with agent config ACM-S04',on:['uf','apa','har','orc'],pk:[['e16','A2A'],['e17','S04']],u:{s4:'rn'},ol:0,xt:'POST /agent/stream (A2A)',xi:{step_id:'ACM-S04',agent_config:'agents/ACM-S04.yaml',input:{customer_id:'C-55120',new_address:'12 MG Road, Pune 411001'}},xo:{task_id:'t-7782',status:'working'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s4','wk','load config ACM-S04'],led:['Execution Agent','Package store','read agents/ACM-S04.yaml','GCS, read-only'],msg:'Orchestrator loads agent config ACM-S04 read-only from the package store',on:['har','orc','pkg'],pk:[['e12','ACM-S04.yaml']],ol:0,xt:'Load agent config ACM-S04',xi:'gs://process-packages/ACM/v1.0/agents/ACM-S04.yaml',xo:'agent_config:\n  id: ACM-S04\n  harness: cluster-a\n  requires_harness: ">=2.3"\n  sub_agents: [outcome-drafter]\n  tools:\n    - corebank-mcp.create_change_draft (draft)\n  output: {draft_id, summary}\n  hand_back: draft rejected by system → clerk\n  limits: {max_turns: 8, timeout_s: 60}'});
ev({ph:3,tag:'Execution',c:'ag',hf:['s4','wk','delegate → C'],led:['Orchestrator','Sub-agent C','delegate task','inside the harness'],msg:'Orchestrator delegates the draft to sub-agent C',on:['har','orc','sC'],ol:1,xt:'Plan and delegate',xo:{plan:[{to:'C · outcome-drafter',task:'create a change draft in core banking for the new address'}]}});
ev({ph:3,tag:'Agent C',c:'ag',hf:['s4','wk','C: MCP → core banking (draft)'],led:['Sub-agent C','Core banking','tools/call create_change_draft (draft)','MCP via Apigee gateway'],msg:'Sub-agent C creates a change draft in core banking: a draft only, no final write',on:['har','sC','mgw','cb','sec'],pk:[['e18','MCP'],['e24','create_change_draft']],ol:1,call:mcp('cb','create_change_draft','sa-harness-cluster-a','S04','draft',{customer_id:'C-55120',change:{address:'12 MG Road, Pune 411001',effective:'2027-01-01'}},{draft_id:'DRAFT-5531',status:'pending_approval'}),d:{draft:'DRAFT-5531'}});
ev({ph:3,tag:'Execution',c:'ag',hf:['s4','wk','check draft ✓'],led:['Execution Agent','Artifacts bucket','write result.json (draft summary)','GCS'],msg:'Orchestrator checks the draft and saves the result artifact',on:['har','orc','art'],pk:[['e19','result.json']],ol:2,reg:{art:['CASE-1042/S04/result.json']},xt:'Combine and check',xo:{draft_id:'DRAFT-5531',status:'pending_approval',summary:'Change address from 4 FC Road to 12 MG Road from 1 Jan 2027',decision:'return result'}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s4','up','','result'],led:['Execution Agent','uFlow','A2A result: DRAFT-5531','A2A response via Apigee'],msg:'Result returned to uFlow; step 4 done',on:['har','apa','uf','trc'],pk:[['-e17','result'],['-e16','A2A']],ol:3,u:{s4:'dn'},reg:{trc:['S04 · 1 LLM · 1 MCP · 1.8k tokens']},xt:'A2A response',xo:{task_id:'t-7782',status:'completed',artifact:{draft_id:'DRAFT-5531'}}});
ev({ph:3,tag:'uFlow',c:'uf',hf:['s5','dn','','user task'],led:['uFlow','Clerk','user task: approve DRAFT-5531','uFlow tasklist'],msg:'Step 5 is a human task: it appears in the clerks\' tasklist',on:['uf','clk'],pk:[['e15','user task']],u:{s5:'rn'},xt:'uFlow user task',xi:{task:'Approve outcome',group:'backoffice-lead',draft:'DRAFT-5531'},xo:'waiting'});
ev({ph:3,wait:1,tag:'Human',c:'hu',hf:['s5','wk','waiting for decision'],msg:'Waiting for the clerk to approve or reject…',on:['clk']});
ev({br:'ok',ph:3,tag:'Human',c:'hu',hf:['s5','up','','approved'],led:['Clerk','uFlow','decision: approved','tasklist complete'],msg:'Clerk approves DRAFT-5531',on:['clk','uf','log'],pk:[['-e15','approved']],u:{s5:'dn'},reg:{log:['audit · S5 approved']},d:{approved_by:'back-office lead'}});
ev({br:'ok',ph:3,tag:'uFlow',c:'uf',hf:['s6','dn','','S6 task'],led:['uFlow','Deterministic worker','external task S6 (draft_id)','Camunda external task'],msg:'Step 6 is deterministic: external task for the worker',on:['uf','wk'],pk:[['e20','S6 task']],u:{s6:'rn'},xt:'External task S6',xi:{topic:'det-worker',variables:{draft_id:'DRAFT-5531'}},xo:'locked by det-worker'});
ev({br:'ok',ph:3,tag:'Worker',c:'wk',hf:['s6','wk','MCP → core banking commit'],led:['Deterministic worker','Core banking','tools/call commit_change (write)','MCP via Apigee gateway'],msg:'Worker commits the change in core banking: the only write, and only the worker may make it',on:['wk','mgw','cb','sec'],pk:[['e21','MCP'],['e24','commit_change']],call:mcp('cb','commit_change','sa-det-worker','S6','write',{draft_id:'DRAFT-5531'},{change_id:'CHG-90017',status:'committed'}),d:{committed:'CHG-90017'}});
ev({br:'ok',ph:3,tag:'uFlow',c:'uf',hf:['s6','up','','done'],led:['Deterministic worker','uFlow','complete task S6 → end event','Camunda REST'],msg:'Case CASE-1042 completed',on:['uf','trc','log','mon'],pk:[['-e20','done']],u:{s6:'dn',end:'rn'},reg:{trc:['CASE-1042 completed · ≈7.9k tokens'],log:['audit · case completed']},
xt:'Run record',xo:{trace:'CASE-1042',package:'ACM-pkg v1.0',handbook:'ACM v1.0',steps:{uflow_rule:1,worker:2,agent:2,human:1},mcp_calls:5,writes:[{tool:'corebank-mcp.commit_change',by:'sa-det-worker'}]},
end:'Completed. uFlow ran 1 rule, the worker 2 steps, the harness 2 agentic steps and a clerk 1 approval. Agents only read and drafted; the worker made the one write.'});
ev({br:'rej',ph:3,tag:'Human',c:'hu',hf:['s5','up','','rejected'],led:['Clerk','uFlow','decision: rejected → hand back','tasklist complete'],msg:'Clerk rejects the draft; the case is handed back',on:['clk','uf','log'],pk:[['-e15','rejected']],u:{s5:'fl',hb:'dn'},reg:{log:['audit · S5 rejected']},end:'Rejected at step 5: the human approval stopped the agent\'s draft from being written.'});
}

function fresh(){S={ph:-1,on:[],pk:[],hs:-1,hd:0,ws:-1,wd:0,u:{},ol:-1,reg:{},nw:[],sysreg:0,harness:0,dep:0,x:null,log:[],d:{},end:null,hf:null,led:[],hbc:null}}
function apply(e){
S.ph=e.ph;S.on=e.on||[];S.pk=e.pk||[];S.ol=e.ol!=null?e.ol:-1;S.nw=[];
if(e.hs!=null)S.hs=e.hs;if(e.hdone)S.hd=1;if(e.ws!=null)S.ws=e.ws;if(e.wdone)S.wd=1;
if(e.u0)Object.assign(S.u,e.u0);if(e.u)Object.assign(S.u,e.u);
if(e.reg)Object.entries(e.reg).forEach(([k,a])=>{S.reg[k]=(S.reg[k]||[]).concat(a);S.nw.push(k)});
if(e.sysreg)S.sysreg=1;if(e.harness)S.harness=1;if(e.deploy)S.dep=1;
if(e.call){const c=e.call;S.x={t:'MCP tools/call → '+c.sys+' · '+c.tool,i:{jsonrpc:'2.0',method:'tools/call',params:{name:c.tool,arguments:c.req},_gateway:{caller:c.caller,step:c.step}},o:{result:{structuredContent:c.res}},p:'Gateway policy: '+c.caller+' on step '+c.step+' → '+c.tool+' ('+c.access+') ✓ allowed · credentials from Secret Manager · logged',call:c}}
else if(e.xt)S.x={t:e.xt,i:e.xi,o:e.xo,p:''};
if(e.d)Object.assign(S.d,e.d);
if(e.end)S.end=e.end;
S.hf=e.hf||null;if(e.hf&&e.hf[1]==='hb')S.hbc=e.hf[0];if(e.led)S.led.unshift({n:S.led.length+1,dir:e.hf?e.hf[1]:'',f:e.led[0],t:e.led[1],w:e.led[2],v:e.led[3]});
{const k=bkey();if(k&&e.hf&&['dn','up','hb'].includes(e.hf[1])&&S.led[0]){S.ppt=S.ppt||{};S.ppt[BMAP[k]]=S.led[0].w}}
S.log.unshift({tag:e.tag,c:e.c,msg:e.msg});
}
const BMAP={s1:'ext',s6:'ext',s3:'a2a',s4:'a2a',s5:'ut',hbgw:'ut',hbs3:'ut'};const PMAP={ext:'wk',a2a:'apa',ut:'clk'};
function bpath(x1,y1,x2,y2){const d=Math.max(40,Math.abs(y2-y1)/2);return 'M'+x1+','+y1+'C'+x1+','+(y1+d)+' '+x2+','+(y2-d)+' '+x2+','+y2}
function drawBridges(){const svg=$('xb');let h='';
const L1=k=>{const e=$('x-'+k);return{x:e.offsetLeft+e.offsetWidth/2,l:e.offsetLeft,r:e.offsetLeft+e.offsetWidth,b:30+e.offsetTop+e.offsetHeight}};
const P=pt=>{const e=$('pt-'+pt);return{l:e.offsetLeft,r:e.offsetLeft+e.offsetWidth,t:e.offsetTop,b:e.offsetTop+e.offsetHeight}};
const N=n=>{const e=$('n-'+n);return{l:e.offsetLeft,r:e.offsetLeft+e.offsetWidth,x:e.offsetLeft+e.offsetWidth/2,t:690+e.offsetTop}};
const pl=a=>'M'+a.map(p=>p.join(',')).join('L');
const R={};
{const a=L1('s1'),p=P('ext');R.s1=[[a.x,a.b],[a.x,p.t]]}
{const a=L1('s6'),p=P('ext');R.s6=[[a.x,a.b],[a.x,506],[p.r-30,506],[p.r-30,p.t]]}
{const a=L1('s3'),p=P('a2a');R.s3=[[a.r-14,a.b],[a.r-14,392],[a.r+18,392],[a.r+18,p.t]]}
{const a=L1('s4'),p=P('a2a');R.s4=[[a.x,a.b],[a.x,p.t]]}
{const a=L1('s5'),p=P('ut');R.s5=[[a.x,a.b],[a.x,p.t]]}
{const a=L1('hbgw'),p=P('ut');R.hbgw=[[a.x,a.b],[a.x,512],[p.l+20,512],[p.l+20,p.t]]}
{const a=L1('hbs3'),p=P('ut');R.hbs3=[[a.x,a.b],[a.x,519],[p.l+40,519],[p.l+40,p.t]]}
Object.entries(R).forEach(([k,pts])=>{h+='<path id="xb-'+k+'" d="'+pl(pts)+'"/>'});
{const p=P('ext'),n=N('wk');h+='<path id="xp-ext" d="'+pl([[566,p.b],[566,n.t-12],[n.l+30,n.t-12],[n.l+30,n.t]])+'"/>'}
{const p=P('a2a'),n=N('apa');h+='<path id="xp-a2a" d="'+pl([[p.l+210,p.b],[p.l+210,706],[584,706],[584,n.t-14],[n.x,n.t-14],[n.x,n.t]])+'"/>'}
{const p=P('ut'),n=N('clk');h+='<path id="xp-ut" d="'+pl([[p.l+190,p.b],[p.l+190,697],[185,697],[185,n.t-12],[n.x,n.t-12],[n.x,n.t]])+'"/>'}
svg.innerHTML=h}
function bkey(){const h=S&&S.hf;if(!h)return null;if(h[1]==='hb')return 'hb'+h[0];if(['dn','up','wk'].includes(h[1])&&BMAP[h[0]])return h[0];return null}
function xlink(){const k=bkey();const act=k?BMAP[k]:null;['ext','a2a','ut'].forEach(pt=>{const v=(S.ppt||{})[pt]||'';txt($('pp-'+pt),v?(pt===act?'now: ':'last: ')+v:'')});document.querySelectorAll('#xb path').forEach(p=>p.setAttribute('class',''));['ext','a2a','ut'].forEach(pt=>{$('pt-'+pt).classList.remove('hot')});
if(!k)return;const pt=BMAP[k];const a=$('xb-'+k),b=$('xp-'+pt);if(a)a.setAttribute('class','on');if(b)b.setAttribute('class','on');$('pt-'+pt).classList.add('hot');
}
function render(anim,quiet){
document.querySelectorAll('#phases span').forEach((s,k)=>{s.className=S.ph===k?'on':(S.ph>k?'dn':'')});
const nw=$('now');nw.innerHTML='<b></b><span></span>';const L=S.log[0];
if(L){nw.firstChild.textContent=L.tag;nw.firstChild.style.setProperty('--c',C[L.c]);txt(nw.lastChild,L.msg)}else{nw.firstChild.textContent='Ready';txt(nw.lastChild,'Press Play or Step. "Jump to run" skips setup and design.')}
ND.forEach(n=>$('n-'+n[0]).classList.toggle('hot',S.on.includes(n[0])));
['orc','sA','sB','sC'].forEach(k=>{const el=$('n-'+k);el.style.outline=S.on.includes(k)?'2px solid var(--ag)':'none'});
HB.forEach((_,j)=>{$('h-'+j).className=S.hd||j<S.hs?'dn':(j===S.hs?'on':'')});
WF.forEach((_,j)=>{$('w-'+j).className=S.wd||j<S.ws?'dn':(j===S.ws?'on':'')});
UF.concat([['hb']]).forEach(u=>{$('u-'+u[0]).className=S.u[u[0]]||''});
$('cov').style.display=S.dep?'none':'flex';

LCOL.forEach(c=>{const q=$('q-'+c);q.className=q.className.replace(/ (rn|dn|fl)/g,'')+(S.u[c]?' '+S.u[c]:'');});
LCOL.slice(0,-1).forEach(c=>{$('sf-'+c).setAttribute('class','sf'+(S.u[c]==='dn'?' on':''))});
const hc=S.hf;
Object.keys(XQ).forEach(c=>{const el=$('x-'+c);const isHb=c.startsWith('hb');const col=isHb?c.slice(2):c;
let st='';if(isHb){if(S.u.hb&&S.hbc===col)st=S.u.hb==='rn'?' hot':' dn'}else{if(hc&&hc[0]===col&&hc[1]!=='hb')st=' hot';else if(S.u[col]==='dn')st=' dn';else if(S.u[col]==='fl')st=' fl'}
el.className=el.className.replace(/ (hot|dn|fl)/g,'')+st;txt($('xa-'+c),(!isHb&&hc&&hc[0]===col&&hc[2])?hc[2]:'')});
document.querySelectorAll('#lq path[id^="hq-"]').forEach(p=>{const id=p.id.slice(3);const on=hc&&(hc[0]+'-'+hc[1])===id;p.setAttribute('class',on?'on':'');p.setAttribute('marker-end','url(#'+(on?'la2':'la')+')');const t=$('ht-'+id);if(t)t.setAttribute('class',on?'on':'')});
const lb=$('ledb');lb.innerHTML='';
if(!S.led.length){const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=5;td.className='mu';td.textContent='No handoffs yet. They start when uFlow runs the case.';tr.append(td);lb.append(tr)}
const DL={dn:['↓ hand off','var(--ag)'],up:['↑ returns','var(--ok)'],wk:['→ call out','var(--sy)'],hb:['↓ to human','var(--hu)'],in:['• in uFlow','var(--uf)']};
S.led.forEach(r=>{const tr=document.createElement('tr');const d=DL[r.dir]||['',''];[String(r.n),d[0],r.f+' → '+r.t,r.w,r.v].forEach((v,j)=>{const td=document.createElement('td');td.textContent=v;if(j===1){td.className='d';td.style.color=d[1]}tr.append(td)});lb.append(tr)});
[0,1,2,3].forEach(k=>{$('o-'+k).className=S.ol===k?'on':''});
txt($('hv'),S.harness?'image: harness-cluster-a:2.3.0 · promoted':'image: not built');
['mreg','rc','areg','src','hbk','pkg','art','log','trc'].forEach(k=>{const v=$('v-'+k);const a=S.reg[k]||[];v.innerHTML='';a.slice(['log','trc','areg','art'].includes(k)?-1:-4).forEach((t,j,arr)=>{const d=document.createElement('div');d.className='m'+(S.nw.includes(k)&&j===arr.length-1?' nw':'');d.textContent=t;v.append(d)})});
Object.entries(SYS).forEach(([k,t])=>{txt($('r-'+k),S.sysreg?'registered ✓':'not registered');t.forEach((_,j)=>{$('t-'+k+'-'+j).className='m'+(S.x&&S.x.call&&S.on.includes(k)&&S.x.call.sys===k&&t[j].startsWith(S.x.call.tool)?' on':'')})});
Object.keys(EG).forEach(id=>{const on=S.pk.some(p=>p[0].replace('-','')===id);$('p-'+id).setAttribute('class',on?'on':'');const l=$('l-'+id);if(l)l.setAttribute('class',on?'on':'')});
if(anim)packets(S.pk,Math.min(1300,delay()*0.75),S.hf);
if(S.x){txt($('xt'),S.x.t);txt($('xi'),S.x.i!=null&&S.x.i!==''?J(S.x.i):'—');txt($('xo'),S.x.o!=null?J(S.x.o):'—');txt($('pol'),S.x.p)}else{txt($('xt'),'Call detail');txt($('xi'),'—');txt($('xo'),'—');txt($('pol'),'')}
const lg=$('log');lg.innerHTML='';S.log.slice(0,60).forEach(e=>{const li=document.createElement('li');const t=document.createElement('span');t.className='t';t.textContent=e.tag;t.style.setProperty('--c',C[e.c]);const m=document.createElement('span');m.textContent=e.msg;li.append(t,m);lg.append(li)});
const dl=$('data');dl.innerHTML='';Object.entries(S.d).forEach(([k,v])=>{const dt=document.createElement('dt');dt.textContent=k;const dd=document.createElement('dd');dd.textContent=v;dl.append(dt,dd)});
const r=$('res');r.className='res'+(S.end?' on':'');r.textContent=S.end||'';r.style.borderColor=S.end&&S.end.startsWith('Completed')?'var(--ok)':'var(--hu)';
$('appr').classList.toggle('on',waiting);xlink();$('cv').classList.toggle('spot',S.on.length>0);
$('step').disabled=waiting||i>=E.length-1;$('back').disabled=!hist.length;$('jump').disabled=S.ph>=3;
}
let hist=[];
function next(){if(waiting)return false;
while(i<E.length-1){i++;const e=E[i];if(e.br&&e.br!==choice)continue;apply(e);hist.push(i);
if(e.wait&&!choice){waiting=true;stop();render(true);return false}
if(e.end){i=E.length-1;stop();render(true);return false}
render(true);return true}
stop();render(false);return false}
function delay(){return 2000/parseFloat($('spd').value)}
let playing=false;
function plabel(){$('play').textContent=playing?(waiting?'⏸ Waiting for approval':'❚❚ Pause'):(i>=E.length-1&&i>=0?'↻ Replay':'▶ Play')}
function loop(){clearTimeout(timer);timer=null;if(!playing)return plabel();if(next()){timer=setTimeout(loop,delay())}else if(!waiting){playing=false}plabel()}
function stop(){clearTimeout(timer);timer=null}
function reset(){stop();playing=false;choice=null;waiting=false;i=-1;hist=[];build();fresh();packets([],0,null);render(false);plabel()}
function jump(){stop();while(i<E.length-1&&!E[i+1].run){i++;if(E[i].br&&E[i].br!==choice)continue;apply(E[i]);hist.push(i)}S.pk=[];render(false);if(playing)timer=setTimeout(loop,delay());plabel()}
$('play').addEventListener('click',()=>{if(playing){playing=false;stop();plabel();return}if(i>=E.length-1)reset();playing=true;loop()});
function back(){if(!hist.length)return;playing=false;stop();hist.pop();fresh();waiting=false;
if(!hist.some(ix=>E[ix].wait))choice=null;
hist.forEach(ix=>apply(E[ix]));const le=hist.length?E[hist[hist.length-1]]:null;
if(le&&le.wait){choice=null;waiting=true}
i=hist.length?hist[hist.length-1]:-1;packets([],0,null);render(hist.length>0);plabel()}
$('step').addEventListener('click',()=>{playing=false;stop();next();plabel()});
$('back').addEventListener('click',back);
addEventListener('keydown',ev=>{if(ev.target.closest&&ev.target.closest('input,textarea,select'))return;if(ev.key==='ArrowRight'&&!$('step').disabled){ev.preventDefault();$('step').click()}else if(ev.key==='ArrowLeft'&&!$('back').disabled){ev.preventDefault();back()}});
$('jump').addEventListener('click',jump);
$('reset').addEventListener('click',reset);
$('t1').addEventListener('change',reset);$('t2').addEventListener('change',reset);
function decide(v){if(!waiting)return;choice=v;waiting=false;render(false);if(playing)loop();else{next();plabel()}}
$('ok').addEventListener('click',()=>decide('ok'));$('no').addEventListener('click',()=>decide('rej'));

/* questions layer */
const QC={fea:'Feasibility',arc:'Architecture',grd:'Guardrails',pol:'Policy',acc:'Access',fmt:'Format',dep:'Deployment',cr:'CR (change request)',scl:'Scalability',ovr:'Overall architecture feasibility'};
const QN={biz:'Business + IT',fe:'Frontend',be:'Backend',apx:'Ada Apigee (entry)',hb:'Handbook Agent',wf:'Workflow Agent',mreg:'MCP tool registry',src:'Process Sources',hbk:'Process Handbooks',pkg:'Process Packages',rc:'Reuse catalogue',clk:'Clerks',uf:'uFlow',apa:'Ada Apigee (A2A)',har:'Process Agent Harness',art:'Artifacts bucket',wk:'Deterministic worker',mgw:'Apigee MCP gateway',dms:'System A · DMS',cm:'System B · Customer master',cb:'System C · Core banking',log:'Logging',mon:'Monitoring',trc:'Cloud Trace',sec:'Secret Manager',areg:'Artifact Registry',evl:'Eval datasets & results','L-s1':'Step 1 · Read request','L-s2':'Step 2 · Validate (DMN)','L-s3':'Step 3 · Extract data','L-s4':'Step 4 · Prepare outcome','L-s5':'Step 5 · Approve','L-s6':'Step 6 · Write result','L-gw':'Decision · complete?','L-hb':'Hand back to clerk','X-ext':'Handoff · Camunda external task','X-a2a':'Handoff · A2A via Apigee','X-ut':'Handoff · uFlow user task'};
const Q={
biz:[['pol','Who is the single accountable process owner for each process, and who may approve a handbook versus a process package?','Business sponsor'],['fea','Do subject-matter experts have enough time for two review rounds on each of the 6 processes in year 1?','Business sponsor'],['cr','How does a business-requested process change enter the flow: as a new handbook version, a formal CR, or both?','Change management']],
fe:[['arc','Is the review front-end a new build or part of an existing bank portal, and which Frontend LZ standards apply?','Platform architect'],['fmt','Do reviewers see a readable view generated from the handbook JSON, with comments attached to individual fields?','Business analyst'],['acc','Which SSO groups can upload sources, comment and approve?','IAM team']],
be:[['arc','Does the backend store review state itself, or only in Cloud Storage object versions and Session Storage?','Platform architect'],['grd','How are uploads checked (malware scan, file type, size limit) before any agent reads them?','Security'],['scl','How many concurrent reviewers and uploads must the backend handle at peak?','Platform architect']],
apx:[['scl','What peak upload and review traffic is expected through the design-time entry, and are file-size limits set?','Apigee team'],['acc','Which authentication flow connects the Frontend to the agents (OAuth, mTLS), and is the end-user identity passed through for audit?','Apigee team'],['pol','What quotas and rate limits apply per user and per team?','Apigee team'],['arc','Do design-time calls use A2A or plain REST through Apigee?','Platform architect']],
hb:[['scl','How long does one handbook take to generate, and can several processes be handled in parallel?','Agent engineering'],['fea','Is one Excel template (one row per step) fixed for all 6 processes, and who owns it?','Business analyst'],['fmt','Who signs off handbook JSON schema v1, and in what format is the readable view produced?','Platform architect'],['grd','Is every handbook statement traced to a source row, so invented steps are caught before review?','Agent engineering'],['pol','Is personal data in the source sheets masked before any LLM call?','Data protection'],['dep','Are model and prompt versions pinned, and is a prompt change released through candidate, evaluation and promotion?','Agent engineering']],
wf:[['scl','How long does package generation take, and how will it scale towards hundreds of processes?','Agent engineering'],['fea','Can the agent generate Camunda 7 BPMN and DMN that uFlow accepts without manual fixes?','uFlow team'],['arc','Does the Workflow Agent also draft skills for engineering, or only the workflow config and agent configs?','Platform architect'],['grd','Is the agent restricted to tools in the MCP registry and agents in the current harness image?','Agent engineering'],['cr','When a step needs a sub-agent that does not exist yet, is the package blocked, or is a CR raised to engineering?','Change management']],
mreg:[['arc','Is the MCP tool registry only a set of Apigee API products, or a separate catalogue that also stores tool schemas?','Apigee team'],['acc','How are allowed callers enforced per tool and per step, and not only per cluster service account?','Security'],['pol','Who approves registering a new tool, and is a stricter approval required for write tools?','Security'],['fmt','Which tool schema standard is used (JSON Schema version, naming convention, access-level field)?','Integration team']],
src:[['fmt','Can "step sheets (Excel/CSV)" be added to gs://process-sources? The design currently lists only ADONIS exports, interviews and documents.','Platform architect'],['pol','Which retention period and data classification apply to uploaded sources?','Data protection'],['acc','Who can upload or replace a source file, and is every upload logged?','IAM team']],
hbk:[['fmt','What is the versioning rule (minor versus major version), and is a content hash stored with each version?','Platform architect'],['pol','Who can see draft handbooks before they are approved?','Business sponsor'],['grd','Is an approved handbook locked, so that only a new version can change it?','Platform architect']],
pkg:[['dep','How is the workflow config deployed to uFlow? The design marks this as open.','uFlow team'],['arc','How is compatibility between a package and a harness image version checked (for example requires_harness)?','Platform architect'],['cr','How is a package rolled back, and what happens to cases still running on the old version?','Change management']],
rc:[['scl','Will Cloud SQL connection limits and query load hold as more harnesses and agents read the catalogue?','Platform architect'],['arc','Is there one central agent library, or is each agent copied into every cluster image that needs it?','Platform architect'],['fmt','Which agent card fields are mandatory for reuse (category, evaluation score, tools, owner)?','Agent engineering'],['ovr','The reuse catalogue on Cloud SQL is marked "proposed". Is it confirmed for year 1?','Platform architect']],
clk:[['pol','Is four-eyes approval required, and what is the target turnaround time for clerk tasks?','Business sponsor'],['fmt','What does a clerk see for an agent output: evidence, confidence score and links to sources?','Business analyst'],['acc','Which clerk groups can see which processes and customers in the tasklist?','IAM team']],
uf:[['scl','What peak volume must uFlow handle (instances started per hour, instances active at once), and has it been load-tested at that level?','uFlow team'],['scl','How many external-task workers fetch in parallel, and which fetch-and-lock size, lock duration and backoff are configured?','uFlow team'],['scl','Is the Camunda job executor clustered across several nodes, and how is the shared database sized for runtime and history tables?','uFlow team'],['scl','Which history level and history-cleanup (time-to-live) policy keeps the database small as volumes grow?','uFlow team'],['scl','Are async continuations set before agentic and system steps, so one slow call does not hold a database transaction open?','uFlow team'],['fea','What is the support horizon for Camunda 7 in uFlow, and what is the upgrade path?','uFlow team'],['arc','Are agentic steps run as external tasks or as synchronous calls, and which timeouts apply to long agentic steps?','uFlow team'],['arc','How does uFlow pass the agent config reference to the harness (process variable or request header)?','uFlow team'],['dep','How are process versions deployed, and how are running instances migrated when a package changes?','uFlow team']],
apa:[['scl','What throughput and latency limits apply to Apigee for A2A traffic at peak, including long streaming connections?','Apigee team'],['acc','How does uFlow authenticate to Apigee A2A (service account, mTLS)?','Apigee team'],['arc','Is the A2A call synchronous, streaming (message/stream) or asynchronous with a callback for long steps?','Platform architect']],
har:[['scl','What are the Cloud Run settings per harness (min and max instances, concurrency, CPU and memory, request timeout), and how are cold starts handled?','Platform architect'],['scl','Which model quota (requests and tokens per minute) is reserved per cluster, and what happens when it runs out: queue, retry or hand back?','Agent engineering'],['scl','As the number of processes grows, when is a cluster split, and is there a limit on agents or tools per harness image?','Platform architect'],['arc','What happens when the model endpoint is unavailable: retry, fallback model or hand back?','Agent engineering'],['grd','How are agents protected against instructions hidden in customer documents (prompt injection)?','Security'],['arc','How are processes grouped into clusters, and how many clusters are expected?','Platform architect'],['grd','Are maximum turns, timeouts and token budgets enforced from the agent config?','Agent engineering'],['grd','How does an approval inside a step work: does the harness pause, create a uFlow task and resume?','Agent engineering'],['dep','Does a new harness image trigger re-evaluation of every process in that cluster?','Agent engineering'],['acc','With one service account per harness, how is a read-only step prevented from writing?','Security']],
art:[['scl','How many artifacts are kept per case, and is a lifecycle rule set to archive or delete old objects?','Platform architect'],['pol','Which retention period, personal-data rules and encryption (CMEK) apply to the artifact buckets?','Data protection'],['acc','Only the cluster harness writes artifacts. Who else may read them, for example clerks through the review UI?','IAM team']],
wk:[['scl','How does the worker scale out (instances, concurrency per instance), and what back-pressure applies when a system of record is slow?','Integration team'],['fea','Where does the deterministic worker run (GKE, Cloud Run or an existing integration platform)? The design marks this as open.','Platform architect'],['arc','Is the worker a Camunda external-task client, and are its writes idempotent when a task is retried?','Integration team'],['grd','Is the worker the only component allowed to write to systems of record?','Security']],
mgw:[['scl','Can the MCP gateway handle peak tool-call rates, and is a rate limit set per system so agents cannot overload a system of record?','Apigee team'],['grd','Does the gateway enforce tool policy per step (caller, step and access level)?','Apigee team'],['pol','Are request and response payloads logged, and is personal data masked in those logs?','Data protection'],['fea','How much latency does the gateway add to each MCP call?','Apigee team']],
dms:[['scl','What request rate can DMS serve for document reads at peak?','System owner'],['grd','Are documents treated as untrusted input, so text inside a letter cannot change what the agent does?','Security'],['fea','Does DMS expose an API that can be wrapped as an MCP server, and which team builds that server?','System owner'],['acc','Is the DMS read scope limited to the documents of the current case?','Security']],
cm:[['scl','What request rate can customer master serve for address lookups at peak?','System owner'],['acc','Is access read-only, with field-level filtering of customer data?','Security'],['fea','Is there an API to look up the current address with acceptable latency?','System owner']],
cb:[['scl','What write rate and concurrency limits does core banking accept for drafts and commits?','System owner'],['grd','Does core banking support a separate draft step before commit?','System owner'],['pol','Which controls apply to write tools (four-eyes, amount or field limits)?','Security'],['cr','What are the change windows and the CR process for the core banking MCP server?','Change management']],
log:[['scl','What log volume per case is expected, and what does it cost at peak volume?','Ops / SRE'],['pol','How long is the audit log kept, and is it immutable?','Data protection'],['fmt','Is there one structured log format (case ID, step, agent, tool, decision) across uFlow, the harnesses and the MCP servers?','Ops / SRE']],
mon:[['scl','Which capacity metrics trigger alerts (external-task backlog, quota errors, latency, Cloud Run max instances reached)?','Ops / SRE'],['dep','Which team owns alerts and on-call support for agents and harnesses?','Ops / SRE'],['fea','Are dashboards per process (volume, hand-back rate, cost per case) planned for the business owners?','Business sponsor']],
trc:[['fmt','Is there one trace per case across uFlow, the harness and MCP calls, and how is the trace ID passed along?','Ops / SRE'],['scl','How long are traces kept, and what share of cases is sampled at peak volume?','Ops / SRE'],['pol','Can traces or span attributes contain customer data or prompt text, and if so how is it masked?','Data protection']],
sec:[['acc','Who owns system credentials and API keys, and how often are they rotated?','Security'],['grd','Do agents ever see a secret, or do only the MCP gateway and the worker fetch credentials at call time?','Security'],['acc','Which service accounts can read which secrets, and is that access reviewed per environment (DEV, UAT, PRD)?','IAM team']],
areg:[['dep','Are images signed and scanned for vulnerabilities before promotion?','Security'],['cr','Which harness image changes need a CR, and how is an image version tied to the process packages that use it?','Change management'],['pol','How long are old images kept, so a past case can be reproduced or rolled back?','Platform architect']],
evl:[['scl','Can evaluation runs finish within the release window as golden sets grow?','Agent engineering'],['fea','What ground truth exists for process execution (for example real processed cases), and how large are the golden sets?','Agent engineering'],['pol','Does model risk management sign off the evaluation thresholds?','Model risk']],
'L-s1':[['arc','Which retry policy applies to the external task, and is the read call safe to repeat?','uFlow team'],['fmt','Which case variables does the worker return to uFlow, and is there a schema for them?','uFlow team'],['grd','What happens if the DMS document is missing or unreadable: a BPMN error, an incident, or a hand-back?','Business analyst']],
'L-s2':[['fmt','The DMN table is generated by an agent. Who checks that the rules are correct before release?','Business analyst'],['arc','Which inputs must be present for the rule to pass, and are they all available as uFlow variables at this point?','Business analyst'],['cr','When the rule changes, is a new DMN version deployed on its own or only with a new package version?','uFlow team']],
'L-s3':[['scl','What happens to the A2A call and the external-task lock when the harness is already at maximum instances?','uFlow team'],['grd','Who sets the hand-back confidence threshold for each agentic step?','Business sponsor'],['arc','Does the A2A timeout fit inside the uFlow external-task lock duration?','uFlow team']],
'L-s4':[['grd','The agent may only create a draft. Does the target system support drafts for this change?','System owner'],['pol','Is the drafted outcome kept as evidence even when the clerk rejects it?','Data protection'],['fea','What accuracy must the draft reach to save clerk time, and how is it measured?','Business sponsor']],
'L-s5':[['pol','Who approves the outcome, is four-eyes required, and which evidence is shown to the approver?','Business sponsor'],['scl','How many approval tasks per day are expected, and how many clerks are needed at peak?','Business sponsor'],['fmt','What exactly does the approval form show: the draft, the evidence, the confidence and the sources?','Business analyst']],
'L-s6':[['grd','Is the commit run only after approval, with draft_id used as the idempotency key?','Integration team'],['arc','If the commit times out, how is a partial write detected and reported back to uFlow?','Integration team'],['pol','Which identity is recorded in the core banking audit trail: the worker, the approving clerk, or both?','Security']],
'L-gw':[['arc','Where does the "complete?" decision run: in the DMN table, a BPMN gateway condition, or the worker?','uFlow team'],['fmt','Which variables does the gateway read, and are their names and values part of the package schema?','Business analyst'],['grd','If data needed for the decision is missing, does the case stop with an incident or take the hand-back path?','uFlow team']],
'L-hb':[['arc','After a hand-back, can the case return to the automated path, or does the clerk finish it by hand?','uFlow team'],['fmt','What does the clerk receive with a hand-back: the reason, partial results and the agent\'s confidence?','Business analyst'],['scl','What hand-back rate is acceptable per process, and how is it tracked?','Business sponsor']],
'X-ext':[['fmt','Is the external-task contract written down: topic names, input and output variables, BPMN errors and failure codes?','uFlow team'],['arc','Does the worker complete the task only after the system call succeeds, so a crash never loses a result?','Platform architect'],['grd','How does the worker authenticate to the uFlow REST API, and can it fetch only its own topics?','Security'],['cr','Who approves a change to a topic or its variables, since uFlow and the worker must change together?','Change management']],
'X-a2a':[['arc','Is the A2A call a single message or a stream, and how is a step that takes minutes reported back to uFlow?','Platform architect'],['fmt','Which fields travel with every call: case ID, step ID, agent config version and trace ID?','Platform architect'],['grd','How is "input-required" from the agent turned into a uFlow hand-back or user task?','uFlow team'],['scl','Which Apigee timeout and rate limit apply to A2A calls, and what happens when they are hit?','Platform architect']],
'X-ut':[['fmt','Which data does the user task carry to the clerk, and how is the decision returned (variables, outcome codes)?','uFlow team'],['pol','What is the target time for clerk tasks, and is there an escalation when it is missed?','Business sponsor'],['acc','How are user tasks assigned (candidate groups), and does uFlow enforce four-eyes?','IAM team']]};

const GQ=[
['scl','What are the target volumes for year 1 and year 3 (cases per day, peak per hour), and the response-time target per step?','Business sponsor'],
['scl','What is the disaster recovery and multi-region approach for uFlow, the harnesses, Cloud SQL and Cloud Storage (RTO and RPO)?','Platform architect'],
['scl','How does cost grow with volume (model tokens, Cloud Run, Apigee calls), and what is the expected cost per case?','FinOps'],
['scl','Is an end-to-end load test (uFlow → Apigee → harness → MCP → systems) planned before go-live?','Platform architect'],
['ovr','Is "uFlow controls the workflow, agents work only inside steps" agreed as the target pattern?','Platform architect'],
['ovr','Is year 1 limited to handbooks, or does it also include one thin end-to-end slice (one process, one agentic step) in a sandbox?','Business sponsor'],
['ovr','Which risks would block a production go-live, and who signs off overall architecture feasibility?','Architecture board'],
['fea','Is the Excel template (one row per step) workable for all 6 processes?','Business analyst'],
['fea','What FinOps budget applies per process and per agent?','FinOps'],
['arc','Is the contract between handbook and package (the schema) defined before Phase 2 starts?','Platform architect'],
['arc','Which one controls tool access: the agent config or the agent definition?','Platform architect'],
['arc','Who writes skills: engineering, or the Workflow Agent as drafts for engineering to review?','Platform architect'],
['grd','Is least privilege enforced per step, and not only per cluster service account?','Security'],
['grd','Do evaluation thresholds gate both design artifacts and agent releases?','Model risk'],
['pol','What is the model risk classification of each agent?','Model risk'],
['pol','For LLM calls, which region is used for data residency, and which models are allowed?','Data protection'],
['acc','Is identity carried end to end for audit (user to agent to system)?','IAM team'],
['fmt','Which standard formats are agreed: handbook JSON schema, agent config YAML, agent card, MCP tool schema?','Platform architect'],
['dep','Who approves each step of the release path DEV → UAT → PRD?','Change management'],
['dep','How is a process package deployed to uFlow?','uFlow team'],
['cr','Which changes need a formal CR: a new tool, new write access, a new harness image, a new process package?','Change management'],
['cr','How are running cases handled when a process changes?','uFlow team'],
['grd','How are prompt injection and untrusted document content handled across all agents, not only for System A?','Security'],
['grd','Is there a kill switch that stops one agent, one process or the whole platform, and who may use it?','Ops / SRE'],
['pol','How are model versions pinned, and what regression testing runs before a model upgrade?','Platform architect'],
['pol','How is an agent incident handled (a wrong output reached a customer or a system): who is called, and how is it reported?','Ops / SRE'],
['pol','What is kept for audit and for how long (prompts, outputs, tool calls, approvals), and can a past decision be explained to a regulator?','Data protection'],
['dep','Who runs the platform after go-live (L1, L2 and L3 support), and who owns each agent in production?','Business sponsor'],
['scl','What availability target applies, and what happens to running cases when the model or Apigee is down?','Ops / SRE'],
['fea','What is the test strategy before go-live: golden sets, UAT with clerks, and a parallel run against the manual process?','Business sponsor'],
['arc','How tied is the design to one agent framework and one model provider, and what would a move cost?','Platform architect'],
['ovr','Which measures decide whether year 2 scales beyond the 6 processes (time saved, accuracy, hand-back rate, cost per case)?','Business sponsor'],
['fmt','Is there one glossary and naming standard for processes, steps, agents and tools across all artifacts?','Business analyst']];
const GAPS=[
['High','Format','Excel/CSV step sheets, the main year-1 input, are not listed in gs://process-sources (only ADONIS, interviews and documents).','src'],
['High','Deployment','How a process package is deployed to uFlow is still open.','pkg'],
['High','Access','Tool permissions are enforced per cluster service account, not per step, so a "read-only" step could still write.','har'],
['High','Feasibility','No ground truth is defined for evaluating process execution (agents and end-to-end cases).','evl'],
['High','Architecture','Approval inside an agentic step is undefined: the harness would need to pause, create a uFlow task and resume.','har'],
['High','Scalability','No target volumes, peak load or load test are defined for uFlow (Camunda 7), Apigee, the harnesses or the systems of record.','uf'],
['High','Architecture','Long agentic steps vs synchronous A2A: timeouts and the external-task lock duration are not aligned.','X-a2a'],
['Medium','Architecture','No compatibility rule between a package (agent configs) and a harness image version.','pkg'],
['Medium','Architecture','Nobody is named to write skills; they exist only inside the harness image.','har'],
['Medium','Architecture','The process-cluster rule (which processes share a harness) is undefined.','har'],
['Medium','Deployment','Where the deterministic worker runs is still open.','wk'],
['Medium','Scalability','Camunda 7 support horizon, job-executor clustering, database sizing and history cleanup are not covered.','uf'],
['Medium','Scalability','Model quota per cluster (requests and tokens per minute) and the behaviour when it runs out are undefined.','har'],
['Medium','Architecture','The reuse catalogue on Cloud SQL is still marked "proposed".','rc'],
['Medium','CR','Migration of running cases when a package version changes is undefined.','uf'],
['Medium','Guardrails','Customer documents are not treated as untrusted input: no defence against prompt injection is described.','dms'],
['Medium','Policy','Masking of personal data before LLM calls and in gateway logs is not described.','mgw'],
['Medium','Format','No end-to-end trace ID across uFlow, the harness and MCP calls.','trc'],
['Medium','Format','The external-task contract (topics, variables, BPMN errors, failure codes) is not shown in the architecture.','X-ext'],
['Medium','Architecture','After a hand-back, how the case resumes (back to automation or finished by hand) is not defined.','L-hb'],
['Low','Scalability','No disaster recovery or multi-region design (RTO/RPO) for uFlow, harnesses, Cloud SQL and Cloud Storage.','har'],
['Low','Guardrails','Idempotency of worker writes on retry is not specified.','wk'],
['Low','Access','End-to-end identity (user → agent → system) for audit is not specified.','apx'],
['Low','Policy','FinOps budgets and cost per case are not set.','evl'],
['Low','Format','What a clerk sees (evidence, confidence, sources) for an agent output is not specified.','clk']];
const GCAT={Format:'fmt',Deployment:'dep',Access:'acc',Feasibility:'fea',Architecture:'arc',Scalability:'scl',CR:'cr',Guardrails:'grd',Policy:'pol'};
function gapsFor(key){return GAPS.filter(g=>g[3]===key&&(qCat==='all'||GCAT[g[1]]===qCat))}
function gapEl(g){const d=document.createElement('div');d.className='qq gapi';d.style.borderLeft='4px solid '+(g[0]==='High'?'var(--rd)':g[0]==='Medium'?'var(--hu)':'var(--mu)');const t=document.createElement('div');t.textContent=g[2];const sm=document.createElement('small');sm.textContent='Known gap · '+g[1];t.append(sm);const b=document.createElement('span');b.className='qs';b.style.cssText='display:inline-flex;align-items:center;border:1px solid currentColor;color:'+(g[0]==='High'?'var(--rd)':g[0]==='Medium'?'var(--hu)':'var(--mu)');b.textContent=g[0];d.append(t,b);return d}
let QST={};try{QST=JSON.parse(localStorage.getItem('pap-q-status-v2')||'{}')}catch(_){QST={}}
const saveQ=()=>{try{localStorage.setItem('pap-q-status-v2',JSON.stringify(QST))}catch(_){}};
let QCUS={};try{QCUS=JSON.parse(localStorage.getItem('pap-q-custom-v1')||'{}')||{}}catch(_){QCUS={}}
const saveC=()=>{try{localStorage.setItem('pap-q-custom-v1',JSON.stringify(QCUS))}catch(_){}};
let QRM=new Set();try{QRM=new Set(JSON.parse(localStorage.getItem('pap-q-removed-v1')||'[]'))}catch(_){QRM=new Set()}
const saveR=()=>{try{localStorage.setItem('pap-q-removed-v1',JSON.stringify([...QRM]))}catch(_){}};
function QBASE(key){return (key==='__g'?GQ:(Q[key]||[])).map((q,j)=>[q[0],q[1],q[2],(key==='__g'?'g':key)+':'+j,false,null])}
function QL2(key){const base=QBASE(key).filter(q=>!QRM.has(q[3]));const cus=(QCUS[key]||[]).map(c=>[c.cat,c.text,c.who,'c:'+key+':'+c.id,true,c.id]);return base.concat(cus)}
let SEEDNOTE='';
(()=>{let sd=null;try{const e=document.getElementById('pap-seed');if(e)sd=JSON.parse(e.textContent)}catch(_){sd=null}
if(!sd||sd.v!==1||typeof sd.sid!=='string')return;
const cus=(sd.custom&&typeof sd.custom==='object')?sd.custom:{};let total=0,added=0;
let done=[];try{done=JSON.parse(localStorage.getItem('pap-seed-applied')||'[]');if(!Array.isArray(done))done=[]}catch(_){done=[]}
const when=String(sd.saved||'').slice(0,10);
Object.keys(cus).forEach(k=>{if(k!=='__g'&&!Q[k])return;(Array.isArray(cus[k])?cus[k]:[]).forEach(it=>{if(!it||typeof it.text!=='string'||!it.text.trim()||!/^[A-Za-z0-9]{1,40}$/.test(String(it.id)))return;total++;
if(done.includes(sd.sid))return;const t=it.text.trim().toLowerCase();let dup=false;for(const kk in QCUS){if((QCUS[kk]||[]).some(x=>x.id===String(it.id)||(kk===k&&x.text.trim().toLowerCase()===t)))dup=true}
if(!dup){(QCUS[k]=QCUS[k]||[]).push({id:String(it.id),cat:QC[it.cat]?it.cat:'arc',text:it.text,who:typeof it.who==='string'?it.who:'',t:+it.t||0});added++}})});
if(!done.includes(sd.sid)){const st=(sd.status&&typeof sd.status==='object')?sd.status:{};Object.keys(st).forEach(id=>{if((st[id]===1||st[id]===2)&&!QST[id])QST[id]=st[id]});
(Array.isArray(sd.removed)?sd.removed:[]).forEach(id=>{if(typeof id==='string'&&/^(.+):(\d+)$/.test(id))QRM.add(id)});
saveC();saveQ();saveR();done.push(sd.sid);try{localStorage.setItem('pap-seed-applied',JSON.stringify(done.slice(-50)))}catch(_){}
SEEDNOTE='This copy of the page was saved'+(when?' on '+when:'')+' with '+total+' question'+(total===1?'':'s')+' of its own. '+added+' were added here.'}
else SEEDNOTE='This copy of the page carries '+total+' saved question'+(total===1?'':'s')+(when?' from '+when:'')+'. They were added the first time it was opened in this browser.'})();
const ROLES=[...new Set(Object.values(Q).flat().concat(GQ).map(q=>q[2]).filter(Boolean))].sort();
const SL=['Open','Answered','Risk'];
let qView='gen',qCat='all',qSel=null;
const QORD=['biz','fe','be','apx','src','hb','hbk','mreg','rc','wf','pkg','uf','L-s1','X-ext','wk','mgw','dms','L-s2','L-gw','L-s3','X-a2a','apa','har','cm','art','L-s4','cb','L-s5','X-ut','clk','L-hb','L-s6','log','trc','mon','sec','areg','evl'];const QNUM={};QORD.forEach((k,j)=>QNUM[k]=j+1);const QL=k=>(QNUM[k]?QNUM[k]+' · ':'')+QN[k];
function addIcon(el,key,layer){if(!el||!Q[key])return;const b=document.createElement('button');b.className='qi';b.dataset.q=key;b.setAttribute('aria-label','Question stop '+QNUM[key]+': '+QN[key]);b.textContent=String(QNUM[key]||'?');const em=document.createElement('em');b.append(em);
const x=el.offsetLeft+el.offsetWidth,y=el.offsetTop;b.style.left='calc('+x+'px - var(--qs,26px)*.62)';b.style.top='calc('+y+'px - var(--qs,26px)*.38)';$(layer).append(b)}
$('l2').insertAdjacentHTML('beforeend','<div id="qil2"></div>');$('lc').insertAdjacentHTML('beforeend','<div id="qil1"></div>');
ND.forEach(n=>addIcon($('n-'+n[0]),n[0],'qil2'));
['s1','s2','s3','s4','s5','s6','gw'].forEach(c=>{const q=$('q-'+c);if(q){addIcon(q,'L-'+c,'qil1')}});addIcon($('x-hbgw'),'L-hb','qil1');['ext','a2a','ut'].forEach(c=>addIcon($('pt-'+c),'X-'+c,'qil0'));
function openCount(key){return QL2(key).filter(q=>(QST[q[3]]||0)!==1).length}

const OPEN=[],POS={};let ZT=8;
function boxEl(key){return key==='L-hb'?$('x-hbgw'):key.startsWith('X-')?$('pt-'+key.slice(2)):key.startsWith('L-')?$('q-'+key.slice(2)):$('n-'+key)}
const coBox=key=>key.startsWith('X-')?'co0':key.startsWith('L-')?'co1':'co2';
function renderCallouts(){
['co0','co1','co2'].forEach(id=>{$(id).innerHTML=''});
document.querySelectorAll('.qsel').forEach(e=>e.classList.remove('qsel'));
OPEN.forEach(key=>{const el=boxEl(key);if(!el)return;el.classList.add('qsel');
const W=1760,H=key.startsWith('X-')?1690:key.startsWith('L-')?480:1000;const bx=el.offsetLeft,by=el.offsetTop,bw=el.offsetWidth,bh=el.offsetHeight;
let x=bx+bw+16,y=by-4,side='r';if(x+350>W){x=bx-366;side='l'}if(x<0){x=Math.max(0,Math.min(bx,W-350));y=by+bh+12;side='b'}if(y<0)y=0;if(POS[key]){x=POS[key][0];y=POS[key][1];side='b'}
const c=document.createElement('div');c.className='co '+side;c.style.left=x+'px';c.style.top=y+'px';
const hd=document.createElement('header');const t=document.createElement('div');const b=document.createElement('b');b.textContent=QL(key);const sp=document.createElement('span');sp.textContent='  '+openCount(key)+' open of '+QL2(key).length;t.append(b,document.createElement('br'),sp);
const x1=document.createElement('button');x1.textContent='✕';x1.setAttribute('aria-label','Close');x1.addEventListener('click',ev=>{ev.stopPropagation();OPEN.splice(OPEN.indexOf(key),1);delete POS[key];renderCallouts()});hd.append(t,x1);
const body=document.createElement('div');body.className='cb';{const gp=GAPS.filter(g=>g[3]===key);if(gp.length){const h=document.createElement('h4');h.style.color='var(--rd)';h.textContent='Known gaps ('+gp.length+')';body.append(h);gp.forEach(g=>{const r=document.createElement('div');r.className='ci';const tx=document.createElement('div');tx.textContent=g[2];const sv=document.createElement('span');sv.style.cssText='font-size:12px;font-weight:700;color:'+(g[0]==='High'?'var(--rd)':g[0]==='Medium'?'var(--hu)':'var(--mu)');sv.textContent=g[0];r.append(tx,sv);body.append(r)})}}
Object.keys(QC).forEach(cat=>{const items=QL2(key).filter(q=>q[0]===cat).map(q=>[q,q[3]]);if(!items.length)return;
const h=document.createElement('h4');h.textContent=QC[cat];body.append(h);
items.forEach(([q,j])=>{const id=j,st=QST[id]||0;const r=document.createElement('div');r.className='ci';const tx=document.createElement('div');tx.textContent=q[1];if(q[2]){const sm=document.createElement('small');sm.style.cssText='display:block;color:var(--mu);font-size:12px;margin-top:2px';sm.textContent='Ask: '+q[2];tx.append(sm)}
const sb=document.createElement('button');sb.className='qs s'+st;sb.textContent=SL[st];sb.addEventListener('click',ev=>{ev.stopPropagation();cycleSt(id)});r.append(tx,sb);body.append(r)})});
c.append(hd,body);c.addEventListener('click',ev=>ev.stopPropagation());
c.addEventListener('pointerdown',()=>{c.style.zIndex=++ZT});hd.style.cursor='move';hd.title='Drag to move';
hd.addEventListener('pointerdown',ev=>{if(ev.target.closest('button'))return;ev.preventDefault();const cv=c.parentElement.parentElement;const sc=cv.getBoundingClientRect().width/(cv.offsetWidth||1760);const sx=ev.clientX,sy=ev.clientY,ox=parseFloat(c.style.left),oy=parseFloat(c.style.top);c.classList.remove('r','l');c.classList.add('b');
const mv=e=>{const nx=ox+(e.clientX-sx)/sc,ny=oy+(e.clientY-sy)/sc;c.style.left=nx+'px';c.style.top=ny+'px';POS[key]=[nx,ny]};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});$(coBox(key)).append(c)});}
function qitems(){if(qView==='gen')return [['__g',QL2('__g')]];if(qView==='all')return QORD.filter(k=>Q[k]).map(k=>[k,QL2(k)]);return [[qView,QL2(qView)]]}
function qrender(){
document.querySelectorAll('.qi').forEach(b=>{const hg=GAPS.some(g=>g[3]===b.dataset.q&&g[0]==='High');b.style.borderColor=hg?'var(--rd)':'';b.title=hg?'Has a high-severity gap':'';const n=openCount(b.dataset.q);b.querySelector('em').textContent='';b.querySelector('em').style.display=n?'':'none';b.setAttribute('aria-label','Question stop '+QNUM[b.dataset.q]+': '+QN[b.dataset.q]+' · '+n+' open question'+(n===1?'':'s'));b.title=(hg?'High-severity gap · ':'')+n+' open'});
const isGap=qView==='gap',isMine=qView==='mine';const isBox=qView!=='gen'&&qView!=='all'&&!isGap&&!isMine;syncForm(isBox,isGap);if(isBox)qSel=qView;
$('qbox').disabled=!qSel;$('qbox').textContent=qSel?'Selected: '+QL(qSel):'Selected box';
$('qbox').classList.toggle('on',isBox);$('qgen').classList.toggle('on',qView==='gen');$('qall').classList.toggle('on',qView==='all');$('qmine').classList.toggle('on',isMine);txt($('qmine'),'✎ My questions ('+myCount()+')');$('qgap').classList.toggle('on',isGap);$('qcats').style.display=isGap?'none':'';
$('qboxtools').style.display=isBox?'flex':'none';$('qprev').disabled=QORD.indexOf(qView)<=0;$('qnext').disabled=QORD.indexOf(qView)>=QORD.length-1;$('qpin').textContent=OPEN.includes(qView)?'Unpin from diagram':'Pin on diagram';
txt($('qtitle'),isMine?'My questions ('+myCount()+')':isGap?'Gap analysis ('+GAPS.length+' gaps)':qView==='gen'?'General questions (not tied to a box)':qView==='all'?'All boxes, in suggested order':QL(qView));
txt($('qsub'),isMine?'Questions you added, by box. They are saved automatically. Use ⬇ My questions only to download them, or ⬆ Load from Excel to bring a saved file back.':isGap?'Gaps found in the architecture, by severity. Click a gap to open the questions for its box.':qView==='gen'?'Cross-cutting questions for the whole platform. With the questions layer on, click any box on the diagram to see the questions to ask at that box.':qView==='all'?'Every box, grouped by box.':'Type your own question at the top. Below: known gaps, then the questions to ask at this box. Click a status to cycle Open → Answered → Risk.');
const cats=$('qcats');cats.innerHTML='';['all'].concat(Object.keys(QC)).forEach(k=>{const b=document.createElement('button');b.textContent=k==='all'?'All':QC[k];if(k===qCat)b.className='on';b.addEventListener('click',()=>{qCat=k;qrender()});cats.append(b)});
const ql=$('qlist');ql.innerHTML='';
if(isGap){['High','Medium','Low'].forEach(sev=>{const h=document.createElement('h3');h.textContent=sev+' ('+GAPS.filter(g=>g[0]===sev).length+')';h.style.color=sev==='High'?'var(--rd)':sev==='Medium'?'var(--hu)':'var(--mu)';ql.append(h);
GAPS.filter(g=>g[0]===sev).forEach(g=>{const d=document.createElement('div');d.className='qq';const t=document.createElement('div');t.textContent=g[2];const sm=document.createElement('small');sm.textContent=g[1]+' · box '+QL(g[3]);t.append(sm);const b=document.createElement('button');b.className='qs';b.textContent='Open box';b.addEventListener('click',()=>{qView=g[3];qCat='all';qrender();const el=boxEl(g[3]);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})});d.append(t,b);ql.append(d)})});
txt($('qsum'),GAPS.filter(g=>g[0]==='High').length+' high · '+GAPS.filter(g=>g[0]==='Medium').length+' medium · '+GAPS.filter(g=>g[0]==='Low').length+' low');renderCallouts();document.querySelectorAll('.qsel2').forEach(e=>e.classList.remove('qsel2'));return}
if(isMine){renderMine(ql);renderCallouts();document.querySelectorAll('.qsel2').forEach(e=>e.classList.remove('qsel2'));return}let tot=0,ans=0,risk=0,shown=0;
qitems().forEach(([key,list])=>{
const groups={};list.forEach(q=>{const id=q[3];const st=QST[id]||0;tot++;if(st===1)ans++;if(st===2)risk++;if(qCat!=='all'&&q[0]!==qCat)return;(groups[q[0]]=groups[q[0]]||[]).push([q[1],id,st,q[2],q[4],q[5]])});
const ks=Object.keys(QC).filter(c=>groups[c]);const gp=key==='__g'?[]:gapsFor(key);if(!ks.length&&!gp.length)return;
if(qView==='all'){const h=document.createElement('h3');h.style.cssText='color:var(--ink);font-size:14px;display:flex;justify-content:space-between;gap:8px;align-items:center';const hs=document.createElement('span');hs.textContent=QL(key);const sb=document.createElement('button');sb.textContent='Show on diagram';sb.style.cssText='min-height:30px;font-size:12px;padding:0 9px';sb.addEventListener('click',()=>{if(!OPEN.includes(key))OPEN.push(key);qrender();const el=boxEl(key);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})});h.append(hs,sb);ql.append(h)}
if(gp.length){const h=document.createElement('h3');h.style.color='var(--rd)';h.textContent='Known gaps ('+gp.length+')';ql.append(h);gp.forEach(g=>ql.append(gapEl(g)))}
ks.forEach(c=>{const h=document.createElement('h3');h.textContent=QC[c];ql.append(h);
groups[c].forEach(([t,id,st,who,cus,cid])=>{shown++;const d=document.createElement('div');d.className='qq'+(cus?' cus':'');const sp=document.createElement('div');sp.textContent=t;if(who||cus){const sm=document.createElement('small');sm.textContent=(cus?'Added by you · ':'')+(who?'Ask: '+who:'');sp.append(sm)}if(cus){d.dataset.cid=cid;sp.append(ownActs(key,cid,false))}else{d.dataset.qid=id;const w=document.createElement('div');w.className='qacts';const rb=document.createElement('button');rb.className='qrm';rb.textContent='Remove';rb.setAttribute('aria-label','Remove this question');rb.addEventListener('click',ev=>{ev.stopPropagation();rmQ(id)});w.append(rb);sp.append(w)}
const b=document.createElement('button');b.className='qs s'+st;b.textContent=SL[st];b.addEventListener('click',()=>cycleSt(id));d.append(sp,b);ql.append(d)})})});
if(qView==='gen'){const st=document.createElement('div');st.className='qq';st.style.borderLeft='4px solid var(--hu)';const stt=document.createElement('div');stt.textContent='Suggested order: start with these general questions (stop 0), then follow the numbers on the boxes, 1 to '+QORD.length+'. Design time first, then each run step in order, then shared services.';const stb=document.createElement('button');stb.className='qs';stb.textContent='Start at 1 ▶';stb.addEventListener('click',()=>goStop(1));st.append(stt,stb);ql.prepend(st);
const d=document.createElement('div');d.className='qq';d.style.borderLeft='4px solid var(--rd)';const t=document.createElement('div');t.textContent=GAPS.length+' known gaps are listed with the questions of each box ('+GAPS.filter(g=>g[0]==='High').length+' high).';const b=document.createElement('button');b.className='qs';b.textContent='See all gaps';b.addEventListener('click',()=>{qView='gap';qrender()});d.append(t,b);st.after(d)}
if(!shown){const p=document.createElement('p');p.className='mu';p.textContent='No questions in this category here.';ql.append(p)}
if(isBox||qView==='gen')removedSection(ql,[isBox?qView:'__g']);
renderCallouts();document.querySelectorAll('.qsel2').forEach(e=>e.classList.remove('qsel2'));if(isBox){const el=boxEl(qView);if(el)el.classList.add('qsel2')}txt($('qsum'),tot+' questions · '+ans+' answered · '+risk+' marked as risk · '+(tot-ans-risk)+' open.');}
document.addEventListener('click',ev=>{if(!document.body.classList.contains('qon'))return;if(ev.target.closest('.co,.qp,.bar'))return;
let k=null;const b=ev.target.closest('.qi');if(b)k=b.dataset.q;else{const n=ev.target.closest('.nd,.q,.pt');if(n){if(n.id.startsWith('n-'))k=n.id.slice(2);else if(n.id.startsWith('q-'))k='L-'+n.id.slice(2);else if(n.id.startsWith('pt-'))k='X-'+n.id.slice(3);else if(n.id.startsWith('x-hb'))k='L-hb';else if(n.id.startsWith('x-'))k='L-'+n.id.slice(2)}if(k&&!Q[k]){const p=n.parentElement&&n.parentElement.closest('.nd');k=p?p.id.slice(2):null}}
if(!k||!Q[k])return;ev.stopPropagation();qView=k;qCat='all';document.body.classList.remove('qmin');$('qmin').textContent='▾';qrender();$('ql').scrollTop=0});
$('qmin').addEventListener('click',()=>{const m=document.body.classList.toggle('qmin');$('qmin').textContent=m?'▴':'▾';$('qmin').setAttribute('aria-label',m?'Expand panel':'Minimise panel')});
$('qbtn').addEventListener('click',()=>{const on=!document.body.classList.contains('qon');document.body.classList.toggle('qon',on);$('qbtn').setAttribute('aria-pressed',String(on));$('qbtn').textContent=on?'? Hide questions':'? Questions layer';if(on){qView='gen';qCat='all';document.body.classList.toggle('qmin',innerWidth<1100);$('qmin').textContent=document.body.classList.contains('qmin')?'▴':'▾';qrender()}else{OPEN.length=0;renderCallouts();document.querySelectorAll('.qsel2').forEach(e=>e.classList.remove('qsel2'))}});
$('qclose').addEventListener('click',()=>$('qbtn').click());
$('qgen').addEventListener('click',()=>{qView='gen';qCat='all';qrender()});
$('qall').addEventListener('click',()=>{qView='all';qCat='all';qrender()});
$('qgap').addEventListener('click',()=>{qView='gap';qrender()});
$('qmine').addEventListener('click',()=>{qView='mine';qCat='all';qrender();$('ql').scrollTop=0});
$('qcloseall').addEventListener('click',()=>{OPEN.length=0;for(const k in POS)delete POS[k];qrender()});
$('qbox').addEventListener('click',()=>{if(qSel){qView=qSel;qCat='all';qrender()}});


/* ---- Your own questions: persistent form, list, storage ---- */
let SYNC=null,EDIT=null,QLAST=null;
function setSave(cls,t){const e=$('qsave');if(!e)return;e.className='qsave'+(cls?' '+cls:'');e.textContent=t}
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const myCount=()=>Object.values(QCUS).reduce((a,b)=>a+b.length,0);
const BOXL=k=>k==='__g'?'0 · General':QL(k);
function findOwn(cid){for(const k in QCUS){const it=(QCUS[k]||[]).find(x=>x.id===cid);if(it)return [k,it]}return null}
function cycleSt(id){const v=((QST[id]||0)+1)%3;if(v)QST[id]=v;else delete QST[id];saveQ();if(SYNC)SYNC.putS(id);qrender()}
function delQ(key,cid){QCUS[key]=(QCUS[key]||[]).filter(x=>x.id!==cid);if(!QCUS[key].length)delete QCUS[key];const sid='c:'+key+':'+cid;const had=!!QST[sid];delete QST[sid];saveC();saveQ();if(SYNC){SYNC.delQ(cid);if(had)SYNC.putS(sid)}if(EDIT&&EDIT.cid===cid)endEdit();qrender()}
function ownActs(key,cid,withOpen){const w=document.createElement('div');w.className='qacts';
const e=document.createElement('button');e.className='qedt';e.textContent='Edit';e.setAttribute('aria-label','Edit this question');e.addEventListener('click',ev=>{ev.stopPropagation();startEdit(key,cid)});
const d=document.createElement('button');d.className='qdel';d.style.marginTop='0';d.textContent='Delete';d.setAttribute('aria-label','Delete this added question');d.addEventListener('click',ev=>{ev.stopPropagation();delQ(key,cid)});w.append(e,d);
if(withOpen&&key!=='__g'){const o=document.createElement('button');o.textContent='Open box';o.addEventListener('click',ev=>{ev.stopPropagation();qView=key;qCat='all';qrender();const el=boxEl(key);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})});w.append(o)}return w}
(function buildForm(){const w=$('qaddw');w.className='qadd';
const h=document.createElement('b');h.id='qa-h';h.textContent='✎ Add your own question';
const lb=document.createElement('label');lb.textContent='Box (or tap a box on the diagram)';const bs=document.createElement('select');bs.id='qa-b';[['__g','0 · General']].concat(QORD.filter(k=>Q[k]).map(k=>[k,QL(k)])).forEach(([k,l])=>{const o=document.createElement('option');o.value=k;o.textContent=l;bs.append(o)});lb.append(bs);
const ta=document.createElement('textarea');ta.id='qa-t';ta.rows=3;ta.placeholder='Type your question…';ta.setAttribute('aria-label','Your question');
const r=document.createElement('div');r.className='qrow';const sel=document.createElement('select');sel.id='qa-c';sel.setAttribute('aria-label','Category');Object.entries(QC).forEach(([k,v])=>{const o=document.createElement('option');o.value=k;o.textContent=v;if(k==='arc')o.selected=true;sel.append(o)});
const who=document.createElement('input');who.id='qa-w';who.setAttribute('list','qa-roles');who.placeholder='Ask (role)';who.setAttribute('aria-label','Who to ask');r.append(sel,who);
const dl=document.createElement('datalist');dl.id='qa-roles';ROLES.forEach(x=>{const o=document.createElement('option');o.value=x;dl.append(o)});
const bt=document.createElement('div');bt.className='qbtns';const add=document.createElement('button');add.id='qa-add';add.className='pri';add.textContent='Add question';const cn=document.createElement('button');cn.id='qa-cancel';cn.textContent='Cancel edit';cn.hidden=true;bt.append(add,cn);
const msg=document.createElement('span');msg.id='qa-msg';msg.className='mu';msg.setAttribute('role','status');msg.style.fontSize='12px';
w.append(h,lb,ta,r,bt,dl,msg);
add.addEventListener('click',doAdd);cn.addEventListener('click',()=>{endEdit();$('qa-t').value='';txt($('qa-msg'),'')});
ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();doAdd()}});
w.addEventListener('click',ev=>ev.stopPropagation())})();
function syncForm(isBox,isGap){$('qaddw').style.display=(isGap||qView==='all')?'none':'';if(qView!==QLAST){QLAST=qView;if(!EDIT){if(isBox)$('qa-b').value=qView;else if(qView==='gen')$('qa-b').value='__g'}}}
function startEdit(key,cid){const f=findOwn(cid);if(!f)return;const it=f[1];EDIT={key:f[0],cid};$('qa-b').value=f[0];$('qa-c').value=QC[it.cat]?it.cat:'arc';$('qa-w').value=it.who||'';$('qa-t').value=it.text;txt($('qa-h'),'✎ Edit your question');txt($('qa-add'),'Save changes');$('qa-cancel').hidden=false;$('qaddw').classList.add('edit');txt($('qa-msg'),'');$('ql').scrollTop=0;$('qa-t').focus()}
function endEdit(){EDIT=null;txt($('qa-h'),'✎ Add your own question');txt($('qa-add'),'Add question');$('qa-cancel').hidden=true;$('qaddw').classList.remove('edit')}
function doAdd(){const ta=$('qa-t'),t=ta.value.trim(),msg=$('qa-msg');if(!t){txt(msg,'Type a question first.');ta.focus();return}
const key=$('qa-b').value,cat=$('qa-c').value,who=$('qa-w').value.trim();let cid;
if(EDIT){const f=findOwn(EDIT.cid);if(!f){endEdit();txt(msg,'That question was deleted.');return}const [ok,it]=f;cid=it.id;
if(ok!==key){QCUS[ok]=QCUS[ok].filter(x=>x!==it);if(!QCUS[ok].length)delete QCUS[ok];const a='c:'+ok+':'+cid,b='c:'+key+':'+cid;if(QST[a]){QST[b]=QST[a];delete QST[a];saveQ();if(SYNC){SYNC.putS(a);SYNC.putS(b)}}(QCUS[key]=QCUS[key]||[]).push(it)}
it.text=t;it.cat=cat;it.who=who;endEdit();txt(msg,'Saved changes to '+BOXL(key)+'.')}
else{cid=newId();(QCUS[key]=QCUS[key]||[]).push({id:cid,cat,text:t,who,t:Date.now()});txt(msg,'Added to '+BOXL(key)+'. Type the next one, or tap another box.')}
saveC();if(SYNC){const f=findOwn(cid);if(f)SYNC.putQ(f[0],f[1])}ta.value='';qrender();const row=document.querySelector('[data-cid="'+cid+'"]');if(row)row.classList.add('qnew');ta.focus()}
function renderMine(ql){let n=0;['__g'].concat(QORD.filter(k=>Q[k])).forEach(k=>{const items=(QCUS[k]||[]).filter(c=>qCat==='all'||c.cat===qCat);if(!items.length)return;
const h=document.createElement('h3');h.style.cssText='color:var(--ink);font-size:14px';h.textContent=BOXL(k)+' ('+items.length+')';ql.append(h);
items.forEach(c=>{n++;const sid='c:'+k+':'+c.id,st=QST[sid]||0;const d=document.createElement('div');d.className='qq cus';d.dataset.cid=c.id;const sp=document.createElement('div');sp.textContent=c.text;const sm=document.createElement('small');sm.textContent=(QC[c.cat]||c.cat)+(c.who?' · Ask: '+c.who:'');sp.append(sm,ownActs(k,c.id,true));
const b=document.createElement('button');b.className='qs s'+st;b.textContent=SL[st];b.addEventListener('click',()=>cycleSt(sid));d.append(sp,b);ql.append(d)})});
if(!n){const p=document.createElement('p');p.className='mu';p.style.fontSize='13.5px';p.textContent=myCount()?'None of your questions are in this category.':'You have not added any questions yet. Choose a box above (or tap one on the diagram), type your question and press Add question. Your questions are saved automatically and go into the Excel export.';ql.append(p)}
removedSection(ql,['__g'].concat(QORD.filter(k=>Q[k])));const all=Object.entries(QCUS).flatMap(([k,a])=>a.map(c=>QST['c:'+k+':'+c.id]||0));txt($('qsum'),all.length+' of your questions · '+all.filter(v=>v===1).length+' answered · '+all.filter(v=>v===2).length+' risk · '+all.filter(v=>!v).length+' open.')}

/* ---- Load from Excel (reads .xlsx, also after it was saved again in Excel) ---- */
async function unzipX(buf){const u=new Uint8Array(buf),dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=-1;
for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}if(e<0)throw new Error('This is not an Excel (.xlsx) file.');
const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const ent={},dec=new TextDecoder();
for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)throw new Error('The file looks damaged.');const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);ent[dec.decode(u.subarray(p+46,p+46+nl)).toLowerCase()]={m,cs,lo};p+=46+nl+xl+cl}
return async name=>{const f=ent[name.toLowerCase()];if(!f)return null;const nl=dv.getUint16(f.lo+26,true),xl=dv.getUint16(f.lo+28,true),st=f.lo+30+nl+xl,d=u.subarray(st,st+f.cs);
if(f.m===0)return dec.decode(d);if(f.m===8){if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot read this file. Try a recent Chrome, Edge or Safari.');return await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}throw new Error('Unsupported compression in this file.')}}
async function readXlsx(buf){const get=await unzipX(buf);const P=x=>new DOMParser().parseFromString(x,'application/xml');const T=(d,t)=>Array.from(d.getElementsByTagNameNS('*',t));
const wbx=await get('xl/workbook.xml');if(!wbx)throw new Error('This is not an Excel workbook.');const wb=P(wbx),rel=P(await get('xl/_rels/workbook.xml.rels')||'<r/>');
const rm={};T(rel,'Relationship').forEach(r=>{let t=r.getAttribute('Target')||'';t=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'');rm[r.getAttribute('Id')]=t});
const sx=await get('xl/sharedStrings.xml');const sst=sx?T(P(sx),'si').map(si=>T(si,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('')):[];
const ci=ref=>{let n=0;for(const ch of ref){const c=ch.charCodeAt(0);if(c<65||c>90)break;n=n*26+c-64}return n-1};const out={};
for(const sh of T(wb,'sheet')){const a=Array.from(sh.attributes).find(x=>x.localName==='id');const path=a&&rm[a.value];const x=path&&await get(path);if(!x)continue;const rows=[];
T(P(x),'row').forEach(r=>{const row=[];let last=-1;T(r,'c').forEach(c=>{const ref=c.getAttribute('r');const i=ref?ci(ref):last+1;last=i;const t=c.getAttribute('t');const v=T(c,'v')[0];
row[i]=t==='s'?(sst[+(v&&v.textContent)]||''):t==='inlineStr'?T(c,'t').map(n=>n.textContent).join(''):(v?v.textContent:'')});rows.push(row)});out[sh.getAttribute('name')]=rows}return out}
function importBook(bk){let nq=0,uq=0,ns=0,sk=0;const H=r=>(r||[]).map(v=>String(v==null?'':v).trim().toLowerCase());
const col=(h,n)=>h.findIndex(x=>x===n||x.startsWith(n+' '));
const byName={general:'__g'};QORD.forEach(k=>{if(Q[k])byName[QN[k].toLowerCase()]=k});
const catK=v=>{v=String(v||'').trim().toLowerCase();for(const k in QC)if(QC[k].toLowerCase()===v||k===v)return k;return 'arc'};
const stv=v=>{v=String(v||'').trim().toLowerCase();return v==='answered'?1:v==='risk'?2:0};
const stdOk=ref=>{const m=ref.match(/^(.+):(\d+)$/);if(!m)return false;return m[1]==='g'?!!GQ[+m[2]]:!!(Q[m[1]]&&Q[m[1]][+m[2]])};
const setS=(id,v)=>{if(v&&(QST[id]||0)!==v){QST[id]=v;ns++;if(SYNC)SYNC.putS(id)}};
Object.values(bk).forEach(rows=>{const h=H(rows[0]);const ri=col(h,'ref'),si=col(h,'status');if(ri<0||si<0)return;rows.slice(1).forEach(r=>{const ref=String(r[ri]||'').trim();if(ref&&!ref.startsWith('c:')&&stdOk(ref))setS(ref,stv(r[si]))})});
const take=(key,cid,cat,text,who,st)=>{let f=cid?findOwn(cid):null;if(!f){const it=(QCUS[key]||[]).find(x=>x.text.trim().toLowerCase()===text.toLowerCase());if(it)f=[key,it]}
if(f){const [ok,it]=f;if(it.text!==text||it.cat!==cat||(it.who||'')!==who||ok!==key){if(ok!==key){QCUS[ok]=QCUS[ok].filter(x=>x!==it);if(!QCUS[ok].length)delete QCUS[ok];(QCUS[key]=QCUS[key]||[]).push(it)}it.text=text;it.cat=cat;it.who=who;uq++;if(SYNC)SYNC.putQ(key,it)}cid=it.id}
else{cid=(cid&&/^[A-Za-z0-9]{1,40}$/.test(cid))?cid:newId();const it={id:cid,cat,text,who,t:Date.now()+nq};(QCUS[key]=QCUS[key]||[]).push(it);nq++;if(SYNC)SYNC.putQ(key,it)}setS('c:'+key+':'+cid,st)};
const rowsOf=(rows,gen)=>{const h=H(rows[0]);const I=n=>col(h,n);const qI=I('question'),bI=I('box'),sI=I('stop'),cI=I('category'),aI=I('ask'),stI=I('status'),rI=I('ref'),srI=I('source');if(qI<0)return;
rows.slice(1).forEach(r=>{const text=String(r[qI]||'').trim();if(!text)return;if(srI>=0&&String(r[srI]||'').trim().toLowerCase()!=='added')return;
let key=null,cid=null;const ref=rI>=0?String(r[rI]||'').trim():'';const m=ref.match(/^c:(.+):([A-Za-z0-9]+)$/);
if(m&&(m[1]==='__g'||Q[m[1]])){key=m[1];cid=m[2]}else if(gen)key='__g';else{const sv=sI>=0?String(r[sI]==null?'':r[sI]).trim():'';if(/^\d+$/.test(sv))key=+sv===0?'__g':(QORD[+sv-1]||null);if(!key&&bI>=0){key=byName[String(r[bI]||'').trim().toLowerCase().replace(/^\d+\s*·\s*/,'')]||null}}
if(!key||(key!=='__g'&&!Q[key])){sk++;return}take(key,cid,catK(cI>=0?r[cI]:''),text,aI>=0?String(r[aI]||'').trim():'',stv(stI>=0?r[stI]:''))})};
const mine=Object.keys(bk).find(n=>n.toLowerCase()==='my questions');
if(mine)rowsOf(bk[mine],false);else{const b=Object.keys(bk).find(n=>n.toLowerCase()==='box questions'),g=Object.keys(bk).find(n=>n.toLowerCase()==='general questions');if(b)rowsOf(bk[b],false);if(g)rowsOf(bk[g],true);if(!b&&!g){const f=Object.keys(bk)[0];if(f)rowsOf(bk[f],false)}}
const rmS=Object.keys(bk).find(n=>n.toLowerCase()==='removed questions');let nr=0;if(rmS){const h=H(bk[rmS][0]);const ri=col(h,'ref');if(ri>=0)bk[rmS].slice(1).forEach(r=>{const ref=String(r[ri]||'').trim();if(ref&&stdOk(ref)&&!QRM.has(ref)){QRM.add(ref);nr++;if(SYNC)SYNC.putR(ref)}})}
saveC();saveQ();saveR();return {nq,uq,ns,sk,nr}}
$('qimp').addEventListener('click',()=>$('qfile').click());
$('qsp').addEventListener('click',async()=>{let pg;try{pg=pageWithQuestions()}catch(e){txt($('qmsg'),'Could not build the page copy: '+(e&&e.message||'unknown error'));return}txt($('qmsg'),'Preparing…');
const msg=await saveFile(pg.name,pg.bytes,'text/html','.');txt($('qmsg'),msg+(/^(Downloaded|Saved)/.test(msg)?' It carries '+pg.qn+' of your question'+(pg.qn===1?'':'s')+', '+pg.sn+' status'+(pg.sn===1?'':'es')+' and '+pg.rn+' removed question'+(pg.rn===1?'':'s')+'. Anyone who opens it sees them.':''))});
if(SEEDNOTE){txt($('qmsg'),SEEDNOTE);setTimeout(()=>{const e=$('qsave');if(e&&!/account/.test(e.textContent))e.textContent='Your questions and statuses are saved in this browser. '+SEEDNOTE},0)}
$('qfile').addEventListener('change',async()=>{const f=$('qfile').files[0];$('qfile').value='';if(!f)return;txt($('qmsg'),'Reading '+f.name+'…');
try{const r=importBook(await readXlsx(await f.arrayBuffer()));qView='mine';qCat='all';qrender();$('ql').scrollTop=0;
txt($('qmsg'),'Loaded '+f.name+': '+r.nq+' new question'+(r.nq===1?'':'s')+', '+r.uq+' updated, '+r.ns+' status'+(r.ns===1?'':'es')+(r.nr?', '+r.nr+' removed':'')+(r.sk?', '+r.sk+' row'+(r.sk===1?'':'s')+' skipped (box not found)':'')+'.')}
catch(e){txt($('qmsg'),'Could not load the file: '+(e&&e.message||'unknown error'))}});
/* ---- Excel export (self-contained .xlsx writer, no library) ---- */
function rmQ(id){QRM.add(id);saveR();if(SYNC)SYNC.putR(id);qrender();const k=id.slice(0,id.lastIndexOf(':'));note('Removed 1 question from '+BOXL(k==='g'?'__g':k)+'.',()=>restoreQ([id]))}
function restoreQ(ids){ids.forEach(id=>{QRM.delete(id);if(SYNC)SYNC.putR(id)});saveR();qrender();note('Restored '+ids.length+' question'+(ids.length===1?'':'s')+'.')}
function note(t,undo){const m=$('qmsg');m.textContent=t;if(undo){const b=document.createElement('button');b.className='qundo';b.textContent='Undo';b.addEventListener('click',ev=>{ev.stopPropagation();undo()});m.append(' ',b)}}
function removedOf(k){return QBASE(k).filter(q=>QRM.has(q[3]))}
function removedSection(ql,keys){const list=keys.flatMap(k=>removedOf(k).map(q=>[k,q]));if(!list.length)return;
const det=document.createElement('details');det.className='qremd';const sm=document.createElement('summary');sm.textContent='Removed questions ('+list.length+') · restore';det.append(sm);
let last=null;list.forEach(([k,q])=>{if(keys.length>1&&k!==last){last=k;const h=document.createElement('h4');h.textContent=BOXL(k);det.append(h)}const d=document.createElement('div');d.className='qq qrmd';const t=document.createElement('div');t.textContent=q[1];const sm2=document.createElement('small');sm2.textContent=(QC[q[0]]||q[0])+(q[2]?' · Ask: '+q[2]:'');t.append(sm2);const b=document.createElement('button');b.className='qs';b.textContent='Restore';b.addEventListener('click',ev=>{ev.stopPropagation();restoreQ([q[3]])});d.append(t,b);det.append(d)});
if(list.length>1){const ra=document.createElement('button');ra.textContent='Restore all '+list.length;ra.style.cssText='margin-top:4px;min-height:32px;font-size:12.5px';ra.addEventListener('click',ev=>{ev.stopPropagation();restoreQ(list.map(x=>x[1][3]))});det.append(ra)}ql.append(det)}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zipStore(files){const enc=new TextEncoder();const parts=[],cen=[];let off=0;
const u16=v=>[v&255,(v>>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
files.forEach(f=>{const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
const lh=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0)]);
parts.push(lh,name,data);cen.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),name);off+=lh.length+name.length+data.length});
const cdSize=cen.reduce((a,b)=>a+b.length,0);const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cdSize),...u32(off),...u16(0)]);
const all=parts.concat(cen,[end]);const out=new Uint8Array(all.reduce((a,b)=>a+b.length,0));let p=0;all.forEach(x=>{out.set(x,p);p+=x.length});return out}
function xlsx(sheets){const X=v=>String(v==null?'':v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',RN='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PK='http://schemas.openxmlformats.org/package/2006/relationships',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const files=[];
files.push({name:'[Content_Types].xml',data:H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'});
files.push({name:'_rels/.rels',data:H+'<Relationships xmlns="'+PK+'"><Relationship Id="rId1" Type="'+RN+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'});
files.push({name:'xl/workbook.xml',data:H+'<workbook xmlns="'+NS+'" xmlns:r="'+RN+'"><sheets>'+sheets.map((sh,i)=>'<sheet name="'+X(sh.name.slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'});
files.push({name:'xl/_rels/workbook.xml.rels',data:H+'<Relationships xmlns="'+PK+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+RN+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+RN+'/styles" Target="styles.xml"/></Relationships>'});
files.push({name:'xl/styles.xml',data:H+'<styleSheet xmlns="'+NS+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0018A8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'});
sheets.forEach((sh,i)=>{const rows=[sh.head].concat(sh.rows);const last=col(sh.head.length-1)+rows.length;
const body=rows.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((v,ci)=>{const ref=col(ci)+(ri+1),st=ri===0?1:2;return typeof v==='number'?'<c r="'+ref+'" s="'+st+'"><v>'+v+'</v></c>':'<c r="'+ref+'" s="'+st+'" t="inlineStr"><is><t xml:space="preserve">'+X(v)+'</t></is></c>'}).join('')+'</row>').join('');
files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:H+'<worksheet xmlns="'+NS+'" xmlns:r="'+RN+'"><dimension ref="A1:'+last+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+sh.widths.map((w,ci)=>'<col min="'+(ci+1)+'" max="'+(ci+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+body+'</sheetData>'+(sh.rows.length?'<autoFilter ref="A1:'+last+'"/>':'')+'</worksheet>'})});
return zipStore(files)}
function mineRows(){const rows=[];['__g'].concat(QORD.filter(k=>Q[k])).forEach(k=>(QCUS[k]||[]).forEach(c=>{const id='c:'+k+':'+c.id;rows.push([k==='__g'?0:QNUM[k],k==='__g'?'General':QN[k],QC[c.cat]||c.cat,c.text,c.who||'',SL[QST[id]||0],id])}));return rows}
const MINE_SHEET=rows=>({name:'My questions',head:['Stop','Box','Category','Question','Ask','Status','Ref (keep for Load from Excel)'],widths:[7,30,22,80,22,12,26],rows});
function exportData(){const stat=id=>SL[QST[id]||0];const src=q=>q[4]?'Added':'Standard';
const qrows=[];QORD.forEach(k=>{QL2(k).forEach(q=>qrows.push([QNUM[k],QN[k],QC[q[0]]||q[0],q[1],q[2]||'',stat(q[3]),src(q),GAPS.filter(g=>g[3]===k).length,q[3]]))});
const grows=QL2('__g').map(q=>[QC[q[0]]||q[0],q[1],q[2]||'',stat(q[3]),src(q),q[3]]);
const gap=GAPS.map(g=>[g[0],g[1],g[2],QNUM[g[3]]||'',QN[g[3]]]);const mr=mineRows();
const rr=[];['__g'].concat(QORD.filter(k=>Q[k])).forEach(k=>removedOf(k).forEach(q=>rr.push([k==='__g'?0:QNUM[k],k==='__g'?'General':QN[k],QC[q[0]]||q[0],q[1],q[3]])));
const ans=qrows.filter(r=>r[5]==='Answered').length+grows.filter(r=>r[3]==='Answered').length;
const d=new Date(),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const sum=[['Exported',ds],['Your questions',mr.length],['Box questions (standard + yours)',qrows.length],['General questions (standard + yours)',grows.length],['Answered',ans],['Removed by you',rr.length],['Known gaps',GAPS.length],['High-severity gaps',GAPS.filter(g=>g[0]==='High').length],['Saved in',$('qsave').textContent],['To continue later','Open the simulator, turn on the questions layer and use ⬆ Load from Excel with this file. Keep the Ref column.']];
return {ds,sheets:[MINE_SHEET(mr),{name:'Box questions',head:['Stop','Box','Category','Question','Ask','Status','Source','Known gaps in box','Ref'],widths:[7,30,22,80,22,12,11,12,14],rows:qrows},{name:'General questions',head:['Category','Question','Ask','Status','Source','Ref'],widths:[26,90,24,12,11,14],rows:grows},{name:'Gaps',head:['Severity','Area','Gap','Stop','Box'],widths:[10,16,90,7,30],rows:gap},{name:'Removed questions',head:['Stop','Box','Category','Question','Ref'],widths:[7,30,22,80,14],rows:rr},{name:'Summary',head:['Item','Value'],widths:[34,70],rows:sum}]}}

function pageWithQuestions(){const d=new Date(),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const doc=new DOMParser().parseFromString(PAGE_SRC,'text/html');
Array.from(doc.head.children).forEach(e=>{const t=e.tagName.toLowerCase();const keep=t==='title'||t==='style'||(t==='meta'&&(e.hasAttribute('charset')||e.getAttribute('name')==='viewport'))||(t==='link'&&e.getAttribute('rel')==='stylesheet'&&/^https:\/\/fonts\.googleapis\.com\//.test(e.getAttribute('href')||''));if(!keep)e.remove()});
const main=Array.from(doc.querySelectorAll('script')).find(x=>!x.type&&x.textContent.indexOf('const PAGE_SRC=')>=0);
Array.from(doc.querySelectorAll('script,iframe,body link,body meta')).forEach(x=>{if(x!==main)x.remove()});

const qn=Object.values(QCUS).reduce((a,b)=>a+b.length,0),sn=Object.keys(QST).filter(k=>QST[k]).length,rn=QRM.size;
const seed=doc.createElement('script');seed.type='application/json';seed.id='pap-seed';
seed.textContent=JSON.stringify({v:1,sid:newId(),saved:d.toISOString(),custom:QCUS,status:QST,removed:[...QRM]}).replace(/</g,'\\u003c');
if(main)main.before(seed,doc.createTextNode('\n'));else doc.body.append(seed);
const html='<!DOCTYPE html>\n'+doc.documentElement.outerHTML+'\n';
return {name:'Architecture simulator - with my questions '+ds+'.html',bytes:new TextEncoder().encode(html),qn,sn,rn}}
async function saveFile(name,bytes,mime,hint){mime=mime||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';hint=hint==null?' (if nothing appears, use Copy as table).':hint;

try{const u=URL.createObjectURL(new Blob([bytes],{type:mime}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);return 'Downloaded '+name+hint}catch(e){return 'Downloads are blocked here. Use Copy as table and paste into Excel.'}}
$('qx').addEventListener('click',async()=>{const ex=exportData();txt($('qmsg'),'Preparing…');const msg=await saveFile('Architecture review questions '+ex.ds+'.xlsx',xlsx(ex.sheets));txt($('qmsg'),msg)});
$('qxm').addEventListener('click',async()=>{const ex=exportData();const mr=ex.sheets[0].rows;if(!mr.length){txt($('qmsg'),'You have not added any questions yet.');return}txt($('qmsg'),'Preparing…');const msg=await saveFile('My architecture questions '+ex.ds+'.xlsx',xlsx([ex.sheets[0]]));txt($('qmsg'),msg)});
$('qcopy').addEventListener('click',async()=>{const ex=exportData();const t=v=>String(v).replace(/[\t\r\n]+/g,' ');const lines=[['Stop','Box','Category','Question','Ask','Status','Source'].join('\t')];ex.sheets[2].rows.forEach(r=>lines.push([0,'General',r[0],r[1],r[2],r[3],r[4]].map(t).join('\t')));ex.sheets[1].rows.forEach(r=>lines.push(r.slice(0,7).map(t).join('\t')));
try{await navigator.clipboard.writeText(lines.join('\n'));txt($('qmsg'),'Copied '+(lines.length-1)+' rows. Paste into Excel.')}catch(e){txt($('qmsg'),'Copy was blocked by the browser.')}});
function goStop(d){const ix=qView==='gen'?-1:QORD.indexOf(qView);const n=Math.max(0,Math.min(QORD.length-1,ix+d));qView=QORD[n];qCat='all';document.body.classList.remove('qmin');qrender();const el=boxEl(qView);if(el)el.scrollIntoView({block:'nearest',behavior:'smooth'})}
$('qprev').addEventListener('click',()=>goStop(-1));$('qnext').addEventListener('click',()=>goStop(1));
$('qpin').addEventListener('click',()=>{const ix=OPEN.indexOf(qView);if(ix>=0){OPEN.splice(ix,1);delete POS[qView]}else OPEN.push(qView);qrender()});
qrender();

{let th='dark';try{th=localStorage.getItem('pap-theme')||'dark'}catch(_){}
const TH=['dark','light','corp'],THL={dark:'Theme: Night',light:'Theme: Day',corp:'Theme: Corporate blue'};if(!TH.includes(th))th='dark';
const setTh=t=>{document.documentElement.dataset.theme=t;$('theme').textContent=THL[t];try{localStorage.setItem('pap-theme',t)}catch(_){}};setTh(th);
$('theme').addEventListener('click',()=>setTh(TH[(TH.indexOf(document.documentElement.dataset.theme)+1)%3]))}
drawBridges();reset();fit();
}
</script>
</body>
</html>

```

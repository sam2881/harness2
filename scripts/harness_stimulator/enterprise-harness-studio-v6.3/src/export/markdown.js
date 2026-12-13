/* Markdown documents for architects and developers. Mermaid diagrams render in GitHub, GitLab,
   Confluence (Mermaid macro), Azure DevOps wikis and most IDEs. */
window.MarkdownExport = (() => {
  const esc = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const mid = s => String(s).replace(/[^A-Za-z0-9_]/g, '_');
  const mq = s => '"' + String(s ?? '').replace(/"/g, "'").replace(/[\[\]{}<>]/g, ' ') + '"';
  const table = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(()=>'---').join('|')}|\n` + rows.map(r => `| ${r.map(esc).join(' | ')} |`).join('\n') + '\n';
  const json = o => '```json\n' + JSON.stringify(o, null, 2) + '\n```\n';
  const today = () => new Date().toISOString().slice(0, 10);
  const agentName = (p, id) => id === 'workflow_engine' ? 'Business Process Engine (BPM)' : (p.agents.find(a => a.id === id) || {}).name || id;

  function harnessMermaid(arch, project) {
    const used = project ? Binding.usedNodes(arch, project) : null;
    let m = '```mermaid\nflowchart TB\n';
    for (const l of arch.layers.slice().sort((a, b) => a.row - b.row)) {
      const cs = arch.components.filter(c => c.layer === l.id && (!used || used.has(c.id)));
      if (!cs.length) continue;
      m += `  subgraph L_${mid(l.id)}[${mq(l.name)}]\n`;
      for (const c of cs) m += `    ${mid(c.id)}[${mq((c.step?c.step+'. ':'')+c.name)}]\n`;
      if (project) {
        const map = Harness.roleMap(arch);
        if (cs.some(c => (map.duslot || []).includes(c.id)))
          for (const a of project.agents) m += `    ${mid(Binding.agentId(a.id))}([${mq(a.du+' · '+a.name)}])\n`;
        if (cs.some(c => (map.extslot || []).includes(c.id)))
          for (const s of Contract.systems(project)) m += `    ${mid(Binding.sysId(s.name))}[(${mq(s.name)})]\n`
      }
      m += '  end\n'
    }
    for (const e of arch.connections)
      if (!used || (used.has(e.from) && used.has(e.to))) m += `  ${mid(e.from)} ${e.type==='control'||e.type==='async'?'-.->':e.type==='request'?'==>':'-->'}${e.label?'|'+mq(e.label)+'|':''} ${mid(e.to)}\n`;
    if (project) {
      const map = Harness.roleMap(arch),
        du = (map.duslot || [])[0],
        ex = (map.extslot || [])[0];
      for (const a of project.agents)
        if (du) m += `  ${mid(du)} -.->|hosts| ${mid(Binding.agentId(a.id))}\n`;
      for (const s of Contract.systems(project))
        if (ex) m += `  ${mid(ex)} -.->|binds| ${mid(Binding.sysId(s.name))}\n`;
      m += '  classDef project fill:#2E8B57,color:#fff,stroke:#1E6B42\n';
      m += `  class ${[...project.agents.map(a=>mid(Binding.agentId(a.id))),...Contract.systems(project).map(s=>mid(Binding.sysId(s.name)))].join(',')} project\n`
    }
    return m + '```\n'
  }

  function workflowMermaid(p, w) {
    let m = '```mermaid\nflowchart TD\n';
    const L = Layout.workflow(w);
    for (const s of w.steps) {
      const t = mq(s.label + (s.type === 'tool' ? ' · ' + (p.tools.find(x => x.id === s.tool) || {}).system : ''));
      m += `  ${mid(s.id)}${s.type==='rule'?`{${t}}`:s.type==='end'?`([${mq(s.label+' · '+s.status)}])`:s.type==='call'?`[[${t}]]`:s.type==='human'?`[/${t}/]`:`[${t}]`}\n`
    }
    for (const e of L.edges) m += `  ${mid(e.from)} -->${e.label?'|'+mq(e.label)+'|':''} ${mid(e.to)}\n`;
    return m + '```\n'
  }

  function stepRows(p, w) {
    return w.steps.map(s => [s.id, s.type, s.label, s.type === 'tool' ? s.tool + ' → ' + (p.tools.find(t => t.id === s.tool) || {}).system : s.type === 'rule' ? `${s.field} == ${JSON.stringify(s.equals)}` : s.type === 'call' ? 'calls ' + s.workflow : s.type === 'end' ? s.status : '', s.save || '', s.type === 'rule' ? `yes→${s.on_true}, no→${s.on_false}` : s.type === 'human' ? `approve→${s.next}${s.on_reject?', reject→'+s.on_reject:''}` : s.type === 'call' ? Object.entries(s.on).map(([k, v]) => k + '→' + v).join(', ') : s.next || '—'])
  }

  function harnessDoc(arch) {
    const ref = Harness.normalize(window.HARNESS_REFERENCE || arch),
      changes = Harness.diff(ref, arch),
      map = Harness.roleMap(arch);
    let d = `# ${arch.name} — Architecture Reference\n\n> Version **${arch.version}** · generated ${today()} by the Enterprise Agent Harness simulator.\n> ${arch.description||''}\n\n`;
    d += `## 1. Principles\n\n- The harness is **project-neutral**. Projects never change it; they bind through extension points (roles \`duslot\` and \`extslot\`).\n- Every model, tool and code action passes **policy decision → screening → validation** before it produces a typed outcome.\n- The business process engine owns the case; the harness owns only the delegated task and returns evidence.\n- Build-time (artifact generation) and runtime privileges are separated; only certified artifacts are executable.\n\n`;
    d += `## 2. Layered view\n\n${harnessMermaid(arch)}\n`;
    d += `## 3. Zones and planes\n\nLegend for the diagram above: thick arrows = request path, dotted arrows = control/approval or async events, thin arrows = data and lifecycle.\n\n` + table(['Zone', 'Plane', 'Row', 'Purpose', 'Components'], arch.layers.slice().sort((a, b) => a.row - b.row).map(l => [(arch.zones.find(z => z.layers.includes(l.id)) || {}).name || '—', l.name + (l.tag ? ' — ' + l.tag : ''), l.row, l.description || '', arch.components.filter(c => c.layer === l.id).map(c => c.name).join(', ')])) + '\n';
    d += `## 4. Components\n\n`;
    for (const l of arch.layers) {
      d += `### ${l.name}\n\n`;
      for (const c of arch.components.filter(c => c.layer === l.id)) {
        d += `#### ${c.name} \`${c.id}\`\n\n- **Type:** ${(Theme.kinds[c.kind]||{}).label||c.kind}${c.technology?` · **Technology:** ${c.technology}`:''}\n- **Purpose:** ${c.description}\n${c.tagline?`- **In short:** ${c.tagline}\n`:''}${c.category?`- **Category:** ${c.category}\n`:''}${c.deployment?`- **Deployed on:** ${c.deployment}\n`:''}${(c.checks||[]).length?`- **Inline checks:** ${c.checks.join('; ')}\n`:''}${c.responsibilities?`- **Responsibilities:** ${c.responsibilities}\n`:''}${c.controls?`- **Controls:** ${c.controls}\n`:''}${c.artifact?`- **Artifact / contract:** \`${c.artifact}\`\n`:''}${c.provides.length?`- **Provides roles:** ${c.provides.map(r=>'`'+r+'`').join(', ')}\n`:''}`;
        const io = c.interface || {};
        if (Object.keys(io.input || {}).length || Object.keys(io.output || {}).length) d += `\n<details><summary>Example interface</summary>\n\nInput\n${json(io.input||{})}\nOutput\n${json(io.output||{})}</details>\n`;
        d += '\n'
      }
    }
    d += `## 5. Connections\n\n` + table(['From', 'To', 'Type', 'Meaning'], arch.connections.map(e => [(arch.components.find(c => c.id === e.from) || {}).name, (arch.components.find(c => c.id === e.to) || {}).name, (Theme.edges[e.type] || {}).label || e.type, e.label || ''])) + '\n';
    {
      const dep = new Map();
      for (const c of arch.components) {
        const k = c.deployment || 'Unassigned';
        if (!dep.has(k)) dep.set(k, []);
        dep.get(k).push(c.name)
      }
      d += `## 5a. Physical deployment (illustrative)\n\n` + table(['Deployment target', 'Components'], [...dep].map(([k, v]) => [k, v.join(', ')])) + '\n'
    }
    d += `## 6. Role coverage (what the simulator and projects rely on)\n\n` + table(['Role', 'Meaning', 'Provided by'], Object.entries(arch.roles || {}).map(([r, l]) => [r, l, (map[r] || []).map(id => (arch.components.find(c => c.id === id) || {}).name).join(', ') || '⚠ NOT PROVIDED'])) + '\n';
    d += `## 7. Changes against reference v${ref.version}\n\n` + (changes.length ? table(['Change', 'Item', 'Name', 'Fields'], changes.map(c => [c.type, c.what, c.name, (c.fields || []).join(', ')])) : 'No changes: this is the reference architecture.\n') + '\n';
    return d
  }

  function architectDoc(arch, p) {
    const f = Binding.fit(arch, p),
      res = Simulate.all(p, arch),
      pass = res.filter(r => r.verdict === 'pass').length,
      fails = res.filter(r => r.verdict === 'FAIL').length,
      P = p.project;
    let d = `# ${P.name} — Solution Architecture\n\n| | |\n|---|---|\n| Project | **${P.name}** (\`${P.id}\`) |\n| Owner | ${P.owner} |\n| Domain | ${P.domain||'—'} |\n| Data classification | ${P.data_classification||'—'} |\n| Release | ${p.release.id} · v${p.release.version} · ${p.release.state} |\n| Harness | ${arch.name} v${arch.version} |\n| Generated | ${today()} |\n\n`;
    d += `## 1. Summary\n\n${P.description}\n\nThe project runs **on** the shared harness and does not modify it. It contributes ${p.agents.length} workload(s), ${p.tools.length} tool contract(s), ${p.capabilities.length} capability(ies) and ${p.workflows.length} workflow(s). Harness fit: **${f.ok?'required roles, paths and gate checks passed':f.missing.length+' compatibility issue(s)'}**. Simulation: **${pass} of ${res.length} generated scenarios pass their asserted outcome**, ${res.length-pass-fails} are observe-only (rule variants or faults not on the executed path)${fails?`, **${fails} FAIL**`:''}.\n\n`;
    d += `## 2. Scope\n\n**Business capabilities**\n\n` + table(['Capability', 'Entry workflow', 'Inputs'], p.capabilities.map(c => [c.name + ' (`' + c.id + '`)', c.workflow, c.inputs.map(i => i.id + ':' + i.type + (i.required ? '*' : '')).join(', ')])) + `\n**Out of scope / guardrails**\n\n- Tools are limited to **READ** and **DRAFT** effects. No write, payment, account or customer-status changes are performed by the agents.\n- Final business decisions stay with people through approval gates (${p.workflows.flatMap(w=>w.steps).filter(s=>s.type==='human').length} human step(s)).\n- Synthetic data only in this release state (${p.release.state}).\n\n`;
    d += `## 3. Architecture on the harness\n\nGreen nodes are contributed by this project; everything else is the shared harness (only components this project uses are shown).\n\n${harnessMermaid(arch,p)}\n`;
    d += `## 4. Harness components used\n\n` + table(['Role', 'Why this project needs it', 'Harness component(s)', 'Key controls'], f.rows.map(r => [r.role, r.why, r.components.map(c => c.name).join(', ') || '⚠ missing', r.components.map(c => c.controls).join(' ')])) + '\n';
    if (!f.ok) d += `> **Gap:** the current harness does not provide ${f.missing.map(r=>'`'+r.role+'` — '+r.reason).join(', ')}. Add a component that provides the role, or record an architecture decision accepting the gap.\n\n`;
    d += `## 5. Workloads (deployment units)\n\n` + table(['DU', 'Agent', 'Pattern', 'Responsibility', 'Workflows'], p.agents.map(a => [a.du, a.name, a.pattern, a.role, p.workflows.filter(w => w.agent === a.id).map(w => w.name).join(', ')])) + '\n';
    d += `## 6. Integration catalogue\n\n` + table(['System of record', 'Owner', 'Interface', 'Tools', 'Effects', 'Notes'], f.systems.map(s => [s.name, s.owner || '—', s.interface || '—', s.tools.join(', ') || '—', [...new Set(s.tools.map(t => p.tools.find(x => x.id === t).effect))].join(', ') || '—', (s.description || '') + (s.declared ? '' : ' ⚠ not declared under systems')])) + '\nAll calls go through the harness Trusted Tool Gateway with scoped, short-lived credentials; no direct connections.\n\n';
    d += `## 7. Business workflows\n\n`;
    for (const c of p.capabilities) d += `**Runtime sequence · ${c.name}** (happy path)\n\n${Sequence.mermaid(Simulate.run(p,c,{id:'happy'},arch).trace)}\n`;
    for (const w of p.workflows) d += `### ${w.name}\n\nOwner: **${agentName(p,w.agent)}**\n\n${workflowMermaid(p,w)}\n`;
    d += `## 8. Security, risk and controls\n\n` + table(['Control', 'Harness component', 'What is enforced'], ControlEngine.definitions.map(c => [c.title, ((Harness.roleMap(arch)[c.component] || []).map(id => arch.components.find(x => x.id === id).name).join(', ')) || '⚠ missing', c.purpose])) + '\n';
    d += `## 9. Non-functional requirements\n\n` + (p.nfr ? table(['Attribute', 'Target'], Object.entries(p.nfr).map(([k, v]) => [k.replace(/_/g, ' '), v])) : '_Not declared in the manifest. Add an `nfr:` section._\n') + '\n';
    d += `## 10. Architecture decisions to confirm\n\n` + table(['#', 'Decision', 'Status'], [
      ['AD-1', 'Project uses the shared harness without modification; extension only via DU slots and system connectors', 'Proposed'],
      ['AD-2', 'Tool effects limited to READ/DRAFT; business writes stay in the system owner / BPM', 'Proposed'],
      ['AD-3', `Orchestration pattern: ${[...new Set(p.agents.map(a=>a.pattern))].join(', ')}`, 'Proposed'],
      ['AD-4', 'Human approval required before any outward-facing action', 'Proposed'],
      ['AD-5', 'Evidence retained in the harness audit store' + (p.nfr?.retention ? ` (${p.nfr.retention})` : ''), 'Proposed']
    ]) + '\n';
    d += `## 11. Simulation evidence\n\n` + table(['Capability', 'Scenario', 'Expected', 'Observed', 'Verdict'], res.map(r => [r.capability, r.label, r.expected, r.status, r.verdict])) + '\n_Simulation is synthetic and deterministic; it demonstrates control flow, not production readiness._\n';
    return d
  }

  function developerDoc(arch, p) {
    const P = p.project,
      res = Simulate.all(p, arch);
    let d = `# ${P.name} — Developer Guide\n\n> Manifest \`${P.id}\` · release ${p.release.version} · harness ${arch.name} v${arch.version} · generated ${today()}\n\n`;
    d += `## 1. How this project plugs into the harness\n\nYou deliver a **manifest** (\`${P.id.toLowerCase()}-manifest.yaml\`, schema ${p.schema_version}) plus the tool adapters and prompts it references. The harness supplies intake, routing, policy, screening, validation, approvals, state and audit. You do **not** write that code.\n\n| You own | The harness owns |\n|---|---|\n| Agents (persona, pattern), tool adapters, workflows, prompts, fixtures | Request validation, release pinning, policy, tool gateway, content screening, HITL, durable state, evidence |\n\nSuggested repository layout:\n\n\`\`\`text\n${P.id.toLowerCase()}-agents/\n  manifest.yaml            # this contract (source of truth)\n  agents/<agent_id>/       # instructions, persona, pattern config\n  tools/<tool_id>.py       # adapter behind the trusted tool gateway (READ/DRAFT)\n  fixtures/<tool_id>.json  # synthetic examples used by the simulator and tests\n  tests/                   # scenario tests generated from the manifest\n\`\`\`\n\n`;
    d += `## 2. Capabilities (API contract)\n\n`;
    for (const c of p.capabilities) {
      d += `### \`${c.id}\` — ${c.name}\n\nEntry workflow: \`${c.workflow}\`\n\n` + table(['Field', 'Type', 'Required', 'Example', 'Label'], c.inputs.map(i => [i.id, i.type, i.required ? 'yes' : 'no', JSON.stringify(i.example), i.label])) + `\nExample request\n${json({project:P.id,capability:c.id,release:p.release.version,request:Object.fromEntries(c.inputs.map(i=>[i.id,i.example])),idempotency_key:'<unique per task>'})}\nPossible outcomes: \`SUCCEEDED\`, \`NEEDS_HUMAN\`, \`DENIED\`, \`REROUTE\`, \`FAILED\`.\n\n`
    }
    d += `## 3. Agents\n\n` + table(['id', 'DU', 'Name', 'Pattern', 'Role'], p.agents.map(a => [a.id, a.du, a.name, a.pattern, a.role])) + '\n';
    d += `## 4. Tools\n\n`;
    for (const t of p.tools) d += `### \`${t.id}\` — ${t.name}\n\n- System: **${t.system}** · Effect: **${t.effect}**\n- Used by: ${p.workflows.flatMap(w=>w.steps.filter(s=>s.tool===t.id).map(s=>w.id+'/'+s.id)).join(', ')||'—'}\n\nSynthetic response fixture\n${json(t.example)}\n`;
    d += `## 5. Workflows\n\nStep types: \`tool\` (call a registered tool), \`model\` (bounded model draft), \`rule\` (deterministic check on a fact), \`human\` (approval gate), \`system\` (harness/BPM action), \`call\` (delegate a sub-workflow), \`end\` (typed outcome).\n\n`;
    for (const w of p.workflows) d += `### \`${w.id}\` — ${w.name}\n\nOwner: ${agentName(p,w.agent)} · entry: \`${w.entry}\`\n\n${workflowMermaid(p,w)}\n` + table(['Step', 'Type', 'Label', 'Detail', 'Saves fact', 'Next'], stepRows(p, w)) + '\n';
    d += `## 6. Implementation mapping (Google ADK guidance)\n\n` + table(['Manifest element', 'Typical implementation'], [
      ['agent (pattern: deterministic)', 'ADK SequentialAgent / custom BaseAgent with deterministic nodes'],
      ['agent (pattern: hybrid)', 'Deterministic workflow with bounded LlmAgent steps'],
      ['tool step', 'FunctionTool or MCP toolset registered in the tool gateway'],
      ['model step', 'LlmAgent call through the harness Model Gateway; DSPy module where prompts are optimised'],
      ['rule step', 'Plain code predicate on session state (no LLM)'],
      ['human step', 'Long-running tool / HITL callback to the BPM task'],
      ['call step', 'Delegated task via the External Task Resolver'],
      ['end step', 'Typed outcome returned to the BPM callback']
    ]) + '\n_Guidance only: confirm against your platform team’s ADK version and harness SDK._\n\n';
    d += `## 7. Test scenarios (generated)\n\nThe simulator generates these from the manifest: happy path, each missing required input, each rule failing, each tool/model unavailable, first approval rejected and duplicate delivery.\n\n` + table(['Capability', 'Scenario id', 'Description', 'Expected', 'Observed', 'Verdict'], res.map(r => [r.capability, r.scenario, r.label, r.expected, r.status, r.verdict])) + '\n';
    d += `## 7a. Sequence diagrams (happy path)\n\n`;
    for (const c of p.capabilities) {
      d += `### ${c.name}\n\n${Sequence.mermaid(Simulate.run(p,c,{id:'happy'},arch).trace)}\n`
    }
    const c0 = p.capabilities[0],
      r0 = Simulate.run(p, c0, {
        id: 'happy'
      }, arch);
    d += `## 8. Reference trace — \`${c0.id}\` happy path\n\n` + table(['#', 'Harness role', 'Owner', 'Event'], r0.trace.map(e => [e.sequence, e.role, e.owner, e.label])) + '\n';
    d += `## 9. Local workflow\n\n1. Edit \`manifest.yaml\`.\n2. Open the simulator → **Projects → Onboard project**, upload the manifest, review validation and harness fit.\n3. Run scenarios in **Simulator**; download the refreshed artifact pack.\n4. CI: \`node tools/export-pack.js projects/<file>.yaml out/\` regenerates these documents and the draw.io file.\n`;
    return d
  }
  return {
    harnessDoc,
    architectDoc,
    developerDoc,
    harnessMermaid,
    workflowMermaid
  };
})();

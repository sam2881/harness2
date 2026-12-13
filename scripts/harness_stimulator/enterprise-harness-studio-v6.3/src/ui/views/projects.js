/* Projects list, onboarding wizard and project detail screens. */
(() => {
  const {
    $,
    D,
    H,
    S,
    builtins,
    closeModal,
    confirmBox,
    e,
    go,
    modal,
    outcomeChip,
    packButtons,
    pickFile,
    projects,
    registry,
    render,
    results,
    saveProjects,
    saveRegistry,
    setActive,
    summary,
    toast
  } = Studio;
  /* ---------- Projects ---------- */
  function projectsView(v) {
    const a = H.get(),
      ps = [...projects.values()];
    v.innerHTML = `<div class="row" style="margin-bottom:6px"><div class="grow"><h1>Projects</h1><p class="sub">Each project is a separate manifest that runs on the harness. Onboarding validates it, checks harness fit, generates test scenarios and produces an artifact pack.</p></div><button class="btn" id="restore">Restore examples</button><button class="btn primary" id="onboard">＋ Onboard project</button></div>
 ${ps.length?`<div class="grid g3">${ps.map(p=>{const d=p.data,f=Binding.fit(a,d),s=summary(d.project.id);return `<div class="card pcard"><div class="row"><h2 class="grow">${e(d.project.name)}</h2>${d.project.id===Studio.active?'<span class="chip blue">active</span>':''}</div><div class="meta">${e(d.project.id)} · ${e(d.project.owner)}${d.project.domain?' · '+e(d.project.domain):''}<br>${e(d.project.description)}</div>
  <div class="counts"><div><b>${d.agents.length}</b>agents</div><div><b>${d.tools.length}</b>tools</div><div><b>${d.capabilities.length}</b>capabilities</div><div><b>${d.workflows.length}</b>workflows</div></div>
  <div class="row" style="margin-bottom:12px">${f.ok?'<span class="chip ok">✓ fits harness</span>':`<span class="chip bad">⚠ ${f.missing.length} harness gap(s)</span>`}<span class="chip ${s.fail?'bad':'ok'}">${s.pass}/${s.total} scenarios pass</span><span class="chip">v${e(d.release.version)}</span></div>
  <div class="row"><button class="btn sm primary" data-open="${e(d.project.id)}">Open</button><button class="btn sm" data-sim="${e(d.project.id)}">▶ Simulate</button><button class="btn sm" data-zip="${e(d.project.id)}">⬇ Pack</button><span class="grow"></span><button class="btn sm danger" data-rm="${e(d.project.id)}">Remove</button></div></div>`}).join('')}</div>`:`<div class="card empty">No projects onboarded. Click <b>Onboard project</b> to add one.</div>`}`;
    $('#onboard').onclick = () => wizard();
    $('#restore').onclick = () => {
      for (const x of builtins()) {
        const d = Contract.parse(x.text);
        if (!projects.has(d.project.id)) projects.set(d.project.id, {
          text: x.text,
          data: d,
          builtin: true
        })
      }
      saveProjects();
      if (!Studio.active) setActive(projects.keys().next().value);
      render();
      toast('Example projects restored')
    };
    v.onclick = ev => {
      const b = ev.target.closest('[data-open],[data-sim],[data-rm]');
      if (!b) return;
      if (b.dataset.open) go('project', b.dataset.open);
      if (b.dataset.sim) {
        setActive(b.dataset.sim);
        go('simulator')
      }
      if (b.dataset.rm && confirmBox('Remove this project? The harness is not affected.')) {
        projects.delete(b.dataset.rm);
        registry.remove(b.dataset.rm);
        saveRegistry();
        saveProjects();
        if (Studio.active === b.dataset.rm) setActive(projects.keys().next().value || null);
        render()
      }
    }
  }

  function wizard(initial = '') {
    const W = {
      step: 1,
      text: initial,
      data: null,
      error: null
    };
    const m = modal('Onboard a project', '<div id="wz"></div>', '<button class="btn" id="wzBack">Back</button><button class="btn primary" id="wzNext">Validate →</button>', true);
    const draw = () => {
      const body = $('#wz', m),
        a = H.get();
      const steps = ['Provide manifest', 'Validate & check fit', 'Onboarded · download artifacts'];
      let h = `<div class="wizsteps">${steps.map((s,i)=>`<div class="${i+1===W.step?'on':i+1<W.step?'done':''}">${i+1}. ${s}</div>`).join('')}</div>`;
      if (W.step === 1) h += `<div class="grid g2"><div><div class="drop" id="drop">Drop a <b>.yaml</b> / <b>.json</b> manifest here, or click to choose a file</div><p class="small muted">Or start from a template, then edit it on the right:</p><div class="row">${Object.entries(D.projects).map(([k])=>`<button class="btn sm" data-tpl="${e(k)}">${e(Contract.parse(D.projects[k]).project.name)} template</button>`).join('')}<button class="btn sm" data-tpl="__blank">Blank skeleton</button></div>
   <div class="banner info small" style="margin-top:14px">A manifest declares <b>agents</b> (deployment units), <b>tools</b> (READ/DRAFT, with a synthetic example), <b>capabilities</b> (typed inputs) and <b>workflows</b> (tool, model, rule, human, system, call and end steps). Optional: <b>systems</b> and <b>nfr</b>. Test cases are generated, not written.</div></div>
   <div><label class="f">Manifest (YAML or JSON)</label><textarea class="i mono" id="wzText" style="min-height:380px">${e(W.text)}</textarea></div></div>`;
      if (W.step === 2) {
        if (W.error) h += `<div class="banner bad"><b>Validation failed.</b> ${e(W.error)}</div><p class="muted">Go back, fix the manifest and validate again.</p>`;
        else {
          const d = W.data,
            f = Binding.fit(a, d),
            res = Simulate.all(d, a),
            pass = res.filter(r => r.verdict === 'pass').length,
            fail = res.filter(r => r.verdict === 'FAIL').length,
            exists = projects.has(d.project.id);
          h += `<div class="banner ok">✓ <div><b>${e(d.project.name)}</b> (${e(d.project.id)}) is valid: ${d.agents.length} agents, ${d.tools.length} tools, ${d.capabilities.length} capabilities, ${d.workflows.length} workflows.</div></div>${exists?`<div class="banner warn">A project with id <b>${e(d.project.id)}</b> already exists. Onboarding replaces it.</div>`:''}
    <div class="grid g2"><div><h3>Harness fit</h3><table class="t"><tr><th>Role</th><th>Needed because</th><th>Provided by</th></tr>${f.rows.map(r=>`<tr><td><code>${e(r.role)}</code></td><td>${e(r.why)}</td><td>${r.ok?e(r.components.map(c=>c.name).join(', ')):'<span class="chip bad">missing</span>'}</td></tr>`).join('')}</table></div>
    <div><h3>Generated scenarios <span class="chip ${fail?'bad':'ok'}">${pass} pass</span> ${fail?`<span class="chip bad">${fail} fail</span>`:''}</h3><table class="t"><tr><th>Scenario</th><th>Expected</th><th>Result</th></tr>${res.map(r=>`<tr><td>${e(r.label)}<div class="muted small">${e(r.capability)}</div></td><td>${e(r.expected)}</td><td>${outcomeChip(r.status)} ${r.verdict==='FAIL'?'<span class="chip bad">FAIL</span>':''}</td></tr>`).join('')}</table>
    <h3>Systems of record</h3>${f.systems.map(s=>`<span class="chip ${s.declared?'':'warn'}" title="${s.declared?'':'Not declared under systems:'}">${e(s.name)}</span>`).join(' ')}</div></div>`
        }
      }
      if (W.step === 3) {
        const id = W.data.project.id;
        h += `<div class="banner ok">✓ <div><b>${e(W.data.project.name)}</b> is onboarded and set as the active project. The harness was not changed.</div></div><h3>Artifact pack</h3><p class="muted">For architects: the draw.io file (project on harness, full harness, one page per workflow) and the solution architecture document. For developers: the developer guide with API contract, Mermaid workflows, ADK mapping and generated tests.</p>${packButtons(id)}<div class="row" style="margin-top:12px"><button class="btn sm" data-preview="arch:${e(id)}">Preview architecture doc</button><button class="btn sm" data-preview="dev:${e(id)}">Preview developer guide</button></div>`
      }
      body.innerHTML = h;
      $('#wzBack', m).style.visibility = W.step === 2 ? 'visible' : 'hidden';
      $('#wzNext', m).textContent = W.step === 1 ? 'Validate →' : W.step === 2 ? (W.error ? 'Fix manifest' : 'Onboard project ✓') : 'Done';
      if (W.step === 2 && W.error) $('#wzNext', m).textContent = '← Back to manifest';
      if (W.step === 1) {
        const ta = $('#wzText', m);
        ta.oninput = () => W.text = ta.value;
        const drop = $('#drop', m);
        drop.onclick = () => pickFile('.yaml,.yml,.json', t => {
          W.text = t;
          draw()
        });
        drop.ondragover = ev => {
          ev.preventDefault();
          drop.classList.add('over')
        };
        drop.ondragleave = () => drop.classList.remove('over');
        drop.ondrop = ev => {
          ev.preventDefault();
          drop.classList.remove('over');
          const f = ev.dataTransfer.files[0];
          if (f) f.text().then(t => {
            W.text = t;
            draw()
          })
        };
        body.onclick = ev => {
          const b = ev.target.closest('[data-tpl]');
          if (!b) return;
          W.text = b.dataset.tpl === '__blank' ? BLANK : D.projects[b.dataset.tpl].replace(/^(\s*id:\s*)(MORT|INH)\s*$/m, '$1NEW1').replace(/^(\s*name:\s*).*$/m, '$1New project (from ' + Contract.parse(D.projects[b.dataset.tpl]).project.name + ' template)');
          draw()
        }
      }
    };
    $('#wzNext', m).onclick = () => {
      if (W.step === 1) {
        try {
          W.data = Contract.parse(W.text);
          const fit = Binding.fit(H.get(), W.data);
          if (!fit.ok) throw Error('Harness incompatibility: ' + fit.missing.map(x => x.role + ' — ' + x.reason).join('; '));
          W.error = null
        } catch (err) {
          W.error = err.message;
          W.data = null
        }
        W.step = 2
      } else if (W.step === 2) {
        if (W.error) {
          W.step = 1
        } else {
          const id = W.data.project.id;
          registry.remove(id);
          saveRegistry();
          projects.set(id, {
            text: W.text,
            data: W.data,
            builtin: false,
            added: new Date().toISOString()
          });
          saveProjects();
          setActive(id);
          W.step = 3;
          render()
        }
      } else {
        closeModal();
        go('project', W.data.project.id)
      }
      draw()
    };
    $('#wzBack', m).onclick = () => {
      W.step = 1;
      draw()
    };
    draw()
  }
  const BLANK = `schema_version: '3.1'
project:
  id: NEWPROJ
  name: New project
  owner: Project team
  description: What this project does, in one sentence.
  domain: Business domain
  data_classification: Confidential (synthetic data only)
release: {id: NEWPROJ-R1, version: 0.1.0, state: SIMULATION_ONLY}
agents:
- {id: main, name: Main Agent, du: DU-10, role: Describe the workload, pattern: hybrid}
tools:
- {id: lookup, name: Look up record, system: System of Record, effect: READ, example: {found: true}}
capabilities:
- id: handle
  name: Handle request
  workflow: main_flow
  inputs:
  - {id: ref, label: Reference, type: string, example: SYN-001, required: true}
workflows:
- id: main_flow
  name: Main flow
  agent: main
  entry: lookup
  steps:
  - {id: lookup, label: Look up record, type: tool, tool: lookup, save: rec, next: found}
  - {id: found, label: Record found?, type: rule, field: facts.rec.found, equals: true, on_true: approve, on_false: human}
  - {id: approve, label: Reviewer approves, type: human, next: done, on_reject: human}
  - {id: done, label: Succeeded, type: end, status: SUCCEEDED}
  - {id: human, label: Needs Human, type: end, status: NEEDS_HUMAN}
systems:
- {name: System of Record, description: Authoritative source, owner: Owning team, interface: REST (read-only)}
nfr: {availability: 99.5%, latency_p95: < 30 s, rto: 8 h, rpo: 1 h}
`;

  /* ---------- Project detail ---------- */
  function projectView(v) {
    const pr = projects.get(S.param);
    if (!pr) {
      v.innerHTML = '<div class="card empty">Project not found. <a href="#projects">Back to projects</a></div>';
      return
    }
    const d = pr.data,
      a = H.get(),
      f = Binding.fit(a, d),
      res = results(d.project.id),
      s = summary(d.project.id),
      tab = S.projTab;
    const tabs = [
      ['overview', 'Overview'],
      ['fit', 'Harness fit'],
      ['workflows', 'Workflows'],
      ['diagram', 'On the harness'],
      ['artifacts', 'Artifacts'],
      ['manifest', 'Manifest']
    ];
    v.innerHTML = `<div class="row"><a href="#projects" class="small">← Projects</a></div><div class="row" style="margin-top:6px"><div class="grow"><h1>${e(d.project.name)}</h1><div class="muted">${e(d.project.id)} · ${e(d.project.owner)} · release ${e(d.release.id)} v${e(d.release.version)}</div></div><button class="btn" id="psim">▶ Simulate</button><button class="btn primary" data-zip="${e(d.project.id)}">⬇ Artifact pack</button></div>
 <div class="tabs">${tabs.map(([k,l])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${l}</button>`).join('')}</div><div id="pt"></div>`;
    const pt = $('#pt', v);
    if (tab === 'overview') pt.innerHTML = `<div class="grid g4" style="margin-bottom:14px">${[[d.agents.length,'Agents (DUs)'],[d.tools.length,'Tools'],[d.capabilities.length,'Capabilities'],[`${s.pass}/${s.total}`,`Scenarios pass (${s.observed} observe-only${s.fail?', '+s.fail+' FAIL':''})`]].map(([k,l])=>`<div class="card"><div class="kpi">${k}</div><div class="kpi-l">${l}</div></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><h2>About</h2><p>${e(d.project.description)}</p><div class="kv"><div>Domain</div><div>${e(d.project.domain||'—')}</div><div>Data class</div><div>${e(d.project.data_classification||'—')}</div><div>Harness fit</div><div>${f.ok?'<span class="chip ok">fits</span>':`<span class="chip bad">${f.missing.length} gap(s)</span>`}</div></div>
  <h3>Capabilities</h3><table class="t"><tr><th>Capability</th><th>Inputs</th><th>Workflow</th></tr>${d.capabilities.map(c=>`<tr><td>${e(c.name)}<div class="muted small">${e(c.id)}</div></td><td>${c.inputs.map(i=>`<code>${e(i.id)}</code>:${e(i.type)}${i.required?'*':''}`).join(', ')}</td><td>${e(c.workflow)}</td></tr>`).join('')}</table></div>
  <div class="card"><h2>Agents</h2><table class="t"><tr><th>DU</th><th>Agent</th><th>Pattern</th></tr>${d.agents.map(x=>`<tr><td>${e(x.du)}</td><td>${e(x.name)}<div class="muted small">${e(x.role)}</div></td><td>${e(x.pattern)}</td></tr>`).join('')}</table>
  <h3>Systems & tools</h3><table class="t"><tr><th>System</th><th>Tools</th><th>Effect</th></tr>${f.systems.map(x=>`<tr><td>${e(x.name)}<div class="muted small">${e(x.interface||'')}</div></td><td>${e(x.tools.join(', '))||'—'}</td><td>${e([...new Set(x.tools.map(t=>d.tools.find(y=>y.id===t).effect))].join(', ')||'—')}</td></tr>`).join('')}</table>
  ${d.nfr?`<h3>Non-functional requirements</h3><div class="kv">${Object.entries(d.nfr).map(([k,x])=>`<div>${e(k.replace(/_/g,' '))}</div><div>${e(x)}</div>`).join('')}</div>`:''}</div></div>`;
    if (tab === 'fit') pt.innerHTML = `<div class="card">${f.ok?'<div class="banner ok">✓ Required roles, directed paths, contract versions and mandatory gates are compatible.</div>':`<div class="banner bad">⚠ Missing: ${f.missing.map(r=>`<code>${e(r.role)}</code> ${e(r.reason)}`).join(', ')}. Add a component that provides the role in <a href="#harness">Harness architecture → Edit</a>.</div>`}<table class="t"><tr><th>Role</th><th>Meaning</th><th>Needed because</th><th>Harness component</th><th>Controls</th></tr>${f.rows.map(r=>`<tr><td><code>${e(r.role)}</code></td><td>${e(r.label)}</td><td>${e(r.why)}</td><td>${r.ok?e(r.components.map(c=>c.name).join(', ')):'<span class="chip bad">missing</span>'}</td><td class="small muted">${e(r.components.map(c=>c.controls).join(' '))}</td></tr>`).join('')}</table></div>`;
    if (tab === 'workflows') pt.innerHTML = d.workflows.map(w => `<div class="card wf" style="margin-bottom:14px"><h2>${e(w.name)} <span class="chip">${e(w.id)}</span></h2><div class="muted small" style="margin-bottom:8px">Owner: ${e(w.agent==='workflow_engine'?'Business Process Engine':d.agents.find(x=>x.id===w.agent)?.name)}</div><div style="overflow:auto">${Diagram.workflowSvg(d,w)}</div></div>`).join('');
    if (tab === 'diagram') {
      pt.innerHTML = `<div class="card" style="padding:0;height:calc(100vh - 260px);min-height:420px"><div class="canvas" id="pcv" style="height:100%;border-radius:10px"></div></div>`;
      const L = Layout.architecture(a, d),
        dg = Diagram.mount($('#pcv'), L, {});
      dg.state({
        focus: Binding.usedNodes(a, d)
      })
    }
    if (tab === 'artifacts') pt.innerHTML = `<div class="card"><h2>Download</h2><p class="muted">Generated from the manifest and the current harness (v${e(a.version)}). Regenerated on every download, so they always match.</p>${packButtons(d.project.id)}<div class="row" style="margin-top:12px"><button class="btn sm" data-preview="arch:${e(d.project.id)}">Preview architecture doc</button><button class="btn sm" data-preview="dev:${e(d.project.id)}">Preview developer guide</button></div></div>
  <div class="card" style="margin-top:14px"><h2>Test scenarios</h2><table class="t"><tr><th>Capability</th><th>Scenario</th><th>Expected</th><th>Observed</th><th>Verdict</th></tr>${res.map(r=>`<tr><td>${e(r.capability)}</td><td>${e(r.label)}</td><td>${e(r.expected)}</td><td>${outcomeChip(r.status)}</td><td><span class="chip ${r.verdict==='pass'?'ok':r.verdict==='FAIL'?'bad':''}">${e(r.verdict)}</span></td></tr>`).join('')}</table></div>`;
    if (tab === 'manifest') pt.innerHTML = `<div class="card"><div class="row" style="margin-bottom:10px"><span class="grow muted">Edit and re-onboard to change this project. The harness is not affected.</span><button class="btn" id="reon">Edit & re-onboard</button><button class="btn" data-dl="${e(d.project.id)}" data-i="4">⬇ Manifest</button></div><pre class="code" style="max-height:65vh">${e(pr.text)}</pre></div>`;
    v.onclick = ev => {
      const t = ev.target.closest('[data-tab],#psim,#reon');
      if (!t) return;
      if (t.dataset.tab) {
        S.projTab = t.dataset.tab;
        render()
      }
      if (t.id === 'psim') {
        setActive(d.project.id);
        go('simulator')
      }
      if (t.id === 'reon') wizard(pr.text)
    }
  }

  Object.assign(Studio, {
    wizard
  });
  Object.assign(Studio.views, {
    projects: projectsView,
    project: projectView
  });
})();

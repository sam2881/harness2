/* Overview screen. */
(() => {
  const {
    H,
    e,
    go,
    projects,
    summary
  } = Studio;
  /* ---------- Overview ---------- */
  function overview(v) {
    const a = H.get(),
      gaps = Harness.gaps(a),
      ps = [...projects.values()],
      caps = ps.reduce((n, p) => n + p.data.capabilities.length, 0);
    v.innerHTML = `<div class="hero"><h1>Design the harness once. Onboard projects onto it. Hand over real artifacts.</h1><p>The <b>harness</b> is the shared, governed platform every agentic workload runs on: intake, routing, policy, screening, approvals, state and evidence. <b>Projects</b> such as Loan Document Services or Estate Document Services are separate manifests that plug into it through two extension points, so a project never changes the harness and a harness change is checked against every project.</p><div class="row"><button class="btn primary" data-nav2="harness">Explore the harness</button><button class="btn" data-nav2="onboard" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)">Onboard a project</button></div></div>
 <div class="steps">${[['1','Shape the harness','View the layered reference architecture. Switch to Edit to add, change or remove components, layers and connections. Changes are versioned against the reference.','harness','Open harness'],['2','Onboard a project','Upload a YAML manifest (or start from a template). It is validated, checked against the harness, and its test scenarios are generated automatically.','onboard','Onboard project'],['3','Simulate and hand over','Step through requests on the live diagram, approve or reject gates, then download draw.io and Markdown packs for architects and developers.','simulator','Open simulator']].map(([n,t,d,go,l])=>`<div class="card step"><div class="n">${n}</div><h2>${t}</h2><p>${d}</p><button class="btn" data-nav2="${go}">${l} →</button></div>`).join('')}</div>
 <div class="grid g4" style="margin-bottom:16px">${[[a.layers.length,'Harness layers'],[a.components.length,'Harness components'],[ps.length,'Projects onboarded'],[caps,'Business capabilities']].map(([k,l])=>`<div class="card"><div class="kpi">${k}</div><div class="kpi-l">${l}</div></div>`).join('')}</div>
 <div class="grid g2"><div class="card"><h2>Harness health</h2>${gaps.length?`<div class="banner bad">⚠ Missing roles: ${gaps.map(g=>'<code>'+e(g)+'</code>').join(', ')}. Projects that need them cannot be simulated end to end.</div>`:`<div class="banner ok">✓ All ${Harness.REQUIRED.length} required roles are provided by the current architecture.</div>`}<p class="muted small">Roles are the stable contract between the harness and projects. You can rename, split or move components freely as long as each role is still provided by some component.</p></div>
 <div class="card"><h2>Projects</h2>${ps.length?`<table class="t"><tr><th>Project</th><th>Harness fit</th><th>Scenarios</th></tr>${ps.map(p=>{const f=Binding.fit(a,p.data),s=summary(p.data.project.id);return `<tr><td><a href="#project/${e(p.data.project.id)}">${e(p.data.project.name)}</a></td><td>${f.ok?'<span class="chip ok">fits</span>':`<span class="chip bad">${f.missing.length} gap(s)</span>`}</td><td><span class="chip ${s.fail?'bad':'ok'}">${s.pass} pass</span> ${s.fail?`<span class="chip bad">${s.fail} fail</span>`:''} <span class="chip">${s.observed} observed</span></td></tr>`}).join('')}</table>`:'<div class="empty">No projects yet.</div>'}</div></div>`;
    v.onclick = ev => {
      const b = ev.target.closest('[data-nav2]');
      if (!b) return;
      if (b.dataset.nav2 === 'onboard') {
        go('projects');
        setTimeout(Studio.wizard, 0)
      } else go(b.dataset.nav2)
    }
  }

  Object.assign(Studio.views, {
    overview: overview
  });
})();

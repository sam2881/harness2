/* Governance & controls screen. */
(() => {
  const {
    $,
    H,
    P,
    download,
    e,
    outcomeChip
  } = Studio;

  function governanceView(v) {
    const p = P(),
      a = H.get(),
      fit = p ? Binding.fit(a, p) : null,
      res = p ? Simulate.all(p, a) : [],
      controlled = res.filter(x => x.scenario.startsWith('control/') || x.scenario.startsWith('recovery/'));
    v.innerHTML = `<h1>Governance & controls</h1><p class="sub">Synthetic checks only — no live identity, security service, model or production approval. Mandatory controls are inherited from the common harness.</p><div class="grid g3"><div class="card"><h2>${ControlEngine.definitions.length} evaluators</h2>Common control catalogue</div><div class="card"><h2>${controlled.filter(x=>x.verdict==='pass').length} / ${controlled.length}</h2>Asserted control scenarios passed</div><div class="card"><h2>${fit?.ok?'Compatible':fit?'Blocked':'No project'}</h2>Architecture fit</div></div><div class="card" style="margin-top:14px"><h2>Compatibility issues</h2>${fit?.missing.length?fit.missing.map(x=>`<p>${e(x.role)} — ${e(x.reason)}</p>`).join(''):'<p>No detected issues for the selected project.</p>'}</div><div class="card" style="margin-top:14px"><h2>Control catalogue</h2><table class="t"><tr><th>Control</th><th>Role / enforcement point</th><th>Scope</th></tr>${ControlEngine.definitions.map(c=>`<tr><td>${e(c.title)}</td><td>${e(c.component)}</td><td>${e(c.purpose)}</td></tr>`).join('')}</table></div><div class="card" style="margin-top:14px"><h2>Independent scenario assertions · ${e(p?.project.name||'—')}</h2><p class="small muted">Batch uses isolated synthetic releases. Unreached branches are not counted as passes.</p><table class="t"><tr><th>Scenario</th><th>Capability</th><th>Expected</th><th>Actual</th><th>Verdict</th></tr>${controlled.map(x=>`<tr><td>${e(x.label)}</td><td>${e(x.capability)}</td><td>${e(x.expected)}</td><td>${outcomeChip(x.status)}</td><td>${e(x.verdict)}</td></tr>`).join('')}</table><button class="btn" id="controlExport">Export evidence JSON</button></div>`;
    $('#controlExport', v).onclick = () => download('synthetic-governance-evidence.json', JSON.stringify({
      project: p?.project.id,
      architecture: a.version,
      fit,
      results: controlled
    }, null, 2), 'application/json')
  }

  Object.assign(Studio.views, {
    governance: governanceView
  });
})();

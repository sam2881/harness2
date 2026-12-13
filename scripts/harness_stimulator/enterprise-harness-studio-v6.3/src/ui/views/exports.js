/* Artifacts & exports screen. */
(() => {
  const {
    H,
    e,
    packButtons,
    projects
  } = Studio;
  /* ---------- Exports ---------- */
  function exportsView(v) {
    const a = H.get();
    v.innerHTML = `<h1>Artifacts & exports</h1><p class="sub">Everything is generated from the current harness model and the project manifests, so diagrams and documents never drift from what you simulate. draw.io files open in diagrams.net, draw.io Desktop and the Confluence/Jira draw.io apps; Markdown renders Mermaid diagrams in GitHub, GitLab, Azure DevOps and Confluence.</p>
 <div class="card" style="margin-bottom:14px"><h2>Harness (platform team)</h2><p class="muted">Layered architecture with every component's purpose, controls, roles and example interfaces, plus changes against the reference.</p><div class="row"><button class="btn" data-hdl="harnessDrawio">⬇ Architecture .drawio</button><button class="btn" data-hdl="harnessMd">⬇ Reference .md</button><button class="btn" data-hdl="harnessJson">⬇ Model .json</button><button class="btn primary" data-hdl="harnessZip">⬇ Harness pack .zip</button><button class="btn sm" data-preview="harness:">Preview</button></div></div>
 ${[...projects.values()].map(p=>`<div class="card" style="margin-bottom:14px"><div class="row"><h2 class="grow">${e(p.data.project.name)}</h2><span class="chip">${e(p.data.project.id)}</span></div>${packButtons(p.data.project.id,true)}<div class="row" style="margin-top:8px"><button class="btn sm ghost" data-preview="arch:${e(p.data.project.id)}">Preview architecture doc</button><button class="btn sm ghost" data-preview="dev:${e(p.data.project.id)}">Preview developer guide</button></div></div>`).join('')}`
  }

  Object.assign(Studio.views, {
    exports: exportsView
  });
})();

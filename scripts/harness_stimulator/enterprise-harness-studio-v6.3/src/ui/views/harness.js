/* Harness architecture viewer and editor (canvas, inspector panels, edit actions). */
(() => {
  const {
    $,
    D,
    H,
    LENSES,
    P,
    S,
    bindViews,
    comp,
    download,
    e,
    graphFor,
    guard,
    kindLabel,
    projects,
    render,
    toast,
    viewNote,
    viewSelectors
  } = Studio;
  let HD = null; // current harness diagram api (for SVG/PNG export)
  function harnessView(v) {
    const a = H.get(),
      lens = S.lens || 'logical',
      p = S.overlay ? P() : null,
      L = graphFor(a, p),
      gaps = Harness.gaps(a),
      spec = ViewControls.specs(a, L, P(), S.plane, lens);
    v.innerHTML = `<div class="toolbar"><span class="title">Harness</span><div class="seg"><button data-mode="view" class="${S.edit?'':'on'}">View</button><button data-mode="edit" class="${S.edit?'on':''}">Edit</button></div>
  ${viewSelectors(a)}
  <span class="grow"></span><label class="small row" style="gap:5px" title="Overlay the active project's agents and systems"><input type="checkbox" id="ov" ${S.overlay?'checked':''}> Project overlay</label>
  <input class="i" id="find" placeholder="Find…" style="width:120px;padding:5px 8px">
  <details class="menu"><summary class="btn sm primary">⬇ Export ▾</summary><div class="items"><button data-hdl="harnessDrawio">draw.io diagram<small>Editable, all views as pages, shape metadata</small></button><button data-hdl="harnessMd">Architecture reference (.md)<small>Planes, components, controls, roles, changes</small></button><button id="xsvg">This view as SVG<small>Vector image of the current lens</small></button><button id="xpng">This view as PNG<small>High-resolution image</small></button><button data-hdl="harnessJson">Harness model (.json)<small>Re-import later or keep alternatives</small></button><button data-hdl="harnessZip">Everything (.zip)</button></div></details></div>
  ${S.edit?`<div class="toolbar" style="background:#F7F9FC"><span class="small muted" style="font-weight:700">EDIT</span><button class="btn sm" data-act="addc">＋ Component</button><button class="btn sm ${S.connect?'primary':''}" data-act="conn">${S.connect?'Click source, then target… (Esc)':'＋ Connection'}</button><button class="btn sm" data-act="addl">＋ Layer</button><button class="btn sm" data-act="undo" ${H.canUndo()?'':'disabled'}>↶ Undo</button><button class="btn sm" data-act="redo" ${H.canRedo()?'':'disabled'}>↷ Redo</button><button class="btn sm danger" data-act="reset">Reset to reference</button><button class="btn sm" data-act="import">Import JSON</button><span class="small muted">Tip: select a layer band to rename it, change its row (side-by-side) or zone. Delete removes the selection.</span></div>`:''}
  <div class="view-note">${viewNote(a,spec,P())}</div><div class="workspace"><div class="canvas" id="cv"></div><div class="side" id="side"></div></div>`;
    if (S.sel?.type === 'node' && !L.nodes[S.sel.id] || S.sel?.type === 'edge' && !L.edges.some(x => x.id === S.sel.id) || S.sel?.type === 'layer' && !L.bands.some(x => x.id === S.sel.id)) S.sel = null;
    const focus = spec.focus;
    const dg = HD = Diagram.mount($('#cv', v), L, {
      onSelect: sel => onSelect(sel),
      heading: lens === 'logical' ? 'Target logical architecture' : lens === 'physical' ? '' : LENSES.find(x => x[0] === lens)[1] + ' view'
    });
    const paint = () => dg.state({
      ...spec,
      focus,
      selected: S.sel?.type === 'node' ? S.sel.id : null,
      edge: S.sel?.type === 'edge' ? S.sel.id : null,
      source: S.connect?.from
    });
    paint();
    if (spec.scope?.size) dg.fitNodes([...spec.scope]);

    function onSelect(sel) {
      if (S.connect && sel?.type === 'node') {
        if (!comp(sel.id)) return toast('Project items are bound automatically; connect harness components only', true);
        if (!S.connect.from) {
          S.connect.from = sel.id;
          paint();
          return toast('Now click the target component')
        }
        const from = S.connect.from;
        S.connect = null;
        guard(() => {
          const id = H.addConnection(from, sel.id, '');
          S.sel = {
            type: 'edge',
            id
          };
          render()
        });
        return
      }
      if (sel?.type === 'layer' && lens === 'physical') sel = null;
      S.sel = sel;
      S.itab = 'overview';
      paint();
      side()
    }

    function side() {
      $('#side', v).innerHTML = S.sel?.type === 'node' ? nodePanel(S.sel.id, L) : S.sel?.type === 'edge' ? edgePanel(S.sel.id) : S.sel?.type === 'layer' ? layerPanel(S.sel.id) : harnessPanel(gaps)
    }
    S.sideRefresh = side;
    side();
    v.querySelectorAll('.toolbar').forEach(tb => tb.onclick = ev => {
      const m = ev.target.closest('[data-mode]');
      if (m) {
        S.edit = m.dataset.mode === 'edit';
        S.connect = null;
        return render()
      }
      const ln = ev.target.closest('[data-lens]');
      if (ln) {
        S.lens = ln.dataset.lens;
        S.sel = null;
        return render()
      }
      if (ev.target.closest('#xsvg')) return download(`harness-v${a.version}-${lens}.svg`, dg.svgText(), 'image/svg+xml');
      if (ev.target.closest('#xpng')) return dg.png().then(b => {
        const u = URL.createObjectURL(b),
          x = document.createElement('a');
        x.href = u;
        x.download = `harness-v${a.version}-${lens}.png`;
        document.body.append(x);
        x.click();
        setTimeout(() => {
          URL.revokeObjectURL(u);
          x.remove()
        }, 500)
      }).catch(err => toast(err.message, true));
      const b = ev.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'addc') guard(() => {
        const layer = S.sel?.type === 'layer' ? S.sel.id : S.sel?.type === 'node' && comp(S.sel.id) ? comp(S.sel.id).layer : a.layers.find(l => l.id === 'shared')?.id || a.layers[0].id;
        const id = H.addComponent({
          layer
        });
        S.sel = {
          type: 'node',
          id
        };
        S.lens = 'logical';
        S.plane = 'all';
        render();
        toast('Component added. Edit its details on the right.')
      });
      if (act === 'conn') {
        S.connect = S.connect ? null : {
          from: null
        };
        render();
        if (S.connect) toast('Click the source component')
      }
      if (act === 'addl') guard(() => {
        const id = H.addLayer('New layer');
        S.sel = {
          type: 'layer',
          id
        };
        S.lens = 'logical';
        render()
      });
      if (act === 'undo') H.undo();
      if (act === 'redo') H.redo();
      if (act === 'reset' && confirmBox('Reset the harness to the reference architecture? Your edits are discarded (you can still Undo).')) H.reset();
      if (act === 'import') pickFile('.json', text => guard(() => {
        H.replace(JSON.parse(text));
        toast('Architecture imported')
      }))
    });
    bindViews(v);
    $('#ov', v).onchange = ev => {
      S.overlay = ev.target.checked;
      render()
    };
    $('#find', v).oninput = ev => {
      const q = ev.target.value.toLowerCase();
      if (!q) return;
      const hit = Object.values(L.nodes).find(n => n.name.toLowerCase().includes(q) || (n.sub || '').toLowerCase().includes(q));
      if (hit) {
        S.sel = {
          type: 'node',
          id: hit.id
        };
        paint();
        dg.center(hit.id, 900);
        side()
      }
    };
    document.onkeydown = ev => {
      if (ev.key === 'Escape' && S.connect) {
        S.connect = null;
        render()
      }
      if (ev.key === 'Delete' && S.edit && S.sel && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        if (S.sel.type === 'node' && comp(S.sel.id)) guard(() => {
          H.removeComponent(S.sel.id);
          S.sel = null;
          render()
        });
        else if (S.sel.type === 'edge') guard(() => {
          H.removeConnection(S.sel.id);
          S.sel = null;
          render()
        })
      }
    };
    $('#side', v).onchange = ev => sideChange(ev);
    $('#side', v).onclick = ev => sideClick(ev);
  }

  function confirmBox(msg) {
    return window.confirm(msg)
  }

  function pickFile(accept, cb) {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = accept;
    i.onchange = () => {
      const f = i.files[0];
      if (!f) return;
      if (f.size > 1_000_000) return toast('File too large (max 1 MB)', true);
      f.text().then(cb)
    };
    i.click()
  }

  function harnessPanel(gaps) {
    const a = H.get(),
      diff = Harness.diff(Harness.normalize(D.architecture), a),
      counts = Harness.KINDS.map(k => [k, a.components.filter(c => c.kind === k).length]).filter(x => x[1]);
    return `<h2>${e(a.name)} <span class="chip blue">v${e(a.version)}</span></h2>${S.edit?`<label class="f">Name</label><input class="i" data-meta="name" value="${e(a.name)}"><label class="f">Version</label><input class="i" data-meta="version" value="${e(a.version)}"><label class="f">Description</label><textarea class="i" data-meta="description">${e(a.description)}</textarea>`:`<p class="muted">${e(a.description)}</p>`}
 ${gaps.length?`<div class="banner bad">⚠ Missing roles: ${gaps.map(g=>`<code>${e(g)}</code>`).join(', ')}</div>`:`<div class="banner ok">✓ All ${Harness.REQUIRED.length} required roles provided</div>`}${Harness.lensIssues(a).length?`<div class="banner warn">⚠ View definitions reference missing items: ${Harness.lensIssues(a).map(x=>e(x)).join('; ')}. Update <code>lenses</code> in the architecture JSON.</div>`:''}
 <div class="grid g3" style="gap:8px;margin:10px 0">${[[a.zones.length,'zones'],[a.layers.length,'planes'],[a.components.length,'components'],[a.connections.length,'connections'],[Object.keys(a.roles).length,'roles'],[new Set(a.components.map(c=>c.deployment).filter(Boolean)).size,'deploy targets']].map(([n,l])=>`<div class="card" style="padding:8px 10px"><div style="font-size:18px;font-weight:750">${n}</div><div class="muted small">${l}</div></div>`).join('')}</div>
 <div class="sect"><h3 style="margin-top:0">How to read this</h3><p class="small muted" style="line-height:1.55">Framed <b>zones</b> group the <b>planes</b>; numbered cards are the 9-stage request pipeline. Blue lines are the request path, red dashed lines are control and approval, grey lines are data, purple dotted lines are the build-time lifecycle. Hover a card to trace its connections, click for full detail, use the <b>Plane</b> and <b>View</b> selectors above for focused views, and the legend checkboxes to hide line types.</p></div>
 <div class="sect"><h3 style="margin-top:0">Planes</h3>${a.layers.slice().sort((x,y)=>x.row-y.row).map(l=>`<div class="row" style="justify-content:space-between;padding:3px 0"><a href="javascript:void 0" data-sel-layer="${e(l.id)}">${e(l.name)}</a><span class="muted small">row ${l.row} · ${a.components.filter(c=>c.layer===l.id).length}</span></div>`).join('')}</div>
 <div class="sect"><h3 style="margin-top:0">Component types</h3>${counts.map(([k,n])=>`<span class="chip" style="margin:2px">${e(kindLabel(k))} · ${n}</span>`).join('')}</div>
 <div class="sect"><h3 style="margin-top:0">Changes vs reference (${diff.length})</h3>${diff.length?`<table class="t">${diff.slice(0,40).map(d=>`<tr><td><span class="chip ${d.type==='added'?'ok':d.type==='removed'?'bad':'warn'}">${d.type}</span></td><td>${e(d.what)}</td><td>${e(d.name)}${d.fields?`<div class="muted small">${e(d.fields.join(', '))}</div>`:''}</td></tr>`).join('')}</table>`:'<p class="muted small">None. This is the reference architecture.</p>'}</div>`
  }
  const ITABS = [
    ['overview', 'Overview'],
    ['interface', 'Interface'],
    ['controls', 'Controls'],
    ['links', 'Connections'],
    ['projects', 'Projects']
  ];

  function nodePanel(id, L) {
    const c = comp(id),
      n = L.nodes[id];
    if (!n) return harnessPanel(Harness.gaps(H.get()));
    if (!c) {
      const r = n.ref,
        p = P();
      return `<div class="cat">${e(n.category)}</div><h2>${e(n.name)}</h2><p class="muted">${e(r.role||r.description||'')}</p><div class="kv">${n.kind==='project-agent'?`<div>Deployment unit</div><div>${e(r.du)}</div><div>Pattern</div><div>${e(r.pattern)}</div><div>Workflows</div><div>${e(p.workflows.filter(w=>w.agent===r.id).map(w=>w.name).join(', '))}</div><div>Tools used</div><div>${e([...new Set(p.workflows.filter(w=>w.agent===r.id).flatMap(w=>w.steps.filter(s=>s.tool).map(s=>s.tool)))].join(', ')||'—')}</div>`:`<div>Owner</div><div>${e(r.owner||'—')}</div><div>Interface</div><div>${e(r.interface||'—')}</div><div>Tools</div><div>${e(r.tools.join(', '))}</div><div>Effects</div><div>${e([...new Set(r.tools.map(t=>p.tools.find(x=>x.id===t)?.effect))].join(', ')||'—')}</div>`}</div><div class="banner info small">This item belongs to the <b>${e(p.project.name)}</b> manifest, not the harness. Change it by editing the manifest and re-onboarding.</div><button class="btn" onclick="location.hash='project/${e(p.project.id)}'">Open project →</button>`
    }
    const a = H.get(),
      conns = a.connections.filter(x => x.from === id || x.to === id),
      name = x => comp(x)?.name || x,
      usedBy = [...projects.values()].filter(p => Binding.usedNodes(a, p.data).has(id)),
      layer = a.layers.find(l => l.id === c.layer);
    if (!S.edit) {
      const t = S.itab || 'overview';
      let body = '';
      if (t === 'overview') body = `<p>${e(c.description)}</p>${c.tagline?`<p class="muted small">${e(c.tagline)}</p>`:''}<div class="kv"><div>Plane</div><div>${e(layer?.name)}</div><div>Type</div><div>${e(kindLabel(c.kind))}</div>${c.technology?`<div>Technology</div><div>${e(c.technology)}</div>`:''}${c.deployment?`<div>Deployed on</div><div>${e(c.deployment)}</div>`:''}${c.step?`<div>Pipeline step</div><div>${c.step} of 9</div>`:''}${c.artifact?`<div>Artifact</div><div><code>${e(c.artifact)}</code></div>`:''}</div><h3>Provides roles</h3>${c.provides.length?c.provides.map(r=>`<span class="chip blue" title="${e(a.roles[r]||'')}">${e(r)} · ${e(a.roles[r]||'')}</span>`).join(' '):'<span class="muted small">None (supporting component)</span>'}`;
      if (t === 'interface') body = Object.keys(c.interface.input || {}).length || Object.keys(c.interface.output || {}).length ? `<h3>Example input</h3><div class="copyable"><pre class="code">${e(JSON.stringify(c.interface.input,null,2))}</pre></div><h3>Example output</h3><div class="copyable"><pre class="code">${e(JSON.stringify(c.interface.output,null,2))}</pre></div><p class="small muted">Illustrative synthetic payloads.</p>` : '<p class="muted">No interface example recorded.</p>';
      if (t === 'controls') body = `${c.checks.length?`<h3>Inline checks</h3><ul class="checks">${c.checks.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:''}${c.controls?`<h3>Controls</h3><p>${e(c.controls)}</p>`:''}${c.responsibilities?`<h3>Responsibilities</h3><p class="muted">${e(c.responsibilities)}</p>`:''}` || '<p class="muted">No controls recorded.</p>';
      if (t === 'links') body = ['in', 'out'].map(dir => {
        const xs = conns.filter(x => dir === 'out' ? x.from === id : x.to === id);
        return `<h3>${dir==='out'?'Outgoing':'Incoming'} (${xs.length})</h3>${xs.map(x=>{const o=dir==='out'?x.to:x.from,t=Theme.edges[x.type];return `<div class="row small" style="padding:3px 0"><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" stroke="${t.color}" stroke-width="2" ${t.dash?`stroke-dasharray="${t.dash}"`:''}/></svg><a href="javascript:void 0" data-goto="${e(o)}">${e(name(o))}</a><span class="muted">${e(x.label)}</span></div>`}).join('')||'<span class="muted small">None</span>'}`
      }).join('');
      if (t === 'projects') body = usedBy.length ? `<table class="t"><tr><th>Project</th><th>Needs it for</th></tr>${usedBy.map(p=>{const need=Binding.requiredRoles(p.data);return `<tr><td>${e(p.data.project.name)}</td><td>${e(c.provides.filter(r=>need.has(r)).map(r=>need.get(r)).join('; ')||'—')}</td></tr>`}).join('')}</table>` : '<p class="muted">No onboarded project depends on this component.</p>';
      return `<div class="cat">${e(c.category||kindLabel(c.kind).toUpperCase())}</div><h2>${c.step?`<span class="chip blue">${c.step}</span>`:''}${e(c.name)}</h2><div class="itabs">${ITABS.map(([k,l])=>`<button data-itab="${k}" class="${k===t?'on':''}">${l}</button>`).join('')}</div>${body}`
    }
    const roleSet = new Set([...Object.keys(a.roles || {}), ...c.provides]);
    return `<h2>Edit component</h2><div class="muted small">id <code>${e(c.id)}</code></div>
  <label class="f">Name</label><input class="i" data-f="name" value="${e(c.name)}">
  <label class="f">Tagline (shown on the card)</label><input class="i" data-f="tagline" value="${e(c.tagline)}">
  <div class="grid g2" style="gap:8px"><div><label class="f">Plane</label><select class="i" data-f="layer">${a.layers.map(l=>`<option value="${e(l.id)}" ${l.id===c.layer?'selected':''}>${e(l.name)}</option>`).join('')}</select></div><div><label class="f">Type</label><select class="i" data-f="kind">${Harness.KINDS.map(k=>`<option value="${k}" ${k===c.kind?'selected':''}>${e(kindLabel(k))}</option>`).join('')}</select></div>
  <div><label class="f">Category label</label><input class="i" data-f="category" value="${e(c.category)}" placeholder="e.g. GUARDRAILS"></div><div><label class="f">Technology</label><input class="i" data-f="technology" value="${e(c.technology)}"></div>
  <div><label class="f">Deployed on</label><input class="i" data-f="deployment" value="${e(c.deployment)}" placeholder="e.g. Cloud Run · harness-runtime"></div><div><label class="f">Pipeline step #</label><input class="i" data-f="step" type="number" min="0" max="20" value="${c.step??''}"></div></div>
  <label class="f">Purpose</label><textarea class="i" data-f="description">${e(c.description)}</textarea>
  <label class="f">Inline checks (one per line, shown on the card)</label><textarea class="i" data-f="checks">${e(c.checks.join('\n'))}</textarea>
  <label class="f">Responsibilities</label><textarea class="i" data-f="responsibilities">${e(c.responsibilities)}</textarea>
  <label class="f">Controls</label><textarea class="i" data-f="controls">${e(c.controls)}</textarea>
  <label class="f">Artifact / contract</label><input class="i" data-f="artifact" value="${e(c.artifact)}">
  <label class="f">Provides roles <span class="muted">(what projects and the simulator rely on)</span></label><div>${[...roleSet].map(r=>`<label class="small" style="display:inline-flex;gap:4px;margin:2px 10px 2px 0" title="${e(a.roles[r]||'')}"><input type="checkbox" data-role="${e(r)}" ${c.provides.includes(r)?'checked':''}>${e(r)}</label>`).join('')}</div>
  <label class="f">Example input (JSON)</label><textarea class="i mono" data-json="input">${e(JSON.stringify(c.interface.input||{},null,1))}</textarea>
  <label class="f">Example output (JSON)</label><textarea class="i mono" data-json="output">${e(JSON.stringify(c.interface.output||{},null,1))}</textarea>
  <div class="sect"><h3 style="margin-top:0">Connections</h3>${conns.map(x=>`<div class="row small" style="justify-content:space-between"><span>${x.from===id?'→ '+e(name(x.to)):'← '+e(name(x.from))} <span class="muted">${e(x.type)} ${e(x.label)}</span></span><button class="btn sm ghost" data-delconn="${e(x.id)}">✕</button></div>`).join('')||'<span class="muted small">None</span>'}
  <div class="row" style="margin-top:8px"><select class="i" id="connTo" style="flex:1"><option value="">Connect to…</option>${a.components.filter(x=>x.id!==id).map(x=>`<option value="${e(x.id)}">${e(x.name)}</option>`).join('')}</select></div><div class="row" style="margin-top:6px"><select class="i" id="connType" style="width:120px">${Harness.EDGE_TYPES.map(t=>`<option>${t}</option>`).join('')}</select><input class="i" id="connLabel" placeholder="label" style="flex:1"><button class="btn sm" data-addconn>Add</button></div></div>
  <div class="sect row"><button class="btn sm" data-move="-1">← Move left</button><button class="btn sm" data-move="1">Move right →</button><span class="grow"></span><button class="btn sm danger" data-delcomp>Delete component</button></div>
  ${usedBy.length?`<p class="small muted">Used by ${e(usedBy.map(p=>p.data.project.name).join(', '))}. Removing a role it provides will show a gap for those projects.</p>`:''}`
  }

  function edgePanel(id) {
    const a = H.get(),
      x = a.connections.find(c => c.id === id);
    if (!x) return harnessPanel([]);
    const n = k => comp(k)?.name || k,
      t = Theme.edges[x.type] || Theme.edges.data;
    return `<h2>Connection</h2><div class="kv"><div>From</div><div><a href="javascript:void 0" data-goto="${e(x.from)}">${e(n(x.from))}</a></div><div>To</div><div><a href="javascript:void 0" data-goto="${e(x.to)}">${e(n(x.to))}</a></div><div>Type</div><div><svg width="26" height="8"><line x1="0" y1="4" x2="26" y2="4" stroke="${t.color}" stroke-width="2" ${t.dash?`stroke-dasharray="${t.dash}"`:''}/></svg> ${e(t.label)}</div></div>${S.edit?`<label class="f">Type</label><select class="i" data-edge-type="${e(x.id)}">${Harness.EDGE_TYPES.map(k=>`<option value="${k}" ${k===x.type?'selected':''}>${e(Theme.edges[k].label)}</option>`).join('')}</select><label class="f">Label</label><input class="i" data-edge-label="${e(x.id)}" value="${e(x.label)}"><div class="sect"><button class="btn sm danger" data-delconn="${e(x.id)}">Delete connection</button></div>`:`<p class="muted">${e(x.label||'No label')}</p>`}`
  }

  function layerPanel(id) {
    const a = H.get(),
      l = a.layers.find(x => x.id === id);
    if (!l) return harnessPanel([]);
    const cs = a.components.filter(c => c.layer === id),
      z = a.zones.find(z => z.layers.includes(id));
    return `<h2>Plane</h2>${S.edit?`<label class="f">Name</label><input class="i" data-layer-f="name" value="${e(l.name)}"><label class="f">Tag line</label><input class="i" data-layer-f="tag" value="${e(l.tag)}"><label class="f">Description</label><textarea class="i" data-layer-f="description">${e(l.description)}</textarea>
  <div class="grid g3" style="gap:8px"><div><label class="f">Row</label><input class="i" type="number" min="1" max="40" data-layer-f="row" value="${l.row}"></div><div><label class="f">Colour</label><select class="i" data-layer-f="color">${Harness.COLORS.map(c=>`<option ${c===l.color?'selected':''}>${c}</option>`).join('')}</select></div><div><label class="f">Zone</label><select class="i" data-layer-f="zone"><option value="">(none)</option>${a.zones.map(x=>`<option value="${e(x.id)}" ${x===z?'selected':''}>${e(x.name)}</option>`).join('')}</select></div></div>
  <p class="small muted">Planes with the same row number sit side by side.</p><div class="sect row"><button class="btn sm" data-lmove="-1">↑ Row up</button><button class="btn sm" data-lmove="1">↓ Row down</button><span class="grow"></span><button class="btn sm danger" data-dellayer ${cs.length?'disabled title="Move or delete its components first"':''}>Delete plane</button></div>`:`<h3>${e(l.name)}</h3><div class="cat">${e(l.tag)}</div><p class="muted">${e(l.description)}</p><div class="kv"><div>Zone</div><div>${e(z?.name||'—')}</div><div>Row</div><div>${l.row}</div></div>`}<h3>Components (${cs.length})</h3>${cs.map(c=>`<div class="small" style="padding:2px 0">• <a href="javascript:void 0" data-goto="${e(c.id)}">${e(c.name)}</a></div>`).join('')}`
  }

  function sideChange(ev) {
    const t = ev.target,
      a = H.get();
    if (t.dataset.meta) return guard(() => H.setMeta({
      [t.dataset.meta]: t.value
    }));
    if (t.dataset.edgeLabel) return guard(() => H.updateConnection(t.dataset.edgeLabel, {
      label: t.value
    }));
    if (t.dataset.edgeType) return guard(() => H.updateConnection(t.dataset.edgeType, {
      type: t.value
    }));
    if (t.dataset.layerF) return guard(() => H.updateLayer(S.sel.id, {
      [t.dataset.layerF]: t.value
    }));
    if (S.sel?.type !== 'node') return;
    const c = comp(S.sel.id);
    if (!c) return;
    if (t.dataset.f) {
      const v = t.dataset.f === 'checks' ? t.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6) : t.dataset.f === 'step' ? (t.value === '' ? null : Math.max(0, parseInt(t.value, 10) || 0) || null) : t.value;
      return guard(() => H.updateComponent(c.id, {
        ...c,
        [t.dataset.f]: v,
        ...(t.dataset.f === 'deployment' ? {
          deployment_spec: {
            ...(c.deployment_spec || {}),
            target: v
          }
        } : {})
      }))
    }
    if (t.dataset.role) {
      const provides = t.checked ? [...c.provides, t.dataset.role] : c.provides.filter(r => r !== t.dataset.role);
      if (!t.checked && !a.components.some(x => x.id !== c.id && x.provides.includes(t.dataset.role))) toast(`No other component provides "${t.dataset.role}" now — projects will show a gap`, true);
      return guard(() => H.updateComponent(c.id, {
        ...c,
        provides
      }))
    }
    if (t.dataset.json) {
      let v;
      try {
        v = JSON.parse(t.value || '{}')
      } catch {
        return toast('Invalid JSON; not saved', true)
      }
      return guard(() => H.updateComponent(c.id, {
        ...c,
        interface: {
          ...c.interface, [t.dataset.json]: v
        }
      }))
    }
  }

  function sideClick(ev) {
    const t = ev.target.closest('button,a');
    if (!t) return;
    if (t.dataset.itab) {
      S.itab = t.dataset.itab;
      return S.sideRefresh?.()
    }
    if (t.dataset.goto) {
      S.sel = {
        type: 'node',
        id: t.dataset.goto
      };
      S.itab = 'overview';
      return render()
    }
    if (t.dataset.selLayer) {
      S.sel = {
        type: 'layer',
        id: t.dataset.selLayer
      };
      S.lens = 'logical';
      return render()
    }
    if (t.dataset.delconn) return guard(() => {
      H.removeConnection(t.dataset.delconn);
      if (S.sel?.type === 'edge') S.sel = null;
      render()
    });
    if (t.hasAttribute('data-addconn')) {
      const to = $('#connTo').value;
      if (!to) return toast('Choose a target component', true);
      return guard(() => H.addConnection(S.sel.id, to, $('#connLabel').value, $('#connType').value))
    }
    if (t.dataset.move) return guard(() => H.moveComponent(S.sel.id, +t.dataset.move));
    if (t.hasAttribute('data-delcomp') && confirmBox('Delete this component and its connections? Affected project requirements: ' + [...projects.values()].filter(p => comp(S.sel.id)?.provides.some(r => Binding.requiredRoles(p.data).has(r))).map(p => p.data.project.name).join(', '))) return guard(() => {
      H.removeComponent(S.sel.id);
      S.sel = null;
      render()
    });
    if (t.dataset.lmove) return guard(() => H.moveLayer(S.sel.id, +t.dataset.lmove));
    if (t.hasAttribute('data-dellayer')) return guard(() => {
      H.removeLayer(S.sel.id);
      S.sel = null;
      render()
    })
  }

  Object.assign(Studio, {
    confirmBox,
    pickFile
  });
  Object.assign(Studio.views, {
    harness: harnessView
  });
})();

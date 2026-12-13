/* Simulator screen: player, decision gate, architecture/sequence/workflow panes, event inspector. */
(() => {
  const {
    $,
    D,
    download,
    H,
    P,
    S,
    bindViews,
    closeModal,
    comp,
    e,
    graphFor,
    guard,
    modal,
    outcomeChip,
    registry,
    render,
    saveRegistry,
    toast,
    viewNote,
    viewSelectors
  } = Studio;
  /* ---------- Simulator: event-by-event player with Back / Next ---------- */
  function simInit() {
    const p = P();
    if (!p) return null;
    const cap = p.capabilities[0],
      sc = Contract.scenarios(p, cap)[0];
    return {
      pid: p.project.id,
      cap: cap.id,
      sc: sc.id,
      req: JSON.stringify(Contract.request(cap, sc), null, 2),
      run: null,
      pos: -1,
      tab: 'arch',
      runMode: 'step'
    }
  }

  function simulatorView(v) {
    const p = P();
    if (!p) {
      v.innerHTML = '<div class="main"><div class="card empty">Onboard a project first. <a href="#projects">Projects →</a></div></div>';
      return
    }
    if (!S.sim || S.sim.pid !== p.project.id || !p.capabilities.some(c => c.id === S.sim.cap)) S.sim = simInit();
    const sm = S.sim,
      a = H.get(),
      cap = p.capabilities.find(c => c.id === sm.cap),
      scs = Contract.scenarios(p, cap),
      sc = scs.find(s => s.id === sm.sc) || scs[0],
      f = Binding.fit(a, p);
    const L = graphFor(a, p),
      spec = ViewControls.simSpec(a, L, p, S.plane, S.lens, cap.id),
      focus = spec.focus;
    v.innerHTML = `<div class="toolbar"><span class="title">Simulator</span><span class="chip blue">${e(p.project.name)}</span>
  <select class="i" id="scap" style="width:auto">${p.capabilities.map(c=>`<option value="${e(c.id)}" ${c.id===sm.cap?'selected':''}>${e(c.name)}</option>`).join('')}</select>
  <select class="i" id="ssc" style="width:auto;max-width:300px">${scs.map(s=>`<option value="${e(s.id)}" ${s.id===sc.id?'selected':''}>${e(s.label)}</option>`).join('')}</select>
  ${p.lifecycle?`<span id="releaseBadge" class="chip ${registry.get(p)?'ok':'warn'}">${registry.get(p)?'Published release available':'Run Skill Factory first'}</span><button class="btn sm" id="releaseview">Release artifacts</button>`:''}<span class="small muted">Expected: <b>${e(Simulate.expected(sc)||'observe')}</b></span><span class="grow"></span>
  <label class="small row" style="gap:5px"><input type="checkbox" id="follow" ${S.zoomSim?'checked':''}> Follow active step</label><button class="btn sm" id="editreq">Edit request</button><button class="btn sm" id="compare">Compare scenarios</button><details class="menu left"><summary class="btn sm">Export trace ▾</summary><div class="items"><button id="xotel">OpenTelemetry trace (.json)<small>Root span per run, one span per workflow step, one event per trace event</small></button><button id="xraw">Raw trace events (.json)<small>Engine events exactly as recorded</small></button><button id="xcopy">Copy business steps<small>Plain-text list for tickets and reviews</small></button></div></details><button class="btn sm" id="runall">Test all scenarios</button></div>
  <div class="player" aria-label="Simulation controls">
   <button class="pbtn main" id="p-end" title="Run until the next human decision or completion (End)">Run All</button>
   <button class="pbtn" id="p-back" title="Review previous recorded step (Left arrow)">← Back</button>
   <button class="pbtn" id="p-next" title="Advance one event (Right arrow)">Next →</button>
   <button class="pbtn" id="p-first" title="Reset current simulation (Home)">Reset</button>
   <span class="runto"><label for="p-stop">Run to</label><select id="p-stop">${TraceTools.STOPS.map(([k,l])=>`<option value="${k}" ${(S.simStop||'decision')===k?'selected':''}>${e(l)}</option>`).join('')}</select><button class="pbtn" id="p-runto" title="Advance until the selected breakpoint (B)">Go</button></span>
   <span class="pos" id="p-pos" aria-live="polite"></span><span class="player-note">Run All pauses only for decisions · Run to stops at a breakpoint · Back reviews history</span></div>
  <div class="decisionbar" id="decisionbar" hidden></div><div class="workspace sim-workspace">
   <div class="stage"><div class="ctabs">${[['arch','Architecture'],['seq','Sequence'],['wf','Workflow']].map(([k,l])=>`<button data-ctab="${k}" class="${sm.tab===k?'on':''}">${l}</button>`).join('')}<span class="grow"></span><span class="view-select-group" ${sm.tab==='arch'?'':'hidden'}>${viewSelectors(a)}</span>${f.ok?'':`<span class="chip bad">Harness gap: ${f.missing.map(x=>e(x.role+' — '+x.reason)).join(', ')}</span>`}</div>
    <div class="view-note" id="simViewNote">${viewNote(a,spec,p)} <span class="sim-key"><i class="k-act"></i>current event <i class="k-vis"></i>already visited <i class="k-dim"></i>not used by ${e(cap.name)}</span></div><div class="pane" id="pane-arch" style="${sm.tab==='arch'?'':'display:none'}"><div class="canvas" id="scv" style="position:absolute;inset:0"></div></div>
    <div class="pane scroll" id="pane-seq" style="${sm.tab==='seq'?'':'display:none'}"></div>
    <div class="pane scroll" id="pane-wf" style="${sm.tab==='wf'?'':'display:none'}"></div></div>
   <div class="side" id="sdet"></div></div>`;
    bindViews(v);
    const dg = Diagram.mount($('#scv', v), L, {
      legend: true,
      heading: p.project.name + ' · ' + cap.name,
      onSelect: sel => {
        if (sel?.type === 'node') {
          const c = comp(sel.id) || L.nodes[sel.id]?.ref;
          if (c) toast((c.name || '') + (c.description ? ': ' + c.description : ''))
        }
      }
    });
    if (spec.scope?.size) dg.fitNodes([...spec.scope]);
    const ev = i => sm.run?.trace[i];

    function update(anim) {
      const r = sm.run;
      if (r && !['READY', 'RUNNING', 'WAITING'].includes(r.status)) saveRegistry();
      const badge = $('#releaseBadge', v);
      if (badge) {
        const available = !!registry.get(p);
        badge.className = 'chip ' + (available ? 'ok' : 'warn');
        badge.textContent = available ? 'Published release available' : 'Run Skill Factory first'
      }
      const n = r ? r.trace.length : 0,
        cur = ev(sm.pos);
      // player chrome
      $('#p-pos', v).textContent = r ? `Event ${Math.max(sm.pos+1,0)} / ${n}${TracePlayer.running(r)?'+':''} · ${r.status==='WAITING'?'Awaiting decision':r.status}` : 'Ready · Run All or Next';
      const atEnd = !r || sm.pos >= n - 1,
        canAdvance = !r || ['READY', 'RUNNING'].includes(r.status) || !atEnd;
      $('#p-back', v).disabled = !r || sm.pos < 0;
      $('#p-first', v).disabled = !r;
      $('#p-next', v).disabled = !canAdvance || (atEnd && r?.status === 'WAITING');
      $('#p-end', v).disabled = $('#p-runto', v).disabled = $('#p-next', v).disabled;
      // diagram
      const lit = i => Binding.nodesFor(a, ev(i), p),
        vis = new Set();
      for (let i = 0; i < sm.pos; i++) lit(i).forEach(x => vis.add(x));
      const act = cur ? lit(sm.pos) : [],
        prev = cur && sm.pos > 0 ? lit(sm.pos - 1) : [];
      dg.state({
        ...spec,
        focus,
        active: act,
        visited: [...vis],
        previous: prev
      });
      if (act.length && S.zoomSim && sm.tab === 'arch') dg.center(act[act.length - 1], 1250);
      if (anim && prev.length) {
        const hop = L.edges.find(x => prev.includes(x.from) && act.includes(x.to) && !act.includes(x.from));
        if (hop) dg.packet(hop.from, hop.to)
      }
      // sequence + workflow panes
      if (sm.tab === 'seq') $('#pane-seq', v).innerHTML = r && n ? `<div class="card" style="padding:10px;overflow:auto">${Sequence.svg(r.trace,Math.max(sm.pos,0))}</div><p class="small muted">Arrows show which part of the solution handles each event, in order. Dashed arrows are calls to systems of record and their results.</p>` : '<div class="empty">Select Next for one event, or Run All to execute to the next required decision or completion.</div>';
      if (sm.tab === 'wf') {
        const wid = (cur?.step_key || '').split('/')[0] || cur?.workflow || cap.workflow,
          w = p.workflows.find(x => x.id === wid) || p.workflows.find(x => x.id === cap.workflow),
          done = new Set();
        if (r)
          for (let i = 0; i < sm.pos; i++) {
            const k = (ev(i).step_key || '').split('/');
            if (k[0] === w.id) done.add(k[1])
          }
        const now = cur?.step_key?.startsWith(w.id + '/') ? new Set([cur.step_key.split('/')[1]]) : new Set();
        const card = (w, now, done, note) => `<div class="card wf" style="margin-bottom:14px"><h2>${e(w.name)} <span class="chip">${e(w.id)}</span>${note?` <span class="chip blue">${e(note)}</span>`:''}</h2><div class="muted small" style="margin-bottom:8px">Owner: ${e(w.agent==='workflow_engine'?'Business Process Engine (BPMN)':p.agents.find(x=>x.id===w.agent)?.name)} · blue = done, orange = current</div><div style="overflow:auto">${Diagram.workflowSvg(p,w,now,done)}</div></div>`;
        /* Ancestors from the recorded trace (not the manifest): the call step that started each
           running workflow, walking up until the capability's own workflow. */
        const owner = x => x.agent === 'workflow_engine' ? 'process' : 'agent',
          stepAt = k => { const [a, b] = (k || '').split('/'); return p.workflows.find(x => x.id === a)?.steps.find(x => x.id === b) },
          chain = [];
        let child = w, upto = Math.max(sm.pos, 0);
        while (child.id !== cap.workflow) {
          let i = upto - 1;
          while (i >= 0 && !(stepAt(ev(i).step_key)?.type === 'call' && stepAt(ev(i).step_key).workflow === child.id)) i--;
          if (i < 0) break;
          const parent = p.workflows.find(x => x.id === ev(i).step_key.split('/')[0]);
          chain.unshift({ parent, child, call: ev(i).step_key.split('/')[1], at: i });
          child = parent; upto = i;
        }
        const stepsOf = (wf, end) => { const d = new Set(); for (let i = 0; i < end; i++) { const k = (ev(i).step_key || '').split('/'); if (k[0] === wf.id) d.add(k[1]) } return d },
          waits = (pa, ch) => pa.agent === 'workflow_engine' ? (ch.agent === 'workflow_engine' ? 'process · waiting on call activity' : 'process · waiting on external task') : 'agent · waiting on sub-agent';
        $('#pane-wf', v).innerHTML = chain.map(c => card(c.parent, new Set([c.call]), new Set([...stepsOf(c.parent, Math.max(sm.pos, 0))].filter(x => x !== c.call)), waits(c.parent, c.child))).join('') +
          card(w, now, done, chain.length ? (owner(w) === 'agent' ? 'running · executed by agent' : 'running · call activity') : '')
      }
      // details panel
      const d = $('#sdet', v);
      let h = '';
      const gate = $('#decisionbar', v),
        waiting = r?.status === 'WAITING',
        atGate = waiting && sm.pos >= n - 1;
      gate.hidden = !waiting;
      gate.innerHTML = waiting ? (atGate ? `<div class="gate"><div class="grow"><b>Decision required</b> · ${e(r.wait)} <span class="small muted">${sc.reject?'Scenario expects rejection.':'Choose approve or reject.'}</span></div><button class="btn primary" data-dec="approve">Approve</button><button class="btn danger" data-dec="reject">Reject</button></div>` : `<div class="gate"><div class="grow"><b>Decision pending</b> · reviewing recorded history</div><button class="btn" id="returnGate">Return to decision</button></div>`) : '';
      if (waiting) {
        gate.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => guard(() => {
          if (!TracePlayer.decision(sm, b.dataset.dec)) return;
          if (sm.runMode === 'all') toGate();
          else next(true)
        }));
        const back = gate.querySelector('#returnGate');
        if (back) back.onclick = () => {
          sm.pos = n - 1;
          update()
        }
      }
      if (r && !['READY', 'RUNNING', 'WAITING'].includes(r.status) && sm.pos >= n - 1) {
        const c = sm.custom ? {
          expected: 'Custom input',
          verdict: 'observed'
        } : Simulate.check(sc, r);
        h += `<div class="status" style="background:${Theme.outcome[r.status]||'#5F6B7A'}">Outcome: ${e(r.status)}</div>${r.status==='DENIED'&&r.trace.some(ev=>ev.detail?.reason?.startsWith('No matching published Skill Factory release'))?'<div class="banner warn">No published release. Run Skill Factory, approve publication, then retry this capability. <button id="jumpFactory" class="btn sm">Open Skill Factory</button></div>':''}<div class="small" style="margin-bottom:10px">Expected <b>${e(c.expected)}</b> → <span class="chip ${c.verdict==='pass'?'ok':c.verdict==='FAIL'?'bad':''}">${e(c.verdict)}</span></div>`
      }
      if (cur) {
        const ids = act,
          cs = ids.map(id => comp(id)).filter(Boolean),
          proj = ids.map(id => L.nodes[id]).filter(x => x?.project);
        h += `<div class="stepcard"><div class="n">EVENT ${cur.sequence} OF ${n}${['READY','RUNNING'].includes(r.status)?'+':''}</div><h3>${e(cur.label)}</h3><div class="row" style="margin-bottom:8px"><span class="chip blue">${e(a.roles[cur.role]||cur.role)}</span><span class="chip">${e(cur.owner)}</span>${cur.step_key?`<span class="chip">${e(cur.step_key)}</span>`:''}<span class="chip kd-chip kd-${TraceTools.kind(cur)}">${e(TraceTools.KINDS[TraceTools.kind(cur)])}</span>${TraceTools.issue(cur)?'<span class="chip bad">issue</span>':''}</div>
    ${cs.length?cs.map(c=>`<div style="margin-top:6px"><b>${c.step?c.step+'. ':''}${e(c.name)}</b><div class="small muted" style="margin:2px 0 4px">${e(c.description)}</div>${c.checks?.length?`<ul class="checks">${c.checks.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:c.controls?`<div class="small"><b>Control:</b> ${e(c.controls)}</div>`:''}</div>`).join(''):`<div class="banner bad small">No harness component provides the <code>${e(cur.role)}</code> role.</div>`}
    ${proj.map(x=>`<div class="small" style="margin-top:6px"><span class="chip ok">${e(x.category)}</span> ${e(x.name)}</div>`).join('')}${sm.tab==='arch'&&ids.length?`<button class="btn sm" id="locate" style="margin-top:8px">Locate on diagram</button>${ids.some(id=>focus&&!focus.has(id))?' <span class="small muted">Outside the selected plane/view.</span>':''}`:''}
    <h3 style="font-size:13px;margin:10px 0 6px">Payload</h3><pre class="code" style="max-height:200px">${e(JSON.stringify(cur.detail,null,2))}</pre></div>`
      } else h += `<div class="stepcard"><div class="n">READY</div><h3>Step through a ${e(cap.name)} request</h3><p class="small muted" style="line-height:1.5">Select <b>Run All</b> to execute in one shot (pauses for required approval; resumes after your decision). Select <b>Next</b> for one event and <b>Back</b> to review previous events without undoing them. <b>Reset</b> starts a new trace; published releases remain available. Each event highlights the relevant architecture component and shows its payload and controls.</p><div class="small"><b>Request</b></div><pre class="code">${e(sm.req)}</pre></div>`;
      if (r && n) {
        const only = S.simFilter !== 'all',
          shown = i => !only || i === sm.pos || TraceTools.business(r.trace[i]),
          biz = r.trace.filter(TraceTools.business).length,
          issues = r.trace.filter(TraceTools.issue).length;
        h += `<div class="tl-head"><h3>Timeline</h3><div class="seg sm"><button data-tlf="business" class="${only?'on':''}">Business steps</button><button data-tlf="all" class="${only?'':'on'}">All events</button></div></div>
        <div class="small muted tl-sum">${biz} business steps · ${n} events${issues?` · <span class="tl-issue">${issues} issue${issues>1?'s':''}</span>`:''}</div><ul class="mini-tl">${TraceTools.groups(r.trace).map(g=>{const items=g.items.filter(shown);return items.length?`<li class="grp">${e(g.title)}</li>`+items.map(i=>{const x=r.trace[i],k=TraceTools.kind(x);return `<li data-ev="${i}" class="${i===sm.pos?'on':i<sm.pos?'past':'future'}${TraceTools.issue(x)?' issue':''}"><span class="k">${x.sequence}</span><span class="kd kd-${k}" title="${e(TraceTools.KINDS[k])}"></span><span>${e(x.label)}</span></li>`}).join(''):''}).join('')}</ul>`
      }
      d.innerHTML = h;
      d.scrollTop = 0;
      const loc = d.querySelector('#locate');
      if (loc) loc.onclick = () => dg.fitNodes(act);
      const jump = d.querySelector('#jumpFactory');
      if (jump) jump.onclick = () => {
        const c = p.capabilities.find(c => c.id === p.lifecycle.factory_capability);
        if (c) {
          $('#scap', v).value = c.id;
          $('#scap', v).dispatchEvent(new Event('change'))
        }
      };
      {
        const ul = d.querySelector('.mini-tl'),
          li = ul?.querySelector('li.on');
        if (li) ul.scrollTop = li.offsetTop - ul.offsetTop - ul.clientHeight / 2
      }

      d.querySelectorAll('[data-tlf]').forEach(b => b.onclick = () => {
        S.simFilter = b.dataset.tlf;
        update()
      });
      d.querySelectorAll('[data-ev]').forEach(li => li.onclick = () => {
        sm.pos = +li.dataset.ev;
        update()
      })
    }
    const ensure = () => {
      if (sm.run) return sm.run;
      let req;
      try {
        req = JSON.parse(sm.req)
      } catch {
        toast('Request is not valid JSON', true);
        return null
      }
      sm.run = Engine.create(p, cap, sc, req, {
        registry,
        architecture: a
      });
      sm.pos = -1;
      return sm.run
    };

    function next(already = false) {
      const changed = TracePlayer.advance(sm, ensure, already);
      update(changed);
      return changed
    }
    const toGate = () => {
      guard(() => {
        if (TracePlayer.runAll(sm, ensure)) update(false)
      })
    };
    $('#p-next', v).onclick = () => guard(() => {
      if (!sm.run || sm.pos >= sm.run.trace.length - 1) sm.runMode = 'step';
      next()
    });
    $('#p-back', v).onclick = () => {
      if (sm.pos >= 0) {
        sm.pos--;
        update()
      }
    };
    $('#p-first', v).onclick = () => {
      sm.runMode = 'step';
      sm.run = null;
      sm.pos = -1;
      dg.fit();
      update()
    };
    $('#p-stop', v).onchange = ev2 => S.simStop = ev2.target.value;
    $('#p-runto', v).onclick = () => guard(() => {
      sm.runMode = 'step';
      const why = TracePlayer.runTo(sm, ensure, TraceTools.stop(S.simStop || 'decision')[2]);
      update(true);
      if (why === 'decision') toast('Stopped: a human decision is required first');
      if (why === 'end') toast('Run finished without reaching the breakpoint')
    });
    const meta = () => ({
      project: p.project.id,
      capability: cap.id,
      scenario: sc.id,
      version: D.build.version
    });
    const needRun = () => sm.run?.trace.length ? true : (toast('Run the simulation first', true), false);
    $('#xotel', v).onclick = () => needRun() && download(`${p.project.id}-${cap.id}-${sc.id}.otel.json`.toLowerCase(), JSON.stringify(TraceTools.otel(sm.run, meta()), null, 1), 'application/json');
    $('#xraw', v).onclick = () => needRun() && download(`${p.project.id}-${cap.id}-${sc.id}.trace.json`.toLowerCase(), JSON.stringify({ ...meta(), outcome: sm.run.status, events: sm.run.trace }, null, 1), 'application/json');
    $('#xcopy', v).onclick = () => {
      if (!needRun()) return;
      const text = sm.run.trace.filter(TraceTools.business).map(x => `${x.sequence}. [${TraceTools.KINDS[TraceTools.kind(x)]}] ${x.label}${x.system?' → '+x.system:''}${TraceTools.issue(x)?'  ⚠':''}`).join('\n');
      navigator.clipboard.writeText(`${p.project.name} · ${cap.name} · ${sc.label} · ${sm.run.status}\n${text}`).then(() => toast('Business steps copied'), () => toast('Clipboard is not available in this browser', true))
    };
    $('#compare', v).onclick = () => compareModal(p, cap, scs, sc.id, a);
    v.querySelectorAll('details.menu .items button').forEach(b => b.addEventListener('click', () => b.closest('details').open = false));
    $('#p-end', v).onclick = () => {
      sm.runMode = 'all';
      toGate()
    };
    v.querySelector('.ctabs').onclick = ev => {
      const b = ev.target.closest('[data-ctab]');
      if (!b) return;
      sm.tab = b.dataset.ctab;
      v.querySelectorAll('[data-ctab]').forEach(x => x.classList.toggle('on', x === b));
      ['arch', 'seq', 'wf'].forEach(k => $('#pane-' + k, v).style.display = k === sm.tab ? '' : 'none');
      $('#simViewNote', v).hidden = sm.tab !== 'arch';
      $('.view-select-group', v).hidden = sm.tab !== 'arch';
      if (sm.tab === 'arch') {
        if (spec.scope?.size) dg.fitNodes([...spec.scope]);
        else dg.fit()
      }
      update()
    };
    $('#follow', v).onchange = ev => {
      S.zoomSim = ev.target.checked;
      if (!S.zoomSim) dg.fit();
      update()
    };
    $('#scap', v).onchange = ev => {
      const c = p.capabilities.find(x => x.id === ev.target.value),
        s0 = Contract.scenarios(p, c)[0];
      Object.assign(sm, {
        cap: c.id,
        sc: s0.id,
        req: JSON.stringify(Contract.request(c, s0), null, 2),
        run: null,
        pos: -1,
        runMode: 'step',
        custom: false
      });
      render()
    };
    $('#ssc', v).onchange = ev => {
      const s = scs.find(x => x.id === ev.target.value);
      Object.assign(sm, {
        sc: s.id,
        req: JSON.stringify(Contract.request(cap, s), null, 2),
        run: null,
        pos: -1,
        runMode: 'step',
        custom: false
      });
      render()
    };
    if ($('#releaseview', v)) $('#releaseview', v).onclick = () => {
      const rel = registry.get(p);
      modal('Simulated release registry', rel ? `<pre class="code" style="max-height:65vh">${e(JSON.stringify(rel,null,2))}</pre>` : '<p>No matching published release. Run the Skill Factory and approve the candidate first.</p>')
    };
    $('#editreq', v).onclick = () => {
      const m = modal('Edit synthetic request', `<p class="muted">Typed JSON for <b>${e(cap.name)}</b>. Invalid types or missing required fields are denied at intake, which you can watch in the run.</p><textarea class="i mono" id="reqTa" style="min-height:220px">${e(sm.req)}</textarea>`, '<button class="btn" data-close>Cancel</button><button class="btn primary" id="reqOk">Apply & restart</button>');
      $('#reqOk', m).onclick = () => {
        const t = $('#reqTa', m).value;
        try {
          JSON.parse(t)
        } catch {
          return toast('Not valid JSON', true)
        }
        sm.req = t;
        sm.custom = true;
        sm.run = null;
        sm.pos = -1;
        sm.runMode = 'step';
        closeModal();
        render()
      }
    };
    $('#runall', v).onclick = () => {
      const res = Simulate.all(p, a);
      modal('All generated scenarios · ' + p.project.name, `<table class="t"><tr><th>Capability</th><th>Scenario</th><th>Expected</th><th>Observed</th><th>Events</th><th>Verdict</th></tr>${res.map(x=>`<tr><td>${e(x.capability)}</td><td>${e(x.label)}</td><td>${e(x.expected)}</td><td>${outcomeChip(x.status)}</td><td>${x.events}</td><td><span class="chip ${x.verdict==='pass'?'ok':x.verdict==='FAIL'?'bad':''}">${e(x.verdict)}</span></td></tr>`).join('')}</table><p class="small muted">"observed" = rule-variant scenarios with no fixed expectation; "not reached" = the faulted step is not on the executed path.</p>`, '', true)
    };
    document.onkeydown = ev2 => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || $('.modal-bg')) return;
      if (ev2.key === 'ArrowRight') {
        ev2.preventDefault();
        $('#p-next', v).click()
      }
      if (ev2.key === 'ArrowLeft') {
        ev2.preventDefault();
        $('#p-back', v).click()
      }
      if (ev2.key === 'Home') $('#p-first', v).click();
      if (ev2.key === 'End') $('#p-end', v).click();
      if (ev2.key === 'b' || ev2.key === 'B') $('#p-runto', v).click()
    };
    $('#simViewNote', v).hidden = sm.tab !== 'arch';
    update();
  }

  /* Side-by-side comparison of two generated scenarios of one capability, on business steps. */
  function compareModal(p, cap, scs, first, a) {
    const opts = sel => scs.map(x => `<option value="${e(x.id)}" ${x.id===sel?'selected':''}>${e(x.label)}</option>`).join(''),
      second = scs.find(x => x.id !== first)?.id || first;
    const m = modal('Compare scenarios · ' + cap.name, `<p class="muted small">Both scenarios run in isolation with their generated requests and decisions. Only business steps are compared; harness control checks are left out.</p>
      <div class="cmp-pick"><label>A <select class="i" id="cmpA">${opts(first)}</select></label><label>B <select class="i" id="cmpB">${opts(second)}</select></label></div><div id="cmpOut"></div>`, '', true);
    const draw = () => {
      const A = scs.find(x => x.id === $('#cmpA', m).value),
        B = scs.find(x => x.id === $('#cmpB', m).value),
        ra = Simulate.run(p, cap, A, a),
        rb = Simulate.run(p, cap, B, a),
        c = TraceTools.compare(ra, rb),
        cell = x => x ? `<span class="kd kd-${TraceTools.kind(x)}"></span>${e(x.label)}${x.system?` <span class="muted">→ ${e(x.system)}</span>`:''}${TraceTools.issue(x)?' <span class="chip bad">issue</span>':''}` : '';
      $('#cmpOut', m).innerHTML = `<div class="cmp-sum"><div>A ${outcomeChip(ra.status)}</div><div>B ${outcomeChip(rb.status)}</div><div>${c.common} shared steps · ${c.onlyA} only in A · ${c.onlyB} only in B</div>${c.firstDiff>=0?`<div>First difference at business step ${c.firstDiff+1}</div>`:'<div>Identical business steps</div>'}</div>
        <div class="cmp-wrap"><table class="t cmp"><tr><th>#</th><th>A · ${e(A.label)}</th><th>B · ${e(B.label)}</th></tr>${c.rows.map((r,i)=>`<tr class="${r.same?'same':r.a?'only-a':'only-b'}${i===c.firstDiff?' first':''}"><td>${i+1}</td><td>${cell(r.a)}</td><td>${cell(r.b)}</td></tr>`).join('')}</table></div>`
    };
    $('#cmpA', m).onchange = $('#cmpB', m).onchange = () => guard(draw);
    guard(draw)
  }

  /* Governance screen: common synthetic control definitions + independently expected scenarios. */
  Object.assign(Studio.views, {
    simulator: simulatorView
  });
})();

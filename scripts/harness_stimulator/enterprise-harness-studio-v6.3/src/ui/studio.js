window.Studio = {
  views: {}
};
/* Studio core: state, storage, project registry, shared helpers, downloads, shell and routing. */
(() => {
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const e = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const KEY = {
    arch: 'eh52.harness',
    projects: 'eh52.projects',
    active: 'eh52.active'
  };
  const store = {
    get(k) {
      try {
        return JSON.parse(localStorage.getItem(k))
      } catch {
        return null
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v))
      } catch {
        toast('Browser storage is unavailable; changes last for this session only', true)
      }
    }
  };
  const D = window.EH_DATA;
  window.HARNESS_REFERENCE = D.architecture;

  /* ---------- state ---------- */
  const S = {
    zoomSim: false,
    lens: 'logical',
    plane: 'all',
    itab: 'overview',
    view: 'overview',
    param: null,
    edit: false,
    sel: null,
    connect: null,
    overlay: false,
    projTab: 'overview',
    sim: null
  };
  const H = Harness.create(D.architecture, store.get(KEY.arch));
  const registry = ArtifactRegistry.create(store.get('eh52.registry') || {});
  const saveRegistry = () => store.set('eh52.registry', registry.snapshot());
  H.onChange(a => {
    store.set(KEY.arch, a);
    S.sim = null;
    render()
  });
  const projects = new Map();

  function loadProjects(list) {
    projects.clear();
    for (const x of list) {
      try {
        const d = Contract.parse(x.text);
        projects.set(d.project.id, {
          text: x.text,
          data: d,
          builtin: !!x.builtin,
          added: x.added || null
        })
      } catch (err) {
        console.warn('Skipped stored project', err.message)
      }
    }
  }
  const builtins = () => Object.values(D.projects).map(text => ({
    text,
    builtin: true
  }));
  const latestBuiltins = new Map(builtins().map(x => [Contract.parse(x.text).project.id, x.text]));
  loadProjects((store.get(KEY.projects) || builtins()).map(x => {
    if (!x.builtin) return x;
    try {
      return {
        ...x,
        text: latestBuiltins.get(Contract.parse(x.text).project.id) || x.text
      }
    } catch {
      return x
    }
  }));
  const saveProjects = () => store.set(KEY.projects, [...projects.values()].map(p => ({
    text: p.text,
    builtin: p.builtin,
    added: p.added
  })));
  let active = store.get(KEY.active);
  if (!projects.has(active)) active = projects.keys().next().value || null;
  const setActive = id => {
    active = id;
    store.set(KEY.active, id);
    S.sim = null
  };
  const P = () => projects.get(active)?.data || null;

  /* ---------- helpers ---------- */
  function toast(msg, bad = false) {
    const t = document.createElement('div');
    t.className = 'toast' + (bad ? ' bad' : '');
    t.textContent = msg;
    document.body.append(t);
    setTimeout(() => t.remove(), bad ? 5200 : 2600)
  }

  function download(name, content, type = 'text/plain') {
    const blob = content instanceof Uint8Array ? new Blob([content], {
      type: 'application/zip'
    }) : new Blob([content], {
      type: type + ';charset=utf-8'
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove()
    }, 500)
  }

  function modal(title, body, foot = '', wide = false) {
    closeModal();
    const m = document.createElement('div');
    m.className = 'modal-bg';
    m.innerHTML = `<div class="modal" style="${wide?'width:min(1200px,96vw)':''}"><header><h2>${e(title)}</h2><button class="btn ghost" data-close>✕</button></header><div class="body">${body}</div>${foot?`<footer>${foot}</footer>`:''}</div>`;
    m.addEventListener('click', ev => {
      if (ev.target === m || ev.target.closest('[data-close]')) closeModal()
    });
    document.body.append(m);
    return m
  }

  function closeModal() {
    $('.modal-bg')?.remove()
  }
  const guard = fn => {
    try {
      return fn()
    } catch (err) {
      toast(err.message, true)
    }
  };
  const outcomeChip = s => `<span class="chip ${s==='SUCCEEDED'?'ok':s==='NEEDS_HUMAN'||s==='REROUTE'?'warn':s==='WAITING'||s==='RUNNING'||s==='READY'?'blue':'bad'}">${e(s)}</span>`;
  const kindLabel = k => (Theme.kinds[k] || {}).label || k;
  const comp = id => H.get().components.find(c => c.id === id);

  function results(id) {
    const p = projects.get(id);
    if (!p) return [];
    if (!p._res || p._resArch !== H.get()) p._res = Simulate.all(p.data, H.get()), p._resArch = H.get();
    return p._res
  }

  function summary(id) {
    const r = results(id),
      pass = r.filter(x => x.verdict === 'pass').length,
      fail = r.filter(x => x.verdict === 'FAIL').length;
    return {
      total: r.length,
      pass,
      fail,
      observed: r.length - pass - fail
    }
  }

  /* ---------- downloads ---------- */
  const DL = {
    harnessDrawio: () => download(`harness-v${H.get().version}.drawio`, DrawioExport.harness(H.get()), 'application/xml'),
    harnessMd: () => download(`harness-v${H.get().version}-reference.md`, MarkdownExport.harnessDoc(H.get()), 'text/markdown'),
    harnessJson: () => download(`harness-v${H.get().version}-architecture.json`, JSON.stringify(H.get(), null, 1), 'application/json'),
    harnessZip: () => download(`harness-v${H.get().version}-pack.zip`, Pack.zip(Pack.harnessFiles(H.get()))),
    file: (id, i) => {
      const p = projects.get(id),
        f = Pack.projectFiles(H.get(), p.data, p.text)[i];
      download(f.name, f.content, f.name.endsWith('.json') ? 'application/json' : f.name.endsWith('.drawio') ? 'application/xml' : 'text/markdown')
    },
    zip: id => {
      const p = projects.get(id);
      download(id.toLowerCase() + '-artifact-pack.zip', Pack.zip(Pack.projectFiles(H.get(), p.data, p.text)));
      toast('Artifact pack downloaded')
    },
  };
  const PACK_LABELS = [
    ['README', 'README.md'],
    ['Architecture diagram', '.drawio'],
    ['Solution architecture', '.md'],
    ['Developer guide', '.md'],
    ['Manifest', '.yaml'],
    ['Test scenarios', '.json'],
    ['ADRs', '.md'],
    ['Threat model', '.md'],
    ['Control matrix', '.md'],
    ['API contracts', '.json'],
    ['Deployment runbook', '.md'],
    ['Implementation backlog', '.md']
  ];

  function packButtons(id, compact = false) {
    return `<div class="row">${Array.from({length:PACK_LABELS.length-1},(_,i)=>i+1).map(i=>` < button class = "btn ${compact?'sm':''}"
    data - dl = "${e(id)}"
    data - i = "${i}" > ⬇$ {
      PACK_LABELS[i][0]
    } < span class = "muted small" > $ {
      PACK_LABELS[i][1]
    } < /span></button > `).join('')}<button class="btn primary ${compact?'sm':''}" data-zip="${e(id)}">⬇ Full pack .zip</button></div>`
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-dl],[data-zip],[data-hdl],[data-preview]');
    if (!b) return;
    if (b.dataset.zip) return DL.zip(b.dataset.zip);
    if (b.dataset.dl) return DL.file(b.dataset.dl, +b.dataset.i);
    if (b.dataset.hdl) return DL[b.dataset.hdl]();
    if (b.dataset.preview) {
      const [kind, id] = b.dataset.preview.split(':');
      const text = kind === 'harness' ? MarkdownExport.harnessDoc(H.get()) : kind === 'arch' ? MarkdownExport.architectDoc(H.get(), projects.get(id).data) : MarkdownExport.developerDoc(H.get(), projects.get(id).data);
      modal('Preview', `<pre class="code" style="max-height:70vh;white-space:pre-wrap">${e(text)}</pre>`, '', true)
    }
  });

  /* ---------- shell ---------- */
  const NAV = [
    ['overview', '◎', 'Overview'],
    ['harness', '▦', 'Harness architecture'],
    ['projects', '◫', 'Projects'],
    ['simulator', '▶', 'Simulator'],
    ['governance', '◇', 'Governance & controls'],
    ['exports', '⬇', 'Artifacts & exports'],
    ['help', '?', 'Guide']
  ];

  function shell() {
    document.body.innerHTML = `<div class="app"><div class="topbar"><div class="brand"><div class="logo">AH</div>Agent Harness Studio <span style="font-size:11px;opacity:.7" title="Build ${e(D.build.digest)} · ${e(D.build.built)}">v${e(D.build.version)}</span></div><span class="chip" id="hver"></span><span class="sp"></span><span class="small" style="color:#9FB0CF">Active project</span><select id="activeSel" aria-label="Active project"></select></div>
 <nav class="nav">${NAV.map(([v,i,l],k)=>`${k===1?'<div class="group">Design</div>':k===3?'<div class="group">Run & deliver</div>':''}<button data-nav="${v}"><span class="ico">${i}</span>${l}</button>`).join('')}<div class="foot">Synthetic simulation only.<br>No live systems, credentials or customer data.</div></nav><main class="main" id="view"></main></div>`;
    $('.nav').addEventListener('click', ev => {
      const b = ev.target.closest('[data-nav]');
      if (b) go(b.dataset.nav)
    });
    $('#activeSel').addEventListener('change', ev => {
      setActive(ev.target.value);
      render()
    })
  }

  function go(view, param = null) {
    location.hash = view + (param ? '/' + encodeURIComponent(param) : '')
  }

  function route() {
    const [v, p] = location.hash.slice(1).split('/');
    S.view = NAV.some(n => n[0] === v) || v === 'project' ? v : 'overview';
    S.param = p ? decodeURIComponent(p) : null;
    if (S.view !== 'harness') {
      S.sel = null;
      S.connect = null
    }
    render()
  }

  function render() {
    const a = H.get(),
      diff = Harness.diff(Harness.normalize(D.architecture), a);
    $('#hver').textContent = `${a.name} v${a.version}${diff.length?' · '+diff.length+' change(s)':''}`;
    $('#activeSel').innerHTML = [...projects.values()].map(p => `<option value="${e(p.data.project.id)}" ${p.data.project.id===active?'selected':''}>${e(p.data.project.name)}</option>`).join('') || '<option>No projects</option>';
    $$('.nav [data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === S.view || (S.view === 'project' && b.dataset.nav === 'projects')));
    const v = $('#view');
    v.onclick = null;
    document.onkeydown = null;
    v.className = 'main' + (['harness', 'simulator'].includes(S.view) ? ' full' : '');
    (Studio.views[S.view] || Studio.views.overview)(v)
  }

  Object.assign(Studio, {
    $,
    D,
    H,
    P,
    S,
    builtins,
    closeModal,
    comp,
    download,
    e,
    go,
    guard,
    kindLabel,
    modal,
    outcomeChip,
    packButtons,
    projects,
    registry,
    render,
    results,
    saveProjects,
    saveRegistry,
    setActive,
    summary,
    toast
  });
  Studio.start = () => {
    shell();
    window.addEventListener('hashchange', route);
    route()
  };
  Object.defineProperty(Studio, 'active', {
    get: () => active,
    enumerable: true
  });
})();

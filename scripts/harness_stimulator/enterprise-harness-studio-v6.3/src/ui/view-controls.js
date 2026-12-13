/* Orthogonal selectors: project (shell), architecture plane, view. Data-derived coverage. */
window.ViewControls = (() => {
  const VIEWS = [
    ['logical', 'Logical architecture'],
    ['physical', 'Physical deployment'],
    ['request', 'Request flow'],
    ['security', 'Security & controls'],
    ['data', 'Data & state'],
    ['lifecycle', 'Build & release'],
    ['reuse', 'Reuse heatmap'],
    ['ownership', 'Ownership & boundaries'],
    ['hierarchy', 'Harness hierarchy']
  ];
  const cache = new WeakMap();
  /* One isolated synthetic run of every scenario, cached per architecture object and project fingerprint.
     counts: distinct scenarios reaching each node (heatmap). byCap: nodes reached by each capability. */
  function analyse(a, p) {
    let c = cache.get(a);
    if (!c) cache.set(a, c = new Map());
    const key = ArtifactRegistry.fingerprint(p);
    if (c.has(key)) return c.get(key);
    const counts = Object.create(null),
      byCap = {};
    let total = 0;
    for (const cap of p.capabilities) {
      const reach = byCap[cap.id] = new Set();
      for (const sc of Contract.scenarios(p, cap)) {
        const r = Simulate.run(p, cap, sc, a),
          seen = new Set(r.trace.flatMap(ev => Binding.nodesFor(a, ev, p)));
        total++;
        for (const id of seen) {
          counts[id] = (counts[id] || 0) + 1;
          reach.add(id)
        }
      }
    }
    const out = {
      coverage: {
        counts,
        total
      },
      byCap
    };
    c.set(key, out);
    return out
  }

  function coverage(a, p) {
    return p ? analyse(a, p).coverage : {
      counts: {},
      total: 0
    }
  }
  /* Nodes any scenario of one capability can reach: what the simulator keeps in full colour. */
  function reach(a, p, cap) {
    return analyse(a, p).byCap[cap] || new Set()
  }

  function planes(a) {
    return [
      ['all', 'All planes'],
      ['runtime', 'Common harness plane'],
      ['platform', 'Agent platform'], ...a.layers.map(l => ['layer:' + l.id, l.name])
    ]
  }

  function selected(a, plane) {
    if (plane === 'all') return null;
    if (plane === 'runtime') return new Set(a.zones.find(z => z.id === 'runtime')?.layers || []);
    if (plane === 'platform') return new Set(a.zones.filter(z => ['runtime', 'platform'].includes(z.id)).flatMap(z => z.layers));
    if (plane.startsWith('layer:')) return new Set([plane.slice(6)]);
    return null
  }
  /* View rules live in architecture.json ("lenses"), so architects change a lens without code.
     Architectures saved before lenses existed fall back to the reference definitions. */
  const lenses = a => a.lenses || globalThis.HARNESS_REFERENCE?.lenses || {};

  function matchFocus(a, L, rule) {
    const m = rule.match;
    if (!m) return null;
    const has = (list, x) => (list || []).includes(x),
      out = new Set();
    for (const c of a.components)
      if (has(m.kinds, c.kind) || has(m.layers, c.layer) || has(m.components, c.id) ||
        c.provides.some(r => has(m.roles, r)) || (m.with_checks && c.checks?.length)) out.add(c.id);
    if (m.edge_endpoints) L.edges.filter(e => has(rule.edges, e.type)).forEach(e => out.add(e.from).add(e.to));
    if (m.project_agents) Object.values(L.nodes).filter(n => n.kind === 'project-agent').forEach(n => out.add(n.id));
    return out;
  }

  function levelBadges(L, rule) {
    const badges = {};
    for (const n of Object.values(L.nodes)) {
      const s = Object.entries(rule.levels).filter(([, ids]) => ids.includes(n.id)).map(([k]) => k);
      if (n.kind === 'project-agent' && rule.project_agent_level) s.push(rule.project_agent_level);
      if (s.length) badges[n.id] = s.join(' · ');
    }
    return badges;
  }

  function ownerBadges(L, rule) {
    const badges = {};
    for (const n of Object.values(L.nodes))
      badges[n.id] = n.project ? rule.project : (Object.entries(rule.owners).find(([, layers]) => layers.includes(n.layer))?.[0] || rule.default);
    return badges;
  }

  function specs(a, L, p, plane, view) {
    const ids = selected(a, plane),
      scope = ids ? new Set(Object.values(L.nodes).filter(n => ids.has(n.layer)).map(n => n.id)) : null,
      rule = lenses(a)[view] || {},
      types = rule.edges ? new Set(rule.edges) : null;
    let focus = matchFocus(a, L, rule);
    if (rule.levels) focus = new Set(Object.values(rule.levels).flat().filter(id => L.nodes[id]));
    if (scope) focus = focus ? new Set([...focus].filter(id => scope.has(id))) : scope;
    const badges = rule.levels ? levelBadges(L, rule) : rule.owners ? ownerBadges(L, rule) : {};
    return {
      focus,
      scope,
      edgeFocus: types ? t => types.has(t) : null,
      heat: view === 'reuse' ? coverage(a, p) : null,
      badges,
      note: rule.note || null
    };
  }
  /* Simulator spec: the view/plane lens narrowed to what the selected capability actually uses.
     Active and visited trace nodes are always drawn on top of this by the diagram. */
  function simSpec(a, L, p, plane, view, cap) {
    const spec = specs(a, L, p, plane, view),
      r = reach(a, p, cap);
    return {
      ...spec,
      focus: spec.focus ? new Set([...spec.focus].filter(id => r.has(id))) : r,
      reach: r
    }
  }
  return {
    VIEWS,
    planes,
    selected,
    specs,
    simSpec,
    coverage,
    reach,
    lenses
  };
})();

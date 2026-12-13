/* Synthetic release/effect registry. No production credentials or live publication. */
window.ArtifactRegistry = (() => {
  const clone = Contract.copy;

  function fingerprint(x) {
    const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
    const s = JSON.stringify(canonical(x));
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return 'sim-' + (h >>> 0).toString(16).padStart(8, '0')
  }

  function create(saved = {}) {
    const releases = new Map(saved.releases || []),
      effects = new Map(saved.effects || []);
    return {
      get: p => {
        const x = releases.get(p.project.id);
        return x && x.manifest.fingerprint === fingerprint(p) ? clone(x) : null
      },
      publish(p, candidate, certification, approval) {
        if (!candidate || !certification?.passed || !approval || approval.reviewer === approval.initiator) throw Error('Publication requires candidate, certification and independent approval');
        const x = {
          state: 'PUBLISHED_SIMULATION',
          manifest: {
            project: p.project.id,
            release: p.release.id,
            version: p.release.version,
            fingerprint: fingerprint(p),
            dependencies: p.tools.map(t => ({
              id: t.id,
              version: t.version || '1.0.0'
            }))
          },
          candidate: clone(candidate),
          certification: clone(certification),
          approval: clone(approval)
        };
        releases.set(p.project.id, x);
        return clone(x)
      },
      read: key => effects.has(key) ? clone(effects.get(key)) : null,
      commit(key, value) {
        if (effects.has(key)) return false;
        effects.set(key, clone(value));
        return true
      },
      remove(id) {
        releases.delete(id);
        for (const k of effects.keys())
          if (k.startsWith(id + '|')) effects.delete(k)
      },
      snapshot: () => clone({
        releases: [...releases],
        effects: [...effects]
      })
    }
  }

  function candidate(p, source) {
    return {
      source: clone(source),
      process_ir: {
        process: p.project.id,
        workflows: p.workflows.map(w => ({
          id: w.id,
          owner: w.agent,
          steps: w.steps.map(s => ({
            id: s.id,
            type: s.type,
            label: s.label
          }))
        }))
      },
      skills: p.workflows.filter(w => w.agent !== 'workflow_engine').map(w => ({
        id: w.id,
        version: p.release.version,
        subskills: w.steps.filter(s => ['tool', 'model', 'rule'].includes(s.type)).map(s => s.id)
      })),
      workflows: clone(p.workflows),
      tools: clone(p.tools),
      capability_graph: p.capabilities.map(c => ({
        capability: c.id,
        workflow: c.workflow
      })),
      test_requirements: clone(p.test_expectations || {})
    }
  }
  return {
    create,
    candidate,
    fingerprint
  };
})();

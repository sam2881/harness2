/* Harness architecture model: validation, editing, undo, diff and role mapping.
   Pure data module (no DOM). The harness never contains project content; projects bind through roles
   'duslot' (agents) and 'extslot' (systems of record). */
window.Harness = (() => {
  const KINDS = ['service', 'gateway', 'security', 'store', 'platform', 'interface', 'external', 'extension'],
    EDGE_TYPES = ['request', 'control', 'data', 'lifecycle', 'async'],
    COLORS = ['slate', 'amber', 'teal', 'blue', 'indigo', 'red', 'green', 'violet'];
  const copy = x => JSON.parse(JSON.stringify(x));
  const idOk = x => typeof x === 'string' && /^[a-z0-9][a-z0-9_-]{0,47}$/i.test(x) && !['__proto__', 'constructor', 'prototype'].includes(x);
  const fail = m => {
    throw Error(m)
  };

  function validate(a) {
    if (!a || typeof a !== 'object' || !['harness-architecture/1.0', 'harness-architecture/1.1'].includes(a.schema)) fail('Not a harness architecture file (schema harness-architecture/1.1)');
    if (!Array.isArray(a.layers) || !a.layers.length) fail('At least one layer is required');
    if (!Array.isArray(a.components) || !Array.isArray(a.connections)) fail('components and connections must be lists');
    if (a.components.length > 300 || a.connections.length > 800) fail('Architecture too large');
    const L = new Set(),
      C = new Set(),
      E = new Set();
    for (const l of a.layers) {
      if (!idOk(l.id) || L.has(l.id)) fail('Invalid or duplicate layer id ' + l.id);
      if (typeof l.name !== 'string' || !l.name.trim()) fail('Layer ' + l.id + ' needs a name');
      L.add(l.id)
    }
    for (const c of a.components) {
      if (!idOk(c.id) || C.has(c.id)) fail('Invalid or duplicate component id ' + c.id);
      if (typeof c.name !== 'string' || !c.name.trim()) fail('Component ' + c.id + ' needs a name');
      if (!L.has(c.layer)) fail('Component ' + c.id + ' is in unknown layer ' + c.layer);
      if (!KINDS.includes(c.kind)) fail('Component ' + c.id + ' has unknown kind ' + c.kind);
      if (!Array.isArray(c.provides)) fail('Component ' + c.id + ' provides must be a list');
      if (c.provides.some(r => typeof r !== 'string' || !Object.hasOwn(a.roles || {}, r)) || new Set(c.provides).size !== c.provides.length) fail('Unknown or duplicate role on ' + c.id);
      C.add(c.id)
    }
    for (const e of a.connections) {
      if (!idOk(e.id) || E.has(e.id)) fail('Invalid or duplicate connection id ' + e.id);
      if (!C.has(e.from) || !C.has(e.to)) fail('Connection ' + e.id + ' references a missing component');
      if (!EDGE_TYPES.includes(e.type)) fail('Connection ' + e.id + ' has unknown type ' + e.type);
      E.add(e.id)
    }
    for (const z of a.zones || []) {
      if (!idOk(z.id)) fail('Invalid zone id');
      if (!Array.isArray(z.layers)) fail('Zone ' + z.id + ' needs layers');
      z.layers = z.layers.filter(l => L.has(l))
    }
    for (const l of a.layers)
      if (!Number.isInteger(l.row) || l.row < 1 || l.row > 40) fail('Layer ' + l.id + ' needs a row number 1-40');
    return a;
  }

  function normalize(a) {
    a = copy(a);
    a.roles = a.roles || {};
    a.zones = a.zones || [];
    a.connection_types = a.connection_types || {
      request: 'Request / response path',
      control: 'Control, policy or approval',
      data: 'Data, state or evidence',
      lifecycle: 'Artifact lifecycle (build time)',
      async: 'Asynchronous event'
    };
    a.layers.forEach((l, i) => {
      if (l.row == null) l.row = i + 1;
      l.tag = l.tag || '';
      l.color = l.color || 'slate';
      l.description = l.description || ''
    });
    for (const c of a.components) {
      c.tagline = c.tagline || '';
      c.category = c.category || '';
      c.checks = c.checks || [];
      c.deployment = c.deployment || '';
      c.step = c.step ?? null;
      c.description = c.description || '';
      c.responsibilities = c.responsibilities || '';
      c.controls = c.controls || '';
      c.technology = c.technology || '';
      c.artifact = c.artifact || '';
      c.interface = c.interface || {
        input: {},
        output: {}
      };
      c.provides = c.provides || [];
      c.kind = c.kind || 'service'
    }
    for (const e of a.connections) {
      e.label = e.label || '';
      e.type = e.type || 'data'
    }
    return a
  }

  function create(reference, saved) {
    const ref = validate(normalize(reference));
    let cur = copy(ref),
      undo = [],
      redo = [],
      listeners = [];
    if (saved) {
      try {
        cur = validate(normalize(saved))
      } catch (e) {
        console.warn('Saved architecture ignored:', e.message)
      }
    }
    const emit = () => listeners.forEach(f => f(cur));

    function change(fn) {
      const before = copy(cur);
      const next = copy(cur);
      fn(next);
      validate(next);
      undo.push(before);
      redo = [];
      if (undo.length > 100) undo.shift();
      cur = next;
      emit();
      return cur
    }
    const uid = (p, set) => {
      let i = 1;
      while (set.has(p + i)) i++;
      return p + i
    };
    const api = {
      get: () => cur,
      reference: () => ref,
      onChange: f => listeners.push(f),
      canUndo: () => undo.length > 0,
      undo() {
        if (undo.length) {
          redo.push(copy(cur));
          cur = undo.pop();
          emit()
        }
      },
      canRedo: () => redo.length > 0,
      redo() {
        if (redo.length) {
          undo.push(copy(cur));
          cur = redo.pop();
          emit()
        }
      },
      reset() {
        change(a => {
          Object.assign(a, copy(ref));
          for (const k of Object.keys(a))
            if (!(k in ref)) delete a[k]
        })
      },
      replace(next) {
        next = validate(normalize(next));
        change(a => {
          for (const k of Object.keys(a)) delete a[k];
          Object.assign(a, next)
        })
      },
      setMeta(p) {
        change(a => {
          for (const k of ['name', 'version', 'description'])
            if (p[k] !== undefined) a[k] = String(p[k])
        })
      },
      addComponent(p) {
        let id;
        change(a => {
          id = p.id && idOk(p.id) && !a.components.some(c => c.id === p.id) ? p.id : uid('component', new Set(a.components.map(c => c.id)));
          a.components.push({
            id,
            name: p.name || 'New component',
            layer: p.layer || a.layers[0].id,
            kind: p.kind || 'service',
            technology: '',
            tagline: '',
            category: '',
            description: p.description || '',
            responsibilities: '',
            controls: '',
            checks: [],
            artifact: '',
            deployment: '',
            step: null,
            interface: {
              input: {},
              output: {}
            },
            provides: []
          })
        });
        return id
      },
      updateComponent(id, p) {
        change(a => {
          const c = a.components.find(x => x.id === id) || fail('Unknown component');
          Object.assign(c, copy(p), {
            id
          })
        })
      },
      removeComponent(id) {
        change(a => {
          a.components = a.components.filter(c => c.id !== id);
          a.connections = a.connections.filter(e => e.from !== id && e.to !== id)
        })
      },
      moveComponent(id, dir) {
        change(a => {
          const c = a.components.find(x => x.id === id);
          const same = a.components.filter(x => x.layer === c.layer);
          const i = same.indexOf(c),
            j = i + dir;
          if (j < 0 || j >= same.length) return;
          const ai = a.components.indexOf(c),
            aj = a.components.indexOf(same[j]);
          [a.components[ai], a.components[aj]] = [a.components[aj], a.components[ai]]
        })
      },
      addConnection(from, to, label = '', type = 'request') {
        let id;
        change(a => {
          if (from === to) fail('A connection needs two different components');
          if (a.connections.some(e => e.from === from && e.to === to)) fail('That connection already exists');
          id = uid('c', new Set(a.connections.map(e => e.id)));
          a.connections.push({
            id,
            from,
            to,
            label,
            type
          })
        });
        return id
      },
      updateConnection(id, p) {
        change(a => {
          const e = a.connections.find(x => x.id === id) || fail('Unknown connection');
          if (p.label !== undefined) e.label = String(p.label);
          if (p.type !== undefined) e.type = p.type
        })
      },
      removeConnection(id) {
        change(a => {
          a.connections = a.connections.filter(e => e.id !== id)
        })
      },
      addLayer(name) {
        let id;
        change(a => {
          id = uid('layer', new Set(a.layers.map(l => l.id)));
          a.layers.push({
            id,
            name: name || 'New layer',
            tag: '',
            description: '',
            color: 'slate',
            row: Math.max(0, ...a.layers.map(l => l.row)) + 1
          })
        });
        return id
      },
      updateLayer(id, p) {
        change(a => {
          const l = a.layers.find(x => x.id === id) || fail('Unknown layer');
          for (const k of ['name', 'description', 'tag', 'color'])
            if (p[k] !== undefined) l[k] = String(p[k]);
          if (p.row !== undefined) l.row = Math.max(1, Math.min(40, parseInt(p.row, 10) || 1));
          if (p.zone !== undefined) {
            for (const z of a.zones) z.layers = z.layers.filter(x => x !== id);
            const z = a.zones.find(x => x.id === p.zone);
            if (z) z.layers.push(id)
          }
        })
      },
      moveLayer(id, dir) {
        change(a => {
          const l = a.layers.find(x => x.id === id),
            rows = [...new Set(a.layers.map(x => x.row))].sort((x, y) => x - y),
            t = rows[rows.indexOf(l.row) + dir];
          if (t === undefined) return;
          const from = l.row;
          for (const x of a.layers) x.row = x.row === from ? t : x.row === t ? from : x.row
        })
      },
      removeLayer(id) {
        change(a => {
          if (a.components.some(c => c.layer === id)) fail('Move or delete the components in this layer first');
          if (a.layers.length < 2) fail('At least one layer is required');
          a.layers = a.layers.filter(l => l.id !== id);
          for (const z of a.zones) z.layers = z.layers.filter(x => x !== id)
        })
      },
    };
    return api;
  }
  /* role -> component ids */
  function roleMap(a) {
    const m = Object.create(null);
    for (const c of a.components)
      for (const r of c.provides)(m[r] = m[r] || []).push(c.id);
    return m
  }
  const REQUIRED = ['intake', 'intent', 'resolver', 'runlock', 'pattern', 'composition', 'controller', 'outcome', 'policy', 'armor', 'validation', 'hitl', 'state', 'duslot', 'extslot', 'tool'];

  function gaps(a, roles = REQUIRED) {
    const m = roleMap(a);
    return roles.filter(r => !m[r] || !m[r].length)
  }

  /* Lens definitions reference component ids, layers and roles by name. A rename in the editor
     must not silently empty a view, so every unknown reference is reported. */
  function lensIssues(a) {
    const C = new Set(a.components.map(c => c.id)),
      Ly = new Set(a.layers.map(l => l.id)),
      Rl = new Set(Object.keys(a.roles || {})),
      out = [];
    const check = (view, kind, ids, known) => (ids || []).forEach(id => known.has(id) || out.push(`${view}: unknown ${kind} "${id}"`));
    for (const [view, rule] of Object.entries(a.lenses || {})) {
      if (!rule || typeof rule !== 'object' || view.startsWith('_')) continue;
      check(view, 'component', rule.match?.components, C);
      check(view, 'layer', rule.match?.layers, Ly);
      check(view, 'role', rule.match?.roles, Rl);
      Object.values(rule.levels || {}).forEach(ids => check(view, 'component', ids, C));
      Object.values(rule.owners || {}).forEach(ids => check(view, 'layer', ids, Ly));
    }
    return out;
  }

  function diff(ref, cur) {
    const out = [];
    const rc = new Map(ref.components.map(c => [c.id, c])),
      cc = new Map(cur.components.map(c => [c.id, c]));
    for (const c of cur.components) {
      const o = rc.get(c.id);
      if (!o) out.push({
        type: 'added',
        what: 'component',
        id: c.id,
        name: c.name
      });
      else {
        const f = ['name', 'layer', 'kind', 'technology', 'tagline', 'category', 'description', 'responsibilities', 'controls', 'checks', 'artifact', 'deployment', 'step', 'provides', 'interface'].filter(k => JSON.stringify(o[k]) !== JSON.stringify(c[k]));
        if (f.length) out.push({
          type: 'changed',
          what: 'component',
          id: c.id,
          name: c.name,
          fields: f
        })
      }
    }
    for (const c of ref.components)
      if (!cc.has(c.id)) out.push({
        type: 'removed',
        what: 'component',
        id: c.id,
        name: c.name
      });
    const key = e => e.from + '→' + e.to,
      re = new Set(ref.connections.map(key)),
      ce = new Set(cur.connections.map(key));
    for (const e of cur.connections)
      if (!re.has(key(e))) out.push({
        type: 'added',
        what: 'connection',
        id: e.id,
        name: key(e)
      });
    for (const e of ref.connections)
      if (!ce.has(key(e))) out.push({
        type: 'removed',
        what: 'connection',
        id: e.id,
        name: key(e)
      });
    const rl = new Map(ref.layers.map(l => [l.id, l]));
    for (const l of cur.layers) {
      const o = rl.get(l.id);
      if (!o) out.push({
        type: 'added',
        what: 'layer',
        id: l.id,
        name: l.name
      });
      else if (o.name !== l.name || o.description !== l.description || o.row !== l.row || o.tag !== l.tag) out.push({
        type: 'changed',
        what: 'layer',
        id: l.id,
        name: l.name
      })
    }
    for (const l of ref.layers)
      if (!cur.layers.some(x => x.id === l.id)) out.push({
        type: 'removed',
        what: 'layer',
        id: l.id,
        name: l.name
      });
    if (ref.layers.map(l => l.id).join() !== cur.layers.filter(l => rl.has(l.id)).map(l => l.id).join()) out.push({
      type: 'changed',
      what: 'layer order',
      id: '-',
      name: 'Layers reordered'
    });
    return out
  }
  return {
    KINDS,
    EDGE_TYPES,
    COLORS,
    REQUIRED,
    validate,
    normalize,
    create,
    roleMap,
    gaps,
    lensIssues,
    diff,
    copy
  };
})();

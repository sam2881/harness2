/* Project manifest contract: validation and scenario generation. No UI or harness dependencies. */
window.Contract = (() => {
  const copy = x => JSON.parse(JSON.stringify(x)),
    id = x => typeof x === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(x) && !['constructor', 'prototype', '__proto__'].includes(x),
    str = x => typeof x === 'string' && x.trim() && x.length <= 500,
    obj = x => x && typeof x === 'object' && !Array.isArray(x),
    types = ['string', 'boolean', 'number'],
    outcomes = ['SUCCEEDED', 'NEEDS_HUMAN', 'DENIED', 'REROUTE', 'FAILED'];
  const assert = (x, m) => {
      if (!x) throw Error(m)
    },
    index = (xs, k) => {
      assert(Array.isArray(xs) && xs.length && xs.length <= 80, k + ' must contain 1–80 entries');
      const m = new Map();
      for (const x of xs) {
        assert(obj(x) && id(x.id) && !m.has(x.id), k + ' invalid/duplicate id');
        m.set(x.id, x)
      }
      return m
    };

  function safe(x, seen = new Set(), depth = 0, b = {
    n: 0
  }) {
    assert(depth < 30 && ++b.n < 20000, 'Configuration too complex');
    if (x && typeof x === 'object') {
      assert(Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype, 'Only plain data is supported');
      assert(!seen.has(x), 'Aliases and cycles not supported');
      seen.add(x);
      for (const [k, v] of Object.entries(x)) {
        assert(!['__proto__', 'prototype', 'constructor'].includes(k), 'Reserved property');
        safe(v, seen, depth + 1, b)
      }
    } else assert(x === null || ['string', 'number', 'boolean'].includes(typeof x), 'Invalid data value')
  }
  const typed = (v, t) => typeof v === t && (t !== 'number' || Number.isFinite(v)) && (t !== 'string' || !!v.trim());

  function validate(d) {
    safe(d);
    assert(obj(d) && ['3.0', '3.1'].includes(d.schema_version), 'Use schema_version 3.1 (3.0 is also accepted)');
    if (d.systems !== undefined) {
      assert(Array.isArray(d.systems) && d.systems.length <= 40, 'systems must be a list');
      for (const s of d.systems) assert(obj(s) && str(s.name), 'Each system needs a name')
    }
    if (d.nfr !== undefined) assert(obj(d.nfr) && Object.values(d.nfr).every(v => ['string', 'number'].includes(typeof v)), 'nfr must be a map of text values');
    assert(!('cases' in d), 'Cases are generated, not configured');
    assert(obj(d.project) && id(d.project.id) && str(d.project.name) && str(d.project.owner) && str(d.project.description), 'Project metadata required');
    assert(obj(d.release) && id(d.release.id) && str(d.release.version) && d.release.state === 'SIMULATION_ONLY', 'Simulation-only release required');
    const a = index(d.agents, 'Agents'),
      t = index(d.tools, 'Tools'),
      w = index(d.workflows, 'Workflows'),
      c = index(d.capabilities, 'Capabilities');
    for (const x of a.values()) assert(str(x.name) && str(x.du) && str(x.role) && ['deterministic', 'hybrid', 'single_agent', 'planner_executor', 'generator_critic', 'multi_agent'].includes(x.pattern), 'Invalid agent ' + x.id);
    for (const x of t.values()) assert(str(x.name) && str(x.system) && ['READ', 'DRAFT'].includes(x.effect) && obj(x.example), 'Invalid tool ' + x.id + ' (READ/DRAFT only)');
    for (const x of c.values()) {
      assert(str(x.name) && w.has(x.workflow) && Array.isArray(x.inputs) && x.inputs.length <= 20, 'Invalid capability ' + x.id);
      const seen = new Set();
      for (const f of x.inputs) {
        assert(id(f.id) && !seen.has(f.id) && str(f.label) && types.includes(f.type) && typed(f.example, f.type) && typeof f.required === 'boolean', 'Invalid input ' + f.id);
        seen.add(f.id)
      }
    }
    assert(a.size + t.size + w.size + c.size <= 60, 'At most 60 workload, tool, capability and workflow definitions per project');
    const calls = new Map();
    for (const x of w.values()) {
      assert(str(x.name) && (a.has(x.agent) || x.agent === 'workflow_engine'), 'Invalid workflow owner ' + x.id);
      const s = index(x.steps, 'Steps ' + x.id);
      assert(s.has(x.entry), 'Missing entry ' + x.id);
      let edges = new Map(),
        callee = [];
      for (const z of s.values()) {
        assert(str(z.label), 'Missing step label');
        let e = [];
        switch (z.type) {
          case 'tool':
            assert(t.has(z.tool) && id(z.save), 'Invalid tool reference ' + z.id);
            e = [z.next];
            break;
          case 'model':
            assert(id(z.save) && obj(z.example), 'Model step needs synthetic example');
            e = [z.next];
            break;
          case 'system':
            e = [z.next];
            break;
          case 'human':
            if (z.save !== undefined) assert(id(z.save) && obj(z.example), 'Human fixture required');
            e = [z.next, z.on_reject];
            break;
          case 'rule':
            assert(typeof z.field === 'string' && /^(facts|request)\.[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*$/.test(z.field) && z.field.split('.').slice(1).every(id) && ['string', 'boolean', 'number'].includes(typeof z.equals), 'Rule requires a safe scalar field and comparison');
            e = [z.on_true, z.on_false];
            break;
          case 'call':
            assert(w.has(z.workflow) && obj(z.on) && Object.keys(z.on).length && Object.keys(z.on).every(k => outcomes.includes(k)), 'Invalid call ' + z.id);
            for (const k of ['inputs', 'outputs'])
              if (z[k] !== undefined) assert(Array.isArray(z[k]) && z[k].every(id) && new Set(z[k]).size === z[k].length, 'Invalid delegated facts ' + z.id);
            assert(!(x.agent !== 'workflow_engine' && w.get(z.workflow).agent === 'workflow_engine'), 'Agent workflow ' + x.id + ' cannot start the business process ' + z.workflow + ' (the process engine owns processes)');
            if (z.topic !== undefined) assert(typeof z.topic === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(z.topic), 'Invalid topic on ' + z.id);
            callee.push(z.workflow);
            e = Object.values(z.on);
            break;
          case 'end':
            assert(outcomes.includes(z.status), 'Invalid outcome');
            break;
          default:
            throw Error('Unsupported step ' + z.type)
        }
        assert(e.every(y => s.has(y)), 'Missing target in ' + x.id + '/' + z.id);
        edges.set(z.id, e)
      }
      const visited = new Set(),
        stack = new Set();

      function walkSteps(k) {
        assert(!stack.has(k), 'Step cycle: ' + x.id + '/' + k);
        if (visited.has(k)) return;
        stack.add(k);
        for (const n of edges.get(k)) walkSteps(n);
        stack.delete(k);
        visited.add(k)
      }
      walkSteps(x.entry);
      assert(visited.size === s.size, 'Unreachable steps in ' + x.id);
      calls.set(x.id, callee)
    }
    const done = new Set(),
      active = new Set();

    function walkCalls(k) {
      assert(!active.has(k), 'Recursive workflow call: ' + k);
      if (done.has(k)) return;
      active.add(k);
      for (const n of calls.get(k)) walkCalls(n);
      active.delete(k);
      done.add(k)
    }
    for (const k of w.keys()) walkCalls(k);
    if (d.harness_contract !== undefined) assert(str(d.harness_contract), 'Invalid harness contract');
    if (d.policies !== undefined) {
      assert(obj(d.policies), 'Policies must be a map');
      for (const k of ['tenant', 'region', 'initiator', 'reviewer'])
        if (d.policies[k] !== undefined) assert(str(d.policies[k]), 'Invalid policy ' + k);
      for (const k of ['max_tool_calls', 'max_model_calls'])
        if (d.policies[k] !== undefined) assert(Number.isInteger(d.policies[k]) && d.policies[k] >= 0 && d.policies[k] <= 300, 'Invalid budget ' + k)
    }
    if (d.lifecycle) {
      const l = d.lifecycle;
      assert(obj(l) && c.has(l.factory_capability) && Array.isArray(l.runtime_capabilities) && l.runtime_capabilities.every(k => c.has(k) && k !== l.factory_capability), 'Invalid lifecycle capabilities');
      const fw = w.get(c.get(l.factory_capability).workflow);
      for (const k of ['candidate_step', 'certification_step', 'publication_step']) assert(fw.steps.some(z => fw.id + '/' + z.id === l[k]), 'Invalid lifecycle step ' + k);
      assert(new Set([l.candidate_step, l.certification_step, l.publication_step]).size === 3, 'Lifecycle stages must be distinct')
    }
    if (d.test_expectations !== undefined) assert(obj(d.test_expectations) && Object.values(d.test_expectations).every(v => outcomes.includes(v)), 'Invalid expected outcome');
    return d;
  }

  function parse(s) {
    assert(typeof s === 'string' && s.length <= 300000, 'File too large');
    return validate(jsyaml.load(s, {
      schema: jsyaml.JSON_SCHEMA
    }))
  }

  function reachable(d, c) {
    const w = new Map(d.workflows.map(x => [x.id, x])),
      out = [],
      seen = new Set();

    function add(k) {
      if (seen.has(k)) return;
      seen.add(k);
      const a = w.get(k);
      out.push(a);
      for (const s of a.steps)
        if (s.type === 'call') add(s.workflow)
    }
    add(c.workflow);
    return out
  }

  function scenarios(d, c) {
    const a = [{
        id: 'happy',
        label: 'Happy path · approve decisions'
      }],
      wf = reachable(d, c),
      steps = wf.flatMap(w => w.steps.map(s => ({
        ...s,
        key: w.id + '/' + s.id
      })));
    for (const f of c.inputs.filter(x => x.required)) a.push({
      id: 'missing/' + f.id,
      label: 'Missing ' + f.label,
      missing: f.id
    });
    for (const s of steps.filter(x => x.type === 'rule')) {
      const [, key, ...path] = s.field.split('.');
      const flip = typeof s.equals === 'boolean' ? !s.equals : typeof s.equals === 'number' ? (s.equals === 0 ? 1 : 0) : '__different__';
      if (s.field.startsWith('request.')) a.push({
        id: 'rule/' + s.key,
        label: 'Rule fails · ' + s.label,
        request: {
          [key]: flip
        }
      });
      else {
        const producer = steps.find(x => x.save === key && ['tool', 'model'].includes(x.type));
        if (producer && path.length === 1) a.push({
          id: 'rule/' + s.key,
          label: 'Rule fails · ' + s.label,
          override: {
            key: producer.key,
            field: path[0],
            value: flip
          }
        })
      }
    }
    for (const s of steps.filter(x => ['tool', 'model'].includes(x.type))) a.push({
      id: 'fault/' + s.key,
      label: 'Unavailable · ' + s.label,
      fault: s.key
    });
    if (steps.some(x => x.type === 'human')) a.push({
      id: 'reject',
      label: 'Reject first human decision',
      reject: true
    });
    a.push({
      id: 'duplicate',
      label: 'Duplicate delivery · replay',
      duplicate: true
    });
    for (const [flag, label] of [
        ['unauthenticated', 'Identity rejected'],
        ['unentitled', 'Entitlement denied'],
        ['wrong_tenant', 'Tenant isolation'],
        ['wrong_region', 'Residency mismatch'],
        ['killed', 'Kill switch'],
        ['revoked', 'Revoked permission'],
        ['stale_worker', 'Stale attempt'],
        ['invalid_output', 'Invalid outcome'],
        ['incomplete_evidence', 'Incomplete evidence']
      ]) a.push({
      id: 'control/' + flag,
      label,
      [flag]: true,
      expected: 'DENIED'
    });
    const tool = steps.find(x => x.type === 'tool');
    if (tool) {
      a.push({
        id: 'control/toolversion',
        label: 'Unapproved tool version',
        bad_tool_version: true,
        expected: 'DENIED'
      }, {
        id: 'control/screen',
        label: 'Unsafe tool content',
        unsafe: tool.key,
        expected: 'DENIED'
      }, {
        id: 'control/revocation',
        label: 'Live policy revocation',
        revoke_at: tool.key,
        expected: 'DENIED'
      }, {
        id: 'recovery/crash',
        label: 'Crash and checkpoint restore',
        crash_at: tool.key,
        expected: 'SUCCEEDED'
      })
    }
    if (steps.some(x => x.type === 'human')) a.push({
      id: 'control/four-eyes',
      label: 'Same reviewer and initiator',
      same_reviewer: true,
      expected: 'DENIED'
    });
    if (d.lifecycle?.factory_capability === c.id) a.push({
      id: 'control/certification',
      label: 'Certification failed',
      certification_failed: true,
      expected: 'DENIED'
    }, {
      id: 'control/sandbox',
      label: 'Sandbox denied',
      sandbox_denied: true,
      expected: 'DENIED'
    });
    return a.slice(0, 100).map(s => ({
      ...s,
      expected: s.expected || d.test_expectations?.[s.id]
    }))
  }

  function systems(d) {
    const m = new Map((d.systems || []).map(s => [s.name, {
      ...s,
      declared: true,
      tools: []
    }]));
    for (const t of d.tools) {
      if (!m.has(t.system)) m.set(t.system, {
        name: t.system,
        declared: false,
        tools: []
      });
      m.get(t.system).tools.push(t.id)
    }
    return [...m.values()]
  }

  function request(c, s) {
    return Object.fromEntries(c.inputs.filter(f => f.id !== s.missing).map(f => [f.id, s.request?.[f.id] ?? f.example]))
  }
  return {
    validate,
    parse,
    copy,
    reachable,
    scenarios,
    systems,
    request
  };
})();

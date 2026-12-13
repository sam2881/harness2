/* Binding between ONE project manifest and the harness. Neither side is modified:
   the binding is computed on demand from the harness roles and the project manifest. */
window.Binding = (() => {
  const sysId = name => 'sys_' + Array.from(String(name)).map(c => c.codePointAt(0).toString(16)).join('_');
  const agentId = id => 'agent_' + id;
  /* Which harness roles a project actually needs, with the reason. */
  function requiredRoles(p) {
    const steps = p.workflows.flatMap(w => w.steps),
      need = new Map();
    const add = (r, why) => {
      if (!need.has(r)) need.set(r, why)
    };
    ['intake', 'intent', 'resolver', 'runlock', 'pattern', 'composition', 'controller', 'outcome', 'state', 'validation', 'policy', 'kill', 'audit'].forEach(r => add(r, 'Every request passes the core pipeline'));
    if (p.agents.length) add('duslot', 'Hosts ' + p.agents.length + ' project workload(s)');
    if (steps.some(s => s.type === 'tool')) {
      add('policy', 'Tool calls are authorized');
      add('tool', 'Calls ' + p.tools.length + ' registered tool(s)');
      add('extslot', 'Reaches ' + Contract.systems(p).length + ' system(s) of record');
      add('armor', 'Tool output is screened')
    }
    if (steps.some(s => s.type === 'model')) {
      add('model', 'Model-drafted steps');
      add('armor', 'Model I/O is screened')
    }
    if (steps.some(s => s.type === 'rule')) add('validation', 'Deterministic business rules');
    if (steps.some(s => s.type === 'human')) add('hitl', 'Human approval gates');
    if (steps.some(s => s.type === 'call') || p.workflows.some(w => w.agent === 'workflow_engine')) {
      add('taskresolver', 'Delegated tasks');
      add('workflowengine', 'Business process owns the case');
      add('bridge', 'Translate delegated task outcome')
    }
    if (p.lifecycle) {
      ['candidate', 'certification', 'registry', 'sandbox'].forEach(r => add(r, 'Governed artifact lifecycle'))
    }
    return need;
  }
  const PATHS = [
    ["intake", "intent"],
    ["intent", "resolver"],
    ["resolver", "runlock"],
    ["runlock", "pattern"],
    ["pattern", "composition"],
    ["composition", "controller"],
    ["controller", "validation"],
    ["validation", "outcome"],
    ["controller", "state"],
    ["controller", "duslot"],
    ["controller", "policy"],
    ["policy", "tool"],
    ["tool", "extslot"],
    ["tool", "armor"],
    ["policy", "model"],
    ["model", "armor"],
    ["controller", "hitl"],
    ["workflowengine", "taskresolver"],
    ["taskresolver", "intake"],
    ["outcome", "bridge"],
    ["bridge", "taskresolver"],
    ["taskresolver", "workflowengine"],
    ["controller", "sandbox"],
    ["validation", "audit"],
    ["kill", "controller"],
    ["candidate", "certification"],
    ["certification", "registry"],
    ["runlock", "registry"]
  ];
  const PIPE = ['intake', 'intent', 'resolver', 'runlock', 'pattern', 'composition', 'controller', 'validation', 'outcome'];

  function fit(arch, p) {
    const map = Harness.roleMap(arch),
      need = requiredRoles(p),
      rows = [],
      issues = [];
    for (const [role, why] of need) {
      const components = (map[role] || []).map(id => arch.components.find(c => c.id === id));
      const ok = components.length === 1;
      if (!ok) issues.push({
        role,
        reason: components.length ? 'Ambiguous role providers' : 'Missing role provider'
      });
      rows.push({
        role,
        label: arch.roles?.[role] || role,
        why,
        components,
        ok
      });
      if (components.some(c => (c.interface_version || '1.0') !== (p.harness_contract || '1.0'))) issues.push({
        role,
        reason: 'Interface version incompatible'
      });
    }
    if ((arch.interface_version || '1.0') !== (p.harness_contract || '1.0')) issues.push({
      role: 'contract',
      reason: 'Harness contract version incompatible'
    });
    const reachable = (from, to, types, blocked = new Set()) => {
      if (!from || !to || blocked.has(from) || blocked.has(to)) return false;
      const q = [from],
        seen = new Set(q);
      while (q.length) {
        const v = q.shift();
        if (v === to) return true;
        for (const e of arch.connections)
          if (e.from === v && types.includes(e.type) && !blocked.has(e.to) && !seen.has(e.to)) {
            seen.add(e.to);
            q.push(e.to)
          }
      }
      return false
    };
    const main = new Set(PIPE),
      provider = r => map[r]?.length === 1 ? map[r][0] : null;
    for (const [from, to] of PATHS) {
      if (!need.has(from) || !need.has(to) || !provider(from) || !provider(to)) continue;
      const pipeline = main.has(from) && main.has(to),
        types = pipeline ? ['request'] : ['request', 'control', 'data', 'async', 'lifecycle'];
      if (!reachable(provider(from), provider(to), types)) issues.push({
        role: from + ' → ' + to,
        reason: 'Missing directed connection'
      });
    }
    for (const gate of ['runlock', 'validation'])
      if (provider(gate) && reachable(provider('intake'), provider('outcome'), ['request'], new Set([provider(gate)]))) issues.push({
        role: gate,
        reason: 'Mandatory gate bypass'
      });
    return {
      rows,
      missing: issues,
      ok: !issues.length,
      systems: Contract.systems(p),
      agents: p.agents
    };
  }
  /* Map an engine event to the diagram node ids it lights up. */
  function nodesFor(arch, e, p) {
    const map = Harness.roleMap(arch),
      ids = [...(map[e.role] || [])],
      add = x => {
        if (x && !ids.includes(x)) ids.push(x)
      };
    (e.via || []).forEach(role => (map[role] || []).forEach(add)); /* hops the event passes through (topic, gateway, channel) */
    add(agentFor(e, p));
    if (e.role === 'tool' && e.system) {
      (map.extslot || []).forEach(add);
      add(sysId(e.system))
    }
    return ids; /* order: harness component(s), executing agent, system of record (most specific last) */
  }
  /* The project agent that executes an event: explicit on workload start, otherwise the owner of
     the event's workflow step (harness-owned checks inside a step do not light the agent). */
  function agentFor(e, p) {
    if (e.role === 'duslot' && e.agent) return agentId(e.agent);
    if (!p || !e.step_key || !e.owner) return null;
    const w = p.workflows.find(x => x.id === e.step_key.split('/')[0]),
      ag = w && p.agents.find(x => x.id === w.agent);
    return ag && ag.name === e.owner ? agentId(ag.id) : null;
  }
  /* Components a project touches at all (for focus/dimming). */
  /* Components a project touches at all (for focus/dimming): required roles, the entry hops
     every request passes (channel, gateway) and the task topic when a process delegates to agents. */
  function usedNodes(arch, p) {
    const map = Harness.roleMap(arch),
      s = new Set(),
      roles = [...requiredRoles(p).keys(), 'channel', 'gateway'];
    if (p.workflows.some(w => w.agent === 'workflow_engine' && w.steps.some(x => x.type === 'call' && p.workflows.find(c => c.id === x.workflow)?.agent !== 'workflow_engine'))) roles.push('tasktopic');
    for (const r of roles)(map[r] || []).forEach(x => s.add(x));
    p.agents.forEach(a => s.add(agentId(a.id)));
    Contract.systems(p).forEach(x => s.add(sysId(x.name)));
    return s
  }
  return {
    requiredRoles,
    fit,
    nodesFor,
    agentFor,
    usedNodes,
    sysId,
    agentId
  };
})();

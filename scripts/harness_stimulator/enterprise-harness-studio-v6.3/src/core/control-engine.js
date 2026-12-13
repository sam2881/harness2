/* Synthetic evaluators; never imply real identity or production control enforcement. */
window.ControlEngine = (() => {
  const specs = [
    ['request', 'intake', 'Typed request validation'],
    ['identity', 'intake', 'Identity and entitlement'],
    ['tenant', 'policy', 'Tenant/domain isolation'],
    ['residency', 'policy', 'Approved residency'],
    ['release', 'runlock', 'Release binding'],
    ['kill', 'kill', 'Kill switch'],
    ['revocation', 'policy', 'Live policy revocation'],
    ['effect', 'policy', 'Allowed tool effect'],
    ['toolversion', 'tool', 'Registered tool version'],
    ['screen', 'armor', 'Content screening fixture'],
    ['approval', 'hitl', 'Independent decision'],
    ['budget', 'controller', 'Execution budgets'],
    ['sandbox', 'sandbox', 'Sandbox restriction'],
    ['lease', 'state', 'Stale attempt fencing'],
    ['output', 'validation', 'Output validation'],
    ['evidence', 'audit', 'Evidence completeness']
  ];
  const definitions = specs.map(([id, component, title]) => ({
    id,
    component,
    title,
    purpose: 'Synthetic ' + title.toLowerCase() + ' evaluation'
  }));
  const result = (id, ok, detail = {}) => ({
    id,
    component: definitions.find(d => d.id === id).component,
    ok: !!ok,
    detail
  });

  function request(cap, req) {
    const invalid = [];
    if (!req || typeof req !== 'object' || Array.isArray(req)) return result('request', false, {
      invalid: ['request object required']
    });
    for (const k of Object.keys(req))
      if (!cap.inputs.some(f => f.id === k)) invalid.push(k);
    for (const f of cap.inputs) {
      const v = req[f.id];
      if (v === undefined) {
        if (f.required) invalid.push(f.id);
        continue
      }
      if (typeof v !== f.type || f.type === 'string' && !v.trim() || f.type === 'number' && !Number.isFinite(v)) invalid.push(f.id)
    }
    return result('request', !invalid.length, {
      invalid
    })
  }

  function release(p) {
    return result('release', p.release.state === 'SIMULATION_ONLY', {
      id: p.release.id,
      version: p.release.version
    })
  }

  function effect(t) {
    return result('effect', !!t && ['READ', 'DRAFT'].includes(t.effect), {
      effect: t?.effect || null
    })
  }

  function screen(fault) {
    return result('screen', fault !== 'unsafe_content', {
      synthetic: true,
      fixture: fault || 'normal'
    })
  }

  function evaluate(name, f = {}) {
    switch (name) {
      case 'request':
        return request(f.cap, f.request);
      case 'release':
        return release(f.project);
      case 'effect':
        return effect(f.tool);
      case 'screen':
        return screen(f.fault);
      case 'identity':
        return result(name, f.authenticated === true && f.entitled === true);
      case 'tenant':
        return result(name, !!f.tenant && f.tenant === f.expected);
      case 'residency':
        return result(name, !!f.region && f.region === f.expected);
      case 'kill':
        return result(name, !f.killed);
      case 'revocation':
        return result(name, !f.revoked);
      case 'toolversion':
        return result(name, !!f.version && f.version === f.approved);
      case 'approval':
        return result(name, ['approve', 'reject'].includes(f.decision) && !!f.reviewer && f.reviewer !== f.initiator, {
          decision: f.decision
        });
      case 'budget':
        return result(name, f.steps <= 300 && (f.tools ?? 0) <= (f.maxTools ?? 20) && (f.models ?? 0) <= (f.maxModels ?? 10), f);
      case 'sandbox':
        return result(name, f.isolated === true && !f.network);
      case 'lease':
        return result(name, Number.isInteger(f.attempt) && f.attempt === f.activeAttempt);
      case 'output':
        return result(name, ['SUCCEEDED', 'DENIED', 'REROUTE', 'NEEDS_HUMAN', 'FAILED'].includes(f.status) && f.valid !== false);
      case 'evidence':
        return result(name, !!f.traceId && f.events > 0 && f.complete !== false);
      default:
        throw Error('Unknown control ' + name)
    }
  }
  return {
    definitions,
    evaluate,
    request,
    release,
    effect,
    screen
  };
})();

/* Independent expectations; isolated batch tests use a real synthetic factory preparation. */
window.Simulate = (() => {
  function expected(s) {
    if (s.expected) return s.expected;
    if (s.id === 'happy' || s.duplicate) return 'SUCCEEDED';
    if (s.missing) return 'DENIED';
    if (s.fault) return 'FAILED';
    if (s.reject) return 'not SUCCEEDED';
    return null
  }

  function check(s, r) {
    const e = expected(s);
    if (s.fault && !r.faultReached) return {
      verdict: 'not reached',
      expected: e
    };
    if (s.override && !r.overrideReached) return {
      verdict: 'not reached',
      expected: e || '—'
    };
    if (!e) return {
      verdict: 'observed',
      expected: '—'
    };
    /* Process-owned case: a harness control or fault surfaces as a denied/failed external task.
       If the process routes that task outcome to another path, the expectation is met at the task. */
    const atTask = s.fault || ['unauthenticated', 'unentitled', 'wrong_tenant', 'wrong_region', 'killed', 'revoked', 'stale_worker', 'invalid_output', 'bad_tool_version', 'unsafe', 'revoke_at'].some(k => s[k]);
    if (r.bpmn && atTask && ['DENIED', 'FAILED'].includes(e) && r.status !== e) {
      if (!r.harnessEntered) return {
        verdict: 'not reached',
        expected: e + ' (no task reached the harness)'
      };
      if (r.tasks.some(t => t.status === e)) return {
        verdict: 'pass',
        expected: e + ' at task · handled by process'
      }
    }
    const ok = e === 'not SUCCEEDED' ? r.status !== 'SUCCEEDED' : r.status === e;
    return {
      verdict: ok ? 'pass' : 'FAIL',
      expected: e
    }
  }

  function run(p, c, s, architecture = globalThis.HARNESS_REFERENCE) {
    const registry = ArtifactRegistry.create();
    if (p.lifecycle?.runtime_capabilities.includes(c.id)) {
      const f = p.capabilities.find(x => x.id === p.lifecycle.factory_capability);
      Engine.run(Engine.create(p, f, {
        id: 'prepare'
      }, Contract.request(f, {}), {
        registry,
        architecture
      }), true)
    }
    return Engine.run(Engine.create(p, c, s, Contract.request(c, s), {
      registry,
      architecture
    }), true)
  }

  function all(p, architecture = globalThis.HARNESS_REFERENCE) {
    const out = [];
    for (const c of p.capabilities)
      for (const s of Contract.scenarios(p, c)) {
        const r = run(p, c, s, architecture);
        out.push({
          capability: c.id,
          scenario: s.id,
          label: s.label,
          status: r.status,
          events: r.trace.length,
          ...check(s, r)
        })
      }
    return out
  }
  return {
    run,
    all,
    expected,
    check
  };
})();

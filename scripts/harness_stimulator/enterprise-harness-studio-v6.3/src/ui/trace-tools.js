/* Trace tools for the simulator: event classification, breakpoints ("run to"), business-step
   grouping, OpenTelemetry-style export and scenario comparison. Pure functions, no DOM, so they
   are tested in Node and reused by the UI. */
window.TraceTools = (() => {
  const HANDOFF = new Set(['workflowengine', 'taskresolver', 'bridge', 'duslot', 'outcome']);
  const LIFECYCLE = new Set(['candidate', 'certification', 'registry']);

  /* What kind of work an event represents. Harness-owned checks are "control"; everything else
     is a business step a reviewer usually cares about. */
  function kind(ev) {
    if (ev.role === 'hitl') return 'human';
    if (ev.role === 'tool' && ev.system) return 'tool';
    if (ev.role === 'model') return 'model';
    if (HANDOFF.has(ev.role)) return 'handoff';
    if (LIFECYCLE.has(ev.role)) return 'lifecycle';
    if (ev.owner && ev.owner !== 'Harness') return 'agent';
    return 'control';
  }
  const business = ev => kind(ev) !== 'control' || issue(ev);

  /* A denial, failure or failed check: the events an operator jumps to first. */
  function issue(ev) {
    const d = ev.detail || {};
    return d.ok === false || ['DENIED', 'FAILED', 'NEEDS_HUMAN', 'REROUTE'].includes(d.status);
  }

  const KINDS = {
    human: 'Human decision',
    tool: 'Tool call',
    model: 'Model call',
    handoff: 'Hand-off',
    lifecycle: 'Release lifecycle',
    agent: 'Agent step',
    control: 'Harness control'
  };

  /* Breakpoints for "Run to". Each predicate is tested on every newly recorded event. */
  const STOPS = [
    ['decision', 'next human decision', ev => ev.role === 'hitl'],
    ['issue', 'next denial or failure', issue],
    ['tool', 'next tool call', ev => kind(ev) === 'tool'],
    ['model', 'next model call', ev => kind(ev) === 'model'],
    ['agent', 'next agent step', ev => ['agent', 'tool', 'model'].includes(kind(ev))],
    ['handoff', 'next hand-off', ev => kind(ev) === 'handoff'],
    ['step', 'next workflow step', (ev, prev) => !!ev.step_key && ev.step_key !== prev?.step_key]
  ];
  const stop = id => STOPS.find(s => s[0] === id);

  /* Consecutive events of one workflow step form a group; events outside a step group by phase. */
  function groups(trace) {
    const out = [];
    trace.forEach((ev, i) => {
      const key = ev.step_key || (i === 0 || !trace[i - 1].step_key ? (out.at(-1)?.key || 'pipeline') : 'handback');
      let g = out.at(-1);
      if (!g || g.key !== key) out.push(g = {
        key,
        items: []
      });
      g.items.push(i);
    });
    const BACK = ['outcome', 'bridge', 'taskresolver', 'workflowengine'];
    const has = (g, f) => g.items.some(i => f(trace[i]));
    for (const g of out) g.title = g.key.includes('/') ? g.key.replace('/', ' › ') :
      has(g, e => /^Start process instance/.test(e.label)) ? 'Process start' :
      has(g, e => /^Process instance ended/.test(e.label)) ? 'Process end' :
      has(g, e => BACK.includes(e.role)) ? 'Hand-back and outcome' : 'Harness pipeline';
    return out;
  }

  /* OpenTelemetry-style JSON (OTLP shape): one root span per run, one child span per group,
     one span event per trace event. Times are synthetic: 10 ms per event, marked as such. */
  function otel(run, meta = {}) {
    const hex = (s, n) => {
      let h = 2166136261;
      const out = [];
      for (let k = 0; out.length < n; k++) {
        for (const c of s + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
        out.push(h.toString(16).padStart(8, '0'));
      }
      return out.join('').slice(0, n);
    };
    const traceId = hex(run.traceId || 'trace', 32),
      t0 = Date.UTC(2026, 0, 1) * 1e6,
      ns = i => String(t0 + i * 1e7),
      attr = o => Object.entries(o).filter(([, v]) => v != null && v !== '').map(([key, v]) => ({
        key,
        value: typeof v === 'number' ? { intValue: v } : typeof v === 'boolean' ? { boolValue: v } : { stringValue: String(v) }
      }));
    const root = hex(traceId + 'root', 16),
      last = run.trace.length;
    const spans = [{
      traceId, spanId: root, name: `${meta.capability || run.cap?.id || 'run'} · ${meta.scenario || run.scenario?.id || ''}`.trim(),
      kind: 1, startTimeUnixNano: ns(0), endTimeUnixNano: ns(last),
      status: { code: run.status === 'SUCCEEDED' ? 1 : ['FAILED', 'DENIED'].includes(run.status) ? 2 : 0, message: run.status },
      attributes: attr({ 'harness.project': meta.project, 'harness.capability': meta.capability, 'harness.scenario': meta.scenario,
        'harness.outcome': run.status, 'harness.synthetic': true, 'harness.events': last })
    }];
    for (const g of groups(run.trace)) {
      const first = g.items[0], end = g.items.at(-1) + 1, evs = g.items.map(i => run.trace[i]);
      spans.push({
        traceId, spanId: hex(traceId + g.key + first, 16), parentSpanId: root, name: g.title, kind: 1,
        startTimeUnixNano: ns(first), endTimeUnixNano: ns(end),
        status: { code: evs.some(issue) ? 2 : 0 },
        attributes: attr({ 'harness.step': g.key, 'harness.owner': evs.find(e => e.owner !== 'Harness')?.owner || 'Harness' }),
        events: evs.map((ev, k) => ({
          timeUnixNano: ns(first + k), name: ev.label,
          attributes: attr({ 'event.sequence': ev.sequence, 'event.kind': kind(ev), 'harness.role': ev.role, 'event.owner': ev.owner,
            'tool.name': ev.tool, 'system.name': ev.system, 'agent.id': ev.agent, 'net.protocol': ev.protocol,
            'event.issue': issue(ev) || null, 'event.detail': JSON.stringify(ev.detail ?? {}) })
        }))
      });
    }
    return {
      resourceSpans: [{
        resource: { attributes: attr({ 'service.name': 'agent-harness-studio', 'deployment.environment': 'synthetic-simulation' }) },
        scopeSpans: [{ scope: { name: 'agent-harness-studio.simulator', version: meta.version || '' }, spans }]
      }]
    };
  }

  /* Compare two runs on their business steps: longest common subsequence of step labels,
     first divergence and what each run did that the other did not. */
  function compare(a, b) {
    const pick = run => run.trace.filter(business).map(ev => ({ key: (ev.step_key || ev.role) + '|' + ev.label, ev }));
    const A = pick(a), B = pick(b), n = A.length, m = B.length;
    const T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--) T[i][j] = A[i].key === B[j].key ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    const rows = [];
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && A[i].key === B[j].key) rows.push({ same: true, a: A[i++].ev, b: B[j++].ev });
      else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) rows.push({ a: A[i++].ev });
      else rows.push({ b: B[j++].ev });
    }
    const firstDiff = rows.findIndex(r => !r.same);
    return {
      rows, firstDiff, common: T[0][0],
      onlyA: rows.filter(r => r.a && !r.b).length, onlyB: rows.filter(r => r.b && !r.a).length,
      outcomes: [a.status, b.status]
    };
  }

  return { kind, KINDS, issue, business, STOPS, stop, groups, otel, compare };
})();

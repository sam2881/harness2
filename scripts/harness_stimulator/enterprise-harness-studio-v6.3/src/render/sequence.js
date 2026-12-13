/* Sequence view of a simulation trace: who talks to whom, in order. Used by the simulator,
   the developer guide (Mermaid) and the draw.io export. */
window.Sequence = (() => {
  const LANES = [
    ['channel', 'Channel / caller'],
    ['bpm', 'Business process (BPM)'],
    ['resolver', 'Task Resolver / Bridge'],
    ['gateway', 'API gateway'],
    ['harness', 'Harness pipeline'],
    ['controls', 'Policy, screening & validation'],
    ['agent', 'Project agent (DU)'],
    ['model', 'Model gateway'],
    ['tool', 'Tool gateway'],
    ['systems', 'Systems of record'],
    ['human', 'Human reviewer'],
    ['state', 'State & evidence']
  ];
  const ROLE = {
    workflowengine: 'bpm',
    taskresolver: 'bpm',
    intake: 'harness',
    intent: 'harness',
    resolver: 'harness',
    runlock: 'harness',
    pattern: 'harness',
    composition: 'harness',
    controller: 'harness',
    outcome: 'harness',
    policy: 'controls',
    armor: 'controls',
    validation: 'controls',
    duslot: 'agent',
    model: 'model',
    tool: 'tool',
    hitl: 'human',
    state: 'state'
  };
  /* Turn a trace into messages between lanes. */
  function messages(trace) {
    const out = [];
    for (const e of trace) {
      const lane = ROLE[e.role] || 'harness',
        known = k => LANES.some(x => x[0] === k),
        from = known(e.source) ? e.source : lane,
        to = known(e.destination) ? e.destination : lane;
      out.push({
        from,
        to,
        label: e.label,
        seq: e.sequence,
        role: e.role,
        event: e
      });
      if (e.role === 'tool' && e.system) {
        out.push({
          from: 'tool',
          to: 'systems',
          label: e.system,
          seq: e.sequence,
          sub: true
        });
        out.push({
          from: 'systems',
          to: 'tool',
          label: 'Synthetic result',
          seq: e.sequence,
          sub: true,
          ret: true
        })
      }
    }
    return out
  }

  function lanes(msgs) {
    const used = new Set(msgs.flatMap(m => [m.from, m.to]));
    return LANES.filter(([k]) => used.has(k))
  }
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function svg(trace, upto = trace.length - 1, full = trace) {
    const all = messages(full),
      ls = lanes(all),
      idx = new Map(ls.map(([k], i) => [k, i])),
      LW = 150,
      X0 = 20,
      TOP = 58,
      RH = 30;
    const msgs = messages(trace.slice(0, upto + 1)),
      W = X0 * 2 + ls.length * LW,
      H = TOP + msgs.length * RH + 30,
      cx = k => X0 + idx.get(k) * LW + LW / 2;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Math.max(H,140)}" width="${W}" height="${Math.max(H,140)}" style="font-family:Inter,Segoe UI,Arial,sans-serif"><defs><marker id="sq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#3F4A5A"/></marker><marker id="sqh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#F59E0B"/></marker></defs>`;
    ls.forEach(([k, n]) => {
      const x = cx(k);
      s += `<rect x="${x-LW/2+8}" y="8" width="${LW-16}" height="36" rx="8" fill="#0F1B33"/><text x="${x}" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${esc(n.length>22?n.slice(0,21)+'…':n)}</text><line x1="${x}" y1="44" x2="${x}" y2="${Math.max(H,140)-6}" stroke="#C9D1DD" stroke-dasharray="4 4"/>`
    });
    msgs.forEach((m, i) => {
      const y = TOP + i * RH + 12,
        a = cx(m.from),
        b = cx(m.to),
        cur = m.seq === trace[upto]?.sequence && !m.sub,
        col = cur ? '#F59E0B' : m.sub ? '#8A96A6' : '#3F4A5A',
        mk = cur ? 'sqh' : 'sq';
      if (a === b) s += `<path d="M${a},${y-6} h28 v12 h-26" fill="none" stroke="${col}" stroke-width="${cur?2.4:1.3}" marker-end="url(#${mk})"/><text x="${a+34}" y="${y+3}" font-size="10.5" fill="${cur?'#B45309':'#1F2A37'}" font-weight="${cur?700:500}">${m.sub?'':m.seq+'. '}${esc(m.label.length>48?m.label.slice(0,47)+'…':m.label)}</text>`;
      else {
        const lx = Math.min(a, b) + 8;
        s += `<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="${col}" stroke-width="${cur?2.4:1.3}" ${m.ret||m.sub?'stroke-dasharray="4 3"':''} marker-end="url(#${mk})"/><text x="${lx}" y="${y-5}" font-size="10.5" fill="${cur?'#B45309':'#1F2A37'}" font-weight="${cur?700:500}">${m.sub?'':m.seq+'. '}${esc(m.label.length>40?m.label.slice(0,39)+'…':m.label)}</text>`
      }
      if (cur) s += `<rect x="2" y="${y-14}" width="${W-4}" height="24" rx="6" fill="#F59E0B" opacity=".08"/>`
    });
    return s + '</svg>'
  }

  function mermaid(trace) {
    const msgs = messages(trace),
      ls = lanes(msgs),
      name = Object.fromEntries(LANES);
    let m = '```mermaid\nsequenceDiagram\n  autonumber\n';
    for (const [k] of ls) m += `  participant p_${k} as ${name[k].replace(/[;#]/g,' ')}\n`;
    for (const x of msgs) m += `  p_${x.from}${x.ret?'-->>':'->>'}p_${x.to}: ${String(x.label).replace(/[;#:]/g,' ')}\n`;
    return m + '```\n'
  }
  return {
    LANES,
    messages,
    lanes,
    svg,
    mermaid
  };
})();

/* draw.io (diagrams.net) export. Uncompressed, editable mxfile with one page per view.
   Components carry their metadata as draw.io properties (Edit Data / Ctrl+M) and tooltips. */
window.DrawioExport = (() => {
  const x = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '&#xa;');
  const attrKey = k => k.replace(/[^A-Za-z0-9_]/g, '_');
  let seq = 0;
  const nid = p => p + '-' + (++seq);

  function page(name, cells, w, h) {
    return `<diagram id="${x(nid('page'))}" name="${x(name)}"><mxGraphModel dx="1400" dy="900" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${Math.ceil(w)}" pageHeight="${Math.ceil(h)}" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram>`
  }

  function vertex(id, label, style, g, parent = '1', props) {
    const geo = `<mxGeometry x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.w.toFixed(1)}" height="${g.h.toFixed(1)}" as="geometry"/>`;
    if (props) {
      const a = Object.entries(props).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => ` ${attrKey(k)}="${x(typeof v==='string'?v:JSON.stringify(v))}"`).join('');
      return `<UserObject id="${x(id)}" label="${x(label)}"${a}><mxCell style="${style}" vertex="1" parent="${x(parent)}">${geo}</mxCell></UserObject>`
    }
    return `<mxCell id="${x(id)}" value="${x(label)}" style="${style}" vertex="1" parent="${x(parent)}">${geo}</mxCell>`
  }

  function edge(id, from, to, label, style, pts = null) {
    const geo = pts && pts.length ? `<mxGeometry relative="1" as="geometry"><Array as="points">${pts.map(([px, py]) => `<mxPoint x="${+px.toFixed(1)}" y="${+py.toFixed(1)}"/>`).join('')}</Array></mxGeometry>` : '<mxGeometry relative="1" as="geometry"/>';
    return `<mxCell id="${x(id)}" value="${x(h(label||''))}" style="${style}" edge="1" parent="1" source="${x(from)}" target="${x(to)}">${geo}</mxCell>`
  }
  /* Keep the routed geometry: fixed exit/entry ports and the same waypoints as the SVG view. */
  const ports = (e, L) => {
    const A = L.nodes[e.from], B = L.nodes[e.to];
    if (!e.points || !A || !B) return '';
    const [sx, sy] = e.points[0], [tx, ty] = e.points.at(-1), f = v => +Math.min(1, Math.max(0, v)).toFixed(3);
    return `exitX=${f((sx - A.x) / A.w)};exitY=${f((sy - A.y) / A.h)};exitPerimeter=0;entryX=${f((tx - B.x) / B.w)};entryY=${f((ty - B.y) / B.h)};entryPerimeter=0;`
  };
  const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = (t, sub) => `<b>${h(t)}</b>${sub?'<br><font style="font-size:10px" color="#5F6B7A">'+h(sub)+'</font>':''}`;

  function archPage(name, arch, project, focus, L, edgeOn) {
    L = L || Layout.architecture(arch, project);
    const cells = [],
      idOf = {};
    cells.push(vertex(nid('title'), `<b style="font-size:20px">${h(L.title)}</b><br><font color="#5F6B7A">${h(name)} · v${h(L.version)}${project?' · '+h(project.project.name):''}</font>`, 'text;html=1;fillColor=none;strokeColor=none;align=left;verticalAlign=top;fontSize=12;', {
      x: 24,
      y: 10,
      w: 1200,
      h: 50
    }));
    for (const z of L.zones) {
      const st = z.style || 'plain',
        col = st === 'primary' ? '#3D63DD' : st === 'secondary' ? '#7A4FC9' : '#9AA8BC';
      cells.push(vertex(nid('zone'), `<b>${h(z.name.toUpperCase())}</b>  <font color="#6B7685">${h(z.description||'')}</font>`, `rounded=1;arcSize=2;whiteSpace=wrap;html=1;fillColor=${st==='primary'?'#F7F9FF':st==='secondary'?'#FBF9FF':'none'};strokeColor=${col};strokeWidth=1.6;${st==='primary'?'':'dashed=1;'}align=left;verticalAlign=top;spacingLeft=14;spacingTop=4;fontSize=11;fontColor=${col};`, z))
    }
    for (const b of L.bands) {
      const c = Theme.layers[b.color] || Theme.layers.slate,
        bid = 'layer-' + b.id;
      cells.push(vertex(bid, `<b>${h(b.name)}</b><br><font style="font-size:9px" color="${c.ink}"><b>${h(b.tag.toUpperCase())}</b></font>`, `rounded=1;arcSize=3;whiteSpace=wrap;html=1;container=1;collapsible=0;recursiveResize=0;fillColor=${c.fill};strokeColor=${c.stroke};align=left;verticalAlign=top;spacingLeft=10;spacingTop=2;fontSize=12;fontColor=#18212F;`, b, '1', {
        description: b.description
      }));
      for (const n of Object.values(L.nodes).filter(n => n.layer === b.id)) {
        const t = Theme.kinds[n.kind] || Theme.kinds.service,
          dim = focus && !focus.has(n.id),
          proj = n.kind === 'project-agent',
          id = 'n-' + n.id;
        idOf[n.id] = id;
        const cat = n.kind === 'extension' ? '＋ EXTENSION POINT' : n.category || '';
        const label = `<div style="text-align:left">${cat?`<font style="font-size:8px" color="${proj?'#DDF3E6':t.stroke}"><b>${h(cat)}</b></font><br>`:''}<b style="font-size:11.5px">${n.step?`<font color="#2B50C8">${n.step}.</font> `:''}${h(n.name)}</b><br><font style="font-size:9.5px" color="${proj?'#DDF3E6':'#5F6B7A'}">${h(n.sub||'')}</font>${(n.checks||[]).length?'<br><font style="font-size:9px">'+n.checks.map(c=>'<font color="#2E8B57">✓</font> '+h(c)).join('<br>')+'</font>':''}${n.tech&&!(n.checks||[]).length?`<br><font style="font-size:8.5px" color="${proj?'#FFFFFF':'#3F4A5A'}">[${h(n.tech)}]</font>`:''}</div>`;
        const style = `rounded=1;arcSize=8;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacingLeft=8;spacingTop=4;spacingRight=6;overflow=hidden;fillColor=${proj?'#2E8B57':n.kind==='extension'?'#F3FBF6':'#FFFFFF'};strokeColor=${t.stroke};strokeWidth=${n.project?2:1.4};fontColor=${proj?'#FFFFFF':'#1F2A37'};fontSize=11;shadow=1;${t.dashed?'dashed=1;':''}${dim?'opacity=30;textOpacity=40;':''}`;
        const r = n.ref || {},
          props = n.project ? (n.kind === 'project-agent' ? {
            type: 'Project workload',
            project: project.project.id,
            du: r.du,
            role: r.role,
            pattern: r.pattern
          } : {
            type: 'Project system',
            project: project.project.id,
            description: r.description,
            owner: r.owner,
            interface: r.interface,
            tools: (r.tools || []).join(', ')
          }) : {
            type: t.label,
            component_id: n.id,
            category: r.category,
            technology: r.technology,
            deployment: r.deployment,
            description: r.description,
            responsibilities: r.responsibilities,
            controls: r.controls,
            checks: (r.checks || []).join('; '),
            artifact: r.artifact,
            provides_roles: (r.provides || []).join(', '),
            example_input: r.interface?.input,
            example_output: r.interface?.output,
            tooltip: r.description
          };
        cells.push(vertex(id, label, style, {
          x: n.x - b.x,
          y: n.y - b.y,
          w: n.w,
          h: n.h
        }, bid, props))
      }
    }
    for (const e of L.edges) {
      const st = Theme.edges[e.type] || Theme.edges.data,
        dim = (focus && !(focus.has(e.from) && focus.has(e.to))) || (edgeOn && !edgeOn(e.type));
      cells.push(edge('e-' + e.id + '-' + (++seq), idOf[e.from], idOf[e.to], e.label, `${ports(e, L)}edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;endSize=5;strokeColor=${st.color};strokeWidth=${st.width};${st.dash?'dashed=1;dashPattern='+st.dash.replace(' ',' ')+';':''}fontSize=9;fontColor=#5F6B7A;labelBackgroundColor=#FFFFFF;${dim?'opacity=12;textOpacity=0;':''}`, e.points ? e.points.slice(1, -1) : null))
    }
    let lx = 24;
    const ly = L.height + 6;
    for (const [k, t] of Object.entries(Theme.kinds).filter(([k]) => project || !k.startsWith('project'))) {
      cells.push(vertex(nid('legend'), h(t.label), `rounded=1;whiteSpace=wrap;html=1;fillColor=${k==='project-agent'?t.fill:'#FFFFFF'};strokeColor=${t.stroke};fontColor=${t.text||'#1F2A37'};fontSize=10;${t.dashed?'dashed=1;':''}`, {
        x: lx,
        y: ly,
        w: 130,
        h: 24
      }));
      lx += 138
    }
    lx = 24;
    for (const [k, t] of Object.entries(Theme.edges).filter(([k]) => project || k !== 'binding')) {
      cells.push(edgePts(nid('lg'), '', `endArrow=block;endFill=1;html=1;strokeColor=${t.color};strokeWidth=${t.width};${t.dash?'dashed=1;':''}`, [lx, ly + 46], [lx + 40, ly + 46]), vertex(nid('lgt'), h(t.label), 'text;html=1;fillColor=none;strokeColor=none;fontSize=10;align=left;verticalAlign=middle;', {
        x: lx + 46,
        y: ly + 36,
        w: 170,
        h: 20
      }));
      lx += 230
    }
    return page(name, cells, L.width, L.height + 80);
  }

  function edgePts(id, label, style, a, b) {
    return `<mxCell id="${x(id)}" value="${x(h(label||''))}" style="${style}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${a[0]}" y="${a[1]}" as="sourcePoint"/><mxPoint x="${b[0]}" y="${b[1]}" as="targetPoint"/></mxGeometry></mxCell>`
  }

  function sequencePage(p, c, arch) {
    const r = Simulate.run(p, c, {
        id: 'happy'
      }, arch),
      msgs = Sequence.messages(r.trace),
      ls = Sequence.lanes(msgs),
      idx = new Map(ls.map(([k], i) => [k, i])),
      LW = 170,
      TOP = 70,
      RH = 30,
      cx = k => 24 + idx.get(k) * LW + LW / 2,
      H = TOP + msgs.length * RH + 40,
      cells = [];
    cells.push(vertex(nid('title'), `<b style="font-size:16px">Sequence · ${h(c.name)} (happy path)</b><br><font color="#5F6B7A">${h(p.project.name)} · generated from the simulator trace</font>`, 'text;html=1;fillColor=none;strokeColor=none;align=left;verticalAlign=top;', {
      x: 24,
      y: 0,
      w: 900,
      h: 44
    }));
    for (const [k, n] of ls) {
      const xx = cx(k);
      cells.push(vertex(nid('lane'), `<b>${h(n)}</b>`, 'rounded=1;whiteSpace=wrap;html=1;fillColor=#0F1B33;strokeColor=#0F1B33;fontColor=#FFFFFF;fontSize=11;', {
        x: xx - LW / 2 + 8,
        y: TOP - 26,
        w: LW - 16,
        h: 34
      }), edgePts(nid('ll'), '', 'endArrow=none;html=1;dashed=1;strokeColor=#C9D1DD;', [xx, TOP + 8], [xx, H]))
    }
    msgs.forEach((m, i) => {
      const y = TOP + 24 + i * RH,
        a = cx(m.from),
        b = cx(m.to);
      const style = `endArrow=block;endFill=1;html=1;strokeColor=${m.sub?'#8A96A6':'#3F4A5A'};${m.sub?'dashed=1;':''}fontSize=10;align=left;verticalAlign=bottom;labelBackgroundColor=none;`;
      const lbl = (m.sub ? '' : m.seq + '. ') + m.label;
      if (a === b) cells.push(edgePts(nid('m'), '', style, [a, y - 6], [a, y + 6]).replace('<mxGeometry relative="1" as="geometry">', `<mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="${a+26}" y="${y-6}"/><mxPoint x="${a+26}" y="${y+6}"/></Array>`), vertex(nid('ml'), h(lbl), 'text;html=1;fillColor=none;strokeColor=none;fontSize=10;align=left;verticalAlign=middle;', {
        x: a + 32,
        y: y - 10,
        w: 300,
        h: 20
      }));
      else cells.push(edgePts(nid('m'), lbl, style, [a, y], [b, y]))
    });
    return page('SEQ · ' + c.name.slice(0, 40), cells, 24 * 2 + ls.length * LW, H + 20)
  }

  function workflowPage(p, w) {
    const L = Layout.workflow(w),
      cells = [],
      agent = w.agent === 'workflow_engine' ? 'Business Process Engine' : (p.agents.find(a => a.id === w.agent) || {}).name;
    cells.push(vertex(nid('title'), h(`${w.name} · owner: ${agent}`), 'text;html=1;fillColor=none;strokeColor=none;fontSize=15;fontStyle=1;align=left;', {
      x: 0,
      y: -40,
      w: 900,
      h: 30
    }));
    for (const n of Object.values(L.nodes)) {
      const s = n.step,
        t = Theme.steps[s.type],
        shape = s.type === 'rule' ? 'rhombus;' : s.type === 'end' ? 'ellipse;' : s.type === 'call' ? 'shape=process;' : s.type === 'human' ? 'rounded=1;arcSize=40;' : 'rounded=1;';
      const sub = s.type === 'tool' ? 'tool · ' + (p.tools.find(x => x.id === s.tool) || {}).system : s.type === 'end' ? s.status : s.type === 'call' ? 'calls ' + s.workflow : s.type === 'rule' ? s.field + ' == ' + JSON.stringify(s.equals) : s.type;
      cells.push(vertex('s-' + w.id + '-' + s.id, html(s.label, sub), `${shape}whiteSpace=wrap;html=1;fillColor=${t.fill};strokeColor=${s.type==='end'?(Theme.outcome[s.status]||t.stroke):t.stroke};strokeWidth=1.5;fontSize=11;`, n, '1', {
        step_id: s.id,
        step_type: s.type,
        tool: s.tool,
        saves_fact: s.save,
        rule_field: s.field,
        expected: s.equals,
        outcome: s.status,
        example: s.example
      }))
    }
    for (const e of L.edges) cells.push(edge(nid('we'), 's-' + w.id + '-' + e.from, 's-' + w.id + '-' + e.to, e.label, `edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeColor=#7B8794;fontSize=10;labelBackgroundColor=#FFFFFF;${e.label==='no'||e.label==='reject'?'dashed=1;':''}`));
    return page('WF · ' + w.name.slice(0, 40), cells, L.width, L.height + 60);
  }
  const wrap = pages => `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile host="Enterprise Agent Harness v5" modified="${new Date().toISOString()}" agent="harness-simulator" version="24.0.0" type="device">${pages.join('')}</mxfile>\n`;
  const lens = (arch, kind) => {
    const sp = {
      request: t => t === 'request' || t === 'async' || t === 'binding',
      security: t => t === 'control' || t === 'request',
      data: t => t === 'data' || t === 'lifecycle'
    } [kind];
    let f = new Set();
    if (kind === 'request') arch.connections.filter(e => e.type === 'request' || e.type === 'async').forEach(e => {
      f.add(e.from);
      f.add(e.to)
    });
    if (kind === 'security') arch.components.filter(c => c.kind === 'security' || (c.checks || []).length || c.provides.some(r => ['policy', 'armor', 'validation', 'hitl'].includes(r)) || /sandbox/.test(c.id)).forEach(c => f.add(c.id));
    if (kind === 'data') arch.components.filter(c => c.kind === 'store' || c.provides.includes('state') || ['memory', 'context', 'events', 'artifacts', 'runlock', 'obs'].includes(c.id)).forEach(c => f.add(c.id));
    return [f, sp]
  };

  function harness(arch) {
    seq = 0;
    const [rq, rs] = lens(arch, 'request'), [sq, ss] = lens(arch, 'security'), [dq, ds] = lens(arch, 'data');
    return wrap([archPage('Logical architecture', arch), archPage('Request path view', arch, null, rq, null, rs), archPage('Security & control view', arch, null, sq, null, ss), archPage('Data & state view', arch, null, dq, null, ds), archPage('Physical deployment', arch, null, null, Layout.physical(arch))])
  }

  function project(arch, p) {
    seq = 0;
    return wrap([archPage('Project on harness', arch, p, Binding.usedNodes(arch, p)), archPage('Physical deployment', arch, p, Binding.usedNodes(arch, p), Layout.physical(arch, p)), archPage('Harness logical (full)', arch), ...p.capabilities.map(c => sequencePage(p, c, arch)), ...p.workflows.map(w => workflowPage(p, w))])
  }
  return {
    harness,
    project
  };
})();

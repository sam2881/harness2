/* Deterministic geometry shared by the SVG view and the draw.io export, so both always match.
   Rows of layers (side-by-side planes), optional zones framing several rows, cards sized by content,
   and orthogonal edge routes with port spreading. Optional project overlay adds project agents next to
   the DU slot and project systems next to the system connectors. */
window.Layout = (() => {
  const W = 1800,
    M = 24,
    HEAD = 70,
    ZT = 30,
    ZP = 14,
    LH = 40,
    LP = 12,
    G = 28,
    RG = 26,
    CARD = 104,
    MINW = 158,
    MAXW = 238;
  const cardH = c => CARD + (c.checks?.length ? 8 + c.checks.length * 14 : 0);

  function items(arch, project) {
    const map = Harness.roleMap(arch),
      it = new Map(arch.layers.map(l => [l.id, []]));
    for (const c of arch.components) it.get(c.layer)?.push({
      id: c.id,
      name: c.name,
      kind: c.kind,
      sub: c.tagline || c.technology || '',
      tech: c.technology,
      category: c.category,
      step: c.step,
      checks: c.checks || [],
      ref: c
    });
    let layers = arch.layers.map(l => ({
      ...l
    }));
    if (project) {
      const lay = role => arch.components.find(c => c.id === (map[role] || [])[0])?.layer;
      const agents = project.agents.map(a => ({
        id: Binding.agentId(a.id),
        name: a.du + ' · ' + a.name,
        kind: 'project-agent',
        sub: arch.physical_mode ? (a.deployment?.identity || 'Identity to confirm') + ' · ' + (a.deployment?.region || 'Region to confirm') : a.role,
        tech: arch.physical_mode ? (a.deployment?.hosting || 'Hosting to confirm') : a.pattern,
        category: 'PROJECT · ' + project.project.id,
        checks: [],
        ref: a,
        project: true
      }));
      const systems = Contract.systems(project).map(s => ({
        id: Binding.sysId(s.name),
        name: s.name,
        kind: 'project-system',
        sub: s.description || '',
        tech: s.interface || '',
        category: 'SYSTEM · ' + project.project.id,
        checks: [],
        ref: s,
        project: true
      }));
      const extra = [];
      const du = lay('duslot'),
        sy = lay('extslot');
      if (arch.physical_mode) {
        const row = Math.max(...layers.map(l => l.row)) + 1;
        for (let i = 0; i < agents.length; i++) {
          const ag = agents[i],
            id = 'du_deployment_' + i;
          it.set(id, [ag]);
          layers.push({
            id,
            name: project.agents[i].du + ' · ' + (project.agents[i].deployment?.hosting || 'Hosting to confirm'),
            tag: 'Common Harness SDK · ' + (project.agents[i].deployment?.environment || 'simulation'),
            row: row + Math.floor(i / 3),
            color: 'blue',
            project: true
          })
        }
      } else if (du) it.get(du).push(...agents);
      else extra.push(...agents);
      if (sy) it.get(sy).push(...systems);
      else extra.push(...systems);
      if (extra.length) {
        it.set('__project', extra);
        layers.push({
          id: '__project',
          name: 'Project: ' + project.project.name + ' (unbound)',
          tag: 'NO EXTENSION POINT IN HARNESS',
          row: Math.max(...layers.map(l => l.row)) + 1,
          color: 'green',
          description: 'Add a component that provides the duslot / extslot role.',
          project: true
        })
      }
    }
    return {
      it,
      layers
    };
  }

  const memo = new WeakMap();
  function architecture(arch, project, opts = {}) {
    if (opts.edgeFilter) return compute(arch, project, opts);
    let m = memo.get(arch);
    if (!m) memo.set(arch, m = new Map());
    const key = project ? JSON.stringify(project) : '';
    if (!m.has(key)) m.set(key, compute(arch, project, opts));
    return m.get(key)
  }

  function compute(arch, project, opts = {}) {
    const {
      it,
      layers
    } = items(arch, project), zoneOf = new Map();
    for (const z of arch.zones || [])
      for (const l of z.layers)
        if (!zoneOf.has(l)) zoneOf.set(l, z);
    const rows = [...new Set(layers.map(l => l.row))].sort((a, b) => a - b).map(r => layers.filter(l => l.row === r));
    const nodes = {},
      bands = [],
      zones = [];
    let y = HEAD,
      curZone = null,
      zoneStart = 0;
    const closeZone = () => {
      if (curZone) {
        y += ZP;
        zones.push({
          ...curZone,
          x: M,
          y: zoneStart,
          w: W - 2 * M,
          h: y - zoneStart
        });
        curZone = null;
        y += RG
      }
    };
    for (const row of rows) {
      const z = zoneOf.get(row[0].id) || null;
      if ((z?.id || null) !== (curZone?.id || null)) {
        closeZone();
        if (z) {
          curZone = z;
          zoneStart = y;
          y += ZT
        }
      }
      const inset = M + (curZone ? ZP : 0),
        avail = W - 2 * inset - (row.length - 1) * G;
      const weights = row.map(l => Math.max(1.6, (it.get(l.id) || []).length)),
        sum = weights.reduce((a, b) => a + b, 0);
      let x = inset,
        rowH = 0;
      const placed = [];
      row.forEach((l, i) => {
        const lw = i === row.length - 1 ? W - inset - x : Math.round(avail * weights[i] / sum),
          xs = it.get(l.id) || [];
        const cols = Math.max(1, Math.min(Math.max(xs.length, 1), Math.floor((lw - 2 * LP + G) / (MINW + G)))),
          cw = Math.min(MAXW, (lw - 2 * LP - (cols - 1) * G) / cols);
        let cy = y + LH,
          lineH = 0;
        xs.forEach((c, k) => {
          const col = k % cols;
          if (col === 0 && k > 0) {
            cy += lineH + G;
            lineH = 0
          }
          const h = cardH(c);
          lineH = Math.max(lineH, h);
          nodes[c.id] = {
            ...c,
            layer: l.id,
            x: x + LP + col * (cw + G),
            y: cy,
            w: cw,
            h
          }
        });
        const lh = LH + (xs.length ? cy + lineH - (y + LH) : 40) + LP;
        rowH = Math.max(rowH, lh);
        placed.push({
          l,
          x,
          w: lw
        });
        x += lw + G
      });
      for (const p of placed) bands.push({
        id: p.l.id,
        name: p.l.name,
        tag: p.l.tag || '',
        color: p.l.color || 'slate',
        description: p.l.description || '',
        x: p.x,
        y,
        w: p.w,
        h: rowH,
        project: !!p.l.project,
        zone: curZone?.id || null
      });
      // equalise card heights per visual line inside each band for a tidy grid
      y += rowH + RG
    }
    closeZone();
    const edges = arch.connections.filter(e => nodes[e.from] && nodes[e.to] && (!opts.edgeFilter || opts.edgeFilter(e))).map(e => ({
      ...e
    }));
    if (project) {
      const map = Harness.roleMap(arch),
        du = (map.duslot || [])[0],
        ex = (map.extslot || [])[0];
      for (const a of project.agents)
        if (du && nodes[du]) edges.push({
          id: 'b_' + a.id,
          from: du,
          to: Binding.agentId(a.id),
          label: 'hosts',
          type: 'binding',
          project: true
        });
      for (const s of Contract.systems(project))
        if (ex && nodes[ex]) edges.push({
          id: 'b_' + Binding.sysId(s.name),
          from: ex,
          to: Binding.sysId(s.name),
          label: 'binds',
          type: 'binding',
          project: true
        })
    }
    const tw = (t, px) => String(t || '').length * px;
    routeAll(nodes, edges, {
      head: HEAD,
      labels: [...bands.map(b => ({ x: b.x, y: b.y, w: Math.min(b.w, 20 + Math.max(tw(b.name, 7.6), tw(b.tag, 6.8))), h: LH - 4 })),
        ...zones.map(z => ({ x: z.x, y: z.y, w: Math.min(z.w, 30 + tw(z.name, 7.2) + tw(z.description, 5.4)), h: ZT - 4 }))]
    });
    return {
      width: W,
      height: y + M - RG,
      nodes,
      bands,
      zones,
      edges,
      title: arch.name,
      subtitle: arch.description,
      version: arch.version
    };
  }
  /* Physical view: the same components grouped by deployment target and hosting zone. */
  const PHYS = [
    ['enterprise', 'Enterprise & partner estate', /business|bpm|partner|enterprise network/i],
    ['edge', 'Managed edge & security services', /apigee|iam|policy service|model armor/i],
    ['runtime', 'Harness runtime project(s)', /cloud run|sandbox|vertex|semantic/i],
    ['data', 'Data, registry & operations services', /sql|storage|bigquery|registry|trace|monitoring|batch|worm/i]
  ];

  const pmemo = new WeakMap();
  function physical(arch, project) {
    let m = pmemo.get(arch);
    if (!m) pmemo.set(arch, m = new Map());
    const key = project ? JSON.stringify(project) : '';
    if (!m.has(key)) m.set(key, physicalLayout(arch, project));
    return m.get(key)
  }

  function physicalLayout(arch, project) {
    const groups = new Map(),
      zonesByTarget = new Map();
    const target = c => c.deployment_spec?.target || c.deployment || 'Unassigned';
    for (const c of arch.components) {
      const d = target(c);
      if (!groups.has(d)) groups.set(d, []);
      groups.get(d).push(c.id);
      if (PHYS.some(z => z[0] === c.deployment_spec?.zone)) zonesByTarget.set(d, c.deployment_spec.zone)
    }
    const zoneFor = d => zonesByTarget.get(d) || (PHYS.find(z => z[2].test(d)) || PHYS[2])[0];
    const layers = [],
      zones = PHYS.map(([id, name]) => ({
        id,
        name,
        description: '',
        layers: [],
        style: id === 'runtime' ? 'primary' : 'plain'
      }));
    let row = 1;
    for (const [zid] of PHYS) {
      const ds = [...groups.keys()].filter(d => zoneFor(d) === zid).sort((a, b) => groups.get(b).length - groups.get(a).length);
      let inRow = 0,
        load = 0;
      for (const d of ds) {
        const n = groups.get(d).length;
        if (inRow && (inRow >= 4 || load + n > 9)) {
          row++;
          inRow = 0;
          load = 0
        }
        const id = 'dep_' + layers.length;
        layers.push({
          id,
          name: d,
          tag: n + ' component' + (n > 1 ? 's' : ''),
          row,
          color: zid === 'runtime' ? 'blue' : zid === 'data' ? 'violet' : zid === 'edge' ? 'teal' : 'slate'
        });
        zones.find(z => z.id === zid).layers.push(id);
        inRow++;
        load += n
      }
      if (ds.length) row++
    }
    const lid = new Map(layers.map(l => [l.name, l.id]));
    const synth = {
      ...arch,
      physical_mode: true,
      layers,
      zones: zones.filter(z => z.layers.length),
      components: arch.components.map(c => ({
        ...c,
        layer: lid.get(target(c))
      }))
    };
    const L = architecture(synth, project);
    L.title = arch.name + ' — Physical deployment';
    L.subtitle = 'Proposed deployment map · DU hosting, identity and region from project metadata; common service placement is illustrative.';
    return L;
  }
  /* ---- orthogonal routing ---- */
  /* Obstacle-aware orthogonal routing on a grid (A* with bend and congestion costs).
     Obstacles: every card (inflated), band titles, zone titles and the diagram heading.
     Ports are spread along card edges so connectors leaving one card never share an exit.
     Edges already routed make cells more expensive, so later edges take parallel channels
     instead of stacking on top of each other. Deterministic: same input, same drawing. */
  const S = 8, PAD = 4, BEND = 10, BUSY = 14, CROSS = 2, TITLE = 40;

  function routeAll(nodes, edges, frame = {}) {
    const cards = Object.values(nodes);
    if (!cards.length) return;
    const W2 = Math.max(W, ...cards.map(n => n.x + n.w + M)), H2 = Math.max(...cards.map(n => n.y + n.h)) + 3 * M,
      cols = Math.ceil(W2 / S) + 1, rows = Math.ceil(H2 / S) + 1, N = cols * rows,
      blocked = new Uint8Array(N), soft = new Uint8Array(N), useH = new Uint8Array(N), useV = new Uint8Array(N),
      idx = (c, r) => r * cols + c,
      block = (x1, y1, x2, y2, into = blocked) => {
        /* a cell is blocked when its centre point lies inside the rectangle */
        for (let r = Math.max(0, Math.ceil(y1 / S)); r <= Math.min(rows - 1, Math.floor(y2 / S)); r++)
          for (let c = Math.max(0, Math.ceil(x1 / S)); c <= Math.min(cols - 1, Math.floor(x2 / S)); c++) into[idx(c, r)] = 1
      };
    for (const n of cards) block(n.x - PAD, n.y - PAD, n.x + n.w + PAD, n.y + n.h + PAD);
    for (const t of frame.labels || []) block(t.x, t.y, t.x + t.w, t.y + t.h, soft);
    block(0, 0, W2, (frame.head || 0) - 6);
    const kind = e => {
      const a = nodes[e.from], b = nodes[e.to];
      if (b.y >= a.y + a.h - 2) return 'down';
      if (a.y >= b.y + b.h - 2) return 'up';
      return b.x >= a.x ? 'right' : 'left'
    };
    const outs = {}, ins = {};
    for (const e of edges) {
      e.dir = kind(e);
      const sideOut = { down: 'b', up: 't', right: 'r', left: 'l' }[e.dir], sideIn = { down: 't', up: 'b', right: 'l', left: 'r' }[e.dir];
      (outs[e.from + sideOut] = outs[e.from + sideOut] || []).push(e);
      (ins[e.to + sideIn] = ins[e.to + sideIn] || []).push(e);
      e.sSide = sideOut; e.tSide = sideIn
    }
    /* port positions: spread along the side, ordered by where the other end lies, snapped to the grid */
    const spread = (lists, which, other) => {
      for (const [k, es] of Object.entries(lists)) {
        const n = nodes[k.slice(0, -1)], side = k.slice(-1), vertical = side === 't' || side === 'b';
        es.sort((p, q) => { const P = nodes[p[other]], Q = nodes[q[other]]; return vertical ? (P.x + P.w / 2) - (Q.x + Q.w / 2) : (P.y + P.h / 2) - (Q.y + Q.h / 2) });
        es.forEach((e, i) => {
          const t = (i + 1) / (es.length + 1), x = n.x + n.w * t, y = n.y + n.h * t;
          e[which] = vertical ? [Math.round(x / S) * S, side === 't' ? n.y : n.y + n.h, side] : [side === 'l' ? n.x : n.x + n.w, Math.round(y / S) * S, side]
        })
      }
    };
    spread(Object.fromEntries(Object.entries(outs)), 'sp', 'to');
    spread(Object.fromEntries(Object.entries(ins)), 'tp', 'from');
    const step = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0] };
    const exitCell = ([x, y, side]) => { const [dx, dy] = step[side], d = PAD + S + 2; return [Math.round((x + dx * d) / S), Math.round((y + dy * d) / S)] };
    /* A* over (cell, direction) with a binary heap */
    const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const search = (sc, sr, tc, tr, d0) => {
      const M4 = N * 4, g = G4.subarray(0, M4).fill(Infinity), from = F4.subarray(0, M4).fill(-1);
      let hn = 0;
      const push = (f, k) => { let i = hn++; while (i) { const p = (i - 1) >> 1; if (HF[p] <= f) break; HF[i] = HF[p]; HK[i] = HK[p]; i = p } HF[i] = f; HK[i] = k };
      const pop = () => { const k = HK[0], f = HF[--hn], kk = HK[hn]; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = -1, mf = f; if (l < hn && HF[l] < mf) { m = l; mf = HF[l] } if (r < hn && HF[r] < mf) m = r; if (m < 0) break; HF[i] = HF[m]; HK[i] = HK[m]; i = m } HF[i] = f; HK[i] = kk; return k };
      const heap = { get length() { return hn } };
      const h = (c, r) => Math.abs(c - tc) + Math.abs(r - tr);
      const s0 = idx(sc, sr) * 4 + d0; g[s0] = 0; push(h(sc, sr), s0);
      let n = 0;
      while (heap.length && n++ < 400000) {
        const k = pop(), cell = k >> 2, d = k & 3, c = cell % cols, r = (cell - c) / cols;
        if (c === tc && r === tr) { const out = []; let q = k; while (q >= 0) { out.push(q >> 2); q = from[q] } return out.reverse() }
        for (let nd = 0; nd < 4; nd++) {
          if ((nd ^ 1) === d) continue;
          const nc = c + DIRS[nd][0], nr = r + DIRS[nd][1];
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
          const ni = idx(nc, nr);
          if (blocked[ni] && !(nc === tc && nr === tr)) continue;
          const horiz = nd < 2, cost = 1 + (nd !== d ? BEND : 0) + soft[ni] * TITLE + (horiz ? useH[ni] : useV[ni]) * BUSY + (horiz ? useV[ni] : useH[ni]) * CROSS,
            nk = ni * 4 + nd, ng = g[k] + cost;
          if (ng < g[nk]) { g[nk] = ng; from[nk] = k; push(ng + h(nc, nr), nk) }
        }
      }
      return null
    };
    const G4 = new Float64Array(N * 4), F4 = new Int32Array(N * 4), HF = new Float64Array(N * 8), HK = new Int32Array(N * 8);
    const dirOf = side => ({ r: 0, l: 1, b: 2, t: 3 })[side];
    /* route short edges first so long ones go around them */
    const order = [...edges].sort((p, q) => (Math.abs(p.sp[0] - p.tp[0]) + Math.abs(p.sp[1] - p.tp[1])) - (Math.abs(q.sp[0] - q.tp[0]) + Math.abs(q.sp[1] - q.tp[1])));
    for (const e of order) {
      const [sc, sr] = exitCell(e.sp), [tc, tr] = exitCell(e.tp);
      let cells = null;
      if (sc >= 0 && sr >= 0 && tc >= 0 && tr >= 0 && sc < cols && tc < cols && sr < rows && tr < rows) {
        const sb = blocked[idx(sc, sr)], tb = blocked[idx(tc, tr)];
        blocked[idx(sc, sr)] = 0; blocked[idx(tc, tr)] = 0;
        cells = search(sc, sr, tc, tr, dirOf(e.sSide));
        blocked[idx(sc, sr)] = sb; blocked[idx(tc, tr)] = tb
      }
      let pts;
      if (cells) {
        const raw = [[e.sp[0], e.sp[1]], ...cells.map(k => [(k % cols) * S, Math.floor(k / cols) * S]), [e.tp[0], e.tp[1]]];
        for (let i = 1; i < cells.length; i++) { const a0 = cells[i - 1], b0 = cells[i]; if (Math.abs(a0 - b0) === 1) useH[b0] = Math.min(9, useH[b0] + 1), useH[a0] = Math.min(9, useH[a0] + 1); else useV[b0] = Math.min(9, useV[b0] + 1), useV[a0] = Math.min(9, useV[a0] + 1) }
        pts = simplify(raw)
      } else { pts = fallback(e, nodes); e.fallback = true }
      e.points = pts;
      e.d = path(pts);
      e.mx = (pts[0][0] + pts.at(-1)[0]) / 2; e.my = (pts[0][1] + pts.at(-1)[1]) / 2
    }
    placeLabels([...cards, ...(frame.labels || [])], edges)
  }
  /* Edge labels: centred above a horizontal segment that is long enough, not over a card and not
     over another label. If no segment qualifies the label is left off the canvas (still in the tooltip). */
  function placeLabels(cards, edges) {
    const boxes = [], hit = (r, q) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h;
    for (const e of [...edges].sort((p, q) => String(p.id).localeCompare(String(q.id)))) {
      e.lx = e.ly = null;
      if (!e.label) continue;
      const w = Math.min(e.label.length, 22) * 5.6 + 8, segs = [];
      for (let i = 1; i < e.points.length; i++) {
        const [x1, y1] = e.points[i - 1], [x2, y2] = e.points[i];
        if (y1 === y2 && Math.abs(x2 - x1) >= w + 16) segs.push([Math.abs(x2 - x1) + 1000, (x1 + x2) / 2, y1, 'h']);
        if (x1 === x2 && Math.abs(y2 - y1) >= 26) segs.push([Math.abs(y2 - y1), x1, (y1 + y2) / 2, 'v'])
      }
      segs.sort((p, q) => q[0] - p[0]);
      for (const [, cx, cy, o] of segs) {
        /* horizontal: centred above the line; vertical: beside the line, right then left */
        const tries = o === 'h' ? [[{ x: cx - w / 2, y: cy - 13, w, h: 12 }, cx, cy - 4, 'middle']] :
          [[{ x: cx + 4, y: cy - 6, w, h: 12 }, cx + 5, cy + 3, 'start'], [{ x: cx - 4 - w, y: cy - 6, w, h: 12 }, cx - 5, cy + 3, 'end']];
        const ok = tries.find(([r]) => !cards.some(n => hit(r, n)) && !boxes.some(q => hit(r, q)));
        if (ok) { boxes.push(ok[0]); e.lx = ok[1]; e.ly = ok[2]; e.la = ok[3]; break }
      }
    }
  }
  /* drop collinear points; keep the path orthogonal from port to port */
  function simplify(raw) {
    const p = [raw[0]];
    for (let i = 1; i < raw.length; i++) {
      const [x, y] = raw[i], [px, py] = p.at(-1);
      if (x !== px && y !== py) p.push(p.length === 1 ? [px, y] : [x, py]);
      p.push([x, y])
    }
    const out = [p[0]];
    for (let i = 1; i < p.length - 1; i++) {
      const [ax, ay] = out.at(-1), [bx, by] = p[i], [cx, cy] = p[i + 1];
      if ((ax === bx && bx === cx) || (ay === by && by === cy) || (ax === bx && ay === by)) continue;
      out.push(p[i])
    }
    out.push(p.at(-1));
    return out.filter((q, i) => !i || q[0] !== out[i - 1][0] || q[1] !== out[i - 1][1])
  }
  function fallback(e, nodes) {
    const a = nodes[e.from], b = nodes[e.to], [x1, y1] = e.sp, [x2, y2] = e.tp, ym = (y1 + y2) / 2;
    return [[x1, y1], [x1, ym], [x2, ym], [x2, y2]]
  }

  function path(pts, r = 7) {
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (i < pts.length - 1) {
        const [px, py] = pts[i - 1], [nx, ny] = pts[i + 1], d1 = Math.hypot(x - px, y - py), d2 = Math.hypot(nx - x, ny - y), rr = Math.min(r, d1 / 2, d2 / 2);
        if (rr < 1) {
          d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
          continue
        }
        const ax = x - (x - px) / d1 * rr,
          ay = y - (y - py) / d1 * rr,
          bx = x + (nx - x) / d2 * rr,
          by = y + (ny - y) / d2 * rr;
        d += ` L${ax.toFixed(1)},${ay.toFixed(1)} Q${x.toFixed(1)},${y.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`
      } else d += ` L${x.toFixed(1)},${y.toFixed(1)}`
    }
    return d
  }
  /* Simple centre-to-centre orthogonal path, used for simulation packets. */
  function hop(a, b) {
    const ax = a.x + a.w / 2,
      ay = a.y + a.h / 2,
      bx = b.x + b.w / 2,
      by = b.y + b.h / 2;
    return path([
      [ax, ay],
      [ax, (ay + by) / 2],
      [bx, (ay + by) / 2],
      [bx, by]
    ], 10)
  }

  function route(a, b) {
    const ac = {
        x: a.x + a.w / 2,
        y: a.y + a.h / 2
      },
      bc = {
        x: b.x + b.w / 2,
        y: b.y + b.h / 2
      };
    return {
      d: path([
        [ac.x, ac.y],
        [bc.x, bc.y]
      ]),
      mx: (ac.x + bc.x) / 2,
      my: (ac.y + bc.y) / 2
    }
  }
  /* Workflow flowchart: rank = longest path from entry (validated DAG). The "main path" (first
     outgoing branch from the entry) is the centre column; alternative branches sit to the right and
     outcomes that are only reached by exceptions sit in the far column, so edges never cut through boxes. */
  function workflow(w) {
    const steps = new Map(w.steps.map(s => [s.id, s])),
      out = s => {
        switch (s.type) {
          case 'rule':
            return [
              [s.on_true, 'yes'],
              [s.on_false, 'no']
            ];
          case 'human':
            return [
              [s.next, 'approve'], ...(s.on_reject ? [
                [s.on_reject, 'reject']
              ] : [])
            ];
          case 'call':
            return Object.entries(s.on).map(([k, v]) => [v, k]);
          case 'end':
            return [];
          default:
            return [
              [s.next, '']
            ]
        }
      };
    const rank = new Map([
      [w.entry, 0]
    ]);
    for (let changed = true, guard = 0; changed && guard < 300; guard++) {
      changed = false;
      for (const id of [...rank.keys()])
        for (const [t] of out(steps.get(id))) {
          const r = rank.get(id) + 1;
          if (!rank.has(t) || rank.get(t) < r) {
            rank.set(t, r);
            changed = true
          }
        }
    }
    const main = new Set();
    for (let id = w.entry; id && !main.has(id);) {
      main.add(id);
      const o = out(steps.get(id));
      id = o.length ? o[0][0] : null
    }
    const col = new Map(),
      used = new Set(),
      NW = 220,
      NH = 56,
      GX = 60,
      GY = 40;
    const ids = w.steps.map(s => s.id).filter(id => rank.has(id)).sort((a, b) => rank.get(a) - rank.get(b));
    for (const id of ids) {
      let c = main.has(id) ? 0 : steps.get(id).type === 'end' ? 2 : 1;
      while (used.has(c + ':' + rank.get(id))) c++;
      col.set(id, c);
      used.add(c + ':' + rank.get(id))
    }
    const cols = Math.max(...col.values()) + 1,
      nodes = {};
    for (const id of ids) nodes[id] = {
      id,
      step: steps.get(id),
      x: 20 + col.get(id) * (NW + GX),
      y: 20 + rank.get(id) * (NH + GY),
      w: NW,
      h: NH
    };
    const edges = [];
    for (const s of w.steps)
      for (const [t, label] of out(s)) {
        const a = nodes[s.id],
          b = nodes[t];
        if (!a || !b) continue;
        let d, mx, my;
        if (col.get(s.id) === col.get(t) && rank.get(t) === rank.get(s.id) + 1) {
          d = `M${a.x+a.w/2},${a.y+a.h} L${b.x+b.w/2},${b.y}`;
          mx = a.x + a.w / 2 + 6;
          my = (a.y + a.h + b.y) / 2 + 4
        } else if (col.get(s.id) === col.get(t)) {
          const x = a.x - 18;
          d = `M${a.x},${a.y+a.h/2} C${x-20},${a.y+a.h/2} ${x-20},${b.y+b.h/2} ${b.x},${b.y+b.h/2}`;
          mx = x - 34;
          my = (a.y + b.y) / 2 + a.h / 2
        } else if (col.get(t) > col.get(s.id)) {
          const x1 = a.x + a.w,
            y1 = a.y + a.h / 2,
            x2 = b.x + b.w / 2,
            y2 = b.y;
          d = b.y > a.y ? `M${x1},${y1} C${x2},${y1} ${x2},${y1} ${x2},${y2}` : `M${x1},${y1} C${x1+40},${y1} ${b.x-40},${b.y+b.h/2} ${b.x},${b.y+b.h/2}`;
          mx = x1 + 10;
          my = y1 - 5
        } else {
          const x1 = a.x,
            y1 = a.y + a.h / 2,
            x2 = b.x + b.w,
            y2 = b.y + b.h / 2;
          d = `M${x1},${y1} C${x1-40},${y1} ${x2+40},${y2} ${x2},${y2}`;
          mx = (x1 + x2) / 2;
          my = (y1 + y2) / 2
        }
        edges.push({
          from: s.id,
          to: t,
          label,
          d,
          mx,
          my
        })
      }
    return {
      width: 40 + cols * (NW + GX) - GX,
      height: 40 + (Math.max(...rank.values()) + 1) * (NH + GY) - GY,
      nodes,
      edges
    };
  }
  return {
    architecture,
    physical,
    route,
    hop,
    path,
    workflow,
    W
  };
})();

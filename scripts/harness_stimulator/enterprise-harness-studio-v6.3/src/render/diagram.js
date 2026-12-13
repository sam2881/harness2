/* Interactive SVG architecture diagram: zones, planes, rich component cards, typed orthogonal
   connections, hover tracing, minimap, simulation packets and SVG/PNG export.
   Geometry comes from Layout so the draw.io export always matches the screen. */
window.Diagram = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clip = (t, w, px = 6.4) => {
    t = String(t || '');
    const n = Math.max(4, Math.floor(w / px));
    return t.length > n ? t.slice(0, n - 1) + '…' : t
  };

  function wrap(t, w, px = 6) {
    const words = String(t || '').split(/\s+/).filter(Boolean),
      out = [];
    let cur = '';
    const max = Math.max(4, Math.floor(w / px));
    for (const x of words) {
      if ((cur + ' ' + x).trim().length > max) {
        if (cur) out.push(cur);
        cur = x.length > max ? x.slice(0, max - 1) + '…' : x
      } else cur = (cur + ' ' + x).trim()
    }
    if (cur) out.push(cur);
    return out
  }
  const lines = (t, w, px, n) => {
    const l = wrap(t, w, px);
    if (l.length > n) {
      l.length = n;
      l[n - 1] = clip(l[n - 1] + '…', w, px)
    }
    return l
  };
  /* Self-contained styles so an exported SVG looks identical to the screen. */
  const DCSS = `
 .dg text{font-family:Inter,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
 .dg .ttl{font-size:20px;font-weight:750;fill:#0F1B33}.dg .stl{font-size:11.5px;fill:#5F6B7A}
 .dg .zone rect.zf{fill:none;stroke-width:1.6}.dg .zone.primary rect.zf{fill:rgba(61,99,221,.035);stroke:#3D63DD}.dg .zone.secondary rect.zf{fill:rgba(122,79,201,.03);stroke:#7A4FC9;stroke-dasharray:8 5}.dg .zone.plain rect.zf{stroke:#C9D1DD;stroke-dasharray:3 4}
 .dg .zone .zt{font-size:11px;font-weight:800;letter-spacing:1.4px}.dg .zone .zd{font-size:10.5px;fill:#6B7685}
 .dg .band .bn{font-size:13px;font-weight:700;fill:#18212F}.dg .band .bt{font-size:9.5px;font-weight:700;letter-spacing:.9px}
 .dg .edge path.ln{fill:none;transition:opacity .2s}.dg .edge .hit{stroke:transparent;stroke-width:12;fill:none;cursor:pointer}
 .dg .edge text{font-size:9.5px;fill:#5F6B7A;paint-order:stroke;stroke:#fff;stroke-width:3px}
 .dg .edge.faint path.ln{opacity:.35}.dg .edge.faint text{opacity:0}
 .dg .edge.dim{opacity:.07}.dg .edge.trace path.ln{opacity:1;stroke-width:2.6!important}.dg .edge.trace text{opacity:1}
 .dg .edge.hot path.ln{stroke:#F59E0B!important;stroke-width:3!important;opacity:1}.dg .edge.hidden{display:none}
 .dg .node{cursor:pointer}.dg .node .card{fill:#fff;stroke:#D5DCE6;stroke-width:1.2;filter:url(#shadow)}
 .dg .node:hover .card{stroke:#3D63DD;stroke-width:1.8}
 .dg .node .t{font-size:12px;font-weight:700;fill:#18212F}.dg .node .s{font-size:10px;fill:#5F6B7A}.dg .node .cat{font-size:8.5px;font-weight:800;letter-spacing:.8px}
 .dg .node .chip{font-size:9px;font-weight:600;fill:#3F4A5A}.dg .node .ck{font-size:9.8px;fill:#2B3647}
 .dg .node.dim{opacity:.18}.dg .node.dim.visited{opacity:.6}.dg .node.dim.active,.dg .node.dim.sel{opacity:1}.dg .band.dim{opacity:.32}.dg .heat-badge{pointer-events:none}.dg .node.heat-on .card{fill:var(--heat-fill)!important}.dg .node.heat-on .t{fill:#18212F!important}.dg .node.heat-on .s,.dg .node.heat-on .chip,.dg .node.heat-on .cat{fill:#3F4A5A!important}.dg .node.sel .card{stroke:#0F1B33;stroke-width:2.6}
 .dg .node.visited .card{stroke:#3D63DD;stroke-width:2.2}.dg .node.visited .vis{display:block}
 .dg .node .vis,.dg .node .ring{display:none}
 .dg .node.active .card{stroke:#F59E0B;stroke-width:3}.dg .node.active .ring{display:block;animation:dgpulse 1.4s ease-out 1}
 .dg .node.src .card{stroke:#2457D6;stroke-width:3;stroke-dasharray:6 3}
 .dg .node.hov .card{stroke:#3D63DD;stroke-width:2.2}
 @keyframes dgpulse{0%{opacity:.85;stroke-width:3}100%{opacity:0;stroke-width:16}}
 `;

  function markup(L, opts) {
    const T = Theme,
      ar = Object.entries(T.edges).map(([k, e]) => `<marker id="ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${e.color}"/></marker>`).join('');
    let s = `<style>${DCSS}</style><defs>${ar}<marker id="ar-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#F59E0B"/></marker><filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="#0F1B33" flood-opacity=".10"/></filter></defs><g class="vp">`;
    s += `<rect x="0" y="0" width="${L.width}" height="${L.height}" fill="#FFFFFF"/>`;
    s += `<text class="ttl" x="24" y="34">${esc(clip(L.title+(opts.heading?' — '+opts.heading:''),L.width-200,11))}</text><text class="stl" x="24" y="54">${esc(clip(L.subtitle,1300,6))}</text><text class="stl" x="${L.width-24}" y="34" text-anchor="end" style="font-weight:700;fill:#2B50C8">v${esc(L.version||'')}</text>`;
    for (const z of L.zones) {
      const st = z.style || 'plain',
        ink = st === 'primary' ? '#2B50C8' : st === 'secondary' ? '#6A41B5' : '#5F6B7A';
      s += `<g class="zone ${st}"><rect class="zf" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="14"/><text class="zt" x="${z.x+16}" y="${z.y+19}" fill="${ink}">${esc(z.name.toUpperCase())}</text><text class="zd" x="${z.x+24+z.name.length*8.2}" y="${z.y+19}">${esc(clip(z.description,z.w-z.name.length*8.2-60,5.6))}</text></g>`
    }
    for (const b of L.bands) {
      const c = T.layers[b.color] || T.layers.slate;
      s += `<g class="band" data-layer="${esc(b.id)}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${c.fill}" stroke="${c.stroke}"/><rect x="${b.x}" y="${b.y}" width="4" height="${b.h}" rx="2" fill="${c.ink}" opacity=".55"/><text class="bn" x="${b.x+14}" y="${b.y+19}">${esc(clip(b.name,b.w-20,7.3))}</text><text class="bt" x="${b.x+14}" y="${b.y+32}" fill="${c.ink}">${esc(clip(b.tag.toUpperCase(),b.w-24,6.4))}</text><title>${esc(b.description)}</title></g>`
    }
    s += '<g class="edges">';
    for (const e of L.edges) {
      const st = T.edges[e.type] || T.edges.data;
      s += `<g class="edge t-${esc(e.type)}${e.type==='request'||e.type==='binding'?'':' faint'}" data-edge="${esc(e.id)}" data-type="${esc(e.type)}" data-from="${esc(e.from)}" data-to="${esc(e.to)}"><path class="ln" d="${e.d}" stroke="${st.color}" stroke-width="${st.width}" ${st.dash?`stroke-dasharray="${st.dash}"`:''} marker-end="url(#ar-${esc(e.type)})"/><path class="hit" d="${e.d}"/>${e.label&&e.lx!=null?`<text x="${e.lx}" y="${e.ly}" text-anchor="${e.la||'middle'}">${esc(clip(e.label,124,5.6))}</text>`:''}<title>${esc(e.label||e.type)}</title></g>`
    }
    s += '</g><g class="nodes">';
    for (const n of Object.values(L.nodes)) s += card(n);
    return s + '</g><g class="fx"></g></g>'
  }

  function card(n) {
    const k = Theme.kinds[n.kind] || Theme.kinds.service,
      proj = n.kind === 'project-agent',
      ext = n.kind === 'extension',
      x = n.x,
      y = n.y,
      w = n.w,
      h = n.h,
      ink = proj ? '#FFFFFF' : k.stroke;
    let s = `<g class="node" data-id="${esc(n.id)}"><title>${esc(n.name)}${n.ref?.description?'\n\n'+esc(n.ref.description):n.ref?.role?'\n\n'+esc(n.ref.role):''}</title>`;
    s += `<rect class="ring" x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" rx="12" fill="none" stroke="#F59E0B"/>`;
    s += `<rect class="card" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" ${proj?`style="fill:#2E8B57;stroke:#1E6B42"`:ext?`style="fill:#F3FBF6;stroke:#2E8B57;stroke-dasharray:6 4"`:''}/>`;
    if (!proj && !ext) s += `<path d="M${x+9},${y} H${x+w-9} Q${x+w},${y} ${x+w},${y+9} V${y+3.5} H${x} V${y+9} Q${x},${y} ${x+9},${y} Z" fill="${k.stroke}"/>`;
    if (n.step) s += `<circle cx="${x+18}" cy="${y+20}" r="10" fill="#2B50C8"/><text x="${x+18}" y="${y+24}" text-anchor="middle" style="font-size:11px;font-weight:800;fill:#fff">${n.step}</text>`;
    else s += `<g transform="translate(${x+9},${y+11}) scale(.75)"><path d="${Theme.icons[n.kind]||Theme.icons.service}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const cat = ext ? '＋ EXTENSION POINT' : n.category || '';
    if (cat) s += `<text class="cat" x="${x+w-9}" y="${y+20}" text-anchor="end" fill="${proj?'#DDF3E6':ink}">${esc(clip(cat,w-44,6.2))}</text>`;
    const tl = lines(n.name, w - 20, 6.7, 2);
    tl.forEach((l, i) => s += `<text class="t" x="${x+10}" y="${y+44+i*14}" ${proj?'style="fill:#fff"':''}>${esc(l)}</text>`);
    let cy = y + 44 + tl.length * 14;
    const sl = lines(n.sub, w - 20, 5.4, n.checks?.length ? 1 : 2);
    sl.forEach((l, i) => s += `<text class="s" x="${x+10}" y="${cy+i*12}" ${proj?'style="fill:#DDF3E6"':''}>${esc(l)}</text>`);
    cy += sl.length * 12;
    if (n.checks?.length) {
      cy += 4;
      for (const c of n.checks) {
        s += `<text class="ck" x="${x+10}" y="${cy+8}"><tspan fill="#2E8B57" font-weight="800">✓ </tspan>${esc(clip(c,w-34,5.5))}</text>`;
        cy += 14
      }
    }
    if (n.tech && !n.checks?.length && cy < y + h - 8) {
      const tw = Math.min(w - 20, n.tech.length * 5.3 + 14);
      s += `<rect x="${x+10}" y="${y+h-19}" width="${tw}" height="14" rx="7" fill="${proj?'rgba(255,255,255,.2)':'#F1F4F9'}"/><text class="chip" x="${x+17}" y="${y+h-9}" ${proj?'style="fill:#fff"':''}>${esc(clip(n.tech,tw-12,5.3))}</text>`
    }
    s += `<circle class="vis" cx="${x+w-10}" cy="${y+h-10}" r="4.5" fill="#3D63DD"/>`;
    return s + '</g>'
  }

  function mount(host, L, opts = {}) {
    host.innerHTML = `<svg class="dg" xmlns="${NS}"></svg><div class="minimap"><svg></svg></div><div class="zoom"><button title="Zoom in" data-z="in">+</button><button title="Zoom out" data-z="out">−</button><button title="Fit to screen" data-z="fit">⤢</button></div>${opts.legend!==false?legend(L,opts):''}`;
    const svg = host.querySelector('svg.dg');
    svg.innerHTML = markup(L, opts);
    const mm = host.querySelector('.minimap svg');
    mm.setAttribute('viewBox', `0 0 ${L.width} ${L.height}`);
    mm.innerHTML = L.zones.map(z => `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="14" fill="none" stroke="#9AA8BC" stroke-width="6"/>`).join('') + L.bands.map(b => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${(Theme.layers[b.color]||Theme.layers.slate).stroke}"/>`).join('') + Object.values(L.nodes).map(n => `<rect data-mm="${esc(n.id)}" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="#fff"/>`).join('') + `<rect class="mmv" fill="rgba(36,87,214,.12)" stroke="#2457D6" stroke-width="10"/>`;
    const mmv = mm.querySelector('.mmv');
    let vb = {
      x: 0,
      y: 0,
      w: L.width,
      h: L.height
    };
    const set = () => {
      svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      mmv.setAttribute('x', vb.x);
      mmv.setAttribute('y', vb.y);
      mmv.setAttribute('width', vb.w);
      mmv.setAttribute('height', vb.h)
    };
    const fit = () => {
      vb = {
        x: 0,
        y: 0,
        w: L.width,
        h: L.height
      };
      const r = host.getBoundingClientRect();
      if (r.width && r.height) {
        const ar = r.width / r.height;
        if (vb.w / vb.h < ar) {
          const nw = vb.h * ar;
          vb.x -= (nw - vb.w) / 2;
          vb.w = nw
        } else {
          const nh = vb.w / ar;
          vb.y -= (nh - vb.h) / 2;
          vb.h = nh
        }
      }
      set()
    };
    fit();
    const zoom = (f, cx, cy) => {
      cx = cx ?? vb.x + vb.w / 2;
      cy = cy ?? vb.y + vb.h / 2;
      const nw = Math.min(Math.max(vb.w * f, 260), L.width * 3);
      const k = nw / vb.w;
      vb = {
        x: cx - (cx - vb.x) * k,
        y: cy - (cy - vb.y) * k,
        w: vb.w * k,
        h: vb.h * k
      };
      set()
    };
    const pt = e => {
      const r = svg.getBoundingClientRect();
      return {
        x: vb.x + (e.clientX - r.left) / r.width * vb.w,
        y: vb.y + (e.clientY - r.top) / r.height * vb.h
      }
    };
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const p = pt(e);
      zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, p.x, p.y)
    }, {
      passive: false
    });
    let drag = null,
      moved = false;
    svg.addEventListener('pointerdown', e => {
      drag = {
        x: e.clientX,
        y: e.clientY,
        vb: {
          ...vb
        }
      };
      moved = false;
      svg.setPointerCapture(e.pointerId)
    });
    svg.addEventListener('pointermove', e => {
      if (!drag) {
        const n = e.target.closest?.('.node');
        hover(n?.dataset.id || null);
        return
      }
      const r = svg.getBoundingClientRect(),
        dx = (e.clientX - drag.x) / r.width * vb.w,
        dy = (e.clientY - drag.y) / r.height * vb.h;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) {
        moved = true;
        svg.classList.add('drag')
      }
      if (moved) {
        vb.x = drag.vb.x - dx;
        vb.y = drag.vb.y - dy;
        set()
      }
    });
    svg.addEventListener('pointerleave', () => hover(null));
    svg.addEventListener('pointerup', e => {
      svg.classList.remove('drag');
      const was = moved;
      drag = null;
      if (was) return;
      const t = document.elementFromPoint(e.clientX, e.clientY);
      const n = t?.closest?.('.node'),
        ed = t?.closest?.('.edge'),
        b = t?.closest?.('.band');
      if (n) opts.onSelect?.({
        type: 'node',
        id: n.dataset.id
      });
      else if (ed) opts.onSelect?.({
        type: 'edge',
        id: ed.dataset.edge
      });
      else if (b) opts.onSelect?.({
        type: 'layer',
        id: b.dataset.layer
      });
      else opts.onSelect?.(null)
    });
    svg.addEventListener('dblclick', e => {
      const p = pt(e);
      zoom(1 / 1.6, p.x, p.y)
    });
    host.querySelector('.zoom').addEventListener('click', e => {
      const z = e.target.dataset.z;
      if (z === 'in') zoom(1 / 1.25);
      if (z === 'out') zoom(1.25);
      if (z === 'fit') fit()
    });
    mm.addEventListener('click', e => {
      const r = mm.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width * L.width,
        y = (e.clientY - r.top) / r.height * L.height;
      vb.x = x - vb.w / 2;
      vb.y = y - vb.h / 2;
      set()
    });
    let last = null;
    const ro = new ResizeObserver(() => {
      if (!host.isConnected) {
        ro.disconnect();
        return
      }
      const r = host.getBoundingClientRect();
      if (last && (Math.abs(r.width - last.w) > 2 || Math.abs(r.height - last.h) > 2)) fit();
      last = {
        w: r.width,
        h: r.height
      }
    });
    ro.observe(host);
    const lg = host.querySelector('.legend');
    lg?.addEventListener('change', () => {
      hidden = new Set([...lg.querySelectorAll('input[data-et]')].filter(i => !i.checked).map(i => i.dataset.et));
      apply()
    });
    let hidden = new Set(),
      cur = {};

    function hover(id) {
      svg.querySelectorAll('.node.hov').forEach(g => g.classList.remove('hov'));
      svg.querySelectorAll('.edge.trace').forEach(g => {
        if (g.dataset.edge !== cur.edge && !(cur.selected && (g.dataset.from === cur.selected || g.dataset.to === cur.selected))) g.classList.remove('trace')
      });
      if (!id) return;
      svg.querySelectorAll(`.edge[data-from="${CSS.escape(id)}"],.edge[data-to="${CSS.escape(id)}"]`).forEach(g => {
        g.classList.add('trace');
        svg.querySelector(`.node[data-id="${CSS.escape(g.dataset.from===id?g.dataset.to:g.dataset.from)}"]`)?.classList.add('hov')
      })
    }

    function apply() {
      const {
        focus = null, selected = null, active = [], visited = [], previous = null, source = null, edge = null, edgeFocus = null, scope = null, heat = null, badges = {}
      } = cur, act = new Set(active), vis = new Set(visited), from = previous ? new Set(previous) : null;
      svg.querySelectorAll('.node').forEach(g => {
        const id = g.dataset.id;
        g.classList.toggle('dim', !!focus && !focus.has(id) && !act.has(id));
        g.classList.toggle('sel', id === selected);
        g.classList.toggle('active', act.has(id));
        g.classList.toggle('visited', vis.has(id) && !act.has(id));
        g.classList.toggle('src', id === source);
        const n = L.nodes[id],
          count = heat?.counts[id] || 0;
        g.classList.toggle('heat-on', !!heat && heat.total > 0);
        if (heat && heat.total) {
          const ratio = count / heat.total;
          g.style.setProperty('--heat-fill', `rgb(255,${Math.round(255-58*ratio)},${Math.round(255-132*ratio)})`)
        }
        g.querySelector('.heat-badge')?.remove();
        const label = heat && heat.total ? count + '/' + heat.total : badges[id];
        if (label) {
          const w = Math.max(38, label.length * 6 + 12),
            b = document.createElementNS(NS, 'g');
          b.setAttribute('class', 'heat-badge');
          b.innerHTML = `<rect x="${n.x+n.w-w-4}" y="${n.y-9}" width="${w}" height="16" rx="5" fill="${heat?'#7C3B0D':'#344A68'}" stroke="#fff"/><text x="${n.x+n.w-w/2-4}" y="${n.y+2}" text-anchor="middle" font-size="9" font-weight="750" fill="#fff">${esc(label)}</text>`;
          g.append(b)
        }
      });
      svg.querySelectorAll('.band').forEach(b => b.classList.toggle('dim', !!scope && !Object.values(L.nodes).some(n => n.layer === b.dataset.layer && scope.has(n.id))));
      mm.querySelectorAll('[data-mm]').forEach(r => r.setAttribute('fill', act.has(r.dataset.mm) ? '#F59E0B' : vis.has(r.dataset.mm) ? '#9DB4F2' : focus && !focus.has(r.dataset.mm) ? '#EEF1F5' : '#fff'));
      svg.querySelectorAll('.edge').forEach(g => {
        const f = g.dataset.from,
          t = g.dataset.to,
          on = (edgeFocus ? edgeFocus(g.dataset.type, f, t) : true);
        g.classList.toggle('hidden', hidden.has(g.dataset.type));
        g.classList.toggle('dim', (!!focus && !(focus.has(f) && focus.has(t))) || !on);
        g.classList.toggle('hot', act.has(t) && (act.has(f) || (from ? from.has(f) : vis.has(f))));
        g.classList.toggle('trace', g.dataset.edge === edge || (!!selected && (f === selected || t === selected)));
        g.querySelector('path.ln').setAttribute('marker-end', `url(#ar-${g.classList.contains('hot')?'hot':g.dataset.type})`)
      })
    }
    const api = {
      state(s = {}) {
        cur = s;
        apply()
      },
      center(id, zoomTo) {
        const n = L.nodes[id];
        if (!n) return;
        if (zoomTo && vb.w > zoomTo) {
          const k = zoomTo / vb.w;
          vb.w *= k;
          vb.h *= k
        }
        if (zoomTo || n.x < vb.x || n.x + n.w > vb.x + vb.w || n.y < vb.y || n.y + n.h > vb.y + vb.h) {
          vb.x = n.x + n.w / 2 - vb.w / 2;
          vb.y = n.y + n.h / 2 - vb.h / 2;
          set()
        }
      },
      packet(from, to) {
        const a = L.nodes[from],
          b = L.nodes[to];
        if (!a || !b || from === to) return;
        const fx = svg.querySelector('.fx'),
          d = Layout.hop(a, b);
        const g = document.createElementNS(NS, 'g');
        g.innerHTML = `<path d="${d}" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="4 4" opacity=".8"/><circle r="7" fill="#F59E0B" stroke="#fff" stroke-width="2"><animateMotion dur="0.55s" fill="freeze" path="${d}"/></circle>`;
        fx.append(g);
        setTimeout(() => g.remove(), 900)
      },
      fit,
      fitNodes(ids) {
        const ns = ids.map(id => L.nodes[id]).filter(Boolean);
        if (!ns.length) return fit();
        const x = Math.min(...ns.map(n => n.x)) - 30,
          y = Math.min(...ns.map(n => n.y)) - 48,
          w = Math.max(...ns.map(n => n.x + n.w)) - x + 30,
          h = Math.max(...ns.map(n => n.y + n.h)) - y + 30;
        vb = {
          x,
          y,
          w,
          h
        };
        const r = host.getBoundingClientRect();
        if (r.width && r.height) {
          const ar = r.width / r.height;
          if (w / h < ar) {
            vb.w = h * ar;
            vb.x -= (vb.w - w) / 2
          } else {
            vb.h = w / ar;
            vb.y -= (vb.h - h) / 2
          }
        }
        set()
      },
      svgText() {
        const c = svg.cloneNode(true);
        c.setAttribute('viewBox', `0 0 ${L.width} ${L.height}`);
        c.setAttribute('width', L.width);
        c.setAttribute('height', L.height);
        c.querySelector('.fx').remove();
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + c.outerHTML
      },
      png(scale = 2) {
        return new Promise((res, rej) => {
          const img = new Image(),
            url = URL.createObjectURL(new Blob([api.svgText()], {
              type: 'image/svg+xml'
            }));
          img.onload = () => {
            const cv = document.createElement('canvas');
            cv.width = L.width * scale;
            cv.height = L.height * scale;
            const g = cv.getContext('2d');
            g.scale(scale, scale);
            g.drawImage(img, 0, 0);
            URL.revokeObjectURL(url);
            cv.toBlob(b => b ? res(b) : rej(Error('PNG export failed')), 'image/png')
          };
          img.onerror = () => rej(Error('PNG export failed'));
          img.src = url
        })
      }
    };
    return api;
  }

  function legend(L, opts) {
    const kinds = [...new Set(Object.values(L.nodes).map(n => n.kind))],
      types = [...new Set(L.edges.map(e => e.type))];
    return `<details class="legend"><summary class="small" style="cursor:pointer;font-weight:700">Legend</summary><div class="lg-row">${kinds.map(k=>{const t=Theme.kinds[k]||Theme.kinds.service;return `<span><i style="background:${k==='project-agent'?t.fill:'#fff'};border-color:${t.stroke};${t.dashed?'border-style:dashed':''};border-top-width:3px"></i>${esc(t.label)}</span>`}).join('')}</div><div class="lg-row">${types.map(k=>{const t=Theme.edges[k];return `<label><input type="checkbox" data-et="${esc(k)}" checked><svg width="26" height="8"><line x1="0" y1="4" x2="26" y2="4" stroke="${t.color}" stroke-width="2" ${t.dash?`stroke-dasharray="${t.dash}"`:''}/></svg>${esc(t.label)}</label>`}).join('')}</div></details>`
  }
  /* Static workflow flowchart SVG (visited/current highlighting for the simulator). */
  function workflowSvg(p, w, current = new Set(), visited = new Set()) {
    const L = Layout.workflow(w);
    let s = `<svg xmlns="${NS}" viewBox="-50 -10 ${L.width+60} ${L.height+20}" width="${L.width+60}"><defs><marker id="wa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#7B8794"/></marker><marker id="wah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#3D63DD"/></marker></defs>`;
    /* Several outcomes to the same target become one edge with a combined label; labels that
       would overlap are nudged down so each stays readable. */
    const merged = new Map();
    for (const e of L.edges) {
      const k = e.from + '>' + e.to,
        m = merged.get(k);
      if (m) { if (e.label && !m.labels.includes(e.label)) m.labels.push(e.label) } else merged.set(k, { ...e, labels: e.label ? [e.label] : [] })
    }
    const placed = [];
    for (const e of merged.values()) {
      const hot = visited.has(e.from) && (visited.has(e.to) || current.has(e.to)),
        label = e.labels.join(' · '),
        dashed = e.labels.length && e.labels.every(x => ['no', 'reject', 'DENIED', 'FAILED', 'NEEDS_HUMAN', 'REROUTE'].includes(x));
      let x = e.mx + 4, y = e.my;
      while (label && placed.some(q => Math.abs(q.y - y) < 12 && x < q.x + q.w && q.x < x + label.length * 5.6)) y += 12;
      if (label) placed.push({ x, y, w: label.length * 5.6 });
      s += `<path d="${e.d}" fill="none" stroke="${hot?'#3D63DD':'#7B8794'}" stroke-width="${hot?2.4:1.3}" ${dashed?'stroke-dasharray="5 4"':''} marker-end="url(#${hot?'wah':'wa'})"/>${label?`<text x="${x}" y="${y}" font-size="10" fill="#5F6B7A">${esc(label)}</text>`:''}`
    }
    for (const n of Object.values(L.nodes)) {
      const st = n.step,
        t = Theme.steps[st.type],
        cur = current.has(st.id),
        vis = visited.has(st.id),
        stroke = cur ? '#F59E0B' : vis ? '#3D63DD' : st.type === 'end' ? (Theme.outcome[st.status] || t.stroke) : t.stroke,
        sw = cur ? 3.2 : vis ? 2.4 : 1.5;
      const shape = st.type === 'rule' ? `<polygon points="${n.x+n.w/2},${n.y} ${n.x+n.w},${n.y+n.h/2} ${n.x+n.w/2},${n.y+n.h} ${n.x},${n.y+n.h/2}" fill="${t.fill}" stroke="${stroke}" stroke-width="${sw}"/>` : `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${st.type==='end'?28:st.type==='human'?20:8}" fill="${t.fill}" stroke="${stroke}" stroke-width="${sw}"/>${st.type==='call'?`<line x1="${n.x+10}" y1="${n.y}" x2="${n.x+10}" y2="${n.y+n.h}" stroke="${stroke}"/><line x1="${n.x+n.w-10}" y1="${n.y}" x2="${n.x+n.w-10}" y2="${n.y+n.h}" stroke="${stroke}"/>`:''}`;
      const sub = st.type === 'tool' ? 'tool · ' + (p.tools.find(x => x.id === st.tool) || {}).system : st.type === 'end' ? st.status : st.type === 'call' ? 'delegates → ' + st.workflow : st.type === 'rule' ? st.field.replace(/^facts\./, '') + ' = ' + JSON.stringify(st.equals) : st.type;
      s += `<g><title>${esc(st.id+' · '+st.type)}</title>${shape}<text x="${n.x+n.w/2}" y="${n.y+n.h/2-2}" text-anchor="middle" font-size="11.5" font-weight="650" fill="#1F2A37">${esc(clip(st.label,st.type==='rule'?n.w*0.7:n.w-16,6.2))}</text><text x="${n.x+n.w/2}" y="${n.y+n.h/2+13}" text-anchor="middle" font-size="9.8" fill="#5F6B7A">${esc(clip(sub||'',st.type==='rule'?n.w*0.7:n.w-16,5.4))}</text></g>`
    }
    return s + '</svg>'
  }
  return {
    mount,
    workflowSvg,
    CSS: DCSS,
    wrap,
    clip
  };
})();

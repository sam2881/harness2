/* Artifact pack assembly + a tiny dependency-free ZIP writer (store method, UTF-8 names). */
window.Pack = (() => {
  const enc = s => new TextEncoder().encode(s);
  let T;
  const crc = b => {
    if (!T) {
      T = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        T[n] = c >>> 0
      }
    }
    let c = ~0;
    for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (~c) >>> 0
  };

  function zip(files) {
    const parts = [],
      central = [];
    let off = 0;
    const d = new Date(),
      time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
      date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const f of files) {
      const name = enc(f.name),
        data = typeof f.content === 'string' ? enc(f.content) : f.content,
        c = crc(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true);
      h.setUint16(4, 20, true);
      h.setUint16(6, 0x0800, true);
      h.setUint16(8, 0, true);
      h.setUint16(10, time, true);
      h.setUint16(12, date, true);
      h.setUint32(14, c, true);
      h.setUint32(18, data.length, true);
      h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true);
      h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true);
      ch.setUint16(14, date, true);
      ch.setUint32(16, c, true);
      ch.setUint32(20, data.length, true);
      ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true);
      ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + data.length
    }
    const csize = central.reduce((n, b) => n + b.length, 0),
      e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(8, files.length, true);
    e.setUint16(10, files.length, true);
    e.setUint32(12, csize, true);
    e.setUint32(16, off, true);
    const all = [...parts, ...central, new Uint8Array(e.buffer)],
      out = new Uint8Array(all.reduce((n, b) => n + b.length, 0));
    let p = 0;
    for (const b of all) {
      out.set(b, p);
      p += b.length
    }
    return out
  }

  function projectFiles(arch, p, manifestText) {
    const id = p.project.id.toLowerCase(),
      res = Simulate.all(p, arch);
    const readme = `# ${p.project.name} — artifact pack\n\nGenerated ${new Date().toISOString().slice(0,10)} from the Enterprise Agent Harness simulator (harness ${arch.name} v${arch.version}).\n\n| File | For | Use |\n|---|---|---|\n| \`${id}-architecture.drawio\` | Architects | Open in diagrams.net / draw.io desktop / Confluence draw.io. Pages: project on harness, full harness, one page per workflow. Component metadata is in Edit Data (Ctrl+M). |\n| \`${id}-solution-architecture.md\` | Architects, design authority | Scope, harness fit, integrations, controls, NFRs, decisions, simulation evidence. |\n| \`${id}-developer-guide.md\` | Developers | API contract, tools, workflows, ADK mapping, generated test scenarios, reference trace. |\n| \`${id}-manifest.yaml\` | Both | Source of truth for the project. Re-upload after changes to regenerate this pack. |\n| \`${id}-test-scenarios.json\` | QA / CI | Generated scenarios with expected and observed outcomes. |\n\nAdditional files: ADRs, threat model, control matrix, proposed API contracts, deployment runbook and implementation backlog. All content is synthetic. The harness itself is unchanged by this project.\n`;
    return [{
        name: 'README.md',
        content: readme
      }, {
        name: id + '-architecture.drawio',
        content: DrawioExport.project(arch, p)
      }, {
        name: id + '-solution-architecture.md',
        content: MarkdownExport.architectDoc(arch, p)
      }, {
        name: id + '-developer-guide.md',
        content: MarkdownExport.developerDoc(arch, p)
      }, {
        name: id + '-manifest.yaml',
        content: manifestText || jsyaml.dump(p, {
          noRefs: true,
          lineWidth: 100
        })
      }, {
        name: id + '-test-scenarios.json',
        content: JSON.stringify({
          project: p.project.id,
          release: p.release.version,
          harness: arch.version,
          scenarios: res
        }, null, 2)
      },
      ...ExtendedExport.files(arch, p)
    ]
  }

  function harnessFiles(arch) {
    const slug = 'harness-v' + arch.version;
    return [{
      name: slug + '-architecture.drawio',
      content: DrawioExport.harness(arch)
    }, {
      name: slug + '-reference.md',
      content: MarkdownExport.harnessDoc(arch)
    }, {
      name: slug + '-architecture.json',
      content: JSON.stringify(arch, null, 1)
    }]
  }
  return {
    zip,
    crc,
    projectFiles,
    harnessFiles
  };
})();

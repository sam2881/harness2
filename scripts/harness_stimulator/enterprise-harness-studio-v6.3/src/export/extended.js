/* Additional architecture pack documents, generated from the same manifest and model. */
window.ExtendedExport = (() => {
  const title = (p, t) => `# ${p.project.name} — ${t}\n\nSynthetic design proposal; confirm provider APIs and production controls before approval.\n\n`;
  const table = (heads, rows) => '| ' + heads.join(' | ') + ' |\n| ' + heads.map(() => '---').join(' | ') + ' |\n' + rows.map(r => '| ' + r.map(x => String(x ?? 'To agree').replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ') + ' |').join('\n') + '\n';

  function files(arch, p) {
    const id = p.project.id.toLowerCase(),
      f = Binding.fit(arch, p),
      res = Simulate.all(p, arch),
      roles = Harness.roleMap(arch);
    const outcomes = ['SUCCEEDED', 'NEEDS_HUMAN', 'DENIED', 'REROUTE', 'FAILED'];
    const schema = {
      title: p.project.name + ' invocation contracts (proposed)',
      capabilities: Object.fromEntries(p.capabilities.map(c => [c.id, {
        request: {
          type: 'object',
          additionalProperties: false,
          required: c.inputs.filter(i => i.required).map(i => i.id),
          properties: Object.fromEntries(c.inputs.map(i => [i.id, {
            type: i.type,
            ...(i.type === 'string' ? {
              minLength: 1
            } : {}),
            examples: [i.example]
          }]))
        },
        result: {
          type: 'object',
          required: ['status', 'trace_id'],
          properties: {
            status: {
              enum: outcomes
            },
            trace_id: {
              type: 'string'
            }
          }
        }
      }]))
    };
    return [{
      name: id + '-adr.md',
      content: title(p, 'Architecture decision records') + table(['ADR', 'Decision', 'Alternative / consequence', 'Status'], [
        ['001', 'Shared harness provider; project supplies configuration', 'No duplicate platform implementation; agree interfaces', 'Proposed'],
        ['002', 'Business engine owns business process', 'Agents execute delegated tasks only', 'Proposed'],
        ['003', 'Versioned release and Run Lock', 'No unpinned runtime; registry availability required', 'Proposed'],
        ['004', 'READ/DRAFT-only synthetic tools', 'No live side effects', 'Proposed'],
        ['005', 'Independent review and immutable evidence design', 'Segregate approval from authoring', 'Proposed'],
        ['006', 'Scoped deployment identities', 'Provider must confirm platform topology', 'Proposed']
      ])
    }, {
      name: id + '-threat-model.md',
      content: title(p, 'Threat model') + 'Trust boundaries: enterprise edge → Task Resolver → API Gateway → common harness → project workload → trusted tool gateway → external systems.\n\n' + table(['Threat', 'Mitigation design', 'Verification'], [
        ['Spoofed identity', 'Authenticated identity and entitlement', 'Identity rejection scenarios'],
        ['Cross-tenant access', 'Tenant isolation and scoped identity', 'Tenant mismatch scenario'],
        ['Unapproved release', 'Version binding and Run Lock', 'Registry gate'],
        ['Untrusted content', 'Screening before consumption', 'Unsafe content scenario'],
        ['Privilege escalation', 'READ/DRAFT, approved tool versions', 'Tool-version test'],
        ['Duplicate or stale delivery', 'Idempotency ledger and fenced attempt', 'Replay and stale-worker scenarios'],
        ['Approval fraud', 'Independent reviewer', 'Same-reviewer test'],
        ['Evidence tampering', 'Protected audit store (production design)', 'Incomplete evidence scenario']
      ]) + '\nReal network, cryptographic and penetration testing are not implemented in this simulator.\n'
    }, {
      name: id + '-control-matrix.md',
      content: title(p, 'Control matrix') + table(['Control', 'Provider role', 'Component', 'Owner', 'Scope'], ControlEngine.definitions.map(c => [c.title, c.component, (roles[c.component] || []).join(', '), 'Common harness / platform team', c.purpose])) + '\n' + table(['Scenario', 'Expected', 'Observed', 'Verdict'], res.filter(r => r.scenario.startsWith('control/') || r.scenario.startsWith('recovery/')).map(r => [r.label, r.expected, r.status, r.verdict]))
    }, {
      name: id + '-api-contracts.json',
      content: JSON.stringify(schema, null, 2)
    }, {
      name: id + '-deployment-runbook.md',
      content: title(p, 'Deployment and operations runbook') + table(['DU', 'Hosting', 'Environment', 'Region', 'Identity'], p.agents.map(a => [a.du, a.deployment?.hosting, a.deployment?.environment, a.deployment?.region, a.deployment?.identity])) + '\n## Release procedure\n\n1. Validate architecture and project contracts.\n2. Certify synthetic candidate and collect independent approval.\n3. Publish and pin the matching release.\n4. Run acceptance and fault tests; obtain platform sign-off.\n\n## Recovery and incident response\n\nStop new work using the approved kill switch; preserve evidence; reconcile delegated task lease and committed effects; restore from a verified checkpoint; renew a fenced attempt before resuming. Escalate to platform operations.\n\n' + table(['NFR', 'Target (not measured)'], Object.entries(p.nfr || {})) + '\nProduction deployment steps, monitoring thresholds, backups and DR exercises require provider confirmation.\n'
    }, {
      name: id + '-implementation-backlog.md',
      content: title(p, 'Implementation backlog') + table(['Epic', 'Acceptance condition', 'Owner'], [
        ['Harness compatibility', 'All required role paths and interface version agreed', 'Joint'],
        ['Workload implementation', 'Each declared capability implemented and tested', 'Project'],
        ['Artifact publication', 'Candidate, certification and approval gate', 'Joint'],
        ['Workflow bridge', 'Task result and lease reconciliation contract tested', 'Joint'],
        ['Security', 'Trust boundaries, IAM and controls reviewed', 'Platform'],
        ['Operations', 'SLOs, monitoring, rollback and recovery approved', 'Joint']
      ]) + '\n' + (f.ok ? 'Current synthetic fit passes.' : 'Current fit gaps: ' + f.missing.map(i => i.role + ' — ' + i.reason).join('; '))
    }];
  }
  return {
    files
  };
})();

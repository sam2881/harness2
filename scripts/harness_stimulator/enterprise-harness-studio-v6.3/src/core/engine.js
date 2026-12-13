/* Project-neutral interpreter. Synthetic events, separate registry and harness fit. */
window.Engine = (() => {
  const clone = Contract.copy;
  let sequence = 0;
  const lanes = {
    workflowengine: 'bpm',
    taskresolver: 'resolver',
    bridge: 'resolver',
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
    kill: 'controls',
    sandbox: 'controls',
    audit: 'state',
    candidate: 'state',
    certification: 'controls',
    registry: 'state',
    duslot: 'agent',
    model: 'model',
    tool: 'tool',
    hitl: 'human',
    state: 'state'
  };

  /* A capability whose top workflow is owned by the business process engine (BPMN). The harness
     never wraps such a process: BPMN owns the case and calls the harness once per delegated task. */
  function bpmnOwned(p, cap) {
    return p.workflows.find(x => x.id === cap.workflow)?.agent === 'workflow_engine'
  }

  function create(project, cap, scenario, request, options = {}) {
    const w = project.workflows.find(x => x.id === cap.workflow),
      id = options.traceId || 'trace-' + Date.now().toString(36) + '-' + (++sequence) + '-' + Math.random().toString(36).slice(2, 9);
    return {
      project: clone(project),
      cap: clone(cap),
      scenario: clone(scenario),
      request: clone(request),
      facts: {},
      stack: [{
        w: w.id,
        at: w.entry
      }],
      trace: [],
      status: 'READY',
      steps: 0,
      wait: null,
      faultReached: false,
      overrideReached: false,
      replayed: false,
      registry: options.registry || ArtifactRegistry.create(),
      architecture: options.architecture || globalThis.HARNESS_REFERENCE || null,
      traceId: id,
      deliveryKey: options.deliveryKey || project.project.id + '|' + id,
      toolCalls: 0,
      modelCalls: 0,
      attempt: 1,
      activeAttempt: 1,
      approval: null,
      candidate: null,
      certification: null,
      publicationReady: false,
      bpmn: bpmnOwned(project, cap),
      tasks: [],
      harnessEntered: false
    };
  }

  function log(r, label, owner, detail, role = 'controller', step_key = null, extra = {}) {
    const f = r.stack.at(-1),
      lane = lanes[role] || 'harness';
    r.trace.push({
      event_id: r.traceId + '-evt-' + (r.trace.length + 1),
      trace_id: r.traceId,
      correlation_id: r.deliveryKey,
      sequence: r.trace.length + 1,
      label,
      owner,
      detail,
      role,
      step_key,
      workflow: f?.w || null,
      mode: 'SYNTHETIC',
      source: lane,
      destination: lane,
      protocol: 'internal event',
      ...extra
    });
  }

  function check(r, name, fixture, key = null, as = null) {
    const v = ControlEngine.evaluate(name, fixture);
    log(r, ControlEngine.definitions.find(d => d.id === name).title, as?.owner || 'Harness', v, as?.role || v.component, key, as?.extra || {});
    return v.ok
  }
  const BPMN = { owner: 'Workflow Engine', role: 'workflowengine', extra: { source: 'bpm', destination: 'bpm', protocol: 'BPMN engine' } };
  const topicOf = (r, step, child) => step.topic || (r.project.project.id + '.' + child.id).toLowerCase();

  function finish(r, status) {
    const child = r.stack.pop();
    if (!r.stack.length) {
      const s = r.scenario,
        bpmn = bpmnOwned(r.project, r.cap);
      if (bpmn) {
        if (!check(r, 'evidence', {
            traceId: r.traceId,
            events: r.trace.length,
            complete: !s.incomplete_evidence
          })) status = 'DENIED';
      } else if (!check(r, 'lease', {
          attempt: s.stale_worker ? 0 : r.attempt,
          activeAttempt: r.activeAttempt
        }) || !check(r, 'output', {
          status,
          valid: !s.invalid_output
        }) || !check(r, 'evidence', {
          traceId: r.traceId,
          events: r.trace.length,
          complete: !s.incomplete_evidence
        })) status = 'DENIED';
      if (status === 'SUCCEEDED' && r.project.lifecycle?.factory_capability === r.cap.id) {
        if (!r.publicationReady || !r.candidate || !r.certification?.passed || !r.approval) status = 'DENIED';
        else {
          try {
            const release = r.registry.publish(r.project, r.candidate, r.certification, r.approval);
            log(r, 'Publish approved synthetic release', 'Release authority', release, 'registry')
          } catch (e) {
            status = 'DENIED';
            log(r, 'Publication blocked', 'Release authority', {
              reason: e.message
            }, 'registry')
          }
        }
      }
      r.status = status;
      if (bpmn) log(r, 'Process instance ended · ' + status, 'Workflow Engine', {
        status,
        business_key: r.deliveryKey,
        synthetic: true
      }, 'workflowengine', null, BPMN.extra);
      else log(r, 'Return typed outcome', 'Harness', {
        status,
        synthetic: true
      }, 'outcome', null, {
        source: 'harness',
        destination: 'channel',
        protocol: 'typed result (proposed)'
      });
      if (status === 'SUCCEEDED') {
        r.registry.commit(r.deliveryKey, {
          status,
          facts: r.facts,
          binding: ArtifactRegistry.fingerprint({
            project: r.project,
            cap: r.cap,
            request: r.request
          })
        });
        if (s.duplicate) {
          const replay = create(r.project, r.cap, {
            id: 'redelivery'
          }, r.request, {
            registry: r.registry,
            architecture: r.architecture,
            deliveryKey: r.deliveryKey
          });
          step(replay);
          r.replayed = replay.replayed;
          log(r, 'Duplicate delivery: replay committed result', 'Harness', {
            status: replay.status,
            repeat_effect: false,
            tool_calls: replay.toolCalls
          }, 'state')
        }
      }
      return
    }
    const back = r.stack.at(-1),
      backKey = back.w + '/' + back.at;
    if (child.kind !== 'callactivity' && (!check(r, 'output', {
        status,
        valid: !r.scenario.invalid_output
      }, backKey) || !check(r, 'lease', {
        attempt: r.scenario.stale_worker ? 0 : r.attempt,
        activeAttempt: r.activeAttempt
      }, backKey))) status = 'DENIED';
    if (child.parentFacts) {
      const local = r.facts;
      r.facts = child.parentFacts;
      if (['SUCCEEDED', 'NEEDS_HUMAN'].includes(status))
        for (const k of child.outputs)
          if (Object.hasOwn(local, k)) r.facts[k] = clone(local[k]);
    }
    if (child.kind === 'subagent') {
      log(r, 'Sub-agent result · ' + status, 'Harness', {
        workflow: child.w,
        status
      }, 'controller', backKey, {
        source: 'agent',
        destination: 'harness',
        protocol: 'in-harness delegation (proposed)'
      });
      route(r, status)
    } else if (child.kind === 'callactivity') {
      log(r, 'Call activity completed · ' + status, 'Workflow Engine', {
        subprocess: child.w,
        status
      }, 'workflowengine', backKey, BPMN.extra);
      route(r, status)
    } else handBack(r, child.w, status, child.outputs)
  }

  /* Continue the calling workflow on the outcome path for this status, or end it. */
  function route(r, status) {
    const parent = r.stack.at(-1),
      w = r.project.workflows.find(x => x.id === parent.w),
      s = w.steps.find(x => x.id === parent.at);
    if (s.on[status]) parent.at = s.on[status];
    else finish(r, status)
  }

  /* Result of a delegated task travels back: harness → bridge (output mapping) → Task Resolver
     completes or fails the external task → BPMN continues on the matching outcome path. */
  function handBack(r, childId, status, outputs = []) {
    const parent = r.stack.at(-1),
      w = r.project.workflows.find(x => x.id === parent.w),
      s = w.steps.find(x => x.id === parent.at),
      key = w.id + '/' + s.id,
      topic = topicOf(r, s, { id: childId });
    log(r, 'Return typed task outcome · ' + status, 'Harness', {
      workflow: childId,
      status
    }, 'outcome', key, {
      source: 'harness',
      destination: 'resolver',
      protocol: 'typed result (proposed)'
    });
    log(r, 'Map task result to process variables · ' + status, 'Workflow Bridge', {
      workflow: childId,
      status,
      variables: outputs
    }, 'bridge', key, {
      source: 'resolver',
      destination: 'resolver',
      protocol: 'typed result (proposed)'
    });
    log(r, (status === 'SUCCEEDED' ? 'Complete' : 'Fail') + ' external task', 'Task Resolver', {
      topic,
      status,
      variables: status === 'SUCCEEDED' || status === 'NEEDS_HUMAN' ? outputs : []
    }, 'taskresolver', key, {
      source: 'resolver',
      destination: 'bpm',
      protocol: status === 'SUCCEEDED' ? 'external task complete (REST)' : 'external task failure (REST)',
      topic
    });
    r.tasks.push({
      key,
      workflow: childId,
      status
    });
    route(r, status)
  }

  function deny(r, reason, as = null) {
    r.status = 'DENIED';
    r.stack = [];
    log(r, as ? 'Process start rejected' : 'Execution denied', as?.owner || 'Harness', {
      reason
    }, as?.role || 'policy', null, as?.extra || {})
  }

  /* Harness ingress for one invocation: preflight controls, intent, workload, release binding,
     pattern and composition. task = {step, child, key, topic} for a delegated task, null for a
     direct capability request. Returns 'ok', 'replayed' or a denial reason. */
  function ingress(r, task) {
    const s0 = r.scenario,
      p = r.project,
      pol = p.policies || {},
      key = task?.key || null;
    r.harnessEntered = true;
    if (task) log(r, 'Validate typed task request', 'Harness', {
      task: task.child.id,
      topic: task.topic,
      inputs: task.step.inputs || []
    }, 'intake', key, {
      source: 'gateway',
      destination: 'harness',
      protocol: 'authenticated request (proposed)',
      via: ['gateway']
    });
    if (!task) log(r, 'Receive request through API gateway', 'Harness', {
      capability: r.cap.id,
      auth: 'caller token (synthetic)'
    }, 'intake', null, {
      source: 'channel',
      destination: 'harness',
      protocol: 'HTTPS + bearer token (proposed)',
      via: ['channel', 'gateway']
    });
    if ((!task && !check(r, 'request', {
        cap: r.cap,
        request: r.request
      })) || !check(r, 'identity', {
        authenticated: !s0.unauthenticated,
        entitled: !s0.unentitled
      }, key) || !check(r, 'tenant', {
        tenant: s0.wrong_tenant ? 'other' : pol.tenant || 'synthetic-tenant',
        expected: pol.tenant || 'synthetic-tenant'
      }, key) || !check(r, 'residency', {
        region: s0.wrong_region ? 'other' : pol.region || 'approved-region',
        expected: pol.region || 'approved-region'
      }, key) || !check(r, 'kill', {
        killed: s0.killed
      }, key) || !check(r, 'revocation', {
        revoked: s0.revoked
      }, key)) return 'Preflight control denied';
    if (task) log(r, 'Resolve task capability from topic', 'Harness', {
      topic: task.topic,
      task: task.child.id
    }, 'intent', key);
    else log(r, 'Resolve explicit capability', 'Harness', {
      capability: r.cap.id
    }, 'intent');
    const target = task ? task.child : p.workflows.find(x => x.id === r.cap.workflow),
      agent = p.agents.find(a => a.id === target.agent);
    log(r, 'Resolve workload', 'Harness', {
      workflow: target.id,
      du: agent?.du || null
    }, 'resolver', key);
    if (!check(r, 'release', {
        project: p
      }, key)) return 'Unapproved simulation release';
    if (p.lifecycle?.runtime_capabilities.includes(r.cap.id) && !r.releaseBound) {
      const rel = r.registry.get(p);
      if (!rel) return 'No matching published Skill Factory release. Run the factory and approve publication first.';
      r.project.workflows = clone(rel.candidate.workflows);
      r.project.tools = clone(rel.candidate.tools);
      r.releaseBound = true;
      log(r, 'Consume published artifact release', 'Harness', rel.manifest, 'runlock', key)
    }
    if (!task) {
      const committed = r.registry.read(r.deliveryKey);
      if (committed) return replay(r, committed);
    }
    log(r, 'Pin immutable simulation configuration', 'Harness', {
      fingerprint: ArtifactRegistry.fingerprint(p),
      release: p.release
    }, 'runlock', key);
    log(r, 'Resolve configured pattern', 'Harness', {
      mode: 'synthetic'
    }, 'pattern', key);
    log(r, 'Compose configured workflow', 'Harness', {
      workflow: target.id
    }, 'composition', key);
    return 'ok'
  }

  /* Same delivery key seen again: return the committed result without repeating effects. */
  function replay(r, committed) {
    if (committed.binding !== ArtifactRegistry.fingerprint({
        project: r.project,
        cap: r.cap,
        request: r.request
      })) return 'Delivery key bound to a different request or release';
    r.replayed = true;
    r.status = committed.status;
    r.facts = committed.facts;
    log(r, 'Replay committed result', 'Harness', {
      status: r.status,
      repeat_effect: false
    }, 'state');
    return 'replayed'
  }

  function startWorkload(r, w, key = null) {
    if (w.agent === 'workflow_engine') return;
    const a = r.project.agents.find(x => x.id === w.agent);
    for (const plan of PatternRegistry.plan(a.pattern, w)) log(r, plan.label, 'Harness', plan.detail, 'pattern', key);
    log(r, 'Start workload ' + a.du + ' · ' + a.name, a.name, {
      du: a.du,
      pattern: a.pattern
    }, 'duslot', key, {
      agent: a.id,
      source: 'harness',
      destination: 'agent',
      protocol: 'ADK invocation (proposed)'
    })
  }

  function step(r, decision) {
    if (!['READY', 'RUNNING', 'WAITING'].includes(r.status)) return;
    const s0 = r.scenario,
      p = r.project,
      pol = p.policies || {},
      initiator = pol.initiator || 'demo-requester',
      reviewer = pol.reviewer || 'demo-reviewer';
    if (r.status === 'READY') {
      if (r.architecture) {
        const f = Binding.fit(r.architecture, p);
        if (!f.ok) {
          deny(r, 'Harness incompatible: ' + f.missing.map(x => x.role + ' ' + x.reason).join('; '));
          return
        }
      }
      if (bpmnOwned(p, r.cap)) {
        const w = p.workflows.find(x => x.id === r.cap.workflow);
        log(r, 'Start process instance · ' + w.name, 'Workflow Engine', {
          process: w.id,
          business_key: r.deliveryKey,
          variables: Object.keys(r.request)
        }, 'workflowengine', null, {
          source: 'channel',
          destination: 'bpm',
          protocol: 'process start API (proposed)',
          via: ['channel']
        });
        if (!check(r, 'request', {
            cap: r.cap,
            request: r.request
          }, null, BPMN)) {
          deny(r, 'Process start request rejected', BPMN);
          return
        }
        const committed = r.registry.read(r.deliveryKey);
        if (committed) {
          const why = replay(r, committed);
          if (why !== 'replayed') deny(r, why, BPMN);
          return
        }
        r.status = 'RUNNING';
        return
      }
      const why = ingress(r, null);
      if (why === 'replayed') return;
      if (why !== 'ok') {
        deny(r, why);
        return
      }
      startWorkload(r, p.workflows.find(x => x.id === r.cap.workflow));
      r.status = 'RUNNING';
      return
    }
    if (++r.steps > 300) {
      r.status = 'FAILED';
      log(r, 'Execution limit', 'Harness', {});
      return
    }
    const f = r.stack.at(-1),
      w = p.workflows.find(x => x.id === f.w),
      s = w.steps.find(x => x.id === f.at),
      key = w.id + '/' + s.id,
      owner = w.agent === 'workflow_engine' ? 'Workflow Engine' : p.agents.find(a => a.id === w.agent).name;
    const governed = w.agent !== 'workflow_engine';
    if (governed && (!check(r, 'kill', {
        killed: s0.kill_at === key
      }, key) || !check(r, 'revocation', {
        revoked: s0.revoke_at === key
      }, key))) {
      finish(r, 'DENIED');
      return
    }
    if (r.status === 'WAITING') {
      if (!['approve', 'reject'].includes(decision)) {
        r.steps--;
        return
      }
      if (!check(r, 'approval', {
          decision,
          initiator,
          reviewer: s0.same_reviewer ? initiator : reviewer
        }, key, governed ? null : { owner: 'Workflow Engine', role: 'hitl', extra: { source: 'human', destination: 'bpm', protocol: 'user task completion' } })) {
        finish(r, 'DENIED');
        return
      }
      log(r, s.label + ' · ' + decision, 'Independent reviewer', {
        decision,
        reviewer
      }, 'hitl', key, {
        source: 'human',
        destination: governed ? 'harness' : 'bpm',
        protocol: governed ? 'HITL connector (proposed)' : 'user task completion'
      });
      if (decision === 'approve') {
        r.approval = {
          initiator,
          reviewer,
          step: key
        };
        if (s.save) r.facts[s.save] = clone(s.example)
      }
      f.at = decision === 'approve' ? s.next : s.on_reject;
      r.wait = null;
      r.status = 'RUNNING';
      return
    }
    if (s0.fault === key) {
      r.faultReached = true;
      log(r, 'Synthetic dependency unavailable', 'Harness', {
        step: key,
        fail_closed: true
      }, 'policy', key);
      finish(r, 'FAILED');
      return
    }
    if (s0.crash_at === key && !r.recovered) {
      const checkpoint = clone({
        facts: r.facts,
        stack: r.stack,
        toolCalls: r.toolCalls,
        modelCalls: r.modelCalls
      });
      r.attempt++;
      r.activeAttempt = r.attempt;
      Object.assign(r, checkpoint, {
        recovered: true
      });
      log(r, 'Restore simulated checkpoint under new fenced attempt', 'Harness', {
        attempt: r.attempt,
        checkpoint
      }, 'state', key);
      return
    }
    switch (s.type) {
      case 'tool':
      case 'model': {
        const t = s.type === 'tool' ? p.tools.find(x => x.id === s.tool) : null;
        if (t) {
          r.toolCalls++;
          if (!check(r, 'effect', {
              tool: t
            }, key) || !check(r, 'toolversion', {
              version: s0.bad_tool_version ? 'unapproved' : t.version || '1.0.0',
              approved: t.version || '1.0.0'
            }, key)) {
            finish(r, 'DENIED');
            break
          }
        } else r.modelCalls++;
        if (!check(r, 'budget', {
            steps: r.steps,
            tools: r.toolCalls,
            models: r.modelCalls,
            maxTools: pol.max_tool_calls ?? 20,
            maxModels: pol.max_model_calls ?? 10
          }, key) || !check(r, 'screen', {
            fault: s0.unsafe === key ? 'unsafe_content' : null
          }, key)) {
          finish(r, 'DENIED');
          break
        }
        const data = clone(t ? t.example : s.example);
        if (s0.override?.key === key) {
          data[s0.override.field] = s0.override.value;
          r.overrideReached = true
        }
        r.facts[s.save] = data;
        log(r, s.label, owner, {
          type: s.type,
          source: t?.system || 'Synthetic model fixture',
          effect: t?.effect || 'DRAFT',
          output: data
        }, t ? 'tool' : 'model', key, t ? {
          tool: t.id,
          system: t.system,
          source: 'agent',
          destination: 'tool',
          protocol: 'registered tool contract (proposed)'
        } : {
          source: 'agent',
          destination: 'model',
          protocol: 'synthetic fixture'
        });
        if (p.lifecycle?.candidate_step === key) {
          r.candidate = ArtifactRegistry.candidate(p, r.request);
          log(r, 'Generate candidate artifact bundle', 'Skill Factory', r.candidate, 'candidate', key)
        }
        f.at = s.next;
        break
      }
      case 'rule': {
        const [root, ...path] = s.field.split('.');
        const value = path.reduce((v, k) => v != null && Object.hasOwn(v, k) ? v[k] : undefined, root === 'facts' ? r.facts : r.request);
        const pass = value === s.equals;
        log(r, s.label, owner, {
          field: s.field,
          actual: value ?? null,
          expected: s.equals,
          pass
        }, 'validation', key);
        f.at = pass ? s.on_true : s.on_false;
        break
      }
      case 'system':
        if (p.lifecycle?.certification_step === key) {
          const ok = check(r, 'sandbox', {
            isolated: !s0.sandbox_denied,
            network: false
          }, key);
          r.certification = {
            passed: ok && !!r.candidate && !s0.certification_failed,
            checks: ['schema', 'synthetic sandbox', 'candidate existence']
          };
          log(r, 'Certify candidate', 'Independent certification', r.certification, 'certification', key);
          if (!r.certification.passed) {
            finish(r, 'DENIED');
            break
          }
        }
        if (p.lifecycle?.publication_step === key) r.publicationReady = !!r.approval && !!r.certification?.passed;
        log(r, s.label, owner, {
          effect: 'synthetic only'
        }, w.agent === 'workflow_engine' ? 'workflowengine' : 'controller', key);
        f.at = s.next;
        break;
      case 'human':
        r.wait = s.label;
        r.status = 'WAITING';
        log(r, s.label, governed ? 'Harness HITL connector' : 'Workflow Engine', {
          status: 'WAITING',
          message: 'Independent approval required'
        }, 'hitl', key, {
          source: governed ? 'harness' : 'bpm',
          destination: 'human',
          protocol: governed ? 'HITL connector (proposed)' : 'BPMN user task'
        });
        break;
      case 'call': {
        const child = p.workflows.find(x => x.id === s.workflow),
          topic = topicOf(r, s, child),
          frame = {
            w: child.id,
            at: child.entry
          },
          mapFacts = () => {
            if (s.inputs !== undefined || s.outputs !== undefined) {
              frame.parentFacts = r.facts;
              frame.outputs = s.outputs || [];
              r.facts = Object.fromEntries((s.inputs || []).filter(k => Object.hasOwn(frame.parentFacts, k)).map(k => [k, clone(frame.parentFacts[k])]))
            }
          };
        if (governed) {
          /* agent → agent: delegation stays inside the harness session (no external task, no new ingress) */
          log(r, s.label + ' · delegate to sub-agent', 'Harness', {
            workflow: child.id,
            agent: child.agent
          }, 'controller', key, {
            source: 'agent',
            destination: 'harness',
            protocol: 'in-harness delegation (proposed)'
          });
          startWorkload(r, child, key);
          frame.kind = 'subagent';
          mapFacts();
          r.stack.push(frame);
          break
        }
        if (child.agent === 'workflow_engine') {
          /* BPMN → BPMN: call activity inside the process engine; the harness is not involved */
          log(r, s.label + ' · call activity started', 'Workflow Engine', {
            subprocess: child.id
          }, 'workflowengine', key, BPMN.extra);
          frame.kind = 'callactivity';
          mapFacts();
          r.stack.push(frame);
          break
        }
        log(r, s.label + ' · external task created', 'Workflow Engine', {
          topic,
          delegated_workflow: child.id,
          variables: s.inputs || []
        }, 'workflowengine', key, {
          source: 'bpm',
          destination: 'bpm',
          protocol: 'BPMN external service task',
          topic,
          via: ['tasktopic']
        });
        log(r, 'Fetch and lock external task', 'Task Resolver', {
          topic,
          worker: 'task-resolver',
          lock_duration_ms: 300000
        }, 'taskresolver', key, {
          source: 'resolver',
          destination: 'bpm',
          protocol: 'external task fetchAndLock (REST)',
          topic,
          via: ['tasktopic']
        });
        log(r, 'Prepare typed task request from process variables', 'Task Resolver', {
          workflow: child.id,
          inputs: s.inputs || [],
          mapping: 'topic route in resolver configuration'
        }, 'taskresolver', key, {
          source: 'resolver',
          destination: 'resolver',
          protocol: 'internal'
        });
        log(r, 'Invoke harness through API gateway', 'Task Resolver', {
          topic,
          auth: 'workload identity token (synthetic)'
        }, 'taskresolver', key, {
          source: 'resolver',
          destination: 'gateway',
          protocol: 'HTTPS + bearer token (proposed)',
          via: ['gateway']
        });
        const entered = ingress(r, {
          step: s,
          child,
          key,
          topic
        });
        if (entered !== 'ok') {
          log(r, 'Task invocation denied', 'Harness', {
            reason: entered
          }, 'policy', key);
          handBack(r, child.id, 'DENIED');
          break
        }
        startWorkload(r, child, key);
        frame.kind = 'external';
        mapFacts();
        r.stack.push(frame);
        break
      }
      case 'end':
        finish(r, s.status);
        break;
    }
  }

  function run(r, auto = false) {
    let n = 0;
    while (['READY', 'RUNNING', 'WAITING'].includes(r.status) && n++ < 400) {
      if (r.status === 'WAITING') {
        if (!auto) break;
        step(r, r.scenario.reject && !r.rejected ? (r.rejected = true, 'reject') : 'approve')
      } else step(r)
    }
    return r
  }
  return {
    create,
    step,
    run
  };
})();

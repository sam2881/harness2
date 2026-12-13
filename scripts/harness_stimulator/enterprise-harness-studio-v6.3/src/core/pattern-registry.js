/* Distinct bounded synthetic planning policies, not live ADK implementations. */
window.PatternRegistry = (() => {
  const strategies = {
    deterministic: w => [{
      label: 'Use prescribed workflow',
      detail: {
        order: 'manifest',
        model_decisions: 0
      }
    }],
    hybrid: w => [{
      label: 'Bind deterministic graph and bounded model fixtures',
      detail: {
        model_steps: w.steps.filter(s => s.type === 'model').length
      }
    }],
    single_agent: w => [{
      label: 'Bind one workload',
      detail: {
        delegations: w.steps.filter(s => s.type === 'call').length
      }
    }],
    planner_executor: w => [{
      label: 'Construct synthetic plan',
      detail: {
        entry: w.entry,
        steps: w.steps.map(s => s.id)
      }
    }, {
      label: 'Validate plan against approved graph',
      detail: {
        approved: true
      }
    }],
    generator_critic: w => [{
      label: 'Generate candidate from approved graph',
      detail: {
        entry: w.entry
      }
    }, {
      label: 'Critic validates candidate before execution',
      detail: {
        bounded_reviews: 1
      }
    }],
    multi_agent: w => [{
      label: 'Resolve declared delegation contracts',
      detail: {
        delegations: w.steps.filter(s => s.type === 'call').map(s => s.workflow)
      }
    }]
  };
  return {
    plan: (name, w) => (strategies[name] || strategies.deterministic)(w),
    names: Object.keys(strategies)
  };
})();

/* Trace cursor independent of rendering. An engine tick can emit multiple events;
   Back only reviews recorded history and never repeats effects. */
window.TracePlayer = (() => {
  const running = r => ['READY', 'RUNNING'].includes(r.status);

  function advance(s, make, already = false) {
    const r = s.run || make();
    if (!r) return false;
    if (s.pos < r.trace.length - 1) {
      s.pos++;
      return true
    }
    if (!already) {
      let n = 0;
      while (running(r) && s.pos >= r.trace.length - 1 && n++ < 320) Engine.step(r)
    }
    if (s.pos < r.trace.length - 1) {
      s.pos++;
      return true
    }
    return false
  }

  function runAll(s, make) {
    const r = s.run || make();
    if (!r) return false;
    let n = 0;
    while (running(r) && n++ < 320) Engine.step(r);
    s.pos = r.trace.length - 1;
    if (running(r)) throw Error('Simulation did not reach a decision or terminal state within the execution limit. Reset to retry.');
    return true
  }

  /* Breakpoint: advance one recorded event at a time until `hit(event, previousEvent)` is true,
     a human decision is pending, or the run ends. Returns the reason it stopped. */
  function runTo(s, make, hit, limit = 5000) {
    const r = s.run || make();
    if (!r) return 'none';
    for (let n = 0; n < limit; n++) {
      if (!advance(s, make)) return r.status === 'WAITING' ? 'decision' : 'end';
      if (hit(r.trace[s.pos], r.trace[s.pos - 1])) return 'hit';
    }
    throw Error('Breakpoint not reached within the execution limit. Reset to retry.');
  }

  function decision(s, d) {
    const r = s.run;
    if (!r || r.status !== 'WAITING' || s.pos !== r.trace.length - 1) return false;
    Engine.step(r, d);
    return true
  }
  return {
    running,
    advance,
    runAll,
    runTo,
    decision
  };
})();

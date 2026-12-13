/* Shared Plane/View selectors and lens helpers used by Harness and Simulator. */
(() => {
  const {
    $,
    S,
    e,
    render
  } = Studio;
  /* ---------- Harness view (viewer + editor) ---------- */
  const LENSES = ViewControls.VIEWS;

  function viewSelectors(a) {
    if (!ViewControls.planes(a).some(x => x[0] === S.plane)) S.plane = 'all';
    const options = (xs, v) => xs.map(([k, l]) => `<option value="${e(k)}" ${k===v?'selected':''}>${e(l)}</option>`).join('');
    return `<label class="selectfield">Plane <select class="i" id="planeSel" aria-label="Architecture plane">${options(ViewControls.planes(a),S.plane)}</select></label><label class="selectfield">View <select class="i" id="viewSel" aria-label="Architecture view">${options(LENSES,S.lens)}</select></label>`
  }

  function bindViews(v) {
    $('#planeSel', v).onchange = ev => {
      S.plane = ev.target.value;
      S.sel = null;
      if (S.lens === 'physical' && S.plane !== 'all') S.lens = 'logical';
      render()
    };
    $('#viewSel', v).onchange = ev => {
      S.lens = ev.target.value;
      S.sel = null;
      if (S.lens === 'physical') S.plane = 'all';
      render()
    }
  }

  function graphFor(a, p) {
    return S.lens === 'physical' ? Layout.physical(a, p) : Layout.architecture(a, p)
  }

  function viewNote(a, spec, p) {
    if (spec.heat) return `<b>Reuse heatmap</b> · ${e(p?.project.name||'No project')} · ${spec.heat.total} synthetic scenarios. Badge = scenarios reaching a node / total; not production traffic or risk.`;
    if (spec.note) return e(spec.note);
    
    return S.plane === 'all' ? 'All planes · click a component to inspect; use the legend to control connector types.' : 'Selected plane emphasized; other planes remain for context. Active trace nodes stay visible.'
  }
  Object.assign(Studio, {
    LENSES,
    bindViews,
    graphFor,
    viewNote,
    viewSelectors
  });
})();

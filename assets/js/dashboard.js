document.addEventListener('DOMContentLoaded', () => {
    bindDemoToggle();
    spark(document.getElementById('chartAgb'), [10, 14, 13, 16, 20, 18, 23, 21, 24, 26, 22]);
    bars(document.getElementById('chartApi'), [5, 8, 12, 9, 14, 11, 16, 12]);
    hbars(document.getElementById('chartFactors'), [78, 66, 52, 44, 32]);
    spark(document.getElementById('chartLoss'), [2, 3, 2, 4, 5, 3, 4, 6, 5, 5, 4, 3]);
    const s = getState(); renderRuns(s);
});
function renderRuns(state) {
    const c = document.getElementById('recentRuns');
    if (!state.runs.length) { c.innerHTML = '<p class="muted">No runs yet. Trigger one from <strong>Run MRV</strong>.</p>'; return; }
    const list = state.runs.slice(-6).reverse().map(r =>
        `<div class="row" style="justify-content:space-between;">
       <div><strong>${r.run_id}</strong> · <span class="muted">${r.model_version}</span></div>
       <div class="badge tooltip" data-tip="AGB ± CI">AGB ${r.agb_mean.toFixed(1)} ± ${(r.ci.high - r.ci.low).toFixed(1)}</div>
     </div>`).join('');
    c.innerHTML = list;
}

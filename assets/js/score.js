document.addEventListener('DOMContentLoaded', () => {
    const s = getState(); const sel = document.getElementById('scoreProject');
    sel.innerHTML = s.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    bindDemoToggle('demoToggleScore');
});
function computeScore() {
    const sel = document.getElementById('scoreProject'); if (!sel.value) { toast('Select a project'); return; }
    const out = document.getElementById('scoreValue'); const reason = document.getElementById('scoreReasons');
    out.textContent = '…'; reason.textContent = 'Computing…';
    const s = getState(); const latency = s.demo ? 180 + Math.random() * 120 : 500 + Math.random() * 500;
    setTimeout(() => {
        const score = Math.round(68 + Math.random() * 22);
        out.textContent = score + ' / 100';
        reason.textContent = 'Primary drivers: low cloud cover, recent baseline, adequate sampling. Flags: potential leakage risk.';
        bars(document.getElementById('chartScoreFactors'), [76, 58, 51, 34, 30]);
        document.getElementById('scoreJson').textContent = JSON.stringify({
            integrity_score: score,
            top_factors: [{ label: 'Cloud cover', contribution: 0.34 }, { label: 'Sampling', contribution: 0.22 }, { label: 'Model recency', contribution: 0.18 }],
            flags: ['leakage-risk'],
            lineage: { model_version: 'vv-score-0.1', commit_hash: s.demo ? 'golden-a1b2c3' : 'a1b2c3', timestamp: new Date().toISOString() }
        }, null, 2);
        toast('Score ready');
    }, latency);
}
function copyScoreReport() {
    copyText(`Integrity Score\n${document.getElementById('scoreJson').textContent}`);
}

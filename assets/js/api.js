document.addEventListener('DOMContentLoaded', () => bindDemoToggle('demoToggleApi'));
function runApi() {
    const route = document.getElementById('apiRoute').value; let payload;
    try { payload = JSON.parse(document.getElementById('apiPayload').value || '{}'); } catch { toast('Invalid JSON'); return; }
    const s = getState(); const start = performance.now(); const out = document.getElementById('apiResponse'); out.textContent = 'Sending…';
    setTimeout(() => {
        const latency = Math.round(performance.now() - start) + (s.demo ? 0 : 250);
        const baseLineage = { data_source_ids: ['S2:L2A'], model_version: 'vv-mrv-0.2', parameters: {}, commit_hash: s.demo ? 'golden-b7e1c9a' : 'b7e1c9a', timestamp: new Date().toISOString() };
        const res = route === '/mrv'
            ? { ...payload, agb_mean: 88.4, agb_total: 912345, loss_area: 342, confidence_interval: { low: 80.2, high: 94.1 }, change_map_url: 'in-map overlay', run_id: 'RUN-DEMO', lineage: baseLineage }
            : { ...payload, integrity_score: 84, top_factors: [{ label: 'Cloud', contribution: 0.34 }], flags: ['leakage-risk'], lineage: baseLineage };
        out.textContent = JSON.stringify({ meta: { latency_ms: latency, demo: s.demo }, data: res }, null, 2);
    }, s.demo ? 220 : 520);
}
function copyCurl() {
    const route = document.getElementById('apiRoute').value; const payload = document.getElementById('apiPayload').value;
    const curl = `curl -X POST https://api.terracred.example${route} \\
  -H "Authorization: Bearer $TC_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${payload.replace(/'/g, "'\\''")}'`;
    copyText(curl);
}

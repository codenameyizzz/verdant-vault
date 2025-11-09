document.addEventListener('DOMContentLoaded', () => {
    bindDemoToggle(); // demo toggle
    initTabs();

    // Integrity tab
    const s = getState();
    const sel = document.getElementById('ccProject');
    sel.innerHTML = s.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    document.getElementById('btnScore').addEventListener('click', computeScore);
    document.getElementById('btnCopyScore').addEventListener('click', () => copyText(document.getElementById('ccScoreJson').textContent));

    // API tab
    document.getElementById('btnSend').addEventListener('click', runApi);
    document.getElementById('btnCurl').addEventListener('click', copyCurl);

    // Profile tab
    document.getElementById('btnRotate').addEventListener('click', () => {
        const el = document.getElementById('ccApiKey');
        el.value = 'vv_live_•••••••••••' + Math.random().toString(36).slice(2, 6);
        toast('Key rotated (dummy)');
    });
    document.getElementById('btnSaveProfile').addEventListener('click', () => toast('Profile saved (dummy)'));

    // Lineage table
    renderLineageTable();

    // Status charts
    bars(document.getElementById('ccLatency'), [1200, 900, 700, 500, 300, 220, 180, 120, 80]);
    spark(document.getElementById('ccUptime'), [99.9, 99.91, 99.95, 99.97, 99.98, 99.99, 99.97, 99.99]);
    bars(document.getElementById('ccErrors'), [1.8, 1.2, 0.9, 0.6, 0.4, 0.3, 0.2]);
});

function initTabs() {
    const tabs = [...document.querySelectorAll('.cc-tab')];
    const panels = {
        integrity: document.getElementById('panel-integrity'),
        lineage: document.getElementById('panel-lineage'),
        api: document.getElementById('panel-api'),
        status: document.getElementById('panel-status'),
        profile: document.getElementById('panel-profile'),
    };
    tabs.forEach(t => {
        t.addEventListener('click', () => {
            tabs.forEach(x => x.setAttribute('aria-selected', 'false'));
            t.setAttribute('aria-selected', 'true');
            Object.values(panels).forEach(p => p.classList.remove('active'));
            panels[t.dataset.tab].classList.add('active');
        });
    });
}

/* ===== Integrity Logic (dummy) ===== */
function computeScore() {
    const s = getState();
    const out = document.getElementById('ccScore'); const reason = document.getElementById('ccScoreReason');
    out.textContent = '…'; reason.textContent = 'Computing…';
    const latency = s.demo ? 180 + Math.random() * 120 : 500 + Math.random() * 500;
    setTimeout(() => {
        const score = Math.round(68 + Math.random() * 22);
        out.textContent = score + ' / 100';
        reason.textContent = 'Primary drivers: low cloud cover, recent baseline, adequate sampling. Flags: potential leakage risk.';
        bars(document.getElementById('ccFactors'), [76, 58, 51, 34, 30]);
        document.getElementById('ccScoreJson').textContent = JSON.stringify({
            integrity_score: score,
            top_factors: [{ label: 'Cloud cover', contribution: 0.34 }, { label: 'Sampling', contribution: 0.22 }, { label: 'Model recency', contribution: 0.18 }],
            flags: ['leakage-risk'],
            lineage: { model_version: 'vv-score-0.1', commit_hash: s.demo ? 'golden-a1b2c3' : 'a1b2c3', timestamp: new Date().toISOString() }
        }, null, 2);
        toast('Score ready');
    }, latency);
}

/* ===== Lineage ===== */
function renderLineageTable() {
    const s = getState(); const tb = document.getElementById('ccLineageTable');
    tb.innerHTML = s.lineage.map(l => `
    <tr>
      <td>${l.id}</td><td>${l.data}</td><td>${l.model}</td>
      <td><code style="font-size:.8rem;">${l.params}</code></td>
      <td><code>${l.commit}</code></td><td>${new Date(l.ts).toLocaleString()}</td>
      <td><button class="btn btn-outline" onclick='downloadJSON(${JSON.stringify(l.json)})'>Download</button></td>
    </tr>`).join('') || `<tr><td colspan="7" class="muted">No lineage yet. Run MRV first.</td></tr>`;
}
function downloadJSON(json) {
    const blob = new Blob([json], { type: 'application/json' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'lineage.json'; a.click(); URL.revokeObjectURL(url);
}

/* ===== API Explorer (dummy) ===== */
function runApi() {
    const route = document.getElementById('ccRoute').value; let payload;
    try { payload = JSON.parse(document.getElementById('ccPayload').value || '{}'); } catch { toast('Invalid JSON'); return; }
    const s = getState(); const start = performance.now(); const out = document.getElementById('ccResponse'); out.textContent = 'Sending…';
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
    const route = document.getElementById('ccRoute').value; const payload = document.getElementById('ccPayload').value;
    const curl = `curl -X POST https://api.verdantvault.example${route} \\
  -H "Authorization: Bearer $VV_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${payload.replace(/'/g, "'\\''")}'`;
    copyText(curl);
}

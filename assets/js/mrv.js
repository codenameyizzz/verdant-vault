let leafletMap, aoiLayer, tempLatLngs = [];
function initMap() {
    // Leaflet OSM tiles
    leafletMap = L.map('leafletMap', { zoomControl: true, attributionControl: true }).setView([-2.2, 115.0], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18, attribution: '© OpenStreetMap'
    }).addTo(leafletMap);

    aoiLayer = L.layerGroup().addTo(leafletMap);

    // Click to add vertices
    leafletMap.on('click', e => {
        tempLatLngs.push([e.latlng.lat, e.latlng.lng]);
        redrawTemp();
    });
}
function redrawTemp() {
    aoiLayer.clearLayers();
    if (tempLatLngs.length) {
        L.polyline(tempLatLngs, { color: '#1CBF73', weight: 2, dashArray: '6,4' }).addTo(aoiLayer);
        tempLatLngs.forEach(ll => L.circleMarker(ll, { radius: 4, color: '#0F6D3E', fillColor: '#1CBF73', fillOpacity: .9 }).addTo(aoiLayer));
    }
}
function finishPolygon() {
    if (tempLatLngs.length < 3) { toast('Add at least 3 points'); return; }
    aoiLayer.clearLayers();
    const poly = L.polygon(tempLatLngs, { color: '#0F6D3E', fillColor: '#1CBF73', fillOpacity: .25, weight: 2 }).addTo(aoiLayer);
    leafletMap.fitBounds(poly.getBounds());
    const ha = Math.round(Math.abs(turf.area(turf.polygon([tempLatLngs.map(([lat, lng]) => [lng, lat])])) / 10000)); // turf.js
    const s = getState(); s.aoi = { id: 'AOI-' + Math.random().toString(36).slice(2, 6).toUpperCase(), area_ha: ha }; setState(s);
    document.getElementById('aoiSummary').textContent = `Selected AOI: ${s.aoi.id} · ~${s.aoi.area_ha.toLocaleString()} ha`;
    tempLatLngs = [];
    // Add a fake "change layer" overlay inside AOI
    L.polygon(poly.getLatLngs(), { color: '#EF4444', fillColor: '#EF4444', fillOpacity: .18, weight: 1, dashArray: '4,4' }).addTo(aoiLayer);
}
function clearAOI() { tempLatLngs = []; aoiLayer.clearLayers(); document.getElementById('aoiSummary').textContent = 'No AOI selected.'; }

function uploadGeoJSON(evt) {
    const file = evt.target.files?.[0]; if (!file) { toast('No file'); return; }
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const gj = JSON.parse(reader.result);
            const layer = L.geoJSON(gj, { style: { color: '#0F6D3E', fillColor: '#1CBF73', fillOpacity: .25, weight: 2 } }).addTo(aoiLayer);
            leafletMap.fitBounds(layer.getBounds());
            const areaHa = Math.round(Math.abs(turf.area(gj) / 10000));
            const s = getState(); s.aoi = { id: file.name.replace(/\W+/g, '-').slice(0, 10).toUpperCase(), area_ha: areaHa }; setState(s);
            document.getElementById('aoiSummary').textContent = `Selected AOI: ${s.aoi.id} · ~${s.aoi.area_ha.toLocaleString()} ha`;
        } catch { toast('Invalid GeoJSON'); }
    };
    reader.readAsText(file);
}

function pickFromCatalog() {
    // Dummy rectangle over Kalimantan
    aoiLayer.clearLayers();
    const rect = L.polygon([[0, 113], [0, 117], [2, 117], [2, 113], [0, 113]], { color: '#0F6D3E', fillColor: '#1CBF73', fillOpacity: .25, weight: 2 }).addTo(aoiLayer);
    leafletMap.fitBounds(rect.getBounds());
    const s = getState(); s.aoi = { id: 'CATALOG:BH-RES', area_ha: 12400 }; setState(s);
    document.getElementById('aoiSummary').textContent = `Selected AOI: ${s.aoi.id} · ~${s.aoi.area_ha.toLocaleString()} ha`;
    // change layer mock
    L.polygon([[0.3, 113.4], [0.3, 116.5], [1.7, 116.5], [1.7, 113.4]], { color: '#EF4444', fillColor: '#EF4444', fillOpacity: .18, weight: 1, dashArray: '4,4' }).addTo(aoiLayer);
}

function runMRV() {
    const s = getState(); if (!s.aoi) { toast('Please select an AOI first'); return; }
    const resBox = document.getElementById('mrvResult');
    resBox.innerHTML = '<div class="skeleton" style="height:120px;"></div>';

    const golden = s.demo;
    const latency = golden ? 280 + Math.random() * 120 : 700 + Math.random() * 600;

    setTimeout(() => {
        // Produce detailed dummy result
        const N = 24;
        const dist = [...Array(N)].map((_, i) => Math.round(50 + 30 * Math.sin(i / 3) + Math.random() * 12)); // AGB distribution
        const mean = +(dist.reduce((a, b) => a + b, 0) / N).toFixed(1);
        const ciLow = dist.map(v => v - 5 - Math.random() * 3);
        const ciHigh = dist.map(v => v + 5 + Math.random() * 3);
        const lossArea = Math.round(s.aoi.area_ha * (0.02 + Math.random() * 0.03));
        const result = {
            agb_series: dist, agb_mean: mean, agb_total: (s.aoi.area_ha * mean) | 0,
            loss_area: lossArea,
            confidence_interval: { low: Math.min(...ciLow), high: Math.max(...ciHigh) },
            change_map_url: '(in-map overlay demo)',
            latency_ms: Math.round(latency),
            run_id: `RUN-${(Math.random().toString(36).slice(2, 8)).toUpperCase()}`,
            lineage: {
                data_source_ids: ['SENTINEL-2:L2A:2024-07', 'PLANET-SCOPE:2024-06'],
                model_version: document.getElementById('paramModel').value,
                parameters: { window_months: +document.getElementById('paramWindow').value, ci: document.getElementById('paramCI').value, mask: document.getElementById('paramMask').value },
                commit_hash: golden ? 'golden-b7e1c9a' : 'b7e1c9a',
                timestamp: new Date().toISOString(),
                demo: golden
            }
        };
        s.runs.push({ ...result, ci: { low: result.confidence_interval.low, high: result.confidence_interval.high }, model_version: result.lineage.model_version });
        s.lineage.push({
            id: result.run_id, data: result.lineage.data_source_ids.join(','), model: result.lineage.model_version,
            params: JSON.stringify(result.lineage.parameters), commit: result.lineage.commit_hash, ts: result.lineage.timestamp,
            json: JSON.stringify(result, null, 2)
        });
        setState(s);

        // Render report
        const reportHTML = `
      <div class="grid grid-2">
        <div class="card" style="box-shadow:none;">
          <div class="card-header"><strong>Summary</strong><span class="badge">${result.lineage.demo ? 'Demo (Golden Run)' : 'Live'}</span></div>
          <div class="card-body">
            <div class="row" style="gap:.6rem;flex-wrap:wrap;">
              <div class="badge tooltip" data-tip="Above-ground biomass mean">AGB Mean <strong>${result.agb_mean.toFixed(1)}</strong></div>
              <div class="badge">AGB Total <strong>${result.agb_total.toLocaleString()}</strong></div>
              <div class="badge">Loss Area <strong>${result.loss_area.toLocaleString()} ha</strong></div>
              <div class="badge">CI <strong>${result.confidence_interval.low.toFixed(1)}–${result.confidence_interval.high.toFixed(1)}</strong></div>
              <div class="badge">Latency <strong>${result.latency_ms} ms</strong></div>
              <div class="badge">Run <strong>${result.run_id}</strong></div>
            </div>
            <p class="muted" style="margin-top:.6rem;">Provenance: ${result.lineage.data_source_ids.join(', ')} · ${result.lineage.model_version} · commit <code>${result.lineage.commit_hash}</code></p>
          </div>
        </div>
        <div class="card" style="box-shadow:none;">
          <div class="card-header"><strong>AGB Distribution</strong><span class="badge">Mean ± CI band</span></div>
          <div class="card-body"><canvas id="chartAgbDist" height="160"></canvas></div>
        </div>
      </div>
      <div class="row">
        <button class="btn btn-outline" onclick="exportCSV()">Export CSV</button>
        <button class="btn btn-outline" onclick="exportGeoJSON()">Export GeoJSON</button>
        <button class="btn btn-outline" onclick="copyText(document.getElementById('mrvJson').textContent)">Copy JSON</button>
      </div>
      <pre id="mrvJson" class="card" style="padding:1rem; overflow:auto; background:#0b1220; color:#e2e8f0; border:none;">${JSON.stringify(result, null, 2)}</pre>
    `;
        document.getElementById('mrvResult').innerHTML = reportHTML;
        lineCI(document.getElementById('chartAgbDist'), result.agb_series, ciLow, ciHigh);
        toast('MRV completed');
    }, latency);
}

function exportCSV() {
    const s = getState(); const last = s.runs.at(-1); if (!last) { toast('No results to export'); return; }
    const csv = 'run_id,latency_ms,agb_mean,agb_total,loss_area,ci_low,ci_high\n' +
        `${last.run_id},${last.latency_ms || 0},${last.agb_mean.toFixed(2)},${last.agb_total},${last.loss_area},${last.ci.low.toFixed(2)},${last.ci.high.toFixed(2)}`;
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${last.run_id}.csv`; a.click(); URL.revokeObjectURL(url);
}
function exportGeoJSON() {
    const s = getState(); const last = s.runs.at(-1); if (!last) { toast('No results to export'); return; }
    const gj = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { run_id: last.run_id }, geometry: { type: 'Polygon', coordinates: [[[113, 0], [117, 0], [117, 2], [113, 2], [113, 0]]] } }] };
    const blob = new Blob([JSON.stringify(gj, null, 2)], { type: 'application/geo+json' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${last.run_id}.geojson`; a.click(); URL.revokeObjectURL(url);
}

window.addEventListener('DOMContentLoaded', () => {
    bindDemoToggle('demoToggleMrv');
    initMap();
    const s = getState();
    document.getElementById('aoiSummary').textContent = `Selected AOI: ${s.aoi?.id || '—'} · ~${(s.aoi?.area_ha || 0).toLocaleString()} ha`;
});

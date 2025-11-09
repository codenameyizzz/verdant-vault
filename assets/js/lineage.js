document.addEventListener('DOMContentLoaded', () => { renderLineage(); });
function renderLineage() {
    const s = getState(); const tb = document.getElementById('lineageTable');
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

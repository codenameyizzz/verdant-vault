// Global demo state (persisted)
const VV_KEY = 'vv_state_v2';
const defaultState = {
    demo: true,
    user: { email: 'demo@terracred.example', role: 'Analyst' },
    projects: [
        { id: 'P-001', name: 'Bukit Hijau Reserve', aoi: 'CATALOG:BH-RES', hectares: 23045, lastRun: '—' },
        { id: 'P-002', name: 'Karst Valley', aoi: 'CATALOG:KV-01', hectares: 8450, lastRun: '—' },
        { id: 'P-003', name: 'Mangrove Delta', aoi: 'CATALOG:MG-DEL', hectares: 16200, lastRun: '—' }
    ],
    runs: [],
    lineage: [],
    aoi: { id: 'DEMO-1', area_ha: 12400 }
};
function getState() { try { return JSON.parse(localStorage.getItem(VV_KEY)) || structuredClone(defaultState); } catch { return structuredClone(defaultState); } }
function setState(s) { localStorage.setItem(VV_KEY, JSON.stringify(s)); }
function toast(msg) { const t = document.getElementById('toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1900); }

// Demo toggle
function bindDemoToggle(id = 'demoToggle') {
    const s = getState(); const el = document.getElementById(id); if (!el) return;
    el.checked = !!s.demo; el.addEventListener('change', () => { const st = getState(); st.demo = el.checked; setState(st); toast(`Demo mode ${el.checked ? 'ON' : 'OFF'}`); });
}

// Simple copy helper
function copyText(txt) { navigator.clipboard.writeText(txt); toast('Copied'); }

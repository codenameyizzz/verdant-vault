document.addEventListener('DOMContentLoaded', () => {
    renderProjects();
    document.getElementById('projectSearch')?.addEventListener('input', renderProjects);
});
function renderProjects() {
    const s = getState(); const q = (document.getElementById('projectSearch')?.value || '').toLowerCase();
    const rows = s.projects.filter(p => p.name.toLowerCase().includes(q)).map(p => `
    <tr>
      <td><strong>${p.name}</strong><div class="muted" style="font-size:.85rem;">${p.id}</div></td>
      <td>${p.aoi}</td><td>${p.hectares.toLocaleString()}</td><td>${p.lastRun}</td>
      <td class="table-actions">
        <a class="btn btn-outline" href="mrv.html">Open</a>
        <a class="btn btn-outline" href="score.html">Score</a>
        <button class="btn btn-danger" onclick="deleteProject('${p.id}')">Delete</button>
      </td>
    </tr>`).join('');
    document.getElementById('projectsTable').innerHTML = rows || `<tr><td colspan="5" class="muted">No projects found.</td></tr>`;
}
function createProject() {
    const s = getState(); const name = prompt('Project name'); if (!name) return;
    const id = 'P-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    s.projects.push({ id, name, aoi: 'POLY(…new)', hectares: Math.floor(5000 + Math.random() * 20000), lastRun: '—' });
    setState(s); renderProjects(); toast('Project created');
}
function deleteProject(id) {
    const s = getState(); s.projects = s.projects.filter(p => p.id !== id); setState(s); renderProjects(); toast('Deleted');
}

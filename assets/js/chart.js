function spark(canvas, values) {
    const ctx = canvas.getContext('2d'); const w = canvas.width = canvas.clientWidth; const h = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h); const m = 20, xs = (w - 2 * m) / (values.length - 1), max = Math.max(...values), min = Math.min(...values);
    ctx.lineWidth = 2; ctx.strokeStyle = '#0F6D3E'; ctx.beginPath();
    values.forEach((v, i) => { const x = m + xs * i; const y = h - m - (((v - min) / (max - min || 1)) * (h - 2 * m)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.fillStyle = 'rgba(28,191,115,.12)'; ctx.lineTo(w - m, h - m); ctx.lineTo(m, h - m); ctx.closePath(); ctx.fill();
}
function bars(canvas, values) {
    const ctx = canvas.getContext('2d'); const w = canvas.width = canvas.clientWidth; const h = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h); const m = 30, bw = (w - 2 * m) / values.length - 12, max = Math.max(...values, 1);
    values.forEach((v, i) => { const x = m + i * (bw + 12); const bh = (v / max) * (h - 2 * m); const y = h - m - bh; ctx.fillStyle = i % 2 ? '#1CBF73' : '#0F6D3E'; ctx.fillRect(x, y, bw, bh); });
}
function hbars(canvas, values) {
    const ctx = canvas.getContext('2d'); const w = canvas.width = canvas.clientWidth; const h = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h); const m = 20, gh = (h - 2 * m) / values.length - 10, max = Math.max(...values, 1);
    values.forEach((v, i) => { const y = m + i * (gh + 10); const bw = ((v / max) * (w - 2 * m)); ctx.fillStyle = i % 2 ? '#1CBF73' : '#0F6D3E'; ctx.fillRect(m, y, bw, gh); });
}
function lineCI(canvas, values, ciLow, ciHigh) {
    const ctx = canvas.getContext('2d'); const w = canvas.width = canvas.clientWidth; const h = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h); const m = 30, xs = (w - 2 * m) / (values.length - 1);
    const max = Math.max(...values, ...ciHigh), min = Math.min(...values, ...ciLow);
    // CI band
    ctx.fillStyle = 'rgba(28,191,115,.12)'; ctx.beginPath();
    ciHigh.forEach((v, i) => { const x = m + xs * i; const y = h - m - (((v - min) / (max - min || 1)) * (h - 2 * m)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    for (let i = ciLow.length - 1; i >= 0; i--) { const v = ciLow[i]; const x = m + xs * i; const y = h - m - (((v - min) / (max - min || 1)) * (h - 2 * m)); ctx.lineTo(x, y); }
    ctx.closePath(); ctx.fill();
    // Mean
    ctx.lineWidth = 2; ctx.strokeStyle = '#0F6D3E'; ctx.beginPath();
    values.forEach((v, i) => { const x = m + xs * i; const y = h - m - (((v - min) / (max - min || 1)) * (h - 2 * m)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
}

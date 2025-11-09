document.addEventListener('DOMContentLoaded', () => {
    bars(document.getElementById('chartLatency'), [1200, 900, 700, 500, 300, 220, 180, 120, 80]);
    spark(document.getElementById('chartUptime'), [99.9, 99.91, 99.95, 99.97, 99.98, 99.99, 99.97, 99.99]);
    bars(document.getElementById('chartError'), [1.8, 1.2, 0.9, 0.6, 0.4, 0.3, 0.2]);
});

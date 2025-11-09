function rotateKey() {
    const el = document.getElementById('apiKey');
    el.value = 'tc_live_•••••••••••' + Math.random().toString(36).slice(2, 6);
    toast('Key rotated (dummy)');
}

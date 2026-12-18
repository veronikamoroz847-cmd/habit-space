function setTheme(themeName) {
    const state = loadState();
    state.theme = themeName;
    state.customColors = {};
    saveState(state);
    applyGlobalStyles();
    renderSettingsPage();
}

function setSettingsWallpaper(val) {
    const state = loadState();
    state.wallpaper = val;
    saveState(state);
    applyGlobalStyles();
}

function applyCustomColor(target, hex) {
    const state = loadState();
    state.customColors = state.customColors || {};
    state.customColors[target] = hex;
    saveState(state);
    applyGlobalStyles();
}

function resetCustomColors() {
    const state = loadState();
    state.customColors = {};
    saveState(state);
    applyGlobalStyles();
    renderSettingsPage();
}

function addCustomHabit() {
    const input = document.getElementById('newHabitName');
    const name = (input?.value || '').trim();
    if (!name) return;

    const state = loadState();
    state.customHabits = state.customHabits || [];
    state.customHabits.push({ id: Date.now(), name, done: false });
    saveState(state);
    input.value = '';
    renderCustomHabits();
}

function deleteCustomHabit(id) {
    const state = loadState();
    state.customHabits = (state.customHabits || []).filter(h => h.id !== id);
    saveState(state);
    renderCustomHabits();
}

function renderCustomHabits() {
    const state = loadState();
    const list = document.getElementById('customHabitsList');
    if (!list) return;
    list.innerHTML = '';

    (state.customHabits || []).forEach(h => {
        const li = document.createElement('li');
        li.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border:1px solid var(--border); border-radius:12px; background:var(--bg);';
        li.innerHTML = `
            <span>${h.name}</span>
            <button type="button" class="btn btn-ghost" style="padding:5px 10px; font-size:0.8rem;" onclick="deleteCustomHabit(${h.id})">Видалити</button>
        `;
        list.appendChild(li);
    });
}

function renderSettingsPage() {
    const state = loadState();
    const wp = document.getElementById('settingsWallpaper');
    if (wp) wp.value = state.wallpaper || 'none';
    const c = state.customColors || {};
    if (document.getElementById('pickBody') && c.body) document.getElementById('pickBody').value = c.body;
    if (document.getElementById('pickTopbar') && c.topbar) document.getElementById('pickTopbar').value = c.topbar;
    if (document.getElementById('pickCards') && c.cards) document.getElementById('pickCards').value = c.cards;
    if (document.getElementById('pickAccent') && c.accent && c.accent.startsWith('#')) {
        document.getElementById('pickAccent').value = c.accent;
    }
    renderCustomHabits();
}

document.addEventListener('DOMContentLoaded', renderSettingsPage);

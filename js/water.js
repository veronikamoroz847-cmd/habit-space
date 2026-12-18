// js/water.js
function renderWaterCalendar() {
    const state = loadState();
    const grid = document.getElementById('waterCalendar');
    grid.innerHTML = '';
    const goal = state.waterGoalMl || 2000;

    for (let d = 1; d <= 31; d++) {
        const ml = state.waterLog[d] || 0;
        const pct = Math.min(100, Math.round((ml / goal) * 100));
        const box = document.createElement('div');
        box.className = 'day-box';
        box.innerHTML = `
            <span class="day-num">${d}</span>
            <span class="day-val">${ml} мл</span>
            <span class="day-pct">${pct}%</span>
        `;
        grid.appendChild(box);
    }
}

function saveWaterDay() {
    const day = parseInt(document.getElementById('waterDay').value, 10);
    const ml = parseInt(document.getElementById('waterMl').value, 10);
    if (!day || day < 1 || day > 31 || isNaN(ml) || ml < 0) return;

    const state = loadState();
    state.waterLog[day] = ml;
    saveState(state);
    renderWaterCalendar();
}

function addQuickGlass() {
    const today = new Date().getDate();
    const state = loadState();
    state.waterLog[today] = (state.waterLog[today] || 0) + 250;
    saveState(state);
    renderWaterCalendar();
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('waterDay').value = new Date().getDate();
    renderWaterCalendar();
});

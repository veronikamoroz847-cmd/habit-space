// js/steps.js
function renderStepsCalendar() {
    const state = loadState();
    const grid = document.getElementById('stepsCalendar');
    grid.innerHTML = '';
    const goal = state.stepsGoal || 10000;

    for (let d = 1; d <= 31; d++) {
        const steps = state.stepsLog[d] || 0;
        const pct = Math.min(100, Math.round((steps / goal) * 100));
        const box = document.createElement('div');
        box.className = 'day-box';
        box.innerHTML = `
            <span class="day-num">${d}</span>
            <span class="day-val">${steps} кр.</span>
            <span class="day-pct">${pct}%</span>
        `;
        grid.appendChild(box);
    }
}

function saveStepsDay() {
    const day = parseInt(document.getElementById('stepsDay').value, 10);
    const steps = parseInt(document.getElementById('stepsCount').value, 10);
    if (!day || day < 1 || day > 31 || isNaN(steps) || steps < 0) return;

    const state = loadState();
    state.stepsLog[day] = steps;
    saveState(state);
    renderStepsCalendar();
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('stepsDay').value = new Date().getDate();
    renderStepsCalendar();
});

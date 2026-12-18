// js/study.js
function renderStudyCalendar() {
    const state = loadState();
    const grid = document.getElementById('studyCalendar');
    grid.innerHTML = '';
    const goal = state.studyGoalMin || 60;

    for (let d = 1; d <= 31; d++) {
        const mins = state.studyLog[d] || 0;
        const pct = Math.min(100, Math.round((mins / goal) * 100));
        const box = document.createElement('div');
        box.className = 'day-box';
        box.innerHTML = `
            <span class="day-num">${d}</span>
            <span class="day-val">${mins} хв</span>
            <span class="day-pct">${pct}%</span>
        `;
        grid.appendChild(box);
    }
}

function saveStudyDay() {
    const day = parseInt(document.getElementById('studyDay').value, 10);
    const mins = parseInt(document.getElementById('studyMins').value, 10);
    if (!day || day < 1 || day > 31 || isNaN(mins) || mins < 0) return;

    const state = loadState();
    state.studyLog[day] = mins;
    saveState(state);
    renderStudyCalendar();
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('studyDay').value = new Date().getDate();
    renderStudyCalendar();
});

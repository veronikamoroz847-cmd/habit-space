const YC_MONTHS = [
    'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
    'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
];

let selectedYcDay = new Date().getDate();

function getContrastColor(hex) {
    if (!hex || !hex.startsWith('#') || hex.length < 7) return 'var(--text)';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 145 ? '#141414' : '#ffffff';
}

function selectYcDay(day, paintWithActiveColor) {
    selectedYcDay = day;
    const state = loadState();
    const ym = document.getElementById('ycMonthSelect')?.value || state.activeMonth;
    const key = `${ym}-${day}`;
    state.yearInColorsDays = state.yearInColorsDays || {};
    const entry = state.yearInColorsDays[key] || {};

    if (paintWithActiveColor) {
        entry.color = state.selectedDayColor || '#f7c6d9';
        state.yearInColorsDays[key] = entry;
        saveState(state);
    }

    document.getElementById('ycSelectedTitle').textContent = `День ${day} (${ym}) — ${entry.color || 'без кольору'}`;
    document.getElementById('ycMood').value = entry.mood || '';
    document.getElementById('ycWater').value = entry.water || '';
    document.getElementById('ycSteps').value = entry.steps || '';
    document.getElementById('ycScore').value = entry.score || '';
    document.getElementById('ycNote').value = entry.note || '';

    renderYearColorsPage();
}

function saveYearDayDetails() {
    const state = loadState();
    const ym = document.getElementById('ycMonthSelect')?.value || state.activeMonth;
    const key = `${ym}-${selectedYcDay}`;
    state.yearInColorsDays = state.yearInColorsDays || {};
    const prev = state.yearInColorsDays[key] || {};

    state.yearInColorsDays[key] = {
        ...prev,
        color: prev.color || state.selectedDayColor || '#f7c6d9',
        mood: (document.getElementById('ycMood')?.value || '').trim(),
        water: (document.getElementById('ycWater')?.value || '').trim(),
        steps: (document.getElementById('ycSteps')?.value || '').trim(),
        score: (document.getElementById('ycScore')?.value || '').trim(),
        note: (document.getElementById('ycNote')?.value || '').trim()
    };
    saveState(state);
    renderYearColorsPage();
}

function renderYearColorsPage() {
    const state = loadState();
    const sel = document.getElementById('ycMonthSelect');
    const year = String(state.activeMonth || getCurrentMonthKey()).split('-')[0];

    if (sel && sel.options.length === 0) {
        YC_MONTHS.forEach((mName, idx) => {
            const val = `${year}-${String(idx + 1).padStart(2, '0')}`;
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = `${mName} ${year}`;
            if (val === state.activeMonth) opt.selected = true;
            sel.appendChild(opt);
        });
    }

    const activeYm = sel?.value || state.activeMonth;
    const [yNum, mNum] = activeYm.split('-').map(Number);
    const daysCount = new Date(yNum, mNum, 0).getDate();

    const palEl = document.getElementById('ycPalette');
    if (palEl) {
        palEl.innerHTML = DAY_COLOR_PALETTE.map(c => `
            <button type="button" class="swatch-btn ${state.selectedDayColor === c.hex ? 'selected' : ''}"
                style="background:${c.hex};" title="${c.label}"
                onclick="(function(){ const s=loadState(); s.selectedDayColor='${c.hex}'; saveState(s); renderYearColorsPage(); })()"></button>
        `).join('');
    }

    const grid = document.getElementById('ycDaysGrid');
    if (!grid) return;
    state.yearInColorsDays = state.yearInColorsDays || {};

    let html = '';
    for (let d = 1; d <= daysCount; d++) {
        const info = state.yearInColorsDays[`${activeYm}-${d}`] || {};
        const bg = info.color || '';
        const fg = bg ? getContrastColor(bg) : 'var(--text)';
        const border = d === selectedYcDay ? '2px solid var(--accent)' : '1px solid var(--border)';
        html += `
            <button type="button" class="y-day-btn" style="background:${bg || 'var(--bg)'}; color:${fg}; border:${border};"
                onclick="selectYcDay(${d}, true)">
                <span>${d}</span>
                <span style="font-size:0.68rem; opacity:0.85;">${info.score || info.mood || '•'}</span>
            </button>
        `;
    }
    grid.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', () => {
    renderYearColorsPage();
    selectYcDay(selectedYcDay, false);
});

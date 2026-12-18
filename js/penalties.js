function addPenalty() {
    const habit = document.getElementById('pHabit').value.trim();
    const baseTarget = document.getElementById('pBase').value.trim();
    const penaltyTarget = document.getElementById('pDouble').value.trim();
    if (!habit || !baseTarget) return;

    const state = loadState();
    state.penalties.push({
        id: Date.now(),
        habit,
        baseTarget,
        penaltyTarget: penaltyTarget || (baseTarget + ' ×2'),
        active: true
    });
    saveState(state);

    document.getElementById('pHabit').value = '';
    document.getElementById('pBase').value = '';
    document.getElementById('pDouble').value = '';
    renderPenalties();
}

function togglePenalty(id) {
    const state = loadState();
    const p = state.penalties.find(x => x.id === id);
    if (p) p.active = !p.active;
    saveState(state);
    renderPenalties();
}

function renderPenalties() {
    const state = loadState();
    const list = document.getElementById('penaltiesList');
    list.innerHTML = '';

    state.penalties.forEach(p => {
        const div = document.createElement('div');
        div.className = 'penalty-box';
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                <h3>${p.habit}</h3>
                <span style="background:var(--danger); color:#fff; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:700;">
                    ${p.active ? 'АКТИВНИЙ ШТРАФ x2' : 'ВІДПРАЦЬОВАНО'}
                </span>
            </div>
            <p style="margin-top:8px; color:var(--muted);">Звичайна ціль: <b>${p.baseTarget}</b> → Штрафна ціль: <b style="color:var(--danger);">${p.penaltyTarget}</b></p>
            <button class="btn btn-ghost" style="margin-top:10px;" onclick="togglePenalty(${p.id})">
                ${p.active ? 'Відмітити як виконано' : 'Активувати штраф x2'}
            </button>
        `;
        list.appendChild(div);
    });
}

document.addEventListener('DOMContentLoaded', renderPenalties);

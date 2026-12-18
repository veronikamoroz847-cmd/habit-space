function addScheduleSlot() {
    const time = (document.getElementById('schedTime')?.value || '').trim() || '12:00';
    const title = (document.getElementById('schedTitle')?.value || '').trim();
    if (!title) return;

    const state = loadState();
    state.schedule = state.schedule || [];
    state.schedule.push({ id: Date.now(), time, title, done: false });
    state.schedule.sort((a, b) => a.time.localeCompare(b.time));
    saveState(state);

    document.getElementById('schedTitle').value = '';
    renderSchedulePage();
}

function toggleScheduleSlot(id) {
    const state = loadState();
    const item = (state.schedule || []).find(s => s.id === id);
    if (item) item.done = !item.done;
    saveState(state);
    renderSchedulePage();
}

function deleteScheduleSlot(id) {
    const state = loadState();
    state.schedule = (state.schedule || []).filter(s => s.id !== id);
    saveState(state);
    renderSchedulePage();
}

function renderSchedulePage() {
    const state = loadState();
    const box = document.getElementById('scheduleRows');
    if (!box) return;

    const list = (state.schedule || []).slice().sort((a, b) => a.time.localeCompare(b.time));
    if (!list.length) {
        box.innerHTML = '<p style="color:var(--muted); margin-top:10px;">Розклад поки порожній — додай першу справу на день.</p>';
        return;
    }

    box.innerHTML = list.map(item => `
        <div class="list-row">
            <div style="display:flex; align-items:center; gap:12px;">
                <b style="color:var(--accent); min-width:56px;">${item.time}</b>
                <span style="${item.done ? 'text-decoration:line-through; opacity:0.6;' : ''}">${item.title}</span>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" ${item.done ? 'checked' : ''} style="width:19px; height:19px; accent-color:var(--accent); cursor:pointer;" onchange="toggleScheduleSlot(${item.id})">
                <button type="button" class="btn btn-ghost" style="padding:4px 10px; font-size:0.78rem;" onclick="deleteScheduleSlot(${item.id})">✕</button>
            </div>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', renderSchedulePage);

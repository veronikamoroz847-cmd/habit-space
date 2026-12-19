const MONTHS_UA = [
    'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
    'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
];

const TOTAL_WATER_GLASSES = 8;
const GLASS_EMPTY_SRC = 'img/glass-empty.png';
const GLASS_FULL_SRC = 'img/glass-full.png';

function parseMonthKey(monthKey) {
    const parts = String(monthKey || getCurrentMonthKey()).split('-');
    const year = parseInt(parts[0], 10) || new Date().getFullYear();
    const monthIndex = Math.min(11, Math.max(0, (parseInt(parts[1], 10) || (new Date().getMonth() + 1)) - 1));
    const daysCount = new Date(year, monthIndex + 1, 0).getDate();
    return { year, monthIndex, daysCount };
}

function getActiveHabits(state) {
    return ensureMonthBucket(state, state.activeMonth).matrixHabits || [];
}

function resetLocalData() {
    localStorage.removeItem('modularHabitState');
    renderDashboard();
}

function connectGoogleAccount() {
    signInWithGoogleCloud();
}

function clickWaterGlass(glassIndex) {
    const state = loadState();
    const current = Number(state.waterGlassesCount) || 0;
    const nextCount = current === glassIndex ? glassIndex - 1 : glassIndex;
    state.waterGlassesCount = Math.max(0, Math.min(TOTAL_WATER_GLASSES, nextCount));

    const today = new Date().getDate();
    state.waterLog = state.waterLog || {};
    state.waterLog[today] = state.waterGlassesCount * 250;

    saveState(state);
    renderWaterGlasses(state);
}

function renderWaterGlasses(state) {
    const grid = document.getElementById('waterGlassesGrid');
    const summary = document.getElementById('waterGlassesSummary');
    if (!grid) return;

    const filledCount = Math.max(0, Math.min(TOTAL_WATER_GLASSES, Number(state.waterGlassesCount) || 0));
    if (summary) summary.textContent = `${filledCount} / ${TOTAL_WATER_GLASSES} склянок (${filledCount * 250} мл)`;

    let html = '';
    for (let i = 1; i <= TOTAL_WATER_GLASSES; i++) {
        const isFilled = i <= filledCount;
        const src = isFilled ? GLASS_FULL_SRC : GLASS_EMPTY_SRC;
        html += `
            <button type="button" class="water-glass-btn ${isFilled ? 'filled' : ''}" onclick="clickWaterGlass(${i})" aria-label="Склянка ${i}">
                <img class="water-glass-img" src="${src}" alt="${isFilled ? 'Повна склянка' : 'Порожня склянка'}">
                <span class="water-glass-ml">${i * 250} мл</span>
            </button>
        `;
    }
    grid.innerHTML = html;
}

function ensureFriendGroups(state) {
    state.groups = state.groups || {
        'solo': { name: 'Особистий простір', members: ['Ти'] }
    };
    if (!state.activeGroupId || !state.groups[state.activeGroupId]) {
        state.activeGroupId = Object.keys(state.groups)[0] || 'solo';
    }
    state.groupUpdates = state.groupUpdates || {};
}

function createFriendGroup() {
    const input = document.getElementById('newGroupNameInput');
    const name = (input?.value || '').trim();
    if (!name) return;

    const state = loadState();
    ensureFriendGroups(state);
    const id = 'grp_' + Date.now().toString(36);
    const me = state.user?.email || 'Ти';
    const newGroup = { name, members: [me], updates: {} };
    state.groups[id] = { name, members: [me] };
    state.groupUpdates[id] = {};
    state.activeGroupId = id;
    saveState(state);
    saveGroupToCloud(id, newGroup);

    input.value = '';
    renderDashboard();
}

function switchFriendGroup(groupId) {
    const state = loadState();
    ensureFriendGroups(state);
    if (state.groups[groupId]) {
        state.activeGroupId = groupId;
        saveState(state);
        renderDashboard();
    }
}

function addFriendToGroup() {
    const input = document.getElementById('friendNameInput');
    const friend = (input?.value || '').trim();
    if (!friend) return;

    const state = loadState();
    ensureFriendGroups(state);
    const grp = state.groups[state.activeGroupId];
    if (!grp.members.includes(friend)) {
        grp.members.push(friend);
    }
    saveState(state);
    saveGroupToCloud(state.activeGroupId, {
        name: grp.name,
        members: grp.members,
        updates: state.groupUpdates[state.activeGroupId] || {}
    });

    input.value = '';
    renderDashboard();
}

function shareMyProgressToGroup() {
    const state = loadState();
    ensureFriendGroups(state);
    const grpId = state.activeGroupId;
    const me = state.user?.email || 'Ти';
    const habits = getActiveHabits(state);
    const now = new Date();
    const targetDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` === state.activeMonth ? now.getDate() : 1;
    const todayDone = habits.filter(h => h.days && h.days[targetDay]).length;
    const todayPct = habits.length ? Math.round((todayDone / habits.length) * 100) : 0;
    const glasses = Number(state.waterGlassesCount) || 0;
    const studyMin = Number(state.studyLog?.[getTodayDateKey()]) || 0;
    const steps = Number(state.stepsLog?.[getTodayDateKey()]) || 0;

    const payload = {
        pct: todayPct,
        glasses,
        studyMin,
        steps,
        mood: state.vibeMood || 'Фокус',
        updatedAt: new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })
    };

    state.groupUpdates[grpId] = state.groupUpdates[grpId] || {};
    state.groupUpdates[grpId][me] = payload;

    const grp = state.groups[grpId];
    if (!grp.members.includes(me)) grp.members.push(me);

    saveState(state);
    saveGroupToCloud(grpId, {
        name: grp.name,
        members: grp.members,
        updates: state.groupUpdates[grpId]
    });
    renderDashboard();
}

async function refreshActiveGroupFromCloud() {
    const state = loadState();
    ensureFriendGroups(state);
    if (!hasFirebaseConfigured()) return;
    const remote = await fetchCloudGroup(state.activeGroupId);
    if (!remote) return;

    const grpId = state.activeGroupId;
    if (remote.name) {
        state.groups[grpId].name = remote.name;
    }
    if (Array.isArray(remote.members) && remote.members.length) {
        state.groups[grpId].members = Array.from(new Set([...(state.groups[grpId].members || []), ...remote.members]));
    }
    if (remote.updates && typeof remote.updates === 'object') {
        state.groupUpdates[grpId] = {
            ...(state.groupUpdates[grpId] || {}),
            ...remote.updates
        };
    }
    localStorage.setItem('modularHabitState', JSON.stringify(state));
}

async function refreshFriendGroupNow() {
    await refreshActiveGroupFromCloud();
    renderDashboard();
}

function renderFriendGroupBoard(state, todayPct) {
    ensureFriendGroups(state);
    refreshActiveGroupFromCloud().then(() => {
        const fresh = loadState();
        const sel = document.getElementById('groupSelect');
        const board = document.getElementById('friendGroupBoard');
        if (!sel || !board) return;

        sel.innerHTML = Object.entries(fresh.groups).map(([id, g]) => `
            <option value="${id}" ${id === fresh.activeGroupId ? 'selected' : ''}>${g.name} (ID: ${id})</option>
        `).join('');

        const grp = fresh.groups[fresh.activeGroupId];
        const updates = fresh.groupUpdates[fresh.activeGroupId] || {};
        const me = fresh.user?.email || 'Ти';
        const myLive = {
            pct: todayPct,
            glasses: Number(fresh.waterGlassesCount) || 0,
            studyMin: Number(fresh.studyLog?.[getTodayDateKey()]) || 0,
            steps: Number(fresh.stepsLog?.[getTodayDateKey()]) || 0,
            mood: fresh.vibeMood || 'Фокус',
            updatedAt: 'зараз'
        };

        const allParticipants = Array.from(new Set([...(grp.members || []), ...Object.keys(updates)]));

        const rows = allParticipants.map(member => {
            const info = member === me
                ? (updates[me] || myLive)
                : (updates[member] || { pct: 0, glasses: 0, studyMin: 0, steps: 0, mood: '—', updatedAt: 'ще не оновив' });
            return `
                <div class="list-row">
                    <div>
                        <b>${member}</b>
                        <span style="color:var(--muted); font-size:0.8rem; margin-left:8px;">
                            • ${info.mood} • ${info.glasses}/8 склянок • ${info.studyMin || 0} хв навч. • ${info.steps || 0} кроків
                        </span>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span style="color:var(--muted); font-size:0.78rem;">${info.updatedAt}</span>
                        <b>${info.pct}%</b>
                    </div>
                </div>
            `;
        }).join('');

        board.innerHTML = `
            <div style="font-size:0.84rem; color:var(--muted);">Учасники групи «${grp.name}» (код групи: <code>${fresh.activeGroupId}</code>):</div>
            ${rows}
        `;
    });
}

function changeMonth(delta) {
    const state = loadState();
    const { year, monthIndex } = parseMonthKey(state.activeMonth);
    const nextDate = new Date(year, monthIndex + delta, 1);
    const nextKey = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    state.activeMonth = nextKey;
    ensureMonthBucket(state, nextKey);
    saveState(state);
    renderDashboard();
}

function toggleMatrixCell(habitId, day) {
    const state = loadState();
    const habit = getActiveHabits(state).find(h => h.id === habitId);
    if (!habit) return;
    habit.days = habit.days || {};
    habit.days[day] = !habit.days[day];
    saveState(state);
    renderDashboard();
}

function addMatrixHabit() {
    const input = document.getElementById('newMatrixHabit');
    const name = (input?.value || '').trim();
    if (!name) return;
    const state = loadState();
    getActiveHabits(state).push({ id: Date.now(), name, days: {} });
    saveState(state);
    input.value = '';
    renderDashboard();
}

function renameMatrixHabit(habitId) {
    const state = loadState();
    const habit = getActiveHabits(state).find(h => h.id === habitId);
    if (!habit) return;
    const nextName = prompt('Нова назва звички:', habit.name);
    if (nextName && nextName.trim()) {
        habit.name = nextName.trim();
        saveState(state);
        renderDashboard();
    }
}

function deleteMatrixHabit(habitId) {
    const state = loadState();
    const bucket = ensureMonthBucket(state, state.activeMonth);
    bucket.matrixHabits = (bucket.matrixHabits || []).filter(h => h.id !== habitId);
    saveState(state);
    renderDashboard();
}

function setSelectedDayColor(hex) {
    const state = loadState();
    state.selectedDayColor = hex;
    saveState(state);
    renderColorsSection(state, parseMonthKey(state.activeMonth).daysCount);
}

function paintMonthDay(day) {
    const state = loadState();
    state.calendarColors = state.calendarColors || {};
    const key = `${state.activeMonth}-${day}`;
    const chosen = state.selectedDayColor || '#f7c6d9';
    state.calendarColors[key] = state.calendarColors[key] === chosen ? '' : chosen;
    saveState(state);
    renderColorsSection(state, parseMonthKey(state.activeMonth).daysCount);
}

function renderColorsSection(state, daysCount) {
    const palBar = document.getElementById('dayPaletteBar');
    if (palBar) {
        palBar.innerHTML = DAY_COLOR_PALETTE.map(c => `
            <button type="button" class="swatch-btn ${state.selectedDayColor === c.hex ? 'selected' : ''}"
                style="background:${c.hex};" title="${c.label}" onclick="setSelectedDayColor('${c.hex}')"></button>
        `).join('');
    }

    const grid = document.getElementById('paintDaysGrid');
    if (!grid) return;
    state.calendarColors = state.calendarColors || {};

    let html = '';
    for (let d = 1; d <= daysCount; d++) {
        const bg = state.calendarColors[`${state.activeMonth}-${d}`] || '';
        html += `<button type="button" class="paint-day-btn" style="${bg ? `background:${bg}; color:#141414;` : ''}" onclick="paintMonthDay(${d})">${d}</button>`;
    }
    grid.innerHTML = html;
}

function addDailyChallenge() {
    const input = document.getElementById('chalInput');
    const title = (input?.value || '').trim();
    if (!title) return;
    const state = loadState();
    state.challenges.push({ id: Date.now(), title, done: false, isAuto: false });
    saveState(state);
    input.value = '';
    renderDailyChallenges(state);
}

function toggleDailyChallenge(id) {
    const state = loadState();
    const item = state.challenges.find(c => String(c.id) === String(id));
    if (item) item.done = !item.done;
    saveState(state);
    renderDailyChallenges(state);
}

function renderDailyChallenges(state) {
    const box = document.getElementById('dailyChallengesBox');
    if (!box) return;
    box.innerHTML = (state.challenges || []).map(c => `
        <div class="list-row">
            <span style="${c.done ? 'text-decoration:line-through; opacity:0.6;' : ''}">${c.title}</span>
            <input type="checkbox" ${c.done ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--accent); cursor:pointer;" onchange="toggleDailyChallenge('${c.id}')">
        </div>
    `).join('');
}

function addBookTopic() {
    const input = document.getElementById('newTopicInput');
    const topic = (input?.value || '').trim();
    if (!topic) return;
    const state = loadState();
    if (!state.bookTopics.includes(topic)) {
        state.bookTopics.push(topic);
        saveState(state);
    }
    input.value = '';
    renderThemedBooks();
}

function addBookItem() {
    const titleInput = document.getElementById('bookTitleInput');
    const topicSelect = document.getElementById('bookTopicSelect');
    const pagesInput = document.getElementById('bookPagesInput');

    const title = (titleInput?.value || '').trim();
    if (!title) return;
    const topic = topicSelect?.value || 'Загальне';
    const pages = Math.max(0, parseInt(pagesInput?.value, 10) || 0);

    const state = loadState();
    state.books.unshift({ id: Date.now(), title, topic, pages, read: false, note: '' });
    saveState(state);

    titleInput.value = '';
    pagesInput.value = '';
    renderThemedBooks();
}

function toggleBookRead(id) {
    const state = loadState();
    const book = state.books.find(b => b.id === id);
    if (book) book.read = !book.read;
    saveState(state);
    renderThemedBooks();
}

function renderThemedBooks() {
    const state = loadState();
    const filterSel = document.getElementById('topicFilterSelect');
    const topicSel = document.getElementById('bookTopicSelect');
    const box = document.getElementById('themedBooksBox');
    const pagesLabel = document.getElementById('totalReadPagesLabel');
    if (!filterSel || !topicSel || !box) return;

    const prevFilter = filterSel.value || 'ALL';
    filterSel.innerHTML = '<option value="ALL">Усі розділи/теми</option>' +
        state.bookTopics.map(t => `<option value="${t}" ${t === prevFilter ? 'selected' : ''}>${t}</option>`).join('');

    topicSel.innerHTML = state.bookTopics.map(t => `<option value="${t}">${t}</option>`).join('');

    const totalPages = (state.books || [])
        .filter(b => b.read)
        .reduce((sum, b) => sum + (Number(b.pages) || 0), 0);
    if (pagesLabel) pagesLabel.textContent = `Прочитано сторінок: ${totalPages}`;

    const visible = prevFilter === 'ALL'
        ? state.books
        : state.books.filter(b => b.topic === prevFilter);

    box.innerHTML = visible.map(b => `
        <div class="list-row">
            <div>
                <b style="${b.read ? 'text-decoration:line-through; opacity:0.65;' : ''}">${b.title}</b>
                <span style="color:var(--accent); font-size:0.8rem; margin-left:8px;">[${b.topic}]</span>
                <span style="color:var(--muted); font-size:0.8rem; margin-left:6px;">${b.pages || 0} стор.</span>
            </div>
            <label style="display:flex; align-items:center; gap:6px; font-size:0.82rem; cursor:pointer;">
                <input type="checkbox" ${b.read ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--accent);" onchange="toggleBookRead(${b.id})">
                <span>Прочитано</span>
            </label>
        </div>
    `).join('') || '<p style="color:var(--muted); font-size:0.85rem;">У цьому розділі поки немає книг.</p>';
}

function renderMatrix(state, daysCount) {
    const table = document.getElementById('matrixTable');
    if (!table) return;
    const now = new Date();
    const isCurrent = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` === state.activeMonth;
    const todayNum = isCurrent ? now.getDate() : -1;

    let html = '<thead><tr><th class="habit-col">HABITS</th>';
    for (let d = 1; d <= daysCount; d++) {
        html += `<th class="${d === todayNum ? 'today-col' : ''}">${d}</th>`;
    }
    html += '<th>%</th></tr></thead><tbody>';

    const habits = getActiveHabits(state);
    habits.forEach(h => {
        let doneDays = 0;
        html += `<tr><td class="habit-col">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <span>${h.name}</span>
                <span>
                    <button type="button" class="mini-icon-btn" onclick="renameMatrixHabit(${h.id})">✎</button>
                    <button type="button" class="mini-icon-btn" onclick="deleteMatrixHabit(${h.id})">×</button>
                </span>
            </div>
        </td>`;
        for (let d = 1; d <= daysCount; d++) {
            const checked = !!(h.days && h.days[d]);
            if (checked) doneDays++;
            html += `<td><button type="button" class="cell-btn ${checked ? 'active' : ''}" onclick="toggleMatrixCell(${h.id}, ${d})">${checked ? '✓' : ''}</button></td>`;
        }
        html += `<td style="font-weight:700;">${Math.round((doneDays / daysCount) * 100)}%</td></tr>`;
    });
    html += '</tbody>';
    table.innerHTML = html;
}

function renderDashboard() {
    const state = loadState();
    const { year, monthIndex, daysCount } = parseMonthKey(state.activeMonth);

    const monthLabel = document.getElementById('monthLabel');
    if (monthLabel) monthLabel.textContent = `${MONTHS_UA[monthIndex]} ${year}`;

    const badge = document.getElementById('accountBadge');
    if (badge) badge.textContent = state.user ? `Акаунт: ${state.user.email}` : 'Локальний режим';

    const habits = getActiveHabits(state);
    const countEl = document.getElementById('habitsCount');
    if (countEl) countEl.textContent = habits.length;

    const now = new Date();
    const targetDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` === state.activeMonth ? now.getDate() : 1;
    const todayDone = habits.filter(h => h.days && h.days[targetDay]).length;
    const todayPct = habits.length ? Math.round((todayDone / habits.length) * 100) : 0;

    let totalChecks = 0;
    habits.forEach(h => {
        for (let d = 1; d <= daysCount; d++) {
            if (h.days && h.days[d]) totalChecks++;
        }
    });
    const monthPct = (habits.length * daysCount) ? Math.round((totalChecks / (habits.length * daysCount)) * 100) : 0;

    document.getElementById('todayPct').textContent = todayPct + '%';
    document.getElementById('monthPct').textContent = monthPct + '%';
    requestAnimationFrame(() => {
        document.getElementById('todayBar').style.width = todayPct + '%';
        document.getElementById('monthBar').style.width = monthPct + '%';
    });

    applyGlobalStyles();
    renderWaterGlasses(state);
    renderFriendGroupBoard(state, todayPct);
    renderMatrix(state, daysCount);
    renderColorsSection(state, daysCount);
    renderDailyChallenges(state);
    renderThemedBooks();
}

document.addEventListener('DOMContentLoaded', renderDashboard);

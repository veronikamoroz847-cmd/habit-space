// js/workout.js
function ensureWorkoutProfiles(state) {
    if (!state.workoutProfiles) {
        state.workoutProfiles = { 'Мій набір': [] };
    }
    if (!state.activeWorkoutProfile || !state.workoutProfiles[state.activeWorkoutProfile]) {
        state.activeWorkoutProfile = Object.keys(state.workoutProfiles)[0] || 'Мій набір';
    }
    return state;
}

function switchProfile(profileName) {
    const state = ensureWorkoutProfiles(loadState());
    state.activeWorkoutProfile = profileName;
    saveState(state);
    renderWorkoutPage();
}

function createProfile() {
    const input = document.getElementById('newProfileName');
    const name = input.value.trim();
    if (!name) return;

    const state = ensureWorkoutProfiles(loadState());
    if (!state.workoutProfiles[name]) state.workoutProfiles[name] = [];
    state.activeWorkoutProfile = name;
    saveState(state);

    input.value = '';
    renderWorkoutPage();
}

function addExercise() {
    const name = document.getElementById('exName').value.trim();
    const desc = document.getElementById('exDesc').value.trim();
    const reps = document.getElementById('exReps').value.trim();
    if (!name) return;

    const state = ensureWorkoutProfiles(loadState());
    state.workoutProfiles[state.activeWorkoutProfile].push({
        id: Date.now(),
        name,
        desc: desc || 'Опис не вказано',
        reps: reps || '3 × 10',
        done: false
    });
    saveState(state);

    document.getElementById('exName').value = '';
    document.getElementById('exDesc').value = '';
    document.getElementById('exReps').value = '';
    renderWorkoutPage();
}

function toggleExercise(id) {
    const state = ensureWorkoutProfiles(loadState());
    const item = state.workoutProfiles[state.activeWorkoutProfile].find(e => e.id === id);
    if (item) item.done = !item.done;
    saveState(state);
    renderWorkoutPage();
}

function deleteExercise(id) {
    const state = ensureWorkoutProfiles(loadState());
    state.workoutProfiles[state.activeWorkoutProfile] = state.workoutProfiles[state.activeWorkoutProfile].filter(e => e.id !== id);
    saveState(state);
    renderWorkoutPage();
}

function resetCurrentChecks() {
    const state = ensureWorkoutProfiles(loadState());
    state.workoutProfiles[state.activeWorkoutProfile] = state.workoutProfiles[state.activeWorkoutProfile].map(e => ({ ...e, done: false }));
    saveState(state);
    renderWorkoutPage();
}

function renderWorkoutPage() {
    const state = ensureWorkoutProfiles(loadState());
    saveState(state);

    const select = document.getElementById('workoutProfileSelect');
    select.innerHTML = '';
    Object.keys(state.workoutProfiles).forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        if (name === state.activeWorkoutProfile) opt.selected = true;
        select.appendChild(opt);
    });

    const exercises = state.workoutProfiles[state.activeWorkoutProfile] || [];
    const total = exercises.length;
    const doneCount = exercises.filter(e => e.done).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;

    document.getElementById('activeProfileLabel').textContent = `Набір «${state.activeWorkoutProfile}» (${doneCount}/${total})`;
    document.getElementById('exPct').textContent = pct + '%';
    requestAnimationFrame(() => {
        document.getElementById('exBar').style.width = pct + '%';
    });

    const listEl = document.getElementById('exercisesList');
    listEl.innerHTML = '';
    exercises.forEach(e => {
        const row = document.createElement('div');
        row.className = 'ex-row' + (e.done ? ' done' : '');
        row.innerHTML = `
            <div>
                <h3>${e.name}</h3>
                <p style="color:var(--muted); font-size:0.9rem; margin-top:4px;">${e.desc}</p>
                <span class="ex-reps">Повторення: ${e.reps}</span>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" class="ex-check" ${e.done ? 'checked' : ''} onchange="toggleExercise(${e.id})">
                <button class="btn btn-ghost" style="padding:5px 10px; font-size:0.8rem;" onclick="deleteExercise(${e.id})">✕</button>
            </div>
        `;
        listEl.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', renderWorkoutPage);

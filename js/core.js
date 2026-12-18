const FIREBASE_CONFIG = {
    apiKey: "AIzaSyDTynJ7YmIckZ-V7pJhS6zCxbnSDHeTeTc",
    authDomain: "habit-space-c2452.firebaseapp.com",
    projectId: "habit-space-c2452",
    storageBucket: "habit-space-c2452.firebasestorage.app",
    messagingSenderId: "337188178654",
    appId: "1:337188178654:web:d036d8af291c305043104f"
};


// Готова палітра кольорів для кліку по днях у календарях та матриці:
// пастельні, яскраві, неонові, темні, чорно-білі
const DAY_COLOR_PALETTE = [
    { label: 'Пастельний червоний', hex: '#f4a4a4' },
    { label: 'Пастельний рожевий', hex: '#f7c6d9' },
    { label: 'Небесно-голубий', hex: '#a8d8ff' },
    { label: 'Пастельна м’ята', hex: '#b7f0d4' },
    { label: 'Пастельна лаванда', hex: '#d4c2fc' },
    { label: 'Пастельний персик', hex: '#ffd1a9' },
    { label: 'Яскравий корал', hex: '#ff595e' },
    { label: 'Яскравий жовтий', hex: '#ffca3a' },
    { label: 'Яскравий синій', hex: '#1982c4' },
    { label: 'Неоновий рожевий', hex: '#ff2a85' },
    { label: 'Неоновий лайм', hex: '#72efdd' },
    { label: 'Неоновий фіолетовий', hex: '#9b5de5' },
    { label: 'Темний графіт', hex: '#23272f' },
    { label: 'Темне бордо', hex: '#4a1c24' },
    { label: 'Чорний', hex: '#111111' },
    { label: 'Білий', hex: '#ffffff' }
];

function getCurrentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getDefaultHabits() {
    return [
        { id: 1, name: 'Спорт / Вправи', days: {} },
        { id: 2, name: 'Читання книги', days: {} },
        { id: 3, name: 'Навчання', days: {} },
        { id: 4, name: 'Вода 2л', days: {} }
    ];
}

function buildInitialState() {
    const monthKey = getCurrentMonthKey();
    return {
        theme: 'bw-dark',
        wallpaper: 'pastel-rose',
        customColors: {},
        activeMonth: monthKey,
        selectedDayColor: '#f7c6d9',
        vibeMood: 'Фокус',
        personalNote: 'Маленькі кроки щодня сильніші за ідеальні ривки раз на місяць.',
        user: null,
        activeGroupId: 'solo',
        groups: {
            'solo': { name: 'Особистий простір', members: ['Ти'] }
        },
        monthsData: {
            [monthKey]: { matrixHabits: getDefaultHabits() }
        },
        // Кольори днів: ключ "YYYY-MM-D" -> hex
        calendarColors: {},
        // Рік в кольорах: ключ "YYYY-MM-D" -> { color, mood, water, steps, note }
        yearInColorsDays: {},
        // Розклад дня: { id, time, title, done }
        schedule: [
            { id: 1, time: '08:30', title: 'Сніданок і вода', done: false },
            { id: 2, time: '16:30', title: 'Домашнє завдання / навчання', done: false },
            { id: 3, time: '21:00', title: 'Читання книги', done: false }
        ],
        // Челенджі: { id, title, done }
        challenges: [
            { id: 1, title: 'Зроби сьогодні 3 естетичні фото дня', done: false },
            { id: 2, title: 'Виклади історію з маленьким підсумком дня', done: false },
            { id: 3, title: 'Вивчи домашку без відволікань', done: false }
        ],
        // Розділи/теми книг та самі книги
        bookTopics: ['Психологія', 'Навчання', 'Просто цікаво', 'Хочу прочитати'],
        books: [
            { id: 1, title: 'Атомні звички', topic: 'Психологія', pages: 320, read: true, note: 'Корисно для щоденних звичок.' },
            { id: 2, title: 'Мистецтво бачити речі', topic: 'Просто цікаво', pages: 210, read: false, note: 'Хочу прочитати найближчим часом.' }
        ],
        studyLog: {},
        stepsLog: {},
        waterLog: {},
        waterGoalMl: 2000,
        stepsGoal: 10000,
        studyGoalMin: 60,
        workoutProfiles: {
            'Мій набір': [
                { id: 1, name: 'Присідання', desc: 'Рівна спина, вага на п’ятах', reps: '3 × 15', done: false }
            ]
        },
        activeWorkoutProfile: 'Мій набір',
        penalties: [
            { id: 1, habit: 'Читання', baseTarget: '15 стор.', penaltyTarget: '30 стор.', active: true }
        ],
        stickers: [
            { id: 1, emoji: '✨', x: 50, y: 120 }
        ],
        customHabits: [
            { id: 1, name: 'Сон до 23:00', done: false }
        ]
    };
}

function ensureMonthBucket(state, monthKey) {
    if (!state.monthsData || typeof state.monthsData !== 'object') {
        state.monthsData = {};
    }
    if (!Array.isArray(state.monthsData[monthKey]?.matrixHabits)) {
        const keys = Object.keys(state.monthsData);
        const prevHabits = keys.length && Array.isArray(state.monthsData[keys[keys.length - 1]]?.matrixHabits)
            ? state.monthsData[keys[keys.length - 1]].matrixHabits.map(h => ({ id: h.id, name: h.name, days: {} }))
            : getDefaultHabits();
        state.monthsData[monthKey] = { matrixHabits: prevHabits };
    }
    return state.monthsData[monthKey];
}

function loadState() {
    const fallback = buildInitialState();
    try {
        const raw = localStorage.getItem('modularHabitState');
        if (!raw) {
            localStorage.setItem('modularHabitState', JSON.stringify(fallback));
            return fallback;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') {
            localStorage.setItem('modularHabitState', JSON.stringify(fallback));
            return fallback;
        }
        const merged = { ...fallback, ...parsed };
        if (!merged.activeMonth) merged.activeMonth = getCurrentMonthKey();
        if (!merged.bookTopics || !merged.bookTopics.length) merged.bookTopics = fallback.bookTopics;
        if (!Array.isArray(merged.books)) merged.books = fallback.books;
        if (!Array.isArray(merged.schedule)) merged.schedule = fallback.schedule;
        if (!Array.isArray(merged.challenges)) merged.challenges = fallback.challenges;
        if (!merged.yearInColorsDays) merged.yearInColorsDays = {};
        if (!merged.calendarColors) merged.calendarColors = {};
        ensureMonthBucket(merged, merged.activeMonth);
        return merged;
    } catch (_) {
        localStorage.setItem('modularHabitState', JSON.stringify(fallback));
        return fallback;
    }
}

function saveState(state) {
    localStorage.setItem('modularHabitState', JSON.stringify(state));
}

function hasFirebaseConfigured() {
    return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}

function quickToggleLightDark() {
    const state = loadState();
    const map = {
        'bw-light': 'bw-dark',
        'bw-dark': 'bw-light',
        'pin-light': 'pin-dark',
        'pin-dark': 'pin-light'
    };
    state.theme = map[state.theme || 'bw-dark'] || 'bw-dark';
    state.customColors = {};
    saveState(state);
    applyGlobalStyles();
    if (typeof renderDashboard === 'function') renderDashboard();
}

function applyGlobalStyles() {
    const state = loadState();
    document.documentElement.setAttribute('data-theme', state.theme || 'bw-dark');
    document.body.setAttribute('data-wallpaper', state.wallpaper || 'none');

    const colors = state.customColors || {};
    Object.entries(colors).forEach(([target, hex]) => {
        if (!hex) return;
        if (target === 'body') document.body.style.backgroundColor = hex;
        if (target === 'topbar') {
            const top = document.querySelector('.topbar');
            if (top) top.style.backgroundColor = hex;
        }
        if (target === 'cards') {
            document.querySelectorAll('.card').forEach(c => { c.style.backgroundColor = hex; });
        }
        if (target === 'accent') {
            document.documentElement.style.setProperty('--accent', hex);
        }
    });
}

document.addEventListener('DOMContentLoaded', applyGlobalStyles);

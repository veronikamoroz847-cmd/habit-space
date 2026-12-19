const FIREBASE_CONFIG = {
    apiKey: "AIzaSyDTynJ7YmIckZ-V7pJhS6zCxbnSDHeTeTc",
    authDomain: "habit-space-c2452.firebaseapp.com",
    projectId: "habit-space-c2452",
    storageBucket: "habit-space-c2452.firebasestorage.app",
    messagingSenderId: "337188178654",
    appId: "1:337188178654:web:d036d8af291c305043104f"
};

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

const DAILY_CHALLENGE_POOL = [
    'Зроби 3 естетичні фото сьогоднішнього дня',
    'Випий склянку води одразу після пробудження',
    'Почитай книгу мінімум 15 хвилин без телефону',
    'Запиши 3 речі, за які ти вдячна сьогодні',
    'Зроби легку розтяжку на 10 хвилин',
    'Прибери своє робоче місце або стіл',
    'Пройдися пішки мінімум 20 хвилин на свіжому повітрі',
    'Вивчи 5 нових слів або цікавий факт',
    'Проведи 1 годину перед сном без соцмереж',
    'Намалюй або запиши одну нову ідею дня',
    'Виконай найважливіше завдання першим',
    'Послухай новий альбом або плейлист для фокусу',
    'Похвали себе за маленький успіх сьогодні',
    'Зроби перерву від екранів на 30 хвилин',
    'Склади план на завтра за 5 хвилин',
    'Зроби 20 присідань або легку зарядку',
    'Випий чай або воду усвідомлено без поспіху',
    'Почитай 10 сторінок нової книги',
    'Напиши коротке повідомлення другу чи подрузі',
    'Провітри кімнату і наведи затишок',
    'Попрацюй над навчанням 25 хвилин методом Помодоро',
    'Запиши свій настрій дня одним реченням',
    'Не скаржся жодного разу протягом 3 годин',
    'Знайди 1 гарну деталь на вулиці чи вдома і сфотографуй',
    'Відклади телефон на зарядку подалі від ліжка',
    'Зроби ковток води щогодини',
    'Переглянь свої цілі на тиждень',
    'Видали 10 зайвих фото або файлів з телефону',
    'Ляж спати на 30 хвилин раніше, ніж зазвичай',
    'Обери одну звичку і зроби її на 100% ідеально'
];

const WEEKDAYS_UA = [
    { key: 'mon', label: 'Пн', full: 'Понеділок' },
    { key: 'tue', label: 'Вт', full: 'Вівторок' },
    { key: 'wed', label: 'Ср', full: 'Середа' },
    { key: 'thu', label: 'Чт', full: 'Четвер' },
    { key: 'fri', label: 'Пт', full: 'П’ятниця' },
    { key: 'sat', label: 'Сб', full: 'Субота' },
    { key: 'sun', label: 'Нд', full: 'Неділя' }
];

let __fbApp = null;
let __fbAuth = null;
let __fbDb = null;
let __fbSdkPromise = null;

function getCurrentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getTodayDateKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getDefaultHabits() {
    return [
        { id: 1, name: 'Спорт / Вправи', days: {} },
        { id: 2, name: 'Читання книги', days: {} },
        { id: 3, name: 'Навчання', days: {} },
        { id: 4, name: 'Вода', days: {} }
    ];
}

function getDayOfYearSeed(dateObj) {
    const start = new Date(dateObj.getFullYear(), 0, 0);
    const diff = dateObj - start;
    return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function getAutoDailyChallenges(dateKey) {
    const d = dateKey ? new Date(dateKey) : new Date();
    const seed = getDayOfYearSeed(d) + d.getFullYear();
    const count = 3;
    const picked = [];
    for (let i = 0; i < count; i++) {
        const idx = (seed * 7 + i * 11) % DAILY_CHALLENGE_POOL.length;
        picked.push({
            id: `auto_${dateKey}_${i}`,
            title: DAILY_CHALLENGE_POOL[idx],
            done: false,
            isAuto: true
        });
    }
    return picked;
}

function buildInitialState() {
    const monthKey = getCurrentMonthKey();
    const todayKey = getTodayDateKey();
    return {
        theme: 'bw-dark',
        wallpaper: 'pastel-rose',
        customWallpaperData: '',
        customColors: {},
        activeMonth: monthKey,
        selectedDayColor: '#f7c6d9',
        customYearColor: '#f7c6d9',
        waterGlassesCount: 0,
        vibeMood: 'Фокус',
        goals: {
            waterGlasses: 8,
            waterMl: 2000,
            pages: 20,
            steps: 10000,
            studyMin: 60
        },
        user: null,
        activeGroupId: 'solo',
        groups: {
            'solo': { name: 'Особистий простір', members: ['Ти'] }
        },
        groupUpdates: {},
        monthsData: {
            [monthKey]: { matrixHabits: getDefaultHabits() }
        },
        calendarColors: {},
        yearInColorsDays: {},
        scheduleByDay: {
            mon: [{ id: 1, time: '08:30', title: 'Сніданок і вода', done: false }],
            tue: [],
            wed: [],
            thu: [],
            fri: [],
            sat: [],
            sun: []
        },
        activeScheduleDay: 'mon',
        challengesDate: todayKey,
        challenges: getAutoDailyChallenges(todayKey),
        bookTopics: ['Психологія', 'Навчання', 'Просто цікаво', 'Хочу прочитати'],
        books: [
            { id: 1, title: 'Атомні звички', topic: 'Психологія', pages: 320, read: true, note: 'Корисно для щоденних звичок.' },
            { id: 2, title: 'Мистецтво бачити речі', topic: 'Просто цікаво', pages: 210, read: false, note: 'Хочу прочитати.' }
        ],
        studyLog: {},
        stepsLog: {},
        waterLog: {}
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

function ensureDailyChallengesFresh(state) {
    const todayKey = getTodayDateKey();
    if (state.challengesDate !== todayKey || !Array.isArray(state.challenges) || !state.challenges.length) {
        const customOnes = (state.challenges || []).filter(c => !c.isAuto);
        state.challenges = [...getAutoDailyChallenges(todayKey), ...customOnes];
        state.challengesDate = todayKey;
    }
}

function ensureGoals(state) {
    state.goals = {
        waterGlasses: 8,
        waterMl: 2000,
        pages: 20,
        steps: 10000,
        studyMin: 60,
        ...(state.goals || {})
    };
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
        merged.customColors = parsed.customColors || {};
        if (!merged.scheduleByDay || typeof merged.scheduleByDay !== 'object') {
            merged.scheduleByDay = fallback.scheduleByDay;
        }
        WEEKDAYS_UA.forEach(d => {
            if (!Array.isArray(merged.scheduleByDay[d.key])) merged.scheduleByDay[d.key] = [];
        });
        ensureGoals(merged);
        ensureDailyChallengesFresh(merged);
        ensureMonthBucket(merged, merged.activeMonth || getCurrentMonthKey());
        return merged;
    } catch (_) {
        localStorage.setItem('modularHabitState', JSON.stringify(fallback));
        return fallback;
    }
}

function saveState(state) {
    localStorage.setItem('modularHabitState', JSON.stringify(state));
    syncUserStateToCloud(state);
}

function hasFirebaseConfigured() {
    return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}

function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) return resolve();
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

async function initFirebaseClient() {
    if (!hasFirebaseConfigured()) return null;
    if (__fbDb && __fbAuth) return { auth: __fbAuth, db: __fbDb };
    if (!__fbSdkPromise) {
        __fbSdkPromise = (async () => {
            await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
            await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');
            await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
            __fbApp = window.firebase.apps.length ? window.firebase.app() : window.firebase.initializeApp(FIREBASE_CONFIG);
            __fbAuth = window.firebase.auth();
            __fbDb = window.firebase.firestore();

            __fbAuth.onAuthStateChanged(async (fbUser) => {
                const state = loadState();
                if (fbUser) {
                    state.user = {
                        uid: fbUser.uid,
                        email: fbUser.email || '',
                        displayName: fbUser.displayName || (fbUser.email || '').split('@')[0]
                    };
                    localStorage.setItem('modularHabitState', JSON.stringify(state));
                    await pullCloudStateForUser(fbUser.uid);
                } else if (state.user?.uid) {
                    state.user = null;
                    localStorage.setItem('modularHabitState', JSON.stringify(state));
                }
                if (typeof renderDashboard === 'function') renderDashboard();
            });
            return { auth: __fbAuth, db: __fbDb };
        })();
    }
    return __fbSdkPromise;
}

async function pullCloudStateForUser(uid) {
    if (!__fbDb || !uid) return;
    try {
        const doc = await __fbDb.collection('users').doc(uid).get();
        if (!doc.exists) return;
        const cloud = doc.data() || {};
        const local = loadState();
        const merged = {
            ...local,
            ...cloud,
            user: local.user || cloud.user || null,
            customColors: { ...(local.customColors || {}), ...(cloud.customColors || {}) }
        };
        localStorage.setItem('modularHabitState', JSON.stringify(merged));
    } catch (_) {}
}

async function syncUserStateToCloud(state) {
    if (!hasFirebaseConfigured() || !state?.user?.uid) return;
    try {
        const client = await initFirebaseClient();
        const { user, customWallpaperData, ...rest } = state;
        await client.db.collection('users').doc(user.uid).set({
            ...rest,
            user,
            updatedAt: new Date().toISOString()
        }, { merge: true });
    } catch (_) {}
}

async function signInWithGoogleCloud() {
    const client = await initFirebaseClient();
    const provider = new window.firebase.auth.GoogleAuthProvider();
    await client.auth.signInWithPopup(provider);
}

async function saveGroupToCloud(groupId, groupObj) {
    if (!hasFirebaseConfigured() || !groupId || !groupObj) return;
    try {
        const client = await initFirebaseClient();
        await client.db.collection('groups').doc(groupId).set({
            ...groupObj,
            updatedAt: new Date().toISOString()
        }, { merge: true });
    } catch (_) {}
}

async function pushProgressToCloudGroup(groupId, memberKey, payload) {
    if (!hasFirebaseConfigured() || !groupId || !memberKey) return;
    try {
        const client = await initFirebaseClient();
        await client.db.collection('groups').doc(groupId).set({
            updates: {
                [memberKey]: {
                    ...payload,
                    updatedAt: new Date().toISOString()
                }
            }
        }, { merge: true });
    } catch (_) {}
}

async function fetchCloudGroup(groupId) {
    if (!hasFirebaseConfigured() || !groupId) return null;
    try {
        const client = await initFirebaseClient();
        const doc = await client.db.collection('groups').doc(groupId).get();
        return doc.exists ? doc.data() : null;
    } catch (_) {
        return null;
    }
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
    saveState(state);
    applyGlobalStyles();
}

function applyGlobalStyles() {
    const state = loadState();
    document.documentElement.setAttribute('data-theme', state.theme || 'bw-dark');
    document.body.setAttribute('data-wallpaper', state.customWallpaperData ? 'custom' : (state.wallpaper || 'none'));

    if (state.customWallpaperData) {
        document.body.style.backgroundImage = `url("${state.customWallpaperData}")`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundPosition = 'center';
        document.body.style.backgroundAttachment = 'fixed';
    } else {
        document.body.style.backgroundImage = '';
        document.body.style.backgroundSize = '';
        document.body.style.backgroundPosition = '';
        document.body.style.backgroundAttachment = '';
    }

    const top = document.querySelector('.topbar');
    const colors = state.customColors || {};

    document.body.style.backgroundColor = colors.body || '';
    if (top) top.style.backgroundColor = colors.topbar || '';
    document.querySelectorAll('.card').forEach(c => {
        c.style.backgroundColor = colors.cards || '';
    });
    if (colors.accent) {
        document.documentElement.style.setProperty('--accent', colors.accent);
    } else {
        document.documentElement.style.removeProperty('--accent');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    applyGlobalStyles();
    initFirebaseClient();
});

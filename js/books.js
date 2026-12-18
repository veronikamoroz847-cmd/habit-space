// js/books.js
function openBookModal() {
    document.getElementById('bookModal').classList.add('show');
}

function closeBookModal() {
    document.getElementById('bookModal').classList.remove('show');
}

function saveBook() {
    const title = document.getElementById('bTitle').value.trim();
    const rating = document.getElementById('bRating').value.trim();
    const note = document.getElementById('bNote').value.trim();
    if (!title) return;

    const state = loadState();
    state.books.unshift({
        id: Date.now(),
        title,
        rating: rating || '—',
        note: note || 'Без нотатки'
    });
    saveState(state);

    document.getElementById('bTitle').value = '';
    document.getElementById('bRating').value = '';
    document.getElementById('bNote').value = '';
    closeBookModal();
    renderBooks();
}

function deleteBook(id) {
    const state = loadState();
    state.books = state.books.filter(b => b.id !== id);
    saveState(state);
    renderBooks();
}

function renderBooks() {
    const state = loadState();
    const grid = document.getElementById('booksGrid');
    grid.innerHTML = '';

    state.books.forEach(b => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:start; gap:8px;">
                <h3>${b.title}</h3>
                <button class="btn btn-ghost" style="padding:4px 10px; font-size:0.78rem;" onclick="deleteBook(${b.id})">✕</button>
            </div>
            <p style="margin-top:6px; font-weight:700; color:var(--accent);">Оцінка: ${b.rating}</p>
            <p style="margin-top:8px; color:var(--muted); font-size:0.9rem;">${b.note}</p>
        `;
        grid.appendChild(div);
    });
}

document.addEventListener('DOMContentLoaded', renderBooks);

// js/stickers.js
function addSticker(emoji) {
    const state = loadState();
    state.stickers.push({
        id: Date.now(),
        emoji,
        x: 30 + Math.random() * 240,
        y: 30 + Math.random() * 200
    });
    saveState(state);
    renderStickers();
}

function clearStickers() {
    const state = loadState();
    state.stickers = [];
    saveState(state);
    renderStickers();
}

function renderStickers() {
    const state = loadState();
    const board = document.getElementById('board');
    board.innerHTML = '';

    state.stickers.forEach(st => {
        const el = document.createElement('div');
        el.className = 'sticker-el';
        el.textContent = st.emoji;
        el.style.left = st.x + 'px';
        el.style.top = st.y + 'px';

        el.onmousedown = (e) => {
            const rect = board.getBoundingClientRect();
            const shiftX = e.clientX - el.getBoundingClientRect().left;
            const shiftY = e.clientY - el.getBoundingClientRect().top;

            function moveAt(clientX, clientY) {
                const newX = Math.max(0, Math.min(rect.width - 50, clientX - rect.left - shiftX));
                const newY = Math.max(0, Math.min(rect.height - 50, clientY - rect.top - shiftY));
                el.style.left = newX + 'px';
                el.style.top = newY + 'px';
                st.x = Math.round(newX);
                st.y = Math.round(newY);
            }

            function onMouseMove(ev) { moveAt(ev.clientX, ev.clientY); }
            document.addEventListener('mousemove', onMouseMove);
            document.onmouseup = () => {
                document.removeEventListener('mousemove', onMouseMove);
                document.onmouseup = null;
                const latest = loadState();
                latest.stickers = state.stickers;
                saveState(latest);
            };
        };

        board.appendChild(el);
    });
}

document.addEventListener('DOMContentLoaded', renderStickers);

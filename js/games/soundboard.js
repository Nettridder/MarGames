import { playSound } from '../sfx.js';

const SOUNDS = [
    { key: 'glass', icon: '🍻', file: 'assets/glass.mp3', wide: true },
    { key: 'clap', icon: '👏', file: 'assets/clap.mp3' },
    { key: 'Spiderman', icon: '🕷️', file: 'assets/Spiderman.mp3' },
    { key: 'Fart', icon: '💨', file: 'assets/Fart.mp3' },
    { key: 'Camera', icon: '📸', file: 'assets/Camera.mp3' },
    { key: 'ding', icon: '🛑', file: 'assets/stop.mp3' },
    { key: 'buzz', icon: '🤬', file: 'assets/censorBeep.mp3' },
    { key: 'Maxi', icon: '🍺', file: 'assets/Maxi.mp3' },
    { key: 'Flaske', icon: '🍾', file: 'assets/FlaskeVandre.mp3' },
    { key: 'Win', icon: '🎉', file: 'assets/win.mp3' },
    { key: 'Dice', icon: '🎲', file: 'assets/dice.mp3' },
];

export async function init(canvas, signal) {
    const main = document.querySelector('.game-main');
    const container = main.querySelector('.game-container');

    canvas.style.display = 'none';

    const board = document.createElement('div');
    board.className = 'panel btn-grid btn-grid--wide';
    container.innerHTML = '';
    container.appendChild(board);

    const squareButtons = [];

    SOUNDS.forEach((config, index) => {
        const button = document.createElement('button');
        button.className = config.wide ? 'btn btn--primary btn--full-row' : 'btn btn--primary btn--square';
        button.innerHTML = `
            <span class="btn__icon" onClick="playSound('${config.file}')">${config.icon}</span>
        `;
        button.addEventListener('click', () => playSound(config.file));

        board.appendChild(button);
        if (!config.wide) squareButtons.push(button);
    });

    // Sync wide button heights with square buttons
    function syncHeights() {
        if (squareButtons.length) {
            const h = squareButtons[0].getBoundingClientRect().height;
            board.querySelectorAll('.btn--full-row').forEach(btn => {
                btn.style.height = `${h}px`;
            });
        }
    }
    syncHeights();
    window.addEventListener('resize', syncHeights, { signal });

    // Keyboard shortcuts (1-9)
    document.addEventListener('keydown', (e) => {
        const index = parseInt(e.key) - 1;
        if (index >= 0 && index < SOUNDS.length) {
            board.children[index].click();
        }
    }, { signal });
}
/**
 * GAME ROUTER
 * Handles all routing and game loading
 * Supports URLs like:
 *   - /#/              (main page)
 *   - /#/dice          (dice game)
 *   - /#/soundboard    (soundboard)
 *   - /#/random-number (random number)
 */

import { initShrinkingHeader, createHeaderSubheader } from './header.js';

// Registry of available games
const GAMES = {
    dice: {
        name: 'Kuse!',
        icon: '🎲🎲',
        description: 'Kast terninger, gjett om neste kast blir høyere eller lavere, velg hvor mange slurker (1-5) som innsats og velg ut en person, og hvis du gjetter rett drikker personen, hvis feil, drikker du dobbelt. Den til venstre sin tur!"',
        module: './games/dice.js',
    },
    soundboard: {
        name: 'Soundboard',
        icon: '🔊',
        description: 'Alle lydene du trenger for å lage en festlig stemning! (Husk å skru av silent mode)',
        module: './games/soundboard.js',
    },
    'random-number': {
        name: 'Oddsen!',
        icon: '🤞',
        description: 'Velg spanet og trykk på tallet du velger. Hvis det matcher appens tall, må du gjøre oppgaven, hvis ikke, kan du ta motoddsen på andre.',
        module: './games/random-number.js',
    },
    ridderlop: {
        name: 'Ridderløp',
        icon: '⚔️',
        description: 'Hopp ridderen over tønner og spyd',
        module: './games/ridderlop.js',
    },
    'pac-man': {
        name: 'Pac-Mar',
        icon: '👾',
        description: 'Birk er på jakt etter Jakob! Men det ligger godbiter på bakken',
        module: './games/pac-man.js',
    },
};

let currentGame = null;
// AbortController for the currently-loaded game's document/window level
// listeners (keydown, resize, etc). Aborted on every route change so a
// game that's no longer on screen can't still react to input — e.g. the
// dice roll sound firing because its old keydown listener never got
// removed after navigating to another game.
let currentGameController = null;

/**
 * Render main page with game list
 */
async function renderMainPage() {
    document.body.innerHTML = '';
    document.body.classList.remove('game-page');

    // Create header
    const header = document.createElement('header');
    header.className = 'header';
    header.innerHTML = `
        <div class="header__container">
            <img src="assets/MARgames.png" alt="Armeriddere Logo" class="header__logo">
            <h1 class="header__title">MAR Games</h1>
        </div>
    `;
    document.body.appendChild(header);
    initShrinkingHeader(header, window);

    // Subheader patch with the Hjem link, pinned just below the header —
    // same shared element/CSS as a game page's Tilbake patch.
    // const subheader = createHeaderSubheader({ href: '/', label: 'Hjem' });
    // document.body.appendChild(subheader);

    // Create main content
    const main = document.createElement('main');
    main.className = 'main';

    const grid = document.createElement('section');
    grid.className = 'games-grid';

    // Add game cards
    Object.entries(GAMES).forEach(([gameId, gameData]) => {
        const card = document.createElement('div');
        card.addEventListener('click', () => {
            window.location.hash = `#/${gameId}`;
        });
        card.style.cursor = "pointer";

        card.className = 'game-card';
        card.innerHTML = `
            <div class="game-card__icon">${gameData.icon}</div>
            <h2 class="game-card__title">${gameData.name}</h2>
            <p class="game-card__description">${gameData.description}</p>
            <a class="game-card__link">Play</a>
        `;
        grid.appendChild(card);
    });

    main.appendChild(grid);
    document.body.appendChild(main);

    // Add footer
    const footer = document.createElement('footer');
    footer.className = 'footer';
    footer.innerHTML = `<p>&copy; 2026 Armeriddere. Konsept fra Nettridder Hafell.</p>`;
    document.body.appendChild(footer);
}

/**
 * Render game page with header and canvas
 */
async function renderGamePage(gameId) {
    const gameData = GAMES[gameId];

    if (!gameData) {
        renderMainPage();
        return;
    }

    document.body.innerHTML = '';
    document.body.classList.add('game-page');

    // Create header (logo + title, like the main page header)
    const header = document.createElement('header');
    header.className = 'game-header';
    header.innerHTML = `
        <div class="game-header__container">
            <img src="assets/MARgames.png" alt="Armeriddere Logo" class="header__logo">
            <h1 class="game-header__title">${gameData.name}</h1>
        </div>
    `;
    document.body.appendChild(header);

    // Subheader patch with the Tilbake link, pinned just below the
    // header — same shared element/CSS as the main page's Hjem patch.
    const subheader = createHeaderSubheader({ href: '#/', label: 'Tilbake' });
    document.body.appendChild(subheader);

    // Create main game container
    const main = document.createElement('main');
    main.className = 'game-main';

    const container = document.createElement('div');
    container.className = 'game-container';

    const canvas = document.createElement('canvas');
    canvas.id = 'gameCanvas';

    container.appendChild(canvas);
    main.appendChild(container);
    document.body.appendChild(main);

    initShrinkingHeader(header, container);

    // Fresh controller for this game's listeners
    currentGameController = new AbortController();
    const signal = currentGameController.signal;

    // Load and initialize game
    try {
        const gameModule = await import(gameData.module);
        currentGame = gameModule;

        if (typeof gameModule.init === 'function') {
            gameModule.init(canvas, signal);
        } else if (typeof gameModule.default === 'function') {
            gameModule.default(canvas, signal);
        }
    } catch (error) {
        console.error(`Failed to load game: ${gameId}`, error);
        container.innerHTML = `<p style="color: red;">Error loading game: ${error.message}</p>`;
    }
}

/**
 * Route handler based on URL hash
 */
async function handleRoute() {
    // Tear down the previous game's document/window listeners before
    // rendering whatever comes next (another game, or the main menu).
    if (currentGameController) {
        currentGameController.abort();
        currentGameController = null;
    }

    const hash = window.location.hash.slice(2) || '/';
    const gameId = hash.split('/')[0];

    if (!gameId || gameId === '' || gameId === '/') {
        await renderMainPage();
    } else {
        await renderGamePage(gameId);
    }
}

/**
 * Initialize router
 */
function init() {
    // Handle hash changes
    window.addEventListener('hashchange', handleRoute);

    // Initial route
    handleRoute();
}

// Start router
init();
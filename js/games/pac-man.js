/**
 * 8-bit Pac-Man Style Game
 * Eat chocolate before the enemy, avoid being caught, use strawberries to turn tables
 * Compatible with game handler structure
 */

// ============================================================================
// CONSTANTS
// ============================================================================
const GRID_SIZE = 16;
const CANVAS_WIDTH = 448;  // 28 cols * 16 pixels
const CANVAS_HEIGHT = 512;  // 32 rows * 16 pixels
const GRID_COLS = 28;
const GRID_ROWS = 32;

// ⚙️ GAME SPEED - Adjust this to change difficulty!
// Range: 0.5 (half speed) to 2.0 (double speed)
const GAME_SPEED = 0.5;  // 1.0 = normal, 0.5 = easy, 1.5 = hard, 2.0 = insane

// ⚙️ FRAME RATE
const TARGET_FPS = 30;
const FRAME_TIME = 1000 / TARGET_FPS;  // ~16.67ms per frame

const COLORS = {
    bg: '#1a1a2e',
    wall: '#1a3a52',
    grid: '#0f2030',
    text: '#ffffff',
    powerMode: '#ffff00',
    ui: '#ffe627'
};

const POINT_SYSTEM = {
    smallPellet: 10,      // Chocolate
    powerPellet: 50,      // Strawberry
    ghostEaten: 200,      // Enemy caught during power mode
};

const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
};

const KEY_DIRECTIONS = {
    arrowup: 'up', w: 'up',
    arrowdown: 'down', s: 'down',
    arrowleft: 'left', a: 'left',
    arrowright: 'right', d: 'right'
};

const GAME_STATES = {
    PLAYING: 'playing',
    PLAYER_WIN: 'playerWin',
    ENEMY_WIN: 'enemyWin',
    POWER_MODE: 'powerMode'
};

// ============================================================================
// SPRITE DATA (8x8 pixel sprites as 2D arrays)
// ============================================================================

// Player sprite: Brown-haired boy head
const PLAYER_SPRITE = [
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [1, 3, 4, 3, 3, 4, 3, 1],
    [2, 2, 3, 3, 2, 3, 3, 2],
    [2, 2, 2, 2, 2, 2, 2, 2],
    [0, 2, 2, 1, 1, 2, 2, 0],
    [0, 0, 2, 2, 2, 2, 0, 0]
];

const PLAYER_SPRITE_HUNT = [
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [1, 3, 4, 3, 3, 4, 3, 1],
    [2, 2, 3, 3, 2, 3, 3, 2],
    [2, 2, 2, 2, 2, 2, 2, 2],
    [0, 2, 2, 1, 1, 2, 2, 0],
    [0, 0, 2, 2, 2, 2, 0, 0]
];

// Enemy sprite (hunting mode): Blond man head targeting player
const ENEMY_SPRITE_HUNT = [
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [1, 4, 3, 4, 4, 3, 4, 1],
    [2, 2, 4, 4, 2, 4, 4, 2],
    [2, 2, 2, 2, 2, 2, 2, 2],
    [0, 2, 4, 4, 4, 4, 2, 0],
    [0, 0, 2, 4, 4, 2, 0, 0]
];

// Enemy sprite (spread mode): Blond man distracted, eating mode
const ENEMY_SPRITE_EAT = [
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [1, 4, 3, 4, 4, 3, 4, 1],
    [2, 2, 4, 4, 2, 4, 4, 2],
    [2, 2, 2, 2, 2, 2, 2, 2],
    [0, 2, 2, 4, 4, 2, 2, 0],
    [0, 0, 2, 2, 2, 2, 0, 0]
];

const SUPERFOOD_SPRITE = [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 1, 1, 2, 2, 0, 0],
    [0, 0, 0, 3, 3, 2, 0, 0],
    [0, 0, 0, 2, 3, 3, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0]
];

// Sprite color palettes
const SPRITE_PALETTE = {
    player: ['transparent', '#ab5234', '#fecca9', '#ffffff', '#000000'],
    playerHunt: ['transparent', '#00e231', '#fecca9', '#ffffff', '#00e231'],
    enemy: ['transparent', '#ffe627', '#fecca9', '#ffffff', '#ff004c'],
    enemyEating: ['transparent', '#ffe627', '#fecca9', '#ffffff', '#000000'],
    food: ['transparent', '#8b4513'],
    superfood: ['transparent', '#00e231', '#8b4513', '#ff004c']
};

// ============================================================================
// Map data (0=wall, 1=food, 2=path, 3=superfood)
// ============================================================================
const MAP_DATA = [
   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 3, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 3, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0],
   [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
   [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
   [0, 1, 1, 1, 1, 1, 1, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1, 1, 1, 1, 1, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 4, 4, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 2, 2, 2, 2, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 0, 0, 2, 2, 2, 2, 0, 0, 2, 2, 2, 1, 1, 1, 1, 1, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 1, 1, 1, 1, 1, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1, 1, 1, 1, 1, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 1, 0],
   [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0],
   [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0],
   [0, 3, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

// ============================================================================
// CSS STYLING (Injected at runtime)
// ============================================================================

function injectGameStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* Canvas aspect ratio — keep 448:512 proportion on all screens */
        #gameCanvas {
            aspect-ratio: 448 / 512;
            image-rendering: pixelated;
            image-rendering: -moz-crisp-edges;
            image-rendering: crisp-edges;
            user-select: none;
            -webkit-user-select: none;
            touch-action: none;
        }


    `;
    document.head.appendChild(style);
}

// ============================================================================
// GAME CLASS
// ============================================================================

class PacManGame {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;

        this.gameState = GAME_STATES.PLAYING;
        this.score = 0;
        this.powerModeEndTime = 0;
        this.foodEaten = 0;
        this.totalFood = 0;

        // Initialize game world
        this.initializeMap();
        this.initializePlayer();
        this.initializeEnemy();
        this.initializeFood();

        // Animation loop - 60 FPS
        this.lastFrameTime = Date.now();
        this.frameCount = 0;
        this.lastEnemyAIUpdate = 0;
        this.enemyAIUpdateInterval = 0.1;  // Update enemy AI every 0.1 seconds (10 Hz)
        this.accumulator = 0;  // Fixed timestep accumulator
        
        // Current input state
        this.currentInputX = 0;
        this.currentInputY = 0;

        // Canvas control buttons
        this.activeCanvasButtons = new Set();
        this.controlButtons = [];

        this.animate();
    }

    initializeMap() {
        // Use predefined map data
        this.map = MAP_DATA.map(row => [...row]);
    }

    initializePlayer() {
        this.player = {
            gridX: 13,
            gridY: 23,
            nextX: 1,
            nextY: 1,
            direction: 0, // 0=right, 1=down, 2=left, 3=up
            speedMultiplier: 0.8 * GAME_SPEED,  // Affects movement speed
            framesSinceMove: 0,
            framesPerMove: 25,  // 30 FPS / 1.2 = 25 frames per grid move
            queuedDir: null,    // last pressed direction, cleared once the player moves
            mouthOpen: false,
            mouthTimer: 0,
            sprite: PLAYER_SPRITE,
            oscillationCounter: 0  // For zig-zag motion with two-direction input
        };
    }

    initializeEnemy() {
        this.enemy = {
            gridX: 13,
            gridY: 14,
            nextX: 13,
            nextY: 14,
            direction: 2,
            speedMultiplier: 1 * GAME_SPEED,  // Affects movement speed
            framesSinceMove: 0,
            framesPerMove: 83,  // 30 FPS / 0.36 ≈ 83 frames per grid move (slower than player)
            mode: 'eat', // 'hunt' or 'eat'
            huntDistance: 10, // Switch to eat mode when player is far (grid squares)
            foodCount: 0,
            targetFoodIndex: -1,
            sprite: ENEMY_SPRITE_HUNT
        };
    }

    initializeFood() {
        this.foods = [];
        this.superFoods = [];

        // Read food and superfood from map data
        for (let row = 0; row < GRID_ROWS; row++) {
            for (let col = 0; col < GRID_COLS; col++) {
                const cell = this.map[row][col];
                if (cell === 1) {
                    // Regular food
                    this.foods.push({ gridX: col, gridY: row });
                } else if (cell === 3) {
                    // Super food (strawberry)
                    this.superFoods.push({ gridX: col, gridY: row });
                }
            }
        }

        this.totalFood = this.foods.length + this.superFoods.length;
    }

    saveGodbiterStats() {
        try {
            const current = parseInt(localStorage.getItem('pacman-godbiter') || '0');
            localStorage.setItem('pacman-godbiter', current + this.foodEaten);
        } catch (e) {
            // localStorage not available
        }
    }

    reset() {
        this.gameState = GAME_STATES.PLAYING;
        this.score = 0;
        this.powerModeEndTime = 0;
        this.foodEaten = 0;
        this.initializePlayer();
        this.initializeEnemy();
        this.initializeFood();
    }

    isWall(gridX, gridY) {
        const x = Math.round(gridX);
        const y = Math.round(gridY);
        if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return true;
        return this.map[y][x] === 0;  // 0 = wall
    }

    canMoveTo(gridX, gridY, character = 'player') {
        const x = Math.round(gridX);
        const y = Math.round(gridY);
        if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return false;

        const tile = this.map[y][x];
        // Walls block everyone
        if (tile === 0) return false;
        // Enemy-only barriers block player
        if (tile === 4 && character === 'player') return false;

        return true;
    }

    movePlayer(heldX, heldY) {
        const framesPerMove = Math.max(1, Math.round(TARGET_FPS / (this.player.speedMultiplier * 30)));
        this.player.framesPerMove = framesPerMove;

        // Counter ticks every frame (capped) so a press after idling moves right away
        if (this.player.framesSinceMove < framesPerMove) {
            this.player.framesSinceMove++;
            return;
        }

        // Check if two directions are pressed (diagonal input)
        const isTwoDirections = (heldX !== 0 && heldY !== 0);

        // Oscillate between two directions for zig-zag motion
        let activeHeldX = heldX;
        let activeHeldY = heldY;
        let fallbackX = 0;
        let fallbackY = 0;
        if (isTwoDirections) {
            // Alternate between X and Y movement on each successful move
            if (this.player.oscillationCounter % 2 === 0) {
                activeHeldY = 0;  // Move only in X direction
                fallbackX = 0;
                fallbackY = heldY;  // Fallback: move Y if X blocked
            } else {
                activeHeldX = 0;  // Move only in Y direction
                fallbackY = 0;
                fallbackX = heldX;  // Fallback: move X if Y blocked
            }
        } else {
            this.player.oscillationCounter = 0;  // Reset when not in diagonal
        }

        // Latest pressed direction wins; fall back to whatever is held
        const candidates = [];
        const queued = this.player.queuedDir && DIRECTIONS[this.player.queuedDir];
        if (queued) candidates.push(queued);
        if (activeHeldX !== 0 || activeHeldY !== 0) candidates.push({ x: activeHeldX, y: activeHeldY });
        if (isTwoDirections && (fallbackX !== 0 || fallbackY !== 0)) candidates.push({ x: fallbackX, y: fallbackY });

        for (const move of candidates) {
            const newX = this.player.gridX + move.x;
            const newY = this.player.gridY + move.y;
            if (!this.canMoveTo(newX, newY)) continue;

            this.player.gridX = newX;
            this.player.gridY = newY;
            this.player.nextX = newX;
            this.player.nextY = newY;

            if (move.x === 1) this.player.direction = 0;
            else if (move.x === -1) this.player.direction = 2;
            else if (move.y === 1) this.player.direction = 1;
            else if (move.y === -1) this.player.direction = 3;

            this.player.queuedDir = null;
            this.player.framesSinceMove = 0;

            // Increment oscillation counter AFTER successful move
            if (isTwoDirections) {
                this.player.oscillationCounter++;
            }

            return;
        }
    }

    updateEnemyAI() {
        // If player has superfood, enemy always eats
        if (this.isInPowerMode()) {
            this.enemy.mode = 'eat';
            this.enemy.sprite = ENEMY_SPRITE_EAT;
            this.huntFood();
            return;
        }

        const distanceToPlayer = Math.hypot(
            this.enemy.gridX - this.player.gridX,
            this.enemy.gridY - this.player.gridY
        );

        // Switch modes based on distance
        if (distanceToPlayer < this.enemy.huntDistance) {
            this.enemy.mode = 'hunt';
            this.enemy.sprite = ENEMY_SPRITE_HUNT;
            this.huntPlayer();
        } else {
            this.enemy.mode = 'eat';
            this.enemy.sprite = ENEMY_SPRITE_EAT;
            this.huntFood();
        }
    }

    huntPlayer() {
        this.enemy.framesSinceMove++;
        const framesPerMove = Math.max(1, Math.round(TARGET_FPS / (this.enemy.speedMultiplier * 30)));
        this.enemy.framesPerMove = framesPerMove;

        if (this.enemy.framesSinceMove >= framesPerMove) {
            // Greedy best-first search: explore paths, choose move that leads to shortest path to player
            const bestFirstMove = this.greedyBestFirstSearch(this.enemy.gridX, this.enemy.gridY, this.player.gridX, this.player.gridY);

            if (bestFirstMove) {
                this.enemy.gridX += bestFirstMove.x;
                this.enemy.gridY += bestFirstMove.y;
            }

            this.enemy.framesSinceMove = 0;
        }
    }

    greedyBestFirstSearch(startX, startY, goalX, goalY) {
        // A* pathfinding algorithm
        const openSet = [];
        const closedSet = new Set();
        const cameFrom = new Map();
        const gScore = new Map();
        const fScore = new Map();
        const directions = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 }
        ];

        const heuristic = (x, y) => Math.hypot(x - goalX, y - goalY);
        const key = (x, y) => `${x},${y}`;

        openSet.push({ x: startX, y: startY });
        gScore.set(key(startX, startY), 0);
        fScore.set(key(startX, startY), heuristic(startX, startY));

        while (openSet.length > 0) {
            // Find node with lowest fScore
            let current = openSet[0];
            let currentIndex = 0;
            for (let i = 1; i < openSet.length; i++) {
                const fCurrent = fScore.get(key(current.x, current.y));
                const fI = fScore.get(key(openSet[i].x, openSet[i].y));
                if (fI < fCurrent) {
                    current = openSet[i];
                    currentIndex = i;
                }
            }

            // Found goal
            if (current.x === goalX && current.y === goalY) {
                return this.reconstructPath(cameFrom, key(current.x, current.y), startX, startY);
            }

            openSet.splice(currentIndex, 1);
            closedSet.add(key(current.x, current.y));

            for (const dir of directions) {
                const newX = current.x + dir.x;
                const newY = current.y + dir.y;
                const newKey = key(newX, newY);

                if (closedSet.has(newKey) || !this.canMoveTo(newX, newY, 'enemy')) {
                    continue;
                }

                const tentativeGScore = gScore.get(key(current.x, current.y)) + 1;

                if (!openSet.some(n => n.x === newX && n.y === newY)) {
                    openSet.push({ x: newX, y: newY });
                } else if (tentativeGScore >= (gScore.get(newKey) || Infinity)) {
                    continue;
                }

                cameFrom.set(newKey, { x: current.x, y: current.y });
                gScore.set(newKey, tentativeGScore);
                fScore.set(newKey, tentativeGScore + heuristic(newX, newY));
            }
        }

        return this.getSimpleMove(startX, startY, goalX, goalY);
    }

    reconstructPath(cameFrom, current, startX, startY) {
        const path = [];
        let currentKey = current;

        while (cameFrom.has(currentKey)) {
            const prev = cameFrom.get(currentKey);
            const coords = currentKey.split(',');
            const x = parseInt(coords[0]);
            const y = parseInt(coords[1]);
            path.unshift({ x: x - prev.x, y: y - prev.y });
            currentKey = `${prev.x},${prev.y}`;
        }

        return path.length > 0 ? path[0] : this.getSimpleMove(startX, startY, 0, 0);
    }

    getSimpleMove(startX, startY, goalX, goalY) {
        const dx = Math.sign(goalX - startX);
        const dy = Math.sign(goalY - startY);

        const moves = [
            { x: dx, y: 0 },
            { x: 0, y: dy },
            { x: -dx, y: 0 },
            { x: 0, y: -dy }
        ];

        for (const move of moves) {
            if (this.canMoveTo(startX + move.x, startY + move.y, 'enemy')) {
                return move;
            }
        }
        return { x: 0, y: 0 };
    }

    huntFood() {
        this.enemy.framesSinceMove++;
        const framesPerMove = Math.max(1, Math.round(TARGET_FPS / (this.enemy.speedMultiplier * 30)));
        this.enemy.framesPerMove = framesPerMove;

        if (this.enemy.framesSinceMove >= framesPerMove) {
            if (this.foods.length === 0) {
                // No more regular food, hunt player
                const dx = this.player.gridX - this.enemy.gridX;
                const dy = this.player.gridY - this.enemy.gridY;

                const moves = [
                    { x: Math.sign(dx), y: 0 },
                    { x: 0, y: Math.sign(dy) },
                    { x: -Math.sign(dx), y: 0 },
                    { x: 0, y: -Math.sign(dy) }
                ];

                let bestMove = moves[0];
                let bestDist = Infinity;

                for (const move of moves) {
                    const newX = this.enemy.gridX + move.x;
                    const newY = this.enemy.gridY + move.y;

                    if (this.canMoveTo(newX, newY, 'enemy')) {
                        const dist = Math.hypot(newX - this.player.gridX, newY - this.player.gridY);
                        if (dist < bestDist) {
                            bestDist = dist;
                            bestMove = move;
                        }
                    }
                }

                this.enemy.gridX += bestMove.x;
                this.enemy.gridY += bestMove.y;
            } else {
                // Find nearest food and use A* to reach it
                let nearestFood = this.foods[0];
                let minDist = Infinity;

                for (const food of this.foods) {
                    const dist = Math.hypot(food.gridX - this.enemy.gridX, food.gridY - this.enemy.gridY);
                    if (dist < minDist) {
                        minDist = dist;
                        nearestFood = food;
                    }
                }

                // Use A* to find path to nearest food
                const foodMove = this.greedyBestFirstSearch(this.enemy.gridX, this.enemy.gridY, nearestFood.gridX, nearestFood.gridY);

                if (foodMove) {
                    this.enemy.gridX += foodMove.x;
                    this.enemy.gridY += foodMove.y;
                }
            }

            this.enemy.framesSinceMove = 0;
        }
    }

    checkCollisions() {
        // Check food collision
        this.foods = this.foods.filter(food => {
            if (food.gridX === this.player.gridX && food.gridY === this.player.gridY) {
                this.score += POINT_SYSTEM.smallPellet;
                this.foodEaten++;
                this.playSound('eat');
                return false;
            }
            if (food.gridX === this.enemy.gridX && food.gridY === this.enemy.gridY) {
                this.enemy.foodCount++;
                return false;
            }
            return true;
        });

        // Check superfood collision
        this.superFoods = this.superFoods.filter(food => {
            if (food.gridX === this.player.gridX && food.gridY === this.player.gridY) {
                this.score += POINT_SYSTEM.powerPellet;
                this.foodEaten++;
                this.enterPowerMode();
                this.playSound('power');
                return false;
            }
            if (food.gridX === this.enemy.gridX && food.gridY === this.enemy.gridY) {
                this.enemy.foodCount++;
                return false;
            }
            return true;
        });

        // Check player-enemy collision
        if (this.player.gridX === this.enemy.gridX && this.player.gridY === this.enemy.gridY) {
            if (this.isInPowerMode()) {
                // Enemy eaten
                this.score += POINT_SYSTEM.ghostEaten;
                this.enemy.gridX = 13;
                this.enemy.gridY = 14;
                this.playSound('ghostEaten');
            } else {
                // Player caught
                this.gameState = GAME_STATES.ENEMY_WIN;
                this.saveGodbiterStats();
                this.playSound('gameOver');
            }
        }

        // Check win condition
        if (this.foods.length === 0 && this.superFoods.length === 0) {
            // Hvis ingen mat igjen - Jakob vinner bare hvis han har mer mat enn Birk
            if (this.foodEaten > this.enemy.foodCount) {
                this.gameState = GAME_STATES.PLAYER_WIN;
                this.saveGodbiterStats();
                this.playSound('win');
            } else if (this.foodEaten < this.enemy.foodCount) {
                // Jakob har mindre mat enn Birk - Jakob taper
                this.gameState = GAME_STATES.ENEMY_WIN;
                this.saveGodbiterStats();
                this.playSound('gameOver');
            }
            // Hvis likt - fortsett å spille (kan gjøres bedre senere)
        }
    }

    enterPowerMode() {
        this.powerModeEndTime = Date.now() + 8000; // 8 seconds power mode
        this.gameState = GAME_STATES.POWER_MODE;
    }

    isInPowerMode() {
        return Date.now() < this.powerModeEndTime;
    }

    getPowerModeTimeLeft() {
        const timeLeft = Math.max(0, this.powerModeEndTime - Date.now());
        return Math.ceil(timeLeft / 1000);
    }

    update(inputX, inputY, deltaTime = 0.016) {
        if (this.gameState === GAME_STATES.PLAYING || this.gameState === GAME_STATES.POWER_MODE) {
            // Handle player input
            this.movePlayer(inputX, inputY);

            // Update enemy AI based on time interval (every 0.1 seconds)
            this.lastEnemyAIUpdate += deltaTime;
            if (this.lastEnemyAIUpdate >= this.enemyAIUpdateInterval) {
                this.updateEnemyAI();
                this.lastEnemyAIUpdate = 0;
            }

            // Check collisions
            this.checkCollisions();

            // Exit power mode if time expired
            if (this.gameState === GAME_STATES.POWER_MODE && !this.isInPowerMode()) {
                this.gameState = GAME_STATES.PLAYING;
            }
        }
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = COLORS.bg;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw walls
        this.ctx.fillStyle = COLORS.wall;
        for (let row = 0; row < GRID_ROWS; row++) {
            for (let col = 0; col < GRID_COLS; col++) {
                if (this.map[row][col] === 0) {  // Wall
                    this.ctx.fillRect(col * GRID_SIZE, row * GRID_SIZE, GRID_SIZE, GRID_SIZE);
                }
            }
        }

        // Draw enemy-only barriers (tile 4)
        this.ctx.fillStyle = '#ff004c';
        for (let row = 0; row < GRID_ROWS; row++) {
            for (let col = 0; col < GRID_COLS; col++) {
                if (this.map[row][col] === 4) {  // Enemy-only barrier
                    this.ctx.fillRect(col * GRID_SIZE, row * GRID_SIZE, GRID_SIZE, GRID_SIZE);
                }
            }
        }

        // Draw food (chocolate pellets)
        this.ctx.fillStyle = '#8b4513';
        for (const food of this.foods) {
            const x = food.gridX * GRID_SIZE + GRID_SIZE / 2;
            const y = food.gridY * GRID_SIZE + GRID_SIZE / 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw superfood (strawberry sprite)
        for (const food of this.superFoods) {
            this.drawSprite(food.gridX, food.gridY, SUPERFOOD_SPRITE, SPRITE_PALETTE.superfood);
        }

        // Draw player
        const playerSprite = this.isInPowerMode() ? PLAYER_SPRITE_HUNT : PLAYER_SPRITE;
        const playerPalette = this.isInPowerMode() ? SPRITE_PALETTE.playerHunt : SPRITE_PALETTE.player;
        this.drawSprite(this.player.gridX, this.player.gridY, playerSprite, playerPalette);

        // Draw enemy
        const enemyPalette = this.enemy.mode === 'eat' ? SPRITE_PALETTE.enemyEating : SPRITE_PALETTE.enemy;
        this.drawSprite(this.enemy.gridX, this.enemy.gridY, this.enemy.sprite, enemyPalette);

        // Draw UI
        this.drawUI();

        // Draw control buttons on canvas
        this.drawControlButtons();
    }

    drawControlButtons() {
        // D-pad in bottom right
        const btnSize = 35;
        const margin = 75;
        const offsetY = -10;
        const multiplyer = 1.3;
        const centerX = CANVAS_WIDTH - margin - btnSize * 1.5;
        const centerY = CANVAS_HEIGHT - margin - offsetY - btnSize * 1.5;

        // D-pad layout: up, left, right, down
        const upY = centerY - btnSize;
        const downY = centerY + btnSize;
        const leftX = centerX - btnSize;
        const rightX = centerX + btnSize;
        
        // Store button positions for hit detection
        this.controlButtons = [
            { x: centerX, y: upY, size: btnSize * multiplyer, dir: 'up' },
            { x: leftX, y: centerY, size: btnSize * multiplyer, dir: 'left' },
            { x: rightX, y: centerY, size: btnSize * multiplyer, dir: 'right' },
            { x: centerX, y: downY, size: btnSize * multiplyer, dir: 'down' }
        ];

        // Combined hitbox: circle around the middle of all controlButtons
        const btnCenters = this.controlButtons.map(btn => ({ x: btn.x + btn.size / 2, y: btn.y + btn.size / 2, r: btn.size / 2 }));
        const padX = btnCenters.reduce((sum, c) => sum + c.x, 0) / btnCenters.length;
        const padY = btnCenters.reduce((sum, c) => sum + c.y, 0) / btnCenters.length;
        const padRadius = Math.max(...btnCenters.map(c => Math.hypot(c.x - padX, c.y - padY) + c.r));
        this.controlPad = { x: padX, y: padY, radius: padRadius * 1.25 };

        this.drawPixelButton(centerX, upY, btnSize * multiplyer, '↑', 'up');
        this.drawPixelButton(leftX, centerY, btnSize * multiplyer, '←', 'left');
        this.drawPixelButton(rightX, centerY, btnSize * multiplyer, '→', 'right');
        this.drawPixelButton(centerX, downY, btnSize * multiplyer, '↓', 'down');

    }

    drawPixelButton(x, y, size, symbol, direction) {
        const isActive = this.activeCanvasButtons && this.activeCanvasButtons.has(direction);
        const pixelSize = 2;

        // Draw pixelated circle background
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const radius = size / 2 - 2;

        // Draw filled pixelated circle
        for (let px = -radius; px <= radius; px += pixelSize) {
            for (let py = -radius; py <= radius; py += pixelSize) {
                if (px * px + py * py <= radius * radius) {
                    this.ctx.fillStyle = isActive ? '#ffff00' : '#ff004c';
                    this.ctx.fillRect(centerX + px, centerY + py, pixelSize, pixelSize);
                }
            }
        }

        // Draw border
        this.ctx.strokeStyle = '#ffe627';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.stroke();

        // Draw symbol
        this.ctx.fillStyle = isActive ? '#ff004c' : '#ffe627';
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(symbol, centerX, centerY);
    }

    drawSprite(gridX, gridY, sprite, palette) {
        const x = gridX * GRID_SIZE;
        const y = gridY * GRID_SIZE;
        const pixelSize = GRID_SIZE / 8;  // 8x8 sprites, so each pixel is GRID_SIZE/8

        for (let row = 0; row < sprite.length; row++) {
            for (let col = 0; col < sprite[row].length; col++) {
                const colorIndex = sprite[row][col];
                if (colorIndex > 0 && palette[colorIndex]) {
                    this.ctx.fillStyle = palette[colorIndex];
                    this.ctx.fillRect(
                        x + col * pixelSize,
                        y + row * pixelSize,
                        pixelSize,
                        pixelSize
                    );
                }
            }
        }
    }

    drawUI() {
        // Create semi-transparent overlay for UI
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, CANVAS_HEIGHT - 30, CANVAS_WIDTH, 30);

        this.ctx.fillStyle = COLORS.ui;
        this.ctx.font = 'bold 10px Arial';
        this.ctx.textAlign = 'left';

        // VS Battle with food count
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`Jakob ${this.foodEaten} vs ${this.enemy.foodCount} Birk`, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 12);

        // Power mode indicator
        if (this.isInPowerMode()) {
            this.ctx.fillStyle = COLORS.powerMode;
            this.ctx.textAlign = 'right';
            this.ctx.fillText(`Jordbær: ${this.getPowerModeTimeLeft()}s`, CANVAS_WIDTH - 5, CANVAS_HEIGHT - 12);
        }

        // Game state messages
        if (this.gameState === GAME_STATES.PLAYER_WIN || this.gameState === GAME_STATES.ENEMY_WIN) {
            this.ctx.font = 'bold 20px Arial';
            this.ctx.textAlign = 'center';
            
            // Semi-transparent overlay
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            if (this.gameState === GAME_STATES.PLAYER_WIN) {
                this.ctx.fillStyle = '#00ff00';
                this.ctx.fillText('Du vant!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
                this.ctx.font = 'bold 12px Arial';
                this.ctx.fillText(`Godbiter: ${this.foodEaten}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
            } else if (this.gameState === GAME_STATES.ENEMY_WIN) {
                this.ctx.fillStyle = '#ff0000';
                this.ctx.fillText('Du tapte!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
                this.ctx.font = 'bold 12px Arial';
                this.ctx.fillText(`Godbiter: ${this.foodEaten}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
            }
        }
    }

    playSound(type) {
        // Use Web Audio API for 8-bit sounds
        const audioContext = window.audioContext || new (window.AudioContext || window.webkitAudioContext)();
        window.audioContext = audioContext;

        const now = audioContext.currentTime;
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.connect(gain);
        gain.connect(audioContext.destination);

        switch (type) {
            case 'eat':
                osc.frequency.setValueAtTime(400, now);
                osc.frequency.setValueAtTime(600, now + 0.1);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.setValueAtTime(0, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
                break;

            case 'power':
                osc.type = 'square';
                osc.frequency.setValueAtTime(800, now);
                osc.frequency.setValueAtTime(1200, now + 0.15);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.setValueAtTime(0, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
                break;

            case 'ghostEaten':
                osc.type = 'square';
                for (let i = 0; i < 4; i++) {
                    osc.frequency.setValueAtTime(1000 - i * 200, now + i * 0.05);
                }
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.setValueAtTime(0, now + 0.2);
                osc.start(now);
                osc.stop(now + 0.2);
                break;

            case 'gameOver':
                osc.type = 'square';
                osc.frequency.setValueAtTime(500, now);
                osc.frequency.setValueAtTime(300, now + 0.3);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.setValueAtTime(0, now + 0.3);
                osc.start(now);
                osc.stop(now + 0.3);
                break;

            case 'win':
                osc.type = 'sine';
                const frequencies = [800, 900, 1000, 1200];
                for (let i = 0; i < frequencies.length; i++) {
                    osc.frequency.setValueAtTime(frequencies[i], now + i * 0.1);
                }
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.setValueAtTime(0, now + 0.4);
                osc.start(now);
                osc.stop(now + 0.4);
                break;
        }
    }

    animate() {
        const now = Date.now();
        const deltaTime = (now - this.lastFrameTime) / 1000; // Convert to seconds
        this.lastFrameTime = now;

        // Fixed timestep: accumulate deltaTime and run update() in fixed steps
        this.accumulator += Math.min(deltaTime, 0.1); // Clamp to prevent spiral on tab switch
        const fixedDeltaTime = 1 / TARGET_FPS;

        while (this.accumulator >= fixedDeltaTime) {
            this.update(this.currentInputX || 0, this.currentInputY || 0, fixedDeltaTime);
            this.accumulator -= fixedDeltaTime;
        }

        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

let gameInstance = null;
let inputX = 0;
let inputY = 0;
let keysPressed = {};

export function init(canvas, signal) {
    // Inject CSS styles
    injectGameStyles();

    // Initialize game
    gameInstance = new PacManGame(canvas);

    // Wire up header shrinking behavior if header exists
    const gameHeader = document.querySelector('.game-header');
    if (gameHeader) {
        // Import and use initShrinkingHeader from header.js
        const initShrinkingHeader = window.initShrinkingHeader;
        if (initShrinkingHeader) {
            initShrinkingHeader(gameHeader, window);
        }
    }

    // Buttons are drawn on canvas


    let prevCanvasButtons = new Set();

    // Helper to update input from all active sources
    const updateInput = () => {
        // Any button that just became active (press or drag-in) is the latest input
        for (const dir of gameInstance.activeCanvasButtons) {
            if (!prevCanvasButtons.has(dir)) gameInstance.player.queuedDir = dir;
        }
        prevCanvasButtons = new Set(gameInstance.activeCanvasButtons);

        gameInstance.currentInputX = 0;
        gameInstance.currentInputY = 0;

        // Keyboard input
        if (keysPressed['arrowright'] || keysPressed['d']) gameInstance.currentInputX = 1;
        if (keysPressed['arrowleft'] || keysPressed['a']) gameInstance.currentInputX = -1;
        if (keysPressed['arrowdown'] || keysPressed['s']) gameInstance.currentInputY = 1;
        if (keysPressed['arrowup'] || keysPressed['w']) gameInstance.currentInputY = -1;

        // Canvas button input
        for (const dir of gameInstance.activeCanvasButtons) {
            const dirData = DIRECTIONS[dir];
            if (dirData) {
                gameInstance.currentInputX += dirData.x;
                gameInstance.currentInputY += dirData.y;
            }
        }

        // Clamp to -1, 0, 1
        gameInstance.currentInputX = Math.max(-1, Math.min(1, gameInstance.currentInputX));
        gameInstance.currentInputY = Math.max(-1, Math.min(1, gameInstance.currentInputY));
    };

    // Keyboard controls
    const handleKeyDown = (e) => {
        const key = e.key.toLowerCase();

        // Reset on 'r' key
        if (key === 'r') {
            gameInstance.reset();
            return;
        }

        if (KEY_DIRECTIONS[key] && !e.repeat) {
            gameInstance.player.queuedDir = KEY_DIRECTIONS[key];
        }

        keysPressed[key] = true;
        updateInput();
    };

    const handleKeyUp = (e) => {
        keysPressed[e.key.toLowerCase()] = false;
        updateInput();
    };

    // Canvas button controls - hit detection on drawn buttons
    let isMouseDown = false;

    const getCanvasButtonAtPoint = (x, y) => {
        const pad = gameInstance.controlPad;
        if (!pad || !gameInstance.controlButtons) return null;

        // Outside combined hitbox
        if (Math.hypot(x - pad.x, y - pad.y) > pad.radius) return null;

        // Closest button center wins: no gaps, no button prioritised
        let closest = null;
        let closestDist = Infinity;
        for (const btn of gameInstance.controlButtons) {
            const dist = Math.hypot(x - (btn.x + btn.size / 2), y - (btn.y + btn.size / 2));
            if (dist < closestDist) {
                closestDist = dist;
                closest = btn.dir;
            }
        }
        return closest;
    };

    const getClosestButtonsAtPoint = (x, y) => {
        const pad = gameInstance.controlPad;
        if (!pad || !gameInstance.controlButtons) return [];

        // Outside combined hitbox
        if (Math.hypot(x - pad.x, y - pad.y) > pad.radius) return [];

        // Check if inside any button circle
        const buttonRadius = gameInstance.controlButtons[0].size / 2;
        for (const btn of gameInstance.controlButtons) {
            const dist = Math.hypot(x - (btn.x + btn.size / 2), y - (btn.y + btn.size / 2));
            if (dist < buttonRadius) {
                return [btn.dir];  // Inside button, return only this one
            }
        }

        // Not inside any button, find 2 closest (for gap presses)
        const distances = gameInstance.controlButtons.map(btn => ({
            dir: btn.dir,
            dist: Math.hypot(x - (btn.x + btn.size / 2), y - (btn.y + btn.size / 2))
        }));

        distances.sort((a, b) => a.dist - b.dist);
        return distances.slice(0, 2).map(d => d.dir);
    };

    const handleCanvasPointerDown = (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
        const y = (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);

        isMouseDown = true;
        const dirs = getClosestButtonsAtPoint(x, y);
        if (dirs.length > 0) {
            e.preventDefault();
            for (const dir of dirs) {
                gameInstance.activeCanvasButtons.add(dir);
            }
            updateInput();
        }
    };

    const handleCanvasPointerUp = (e) => {
        isMouseDown = false;
        gameInstance.activeCanvasButtons.clear();
        updateInput();
    };

    const handleCanvasMouseMove = (e) => {
        if (!isMouseDown) return;

        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
        const y = (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);

        const buttonsUnderMouse = getClosestButtonsAtPoint(x, y);

        // Clear all buttons and set only the ones under the mouse (if any)
        gameInstance.activeCanvasButtons.clear();
        for (const dir of buttonsUnderMouse) {
            gameInstance.activeCanvasButtons.add(dir);
        }
        updateInput();
    };

    // For touch, we need to track touch points
    const touchPoints = new Map();

    const updateTouchButtons = () => {
        // Rebuild activeCanvasButtons from all current touch points
        gameInstance.activeCanvasButtons.clear();
        for (const dirs of touchPoints.values()) {
            if (Array.isArray(dirs)) {
                for (const dir of dirs) {
                    gameInstance.activeCanvasButtons.add(dir);
                }
            } else {
                // Fallback for single dir (shouldn't happen, but safe)
                gameInstance.activeCanvasButtons.add(dirs);
            }
        }
        updateInput();
    };

    const handleTouchStart = (e) => {
        for (let i = 0; i < e.touches.length; i++) {
            const touch = e.touches[i];
            const rect = canvas.getBoundingClientRect();
            const x = (touch.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
            const y = (touch.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);

            const dirs = getClosestButtonsAtPoint(x, y);
            if (dirs.length > 0) {
                e.preventDefault();
                touchPoints.set(touch.identifier, dirs);
            }
        }
        updateTouchButtons();
    };

    const handleTouchMove = (e) => {
        for (let i = 0; i < e.touches.length; i++) {
            const touch = e.touches[i];
            const rect = canvas.getBoundingClientRect();
            const x = (touch.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
            const y = (touch.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);

            const dirs = getClosestButtonsAtPoint(x, y);
            const prevDirs = touchPoints.get(touch.identifier);

            if (dirs.length > 0) {
                e.preventDefault();
                // Only update if buttons changed
                if (!prevDirs || JSON.stringify(dirs.sort()) !== JSON.stringify((prevDirs || []).sort())) {
                    touchPoints.set(touch.identifier, dirs);
                }
            } else {
                // Touch moved outside all buttons
                if (prevDirs) {
                    touchPoints.delete(touch.identifier);
                }
            }
        }
        updateTouchButtons();
    };

    const handleTouchEnd = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            const touch = e.changedTouches[i];
            if (touchPoints.has(touch.identifier)) {
                touchPoints.delete(touch.identifier);
            }
        }
        updateTouchButtons();
    };

    // End screen click handler
    const handleCanvasClick = (e) => {
        if (gameInstance.gameState === GAME_STATES.PLAYER_WIN || gameInstance.gameState === GAME_STATES.ENEMY_WIN) {
            gameInstance.reset();
        }
    };

    document.addEventListener('keydown', handleKeyDown, { signal });
    document.addEventListener('keyup', handleKeyUp, { signal });
    canvas.addEventListener('mousedown', handleCanvasPointerDown, { signal });
    canvas.addEventListener('mouseup', handleCanvasPointerUp, { signal });
    canvas.addEventListener('mousemove', handleCanvasMouseMove, { signal });
    canvas.addEventListener('touchstart', handleTouchStart, { signal, passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { signal, passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { signal, passive: false });
    canvas.addEventListener('click', handleCanvasClick, { signal });

    // Cleanup on abort
    signal.addEventListener('abort', () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('keyup', handleKeyUp);
        canvas.removeEventListener('mousedown', handleCanvasPointerDown);
        canvas.removeEventListener('mouseup', handleCanvasPointerUp);
        canvas.removeEventListener('mousemove', handleCanvasMouseMove);
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
        canvas.removeEventListener('click', handleCanvasClick);
    });
}

export default init;
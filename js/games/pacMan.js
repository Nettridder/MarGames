/**
 * 8-bit Pac-Man Style Game
 * Eat chocolate before the enemy, avoid being caught, use strawberries to turn tables
 * Compatible with game handler structure
 */

// ============================================================================
// CONSTANTS
// ============================================================================
const GRID_SIZE = 32;
const CANVAS_WIDTH = 512;
const CANVAS_HEIGHT = 576;
const GRID_COLS = CANVAS_WIDTH / GRID_SIZE;
const GRID_ROWS = CANVAS_HEIGHT / GRID_SIZE;

const COLORS = {
    bg: '#1a1a2e',
    wall: '#16213e',
    grid: '#0f3460',
    player: '#ffd700',
    enemy: '#ff6b6b',
    food: '#8b4513',
    superfood: '#ff69b4',
    text: '#ffffff',
    powerMode: '#ffff00'
};

const POINT_SYSTEM = {
    smallPellet: 10,      // Chocolate
    powerPellet: 50,      // Strawberry
    ghostEaten: 200,      // Enemy caught during power mode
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
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 2, 2, 2, 2, 1, 0],
    [0, 1, 2, 3, 3, 2, 1, 0],
    [0, 1, 2, 2, 2, 2, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0]
];

// Enemy sprite (hunting mode): Blond man head targeting player
const ENEMY_SPRITE_HUNT = [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [1, 1, 2, 3, 3, 2, 1, 1],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [0, 1, 1, 4, 4, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0]
];

// Enemy sprite (spread mode): Blond man distracted, eating mode
const ENEMY_SPRITE_EAT = [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [1, 1, 2, 3, 3, 2, 1, 1],
    [1, 1, 2, 2, 2, 2, 1, 1],
    [0, 1, 5, 5, 5, 5, 1, 0],  // Different mouth for eating
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0]
];

// Sprite color palettes
const SPRITE_PALETTE = {
    player: ['transparent', '#8b4513', '#d2691e', '#fff8dc'],
    enemy: ['transparent', '#ffd700', '#ffff99', '#ff6b6b', '#00aaff', '#666666'],
    food: ['transparent', '#8b4513'],
    superfood: ['transparent', '#ff1493']
};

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

        // Animation loop
        this.lastFrameTime = Date.now();
        this.frameCount = 0;
        this.animate();
    }

    initializeMap() {
        // Create simple maze-like map
        this.map = Array(GRID_ROWS).fill(null).map(() => Array(GRID_COLS).fill(0));
        
        // Create walls (borders and some internal structures)
        for (let row = 0; row < GRID_ROWS; row++) {
            for (let col = 0; col < GRID_COLS; col++) {
                if (row === 0 || row === GRID_ROWS - 1 || col === 0 || col === GRID_COLS - 1) {
                    this.map[row][col] = 1; // Wall
                } else if ((row === 5 || row === 11) && col > 3 && col < GRID_COLS - 4) {
                    this.map[row][col] = 1;
                } else if ((col === 8 || col === GRID_COLS - 9) && row > 2 && row < GRID_ROWS - 2) {
                    this.map[row][col] = 1;
                }
            }
        }
    }

    initializePlayer() {
        this.player = {
            gridX: 1,
            gridY: 1,
            nextX: 1,
            nextY: 1,
            direction: 0, // 0=right, 1=down, 2=left, 3=up
            speed: 1,
            mouthOpen: false,
            mouthTimer: 0
        };
    }

    initializeEnemy() {
        this.enemy = {
            gridX: GRID_COLS - 2,
            gridY: GRID_ROWS - 2,
            nextX: GRID_COLS - 2,
            nextY: GRID_ROWS - 2,
            direction: 2,
            speed: 0.8,
            mode: 'hunt', // 'hunt' or 'eat'
            huntDistance: 8, // Switch to eat mode when player is far
            foodCount: 0,
            targetFoodIndex: -1,
            sprite: ENEMY_SPRITE_HUNT
        };
    }

    initializeFood() {
        this.foods = [];
        this.superFoods = [];

        // Distribute regular food
        for (let row = 1; row < GRID_ROWS - 1; row++) {
            for (let col = 1; col < GRID_COLS - 1; col++) {
                if (this.map[row][col] === 0) {
                    if (Math.random() > 0.15) {
                        this.foods.push({ gridX: col, gridY: row });
                    }
                }
            }
        }

        // Place 4 super foods (strawberries) strategically
        const superFoodPositions = [
            { gridX: 2, gridY: 2 },
            { gridX: GRID_COLS - 3, gridY: 2 },
            { gridX: 2, gridY: GRID_ROWS - 3 },
            { gridX: GRID_COLS - 3, gridY: GRID_ROWS - 3 }
        ];

        this.superFoods = superFoodPositions.filter(pos => this.map[pos.gridY][pos.gridX] === 0);
        this.totalFood = this.foods.length + this.superFoods.length;
    }

    isWall(gridX, gridY) {
        if (gridX < 0 || gridX >= GRID_COLS || gridY < 0 || gridY >= GRID_ROWS) return true;
        return this.map[gridY][gridX] === 1;
    }

    canMoveTo(gridX, gridY) {
        return !this.isWall(gridX, gridY);
    }

    movePlayer(dx, dy) {
        const newX = this.player.gridX + dx;
        const newY = this.player.gridY + dy;

        if (this.canMoveTo(newX, newY)) {
            this.player.gridX = newX;
            this.player.gridY = newY;
            this.player.nextX = newX;
            this.player.nextY = newY;

            // Update direction for sprite rotation
            if (dx === 1) this.player.direction = 0;
            else if (dx === -1) this.player.direction = 2;
            else if (dy === 1) this.player.direction = 1;
            else if (dy === -1) this.player.direction = 3;
        }
    }

    updateEnemyAI() {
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

            if (this.canMoveTo(newX, newY)) {
                const dist = Math.hypot(newX - this.player.gridX, newY - this.player.gridY);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestMove = move;
                }
            }
        }

        this.enemy.gridX += bestMove.x;
        this.enemy.gridY += bestMove.y;
    }

    huntFood() {
        if (this.foods.length === 0) {
            // No more regular food, hunt player
            this.huntPlayer();
            return;
        }

        // Find nearest food
        let nearestFood = this.foods[0];
        let minDist = Infinity;

        for (const food of this.foods) {
            const dist = Math.hypot(food.gridX - this.enemy.gridX, food.gridY - this.enemy.gridY);
            if (dist < minDist) {
                minDist = dist;
                nearestFood = food;
            }
        }

        // Move towards nearest food
        const dx = nearestFood.gridX - this.enemy.gridX;
        const dy = nearestFood.gridY - this.enemy.gridY;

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

            if (this.canMoveTo(newX, newY)) {
                const dist = Math.hypot(newX - nearestFood.gridX, newY - nearestFood.gridY);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestMove = move;
                }
            }
        }

        this.enemy.gridX += bestMove.x;
        this.enemy.gridY += bestMove.y;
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
                this.enemy.gridX = GRID_COLS - 2;
                this.enemy.gridY = GRID_ROWS - 2;
                this.playSound('ghostEaten');
            } else {
                // Player caught
                this.gameState = GAME_STATES.ENEMY_WIN;
                this.playSound('gameOver');
            }
        }

        // Check win condition
        if (this.foods.length === 0 && this.superFoods.length === 0) {
            this.gameState = GAME_STATES.PLAYER_WIN;
            this.playSound('win');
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

    update(inputX, inputY) {
        if (this.gameState === GAME_STATES.PLAYING || this.gameState === GAME_STATES.POWER_MODE) {
            // Handle player input
            if (inputX !== 0 || inputY !== 0) {
                this.movePlayer(inputX, inputY);
            }

            // Update enemy AI (every 2 frames for smoother but realistic movement)
            if (this.frameCount % 2 === 0) {
                this.updateEnemyAI();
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

        // Draw grid (subtle)
        this.ctx.strokeStyle = COLORS.grid;
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i <= GRID_COLS; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * GRID_SIZE, 0);
            this.ctx.lineTo(i * GRID_SIZE, CANVAS_HEIGHT);
            this.ctx.stroke();
        }
        for (let i = 0; i <= GRID_ROWS; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * GRID_SIZE);
            this.ctx.lineTo(CANVAS_WIDTH, i * GRID_SIZE);
            this.ctx.stroke();
        }

        // Draw walls
        this.ctx.fillStyle = COLORS.wall;
        for (let row = 0; row < GRID_ROWS; row++) {
            for (let col = 0; col < GRID_COLS; col++) {
                if (this.map[row][col] === 1) {
                    this.ctx.fillRect(col * GRID_SIZE, row * GRID_SIZE, GRID_SIZE, GRID_SIZE);
                }
            }
        }

        // Draw food (chocolate)
        this.ctx.fillStyle = COLORS.food;
        for (const food of this.foods) {
            const x = food.gridX * GRID_SIZE + GRID_SIZE / 2;
            const y = food.gridY * GRID_SIZE + GRID_SIZE / 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw superfood (strawberry)
        for (const food of this.superFoods) {
            const x = food.gridX * GRID_SIZE + GRID_SIZE / 2;
            const y = food.gridY * GRID_SIZE + GRID_SIZE / 2;
            
            // Draw strawberry shape
            this.ctx.fillStyle = COLORS.superfood;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 5, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Leaf
            this.ctx.fillStyle = '#228b22';
            this.ctx.beginPath();
            this.ctx.arc(x - 2, y - 6, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw player
        if (this.isInPowerMode()) {
            this.ctx.fillStyle = COLORS.powerMode;
            this.ctx.fillRect(
                this.player.gridX * GRID_SIZE + 4,
                this.player.gridY * GRID_SIZE + 4,
                GRID_SIZE - 8,
                GRID_SIZE - 8
            );
        } else {
            this.drawSprite(this.player.gridX, this.player.gridY, PLAYER_SPRITE, SPRITE_PALETTE.player);
        }

        // Draw enemy
        this.drawSprite(this.enemy.gridX, this.enemy.gridY, this.enemy.sprite, SPRITE_PALETTE.enemy);

        // Draw UI
        this.drawUI();
    }

    drawSprite(gridX, gridY, sprite, palette) {
        const x = gridX * GRID_SIZE;
        const y = gridY * GRID_SIZE;
        const pixelSize = GRID_SIZE / sprite[0].length;

        for (let row = 0; row < sprite.length; row++) {
            for (let col = 0; col < sprite[row].length; col++) {
                const colorIndex = sprite[row][col];
                if (colorIndex > 0) {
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
        this.ctx.fillStyle = COLORS.text;
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'left';

        // Score
        this.ctx.fillText(`Score: ${this.score}`, 10, CANVAS_HEIGHT - 10);

        // Food progress
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`Food: ${this.foodEaten}/${this.totalFood}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 10);

        // Power mode indicator
        if (this.isInPowerMode()) {
            this.ctx.fillStyle = COLORS.powerMode;
            this.ctx.fillText(`POWER: ${this.getPowerModeTimeLeft()}s`, CANVAS_WIDTH - 120, CANVAS_HEIGHT - 10);
        }

        // Game state messages
        this.ctx.fillStyle = COLORS.text;
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';

        if (this.gameState === GAME_STATES.PLAYER_WIN) {
            this.ctx.fillStyle = '#00ff00';
            this.ctx.fillText('YOU WIN!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        } else if (this.gameState === GAME_STATES.ENEMY_WIN) {
            this.ctx.fillStyle = '#ff0000';
            this.ctx.fillText('GAME OVER!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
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
        this.frameCount++;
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
    // Initialize game
    gameInstance = new PacManGame(canvas);

    // Keyboard controls
    const handleKeyDown = (e) => {
        keysPressed[e.key.toLowerCase()] = true;
        inputX = 0;
        inputY = 0;

        if (keysPressed['arrowright'] || keysPressed['d']) inputX = 1;
        if (keysPressed['arrowleft'] || keysPressed['a']) inputX = -1;
        if (keysPressed['arrowdown'] || keysPressed['s']) inputY = 1;
        if (keysPressed['arrowup'] || keysPressed['w']) inputY = -1;
    };

    const handleKeyUp = (e) => {
        keysPressed[e.key.toLowerCase()] = false;
        inputX = 0;
        inputY = 0;

        if (keysPressed['arrowright'] || keysPressed['d']) inputX = 1;
        if (keysPressed['arrowleft'] || keysPressed['a']) inputX = -1;
        if (keysPressed['arrowdown'] || keysPressed['s']) inputY = 1;
        if (keysPressed['arrowup'] || keysPressed['w']) inputY = -1;
    };

    document.addEventListener('keydown', handleKeyDown, { signal });
    document.addEventListener('keyup', handleKeyUp, { signal });

    // Game loop
    const gameLoop = setInterval(() => {
        gameInstance.update(inputX, inputY);
    }, 50);

    signal.addEventListener('abort', () => {
        clearInterval(gameLoop);
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('keyup', handleKeyUp);
    });
}

export default init;
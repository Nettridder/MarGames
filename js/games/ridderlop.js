// module-level — persists while the page stays loaded, resets on a real refresh
let highscore = 0;

export function init(canvas, signal) {
    const main = document.querySelector('.game-main');
    const container = main.querySelector('.game-container');
    canvas.style.display = 'none';

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    container.innerHTML = '';
    // wrapper — let the page's own dark background show through instead of the cyan gradient
    const wrapper = document.createElement('div');
    wrapper.style.cssText = `
        position: relative; width: 100%; height: 100%;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-family: 'Georgia', 'Garamond', serif;
    `;

    const gameCanvas = document.createElement('canvas');
    gameCanvas.width = isMobile ? Math.min(window.innerWidth - 40, 600) : 800;
    gameCanvas.height = isMobile ? 300 : 400;
    gameCanvas.style.cssText = 'border:4px solid #333;border-radius:10px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,0.3);max-width:100%;';
    const ctx = gameCanvas.getContext('2d');

    // instructions — light text instead of dark-on-cyan, no background strip
    const instructions = document.createElement('p');
    instructions.textContent = isMobile
        ? 'Trykk på skjermen for å hoppe'
        : 'Trykk, SPACE eller PILTAST OPP for å hoppe';
    instructions.style.cssText = `
        color: var(--color-text-secondary, #a3a4b3);
        margin-top: 20px;
        font-size: ${isMobile ? '16px' : '18px'};
        padding: 0 20px;
        text-align: center;
    `;

    // score display — light warm text on the dark background
    const scoreDisplay = document.createElement('div');
    scoreDisplay.style.cssText = `
        position: absolute;
        top: ${isMobile ? '25px' : '-10px'};
        right: ${isMobile ? '40px' : '40px'};
        font-size: ${isMobile ? '24px' : '32px'};
        font-weight: bold;
        color: var(--color-warm, #ec6c00);
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
    `;

    // score display — light warm text on the dark background
    const highScoreDisplay = document.createElement('div');
    highScoreDisplay.style.cssText = `
        position: absolute;
        top: ${isMobile ? '25px' : '-10px'};
        left: ${isMobile ? '40px' : '40px'};
        font-size: ${isMobile ? '24px' : '32px'};
        font-weight: bold;
        color: var(--color-warm, #ec6c00);
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
    `;
    highScoreDisplay.innerHTML = `Rekord: ${highscore}`;

    wrapper.append(highScoreDisplay, scoreDisplay, gameCanvas, instructions);
    container.appendChild(wrapper);

    const game = {
        knight: { x: 50, y: 0, width: 40, height: 50, velocityY: 0, jumping: false, rotation: 0, state: 'running', frameTimer: 0, frameInterval: 100, runCycle: 0, jumpCycle: 0, weight: 0.6 },
        obstacles: [], score: 0, speed: 5, gravity: 0.6, jumpPower: -12, groundY: 0, lastTime: 0,
    };
    let active = true;
    game.groundY = gameCanvas.height - 50;
    game.knight.y = game.groundY - game.knight.height;

    function restart() {
        game.obstacles = []; game.score = 0; game.speed = 5; game.lastTime = 0;
        game.knight.y = game.groundY - game.knight.height;
        game.knight.velocityY = 0; game.knight.jumping = false; game.knight.rotation = 0;
        game.knight.state = 'running'; game.knight.runCycle = 0; game.knight.jumpCycle = 0;
        active = true;
        requestAnimationFrame(gameLoop);
    }

    function jump() {
        if (!active) { restart(); return; }
        if (!game.knight.jumping) {
            game.knight.velocityY = game.jumpPower;
            game.knight.jumping = true;
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump(); }
    }, { signal });
    gameCanvas.style.cursor = 'pointer';
    gameCanvas.addEventListener('click', jump);
    if (isMobile) {
        gameCanvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            jump();
            if (navigator.vibrate) navigator.vibrate(50);
        });
    }

    function gameLoop(timeStamp) {
        if (!gameCanvas.isConnected || !active) return;
        const deltaTime = timeStamp - game.lastTime;
        game.lastTime = timeStamp;

        checkCollision();
        scoreDisplay.innerHTML = `Poeng: ${game.score} &nbsp;|&nbsp; Rekord: ${highscore}`;
        highScoreDisplay.innerHTML = `Rekord: ${highscore}`;

        ctx.fillStyle = '#E8F4F8';
        ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, game.groundY, gameCanvas.width, 50);
        ctx.fillStyle = '#228B22';
        ctx.fillRect(0, game.groundY, gameCanvas.width, 10);

        updateKnight(deltaTime);
        drawKnight();
        updateObstacles();
        drawObstacles();
        checkCollision();
        scoreDisplay.textContent = `Poeng: ${game.score}`;

        if (active) requestAnimationFrame(gameLoop);
    }

    function updateKnight(deltaTime) {
        const k = game.knight;
        k.velocityY += k.weight;
        k.y += k.velocityY;
        const onGround = k.y >= game.groundY - k.height;
        if (onGround) {
            k.y = game.groundY - k.height;
            k.velocityY = 0; k.jumping = false; k.rotation = 0; k.state = 'running'; k.jumpCycle = 0;
        } else {
            k.state = k.velocityY < 0 ? 'jumping' : 'falling';
        }
        k.frameTimer += deltaTime;
        if (k.frameTimer > k.frameInterval) {
            k.frameTimer = 0;
            if (k.state === 'running') k.runCycle = (k.runCycle + 1) % 4;
            else if (k.state === 'jumping') k.jumpCycle = Math.min(k.jumpCycle + 1, 3);
            else if (k.state === 'falling') k.jumpCycle = 4;
        }
        if (k.jumping || k.state === 'jumping') k.rotation = Math.min(k.rotation + 0.08, Math.PI / 6);
        else if (k.state === 'falling') k.rotation = Math.min(k.rotation + 0.05, Math.PI / 4);
    }

    function drawKnight() {
        const k = game.knight;
        ctx.save();
        ctx.translate(k.x + k.width / 2, k.y + k.height / 2);
        ctx.rotate(k.rotation);

        let bodyBounce = 0, legOffset = 0, armSwing = 0;
        if (k.state === 'running') {
            bodyBounce = Math.sin(k.runCycle * Math.PI / 2) * 1.5;
            legOffset = Math.sin(k.runCycle * Math.PI / 2) * 4;
            armSwing = Math.cos(k.runCycle * Math.PI / 2) * 3;
        } else if (k.state === 'jumping') { bodyBounce = -2; legOffset = -4; }
        else if (k.state === 'falling') { bodyBounce = 1; legOffset = 3; }

        ctx.fillStyle = '#000';
        ctx.fillRect(-6, 8 + legOffset + bodyBounce, 4, 10);
        ctx.fillRect(2, 8 - legOffset + bodyBounce, 4, 10);
        ctx.fillStyle = '#111';
        ctx.fillRect(-7, 17 + legOffset + bodyBounce, 5, 3);
        ctx.fillRect(2, 17 - legOffset + bodyBounce, 5, 3);
        ctx.fillStyle = '#000';
        ctx.fillRect(-8, -6 + bodyBounce, 16, 14);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-3, -4 + bodyBounce, 6, 10);
        ctx.fillStyle = '#ec6c00';
        for (let i = 0; i < 3; i++) ctx.fillRect(-3 + i * 2, bodyBounce + i - 2, 2, 3);
        ctx.fillStyle = '#000';
        ctx.fillRect(-4, -5 + bodyBounce, 3, 2);
        ctx.fillRect(1, -5 + bodyBounce, 3, 2);
        ctx.fillRect(-1, -6 + bodyBounce, 2, 3);
        ctx.fillStyle = '#000';
        ctx.fillRect(-10 + armSwing, -4 + bodyBounce, 3, 10);
        ctx.fillRect(7 - armSwing, -4 + bodyBounce, 3, 10);
        ctx.fillStyle = '#ffcc99';
        ctx.fillRect(-10 + armSwing, 5 + bodyBounce, 3, 3);
        ctx.fillRect(7 - armSwing, 5 + bodyBounce, 3, 3);
        ctx.fillRect(-3, -8 + bodyBounce, 6, 3);
        ctx.fillRect(-5, -16 + bodyBounce, 10, 9);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(-5, -17 + bodyBounce, 10, 3);
        ctx.fillRect(-6, -16 + bodyBounce, 1, 3);
        ctx.fillRect(5, -16 + bodyBounce, 1, 3);
        ctx.fillStyle = '#000';
        ctx.fillRect(-3, -13 + bodyBounce, 2, 1);
        ctx.fillRect(1, -13 + bodyBounce, 2, 1);
        ctx.fillStyle = '#00f';
        ctx.fillRect(-2, -12 + bodyBounce, 1, 1);
        ctx.fillRect(2, -12 + bodyBounce, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillRect(-2, -9 + bodyBounce, 1, 1);
        ctx.fillRect(-1, -8 + bodyBounce, 1, 1);
        ctx.fillRect(0, -8 + bodyBounce, 1, 1);
        ctx.fillRect(1, -9 + bodyBounce, 1, 1);
        ctx.restore();
    }

    function updateObstacles() {
        const last = game.obstacles[game.obstacles.length - 1];
        if (!last || last.x < gameCanvas.width - 300) {
            const type = Math.random() > 0.5 ? 'barrel' : 'spear';
            game.obstacles.push({ x: gameCanvas.width, y: game.groundY - 30, width: type === 'barrel' ? 30 : 15, height: type === 'barrel' ? 30 : 40, type });
        }
        for (let i = game.obstacles.length - 1; i >= 0; i--) {
            const o = game.obstacles[i];
            o.x -= game.speed;
            if (o.x + o.width < 0) { game.obstacles.splice(i, 1); game.score += 10; }
        }
        game.speed = 5 + game.score / 100;
    }

    function drawObstacles() {
        game.obstacles.forEach((o) => {
            if (o.type === 'barrel') {
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(o.x, o.y, o.width, o.height);
                ctx.fillStyle = '#654321';
                ctx.fillRect(o.x + 5, o.y + 5, 5, o.height - 10);
                ctx.fillRect(o.x + 20, o.y + 5, 5, o.height - 10);
            } else {
                ctx.fillStyle = '#666';
                ctx.fillRect(o.x, o.y, o.width, o.height - 10);
                ctx.fillStyle = '#999';
                ctx.beginPath();
                ctx.moveTo(o.x, o.y);
                ctx.lineTo(o.x + o.width / 2, o.y - 10);
                ctx.lineTo(o.x + o.width, o.y);
                ctx.fill();
            }
        });
    }

    function checkCollision() {
        game.obstacles.forEach((o) => {
            if (game.knight.x < o.x + o.width && game.knight.x + game.knight.width > o.x &&
                game.knight.y < o.y + o.height && game.knight.y + game.knight.height > o.y) {
                gameOver();
            }
        });
    }

    function gameOver() {
        active = false;
        if (game.score > highscore) highscore = game.score;

        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 48px Poppins';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', gameCanvas.width / 2, gameCanvas.height / 2 - 40);
        ctx.font = '32px Poppins';
        ctx.fillText(`Din score: ${game.score}`, gameCanvas.width / 2, gameCanvas.height / 2 + 20);
        ctx.font = '20px Poppins';
        ctx.fillText(`Rekord: ${highscore}`, gameCanvas.width / 2, gameCanvas.height / 2 + 55);
        ctx.fillText(isMobile ? 'Trykk for å prøve igjen' : 'Trykk SPACE for å prøve igjen', gameCanvas.width / 2, gameCanvas.height / 2 + 90);
        scoreDisplay.innerHTML = `Poeng: ${game.score} &nbsp;|&nbsp; Rekord: ${highscore}`;
    }

    requestAnimationFrame(gameLoop);
}
/**
 * DICE GAME (3D)
 * Two dice that tumble and fall onto a table.
 * Roll doubles -> confetti + "KUSE!"
 * Roll double ones -> confetti + "SNAKE EYES!"
 */

import { playSound } from '../sfx.js';

export function init(canvas, signal) {
    const main = document.querySelector('.game-main');
    const container = main.querySelector('.game-container');
    container.style.position = 'relative';
    container.style.overflow = 'hidden';

    function resizeCanvas() {
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { signal });

    canvas.style.display = 'block';


    let isRolling = false;

    // Holds the previous roll's dice values/sum (one step back), so the
    // "last throw" note can stay on screen the whole time instead of
    // blanking out mid-animation, and simply gets replaced once the new
    // throw is known.
    let lastThrowSum = null;

    // Real-die geometry: opposite faces sum to 7.
    const SHOW_ROTATION = {
        1: { x: 0, y: 0 },
        2: { x: -90, y: 0 },
        3: { x: 0, y: 90 },
        4: { x: 0, y: -90 },
        5: { x: 90, y: 0 },
        6: { x: 0, y: 180 },
    };

    const PIP_POSITIONS = {
        1: [[2, 2]],
        2: [[1, 1], [3, 3]],
        3: [[1, 1], [2, 2], [3, 3]],
        4: [[1, 1], [1, 3], [3, 1], [3, 3]],
        5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
        6: [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]],
    };

    function pipsHTML(value) {
        return PIP_POSITIONS[value]
            .map(([r, c]) => `<span class="pip" style="grid-row:${r};grid-column:${c};"></span>`)
            .join('');
    }

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    function rand(min, max) {
        return Math.random() * (max - min) + min;
    }

    const scene = document.createElement('div');
    scene.className = 'dice-scene';

    const diceEls = [];
    const dropEls = [];
    for (let i = 0; i < 2; i++) {
        const drop = document.createElement('div');
        drop.className = 'die-drop';
        drop.innerHTML = `
            <div class="die-shadow"></div>
            <div class="die">
                <div class="die__face die__face--front">${pipsHTML(1)}</div>
                <div class="die__face die__face--back">${pipsHTML(6)}</div>
                <div class="die__face die__face--right">${pipsHTML(4)}</div>
                <div class="die__face die__face--left">${pipsHTML(3)}</div>
                <div class="die__face die__face--top">${pipsHTML(5)}</div>
                <div class="die__face die__face--bottom">${pipsHTML(2)}</div>
            </div>
        `;
        scene.appendChild(drop);
        dropEls.push(drop);
        diceEls.push(drop.querySelector('.die'));
    }
    container.appendChild(scene);

    const controls = document.createElement('div');
    controls.className = 'dice-controls';
    controls.innerHTML = `<button class="btn btn--primary btn--lg" id="rollButton">Roll</button>`;
    container.appendChild(controls);
    const rollButton = controls.querySelector('#rollButton');

    const banner = document.createElement('div');
    banner.className = 'dice-banner';
    container.appendChild(banner);

    const sumNote = document.createElement('div');
    sumNote.className = 'dice-sum-note';
    container.appendChild(sumNote);

    // Persistent "last throw" label pinned to the top of the game
    // container. It only updates at the moment the current-throw note
    // (sumNote) is about to be hidden for a new roll — at that instant
    // its value gets copied here — so the two stay one step apart and
    // both remain visible: sumNote = the newest throw, this = the one
    // before it.
    const lastThrowNote = document.createElement('div');
    lastThrowNote.className = 'dice-last-throw';
    container.appendChild(lastThrowNote);

    // Separate from the banner text ("KUSE!"/"SNAKE EYES!") so the drink
    // instruction doesn't overwrite the throw's sum — both stay visible
    // together after a winning roll.
    const bannerSub = document.createElement('div');
    bannerSub.className = 'dice-banner-sub';
    container.appendChild(bannerSub);

    const confettiLayer = document.createElement('div');
    confettiLayer.className = 'dice-confetti-layer';
    container.appendChild(confettiLayer);

    function rollDice() {
        playSound('assets/dice.mp3');
        if (isRolling) return;
        isRolling = true;
        rollButton.classList.add('is-disabled');
        banner.classList.remove('is-visible');
        bannerSub.classList.remove('is-visible');

        // The current-throw note is about to disappear for this new roll —
        // copy whatever it was showing into the "last throw" label first,
        // so the two displays stay one step apart instead of both
        // going blank together.
        if (sumNote.classList.contains('is-visible')) {
            lastThrowNote.textContent = `Siste kast: ${sumNote.textContent}`;
            lastThrowNote.classList.add('is-visible');
        }
        sumNote.classList.remove('is-visible');

        const values = [randInt(1, 6), randInt(1, 6)];

        dropEls.forEach((drop, i) => {
            const die = diceEls[i];
            const jitterX = rand(-18, 18);
            const tiltZ = rand(-10, 10);

            drop.style.transition = 'none';
            die.style.transition = 'none';
            drop.style.transform = `translate(${jitterX}px, -240px) rotateZ(0deg)`;
            die.style.transform = `rotateX(${rand(-360, 360)}deg) rotateY(${rand(-360, 360)}deg)`;

            void drop.offsetWidth;

            requestAnimationFrame(() => {
                const spinX = 360 * randInt(2, 4) * (Math.random() < 0.5 ? 1 : -1);
                const spinY = 360 * randInt(2, 4) * (Math.random() < 0.5 ? 1 : -1);
                const base = SHOW_ROTATION[values[i]];

                drop.style.transition = 'transform 0.9s cubic-bezier(.17,.89,.32,1.4)';
                drop.style.transform = `translate(${jitterX * 0.4}px, 0px) rotateZ(${tiltZ}deg)`;

                die.style.transition = 'transform 0.9s cubic-bezier(.22,.61,.36,1)';
                die.style.transform = `rotateX(${spinX + base.x}deg) rotateY(${spinY + base.y}deg)`;
            });
        });

        setTimeout(() => {
            isRolling = false;
            rollButton.classList.remove('is-disabled');
            checkResult(values);
        }, 950);
    }

    // Same two dice values as another throw, regardless of order —
    // compares the individual dice, not the sum (so 3+5 matches 5+3, but
    // NOT 2+6, even though 2+6 has the same sum as 3+5).
    function sameDicePair(a, b) {
        const sortedA = [...a].sort((x, y) => x - y);
        const sortedB = [...b].sort((x, y) => x - y);
        return sortedA[0] === sortedB[0] && sortedA[1] === sortedB[1];
    }

    function checkResult(values) {
        const sum = values[0] + values[1];
        // Compare against the PREVIOUS throw before overwriting lastThrowSum.
        const matchesPreviousThrow = lastThrowSum ? lastThrowSum === sum : false;
        lastThrowSum = sum;

        // The current throw's own numbers and their total
        showSumNote(`${values[0]} + ${values[1]} = ${sum}`);
        
        if (sum > lastThrowSum) {
            showBannerSub('mer');
        } else if (sum < lastThrowSum){
            showBannerSub('mindre');
        }

        if (matchesPreviousThrow || values[0] === values[1]) {
            playSound('assets/win.mp3');
            showBanner('KUSE!', 'is-kuse');
            showBannerSub('Alle tar en slurk!');
            launchConfetti();
        }
        if (sum === 2) {
            playSound('assets/win.mp3');
            showBanner('SNAKE EYES!', 'is-snake-eyes');
            showBannerSub('Du chugger selv!');
            launchConfetti();
        } 
        if (sum === 12) {
            playSound('assets/win.mp3');
            showBanner('MAMBOVULVA!', 'is-mambovulva');
            showBannerSub('Waterfall!');
            launchConfetti();
        } 
    }


    function showSumNote(text) {
        sumNote.textContent = text;
        sumNote.classList.add('is-visible');
    }

    function showBanner(text, modifierClass) {
        banner.textContent = text;
        banner.className = `dice-banner is-visible ${modifierClass}`;
    }

    function showBannerSub(text) {
        bannerSub.textContent = text;
        bannerSub.classList.add('is-visible');
    }

    const CONFETTI_COLORS = ['#f94144', '#f3722c', '#f8961e', '#f9c74f', '#90be6d', '#43aa8b', '#577590', '#ffd166'];

    function launchConfetti() {
        const pieceCount = 90;
        for (let i = 0; i < pieceCount; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.style.backgroundColor = CONFETTI_COLORS[randInt(0, CONFETTI_COLORS.length - 1)];

            const angle = Math.random() * Math.PI * 2;
            const distance = rand(120, 440);
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;
            const duration = rand(0.9, 1.6);

            piece.style.setProperty('--tx', `${tx}px`);
            piece.style.setProperty('--ty', `${ty}px`);
            piece.style.setProperty('--rot', `${randInt(180, 720)}deg`);
            piece.style.animationDuration = `${duration}s`;
            piece.style.animationDelay = `${rand(0, 0.1)}s`;
            piece.style.width = `${rand(6, 11)}px`;
            piece.style.height = `${rand(8, 14)}px`;

            confettiLayer.appendChild(piece);
            setTimeout(() => piece.remove(), (duration + 0.3) * 1000);
        }
    }

    rollButton.addEventListener('click', rollDice);
    document.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            rollDice();
        }
    }, { signal });

    // Styles unique to the 3D dice scene — buttons/sliders come from global.css
    if (!document.getElementById('diceStyles')) {
        const style = document.createElement('style');
        style.id = 'diceStyles';
        style.textContent = `
            .dice-scene {
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: clamp(40px, 12vw, 100px);
                --die-size: clamp(56px, 16vw, 84px);
            }
                

            .die-drop {
                position: relative;
                width: var(--die-size);
                height: calc(var(--die-size) * 2.4);
                perspective: 700px;
                display: flex;
                align-items: flex-end;
                justify-content: center;
                transform: translate(0px, 0px) rotateZ(0deg);
            }

            .die-shadow {
                position: absolute;
                bottom: 4px;
                left: 50%;
                width: calc(var(--die-size) * 1.15);
                height: calc(var(--die-size) * 0.3);
                transform: translateX(-50%);
                background: radial-gradient(ellipse, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 70%);
                border-radius: 50%;
                z-index: 0;
            }

            .die {
                position: absolute;
                bottom: calc(var(--die-size) * 0.35);
                left: 50%;
                width: var(--die-size);
                height: var(--die-size);
                margin-left: calc(var(--die-size) / -2);
                transform-style: preserve-3d;
                transform: rotateX(0deg) rotateY(0deg);
                z-index: 1;
            }

            .die__face {
                position: absolute;
                width: var(--die-size);
                height: var(--die-size);
                background: linear-gradient(145deg, #ffffff, #e6e6e6);
                border-radius: calc(var(--die-size) * 0.14);
                box-shadow: inset 0 0 0 1px rgba(0,0,0,0.08);
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                grid-template-rows: repeat(3, 1fr);
                padding: calc(var(--die-size) * 0.14);
                box-sizing: border-box;
            }

            .die__face--front  { transform: translateZ(calc(var(--die-size) / 2)); }
            .die__face--back   { transform: rotateY(180deg) translateZ(calc(var(--die-size) / 2)); }
            .die__face--right  { transform: rotateY(90deg) translateZ(calc(var(--die-size) / 2)); }
            .die__face--left   { transform: rotateY(-90deg) translateZ(calc(var(--die-size) / 2)); }
            .die__face--top    { transform: rotateX(-90deg) translateZ(calc(var(--die-size) / 2)); }
            .die__face--bottom { transform: rotateX(90deg) translateZ(calc(var(--die-size) / 2)); }

            .pip {
                width: calc(var(--die-size) * 0.16);
                height: calc(var(--die-size) * 0.16);
                border-radius: 50%;
                background: #2b2b2b;
                justify-self: center;
                align-self: center;
            }

            .dice-controls {
                position: fixed;
                bottom: var(--spacing-md, 24px);
                left: 50%;
                transform: translateX(-50%);
                z-index: 20;
            }

            .dice-banner {
                position: fixed;
                top: 45%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0.6);
                font-size: clamp(2.2rem, 8vw, 4.5rem);
                font-weight: 900;
                color: var(--color-trim);
                text-shadow: 0 4px 18px rgba(0,0,0,0.5), 0 0 2px rgba(0,0,0,0.6);
                letter-spacing: 0.03em;
                opacity: 0;
                pointer-events: none;
                z-index: 30;
                transition: opacity 0.25s ease, transform 0.25s ease;
                white-space: nowrap;
            }

            .dice-banner.is-visible {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }

            .dice-banner.is-snake-eyes { color: var(--color-danger); }
            .dice-banner.is-mambovulva { color: var(--color-danger); }
            .dice-banner.is-kuse { color: var(--color-warm); }

            /* Current throw — shown briefly near the dice, hidden while
               the next roll is tumbling. */
            .dice-sum-note {
                position: fixed;
                top: calc(45% - 60px);
                left: 50%;
                transform: translate(-50%, -50%) scale(0.8);
                font-size: clamp(1.3rem, 4.4vw, 2rem);
                font-weight: 700;
                color: var(--color-text, #f3e7d3);
                text-shadow: 0 2px 6px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.6);
                opacity: 0;
                pointer-events: none;
                z-index: 30;
                transition: opacity 0.2s ease, transform 0.2s ease;
                white-space: nowrap;
            }

            .dice-sum-note.is-visible {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }

            /* Last throw (one step back) — sits over the top of the game
               container as its own persistent line, separate from the
               current-throw note above and the big center banner. */
            .dice-last-throw {
                position: absolute;
                top: 10px;
                left: 50%;
                transform: translateX(-50%);
                font-size: clamp(0.95rem, 3.2vw, 1.3rem);
                font-weight: 700;
                color: var(--color-text-secondary, #d3bd9c);
                text-shadow: 0 2px 6px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.6);
                background: rgba(0, 0, 0, 0.28);
                padding: 4px 14px;
                border-radius: var(--radius, 4px);
                opacity: 0;
                pointer-events: none;
                z-index: 15;
                transition: opacity 0.2s ease;
                white-space: nowrap;
            }

            .dice-last-throw.is-visible {
                opacity: 1;
            }

            /* Drink instruction on a KUSE/SNAKE EYES — kept separate from
               .dice-sum-note so the throw's own numbers stay visible too. */
            .dice-banner-sub {
                position: fixed;
                top: calc(45% + 30px);
                left: 50%;
                transform: translate(-50%, 0) scale(0.8);
                font-size: clamp(1.1rem, 4vw, 1.6rem);
                font-weight: 700;
                color: var(--color-trim);
                text-shadow: 0 3px 10px rgba(0,0,0,0.6), 0 0 2px rgba(0,0,0,0.6);
                letter-spacing: 0.02em;
                opacity: 0;
                pointer-events: none;
                z-index: 30;
                transition: opacity 0.25s ease, transform 0.25s ease;
                white-space: nowrap;
            }

            .dice-banner-sub.is-visible {
                opacity: 1;
                transform: translate(-50%, 0) scale(1);
            }

            .dice-confetti-layer {
                position: fixed;
                inset: 0;
                overflow: hidden;
                pointer-events: none;
                z-index: 25;
            }

            .confetti-piece {
                position: fixed;
                top: 45%;
                left: 50%;
                border-radius: 2px;
                animation-name: confettiBurst;
                animation-timing-function: cubic-bezier(.15,.7,.3,1);
                animation-fill-mode: forwards;
            }

            @keyframes confettiBurst {
                0% {
                    transform: translate(-50%, -50%) translate(0, 0) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translate(-50%, -50%) translate(var(--tx), var(--ty)) rotate(var(--rot));
                    opacity: 0;
                }
            }

            @media (max-width: 480px) {
                .dice-scene { gap: 30px; }
            }
        `;
        document.head.appendChild(style);
    }
}

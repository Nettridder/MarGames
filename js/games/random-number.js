/**
 * RANDOM NUMBER GUESSER GAME
 * Guess the random number with decreasing upper bounds
 */

import { playSound } from '../sfx.js';

export function init(canvas) {
    const main = document.querySelector('.game-main');
    const container = main.querySelector('.game-container');

    canvas.style.display = 'none';

    const stage = document.createElement('div');
    stage.className = 'stage';
    stage.innerHTML = `
        <div class="panel">
            <div class="field-row">
                <span>Øvre grense:</span>
                <span class="field-row__value" id="sliderValue">10</span>
            </div>
            <input type="range" id="upperBoundSlider" class="slider" min="1" max="20" value="10">
        </div>

        <div class="stack">
            <p class="game-card__description">Gjett nummeret (1 - <span id="maxNumber">10</span>)</p>
            <div class="btn-grid" id="guessButtons"></div>
        </div>

        <div class="modal hidden" id="gamePopup">
            <div class="modal__overlay" id="popupOverlay"></div>
            <div class="modal__content panel">
                <div class="modal__guess-compare" id="guessCompare"></div>
                <p class="modal__message" id="popupMessage"></p>
                <div class="modal__actions">
                    <button class="btn btn--primary" id="nextRoundBtn">Motoddsen!</button>
                    <button class="btn btn--secondary" id="quitBtn">Slutt</button>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = '';
    container.appendChild(stage);

    const state = {
        upperBound: 10,
        randomNumber: null,
        selectedGuess: null,
    };

    const sliderInput = document.getElementById('upperBoundSlider');
    const sliderValue = document.getElementById('sliderValue');
    const maxNumberDisplay = document.getElementById('maxNumber');
    const guessButtonsContainer = document.getElementById('guessButtons');
    const gamePopup = document.getElementById('gamePopup');
    const guessCompare = document.getElementById('guessCompare');
    const popupMessage = document.getElementById('popupMessage');
    const nextRoundBtn = document.getElementById('nextRoundBtn');
    const quitBtn = document.getElementById('quitBtn');
    const popupOverlay = document.getElementById('popupOverlay');

    function initializeGame() {
        state.upperBound = parseInt(sliderInput.value);
        state.randomNumber = Math.floor(Math.random() * state.upperBound) + 1;
        state.selectedGuess = null;

        sliderValue.textContent = state.upperBound;
        maxNumberDisplay.textContent = state.upperBound;

        renderGuessButtons();
        updateSliderBackground();
    }

    function renderGuessButtons() {
        guessButtonsContainer.innerHTML = '';

        for (let i = 1; i <= state.upperBound; i++) {
            const button = document.createElement('button');
            button.className = 'btn btn--secondary btn--square btn--square-sm';
            button.textContent = i;
            button.dataset.number = i;

            button.addEventListener('click', () => {
                handleGuess(i, button);
            });

            guessButtonsContainer.appendChild(button);
        }
    }

    function handleGuess(guessedNumber, buttonElement) {
        document.querySelectorAll('#guessButtons .is-selected').forEach(btn => {
            btn.classList.remove('is-selected');
        });

        buttonElement.classList.add('is-selected');
        state.selectedGuess = guessedNumber;

        // Reveal which number the app actually picked on the grid too, so
        // the player can see both their own guess and the answer at once.
        const answerButton = guessButtonsContainer.querySelector(`[data-number="${state.randomNumber}"]`);
        if (answerButton) {
            answerButton.classList.add('is-answer');
        }

        showPopup(guessedNumber === state.randomNumber);
    }

    function showPopup(isCorrect) {
        if (isCorrect) {
            playSound('assets/win.mp3');
        }
        guessCompare.innerHTML = `
            <div class="modal__guess-compare__you">du: ${state.selectedGuess}</div>
            <div class="modal__guess-compare__app">${state.randomNumber}: app</div>
        `;
        popupMessage.textContent = isCorrect ? 'Oddsen! Du må gjøre...' : 'Du slipper! Motoddsen?';
        gamePopup.classList.remove('hidden');
    }

    function nextRound() {
        gamePopup.classList.add('hidden');

        if (state.upperBound > 1) {
            state.upperBound--;
            sliderInput.value = state.upperBound;
            initializeGame();
        } else {
            popupMessage.textContent = 'Du klarte det!';
            gamePopup.classList.remove('hidden');
            nextRoundBtn.textContent = 'Motoddsen!';
            nextRoundBtn.disabled = true;
            quitBtn.textContent = 'Ferdig!';
        }
    }

    function quitGame() {
        gamePopup.classList.add('hidden');
        state.upperBound = 10;
        sliderInput.value = 10;
        nextRoundBtn.textContent = 'Motoddsen!';
        nextRoundBtn.disabled = false;
        quitBtn.textContent = 'Slutt';
        initializeGame();
    }

    nextRoundBtn.addEventListener('click', nextRound);
    quitBtn.addEventListener('click', quitGame);
    popupOverlay.addEventListener('click', () => gamePopup.classList.add('hidden'));

    sliderInput.addEventListener('input', () => {
        updateSliderBackground();
        initializeGame();
    });

    function updateSliderBackground() {
        const value = (sliderInput.value - sliderInput.min) / (sliderInput.max - sliderInput.min) * 100;
        const root = document.documentElement;
        const trimColor = getComputedStyle(root).getPropertyValue('--color-trim').trim();
        const borderColor = getComputedStyle(root).getPropertyValue('--color-border').trim();
        sliderInput.style.background = `linear-gradient(to right, ${trimColor} 0%, ${trimColor} ${value}%, ${borderColor} ${value}%, ${borderColor} 100%)`;
    }

    initializeGame();
}

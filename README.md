# Armeriddere Games Platform

A lightweight, modular browser-based game platform where each game is a single JavaScript file.

## Features

✅ **One HTML file** - All games load through a single index.html  
✅ **One JS per game** - Each game is just a single .js file  
✅ **URL routing** - Games accessible via hash-based URLs  
✅ **No build tools** - Pure HTML/CSS/JavaScript, ES6 modules  
✅ **Responsive** - Works on mobile, tablet, and desktop  
✅ **Reusable components** - Shared header, canvas, and CSS variables  

## URL Structure

```
armeriddere.no/games/              → Main page (lists all games)
armeriddere.no/games/#/dice        → Dice game
armeriddere.no/games/#/soundboard  → Soundboard game
armeriddere.no/games/#/random-number → Random number generator
```

## File Structure

```
armeriddere-games/
├── index.html                 (entry point - router loads games)
├── css/
│   ├── global.css            (main page styles + variables)
│   └── game.css              (game page layout)
├── js/
│   ├── router.js             (handles routing and game loading)
│   └── games/
│       ├── dice.js
│       ├── soundboard.js
│       └── random-number.js
├── assets/
│   └── logo.svg
└── README.md
```

## How It Works

1. **index.html** - Single entry point, loads `router.js`
2. **router.js** - Reads URL hash, renders appropriate page
   - No game → Shows main page with game list
   - Has game → Renders header + canvas, loads game module
3. **Game JS files** - Each exports an `init(canvas)` function
   - Called when game is loaded
   - Has access to canvas and DOM
   - Can use CSS variables for styling

## Games Included

### 1. Dice Game 🎲
- Roll 1-5 customizable dice
- 4, 6, 8, 10, 12, or 20-sided options
- Physics simulation with gravity/collision
- Live statistics
- File: `js/games/dice.js`

### 2. Soundboard 🔊
- 6 programmable sound buttons
- Web Audio API (no audio files needed)
- Volume control
- Keyboard shortcuts (1-6)
- File: `js/games/soundboard.js`

### 3. Random Number Generator 🎰
- Generate random numbers in any range
- Input validation
- History tracking
- File: `js/games/random-number.js`

## Adding a New Game

### 1. Create game file
Create `js/games/my-game.js`:

```javascript
export function init(canvas) {
    const ctx = canvas.getContext('2d');
    
    // Setup responsive canvas
    function resizeCanvas() {
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Your game code here
    function gameLoop() {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw your game
        
        requestAnimationFrame(gameLoop);
    }
    
    gameLoop();
}
```

### 2. Register in router
Edit `js/router.js`, add to GAMES object:

```javascript
const GAMES = {
    dice: { /* ... */ },
    soundboard: { /* ... */ },
    'random-number': { /* ... */ },
    'my-game': {
        name: 'My Game',
        icon: '🎮',
        description: 'My awesome game',
        module: './games/my-game.js',
    },
};
```

### 3. Done!
Game is now accessible at `/#/my-game` and appears on main page.

## Using CSS Variables

All games have access to theme variables (from `css/global.css`):

```css
--color-primary: #1a73e8;
--color-primary-dark: #1557b0;
--color-bg: #f5f5f5;
--color-surface: #ffffff;
--color-text: #202124;
--color-text-secondary: #5f6368;
--color-border: #dadce0;
--spacing-xs: 0.5rem;
--spacing-sm: 1rem;
--spacing-md: 1.5rem;
--spacing-lg: 2rem;
--spacing-xl: 3rem;
--radius: 8px;
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
--transition: 200ms ease-in-out;
```

Use in your game:

```javascript
const style = document.createElement('style');
style.textContent = `
    .my-button {
        background-color: var(--color-primary);
        padding: var(--spacing-md);
        border-radius: var(--radius);
    }
`;
document.head.appendChild(style);
```

## Game Structure Rules

Each game file should:

1. **Export `init(canvas)` function** - Called when game loads
2. **Set up canvas** - Make it responsive if using canvas
3. **Add own styles** - Inject CSS if needed (use unique IDs to avoid duplication)
4. **Listen to events** - Keyboard, mouse, touch events
5. **Clean up on route** - Router will replace content when navigating away

## Local Testing

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node
npx http-server

# PHP
php -S localhost:8000
```

Then open `http://localhost:8000`

## Deployment

1. Upload entire `armeriddere-games/` folder to server
2. No build step needed
3. No environment variables
4. Access at `armeriddere.no/games/`

## Browser Support

- Modern browsers with ES6 modules support
- Canvas API
- Web Audio API (for soundboard)

## Keyboard Shortcuts

- **Soundboard**: Press 1-6 to play sounds
- **Dice**: Press Space or Enter to roll
- **Random**: Press Enter to generate

## Tips

- Keep game files focused and modular
- Reuse CSS variables for consistency
- Use meaningful class names (prefix with game name)
- Test on mobile with DevTools (F12 → Device Mode)
- Use `requestAnimationFrame` for smooth animations
- Inject styles with unique IDs to prevent duplicates

## Future Game Ideas

- Memory matching game
- Simon Says pattern game
- Pitch recognition (choir-focused)
- Rhythm trainer
- Lyric matcher
- Quick mental math game
- Trivia quiz

Each can be added as a new .js file without modifying existing code.
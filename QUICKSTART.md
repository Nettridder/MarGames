# Quick Start Guide

## Setup (30 seconds)

1. Copy all files to your project:
```
armeriddere-games/
├── index.html
├── css/
│   ├── global.css
│   └── game.css
├── js/
│   ├── router.js
│   └── games/
│       ├── dice.js
│       ├── soundboard.js
│       └── random-number.js
├── assets/
│   └── logo.svg
└── README.md
```

2. Start a local server:
```bash
python -m http.server 8000
```

3. Open browser:
```
http://localhost:8000
```

Done! ✅

## How It Works

- **index.html** → Loads router.js
- **router.js** → Reads URL, shows main page or game
- **Game .js files** → Each game is just: `export function init(canvas) { /* game code */ }`

## URLs

```
http://localhost:8000              ← Main page
http://localhost:8000/#/dice       ← Dice game
http://localhost:8000/#/soundboard ← Soundboard
http://localhost:8000/#/random-number ← Random
```

## Adding a Game (3 steps)

### Step 1: Create `js/games/my-game.js`
```javascript
export function init(canvas) {
    const ctx = canvas.getContext('2d');
    
    // Make canvas responsive
    function resizeCanvas() {
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Game loop
    function gameLoop() {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw your stuff
        
        requestAnimationFrame(gameLoop);
    }
    
    gameLoop();
}
```

### Step 2: Register in `js/router.js`
Find the `GAMES` object and add:
```javascript
'my-game': {
    name: 'My Game',
    icon: '🎮',
    description: 'Description here',
    module: './games/my-game.js',
},
```

### Step 3: Done!
Game appears on main page and is accessible at `/#/my-game`

## CSS Variables (Use These!)

Available in all games:
```javascript
--color-primary       // Blue
--color-primary-dark  // Dark blue
--color-bg           // Light gray
--color-surface      // White
--color-text         // Dark gray
--color-text-secondary // Medium gray
--color-border       // Border color
--spacing-sm         // 1rem
--spacing-md         // 1.5rem
--spacing-lg         // 2rem
--radius             // 8px
--shadow-md          // Box shadow
--transition         // 200ms ease-in-out
```

Usage:
```javascript
const style = document.createElement('style');
style.textContent = `
    .my-button {
        background-color: var(--color-primary);
        padding: var(--spacing-md);
        border-radius: var(--radius);
        transition: all var(--transition);
    }
`;
document.head.appendChild(style);
```

## Game Lifecycle

1. **User navigates** → `http://localhost:8000/#/dice`
2. **Router detects** → Hash changed to "dice"
3. **Router renders** → Header + canvas container
4. **Router imports** → `js/games/dice.js`
5. **Router calls** → `init(canvas)`
6. **Your game runs** → Game takes over canvas
7. **User goes back** → Router clears and shows main page

## Keyboard Shortcuts

Add keyboard support to your game:

```javascript
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        myGameAction();
    }
});
```

## Tips

✅ **Responsive Canvas**
```javascript
function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
```

✅ **Inject Styles Safely** (avoid duplicates)
```javascript
if (!document.getElementById('myGameStyles')) {
    const style = document.createElement('style');
    style.id = 'myGameStyles';
    style.textContent = `/* Your CSS */`;
    document.head.appendChild(style);
}
```

✅ **Use requestAnimationFrame** for smooth updates
```javascript
function gameLoop() {
    // Update and draw
    requestAnimationFrame(gameLoop);
}
gameLoop();
```

✅ **Smooth animations**
```javascript
ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
ctx.fillRect(0, 0, canvas.width, canvas.height);
// Draws semi-transparent overlay for motion blur
```

## Testing on Mobile

1. Get your computer's IP:
```bash
# macOS/Linux
ifconfig | grep "inet "

# Windows
ipconfig | findstr IPv4
```

2. On mobile, open:
```
http://YOUR_IP:8000
```

3. Test with DevTools (F12):
   - Toggle device toolbar
   - Test iPhone, iPad, Android sizes
   - Check portrait/landscape

## File Rules

✅ **Safe to modify:**
- `js/games/*.js` - Add/modify game files
- `js/router.js` - Add games to GAMES object
- `index.html` - Only to add new games

⚠️ **Shared resources** (coordinate before changing):
- `css/global.css` - Theme + variables (affects all games)
- `css/game.css` - Layout template (affects all games)

## Troubleshooting

**Game not loading?**
- Check browser console (F12)
- Verify import path is correct
- Make sure `export function init(canvas) {}` exists

**Canvas not showing?**
- Make sure you're using the `canvas` parameter passed to `init()`
- Set `canvas.width` and `canvas.height` in `resizeCanvas()`

**Styles not applying?**
- Use unique IDs to prevent CSS conflicts
- Check that CSS is injected before using selectors
- Verify CSS variable names are correct

**URL routing not working?**
- Make sure you're using hash URLs: `/#/game-name`
- Check that game name in URL matches name in `GAMES` object

## Deployment

When ready to go live:

1. Upload entire folder to `armeriddere.no/games/`
2. That's it! No build step needed.

Games will be at:
- `armeriddere.no/games/` - Main page
- `armeriddere.no/games/#/dice` - Dice game
- etc.

## Next Steps

1. ✅ Run local server
2. ✅ Test existing games
3. ✅ Create your own game
4. ✅ Deploy to server

Happy gaming! 🎮
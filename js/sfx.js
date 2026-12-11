const audioCache = new Map();

export function playSound(path) {
    let audio = audioCache.get(path);
    
    if (!audio) {
        audio = new Audio(path);
        audioCache.set(path, audio);
    }
    
    // Reset and play
    audio.currentTime = 0;
    audio.play().catch(() => {});
}
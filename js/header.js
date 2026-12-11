/**
 * Shared shrinking-header behavior for both the main page and game pages.
 * The header is ALWAYS `position: fixed` (set in CSS) — it never sits in
 * normal document flow, so it can't scroll away or get clipped. This just
 * toggles an `is-compact` class once the page scrolls, which CSS uses to
 * shrink the header's padding/logo/title size. Two thresholds (rather
 * than one) avoid flicker if the scroll position sits right at the edge.
 */
export function initShrinkingHeader(headerEl, scrollTarget = window) {
    const COMPACT_AT = 40;
    const LARGE_AT = 10;

    function getScrollTop() {
        return scrollTarget === window
            ? (window.scrollY || document.documentElement.scrollTop)
            : scrollTarget.scrollTop;
    }

    function update() {
        const top = getScrollTop();
        if (top > COMPACT_AT) {
            headerEl.classList.add('is-compact');
        } else if (top < LARGE_AT) {
            headerEl.classList.remove('is-compact');
        }
    }

    scrollTarget.addEventListener('scroll', update, { passive: true });
    update();
}

/**
 * The small "patch" that hangs off the header's left edge and tracks it
 * as it shrinks/grows — used for both the main page's "Hjem" link and a
 * game page's "Tilbake" link. One shared element/CSS mechanism instead
 * of two separate hardcoded copies, so both automatically follow
 * whichever header (.header or .game-header) precedes them (the CSS
 * picks the right height variables for either case).
 */
export function createHeaderSubheader({ href, label }) {
    const subheader = document.createElement('div');
    subheader.className = 'game-subheader';
    subheader.innerHTML = `
        <a href="${href}" class="game-subheader__back" aria-label="${label}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            ${label}
        </a>
    `;
    return subheader;
}

/**
 * particles.js — Floating Hearts, Petals & Sparkles
 *
 * Spawns decorative particles that float upward across the full viewport.
 * Each particle gets a random symbol, size, colour, speed, and start delay
 * so the effect feels organic and layered rather than mechanical.
 *
 * ★ CUSTOMIZE:
 *   - SYMBOLS array   → change which characters float
 *   - COLORS array    → change the colour palette
 *   - COUNT           → more or fewer particles on screen
 *   - duration range  → (MIN_DUR … MAX_DUR) controls how fast they rise
 */

(function () {
    // ── Configuration ─────────────────────────────────────────────
    const SYMBOLS = ['♥', '✦', '❀', '✧', '♡', '❁', '✿', '⁂', '❣', '✽'];
    const COLORS = ['#e8a8bd', '#c9a96e', '#d5c5e8', '#f2d0d9', '#e2c98a', '#d98faa', '#c4b8d8'];
    const COUNT = 32;       // total particles alive at once
    const MIN_SIZE = 9;        // smallest font-size (px)
    const MAX_SIZE = 24;       // largest font-size (px)
    const MIN_DUR = 14;       // shortest rise duration (seconds)
    const MAX_DUR = 32;       // longest rise duration (seconds)
    // ──────────────────────────────────────────────────────────────

    const container = document.getElementById('particles-container');
    if (!container) return; // safety check

    /**
     * Creates a single <div> particle, randomises all its properties,
     * appends it to the container, and lets CSS animation do the rest.
     */
    function createParticle() {
        const el = document.createElement('div');
        el.className = 'particle';

        // Random symbol from the palette
        el.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];

        // Random size
        const size = MIN_SIZE + Math.random() * (MAX_SIZE - MIN_SIZE);
        el.style.fontSize = size + 'px';

        // Random colour
        el.style.color = COLORS[Math.floor(Math.random() * COLORS.length)];

        // Random horizontal starting position (0–100 vw)
        el.style.left = (Math.random() * 100) + 'vw';

        // Random duration (controls rise speed)
        const dur = MIN_DUR + Math.random() * (MAX_DUR - MIN_DUR);
        el.style.animationDuration = dur + 's';

        // Negative delay so particles are already mid-flight on page load
        // (avoids the awkward "all start at once" moment)
        el.style.animationDelay = (-Math.random() * dur) + 's';

        container.appendChild(el);
    }

    // Spawn all particles once the DOM is ready
    for (let i = 0; i < COUNT; i++) {
        createParticle();
    }
})();
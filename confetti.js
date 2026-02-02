/**
 * confetti.js — Canvas-Based Confetti & Hearts Burst
 *
 * Renders an animated confetti shower on a <canvas> element when
 * the proposal is accepted. Uses simple physics (gravity, drag)
 * so the pieces fall naturally.
 *
 * Exported globals (called from main.js):
 *   startConfetti()  — begins the confetti rain + heart burst
 *   stopConfetti()   — clears canvas and stops the loop
 *
 * ★ CUSTOMIZE:
 *   - COLORS array        → confetti colours
 *   - BURST_COUNT         → how many pieces launch at once
 *   - HEARTS_COUNT        → how many big hearts explode outward
 */

(function () {
    // ── Configuration ─────────────────────────────────────────────
    const COLORS = [
        '#c9a96e', '#e8a8bd', '#d5c5e8', '#f2d0d9',
        '#e2c98a', '#d98faa', '#fff', '#c4b8d8', '#f0dce4'
    ];
    const BURST_COUNT = 180;   // confetti pieces in initial burst
    const HEARTS_COUNT = 24;    // large heart emojis that explode outward
    // ──────────────────────────────────────────────────────────────

    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;

    let pieces = [];   // active confetti pieces
    let hearts = [];   // active heart burst emojis
    let loopId = null; // requestAnimationFrame ID

    // ── Resize canvas to match viewport ──────────────────────────
    function resize() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // ── Helper: random number in [min, max] ──────────────────────
    function rand(min, max) { return min + Math.random() * (max - min); }

    // ── Helper: random colour from palette ───────────────────────
    function randColor() { return COLORS[Math.floor(Math.random() * COLORS.length)]; }

    // ──────────────────────────────────────────────────────────────
    // CONFETTI PIECE — simple rectangle or circle with physics
    // ──────────────────────────────────────────────────────────────
    function createPiece() {
        return {
            x: rand(0, canvas.width),
            y: rand(-canvas.height * 0.35, 0),   // start above viewport
            vx: rand(-4, 4),                       // horizontal velocity
            vy: rand(1.5, 4.5),                    // initial downward velocity
            size: rand(4, 9),                        // radius / half-width
            color: randColor(),
            rot: rand(0, Math.PI * 2),             // current rotation (rad)
            rotV: rand(-0.18, 0.18),                // rotation velocity
            shape: Math.random() < 0.55 ? 'rect' : 'circle'
        };
    }

    // ──────────────────────────────────────────────────────────────
    // HEART BURST PIECE — big ♥ that explodes from centre
    // ──────────────────────────────────────────────────────────────
    function createHeart() {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(180, 420);                // px / sec
        return {
            x: canvas.width / 2,
            y: canvas.height / 2,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,      // slight upward bias
            size: rand(18, 42),                       // font-size px
            life: 1,                                  // 1 → 0 (fades out)
            decay: rand(0.45, 0.9)                     // seconds to live
        };
    }

    // ──────────────────────────────────────────────────────────────
    // DRAW helpers
    // ──────────────────────────────────────────────────────────────
    function drawRect(p) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size, -p.size * 0.6, p.size * 2, p.size * 1.2);
        ctx.restore();
    }

    function drawCircle(p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
    }

    function drawHeart(h) {
        ctx.save();
        ctx.globalAlpha = h.life;
        ctx.font = h.size + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', h.x, h.y);
        ctx.restore();
    }

    // ──────────────────────────────────────────────────────────────
    // ANIMATION LOOP
    // ──────────────────────────────────────────────────────────────
    let lastTime = 0;

    function loop(timestamp) {
        const dt = Math.min((timestamp - lastTime) / 1000, 0.05); // delta in seconds, capped
        lastTime = timestamp;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // ── Update & draw confetti ──
        for (let i = pieces.length - 1; i >= 0; i--) {
            const p = pieces[i];

            p.vy += 0.06;          // gravity
            p.vx *= 0.998;         // very gentle air drag
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.rotV;

            // Remove if it has fallen well below the viewport
            if (p.y > canvas.height + 40) {
                pieces.splice(i, 1);
                continue;
            }

            p.shape === 'rect' ? drawRect(p) : drawCircle(p);
        }

        // Continuously spawn a few new pieces so the rain keeps going
        if (pieces.length < BURST_COUNT) {
            for (let i = 0; i < 3; i++) pieces.push(createPiece());
        }

        // ── Update & draw hearts ──
        for (let i = hearts.length - 1; i >= 0; i--) {
            const h = hearts[i];

            h.life -= dt / h.decay;
            if (h.life <= 0) { hearts.splice(i, 1); continue; }

            h.vy += 18 * dt;   // gentle gravity
            h.x += h.vx * dt;
            h.y += h.vy * dt;

            drawHeart(h);
        }

        loopId = requestAnimationFrame(loop);
    }

    // ──────────────────────────────────────────────────────────────
    // PUBLIC API
    // ──────────────────────────────────────────────────────────────

    /**
     * Starts the confetti shower and heart burst.
     * Safe to call multiple times — resets state each time.
     */
    window.startConfetti = function () {
        if (!ctx) return;
        stopConfetti();                           // clean slate

        // Initial burst of confetti
        for (let i = 0; i < BURST_COUNT; i++) pieces.push(createPiece());

        // Heart explosion from centre
        for (let i = 0; i < HEARTS_COUNT; i++) hearts.push(createHeart());

        lastTime = performance.now();
        loopId = requestAnimationFrame(loop);
    };

    /**
     * Stops the animation and clears the canvas.
     */
    window.stopConfetti = function () {
        if (loopId) { cancelAnimationFrame(loopId); loopId = null; }
        pieces = [];
        hearts = [];
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

})();
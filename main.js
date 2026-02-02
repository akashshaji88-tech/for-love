/**
 * main.js — Core Interaction Logic
 *
 * Responsibilities:
 *   1. Music toggle (play / pause background audio)
 *   2. Scroll-reveal via IntersectionObserver
 *   3. Special scale-in animation for the proposal question
 *   4. Button ripple effect on click
 *   5. Acceptance flow: show overlay → start confetti → close
 *
 * ★ CUSTOMIZE:
 *   - The acceptance overlay text is in index.html (look for #acceptance-overlay)
 *   - To change the proposal question animation timing, adjust
 *     the CSS transition on .proposal__question in styles.css
 */

(function () {

    // ================================================================
    // 1. MUSIC TOGGLE
    // ================================================================
    (function initMusic() {
        const btn = document.getElementById('music-btn');
        const icon = document.getElementById('music-icon');
        const audio = document.getElementById('bg-music');
        if (!btn || !audio) return;

        let playing = false;

        btn.addEventListener('click', function () {
            if (playing) {
                audio.pause();
                icon.textContent = '♪';   // "play" icon
            } else {
                // .play() returns a Promise; catch errors from autoplay policy
                audio.play().catch(function () { });
                icon.textContent = '♫';   // "playing" icon
            }
            playing = !playing;
        });
    })();

    // ================================================================
    // 2. SCROLL REVEAL — IntersectionObserver
    //    Any element with class "reveal" fades + slides in when it
    //    enters the viewport.  Timeline items also get a staggered
    //    delay based on their sibling index.
    // ================================================================
    (function initReveal() {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;

                const el = entry.target;
                el.classList.add('visible');

                // Stagger timeline items so they cascade in one after another
                if (el.classList.contains('timeline-item')) {
                    const siblings = el.parentElement.children;
                    const idx = Array.prototype.indexOf.call(siblings, el);
                    el.style.transitionDelay = (idx * 0.14) + 's';
                }

                // Once revealed, no need to keep observing
                observer.unobserve(el);
            });
        }, {
            threshold: 0.18,          // trigger when 18% of element is visible
            rootMargin: '0px 0px -40px 0px'  // slight bottom offset
        });

        // Observe every element that wants to be revealed
        document.querySelectorAll('.reveal, .timeline-item').forEach(function (el) {
            observer.observe(el);
        });
    })();

    // ================================================================
    // 3. PROPOSAL QUESTION — special scale + glow entrance
    //    Uses its own observer so it can trigger the unique CSS
    //    animation that is separate from the generic .reveal.
    // ================================================================
    (function initProposalQuestion() {
        const question = document.getElementById('proposal-question');
        if (!question) return;

        const obs = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                // Small delay so the lead-in text settles first
                setTimeout(function () {
                    question.classList.add('visible');
                }, 300);
                obs.unobserve(question);
            }
        }, { threshold: 0.35 });

        obs.observe(question);
    })();

    // ================================================================
    // 4. BUTTON RIPPLE EFFECT
    //    Injects a <span> at the click coordinates that animates
    //    outward and fades — gives tactile feedback.
    // ================================================================
    (function initRipple() {
        document.querySelectorAll('.btn').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                const ripple = document.createElement('span');
                ripple.className = 'btn__ripple';

                const rect = btn.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);

                ripple.style.width = size + 'px';
                ripple.style.height = size + 'px';
                ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
                ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';

                btn.appendChild(ripple);

                // Remove the ripple span after the animation completes
                setTimeout(function () { ripple.remove(); }, 700);
            });
        });
    })();

    // ================================================================
    // 5. ACCEPTANCE FLOW
    //    onAccept()         — called by the Yes / Forever buttons
    //    closeAcceptance()  — called by the ✕ close button
    //    Both are attached to window so the HTML onclick attributes
    //    can reach them.
    // ================================================================

    /**
     * Shows the acceptance overlay and fires confetti + hearts.
     * @param {Event} e — the click event (used only to prevent default)
     */
    window.onAccept = function (e) {
        if (e) e.preventDefault();

        // Reveal the overlay
        const overlay = document.getElementById('acceptance-overlay');
        if (overlay) overlay.classList.add('active');

        // Fire confetti (defined in confetti.js)
        if (typeof window.startConfetti === 'function') {
            window.startConfetti();
        }
    };

    /**
     * Hides the acceptance overlay and stops confetti.
     */
    window.closeAcceptance = function () {
        const overlay = document.getElementById('acceptance-overlay');
        if (overlay) overlay.classList.remove('active');

        if (typeof window.stopConfetti === 'function') {
            window.stopConfetti();
        }
    };

    // Also close the overlay if the user clicks the dark backdrop
    // (anywhere outside the card)
    document.addEventListener('click', function (e) {
        const overlay = document.getElementById('acceptance-overlay');
        if (overlay && overlay.classList.contains('active') && e.target === overlay) {
            window.closeAcceptance();
        }
    });

})();

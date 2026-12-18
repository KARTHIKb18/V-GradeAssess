// Loading page presentation: streaks, a liquid orb that fills with progress, and a materialising result card.
(() => {
    'use strict';

    const reduced = Motion.prefersReduced();
    const EASE = 'cubic-bezier(.16, 1, .3, 1)';

    Motion.streaks(document.querySelector('.scene-streaks'), { density: 0.5, speed: 0.75, accentRate: 0.1 });

    // The page logic updates aria-valuenow; mirror it in the orb's liquid level and number.
    const bar = document.querySelector('.progress[role="progressbar"]');
    const value = document.querySelector('[data-ui="progress-value"]');
    const liquid = document.querySelector('[data-ui="liquid"]');
    if (bar && value && liquid) {
        new MutationObserver(() => {
            const pct = Number(bar.getAttribute('aria-valuenow')) || 0;
            value.textContent = `${pct}%`;
            liquid.style.setProperty('--level', pct);
        }).observe(bar, { attributes: true, attributeFilter: ['aria-valuenow'] });
    }

    const done = document.getElementById('done-state');
    if (done) {
        new MutationObserver(() => {
            if (done.hidden || reduced) return;
            done.animate(
                [
                    { opacity: 0, transform: 'translateY(16px) scale(.94)', filter: 'blur(10px)' },
                    { opacity: 1, transform: 'none', filter: 'blur(0)' }
                ],
                { duration: 700, easing: EASE }
            );
            const icon = done.querySelector('.done-icon');
            if (icon) {
                icon.animate(
                    [{ transform: 'scale(.4) rotate(-12deg)' }, { transform: 'scale(1.12) rotate(4deg)', offset: 0.6 }, { transform: 'none' }],
                    { duration: 760, delay: 140, easing: EASE, fill: 'backwards' }
                );
            }
        }).observe(done, { attributes: true, attributeFilter: ['hidden'] });
    }
})();

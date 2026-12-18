// Loading page presentation: streaks, a liquid orb that fills with progress, and a materialising result card.
(() => {
    'use strict';

    const reduced = Motion.prefersReduced();
    const EASE = 'cubic-bezier(.16, 1, .3, 1)';

    const bar = document.querySelector('.progress[role="progressbar"]');
    const value = document.querySelector('[data-ui="progress-value"]');
    if (bar && value) {
        new MutationObserver(() => {
            const pct = Number(bar.getAttribute('aria-valuenow')) || 0;
            value.textContent = `${pct}%`;
        }).observe(bar, { attributes: true, attributeFilter: ['aria-valuenow'] });
    }

    const done = document.getElementById('done-state');
    if (done) {
        new MutationObserver(() => {
            if (done.hidden || reduced) return;
            done.animate(
                [
                    { opacity: 0 },
                    { opacity: 1 }
                ],
                { duration: 180, easing: EASE }
            );
        }).observe(done, { attributes: true, attributeFilter: ['hidden'] });
    }
})();

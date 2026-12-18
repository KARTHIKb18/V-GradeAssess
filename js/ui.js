// Shared page UI: page curtains, entrance motion, busy buttons, message feedback, password reveal.
const VGA = (() => {
    'use strict';

    const root = document.documentElement;
    const curtain = document.querySelector('.curtain');
    const line = document.querySelector('.curtain-line');
    const EASE_IN_OUT = 'cubic-bezier(.77, 0, .175, 1)';
    const EASE_ARRIVE = 'cubic-bezier(.16, 1, .3, 1)';
    const revealCallbacks = [];
    let revealed = false;
    let leaving = false;

    const live = document.createElement('div');
    live.className = 'sr-only';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    document.body.append(live);

    function announce(text) {
        live.textContent = '';
        setTimeout(() => { live.textContent = text; }, 60);
    }

    function onReveal(callback) {
        if (revealed) {
            queueMicrotask(callback);
        } else {
            revealCallbacks.push(callback);
        }
    }

    function enterItems() {
        const items = [...document.querySelectorAll('[data-enter]:not(.entered)')];
        items.forEach((el, i) => {
            if (!Motion.prefersReduced() && el.animate) {
                el.animate(
                    [
                        { opacity: 0, transform: 'translateY(14px) scale(.985)', filter: 'blur(8px)' },
                        { opacity: 1, transform: 'none', filter: 'blur(0)' }
                    ],
                    { duration: 620, delay: 60 + Math.min(i, 10) * 60, easing: EASE_ARRIVE, fill: 'backwards' }
                );
            }
            el.classList.add('entered');
        });
    }

    function fireReveal() {
        if (revealed) return;
        revealed = true;
        enterItems();
        for (const callback of revealCallbacks.splice(0)) callback();
    }

    function fontsReady(cap) {
        const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        return Promise.race([ready, Motion.sleep(cap)]);
    }

    function clearCurtain() {
        for (const el of [curtain, line]) {
            if (el) {
                el.getAnimations().forEach(animation => animation.cancel());
                el.style.visibility = '';
            }
        }
    }

    async function reveal() {
        if (!curtain || !root.classList.contains('is-entering')) {
            root.classList.remove('is-entering');
            fireReveal();
            return;
        }
        await fontsReady(600);
        if (Motion.prefersReduced()) {
            fireReveal();
            await curtain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })
                .finished.catch(() => {});
        } else {
            const timing = { duration: 560, easing: EASE_IN_OUT, fill: 'forwards' };
            if (line) {
                line.style.visibility = 'visible';
                line.animate([{ transform: 'translateX(100vw)' }, { transform: 'translateX(0)' }], timing);
            }
            const wipe = curtain.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], timing);
            setTimeout(fireReveal, 80);
            await wipe.finished.catch(() => {});
        }
        root.classList.remove('is-entering');
        clearCurtain();
    }

    function leave(url, { replace = false } = {}) {
        if (leaving) return;
        leaving = true;
        const go = () => (replace ? location.replace(url) : location.assign(url));
        if (!curtain) {
            go();
            return;
        }
        clearCurtain();
        root.classList.add('is-leaving');
        const fallback = setTimeout(go, 900);
        let cover;
        if (Motion.prefersReduced()) {
            cover = curtain.animate(
                [{ opacity: 0, clipPath: 'inset(0)' }, { opacity: 1, clipPath: 'inset(0)' }],
                { duration: 160, easing: 'ease-out', fill: 'forwards' }
            );
        } else {
            const timing = { duration: 420, easing: EASE_IN_OUT, fill: 'forwards' };
            cover = curtain.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], timing);
            if (line) line.animate([{ transform: 'translateX(100vw)' }, { transform: 'translateX(0)' }], timing);
        }
        cover.finished.then(() => {
            clearTimeout(fallback);
            go();
        }).catch(go);
    }

    // Same-site page links play the curtain before navigating.
    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href]');
        if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
        const url = new URL(link.href, location.href);
        if (url.protocol !== location.protocol || url.host !== location.host || !/\.html?$/i.test(url.pathname)) return;
        if (url.pathname === location.pathname && url.hash) return;
        event.preventDefault();
        leave(url.href);
    });

    // Busy state for submit buttons; page logic stays in charge of the actual submit.
    function setBusy(button, busy) {
        clearTimeout(button._busyTimer);
        if (busy) {
            button.setAttribute('aria-busy', 'true');
            button._busyTimer = setTimeout(() => setBusy(button, false), 10000);
        } else {
            button.removeAttribute('aria-busy');
        }
    }

    for (const button of document.querySelectorAll('[data-busy-label]')) {
        const busy = document.createElement('span');
        busy.className = 'btn-busy';
        busy.setAttribute('aria-hidden', 'true');
        const spinner = document.createElement('span');
        spinner.className = 'spinner';
        busy.append(spinner, document.createTextNode(button.dataset.busyLabel));
        button.append(busy);
    }

    document.addEventListener('submit', event => {
        const button = event.target.querySelector('[type="submit"][data-busy-label]');
        if (!button) return;
        setBusy(button, true);
        announce(button.dataset.busyLabel);
    }, true);

    function animateMessage(message) {
        if (Motion.prefersReduced() || !message.animate) return;
        message.animate(
            [{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }],
            { duration: 360, easing: EASE_ARRIVE }
        );
    }

    // Messages are written by page logic; watch them to end busy states and give feedback.
    for (const message of document.querySelectorAll('.form-message[role="alert"]')) {
        new MutationObserver(() => {
            document.querySelectorAll('[data-busy-label][aria-busy="true"]').forEach(button => setBusy(button, false));
            if (!message.textContent.trim()) return;
            animateMessage(message);
            if (message.classList.contains('error')) {
                Motion.shake(message.closest('[data-shake]') || message);
            }
        }).observe(message, { childList: true, characterData: true, subtree: true });
        if (message.textContent.trim()) {
            onReveal(() => setTimeout(() => animateMessage(message), 240));
        }
    }

    document.addEventListener('click', event => {
        const button = event.target.closest('.reveal[aria-controls]');
        if (!button) return;
        const input = document.getElementById(button.getAttribute('aria-controls'));
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(show));
    });

    // Glass surfaces catch a specular light that follows the pointer.
    document.addEventListener('pointermove', event => {
        const glass = event.target instanceof Element ? event.target.closest('.glass, .glass-lite') : null;
        if (!glass) return;
        const rect = glass.getBoundingClientRect();
        glass.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        glass.style.setProperty('--my', `${event.clientY - rect.top}px`);
    }, { passive: true });

    // Segmented thumbs stretch like liquid while they travel to the new option.
    document.addEventListener('change', event => {
        const group = event.target instanceof Element ? event.target.closest('.segmented') : null;
        if (!group || Motion.prefersReduced() || !group.animate) return;
        group.animate(
            { scale: ['1 1', '1.24 .82', '.95 1.05', '1 1'] },
            { duration: 620, easing: EASE_ARRIVE, pseudoElement: '::before' }
        );
    });

    // Back/forward cache restores the page as it was left; undo the exit state.
    window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        leaving = false;
        root.classList.remove('is-leaving', 'is-entering');
        clearCurtain();
        document.querySelectorAll('[aria-busy="true"]').forEach(button => setBusy(button, false));
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', reveal, { once: true });
    } else {
        reveal();
    }

    return { leave, onReveal, announce, setBusy };
})();

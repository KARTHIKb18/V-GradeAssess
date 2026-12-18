// Runs in <head> before first paint: applies the theme and motion flags, then wires theme toggles.
(() => {
    'use strict';

    const KEY = 'vga_theme';
    const root = document.documentElement;
    const systemDark = matchMedia('(prefers-color-scheme: dark)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

    function stored() {
        try {
            const value = localStorage.getItem(KEY);
            return value === 'light' || value === 'dark' ? value : null;
        } catch {
            return null;
        }
    }

    function syncToggles() {
        for (const toggle of document.querySelectorAll('[data-theme-toggle]')) {
            toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
        }
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.content = root.dataset.theme === 'dark' ? '#07090D' : '#F2F4F7';
        }
    }

    function apply(theme) {
        root.dataset.theme = theme;
        syncToggles();
    }

    apply(stored() || (systemDark.matches ? 'dark' : 'light'));
    root.classList.add('js');
    if (!reducedMotion.matches) {
        root.classList.add('motion-ok');
    }
    if (!root.hasAttribute('data-no-enter')) {
        root.classList.add('is-entering');
    }

    systemDark.addEventListener('change', event => {
        if (!stored()) {
            apply(event.matches ? 'dark' : 'light');
        }
    });

    function toggle(button) {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try {
            localStorage.setItem(KEY, next);
        } catch {
            // Storage can be unavailable (private mode); the switch still applies for this page.
        }
        if (!document.startViewTransition || reducedMotion.matches || !button) {
            apply(next);
            return;
        }
        const rect = button.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const transition = document.startViewTransition(() => apply(next));
        transition.ready.then(() => {
            root.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                { duration: 620, easing: 'cubic-bezier(.16, 1, .3, 1)', pseudoElement: '::view-transition-new(root)' }
            );
        }).catch(() => {});
    }

    document.addEventListener('click', event => {
        const button = event.target.closest('[data-theme-toggle]');
        if (button) {
            toggle(button);
        }
    });
    document.addEventListener('DOMContentLoaded', syncToggles);

    window.VGATheme = { toggle, apply };
})();

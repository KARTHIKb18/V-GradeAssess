// Splash: scan-line reveal, spring-landed logo, sector lights tied to real start-up work, then routes on.
(() => {
    'use strict';

    const reduced = Motion.prefersReduced();
    const splash = document.querySelector('.splash');
    const core = splash.querySelector('.splash-core');
    const scan = splash.querySelector('.splash-scan');
    const lens = splash.querySelector('.splash-lens');
    const halo = splash.querySelector('.splash-halo');
    const sheen = lens.querySelector('.lens-sheen');
    const word = splash.querySelector('.splash-word');
    const clock = splash.querySelector('[data-clock]');
    const state = splash.querySelector('[data-state]');
    const status = splash.querySelector('[data-status]');
    const sectors = [...splash.querySelectorAll('.splash-sectors li')];
    const EASE_ARRIVE = 'cubic-bezier(.16, 1, .3, 1)';
    const start = performance.now();
    let target = 'log.html';
    let finished = false;
    let clockFrame = 0;

    const field = Motion.streaks(splash.querySelector('.streaks'), { density: 1.15, speed: 3, accentRate: 0.1 });

    const floats = [...splash.querySelectorAll('.float')].map((el, i) => ({
        el,
        card: el.querySelector('.float-card'),
        roll: el.querySelector('[data-roll]'),
        depth: Number(el.dataset.depth) || 0.6,
        phase: i * 1.9,
        amp: 5 + (i % 3) * 2.5,
        speed: 0.8 + (i % 4) * 0.17,
        scale: 1,
        shown: false
    }));
    const floatClock = splash.querySelector('[data-float-clock]');
    const floatClockBase = (18 * 60 + 42.6) * 1000;
    let pointerX = 0;
    let pointerY = 0;
    let driftX = 0;
    let driftY = 0;
    let floatFrame = 0;
    let floatLast = 0;

    function showFloat(f) {
        if (f.shown) return;
        f.shown = true;
        f.el.classList.add('is-on');
        if (reduced) return;
        f.scale = 0.6;
        Motion.spring({ from: 0.6, to: 1, damping: 0.58, response: 0.6, restDelta: 0.0005, onUpdate: v => { f.scale = v; } });
        if (f.roll) setTimeout(() => Motion.odometer(f.roll, { stagger: 50, response: 0.7 }), 120);
    }

    function formatTenths(ms) {
        const tenths = Math.floor(ms / 100);
        const seconds = Math.floor(tenths / 10);
        return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}.${tenths % 10}`;
    }

    // Each chip bobs on its own slow sine and drifts against the pointer by its depth.
    function floatLoop(now) {
        const dt = floatLast ? Math.min(0.05, (now - floatLast) / 1000) : 1 / 60;
        floatLast = now;
        const t = (now - start) / 1000;
        const k = 1 - Math.exp(-dt / 0.35);
        driftX += (pointerX - driftX) * k;
        driftY += (pointerY - driftY) * k;
        for (const f of floats) {
            const x = Math.cos(t * f.speed * 0.63 + f.phase) * f.amp * 0.6 - driftX * 44 * f.depth;
            const y = Math.sin(t * f.speed + f.phase) * f.amp - driftY * 32 * f.depth;
            const r = Math.sin(t * f.speed * 0.5 + f.phase) * 1.8;
            f.card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg) scale(${f.scale.toFixed(3)})`;
        }
        if (floatClock && !finished) floatClock.textContent = formatTenths(floatClockBase + (now - start));
        floatFrame = requestAnimationFrame(floatLoop);
    }

    window.addEventListener('pointermove', event => {
        pointerX = event.clientX / innerWidth - 0.5;
        pointerY = event.clientY / innerHeight - 0.5;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
        if (reduced) return;
        if (document.hidden) {
            cancelAnimationFrame(floatFrame);
            floatFrame = 0;
        } else if (!floatFrame) {
            floatLast = 0;
            floatFrame = requestAnimationFrame(floatLoop);
        }
    });

    function formatClock(ms) {
        const seconds = Math.floor(ms / 1000);
        const hundredths = Math.floor((ms % 1000) / 10);
        return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
    }

    function runClock() {
        clock.textContent = formatClock(performance.now() - start);
        clockFrame = requestAnimationFrame(runClock);
    }

    function landLogo() {
        Motion.spring({ from: 0.86, to: 1, damping: 0.55, response: 0.55, restDelta: 0.0005, onUpdate: v => { lens.style.scale = v; } });
        sheen.animate(
            [{ transform: 'translateX(-80%)', opacity: 1 }, { transform: 'translateX(80%)', opacity: 1 }],
            { duration: 1100, delay: 220, easing: 'cubic-bezier(.65, 0, .35, 1)' }
        ).finished.then(() => Motion.tilt(halo, { max: 12 })).catch(() => {});
    }

    function brakeWord() {
        word.animate(
            [
                { fontStretch: '125%', letterSpacing: '.12em', opacity: 0.2 },
                { fontStretch: '100%', letterSpacing: '-.035em', opacity: 1 }
            ],
            { duration: 1000, easing: EASE_ARRIVE }
        );
    }

    // A vertical scan line sweeps across and exposes the brand block as it passes.
    function scanReveal() {
        if (reduced) return Promise.resolve();
        return new Promise(resolve => {
            const duration = 900;
            const width = 140;
            const t0 = performance.now();
            const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
            let landed = false;
            let braked = false;

            function frame(now) {
                const t = Math.min(1, (now - t0) / duration);
                const edge = -40 + (innerWidth + 80) * ease(t);
                scan.style.transform = `translateX(${edge - width}px)`;
                const box = core.getBoundingClientRect();
                const hidden = Math.max(0, Math.min(box.width + 60, box.right - edge));
                core.style.clipPath = `inset(-60px ${hidden}px -60px -60px)`;

                const lensBox = lens.getBoundingClientRect();
                if (!landed && edge > lensBox.left + lensBox.width * 0.35) {
                    landed = true;
                    landLogo();
                }
                if (!braked && edge > box.left) {
                    braked = true;
                    brakeWord();
                }
                for (const f of floats) {
                    if (f.shown) continue;
                    const chip = f.el.getBoundingClientRect();
                    if (edge > chip.left + chip.width / 2) showFloat(f);
                }
                if (t < 1 && !finished) {
                    requestAnimationFrame(frame);
                } else {
                    core.style.clipPath = 'none';
                    scan.style.opacity = '0';
                    floats.forEach(showFloat);
                    resolve();
                }
            }
            requestAnimationFrame(frame);
        });
    }

    function prefetch(url) {
        // Browsers refuse prefetch for file:// pages and log an error, so only warm up over http(s).
        if (location.protocol === 'file:') return Promise.resolve();
        return new Promise(resolve => {
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = url;
            link.onload = resolve;
            link.onerror = resolve;
            document.head.append(link);
            setTimeout(resolve, 700);
        });
    }

    const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), Motion.sleep(1500)]);
    const sessionChecked = Promise.resolve().then(() => {
        try {
            target = Auth.getCurrentUser() ? 'dashboard.html' : 'log.html';
        } catch {
            target = 'log.html';
        }
    });
    const nextPageWarm = sessionChecked.then(() => prefetch(target));
    const tasks = [fontsReady, sessionChecked, nextPageWarm];
    // The splash holds for at least ~3s; each sector also waits for its real task.
    const minimumAt = [1000, 1900, 2700];

    async function runSectors() {
        for (let i = 0; i < sectors.length; i++) {
            if (finished) return;
            sectors[i].classList.add('active');
            await Promise.all([tasks[i], Motion.sleep(Math.max(0, start + minimumAt[i] - performance.now()))]);
            sectors[i].classList.add('done');
        }
    }

    async function finish() {
        if (finished) return;
        finished = true;
        await sessionChecked;
        sectors.forEach(li => li.classList.add('active', 'done'));
        cancelAnimationFrame(clockFrame);
        splash.classList.add('is-ready');
        state.textContent = 'Ready';
        status.textContent = 'Ready';
        if (field) field.setSpeed(0.08, 0.35);
        await Motion.sleep(450);
        VGA.leave(target, { replace: true });
    }

    setTimeout(finish, 6000);

    if (reduced) {
        floats.forEach(showFloat);
    } else {
        runClock();
        floatFrame = requestAnimationFrame(floatLoop);
    }
    (async () => {
        const revealed = scanReveal().then(() => field && field.setSpeed(1, 0.9));
        await Promise.all([revealed, runSectors()]);
        finish();
    })();
})();

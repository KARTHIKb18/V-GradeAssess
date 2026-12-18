// Shared motion engine: springs, FLIP re-ordering, odometer digits, damped shake, speed streaks, pointer tilt.
const Motion = (() => {
    'use strict';

    const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const prefersReduced = () => reduceQuery.matches;
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    // Apple-style spring: damping ratio (1 = no overshoot) and response in seconds, unit mass.
    function spring({ from = 0, to = 1, velocity = 0, damping = 1, response = 0.4, restDelta = 0.001, onUpdate, onComplete }) {
        const stiffness = (2 * Math.PI / response) ** 2;
        const friction = 4 * Math.PI * damping / response;
        const range = Math.abs(to - from) || 1;
        let value = from;
        let speed = velocity;
        let last = 0;
        let frame = 0;
        let done = false;

        function tick(now) {
            let dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
            last = now;
            while (dt > 0) {
                const h = Math.min(dt, 1 / 240);
                speed += (-stiffness * (value - to) - friction * speed) * h;
                value += speed * h;
                dt -= h;
            }
            if (Math.abs(to - value) <= restDelta * range && Math.abs(speed) <= restDelta * range * 10) {
                done = true;
                onUpdate(to);
                if (onComplete) onComplete();
                return;
            }
            onUpdate(value);
            frame = requestAnimationFrame(tick);
        }

        frame = requestAnimationFrame(tick);
        return {
            stop() {
                cancelAnimationFrame(frame);
                done = true;
            },
            get value() { return value; },
            get done() { return done; }
        };
    }

    const springTo = options => new Promise(resolve => spring({ ...options, onComplete: resolve }));

    // Measures, mutates, then springs every moved element from its old on-screen spot.
    function flip(elements, mutate, { damping = 0.86, response = 0.5 } = {}) {
        const first = new Map(elements.map(el => [el, el.getBoundingClientRect()]));
        for (const el of elements) {
            if (el._flip) el._flip.stop();
            el.style.transform = '';
        }
        mutate();
        if (prefersReduced()) return;
        for (const el of elements) {
            const before = first.get(el);
            const after = el.getBoundingClientRect();
            const dx = before.left - after.left;
            const dy = before.top - after.top;
            if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
            el._flip = spring({
                from: 1, to: 0, damping, response,
                onUpdate: p => { el.style.transform = `translate(${dx * p}px, ${dy * p}px)`; },
                onComplete: () => { el.style.transform = ''; el._flip = null; }
            });
        }
    }

    // Rolls each digit into place on a reel, then restores the element's exact original text.
    function odometer(el, { delay = 0, stagger = 70, damping = 0.8, response = 0.75 } = {}) {
        const text = el.textContent;
        if (prefersReduced() || !/\d/.test(text)) return Promise.resolve();
        const visual = document.createElement('span');
        visual.className = 'odo';
        visual.setAttribute('aria-hidden', 'true');
        const reels = [];
        for (const ch of text) {
            if (ch >= '0' && ch <= '9') {
                const col = document.createElement('span');
                col.className = 'odo-col';
                const reel = document.createElement('span');
                reel.className = 'odo-reel';
                for (let n = 0; n < 21; n++) {
                    const digit = document.createElement('span');
                    digit.textContent = n % 10;
                    reel.append(digit);
                }
                col.append(reel);
                visual.append(col);
                reels.push({ reel, digit: Number(ch) });
            } else {
                const glyph = document.createElement('span');
                glyph.textContent = ch;
                visual.append(glyph);
            }
        }
        const label = document.createElement('span');
        label.className = 'sr-only';
        label.textContent = text;
        el.replaceChildren(label, visual);

        return new Promise(resolve => {
            let remaining = reels.length;
            reels.forEach(({ reel, digit }, i) => {
                // The last two digits travel an extra full turn, like a mechanical counter.
                const target = digit + (i >= reels.length - 2 ? 10 : 0);
                setTimeout(() => spring({
                    from: 0, to: target, damping, response, restDelta: 0.0004,
                    onUpdate: v => { reel.style.transform = `translateY(${-v}em)`; },
                    onComplete: () => {
                        remaining -= 1;
                        if (remaining === 0) {
                            el.textContent = text;
                            resolve();
                        }
                    }
                }), delay + i * stagger);
            });
        });
    }

    function shake(el) {
        if (!el || prefersReduced() || !el.animate) return;
        const frames = [];
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = i === steps ? 0 : 11 * Math.exp(-4.2 * t) * Math.sin(t * Math.PI * 7);
            frames.push({ transform: `translateX(${x.toFixed(2)}px)` });
        }
        el.animate(frames, { duration: 480, easing: 'linear' });
    }

    // Horizontal speed streaks in three depth layers; length scales with speed as motion blur.
    function streaks(canvas, { density = 1, speed = 1, accentRate = 0.08 } = {}) {
        if (!canvas || prefersReduced() || !canvas.getContext) return null;
        const ctx = canvas.getContext('2d');
        const style = getComputedStyle(canvas);
        const base = `rgb(${style.getPropertyValue('--streak').trim() || '236, 238, 255'})`;
        const accents = ['--brand', '--cyan', '--pink'].map(name => style.getPropertyValue(name).trim()).filter(Boolean);
        const layers = [
            { depth: 0.35, speed: 70, width: 1, alpha: 0.16, share: 0.5 },
            { depth: 0.65, speed: 210, width: 1.25, alpha: 0.28, share: 0.32 },
            { depth: 1, speed: 520, width: 1.75, alpha: 0.45, share: 0.18 }
        ];
        let width = 0;
        let height = 0;
        let particles = [];
        let multiplier = speed;
        let targetMultiplier = speed;
        let tau = 0.5;
        let parallax = 0;
        let parallaxTarget = 0;
        let running = false;
        let onScreen = true;
        let frame = 0;
        let last = 0;

        function spawn(p, anywhere) {
            const layer = layers[p.layer];
            p.x = anywhere ? Math.random() * width : width + Math.random() * width * 0.25;
            p.y = Math.random() * height;
            p.v = layer.speed * (0.7 + Math.random() * 0.6);
            const roll = Math.random();
            p.accent = roll < accentRate && accents.length > 0;
            p.color = p.accent ? accents[Math.floor(Math.random() * accents.length)] : base;
            p.alpha = p.accent ? Math.min(0.85, layer.alpha + 0.4) : layer.alpha;
        }

        function resize() {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.max(1, Math.round(width * dpr));
            canvas.height = Math.max(1, Math.round(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.round(Math.min(170, (width * height) / 8500) * density);
            particles = Array.from({ length: count }, () => {
                const roll = Math.random();
                const p = { layer: roll < layers[0].share ? 0 : roll < layers[0].share + layers[1].share ? 1 : 2 };
                spawn(p, true);
                return p;
            });
        }

        function draw(now) {
            const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
            last = now;
            multiplier += (targetMultiplier - multiplier) * (1 - Math.exp(-dt / tau));
            parallax += (parallaxTarget - parallax) * (1 - Math.exp(-dt / 0.3));
            ctx.clearRect(0, 0, width, height);
            ctx.lineCap = 'round';
            for (const p of particles) {
                const layer = layers[p.layer];
                const v = p.v * multiplier;
                const length = Math.min(width * 0.45, 3 + v * 0.07);
                p.x -= v * dt;
                if (p.x + length < 0) spawn(p, false);
                const y = p.y + parallax * layer.depth;
                ctx.globalAlpha = p.alpha;
                ctx.strokeStyle = p.color;
                ctx.lineWidth = layer.width;
                ctx.beginPath();
                ctx.moveTo(p.x, y);
                ctx.lineTo(p.x + length, y);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            if (running) frame = requestAnimationFrame(draw);
        }

        function update() {
            const shouldRun = onScreen && !document.hidden;
            if (shouldRun && !running) {
                running = true;
                last = 0;
                frame = requestAnimationFrame(draw);
            } else if (!shouldRun && running) {
                running = false;
                cancelAnimationFrame(frame);
            }
        }

        const onPointer = event => { parallaxTarget = (event.clientY / innerHeight - 0.5) * -36; };
        const resizer = new ResizeObserver(resize);
        const watcher = 'IntersectionObserver' in window
            ? new IntersectionObserver(entries => { onScreen = entries[0].isIntersecting; update(); })
            : null;

        resize();
        resizer.observe(canvas);
        if (watcher) watcher.observe(canvas);
        document.addEventListener('visibilitychange', update);
        window.addEventListener('pointermove', onPointer, { passive: true });
        update();

        return {
            setSpeed(target, seconds = 0.5) {
                targetMultiplier = target;
                tau = seconds;
            },
            destroy() {
                running = false;
                cancelAnimationFrame(frame);
                resizer.disconnect();
                if (watcher) watcher.disconnect();
                document.removeEventListener('visibilitychange', update);
                window.removeEventListener('pointermove', onPointer);
            }
        };
    }

    // Pointer-driven 3D tilt with a moving reflection; smoothed so it settles like a physical badge.
    function tilt(el, { max = 10 } = {}) {
        if (!el || prefersReduced() || !finePointer.matches) return;
        const sheen = el.querySelector('.lens-sheen');
        let rx = 0;
        let ry = 0;
        let tx = 0;
        let ty = 0;
        let frame = 0;
        let last = 0;

        function tick(now) {
            const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
            last = now;
            const k = 1 - Math.exp(-dt / 0.16);
            rx += (tx - rx) * k;
            ry += (ty - ry) * k;
            el.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
            if (sheen) {
                const strength = Math.min(1, Math.hypot(rx, ry) / max);
                sheen.style.transform = `translateX(${(ry / max) * 60}%)`;
                sheen.style.opacity = String(0.2 + strength * 0.8);
            }
            if (Math.abs(tx - rx) > 0.02 || Math.abs(ty - ry) > 0.02) {
                frame = requestAnimationFrame(tick);
            } else {
                frame = 0;
            }
        }

        function kick() {
            if (!frame) {
                last = 0;
                frame = requestAnimationFrame(tick);
            }
        }

        window.addEventListener('pointermove', event => {
            const rect = el.getBoundingClientRect();
            const nx = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (innerWidth / 2)));
            const ny = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (innerHeight / 2)));
            ty = nx * max;
            tx = -ny * max;
            kick();
        }, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => {
            tx = 0;
            ty = 0;
            kick();
        });
    }

    return { prefersReduced, sleep, spring, springTo, flip, odometer, shake, streaks, tilt };
})();

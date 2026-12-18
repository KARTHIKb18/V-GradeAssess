// Dashboard presentation layer: decorates what assets/js/dashboard.js rendered, using the same read-only results.
(() => {
    'use strict';

    const user = Auth.getCurrentUser();
    if (!user) return;

    const reduced = Motion.prefersReduced();
    const EASE = 'cubic-bezier(.16, 1, .3, 1)';
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const $ = id => document.getElementById(id);
    const level = pct => (pct >= 75 ? 'strong' : pct >= 50 ? 'developing' : 'weak');
    const initials = name => name.replace(/\(You\)/, '').trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase();
    const hue = name => [...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function svgEl(tag, attrs = {}) {
        const node = document.createElementNS(SVG_NS, tag);
        for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
        return node;
    }

    const results = Assessments.getResults(user);
    const attempts = results.attempts;
    const summary = Assessments.summarize(attempts);
    const leaderboard = Assessments.getLeaderboard(user.email);
    const me = leaderboard.find(row => row.isYou);

    // Identity
    const fullName = `${user.firstName} ${user.lastName}`;
    document.querySelectorAll('[data-ui="avatar"], [data-ui="avatar-lg"]').forEach(node => { node.textContent = initials(fullName); });
    document.querySelector('[data-ui="chip-name"]').textContent = user.firstName;

    // Summary strip visuals
    function meter(key, pct, caption, markerPct) {
        const host = document.querySelector(`[data-ui="${key}"]`);
        const wrap = el('div', 'viz-meter');
        const track = el('div', 'viz-track');
        const fill = el('i');
        fill.style.setProperty('--w', `${Math.max(2, Math.min(100, pct))}%`);
        track.append(fill);
        if (markerPct !== undefined) {
            const marker = el('b');
            marker.style.setProperty('--w', `${Math.min(100, markerPct)}%`);
            track.append(marker);
        }
        wrap.append(track);
        if (caption) wrap.append(el('span', 'viz-caption', caption));
        host.append(wrap);
        return fill;
    }

    const testBars = el('div', 'viz-bars');
    attempts.slice(-12).forEach(attempt => {
        const bar = el('i');
        bar.style.height = `${Math.max(12, (attempt.score / attempt.maxScore) * 100)}%`;
        testBars.append(bar);
    });
    document.querySelector('[data-ui="viz-tests"]').append(testBars);

    const limit = Math.max(0, ...attempts.map(attempt => attempt.timeLimitSec || 0));
    const meterFills = [];
    if (limit && summary.tests) {
        const share = (summary.avgTimeSec / limit) * 100;
        meterFills.push(meter('viz-time', share, `${Math.round(share)}% of the ${Math.round(limit / 60)} min limit`));
    }
    if (summary.tests) {
        meterFills.push(meter('viz-marks', summary.avgPct, 'Marker shows your best', summary.bestPct));
    }

    if (me) {
        const field = el('div', 'viz-field');
        const shown = Math.min(leaderboard.length, 40);
        const yourDot = Math.min(shown, Math.round((me.rank / leaderboard.length) * shown)) - 1;
        for (let i = 0; i < shown; i++) field.append(el('i', i === Math.max(0, yourDot) ? 'is-you' : ''));
        const host = document.querySelector('[data-ui="viz-rank"]');
        host.append(field, el('span', 'viz-caption', `Top ${Math.max(1, Math.round((me.rank / leaderboard.length) * 100))}% of candidates`));
    }

    // Score chart: gradient trace, area fill, best point, custom tooltip with keyboard reading
    const chartBox = $('trend-chart');
    const svg = chartBox.querySelector('svg');
    let chart = null;
    if (svg) {
        const defs = svgEl('defs');
        const trace = svgEl('linearGradient', { id: 'vga-trace', x1: '0', x2: '1', y1: '0', y2: '0' });
        [['0', '#4F5BFF'], ['.55', '#7C3AED'], ['1', '#C026D3']].forEach(([offset, color]) => trace.append(svgEl('stop', { offset, 'stop-color': color })));
        const fade = svgEl('linearGradient', { id: 'vga-area', x1: '0', x2: '0', y1: '0', y2: '1' });
        fade.append(svgEl('stop', { offset: '0', 'stop-color': '#7C3AED', 'stop-opacity': '.28' }), svgEl('stop', { offset: '1', 'stop-color': '#7C3AED', 'stop-opacity': '0' }));
        defs.append(trace, fade);
        svg.prepend(defs);

        const line = svg.querySelector('.line');
        const predicted = svg.querySelector('.line-predicted');
        const gridYs = [...svg.querySelectorAll('.grid-line')].map(node => Number(node.getAttribute('y1')));
        const baseY = Math.max(...gridYs);
        const topY = Math.min(...gridYs);
        const points = line.getAttribute('points').trim().split(/\s+/).map(pair => pair.split(',').map(Number));
        const area = svgEl('path', {
            class: 'area',
            d: `M${points[0][0]},${baseY} ${points.map(([x, y]) => `L${x},${y}`).join(' ')} L${points[points.length - 1][0]},${baseY} Z`
        });
        const crosshair = svgEl('line', { class: 'crosshair', x1: 0, x2: 0, y1: topY, y2: baseY });
        line.before(area, crosshair);

        const dots = [...svg.querySelectorAll('circle.dot')];
        dots.forEach(dot => {
            const title = dot.querySelector('title');
            if (title) {
                dot.dataset.tip = title.textContent;
                title.remove();
            }
        });
        const scored = dots.filter(dot => !dot.classList.contains('dot-predicted'));
        const best = scored.reduce((top, dot) => (Number(dot.getAttribute('cy')) < Number(top.getAttribute('cy')) ? dot : top), scored[0]);
        if (best) best.classList.add('is-best');

        const tip = el('div', 'chart-tip glass');
        tip.setAttribute('aria-hidden', 'true');
        const tipLabel = el('span', 'micro');
        const tipValue = el('b');
        tip.append(tipLabel, tipValue);
        const live = el('p', 'sr-only');
        live.setAttribute('aria-live', 'polite');
        chartBox.append(tip, live);
        chartBox.tabIndex = 0;
        chartBox.setAttribute('role', 'group');
        chartBox.setAttribute('aria-label', 'Score trend. Use the left and right arrow keys to read each test.');

        let active = -1;
        const scale = () => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        function show(index) {
            if (index === active || !dots[index]) return;
            if (active >= 0) dots[active].classList.remove('is-active');
            active = index;
            const dot = dots[index];
            const cx = Number(dot.getAttribute('cx'));
            const cy = Number(dot.getAttribute('cy'));
            dot.classList.add('is-active');
            crosshair.setAttribute('x1', cx);
            crosshair.setAttribute('x2', cx);
            const [label, value] = (dot.dataset.tip || '').split(/:\s(?=[^:]*$)/);
            tipLabel.textContent = label || '';
            tipValue.textContent = value || '';
            tip.style.left = `${cx * scale()}px`;
            tip.style.top = `${cy * scale()}px`;
            chartBox.classList.add('is-tracking');
        }
        function hide() {
            if (active >= 0) dots[active].classList.remove('is-active');
            active = -1;
            chartBox.classList.remove('is-tracking');
        }
        svg.addEventListener('pointermove', event => {
            const x = (event.clientX - svg.getBoundingClientRect().left) / scale();
            let nearest = 0;
            dots.forEach((dot, i) => {
                if (Math.abs(Number(dot.getAttribute('cx')) - x) < Math.abs(Number(dots[nearest].getAttribute('cx')) - x)) nearest = i;
            });
            show(nearest);
        });
        svg.addEventListener('pointerleave', hide);
        chartBox.addEventListener('keydown', event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const last = dots.length - 1;
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? last
                : Math.max(0, Math.min(last, (active < 0 ? last : active) + (event.key === 'ArrowRight' ? 1 : -1)));
            show(next);
            live.textContent = dots[next].dataset.tip || '';
        });
        chartBox.addEventListener('blur', hide);

        chart = { line, predicted, area, dots };
        if (!reduced) {
            const length = line.getTotalLength();
            line.style.strokeDasharray = `${length}`;
            line.style.strokeDashoffset = `${length}`;
            area.style.opacity = '0';
            if (predicted) predicted.style.opacity = '0';
            dots.forEach(dot => { dot.style.opacity = '0'; });
        }
    }

    // Rank list: slanted position blocks, initials, and a bar relative to the leader
    const leaderPct = leaderboard.length ? leaderboard[0].avgPct : 0;
    const rankRows = [...$('rank-body').rows];
    rankRows.forEach(row => {
        if (row.classList.contains('gap')) return;
        const [rankCell, nameCell, , avgCell] = row.cells;
        rankCell.replaceChildren(el('span', 'pos', rankCell.textContent));
        const name = nameCell.textContent;
        const avatar = el('span', 'cand-avatar', initials(name));
        avatar.setAttribute('aria-hidden', 'true');
        avatar.style.setProperty('--h', hue(name));
        const cand = el('span', 'cand');
        cand.append(avatar, el('span', '', name));
        nameCell.replaceChildren(cand);
        const pct = Number(avgCell.textContent);
        if (leaderPct && Number.isFinite(pct)) {
            avgCell.classList.add('has-bar');
            avgCell.style.setProperty('--w', `${Math.round((pct / leaderPct) * 100)}%`);
        }
    });

    // Test history: score chips, time-vs-limit meters, best marker
    const historyRows = [...$('history-body').rows];
    const newestFirst = [...attempts].reverse();
    const bestRatio = Math.max(...attempts.map(attempt => attempt.score / attempt.maxScore));
    historyRows.forEach((row, i) => {
        const attempt = newestFirst[i];
        if (!attempt) return;
        const [nameCell, , timeCell, marksCell] = row.cells;
        const pct = (attempt.score / attempt.maxScore) * 100;
        marksCell.replaceChildren(el('span', `score-chip ${level(pct)}`, marksCell.textContent));
        const timeWrap = el('span', 'time-cell');
        const timeMeter = el('span', 'time-meter');
        timeMeter.setAttribute('aria-hidden', 'true');
        const timeFill = el('i');
        timeFill.style.setProperty('--w', `${Math.min(100, (attempt.durationSec / attempt.timeLimitSec) * 100)}%`);
        timeMeter.append(timeFill);
        timeWrap.append(el('span', '', timeCell.textContent), timeMeter);
        timeCell.replaceChildren(timeWrap);
        if (attempt.score / attempt.maxScore === bestRatio) nameCell.append(el('span', 'pb', 'Best'));
    });

    // Prediction sentence: emphasise the numbers
    const predictSummary = $('predict-summary');
    const pieces = predictSummary.textContent.split(/(\d+\/100|#\d+)/);
    if (pieces.length > 1) {
        predictSummary.replaceChildren(...pieces.map(piece => (/^(\d+\/100|#\d+)$/.test(piece) ? el('b', 'hl grad-text', piece) : document.createTextNode(piece))));
    }

    // Top bar gains depth once content scrolls under it
    const topbar = document.querySelector('.topbar');
    const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    VGA.onReveal(() => {
        const skills = $('skill-list');
        if (reduced) {
            skills.classList.add('is-live');
            return;
        }
        ['stat-tests', 'stat-time', 'stat-marks', 'stat-rank'].forEach((id, i) => Motion.odometer($(id), { delay: 180 + i * 110, stagger: 60 }));
        testBars.querySelectorAll('i').forEach((bar, i) => bar.animate(
            [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
            { duration: 700, delay: 260 + i * 40, easing: EASE, fill: 'backwards' }
        ));
        meterFills.forEach((fill, i) => fill.animate(
            [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
            { duration: 900, delay: 380 + i * 120, easing: EASE, fill: 'backwards' }
        ));
        document.querySelectorAll('.viz-field i').forEach((dot, i) => dot.animate(
            [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
            { duration: 420, delay: 420 + i * 18, easing: EASE, fill: 'backwards' }
        ));

        if (chart) {
            const { line, predicted, area, dots } = chart;
            const length = line.getTotalLength();
            line.animate([{ strokeDashoffset: length }, { strokeDashoffset: 0 }], { duration: 1200, delay: 300, easing: EASE, fill: 'forwards' })
                .finished.then(() => {
                    line.getAnimations().forEach(animation => animation.cancel());
                    line.style.strokeDasharray = '';
                    line.style.strokeDashoffset = '';
                }).catch(() => {});
            area.style.opacity = '';
            area.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 700, easing: 'ease-out', fill: 'backwards' });
            dots.forEach((dot, i) => {
                dot.style.opacity = '';
                dot.animate(
                    [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }],
                    { duration: 560, delay: 380 + i * (1000 / dots.length), easing: EASE, fill: 'backwards' }
                );
            });
            if (predicted) {
                predicted.style.opacity = '';
                predicted.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 1300, fill: 'backwards' });
            }
        }

        setTimeout(() => skills.classList.add('is-live'), 450);
        rankRows.forEach((row, i) => row.animate(
            [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }],
            { duration: 600, delay: 350 + i * 45, easing: EASE, fill: 'backwards' }
        ));
        historyRows.forEach((row, i) => row.animate(
            [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
            { duration: 520, delay: 500 + i * 45, easing: EASE, fill: 'backwards' }
        ));
    });
})();

// Login/register stage: speed streaks, tilting logo, and animated previews built from labelled sample data.
(() => {
    'use strict';

    const stage = document.querySelector('.stage');
    if (!stage) return;

    const reduced = Motion.prefersReduced();
    const wide = matchMedia('(min-width: 1025px)');
    const CHEVRON = 'M6 15l6-6 6 6';
    const ARROW = 'M5 12h14M13 6l6 6-6 6';
    const SVG_NS = 'http://www.w3.org/2000/svg';

    Motion.streaks(stage.querySelector('.streaks'), { density: 0.6, speed: 0.9, accentRate: 0.07 });
    Motion.tilt(stage.querySelector('.brand .halo'), { max: 16 });

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function icon(path, className) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', `i ${className || ''}`.trim());
        svg.setAttribute('aria-hidden', 'true');
        const shape = document.createElementNS(SVG_NS, 'path');
        shape.setAttribute('d', path);
        svg.append(shape);
        return svg;
    }

    // Runs only while the preview is visible to someone, and never under reduced motion.
    function every(ms, fn) {
        if (reduced) return;
        const tick = () => {
            if (!document.hidden && wide.matches) fn();
            setTimeout(tick, ms);
        };
        setTimeout(tick, ms);
    }

    function flash(row, direction) {
        row.classList.remove('up', 'down');
        row.classList.add(direction);
        clearTimeout(row._flash);
        row._flash = setTimeout(() => row.classList.remove(direction), 1700);
        const tint = getComputedStyle(row).getPropertyValue(direction === 'up' ? '--green-tint' : '--red-tint').trim();
        row.animate([{ backgroundColor: tint }, { backgroundColor: 'transparent' }], { duration: 1700, easing: 'ease-out' });
    }

    const tower = stage.querySelector('[data-preview-tower]');
    if (tower) {
        const peers = [
            { name: 'Diya Menon', base: 92.4 },
            { name: 'Aarav Shah', base: 91.1 },
            { name: 'Ananya Rao', base: 89.8 },
            { name: 'Rohan Iyer', base: 88.6 },
            { name: 'Kabir Nair', base: 87.3 },
            { name: 'Meera Pillai', base: 85.9 }
        ].map(peer => {
            const row = el('li', 'tower-row');
            const posEl = el('span', 'pos');
            const scoreEl = el('span', 'tower-score num');
            const gapEl = el('span', 'tower-gap num');
            row.append(posEl, el('span', 'tower-name', peer.name), scoreEl, gapEl, icon(CHEVRON, 'tower-move'));
            return { ...peer, score: peer.base, row, posEl, scoreEl, gapEl };
        });

        const render = () => peers.forEach((peer, i) => {
            peer.posEl.textContent = i + 1;
            peer.scoreEl.textContent = peer.score.toFixed(1);
            peer.gapEl.textContent = i === 0 ? 'Leader' : `+${(peers[0].score - peer.score).toFixed(1)}`;
        });

        tower.append(...peers.map(peer => peer.row));
        render();

        // Scores drift back toward their base while one candidate surges, so places keep trading.
        every(2600, () => {
            peers.forEach(peer => { peer.score -= (peer.score - peer.base) * 0.35; });
            const mover = peers[1 + Math.floor(Math.random() * (peers.length - 1))];
            mover.score = Math.min(98.9, mover.score + 1 + Math.random() * 2.4);
            const before = new Map(peers.map((peer, i) => [peer, i]));
            peers.sort((a, b) => b.score - a.score);
            Motion.flip(peers.map(peer => peer.row), () => {
                tower.append(...peers.map(peer => peer.row));
                render();
            }, { damping: 0.82, response: 0.55 });
            peers.forEach((peer, i) => {
                const moved = before.get(peer) - i;
                if (moved) flash(peer.row, moved > 0 ? 'up' : 'down');
            });
            Motion.odometer(mover.scoreEl, { stagger: 45, response: 0.6 });
        });
    }

    const skillList = stage.querySelector('[data-preview-skills]');
    if (skillList) {
        const skills = [
            { name: 'Quantitative Aptitude', now: 68, predicted: 74 },
            { name: 'Logical Reasoning', now: 77, predicted: 81 },
            { name: 'Verbal Ability', now: 61, predicted: 66 },
            { name: 'Data Interpretation', now: 72, predicted: 75 }
        ].map((skill, i) => {
            const row = el('li', 'skill-row');
            row.style.setProperty('--i', i);
            const head = el('div', 'skill-row-head');
            const values = el('span', 'skill-row-values num');
            const pred = el('b', '', String(skill.predicted));
            values.append(el('span', '', String(skill.now)), icon(ARROW), pred);
            head.append(el('span', 'skill-row-name', skill.name), values);
            const track = el('div', 'skill-track');
            const fill = el('span', 'skill-fill');
            const marker = el('span', 'skill-marker');
            fill.style.setProperty('--now', `${skill.now}%`);
            marker.style.setProperty('--pred', `${skill.predicted}%`);
            track.append(fill, marker);
            row.append(head, track);
            return { ...skill, row, pred, marker };
        });

        skillList.append(...skills.map(skill => skill.row));
        VGA.onReveal(() => setTimeout(() => skillList.classList.add('is-live'), 380));

        every(3200, () => {
            const skill = skills[Math.floor(Math.random() * skills.length)];
            const next = Math.max(skill.now + 2, Math.min(95, skill.predicted + Math.round((Math.random() - 0.45) * 7)));
            if (next === skill.predicted) return;
            skill.predicted = next;
            skill.marker.style.setProperty('--pred', `${next}%`);
            skill.pred.textContent = String(next);
            Motion.odometer(skill.pred, { stagger: 50, response: 0.6 });
        });
    }
})();

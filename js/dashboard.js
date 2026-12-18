(() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function el(tag, props = {}, children = []) {
        const node = document.createElement(tag);
        Object.assign(node, props);
        node.append(...children);
        return node;
    }

    function svg(tag, attrs = {}) {
        const node = document.createElementNS(SVG_NS, tag);
        for (const [key, value] of Object.entries(attrs)) {
            node.setAttribute(key, value);
        }
        return node;
    }

    const formatDuration = sec => sec >= 3600
        ? `${Math.floor(sec / 3600)}h ${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}m`
        : `${Math.floor(sec / 60)}m ${String(Math.floor(sec % 60)).padStart(2, '0')}s`;
    const formatDate = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

    document.getElementById('logout').addEventListener('click', () => {
        Auth.logout();
        location.replace('log.html');
    });

    const user = Auth.getCurrentUser();
    if (!user) {
        return;
    }

    user.fullName = `${user.firstName} ${user.lastName}`;
    $('user-name').textContent = user.firstName;
    for (const field of document.querySelectorAll('[data-field]')) {
        field.textContent = user[field.dataset.field] || 'Not provided';
    }

    const results = Assessments.getResults(user);
    const attempts = results.attempts;
    const summary = Assessments.summarize(attempts);
    const leaderboard = Assessments.getLeaderboard(user.email);
    const me = leaderboard.find(row => row.isYou);
    const skills = Assessments.predictSkills(attempts);
    const predictedScore = Math.round(skills.reduce((sum, s) => sum + s.predicted, 0) / skills.length);

    $('sample-note').hidden = !results.sample;

    // Summary
    $('stat-tests').textContent = summary.tests;
    $('stat-time').textContent = formatDuration(summary.avgTimeSec);
    $('stat-time-sub').textContent = `${formatDuration(summary.totalTimeSec)} in total`;
    $('stat-marks').textContent = `${Math.round(summary.avgPct)}/100`;
    $('stat-marks-sub').textContent = `Best: ${Math.round(summary.bestPct)}/100`;
    $('stat-rank').textContent = me ? `#${me.rank}` : '–';
    $('stat-rank-sub').textContent = me ? `of ${leaderboard.length} candidates` : '';

    // History, newest first
    $('history-body').append(...[...attempts].reverse().map(a => el('tr', {}, [
        el('td', { textContent: a.testName }),
        el('td', { textContent: formatDate(a.date) }),
        el('td', { className: 'num', textContent: formatDuration(a.durationSec) }),
        el('td', { className: 'num', textContent: `${a.score}/${a.maxScore}` })
    ])));

    // Rank list: top 10, plus your row if you're outside it
    const rankRow = row => el('tr', { className: row.isYou ? 'is-you' : '' }, [
        el('td', { className: 'num', textContent: row.rank }),
        el('td', { textContent: row.isYou ? `${row.name} (You)` : row.name }),
        el('td', { className: 'num', textContent: row.tests }),
        el('td', { className: 'num', textContent: `${Math.round(row.avgPct)}` }),
        el('td', { className: 'num', textContent: formatDuration(row.avgTimeSec) })
    ]);
    const top = leaderboard.slice(0, 10).map(rankRow);
    if (me && me.rank > 10) {
        top.push(el('tr', { className: 'gap' }, [el('td', { colSpan: 5, textContent: '…' })]), rankRow(me));
    }
    $('rank-body').append(...top);

    // Predictions
    const predictedRank = leaderboard.filter(row => !row.isYou && row.avgPct > predictedScore).length + 1;
    $('predict-summary').textContent =
        `Predicted next test score: ${predictedScore}/100, which would place you around #${predictedRank} of ${leaderboard.length}.`;

    $('skill-list').append(...skills.map(s => {
        const delta = s.slope >= 0 ? `+${s.slope.toFixed(1)}` : s.slope.toFixed(1);
        const levelClass = s.level === 'Strong' ? 'strong' : s.level === 'Developing' ? 'developing' : 'weak';
        const bar = el('div', { className: 'bar' }, [
            el('span', { className: `bar-fill ${levelClass}` }),
            el('span', { className: 'bar-marker' })
        ]);
        bar.setAttribute('aria-hidden', 'true');
        bar.style.setProperty('--current', `${s.current}%`);
        bar.style.setProperty('--predicted', `${s.predicted}%`);
        return el('li', { className: 'skill' }, [
            el('div', { className: 'skill-head' }, [
                el('span', { className: 'skill-name', textContent: s.skill }),
                el('span', { className: `badge ${levelClass}`, textContent: s.level })
            ]),
            bar,
            el('p', { className: 'skill-meta' }, [
                el('span', { textContent: `Now ${s.current}%` }),
                el('span', { textContent: `Predicted ${s.predicted}%` }),
                el('span', { className: s.slope >= 0 ? 'up' : 'down', textContent: `${delta} pts per test` })
            ])
        ]);
    }));

    // Score trend chart
    // Size the viewBox to the container so axis text renders at its real pixel size.
    const W = Math.max(320, $('trend-chart').clientWidth), H = 240, L = 36, R = 16, T = 12, B = 28;
    const points = attempts.map(a => Math.round((a.score / a.maxScore) * 100));
    const step = (W - L - R) / (points.length + 1);
    const x = i => L + step * i + step / 2;
    const y = v => T + (H - T - B) * (1 - v / 100);

    const chart = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img',
        'aria-label': `Scores across ${points.length} tests: ${points.join(', ')}. Predicted next: ${predictedScore}.` });
    for (const v of [0, 25, 50, 75, 100]) {
        chart.append(svg('line', { class: 'grid-line', x1: L, x2: W - R, y1: y(v), y2: y(v) }));
        const label = svg('text', { class: 'axis', x: L - 8, y: y(v) + 4, 'text-anchor': 'end' });
        label.textContent = v;
        chart.append(label);
    }
    chart.append(svg('polyline', { class: 'line', points: points.map((v, i) => `${x(i)},${y(v)}`).join(' ') }));
    chart.append(svg('line', { class: 'line-predicted', x1: x(points.length - 1), y1: y(points.at(-1)), x2: x(points.length), y2: y(predictedScore) }));

    [...points, predictedScore].forEach((v, i) => {
        const isPrediction = i === points.length;
        const dot = svg('circle', { class: isPrediction ? 'dot dot-predicted' : 'dot', cx: x(i), cy: y(v), r: 5 });
        const tip = svg('title');
        tip.textContent = isPrediction ? `Predicted: ${v}/100` : `${attempts[i].testName}: ${v}/100`;
        dot.append(tip);
        const label = svg('text', { class: 'axis', x: x(i), y: H - 8, 'text-anchor': 'middle' });
        label.textContent = isPrediction ? 'Next' : `T${i + 1}`;
        chart.append(dot, label);
    });

    $('trend-chart').append(chart);
})();

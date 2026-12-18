// Browser-only demo store: users without recorded attempts get deterministic sample results, and peers are simulated.
const Assessments = (() => {
    'use strict';

    const RESULTS_KEY = 'vga_results';
    const DAY_MS = 86400000;
    const TIME_LIMIT_SEC = 60 * 60;
    const MAX_SCORE = 100;
    const SKILLS = ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'];
    const TESTS = ['Aptitude Mock 1', 'Aptitude Mock 2', 'Speed Test A', 'Aptitude Mock 3', 'Speed Test B', 'Aptitude Mock 4', 'Placement Practice', 'Aptitude Mock 5'];
    const PEERS = ['Aarav Shah', 'Diya Menon', 'Rohan Iyer', 'Ananya Rao', 'Kabir Nair', 'Meera Pillai', 'Arjun Reddy',
        'Isha Verma', 'Vikram Das', 'Sneha Kulkarni', 'Aditya Joshi', 'Priya Natarajan', 'Nikhil Bose', 'Kavya Sharma',
        'Rahul Menon', 'Tara Fernandes', 'Siddharth Rao', 'Neha Gupta', 'Varun Pillai', 'Lakshmi Iyer'];

    const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));
    const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

    function seededRandom(seedText) {
        let state = 2166136261;
        for (const ch of seedText) {
            state = Math.imul(state ^ ch.charCodeAt(0), 16777619);
        }
        return () => {
            state = (state + 0x6D2B79F5) | 0;
            let t = Math.imul(state ^ (state >>> 15), state | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function generateAttempts(seed) {
        const rand = seededRandom(seed);
        const count = 4 + Math.floor(rand() * 5);
        const base = SKILLS.map(() => 35 + rand() * 40);
        const growth = SKILLS.map(() => -1.5 + rand() * 5);
        const start = Date.now() - count * 7 * DAY_MS;

        return Array.from({ length: count }, (_, i) => {
            const sections = Object.fromEntries(SKILLS.map((skill, s) =>
                [skill, Math.round(clamp(base[s] + growth[s] * i + (rand() - 0.5) * 14))]));
            return {
                testName: TESTS[i % TESTS.length],
                date: new Date(start + i * 7 * DAY_MS + rand() * 2 * DAY_MS).toISOString(),
                durationSec: Math.round(TIME_LIMIT_SEC * (0.6 + rand() * 0.38)),
                timeLimitSec: TIME_LIMIT_SEC,
                score: Math.round(mean(Object.values(sections))),
                maxScore: MAX_SCORE,
                sections
            };
        });
    }

    function readStore() {
        try {
            return JSON.parse(localStorage.getItem(RESULTS_KEY)) || {};
        } catch {
            return {};
        }
    }

    function getResults(user) {
        const store = readStore();
        if (!store[user.email]) {
            store[user.email] = { name: `${user.firstName} ${user.lastName}`, sample: true, attempts: generateAttempts(user.email) };
            localStorage.setItem(RESULTS_KEY, JSON.stringify(store));
        }
        return store[user.email];
    }

    function recordAttempt(user, attempt) {
        const store = readStore();
        const entry = store[user.email];
        store[user.email] = {
            name: `${user.firstName} ${user.lastName}`,
            sample: false,
            attempts: [...(entry && !entry.sample ? entry.attempts : []), attempt]
        };
        localStorage.setItem(RESULTS_KEY, JSON.stringify(store));
    }

    function summarize(attempts) {
        if (!attempts.length) {
            return { tests: 0, avgPct: 0, bestPct: 0, avgTimeSec: 0, totalTimeSec: 0 };
        }
        const pcts = attempts.map(a => (a.score / a.maxScore) * 100);
        const times = attempts.map(a => a.durationSec);
        return {
            tests: attempts.length,
            avgPct: mean(pcts),
            bestPct: Math.max(...pcts),
            avgTimeSec: mean(times),
            totalTimeSec: times.reduce((a, b) => a + b, 0)
        };
    }

    function getLeaderboard(currentEmail) {
        const peers = PEERS.map(name => ({ name, isYou: false, ...summarize(generateAttempts(`peer:${name}`)) }));
        const users = Object.entries(readStore()).map(([email, entry]) =>
            ({ name: entry.name, isYou: email === currentEmail, ...summarize(entry.attempts) }));
        return [...peers, ...users]
            .filter(row => row.tests > 0)
            .sort((a, b) => b.avgPct - a.avgPct || a.avgTimeSec - b.avgTimeSec)
            .map((row, i) => ({ ...row, rank: i + 1 }));
    }

    // Least-squares trend over the attempt sequence, extrapolated one test ahead.
    function linearForecast(values) {
        const n = values.length;
        if (n < 2) {
            return { slope: 0, next: values[0] ?? 0 };
        }
        const xMean = (n - 1) / 2;
        const yMean = mean(values);
        let num = 0;
        let den = 0;
        values.forEach((y, x) => {
            num += (x - xMean) * (y - yMean);
            den += (x - xMean) ** 2;
        });
        const slope = num / den;
        return { slope, next: yMean + slope * (n - xMean) };
    }

    function predictSkills(attempts) {
        return SKILLS.map(skill => {
            const values = attempts.map(a => a.sections[skill]);
            const { slope, next } = linearForecast(values);
            const predicted = Math.round(clamp(next));
            return {
                skill,
                current: Math.round(mean(values.slice(-3))),
                predicted,
                slope,
                level: predicted >= 75 ? 'Strong' : predicted >= 50 ? 'Developing' : 'Needs focus'
            };
        });
    }

    return { getResults, recordAttempt, summarize, getLeaderboard, predictSkills };
})();

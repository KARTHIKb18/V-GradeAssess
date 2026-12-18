// Browser-only demo auth: accounts live in this browser's localStorage, so this is not real security.
const Auth = (() => {
    'use strict';

    const USERS_KEY = 'vga_users';
    const SESSION_KEY = 'vga_session';
    const PBKDF2_ITERATIONS = 100000;

    const normalizeEmail = email => email.trim().toLowerCase();
    const toHex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    const fromHex = hex => new Uint8Array(hex.match(/../g).map(pair => parseInt(pair, 16)));

    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
        } catch {
            return {};
        }
    }

    async function hashPassword(password, saltHex) {
        const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
        const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
        const bits = await crypto.subtle.deriveBits(
            { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, key, 256);
        return { salt: toHex(salt), hash: toHex(bits) };
    }

    async function registerUser(profile, password) {
        const users = getUsers();
        const email = normalizeEmail(profile.email);
        if (users[email]) {
            return false;
        }
        const { salt, hash } = await hashPassword(password);
        users[email] = { ...profile, email, salt, hash };
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        return true;
    }

    async function loginUser(email, password) {
        const user = getUsers()[normalizeEmail(email)];
        if (!user || (await hashPassword(password, user.salt)).hash !== user.hash) {
            return false;
        }
        sessionStorage.setItem(SESSION_KEY, user.email);
        return true;
    }

    function getCurrentUser() {
        const user = getUsers()[sessionStorage.getItem(SESSION_KEY)];
        if (!user) {
            return null;
        }
        const { salt, hash, ...profile } = user;
        return profile;
    }

    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
    }

    function requireAuth() {
        const user = getCurrentUser();
        if (!user) {
            location.replace('log.html');
        }
        return user;
    }

    function redirectIfLoggedIn() {
        if (getCurrentUser()) {
            location.replace('dashboard.html');
        }
    }

    return { registerUser, loginUser, getCurrentUser, logout, requireAuth, redirectIfLoggedIn };
})();

// Math helpers and utilities

// 16-color VGA palette
const PALETTE = [
    '#000000', '#0000AA', '#00AA00', '#00AAAA',
    '#AA0000', '#AA00AA', '#AA5500', '#AAAAAA',
    '#555555', '#5555FF', '#55FF55', '#55FFFF',
    '#FF5555', '#FF55FF', '#FFFF55', '#FFFFFF'
];

// Screen shake system
class ScreenShake {
    constructor() {
        this.intensity = 0;
        this.duration = 0;
        this.active = false;
    }

    trigger(intensity, duration) {
        this.intensity = intensity;
        this.duration = duration;
        this.active = true;
    }

    update() {
        if (this.active) {
            this.duration--;
            if (this.duration <= 0) {
                this.active = false;
                this.intensity = 0;
            }
        }
    }

    apply() {
        if (this.active) {
            const x = (Math.random() - 0.5) * this.intensity * 2;
            const y = (Math.random() - 0.5) * this.intensity * 2;
            return { x, y };
        }
        return { x: 0, y: 0 };
    }
}

// Vector math helpers
function addVectors(v1, v2) {
    return { x: v1.x + v2.x, y: v1.y + v2.y };
}

function subtractVectors(v1, v2) {
    return { x: v1.x - v2.x, y: v1.y - v2.y };
}

function multiplyVector(v, scalar) {
    return { x: v.x * scalar, y: v.y * scalar };
}

function dotProduct(v1, v2) {
    return v1.x * v2.x + v1.y * v2.y;
}

function length(v) {
    return Math.sqrt(v.x * v.x + v.y * v.y);
}

function normalize(v) {
    const len = length(v);
    if (len === 0) return { x: 0, y: 0 };
    return { x: v.x / len, y: v.y / len };
}

function lerp(a, b, t) {
    return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t
    };
}

// Utility functions
function lerpValue(start, end, t) {
    return start + (end - start) * t;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

// Distance helpers
function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}
const game = document.querySelector('[data-hold-game]');
const hard = game.dataset.holdGame === 'szybki';
const zone = game.querySelector('.hold-zone');
const marker = game.querySelector('.hold-indicator');
const scoreBox = game.querySelector('[data-score]');
const status = game.querySelector('[data-status]');
const progressBar = game.querySelector('.hold-progress span');
const hold = game.querySelector('[data-hold-button]');
const start = game.querySelector('[data-hold-start]');
const reset = game.querySelector('[data-hold-reset]');

let running = false;
let held = false;
let position = 0.5;
let center = 0.5;
let width = 0.25;
let targetCenter = 0.5;
let targetWidth = 0.25;
let score = 0;
let progress = 0;
let outside = 0;
let zoneTime = 0;
let previous = performance.now();

function setHeld(value) {
    held = value && running;
    hold.classList.toggle('is-holding', held);
}
function display() {
    zone.style.left = `${(center - width / 2) * 100}%`;
    zone.style.width = `${width * 100}%`;
    marker.style.left = `${position * 100}%`;
    progressBar.style.width = `${progress * 100}%`;
}
function clearGame() {
    running = false;
    setHeld(false);
    position = center = targetCenter = 0.5;
    width = targetWidth = 0.25;
    score = progress = outside = zoneTime = 0;
    scoreBox.textContent = 'Punkty: 0';
    status.textContent = 'Gotowy do gry.';
    start.textContent = 'Start';
    hold.disabled = true;
    display();
}
function loop(now) {
    const dt = Math.min(.06, (now - previous) / 1000);
    previous = now;
    if (running) {
        zoneTime += dt;
        if (zoneTime > (hard ? 1.5 : 2.3)) {
            targetWidth = .16 + Math.random() * .22;
            targetCenter = targetWidth / 2 + Math.random() * (1 - targetWidth);
            zoneTime = 0;
        }
        const offset = (hard ? .76 : .61) * dt;
        position = Math.min(1, Math.max(0, position + (held ? offset : -offset)));
        width += (targetWidth - width) * 2.5 * dt;
        center += (targetCenter - center) * 2.5 * dt;
        center = Math.min(1 - width / 2, Math.max(width / 2, center));
        if (Math.abs(position - center) <= width / 2) {
            progress += dt / (hard ? 10 : 8);
            outside = 0;
            if (progress >= 1) {
                progress = 0;
                scoreBox.textContent = `Punkty: ${++score}`;
            }
        } else {
            progress = Math.max(0, progress - dt * .12);
            outside += dt;
            if (outside >= 5) {
                score = Math.max(0, score - 1);
                scoreBox.textContent = `Punkty: ${score}`;
                outside = 0;
            }
        }
        display();
    }
    requestAnimationFrame(loop);
}

start.addEventListener('click', () => {
    running = !running;
    setHeld(false);
    hold.disabled = !running;
    start.textContent = running ? 'Pauza' : 'Wznów';
    status.textContent = running ? 'Gra trwa.' : 'Pauza.';
    if (running) hold.focus();
});
reset.addEventListener('click', clearGame);
document.addEventListener('keydown', event => {
    if (event.code !== 'Space' || !running || (event.target.closest('button, a') && event.target !== hold)) return;
    event.preventDefault();
    setHeld(true);
});
document.addEventListener('keyup', event => { if (event.code === 'Space') setHeld(false); });
for (const control of [hold, game.querySelector('.hold-area')]) {
    control.addEventListener('pointerdown', event => {
        if (!running) return;
        event.preventDefault();
        control.setPointerCapture(event.pointerId);
        setHeld(true);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        control.addEventListener(name, () => setHeld(false));
    }
}
window.addEventListener('blur', () => setHeld(false));
clearGame();
requestAnimationFrame(loop);

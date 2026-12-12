// Game loop and input: keyboard, mouse pathfinding, level flow.
import { LEVELS } from './levels.js';
import { createRun, tryStep, toggleMirror, findPath, tickParticles } from './maze.js';
import { drawGame, mazeGeometry } from './render.js';
import { ensureAudio, playEvent } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let run;
let screen = 'title';
if (shot) {
  const staged = stageShot(shot);
  run = staged.run;
  screen = staged.screen;
} else {
  run = createRun(0);
}

const held = new Set();
let stepCooldown = 0;
let last = performance.now();

const DIRS = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

function startLevel(index) {
  run = createRun(Math.max(0, Math.min(LEVELS.length - 1, index)));
  screen = 'play';
  held.clear();
}

function handleEvents(events) {
  for (const e of events) playEvent(e);
}

function adjacentMirror() {
  for (const id of run.mirrors.keys()) {
    const [x, y] = id.split(',').map(Number);
    if (Math.abs(x - run.player.x) + Math.abs(y - run.player.y) === 1) return { x, y };
  }
  return null;
}

window.addEventListener('keydown', (ev) => {
  ensureAudio();
  if (DIRS[ev.code]) {
    ev.preventDefault();
    held.add(ev.code);
    run.path = [];
    return;
  }
  if (ev.code === 'Enter' || ev.code === 'Space') {
    ev.preventDefault();
    if (screen === 'title' || screen === 'help') screen = 'play';
    else if (run.mode === 'complete') startLevel(run.levelIndex === LEVELS.length - 1 ? 0 : run.levelIndex + 1);
  } else if (ev.code === 'KeyE') {
    const m = adjacentMirror();
    if (m) { const events = []; toggleMirror(run, m.x, m.y, events); handleEvents(events); }
    else run.message = 'No mirror beside you. Stand next to one and press E.';
  } else if (ev.code === 'KeyR') {
    startLevel(run.levelIndex);
  } else if (ev.code === 'KeyH') {
    screen = screen === 'help' ? 'play' : 'help';
  } else if (/^Digit[1-6]$/.test(ev.code)) {
    startLevel(Number(ev.code.slice(5)) - 1);
  }
});

window.addEventListener('keyup', (ev) => held.delete(ev.code));

canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio();
  if (screen !== 'play') { screen = 'play'; return; }
  if (run.mode === 'complete') {
    startLevel(run.levelIndex === LEVELS.length - 1 ? 0 : run.levelIndex + 1);
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const mx = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const my = (ev.clientY - rect.top) * (canvas.height / rect.height);
  const geo = mazeGeometry(run);
  const tx = Math.floor((mx - geo.ox) / geo.tile);
  const ty = Math.floor((my - geo.oy) / geo.tile);
  if (tx < 0 || ty < 0 || tx >= geo.cols || ty >= geo.rows) return;
  if (run.mirrors.has(tx + ',' + ty)) {
    const events = [];
    if (toggleMirror(run, tx, ty, events)) { handleEvents(events); return; }
    const spots = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => ({ x: tx + dx, y: ty + dy }))
      .map((s) => findPath(run, s.x, s.y))
      .filter((p) => p.length)
      .sort((a, b) => a.length - b.length);
    if (spots.length) run.path = spots[0];
    return;
  }
  const path = findPath(run, tx, ty);
  if (path.length) run.path = path;
  else run.message = 'No lit path reaches there yet. A key or the beam may open it.';
});

function update(dt) {
  if (screen === 'play' && run.mode === 'play' && !shot) run.timeSec += dt;
  run.snareCooldown = Math.max(0, run.snareCooldown - dt);
  tickParticles(run, dt);
  const speed = 9;
  run.player.px += (run.player.x - run.player.px) * Math.min(1, dt * speed);
  run.player.py += (run.player.y - run.player.py) * Math.min(1, dt * speed);
  if (screen !== 'play' || run.mode !== 'play') return;
  stepCooldown -= dt;
  if (stepCooldown > 0) return;
  const events = [];
  let moved = false;
  for (const code of held) {
    const [dx, dy] = DIRS[code];
    moved = tryStep(run, dx, dy, events);
    break;
  }
  if (!moved && run.path.length) {
    const next = run.path[0];
    moved = tryStep(run, next.x - run.player.x, next.y - run.player.y, events);
    if (moved) run.path.shift();
    else run.path = [];
  }
  if (moved) {
    stepCooldown = 0.13;
    if (!events.length) playEvent('step');
  } else if (events.length) {
    stepCooldown = 0.22;
  }
  handleEvents(events);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawGame(ctx, run, now, screen);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

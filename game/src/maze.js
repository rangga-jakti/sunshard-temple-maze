// Core maze state: movement, keys and gates, crystals, mirrors and the beam.
import { TILE, SCORE, starsForRun } from './config.js';
import { LEVELS, findTiles } from './levels.js';

export function createRun(levelIndex) {
  const level = LEVELS[levelIndex];
  const grid = level.rows.map((row) => [...row]);
  const start = findTiles(level, TILE.START)[0];
  const mirrors = new Map();
  level.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === TILE.MIRROR_SLASH) mirrors.set(x + ',' + y, '/');
    if (ch === TILE.MIRROR_BACK) mirrors.set(x + ',' + y, '\\');
  }));
  const run = {
    levelIndex, level, grid, mirrors,
    player: { x: start.x, y: start.y, px: start.x, py: start.y, face: 1 },
    explored: new Set(), trail: new Set(),
    keys: new Set(), crystals: new Set(), crystalTotal: findTiles(level, TILE.CRYSTAL).length,
    timeSec: 0, moves: 0, score: 0, sunOpen: false, beam: [],
    message: level.objective, mode: 'play', path: [], snareCooldown: 0,
    particles: [], finishedAt: null,
  };
  revealAround(run, start.x, start.y, 3);
  run.trail.add(start.x + ',' + start.y);
  updateBeam(run);
  return run;
}

export function tileAt(run, x, y) {
  if (y < 0 || y >= run.grid.length || x < 0 || x >= run.grid[0].length) return TILE.WALL;
  return run.grid[y][x];
}

export function revealAround(run, cx, cy, radius) {
  for (let y = cy - radius; y <= cy + radius; y++) {
    for (let x = cx - radius; x <= cx + radius; x++) {
      const inside = x >= 0 && y >= 0 && x < run.grid[0].length && y < run.grid.length;
      if (inside && Math.abs(x - cx) + Math.abs(y - cy) <= radius + 1) run.explored.add(x + ',' + y);
    }
  }
}

function isPassable(run, x, y) {
  const ch = tileAt(run, x, y);
  if (ch === TILE.WALL || ch === TILE.EMITTER || ch === TILE.RECEIVER) return false;
  if (ch === TILE.MIRROR_SLASH || ch === TILE.MIRROR_BACK) return false;
  if (ch === TILE.AMBER_GATE) return run.keys.has('amber');
  if (ch === TILE.TEAL_GATE) return run.keys.has('teal');
  if (ch === TILE.SUN_GATE) return run.sunOpen;
  return true;
}

export function tryStep(run, dx, dy, events) {
  const nx = run.player.x + dx;
  const ny = run.player.y + dy;
  run.player.face = dx !== 0 ? dx : run.player.face;
  const ch = tileAt(run, nx, ny);
  if (!isPassable(run, nx, ny)) {
    if (ch === TILE.AMBER_GATE) run.message = 'Amber Gate: you need the Amber Key.';
    else if (ch === TILE.TEAL_GATE) run.message = 'Teal Gate: you need the Teal Key.';
    else if (ch === TILE.SUN_GATE) run.message = 'Sun Gate: bend sunlight onto the receiver crystal.';
    else if (ch === TILE.MIRROR_SLASH || ch === TILE.MIRROR_BACK) run.message = 'Stone mirror: press E or click it to turn it.';
    events.push('bump');
    return false;
  }
  run.player.x = nx;
  run.player.y = ny;
  run.moves += 1;
  run.trail.add(nx + ',' + ny);
  revealAround(run, nx, ny, 3);
  collectTile(run, nx, ny, ch, events);
  return true;
}

function collectTile(run, x, y, ch, events) {
  if (ch === TILE.AMBER_KEY || ch === TILE.TEAL_KEY) {
    const kind = ch === TILE.AMBER_KEY ? 'amber' : 'teal';
    run.keys.add(kind);
    run.grid[y][x] = TILE.FLOOR;
    run.score += SCORE.key;
    run.message = (kind === 'amber' ? 'Amber' : 'Teal') + ' Key claimed. Its gate will open.';
    burst(run, x, y, kind === 'amber' ? '#ff9f2e' : '#2ee6c8', 14);
    events.push('key');
  } else if (ch === TILE.AMBER_GATE || ch === TILE.TEAL_GATE) {
    run.grid[y][x] = TILE.FLOOR;
    run.message = 'The gate grinds open in a wash of light.';
    burst(run, x, y, '#ffc94d', 18);
    events.push('gate');
  } else if (ch === TILE.CRYSTAL) {
    run.crystals.add(x + ',' + y);
    run.grid[y][x] = TILE.FLOOR;
    run.score += SCORE.crystal;
    run.message = 'Sunshard ' + run.crystals.size + ' of ' + run.crystalTotal + ' gathered.';
    burst(run, x, y, '#ffe9a8', 16);
    events.push('crystal');
  } else if (ch === TILE.SNARE && run.snareCooldown <= 0) {
    run.timeSec += SCORE.snarePenaltySec;
    run.snareCooldown = 2;
    run.message = 'Shadow snare! The dark steals ' + SCORE.snarePenaltySec + ' seconds.';
    burst(run, x, y, '#b388ff', 12);
    events.push('snare');
  } else if (ch === TILE.EXIT) {
    finishLevel(run, events);
  }
}

function finishLevel(run, events) {
  run.mode = 'complete';
  run.finishedAt = run.timeSec;
  const parBonus = Math.max(0, Math.round((run.level.parSec - run.timeSec) * SCORE.parBonusPerSec));
  run.score += parBonus;
  run.stars = starsForRun(run.timeSec, run.level.parSec, run.crystals.size, run.crystalTotal);
  run.message = 'Exit reached. The temple exhales gold.';
  burst(run, run.player.x, run.player.y, '#2eff8f', 42);
  events.push('win');
}

export function toggleMirror(run, x, y, events) {
  const id = x + ',' + y;
  if (!run.mirrors.has(id)) return false;
  if (Math.abs(x - run.player.x) + Math.abs(y - run.player.y) !== 1) {
    run.message = 'Stand beside a stone mirror to turn it.';
    return false;
  }
  run.mirrors.set(id, run.mirrors.get(id) === '/' ? '\\' : '/');
  run.moves += 1;
  const wasOpen = run.sunOpen;
  updateBeam(run);
  if (run.sunOpen && !wasOpen) {
    run.score += SCORE.mirrorLit;
    run.message = 'Sunlight strikes the receiver. The Sun Gate opens!';
    burst(run, x, y, '#ffc94d', 26);
    events.push('sun');
  } else {
    run.message = run.sunOpen ? 'The beam still holds the Sun Gate open.' : 'The mirror turns. The beam seeks a receiver.';
    events.push('mirror');
  }
  return true;
}

export function updateBeam(run) {
  run.beam = [];
  const emitter = findTiles(run.level, TILE.EMITTER)[0];
  if (!emitter) { run.sunOpen = false; return; }
  let [dx, dy] = run.level.beamDir;
  let x = emitter.x;
  let y = emitter.y;
  run.beam.push({ x, y });
  for (let step = 0; step < 240; step++) {
    x += dx; y += dy;
    const ch = tileAt(run, x, y);
    run.beam.push({ x, y });
    if (ch === TILE.RECEIVER) { run.sunOpen = true; return; }
    if (ch === TILE.WALL || ch === TILE.EMITTER) break;
    const mirror = run.mirrors.get(x + ',' + y);
    if (mirror === '/') { const t = dx; dx = -dy; dy = -t; }
    else if (mirror === '\\') { const t = dx; dx = dy; dy = t; }
    else if (ch === TILE.MIRROR_SLASH || ch === TILE.MIRROR_BACK) break;
  }
  run.sunOpen = false;
}

export function findPath(run, tx, ty) {
  const start = run.player.x + ',' + run.player.y;
  const prev = new Map([[start, null]]);
  const queue = [{ x: run.player.x, y: run.player.y }];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.x === tx && cur.y === ty) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const id = nx + ',' + ny;
      if (!prev.has(id) && isPassable(run, nx, ny)) {
        prev.set(id, cur.x + ',' + cur.y);
        queue.push({ x: nx, y: ny });
      }
    }
  }
  const target = tx + ',' + ty;
  if (!prev.has(target)) return [];
  const path = [];
  let cur = target;
  while (cur && cur !== start) {
    const [x, y] = cur.split(',').map(Number);
    path.unshift({ x, y });
    cur = prev.get(cur);
  }
  return path;
}

export function burst(run, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 5) * 0.37;
    run.particles.push({
      x: x + 0.5, y: y + 0.5,
      vx: Math.cos(angle) * (0.7 + (i % 4) * 0.35),
      vy: Math.sin(angle) * (0.7 + (i % 3) * 0.35) - 0.4,
      life: 0.9, color,
    });
  }
}

export function tickParticles(run, dt) {
  for (const p of run.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 1.6 * dt; p.life -= dt;
  }
  run.particles = run.particles.filter((p) => p.life > 0);
}

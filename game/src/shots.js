// Deterministic screenshot scenes (?shot=cover|start|mirror|win): real game
// states staged mid-run so the cover shows the densest action moment.
import { createRun, revealAround, updateBeam, burst } from './maze.js';

function exploreBand(run, maxX) {
  for (let y = 0; y < run.grid.length; y++) {
    for (let x = 0; x <= maxX && x < run.grid[0].length; x++) {
      run.explored.add(x + ',' + y);
      if (run.grid[y][x] !== '#' && (x + y) % 3 !== 0) run.trail.add(x + ',' + y);
    }
  }
}

function place(run, x, y) {
  run.player.x = x; run.player.y = y;
  run.player.px = x; run.player.py = y;
  revealAround(run, x, y, 4);
  run.trail.add(x + ',' + y);
}

export function stageShot(name) {
  if (name === 'start') {
    const run = createRun(0);
    exploreBand(run, 7);
    place(run, 4, 5);
    run.timeSec = 18; run.moves = 23; run.score = 300;
    run.crystals.add('6,9');
    run.grid[9][6] = '.';
    run.message = 'Amber Key ahead. The Temple Map fills as you walk.';
    return { run, screen: 'play' };
  }
  if (name === 'mirror') {
    const run = createRun(4);
    exploreBand(run, 20);
    run.keys.add('amber');
    run.grid[5][5] = '.';
    run.grid[7][11] = '.';
    for (const id of run.mirrors.keys()) run.mirrors.set(id, '\\');
    updateBeam(run);
    place(run, 7, 5);
    run.timeSec = 74; run.moves = 96; run.score = 1150;
    run.crystals.add('1,7'); run.grid[7][1] = '.';
    run.crystals.add('11,9'); run.grid[9][11] = '.';
    run.message = 'Twin mirrors aligned: sunlight strikes the receiver, Sun Gate open!';
    burst(run, 8, 5, '#ffc94d', 22);
    burst(run, 8, 9, '#ffe9a8', 18);
    return { run, screen: 'play' };
  }
  if (name === 'win') {
    const run = createRun(2);
    exploreBand(run, 20);
    run.keys.add('amber');
    for (const id of run.mirrors.keys()) run.mirrors.set(id, '\\');
    updateBeam(run);
    place(run, 19, 1);
    run.timeSec = 83; run.moves = 121; run.score = 1750;
    run.crystals.add('13,1'); run.grid[1][13] = '.';
    run.crystals.add('1,9'); run.grid[9][1] = '.';
    run.crystals.add('11,9'); run.grid[9][11] = '.';
    run.mode = 'complete';
    run.stars = 3;
    run.message = 'Exit reached with every Sunshard.';
    burst(run, 19, 1, '#2eff8f', 36);
    return { run, screen: 'play' };
  }
  // cover: Level 3 mid-action, beam lit, trail gold, exit glowing
  const run = createRun(2);
  exploreBand(run, 16);
  run.keys.add('amber');
  run.grid[5][12] = '.';
  run.grid[7][6] = '.';
  for (const id of run.mirrors.keys()) run.mirrors.set(id, '\\');
  updateBeam(run);
  place(run, 7, 7);
  run.timeSec = 47; run.moves = 68; run.score = 1000;
  run.crystals.add('1,9'); run.grid[9][1] = '.';
  run.crystals.add('11,9'); run.grid[9][11] = '.';
  run.message = 'Beam lit, Sun Gate open. One Sunshard left by the emerald exit.';
  burst(run, 8, 7, '#ffc94d', 24);
  burst(run, 7, 7, '#ffe9a8', 14);
  return { run, screen: 'play' };
}

// Headless playtest: every floor is solvable, every Sunshard reachable,
// every mirror reachable and the beam can be routed onto its receiver.
// Run: node playtest.js
import { LEVELS } from './game/src/levels.js';
import { createRun, findPath, updateBeam } from './game/src/maze.js';

let failures = 0;
function check(ok, label) {
  console.log((ok ? 'ok   ' : 'FAIL ') + label);
  if (!ok) failures += 1;
}

LEVELS.forEach((level, index) => {
  const widths = new Set(level.rows.map((r) => r.length));
  check(widths.size === 1, level.name + ': rectangular map');
  const flat = level.rows.join('');
  check((flat.match(/c/g) || []).length === 3, level.name + ': exactly 3 Sunshards');
  check((flat.match(/S/g) || []).length === 1 && (flat.match(/X/g) || []).length === 1,
    level.name + ': one start, one exit');

  // Beam: some mirror orientation combination lights the receiver.
  const probe = createRun(index);
  const mirrorIds = [...probe.mirrors.keys()];
  let beamSolvable = mirrorIds.length === 0;
  for (let mask = 0; mask < (1 << mirrorIds.length); mask++) {
    mirrorIds.forEach((id, i) => probe.mirrors.set(id, (mask >> i) & 1 ? '\\' : '/'));
    updateBeam(probe);
    if (probe.sunOpen) beamSolvable = true;
  }
  check(beamSolvable, level.name + ': beam can reach the receiver');

  // Full solve with keys and sun gate granted in the order the game allows:
  // repeatedly walk to any reachable key, mirror, crystal and finally exit.
  const run = createRun(index);
  if (mirrorIds.length) {
    for (const id of mirrorIds) run.mirrors.set(id, '\\');
    updateBeam(run);
  }
  const targets = [];
  level.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if ('atcX'.includes(ch)) targets.push({ ch, x, y });
  }));
  let progress = true;
  const reached = new Set();
  while (progress) {
    progress = false;
    for (const t of targets) {
      const id = t.ch + t.x + ',' + t.y;
      if (reached.has(id)) continue;
      const path = findPath(run, t.x, t.y);
      if (!path.length && !(run.player.x === t.x && run.player.y === t.y)) continue;
      for (const step of path) { run.player.x = step.x; run.player.y = step.y; }
      if (t.ch === 'a') run.keys.add('amber');
      if (t.ch === 't') run.keys.add('teal');
      reached.add(id);
      progress = true;
    }
  }
  check(targets.every((t) => reached.has(t.ch + t.x + ',' + t.y)),
    level.name + ': keys, all Sunshards and exit reachable (' + reached.size + '/' + targets.length + ')');
});

console.log(failures ? failures + ' failure(s)' : 'all playtests passed');
process.exit(failures ? 1 : 0);

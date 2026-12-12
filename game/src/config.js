// Sunshard Temple: shared constants for the maze, the light and the HUD.
export const TILE = {
  WALL: '#', FLOOR: '.', START: 'S', EXIT: 'X',
  AMBER_KEY: 'a', AMBER_GATE: 'A', TEAL_KEY: 't', TEAL_GATE: 'T',
  CRYSTAL: 'c', MIRROR_SLASH: 'M', MIRROR_BACK: 'W',
  EMITTER: 'E', RECEIVER: 'R', SUN_GATE: 'G', SNARE: 's',
};

export const PALETTE = {
  abyss: '#0b1026', shadowFloor: '#1c2450', shadowFloorAlt: '#232c5e',
  exploredFloor: '#4a3a63', exploredGlow: '#8a6a3b',
  wallTop: '#5b4a8a', wallTopLit: '#8f76c4', wallFace: '#2c2150',
  wallEdge: '#c9a86a', gold: '#ffc94d', goldBright: '#ffe9a8',
  amber: '#ff9f2e', teal: '#2ee6c8', emerald: '#2eff8f',
  violet: '#b388ff', ink: '#f4ead2', muted: '#a99fd0',
};

export const KEY_COLORS = {
  amber: { key: TILE.AMBER_KEY, gate: TILE.AMBER_GATE, color: PALETTE.amber, label: 'Amber' },
  teal: { key: TILE.TEAL_KEY, gate: TILE.TEAL_GATE, color: PALETTE.teal, label: 'Teal' },
};

export const VIEW = { width: 1280, height: 720, mazeX: 28, mazeY: 108, mazeW: 884, mazeH: 572 };

export const SCORE = { crystal: 300, key: 150, mirrorLit: 400, snarePenaltySec: 4, parBonusPerSec: 5 };

export function formatTime(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

export function starsForRun(seconds, parSec, crystals, crystalTotal) {
  let stars = 1;
  if (seconds <= parSec * 1.35) stars = 2;
  if (seconds <= parSec && crystals >= crystalTotal) stars = 3;
  return stars;
}

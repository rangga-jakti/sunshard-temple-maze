// All drawing: pseudo-3D temple walls, lantern light, beam, HUD and minimap.
import { TILE, PALETTE, VIEW, formatTime } from './config.js';
import { LEVELS } from './levels.js';

export function mazeGeometry(run) {
  const cols = run.grid[0].length;
  const rows = run.grid.length;
  const tile = Math.min(VIEW.mazeW / cols, VIEW.mazeH / rows);
  return {
    tile, cols, rows,
    ox: VIEW.mazeX + (VIEW.mazeW - tile * cols) / 2,
    oy: VIEW.mazeY + (VIEW.mazeH - tile * rows) / 2,
  };
}

export function drawGame(ctx, run, now, screen) {
  drawBackdrop(ctx, now);
  drawHeader(ctx, run);
  const geo = mazeGeometry(run);
  drawMazePanel(ctx, geo);
  drawFloors(ctx, run, geo, now);
  drawBeam(ctx, run, geo, now);
  drawTiles(ctx, run, geo, now);
  drawPlayer(ctx, run, geo, now);
  drawParticles(ctx, run, geo);
  drawLanternLight(ctx, run, geo, now);
  drawSidebar(ctx, run, now);
  if (screen === 'title') drawTitle(ctx, run, now);
  if (run.mode === 'complete') drawComplete(ctx, run);
  if (screen === 'help') drawHelp(ctx);
}

function drawBackdrop(ctx, now) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#171233');
  g.addColorStop(0.55, PALETTE.abyss);
  g.addColorStop(1, '#070a1d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173 + 41) % VIEW.width;
    const y = (i * 97 + 23) % VIEW.height;
    ctx.globalAlpha = 0.16 + 0.14 * Math.sin(now * 0.001 + i);
    ctx.fillStyle = i % 5 ? '#cdbfff' : PALETTE.gold;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function chip(ctx, x, y, w, label, value, color) {
  ctx.fillStyle = 'rgba(24,18,58,0.92)';
  roundRect(ctx, x, y, w, 46, 10); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText(label, x + 12, y + 17);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(value, x + 12, y + 39);
}

function drawHeader(ctx, run) {
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText('SUNSHARD TEMPLE', 28, 44);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Level ' + (run.levelIndex + 1) + ' of ' + LEVELS.length + '  ·  ' + run.level.name, 30, 68);
  chip(ctx, 520, 18, 128, 'TIME', formatTime(run.timeSec), PALETTE.gold);
  chip(ctx, 660, 18, 128, 'MOVES', String(run.moves), PALETTE.violet);
  chip(ctx, 800, 18, 150, 'SUNSHARDS', '◆ ' + run.crystals.size + ' / ' + run.crystalTotal, PALETTE.goldBright);
  chip(ctx, 962, 18, 128, 'SCORE', String(run.score), PALETTE.teal);
  chip(ctx, 1102, 18, 150, 'PAR', formatTime(run.level.parSec), PALETTE.emerald);
}

function drawMazePanel(ctx, geo) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#120e30';
  roundRect(ctx, VIEW.mazeX - 10, VIEW.mazeY - 10, VIEW.mazeW + 20, VIEW.mazeH + 20, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(201,168,106,0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, VIEW.mazeX - 10, VIEW.mazeY - 10, VIEW.mazeW + 20, VIEW.mazeH + 20, 16);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,201,77,0.05)';
  ctx.fillRect(geo.ox, geo.oy, geo.tile * geo.cols, geo.tile * geo.rows);
}

function drawFloors(ctx, run, geo, now) {
  const t = geo.tile;
  for (let y = 0; y < geo.rows; y++) {
    for (let x = 0; x < geo.cols; x++) {
      const px = geo.ox + x * t;
      const py = geo.oy + y * t;
      const seen = run.explored.has(x + ',' + y);
      const walked = run.trail.has(x + ',' + y);
      if (run.grid[y][x] === TILE.WALL) continue;
      ctx.fillStyle = walked ? '#7a5a30' : seen ? ((x + y) % 2 ? '#57432e' : '#604a33') : ((x + y) % 2 ? PALETTE.shadowFloor : PALETTE.shadowFloorAlt);
      ctx.fillRect(px, py, t, t);
      if (walked) {
        ctx.fillStyle = 'rgba(255,201,77,0.55)';
        ctx.beginPath();
        ctx.arc(px + t / 2, py + t / 2, t * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(10,8,32,0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, t - 1, t - 1);
      if ((x * 7 + y * 13) % 11 === 0) {
        ctx.fillStyle = 'rgba(201,168,106,0.20)';
        ctx.fillRect(px + t * 0.42, py + t * 0.42, t * 0.16, t * 0.16);
      }
    }
  }
  void now;
}

function drawTiles(ctx, run, geo, now) {
  const t = geo.tile;
  for (let y = 0; y < geo.rows; y++) {
    for (let x = 0; x < geo.cols; x++) {
      const ch = run.grid[y][x];
      const px = geo.ox + x * t;
      const py = geo.oy + y * t;
      const seen = run.explored.has(x + ',' + y);
      if (ch === TILE.WALL) drawWall(ctx, run, geo, x, y, seen);
      else if (ch === TILE.EXIT) drawExit(ctx, px, py, t, now);
      else if (ch === TILE.CRYSTAL) drawCrystal(ctx, px, py, t, now, PALETTE.goldBright);
      else if (ch === TILE.AMBER_KEY) drawKey(ctx, px, py, t, PALETTE.amber, now);
      else if (ch === TILE.TEAL_KEY) drawKey(ctx, px, py, t, PALETTE.teal, now);
      else if (ch === TILE.AMBER_GATE) drawGate(ctx, px, py, t, PALETTE.amber, 'AMBER');
      else if (ch === TILE.TEAL_GATE) drawGate(ctx, px, py, t, PALETTE.teal, 'TEAL');
      else if (ch === TILE.SUN_GATE) drawGate(ctx, px, py, t, run.sunOpen ? PALETTE.emerald : PALETTE.gold, 'SUN');
      else if (ch === TILE.EMITTER) drawEmitter(ctx, px, py, t, now);
      else if (ch === TILE.RECEIVER) drawReceiver(ctx, px, py, t, now, run.sunOpen);
      else if (ch === TILE.MIRROR_SLASH || ch === TILE.MIRROR_BACK) drawMirror(ctx, px, py, t, run.mirrors.get(x + ',' + y), now);
      else if (ch === TILE.SNARE) drawSnare(ctx, px, py, t, now);
      else if (ch === TILE.START) drawStart(ctx, px, py, t);
    }
  }
}

function drawWall(ctx, run, geo, x, y, seen) {
  const t = geo.tile;
  const px = geo.ox + x * t;
  const py = geo.oy + y * t;
  const lift = t * 0.20;
  const belowOpen = y + 1 < geo.rows && run.grid[y + 1][x] !== TILE.WALL;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(px + 3, py + t - 2, t, 6);
  if (belowOpen) {
    ctx.fillStyle = seen ? '#3a2a63' : PALETTE.wallFace;
    ctx.fillRect(px, py + t - lift, t, lift + 4);
    ctx.fillStyle = 'rgba(201,168,106,0.5)';
    ctx.fillRect(px, py + t - lift, t, 2);
  }
  const g = ctx.createLinearGradient(px, py, px, py + t);
  g.addColorStop(0, seen ? '#5d4896' : '#43337a');
  g.addColorStop(1, seen ? '#3d2c68' : '#2e2260');
  ctx.fillStyle = g;
  ctx.fillRect(px + 1, py + 1 - lift * 0.35, t - 2, t - 2);
  ctx.strokeStyle = 'rgba(20,14,48,0.8)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 1.5, py + 0.5 - lift * 0.35, t - 3, t - 3);
  ctx.strokeStyle = 'rgba(255,233,168,0.28)';
  ctx.beginPath();
  ctx.moveTo(px + 2, py + 2 - lift * 0.35);
  ctx.lineTo(px + t - 2, py + 2 - lift * 0.35);
  ctx.stroke();
  if ((x * 5 + y * 9) % 7 === 0) {
    ctx.fillStyle = 'rgba(46,230,200,0.35)';
    ctx.beginPath();
    ctx.arc(px + t * 0.72, py + t * 0.34, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawExit(ctx, px, py, t, now) {
  const pulse = 0.75 + 0.25 * Math.sin(now * 0.005);
  ctx.save();
  ctx.shadowColor = PALETTE.emerald;
  ctx.shadowBlur = 24 * pulse;
  ctx.fillStyle = '#063d2a';
  roundRect(ctx, px + 3, py - 4, t - 6, t + 6, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.emerald; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(46,255,143,0.75)';
  ctx.beginPath();
  ctx.ellipse(px + t / 2, py + t / 2, t * 0.20, t * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  label(ctx, px + t / 2, py - 8, 'EXIT', PALETTE.emerald);
}

function drawCrystal(ctx, px, py, t, now, color) {
  const bob = Math.sin(now * 0.004 + px) * 2;
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = 16;
  ctx.fillStyle = color;
  diamond(ctx, px + t / 2, py + t / 2 + bob, t * 0.20, t * 0.32);
  ctx.fillStyle = '#fff8dd';
  diamond(ctx, px + t / 2, py + t / 2 + bob, t * 0.09, t * 0.17);
  ctx.restore();
}

function drawKey(ctx, px, py, t, color, now) {
  const bob = Math.sin(now * 0.004 + py) * 2;
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = 15;
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(px + t * 0.38, py + t * 0.42 + bob, t * 0.16, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px + t * 0.50, py + t * 0.54 + bob);
  ctx.lineTo(px + t * 0.78, py + t * 0.80 + bob);
  ctx.moveTo(px + t * 0.66, py + t * 0.68 + bob);
  ctx.lineTo(px + t * 0.80, py + t * 0.60 + bob);
  ctx.stroke();
  ctx.restore();
}

function drawGate(ctx, px, py, t, color, text) {
  ctx.fillStyle = '#241a4d';
  ctx.fillRect(px + 2, py - 3, t - 4, t + 5);
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.strokeRect(px + 3, py - 2, t - 6, t + 3);
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(px + (t / 4) * i, py);
    ctx.lineTo(px + (t / 4) * i, py + t);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(px + t / 2, py + t / 2, 5, 0, Math.PI * 2); ctx.fill();
  label(ctx, px + t / 2, py - 7, text, color);
}

function drawEmitter(ctx, px, py, t, now) {
  ctx.save();
  ctx.shadowColor = PALETTE.gold; ctx.shadowBlur = 22;
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(px + t / 2, py + t / 2, t * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + now * 0.0006;
    ctx.beginPath();
    ctx.moveTo(px + t / 2 + Math.cos(a) * t * 0.30, py + t / 2 + Math.sin(a) * t * 0.30);
    ctx.lineTo(px + t / 2 + Math.cos(a) * t * 0.42, py + t / 2 + Math.sin(a) * t * 0.42);
    ctx.stroke();
  }
  ctx.restore();
  label(ctx, px + t / 2, py - 7, 'SUN', PALETTE.gold);
}

function drawReceiver(ctx, px, py, t, now, lit) {
  drawCrystal(ctx, px, py, t, now, lit ? PALETTE.emerald : PALETTE.violet);
  label(ctx, px + t / 2, py - 7, lit ? 'LIT' : 'RECEIVER', lit ? PALETTE.emerald : PALETTE.violet);
}

function drawMirror(ctx, px, py, t, orientation, now) {
  ctx.fillStyle = '#4b3a78';
  roundRect(ctx, px + t * 0.16, py + t * 0.68, t * 0.68, t * 0.22, 4); ctx.fill();
  ctx.strokeStyle = PALETTE.wallEdge; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save();
  ctx.shadowColor = '#bfe9ff'; ctx.shadowBlur = 12 + 4 * Math.sin(now * 0.004);
  ctx.strokeStyle = '#dff4ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  if (orientation === '/') {
    ctx.moveTo(px + t * 0.24, py + t * 0.76);
    ctx.lineTo(px + t * 0.76, py + t * 0.20);
  } else {
    ctx.moveTo(px + t * 0.24, py + t * 0.20);
    ctx.lineTo(px + t * 0.76, py + t * 0.76);
  }
  ctx.stroke();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  label(ctx, px + t / 2, py - 7, 'MIRROR', '#bfe9ff');
}

function drawSnare(ctx, px, py, t, now) {
  ctx.strokeStyle = PALETTE.violet;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(now * 0.004 + i * 1.7) * 3;
    ctx.beginPath();
    ctx.moveTo(px + t * (0.22 + i * 0.18), py + t * 0.88);
    ctx.quadraticCurveTo(px + t * (0.18 + i * 0.2) + sway, py + t * 0.5, px + t * (0.30 + i * 0.16) + sway, py + t * 0.24);
    ctx.stroke();
  }
  label(ctx, px + t / 2, py - 7, '+4s', PALETTE.violet);
}

function drawStart(ctx, px, py, t) {
  ctx.strokeStyle = 'rgba(255,233,168,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px + t / 2, py + t / 2, t * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  label(ctx, px + t / 2, py - 7, 'START', PALETTE.goldBright);
}

function drawBeam(ctx, run, geo, now) {
  if (run.beam.length < 2) return;
  const t = geo.tile;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [width, style] of [[13, 'rgba(255,159,46,0.20)'], [7, 'rgba(255,201,77,0.55)'], [3, '#fff3c4']]) {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    run.beam.forEach((p, i) => {
      const x = geo.ox + (p.x + 0.5) * t;
      const y = geo.oy + (p.y + 0.5) * t;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  const spark = run.beam[Math.floor(now * 0.012) % run.beam.length];
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(geo.ox + (spark.x + 0.5) * t, geo.oy + (spark.y + 0.5) * t, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, run, geo, now) {
  const t = geo.tile;
  const cx = geo.ox + (run.player.px + 0.5) * t;
  const cy = geo.oy + (run.player.py + 0.5) * t;
  const bob = Math.sin(now * 0.008) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(cx, cy + t * 0.36, t * 0.30, t * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.shadowColor = PALETTE.gold; ctx.shadowBlur = 20;
  ctx.fillStyle = '#b8324f';
  ctx.beginPath();
  ctx.moveTo(cx, cy - t * 0.42 + bob);
  ctx.quadraticCurveTo(cx + t * 0.34, cy - t * 0.05 + bob, cx + t * 0.30, cy + t * 0.36);
  ctx.lineTo(cx - t * 0.30, cy + t * 0.36);
  ctx.quadraticCurveTo(cx - t * 0.34, cy - t * 0.05 + bob, cx, cy - t * 0.42 + bob);
  ctx.fill();
  ctx.fillStyle = '#ffd9b0';
  ctx.beginPath(); ctx.arc(cx, cy - t * 0.18 + bob, t * 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5b2a86';
  ctx.beginPath(); ctx.arc(cx, cy - t * 0.26 + bob, t * 0.19, Math.PI, Math.PI * 2); ctx.fill();
  const lx = cx + run.player.face * t * 0.38;
  const ly = cy + t * 0.10 + bob;
  ctx.strokeStyle = PALETTE.goldBright; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx + run.player.face * t * 0.18, cy + t * 0.02 + bob); ctx.lineTo(lx, ly - t * 0.14); ctx.stroke();
  ctx.fillStyle = PALETTE.goldBright;
  roundRect(ctx, lx - 7, ly - 8, 14, 18, 4); ctx.fill();
  ctx.fillStyle = '#fff8dd';
  ctx.beginPath(); ctx.arc(lx, ly + 1, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  label(ctx, cx, cy - t * 0.62, 'YOU', PALETTE.goldBright);
}

function drawParticles(ctx, run, geo) {
  const t = geo.tile;
  for (const p of run.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(geo.ox + p.x * t, geo.oy + p.y * t, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLanternLight(ctx, run, geo, now) {
  const t = geo.tile;
  const cx = geo.ox + (run.player.px + 0.5) * t;
  const cy = geo.oy + (run.player.py + 0.5) * t;
  const radius = t * (4.6 + 0.18 * Math.sin(now * 0.004));
  const g = ctx.createRadialGradient(cx, cy, t * 0.4, cx, cy, radius);
  g.addColorStop(0, 'rgba(255,201,77,0.30)');
  g.addColorStop(0.55, 'rgba(255,159,46,0.12)');
  g.addColorStop(1, 'rgba(255,159,46,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill();
}

function drawSidebar(ctx, run, now) {
  const x = 946;
  ctx.fillStyle = 'rgba(24,18,58,0.92)';
  roundRect(ctx, x, 108, 306, 572, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(201,168,106,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('TEMPLE MAP', x + 18, 138);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 12px system-ui, sans-serif';
  const pct = Math.min(100, Math.round((run.explored.size / (run.grid.length * run.grid[0].length)) * 100));
  ctx.fillText('explored ' + pct + '% · fills as you walk', x + 18, 158);
  drawMinimap(ctx, run, x + 18, 170, 270, 150, now);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('OBJECTIVE', x + 18, 352);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 14px system-ui, sans-serif';
  wrapText(ctx, run.message, x + 18, 376, 270, 20, 4);
  const keyText = [...run.keys].map((k) => k === 'amber' ? 'Amber Key' : 'Teal Key').join(' · ') || 'no key yet';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('Keys: ' + keyText, x + 18, 466);
  ctx.fillText('Sun Gate: ' + (run.sunOpen ? 'OPEN' : run.beam.length ? 'beam not on receiver' : 'no beam here'), x + 18, 488);
  drawLegend(ctx, x + 18, 516);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.fillText('WASD / arrows move · click a tile to walk', x + 18, 640);
  ctx.fillText('E turn mirror · R restart · 1-6 levels · H help', x + 18, 660);
}

function drawMinimap(ctx, run, x, y, w, h, now) {
  const cols = run.grid[0].length;
  const rows = run.grid.length;
  const t = Math.min(w / cols, h / rows);
  const ox = x + (w - t * cols) / 2;
  const oy = y + (h - t * rows) / 2;
  ctx.fillStyle = '#0d0a28';
  roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 10); ctx.fill();
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      if (!run.explored.has(gx + ',' + gy)) continue;
      const ch = run.grid[gy][gx];
      ctx.fillStyle = ch === TILE.WALL ? '#6a559e'
        : run.trail.has(gx + ',' + gy) ? PALETTE.gold
        : ch === TILE.EXIT ? PALETTE.emerald
        : ch === TILE.CRYSTAL ? PALETTE.goldBright
        : ch === TILE.AMBER_KEY || ch === TILE.AMBER_GATE ? PALETTE.amber
        : ch === TILE.TEAL_KEY || ch === TILE.TEAL_GATE ? PALETTE.teal
        : '#3d3468';
      ctx.fillRect(ox + gx * t + 0.5, oy + gy * t + 0.5, t - 1, t - 1);
    }
  }
  if (Math.sin(now * 0.006) > -0.4) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ox + (run.player.x + 0.5) * t, oy + (run.player.y + 0.5) * t, Math.max(3, t * 0.34), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLegend(ctx, x, y) {
  const items = [
    [PALETTE.emerald, 'Exit'], [PALETTE.goldBright, 'Sunshard'],
    [PALETTE.amber, 'Amber'], [PALETTE.teal, 'Teal'],
    ['#bfe9ff', 'Mirror'], [PALETTE.violet, 'Snare +4s'],
  ];
  ctx.font = '700 12px system-ui, sans-serif';
  items.forEach(([color, text], i) => {
    const lx = x + (i % 3) * 92;
    const ly = y + Math.floor(i / 3) * 24;
    ctx.fillStyle = color;
    diamond(ctx, lx + 7, ly - 4, 6, 8);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(text, lx + 18, ly);
  });
}

function drawTitle(ctx, run, now) {
  overlay(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '900 64px Georgia, serif';
  ctx.fillText('SUNSHARD TEMPLE', VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText('A light-and-shadow maze: keys, stone mirrors and a beam of sun.', VIEW.width / 2, 292);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('6 hand-crafted floors · 3 Sunshards each · timed and counted runs', VIEW.width / 2, 326);
  ctx.fillStyle = Math.sin(now * 0.005) > 0 ? PALETTE.emerald : PALETTE.goldBright;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to play', VIEW.width / 2, 404);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('WASD / arrows / click to move · E turns a mirror · H help', VIEW.width / 2, 444);
  ctx.textAlign = 'left';
  void run;
}

function drawComplete(ctx, run) {
  overlay(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.emerald;
  ctx.font = '900 52px Georgia, serif';
  ctx.fillText(run.levelIndex === LEVELS.length - 1 ? 'THRONE CLAIMED' : 'EXIT REACHED', VIEW.width / 2, 238);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('★'.repeat(run.stars || 1) + '☆'.repeat(3 - (run.stars || 1)), VIEW.width / 2, 296);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Time ' + formatTime(run.timeSec) + '  ·  Moves ' + run.moves + '  ·  Sunshards ' + run.crystals.size + '/' + run.crystalTotal + '  ·  Score ' + run.score, VIEW.width / 2, 348);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(run.levelIndex === LEVELS.length - 1 ? 'Press ENTER to play again from Level 1' : 'Press ENTER for Level ' + (run.levelIndex + 2), VIEW.width / 2, 402);
  ctx.textAlign = 'left';
}

function drawHelp(ctx) {
  overlay(ctx);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText('HOW TO PLAY', 390, 190);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 19px system-ui, sans-serif';
  const lines = [
    'Reach the emerald EXIT. Your lantern trail and the Temple Map',
    'fill in as you explore; every run is timed and counted.',
    '',
    'WASD / arrow keys move. Click any floor tile to walk there.',
    'Coloured keys open matching gates. Gather 3 Sunshards per floor.',
    'Stand beside a stone MIRROR and press E (or click it) to turn it:',
    'route the SUN beam onto the RECEIVER to open the Sun Gate.',
    'Shadow snares steal 4 seconds. Beat par with all shards for 3 stars.',
    '',
    'R restart floor · 1-6 jump to a floor · H close help',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 390, 238 + i * 30));
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(7,6,26,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(24,18,58,0.94)';
  roundRect(ctx, 290, 150, 700, 420, 22); ctx.fill();
  ctx.strokeStyle = PALETTE.wallEdge; ctx.lineWidth = 2; ctx.stroke();
}

function label(ctx, cx, y, text, color) {
  ctx.font = '800 10px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = 'rgba(10,8,32,0.82)';
  roundRect(ctx, cx - w / 2, y - 10, w, 14, 7); ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 1);
  ctx.textAlign = 'left';
}

function diamond(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      line = word;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

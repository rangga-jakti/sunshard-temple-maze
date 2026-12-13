# SUNSHARD: turn stone mirrors to bend sunlight onto the crystal and hold the Sun Gate open. 6 floors, 18 Sunshards, amber and teal keys, shadow snares, par times, 3-star scoring.

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/rangga-jakti/sunshard-temple-maze/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/rangga-jakti/sunshard-temple-maze/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

An original browser maze game. You are a lantern explorer in a violet
underground temple where warm gold light pushes back blue shadow: six
hand-crafted floors, amber and teal keys and gates, three Sunshards to
gather on every floor, and stone mirrors you turn to bend a beam of
sunlight onto a receiver crystal and open the Sun Gate. Your golden
trail and the Temple Map fill in as you explore, and every run is timed,
move-counted and scored against par.

No libraries, no network, no external assets: hand-written JavaScript,
canvas rendering and synthesized WebAudio sounds.

## How to play

Serve the game and open it in desktop Chrome:

```
node serve.ts
```

Then open http://localhost:8080. `?shot=cover|start|mirror|win` stages
the deterministic screenshot scenes used for the entry screenshots.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move through the maze |
| Click a floor tile | Walk there (pathfinding) |
| E, or click a mirror | Turn a stone mirror beside you |
| R | Restart the floor |
| 1-6 | Jump to a floor |
| H | Help |
| Enter | Start, or next floor after reaching the exit |

## The temple

- **Six floors, harder for a reason**: Hall of First Light (amber key),
  The Mirror Court (first beam), Vault of Two Suns (key then beam),
  Teal Deep (shadow snares steal 4 seconds), Twin Mirrors (route the
  beam around two corners), The Sunshard Throne (both keys, the mirror,
  every shard).
- **The mirror beam is the signature**: sunlight leaves the sun emitter
  in a straight line; turning a stone mirror between `/` and `\` bends
  it around corners. Only a beam resting on the receiver crystal holds
  the Sun Gate open, so a wrong turn costs you the route, not just time.
- **A map that fills as you go**: explored floor turns warm, your walked
  trail glows gold, and the Temple Map in the sidebar reveals itself
  tile by tile with your position blinking on it.
- **Timed and counted**: time, moves, Sunshards, score and par are
  always on screen; finishing under par with all three Sunshards earns
  three stars.
- **Readable in half a second**: the explorer, the emerald EXIT, keys,
  gates, mirrors and the beam are labelled and colour-coded against the
  violet walls, so player, goal and obstacle separate at a glance.

## Layout

- `game/` static game: `index.html`, `style.css`, and `src/` modules
  (`config`, `levels`, `maze` logic and beam, `render`, `audio`,
  `shots`, `main` loop and input), one clear job each.
- `main.ts` hands the entry in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` four real browser renders of the game itself.
- `playtest.js` proves every floor solvable: keys, all Sunshards, the
  exit and a beam solution on each floor (`node playtest.js`).

## License

MIT, see `LICENSE`.

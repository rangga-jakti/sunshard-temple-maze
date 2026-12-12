// Six hand-crafted temple floors. Legend: # wall, S start, X exit portal,
// a/A amber key and gate, t/T teal key and gate, c sunshard crystal,
// E sun emitter, M/W stone mirrors (slash / backslash), R light receiver,
// G sun gate (opens when the beam reaches R), s shadow snare (+4s).
export const LEVELS = [
  {
    name: 'Hall of First Light', parSec: 55, beamDir: [1, 0],
    objective: 'Find the Amber Key, gather 3 Sunshards, reach the Emerald Exit.',
    rows: [
      '#####################',
      '#S....#.......#c..#X#',
      '#.##..#..###..#..##A#',
      '#..#.....#....#..#..#',
      '#..#.#####.####..#..#',
      '#....#...a....#.....#',
      '####.#.######.#####.#',
      '#c...#......#.....#.#',
      '#.#########.#.###.#.#',
      '#.....c.....#...#...#',
      '#####################',
    ],
  },
  {
    name: 'The Mirror Court', parSec: 70, beamDir: [1, 0],
    objective: 'Turn the stone mirror (E or click) so sunlight strikes the receiver.',
    rows: [
      '#####################',
      '#S....#.....c.#...#X#',
      '#.##..#..###..#..##G#',
      '#..#.....#....#..#..#',
      '#..#.#####.####..#..#',
      '#E......M...........#',
      '####.###.##########.#',
      '#c...#.....#......#.#',
      '#.####.#..#.####..#.#',
      '#......#R..c....#...#',
      '#####################',
    ],
  },
  {
    name: 'Vault of Two Suns', parSec: 95, beamDir: [1, 0],
    objective: 'Amber Key first, then bend the beam. The exit sleeps behind the Sun Gate.',
    rows: [
      '#####################',
      '#S...#......#c....#X#',
      '#.##.#.####.#.#.###G#',
      '#..#...#..#...#.....#',
      '#..###.#..#####.###.#',
      '#....#.#....a...#...#',
      '####.#.####.###.#.#.#',
      '#E....A.M.....#.#.#.#',
      '#..####..#.#####.#..#',
      '#c....#.R..c...#....#',
      '#####################',
    ],
  },
  {
    name: 'Teal Deep', parSec: 100, beamDir: [1, 0],
    objective: 'Shadow snares steal 4 seconds. The Teal Key guards the deep exit.',
    rows: [
      '#####################',
      '#S..#.......#c......#',
      '#.#.#.#####.#.#####.#',
      '#.#...#...#...#...#.#',
      '#.#####.#.#####.#.#.#',
      '#.....#.#..s....#.#X#',
      '#####.#.#######.#.#T#',
      '#c..#...#.....#...#.#',
      '#.#########.#####.#.#',
      '#....t....s.....c...#',
      '#####################',
    ],
  },
  {
    name: 'Twin Mirrors', parSec: 120, beamDir: [1, 0],
    objective: 'Two mirrors, one beam. Route the sunlight around the violet dark.',
    rows: [
      '#####################',
      '#S....#.....#c....#X#',
      '#.##..#..#..#..####G#',
      '#..#.....#..#....#..#',
      '#..#.#####..####.#..#',
      '#E...A..M...........#',
      '####.###.#########..#',
      '#c...#.....a...#....#',
      '#.####.#...#.####.#.#',
      '#......#M..c.......R#',
      '#####################',
    ],
  },
  {
    name: 'The Sunshard Throne', parSec: 150, beamDir: [1, 0],
    objective: 'Both keys, the mirror, every shard. Claim the throne of light.',
    rows: [
      '#####################',
      '#S...#......#c....#X#',
      '#.##.#.####.#.#.###G#',
      '#..#...#..#...#.....#',
      '#..###.#..#####.###T#',
      '#E...A.M..a.....#...#',
      '####.#..#######.#.#.#',
      '#c....#.....#...#.#.#',
      '#.####..#.####..#...#',
      '#....t.R.c....#.....#',
      '#####################',
    ],
  },
];

export function levelSize(level) {
  return { cols: level.rows[0].length, rows: level.rows.length };
}

export function findTiles(level, wanted) {
  const found = [];
  level.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => { if (ch === wanted) found.push({ x, y }); });
  });
  return found;
}

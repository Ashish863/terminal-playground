import readline from 'node:readline';

const map = [
  '################',
  '#..............#',
  '#.###.####.###.#',
  '#...#....#.....#',
  '#.#.####.#.###.#',
  '#.#......#...#.#',
  '#.####.#.###.#.#',
  '#......#.....#.#',
  '#.####.#####.#.#',
  '#......#.......#',
  '#.............E#',
  '################'
];

const width = Math.min(100, (process.stdout.columns ?? 100) - 1);
const height = Math.min(33, (process.stdout.rows ?? 40) - 3);
const fov = Math.PI / 3;
const shades = '@#%*+=:.';

let px = 1.5;
let py = 1.5;
let angle = 0;
let showMap = true;

function tile(x, y) {
  return map[Math.floor(y)]?.[Math.floor(x)] ?? '#';
}

function castRay(rayAngle) {
  for (let distance = 0.025; distance < 24; distance += 0.025) {
    const x = px + Math.cos(rayAngle) * distance;
    const y = py + Math.sin(rayAngle) * distance;
    const hit = tile(x, y);

    if (hit === '#' || hit === 'E') return { distance, hit };
  }
  return { distance: 24, hit: '#' };
}

function render() {
  const screen = Array.from({ length: height }, (_, y) =>
    Array(width).fill(y > height / 2 ? '.' : ' ')
  );

  for (let x = 0; x < width; x++) {
    const rayAngle = angle - fov / 2 + (x / width) * fov;
    const { distance, hit } = castRay(rayAngle);

    // Correct the fish-eye distortion.
    const depth = distance * Math.cos(rayAngle - angle);

    const wallHeight = Math.min(height, Math.floor(height / depth));
    const top = Math.floor((height - wallHeight) / 2);
    const bottom = top + wallHeight;
    const shade = shades[Math.min(shades.length - 1, Math.floor(depth))];

    for (let y = top; y < bottom; y++) {
      const brightness = Math.round(45 + 185 / (1 + depth * 0.5));
screen[y][x] = hit === 'E'
  ? '\x1b[32m█\x1b[0m'
  : `\x1b[38;2;${Math.round(brightness * 0.6)};${Math.round(brightness * 0.8)};${brightness}m█\x1b[0m`;
    }
  }
const heading = ((Math.round(angle / (Math.PI / 2)) % 4) + 4) % 4;
const arrows = ['>', 'v', '<', '^'];
const directions = ['East', 'South', 'West', 'North'];

  if (showMap) {
    for (let y = 0; y < map.length && y < height; y++) {
      for (let x = 0; x < map[y].length && x < width; x++) {
        screen[y][x] = map[y][x];
      }
    }
    if (Math.floor(px) < width && Math.floor(py) < height) {
     screen[Math.floor(py)][Math.floor(px)] =
  `\x1b[33m${arrows[heading]}\x1b[0m`;
    }
  }

  const controls = 'W/S: move | A/D: strafe | Arrows: turn | M: map | Q: quit';
  process.stdout.write(
  '\x1b[H' + screen.map(row => row.join('')).join('\n') +
  '\n' + controls.slice(0, width) +
  '\nFacing: ' + directions[heading] + '     \x1b[K'
);
}

function move(direction, amount) {
  const x = px + Math.cos(direction) * amount;
  const y = py + Math.sin(direction) * amount;

  // Resolve each axis separately to slide along walls.
  if (tile(x, py) !== '#') px = x;
  if (tile(px, y) !== '#') py = y;

  if (tile(px, py) === 'E') quit('You escaped the maze!');
}

function quit(message = '') {
  process.stdin.setRawMode(false);
  process.stdout.write('\x1b[?25h\x1b[0m\n' + message + '\n');
  process.exit(0);
}

readline.emitKeypressEvents(process.stdin);
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdout.write('\x1b[2J\x1b[?25l');

process.stdin.on('keypress', (_, key) => {
  if (key.name === 'w' || key.name === 'up') move(angle, 0.2);
  if (key.name === 's' || key.name === 'down') move(angle, -0.2);
  if (key.name === 'a') move(angle - Math.PI / 2, 0.2);
  if (key.name === 'd') move(angle + Math.PI / 2, 0.2);
  if (key.name === 'left') angle -= 0.12;
  if (key.name === 'right') angle += 0.12;
  if (key.name === 'm') showMap = !showMap;
  if (key.name === 'q' || (key.ctrl && key.name === 'c')) quit();
  render();
});

process.on('SIGINT', () => quit());
render();
import readline from 'node:readline';

const width = Math.min(90, (process.stdout.columns ?? 90) - 1);
const height = Math.min(30, (process.stdout.rows ?? 35) - 3);
const grid = new Uint8Array(width * height);

let emitter = Math.floor(width / 2);
let pouring = true;

const index = (x, y) => y * width + x;

function reset() {
  grid.fill(0);

  // Floor
  for (let x = 0; x < width; x++) {
    grid[index(x, height - 1)] = 2;
  }

  // Two obstacles
  for (let x = 3; x < width * 0.52; x++) {
    grid[index(x, Math.floor(height * 0.45))] = 2;
  }
  for (let x = Math.floor(width * 0.48); x < width - 3; x++) {
    grid[index(x, Math.floor(height * 0.7))] = 2;
  }
}

function empty(x, y) {
  return x >= 0 && x < width && y < height &&
    grid[index(x, y)] === 0;
}

function update() {
  if (pouring) {
    for (let x = emitter - 1; x <= emitter + 1; x++) {
      if (empty(x, 0)) grid[index(x, 0)] = 1;
    }
  }

  // Process bottom to top so each grain moves once per frame.
  for (let y = height - 2; y >= 0; y--) {
    const direction = Math.random() < 0.5 ? 1 : -1;

    for (let n = 0; n < width; n++) {
      const x = direction === 1 ? n : width - 1 - n;
      const i = index(x, y);
      if (grid[i] !== 1) continue;

      const diagonal = Math.random() < 0.5 ? -1 : 1;
      let nextX;

      if (empty(x, y + 1)) nextX = x;
      else if (empty(x + diagonal, y + 1)) nextX = x + diagonal;
      else if (empty(x - diagonal, y + 1)) nextX = x - diagonal;
      else continue;

      grid[i] = 0;
      grid[index(nextX, y + 1)] = 1;
    }
  }
}

function draw() {
  const rows = [];

  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      const cell = grid[index(x, y)];
      if (cell === 1) row += '\x1b[33m*\x1b[0m';
      else if (cell === 2) row += '\x1b[90m#\x1b[0m';
      else if (y === 0 && x === emitter) row += 'v';
      else row += ' ';
    }
    rows.push(row);
  }

  const controls = 'Arrows: move | Space: pour/stop | C: clear | Q: quit';
  process.stdout.write('\x1b[H' + rows.join('\n') + '\n' + controls.slice(0, width));
}

reset();
readline.emitKeypressEvents(process.stdin);
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdout.write('\x1b[2J\x1b[?25l');

const timer = setInterval(() => {
  update();
  draw();
}, 40);

function quit() {
  clearInterval(timer);
  process.stdin.setRawMode(false);
  process.stdout.write('\x1b[?25h\x1b[0m\n');
  process.exit(0);
}

process.stdin.on('keypress', (_, key) => {
  if (key.name === 'left') emitter = Math.max(1, emitter - 2);
  if (key.name === 'right') emitter = Math.min(width - 2, emitter + 2);
  if (key.name === 'space') pouring = !pouring;
  if (key.name === 'c' && !key.ctrl) reset();
  if (key.name === 'q' || (key.ctrl && key.name === 'c')) quit();
});

process.on('SIGINT', quit);
const width = Math.min(100, (process.stdout.columns ?? 100) - 1);
const height = Math.min(35, (process.stdout.rows ?? 40) - 2);
const scale = Math.min(width * 0.72, height * 1.4);
const shades = '.,-~:;=!*#$@';
const points = [];

// Generate the surface of a torus.
for (let t = 0; t < 2 * Math.PI; t += 0.07) {
  for (let p = 0; p < 2 * Math.PI; p += 0.035) {
    points.push({
      x: (2 + Math.cos(t)) * Math.cos(p),
      y: (2 + Math.cos(t)) * Math.sin(p),
      z: Math.sin(t),
      nx: Math.cos(t) * Math.cos(p),
      ny: Math.cos(t) * Math.sin(p),
      nz: Math.sin(t)
    });
  }
}

let a = 0.6;
let b = 0;

function draw() {
  const screen = Array(width * height).fill(' ');
  const depth = Array(width * height).fill(Infinity);

  const ca = Math.cos(a), sa = Math.sin(a);
  const cb = Math.cos(b), sb = Math.sin(b);

  function rotate(x, y, z) {
    const y1 = y * ca - z * sa;
    const z1 = y * sa + z * ca;
    return [x * cb + z1 * sb, y1, -x * sb + z1 * cb];
  }

  for (const point of points) {
    const [x, y, z] = rotate(point.x, point.y, point.z);
    const distance = z + 5;

    const sx = Math.round(width / 2 + scale * x / distance);
    const sy = Math.round(height / 2 - scale * y / (distance * 2));

    if (sx < 0 || sx >= width || sy < 0 || sy >= height) continue;

    const i = sy * width + sx;
    if (distance >= depth[i]) continue;

    depth[i] = distance;
    const [, ny, nz] = rotate(point.nx, point.ny, point.nz);
    const light = Math.max(0, (ny - nz) / Math.SQRT2);
    const index = Math.round(light * (shades.length - 1));
    screen[i] = shades[index];
  }

  const rows = [];
  for (let y = 0; y < height; y++) {
    rows.push(screen.slice(y * width, (y + 1) * width).join(''));
  }

  process.stdout.write('\x1b[H' + rows.join('\n'));

  a += 0.035;
  b += 0.025;
}

process.stdout.write('\x1b[2J\x1b[?25l');
const timer = setInterval(draw, 40);

process.on('SIGINT', () => {
  clearInterval(timer);
  process.stdout.write('\x1b[?25h\n');
  process.exit(0);
});
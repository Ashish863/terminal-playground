import sharp from 'sharp';
import { setTimeout as delay } from 'node:timers/promises';
const useColor = process.argv.includes('--color');
const chars = ' .,:;~+=*#%@';
async function render(imagePath) {
  const { data, info } = await sharp(imagePath)
  .autoOrient()
  .resize({ width: Math.min(150, (process.stdout.columns ?? 150) - 1) })
  .flatten({ background: '#000000' })
  .normalize()
  .toColourspace('srgb')
  .raw()
  .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  for (let y = 0; y < height; y += 2) {
    let row = '';

    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
      const corrected = Math.pow(brightness / 255, 0.65);
const index = Math.round(corrected * (chars.length - 1));
     const char = chars[index];

row += useColor
  ? `\x1b[38;2;${r};${g};${b}m${char}`
  : char;
    }

    console.log(row + (useColor ? '\x1b[0m' : ''));
    await delay(40);
  }
}

const imagePath = process.argv[2];

if (!imagePath) {
  console.error('Usage: node ascii.js <image-path>');
  process.exitCode = 1;
} else {
  try {
    await render(imagePath);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
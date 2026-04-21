const sharp = require('sharp');
const path = require('path');

const DIR = __dirname;
const W = 1440; // 2x for sharpness at 720pt
const H = 810;  // 2x for sharpness at 405pt (16:9)

async function createGradient(filename, stops) {
  // Build SVG gradient stops
  const svgStops = stops.map(([offset, color]) =>
    `<stop offset="${offset}%" style="stop-color:${color}"/>`
  ).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        ${svgStops}
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`;

  await sharp(Buffer.from(svg)).png().toFile(path.join(DIR, filename));
  console.log(`Created: ${filename}`);
}

async function createRadialGradient(filename, centerColor, edgeColor) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="g" cx="50%" cy="50%" r="70%">
        <stop offset="0%" style="stop-color:${centerColor}"/>
        <stop offset="100%" style="stop-color:${edgeColor}"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`;

  await sharp(Buffer.from(svg)).png().toFile(path.join(DIR, filename));
  console.log(`Created: ${filename}`);
}

async function main() {
  // Title slide - deep navy to dark blue with subtle teal
  await createGradient('bg-title.png', [
    [0, '#0a0e27'],
    [50, '#0f1b3d'],
    [100, '#0a1628']
  ]);

  // Problem slide - dark with red undertone
  await createGradient('bg-problem.png', [
    [0, '#0f0a0a'],
    [50, '#1a0f15'],
    [100, '#0f0a12']
  ]);

  // Content slides - dark navy
  await createGradient('bg-dark.png', [
    [0, '#080c1a'],
    [50, '#0d1326'],
    [100, '#080c1a']
  ]);

  // Architecture slide - deeper blue with purple hint
  await createGradient('bg-arch.png', [
    [0, '#08091a'],
    [50, '#10123a'],
    [100, '#0a0c20']
  ]);

  // Evidence/clinical slide - dark with teal hint
  await createGradient('bg-clinical.png', [
    [0, '#080f14'],
    [50, '#0a1a22'],
    [100, '#080f14']
  ]);

  // Closing slide - premium dark
  await createRadialGradient('bg-closing.png', '#141830', '#08091a');

  console.log('All backgrounds created.');
}

main().catch(console.error);

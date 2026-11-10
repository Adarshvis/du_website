// Generates neutral placeholder SVG images into assets/images/.  Run: node tools/placeholders.js
// File names: ph-<ratio>-<variant>.svg   e.g. ph-3x2-2.svg
// Ratios cover every image slot in DESIGN.md; variants 1-6 are colour schemes from the palette.
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'images');

const ratios = {            // name: [w, h, label]
  '16x9': [1600, 900, '16:9'],
  '3x2': [1200, 800, '3:2'],
  '4x5': [800, 1000, '4:5'],
  '1x1': [1000, 1000, '1:1'],
  '2x1': [1600, 800, '2:1'],
  'wide': [1788, 660, '2.7:1 (page hero)'],
  '4x3': [1200, 900, '4:3'],
  '9x16': [900, 1600, '9:16'],
};
const variants = [          // [from, to, shape colour]
  ['#002147', '#1d42a6', '#26d2ff'],
  ['#e0edf9', '#61aaf9', '#ffffff'],
  ['#15616d', '#002147', '#f2d25e'],
  ['#d1d1d0', '#6e6e6c', '#f2f0f0'],
  ['#1e3e8a', '#0083ff', '#b9d6f2'],
  ['#172754', '#5692db', '#f2f0f0'],
];

const svg = (w, h, label, [a, b, s], seed) => {
  const m = Math.min(w, h);
  // simple "architecture" motif: a row of arches + a sun disc, positions vary by seed
  const arches = [];
  const n = 5, aw = w / (n + 1);
  for (let i = 0; i < n; i++) {
    const x = aw * (i + 0.5) + aw * 0.25, top = h * (0.48 + ((i + seed) % 3) * 0.05), r = aw * 0.32;
    arches.push(`<path d="M${x - r} ${h} V${top} a${r} ${r} 0 0 1 ${2 * r} 0 V${h} Z" fill="${s}" opacity="${0.10 + ((i + seed) % 4) * 0.04}"/>`);
  }
  const cx = w * (0.18 + (seed % 4) * 0.2), cy = h * 0.28;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder image ${label}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/>
<circle cx="${cx}" cy="${cy}" r="${m * 0.14}" fill="${s}" opacity=".22"/>
<path d="M0 ${h * 0.82} Q ${w * 0.3} ${h * 0.7} ${w * 0.55} ${h * 0.8} T ${w} ${h * 0.74} V ${h} H 0 Z" fill="${s}" opacity=".12"/>
${arches.join('\n')}
<text x="${w - m * 0.04}" y="${h - m * 0.04}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(m * 0.05)}" fill="#ffffff" fill-opacity=".75">${label}</text>
</svg>
`;
};

let count = 0;
for (const [name, [w, h, label]] of Object.entries(ratios)) {
  variants.forEach((v, i) => {
    fs.writeFileSync(path.join(OUT, `ph-${name}-${i + 1}.svg`), svg(w, h, label, v, i));
    count++;
  });
}
console.log(`wrote ${count} placeholder images to ${OUT}`);

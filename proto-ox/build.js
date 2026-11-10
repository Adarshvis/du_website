// Builds every page from layouts/ + components/.  Run: node build.js
// layouts/about/index.html  ->  about/index.html
// "<!-- @include components/x.html -->" is replaced by that file (includes may nest, max depth 6);
// "{{root}}" is replaced by the relative path back to the site root ("" or "../" or "../../").
const fs = require('fs'), path = require('path');
const ROOT = __dirname, LAYOUTS = path.join(ROOT, 'layouts');

const walk = d => fs.readdirSync(d, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

const expand = (html, depth = 0) => depth > 6 ? html :
  html.replace(/<!-- @include (\S+) -->/g, (_, f) => expand(fs.readFileSync(path.join(ROOT, f), 'utf8').trimEnd(), depth + 1));

let n = 0;
for (const file of walk(LAYOUTS)) {
  const rel = path.relative(LAYOUTS, file);
  const root = '../'.repeat(rel.split(path.sep).length - 1);
  const html = expand(fs.readFileSync(file, 'utf8')).replace(/\{\{root\}\}/g, root);
  fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, rel), html);
  n++;
}
console.log(`built ${n} pages`);

// Generátor bundlu pro in-browser tlačítko „Export simulace".
// Zabalí index.html + js/*.js + images/*.png do js/sim-bundle.js (window.__SIM_BUNDLE__),
// který tlačítko líně načte (funguje na file://, žádný File System Access dialog).
//
// Použití:  node tools/build-sim-bundle.mjs
// Spouštěj z adresáře ScreenDefinitionEditor. Po KAŽDÉ změně js/, index.html nebo images/
// spusť znovu a v editoru znovu načti stránku (bundle se cacheuje v paměti po prvním exportu).
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const indexText = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// js/*.js dle <script src> v index.html (sim-bundle.js sám se NEnačítá staticky → tady nebude)
const jsSources = {};
const re = /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi;
let m;
while ((m = re.exec(indexText)) !== null) {
  const src = m[1];
  if (src.indexOf('js/') === 0) {
    jsSources[src] = fs.readFileSync(path.join(root, src), 'utf8');
  }
}

// Všechny PNG z images/ → data URI, klíčem je cesta tak, jak ji drží AUTOSTORE_IMAGES
// (např. 'images/bin/bin_h_1_in.png'). Bundle je project-agnostický → musí mít všechny.
const images = {};
function walkImages(absDir, relDir) {
  for (const ent of fs.readdirSync(absDir, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      walkImages(path.join(absDir, ent.name), relDir + '/' + ent.name);
    } else if (/\.png$/i.test(ent.name)) {
      const rel = relDir + '/' + ent.name;
      images[rel] = 'data:image/png;base64,' + fs.readFileSync(path.join(absDir, ent.name)).toString('base64');
    }
  }
}
const imagesDir = path.join(root, 'images');
if (fs.existsSync(imagesDir)) walkImages(imagesDir, 'images');

const builtAt = new Date().toISOString();
const bundle = { builtAt, indexHtml: indexText, jsSources, images };
// sim-bundle.js je EXTERNÍ skript → '</script>' uvnitř JSON stringu nevadí (problém má jen inline).
const outPath = path.join(root, 'js', 'sim-bundle.js');
fs.writeFileSync(outPath, 'window.__SIM_BUNDLE__ = ' + JSON.stringify(bundle) + ';\n', 'utf8');

const sizeMB = (fs.statSync(outPath).size / 1048576).toFixed(2);
console.log(`Bundle hotov → js/sim-bundle.js (${sizeMB} MB, ${Object.keys(jsSources).length} js souborů, ${Object.keys(images).length} obrázků, builtAt ${builtAt})`);

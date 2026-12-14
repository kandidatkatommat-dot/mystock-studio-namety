#!/usr/bin/env node
// sync-images.js — Skenuje images/ a aktualizuje AUTOSTORE_IMAGES, LABELS a CATEGORIES v js/constants.js
// U nových obrázků se interaktivně zeptá na český název (default = název souboru).
// Spustit: node tools/sync-images.js
//          node tools/sync-images.js --auto   (přeskočí dotazy, použije defaultní názvy)

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.join(__dirname, '..');
const IMAGES_DIR = path.join(ROOT, 'images');
const CONSTANTS_FILE = path.join(ROOT, 'js', 'constants.js');

// ── 1. Skenovat images/ ──

const CATEGORY_MAP = {
  bin:        'BIN',
  klt:        'KLT (přepravky)',
  menu:       'Menu ikony',
  admin:      'Administr. ikony',
  process:    'Procesní ikony',
  nosic:      'Nosiče',
  icon_zbozi: 'Ikony zboží',
  tray:       'Tray',
};

const entries = []; // { key, relPath, subdir }

function scanDir(dir, subdir) {
  const files = fs.readdirSync(dir).sort();
  for (const file of files) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      scanDir(full, file);
    } else if (/\.(png|jpg|jpeg|gif|svg|webp)$/i.test(file)) {
      const key = file.replace(/\.[^.]+$/, '');
      const relPath = subdir
        ? 'images/' + subdir + '/' + file
        : 'images/' + file;
      entries.push({ key, relPath, subdir: subdir || '' });
    }
  }
}

scanDir(IMAGES_DIR, '');
console.log(`Nalezeno ${entries.length} obrázků v images/\n`);

// ── 2. BIN sub-kategorie (speciální rozčlenění) ──

function binCategoryLabel(key) {
  const m = key.match(/^bin_(h|v)_(1|2h|2v|4)_/);
  if (!m) return null;
  const orient = m[1] === 'h' ? 'horiz.' : 'vert.';
  const layout = { '1': '1 oddíl', '2h': '2 oddíly (horiz.)', '2v': '2 oddíly (vert.)', '4': '4 oddíly' }[m[2]];
  return `BIN ${orient} ${layout}`;
}

// ── 2b. Tray sub-kategorie (speciální rozčlenění) ──

function trayCategoryLabel(key) {
  // tray_h_bin_2_* → Tray horiz. 2 oddíly
  // tray_h_bin_1_* or tray_h → Tray horiz. 1 oddíl
  // tray_v_bin_2h_* → Tray vert. 2 oddíly (horiz.)
  // tray_v_bin_2_* → Tray vert. 2 oddíly (vert.)
  // tray_v_bin_1_* or tray_v → Tray vert. 1 oddíl
  const m = key.match(/^tray_(h|v)(?:_bin_(1|2h|2))?/);
  if (!m) return null;
  const orient = m[1] === 'h' ? 'horiz.' : 'vert.';
  if (!m[2] || m[2] === '1') {
    return `Tray ${orient} 1 oddíl`;
  }
  if (m[2] === '2h') {
    return `Tray ${orient} 2 oddíly (horiz.)`;
  }
  if (m[2] === '2') {
    return `Tray ${orient} 2 oddíly (vert.)`;
  }
  return null;
}

// ── 3. Načíst existující labels ──

const EXISTING_LABELS = {};
const constantsSrc = fs.readFileSync(CONSTANTS_FILE, 'utf-8');
const labelsMatch = constantsSrc.match(/const AUTOSTORE_IMAGE_LABELS\s*=\s*\{([\s\S]*?)\};/);
if (labelsMatch) {
  const body = labelsMatch[1];
  for (const re of [/(\w+)\s*:\s*'([^']+)'/g, /(\w+)\s*:\s*"([^"]+)"/g]) {
    let m;
    while ((m = re.exec(body)) !== null) {
      EXISTING_LABELS[m[1]] = m[2];
    }
  }
}

// Zjistit existující klíče v AUTOSTORE_IMAGES
const existingKeys = new Set();
const imagesMatch = constantsSrc.match(/const AUTOSTORE_IMAGES\s*=\s*\{([\s\S]*?)\};/);
if (imagesMatch) {
  const body = imagesMatch[1];
  const re = /(\w+)\s*:/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    existingKeys.add(m[1]);
  }
}

// ── 4. Default label z klíče ──

function defaultLabel(key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

// ── 5. Interaktivně se zeptat na nové obrázky ──

const autoMode = process.argv.includes('--auto');

const rl = autoMode ? null : readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
  const newEntries = entries.filter(e => !existingKeys.has(e.key));
  const LABELS = { ...EXISTING_LABELS };

  if (newEntries.length > 0) {
    if (autoMode) {
      console.log(`── ${newEntries.length} nových obrázků (--auto: defaultní názvy) ──\n`);
      for (const e of newEntries) {
        const def = defaultLabel(e.key);
        LABELS[e.key] = def;
        console.log(`  ${e.relPath} → ${def}`);
      }
      console.log();
    } else {
      console.log(`── ${newEntries.length} nových obrázků ──\n`);
      console.log('Pro každý zadej český název (Enter = ponechat default):\n');

      for (const e of newEntries) {
        const def = defaultLabel(e.key);
        const answer = await ask(`  ${e.relPath}\n  Název [${def}]: `);
        LABELS[e.key] = answer.trim() || def;
        console.log();
      }
    }
  } else {
    console.log('Žádné nové obrázky.\n');
  }

  // Zachovat existující labels pro staré klíče
  for (const e of entries) {
    if (!LABELS[e.key]) {
      LABELS[e.key] = EXISTING_LABELS[e.key] || defaultLabel(e.key);
    }
  }

  if (rl) rl.close();

  // ── 6. Sestavit AUTOSTORE_IMAGES ──

  let imagesJs = 'const AUTOSTORE_IMAGES = {\n';
  for (const e of entries) {
    imagesJs += `  ${e.key}: '${e.relPath}',\n`;
  }
  imagesJs += '};\n';

  // ── 7. Sestavit AUTOSTORE_IMAGE_LABELS ──

  let labelsJs = 'const AUTOSTORE_IMAGE_LABELS = {\n';
  for (const e of entries) {
    const label = LABELS[e.key];
    labelsJs += `  ${e.key}: '${label.replace(/'/g, "\\'")}',\n`;
  }
  labelsJs += '};\n';

  // ── 8. Sestavit AUTOSTORE_IMAGE_CATEGORIES ──

  const catMap = new Map();
  for (const e of entries) {
    let catLabel;
    if (e.subdir === 'bin') {
      catLabel = binCategoryLabel(e.key) || 'BIN ostatní';
    } else if (e.subdir === 'tray') {
      catLabel = trayCategoryLabel(e.key) || 'Tray ostatní';
    } else if (e.subdir && CATEGORY_MAP[e.subdir]) {
      catLabel = CATEGORY_MAP[e.subdir];
    } else {
      catLabel = 'Ostatní';
    }
    if (!catMap.has(catLabel)) catMap.set(catLabel, []);
    catMap.get(catLabel).push(e.key);
  }

  let catsJs = 'const AUTOSTORE_IMAGE_CATEGORIES = [\n';
  for (const [label, keys] of catMap) {
    catsJs += `  { label: '${label}', keys: [${keys.map(k => `'${k}'`).join(',')}] },\n`;
  }
  catsJs += '];\n';

  // ── 9. Nahradit v constants.js ──

  const markers = [
    { name: 'AUTOSTORE_IMAGES', replacement: imagesJs },
    { name: 'AUTOSTORE_IMAGE_LABELS', replacement: labelsJs },
    { name: 'AUTOSTORE_IMAGE_CATEGORIES', replacement: catsJs },
  ];

  let src = constantsSrc;
  for (const { name, replacement } of markers) {
    const regex = new RegExp(`const ${name}\\s*=\\s*\\{[\\s\\S]*?\\};|const ${name}\\s*=\\s*\\[[\\s\\S]*?\\];`);
    if (!regex.test(src)) {
      console.error(`CHYBA: Nenalezen blok 'const ${name}' v js/constants.js`);
      process.exit(1);
    }
    src = src.replace(regex, replacement.trimEnd());
  }

  fs.writeFileSync(CONSTANTS_FILE, src, 'utf-8');
  console.log(`Aktualizován js/constants.js`);
  console.log(`  AUTOSTORE_IMAGES: ${entries.length} klíčů`);
  console.log(`  AUTOSTORE_IMAGE_LABELS: ${entries.length} labelů (${newEntries.length} nových)`);
  console.log(`  AUTOSTORE_IMAGE_CATEGORIES: ${catMap.size} kategorií`);
  console.log('\nHotovo. Stačí refreshnout prohlížeč.');
}

main().catch(err => { console.error(err); process.exit(1); });

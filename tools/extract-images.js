/**
 * extract-images.js
 *
 * Reads AUTOSTORE_IMAGES from screen-definition-editor.html,
 * decodes base64 data URLs, writes PNG files, and generates image-paths.json.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HTML_FILE = path.join(ROOT, 'screen-definition-editor.html');
const OUTPUT_JSON = path.join(__dirname, 'image-paths.json');

// --- Directory mapping rules ---

const ADMIN_KEYS = new Set([
    'administrativa', 'checklist', 'close', 'defaulticon', 'exclamation',
    'informace_2', 'information', 'porada', 'pracoviste', 'question',
    'skoleni', 'uklid', 'univerzalni_2'
]);

const ROOT_KEYS = new Set([
    'pallet', 'shelf', 'icon_arrow', 'icon_inspect',
    'cross_red', 'cross_white', 'cross_gray', 'icon_cross_gray'
]);

function getDirectory(key) {
    if (key.startsWith('bin_h_') || key.startsWith('bin_v_')) return 'images/bin';
    if (key.startsWith('klt_')) return 'images/klt';
    if (key.startsWith('menu_')) return 'images/menu';
    if (key.startsWith('icon_zbozi_')) return 'images/icon_zbozi';
    if (key.startsWith('nosic_')) return 'images/nosic';
    if (ADMIN_KEYS.has(key)) return 'images/admin';
    if (ROOT_KEYS.has(key)) return 'images';
    return 'images/process';
}

// --- Parse AUTOSTORE_IMAGES from HTML ---

console.log('Reading', HTML_FILE);
const html = fs.readFileSync(HTML_FILE, 'utf8');

// Find the object boundaries
const startMarker = 'const AUTOSTORE_IMAGES = {';
const startIdx = html.indexOf(startMarker);
if (startIdx === -1) {
    console.error('Could not find AUTOSTORE_IMAGES in HTML file');
    process.exit(1);
}

// Find matching closing brace
let braceDepth = 0;
let endIdx = -1;
for (let i = startIdx + startMarker.length - 1; i < html.length; i++) {
    if (html[i] === '{') braceDepth++;
    else if (html[i] === '}') {
        braceDepth--;
        if (braceDepth === 0) {
            endIdx = i + 1;
            break;
        }
    }
}

if (endIdx === -1) {
    console.error('Could not find end of AUTOSTORE_IMAGES object');
    process.exit(1);
}

const objectSource = html.substring(startIdx + startMarker.length - 1, endIdx);

// Extract key-value pairs using regex (keys may be quoted or unquoted)
const entryRegex = /["']?([a-z_0-9]+)["']?\s*:\s*["']data:image\/png;base64,([A-Za-z0-9+/=]+)["']/g;

const entries = [];
let match;
while ((match = entryRegex.exec(objectSource)) !== null) {
    entries.push({ key: match[1], base64: match[2] });
}

console.log(`Found ${entries.length} images`);

// --- Write PNG files and build mapping ---

const mapping = {};
const dirCounts = {};

for (const { key, base64 } of entries) {
    const dir = getDirectory(key);
    const relPath = `${dir}/${key}.png`;
    const absPath = path.join(ROOT, relPath);

    // Ensure directory exists
    fs.mkdirSync(path.dirname(absPath), { recursive: true });

    // Decode and write
    const buffer = Buffer.from(base64, 'base64');
    fs.writeFileSync(absPath, buffer);

    mapping[key] = relPath;
    dirCounts[dir] = (dirCounts[dir] || 0) + 1;
}

// --- Write mapping JSON ---

fs.writeFileSync(OUTPUT_JSON, JSON.stringify(mapping, null, 2) + '\n', 'utf8');

// --- Summary ---

console.log('\nFiles per directory:');
for (const [dir, count] of Object.entries(dirCounts).sort()) {
    console.log(`  ${dir}: ${count}`);
}
console.log(`\nTotal: ${entries.length} images extracted`);
console.log(`Mapping written to ${OUTPUT_JSON}`);

#!/usr/bin/env node
// Split screen-definition-editor.html <script> block into individual JS files.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HTML = path.join(ROOT, 'screen-definition-editor.html');
const JS_DIR = path.join(ROOT, 'js');

const lines = fs.readFileSync(HTML, 'utf8').split('\n');

// Section definitions: [markerLineNumber (1-based), outputFile]
// PROJECT_YAML_SERIALIZER + PROJECT_YAML_PARSER are combined into one file.
const sections = [
  // Skip WEBVIEW_CSS + CONSTANTS — already in constants.js
  [1800, 'model.js'],
  [1852, 'templates.js'],
  [2240, 'xml-parser.js'],
  [2408, 'xml-serializer.js'],
  [2543, 'sql-parser.js'],
  [2882, 'sql-serializer.js'],
  [2967, 'project-yaml.js'],       // includes both SERIALIZER and PARSER markers
  [3334, 'html-builder.js'],
  [3935, 'tests.js'],
  [4960, 'canvas.js'],
  [5938, 'property-panel.js'],
  [6461, 'menu-editor.js'],
  [6564, 'import-export.js'],
  [7518, 'templates-ui.js'],
  [7680, 'app.js'],
  [7932, 'screen-manager.js'],
  [8123, 'diagram.js'],
  [11185, 'xsd-validation.js'],
  [11503, 'simulation.js'],
];

// End of script block content (line 11968 is last content line, 1-based)
const SCRIPT_END_LINE = 11968; // inclusive

if (!fs.existsSync(JS_DIR)) {
  fs.mkdirSync(JS_DIR, { recursive: true });
}

for (let i = 0; i < sections.length; i++) {
  const [startLine] = sections[i];
  const fileName = sections[i][1];
  const endLine = (i + 1 < sections.length) ? sections[i + 1][0] - 1 : SCRIPT_END_LINE;

  // Lines are 1-based; array is 0-based. Each line in HTML has 2-space indent from <script>.
  const sectionLines = [];
  for (let ln = startLine; ln <= endLine; ln++) {
    let line = lines[ln - 1]; // 0-based index
    // Remove the 2-space indent that exists because content is inside <script>
    if (line.startsWith('  ')) {
      line = line.substring(2);
    }
    sectionLines.push(line);
  }

  // Trim trailing blank lines, then add single newline at end
  while (sectionLines.length > 0 && sectionLines[sectionLines.length - 1].trim() === '') {
    sectionLines.pop();
  }
  sectionLines.push(''); // final newline

  const outPath = path.join(JS_DIR, fileName);
  fs.writeFileSync(outPath, sectionLines.join('\n'), 'utf8');

  const lineCount = sectionLines.length - 1; // exclude trailing empty
  console.log(`${fileName}: ${lineCount} lines (HTML lines ${startLine}-${endLine})`);
}

console.log('\nDone. Verifying...');

// Verify all files exist and report total
let total = 0;
const jsFiles = fs.readdirSync(JS_DIR).filter(f => f.endsWith('.js')).sort();
for (const f of jsFiles) {
  const content = fs.readFileSync(path.join(JS_DIR, f), 'utf8');
  const lc = content.split('\n').length - 1; // subtract trailing newline
  total += lc;
  console.log(`  ${f}: ${lc} lines`);
}
console.log(`Total across ${jsFiles.length} files: ${total} lines`);
console.log(`Script block size: ${SCRIPT_END_LINE - 1445} lines (1446-${SCRIPT_END_LINE})`);

// Node fallback generátor SIM_ONLY HTML.
// Použití:  node tools/build-sim.mjs <projekt.yaml> [vystup.html]
// Spouštěj z adresáře ScreenDefinitionEditor (kde je index.html + js/ + images/).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const projYaml = process.argv[2];
if (!projYaml) { console.error('Použití: node tools/build-sim.mjs <projekt.yaml> [vystup.html]'); process.exit(1); }

const root = process.cwd();
const indexText = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Sdílené čisté helpery načteme z editorových js přes vm. Jediné top-level DOM volání při
// load je `window.addEventListener('beforeunload', …)` v import-export.js — stub ho no-opne,
// takže soubory naloadují čistě. try/catch níže zůstává jako pojistka pro budoucí přírůstky.
const ctx = { console, btoa: s => Buffer.from(s, 'binary').toString('base64'), window: { addEventListener: () => {} } };
vm.createContext(ctx);
for (const f of ['js/constants.js', 'js/project-yaml.js', 'js/import-export.js']) {
  try {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  } catch (e) {
    console.warn(`Varování: ${f} selhal při načtení (${e.message}) — pokračuji`);
  }
}

const yamlText = fs.readFileSync(projYaml, 'utf8');
const project = ctx._parseYaml(yamlText);
if (!project || !Array.isArray(project.screens)) { console.error('Neplatný projekt — chybí screens'); process.exit(1); }

const srcs = ctx._extractScriptSrcs(indexText);
const scripts = srcs.map(src => ({
  src,
  source: src.startsWith('js/') ? fs.readFileSync(path.join(root, src), 'utf8') : null,
}));

const assets = {};
for (const img of ctx._collectUsedImages(project.screens)) {
  try {
    const buf = fs.readFileSync(path.join(root, img.path));
    assets[img.path] = 'data:image/png;base64,' + buf.toString('base64');
  } catch (_) { /* obrázek chybí — přeskoč */ }
}

const builtAt = new Date().toISOString();
const html = ctx._buildSimHtml(indexText, scripts, project, assets, builtAt);
const out = process.argv[3] || (path.basename(projYaml).replace(/\.ya?ml$/i, '') + '-simulace.html');
fs.writeFileSync(out, html, 'utf8');
console.log('Hotovo →', out);

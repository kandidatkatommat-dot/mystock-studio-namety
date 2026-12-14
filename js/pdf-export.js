// ===== PDF EXPORT =====

/**
 * Převede uživatelský název na safe-filename slug.
 * Diakritika → ASCII, mezery/podtržítka → '-', interpunkce odstraněna,
 * lowercased, opakované '-' sloučené. Prázdný → 'projekt'.
 */
function slugifyForFilename(input) {
  if (!input) return 'projekt';
  let s = String(input).trim();
  // Normalize Unicode + strip combining marks (diakritika)
  s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  // Lowercase
  s = s.toLowerCase();
  // Replace non-alphanumeric with '-'
  s = s.replace(/[^a-z0-9]+/g, '-');
  // Trim leading/trailing dashes
  s = s.replace(/^-+|-+$/g, '');
  return s || 'projekt';
}

const _UI_TYPE_LABELS = {
  LabelItem:         'Štítek',
  TextBoxItem:       'Textové pole',
  ButtonItem:        'Tlačítko',
  ComboBoxItem:      'Rozbalovací nabídka',
  ListViewItem:      'Seznam',
  MultiLineListItem: 'Víceřádkový seznam',
};

function uiItemTypeLabel(type) {
  return _UI_TYPE_LABELS[type] || type;
}

/**
 * Pre-capture: nahradí všechny <iframe> uvnitř kořene divem se stejnými
 * rozměry a inline-stylovaným obsahem (html2canvas neumí číst iframe).
 * Vrací pole { iframe, wrapper } pro pozdější restore.
 */
function _inlineIframesForCapture(rootEl) {
  if (!rootEl) return [];
  const iframes = [...rootEl.querySelectorAll('iframe')];
  const replaced = [];
  iframes.forEach(iframe => {
    try {
      let bodyHtml = '';
      let hideFirstP = false;
      const doc = iframe.contentDocument;
      if (doc && doc.body) {
        bodyHtml = doc.body.innerHTML;
      } else if (iframe.srcdoc) {
        const m = iframe.srcdoc.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        if (m) bodyHtml = m[1];
      }
      // text_title má v srcdoc rule pro skrytí prvního <p> — replikuj v wrapperu
      if (iframe.srcdoc && /body\s*>\s*p:first-child\s*\{\s*display:\s*none/i.test(iframe.srcdoc)) {
        hideFirstP = true;
      }

      const cs = window.getComputedStyle(iframe);
      const wrapper = document.createElement('div');
      wrapper.className = '_pdf-iframe-replacement';
      wrapper.style.cssText = `width:${cs.width};height:${cs.height};overflow:hidden;background:#fff;padding:4px 8px;box-sizing:border-box;font-family:'Roboto',sans-serif;font-size:13px;color:#1a202c;line-height:1.3;text-align:center;word-wrap:break-word;`;
      wrapper.innerHTML = bodyHtml;
      if (hideFirstP) {
        const firstP = wrapper.querySelector('p:first-child');
        if (firstP) firstP.style.display = 'none';
      }
      // Aproximuj WEBVIEW_CSS „p { margin: 0.2em }" — html2canvas vidí jen inline styly spolehlivě
      [...wrapper.querySelectorAll('p')].forEach(p => {
        if (!p.style.margin) p.style.margin = '0.2em';
      });

      iframe.parentNode.replaceChild(wrapper, iframe);
      replaced.push({ iframe, wrapper });
    } catch (e) {
      console.warn('Iframe inlining failed:', e);
    }
  });
  return replaced;
}

function _restoreIframes(replaced) {
  if (!replaced || replaced.length === 0) return;
  replaced.forEach(r => {
    if (r.wrapper.parentNode) {
      r.wrapper.parentNode.replaceChild(r.iframe, r.wrapper);
    }
  });
}

/**
 * Strip HTML značek + decode common entit. Pro `text_title` obsahy
 * (často multi-line WebView banner s <br>, <b>, <p>).
 */
function _stripHtml(html) {
  if (!html) return '';
  return String(html)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p\s*>/gi, '\n')
    .replace(/<\/div\s*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Renderable representation dynamického sloupce — např.
 *   yb7_fn_column_sort('*','') → "column_sort('*','')"
 *   yb7_fn_column_filter(NULL,NULL,'1') → "column_filter(NULL,NULL,'1')"
 */
function _formatDynColRepr(dc) {
  const fn = String(dc.fnName || '').replace(/^yb7_fn_/, '');
  const argList = (dc.args || []).map(a => {
    if (a === null || a === undefined) return 'NULL';
    if (typeof a === 'object' && a._raw) return a._raw;
    return `'${a}'`;
  }).join(',');
  return `${fn}(${argList})`;
}

/**
 * Vytvoří strukturovaná data pro tabulku přechodů.
 * Vstup: project ve formátu { screens, diagram }.
 * Výstup: pole řádků [{ fromIdx, from, port, to, condition, toIsLogic, viaAlias }, ...]
 * Třídí podle from.screenIdx ASC, pak fromPort ASC (cs locale).
 * Aliasy jako zdroj/cíl se rozpouštějí na originální obrazovku (flag viaAlias).
 * Logické uzly jako zdroj jsou vyloučeny (pouze cíle).
 */
function buildTransitionsTable(project) {
  const screens = project.screens || [];
  const diagram = project.diagram || {};
  const logicNodes = diagram.logicNodes || [];
  const aliasNodes = diagram.aliasNodes || [];
  const edges = diagram.edges || [];

  const screenName = (idx) => {
    const s = screens[idx];
    if (!s) return `Obrazovka ${idx + 1}`;
    return s.screenName || s.procCode || `Obrazovka ${idx + 1}`;
  };
  const logicLabel = (nodeId) => {
    const n = logicNodes.find(x => x.id === nodeId);
    return n ? (n.label || nodeId) : nodeId;
  };
  const resolveAliasToScreen = (aliasId) => {
    const a = aliasNodes.find(x => x.id === aliasId);
    return a ? a.screenIdx : null;
  };
  // Přelož kód tlačítka na label/text z menu nebo z ButtonItem dané obrazovky.
  // Fallback: vrátí původní kód (zachová info pro neobvyklé porty).
  const portLabel = (screenIdx, portCode) => {
    if (!portCode) return '(auto)';
    const s = screens[screenIdx];
    if (!s) return portCode;
    const lower = String(portCode).toLowerCase();
    const mi = ((s.menu && s.menu.menuItems) || []).find(m =>
      m.code && m.code.toLowerCase() === lower
    );
    if (mi && mi.text && String(mi.text).trim()) return mi.text;
    const btn = (s.uiItems || []).find(it =>
      it.type === 'ButtonItem' && it.code && it.code.toLowerCase() === lower
    );
    if (btn && btn.text && String(btn.text).trim()) return btn.text;
    return portCode;
  };

  const rows = [];
  edges.forEach(e => {
    // Source — must be screen or alias (resolved to screen)
    const fromRef = e.from || { type: 'screen', id: e.fromScreen };
    let fromIdx = null;
    let viaAlias = false;
    if (fromRef.type === 'screen') fromIdx = fromRef.id;
    else if (fromRef.type === 'alias') { fromIdx = resolveAliasToScreen(fromRef.id); viaAlias = true; }
    else return; // logic node sources excluded from table for v1
    if (fromIdx == null) return;

    // Target
    const toRef = e.to || { type: 'screen', id: e.toScreen };
    let toLabel, toIsLogic = false;
    if (toRef.type === 'screen') {
      toLabel = screenName(toRef.id);
    } else if (toRef.type === 'alias') {
      const targetScreenIdx = resolveAliasToScreen(toRef.id);
      if (targetScreenIdx != null) { toLabel = screenName(targetScreenIdx); viaAlias = true; }
      else return;
    } else if (toRef.type === 'logic') {
      toLabel = logicLabel(toRef.id);
      toIsLogic = true;
    } else return;

    const rawPort = e.fromPort || e.fromButton || null;
    rows.push({
      fromIdx,
      from: screenName(fromIdx),
      port: portLabel(fromIdx, rawPort),
      portCode: rawPort || '(auto)', // pro stable sort + diagnostiku
      to: toLabel,
      toIsLogic,
      condition: [(e.condition || '').trim(),
                  (e.simRule && e.simRule.op && typeof simRuleSummary === 'function') ? '[simulace] ' + simRuleSummary(e.simRule) : '']
                 .filter(Boolean).join(' | '),
      viaAlias,
    });
  });

  rows.sort((a, b) => {
    if (a.fromIdx !== b.fromIdx) return a.fromIdx - b.fromIdx;
    return a.portCode.localeCompare(b.portCode, 'cs');
  });

  return rows;
}

/**
 * Detekuje slabě souvislé komponenty (undirected) v diagramu.
 * Vrací pole clusterů, každý: { screenIdxs: Set<number>, entryIdx: number }.
 * Aliasy se neberou jako vlastní uzly — sloučí se do svého target screenu.
 * Logické uzly se rovněž nepočítají do clusteru (jsou pomocné mezi-uzly),
 * ale edges přes logic node počítáme jako spoj mezi from screenem a všemi
 * outgoing target screeny z toho logic nodu (transitive cez logic chain).
 */
function detectClusters(project) {
  const screens = project.screens || [];
  const diagram = project.diagram || {};
  const edges = diagram.edges || [];
  const aliasNodes = diagram.aliasNodes || [];

  // Union-Find
  const parent = new Array(screens.length).fill(0).map((_, i) => i);
  function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
  function union(a, b) { const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; }

  function resolveToScreens(ref) {
    if (!ref) return [];
    if (ref.type === 'screen') return [ref.id];
    if (ref.type === 'alias') {
      const a = aliasNodes.find(x => x.id === ref.id);
      return a ? [a.screenIdx] : [];
    }
    if (ref.type === 'logic') {
      // Follow outgoing edges from this logic node (BFS) to screens.
      const visited = new Set([ref.id]);
      const queue = [ref.id];
      const targets = new Set();
      while (queue.length) {
        const curId = queue.shift();
        edges.forEach(e => {
          if (e.from && e.from.type === 'logic' && e.from.id === curId) {
            const t = e.to;
            if (!t) return;
            if (t.type === 'screen') targets.add(t.id);
            else if (t.type === 'alias') {
              const a = aliasNodes.find(x => x.id === t.id);
              if (a) targets.add(a.screenIdx);
            }
            else if (t.type === 'logic' && !visited.has(t.id)) {
              visited.add(t.id);
              queue.push(t.id);
            }
          }
        });
      }
      return [...targets];
    }
    return [];
  }

  edges.forEach(e => {
    const fromScreens = resolveToScreens(e.from || { type: 'screen', id: e.fromScreen });
    const toScreens   = resolveToScreens(e.to   || { type: 'screen', id: e.toScreen });
    fromScreens.forEach(a => toScreens.forEach(b => union(a, b)));
  });

  // Group by Union-Find root
  const groups = new Map();
  for (let i = 0; i < screens.length; i++) {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, new Set());
    groups.get(root).add(i);
  }

  // Convert to array, compute entry point per cluster (lowest screenIdx)
  const clusters = [];
  for (const set of groups.values()) {
    const entryIdx = Math.min(...set);
    clusters.push({ screenIdxs: set, entryIdx });
  }
  // Sort by entryIdx ASC for stable output
  clusters.sort((a, b) => a.entryIdx - b.entryIdx);
  return clusters;
}

/**
 * Zjistí, zda detekované clustery dávají smysl k samostatným stránkám.
 * Pravidlo: pokud největší cluster > 70 % všech obrazovek nebo je jen
 * 1 cluster, doporučí jinou strategii.
 */
function clustersAreSplittable(clusters, totalScreens) {
  if (clusters.length < 2) return false;
  if (totalScreens <= 0) return false;
  const largest = Math.max(...clusters.map(c => c.screenIdxs.size));
  return (largest / totalScreens) <= 0.7;
}

const PDF_EXPORT = {
  openExportDialog: openPdfExportDialog,
  generate: generatePdf,
  slugifyForFilename,
  uiItemTypeLabel,
  buildTransitionsTable,
  detectClusters,
  clustersAreSplittable,
};

let _pdfCancelFlag = false;

function _pdfLoadPrefs() {
  try {
    const raw = localStorage.getItem('sde-pdf-export-prefs');
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
}

function _pdfSavePrefs(prefs) {
  try {
    localStorage.setItem('sde-pdf-export-prefs', JSON.stringify(prefs));
  } catch (e) {
    console.warn('localStorage save failed:', e);
  }
}

function openPdfExportDialog() {
  if (typeof window.jspdf === 'undefined' || typeof window.html2canvas === 'undefined') {
    const msg = 'PDF export vyžaduje připojení k internetu při prvním spuštění (CDN).';
    if (typeof showToast === 'function') showToast(msg);
    else alert(msg);
    return;
  }
  _pdfPopulateDialog();
  openModal('pdf-export-modal');
}

function _pdfPopulateDialog() {
  const prefs = _pdfLoadPrefs();
  // Project name
  document.getElementById('pdf-project-name').value = APP.projectName || '';
  // Author / version / intro / date defaults
  document.getElementById('pdf-author').value  = prefs.author || '';
  document.getElementById('pdf-version').value = prefs.version || 'v1.0';
  document.getElementById('pdf-intro').value   = prefs.intro || '';
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('pdf-date').value = today;
  // Filename
  document.getElementById('pdf-filename').value =
    slugifyForFilename(APP.projectName || 'projekt') + '_' + today;

  // Screens list
  const screensList = document.getElementById('pdf-screens-list');
  screensList.innerHTML = '';
  (APP.screens || []).forEach((s, idx) => {
    const label = document.createElement('label');
    label.style.cssText = 'display:block;font-size:12px;';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = true;
    cb.dataset.idx = idx;
    cb.className = 'pdf-screen-checkbox';
    label.appendChild(cb);
    label.appendChild(document.createTextNode(' ' + (s.screenName || s.procCode || `Obrazovka ${idx + 1}`)));
    screensList.appendChild(label);
  });

  // Strategy radio — load from prefs
  const strat = prefs.diagramStrategy || 'autofit';
  const stratInput = document.querySelector(`input[name="pdf-diagram-strategy"][value="${strat}"]`);
  if (stratInput && !stratInput.disabled) stratInput.checked = true;

  // "Všechny obrazovky" toggle — master checkbox controls individual ones
  const allCb = document.getElementById('pdf-screens-all');
  allCb.onchange = () => {
    document.querySelectorAll('.pdf-screen-checkbox').forEach(cb => {
      cb.checked = allCb.checked;
    });
  };
  // Individual checkbox change — un-syncs master if any unchecked
  document.querySelectorAll('.pdf-screen-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const all = [...document.querySelectorAll('.pdf-screen-checkbox')];
      allCb.checked = all.every(c => c.checked);
    });
  });

  _pdfUpdateStrategyLabels();
}

function _pdfUpdateStrategyLabels() {
  const totalScreens = (APP.screens || []).length;
  const totalNodes = (APP.diagram.logicNodes || []).length;
  const total = totalScreens + totalNodes;
  // Auto-fit + zoom-iny: 1 + (4 if total >= 8 else 0)
  const autofitPages = 1 + (total >= 8 ? 4 : 0);
  document.getElementById('pdf-strat-autofit-lbl').textContent =
    `Auto-fit + zoom-iny do rohů (${autofitPages} ${_pdfPageWord(autofitPages)})`;
  // Tiles: rough heuristic estimate
  const tilesEst = Math.max(2, Math.ceil(total / 8) + 1);
  document.getElementById('pdf-strat-tiles-lbl').textContent =
    `Dlaždice s 10% překryvem (~${tilesEst} ${_pdfPageWord(tilesEst)})`;
  // Clusters — gate by clustersAreSplittable
  const clusters = detectClusters({ screens: APP.screens, diagram: APP.diagram });
  const splittable = clustersAreSplittable(clusters, totalScreens);
  const clusterLbl = document.getElementById('pdf-strat-clusters-lbl');
  const clusterRadio = document.querySelector('input[name="pdf-diagram-strategy"][value="clusters"]');
  if (splittable) {
    clusterLbl.textContent = `Logické clustery (${clusters.length} ${_pdfPageWord(clusters.length)})`;
    clusterLbl.style.color = '';
    clusterRadio.disabled = false;
  } else {
    clusterLbl.textContent = 'Logické clustery (nelze smysluplně rozdělit)';
    clusterLbl.style.color = '#a0a0a0';
    clusterRadio.disabled = true;
    // If clusters was previously selected, fall back to autofit
    if (clusterRadio.checked) {
      document.querySelector('input[name="pdf-diagram-strategy"][value="autofit"]').checked = true;
    }
  }
}

function _pdfPageWord(n) {
  if (n === 1) return 'stránka';
  if (n >= 2 && n <= 4) return 'stránky';
  return 'stránek';
}

function _pdfStartGenerate() {
  // Validation
  const allChecked = document.getElementById('pdf-screens-all').checked;
  const selected = [...document.querySelectorAll('.pdf-screen-checkbox')].filter(cb => cb.checked);
  if (!allChecked && selected.length === 0) {
    alert('Vyber alespoň jednu obrazovku.');
    return;
  }
  // Collect config
  const config = {
    projectName: document.getElementById('pdf-project-name').value.trim(),
    author:      document.getElementById('pdf-author').value.trim(),
    version:     document.getElementById('pdf-version').value.trim(),
    date:        document.getElementById('pdf-date').value,
    intro:       document.getElementById('pdf-intro').value.trim(),
    filename:    slugifyForFilename(document.getElementById('pdf-filename').value) + '.pdf',
    screenIdxs:  allChecked
                   ? (APP.screens || []).map((_, i) => i)
                   : selected.map(cb => parseInt(cb.dataset.idx)),
    diagramStrategy: (document.querySelector('input[name="pdf-diagram-strategy"]:checked') || {}).value || 'autofit',
  };
  // Propagate project name back into APP
  if (config.projectName && config.projectName !== APP.projectName) {
    APP.projectName = config.projectName;
    const tbInput = document.getElementById('tb-projectname');
    if (tbInput) tbInput.value = config.projectName;
    if (typeof _scheduleAutosave === 'function') _scheduleAutosave();
  }
  // Persist user prefs
  _pdfSavePrefs({
    author: config.author,
    version: config.version,
    intro: config.intro,
    diagramStrategy: config.diagramStrategy,
  });
  closeModal('pdf-export-modal');
  _pdfCancelFlag = false;
  document.getElementById('pdf-progress-bar').value = 0;
  document.getElementById('pdf-progress-label').textContent = 'Připravuji…';
  openModal('pdf-export-progress');
  // Schedule actual generation
  setTimeout(() => generatePdf(config), 50);
}

function _pdfCancelGenerate() {
  _pdfCancelFlag = true;
}

function _renderCoverPage(doc, config, totals) {
  // Cover page: no header/footer (per spec). A4 portrait.
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Project name big (orange)
  doc.setFontSize(28);
  doc.setTextColor(243, 143, 36); // #F38F24 (ANDROID actionbarText)
  doc.text(config.projectName || '(bez názvu)', pageW / 2, 70, { align: 'center' });

  // Subtitle
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 80);
  doc.text('Vizuální specifikace projektu', pageW / 2, 82, { align: 'center' });

  // Stats block
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  const statsY = 110;
  const lineH = 7;
  let y = statsY;
  function statLine(label, value) {
    doc.text(label, pageW / 2 - 35, y);
    doc.text(value, pageW / 2 + 35, y, { align: 'right' });
    y += lineH;
  }
  statLine('Datum:', config.date || '');
  if (config.author)  statLine('Autor:', config.author);
  if (config.version) statLine('Verze:', config.version);
  statLine('Obrazovek:', `${totals.screens}`);
  if (totals.logicNodes) statLine('Logických uzlů:', `${totals.logicNodes}`);
  statLine('Přechodů:', `${totals.transitions}`);

  // Intro text (centered)
  if (config.intro) {
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    const introLines = doc.splitTextToSize(config.intro, pageW - 60);
    doc.text(introLines, pageW / 2, y + 10, { align: 'center' });
  }

  // Bottom-of-page generator info
  doc.setFontSize(8);
  doc.setTextColor(160, 160, 160);
  doc.text('Vygenerováno nástrojem mySTOCK Studio', pageW / 2, pageH - 15, { align: 'center' });

  doc.setTextColor(0, 0, 0);
}

function _computeTotals(config) {
  return {
    screens: config.screenIdxs.length,
    logicNodes: (APP.diagram.logicNodes || []).length,
    transitions: buildTransitionsTable({ screens: APP.screens, diagram: APP.diagram }).length,
  };
}

function _pdfReportProgress(percent, label) {
  document.getElementById('pdf-progress-bar').value = percent;
  document.getElementById('pdf-progress-label').textContent = label;
}

function _pdfYield() {
  return new Promise(r => requestAnimationFrame(r));
}

let _tocEntries = []; // [{ label, pageNum }] — collected during pass 1, written in pass 2

function _appendTocEntry(label, pageNum) {
  _tocEntries.push({ label, pageNum });
}

function _renderTocPlaceholder(doc, config) {
  // Add a blank ToC page (page 2). Reserved space; placeholders filled in pass 2.
  doc.addPage('a4', 'portrait');
  PDF_RENDER.drawHeader(doc, config.projectName, 'Obsah');
  doc.setFontSize(18);
  doc.setTextColor(40, 40, 40);
  doc.text('Obsah', PDF_RENDER.MARGIN.left, 28);
  doc.setTextColor(0, 0, 0);
}

function _rewriteTocPageNumbers(doc, config) {
  // Pass 2: go back to ToC page (page 2) and write entries with real page numbers.
  const tocPageNum = 2; // cover is 1
  doc.setPage(tocPageNum);

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  // Erase ToC body by drawing white rect over it (don't touch header at top)
  doc.setFillColor(255, 255, 255);
  doc.rect(
    PDF_RENDER.MARGIN.left,
    35,
    pageW - PDF_RENDER.MARGIN.left - PDF_RENDER.MARGIN.right,
    pageH - 50,
    'F'
  );

  // Re-draw title (we cleared just below it, but draw again for safety)
  doc.setFontSize(18);
  doc.setTextColor(40, 40, 40);
  doc.text('Obsah', PDF_RENDER.MARGIN.left, 28);

  // Entries
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  const lineH = 7;
  let y = 42;
  _tocEntries.forEach(entry => {
    if (y > pageH - 25) return; // overflow: v1 truncates extra entries
    const labelW = doc.getTextWidth(entry.label);
    const pageStr = String(entry.pageNum);
    const pageNumW = doc.getTextWidth(pageStr);
    doc.text(entry.label, PDF_RENDER.MARGIN.left, y);
    // Dotted leader between label and page number
    const dotsStart = PDF_RENDER.MARGIN.left + labelW + 2;
    const dotsEnd = pageW - PDF_RENDER.MARGIN.right - pageNumW - 2;
    if (dotsEnd > dotsStart) {
      doc.setTextColor(180, 180, 180);
      const dotCount = Math.max(0, Math.floor((dotsEnd - dotsStart) / 1.5));
      const dots = '.'.repeat(dotCount);
      doc.text(dots, dotsStart, y);
      doc.setTextColor(40, 40, 40);
    }
    doc.text(pageStr, pageW - PDF_RENDER.MARGIN.right, y, { align: 'right' });
    y += lineH;
  });
  doc.setTextColor(0, 0, 0);
}

function _drawFootersOnAllPages(doc, config) {
  const total = doc.internal.getNumberOfPages();
  for (let i = 2; i <= total; i++) {
    doc.setPage(i);
    PDF_RENDER.drawFooter(doc, config.date, i, total);
  }
}

/**
 * Dočasně přepne APP.currentScreenIdx + re-render canvas, aby
 * #pda-device zobrazoval požadovanou obrazovku. Přidá `sim-active`
 * CSS class pro visual parity se simulačním režimem.
 * Vrací handle s .restore() funkcí.
 */
function _withTemporaryScreen(targetIdx) {
  const originalIdx = APP.currentScreenIdx;
  const originalSimMode = !!APP._simMode;

  const pdaDevice = document.getElementById('pda-device');
  const hadSimActive = pdaDevice ? pdaDevice.classList.contains('sim-active') : false;
  if (pdaDevice) pdaDevice.classList.add('sim-active');

  APP.currentScreenIdx = targetIdx;
  APP._simMode = true; // signál pro renderCanvas — vynechá editor-only chování
  if (typeof renderCanvas === 'function') {
    renderCanvas(APP.screens[targetIdx]);
  }
  APP._simMode = false;

  // Sim-style post-render filtry (parita s simulation._simRender):
  // 1) Skryj TextBoxItem (+ jeho paired label) s visible=false
  // 2) Skryj disabled ButtonItem v button area
  // 3) Skryj disabled MenuItem v button area + hamburger overlay
  _applySimVisibilityFilters(APP.screens[targetIdx]);

  return {
    restore() {
      APP.currentScreenIdx = originalIdx;
      if (pdaDevice && !hadSimActive) {
        pdaDevice.classList.remove('sim-active');
      }
      if (typeof renderCanvas === 'function') {
        renderCanvas(APP.screens[originalIdx]);
      }
      APP._simMode = originalSimMode;
    }
  };
}

function _applySimVisibilityFilters(screen) {
  if (!screen) return;
  const pdaDevice = document.getElementById('pda-device');
  if (!pdaDevice) return;

  // 1) Neviditelné TextBoxItems + spárovaný Label
  (screen.uiItems || []).forEach(item => {
    if (item.type !== 'TextBoxItem') return;
    if (!(item.visible === false || item.visible === '0')) return;
    const sel = `.canvas-item[data-code="${item.code}"], .paired-item[data-code="${item.code}"]`;
    pdaDevice.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; });
  });

  // 2) Disabled ButtonItem v button area
  const btnEnabledMap = {};
  (screen.uiItems || []).filter(i => i.type === 'ButtonItem').forEach(i => {
    btnEnabledMap[i.code] = !(i.enabled === false || i.enabled === '0');
  });
  pdaDevice.querySelectorAll('#pda-button-area .canvas-item, .screen200-buttons .canvas-item, .pda-land-right .canvas-item').forEach(el => {
    const code = el.dataset.code || '';
    if (code in btnEnabledMap && !btnEnabledMap[code]) el.style.display = 'none';
  });

  // 3) Disabled MenuItem v button area + hamburger overlay
  const miEnabledMap = {};
  ((screen.menu || {}).menuItems || []).forEach(mi => {
    miEnabledMap[mi.code] = !(mi.enabled === false || mi.enabled === '0');
  });
  pdaDevice.querySelectorAll('#pda-button-area .mi-preview, .screen200-buttons .mi-preview, #core-menu-overlay .mi-preview, .pda-land-right .mi-preview').forEach(el => {
    const code = el.dataset.micode || '';
    if (code in miEnabledMap && !miEnabledMap[code]) el.style.display = 'none';
  });
}

/**
 * Vykreslí jednu stránku obrazovky. Phase 3.3: jen header + title + ToC entry +
 * levý sloupec (PDA render). Phase 3.4+ doplní screen swapping a pravý sloupec.
 */
async function _renderScreenPage(doc, config, screenIdx) {
  doc.addPage('a4', 'portrait');
  PDF_RENDER.drawHeader(doc, config.projectName, 'Obrazovky');

  const screen = APP.screens[screenIdx];
  const screenName = screen
    ? (screen.screenName || screen.procCode || `Obrazovka ${screenIdx + 1}`)
    : `Obrazovka ${screenIdx + 1}`;
  const sectionTitle = `Obrazovka ${screenIdx + 1}: "${screenName}"`;
  _appendTocEntry(sectionTitle, doc.internal.getNumberOfPages());

  // Title bar
  doc.setFontSize(16);
  doc.setTextColor(40, 40, 40);
  doc.text(sectionTitle, PDF_RENDER.MARGIN.left, 22);
  // Divider
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.line(PDF_RENDER.MARGIN.left, 25, pageW - PDF_RENDER.MARGIN.right, 25);
  doc.setTextColor(0, 0, 0);

  // Capture PDA render — swap to target screen first, restore after
  const swapHandle = _withTemporaryScreen(screenIdx);
  await _pdfYield(); // let DOM reflect the re-render
  const pdaDevice = document.getElementById('pda-device');
  // Inline iframes (text_title atd.) — html2canvas neumí číst obsah iframe
  const replacedFrames = _inlineIframesForCapture(pdaDevice);
  await _pdfYield(); // let replacement DIVs paint
  const result = await PDF_RENDER.rasterize(pdaDevice, { scale: 2, backgroundColor: '#FFFFFF' });
  _restoreIframes(replacedFrames);
  swapHandle.restore();

  const leftX = PDF_RENDER.MARGIN.left;
  const leftW = (pageW - PDF_RENDER.MARGIN.left - PDF_RENDER.MARGIN.right) * 0.38;
  const topY  = 32;
  const availH = pageH - topY - 22; // header below 25, footer above pageH-12
  if (result) {
    const aspect = result.w / result.h;
    let w = leftW, h = leftW / aspect;
    if (h > availH) { h = availH; w = h * aspect; }
    PDF_RENDER.addImageSafe(doc, result.dataUrl, 'PNG', leftX, topY, w, h);
  } else {
    // Placeholder
    doc.setFillColor(245, 220, 220);
    doc.rect(leftX, topY, leftW, 60, 'F');
    doc.setTextColor(180, 50, 50);
    doc.setFontSize(10);
    doc.text('⚠ Render obrazovky se nezdařil', leftX + 4, topY + 30);
    doc.setTextColor(0, 0, 0);
    if (config && config._renderErrors) {
      const screenName = screen
        ? (screen.screenName || screen.procCode || `Obrazovka ${screenIdx + 1}`)
        : `Obrazovka ${screenIdx + 1}`;
      config._renderErrors.push(`Obrazovka #${screenIdx + 1}: ${screenName}`);
    }
  }

  // Mini-diagram thumbnail in bottom-left corner
  await _renderMiniDiagram(doc, screenIdx);

  // Right column: popis + UI prvky + menu
  _renderScreenRightColumn(doc, screen, config);
}

/**
 * Render mini-diagram thumbnail to bottom-left of current page,
 * highlighting the active screen card. Skip if project has < 2 screens.
 *
 * Diagram lives in #diagram-area (display:none when not in diagram mode).
 * Cards are .diag-card-wrap[data-idx] inside #diagram-cards.
 * Selection highlight is a CSS class on .diag-pda-device child.
 */
async function _renderMiniDiagram(doc, screenIdx) {
  if ((APP.screens || []).length < 2) return;

  const diagramArea = document.getElementById('diagram-area');
  const diagramCanvas = document.getElementById('diagram-canvas');
  if (!diagramArea || !diagramCanvas) return;

  // If diagram-area is hidden, briefly make it off-screen visible so
  // html2canvas can capture it. We use visibility+position trick.
  const wasHidden = diagramArea.style.display === 'none' || diagramArea.style.display === '';
  const origDisplay  = diagramArea.style.display;
  const origPosition = diagramArea.style.position;
  const origLeft     = diagramArea.style.left;
  const origTop      = diagramArea.style.top;
  const origZIndex   = diagramArea.style.zIndex;
  if (wasHidden) {
    diagramArea.style.display   = 'flex';
    diagramArea.style.position  = 'fixed';
    diagramArea.style.left      = '-9999px';
    diagramArea.style.top       = '-9999px';
    diagramArea.style.zIndex    = '-1';
    // Ensure cards are rendered
    if (document.querySelectorAll('#diagram-cards .diag-card-wrap').length === 0) {
      if (typeof renderDiagram === 'function') renderDiagram();
    }
  }

  // Add temporary CSS for orange highlight (inject once, reuse)
  const HIGHLIGHT_CLASS = 'pdf-mini-diag-highlight';
  let styleEl = document.getElementById('pdf-mini-diag-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'pdf-mini-diag-style';
    styleEl.textContent = `.${HIGHLIGHT_CLASS} { border-color: #F38F24 !important; box-shadow: 0 0 0 3px rgba(243,143,36,0.5) !important; }`;
    document.head.appendChild(styleEl);
  }

  // Apply highlight to the matching card's .diag-pda-device
  const targetCard = document.querySelector(`.diag-card-wrap[data-idx="${screenIdx}"]`);
  const targetPda  = targetCard ? targetCard.querySelector('.diag-pda-device') : null;
  if (targetPda) targetPda.classList.add(HIGHLIGHT_CLASS);

  // Allow DOM + CSS to settle
  await new Promise(r => requestAnimationFrame(r));

  const result = await PDF_RENDER.rasterize(diagramCanvas, { scale: 1, backgroundColor: '#1a2035' });

  // Restore highlight
  if (targetPda) targetPda.classList.remove(HIGHLIGHT_CLASS);

  // Restore diagram-area visibility
  if (wasHidden) {
    diagramArea.style.display   = origDisplay;
    diagramArea.style.position  = origPosition;
    diagramArea.style.left      = origLeft;
    diagramArea.style.top       = origTop;
    diagramArea.style.zIndex    = origZIndex;
  }

  if (!result) return; // silently skip if rasterize fails

  // Place mini-diagram bottom-left, ~35×30 mm
  const pageH = doc.internal.pageSize.getHeight();
  const miniX    = PDF_RENDER.MARGIN.left;
  const miniMaxW = 35;
  const miniMaxH = 30;
  const aspect   = result.w / result.h;
  let w = miniMaxW, h = miniMaxW / aspect;
  if (h > miniMaxH) { h = miniMaxH; w = h * aspect; }
  const miniY = pageH - 22 - h;
  PDF_RENDER.addImageSafe(doc, result.dataUrl, 'PNG', miniX, miniY, w, h);
}

// Řádky bloku "Text k přečtení (TTS)" pro pravý sloupec stránky obrazovky.
// Nevyplněný text -> prázdné pole, volající pak blok vůbec nevypisuje.
function _pdfTtsLines(screen) {
  const raw = (screen && screen.ttsText) ? String(screen.ttsText).trim() : '';
  if (!raw) return [];
  return raw.split('\n').map(line => ({ text: line, indent: false }));
}

/**
 * Vykreslí pravý sloupec na stránce obrazovky:
 * Popis | UI prvky | Menu. Každý blok má nadpis, body, divider.
 */
function _renderScreenRightColumn(doc, screen, config) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const leftEdge  = PDF_RENDER.MARGIN.left;
  const rightEdge = pageW - PDF_RENDER.MARGIN.right;
  const availW    = rightEdge - leftEdge;
  const leftColW  = availW * 0.38;
  const colGap    = 5;
  let   rightX    = leftEdge + leftColW + colGap;
  let   rightW    = availW - leftColW - colGap;

  let y = 32; // matches _renderScreenPage left column topY
  const maxY = pageH - 22;

  function startContinuationPage() {
    // Print "pokračování →" at current y (right-aligned to right edge area)
    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text('pokračování →', rightEdge - 30, y);
    doc.setTextColor(40, 40, 40);

    // New page
    doc.addPage('a4', 'portrait');
    if (config) PDF_RENDER.drawHeader(doc, config.projectName, 'Obrazovky');
    doc.setFontSize(12);
    doc.setTextColor(120, 120, 120);
    doc.text('(pokračování textu z předchozí stránky)', PDF_RENDER.MARGIN.left, 22);
    doc.setTextColor(40, 40, 40);

    // On continuation page, right column extends across the full content width
    rightX = PDF_RENDER.MARGIN.left;
    rightW = availW;
    y = 30;
  }

  function writeBlock(title, bodyLines) {
    // Heading
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text(title, rightX, y);
    y += 5;
    // Body
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    for (let i = 0; i < bodyLines.length; i++) {
      const line = bodyLines[i];
      const wrapped = doc.splitTextToSize(line.text, line.indent ? rightW - 4 : rightW);
      for (let j = 0; j < wrapped.length; j++) {
        if (y > maxY - 5) {
          startContinuationPage();
        }
        if (line.indent) doc.text(wrapped[j], rightX + 4, y);
        else doc.text(wrapped[j], rightX, y);
        y += 4.5;
      }
    }
    y += 3;
    // Divider
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.2);
    doc.line(rightX, y, rightX + rightW, y);
    y += 4;
    doc.setTextColor(0, 0, 0);
  }

  // Block 1: Popis obrazovky
  const descBody = screen.comment
    ? [{ text: screen.comment, indent: false }]
    : [{ text: '—', indent: false }];
  writeBlock('Popis obrazovky:', descBody);

  // Block 1b: Titulek obrazovky (text_title) — HTML stripped, multi-line
  const allItems = screen.uiItems || [];
  const titleLabel = allItems.find(it =>
    it.type === 'LabelItem' && it.code && it.code.toLowerCase() === 'text_title'
  );
  if (titleLabel && titleLabel.text) {
    const plain = _stripHtml(titleLabel.text);
    if (plain) {
      const titleLines = plain.split('\n').map(line => ({ text: line, indent: false }));
      writeBlock('Titulek na obrazovce:', titleLines);
    }
  }

  // Block 1c: Text k přečtení (TTS) — návrhová vlastnost okna, vypíše se jen když je vyplněná
  const ttsLines = _pdfTtsLines(screen);
  if (ttsLines.length) writeBlock('Text k přečtení (TTS):', ttsLines);

  // Block 2: UI prvky
  // Slot pairing (Screen20-style): edit_text_N / combo_N párujeme s Text_N labelem
  // — výpis je pak jeden prvek, kde hint/popis bere z labelu.
  const findLabelForSlot = (suffix) => allItems.find(it =>
    it.type === 'LabelItem' && it.code && it.code.toLowerCase() === `text_${suffix}`.toLowerCase()
  );
  const pairedLabelCodes = new Set();
  // text_title je sloučený do samostatného bloku — skip z UI listu
  if (titleLabel) pairedLabelCodes.add(titleLabel.code);
  allItems.forEach(it => {
    if (it.type !== 'TextBoxItem' && it.type !== 'ComboBoxItem') return;
    const m = it.code && it.code.match(/^(edit_text|combo)_(\d+)$/i);
    if (!m) return;
    const label = findLabelForSlot(m[2]);
    if (label) pairedLabelCodes.add(label.code);
  });

  const uiLines = [];
  allItems.forEach(item => {
    if (item.type === 'DynamicColumnsItem') return;
    if (item.type === 'LabelItem' && pairedLabelCodes.has(item.code)) return; // sloučeno se vstupem
    // Sim-style filtry — pokud prvek nebude v náhledu vidět, nevypisuj ho ani v textu
    if (item.type === 'TextBoxItem' && (item.visible === false || item.visible === '0')) return;
    if (item.type === 'ButtonItem'  && (item.enabled === false || item.enabled === '0')) return;

    const typeLabel = uiItemTypeLabel(item.type);

    // Pro vstupy se slot suffixem vezmi hint + comment z párovaného labelu
    let hint = item.text;
    let pairedComment = null;
    if (item.type === 'TextBoxItem' || item.type === 'ComboBoxItem') {
      const m = item.code && item.code.match(/^(edit_text|combo)_(\d+)$/i);
      if (m) {
        const label = findLabelForSlot(m[2]);
        if (label) {
          if (label.text) hint = label.text;
          if (!item.comment && label.comment) pairedComment = label.comment;
        }
      }
    }

    uiLines.push({ text: `• ${item.code}  (${typeLabel})`, indent: false });
    if (hint) uiLines.push({ text: hint, indent: true });
    if (item.comment) uiLines.push({ text: item.comment, indent: true });
    else if (pairedComment) uiLines.push({ text: pairedComment, indent: true });
    // D14: validace vstupu pro simulaci = zároveň zadání pro programátora
    if (Array.isArray(item.simValidation)) item.simValidation.forEach(r => {
      if (!r || !r.op) return;
      const opL = (SIM_RULE_OPS.find(o => o.op === r.op) || {}).label || r.op;
      uiLines.push({ text: `Validace: platné, když ${opL}${r.value ? ' ' + r.value : ''}` + (r.message ? ` -> chyba "${r.message}"` : ''), indent: true });
    });

    if ((item.type === 'ListViewItem' || item.type === 'MultiLineListItem') && Array.isArray(item.columns) && item.columns.length > 0) {
      const regCols = item.columns.filter(c => c.type !== 'DynamicColumnsItem');
      const dynCols = item.columns.filter(c => c.type === 'DynamicColumnsItem');
      if (regCols.length > 0) {
        const colLabels = regCols
          .map(c => (c.text && String(c.text).trim()) || c.code || '?')
          .join(', ');
        uiLines.push({ text: `Sloupce: ${colLabels}`, indent: true });
      }
      if (dynCols.length > 0) {
        const dynReprs = dynCols.map(_formatDynColRepr).join(', ');
        uiLines.push({ text: `Dynamické: ${dynReprs}`, indent: true });
      }
    }
  });
  if (uiLines.length === 0) uiLines.push({ text: '—', indent: false });
  writeBlock('UI prvky:', uiLines);

  // Block 3: Menu
  const menu = screen.menu || {};
  const menuItems = menu.menuItems || [];
  const rightBtn = menu.rightMenuButtonCode;
  const menuTitle = rightBtn ? `Menu (${rightBtn} vpravo):` : 'Menu:';
  const menuLines = [];
  menuItems.forEach(mi => {
    if (mi.isSeparator) {
      menuLines.push({ text: '—————', indent: false });
      return;
    }
    // Sim-style filtr: disabled menu položku v náhledu nevidíme, ani v textu
    if (mi.enabled === false || mi.enabled === '0') return;
    menuLines.push({ text: `• ${mi.text || '(bez textu)'}`, indent: false });
    if (mi.comment) menuLines.push({ text: mi.comment, indent: true });
  });
  if (menuLines.length === 0) menuLines.push({ text: '—', indent: false });
  writeBlock(menuTitle, menuLines);

  // Náměty C11 + A1–A6: stav vůči přijaté verzi a diskuse k oknu
  const st = reviewScreenStatus(screen, APP.review);
  if (st === 'new' || st === 'changed') {
    writeBlock('Stav:', [{ text: st === 'new' ? 'NOVÉ okno' : 'ZMĚNĚNO oproti přijaté verzi', indent: false }]);
  }
  const threads = reviewThreads(screen);
  if (threads.length) {
    const fmt = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
    const who = c => `${(REVIEW_ROLES[c.role] || REVIEW_ROLES.analyst).label}${c.author ? ' ' + c.author : ''}, ${fmt(c.createdAt)}`;
    const lines = [];
    threads.forEach(t => {
      lines.push({ text: `[${t.root.status === 'resolved' ? 'vyřešeno' : 'otevřené'}] ${who(t.root)}: ${t.root.text}`, indent: false });
      t.replies.forEach(r => lines.push({ text: `${who(r)}: ${r.text}`, indent: true }));
    });
    writeBlock('Připomínky:', lines);
  }
}

/**
 * Spočítá natural bounding box karet v diagramu (v canvas-space souřadnicích).
 * Volitelný filtr — předaná funkce(el) → bool, jen true elementy se zahrnou.
 */
function _computeDiagramBbox(filterFn) {
  const sel = '#diagram-cards .diag-card-wrap, #diagram-cards .diag-logic-node, #diagram-cards .diag-alias-node';
  const elements = document.querySelectorAll(sel);
  if (elements.length === 0) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, count = 0;
  elements.forEach(el => {
    if (filterFn && !filterFn(el)) return;
    const x = parseFloat(el.style.left) || 0;
    const y = parseFloat(el.style.top) || 0;
    const w = el.offsetWidth  || 100;
    const h = el.offsetHeight || 80;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + w);
    maxY = Math.max(maxY, y + h);
    count++;
  });
  if (count === 0) return null;
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

/**
 * Spočítá {zoom, pan} aby bbox přesně padl do viewport #diagram-canvas
 * (s `padding` px okrajem). zoom je shora omezen 2.0 (žádné rozsekané pixely).
 */
function _fitViewToBbox(bbox, padding) {
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas || !bbox) return null;
  const cw = canvas.offsetWidth;
  const ch = canvas.offsetHeight;
  if (cw <= 0 || ch <= 0) return null;
  const pad = padding == null ? 40 : padding;
  const targetW = bbox.w + pad * 2;
  const targetH = bbox.h + pad * 2;
  const zoom = Math.min(cw / targetW, ch / targetH, 2.0);
  const centerX = (bbox.minX + bbox.maxX) / 2;
  const centerY = (bbox.minY + bbox.maxY) / 2;
  return {
    zoom,
    pan: { x: cw / 2 - centerX * zoom, y: ch / 2 - centerY * zoom },
  };
}

/**
 * Zachytí oblast diagramu odpovídající `bbox` (v canvas-space). Místo
 * zmenšení přes transform:scale (html2canvas má známé problémy s
 * descendant rendering při scaled parentu — vznikají černé obdélníky)
 * dočasně ZVĚTŠÍ #diagram-canvas tak, aby bbox + padding přesně padl
 * při zoom=1, pak captures. Po skončení obnoví původní velikost +
 * zoom/pan.
 */
async function _captureDiagramAtBbox(bbox, padding, bgcolor) {
  if (!bbox) return null;
  const canvas = document.getElementById('diagram-canvas');
  if (!canvas) return null;

  const pad = padding == null ? 40 : padding;
  const targetW = Math.max(1, bbox.w + pad * 2);
  const targetH = Math.max(1, bbox.h + pad * 2);

  // Backup CSS + zoom/pan
  const origZoom = _diagZoom;
  const origPan = { ..._diagPan };
  const origCanvasCss = canvas.style.cssText;

  try {
    // Resize canvas to natural bbox dimensions, override absolute positioning
    canvas.style.width  = targetW + 'px';
    canvas.style.height = targetH + 'px';
    canvas.style.right  = 'auto';
    canvas.style.bottom = 'auto';
    canvas.style.overflow = 'visible';

    // Reset zoom + pan tak, aby bbox.minX-pad bylo na (0,0)
    _diagZoom = 1;
    _diagPan = { x: -bbox.minX + pad, y: -bbox.minY + pad };
    if (typeof _applyDiagramTransform === 'function') _applyDiagramTransform();
    if (typeof _renderDiagramEdges === 'function') _renderDiagramEdges();

    await new Promise(r => requestAnimationFrame(r));
    await new Promise(r => setTimeout(r, 100));

    return await PDF_RENDER.rasterize(canvas, {
      scale: 2,
      backgroundColor: bgcolor || '#1a2035',
    });
  } finally {
    canvas.style.cssText = origCanvasCss;
    _diagZoom = origZoom;
    _diagPan = origPan;
    if (typeof _applyDiagramTransform === 'function') _applyDiagramTransform();
    if (typeof _renderDiagramEdges === 'function') _renderDiagramEdges();
  }
}

/**
 * (Legacy) Aplikuje zoom+pan na diagram a zachytí. Ponechán pro kompatibilitu,
 * ale strategie nyní preferují _captureDiagramAtBbox kvůli html2canvas + scale() bugu.
 */
async function _captureDiagramAtView(view, bgcolor) {
  if (!view) return null;
  const origZoom = _diagZoom;
  const origPan = { ..._diagPan };
  try {
    _diagZoom = view.zoom;
    _diagPan = view.pan;
    if (typeof _applyDiagramTransform === 'function') _applyDiagramTransform();
    if (typeof _renderDiagramEdges === 'function') _renderDiagramEdges();
    await new Promise(r => requestAnimationFrame(r));
    await new Promise(r => setTimeout(r, 50));
    return await PDF_RENDER.rasterize(document.getElementById('diagram-canvas'), {
      scale: 2,
      backgroundColor: bgcolor || '#1a2035',
    });
  } finally {
    _diagZoom = origZoom;
    _diagPan = origPan;
    if (typeof _applyDiagramTransform === 'function') _applyDiagramTransform();
    if (typeof _renderDiagramEdges === 'function') _renderDiagramEdges();
  }
}

/**
 * Vykreslí přehledovou stránku diagramu (A4 landscape).
 * Používá _captureDiagramAtView s fit-to-all bbox.
 * Vrací rasterizovaný diagram ({ dataUrl, w, h } | null).
 */
async function _renderDiagramOverviewPage(doc, config) {
  doc.addPage('a4', 'landscape');
  PDF_RENDER.drawHeader(doc, config.projectName, 'Diagram');
  _appendTocEntry('Diagram', doc.internal.getNumberOfPages());

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  doc.setFontSize(16);
  doc.setTextColor(40, 40, 40);
  doc.text('Diagram — přehled', PDF_RENDER.MARGIN.left, 22);
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(PDF_RENDER.MARGIN.left, 25, pageW - PDF_RENDER.MARGIN.right, 25);

  // Fit-to-all: zvětší canvas na natural bbox + zoom=1, žádný scale transform
  const bbox = _computeDiagramBbox();
  let result;
  if (bbox) {
    result = await _captureDiagramAtBbox(bbox, 40, '#1a2035');
  } else {
    result = await PDF_RENDER.rasterize(document.getElementById('diagram-canvas'), { scale: 2, backgroundColor: '#1a2035' });
  }

  if (result) {
    const topY = 30;
    const availH = pageH - topY - 22;
    const availW = pageW - PDF_RENDER.MARGIN.left - PDF_RENDER.MARGIN.right;
    const aspect = result.w / result.h;
    let w = availW, h = availW / aspect;
    if (h > availH) { h = availH; w = h * aspect; }
    const x = PDF_RENDER.MARGIN.left + (availW - w) / 2;
    PDF_RENDER.addImageSafe(doc, result.dataUrl, 'PNG', x, topY, w, h);
  } else {
    doc.setFontSize(12);
    doc.setTextColor(180, 50, 50);
    doc.text('⚠ Render diagramu se nezdařil', pageW / 2, pageH / 2, { align: 'center' });
    doc.setTextColor(0, 0, 0);
    if (config && config._renderErrors) config._renderErrors.push('Diagram');
  }

  return result;
}

/**
 * Load Image element from a data URL (for canvas-based cropping).
 */
function _loadImageFromDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/**
 * Strategie "Auto-fit + zoom-iny": 4 stránky se čtvrtinovými výřezy
 * (TL/TR/BL/BR) z přijatého overview rasteru.
 */
async function _renderDiagramZoomIns(doc, config) {
  const bbox = _computeDiagramBbox();
  if (!bbox) return;

  const midX = (bbox.minX + bbox.maxX) / 2;
  const midY = (bbox.minY + bbox.maxY) / 2;
  const overlap = 0.05; // 5% překryv mezi kvadranty (čitelnost karet na hraně)
  const overlapX = bbox.w * overlap;
  const overlapY = bbox.h * overlap;

  const quadrants = [
    { name: 'levý horní kvadrant',
      bbox: _bboxRect(bbox.minX - overlapX, bbox.minY - overlapY, midX + overlapX, midY + overlapY) },
    { name: 'pravý horní kvadrant',
      bbox: _bboxRect(midX - overlapX, bbox.minY - overlapY, bbox.maxX + overlapX, midY + overlapY) },
    { name: 'levý dolní kvadrant',
      bbox: _bboxRect(bbox.minX - overlapX, midY - overlapY, midX + overlapX, bbox.maxY + overlapY) },
    { name: 'pravý dolní kvadrant',
      bbox: _bboxRect(midX - overlapX, midY - overlapY, bbox.maxX + overlapX, bbox.maxY + overlapY) },
  ];

  for (const q of quadrants) {
    if (_pdfCancelFlag) return;

    // Live capture: zvětší canvas na q.bbox + zoom=1
    const result = await _captureDiagramAtBbox(q.bbox, 30, '#1a2035');
    if (!result) continue;

    doc.addPage('a4', 'landscape');
    PDF_RENDER.drawHeader(doc, config.projectName, 'Diagram');

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text(`Diagram — zoom: ${q.name}`, PDF_RENDER.MARGIN.left, 22);
    doc.setDrawColor(220, 220, 220);
    doc.line(PDF_RENDER.MARGIN.left, 25, pageW - PDF_RENDER.MARGIN.right, 25);
    doc.setTextColor(0, 0, 0);

    const topY = 30;
    const availH = pageH - topY - 22;
    const availW = pageW - PDF_RENDER.MARGIN.left - PDF_RENDER.MARGIN.right;
    const aspect = result.w / result.h;
    let w = availW, h = availW / aspect;
    if (h > availH) { h = availH; w = h * aspect; }
    const x = PDF_RENDER.MARGIN.left + (availW - w) / 2;
    PDF_RENDER.addImageSafe(doc, result.dataUrl, 'PNG', x, topY, w, h);
  }
}

function _bboxRect(x1, y1, x2, y2) {
  return { minX: x1, minY: y1, maxX: x2, maxY: y2, w: x2 - x1, h: y2 - y1 };
}

/**
 * Strategie "Dlaždice": rozdělí overview raster na N×M dlaždic s 10% překryvem,
 * každá dlaždice = vlastní A4 landscape stránka.
 * Počet dlaždic se počítá tak, aby každá byla ~250 DPI v cílovém PDF formátu.
 */
async function _renderDiagramTiles(doc, config) {
  const bbox = _computeDiagramBbox();
  if (!bbox) return;

  // Cíl: ~A4 landscape ≈ 270mm × 175mm = 1.54:1. Spočítáme cols × rows tak,
  // aby každá dlaždice měla cca tento poměr a aby žádná dlaždice nebyla zoomovaná dolů.
  // Heuristika: pro každý ~500px (canvas-space) bbox dimensions jednu dlaždici.
  const targetTilePx = 500;
  const cols = Math.max(1, Math.ceil(bbox.w / targetTilePx));
  const rows = Math.max(1, Math.ceil(bbox.h / targetTilePx));
  const tileW = bbox.w / cols;
  const tileH = bbox.h / rows;
  const overlapFrac = 0.10;
  const overlapX = tileW * overlapFrac;
  const overlapY = tileH * overlapFrac;

  let tileIdx = 0;
  const total = rows * cols;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (_pdfCancelFlag) return;
      tileIdx++;

      const tileBbox = _bboxRect(
        bbox.minX + c * tileW - overlapX,
        bbox.minY + r * tileH - overlapY,
        bbox.minX + (c + 1) * tileW + overlapX,
        bbox.minY + (r + 1) * tileH + overlapY
      );
      const result = await _captureDiagramAtBbox(tileBbox, 20, '#1a2035');
      if (!result) continue;

      doc.addPage('a4', 'landscape');
      PDF_RENDER.drawHeader(doc, config.projectName, 'Diagram');
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      doc.setFontSize(13);
      doc.setTextColor(40, 40, 40);
      doc.text(`Dlaždice ${tileIdx} / ${total}  (sloupec ${c + 1}, řádek ${r + 1})`, PDF_RENDER.MARGIN.left, 22);
      doc.setDrawColor(220, 220, 220);
      doc.line(PDF_RENDER.MARGIN.left, 25, pageW - PDF_RENDER.MARGIN.right, 25);
      doc.setTextColor(0, 0, 0);

      const topY = 30;
      const availH = pageH - topY - 22;
      const availW = pageW - PDF_RENDER.MARGIN.left - PDF_RENDER.MARGIN.right;
      const aspect = result.w / result.h;
      let w = availW, h = availW / aspect;
      if (h > availH) { h = availH; w = h * aspect; }
      const x = PDF_RENDER.MARGIN.left + (availW - w) / 2;
      PDF_RENDER.addImageSafe(doc, result.dataUrl, 'PNG', x, topY, w, h);
    }
  }
}

/**
 * Strategie "Clustery": pro každou slabě souvislou komponentu jedna stránka,
 * out-of-cluster karty dočasně skryté (display:none).
 * Předpokládáme aktivní diagram mode (volající z generatePdf to zajistil).
 */
async function _renderDiagramClusters(doc, config) {
  const clusters = detectClusters({ screens: APP.screens, diagram: APP.diagram });
  if (!clustersAreSplittable(clusters, APP.screens.length)) {
    // Should be unreachable — pre-export dialog disables the option in this case.
    // Defensive: silently skip.
    return;
  }

  const diagramCanvas = document.getElementById('diagram-canvas');
  if (!diagramCanvas) return;

  for (let i = 0; i < clusters.length; i++) {
    if (_pdfCancelFlag) return;
    const cluster = clusters[i];

    // Hide cards NOT in this cluster
    const restoreList = [];
    document.querySelectorAll('.diag-card-wrap[data-idx]').forEach(el => {
      const idxStr = el.getAttribute('data-idx');
      if (idxStr == null) return;
      const idx = parseInt(idxStr, 10);
      if (!cluster.screenIdxs.has(idx)) {
        restoreList.push({ el, originalDisplay: el.style.display });
        el.style.display = 'none';
      }
    });

    // Bbox jen z viditelných karet (cluster) + fit-to-bbox live capture
    const clusterBbox = _computeDiagramBbox(el => {
      const idxStr = el.getAttribute && el.getAttribute('data-idx');
      if (idxStr == null) return true; // logic node / alias node — počítej do bbox
      return cluster.screenIdxs.has(parseInt(idxStr, 10));
    });
    const result = clusterBbox
      ? await _captureDiagramAtBbox(clusterBbox, 40, '#1a2035')
      : await PDF_RENDER.rasterize(diagramCanvas, { scale: 2, backgroundColor: '#1a2035' });

    // Restore hidden cards
    restoreList.forEach(r => { r.el.style.display = r.originalDisplay; });

    doc.addPage('a4', 'landscape');
    PDF_RENDER.drawHeader(doc, config.projectName, 'Diagram');

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const entryScreen = APP.screens[cluster.entryIdx];
    const entryName = entryScreen
      ? (entryScreen.screenName || entryScreen.procCode || `Obrazovka ${cluster.entryIdx + 1}`)
      : '(neznámá)';
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text(`Cluster ${i + 1}: ${cluster.screenIdxs.size} obrazovek, vstupní bod „${entryName}"`, PDF_RENDER.MARGIN.left, 22);
    doc.setDrawColor(220, 220, 220);
    doc.line(PDF_RENDER.MARGIN.left, 25, pageW - PDF_RENDER.MARGIN.right, 25);
    doc.setTextColor(0, 0, 0);

    if (result) {
      const topY = 30;
      const availH = pageH - topY - 22;
      const availW = pageW - PDF_RENDER.MARGIN.left - PDF_RENDER.MARGIN.right;
      const aspect = result.w / result.h;
      let w = availW, h = availW / aspect;
      if (h > availH) { h = availH; w = h * aspect; }
      const x = PDF_RENDER.MARGIN.left + (availW - w) / 2;
      PDF_RENDER.addImageSafe(doc, result.dataUrl, 'PNG', x, topY, w, h);
    } else {
      doc.setFontSize(12);
      doc.setTextColor(180, 50, 50);
      doc.text(`⚠ Render clusteru ${i + 1} se nezdařil`, pageW / 2, pageH / 2, { align: 'center' });
      doc.setTextColor(0, 0, 0);
      if (config && config._renderErrors) config._renderErrors.push(`Cluster ${i + 1}`);
    }
  }
}

/**
 * Sekce "Přehled přechodů" — A4 portrait, autoTable plugin.
 * Pokud diagram nemá hrany, sekci přeskočí (ToC ji nezahrne).
 */
function _renderTransitionsTable(doc, config) {
  const project = { screens: APP.screens, diagram: APP.diagram };
  const rows = buildTransitionsTable(project);
  if (rows.length === 0) return; // no edges — skip section per spec

  doc.addPage('a4', 'portrait');
  PDF_RENDER.drawHeader(doc, config.projectName, 'Přechody');
  _appendTocEntry('Přehled přechodů', doc.internal.getNumberOfPages());

  const pageW = doc.internal.pageSize.getWidth();
  doc.setFontSize(16);
  doc.setTextColor(40, 40, 40);
  doc.text('Přehled přechodů', PDF_RENDER.MARGIN.left, 22);
  doc.setDrawColor(220, 220, 220);
  doc.line(PDF_RENDER.MARGIN.left, 25, pageW - PDF_RENDER.MARGIN.right, 25);
  doc.setTextColor(0, 0, 0);

  const hasAliasUsage = rows.some(r => r.viaAlias);

  doc.autoTable({
    startY: 30,
    margin: { left: PDF_RENDER.MARGIN.left, right: PDF_RENDER.MARGIN.right },
    head: [['#', 'Z obrazovky', 'Tlačítkem', 'Na', 'Podmínka']],
    body: rows.map((r, i) => [
      String(i + 1),
      r.from,
      r.port,
      r.toIsLogic ? `${r.to} (logický uzel)` : r.to,
      r.condition || '—',
    ]),
    styles: { font: 'Roboto', fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [243, 143, 36], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'right' },
      2: { cellWidth: 30 },
      4: { cellWidth: 30 },
    },
  });

  if (hasAliasUsage) {
    const afterY = doc.lastAutoTable.finalY + 8;
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text('Některé přechody vedou přes aliasy obrazovek. V tabulce jsou pro přehlednost', PDF_RENDER.MARGIN.left, afterY);
    doc.text('uvedeny cílové obrazovky.', PDF_RENDER.MARGIN.left, afterY + 4);
    doc.setTextColor(0, 0, 0);
  }
}

async function generatePdf(config) {
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    PDF_FONTS.registerCzechFont(doc);
    doc.setFontSize(10);

    const totals = _computeTotals(config);
    _tocEntries = [];
    config._renderErrors = [];

    // Page 1: Cover
    if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
    _pdfReportProgress(5, 'Generuji titulku…');
    await _pdfYield();
    _renderCoverPage(doc, config, totals);

    // Page 2: ToC placeholder
    if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
    _renderTocPlaceholder(doc, config);

    // ----- DIAGRAM BLOCK (Phase 4): mode-switch into diagram mode, then back -----
    if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
    _pdfReportProgress(8, 'Renderuji diagram…');
    const originalModeBtn = document.querySelector('.mode-toggle-btn.active');
    const originalMode = originalModeBtn
      ? originalModeBtn.id.replace('btn-mode-', '')
      : 'editor';
    if (typeof setEditorMode === 'function') {
      setEditorMode('diagram');
      await _pdfYield();
      await new Promise(r => setTimeout(r, 200)); // give dagre time to lay out
    }

    const diagramRaster = await _renderDiagramOverviewPage(doc, config);

    // Strategie: Auto-fit + zoom-iny (jen pokud má smysl: >= 8 nodes)
    const totalNodes = config.screenIdxs.length + (APP.diagram.logicNodes || []).length;
    if (config.diagramStrategy === 'autofit' && diagramRaster && totalNodes >= 8) {
      if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
      _pdfReportProgress(12, 'Renderuji zoom-iny…');
      await _pdfYield();
      await _renderDiagramZoomIns(doc, config);
    }

    if (config.diagramStrategy === 'tiles' && diagramRaster) {
      if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
      _pdfReportProgress(12, 'Renderuji dlaždice…');
      await _pdfYield();
      await _renderDiagramTiles(doc, config);
    }

    if (config.diagramStrategy === 'clusters' && diagramRaster) {
      if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
      _pdfReportProgress(12, 'Renderuji clustery…');
      await _pdfYield();
      await _renderDiagramClusters(doc, config);
    }

    // Restore mode AFTER all diagram operations
    if (typeof setEditorMode === 'function') {
      setEditorMode(originalMode);
      await _pdfYield();
    }
    // ----- END DIAGRAM BLOCK -----

    // Phase 4.5: transitions table
    if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
    _pdfReportProgress(20, 'Sestavuji tabulku přechodů…');
    await _pdfYield();
    _renderTransitionsTable(doc, config);

    // Phase 3.3: per-screen pages
    for (let i = 0; i < config.screenIdxs.length; i++) {
      if (_pdfCancelFlag) { closeModal('pdf-export-progress'); return; }
      const idx = config.screenIdxs[i];
      const pct = 10 + Math.floor((i / config.screenIdxs.length) * 70);
      const screen = APP.screens[idx];
      const name = screen ? (screen.screenName || screen.procCode || `Obrazovka ${idx + 1}`) : `Obrazovka ${idx + 1}`;
      _pdfReportProgress(pct, `Renderuji obrazovku: "${name}"`);
      await _pdfYield();
      await _renderScreenPage(doc, config, idx);
    }

    // Pass 2: rewrite ToC with real page numbers
    _rewriteTocPageNumbers(doc, config);

    // Final pass: draw footer on all non-cover pages
    _drawFootersOnAllPages(doc, config);

    _pdfReportProgress(100, 'Hotovo');
    doc.save(config.filename);

    // Error summary — show toast/alert if any rasterize failed
    if (config._renderErrors && config._renderErrors.length > 0) {
      const summary = `PDF vygenerováno, ale ${config._renderErrors.length} render(ů) se nezdařil(o):\n` +
        config._renderErrors.join('\n');
      if (typeof showToast === 'function') showToast(summary);
      else alert(summary);
    }
  } catch (err) {
    console.error('PDF generation failed:', err);
    alert('Chyba při generování PDF: ' + err.message);
  } finally {
    closeModal('pdf-export-progress');
  }
}

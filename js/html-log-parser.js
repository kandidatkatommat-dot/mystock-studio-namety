// ===== HTML_LOG_PARSER =====
//
// Parser pro HTML log soubory generované procedurou `dbo.yat_fn_lgs_wmsc_pda_log2html`.
// Vstup: HTML string (jeden soubor = jeden device průchod, N oken).
//
// Podporuje OBA vzhledy logu:
//  - starý (do /013/): okno = <table>, meta v buňce td.Grid.SF1, popisky "Zahájení:"/"Ukončení:",
//    tlačítka jako td.BFG.Button / td.BFG.MenuItem;
//  - nový "card" (/014/, KV-R16889): okno = div.Scrn, meta v div.meta NAD kartou, popisky
//    "Zobrazení okna:"/"Potvrzení okna:", tlačítka jako divy v .ButtonRow (div.Button / div.MenuCode).
//
// Výstup: { device, windows: [...] }, kde windows je v CHRONOLOGICKÉM pořadí
// (HTML log generuje nejnovější okno NAHOŘE — parser obrátí).
//
// Konzumováno funkcí _doImportHtmlLog() v import-export.js.
// Mapování window → screen model probíhá v buildHtmlLogScreenList() pomocí
// existující parseXML() (pokud window.xml existuje) nebo placeholderu jinak.
//
// Pure funkce — žádné side effects, žádné volání APP.* nebo DOM mimo
// parseFromString.

function parseHtmlLog(text) {
  if (typeof text !== 'string') throw new Error('parseHtmlLog: vstup není string');
  const doc = new DOMParser().parseFromString(text, 'text/html');

  // Device z <title>"Log stavu mobilních terminálů: EMU_DG"</title> (nebo z prvního okna jako fallback).
  let device = '';
  const titleEl = doc.querySelector('title');
  if (titleEl) {
    const m = titleEl.textContent.match(/:\s*(\S+)\s*$/);
    if (m) device = m[1];
  }

  const windowDivs = doc.querySelectorAll('div.WindowDefault, div.WindowLogin, div.WindowMenuSelected');
  const windows = [];

  for (const wd of windowDivs) {
    const win = _parseHtmlLogWindow(wd);
    if (win) {
      if (!device) device = win.device || '';
      windows.push(win);
    }
  }

  // HTML log má okna v opačném pořadí (nejnovější nahoře) — obrátit chronologicky.
  windows.reverse();

  return { device, windows };
}

function _parseHtmlLogWindow(wd) {
  const windowClass = ['WindowDefault','WindowLogin','WindowMenuSelected']
    .find(c => wd.classList.contains(c)) || 'WindowDefault';

  // Meta blok: starý vzhled = header buňka tabulky (td.Grid.SF1), nový card vzhled = div.meta nad kartou .Scrn.
  const headerCell = wd.querySelector('.window_main td.Grid.SF1')
                  || wd.querySelector('.window_main div.meta');
  if (!headerCell) return null;

  const headerHtml = headerCell.innerHTML;
  const procName  = (headerHtml.match(/Procedura:\s*<\/B>\s*dbo\.(\w+)/i)         || [,''])[1];
  const oknoTyp   = (headerHtml.match(/Okno_typ:\s*<\/B>\s*(\d+)/i)               || [,''])[1];
  const deviceID  = (headerHtml.match(/DeviceID:\s*<\/B>\s*([^<\s]+)/i)           || [,''])[1];
  // Časy: nový vzhled má popisky přejmenované (Zobrazení okna/Potvrzení okna) a hodnota nemusí končit <BR>.
  const startedAt = _htmlLogMetaValue(headerHtml, ['Zobrazení okna', 'Zahájení']);
  const endedAt   = _htmlLogMetaValue(headerHtml, ['Potvrzení okna', 'Ukončení']);
  const duration  = _htmlLogMetaValue(headerHtml, ['Trvání']);

  // UIDefinition XML extrakce — najdi <label> s textem "Definice okna" → sourozenecký <div class="json_content"><pre>
  let xml = null;
  const labels = wd.querySelectorAll('.detail_section label.json_toggle_label');
  for (const lbl of labels) {
    if (/Definice okna/i.test(lbl.textContent)) {
      const section = lbl.closest('.detail_section');
      const pre = section?.querySelector('.json_content pre');
      const raw = (pre?.textContent || '').trim();
      if (raw) xml = raw;
      break;
    }
  }

  // Selected button pro flow — najít první prvek s title="Button_*" a třídou Selected.
  // Starý vzhled: td.BFG v tabulce (td.Button / td.MenuItem); nový card vzhled: divy v .ButtonRow (div.Button / div.MenuCode).
  let selectedButton = null;
  let btnEls = wd.querySelectorAll('.window_main td.BFG');
  if (!btnEls.length) btnEls = wd.querySelectorAll('.window_main .ButtonRow div');
  for (const el of btnEls) {
    const title = el.getAttribute('title') || '';
    if (!/^Button_/i.test(title)) continue;
    if (!el.classList.contains('Selected')) continue;
    const kind = (el.classList.contains('MenuItem') || el.classList.contains('MenuCode')) ? 'MenuItem'
               : el.classList.contains('Button')   ? 'Button'
               : null;
    if (!kind) continue;
    selectedButton = { title, kind };
    break;
  }

  return {
    procName, oknoTyp, startedAt, endedAt, duration,
    windowClass, xml, selectedButton,
    device: deviceID
  };
}

// Hodnota meta popisku "<popisek>: </B>hodnota" — první popisek ze seznamu, který v html existuje.
// Hodnota končí nejbližším tagem nebo entitou (starý vzhled: <BR>; nový card vzhled: &nbsp; mezi popisky).
function _htmlLogMetaValue(html, labels) {
  for (const label of labels) {
    const m = html.match(new RegExp(label + ':\\s*<\\/B>\\s*([^<&]+)', 'i'));
    if (m) return m[1].trim();
  }
  return '';
}

// Vstup: pole windows (uz v chronologickem poradi), opts.merge: boolean
// Vystup: { screens, stepNodeId }
//   screens     = [{ nodeId, procName, oknoTyp, xml, windowIdx, windowClass }, ...]
//   stepNodeId  = pole nodeId per windowIdx (pro buildHtmlLogEdgeList)
//
// Merge mod: okna se stejnym procName se sloucí do jednoho uzlu (prvni vyskyt vyhrava — bere se jeho XML).
// Bez merge: nodeId = sNN_<procName> (2-digit step number).
function buildHtmlLogScreenList(windows, opts) {
  opts = opts || {};
  const merge = !!opts.merge;
  const mergeMode = opts.mergeMode || 'proc';
  const N = windows.length;
  if (N === 0) return { screens: [], stepNodeId: [] };

  const stepNodeId = new Array(N);
  const screens = [];
  const seen = {};          // mergeKey → nodeId (v merge módu)
  const variantCount = {};  // procName → počet variant

  for (let i = 0; i < N; i++) {
    const w = windows[i];
    if (merge) {
      const key = _screenMergeKey(w.procName, w.xml, mergeMode);
      if (seen[key] === undefined) {
        const variant = (variantCount[w.procName] || 0) + 1;
        variantCount[w.procName] = variant;
        const nodeId = variant === 1 ? w.procName : `${w.procName} (var. ${variant})`;
        seen[key] = nodeId;
        screens.push({
          nodeId,
          procName: w.procName,
          oknoTyp: w.oknoTyp,
          xml: w.xml,
          windowIdx: i,
          windowClass: w.windowClass,
        });
      }
      stepNodeId[i] = seen[key];
    } else {
      const stepLabel = (i + 1).toString().padStart(2, '0');
      const nodeId = `s${stepLabel}_${w.procName}`;
      screens.push({
        nodeId,
        procName: w.procName,
        oknoTyp: w.oknoTyp,
        xml: w.xml,
        windowIdx: i,
        windowClass: w.windowClass,
      });
      stepNodeId[i] = nodeId;
    }
  }

  return { screens, stepNodeId };
}

// Vstup: windows, stepNodeId (mapování windowIdx → nodeId), opts.merge
// Vystup: [{ from, to, label }, ...]
//   label = '@menuCode=<title>' | '@button=<title>' | ''
//
// HTML log NENI cyklicky — nevytvarime hranu z posledniho okna zpet na prvni.
// V merge modu se duplikatni hrany (stejne from|to|label) zahazuji.
function buildHtmlLogEdgeList(windows, stepNodeId, opts) {
  opts = opts || {};
  const merge = !!opts.merge;
  const N = windows.length;
  const edges = [];
  const seen = {};

  for (let i = 0; i < N - 1; i++) {
    const from = stepNodeId[i];
    const to   = stepNodeId[i + 1];
    const sb   = windows[i].selectedButton;
    let label = '';
    if (sb) {
      if (sb.kind === 'MenuItem') label = `@menuCode=${sb.title}`;
      else if (sb.kind === 'Button') label = `@button=${sb.title}`;
    }

    if (merge) {
      const key = `${from}|${to}|${label}`;
      if (seen[key]) continue;
      seen[key] = true;
    }
    edges.push({ from, to, label });
  }
  return edges;
}

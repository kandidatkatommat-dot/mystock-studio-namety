// ===== MODEL =====

function createDefaultModel() {
  return {
    procCode: null,
    screenType: '20',
    extendedParameters: 0,
    comment: null,
    screenBackColor: null,
    orientation: null,
    ttsText: null,      // text k přečtení (TTS) — návrhová vlastnost okna, jen projekt
    uiItems: [],
    menu: {
      showSWKeyboard: false,
      rightMenuButtonCode: 'Button_Esc',
      menuItems: [],
    },
  };
}

let _itemCounter = 0;
function createUIItem(type) {
  _itemCounter++;
  const code = type.replace('Item','') + _itemCounter;
  const item = {
    ...ITEM_DEFAULTS.base,
    ...(ITEM_DEFAULTS[type] || {}),
    type,
    code,
    text: code,
  };
  if (type === 'LabelItem') {
    item.visualSlots = [];
    item.canvasMode = 'slots';
    item.canvasObjects = [];
  }
  return item;
}

function createMenuItem(existingItems) {
  _itemCounter++;
  // existingItems přepíše default na APP.model.menu.menuItems — používá menu modal
  // při práci na draftu (jinak by se nové Cust_N číslovaly podle živého modelu, ne podle draftu)
  const items = existingItems || APP.model.menu.menuItems;
  const custNums = items
    .map(m => { const match = m.code.match(/^Button_Cust_(\d+)$/); return match ? parseInt(match[1]) : 0; })
    .filter(n => n > 0);
  const nextCust = custNums.length ? Math.max(...custNums) + 1 : 1;
  return {
    code: 'Button_Cust_' + nextCust,
    text: 'Tlačítko',
    enabled: true,
    checked: false,
    isSeparator: false,
    imageCode: null,
    displayOrder: _itemCounter,
    confirmCondition: null,
    confirmMessage: null,
    comment: null,
  };
}

// Efektivní počet ukázkových řádků ListView (sdílí canvas + thumbnail).
function _sampleRowCount(item, def) {
  const n = item.sampleRowCount;
  if (typeof n === 'number' && n >= 1) return Math.min(n, 50);
  return def;  // prázdné / neplatné / záporné → default (počet je samostatná autorita, jde resetovat vyprázdněním)
}
// Hodnota buňky: vlastní z sampleRows má přednost, jinak generický fallback.
function _sampleCellValue(item, rowIdx, colCode, fallback) {
  const v = (item.sampleRows && item.sampleRows[rowIdx]) ? item.sampleRows[rowIdx][colCode] : undefined;
  return (v != null && v !== '') ? v : fallback;
}

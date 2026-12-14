// ===== SQL_PARSER =====
// Parsuje SQL string tvaru:
//   select dbo.yb7_fn_ret_proc6(...) + '<UIElements>' + dbo.yb7_fn_text(...) + ...
// do modelu shodného formátu jako XML_PARSER.
//
// ── Jak přidat novou funkci ──────────────────────────────────────
// 1. Přidej záznam do SQL_FUNCTION_MAP:
//      'yb7_fn_nová': { params: ['Code','Enabled',...], handler: parseSomething }
// 2. Napiš handler: function parseSomething(args, fnName) { return item }
// 3. Přidej reverzní mapování do SQL_SERIALIZER sekce (serializeSQLItemParts)
// ────────────────────────────────────────────────────────────────

function _sqlB01(v) {
  // '1'/'0'/null/bool → bool; '$A:...' → string (zachovat); null → false
  if (v === null || v === undefined) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string' && v.startsWith('$')) return v;
  return v === '1' || v === 'true' || v === 'True';
}
function _sqlB01Def1(v) { return v === null || v === undefined ? true : _sqlB01(v); }

// ── Tokenizer ──
function tokenizeSQL(sqlStr) {
  const tokens = [];
  let sql = sqlStr.trim();
  // strip leading SELECT keyword
  if (/^select\s+/i.test(sql)) sql = sql.replace(/^select\s+/i, '');

  let pos = 0;

  function skipWP() {
    while (pos < sql.length && (/\s/.test(sql[pos]) || sql[pos] === '+')) pos++;
  }

  function readQuotedString() {
    // pos is at the char AFTER the opening quote
    let result = '';
    while (pos < sql.length) {
      if (sql[pos] === "'") {
        if (pos + 1 < sql.length && sql[pos + 1] === "'") { result += "'"; pos += 2; }
        else { pos++; break; }
      } else { result += sql[pos++]; }
    }
    return result;
  }

  function readRawUntilMatchingParen() {
    // pos is right after opening '(' of a function call
    let depth = 1, raw = '';
    while (pos < sql.length && depth > 0) {
      const ch = sql[pos];
      if (ch === '(') { depth++; raw += ch; pos++; }
      else if (ch === ')') {
        depth--;
        if (depth > 0) raw += ch;
        pos++;
      } else if (ch === 'N' && pos + 1 < sql.length && sql[pos + 1] === "'") {
        raw += 'N'; pos++;
        raw += "'"; pos++;
        while (pos < sql.length) {
          if (sql[pos] === "'") {
            raw += "'";
            if (pos + 1 < sql.length && sql[pos + 1] === "'") { raw += "'"; pos += 2; }
            else { pos++; break; }
          } else { raw += sql[pos++]; }
        }
      } else if (ch === "'") {
        raw += "'"; pos++;
        while (pos < sql.length) {
          if (sql[pos] === "'") {
            raw += "'";
            if (pos + 1 < sql.length && sql[pos + 1] === "'") { raw += "'"; pos += 2; }
            else { pos++; break; }
          } else { raw += sql[pos++]; }
        }
      } else { raw += ch; pos++; }
    }
    return raw;
  }

  while (pos < sql.length) {
    skipWP();
    if (pos >= sql.length) break;

    // N'...' string
    if (sql[pos] === 'N' && pos + 1 < sql.length && sql[pos + 1] === "'") {
      pos += 2;
      tokens.push({ type: 'string', value: readQuotedString() });
      continue;
    }
    // '...' string
    if (sql[pos] === "'") {
      pos++;
      tokens.push({ type: 'string', value: readQuotedString() });
      continue;
    }
    // NULL
    if (/^null\b/i.test(sql.slice(pos))) {
      tokens.push({ type: 'null' });
      pos += 4;
      continue;
    }
    // Function call: [dbo.]fnname(...)
    const fnRe = /^(?:dbo\.)?([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/i;
    const fnMatch = fnRe.exec(sql.slice(pos));
    if (fnMatch) {
      const fnName = fnMatch[1].toLowerCase();
      pos += fnMatch[0].length;
      const rawArgs = readRawUntilMatchingParen();
      tokens.push({ type: 'function', fnName, rawArgs });
      continue;
    }
    pos++; // skip unknown char
  }
  return tokens;
}

// ── Argument parser ──
function parseArgs(rawArgs, paramNames) {
  const args = [];
  const s = (rawArgs || '').trim();
  let pos = 0;

  function skipWS() { while (pos < s.length && /\s/.test(s[pos])) pos++; }

  function readQStr() {
    let result = '';
    while (pos < s.length) {
      if (s[pos] === "'") {
        if (pos + 1 < s.length && s[pos + 1] === "'") { result += "'"; pos += 2; }
        else { pos++; break; }
      } else { result += s[pos++]; }
    }
    return result;
  }

  function readOneArg() {
    skipWS();
    if (pos >= s.length) return null;
    // NULL
    if (/^null\b/i.test(s.slice(pos))) { pos += 4; return null; }
    // N'...'
    if (s[pos] === 'N' && pos + 1 < s.length && s[pos + 1] === "'") { pos += 2; return readQStr(); }
    // '...'
    if (s[pos] === "'") { pos++; return readQStr(); }
    // Nested function: dbo.fn(...) or fn(...)
    const fnRe = /^(?:dbo\.)?([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/i;
    const fnMatch = fnRe.exec(s.slice(pos));
    if (fnMatch) {
      const start = pos;
      pos += fnMatch[0].length;
      let depth = 1, inner = s.slice(start, pos);
      while (pos < s.length && depth > 0) {
        const ch = s[pos];
        if (ch === '(') { depth++; inner += ch; pos++; }
        else if (ch === ')') { depth--; inner += ch; pos++; }
        else if (ch === "'") {
          inner += ch; pos++;
          while (pos < s.length) {
            if (s[pos] === "'") {
              inner += s[pos];
              if (pos + 1 < s.length && s[pos + 1] === "'") { inner += s[pos + 1]; pos += 2; continue; }
              else { pos++; break; }
            } else { inner += s[pos++]; }
          }
        } else { inner += ch; pos++; }
      }
      return { _raw: inner };
    }
    // Number (unquoted)
    const numM = /^(-?\d+(?:\.\d+)?)/.exec(s.slice(pos));
    if (numM) { pos += numM[0].length; return numM[1]; }
    // fallback
    let val = '';
    while (pos < s.length && s[pos] !== ',') val += s[pos++];
    return val || null;
  }

  while (pos < s.length) {
    args.push(readOneArg());
    skipWS();
    if (pos >= s.length) break;
    if (s[pos] === ',') pos++;
  }
  if (!s) args.push(null); // empty args → [null]

  // Pad to declared params count
  if (paramNames) {
    while (args.length < paramNames.length) args.push(null);
  }
  return args;
}

// ── SQL function handlers ──
function _sqlParseRetProc6(args) {
  return { _isHeader: true, procCode: args[0], screenType: args[1] || '20', screenBackColor: args[2], extendedParameters: args[3] !== null ? (parseInt(args[3]) || 0) : 0 };
}
function _sqlParseRetProc(args) {
  return { _isHeader: true, procCode: args[0], screenType: args[1] || '20', screenBackColor: args[2], extendedParameters: args[3] !== null ? (parseInt(args[3]) || 0) : 0 };
}
function _sqlParseLabelItem(args) {
  return { type: 'LabelItem', code: args[0]||'', enabled: _sqlB01Def1(args[1]), visible: _sqlB01Def1(args[2]), backColor: args[3], foreColor: args[4], text: args[5], font: args[6], textAlign: args[7]||'MiddleCenter', focus: false, confirmCondition: null, confirmMessage: null };
}
function _sqlParseTextBoxItem(args) {
  return { type: 'TextBoxItem', code: args[0]||'', enabled: _sqlB01Def1(args[1]), visible: _sqlB01Def1(args[2]), backColor: args[3], foreColor: args[4], text: args[5], font: args[6], mask: args[7], readOnly: _sqlB01(args[8]), confirmEAN: _sqlB01(args[9]), textAlign: args[10]||'Left', checkEANOrder: args[11]!==null?(parseInt(args[11])||0):0, focus: args[12]!==null?_sqlB01(args[12]):false, selectTextOnFocus: args[13]!==null?_sqlB01(args[13]):true, multiline: false, wordWrap: false, maxLength: 50, passwordChar: null, confirmCondition: null, confirmMessage: null, showInList: true };
}
function _sqlParseComboBoxItem(args) {
  return { type: 'ComboBoxItem', code: args[0]||'', enabled: _sqlB01Def1(args[1]), visible: _sqlB01Def1(args[2]), backColor: args[3], foreColor: args[4], text: args[5], font: args[6], focus: _sqlB01(args[7]), confirmCondition: null, confirmMessage: null };
}
// ConfirmCondition bývá vnořené volání dbo.YB7_FN_BUTTON_DIALOG_COND_*, které parseArgs
// vrací jako { _raw }. V modelu ji držíme jako prostý řetězec — property panel i builder
// s objektem pracovat neumí a tiše by ho uložily jako "[object Object]".
function _sqlCondVal(a) {
  if (a === null || a === undefined) return null;
  if (typeof a === 'object' && a._raw !== undefined) return a._raw;
  return String(a);
}
function _sqlParseButtonItem(args) {
  return { type: 'ButtonItem', code: args[0]||'', enabled: _sqlB01Def1(args[1]), visible: _sqlB01Def1(args[2]), backColor: args[3], foreColor: args[4], text: args[5], font: args[6], confirmCondition: _sqlCondVal(args[8]), confirmMessage: args[9], focus: false };
}
function _sqlParseListViewItem(args) {
  const LVT = ['LargeIcon','Details','SmallIcon','List','Tile'];
  const vtVal = args[10]; let viewType = 1;
  if (vtVal !== null) { const idx = LVT.indexOf(vtVal); viewType = idx >= 0 ? idx : (parseInt(vtVal)||1); }
  return { type: 'ListViewItem', code: args[0]||'', enabled: _sqlB01Def1(args[1]), visible: _sqlB01Def1(args[2]), backColor: args[3], foreColor: args[4], text: args[5], font: args[6], fullRowSelect: args[7]!==null?_sqlB01(args[7]):true, columnHeaderStyle: args[8]!==null?(parseInt(args[8])||2):2, checkBoxes: _sqlB01(args[9]), viewType, imageColumnName: args[11], returnValueColumnName: args[12], allowSendNotPresentValues: _sqlB01(args[13]), numberOfVisibleColumns: args[14]!==null?(parseInt(args[14])||2):2, columns: [], focus: false, confirmCondition: null, confirmMessage: null };
}
function _sqlParseMultiLineListItem(args) {
  return { type: 'MultiLineListItem', code: args[0]||'', enabled: _sqlB01Def1(args[1]), visible: _sqlB01Def1(args[2]), backColor: args[3], foreColor: args[4], text: args[5], font: args[6], rowHeight: args[7]!==null?(parseInt(args[7])||0):0, imageColumnName: args[8], returnValueColumnName: args[9], allowSendNotPresentValues: _sqlB01(args[10]), evenItemColor: args[11], headerBackColor: args[12], headerFont: args[13], columns: [], focus: false, confirmCondition: null, confirmMessage: null };
}
function _sqlParseColumn(args) {
  return { type: 'Column', code: args[0]||'', text: args[1], textAlign: args[2]||'Left', width: args[3]!==null?(parseInt(args[3])||100):100, confirmEAN: _sqlB01(args[4]), confirm: args[5], showInList: true, showInDetail: true };
}
// _ld variants for Screen 170/175 — extend base parsers with new attributes
function _sqlParseTextBoxItemLd(args) {
  // yb7_fn_edit_text_ld: first 14 params same as edit_text + @ShowInList at index 14
  const base = _sqlParseTextBoxItem(args);
  base.showInList = args[14] === null || args[14] === undefined || args[14] === '' ? true : _sqlB01(args[14]);
  return base;
}
function _sqlParseListViewItemLd(args) {
  // yb7_fn_listview_ld: first 15 params same as listview + @MultiSelect (15) + @InitialMode (16)
  const base = _sqlParseListViewItem(args);
  base.multiSelect = args[15] === null || args[15] === undefined || args[15] === '' ? false : _sqlB01(args[15]);
  base.initialMode = args[16] === null || args[16] === undefined || args[16] === '' ? null : args[16];
  return base;
}
function _sqlParseColumnLd(args) {
  // yb7_fn_column_ld: first 9 params same as column + @ShowInList (9) + @ShowInDetail (10)
  const base = _sqlParseColumn(args);
  base.showInList   = args[9]  === null || args[9]  === undefined || args[9]  === '' ? true : _sqlB01(args[9]);
  base.showInDetail = args[10] === null || args[10] === undefined || args[10] === '' ? true : _sqlB01(args[10]);
  return base;
}
function _sqlParseColumnMll(args) {
  return { type: 'Column', _isMll: true, code: args[0]||'', text: args[1], width: args[2]!==null?(parseInt(args[2])||100):100, rowIndex: args[3]!==null?(parseInt(args[3])||0):0, confirmEAN: _sqlB01(args[4]) };
}
function _sqlParseDynamicColumns(args, fnName) {
  return { type: 'DynamicColumnsItem', fnName, args };
}
function _sqlParseMenu(args) {
  return { type: 'MenuConfig', showSWKeyboard: _sqlB01(args[0]), rightMenuButtonCode: args[1]||'Button_Esc' };
}
function _sqlParseMenuItem(args) {
  return { type: 'MenuItemItem', code: args[0]||'', enabled: _sqlB01Def1(args[1]), checked: _sqlB01(args[2]), isSeparator: _sqlB01(args[3]), imageCode: args[4], text: args[5], displayOrder: args[6]!==null?(parseInt(args[6])||0):0, confirmCondition: _sqlCondVal(args[7]), confirmMessage: args[8] };
}

const SQL_FUNCTION_MAP = {
  'yb7_fn_ret_proc6':   { params: ['ProcCode','ScreenType','ScreenBackColor','ExtendedParameters','InactivityTimeoutSeconds','InactivityTimeoutAction','Arg6'], handler: _sqlParseRetProc6 },
  'yb7_fn_ret_proc':    { params: ['ProcCode','Okno_typ','ScreenBackColor','ExtendedParameters'], handler: _sqlParseRetProc },
  'yb7_fn_text':        { params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','TextAlign','Arg1','Arg2','Arg3'], handler: _sqlParseLabelItem },
  'yb7_fn_edit_text':   { params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','Mask','ReadOnly','ConfirmEAN','TextAlign','Arg1','Arg2','Arg3'], handler: _sqlParseTextBoxItem },
  'yb7_fn_edit_text_ld':{ params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','Mask','ReadOnly','ConfirmEAN','TextAlign','Arg1','Arg2','Arg3','ShowInList'], handler: _sqlParseTextBoxItemLd },
  'yb7_fn_combobox':    { params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','Focus','Arg1','Arg2','Arg3'], handler: _sqlParseComboBoxItem },
  'yb7_fn_button':      { params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','Arg1','ConfirmCondition','ConfirmMessage'], handler: _sqlParseButtonItem },
  'yb7_fn_listview':    { params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','FullRowSelect','HeaderStyle','CheckBoxes','ViewType','ImageColumnName','ReturnValueColumnName','AllowSendNotPresentValues','NumberOfVisibleColumns'], handler: _sqlParseListViewItem },
  'yb7_fn_listview_ld': { params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','FullRowSelect','HeaderStyle','CheckBoxes','ViewType','ImageColumnName','ReturnValueColumnName','AllowSendNotPresentValues','NumberOfVisibleColumns','MultiSelect','InitialMode'], handler: _sqlParseListViewItemLd },
  'yb7_fn_multilinelist': { params: ['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','RowHeight','ImageColumnName','ReturnValueColumnName','AllowSendNotPresentValues','EvenItemColor','HeaderBackColor','HeaderFont','Arg1','Arg2','Arg3'], handler: _sqlParseMultiLineListItem },
  'yb7_fn_column':      { params: ['Code','Text','TextAlign','Width','ConfirmEAN','Confirm','Arg1','Arg2','Arg3'], handler: _sqlParseColumn },
  'yb7_fn_column_ld':   { params: ['Code','Text','TextAlign','Width','ConfirmEAN','Confirm','Arg1','Arg2','Arg3','ShowInList','ShowInDetail'], handler: _sqlParseColumnLd },
  'yb7_fn_column_mll':  { params: ['Code','Text','Width','RowIndex','ConfirmEAN','Arg1','Arg2','Arg3'], handler: _sqlParseColumnMll },
  // Server-dependent — DynamicColumnsItem (no params list, stored verbatim):
  'yb7_fn_column_sort':      { handler: _sqlParseDynamicColumns },
  'yb7_fn_column_atr':       { handler: _sqlParseDynamicColumns },
  'yb7_fn_column_jakost':    { handler: _sqlParseDynamicColumns },
  'yb7_fn_column_sarze':     { handler: _sqlParseDynamicColumns },
  'yb7_fn_column_umisteni':  { handler: _sqlParseDynamicColumns },
  'yb7_fn_column_ukladatel': { handler: _sqlParseDynamicColumns },
  'yb7_fn_menu':        { params: ['ShowSWKeyboard','RightMenuButtonCode','Arg2','Arg3'], handler: _sqlParseMenu },
  'yb7_fn_button_menu': { params: ['Code','Enabled','Checked','IsSeparator','ImageCode','Text','DisplayOrder','ConfirmCondition','ConfirmMessage'], handler: _sqlParseMenuItem },
};

function parseSQL(sqlStr) {
  if (!sqlStr || !sqlStr.trim()) throw new Error('Prázdný SQL string');
  const model = createDefaultModel();
  const banners = [];
  const tokens = tokenizeSQL(sqlStr);
  let currentListView = null;
  let currentMultiLineList = null;

  for (const token of tokens) {
    if (token.type === 'string') {
      const s = token.value;
      if (s.includes('</ListView>')) {
        if (currentListView) { model.uiItems.push(currentListView); currentListView = null; }
      }
      if (s.includes('</MultiLineList>')) {
        if (currentMultiLineList) { model.uiItems.push(currentMultiLineList); currentMultiLineList = null; }
      }
      continue;
    }
    if (token.type !== 'function') continue;

    const fnName = token.fnName;
    const mapping = SQL_FUNCTION_MAP[fnName];
    if (!mapping) {
      banners.push({ type: 'warn', msg: `⚠ Neznámá funkce: dbo.${fnName}(...) — přeskočena. Jak přidat podporu: viz komentář SQL_FUNCTION_MAP.` });
      continue;
    }
    let args;
    try { args = parseArgs(token.rawArgs, mapping.params); }
    catch (e) { banners.push({ type: 'warn', msg: `⚠ Chyba parsování argumentů funkce dbo.${fnName}: ${e.message}` }); continue; }

    const result = mapping.handler(args, fnName);
    if (!result) continue;

    if (result._isHeader) {
      model.procCode = result.procCode;
      model.screenType = result.screenType || '20';
      model.screenBackColor = result.screenBackColor || null;
      model.extendedParameters = result.extendedParameters || 0;
      continue;
    }
    if (result.type === 'MenuConfig') {
      model.menu.showSWKeyboard = result.showSWKeyboard;
      model.menu.rightMenuButtonCode = result.rightMenuButtonCode;
      continue;
    }
    if (result.type === 'MenuItemItem') {
      model.menu.menuItems.push({ code: result.code, text: result.text, enabled: result.enabled, checked: result.checked, isSeparator: result.isSeparator, imageCode: result.imageCode, displayOrder: result.displayOrder, confirmCondition: result.confirmCondition, confirmMessage: result.confirmMessage });
      continue;
    }
    if (result.type === 'Column' || result.type === 'DynamicColumnsItem') {
      if (currentListView) currentListView.columns.push(result);
      else if (currentMultiLineList) currentMultiLineList.columns.push(result);
      continue;
    }
    if (result.type === 'ListViewItem') {
      if (currentListView) model.uiItems.push(currentListView);
      currentListView = result; continue;
    }
    if (result.type === 'MultiLineListItem') {
      if (currentMultiLineList) model.uiItems.push(currentMultiLineList);
      currentMultiLineList = result; continue;
    }
    model.uiItems.push(result);
  }
  if (currentListView) model.uiItems.push(currentListView);
  if (currentMultiLineList) model.uiItems.push(currentMultiLineList);
  _autoDetectScreenType(model);
  return { model, banners };
}

// Auto-detect Screen 200: pokud uiItems obsahují Text_upper a Text_middle, jde o okno 200
function _autoDetectScreenType(model) {
  const st = model.screenType;
  if (st && st !== '20' && st !== '%SCREENTYPE%') return; // explicitně nastavený typ — neměnit
  const codes = new Set(model.uiItems.filter(i => i.type === 'LabelItem').map(i => i.code));
  if (codes.has('Text_upper') && codes.has('Text_middle')) {
    model.screenType = '200';
  }
}

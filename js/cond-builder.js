// ===== COND_BUILDER =====
// Builder podmínky potvrzovacího dialogu (ConfirmCondition).
//
// Podmínka se skládá z volání dbo.YB7_FN_BUTTON_DIALOG_COND_* (viz
// Agents/LGS/LGS_WMSC_PDA_LIB/Procedures/). V nástroji ji reprezentujeme jako PLOCHÝ seznam
// řádků spojených jednou spojkou (and/or), kde každý řádek může být negovaný. Vnořené skupiny
// builder záměrně neumí — jdou napsat ručně, viz condSQLToRows -> null.
//
// Řádek: { type, field?, op?, value?, negate }
//   type: 'field' | 'empty' | 'notEmpty' | 'userLevel' | 'always'

const COND_FN_PREFIX  = 'dbo.YB7_FN_BUTTON_DIALOG_COND_';
const COND_FN_BARE    = 'YB7_FN_BUTTON_DIALOG_COND_';
// Operátory dle hlaviček YB7_FN_BUTTON_DIALOG_COND_FIELD / _USER_LEVEL
const COND_OPS_FIELD      = ['eq', 'neq', 'lt', 'lte', 'gt', 'gte', 'contains'];
const COND_OPS_USER_LEVEL = ['eq', 'neq', 'lt', 'lte', 'gt', 'gte'];
// Popisky operátorů pro UI. Hodnota, která jde do SQL, zůstává klíčem (eq, neq, ...).
const COND_OP_LABELS = {
  eq: '= rovná se', neq: '<> nerovná se', lt: '< menší než',
  lte: '<= menší nebo rovno', gt: '> větší než', gte: '>= větší nebo rovno',
  contains: 'obsahuje',
};
// Krátká podoba do souhrnného řádku seznamu.
const COND_OP_SYMBOLS = {
  eq: '=', neq: '<>', lt: '<', lte: '<=', gt: '>', gte: '>=', contains: 'obsahuje',
};

function _condSqlStr(v) {
  return "'" + String(v === null || v === undefined ? '' : v).replace(/'/g, "''") + "'";
}

// Řádek -> volání jeho listové funkce, případně obalené do NOT.
function _condLeafSQL(row) {
  if (!row || !row.type) return null;
  const P = COND_FN_PREFIX;
  let sql;
  switch (row.type) {
    case 'always':    sql = P + 'ALWAYS(' + (String(row.value) === '0' ? '0' : '1') + ')'; break;
    case 'field':     sql = P + 'FIELD(' + _condSqlStr(row.field) + ',' + _condSqlStr(row.op)
                          + ',' + _condSqlStr(row.value) + ')'; break;
    case 'empty':     sql = P + 'IS_EMPTY(' + _condSqlStr(row.field) + ')'; break;
    case 'notEmpty':  sql = P + 'IS_NOT_EMPTY(' + _condSqlStr(row.field) + ')'; break;
    case 'userLevel': sql = P + 'USER_LEVEL(' + _condSqlStr(row.op) + ',' + _condSqlStr(row.value)
                          + ')'; break;
    default: return null;
  }
  return row.negate ? P + 'NOT(' + sql + ')' : sql;
}

// Seznam řádků + spojka -> SQL řetězec. Prázdný seznam -> null (= žádný dialog).
// AND/OR berou 2 operandy, AND3/OR3 tři — nad tři řádky řetězíme po trojicích zleva,
// takže uživatel žádný strop nevidí.
function condRowsToSQL(rows, join) {
  const list = (rows || []).map(_condLeafSQL).filter(Boolean);
  if (list.length === 0) return null;
  const P = COND_FN_PREFIX;
  const J = (join === 'or') ? 'OR' : 'AND';
  function fold(items) {
    if (items.length === 1) return items[0];
    if (items.length === 2) return P + J + '(' + items[0] + ',' + items[1] + ')';
    if (items.length === 3) return P + J + '3(' + items.join(',') + ')';
    return P + J + '(' + P + J + '3(' + items.slice(0, 3).join(',') + ')'
         + ',' + fold(items.slice(3)) + ')';
  }
  return fold(list);
}

// "dbo.FN(args)" -> { fn, args } ; null když to není jedno vyvážené volání.
function _condSplitCall(sql) {
  const s = String(sql === null || sql === undefined ? '' : sql).trim();
  const m = /^(?:dbo\.)?([A-Za-z_]\w*)\s*\(/.exec(s);
  if (!m || !s.endsWith(')')) return null;
  let depth = 0, inStr = false;
  for (let i = m[0].length; i < s.length - 1; i++) {
    const ch = s[i];
    if (inStr) {
      if (ch === "'") { if (s[i + 1] === "'") i++; else inStr = false; }
      continue;
    }
    if (ch === "'") inStr = true;
    else if (ch === '(') depth++;
    else if (ch === ')') { if (depth === 0) return null; depth--; }
  }
  if (depth !== 0 || inStr) return null;
  return { fn: m[1].toUpperCase(), args: parseArgs(s.slice(m[0].length, -1), null) };
}

function _condArgRaw(a) {
  if (a === null || a === undefined) return null;
  if (typeof a === 'object' && a._raw !== undefined) return a._raw;
  return String(a);
}

// Volání listové funkce -> řádek; null pro cokoli jiného (i pro NOT/AND/OR).
function _condLeafFromCall(call) {
  if (!call || call.fn.indexOf(COND_FN_BARE) !== 0) return null;
  const n = call.fn.slice(COND_FN_BARE.length);
  const a = call.args || [];
  const str = i => (typeof a[i] === 'string' ? a[i] : null);
  if (n === 'ALWAYS')       return { type: 'always', value: String(a[0]) === '0' ? '0' : '1',
                                     negate: false };
  if (n === 'FIELD')        return str(0) === null || str(1) === null || str(2) === null ? null
                                 : { type: 'field', field: str(0), op: str(1), value: str(2),
                                     negate: false };
  if (n === 'IS_EMPTY')     return str(0) === null ? null
                                 : { type: 'empty', field: str(0), negate: false };
  if (n === 'IS_NOT_EMPTY') return str(0) === null ? null
                                 : { type: 'notEmpty', field: str(0), negate: false };
  if (n === 'USER_LEVEL')   return str(0) === null || str(1) === null ? null
                                 : { type: 'userLevel', op: str(0), value: str(1),
                                     negate: false };
  return null;
}

// SQL -> { rows, join } ; null když podmínka neodpovídá plochému tvaru.
// Builder pak hodnotu NESMÍ přepsat — uživatel ji upraví v Ručním zápisu.
function condSQLToRows(sql) {
  const s = String(sql === null || sql === undefined ? '' : sql).trim();
  if (!s) return { rows: [], join: 'and' };
  const rows = [];
  let join = null, ok = true;

  function walk(node) {
    if (!ok) return;
    const call = _condSplitCall(node);
    if (!call || call.fn.indexOf(COND_FN_BARE) !== 0) { ok = false; return; }
    const n = call.fn.slice(COND_FN_BARE.length);
    if (n === 'NOT') {
      if (!call.args || call.args.length !== 1) { ok = false; return; }
      const leaf = _condLeafFromCall(_condSplitCall(_condArgRaw(call.args[0])));
      if (!leaf) { ok = false; return; }
      leaf.negate = true;
      rows.push(leaf);
      return;
    }
    if (n === 'AND' || n === 'AND3' || n === 'OR' || n === 'OR3') {
      const j = n.charAt(0) === 'A' ? 'and' : 'or';
      if (join === null) join = j;
      else if (join !== j) { ok = false; return; }   // smíšené spojky plochý tvar nepokryje
      for (const arg of call.args) walk(_condArgRaw(arg));
      return;
    }
    const leaf = _condLeafFromCall(call);
    if (!leaf) { ok = false; return; }
    rows.push(leaf);
  }

  try { walk(s); } catch (e) { ok = false; }
  if (!ok) return null;
  return { rows, join: join || 'and' };
}

// ── Obsluha UI (v idiomu inline HTML builderu, viz initPropBuilder v js/html-builder.js) ──
// POZOR: ovládací prvky builderu NESMÍ mít atribut name. Generický listener v
// js/property-panel.js věší input/change na všechny prvky formuláře a readFormIntoItem
// zapisuje podle name do modelu — pojmenované prvky builderu by tam nasypaly smetí.

let _condBuilderSortable = null;

// Pojistka pro hodnoty, které do modelu přišly starší cestou jako { _raw }.
function _condRawStr(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object' && v._raw !== undefined) return String(v._raw);
  return String(v);
}

function condBuilderSectionHtml(rawName, rawValue, msgName, msgValue) {
  const joinSel = `
    <select id="prop-cond-join" onchange="onCondBuilderJoinChange()">
      <option value="and">platí všechny</option>
      <option value="or">platí aspoň jedna</option>
    </select>`;
  return `
    <div class="prop-field"><label>Zobrazit, když</label>${joinSel}</div>
    <div class="prop-field">
      <div class="prop-builder-palette">
        <button class="builder-pal-btn bpb-cond" onclick="addCondBuilderRow('field')">+Pole</button>
        <button class="builder-pal-btn bpb-cond" onclick="addCondBuilderRow('empty')">+Prázdné</button>
        <button class="builder-pal-btn bpb-cond" onclick="addCondBuilderRow('notEmpty')">+Neprázdné</button>
        <button class="builder-pal-btn bpb-cond" onclick="addCondBuilderRow('userLevel')">+Úroveň</button>
        <button class="builder-pal-btn bpb-cond" onclick="addCondBuilderRow('always')">+Vždy</button>
      </div>
      <div id="prop-cond-row-list"></div>
      <div id="prop-cond-edit-form"></div>
    </div>
    ${field('ConfirmMessage', 'text', msgName, msgValue)}
    <div class="prop-field">
      <label>Ruční zápis</label>
      <textarea name="${rawName}" id="prop-cond-raw" rows="2"
                onchange="onCondBuilderRawChange()">${escHtml(_condRawStr(rawValue))}</textarea>
    </div>`;
}

function initCondBuilder(target) {
  APP.condBuilderTarget = target;
  const parsed = condSQLToRows(_condRawStr(target.confirmCondition));
  APP.condBuilderRaw = (parsed === null);      // hodnota mimo plochý tvar
  APP.condBuilderRows = parsed ? parsed.rows : [];
  APP.condBuilderJoin = parsed ? parsed.join : 'and';
  APP.condBuilderSelectedIdx = APP.condBuilderRows.length > 0 ? 0 : null;
  const sel = document.getElementById('prop-cond-join');
  if (sel) sel.value = APP.condBuilderJoin;
  // Read-only init — hodnotu cíle NESMÍ měnit (zvlášť v raw režimu).
  renderCondBuilderList();
  renderCondBuilderEditForm();
}

function _condRowLabel(r) {
  const neg = r.negate ? 'NE ' : '';
  if (r.type === 'always')    return neg + 'Vždy ' + (String(r.value) === '0' ? 'ne' : 'ano');
  if (r.type === 'field')     return neg + 'Pole ' + (r.field || '?') + ' '
                                   + (COND_OP_SYMBOLS[r.op] || r.op || '?') + ' ' + (r.value || '');
  if (r.type === 'empty')     return neg + 'Pole ' + (r.field || '?') + ' je prázdné';
  if (r.type === 'notEmpty')  return neg + 'Pole ' + (r.field || '?') + ' není prázdné';
  if (r.type === 'userLevel') return neg + 'Úroveň uživatele '
                                   + (COND_OP_SYMBOLS[r.op] || r.op || '?') + ' ' + (r.value || '');
  return neg + r.type;
}

function renderCondBuilderList() {
  const list = document.getElementById('prop-cond-row-list');
  if (!list) return;
  if (_condBuilderSortable) { _condBuilderSortable.destroy(); _condBuilderSortable = null; }

  if (APP.condBuilderRaw) {
    list.innerHTML = '<div style="font-size:10px;color:#e6a23c;padding:6px;">'
      + 'Podmínku nejde zobrazit v builderu (vnořená skupina nebo cizí funkce). '
      + 'Uprav ji v Ručním zápisu níž.</div>';
    return;
  }
  if (APP.condBuilderRows.length === 0) {
    list.innerHTML = '<div style="font-size:10px;color:#a0aec0;padding:6px;">'
      + 'Bez podmínky se dialog nezobrazí. Přidej řádek tlačítkem výše.</div>';
    return;
  }
  list.innerHTML = APP.condBuilderRows.map((r, i) => `
    <div class="builder-block-item${APP.condBuilderSelectedIdx === i ? ' selected' : ''}"
         onclick="selectCondBuilderRow(${i})">
      <span class="builder-block-handle">⠿</span>
      <div class="builder-block-info">
        <div class="builder-block-label">${escHtml(_condRowLabel(r))}</div>
      </div>
      <span class="builder-block-del"
            onclick="event.stopPropagation();removeCondBuilderRow(${i})">✕</span>
    </div>`).join('');

  if (typeof Sortable !== 'undefined') {
    // forceFallback: v úzkém panelu se nativní HTML5 drag rozpadá (viz mySTOCK-Studio.md,
    // bugfix z 01.07.2026) — stejné nastavení jako prop builder v js/html-builder.js.
    _condBuilderSortable = Sortable.create(list, {
      handle: '.builder-block-handle', animation: 150, ghostClass: 'sortable-ghost',
      forceFallback: true, fallbackOnBody: true, fallbackTolerance: 4,
      onEnd(evt) {
        const moved = APP.condBuilderRows.splice(evt.oldIndex, 1)[0];
        APP.condBuilderRows.splice(evt.newIndex, 0, moved);
        if (APP.condBuilderSelectedIdx === evt.oldIndex) APP.condBuilderSelectedIdx = evt.newIndex;
        renderCondBuilderList();
        renderCondBuilderEditForm();
        _syncCondBuilderToTarget();
      }
    });
  }
}

function _condFieldOptionsHtml(current) {
  const items = ((APP.model && APP.model.uiItems) || [])
    .filter(it => it.type === 'TextBoxItem' || it.type === 'ComboBoxItem')
    .map(it => it.code);
  if (current && items.indexOf(current) === -1) items.unshift(current);
  return items.map(c =>
    `<option value="${escHtml(c)}"${c === current ? ' selected' : ''}>${escHtml(c)}</option>`
  ).join('');
}

function renderCondBuilderEditForm() {
  const el = document.getElementById('prop-cond-edit-form');
  if (!el) return;
  const idx = APP.condBuilderSelectedIdx;
  if (APP.condBuilderRaw || idx === null || !APP.condBuilderRows[idx]) { el.innerHTML = ''; return; }
  const r = APP.condBuilderRows[idx];
  const opts = (list, cur) => list.map(o =>
    `<option value="${o}"${o === cur ? ' selected' : ''}>${escHtml(COND_OP_LABELS[o] || o)}</option>`).join('');
  let inner = '';

  if (r.type === 'field' || r.type === 'empty' || r.type === 'notEmpty') {
    inner += `<div class="bef-row"><label>Pole</label>
      <input id="prop-cond-field" list="prop-cond-field-list" value="${escHtml(r.field || '')}"
             oninput="onCondBuilderFormInput()"/>
      <datalist id="prop-cond-field-list">${_condFieldOptionsHtml(r.field)}</datalist></div>`;
  }
  if (r.type === 'field') {
    inner += `<div class="bef-row"><label>Operátor</label>
      <select id="prop-cond-op" onchange="onCondBuilderFormInput()">
        ${opts(COND_OPS_FIELD, r.op)}</select></div>`;
    inner += `<div class="bef-row"><label>Hodnota</label>
      <input id="prop-cond-value" value="${escHtml(r.value || '')}"
             oninput="onCondBuilderFormInput()"/></div>`;
  }
  if (r.type === 'userLevel') {
    inner += `<div class="bef-row"><label>Operátor</label>
      <select id="prop-cond-op" onchange="onCondBuilderFormInput()">
        ${opts(COND_OPS_USER_LEVEL, r.op)}</select></div>`;
    inner += `<div class="bef-row"><label>Úroveň</label>
      <input id="prop-cond-value" value="${escHtml(r.value || '')}"
             oninput="onCondBuilderFormInput()"/></div>`;
  }
  if (r.type === 'always') {
    inner += `<div class="bef-row"><label>Hodnota</label>
      <select id="prop-cond-value" onchange="onCondBuilderFormInput()">
        <option value="1"${String(r.value) !== '0' ? ' selected' : ''}>ano (vždy)</option>
        <option value="0"${String(r.value) === '0' ? ' selected' : ''}>ne (nikdy)</option>
      </select></div>`;
  }
  inner += `<div class="bef-row"><label>Negace</label>
    <input type="checkbox" id="prop-cond-negate"${r.negate ? ' checked' : ''}
           onchange="onCondBuilderFormInput()"/> ne</div>`;

  el.innerHTML = `<div class="builder-edit-form">
    <div class="builder-edit-form-title">${escHtml(_condRowLabel(r))}</div>${inner}</div>`;
}

function onCondBuilderFormInput() {
  const idx = APP.condBuilderSelectedIdx;
  if (APP.condBuilderRaw || idx === null || !APP.condBuilderRows[idx]) return;
  const r = APP.condBuilderRows[idx];
  const v = id => { const e = document.getElementById(id); return e ? e.value : null; };
  const f = v('prop-cond-field');  if (f !== null) r.field = f;
  const o = v('prop-cond-op');     if (o !== null) r.op    = o;
  const val = v('prop-cond-value'); if (val !== null) r.value = val;
  const neg = document.getElementById('prop-cond-negate');
  r.negate = !!(neg && neg.checked);
  renderCondBuilderList();
  _syncCondBuilderToTarget();
}

function onCondBuilderJoinChange() {
  const sel = document.getElementById('prop-cond-join');
  APP.condBuilderJoin = sel && sel.value === 'or' ? 'or' : 'and';
  _syncCondBuilderToTarget();
}

function addCondBuilderRow(type) {
  if (APP.condBuilderRaw) return;
  const r = { type, negate: false };
  if (type === 'field')     { r.field = ''; r.op = 'eq';  r.value = ''; }
  if (type === 'empty' || type === 'notEmpty') { r.field = ''; }
  if (type === 'userLevel') { r.op = 'gte'; r.value = ''; }
  if (type === 'always')    { r.value = '1'; }
  APP.condBuilderRows.push(r);
  APP.condBuilderSelectedIdx = APP.condBuilderRows.length - 1;
  renderCondBuilderList();
  renderCondBuilderEditForm();
  _syncCondBuilderToTarget();
}

function removeCondBuilderRow(idx) {
  if (APP.condBuilderRaw) return;
  APP.condBuilderRows.splice(idx, 1);
  if (APP.condBuilderSelectedIdx !== null) {
    if (APP.condBuilderRows.length === 0) APP.condBuilderSelectedIdx = null;
    else if (APP.condBuilderSelectedIdx >= APP.condBuilderRows.length) {
      APP.condBuilderSelectedIdx = APP.condBuilderRows.length - 1;
    }
    else if (idx < APP.condBuilderSelectedIdx) APP.condBuilderSelectedIdx--;
  }
  renderCondBuilderList();
  renderCondBuilderEditForm();
  _syncCondBuilderToTarget();
}

function selectCondBuilderRow(idx) {
  if (APP.condBuilderRaw) return;
  APP.condBuilderSelectedIdx = idx;
  renderCondBuilderList();
  renderCondBuilderEditForm();
}

function _syncCondBuilderToTarget() {
  if (!APP.condBuilderTarget || APP.condBuilderRaw) return;
  const sql = condRowsToSQL(APP.condBuilderRows, APP.condBuilderJoin);
  APP.condBuilderTarget.confirmCondition = sql;
  // KRITICKÉ: textarea Ručního zápisu má name="confirmCondition" (resp. "mi_confirmCondition")
  // a generický readFormIntoItem / applyMenuItemPropertyChange ji čte při KAŽDÉ změně v panelu.
  // Bez tohoto řádku by první změna jiného pole vrátila do modelu starou hodnotu z textarey.
  const ta = document.getElementById('prop-cond-raw');
  if (ta) ta.value = sql || '';
  if (typeof _scheduleSnapshot === 'function') _scheduleSnapshot();
}

// Ruční úprava textarey — přepočítej z ní stav builderu. Bez toho by builder dál pracoval
// se zastaralými řádky a při další akci by ručně napsanou podmínku přepsal.
// Hodnotu samotnou NEMĚNÍ — tu už zapsal generický listener panelu.
function onCondBuilderRawChange() {
  const ta = document.getElementById('prop-cond-raw');
  if (!ta) return;
  const parsed = condSQLToRows(ta.value || '');
  APP.condBuilderRaw = (parsed === null);
  APP.condBuilderRows = parsed ? parsed.rows : [];
  APP.condBuilderJoin = parsed ? parsed.join : 'and';
  APP.condBuilderSelectedIdx = APP.condBuilderRows.length > 0 ? 0 : null;
  const sel = document.getElementById('prop-cond-join');
  if (sel) sel.value = APP.condBuilderJoin;
  renderCondBuilderList();
  renderCondBuilderEditForm();
}

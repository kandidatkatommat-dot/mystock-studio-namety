// ===== SQL_SERIALIZER =====

function sqlVal(v) {
  if (v === null || v === undefined || v === '') return 'NULL';
  if (v && typeof v === 'object' && v._raw !== undefined) return v._raw;
  return "'" + String(v).replace(/'/g, "''") + "'";
}
// Hodnota, která smí být SQL výraz (volání funkce), ne jen literál.
// Používá se pro ConfirmCondition, kterou builder skládá z dbo.YB7_FN_BUTTON_DIALOG_COND_*.
function sqlValExpr(v) {
  if (v === null || v === undefined || v === '') return 'NULL';
  if (typeof v === 'object' && v._raw !== undefined) return v._raw;
  const s = String(v).trim();
  if (/^(?:dbo\.)?[A-Za-z_]\w*\s*\(/.test(s)) return s;   // volání funkce -> doslova
  return "'" + s.replace(/'/g, "''") + "'";               // cokoli jiného -> literál
}
function _sqlB01Out(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'string' && v.startsWith('$')) return sqlVal(v);
  return v ? "'1'" : "'0'";
}

function _serializeLabelSQL(item) {
  return `dbo.yb7_fn_text(${[sqlVal(item.code),_sqlB01Out(item.enabled),_sqlB01Out(item.visible),sqlVal(item.backColor),sqlVal(item.foreColor),sqlVal(item.text),sqlVal(item.font),sqlVal(item.textAlign||'MiddleCenter'),'NULL','NULL','NULL'].join(',')})`;
}
function _serializeTextBoxSQL(item) {
  const baseArgs = [
    sqlVal(item.code),
    _sqlB01Out(item.enabled),
    _sqlB01Out(item.visible),
    sqlVal(item.backColor),
    sqlVal(item.foreColor),
    sqlVal(item.text),
    sqlVal(item.font),
    sqlVal(item.mask),
    _sqlB01Out(item.readOnly||false),
    _sqlB01Out(item.confirmEAN||false),
    sqlVal(item.textAlign||'Left'),
    item.checkEANOrder?sqlVal(String(item.checkEANOrder)):'NULL',
    item.focus?_sqlB01Out(item.focus):'NULL',
    item.selectTextOnFocus===false?"'0'":'NULL',
  ];
  // Use _ld variant when ShowInList is explicitly false (Screen 170/175 specific)
  const useLd = item.showInList === false || item.showInList === '0' || item.showInList === 'false';
  if (useLd) {
    return `dbo.yb7_fn_edit_text_ld(${[...baseArgs, "'0'"].join(',')})`;
  }
  return `dbo.yb7_fn_edit_text(${baseArgs.join(',')})`;
}
function _serializeComboSQL(item) {
  return `dbo.yb7_fn_combobox(${[sqlVal(item.code),_sqlB01Out(item.enabled),_sqlB01Out(item.visible),sqlVal(item.backColor),sqlVal(item.foreColor),sqlVal(item.text),sqlVal(item.font),_sqlB01Out(item.focus||false),'NULL','NULL','NULL'].join(',')})`;
}
function _serializeButtonSQL(item) {
  return `dbo.yb7_fn_button(${[sqlVal(item.code),_sqlB01Out(item.enabled),_sqlB01Out(item.visible),sqlVal(item.backColor),sqlVal(item.foreColor),sqlVal(item.text),sqlVal(item.font),'NULL',sqlValExpr(item.confirmCondition),sqlVal(item.confirmMessage)].join(',')})`;
}
function _serializeListViewHeaderSQL(item) {
  const LVT = ['LargeIcon','Details','SmallIcon','List','Tile'];
  const vtStr = LVT[item.viewType] !== undefined ? LVT[item.viewType] : 'Details';
  const HDR = ['None','Nonclickable','Clickable'];
  const hdStr = HDR[item.columnHeaderStyle] || 'Clickable';
  const baseArgs = [
    sqlVal(item.code),
    _sqlB01Out(item.enabled),
    _sqlB01Out(item.visible),
    sqlVal(item.backColor),
    sqlVal(item.foreColor),
    sqlVal(item.text),
    sqlVal(item.font),
    _sqlB01Out(item.fullRowSelect!==false),
    sqlVal(hdStr),
    _sqlB01Out(item.checkBoxes||false),
    sqlVal(vtStr),
    sqlVal(item.imageColumnName),
    sqlVal(item.returnValueColumnName),
    _sqlB01Out(item.allowSendNotPresentValues||false),
    sqlVal(String(item.numberOfVisibleColumns||2)),
  ];
  // Use _ld variant when MultiSelect or InitialMode is non-default (Screen 170/175 specific)
  const multiSelectTruthy = item.multiSelect === true || item.multiSelect === '1' || item.multiSelect === 'true';
  const useLd = multiSelectTruthy || (item.initialMode && item.initialMode !== '');
  if (useLd) {
    return `dbo.yb7_fn_listview_ld(${[...baseArgs, multiSelectTruthy ? "'1'" : "'0'", sqlVal(item.initialMode||null)].join(',')})`;
  }
  return `dbo.yb7_fn_listview(${baseArgs.join(',')})`;
}
function _serializeMultiLineListHeaderSQL(item) {
  return `dbo.yb7_fn_multilinelist(${[sqlVal(item.code),_sqlB01Out(item.enabled),_sqlB01Out(item.visible),sqlVal(item.backColor),sqlVal(item.foreColor),sqlVal(item.text),sqlVal(item.font),sqlVal(item.rowHeight?String(item.rowHeight):null),sqlVal(item.imageColumnName),sqlVal(item.returnValueColumnName),_sqlB01Out(item.allowSendNotPresentValues||false),sqlVal(item.evenItemColor),sqlVal(item.headerBackColor),sqlVal(item.headerFont),'NULL','NULL','NULL'].join(',')})`;
}
function _serializeColumnSQL(col, isMll) {
  if (col.type === 'DynamicColumnsItem') {
    const argsStr = (col.args || []).map(a => sqlVal(a)).join(',');
    return `dbo.${col.fnName}(${argsStr})`;
  }
  if (isMll || col._isMll) {
    return `dbo.yb7_fn_column_mll(${[sqlVal(col.code),sqlVal(col.text),sqlVal(col.width?String(col.width):'100'),sqlVal(col.rowIndex!==undefined?String(col.rowIndex):'0'),_sqlB01Out(col.confirmEAN||false),'NULL','NULL','NULL'].join(',')})`;
  }
  const baseArgs = [
    sqlVal(col.code),
    sqlVal(col.text),
    sqlVal(col.textAlign||'Left'),
    sqlVal(col.width?String(col.width):'100'),
    _sqlB01Out(col.confirmEAN||false),
    sqlVal(col.confirm||null),
    'NULL', 'NULL', 'NULL',
  ];
  // Use _ld variant when ShowInList or ShowInDetail is explicitly false (Screen 170/175 specific)
  const showInListFalse   = col.showInList === false || col.showInList === '0' || col.showInList === 'false';
  const showInDetailFalse = col.showInDetail === false || col.showInDetail === '0' || col.showInDetail === 'false';
  if (showInListFalse || showInDetailFalse) {
    return `dbo.yb7_fn_column_ld(${[...baseArgs, showInListFalse ? "'0'" : "'1'", showInDetailFalse ? "'0'" : "'1'"].join(',')})`;
  }
  return `dbo.yb7_fn_column(${baseArgs.join(',')})`;
}

function serializeSQLItemParts(item) {
  const parts = [];
  switch (item.type) {
    case 'LabelItem':    parts.push(_serializeLabelSQL(item)); break;
    case 'TextBoxItem':  parts.push(_serializeTextBoxSQL(item)); break;
    case 'ComboBoxItem': parts.push(_serializeComboSQL(item)); break;
    case 'ButtonItem':   parts.push(_serializeButtonSQL(item)); break;
    case 'ListViewItem':
      parts.push(_serializeListViewHeaderSQL(item));
      for (const col of (item.columns||[])) parts.push(_serializeColumnSQL(col, false));
      parts.push(`'</ListView>'`);
      break;
    case 'MultiLineListItem':
      parts.push(_serializeMultiLineListHeaderSQL(item));
      for (const col of (item.columns||[])) parts.push(_serializeColumnSQL(col, true));
      parts.push(`'</MultiLineList>'`);
      break;
  }
  return parts;
}

function serializeSQL(model) {
  const parts = [];
  parts.push(`dbo.yb7_fn_ret_proc6(${[sqlVal(model.procCode),sqlVal(model.screenType||'20'),sqlVal(model.screenBackColor),model.extendedParameters?sqlVal(String(model.extendedParameters)):'NULL','NULL','NULL','NULL'].join(',')})`);
  parts.push(`'<UIElements>'`);
  const nonButtons = (model.uiItems||[]).filter(i => i.type !== 'ButtonItem');
  const buttons    = (model.uiItems||[]).filter(i => i.type === 'ButtonItem');
  for (const item of [...nonButtons, ...buttons]) {
    for (const p of serializeSQLItemParts(item)) parts.push(p);
  }
  parts.push(`'</UIElements>'`);
  parts.push(`dbo.yb7_fn_menu(${[_sqlB01Out(model.menu.showSWKeyboard||false),sqlVal(model.menu.rightMenuButtonCode||'Button_Esc'),'NULL','NULL'].join(',')})`);
  for (const mi of (model.menu.menuItems||[])) {
    parts.push(`dbo.yb7_fn_button_menu(${[sqlVal(mi.code),_sqlB01Out(mi.enabled!==false),_sqlB01Out(mi.checked||false),_sqlB01Out(mi.isSeparator||false),sqlVal(mi.imageCode),sqlVal(mi.text),sqlVal(mi.displayOrder?String(mi.displayOrder):null),sqlValExpr(mi.confirmCondition),sqlVal(mi.confirmMessage)].join(',')})`);
  }
  parts.push(`'</Menu></UIDefinition>'`);
  return parts[0] + '\n' + parts.slice(1).map(p => `+ ${p}`).join('\n');
}

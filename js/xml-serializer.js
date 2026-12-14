// ===== XML SERIALIZER =====
// Výstup v reálném formátu: <UIDefinition xmlns="..." ProcCode="..." ScreenType="..." ExtendedParameters="...">
//   <UIElements><Label Code="..." Enabled="1" .../></UIElements>
//   <Menu RightMenuButtonCode="..."><MenuItem Code="..." Enabled="1" Checked="0" Text="..."/></Menu>

function serializeXML(model) {
  const lines = [];
  lines.push('<?xml version="1.0" encoding="utf-8"?>');

  // Root element s atributy
  let rootAttrs = `xmlns="${XML_NS}"`;
  if (model.procCode)           rootAttrs += ` ProcCode="${escXml(model.procCode)}"`;
  rootAttrs += ` ScreenType="${model.screenType}"`;
  if (model.extendedParameters) rootAttrs += ` ExtendedParameters="${model.extendedParameters}"`;
  if (model.screenBackColor)    rootAttrs += ` ScreenBackColor="${escXml(model.screenBackColor)}"`;
  // Zachovat standalone server-side flagy ($S:INTERAKCE atd.) — přidat za standardní atributy.
  if (model.serverFlags && model.serverFlags.length > 0) {
    rootAttrs += ' ' + model.serverFlags.map(f => `"${f}"`).join(' ');
  }
  lines.push(`<UIDefinition ${rootAttrs}>`);

  // UIElements
  lines.push('  <UIElements>');
  for (const item of model.uiItems) {
    lines.push('    ' + serializeUIItem(item));
  }
  lines.push('  </UIElements>');

  // Menu
  const m = model.menu;
  let menuAttrs = '';
  if (m.showSWKeyboard)         menuAttrs += ` ShowSWKeyboard="1"`;
  if (m.rightMenuButtonCode)    menuAttrs += ` RightMenuButtonCode="${escXml(m.rightMenuButtonCode)}"`;
  lines.push(`  <Menu${menuAttrs}>`);
  for (const mi of m.menuItems) {
    lines.push('    ' + serializeMenuItem(mi));
  }
  lines.push('  </Menu>');

  lines.push('</UIDefinition>');
  return lines.join('\n');
}

function serializeUIItem(item) {
  const tag = TYPE_TO_XML_TAG[item.type] || item.type;
  let attrs = '';

  function a(name, value) {
    if (value === null || value === undefined) return;
    attrs += ` ${name}="${escXml(String(value))}"`;
  }
  function ab(name, value) {
    if (typeof value === 'string') attrs += ` ${name}="${escXml(value)}"`;
    else attrs += ` ${name}="${value ? '1' : '0'}"`;
  }

  a('Code',    item.code);
  ab('Enabled', item.enabled);
  ab('Visible', item.visible);
  if (isTruthy(item.focus) || (typeof item.focus === 'string' && item.focus.startsWith('$'))) ab('Focus', item.focus);
  // visualSlots / canvasObjects serialization for Screen 200 Text_upper
  if (item.type === 'LabelItem' && item.canvasMode === 'canvas' && item.canvasObjects && item.canvasObjects.length > 0) {
      a('Text', JSON.stringify({ canvasMode: 'canvas', objects: item.canvasObjects }));
  } else if (item.type === 'LabelItem' && item.visualSlots && item.visualSlots.length > 0) {
      a('Text', JSON.stringify(item.visualSlots));
  } else {
      a('Text', item.text);
  }

  if (item.type === 'LabelItem') {
    a('TextAlign', item.textAlign);
  }
  if (item.type === 'TextBoxItem') {
    if (item.textAlign && item.textAlign !== 'Left') a('TextAlign', item.textAlign);
    if (item.readOnly)          ab('ReadOnly', item.readOnly);
    if (item.multiline)         ab('Multiline', item.multiline);
    if (item.wordWrap)          ab('WordWrap', item.wordWrap);
    if (item.confirmEAN)        ab('ConfirmEAN', item.confirmEAN);
    if (!item.selectTextOnFocus) ab('SelectTextOnFocus', item.selectTextOnFocus);
    if (item.maxLength !== 50)  a('MaxLength', item.maxLength);
    if (item.checkEANOrder)     a('CheckEANOrder', item.checkEANOrder);
    a('PasswordChar', item.passwordChar);
    a('Mask',         item.mask);
    if (item.showInList === false) ab('ShowInList', false);
  }

  a('BackColor',        item.backColor);
  a('ForeColor',        item.foreColor);
  a('Font',             item.font);
  a('ConfirmCondition', item.confirmCondition);
  a('ConfirmMessage',   item.confirmMessage);

  if (item.type === 'ListViewItem') {
    // ListView má child elementy Column
    let inner = '';
    for (const col of (item.columns || [])) {
      let ca = `Code="${escXml(col.code)}"`;
      if (col.text)      ca += ` Text="${escXml(col.text)}"`;
      ca += ` Width="${col.width}"`;
      if (col.confirmEAN) ca += ` ConfirmEAN="1"`;
      if (col.textAlign && col.textAlign !== 'Left') ca += ` TextAlign="${col.textAlign}"`;
      if (col.showInList === false)   ca += ` ShowInList="0"`;
      if (col.showInDetail === false) ca += ` ShowInDetail="0"`;
      inner += `\n      <Column ${ca}/>`;
    }
    // Extra attrs
    if (!item.fullRowSelect)             attrs += ` FullRowSelect="0"`;
    if (item.checkBoxes)                 attrs += ` CheckBoxes="1"`;
    if (item.allowSendNotPresentValues)  attrs += ` AllowSendNotPresentValues="1"`;
    if (item.imageColumnName)            a('ImageColumnName', item.imageColumnName);
    if (item.returnValueColumnName)      a('ReturnValueColumnName', item.returnValueColumnName);
    if (item.columnHeaderStyle !== 2)    attrs += ` ColumnHeaderStyle="${item.columnHeaderStyle}"`;
    if (item.viewType !== 1)             { const LVT = ['LargeIcon','Details','SmallIcon','List','Tile']; attrs += ` ViewType="${LVT[item.viewType] !== undefined ? LVT[item.viewType] : item.viewType}"`; }
    if (item.numberOfVisibleColumns !== 2) attrs += ` NumberOfVisibleColumns="${item.numberOfVisibleColumns}"`;
    if (item.multiSelect)                attrs += ` MultiSelect="1"`;
    if (item.initialMode)                attrs += ` InitialMode="${escXml(item.initialMode)}"`;
    return `<${tag}${attrs}>${inner}\n    </${tag}>`;
  }

  return `<${tag}${attrs}/>`;
}

function serializeMenuItem(mi) {
  let attrs = `Code="${escXml(mi.code)}"`;
  attrs += ` Enabled="${typeof mi.enabled === 'string' ? escXml(mi.enabled) : (mi.enabled ? '1' : '0')}"`;
  attrs += ` Checked="${typeof mi.checked === 'string' ? escXml(mi.checked) : (mi.checked ? '1' : '0')}"`;
  if (mi.text)             attrs += ` Text="${escXml(mi.text)}"`;
  if (mi.isSeparator)      attrs += ` IsSeparator="1"`;
  if (mi.imageCode)        attrs += ` ImageCode="${escXml(mi.imageCode)}"`;
  if (mi.displayOrder)     attrs += ` DisplayOrder="${mi.displayOrder}"`;
  if (mi.confirmCondition) attrs += ` ConfirmCondition="${escXml(mi.confirmCondition)}"`;
  if (mi.confirmMessage)   attrs += ` ConfirmMessage="${escXml(mi.confirmMessage)}"`;
  return `<MenuItem ${attrs}/>`;
}

function escXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

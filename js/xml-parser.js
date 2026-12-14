// ===== XML PARSER =====
// Podporuje reálný formát: <UIDefinition ProcCode="..." ScreenType="..." ExtendedParameters="...">
//   <UIElements><Label Code="..." Enabled="1" .../><TextBox .../><Button .../>...</UIElements>
//   <Menu RightMenuButtonCode="..."><MenuItem Code="..." Enabled="1" Checked="0" Text="..."/></Menu>
// Vlastnosti jsou ATRIBUTY elementů, boolean jako "1"/"0".

// Správně vyhodnotí boolean hodnoty i string "1"/"0" i template proměnné ($A:...).
// "0", false → false; "1", true, "$A:..." → true (template se bere jako "enabled").
function isTruthy(v) { return v === true || v === '1' || v === 'true' || v === 'True'; }

function parseXML(xmlStr) {
  // Zachytit standalone quoted server-side flagy (např. "$S:INTERAKCE") z opening tagu UIDefinition
  // — nejsou to atributy name="value", ale musí být zachovány 1:1 pro export.
  const serverFlags = [];
  xmlStr = xmlStr.replace(/\s+"\$([^"]*)"/g, (_, flag) => { serverFlags.push('$' + flag); return ''; });

  const doc = new DOMParser().parseFromString(xmlStr, 'text/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error('XML parse error: ' + err.textContent);

  const root = doc.documentElement;

  // Helpers pro atributy rootu
  function attr(name) {
    const v = root.getAttribute(name);
    return v !== null && v !== '' ? v : null;
  }
  function attrNum(name, def = 0) {
    const v = root.getAttribute(name);
    return v !== null ? (parseInt(v) || def) : def;
  }

  // UIElements
  const uiItems = [];
  // Hledáme UIElements s i bez namespace
  const uiEl = root.querySelector('UIElements') || root.querySelector('UIItems');
  if (uiEl) {
    for (const el of uiEl.children) {
      const internalType = XML_TAG_TO_TYPE[el.tagName];
      if (internalType) uiItems.push(parseUIItem(el, internalType));
      // neznámé tagy ignorujeme
    }
  }

  // Menu
  const menuEl = root.querySelector(':scope > Menu');
  const menu = menuEl ? parseMenu(menuEl) : createDefaultModel().menu;

  const model = {
    procCode:          attr('ProcCode'),
    screenType:        attr('ScreenType') || '20',
    screenBackColor:   attr('ScreenBackColor'),
    extendedParameters: attrNum('ExtendedParameters', 0),
    serverFlags,
    uiItems,
    menu,
  };
  _autoDetectScreenType(model);
  return model;
}

function parseUIItem(el, internalType) {
  // Všechny vlastnosti jsou atributy
  function a(name) { const v = el.getAttribute(name); return v !== null && v !== '' ? v : null; }
  function ab(name, def = true) { const v = el.getAttribute(name); if (v === null) return def; if (v.startsWith('$')) return v; return v === '1' || v === 'true' || v === 'True'; }
  function an(name, def = 0) { const v = el.getAttribute(name); return v !== null ? (parseInt(v) || def) : def; }

  const base = {
    type:             internalType,
    code:             a('Code') || '',
    text:             a('Text'),
    enabled:          ab('Enabled', true),
    visible:          ab('Visible', true),
    focus:            ab('Focus', false),
    backColor:        a('BackColor'),
    foreColor:        a('ForeColor'),
    font:             a('Font'),
    confirmCondition: a('ConfirmCondition'),
    confirmMessage:   a('ConfirmMessage'),
    comment:          null,
  };

  if (internalType === 'LabelItem') Object.assign(base, {
    textAlign: a('TextAlign') || 'MiddleCenter',
  });

  // Parse visualSlots or canvasObjects from JSON in Text_upper
  if (base.code === 'Text_upper' && base.text) {
      if (base.text.startsWith('{')) {
          try {
              const parsed = JSON.parse(base.text);
              if (parsed.canvasMode === 'canvas') {
                  base.canvasMode = 'canvas';
                  base.canvasObjects = parsed.objects || [];
                  base.visualSlots = [];
                  base.text = '$A:TITLE_UPPER';
              }
          } catch (e) {
              // not valid JSON object — treat as plain text
          }
      } else if (base.text.startsWith('[')) {
          try {
              base.visualSlots = JSON.parse(base.text);
              base.text = '$A:TITLE_UPPER';
          } catch (e) {
              base.visualSlots = [];
          }
      }
  }

  if (internalType === 'TextBoxItem') Object.assign(base, {
    textAlign:         a('TextAlign') || 'Left',
    readOnly:          ab('ReadOnly', false),
    multiline:         ab('Multiline', false),
    wordWrap:          ab('WordWrap', false),
    confirmEAN:        ab('ConfirmEAN', false),
    selectTextOnFocus: ab('SelectTextOnFocus', true),
    maxLength:         an('MaxLength', 50),
    checkEANOrder:     an('CheckEANOrder', 0),
    passwordChar:      a('PasswordChar'),
    mask:              a('Mask'),
    showInList:        ab('ShowInList', true),
  });

  if (internalType === 'ListViewItem') {
    const cols = [];
    for (const c of el.children) {
      if (c.tagName === 'Column') {
        cols.push({
          code:         c.getAttribute('Code') || '',
          text:         c.getAttribute('Text') || '',
          width:        parseInt(c.getAttribute('Width')) || 100,
          confirmEAN:   c.getAttribute('ConfirmEAN') === '1',
          textAlign:    c.getAttribute('TextAlign') || 'Left',
          showInList:   c.getAttribute('ShowInList') === null ? true : (c.getAttribute('ShowInList') !== '0'),
          showInDetail: c.getAttribute('ShowInDetail') === null ? true : (c.getAttribute('ShowInDetail') !== '0'),
        });
      }
    }
    Object.assign(base, {
      columns:                   cols,
      fullRowSelect:             ab('FullRowSelect', true),
      checkBoxes:                ab('CheckBoxes', false),
      allowSendNotPresentValues: ab('AllowSendNotPresentValues', false),
      imageColumnName:           a('ImageColumnName'),
      returnValueColumnName:     a('ReturnValueColumnName'),
      columnHeaderStyle:         an('ColumnHeaderStyle', 2),
      viewType:                  (() => { const v = el.getAttribute('ViewType'); if (!v) return 1; const i = ['LargeIcon','Details','SmallIcon','List','Tile'].indexOf(v); return i >= 0 ? i : (parseInt(v) || 1); })(),
      numberOfVisibleColumns:    an('NumberOfVisibleColumns', 2),
      multiSelect:               ab('MultiSelect', false),
      initialMode:               a('InitialMode'),
    });
  }

  return base;
}

function parseMenu(el) {
  function ma(name) { const v = el.getAttribute(name); return v !== null && v !== '' ? v : null; }
  function mab(name, def) { const v = el.getAttribute(name); if (v === null) return def; return v === '1' || v === 'true' || v === 'True'; }

  const menuItems = [];
  // MenuItem jsou přímé children Menu elementu (nebo nested v MenuItems)
  const itemEls = el.querySelectorAll(':scope > MenuItem, :scope > MenuItems > MenuItem');
  for (const m of itemEls) {
    function ia(n) { const v = m.getAttribute(n); return v !== null && v !== '' ? v : null; }
    function iab(n, def) { const v = m.getAttribute(n); if (v === null) return def; if (v.startsWith('$')) return v; return v === '1' || v === 'true' || v === 'True'; }
    menuItems.push({
      code:             ia('Code') || '',
      text:             ia('Text'),
      enabled:          iab('Enabled', true),
      checked:          iab('Checked', false),
      isSeparator:      iab('IsSeparator', false),
      imageCode:        ia('ImageCode'),
      displayOrder:     parseInt(ia('DisplayOrder')) || 0,
      confirmCondition: ia('ConfirmCondition'),
      confirmMessage:   ia('ConfirmMessage'),
      comment:          null,
    });
  }

  return {
    showSWKeyboard:      mab('ShowSWKeyboard', false),
    rightMenuButtonCode: ma('RightMenuButtonCode') || 'Button_Esc',
    menuItems,
  };
}

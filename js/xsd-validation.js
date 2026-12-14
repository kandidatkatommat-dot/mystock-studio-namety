// ===== XSD VALIDATION =====
// Validace vůči Schemas/UIDefinition.xsd (implementováno v JS, prohlížeč XSD nativně nepodporuje)

function validateXML(xmlStr) {
  const errors = [];

  // Odstranit standalone server-side flagy ($S:...) — nejsou platné XML atributy, ale jsou záměrné.
  xmlStr = xmlStr.replace(/\s+"\$[^"]*"/g, '');

  // 1. XML well-formedness
  let doc;
  try {
    doc = new DOMParser().parseFromString(xmlStr, 'text/xml');
    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      const msg = parseErr.textContent.replace(/\s+/g, ' ').trim().substring(0, 160);
      errors.push('XML syntaktická chyba: ' + msg);
      return errors;
    }
  } catch (e) {
    errors.push('XML parse error: ' + e.message);
    return errors;
  }

  const root = doc.documentElement;

  // ── helpers ──
  function ga(el, name) { return el.getAttribute(name); }

  function checkRequired(el, name, ctx) {
    if (!ga(el, name) && ga(el, name) !== '0') {
      errors.push(`${ctx}: chybí povinný atribut '${name}'`);
    }
  }

  function checkBool(el, name, ctx) {
    const v = ga(el, name);
    if (v !== null && !['0','1','true','false','True','False'].includes(v) && !v.startsWith('$')) {
      errors.push(`${ctx}: atribut '${name}' musí být boolean (0/1/true/false), nalezeno: '${v}'`);
    }
  }

  function checkInt(el, name, ctx) {
    const v = ga(el, name);
    if (v !== null && !/^-?\d+$/.test(v)) {
      errors.push(`${ctx}: atribut '${name}' musí být celé číslo, nalezeno: '${v}'`);
    }
  }

  function checkByte(el, name, ctx) {
    const v = ga(el, name);
    if (v !== null) {
      const n = parseInt(v);
      if (isNaN(n) || n < -128 || n > 127 || String(n) !== v) {
        errors.push(`${ctx}: atribut '${name}' musí být byte (-128 až 127), nalezeno: '${v}'`);
      }
    }
  }

  function checkEnum(el, name, ctx, values) {
    const v = ga(el, name);
    if (v !== null && !values.includes(v)) {
      errors.push(`${ctx}: atribut '${name}' musí být jedním z [${values.join(', ')}], nalezeno: '${v}'`);
    }
  }

  function checkUnknownAttrs(el, allowed, ctx) {
    for (const attr of el.attributes) {
      if (!allowed.has(attr.name) && !attr.name.startsWith('xmlns')) {
        errors.push(`${ctx}: neznámý atribut '${attr.name}'`);
      }
    }
  }

  // ── UIBaseElement attrs ──
  const BASE_ATTRS = new Set(['Code','Enabled','Visible','BackColor','ForeColor','Text','Font','Focus']);

  function checkBaseElement(el, ctx) {
    checkRequired(el, 'Code', ctx.replace(/\[.*\]$/, ''));
    checkBool(el, 'Enabled', ctx);
    checkBool(el, 'Visible', ctx);
    checkBool(el, 'Focus', ctx);
  }

  // ── 2. Root element ──
  if (root.localName !== 'UIDefinition') {
    errors.push(`Kořenový element musí být 'UIDefinition', nalezeno: '${root.localName}'`);
    return errors;
  }

  const rootNs = ga(root, 'xmlns') || root.namespaceURI;
  if (rootNs && rootNs !== XML_NS) {
    errors.push(`Nesprávný namespace: '${rootNs}'. Očekáváno: '${XML_NS}'`);
  }

  checkRequired(root, 'ProcCode', 'UIDefinition');
  checkInt(root, 'InactivityTimeoutSeconds', 'UIDefinition');
  checkInt(root, 'ExtendedParameters', 'UIDefinition');
  checkUnknownAttrs(root, new Set([
    'xmlns', 'ProcCode', 'ScreenType', 'ScreenBackColor',
    'InactivityTimeoutSeconds', 'InactivityTimeoutAction',
    'ExtendedParameters', 'ContextInfo', 'SoundPlay', 'Vibration', 'TtsText',
  ]), 'UIDefinition');

  // ── 3. Allowed children of UIDefinition ──
  const VALID_ROOT_CHILDREN = new Set(['UIElements', 'Menu']);
  for (const child of root.children) {
    if (!VALID_ROOT_CHILDREN.has(child.localName)) {
      errors.push(`UIDefinition: neočekávaný child element '${child.localName}'`);
    }
  }

  // ── 4. UIElements ──
  const uiEl = root.querySelector(':scope > UIElements');
  if (uiEl) {
    const H_ALIGN   = ['Left','Right','Center'];
    const C_ALIGN   = ['BottomCenter','BottomLeft','BottomRight','MiddleCenter','MiddleLeft','MiddleRight','TopCenter','TopLeft','TopRight'];
    const HDR_STYLE = ['None','Nonclickable','Clickable'];
    const LV_TYPE   = ['LargeIcon','Details','SmallIcon','List','Tile'];

    const VALID_UI = new Set(['Label','ComboBox','TextBox','Button','ListView','MultiLineList']);

    for (const el of uiEl.children) {
      const tag = el.localName;
      if (!VALID_UI.has(tag)) {
        errors.push(`UIElements: neznámý element '${tag}'`);
        continue;
      }
      const code = ga(el, 'Code') || '(bez Code)';
      const ctx  = `${tag}[${code}]`;
      checkBaseElement(el, ctx);

      if (tag === 'Label') {
        checkEnum(el, 'TextAlign', ctx, C_ALIGN);
        checkUnknownAttrs(el, new Set([...BASE_ATTRS, 'TextAlign']), ctx);
      }

      if (tag === 'TextBox') {
        checkEnum(el, 'TextAlign', ctx, H_ALIGN);
        checkBool(el, 'ReadOnly',         ctx);
        checkBool(el, 'Multiline',        ctx);
        checkBool(el, 'WordWrap',         ctx);
        checkBool(el, 'ConfirmEAN',       ctx);
        checkBool(el, 'SelectTextOnFocus',ctx);
        checkInt(el,  'MaxLength',        ctx);
        checkInt(el,  'CheckEANOrder',    ctx);
        const pc = ga(el, 'PasswordChar');
        if (pc !== null && pc.length > 1) {
          errors.push(`${ctx}: atribut 'PasswordChar' musí mít max. 1 znak, nalezeno: '${pc}'`);
        }
        checkUnknownAttrs(el, new Set([...BASE_ATTRS,
          'TextAlign','ReadOnly','PasswordChar','Multiline','WordWrap',
          'MaxLength','Mask','ConfirmEAN','CheckEANOrder','SelectTextOnFocus']), ctx);
      }

      if (tag === 'ComboBox') {
        checkUnknownAttrs(el, BASE_ATTRS, ctx);
      }

      if (tag === 'Button') {
        checkUnknownAttrs(el, new Set([...BASE_ATTRS, 'ConfirmCondition','ConfirmMessage']), ctx);
      }

      if (tag === 'ListView') {
        checkRequired(el, 'ReturnValueColumnName', ctx);
        checkBool(el, 'FullRowSelect',            ctx);
        checkBool(el, 'CheckBoxes',               ctx);
        checkBool(el, 'AllowSendNotPresentValues', ctx);
        checkInt(el,  'NumberOfVisibleColumns',   ctx);
        checkEnum(el, 'HeaderStyle', ctx, HDR_STYLE);
        checkEnum(el, 'ViewType',    ctx, LV_TYPE);
        checkUnknownAttrs(el, new Set([...BASE_ATTRS,
          'FullRowSelect','ImageColumnName','ReturnValueColumnName',
          'HeaderStyle','CheckBoxes','ViewType','AllowSendNotPresentValues','NumberOfVisibleColumns']), ctx);
        for (const col of el.children) {
          if (col.localName !== 'Column') {
            errors.push(`${ctx}: neočekávaný child element '${col.localName}' (očekáváno 'Column')`);
            continue;
          }
          const colCtx = `${ctx}/Column[${ga(col,'Code')||'?'}]`;
          checkRequired(col, 'Code', colCtx);
          checkEnum(col, 'TextAlign', colCtx, H_ALIGN);
          checkInt(col,  'Width',     colCtx);
          checkBool(col, 'ConfirmEAN',colCtx);
          checkUnknownAttrs(col, new Set(['Code','Text','TextAlign','Width','ConfirmEAN']), colCtx);
        }
      }

      if (tag === 'MultiLineList') {
        checkRequired(el, 'ReturnValueColumnName', ctx);
        checkBool(el, 'AllowSendNotPresentValues', ctx);
        checkInt(el,  'RowHeight', ctx);
        checkUnknownAttrs(el, new Set([...BASE_ATTRS,
          'RowHeight','ImageColumnName','ReturnValueColumnName',
          'AllowSendNotPresentValues','EvenItemColor','HeaderBackColor','HeaderFont']), ctx);
        for (const col of el.children) {
          if (col.localName !== 'Column') {
            errors.push(`${ctx}: neočekávaný child element '${col.localName}' (očekáváno 'Column')`);
            continue;
          }
          const colCtx = `${ctx}/Column[${ga(col,'Code')||'?'}]`;
          checkRequired(col, 'Code',     colCtx);
          checkInt(col,  'Width',        colCtx);
          checkInt(col,  'RowIndex',     colCtx);
          checkBool(col, 'ConfirmEAN',   colCtx);
          checkUnknownAttrs(col, new Set(['Code','Text','Width','RowIndex','ConfirmEAN']), colCtx);
        }
      }
    }
  }

  // ── 5. Menu ──
  const menuEl = root.querySelector(':scope > Menu');
  if (menuEl) {
    checkBool(menuEl, 'ShowSWKeyboard', 'Menu');
    checkUnknownAttrs(menuEl, new Set(['ShowSWKeyboard','RightMenuButtonCode']), 'Menu');

    function validateMenuItem(el, parentCtx) {
      const code = ga(el, 'Code') || '(bez Code)';
      const ctx  = `${parentCtx}/MenuItem[${code}]`;
      checkRequired(el, 'Code',        ctx);
      checkBool(el, 'Enabled',         ctx);
      checkBool(el, 'Checked',         ctx);
      checkBool(el, 'IsSeparator',     ctx);
      checkByte(el, 'DisplayOrder',    ctx);
      checkUnknownAttrs(el, new Set([
        'Code','Enabled','Checked','IsSeparator','ImageCode',
        'Text','DisplayOrder','ConfirmCondition','ConfirmMessage']), ctx);
      for (const child of el.children) {
        if (child.localName !== 'MenuItem') {
          errors.push(`${ctx}: neočekávaný child element '${child.localName}'`);
        } else {
          validateMenuItem(child, ctx);
        }
      }
    }

    for (const mi of menuEl.children) {
      if (mi.localName !== 'MenuItem') {
        errors.push(`Menu: neočekávaný child element '${mi.localName}' (očekáváno 'MenuItem')`);
      } else {
        validateMenuItem(mi, 'Menu');
      }
    }
  }

  return errors;
}

function validateAndShow() {
  if (!APP.model) { showToast('Nejprve načti nebo vytvoř definici'); return; }
  const xml    = serializeXML(APP.model);
  const errors = validateXML(xml);
  const content = document.getElementById('validation-content');
  if (errors.length === 0) {
    content.innerHTML = '<div class="val-ok">&#10003; XML je validní vůči UIDefinition.xsd</div>';
  } else {
    const cnt = errors.length;
    const suffix = cnt === 1 ? 'a' : cnt < 5 ? 'y' : '';
    content.innerHTML =
      `<div class="val-error-count">${cnt} chyb${suffix}</div>` +
      `<ul class="val-error-list">${errors.map(e => `<li class="val-error-item">${escHtml(e)}</li>`).join('')}</ul>`;
  }
  openModal('validation-modal');
}

// Start
_checkAutosaveOnInit();

// ── Property Panel Resize ──
(function() {
  const STORAGE_KEY = 'propPanelWidth';
  const MIN_WIDTH = 350;
  const MAX_WIDTH = 600;
  const handle = document.getElementById('prop-resize-handle');
  const panel  = document.getElementById('prop-panel');

  // Restore width from sessionStorage
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) panel.style.width = saved + 'px';

  handle.addEventListener('mousedown', function(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.classList.add('dragging');

    // Zabraň výběru textu (CSS způsob, spolehlivý napříč prohlížeči)
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';

    // Iframy zachytávají mousemove — dočasně vypni pointer-events
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach(f => f.style.pointerEvents = 'none');

    const startX     = e.clientX;
    const startWidth = panel.offsetWidth;

    function onMouseMove(e) {
      const delta    = startX - e.clientX;
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth + delta));
      panel.style.width = newWidth + 'px';
    }

    function onMouseUp() {
      handle.classList.remove('dragging');
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      iframes.forEach(f => f.style.pointerEvents = '');
      sessionStorage.setItem(STORAGE_KEY, panel.offsetWidth);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    }

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });
})();

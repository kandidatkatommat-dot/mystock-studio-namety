// ===== SIMULATION =====

let _simScreenIdx = 0;
let _simHistory   = []; // stack of screen indices (for back navigation)
let _simCurrentRef = null; // { type: 'screen'|'logic', id } — current position
let _simScreenFilter = '';
// Náměty D13–D15: hodnoty zadané v simulaci + vybraný řádek seznamu (kontext pro pravidla přechodů)
let _simCtx = { inputs: {}, inputsByScreen: {}, row: null };
function _simResetCtx() { _simCtx = { inputs: {}, inputsByScreen: {}, row: null }; }

// Index obrazovky, kde simulace startuje: označená vstupní (📌), jinak aktuálně editovaná.
function _simStartScreenIdx() {
  const startIdx = APP.screens.findIndex(s => s.isStartScreen);
  return startIdx >= 0 ? startIdx : APP.currentScreenIdx;
}

function _simInit() {
  // Přesuň #pda-device do sim oblasti (renderCanvas pak renderuje přímo do něj)
  const pdaDev = document.getElementById('pda-device');
  const simWrap = document.getElementById('sim-pda-wrap');
  if (pdaDev && simWrap && !simWrap.contains(pdaDev)) {
    simWrap.innerHTML = '';
    simWrap.appendChild(pdaDev);
    pdaDev.classList.add('sim-active');
  }
  APP._simMode = true;
  _simHistory = [];
  _simResetCtx();
  _simScreenFilter = '';
  const simSlSearch = document.getElementById('sim-sl-search');
  if (simSlSearch) simSlSearch.value = '';
  _simScreenIdx = _simStartScreenIdx();
  _simCurrentRef = { type: 'screen', id: _simScreenIdx };
  _simRender();
}

function _simReset() {
  _simHistory = [];
  _simResetCtx();
  _simScreenIdx = _simStartScreenIdx();
  _simCurrentRef = { type: 'screen', id: _simScreenIdx };
  _simRender();
}

function _simSetComment(val) {
  const screen = APP.screens[_simScreenIdx];
  if (!screen) return;
  const hadComment = !!screen.comment;
  screen.comment = (val && val.trim()) ? val : null;
  if (typeof _scheduleAutosave === 'function') _scheduleAutosave();
  // Seznam překresli jen když se změní přítomnost 💬 odznaku — ne při každém úhozu
  // (jinak by se při každém znaku zbytečně přestavoval celý #sim-sl-items).
  if (hadComment !== !!screen.comment) _simRenderScreenList();
}

// Read-only řádek "Text k přečtení" v panelu pod PDA. Editace TTS patří do toolbaru
// editoru — zákazníkův export vrací zpět jen komentáře (viz _mergeCommentsInto).
function _simSyncTtsRow(screen) {
  const row = document.getElementById('sim-tts-row');
  if (!row) return;
  const val = (screen && screen.ttsText) ? String(screen.ttsText).trim() : '';
  const valEl = document.getElementById('sim-tts-value');
  if (valEl) valEl.textContent = val;
  row.style.display = val ? '' : 'none';
}

function _simBack() {
  if (_simHistory.length === 0) return;
  const prev = _simHistory.pop();
  _simCurrentRef = prev;
  if (!prev || prev.type === 'screen') {
    _simScreenIdx = prev ? prev.id : 0;
    _simRender();
  } else {
    _simRenderLogicNode(prev.id);
  }
}

function _simNavigateTo(targetIdx) {
  _simHistory.push(_simCurrentRef ?? { type: 'screen', id: _simScreenIdx });
  _simScreenIdx = targetIdx;
  _simCurrentRef = { type: 'screen', id: targetIdx };
  closeModal('sim-choice-modal');
  _simRender();
}

function _simNavigateToRef(ref) {
  // Přelož alias ref na originální screen ref
  if (ref && ref.type === 'alias') {
    const aliasNode = (APP.diagram.aliasNodes || []).find(a => a.id === ref.id);
    if (aliasNode) {
      ref = { type: 'screen', id: aliasNode.screenIdx };
    } else {
      return; // alias nenalezen, ignoruj
    }
  }
  if (!ref) return;
  _simHistory.push(_simCurrentRef ?? { type: 'screen', id: _simScreenIdx });
  _simCurrentRef = ref;
  if (ref.type === 'screen') {
    _simScreenIdx = ref.id;
    closeModal('sim-choice-modal');
    _simRender();
  } else {
    closeModal('sim-choice-modal');
    _simRenderLogicNode(ref.id);
  }
}

function _simRenderLogicNode(nodeId) {
  const node = APP.diagram.logicNodes.find(n => n.id === nodeId);
  if (!node) return;

  const _cpEl = document.getElementById('sim-comment-panel');
  if (_cpEl) _cpEl.style.display = 'none';

  // Update breadcrumb
  const crumb = document.getElementById('sim-breadcrumb');
  if (crumb) {
    crumb.innerHTML = '';
    const history = _simHistory;
    history.forEach((ref, i) => {
      const name = ref && ref.type === 'logic'
        ? ((APP.diagram.logicNodes.find(n => n.id === ref.id) || {}).label || ref.id)
        : (() => { const s = APP.screens[ref && ref.id]; return s ? (s.screenName || s.procCode || `Obrazovka ${(ref.id) + 1}`) : `Obrazovka ${(ref && ref.id) + 1}`; })();
      const span = document.createElement('span');
      span.className = 'sim-crumb';
      span.textContent = name;
      span.title = name;
      span.onclick = () => {
        _simHistory = history.slice(0, i);
        _simCurrentRef = ref;
        if (ref && ref.type === 'screen') { _simScreenIdx = ref.id; _simRender(); }
        else if (ref) { _simRenderLogicNode(ref.id); }
      };
      crumb.appendChild(span);
      const sep = document.createElement('span');
      sep.className = 'sim-crumb-sep';
      sep.textContent = ' › ';
      crumb.appendChild(sep);
    });
    const curSpan = document.createElement('span');
    curSpan.className = 'sim-crumb-current';
    curSpan.textContent = node.label || nodeId;
    curSpan.title = node.label || nodeId;
    crumb.appendChild(curSpan);
  }

  // Update back button
  const backBtn = document.getElementById('sim-back-btn');
  if (backBtn) backBtn.disabled = (_simHistory.length === 0);

  // Get outgoing edges from this logic node
  const outEdges = APP.diagram.edges.filter(e => e.from && e.from.id === nodeId && e.from.type === 'logic');

  const icon  = node.type === 'process' ? '⚙' : '◇';
  const color = node.color || '#4caf50';

  const simWrap = document.getElementById('sim-pda-wrap');
  if (!simWrap) return;

  // Přesuň #pda-device do stashe před vyčištěním simWrap — jinak by byl ze DOM smazán
  const pdaDevStash = document.getElementById('pda-device');
  const stash = document.getElementById('sim-pda-stash');
  if (pdaDevStash && stash && simWrap.contains(pdaDevStash)) {
    stash.appendChild(pdaDevStash);
  }

  simWrap.innerHTML = '';

  const container = document.createElement('div');
  container.style.cssText = `display:flex;flex-direction:column;align-items:center;padding:20px;gap:12px;min-height:200px;background:#12121e;border-radius:8px;border:2px solid ${color};`;

  const iconEl = document.createElement('div');
  iconEl.style.cssText = `font-size:32px;color:${color};`;
  iconEl.textContent = icon;
  container.appendChild(iconEl);

  const labelEl = document.createElement('div');
  labelEl.style.cssText = `font-size:14px;font-weight:600;color:#fff;`;
  labelEl.textContent = node.label || nodeId;
  container.appendChild(labelEl);

  if (node.notes) {
    const notesEl = document.createElement('div');
    notesEl.style.cssText = `font-size:11px;color:#888;text-align:center;max-width:200px;`;
    notesEl.textContent = node.notes;
    container.appendChild(notesEl);
  }

  const navArea = document.createElement('div');
  navArea.style.cssText = `width:100%;margin-top:8px;`;

  // D13: rozhodovací uzel s pravidly → vyhodnotí se automaticky z hodnot zadaných v simulaci
  const ruledOut = outEdges.filter(e => e.simRule && e.simRule.op);
  const autoPick = ruledOut.length ? simPickEdge(outEdges, _simCtx) : null;
  if (outEdges.length === 0) {
    const warn = document.createElement('div');
    warn.style.cssText = `color:#e53e3e;padding:10px;text-align:center;font-size:12px;`;
    warn.textContent = '⚠ Uzel nemá žádné výstupy.';
    navArea.appendChild(warn);
  } else if (autoPick && autoPick.edge) {
    const e = autoPick.edge;
    const msg = document.createElement('div');
    msg.className = 'sim-rule-eval';
    msg.innerHTML = `<div>Vyhodnoceno podle zadaných hodnot:</div><b>${_escHtml(e.label || 'výstup')}</b>` +
      (e.simRule && e.simRule.op ? `<code>${_escHtml(simRuleSummary(e.simRule))}</code>` : '<code>výchozí větev</code>');
    navArea.appendChild(msg);
    setTimeout(() => _simNavigateToRef(e.to), 900);
  } else if (outEdges.length === 1) {
    const autoMsg = document.createElement('div');
    autoMsg.style.cssText = `color:#888;font-size:11px;text-align:center;`;
    autoMsg.textContent = 'Pokračuji automaticky...';
    navArea.appendChild(autoMsg);
    const toRef = outEdges[0].to;
    setTimeout(() => _simNavigateToRef(toRef), 300);
  } else {
    outEdges.forEach((e, i) => {
      const lbl = (e.label || ('Výstup ' + (i + 1))) + (e.condition ? ' — ' + e.condition : '');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = `display:block;width:100%;padding:8px;margin-bottom:6px;border-radius:4px;border:1px solid ${color};background:transparent;color:${color};cursor:pointer;font-size:12px;`;
      btn.textContent = lbl;
      btn.onclick = () => _simNavigateToRef(e.to);
      navArea.appendChild(btn);
    });
  }

  container.appendChild(navArea);
  simWrap.appendChild(container);
}

function _simButtonClick(buttonCode) {
  const screen = APP.screens[_simScreenIdx];
  _simCaptureInputs(screen);
  // D14: validace vstupů (jen u „dopředných" tlačítek — ne Zpět/Konec)
  if (screen && !simIsBackButton(screen, buttonCode)) {
    const err = simValidateInputs(screen, (_simCtx.inputsByScreen[screen.uid] || {}));
    if (err) { _simShowPdaDialog(err.message, err.itemCode); return; }
  }
  const allEdges = _simCollectEdgesForScreen(_simScreenIdx);
  let edges = allEdges.filter(e => {
    const port  = e.fromPort ?? e.fromButton;
    const hasTo = e.to != null || e.toScreen != null;
    return port === buttonCode && hasTo;
  });
  if (edges.length === 0) {
    showToast(`Tlačítko "${buttonCode}" nemá nastaven přechod`);
    return;
  }
  // D13/D15: pravidla přechodů (hodnota pole / vybraný řádek). Bez pravidel = původní chování.
  if (edges.some(e => e.simRule && e.simRule.op)) {
    const pick = simPickEdge(edges, _simCtx);
    if (pick.edge) { _simNavigateToRef(pick.edge.to ?? { type: 'screen', id: pick.edge.toScreen }); return; }
    if (pick.none) {
      _simShowPdaDialog('Pro zadané hodnoty nevede žádný přechod.\n\nPodmínky: ' +
        edges.map(e => simRuleSummary(e.simRule)).filter(Boolean).join(' | '), null, 'Informace');
      return;
    }
    edges = pick.choices;
  }
  if (edges.length === 1) {
    const toRef = edges[0].to ?? { type: 'screen', id: edges[0].toScreen };
    _simNavigateToRef(toRef);
    return;
  }
  // Více přechodů — zobrazit výběrový dialog
  const list = document.getElementById('sim-choice-list');
  list.innerHTML = '';
  edges.forEach(edge => {
    const toRef = edge.to ?? { type: 'screen', id: edge.toScreen };
    const targetName = toRef.type === 'logic'
      ? ((APP.diagram.logicNodes.find(n => n.id === toRef.id) || {}).label || toRef.id)
      : (() => { const s = APP.screens[toRef.id]; return s ? (s.screenName || s.procCode || `Obrazovka ${toRef.id + 1}`) : `Obrazovka ${toRef.id + 1}`; })();
    const btnLabel = edge.label || buttonCode;

    const item = document.createElement('div');
    item.className = 'sim-choice-item';

    const row1 = document.createElement('div');
    row1.className = 'sim-choice-btn-label';
    row1.textContent = btnLabel;
    item.appendChild(row1);

    const row2 = document.createElement('div');
    row2.className = 'sim-choice-target';
    row2.textContent = `→ ${targetName}`;
    item.appendChild(row2);

    if (edge.condition && edge.condition.trim()) {
      const cond = document.createElement('div');
      cond.className = 'sim-choice-cond';
      cond.textContent = edge.condition.trim();
      item.appendChild(cond);
    }

    item.onclick = () => _simNavigateToRef(toRef);
    list.appendChild(item);
  });
  openModal('sim-choice-modal');
}

function _simCollectEdgesForScreen(screenIdx) {
  const aliasIds = (APP.diagram.aliasNodes || [])
    .filter(a => a.screenIdx === screenIdx)
    .map(a => a.id);

  // Hrany z originálu (nový i legacy formát)
  const origEdges = (APP.diagram.edges || []).filter(e => {
    const fromId   = e.from?.id   ?? e.fromScreen;
    const fromType = e.from?.type ?? 'screen';
    return fromType === 'screen' && fromId === screenIdx;
  });

  // Hrany z aliasů
  const aliasEdges = (APP.diagram.edges || []).filter(e =>
    e.from?.type === 'alias' && aliasIds.includes(e.from.id)
  );

  // Deduplikace: originální hrana pro daný port má přednost
  const origPorts = new Set(origEdges.map(e => e.fromPort ?? e.fromButton));
  const filteredAliasEdges = aliasEdges.filter(e =>
    !origPorts.has(e.fromPort ?? e.fromButton)
  );

  return [...origEdges, ...filteredAliasEdges];
}

function _simRender() {
  const screen = APP.screens[_simScreenIdx];
  if (!screen) return;

  // Každé volání _simRender = navigace/přepnutí obrazovky (klik na ◀/▶ v detailu překresluje
  // jen detail kontejner, ne přes _simRender) → začni detail vždy na prvním záznamu.
  APP._listDetailRecordIdx = 0;

  // Obnov #pda-device v sim-pda-wrap (po _simRenderLogicNode mohl být wrap přepsán)
  const pdaDev = document.getElementById('pda-device');
  const simWrap = document.getElementById('sim-pda-wrap');
  if (pdaDev && simWrap && !simWrap.contains(pdaDev)) {
    simWrap.innerHTML = '';
    simWrap.appendChild(pdaDev);
    pdaDev.classList.add('sim-active');
  }

  // Breadcrumb
  const crumb = document.getElementById('sim-breadcrumb');
  crumb.innerHTML = '';
  _simHistory.forEach((ref, i) => {
    // ref may be a { type, id } object (new format) or a plain number (legacy)
    const isLegacy = typeof ref === 'number';
    const refType = isLegacy ? 'screen' : (ref && ref.type);
    const refId   = isLegacy ? ref : (ref && ref.id);
    let name;
    if (refType === 'logic') {
      name = (APP.diagram.logicNodes.find(n => n.id === refId) || {}).label || refId;
    } else {
      const s = APP.screens[refId];
      name = s ? (s.screenName || s.procCode || `Obrazovka ${refId + 1}`) : `Obrazovka ${refId + 1}`;
    }
    const span = document.createElement('span');
    span.className = 'sim-crumb';
    span.textContent = name;
    span.title = name;
    span.onclick = () => {
      _simHistory = _simHistory.slice(0, i);
      _simCurrentRef = isLegacy ? { type: 'screen', id: refId } : ref;
      if (refType === 'screen') { _simScreenIdx = refId; _simRender(); }
      else { _simRenderLogicNode(refId); }
    };
    crumb.appendChild(span);
    const sep = document.createElement('span');
    sep.className = 'sim-crumb-sep';
    sep.textContent = ' › ';
    crumb.appendChild(sep);
  });
  const curName = screen.screenName || screen.procCode || `Obrazovka ${_simScreenIdx + 1}`;
  const curSpan = document.createElement('span');
  curSpan.className = 'sim-crumb-current';
  curSpan.textContent = curName;
  curSpan.title = curName;
  crumb.appendChild(curSpan);

  // Back button state
  document.getElementById('sim-back-btn').disabled = (_simHistory.length === 0);

  // Pravý sloupec: poznámka analytika (jen ke čtení) + diskuse k oknu (náměty A1–A6)
  const _cpEl = document.getElementById('sim-comment-panel');
  if (_cpEl) _cpEl.style.display = '';
  _simSyncTtsRow(screen);
  const _noteRow = document.getElementById('sim-analyst-note-row');
  const _noteEl  = document.getElementById('sim-analyst-note');
  const _note = (screen.comment && String(screen.comment).trim()) ? String(screen.comment) : '';
  if (_noteEl) _noteEl.textContent = _note;
  if (_noteRow) _noteRow.style.display = _note ? '' : 'none';
  renderReviewThread(document.getElementById('sim-review-thread'), screen, { theme: 'dark' });

  // Renderuj přímo do #pda-screen pomocí renderCanvas (stejný layout jako editor)
  APP._simMode = true;
  renderCanvas(screen);
  APP._simMode = false;

  // Simulace: skryj TextBoxItem (a jeho spárovaný label) pokud visible=0
  if (screen.uiItems) {
    const pdaScreen = document.getElementById('pda-screen');
    screen.uiItems.forEach(item => {
      if (item.type === 'TextBoxItem' && (item.visible === false || item.visible === '0')) {
        const el = pdaScreen.querySelector(`.canvas-item[data-code="${item.code}"], .paired-item[data-code="${item.code}"]`);
        if (el) el.style.display = 'none';
      }
    });
  }

  // Sestavení setu tlačítek s definovaným přechodem
  const edgeButtons = new Set(
    APP.diagram.edges
      .filter(e => {
        const fromId = e.from?.id ?? e.fromScreen;
        const hasTo  = e.to != null || e.toScreen != null;
        return fromId === _simScreenIdx && hasTo;
      })
      .map(e => e.fromPort ?? e.fromButton)
  );

  // ButtonItems v button area (.canvas-item — data-code) — #pda-button-area i .screen200-buttons
  document.querySelectorAll('#pda-button-area .canvas-item, .screen200-buttons .canvas-item, .pda-land-right .canvas-item').forEach(canvasItem => {
    canvasItem.classList.remove('sim-btn-clickable', 'sim-btn-no-transition');
    const code = canvasItem.dataset.code || '';
    if (edgeButtons.has(code)) {
      canvasItem.classList.add('sim-btn-clickable');
      canvasItem.title = `Přejít (${code})`;
      canvasItem.onclick = (e) => { e.stopPropagation(); _simButtonClick(code); };
    } else {
      canvasItem.classList.add('sim-btn-no-transition');
      canvasItem.title = `Žádný přechod (${code})`;
      canvasItem.onclick = null;
    }
  });

  // MenuItem tlačítka v button area (.mi-preview — data-micode) — #pda-button-area i .screen200-buttons
  document.querySelectorAll('#pda-button-area .mi-preview, .screen200-buttons .mi-preview, .pda-land-right .mi-preview').forEach(wrap => {
    wrap.classList.remove('sim-btn-clickable', 'sim-btn-no-transition');
    const code = wrap.dataset.micode || '';
    if (edgeButtons.has(code)) {
      wrap.classList.add('sim-btn-clickable');
      wrap.title = `Přejít (${code})`;
      wrap.onclick = (e) => { e.stopPropagation(); _simButtonClick(code); };
    } else {
      wrap.classList.add('sim-btn-no-transition');
      wrap.title = `Žádný přechod (${code})`;
      wrap.onclick = null;
    }
  });

  // MenuItem položky v hamburger overlay (#core-menu-overlay .mi-preview — data-micode)
  document.querySelectorAll('#core-menu-overlay .mi-preview').forEach(wrap => {
    wrap.classList.remove('sim-btn-clickable', 'sim-btn-no-transition');
    const code = wrap.dataset.micode || '';
    if (edgeButtons.has(code)) {
      wrap.classList.add('sim-btn-clickable');
      wrap.onclick = (e) => { e.stopPropagation(); toggleCoreMenu(); _simButtonClick(code); };
    } else {
      wrap.classList.add('sim-btn-no-transition');
      wrap.onclick = null;
    }
  });

  // ListView řádky / dlaždice
  // - MultiSelect=1: klik na kartu = přepnutí checkboxu (jen označí záznam), NE stisk OK
  // - jinak:         klik na řádek/dlaždici = Button_OK (case-insensitive hledání)
  const lvItem = (screen.uiItems || []).find(i => i.type === 'ListViewItem');
  const isMultiSelectList = lvItem && isTruthy(lvItem.multiSelect);
  if (isMultiSelectList) {
    document.querySelectorAll('#pda-device .ui-listview-card').forEach(card => {
      const cb = card.querySelector('.ui-listview-card-checkbox');
      if (!cb) return;
      card.classList.add('sim-btn-clickable');
      card.style.cursor = 'pointer';
      card.title = 'Označit záznam';
      // Deleguj na existující checkbox handler (toggle + počítadlo „Vybráno") z renderCanvas.
      // Klik přímo na checkbox volá stopPropagation, takže nedojde k dvojímu přepnutí.
      card.onclick = (e) => { e.stopPropagation(); cb.click(); };
    });
  } else {
    const okPort = [...edgeButtons].find(b => b && b.toLowerCase() === 'button_ok');
    if (okPort) {
      const rowEls = [...document.querySelectorAll('#pda-device .ui-listview-card, #pda-device .ui-lv-tile')];
      rowEls.forEach((el, rowIdx) => {
        el.classList.add('sim-btn-clickable');
        el.style.cursor = 'pointer';
        el.title = `Potvrdit výběr (${okPort})`;
        el.onclick = (e) => {
          e.stopPropagation();
          // D15: zapamatuj vybraný řádek (hodnoty z ukázkových dat) → pravidla „řádek.Sloupec"
          if (lvItem) {
            const values = {};
            (lvItem.columns || []).forEach(c => { values[c.code] = _sampleCellValue(lvItem, rowIdx, c.code, ''); });
            _simCtx.row = { screenUid: screen.uid, itemCode: lvItem.code, index: rowIdx, values };
          }
          rowEls.forEach(r => r.classList.toggle('sim-row-picked', r === el));
          _simButtonClick(okPort);
        };
      });
    }
  }

  // Simulace: skryj prvky pouze s enabled=false/'0' (hodnoty $A:... se zobrazí)
  const uiEnabledMap = {};
  (screen.uiItems || []).filter(i => i.type === 'ButtonItem').forEach(i => {
    uiEnabledMap[i.code] = !(i.enabled === false || i.enabled === '0');
  });
  const miEnabledMap = {};
  ((screen.menu || {}).menuItems || []).forEach(mi => {
    miEnabledMap[mi.code] = !(mi.enabled === false || mi.enabled === '0');
  });
  document.querySelectorAll('#pda-button-area .canvas-item, .screen200-buttons .canvas-item, .pda-land-right .canvas-item').forEach(el => {
    const code = el.dataset.code || '';
    if (code in uiEnabledMap && !uiEnabledMap[code]) el.style.display = 'none';
  });
  document.querySelectorAll('#pda-button-area .mi-preview, .screen200-buttons .mi-preview, .pda-land-right .mi-preview').forEach(el => {
    const code = el.dataset.micode || '';
    if (code in miEnabledMap && !miEnabledMap[code]) el.style.display = 'none';
  });
  document.querySelectorAll('#core-menu-overlay .mi-preview').forEach(el => {
    const code = el.dataset.micode || '';
    if (code in miEnabledMap && !miEnabledMap[code]) el.style.display = 'none';
  });

  // D13/D14: textová pole jsou v simulaci skutečně editovatelná
  _simAttachInputs(screen);

  // Aktualizuj panel obrazovek
  _simRenderScreenList();
  renderReviewLegend(document.getElementById('sim-review-legend'));
}

// ---- D13/D14: vstupy v simulaci ----

function _simInputEl(code) {
  const scr = document.getElementById('pda-screen');
  if (!scr) return null;
  return scr.querySelector(`input.sim-input[data-code="${CSS.escape(code)}"]`);
}

// Nahradí statickou ukázkovou hodnotu TextBoxu skutečným <input>. Hodnota se pamatuje per okno.
function _simAttachInputs(screen) {
  const scr = document.getElementById('pda-screen');
  if (!scr || !screen) return;
  const store = _simCtx.inputsByScreen[screen.uid] || (_simCtx.inputsByScreen[screen.uid] = {});
  (screen.uiItems || []).filter(i => i.type === 'TextBoxItem').forEach(item => {
    if (item.visible === false || item.visible === '0') return;
    const host = [...scr.querySelectorAll('[data-code], [data-codes]')].find(el =>
      el.dataset.code === item.code || (el.dataset.codes || '').split(',').includes(item.code));
    const valEl = host && host.querySelector('.ui-textbox-value');
    if (!valEl) return;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'ui-textbox-value sim-input';
    inp.dataset.code = item.code;
    inp.value = (item.code in store) ? store[item.code] : (item.sampleValue != null ? String(item.sampleValue) : '');
    inp.placeholder = item.mask && item.mask.includes('Numeric') ? '0' : 'zadejte / naskenujte…';
    if (item.readOnly === true || item.readOnly === '1' || item.enabled === false || item.enabled === '0') inp.readOnly = true;
    if (item.maxLength) inp.maxLength = Number(item.maxLength) || 50;
    inp.addEventListener('click', e => e.stopPropagation());
    inp.addEventListener('mousedown', e => e.stopPropagation());
    inp.addEventListener('input', () => {
      store[item.code] = inp.value; _simCtx.inputs[item.code] = inp.value;
      inp.classList.remove('sim-input-err');
    });
    inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      // Enter = potvrzení (jako skener) → Button_OK, pokud má přechod
      const ok = (_simCollectEdgesForScreen(_simScreenIdx).find(x => String(x.fromPort || '').toLowerCase() === 'button_ok') || {}).fromPort;
      if (ok) _simButtonClick(ok);
    });
    valEl.replaceWith(inp);
    store[item.code] = inp.value; _simCtx.inputs[item.code] = inp.value;
  });
}

function _simCaptureInputs(screen) {
  if (!screen) return;
  const store = _simCtx.inputsByScreen[screen.uid] || (_simCtx.inputsByScreen[screen.uid] = {});
  document.querySelectorAll('#pda-screen input.sim-input').forEach(inp => {
    store[inp.dataset.code] = inp.value; _simCtx.inputs[inp.dataset.code] = inp.value;
  });
}

// D14: chybová hláška ve stylu Android dialogu přímo na zařízení
function _simShowPdaDialog(message, itemCode, title) {
  const scr = document.getElementById('pda-screen');
  if (!scr) { showToast(message); return; }
  scr.querySelectorAll('.sim-pda-dialog-overlay').forEach(el => el.remove());
  const ov = document.createElement('div');
  ov.className = 'sim-pda-dialog-overlay';
  const isErr = !title;
  ov.innerHTML = `<div class="sim-pda-dialog${isErr ? ' err' : ''}">
      <div class="sim-pda-dialog-title">${isErr ? '⚠ Chyba' : _escHtml(title)}</div>
      <div class="sim-pda-dialog-msg"></div>
      <button type="button" class="sim-pda-dialog-ok">OK</button></div>`;
  ov.querySelector('.sim-pda-dialog-msg').textContent = message;
  const close = () => {
    ov.remove();
    const inp = itemCode && _simInputEl(itemCode);
    if (inp) { inp.focus(); inp.select(); }
  };
  ov.querySelector('.sim-pda-dialog-ok').onclick = (e) => { e.stopPropagation(); close(); };
  ov.onclick = (e) => e.stopPropagation();
  scr.appendChild(ov);
  const inp = itemCode && _simInputEl(itemCode);
  if (inp) inp.classList.add('sim-input-err');
  ov.querySelector('.sim-pda-dialog-ok').focus();
}

function _simRenderScreenList() {
  const container = document.getElementById('sim-sl-items');
  if (!container) return;
  container.innerHTML = '';
  const filter = _simScreenFilter;
  APP.screens.forEach((s, idx) => {
    // Aktivní obrazovka je vždy viditelná, i když neodpovídá filtru
    if (filter && idx !== _simScreenIdx && !_screenMatchesFilter(s, filter)) return;
    const item = document.createElement('div');
    item.className = 'sl-item' + (idx === _simScreenIdx ? ' active' : '');
    if (s.screenName) {
      item.title = s.procCode ? `${s.screenName}\n${s.procCode}` : s.screenName;
      const nameEl = document.createElement('div');
      nameEl.className = 'sl-name';
      nameEl.textContent = s.screenName;
      item.appendChild(nameEl);
      if (s.procCode) {
        const procEl = document.createElement('div');
        procEl.className = 'sl-proc';
        procEl.textContent = s.procCode;
        item.appendChild(procEl);
      }
    } else {
      const displayName = _screenDisplayName(idx);
      item.title = displayName;
      item.textContent = displayName;
    }
    reviewDecorateListItem(item, s);   // C11 stav změny + A5 počet otevřených připomínek
    if (s.isStartScreen) {
      const pb = document.createElement('span');
      pb.className = 'sl-pin-badge';
      pb.textContent = '📌';
      pb.title = 'Vstupní obrazovka simulace';
      item.appendChild(pb);
    }
    item.onclick = (e) => {
      if (e && e.target && e.target.classList && e.target.classList.contains('sl-menu')) return;
      _simHistory = [];
      _simScreenIdx = idx;
      _simCurrentRef = { type: 'screen', id: idx };
      _simRender();
    };

    // Hamburger tlačítko — otevře menu s akcemi (duplicate)
    const menuBtn = document.createElement('span');
    menuBtn.className = 'sl-menu';
    menuBtn.textContent = '⋮';
    menuBtn.title = 'Nabídka akcí';
    menuBtn.onclick = (e) => {
      e.stopPropagation();
      const rect = menuBtn.getBoundingClientRect();
      _showScreenMenu(rect.right, rect.bottom + 2, idx, 'sim');
    };
    item.appendChild(menuBtn);

    container.appendChild(item);
  });
}

// ===== CANVAS =====

function initScreenTypeBar() {
  const input = document.getElementById('tb-screentype');
  if (input) input.value = APP.model.screenType || '';
}

function initScreenBackColorBar() {
  const sel = document.getElementById('tb-screenbackcolor');
  if (!sel) return;
  const v = APP.model.screenBackColor;
  // Alias → kanonická hodnota, aby dropdown ukázal odpovídající barvu.
  sel.value = v ? (SCREEN_BACK_COLOR_ALIASES[v] || v) : '';
  // Obarvit samotný přepínač dle volby = mini-náhled baru. Bez barvy → tmavý jako ostatní pole.
  const bc = resolveBackColor(v);
  sel.style.background  = bc ? bc.bar : '';
  sel.style.color       = bc ? bc.fg  : '';
  sel.style.borderColor = bc ? bc.bar : '';
}

function initOrientationBar() {
  const sel = document.getElementById('tb-orientation');
  if (!sel || !APP.model) return;
  const is200 = APP.model.screenType === '200';
  // Screen 200 je landscape-only vlastní design — přepínač nedává smysl.
  sel.disabled = is200;
  sel.value = is200 ? '' : (APP.model.orientation === 'landscape' ? 'landscape' : '');
  // B9: segmentový přepínač nad zařízením
  const sw = document.getElementById('orient-switch');
  if (sw) {
    sw.classList.toggle('disabled', is200);
    sw.title = is200 ? 'Screen 200 je vždy na šířku' : 'Orientace okna (náhled v nástroji, ukládá se do projektu)';
    const cur = is200 ? 'landscape' : (APP.model.orientation === 'landscape' ? 'landscape' : '');
    sw.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.orient === cur));
  }
}

function setScreenOrientation(v) {
  if (!APP.model || APP.model.screenType === '200') return;
  APP.model.orientation = v || null;
  renderCanvas(APP.model);
  _refreshDiagramThumbnail(APP.currentScreenIdx);
  _scheduleSnapshot();
}

function renderCanvas(model) {
  // Aktuálně renderovaná obrazovka. V simulaci je to navigovaná obrazovka, NE APP.model
  // (editor zůstává na své obrazovce). Helpery v render cestě (buildItemVisual) musí číst
  // TUTO obrazovku, jinak se logika dle screenType řídí editorem místo simulace.
  APP._renderModel = model;
  const stInput = document.getElementById('tb-screentype');
  if (stInput && stInput !== document.activeElement && !APP._simMode) stInput.value = model.screenType || '';
  if (!APP._simMode) { initScreenBackColorBar(); initOrientationBar(); }

  // Titul = první Label s kódem obsahujícím "title" nebo úplně první Label
  const titleItem = model.uiItems.find(i => i.type === 'LabelItem' && /title/i.test(i.code))
                 || model.uiItems.find(i => i.type === 'LabelItem');
  // ActionBar title = text prvního <p> z webview HTML, fallback na ProcCode
  const firstPMatch = (titleItem?.text || '').match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const firstPText = firstPMatch ? firstPMatch[1].replace(/<[^>]+>/g, '').trim() : '';
  const isPlaceholderProcCode = !model.procCode || model.procCode === '%PROCCODE%' || model.procCode === 'dbo.%PROCCODE%';
  const effectiveProcCode = isPlaceholderProcCode ? null : model.procCode;
  document.getElementById('ab-title').textContent =
    firstPText || effectiveProcCode || APP.projectName || '—';
  // ── ScreenBackColor: obarvit action bar + text. Vždy nastavit (i default),
  // protože inline styl přetrvává mezi rendery — jinak by clear barvu nevrátil. ──
  const _bc = resolveBackColor(model.screenBackColor) || SCREEN_BACK_COLOR_DEFAULT;
  const _ab = document.getElementById('pda-actionbar');
  if (_ab) _ab.style.background = _bc.bar;
  document.getElementById('ab-title').style.color = _bc.fg;
  const _abLang = document.querySelector('#pda-actionbar .ab-lang');
  if (_abLang) _abLang.style.color = _bc.fg;
  const _abHamb = document.getElementById('ab-hamburger');
  if (_abHamb) _abHamb.style.color = _bc.fg;

  // Oddělit ButtonItems (→ button area) od ostatních (→ input area)
  const inputItems = model.uiItems.filter(i => i !== titleItem && i.type !== 'ButtonItem');
  const uiButtons  = model.uiItems.filter(i => i.type === 'ButtonItem');

  const layout = SCREEN_TYPE_LAYOUTS[model.screenType] || 'formN';
  const isLandscape = (layout !== 'screen200') && model.orientation === 'landscape';

  // Screen 200 landscape mode
  const pdaDevice = document.getElementById('pda-device');
  if (layout === 'screen200' || isLandscape) pdaDevice.classList.add('pda-landscape');
  else pdaDevice.classList.remove('pda-landscape');

  const content = document.getElementById('pda-content');
  content.innerHTML = '';

  if (layout !== 'screen200' && !isLandscape) {
      content.appendChild(buildTitleWebview(titleItem));
  }

  if (layout === 'screen200') {
      const textUpper  = inputItems.find(i => i.type === 'LabelItem' && i.code === 'Text_upper');
      const textLeft   = inputItems.find(i => i.type === 'LabelItem' && i.code === 'Text_left');
      const textMiddle = inputItems.find(i => i.type === 'LabelItem' && i.code === 'Text_middle');
      const otherItems = inputItems.filter(i => i !== textUpper && i !== textLeft && i !== textMiddle);
      renderScreen200Layout(content, textUpper, textLeft, textMiddle, otherItems, uiButtons, model.menu);
  }

  if (isLandscape) {
      renderLandscapeV4Layout(content, model, layout, titleItem, inputItems, uiButtons);
  }

  if (!isLandscape && (layout === 'form1' || layout === 'form2' || layout === 'formN' || layout === 'empty')) {
    const area = document.createElement('div');
    area.id = 'pda-input-area';
    renderInputItems(inputItems, area);
    content.appendChild(area);
    initSortable(area);
  }

  if (!isLandscape && layout === 'list') {
    renderListBody(content, inputItems);
  }

  if (!isLandscape && layout === 'listDetail') {
    renderListDetailBody(content, model, inputItems);
  }

  if (!isLandscape && layout === 'grid2') {
    renderGrid2Body(content, inputItems);
  }

  if (!isLandscape && layout === 'signature') {
    // Screen 160 — podpisová plocha je fixní součást layoutu (ne UI prvek), viz MC2 vmc_screen160_layout.xml.
    content.appendChild(buildSignaturePadEl());
  }

  if (layout !== 'screen200' && !isLandscape) {
    const sep = document.createElement('div');
    sep.id = 'pda-separator';
    content.appendChild(sep);

    const btnArea = document.createElement('div');
    btnArea.id = 'pda-button-area';
    fillButtonArea(btnArea, uiButtons, model.menu.menuItems, model.menu.rightMenuButtonCode);
    content.appendChild(btnArea);
  }

  // core_menu overlay — přidáme/nahradíme jako sibling v #pda-screen
  const pdaScreen = document.getElementById('pda-screen');
  const existingOverlay = document.getElementById('core-menu-overlay');
  const isOpen = existingOverlay ? existingOverlay.classList.contains('open') : false;
  if (existingOverlay) existingOverlay.remove();
  const newOverlay = buildCoreMenuOverlay(model.menu.menuItems, model.menu.rightMenuButtonCode);
  if (isOpen) newOverlay.classList.add('open');
  pdaScreen.appendChild(newOverlay);

  if (!APP._simMode) {
    _syncActiveTab();
    _scheduleSnapshot();
    updatePaletteButtonState();
    updatePaletteTextBoxState();
    // Auto-update thumbnail v diagram mode (debounced 150ms)
    clearTimeout(_thumbUpdateTimer);
    _thumbUpdateTimer = setTimeout(() => {
      _refreshDiagramThumbnail(APP.currentScreenIdx);
    }, 150);
  }
}

// Sdílené tělo layoutu 'list' — vstupní oblast (ListViewItem + ostatní přes renderInputItems).
function renderListBody(container, inputItems) {
  if (!inputItems || inputItems.length === 0) return;
  const area = document.createElement('div');
  area.id = 'pda-input-area';
  area.style.borderTop = '1px solid #e0e0e0';
  renderInputItems(inputItems, area);
  container.appendChild(area);
  initSortable(area);
}

// Sdílené tělo layoutu 'grid2' — ostatní prvky + dlaždice ListView.
function renderGrid2Body(container, inputItems) {
  const lvItem = inputItems.find(i => i.type === 'ListViewItem');
  const otherItems = inputItems.filter(i => i !== lvItem);
  if (otherItems.length > 0) {
    const area = document.createElement('div');
    area.id = 'pda-input-area';
    renderInputItems(otherItems, area);
    container.appendChild(area);
    initSortable(area);
  }
  container.appendChild(buildListViewTilesEl(lvItem || null));
}

// Screen 160 — podpisová plocha (signature pad). Statický mock; clear "X" je dekorativní
// (odpovídá MC2 ImageButton ic_menu_close_clear_cancel vpravo nahoře nad SignaturePad).
function buildSignaturePadEl() {
  const pad = document.createElement('div');
  pad.className = 'pda-signature-pad';

  const clear = document.createElement('div');
  clear.className = 'pda-signature-clear';
  clear.textContent = '✕';
  clear.title = 'Smazat podpis';
  pad.appendChild(clear);

  const hint = document.createElement('div');
  hint.className = 'pda-signature-hint';
  hint.innerHTML =
    '<svg class="pda-signature-stroke" width="130" height="44" viewBox="0 0 130 44" aria-hidden="true">' +
    '<path d="M6,32 C16,6 26,6 32,22 S48,38 58,22 S74,6 84,24 C92,36 104,32 124,12" ' +
    'fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>' +
    '<div class="pda-signature-label">✍ Plocha pro podpis</div>';
  pad.appendChild(hint);

  return pad;
}

function renderScreen200Layout(content, textUpper, textLeft, textMiddle, otherItems, uiButtons, menu) {
  // === Text_upper area (53%) ===
  const upperArea = document.createElement('div');
  upperArea.className = 'screen200-upper' + (textUpper ? ' canvas-item' : '');
  if (textUpper) {
      upperArea.dataset.code = textUpper.code;
      upperArea.dataset.codes = textUpper.code;
      if (APP.selectedCode === textUpper.code) upperArea.classList.add('selected');
      upperArea.onclick = (e) => {
          if (!e.target.classList.contains('item-delete')) selectItem(textUpper.code);
      };
      if (textUpper.canvasMode !== 'canvas') {
          upperArea.appendChild(buildBadgeRow(textUpper));
      }
      if (textUpper.canvasMode === 'canvas') {
          upperArea.appendChild(buildCanvasArea(textUpper, !!APP._simMode));
      } else if (textUpper.visualSlots && textUpper.visualSlots.length > 0) {
          upperArea.appendChild(buildTextUpperCompositor(textUpper.visualSlots));
      } else {
          const empty = document.createElement('div');
          empty.className = 'screen200-upper-empty';
          empty.textContent = 'Klikněte pro přidání vizuálních prvků';
          upperArea.appendChild(empty);
      }
  } else {
      upperArea.innerHTML = '<div class="screen200-upper-empty">Text_upper (nepřítomen)</div>';
  }
  content.appendChild(upperArea);

  // === Separator ===
  const sep = document.createElement('div');
  sep.className = 'screen200-separator';
  content.appendChild(sep);

  // === Lower 3-column area (47%) ===
  const lower = document.createElement('div');
  lower.className = 'screen200-lower';

  // -- Text_left (20%) --
  const leftArea = document.createElement('div');
  leftArea.className = 'screen200-left' + (textLeft ? ' canvas-item' : '');
  if (textLeft) {
      leftArea.dataset.code = textLeft.code;
      leftArea.dataset.codes = textLeft.code;
      if (APP.selectedCode === textLeft.code) leftArea.classList.add('selected');
      leftArea.onclick = () => selectItem(textLeft.code);
      leftArea.appendChild(buildBadgeRow(textLeft));
      const ph = document.createElement('div');
      ph.className = 'screen200-left-placeholder';
      ph.innerHTML = '&#128247;';
      leftArea.appendChild(ph);
  } else {
      leftArea.innerHTML = '<div class="screen200-left-placeholder">&#128247;</div>';
  }
  lower.appendChild(leftArea);

  // -- Content (60%) --
  const contentCol = document.createElement('div');
  contentCol.className = 'screen200-content';

  // Text_middle (40% of content) — clickable/selectable
  const middleArea = document.createElement('div');
  middleArea.className = 'screen200-content-middle';
  if (textMiddle) {
      // WebView bez skrývání prvního <p> (na rozdíl od buildTitleWebview)
      const wv = document.createElement('div');
      wv.className = 'canvas-item';
      wv.dataset.code = textMiddle.code;
      wv.dataset.codes = textMiddle.code;
      wv.style.cssText = 'flex:1;height:100%;position:relative;';
      if (APP.selectedCode === textMiddle.code) wv.classList.add('selected');
      wv.appendChild(buildBadgeRow(textMiddle));
      const html = _labelCanvasHtml(textMiddle) ?? textMiddle.text ?? '';
      const iframe = document.createElement('iframe');
      iframe.srcdoc = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${WEBVIEW_CSS}</style></head><body>${html}</body></html>`;
      wv.appendChild(iframe);
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:absolute;inset:0;cursor:pointer;z-index:1;';
      overlay.onclick = () => selectItem(textMiddle.code);
      overlay.addEventListener('wheel', (e) => {
          e.preventDefault();
          iframe.contentWindow.scrollBy(0, e.deltaY);
      }, { passive: false });
      wv.appendChild(overlay);
      middleArea.appendChild(wv);
  }
  contentCol.appendChild(middleArea);

  // Content mode area — jen pokud existují prvky (jinak Text_middle zabere vše)
  const lvItem = otherItems.find(i => i.type === 'ListViewItem');
  const editItems = otherItems.filter(i => i.type === 'TextBoxItem' && /edit_text_[12]/i.test(i.code));
  const comboItems = otherItems.filter(i => i.type === 'ComboBoxItem' && /combo_[12]/i.test(i.code));
  const inputItems200 = [...editItems, ...comboItems];
  const plusMinusItem = otherItems.find(i => i.type === 'TextBoxItem' && /edit_text_plusminus/i.test(i.code));
  const hasContentMode = lvItem || inputItems200.length > 0 || plusMinusItem;

  const modeArea = hasContentMode ? document.createElement('div') : null;
  if (modeArea) {
      const modeClass = lvItem ? 'mode-grid' : (inputItems200.length > 0 ? 'mode-edit' : 'mode-plusminus');
      modeArea.className = 'screen200-content-mode ' + modeClass;
  }

  if (lvItem) {
      const tileEl = buildListViewTilesEl(lvItem);
      tileEl.style.flex = '1';
      modeArea.appendChild(tileEl);
  } else if (inputItems200.length > 0) {
      const editArea = document.createElement('div');
      editArea.className = 'screen200-edit-area';
      for (const ei of inputItems200) {
          // Najdi spárovaný Label (Text_N pro Edit_text_N / combo_N)
          const inputNum = ei.code.match(/(\d+)$/);
          const labelCode = inputNum ? `Text_${inputNum[1]}` : null;
          const labelItem = labelCode ? otherItems.find(i => i.type === 'LabelItem' && i.code.toLowerCase() === labelCode.toLowerCase()) : null;
          if (labelItem) {
              editArea.appendChild(buildPairedItem(labelItem, ei));
          } else {
              editArea.appendChild(buildCanvasItem(ei));
          }
      }
      modeArea.appendChild(editArea);
  } else if (plusMinusItem) {
      const pmArea = document.createElement('div');
      pmArea.className = 'screen200-plusminus canvas-item';
      pmArea.dataset.code = plusMinusItem.code;
      pmArea.dataset.codes = plusMinusItem.code;
      if (APP.selectedCode === plusMinusItem.code) pmArea.classList.add('selected');
      pmArea.onclick = () => selectItem(plusMinusItem.code);
      pmArea.appendChild(buildBadgeRow(plusMinusItem));
      const minus = document.createElement('div');
      minus.className = 'screen200-plusminus-btn';
      minus.textContent = '−';
      const field = document.createElement('div');
      field.className = 'screen200-plusminus-field';
      field.textContent = '0';
      const plus = document.createElement('div');
      plus.className = 'screen200-plusminus-btn';
      plus.textContent = '+';
      pmArea.appendChild(minus);
      pmArea.appendChild(field);
      pmArea.appendChild(plus);
      modeArea.appendChild(pmArea);
  }
  if (modeArea) contentCol.appendChild(modeArea);
  lower.appendChild(contentCol);

  // -- Buttons (20%) --
  const btnCol = document.createElement('div');
  btnCol.className = 'screen200-buttons';
  fillScreen200ButtonArea(btnCol, uiButtons, menu.menuItems, menu.rightMenuButtonCode);
  lower.appendChild(btnCol);

  content.appendChild(lower);
}

function buildTextUpperCompositor(slots) {
  // Wrapper s position:relative pro SVG overlay šipek.
  // Obrázky v řadě dole, SVG šipky se kreslí po renderování.
  // MutationObserver zajistí překreslení šipek při změně DOM (select/deselect badge).

  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'position:relative;width:100%;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:8px 20px;';

  const imgRow = document.createElement('div');
  imgRow.className = 'screen200-slots-images-row';
  const cells = [];
  for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const cell = document.createElement('div');
      cell.className = 'screen200-slot-img-cell';
      const src = slot.image
          ? (slot.image.startsWith('data:') ? slot.image : (AUTOSTORE_IMAGES[slot.image] || ''))
          : null;
      if (src) {
          const img = document.createElement('img');
          img.className = 'screen200-slot-img';
          img.src = src;
          cell.appendChild(img);
      }
      if (slot.label) {
          const lbl = document.createElement('div');
          lbl.className = 'screen200-slot-label';
          lbl.textContent = slot.label;
          cell.appendChild(lbl);
      }
      imgRow.appendChild(cell);
      cells.push(cell);
  }
  wrapper.appendChild(imgRow);

  // Sbírka šipek
  const arrows = [];
  for (let s = 0; s < slots.length; s++) {
      let targetIdx = null, quantity = slots[s].quantity;
      if (slots[s].arrowTo !== null && slots[s].arrowTo !== undefined && slots[s].arrowTo >= 0 && slots[s].arrowTo < slots.length) {
          targetIdx = slots[s].arrowTo;
      } else if (slots[s].arrow === 'right' && s < slots.length - 1) {
          targetIdx = s + 1;
      } else if (slots[s].arrow === 'left' && s > 0) {
          targetIdx = s - 1;
      }
      if (targetIdx !== null) arrows.push({ sourceIdx: s, targetIdx, quantity });
  }

  // SVG overlay pro šipky — překresluje se při změnách
  let svgOverlay = null;
  function drawArrows() {
      if (svgOverlay) svgOverlay.remove();
      if (arrows.length === 0) return;
      const wRect = wrapper.getBoundingClientRect();
      if (wRect.width === 0) return;

      const svgNS = 'http://www.w3.org/2000/svg';
      svgOverlay = document.createElementNS(svgNS, 'svg');
      svgOverlay.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;overflow:visible;';
      svgOverlay.setAttribute('width', '100%');
      svgOverlay.setAttribute('height', '100%');

      for (const arr of arrows) {
          const srcCell = cells[arr.sourceIdx];
          const tgtCell = cells[arr.targetIdx];
          if (!srcCell || !tgtCell) continue;
          const srcRect = srcCell.getBoundingClientRect();
          const tgtRect = tgtCell.getBoundingClientRect();
          const srcCx = srcRect.left + srcRect.width / 2 - wRect.left;
          const tgtCx = tgtRect.left + tgtRect.width / 2 - wRect.left;
          const imgRowTop = imgRow.getBoundingClientRect().top - wRect.top;

          const lineLeft = Math.min(srcCx, tgtCx);
          const lineRight = Math.max(srcCx, tgtCx);
          const lineY = imgRowTop - 50;
          const tipY = imgRowTop - 2;

          // Horizontální čára
          const hline = document.createElementNS(svgNS, 'line');
          hline.setAttribute('x1', lineLeft); hline.setAttribute('y1', lineY);
          hline.setAttribute('x2', lineRight); hline.setAttribute('y2', lineY);
          hline.setAttribute('stroke', '#FBA81F'); hline.setAttribute('stroke-width', '4');
          svgOverlay.appendChild(hline);

          // Vertikální spojnice (od čáry dolů k hrotu)
          const vline = document.createElementNS(svgNS, 'line');
          vline.setAttribute('x1', tgtCx); vline.setAttribute('y1', lineY);
          vline.setAttribute('x2', tgtCx); vline.setAttribute('y2', tipY - 12);
          vline.setAttribute('stroke', '#FBA81F'); vline.setAttribute('stroke-width', '4');
          svgOverlay.appendChild(vline);

          // ▼ hrot
          const tip = document.createElementNS(svgNS, 'polygon');
          tip.setAttribute('points', `${tgtCx - 8},${tipY - 12} ${tgtCx + 8},${tipY - 12} ${tgtCx},${tipY}`);
          tip.setAttribute('fill', '#FBA81F');
          svgOverlay.appendChild(tip);

          // Množství nad čárou
          if (arr.quantity) {
              const txt = document.createElementNS(svgNS, 'text');
              txt.setAttribute('x', (lineLeft + lineRight) / 2);
              txt.setAttribute('y', lineY - 8);
              txt.setAttribute('text-anchor', 'middle');
              txt.setAttribute('fill', '#FBA81F');
              txt.setAttribute('font-weight', 'bold');
              txt.setAttribute('font-size', '18');
              txt.setAttribute('font-family', 'Roboto, sans-serif');
              txt.textContent = arr.quantity;
              svgOverlay.appendChild(txt);
          }
      }
      wrapper.appendChild(svgOverlay);
  }

  // Kresli po připojení do DOM + při každé změně (select/deselect badge)
  if (arrows.length > 0) {
      requestAnimationFrame(drawArrows);
      const observer = new MutationObserver(() => requestAnimationFrame(drawArrows));
      requestAnimationFrame(() => {
          const upperArea = wrapper.closest('.screen200-upper');
          if (upperArea) observer.observe(upperArea, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      });
  }

  return wrapper;
}

// Sdílený výpočet slotů tlačítek z menu (OK = první viditelný, ESC = rightMenuButtonCode).
function computeMenuButtonSlots(uiButtons, menuItems, rightMenuButtonCode) {
  const visible = (menuItems || []).filter(m => !m.isSeparator);
  const firstBtn = visible[0] || null;
  const rightBtn = rightMenuButtonCode
      ? visible.find(m => m.code === rightMenuButtonCode && m !== firstBtn)
      : null;
  const btnCount = (uiButtons ? uiButtons.length : 0) + (rightBtn ? 1 : 0) + (firstBtn ? 1 : 0);
  return { visible, firstBtn, rightBtn, btnCount };
}

function fillScreen200ButtonArea(btnCol, uiButtons, menuItems, rightMenuButtonCode) {
  // Spočítej celkový počet slotů pro výpočet flex poměrů
  // OK vždy zabere zbytek: při 2 slotech OK=75%/Esc=25%, při 3 OK=50%/rest=25%, při 4+ všechno=25%
  const { firstBtn, rightBtn, btnCount } = computeMenuButtonSlots(uiButtons, menuItems, rightMenuButtonCode);

  // OK flex: zabere zbytek do 4 slotů (4 - ostatní), minimum 1
  const otherCount = btnCount - (firstBtn ? 1 : 0);
  const okFlex = Math.max(1, 4 - otherCount);

  // UIElement ButtonItems nahoře (každý flex:1)
  if (uiButtons && uiButtons.length > 0) {
      for (const btn of uiButtons) {
          const item = buildCanvasItem(btn);
          item.style.flex = '1';
          btnCol.appendChild(item);
      }
  }

  // Esc (flex:1)
  if (rightBtn) {
      const escWrap = buildMenuItemPreview(rightBtn, 'background:#fff;color:#F38F24;border:2px solid #F38F24;');
      escWrap.style.flex = '1';
      btnCol.appendChild(escWrap);
  }

  // OK (flex: okFlex — zabere zbytek)
  if (firstBtn) {
      const okWrap = buildMenuItemPreview(firstBtn);
      okWrap.style.flex = String(okFlex);
      btnCol.appendChild(okWrap);
  }
}

// ===== LANDSCAPE v4 (obecný 70:30, mimo screen200) =====

// Vertikální button area dle Android „Vzoru D": tlačítka zarovnaná dolů
// (spacer nahoře = 4 − počet), každé 25 % výšky, pořadí black → ESC → OK (OK nejníž).
function fillButtonAreaVertical(btnCol, uiButtons, menuItems, rightMenuButtonCode) {
  const { firstBtn, rightBtn, btnCount } = computeMenuButtonSlots(uiButtons, menuItems, rightMenuButtonCode);
  const uiBtns = uiButtons || [];

  const spacerFlex = Math.max(0, 4 - btnCount);
  if (spacerFlex > 0) {
    const spacer = document.createElement('div');
    spacer.className = 'pda-land-btn-spacer';
    spacer.style.flex = String(spacerFlex);
    btnCol.appendChild(spacer);
  }
  for (const btn of uiBtns) {                    // black UIElement buttons
    const item = buildCanvasItem(btn);
    item.style.flex = '1';
    btnCol.appendChild(item);
  }
  if (rightBtn) {                                // ESC (outline)
    const escWrap = buildMenuItemPreview(rightBtn, 'background:#fff;color:#F38F24;border:2px solid #F38F24;');
    escWrap.style.flex = '1';
    btnCol.appendChild(escWrap);
  }
  if (firstBtn) {                                // OK (filled) — dole
    const okWrap = buildMenuItemPreview(firstBtn);
    okWrap.style.flex = '1';
    btnCol.appendChild(okWrap);
  }
}

// Vstupní mřížka vlevo dole — počet sloupců dle Android v4 per typ.
function renderLandscapeInputGrid(container, inputItems) {
  const grid = document.createElement('div');
  grid.className = 'pda-land-inputs';
  renderInputItems(inputItems, grid);            // znovupoužití párování Label+Input
  const children = Array.from(grid.children);
  const isWide = (c) => c.querySelector('.ui-listview, .ui-lv-grid, .ui-listview-multiselect-bar');
  // Počet sloupců dle POČTU běžných vstupů (dle Androidu): 1 vstup → plná šířka;
  // 2+ → 2 sloupce (side-by-side / 2×2). Widget-prvky (ListView) se nepočítají a jdou vždy přes plnou šířku.
  const regularCount = children.filter(c => !isWide(c)).length;
  const cols = regularCount >= 2 ? 2 : 1;
  grid.style.gridTemplateColumns = cols === 2 ? '1fr 1fr' : '1fr';
  if (cols === 2) {
    for (const c of children) { if (isWide(c)) c.style.gridColumn = '1 / -1'; }
  }
  container.appendChild(grid);
}

// Levý sloupec (70 %) dle layoutu. Task 4: list/grid2/signature + form1/form2/formN/empty fallback.
function renderLandscapeLeft(left, layout, model, titleItem, inputItems) {
  left.appendChild(buildTitleWebview(titleItem));

  if (layout === 'list') {
    const body = document.createElement('div');
    body.className = 'pda-land-list'; body.style.flex = '1'; body.style.overflowY = 'auto';
    renderListBody(body, inputItems);
    left.appendChild(body);
    return;
  }
  if (layout === 'grid2') {
    const body = document.createElement('div');
    body.className = 'pda-land-grid'; body.style.flex = '1'; body.style.overflowY = 'auto';
    renderGrid2Body(body, inputItems);
    left.appendChild(body);
    return;
  }
  if (layout === 'signature') {
    const body = document.createElement('div');
    body.style.flex = '1';
    body.appendChild(buildSignaturePadEl());
    left.appendChild(body);
    return;
  }
  if (layout === 'listDetail') {
    const body = document.createElement('div');
    body.style.flex = '1'; body.style.overflowY = 'auto';
    renderListDetailBody(body, model, inputItems);
    left.appendChild(body);
    return;
  }

  // form1/form2/formN/empty (default)
  if (inputItems.length > 0) {
    const bottom = document.createElement('div');
    bottom.className = 'pda-land-bottom';
    renderLandscapeInputGrid(bottom, inputItems);
    left.appendChild(bottom);
  }
}

function renderLandscapeV4Layout(content, model, layout, titleItem, inputItems, uiButtons) {
  const root  = document.createElement('div'); root.className  = 'pda-land-root';
  const left  = document.createElement('div'); left.className  = 'pda-land-left';
  const right = document.createElement('div'); right.className = 'pda-land-right';

  renderLandscapeLeft(left, layout, model, titleItem, inputItems);
  fillButtonAreaVertical(right, uiButtons, model.menu.menuItems, model.menu.rightMenuButtonCode);

  root.appendChild(left);
  root.appendChild(right);
  content.appendChild(root);
}

// Vykreslí položky input area s automatickým párováním Label+TextBox/Combo
function renderInputItems(items, container) {
  if (items.length === 0) {
    return;
  }

  // Code-based pairing: Text_N → Edit_text_N nebo combo_N
  const pairMap = new Map();       // label code → inputItem
  const pairedInputs = new Set();  // input codes spárované s labelem

  for (const label of items) {
    if (label.type !== 'LabelItem') continue;
    const m = label.code.match(/^Text_(\d+)$/i);
    if (!m) continue;
    const num = m[1];
    const re_edit  = new RegExp(`^Edit_text_${num}$`, 'i');
    const re_combo = new RegExp(`^combo_${num}$`, 'i');
    // Preferuj Edit_text_N, pak combo_N
    const match = items.find(i => !pairedInputs.has(i.code) && i.type === 'TextBoxItem' && re_edit.test(i.code))
               || items.find(i => !pairedInputs.has(i.code) && i.type === 'ComboBoxItem' && re_combo.test(i.code));
    if (match) {
      pairMap.set(label.code, match);
      pairedInputs.add(match.code);
    }
  }

  // Pokud code-based párování našlo shody, použij ho
  if (pairMap.size > 0) {
    for (const item of items) {
      if (pairedInputs.has(item.code)) continue; // přeskočit — vykresleno s labelem
      const matchedInput = pairMap.get(item.code);
      if (matchedInput) {
        container.appendChild(buildPairedItem(item, matchedInput));
      } else {
        container.appendChild(buildCanvasItem(item));
      }
    }
    return;
  }

  // Fallback: poziční párování (Label blok + sousední Input blok)
  let i = 0;
  while (i < items.length) {
    const item = items[i];
    if (item.type === 'LabelItem') {
      // Zjisti délku bloku sousedních LabelItems počínaje i
      let j = i + 1;
      while (j < items.length && items[j].type === 'LabelItem') j++;
      const labelCount = j - i;
      // Zjisti délku bloku sousedních TextBox/ComboBox hned po Labelech
      let k = j;
      while (k < items.length && (items[k].type === 'TextBoxItem' || items[k].type === 'ComboBoxItem')) k++;
      const inputCount = k - j;
      if (labelCount === inputCount && inputCount > 0) {
        // N Labels + N Inputs → spáruj po indexu (i+n, j+n)
        for (let n = 0; n < labelCount; n++) {
          container.appendChild(buildPairedItem(items[i + n], items[j + n]));
        }
        i = k;
      } else if (labelCount === 1 && inputCount > 0) {
        // 1 Label + ≥1 Input → standardní pár (první input), zbytek inputs jde zvlášť
        container.appendChild(buildPairedItem(items[i], items[j]));
        i = j + 1;
      } else {
        // Label bez navazujícího inputu → samostatně
        container.appendChild(buildCanvasItem(item));
        i++;
      }
    } else {
      container.appendChild(buildCanvasItem(item));
      i++;
    }
  }
}

// Párovaný Label+TextBox/Combo → vypadá jako Android TextInputLayout
function buildPairedItem(labelItem, inputItem) {
  const wrap = document.createElement('div');
  wrap.className = 'canvas-item paired-item';
  // Primární data-code = inputItem; data-codes obsahuje oba kódy pro výběr
  wrap.dataset.code  = inputItem.code;
  wrap.dataset.codes = labelItem.code + ',' + inputItem.code;
  const isSelected = APP.selectedCode === labelItem.code || APP.selectedCode === inputItem.code;
  if (isSelected) wrap.classList.add('selected');

  wrap.appendChild(buildBadgeRow(labelItem));
  wrap.appendChild(buildBadgeRow(inputItem));

  // Vizuál: TextInputLayout — label jako floating hint, inputItem jako pole
  if (inputItem.type === 'ComboBoxItem') {
    const combo = document.createElement('div');
    combo.className = 'ui-combo';
    const inner = document.createElement('div');
    inner.style.flex = '1';
    const lbl = document.createElement('div');
    lbl.className = 'ui-textbox-label' + (inputItem.focus ? ' active-label' : '');
    lbl.textContent = labelItem.text || labelItem.code;
    const val = document.createElement('div');
    val.className = 'ui-textbox-value hint';
    val.textContent = (inputItem.sampleValue != null && inputItem.sampleValue !== '') ? inputItem.sampleValue : '—';
    inner.appendChild(lbl); inner.appendChild(val);
    combo.appendChild(inner);
    const arrow = document.createElement('span');
    arrow.className = 'combo-arrow'; arrow.textContent = '▼';
    combo.appendChild(arrow);
    wrap.appendChild(combo);
  } else {
    const tb = document.createElement('div');
    tb.className = 'ui-textbox-wrap' + (inputItem.focus ? ' focused-field' : '') + (!inputItem.enabled ? ' disabled-field' : '');
    const lbl = document.createElement('div');
    lbl.className = 'ui-textbox-label' + (inputItem.focus ? ' active-label' : '');
    lbl.textContent = labelItem.text || labelItem.code;
    const val = document.createElement('div');
    val.className = 'ui-textbox-value hint';
    val.textContent = (inputItem.sampleValue != null && inputItem.sampleValue !== '') ? inputItem.sampleValue : (inputItem.mask?.includes('Numeric') ? '0' : '___');
    tb.appendChild(lbl); tb.appendChild(val);
    if (inputItem.backColor) tb.style.background = inputItem.backColor;
    wrap.appendChild(tb);
  }

  // Klik na wrapper → vybere inputItem; klik na badge handlery jsou na buildBadgeRow
  wrap.onclick = (e) => {
    if (!e.target.classList.contains('item-delete') && !e.target.closest('.badge-select')) {
      selectItem(inputItem.code);
    }
  };
  return wrap;
}

// Jeden řádek badge (typ · kód + delete) — onclick vybere daný item
function buildBadgeRow(item) {
  const badge = document.createElement('div');
  badge.className = 'item-type-badge';
  const left = document.createElement('span');
  left.className = 'badge-select';
  left.style.cursor = 'pointer';
  left.innerHTML = `<span class="item-handle">&#8801;</span>${ITEM_TYPE_LABELS[item.type] || item.type} &middot; <b>${escHtml(item.code)}</b>`;
  left.onclick = (e) => { e.stopPropagation(); selectItem(item.code); };
  const del = document.createElement('span');
  del.className = 'item-delete';
  del.textContent = '\uD83D\uDDD1';
  del.title = 'Smazat';
  del.onclick = (e) => { e.stopPropagation(); deleteItem(item.code); };
  badge.appendChild(left);
  badge.appendChild(del);
  return badge;
}

function buildTitleWebview(titleItem) {
  const el = document.createElement('div');
  el.id = 'pda-title-webview';
  if (titleItem) {
    el.className = 'canvas-item';
    el.dataset.code  = titleItem.code;
    el.dataset.codes = titleItem.code;
    if (APP.selectedCode === titleItem.code) el.classList.add('selected');
  }
  const html = titleItem ? (_labelCanvasHtml(titleItem) ?? titleItem.text ?? '') : '';
  const iframe = document.createElement('iframe');
  iframe.srcdoc = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${WEBVIEW_CSS}body > p:first-child { display: none; }</style></head><body>${html}</body></html>`;
  el.appendChild(iframe);
  // Průhledný overlay přes iframe — iframe jinak zachytí všechny kliknutí
  if (titleItem) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:absolute;inset:0;cursor:pointer;z-index:1;';
    overlay.onclick = () => selectItem(titleItem.code);
    // Přeposílá scroll eventy do iframe (overlay by je jinak pohltil)
    overlay.addEventListener('wheel', (e) => {
      e.preventDefault();
      iframe.contentWindow.scrollBy(0, e.deltaY);
    }, { passive: false });
    el.appendChild(overlay);
  }
  return el;
}

function buildListViewTilesEl(item) {
  const grid = document.createElement('div');
  grid.className = 'ui-lv-grid';
  const cols = (item && item.columns && item.columns.length > 0) ? item.columns : [];
  const imgCol = item && item.imageColumnName;
  const labelCol = cols.find(c => c.code !== imgCol) || cols[0];
  const sampleLabels = ['Položka A', 'Položka B', 'Položka C', 'Položka D', 'Položka E', 'Položka F'];
  const NUM_TILES = _sampleRowCount(item, 6);
  for (let i = 0; i < NUM_TILES; i++) {
    const tile = document.createElement('div');
    tile.className = 'ui-lv-tile' + (i === 0 ? ' selected' : '');
    const icon = document.createElement('div');
    icon.className = 'ui-lv-tile-icon';
    const lbl = document.createElement('div');
    lbl.className = 'ui-lv-tile-label';
    const genericLabel = labelCol ? (labelCol.text || labelCol.code || sampleLabels[i]) : sampleLabels[i];
    lbl.textContent = _sampleCellValue(item, i, labelCol ? labelCol.code : null, genericLabel);
    tile.appendChild(icon);
    tile.appendChild(lbl);
    grid.appendChild(tile);
  }
  return grid;
}

function _createCommentSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', '#4299e1');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z');
  svg.appendChild(path);
  return svg;
}

function renderCommentIndicator(code) {
  const wrap = document.querySelector(`.canvas-item[data-code="${CSS.escape(code)}"]`);
  if (!wrap) return;
  const existing = wrap.querySelector('.item-comment-indicator');
  const item = APP.model.uiItems.find(i => i.code === code);
  if (!item) return;
  if (item.comment?.trim()) {
    if (existing) {
      existing.title = item.comment;
    } else {
      const span = document.createElement('span');
      span.className = 'item-comment-indicator';
      span.title = item.comment;
      span.appendChild(_createCommentSvg());
      wrap.appendChild(span);
    }
  } else {
    existing?.remove();
  }
}

function buildCanvasItem(item) {
  const wrap = document.createElement('div');
  wrap.className = 'canvas-item';
  wrap.dataset.code  = item.code;
  wrap.dataset.codes = item.code;
  if (APP.selectedCode === item.code) wrap.classList.add('selected');

  wrap.appendChild(buildBadgeRow(item));

  const visual = buildItemVisual(item);
  if (visual) wrap.appendChild(visual);

  wrap.onclick = (e) => {
    if (!e.target.classList.contains('item-delete') && !e.target.closest('.badge-select')) {
      selectItem(item.code);
    }
  };
  if (item.comment?.trim()) {
    const commentDot = document.createElement('span');
    commentDot.className = 'item-comment-indicator';
    commentDot.title = item.comment;
    commentDot.appendChild(_createCommentSvg());
    wrap.appendChild(commentDot);
  }
  return wrap;
}

function buildItemVisual(item) {
  if (item.type === 'LabelItem') {
    if (item.code === 'Text_title') {
      const htmlContent = _labelCanvasHtml(item);
      if (htmlContent !== null) {
        const wrapper = document.createElement('div');
        wrapper.className = 'ui-label ui-label-webview';
        const iframe = document.createElement('iframe');
        iframe.srcdoc = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${WEBVIEW_CSS}</style></head><body>${htmlContent}</body></html>`;
        wrapper.appendChild(iframe);
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:absolute;inset:0;cursor:pointer;z-index:1;';
        overlay.onclick = (e) => { e.stopPropagation(); selectItem(item.code); };
        wrapper.appendChild(overlay);
        return wrapper;
      }
    }
    // Plain text (pro Text_title bez parsovatelného SQL, nebo pro jakýkoli jiný label)
    const el = document.createElement('div');
    el.className = 'ui-label';
    el.textContent = (item.text || '').replace(/<[^>]+>/g, '').trim() || item.code;
    if (item.backColor) el.style.background = item.backColor;
    if (item.foreColor) el.style.color = item.foreColor;
    return el;
  }
  if (item.type === 'TextBoxItem') {
    const wrap = document.createElement('div');
    wrap.className = 'ui-textbox-wrap' + (isTruthy(item.focus) ? ' focused-field' : '') + ((item.enabled === false || item.enabled === '0') ? ' disabled-field' : '');
    const lbl = document.createElement('div');
    lbl.className = 'ui-textbox-label' + (isTruthy(item.focus) ? ' active-label' : '');
    lbl.textContent = item.text || item.code;
    const val = document.createElement('div');
    val.className = 'ui-textbox-value hint';
    val.textContent = (item.sampleValue != null && item.sampleValue !== '') ? item.sampleValue : (item.mask?.includes('Numeric') ? '0' : '___');
    wrap.appendChild(lbl);
    wrap.appendChild(val);
    if (item.backColor) wrap.style.background = item.backColor;
    return wrap;
  }
  if (item.type === 'ButtonItem') {
    // ButtonItem v input area (nemělo by nastat po refaktoringu, ale jako fallback)
    const el = document.createElement('div');
    el.className = 'ui-button';
    el.textContent = item.text || item.code;
    el.style.background = (item.visible === false || item.visible === '0') ? '#9e9e9e' : (item.backColor || ANDROID.btnEsc);
    el.style.color = item.foreColor || '#FFFFFF';
    return el;
  }
  if (item.type === 'ComboBoxItem') {
    const wrap = document.createElement('div');
    wrap.className = 'ui-combo';
    const inner = document.createElement('div');
    inner.style.flex = '1';
    const lbl = document.createElement('div');
    lbl.className = 'ui-textbox-label';
    lbl.textContent = item.text || item.code;
    const val = document.createElement('div');
    val.className = 'ui-textbox-value hint';
    val.textContent = (item.sampleValue != null && item.sampleValue !== '') ? item.sampleValue : '—';
    inner.appendChild(lbl);
    inner.appendChild(val);
    const arrow = document.createElement('span');
    arrow.className = 'combo-arrow';
    arrow.textContent = '▼';
    wrap.appendChild(inner);
    wrap.appendChild(arrow);
    return wrap;
  }
  if (item.type === 'MultiLineListItem') {
    const el = document.createElement('div');
    el.style.cssText = 'padding:8px 10px;background:#f0f4f8;border-radius:4px;text-align:center;font-size:11px;color:#718096;border:1px dashed #a0aec0;';
    el.textContent = `[MultiLineList: ${item.code || '—'}]`;
    if (item.columns && item.columns.length > 0) {
      const chipsEl = document.createElement('div');
      chipsEl.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;justify-content:center;';
      for (const col of item.columns) {
        const chip = document.createElement('span');
        chip.className = col.type === 'DynamicColumnsItem' ? 'dyn-col-chip' : '';
        chip.style.cssText = col.type !== 'DynamicColumnsItem' ? 'background:#e2e8f0;border-radius:10px;padding:2px 6px;font-size:9px;' : '';
        chip.textContent = col.type === 'DynamicColumnsItem'
          ? `⚙ ${col.fnName}(${(col.args||[]).map(a => a===null?'NULL':(typeof a==='object'?a._raw:a)).join(', ')})`
          : (col.text || col.code);
        if (col.type === 'DynamicColumnsItem') chip.onclick = e => { e.stopPropagation(); selectDynCol(item.code, item.columns.indexOf(col)); };
        chipsEl.appendChild(chip);
      }
      el.appendChild(chipsEl);
    }
    return el;
  }
  if (item.type === 'ListViewItem') {
    if (item.viewType === 0) return buildListViewTilesEl(item);
    const el = document.createElement('div');
    el.className = 'ui-listview';
    const numVisible = item.numberOfVisibleColumns || 2;
    const regularCols = (item.columns||[]).filter(c => c.type !== 'DynamicColumnsItem' && c.showInList !== false && c.showInList !== '0' && c.showInList !== 'false');
    const dynamicCols = (item.columns||[]).filter(c => c.type === 'DynamicColumnsItem');
    const allCols = regularCols.length > 0 ? regularCols : [{ text: 'Kód' }, { text: 'Název' }, { text: 'Množství' }, { text: 'Jednotka' }, { text: 'Poznámka' }];
    const visibleCols = allCols.slice(0, numVisible);
    const hiddenCols = allCols.slice(numVisible);
    const sampleVals = ['00000001', 'Ukázková hodnota', '12345', 'ABC-123', 'Text...', '99', 'ks', 'Poznámka'];
    // MultiSelect mód (MultiSelect="1") — checkbox vlevo u každé karty + multi-select bar (MC2 parita).
    // Interaktivita je lokální view-state (closure), NEzapisuje se do modelu — start s 0 vybranými.
    const NUM_CARDS = _sampleRowCount(item, 5);
    const isMultiSelect = isTruthy(item.multiSelect);
    const msChecked = new Array(NUM_CARDS).fill(false);
    const msCheckboxEls = [];
    let msCounterEl = null;
    let msSelectAllBtn = null;
    function refreshMultiSelectUI() {
      const n = msChecked.filter(Boolean).length;
      if (msCounterEl) msCounterEl.textContent = String(n);
      if (msSelectAllBtn) msSelectAllBtn.textContent = (n === NUM_CARDS) ? 'Zrušit vše' : 'Vybrat vše';
      msCheckboxEls.forEach((cb, idx) => cb.classList.toggle('checked', msChecked[idx]));
    }
    if (isMultiSelect) {
      const bar = document.createElement('div');
      bar.className = 'ui-listview-multiselect-bar';
      const icon = document.createElement('span');
      icon.className = 'ui-listview-multiselect-bar-icon';
      const counter = document.createElement('span');
      counter.className = 'ui-listview-multiselect-bar-counter';
      counter.innerHTML = `Vybráno: <b>0</b> / ${NUM_CARDS}`;
      msCounterEl = counter.querySelector('b');
      msSelectAllBtn = document.createElement('button');
      msSelectAllBtn.type = 'button';
      msSelectAllBtn.className = 'ui-listview-multiselect-bar-btn';
      msSelectAllBtn.textContent = 'Vybrat vše';
      msSelectAllBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const allChecked = msChecked.every(Boolean);
        for (let k = 0; k < NUM_CARDS; k++) msChecked[k] = !allChecked;
        refreshMultiSelectUI();
      });
      bar.appendChild(icon);
      bar.appendChild(counter);
      bar.appendChild(msSelectAllBtn);
      el.appendChild(bar);
    }
    for (let i = 0; i < NUM_CARDS; i++) {
      const card = document.createElement('div');
      card.className = 'ui-listview-card' + (i === 0 && !isMultiSelect ? ' selected' : '');
      // Šipka (chevron) se vytvoří jen když je co rozbalit (jsou skryté sloupce).
      // Bez skrytých sloupců by byla jen dekorace a v simulaci by klik na ni
      // (bublající na kartu) omylem potvrdil řádek. Viz hiddenCols blok níže.
      let chevron = null;
      if (isMultiSelect) {
        card.classList.add('has-checkbox');
        const cb = document.createElement('span');
        cb.className = 'ui-listview-card-checkbox';
        cb.setAttribute('role', 'checkbox');
        const idx = i;
        cb.addEventListener('click', (e) => {
          e.stopPropagation();
          msChecked[idx] = !msChecked[idx];
          refreshMultiSelectUI();
        });
        msCheckboxEls.push(cb);
        card.appendChild(cb);
      }
      // visible rows
      for (let j = 0; j < visibleCols.length; j++) {
        const row = document.createElement('div');
        row.className = 'ui-listview-card-row';
        const label = visibleCols[j].text || visibleCols[j].code || `Sloupec ${j + 1}`;
        const generic = sampleVals[(i * allCols.length + j) % sampleVals.length];
        const val = _sampleCellValue(item, i, visibleCols[j].code, generic);
        row.innerHTML = `<span class="ui-listview-card-label">${escHtml(label)}: </span><span class="ui-listview-card-value">${escHtml(val)}</span>`;
        card.appendChild(row);
      }
      // hidden rows (collapsed by default)
      if (hiddenCols.length > 0) {
        chevron = document.createElement('span');
        chevron.className = 'ui-listview-card-chevron';
        chevron.textContent = '∨';
        card.appendChild(chevron);
        const extra = document.createElement('div');
        extra.className = 'ui-listview-card-extra';
        extra.style.display = 'none';
        for (let j = 0; j < hiddenCols.length; j++) {
          const row = document.createElement('div');
          row.className = 'ui-listview-card-row';
          const label = hiddenCols[j].text || hiddenCols[j].code || `Sloupec ${numVisible + j + 1}`;
          const generic = sampleVals[(i * allCols.length + numVisible + j) % sampleVals.length];
          const val = _sampleCellValue(item, i, hiddenCols[j].code, generic);
          row.innerHTML = `<span class="ui-listview-card-label">${escHtml(label)}: </span><span class="ui-listview-card-value">${escHtml(val)}</span>`;
          extra.appendChild(row);
        }
        card.appendChild(extra);
        chevron.style.cursor = 'pointer';
        chevron.addEventListener('click', (e) => {
          e.stopPropagation();
          const expanded = extra.style.display !== 'none';
          extra.style.display = expanded ? 'none' : 'block';
          chevron.textContent = expanded ? '∨' : '∧';
        });
      }
      // Screen 175: inline input cell on right of each row
      // Pozn.: čteme renderovanou obrazovku (APP._renderModel), ne APP.model — v simulaci
      // se renderuje navigovaná obrazovka, zatímco editor zůstává na jiné. Při použití
      // APP.model by se inline input řídil editorem (objevil by se na všech listView, když
      // editor stojí na 175; nebo by chyběl na 175, když editor stojí jinde).
      const renderModel = APP._renderModel || APP.model;
      const isScreen175 = renderModel && renderModel.screenType === '175';
      if (isScreen175) {
        // Inline input visibility gate (matches Android Screen 175 logic):
        //   1. edit_text_1 TextBoxItem exists (not Combo)
        //   2. edit_text_1.ShowInList not falsy ("0"/"false"/false)
        //   3. ListView.MultiSelect not truthy ("1"/"true"/true)
        const edit1 = (renderModel.uiItems || []).find(it =>
          it.type === 'TextBoxItem' && it.code && it.code.toLowerCase() === 'edit_text_1'
        );
        const isFalsy = (v) => v === false || v === '0' || v === 'false' || v === 'False';
        const showInline = edit1 && !isFalsy(edit1.showInList) && !isTruthy(item.multiSelect);
        if (showInline) {
          // Find Text_1 LabelItem for floating-hint label (matches Android Screen 90 pattern)
          const text1Label = (renderModel.uiItems || []).find(it =>
            it.type === 'LabelItem' && it.code && it.code.toLowerCase() === 'text_1'
          );
          const hintText = text1Label && text1Label.text ? text1Label.text : 'Text_1';

          // Posunout chevron + inline input vedle sebe (chevron napravo od inputu)
          card.classList.add('has-inline-input');

          const inlineCell = document.createElement('div');
          inlineCell.className = 'ui-listview-card-inline-input';
          const labelEl = document.createElement('div');
          labelEl.className = 'ui-listview-card-inline-input-label';
          labelEl.textContent = hintText;
          const inputEl = document.createElement('input');
          inputEl.type = 'text';
          inputEl.disabled = true;
          inputEl.placeholder = '—';
          inputEl.className = 'ui-listview-card-inline-input-field';
          inlineCell.appendChild(labelEl);
          inlineCell.appendChild(inputEl);
          card.appendChild(inlineCell);
        }
      }
      el.appendChild(card);
    }
    if (isMultiSelect) refreshMultiSelectUI();
    // DynamicColumnsItem chips
    if (dynamicCols.length > 0) {
      const chipsEl = document.createElement('div');
      chipsEl.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;padding:4px 8px;background:#faf5ff;border-top:1px solid #e9d8fd;';
      for (const dc of dynamicCols) {
        const chip = document.createElement('span');
        chip.className = 'dyn-col-chip';
        chip.textContent = `⚙ ${dc.fnName}(${(dc.args||[]).map(a => a===null?'NULL':(typeof a==='object'?a._raw:a)).join(', ')})`;
        chip.onclick = e => { e.stopPropagation(); selectDynCol(item.code, item.columns.indexOf(dc)); };
        chipsEl.appendChild(chip);
      }
      el.appendChild(chipsEl);
    }
    return el;
  }
  return null;
}

// Vytvoří klikatelný wrapper pro MenuItem preview (button area i core_menu)
function buildMenuItemPreview(mi, extraStyle) {
  const wrap = document.createElement('div');
  wrap.className = 'mi-preview' + (APP.selectedMenuCode === mi.code ? ' selected' : '');
  wrap.dataset.micode = mi.code;

  const badge = document.createElement('div');
  badge.className = 'item-type-badge';
  const badgeLeft = document.createElement('span');
  badgeLeft.innerHTML = `MenuItem &middot; <b>${escHtml(mi.code)}</b>`;
  badge.appendChild(badgeLeft);
  const del = document.createElement('span');
  del.className = 'item-delete';
  del.textContent = '\uD83D\uDDD1';
  del.title = 'Smazat';
  del.onclick = (e) => {
      e.stopPropagation();
      pushUndo();
      const idx = APP.model.menu.menuItems.indexOf(mi);
      if (idx >= 0) APP.model.menu.menuItems.splice(idx, 1);
      renderCanvas(APP.model);
  };
  badge.appendChild(del);
  wrap.appendChild(badge);

  const isOk = /ok/i.test(mi.code);
  const bg = isOk ? ANDROID.btnOk : ANDROID.btnEsc;
  const op = (mi.enabled === false || mi.enabled === '0') ? 'opacity:0.45;' : '';
  const btn = document.createElement('button');
  btn.className = 'btn-screen';
  // extraStyle may override bg/color (used for RightMenuButtonCode — white + orange border)
  btn.style.cssText = `background:${bg};color:#fff;${op}`;
  if (extraStyle) btn.style.cssText += extraStyle;
  btn.textContent = mi.text || mi.code;
  wrap.appendChild(btn);

  wrap.onclick = () => selectMenuItem(mi.code);
  return wrap;
}

// Vyplní button area: UIElement ButtonItems jako klikatelné canvas-item prvky + MenuItem tlačítka
function fillButtonArea(btnArea, uiButtons, menuItems, rightMenuButtonCode) {
  // UIElement ButtonItems — každé jako canvas-item (klikatelné, editovatelné)
  if (uiButtons && uiButtons.length > 0) {
    const row = document.createElement('div');
    row.className = 'btn-area-uiitems';
    for (const btn of uiButtons) {
      row.appendChild(buildCanvasItem(btn));
    }
    btnArea.appendChild(row);
  }

  // MenuItem tlačítka — první + RightMenuButtonCode jako klikatelný preview
  if (menuItems && menuItems.length > 0) {
    const visible = menuItems.filter(m => !m.isSeparator);
    if (visible.length > 0) {
      const firstBtn = visible[0];
      const rightBtn = rightMenuButtonCode
        ? visible.find(m => m.code === rightMenuButtonCode && m !== firstBtn)
        : null;
      const row = document.createElement('div');
      row.className = 'btn-area-row';
      row.style.alignItems = 'flex-end';
      row.appendChild(buildMenuItemPreview(firstBtn));
      if (rightBtn) {
        row.appendChild(buildMenuItemPreview(rightBtn, 'background:#fff;color:#F38F24;border:2px solid #F38F24;'));
      }
      btnArea.appendChild(row);
    }
  } else if (!uiButtons || uiButtons.length === 0) {
    btnArea.innerHTML = '<div class="btn-area-row"><button class="btn-screen btn-screen-esc">ESC</button></div>';
  }
}

// Sestaví DOM element pro core_menu overlay
function buildCoreMenuOverlay(menuItems, rightMenuButtonCode) {
  const visible = (menuItems || []).filter(m => !m.isSeparator);
  const firstBtn = visible[0] || null;
  const rightBtn = rightMenuButtonCode
    ? visible.find(m => m.code === rightMenuButtonCode && m !== firstBtn)
    : null;
  const hamburgerItems = (menuItems || []).filter(m => m !== firstBtn && m !== rightBtn);

  // Hamburger ikona v ActionBaru je viditelná jen pokud jsou nějaké položky v core_menu
  const hamburgerEl = document.getElementById('ab-hamburger');
  if (hamburgerEl) hamburgerEl.style.display = hamburgerItems.some(m => !m.isSeparator) ? '' : 'none';

  function mkEl(tag, cls, html) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html) el.innerHTML = html;
    return el;
  }
  function divider() { return mkEl('div', 'cm-divider'); }
  function footerRow(icon, label) {
    const row = mkEl('div', 'cm-footer-row');
    row.appendChild(mkEl('div', 'cm-footer-icon', icon));
    row.appendChild(mkEl('div', 'cm-footer-label', label));
    return row;
  }

  const overlay = document.createElement('div');
  overlay.id = 'core-menu-overlay';

  // Header
  const header = mkEl('div', 'cm-header');
  header.appendChild(mkEl('div', 'cm-user-icon', '<svg width="38" height="38" viewBox="0 0 32 33" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="33" rx="6" fill="#D1DBDC" fill-opacity="0.5"/><circle cx="16" cy="13" r="5.5" fill="#F3CAAB"/><path d="M3.65 31.17C4.41 25.91 9.65 21.83 16 21.83C22.35 21.83 27.59 25.91 28.35 31.17" stroke="#F6992C" stroke-width="2" fill="none"/></svg>'));
  header.appendChild(mkEl('div', 'cm-username', 'Uživatel'));
  const closeBtn = mkEl('div', 'cm-close', '&#10005;');
  closeBtn.title = 'Zavřít';
  closeBtn.onclick = toggleCoreMenu;
  header.appendChild(closeBtn);
  overlay.appendChild(header);

  // Scroll area s MenuItem tlačítky
  const scroll = mkEl('div', 'cm-scroll');
  const burgerVisible = hamburgerItems.filter(m => !m.isSeparator);
  if (burgerVisible.length === 0) {
    scroll.appendChild(mkEl('div', null, '<div style="padding:12px;font-size:11px;color:#aaa;text-align:center;">Žádné položky menu</div>'));
  } else {
    for (const mi of burgerVisible) {
      const wrap = mkEl('div', 'mi-preview' + (APP.selectedMenuCode === mi.code ? ' selected' : ''));
      wrap.dataset.micode = mi.code;
      wrap.style.marginBottom = '4px';
      const badge = mkEl('div', 'item-type-badge');
      badge.innerHTML = `<span>MenuItem &middot; <b>${escHtml(mi.code)}</b></span>`;
      wrap.appendChild(badge);
      const btn = mkEl('button', 'cm-menu-btn' + ((mi.enabled === false || mi.enabled === '0') ? ' cm-disabled' : ''));
      btn.style.margin = '0';
      btn.textContent = mi.text || mi.code;
      wrap.appendChild(btn);
      wrap.onclick = () => selectMenuItem(mi.code);
      scroll.appendChild(wrap);
    }
  }
  overlay.appendChild(scroll);

  // Footer
  overlay.appendChild(divider());
  overlay.appendChild(footerRow('&#9432;', 'O aplikaci'));
  overlay.appendChild(divider());
  overlay.appendChild(footerRow('&#9881;', 'Nastavení'));
  overlay.appendChild(divider());
  overlay.appendChild(footerRow('&#128027;', 'Nahlásit chybu'));
  overlay.appendChild(divider());

  return overlay;
}

function toggleCoreMenu() {
  const overlay = document.getElementById('core-menu-overlay');
  if (overlay) overlay.classList.toggle('open');
}

function initSortable(containerEl) {
  if (typeof Sortable === 'undefined' || APP._simMode) return;
  Sortable.create(containerEl, {
    animation: 150,
    handle: '.item-handle',
    ghostClass: 'sortable-ghost',
    onEnd() {
      pushUndo();
      const codes = [...containerEl.querySelectorAll('.canvas-item')].map(el => el.dataset.code);
      APP.model.uiItems.sort((a, b) => codes.indexOf(a.code) - codes.indexOf(b.code));
      // Post-mutace snapshot: Sortable přeskupil DOM, ale nezavolá renderCanvas,
      // takže nový sort by jinak v undo historii skončil až s následující akcí
      // (debounce přes _scheduleSnapshot je tu jediný způsob, jak post-state zachytit).
      _scheduleSnapshot();
    }
  });
}

// ===== listDetail layout helpers =====

// Sdílené tělo layoutu 'listDetail' (dual-pane): pill toggle + list/detail kontejnery + mode logika.
// Volá ho jak portrait větev (`renderCanvas`), tak landscape (`renderLandscapeLeft`) — 1:1 extrakce,
// žádná duplikace.
function renderListDetailBody(container, model, inputItems) {
  // Pill toggle bar (functional — wired below)
  const toggleBar = document.createElement('div');
  toggleBar.id = 'pda-pill-toggle';
  const segList = document.createElement('div');
  segList.id = 'pda-pill-seg-list';
  segList.className = 'pda-pill-toggle-segment pda-pill-toggle-active';
  segList.textContent = 'Seznam';
  const segDetail = document.createElement('div');
  segDetail.id = 'pda-pill-seg-detail';
  segDetail.className = 'pda-pill-toggle-segment';
  segDetail.textContent = 'Detail';
  toggleBar.appendChild(segList);
  toggleBar.appendChild(segDetail);
  container.appendChild(toggleBar);

  // Detail-only slot item codes (case-insensitive)
  const DETAIL_SLOT_CODES = new Set(['edit_text_1', 'combo_1', 'text_1', 'edit_text_2', 'combo_2', 'text_2']);
  const isDetailSlot = (item) => item.code && DETAIL_SLOT_CODES.has(item.code.toLowerCase());
  const listModeItems = inputItems.filter(i => !isDetailSlot(i));
  const detailSlotItems = inputItems.filter(isDetailSlot);

  // List container
  const listContainer = document.createElement('div');
  listContainer.id = 'pda-listdetail-list';
  if (listModeItems.length > 0) {
    const area = document.createElement('div');
    area.id = 'pda-input-area';
    area.style.borderTop = '1px solid #e0e0e0';
    renderInputItems(listModeItems, area);
    listContainer.appendChild(area);
    initSortable(area);
  }
  container.appendChild(listContainer);

  // Detail container (hidden by default)
  const detailContainer = buildListDetailDetailContainer(model, detailSlotItems);
  detailContainer.id = 'pda-listdetail-detail';
  detailContainer.style.display = 'none';
  container.appendChild(detailContainer);

  // Aktivní režim: pokud uživatel přepnul toggle v této session (`APP._listDetailMode`), respektuj ho;
  // jinak fallback na `ListView.InitialMode` (LIST/null = list, DETAIL = detail, AUTO = list — editor má syntetické řádky).
  const listView = (model.uiItems || []).find(i => i.type === 'ListViewItem');
  const initialMode = listView && listView.initialMode ? String(listView.initialMode).toUpperCase() : 'LIST';
  const activeMode = APP._listDetailMode || (initialMode === 'DETAIL' ? 'detail' : 'list');
  if (activeMode === 'detail') {
    listContainer.style.display = 'none';
    detailContainer.style.display = '';
    segList.classList.remove('pda-pill-toggle-active');
    segDetail.classList.add('pda-pill-toggle-active');
  }

  // Wire toggle click handlers
  segList.onclick = () => setListDetailMode('list');
  segDetail.onclick = () => setListDetailMode('detail');
}

function setListDetailMode(mode) {
  const list   = document.getElementById('pda-listdetail-list');
  const detail = document.getElementById('pda-listdetail-detail');
  const segL   = document.getElementById('pda-pill-seg-list');
  const segD   = document.getElementById('pda-pill-seg-detail');
  if (!list || !detail || !segL || !segD) return;
  const isDetail = mode === 'detail';
  list.style.display   = isDetail ? 'none' : '';
  detail.style.display = isDetail ? '' : 'none';
  segL.classList.toggle('pda-pill-toggle-active', !isDetail);
  segD.classList.toggle('pda-pill-toggle-active', isDetail);
  // Zapamatuj si režim — aby ho `renderCanvas` zachoval při re-renderu po editaci v property panelu.
  APP._listDetailMode = isDetail ? 'detail' : 'list';
}

function buildListDetailDetailContainer(model, detailSlotItems) {
  const wrap = document.createElement('div');
  wrap.className = 'pda-listdetail-detail-wrap';

  // Find ListView from uiItems for column metadata
  const listView = (model.uiItems || []).find(i => i.type === 'ListViewItem');

  // Počet ukázkových záznamů (stejná autorita jako list karty: sampleRowCount, default 5).
  const total = listView ? _sampleRowCount(listView, 5) : 5;

  // Aktuální záznam v detailu — přežívá re-render (jako _listDetailMode), resetuje se při
  // přepnutí obrazovky (editor: switchScreen; simulace: _simRender). Clamp do platného rozsahu.
  let recordIdx = (typeof APP._listDetailRecordIdx === 'number') ? APP._listDetailRecordIdx : 0;
  if (recordIdx < 0 || recordIdx >= total) recordIdx = 0;

  // Drž nav strip a tabulku v holderech, ať je lze překreslit při ◀/▶ bez re-renderu celé obrazovky.
  const navHolder = document.createElement('div');
  const tableHolder = document.createElement('div');

  function renderRecord() {
    APP._listDetailRecordIdx = recordIdx;
    navHolder.innerHTML = '';
    navHolder.appendChild(buildDetailNavStrip(listView, recordIdx, total, (newIdx) => {
      if (newIdx < 0 || newIdx >= total) return;
      recordIdx = newIdx;
      renderRecord();
    }));
    tableHolder.innerHTML = '';
    tableHolder.appendChild(buildDetailTable(listView, recordIdx));
  }
  renderRecord();

  wrap.appendChild(navHolder);
  wrap.appendChild(tableHolder);

  // Paired inputs (Text_1 + Edit_text_1/combo_1, Text_2 + Edit_text_2/combo_2)
  // Use renderInputItems for consistency with list mode pairing logic
  if (detailSlotItems.length > 0) {
    const slotArea = document.createElement('div');
    slotArea.className = 'pda-listdetail-detail-slots';
    renderInputItems(detailSlotItems, slotArea);
    wrap.appendChild(slotArea);
  }

  return wrap;
}

// Non-dynamic sloupce ListView v původním pořadí — sdílený základ pro detail kód i generický fallback.
function _detailAllCols(listView) {
  return (listView && listView.columns)
    ? listView.columns.filter(c => c.type !== 'DynamicColumnsItem')
    : [];
}

const _DETAIL_SAMPLE_VALS = ['00000001', 'Ukázková hodnota', '12345', 'ABC-123', 'Text...', '99', 'ks', 'Poznámka'];

function buildDetailNavStrip(listView, recordIdx, total, onNav) {
  const nav = document.createElement('div');
  nav.className = 'pda-listdetail-nav';

  const prev = document.createElement('div');
  prev.className = 'pda-listdetail-nav-arrow' + (recordIdx <= 0 ? ' disabled' : '');
  prev.textContent = '◀';
  prev.title = recordIdx <= 0 ? 'První záznam' : 'Předchozí záznam';
  if (recordIdx > 0 && typeof onNav === 'function') {
    prev.style.cursor = 'pointer';
    prev.onclick = (e) => { e.stopPropagation(); onNav(recordIdx - 1); };
  }
  nav.appendChild(prev);

  const label = document.createElement('div');
  label.className = 'pda-listdetail-nav-label';
  // Tučný kód = hodnota prvního (ne-dynamického) sloupce pro aktuální záznam + počítadlo N / total.
  const allCols = _detailAllCols(listView);
  const firstCol = allCols[0];
  const codeGeneric = _DETAIL_SAMPLE_VALS[(recordIdx * (allCols.length || 1)) % _DETAIL_SAMPLE_VALS.length];
  const code = firstCol ? _sampleCellValue(listView, recordIdx, firstCol.code, codeGeneric) : String(recordIdx + 1);
  label.innerHTML = `<b>${escHtml(code)}</b><span class="pda-listdetail-nav-counter">&nbsp;·&nbsp;${recordIdx + 1} / ${total}</span>`;
  nav.appendChild(label);

  const next = document.createElement('div');
  next.className = 'pda-listdetail-nav-arrow' + (recordIdx >= total - 1 ? ' disabled' : '');
  next.textContent = '▶';
  next.title = recordIdx >= total - 1 ? 'Poslední záznam' : 'Další záznam';
  if (recordIdx < total - 1 && typeof onNav === 'function') {
    next.style.cursor = 'pointer';
    next.onclick = (e) => { e.stopPropagation(); onNav(recordIdx + 1); };
  }
  nav.appendChild(next);

  return nav;
}

function buildDetailTable(listView, recordIdx) {
  recordIdx = (typeof recordIdx === 'number' && recordIdx >= 0) ? recordIdx : 0;
  const table = document.createElement('div');
  table.className = 'pda-listdetail-table';

  const allCols = _detailAllCols(listView);
  const cols = allCols.filter(c => c.showInDetail !== false && c.showInDetail !== '0' && c.showInDetail !== 'false');
  if (cols.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'pda-listdetail-table-empty';
    empty.textContent = '(žádné sloupce v ListView)';
    table.appendChild(empty);
    return table;
  }

  cols.forEach((col, idx) => {
    const row = document.createElement('div');
    row.className = 'pda-listdetail-table-row';

    const key = document.createElement('span');
    key.className = 'pda-listdetail-table-key';
    key.textContent = (col.text || col.code || `Sloupec ${idx + 1}`) + ':';
    row.appendChild(key);

    const val = document.createElement('span');
    val.className = 'pda-listdetail-table-val';
    // Vlastní ukázková data (sampleRows) mají přednost; generický fallback je konzistentní s list kartami
    // (index sloupce v allCols × počet sloupců → stejná buňka jako v seznamu).
    const colIdxInAll = allCols.indexOf(col);
    const generic = _DETAIL_SAMPLE_VALS[(recordIdx * (allCols.length || 1) + (colIdxInAll < 0 ? idx : colIdxInAll)) % _DETAIL_SAMPLE_VALS.length];
    val.textContent = _sampleCellValue(listView, recordIdx, col.code, generic);
    row.appendChild(val);

    table.appendChild(row);
  });

  return table;
}

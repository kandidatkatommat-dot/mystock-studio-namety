// ===== HTML_BUILDER =====

// Color name → hex (matches YB7_FN_VIEW_FORMAT_TEXT.sql)
const BUILDER_COLORS = {
  GRAY: '#000000cb', YELLOW: '#FDD734', BLUE: '#0D7DE5',
  GREEN: '#1AB092', RED: '#E14848'
};

// Obrázek v builderu drží jen AUTOSTORE klíč; z něj se odvozují dvě cesty:
//  - náhled (iframe v prohlížeči) → lokální images/… cesta
//  - zařízení (serializace)       → file:///android_asset/… cesta
function _autostoreImageFilename(key) {
  const p = (typeof AUTOSTORE_IMAGES !== 'undefined' && AUTOSTORE_IMAGES[key]) || '';
  return p ? p.split('/').pop() : '';
}
function _builderImagePreviewSrc(key) {
  return (typeof AUTOSTORE_IMAGES !== 'undefined' && AUTOSTORE_IMAGES[key]) || '';
}
function _builderImageAssetSrc(key) {
  const file = _autostoreImageFilename(key);
  return file ? (ANDROID_ASSET_IMG_BASE + file) : '';
}
// Zpětné mapování: z src (lokální i android_asset) → AUTOSTORE klíč přes shodné filename.
function _autostoreKeyFromSrc(src) {
  if (!src) return null;
  const file = String(src).split('/').pop().split('?')[0].toLowerCase();
  for (const k in AUTOSTORE_IMAGES) {
    if (AUTOSTORE_IMAGES[k].split('/').pop().toLowerCase() === file) return k;
  }
  return null;
}
// Šířka (%) z inline stylu <img style="width:NN%">, default 60.
function _imgWidthFromStyle(img) {
  const m = (img.getAttribute('style') || '').match(/width\s*:\s*(\d+)\s*%/i);
  return m ? parseInt(m[1], 10) : 60;
}

function serializeBuilderSQL(blocks) {
  if (!blocks || blocks.length === 0) return '';
  const parts = ["dbo.yb7_fn_format_text('{0}','L08_BLACK')"];
  for (const b of blocks) {
    if (b.type === 'heading') {
      const style = b.level + (b.color ? '_' + b.color : '');
      parts.push(`dbo.yb7_fn_view_format_text(${sqlVal(b.text)}, ${sqlVal(style)})`);
    } else if (b.type === 'table2') {
      const rows = (b.rows || []).map(r =>
        `dbo.yb7_fn_format_text_tab_row(dbo.yb7_fn_view_format_text(${sqlVal(r.label)},'LAB2'), dbo.yb7_fn_view_format_text(${sqlVal(r.value)},'VAL2'))`
      ).join('\n  + ');
      if (rows) parts.push(`dbo.yb7_fn_format_text_blok('TAB',\n  ${rows}\n)`);
    } else if (b.type === 'error') {
      parts.push(`dbo.yb7_fn_format_text_err(${sqlVal(b.text)}, '13')`);
    } else if (b.type === 'success') {
      parts.push(`dbo.yb7_fn_format_text_success(${sqlVal(b.text)}, '13')`);
    } else if (b.type === 'html') {
      if (b.content && b.content.trim()) parts.push(sqlVal(b.content));
    } else if (b.type === 'image') {
      if (b.image) {
        const src = _builderImageAssetSrc(b.image);
        const align = b.align || 'center';
        const width = b.width || 60;
        const imgHtml = `<div style="text-align:${align};"><img src="${src}" style="width:${width}%;max-width:100%;"></div>`;
        parts.push(sqlVal(imgHtml));
      }
    }
  }
  return parts.join('\n+ ');
}

function parseBuilderSQL(sql) {
  if (!sql || !sql.trim()) return [];
  // Normalize whitespace
  const s = sql.replace(/\s+/g, ' ').trim();
  const blocks = [];

  function extractSqlStr(str) {
    const m = str.match(/^'((?:[^']|'')*)'$/);
    return m ? m[1].replace(/''/g, "'") : str;
  }

  function topLevelSplit(str) {
    const parts = [];
    let depth = 0, current = '', inStr = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "'" && !inStr) { inStr = true; current += ch; continue; }
      if (ch === "'" && inStr) {
        if (str[i+1] === "'") { current += "''"; i++; continue; }
        inStr = false; current += ch; continue;
      }
      if (inStr) { current += ch; continue; }
      if (ch === '(') { depth++; current += ch; continue; }
      if (ch === ')') { depth--; current += ch; continue; }
      if (depth === 0 && str.slice(i, i+2) === '+ ') { parts.push(current.trim()); current = ''; i += 1; continue; }
      current += ch;
    }
    if (current.trim()) parts.push(current.trim());
    return parts;
  }

  function topLevelCommaSplit(str) {
    const parts = [];
    let depth = 0, current = '', inStr = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "'" && !inStr) { inStr = true; current += ch; continue; }
      if (ch === "'" && inStr) {
        if (str[i+1] === "'") { current += "''"; i++; continue; }
        inStr = false; current += ch; continue;
      }
      if (inStr) { current += ch; continue; }
      if (ch === '(') { depth++; current += ch; continue; }
      if (ch === ')') { depth--; current += ch; continue; }
      if (depth === 0 && ch === ',') { parts.push(current.trim()); current = ''; continue; }
      current += ch;
    }
    if (current.trim()) parts.push(current.trim());
    return parts;
  }

  const tokens = topLevelSplit(s);
  for (const token of tokens) {
    const t = token.replace(/^dbo\./i, '').trim();

    // Skip init line
    if (/^yb7_fn_format_text\s*\(\s*'\{0\}'/i.test(t)) continue;

    // Heading: yb7_fn_view_format_text(text, style)
    const headingM = t.match(/^yb7_fn_view_format_text\s*\(\s*('(?:[^']|'')*')\s*,\s*('(?:[^']|'')*')\s*\)/i);
    if (headingM) {
      const text = extractSqlStr(headingM[1]);
      const styleRaw = extractSqlStr(headingM[2]).toUpperCase();
      const parts = styleRaw.split('_');
      const level = parts[0];
      const color = parts[1] || null;
      if (['H1','H2','H3','H4'].includes(level)) {
        blocks.push({ type: 'heading', level, text, color });
        continue;
      }
    }

    // Table: yb7_fn_format_text_blok('TAB', ...)
    const tableM = t.match(/^yb7_fn_format_text_blok\s*\(\s*'TAB'\s*,([\s\S]*)\)$/i);
    if (tableM) {
      const inner = tableM[1].trim();
      const rowParts = topLevelSplit(inner);
      const rows = [];
      for (const rp of rowParts) {
        const rt = rp.replace(/^dbo\./i, '').trim();
        const rowM = rt.match(/^yb7_fn_format_text_tab_row\s*\(([\s\S]*)\)$/i);
        if (rowM) {
          const innerRow = rowM[1].trim();
          const cols = topLevelCommaSplit(innerRow);
          function extractText(col) {
            const c = col.replace(/^dbo\./i, '').trim();
            const vm = c.match(/^yb7_fn_view_format_text\s*\(\s*('(?:[^']|'')*')\s*,/i);
            if (vm) return extractSqlStr(vm[1]);
            return extractSqlStr(c);
          }
          rows.push({ label: cols[0] ? extractText(cols[0]) : '', value: cols[1] ? extractText(cols[1]) : '' });
        }
      }
      blocks.push({ type: 'table2', rows });
      continue;
    }

    // Error
    const errM = t.match(/^yb7_fn_format_text_err\s*\(\s*('(?:[^']|'')*')\s*,/i);
    if (errM) { blocks.push({ type: 'error', text: extractSqlStr(errM[1]) }); continue; }

    // Success
    const sucM = t.match(/^yb7_fn_format_text_success\s*\(\s*('(?:[^']|'')*')\s*,/i);
    if (sucM) { blocks.push({ type: 'success', text: extractSqlStr(sucM[1]) }); continue; }

    // Fallback: html block
    const strM = token.match(/^'((?:[^']|'')*)'$/);
    if (strM) {
      const content = strM[1].replace(/''/g, "'");
      if (content.trim()) {
        const sub = parseBuilderHTML(content);
        if (sub.length === 1 && sub[0].type === 'image') {
          blocks.push(sub[0]);
        } else {
          blocks.push({ type: 'html', content });
        }
      }
    } else if (token.trim()) {
      blocks.push({ type: 'html', content: token.trim() });
    }
  }
  return blocks;
}

function _reverseColor(raw) {
  if (!raw) return null;
  const c = raw.trim().toLowerCase();
  if (c === 'black' || c === '') return null;
  if (c === '#000000cb') return 'GRAY';
  if (c === '#fdd734') return 'YELLOW';
  if (c === '#0d7de5') return 'BLUE';
  if (c === '#1ab092') return 'GREEN';
  if (c === '#e14848') return 'RED';
  return null;
}

function parseBuilderHTML(html) {
  if (!html || !html.trim()) return [];
  // Strip leading {0} placeholder (server init token)
  const cleaned = html.replace(/^\{0\}/, '').trim();
  if (!cleaned) return [];

  const doc = new DOMParser().parseFromString('<div>' + cleaned + '</div>', 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return [];

  const blocks = [];
  let pendingTableRows = [];

  function flushTable() {
    if (pendingTableRows.length > 0) {
      blocks.push({ type: 'table2', rows: pendingTableRows });
      pendingTableRows = [];
    }
  }

  function extractText(el) {
    return (el.textContent || '').replace(/^\s+|\s+$/g, '');
  }

  function detectHeadingLevel(el) {
    const cls = el.className || '';
    if (cls.includes('vmch1')) return 'H1';
    if (cls.includes('vmch2')) return 'H2';
    if (cls.includes('vmch3')) return 'H3';
    if (cls.includes('vmch4')) return 'H4';
    return null;
  }

  function extractColorFromStyle(el) {
    // Read inline style color property
    const style = el.getAttribute('style') || '';
    const m = style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
    return m ? _reverseColor(m[1]) : null;
  }

  function extractBgColor(el) {
    const style = el.getAttribute('style') || '';
    const m = style.match(/background-color\s*:\s*([^;]+)/i);
    return m ? m[1].trim().toLowerCase() : null;
  }

  function collectTableRows(container) {
    // Find all vmclabel + vmcvalue pairs inside a container (flex divs or inline spans)
    const rows = [];
    const labels = container.querySelectorAll('.vmclabel');
    for (const lbl of labels) {
      // Find sibling or nearby vmcvalue
      let valEl = null;
      // Case 1: flex row — vmclabel and vmcvalue are in sibling divs inside a flex wrapper
      const flexParent = lbl.closest('div[style*="display"]');
      if (flexParent) {
        valEl = flexParent.querySelector('.vmcvalue');
      }
      // Case 2: inline — next sibling span
      if (!valEl) {
        let sib = lbl.parentElement === container ? lbl.nextElementSibling : lbl.parentElement?.nextElementSibling;
        while (sib) {
          if (sib.classList && sib.classList.contains('vmcvalue')) { valEl = sib; break; }
          const inner = sib.querySelector && sib.querySelector('.vmcvalue');
          if (inner) { valEl = inner; break; }
          sib = sib.nextElementSibling;
        }
      }
      rows.push({
        label: extractText(lbl),
        value: valEl ? extractText(valEl) : ''
      });
    }
    return rows;
  }

  const children = Array.from(root.childNodes);
  for (let i = 0; i < children.length; i++) {
    const node = children[i];

    // Skip text nodes that are just whitespace or {N} placeholders
    if (node.nodeType === 3) {
      const t = node.textContent.replace(/\{\d+\}/g, '').trim();
      if (!t) continue;
      flushTable();
      blocks.push({ type: 'html', content: node.textContent });
      continue;
    }

    // Skip <br> separators
    if (node.nodeType === 1 && node.tagName === 'BR') continue;

    if (node.nodeType !== 1) continue;
    const el = node;

    // Heading: <span class="vmch1|2|3|4">
    const level = detectHeadingLevel(el);
    if (level && el.tagName === 'SPAN') {
      flushTable();
      const color = extractColorFromStyle(el);
      const text = extractText(el);
      blocks.push({ type: 'heading', level, text, color });
      continue;
    }

    // Image: root-level <img>
    if (el.tagName === 'IMG') {
      const key = _autostoreKeyFromSrc(el.getAttribute('src'));
      if (key) {
        flushTable();
        blocks.push({ type:'image', image:key, width:_imgWidthFromStyle(el), align:'center' });
        continue;
      }
    }

    // Inline vmclabel span — collect into table rows
    if (el.tagName === 'SPAN' && el.classList.contains('vmclabel')) {
      // Look ahead for vmcvalue, skipping whitespace text nodes
      let valueText = '';
      let nextIdx = i + 1;
      while (nextIdx < children.length && children[nextIdx].nodeType === 3 && !children[nextIdx].textContent.trim()) {
        nextIdx++;
      }
      const next = children[nextIdx];
      if (next && next.nodeType === 1 && next.classList && next.classList.contains('vmcvalue')) {
        valueText = extractText(next);
        i = nextIdx; // skip value node (and any whitespace nodes in between)
      }
      pendingTableRows.push({ label: extractText(el), value: valueText });
      continue;
    }
    // Skip standalone vmcvalue (already consumed above)
    if (el.tagName === 'SPAN' && el.classList.contains('vmcvalue')) continue;

    // DIV elements
    if (el.tagName === 'DIV') {
      const bg = extractBgColor(el);
      // Image wrapper: <div style="text-align:…"> s jediným <img>
      if (el.children.length === 1 && el.children[0].tagName === 'IMG') {
        const imgKey = _autostoreKeyFromSrc(el.children[0].getAttribute('src'));
        if (imgKey) {
          flushTable();
          const am = (el.getAttribute('style') || '').match(/text-align\s*:\s*(left|center|right)/i);
          blocks.push({ type:'image', image:imgKey, width:_imgWidthFromStyle(el.children[0]), align: am ? am[1].toLowerCase() : 'center' });
          continue;
        }
      }
      // Error block
      if (bg === '#ff5050') {
        flushTable();
        blocks.push({ type: 'error', text: extractText(el) });
        continue;
      }
      // Success block
      if (bg === '#1ab092') {
        flushTable();
        blocks.push({ type: 'success', text: extractText(el) });
        continue;
      }
      // Table: div containing vmclabel/vmcvalue
      if (el.querySelector('.vmclabel')) {
        flushTable();
        const rows = collectTableRows(el);
        if (rows.length > 0) {
          blocks.push({ type: 'table2', rows });
          continue;
        }
      }
    }

    // Fallback: unrecognized element → html block
    flushTable();
    blocks.push({ type: 'html', content: el.outerHTML });
  }

  flushTable();

  // Post-process: merge adjacent html blocks
  const merged = [];
  for (const b of blocks) {
    if (b.type === 'html' && merged.length > 0 && merged[merged.length - 1].type === 'html') {
      merged[merged.length - 1].content += b.content;
    } else {
      merged.push(b);
    }
  }

  return merged;
}

function _builderColor(name) {
  if (!name) return 'black';
  return BUILDER_COLORS[name.toUpperCase()] || name.toLowerCase();
}

function _builderPreviewHtml(blocks) {
  let html = '';
  for (const b of blocks) {
    if (b.type === 'heading') {
      const color = _builderColor(b.color);
      const text = b.text || '';
      const sizes = { H1: '22', H2: '19', H3: '15', H4: '13' };
      const cls   = { H1: 'vmch1', H2: 'vmch2', H3: 'vmch3', H4: 'vmch4' };
      const sz = sizes[b.level] || '19';
      const cl = cls[b.level] || 'vmch2';
      const bold = b.level !== 'H4';
      const inner = bold ? `<b>${text}</b>` : text;
      html += `<span class="font${sz} ${cl}" style="font-size:${sz}pt;text-align:center;margin-left:10px;margin-right:10px;display:block;color:${color}">${inner}</span>`;
    } else if (b.type === 'table2') {
      const rows = (b.rows || []).map(r => {
        const labelHtml = `<span class="font13 vmclabel" style="font-size:13pt;color:#000000cb">${r.label || ''}</span>`;
        const valueHtml = `<span class="font13 vmcvalue" style="font-size:13pt;color:black"><b>${r.value || ''}</b></span>`;
        return `<div style="display:flex;flex-wrap:wrap;"><div style="flex:0 0 40%;">${labelHtml}</div><div style="flex:1 1 50%;">${valueHtml}</div></div>`;
      }).join('');
      html += `<div style="margin-left:10px;text-align:left;">${rows}</div>`;
    } else if (b.type === 'error') {
      html += `<div class="font13 min-gap" style="color:white;font-size:13pt;background-color:#ff5050;width:100%;padding:10px;box-sizing:border-box;text-align:center;margin-bottom:0.2em;"><b>${b.text || ''}</b></div>`;
    } else if (b.type === 'success') {
      html += `<div class="font13 min-gap" style="color:white;font-size:13pt;background-color:#1AB092;width:100%;padding:10px;box-sizing:border-box;text-align:center;margin-bottom:0.2em;"><b>${b.text || ''}</b></div>`;
    } else if (b.type === 'html') {
      html += b.content || '';
    } else if (b.type === 'image') {
      if (b.image) {
        const src = _builderImagePreviewSrc(b.image);
        const align = b.align || 'center';
        const width = b.width || 60;
        html += `<div style="text-align:${align};"><img src="${src}" style="width:${width}%;max-width:100%;"></div>`;
      }
    }
  }
  return html;
}

function renderBuilderPreview() {
  const body = document.getElementById('builder-preview-body');
  if (!body) return;
  body.innerHTML = _builderPreviewHtml(APP.builderBlocks);
}

function _builderBlockLabel(b) {
  if (b.type === 'heading') return `📌 Nadpis ${b.level}${b.color ? ' (' + b.color + ')' : ''}`;
  if (b.type === 'table2') return `📋 Tabulka (${(b.rows || []).length} řádků)`;
  if (b.type === 'error') return '🔴 Chyba';
  if (b.type === 'success') return '🟢 OK';
  if (b.type === 'html') return '📄 Volný HTML';
  if (b.type === 'image') return '🖼 Obrázek';
  return b.type;
}

function _builderBlockPreview(b) {
  if (b.type === 'heading') return b.text || '(prázdný nadpis)';
  if (b.type === 'table2') return (b.rows || []).map(r => r.label).filter(Boolean).join(' | ') || '(prázdná tabulka)';
  if (b.type === 'error') return b.text || '(prázdná zpráva)';
  if (b.type === 'success') return b.text || '(prázdná zpráva)';
  if (b.type === 'html') return (b.content || '').slice(0, 60) || '(prázdné HTML)';
  if (b.type === 'image') return b.image
    ? ((typeof AUTOSTORE_IMAGE_LABELS !== 'undefined' && AUTOSTORE_IMAGE_LABELS[b.image]) || b.image)
    : '(žádný obrázek)';
  return '';
}

function renderBuilderList() {
  const list = document.getElementById('builder-block-list');
  if (!list) return;
  if (APP.builderBlocks.length === 0) {
    list.innerHTML = '<div style="font-size:10px;color:#4a5568;padding:10px;text-align:center;">Klikni na tlačítko výše pro přidání bloku</div>';
  } else {
    list.innerHTML = APP.builderBlocks.map((b, i) => `
      <div class="builder-block-item${APP.builderSelectedIdx === i ? ' selected' : ''}" onclick="selectBuilderBlock(${i})">
        <span class="builder-block-handle">⠿</span>
        <div class="builder-block-info">
          <div class="builder-block-label">${_builderBlockLabel(b)}</div>
          <div class="builder-block-preview">${_builderBlockPreview(b)}</div>
        </div>
        <span class="builder-block-del" onclick="event.stopPropagation();removeBuilderBlock(${i})">✕</span>
      </div>`).join('');
  }
  if (typeof Sortable !== 'undefined') {
    Sortable.create(list, {
      handle: '.builder-block-handle', animation: 150, ghostClass: 'sortable-ghost',
      forceFallback: true, fallbackOnBody: true, fallbackTolerance: 4,
      onEnd(evt) {
        const moved = APP.builderBlocks.splice(evt.oldIndex, 1)[0];
        APP.builderBlocks.splice(evt.newIndex, 0, moved);
        if (APP.builderSelectedIdx === evt.oldIndex) APP.builderSelectedIdx = evt.newIndex;
        renderBuilderList();
        renderBuilderPreview();
        _updateBuilderSqlBar();
      }
    });
  }
}

function renderBuilderEditForm() {
  const el = document.getElementById('builder-edit-form');
  if (!el) return;
  const idx = APP.builderSelectedIdx;
  if (idx === null || !APP.builderBlocks[idx]) { el.innerHTML = ''; return; }
  const b = APP.builderBlocks[idx];

  if (b.type === 'heading') {
    const colorOpts = ['', 'RED', 'BLUE', 'GREEN', 'YELLOW', 'GRAY'].map(c =>
      `<option value="${c}"${(b.color || '') === c ? ' selected' : ''}>${c || '(výchozí)'}</option>`).join('');
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">📌 Nadpis</div>
      <div class="bef-row"><label>Úroveň</label><select onchange="onBuilderFormInput()" id="bef-level">
        ${['H1','H2','H3','H4'].map(l=>`<option${b.level===l?' selected':''}>${l}</option>`).join('')}
      </select></div>
      <div class="bef-row"><label>Text</label><input id="bef-text" value="${(b.text||'').replace(/"/g,'&quot;')}" oninput="onBuilderFormInput()"/></div>
      <div class="bef-row"><label>Barva</label><select onchange="onBuilderFormInput()" id="bef-color">${colorOpts}</select></div>
    </div>`;
  } else if (b.type === 'table2') {
    const rowsHtml = (b.rows||[]).map((r,ri)=>`
      <div class="bef-table-row">
        <input placeholder="Popis (label):" value="${(r.label||'').replace(/"/g,'&quot;')}" oninput="onBuilderFormInput()" data-ri="${ri}" data-field="label"/>
        <input placeholder="Hodnota" value="${(r.value||'').replace(/"/g,'&quot;')}" oninput="onBuilderFormInput()" data-ri="${ri}" data-field="value"/>
        <span onclick="removeBuilderTableRow(${ri})">✕</span>
      </div>`).join('');
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">📋 Tabulka — řádky</div>
      <div class="bef-table-rows" id="bef-table-rows">${rowsHtml}</div>
      <button class="bef-add-row" onclick="addBuilderTableRow()">+ Řádek</button>
    </div>`;
  } else if (b.type === 'error' || b.type === 'success') {
    const label = b.type === 'error' ? '🔴 Chyba' : '🟢 OK';
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">${label}</div>
      <div class="bef-row"><label>Text</label><input id="bef-text" value="${(b.text||'').replace(/"/g,'&quot;')}" oninput="onBuilderFormInput()"/></div>
    </div>`;
  } else if (b.type === 'html') {
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">📄 Volný HTML</div>
      <div class="bef-row"><label></label><textarea id="bef-html" oninput="onBuilderFormInput()">${b.content||''}</textarea></div>
    </div>`;
  } else if (b.type === 'image') {
    const previewSrc = b.image ? _builderImagePreviewSrc(b.image) : '';
    const label = b.image ? ((AUTOSTORE_IMAGE_LABELS && AUTOSTORE_IMAGE_LABELS[b.image]) || b.image) : '(žádný obrázek)';
    const alignOpts = [['left','Vlevo'],['center','Na střed'],['right','Vpravo']]
      .map(([v,l]) => `<option value="${v}"${(b.align||'center')===v?' selected':''}>${l}</option>`).join('');
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">🖼 Obrázek</div>
      <div class="bef-row"><label>Náhled</label><div>${previewSrc ? `<img src="${escHtml(previewSrc)}" style="max-width:80px;max-height:60px;display:block;margin-bottom:4px;">` : ''}<span style="font-size:10px;color:#a0aec0;">${escHtml(label)}</span></div></div>
      <button class="bef-add-row" onclick="pickBuilderImage()">Vybrat obrázek…</button>
      <div class="bef-row"><label>Šířka (%)</label><input id="bef-img-width" type="number" min="5" max="100" value="${b.width||60}" oninput="onBuilderFormInput()"/></div>
      <div class="bef-row"><label>Zarovnání</label><select id="bef-img-align" onchange="onBuilderFormInput()">${alignOpts}</select></div>
    </div>`;
  } else {
    el.innerHTML = '';
  }
}

function onBuilderFormInput() {
  const idx = APP.builderSelectedIdx;
  if (idx === null) return;
  const b = APP.builderBlocks[idx];
  if (b.type === 'heading') {
    b.level = document.getElementById('bef-level')?.value || b.level;
    b.text  = document.getElementById('bef-text')?.value  || '';
    b.color = document.getElementById('bef-color')?.value || null;
    if (b.color === '') b.color = null;
  } else if (b.type === 'table2') {
    document.querySelectorAll('#bef-table-rows .bef-table-row').forEach(row => {
      const ri = parseInt(row.querySelector('[data-ri]').dataset.ri, 10);
      if (!b.rows[ri]) return;
      b.rows[ri].label = row.querySelector('[data-field="label"]').value;
      b.rows[ri].value = row.querySelector('[data-field="value"]').value;
    });
  } else if (b.type === 'error' || b.type === 'success') {
    b.text = document.getElementById('bef-text')?.value || '';
  } else if (b.type === 'html') {
    b.content = document.getElementById('bef-html')?.value || '';
  } else if (b.type === 'image') {
    const w = parseInt(document.getElementById('bef-img-width')?.value, 10);
    b.width = isNaN(w) ? 60 : Math.min(100, Math.max(5, w));
    b.align = document.getElementById('bef-img-align')?.value || 'center';
  }
  // Update list item preview without full re-render
  const listItems = document.querySelectorAll('.builder-block-item');
  if (listItems[idx]) {
    listItems[idx].querySelector('.builder-block-label').textContent = _builderBlockLabel(b);
    listItems[idx].querySelector('.builder-block-preview').textContent = _builderBlockPreview(b);
  }
  renderBuilderPreview();
  _updateBuilderSqlBar();
}

function addBuilderTableRow() {
  const idx = APP.builderSelectedIdx;
  if (idx === null || APP.builderBlocks[idx]?.type !== 'table2') return;
  APP.builderBlocks[idx].rows.push({ label: '', value: '' });
  renderBuilderEditForm();
  // Zaměř nový řádek
  const rows = document.querySelectorAll('#bef-table-rows .bef-table-row');
  if (rows.length > 0) rows[rows.length - 1].querySelector('input')?.focus();
}

function removeBuilderTableRow(ri) {
  const idx = APP.builderSelectedIdx;
  if (idx === null || APP.builderBlocks[idx]?.type !== 'table2') return;
  APP.builderBlocks[idx].rows.splice(ri, 1);
  renderBuilderEditForm();
  renderBuilderPreview();
  _updateBuilderSqlBar();
}

const BUILDER_DEFAULTS = {
  heading: () => ({ type: 'heading', level: 'H2', text: 'Nadpis', color: null }),
  table2:  () => ({ type: 'table2',  rows: [{ label: 'Popis:', value: '{HODNOTA}' }] }),
  error:   () => ({ type: 'error',   text: 'Chybová zpráva' }),
  success: () => ({ type: 'success', text: 'Úspěšná operace' }),
  html:    () => ({ type: 'html',    content: '' }),
  image:   () => ({ type: 'image', image: null, width: 60, align: 'center' }),
};

function addBuilderBlock(type) {
  const block = (BUILDER_DEFAULTS[type] || BUILDER_DEFAULTS.html)();
  APP.builderBlocks.push(block);
  APP.builderSelectedIdx = APP.builderBlocks.length - 1;
  renderBuilderList();
  renderBuilderEditForm();
  renderBuilderPreview();
  _updateBuilderSqlBar();
  if (type === 'image') pickBuilderImage();
}

function removeBuilderBlock(idx) {
  APP.builderBlocks.splice(idx, 1);
  if (APP.builderSelectedIdx >= APP.builderBlocks.length) APP.builderSelectedIdx = APP.builderBlocks.length - 1;
  if (APP.builderBlocks.length === 0) APP.builderSelectedIdx = null;
  renderBuilderList();
  renderBuilderEditForm();
  renderBuilderPreview();
  _updateBuilderSqlBar();
}

function selectBuilderBlock(idx) {
  APP.builderSelectedIdx = idx;
  renderBuilderList();
  renderBuilderEditForm();
  document.querySelector('#builder-edit-form input, #builder-edit-form textarea, #builder-edit-form select')?.focus();
}

function _updateBuilderSqlBar() {
  const el = document.getElementById('builder-sql-output');
  if (!el) return;
  el.textContent = serializeBuilderSQL(APP.builderBlocks);
}

function copyBuilderSQL() {
  const sql = serializeBuilderSQL(APP.builderBlocks);
  if (!sql) return;
  navigator.clipboard.writeText(sql).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = sql;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  });
}

function importBuilderSQL() {
  const sql = document.getElementById('builder-import-input')?.value?.trim();
  if (!sql) return;
  APP.builderBlocks = parseBuilderSQL(sql);
  APP.builderSelectedIdx = APP.builderBlocks.length > 0 ? 0 : null;
  renderBuilderList();
  renderBuilderEditForm();
  renderBuilderPreview();
  _updateBuilderSqlBar();
}

function renderBuilderTab() {
  renderBuilderList();
  renderBuilderEditForm();
  renderBuilderPreview();
  _updateBuilderSqlBar();
}

// ── Prop Builder sync ──

let _syncPropBuilderTimer = null;
function _syncPropBuilderToItem(immediate) {
  if (!APP.propBuilderItem) return;
  APP.propBuilderItem.text = serializeBuilderSQL(APP.propBuilderBlocks);
  // Debounce renderCanvas při psaní — iframe v canvasu by jinak ukradl focus po každém znaku
  clearTimeout(_syncPropBuilderTimer);
  if (immediate) {
    renderCanvas(APP.model);
  } else {
    _syncPropBuilderTimer = setTimeout(() => renderCanvas(APP.model), 400);
  }
}

function initPropBuilder(item) {
  APP.propBuilderItem = item;
  APP.propBuilderBlocks = parseBuilderSQL(item.text || '');
  // Pokud SQL parser vrátil jen jediný html fallback blok → zkus parseBuilderHTML
  if (APP.propBuilderBlocks.length === 1 && APP.propBuilderBlocks[0].type === 'html') {
    const htmlBlocks = parseBuilderHTML(APP.propBuilderBlocks[0].content);
    if (htmlBlocks.some(b => b.type !== 'html')) {
      APP.propBuilderBlocks = htmlBlocks;
    }
  }
  APP.propBuilderSelectedIdx = APP.propBuilderBlocks.length > 0 ? 0 : null;
  // Do NOT call _syncPropBuilderToItem() — read-only init, no mutation of item.text
  renderPropBuilderList();
  renderPropBuilderEditForm();
}

let _propBuilderSortable = null;

function renderPropBuilderList() {
  const list = document.getElementById('prop-builder-block-list');
  if (!list) return;
  // Destroy previous Sortable instance before creating new one
  if (_propBuilderSortable) { _propBuilderSortable.destroy(); _propBuilderSortable = null; }

  if (APP.propBuilderBlocks.length === 0) {
    list.innerHTML = '<div style="font-size:10px;color:#a0aec0;padding:6px;">Klikni na tlačítko pro přidání bloku</div>';
    return;
  }

  list.innerHTML = APP.propBuilderBlocks.map((b, i) => `
    <div class="builder-block-item${APP.propBuilderSelectedIdx === i ? ' selected' : ''}" onclick="selectPropBuilderBlock(${i})">
      <span class="builder-block-handle">⠿</span>
      <div class="builder-block-info">
        <div class="builder-block-label">${_builderBlockLabel(b)}</div>
        <div class="builder-block-preview">${_builderBlockPreview(b)}</div>
      </div>
      <span class="builder-block-del" onclick="event.stopPropagation();removePropBuilderBlock(${i})">✕</span>
    </div>`).join('');

  if (typeof Sortable !== 'undefined') {
    _propBuilderSortable = Sortable.create(list, {
      handle: '.builder-block-handle', animation: 150, ghostClass: 'sortable-ghost',
      forceFallback: true, fallbackOnBody: true, fallbackTolerance: 4,
      onEnd(evt) {
        const moved = APP.propBuilderBlocks.splice(evt.oldIndex, 1)[0];
        APP.propBuilderBlocks.splice(evt.newIndex, 0, moved);
        if (APP.propBuilderSelectedIdx === evt.oldIndex) APP.propBuilderSelectedIdx = evt.newIndex;
        renderPropBuilderList();
        renderPropBuilderEditForm();
        _syncPropBuilderToItem();
      }
    });
  }
}

function renderPropBuilderEditForm() {
  const el = document.getElementById('prop-builder-edit-form');
  if (!el) return;
  const idx = APP.propBuilderSelectedIdx;
  if (idx === null || !APP.propBuilderBlocks[idx]) { el.innerHTML = ''; return; }
  const b = APP.propBuilderBlocks[idx];

  if (b.type === 'heading') {
    const colorOpts = ['', 'RED', 'BLUE', 'GREEN', 'YELLOW', 'GRAY'].map(c =>
      `<option value="${c}"${b.color === (c || null) ? ' selected' : ''}>${c || '(výchozí)'}</option>`).join('');
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">📌 Nadpis</div>
      <div class="bef-row"><label>Úroveň</label><select onchange="onPropBuilderFormInput()" id="prop-bef-level">
        ${['H1','H2','H3','H4'].map(l => `<option${b.level === l ? ' selected' : ''}>${l}</option>`).join('')}
      </select></div>
      <div class="bef-row"><label>Text</label><input id="prop-bef-text" value="${escHtml(b.text || '')}" oninput="onPropBuilderFormInput()"/></div>
      <div class="bef-row"><label>Barva</label><select onchange="onPropBuilderFormInput()" id="prop-bef-color">${colorOpts}</select></div>
    </div>`;
  } else if (b.type === 'table2') {
    const rowsHtml = (b.rows || []).map((r, ri) => `
      <div class="bef-table-row">
        <input placeholder="Popis:" value="${escHtml(r.label || '')}" oninput="onPropBuilderFormInput()" data-prop-ri="${ri}" data-prop-field="label"/>
        <input placeholder="Hodnota" value="${escHtml(r.value || '')}" oninput="onPropBuilderFormInput()" data-prop-ri="${ri}" data-prop-field="value"/>
        <span onclick="removePropBuilderTableRow(${ri})">✕</span>
      </div>`).join('');
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">📋 Tabulka — řádky</div>
      <div id="prop-bef-table-rows">${rowsHtml}</div>
      <button class="bef-add-row" onclick="addPropBuilderTableRow()">+ Řádek</button>
    </div>`;
  } else if (b.type === 'error' || b.type === 'success') {
    const lbl = b.type === 'error' ? '🔴 Chyba' : '🟢 OK';
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">${lbl}</div>
      <div class="bef-row"><label>Text</label><input id="prop-bef-text" value="${escHtml(b.text || '')}" oninput="onPropBuilderFormInput()"/></div>
    </div>`;
  } else if (b.type === 'html') {
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">📄 Volný HTML</div>
      <div class="bef-row"><label></label><textarea id="prop-bef-html" oninput="onPropBuilderFormInput()">${escHtml(b.content || '')}</textarea></div>
    </div>`;
  } else if (b.type === 'image') {
    const previewSrc = b.image ? _builderImagePreviewSrc(b.image) : '';
    const label = b.image ? ((AUTOSTORE_IMAGE_LABELS && AUTOSTORE_IMAGE_LABELS[b.image]) || b.image) : '(žádný obrázek)';
    const alignOpts = [['left','Vlevo'],['center','Na střed'],['right','Vpravo']]
      .map(([v,l]) => `<option value="${v}"${(b.align||'center')===v?' selected':''}>${l}</option>`).join('');
    el.innerHTML = `<div class="builder-edit-form"><div class="builder-edit-form-title">🖼 Obrázek</div>
      <div class="bef-row"><label>Náhled</label><div>${previewSrc ? `<img src="${escHtml(previewSrc)}" style="max-width:80px;max-height:60px;display:block;margin-bottom:4px;">` : ''}<span style="font-size:10px;color:#a0aec0;">${escHtml(label)}</span></div></div>
      <button class="bef-add-row" onclick="pickPropBuilderImage()">Vybrat obrázek…</button>
      <div class="bef-row"><label>Šířka (%)</label><input id="prop-bef-img-width" type="number" min="5" max="100" value="${b.width||60}" oninput="onPropBuilderFormInput()"/></div>
      <div class="bef-row"><label>Zarovnání</label><select id="prop-bef-img-align" onchange="onPropBuilderFormInput()">${alignOpts}</select></div>
    </div>`;
  } else {
    el.innerHTML = '';
  }
}

function onPropBuilderFormInput() {
  const idx = APP.propBuilderSelectedIdx;
  if (idx === null) return;
  const b = APP.propBuilderBlocks[idx];
  if (b.type === 'heading') {
    b.level = document.getElementById('prop-bef-level')?.value || b.level;
    b.text  = document.getElementById('prop-bef-text')?.value  || '';
    b.color = document.getElementById('prop-bef-color')?.value || null;
    if (b.color === '') b.color = null;
  } else if (b.type === 'table2') {
    document.querySelectorAll('#prop-bef-table-rows .bef-table-row').forEach(row => {
      const ri = parseInt(row.querySelector('[data-prop-ri]').dataset.propRi, 10);
      if (!b.rows[ri]) return;
      b.rows[ri].label = row.querySelector('[data-prop-field="label"]').value;
      b.rows[ri].value = row.querySelector('[data-prop-field="value"]').value;
    });
  } else if (b.type === 'error' || b.type === 'success') {
    b.text = document.getElementById('prop-bef-text')?.value || '';
  } else if (b.type === 'html') {
    b.content = document.getElementById('prop-bef-html')?.value || '';
  } else if (b.type === 'image') {
    const w = parseInt(document.getElementById('prop-bef-img-width')?.value, 10);
    b.width = isNaN(w) ? 60 : Math.min(100, Math.max(5, w));
    b.align = document.getElementById('prop-bef-img-align')?.value || 'center';
  }
  // Update list item preview without full re-render
  const listItems = document.querySelectorAll('#prop-builder-block-list .builder-block-item');
  if (listItems[idx]) {
    listItems[idx].querySelector('.builder-block-label').textContent = _builderBlockLabel(b);
    listItems[idx].querySelector('.builder-block-preview').textContent = _builderBlockPreview(b);
  }
  _syncPropBuilderToItem();
}

function addPropBuilderBlock(type) {
  const block = (BUILDER_DEFAULTS[type] || BUILDER_DEFAULTS.html)();
  APP.propBuilderBlocks.push(block);
  APP.propBuilderSelectedIdx = APP.propBuilderBlocks.length - 1;
  renderPropBuilderList();
  renderPropBuilderEditForm();
  _syncPropBuilderToItem(true);
  if (type === 'image') pickPropBuilderImage();
}

function removePropBuilderBlock(idx) {
  APP.propBuilderBlocks.splice(idx, 1);
  if (APP.propBuilderSelectedIdx >= APP.propBuilderBlocks.length)
    APP.propBuilderSelectedIdx = APP.propBuilderBlocks.length - 1;
  if (APP.propBuilderBlocks.length === 0) APP.propBuilderSelectedIdx = null;
  renderPropBuilderList();
  renderPropBuilderEditForm();
  _syncPropBuilderToItem(true);
}

function selectPropBuilderBlock(idx) {
  APP.propBuilderSelectedIdx = idx;
  renderPropBuilderList();
  renderPropBuilderEditForm();
  document.querySelector('#prop-builder-edit-form input, #prop-builder-edit-form textarea, #prop-builder-edit-form select')?.focus();
}

function pickBuilderImage() {
  const idx = APP.builderSelectedIdx;
  if (idx === null || APP.builderBlocks[idx]?.type !== 'image') return;
  showAutostoreImagePicker(key => {
    APP.builderBlocks[idx].image = key;
    renderBuilderList();
    renderBuilderEditForm();
    renderBuilderPreview();
    _updateBuilderSqlBar();
  }, { allowCustom: false });
}

function pickPropBuilderImage() {
  const idx = APP.propBuilderSelectedIdx;
  if (idx === null || APP.propBuilderBlocks[idx]?.type !== 'image') return;
  showAutostoreImagePicker(key => {
    APP.propBuilderBlocks[idx].image = key;
    renderPropBuilderList();
    renderPropBuilderEditForm();
    _syncPropBuilderToItem(true);
  }, { allowCustom: false });
}

function addPropBuilderTableRow() {
  const idx = APP.propBuilderSelectedIdx;
  if (idx === null || APP.propBuilderBlocks[idx]?.type !== 'table2') return;
  APP.propBuilderBlocks[idx].rows.push({ label: '', value: '' });
  renderPropBuilderEditForm();
  _syncPropBuilderToItem(true);
  // Zaměř nový řádek
  const rows = document.querySelectorAll('#prop-bef-table-rows .bef-table-row');
  if (rows.length > 0) rows[rows.length - 1].querySelector('input')?.focus();
}

function removePropBuilderTableRow(ri) {
  const idx = APP.propBuilderSelectedIdx;
  if (idx === null || APP.propBuilderBlocks[idx]?.type !== 'table2') return;
  APP.propBuilderBlocks[idx].rows.splice(ri, 1);
  renderPropBuilderEditForm();
  _syncPropBuilderToItem(true);
}

function _labelCanvasHtml(item) {
  // Pokud je tento item aktivně editovaný v prop builderu — použij bloky přímo (bez parsování)
  if (APP.propBuilderItem === item && APP.propBuilderBlocks.length > 0) {
    return _builderPreviewHtml(APP.propBuilderBlocks);
  }
  // Jinak zkus parsovat item.text (SQL string)
  const text = item.text || '';
  if (!text.trim()) return null;
  const blocks = parseBuilderSQL(text);
  // Guard: parseBuilderSQL vždy vrátí alespoň jeden blok (html fallback) i pro plain text.
  // Pokud výsledkem je jediný 'html' blok jehož content === původní text, pak vstup nebyl SQL
  // → zkus parseBuilderHTML pro rozpoznání serverového HTML
  if (blocks.length === 1 && blocks[0].type === 'html' && blocks[0].content === text.trim()) {
    const htmlBlocks = parseBuilderHTML(text);
    // Použij HTML bloky pouze pokud parser rozpoznal aspoň jeden strukturovaný blok
    const hasStructured = htmlBlocks.some(b => b.type !== 'html');
    if (hasStructured) return _builderPreviewHtml(htmlBlocks);
    return null;
  }
  if (blocks.length === 0) return null;
  return _builderPreviewHtml(blocks);
}

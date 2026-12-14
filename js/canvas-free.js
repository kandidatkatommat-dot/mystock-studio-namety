// ===== CANVAS FREE MODE =====
// Free-form canvas for Screen 200 Text_upper area.
// Objects: image, arrow, text — positioned absolutely in workspace.

let _cvsTool = 'select';       // 'select' | 'image' | 'arrow' | 'text'
let _cvsSelectedId = null;
let _cvsLabelItem = null;
let _cvsWorkspace = null;

// --- ID generation ---

function _cvsNextId(prefix) {
    const objs = _cvsLabelItem.canvasObjects || [];
    let max = 0;
    const re = new RegExp('^' + prefix + '-(\\d+)$');
    for (const o of objs) {
        const m = o.id.match(re);
        if (m) max = Math.max(max, parseInt(m[1], 10));
    }
    return prefix + '-' + (max + 1);
}

function _cvsIsObjSelected(objId) {
    return _cvsSelectedId === objId && APP.selectedCode === 'Text_upper';
}

// --- Main build function ---

function buildCanvasArea(labelItem, simMode) {
    _cvsLabelItem = labelItem;
    if (simMode || APP.selectedCode !== 'Text_upper') _cvsSelectedId = null;

    const container = document.createElement('div');
    container.className = 'canvas-free-area';
    container.style.cssText = 'position:relative;width:100%;height:100%;display:flex;flex-direction:column;';

    // Toolbar (editor only)
    if (!simMode) {
        container.appendChild(_cvsBuildToolbar());
    }

    // Workspace
    const ws = document.createElement('div');
    ws.className = 'cvs-workspace';
    ws.style.cssText = 'position:relative;flex:1;overflow:hidden;background:#EBEBEB;'
        + 'background-image:radial-gradient(circle,rgba(0,0,0,0.06) 1px,transparent 1px);'
        + 'background-size:20px 20px;';
    _cvsWorkspace = ws;

    _cvsRenderObjects(ws, labelItem.canvasObjects || [], simMode);

    if (!simMode) {
        ws.addEventListener('mousedown', _cvsWorkspaceMouseDown);
        ws.addEventListener('dblclick', _cvsWorkspaceDblClick);
        document.addEventListener('keydown', _cvsKeyDown);
    }

    container.appendChild(ws);
    return container;
}

// --- Cleanup ---

function _cvsDetach() {
    document.removeEventListener('keydown', _cvsKeyDown);
    _cvsLabelItem = null;
    _cvsWorkspace = null;
    _cvsSelectedId = null;
}

// --- Render all objects into workspace ---

function _cvsRenderObjects(ws, objects, simMode) {
    // Images and texts
    for (const obj of objects) {
        if (obj.type === 'image') {
            ws.appendChild(_cvsRenderImage(obj, simMode));
        } else if (obj.type === 'text') {
            ws.appendChild(_cvsRenderText(obj, simMode));
        }
    }

    // Arrows SVG overlay
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'cvs-arrows');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    _cvsRenderArrowsSVG(svg, objects);
    ws.appendChild(svg);

    // Draw layer (for live arrow preview, editor only)
    if (!simMode) {
        const drawLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        drawLayer.setAttribute('class', 'cvs-draw-layer');
        drawLayer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
        ws.appendChild(drawLayer);
    }
}

function _cvsRenderImage(obj, simMode) {
    const wrap = document.createElement('div');
    wrap.className = 'cvs-obj cvs-image';
    wrap.dataset.cvsId = obj.id;
    wrap.style.cssText = 'position:absolute;'
        + 'left:' + obj.x + 'px;top:' + obj.y + 'px;'
        + 'width:' + obj.w + 'px;height:' + obj.h + 'px;'
        + 'display:flex;flex-direction:column;align-items:center;';

    if (_cvsIsObjSelected(obj.id)) {
        wrap.style.outline = '2px solid #3182ce';
        wrap.style.outlineOffset = '1px';
    }

    const src = obj.image.startsWith('data:') ? obj.image : AUTOSTORE_IMAGES[obj.image];
    if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.style.cssText = 'width:100%;height:100%;object-fit:contain;pointer-events:none;user-select:none;';
        img.draggable = false;
        wrap.appendChild(img);
    }

    if (obj.label) {
        const lbl = document.createElement('div');
        lbl.style.cssText = 'font-size:9px;color:#a0aec0;text-align:center;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:' + (obj.w + 20) + 'px;';
        lbl.textContent = obj.label;
        wrap.appendChild(lbl);
    }

    // Resize handle (editor only, selected only)
    if (!simMode && _cvsSelectedId === obj.id) {
        const handle = document.createElement('div');
        handle.className = 'cvs-resize-handle';
        handle.style.cssText = 'position:absolute;right:-4px;bottom:-4px;width:8px;height:8px;'
            + 'background:#3182ce;cursor:se-resize;border-radius:1px;';
        handle.addEventListener('mousedown', function(e) {
            e.stopPropagation();
            _cvsResizeStart(e, obj.id);
        });
        wrap.appendChild(handle);
    }

    return wrap;
}

function _cvsRenderText(obj, simMode) {
    const el = document.createElement('div');
    el.className = 'cvs-obj cvs-text';
    el.dataset.cvsId = obj.id;
    el.style.cssText = 'position:absolute;'
        + 'left:' + obj.x + 'px;top:' + obj.y + 'px;'
        + 'font-size:' + (obj.fontSize || CANVAS_DEFAULTS.text.fontSize) + 'px;'
        + 'color:' + (obj.color || CANVAS_DEFAULTS.text.color) + ';'
        + 'cursor:default;white-space:nowrap;user-select:none;';

    if (_cvsIsObjSelected(obj.id)) {
        el.style.outline = '2px solid #3182ce';
        el.style.outlineOffset = '1px';
    }

    el.textContent = obj.text || '';
    return el;
}

function _cvsRenderArrowsSVG(svg, objects) {
    const NS = 'http://www.w3.org/2000/svg';
    const defs = document.createElementNS(NS, 'defs');
    svg.appendChild(defs);

    const arrows = objects.filter(o => o.type === 'arrow');
    for (const arr of arrows) {
        const color = arr.color || CANVAS_DEFAULTS.arrow.color;
        const markerId = 'cvs-ah-' + arr.id;

        const marker = document.createElementNS(NS, 'marker');
        marker.setAttribute('id', markerId);
        marker.setAttribute('markerWidth', '8');
        marker.setAttribute('markerHeight', '6');
        marker.setAttribute('refX', '8');
        marker.setAttribute('refY', '3');
        marker.setAttribute('orient', 'auto');
        const poly = document.createElementNS(NS, 'polygon');
        poly.setAttribute('points', '0 0, 8 3, 0 6');
        poly.setAttribute('fill', color);
        marker.appendChild(poly);
        defs.appendChild(marker);

        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', arr.x1);
        line.setAttribute('y1', arr.y1);
        line.setAttribute('x2', arr.x2);
        line.setAttribute('y2', arr.y2);
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', '2');
        if (!arr.headless) {
            line.setAttribute('marker-end', 'url(#' + markerId + ')');
        }
        line.dataset.cvsId = arr.id;
        line.style.pointerEvents = 'stroke';
        line.style.cursor = 'pointer';
        svg.appendChild(line);

        // Hit area (wider invisible line for easier clicking)
        const hitLine = document.createElementNS(NS, 'line');
        hitLine.setAttribute('x1', arr.x1);
        hitLine.setAttribute('y1', arr.y1);
        hitLine.setAttribute('x2', arr.x2);
        hitLine.setAttribute('y2', arr.y2);
        hitLine.setAttribute('stroke', 'transparent');
        hitLine.setAttribute('stroke-width', '12');
        hitLine.dataset.cvsId = arr.id;
        hitLine.style.pointerEvents = 'stroke';
        hitLine.style.cursor = 'pointer';
        svg.appendChild(hitLine);

        // Selection outline
        if (_cvsIsObjSelected(arr.id)) {
            const sel = document.createElementNS(NS, 'line');
            sel.setAttribute('x1', arr.x1);
            sel.setAttribute('y1', arr.y1);
            sel.setAttribute('x2', arr.x2);
            sel.setAttribute('y2', arr.y2);
            sel.setAttribute('stroke', '#3182ce');
            sel.setAttribute('stroke-width', '4');
            sel.setAttribute('stroke-dasharray', '4 2');
            sel.style.pointerEvents = 'none';
            svg.appendChild(sel);
        }

        // Label
        if (arr.label) {
            const mx = (arr.x1 + arr.x2) / 2;
            const my = (arr.y1 + arr.y2) / 2 - 6;
            const txt = document.createElementNS(NS, 'text');
            txt.setAttribute('x', mx);
            txt.setAttribute('y', my);
            txt.setAttribute('fill', color);
            txt.setAttribute('font-size', '9');
            txt.setAttribute('text-anchor', 'middle');
            txt.style.pointerEvents = 'none';
            txt.textContent = arr.label;
            svg.appendChild(txt);
        }
    }
}

// --- Toolbar ---

function _cvsBuildToolbar() {
    const bar = document.createElement('div');
    bar.className = 'cvs-toolbar';
    bar.style.cssText = 'display:flex;align-items:center;gap:2px;padding:3px 5px;'
        + 'background:#2d3748;border-bottom:1px solid #4a5568;flex-shrink:0;';
    bar.addEventListener('mousedown', function(e) { e.stopPropagation(); });
    bar.addEventListener('click', function(e) { e.stopPropagation(); });

    const tools = [
        { id: 'select', icon: '\u{1F527}', label: 'V\u00FDb\u011Br' },
        { id: 'image',  icon: '\u{1F5BC}', label: 'Obr\u00E1zek' },
        { id: 'arrow',  icon: '\u27A1',    label: '\u0160ipka' },
        { id: 'line',   icon: '\u2014',    label: '\u010C\u00E1ra' },
        { id: 'text',   icon: 'T',         label: 'Text' },
    ];

    for (const t of tools) {
        const btn = document.createElement('div');
        btn.className = 'cvs-tool-btn' + (_cvsTool === t.id ? ' cvs-tool-active' : '');
        btn.style.cssText = 'padding:2px 7px;border-radius:4px;font-size:11px;cursor:pointer;user-select:none;'
            + (_cvsTool === t.id
                ? 'background:#3182ce;color:#fff;'
                : 'background:#4a5568;color:#cbd5e0;');
        btn.textContent = t.icon + ' ' + t.label;
        btn.title = t.label;
        btn.addEventListener('click', function() {
            if (t.id === 'image') {
                _cvsShowImagePicker(function(imageKey) {
                    var cx = _cvsWorkspace ? Math.round(_cvsWorkspace.offsetWidth / 2 - CANVAS_DEFAULTS.image.w / 2) : 50;
                    var cy = _cvsWorkspace ? Math.round(_cvsWorkspace.offsetHeight / 2 - CANVAS_DEFAULTS.image.h / 2) : 30;
                    _cvsAddImage(cx, cy, imageKey);
                });
            } else {
                _cvsSetTool(t.id);
            }
        });
        bar.appendChild(btn);
    }

    // Separator
    const sep = document.createElement('div');
    sep.style.cssText = 'width:1px;height:18px;background:#4a5568;margin:0 3px;';
    bar.appendChild(sep);

    // Delete button
    const del = document.createElement('div');
    del.className = 'cvs-tool-btn';
    del.style.cssText = 'padding:2px 7px;border-radius:4px;font-size:11px;cursor:pointer;user-select:none;'
        + 'background:rgba(229,62,62,0.2);color:#fc8181;';
    del.textContent = '\u{1F5D1}';
    del.title = 'Smazat vybran\u00E9';
    del.addEventListener('click', _cvsDeleteSelected);
    bar.appendChild(del);

    return bar;
}

function _cvsSetTool(tool) {
    _cvsTool = tool;
    if (tool !== 'select') _cvsDeselect();
    _cvsRefresh();
}

// --- Refresh (re-render workspace) ---

function _cvsRefresh() {
    if (!_cvsWorkspace || !_cvsLabelItem) return;
    const simMode = false;
    _cvsWorkspace.innerHTML = '';
    _cvsRenderObjects(_cvsWorkspace, _cvsLabelItem.canvasObjects || [], simMode);

    // Re-render toolbar (active state)
    const container = _cvsWorkspace.parentElement;
    if (container) {
        const oldBar = container.querySelector('.cvs-toolbar');
        if (oldBar) {
            const newBar = _cvsBuildToolbar();
            container.replaceChild(newBar, oldBar);
        }
    }

    // Update property panel
    if (typeof _buildCanvasObjectProperties === 'function') {
        _buildCanvasObjectProperties();
    }
}

function _cvsChange() {
    _cvsRefresh();
    _scheduleSnapshot();
    // Update diagram thumbnail
    if (typeof _refreshDiagramThumbnail === 'function') {
        _refreshDiagramThumbnail(APP.currentScreenIdx);
    }
}

// --- Selection ---

function _cvsSelect(objId) {
    if (_cvsSelectedId === objId) return;
    _cvsSelectedId = objId;
    _cvsRefresh();
}

function _cvsDeselect() {
    if (_cvsSelectedId === null) return;
    _cvsSelectedId = null;
    _cvsRefresh();
}

function _cvsGetSelected() {
    if (!_cvsSelectedId || !_cvsLabelItem) return null;
    return (_cvsLabelItem.canvasObjects || []).find(o => o.id === _cvsSelectedId) || null;
}

// --- Drag ---

let _cvsDragState = null;
let _cvsResizeState = null;
let _cvsArrowState = null;

function _cvsWorkspaceMouseDown(e) {
    e.stopPropagation(); // prevent upperArea.onclick from triggering renderCanvas
    // Ensure Text_upper is selected in editor (for property panel)
    if (APP.selectedCode !== 'Text_upper') {
        var tuItem = APP.model.uiItems.find(function(i) { return i.code === 'Text_upper'; });
        if (tuItem) {
            APP.selectedCode = 'Text_upper';
            document.querySelectorAll('.canvas-item').forEach(function(el) {
                var codes = el.dataset.codes ? el.dataset.codes.split(',') : [el.dataset.code];
                el.classList.toggle('selected', codes.includes('Text_upper'));
            });
            showPropertyPanel(tuItem);
        }
    }
    const ws = _cvsWorkspace;
    const rect = ws.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (_cvsTool === 'arrow' || _cvsTool === 'line') {
        _cvsArrowStart(mx, my);
        return;
    }

    if (_cvsTool === 'text') {
        _cvsAddText(mx, my);
        return;
    }

    // Tool = select
    const target = e.target.closest('[data-cvs-id]');
    if (target) {
        const objId = target.dataset.cvsId;
        _cvsSelect(objId);
        const obj = _cvsGetSelected();
        if (obj && obj.type !== 'arrow') {
            _cvsDragState = {
                objId: objId,
                startMX: e.clientX,
                startMY: e.clientY,
                origX: obj.x,
                origY: obj.y,
            };
            document.addEventListener('mousemove', _cvsDragMove);
            document.addEventListener('mouseup', _cvsDragEnd);
        }
    } else {
        _cvsDeselect();
    }
}

function _cvsDragMove(e) {
    if (!_cvsDragState) return;
    const obj = (_cvsLabelItem.canvasObjects || []).find(o => o.id === _cvsDragState.objId);
    if (!obj) return;
    const dx = e.clientX - _cvsDragState.startMX;
    const dy = e.clientY - _cvsDragState.startMY;
    obj.x = Math.max(0, _cvsDragState.origX + dx);
    obj.y = Math.max(0, _cvsDragState.origY + dy);
    _cvsRefresh();
}

function _cvsDragEnd(e) {
    document.removeEventListener('mousemove', _cvsDragMove);
    document.removeEventListener('mouseup', _cvsDragEnd);
    if (_cvsDragState) {
        _cvsDragState = null;
        _cvsChange();
    }
}

// --- Double-click ---

function _cvsWorkspaceDblClick(e) {
    const target = e.target.closest('[data-cvs-id]');
    if (!target) return;
    const objId = target.dataset.cvsId;
    const obj = (_cvsLabelItem.canvasObjects || []).find(o => o.id === objId);
    if (!obj) return;

    if (obj.type === 'text') {
        _cvsEditText(objId);
    } else if (obj.type === 'arrow') {
        _cvsEditArrowLabel(objId);
    }
}

// --- Delete ---

function _cvsDeleteSelected() {
    if (!_cvsSelectedId || !_cvsLabelItem) return;
    const objs = _cvsLabelItem.canvasObjects || [];
    const idx = objs.findIndex(o => o.id === _cvsSelectedId);
    if (idx === -1) return;
    objs.splice(idx, 1);
    _cvsSelectedId = null;
    _cvsChange();
}

// --- Keyboard ---

function _cvsKeyDown(e) {
    if (!_cvsLabelItem || _cvsLabelItem.canvasMode !== 'canvas') return;
    if (e.key === 'Delete') {
        // Always intercept Delete in canvas mode to prevent deleting Text_upper
        e.preventDefault();
        e.stopImmediatePropagation();
        if (_cvsSelectedId) _cvsDeleteSelected();
        return;
    }
    if (e.key === 'Escape') {
        if (_cvsTool !== 'select') {
            _cvsSetTool('select');
        } else {
            _cvsDeselect();
        }
        e.preventDefault();
    }
}

// --- Resize (images only) ---

function _cvsResizeStart(e, objId) {
    const obj = (_cvsLabelItem.canvasObjects || []).find(o => o.id === objId);
    if (!obj) return;
    _cvsResizeState = {
        objId: objId,
        startMX: e.clientX,
        startMY: e.clientY,
        origW: obj.w,
        origH: obj.h,
    };
    document.addEventListener('mousemove', _cvsResizeMove);
    document.addEventListener('mouseup', _cvsResizeEnd);
}

function _cvsResizeMove(e) {
    if (!_cvsResizeState) return;
    const obj = (_cvsLabelItem.canvasObjects || []).find(o => o.id === _cvsResizeState.objId);
    if (!obj) return;
    const dx = e.clientX - _cvsResizeState.startMX;
    const dy = e.clientY - _cvsResizeState.startMY;
    obj.w = Math.max(20, _cvsResizeState.origW + dx);
    obj.h = Math.max(20, _cvsResizeState.origH + dy);
    _cvsRefresh();
}

function _cvsResizeEnd(e) {
    document.removeEventListener('mousemove', _cvsResizeMove);
    document.removeEventListener('mouseup', _cvsResizeEnd);
    if (_cvsResizeState) {
        _cvsResizeState = null;
        _cvsChange();
    }
}

// --- Arrow tool ---

function _cvsArrowStart(mx, my) {
    _cvsArrowState = { x1: Math.round(mx), y1: Math.round(my) };
    document.addEventListener('mousemove', _cvsArrowMove);
    document.addEventListener('mouseup', _cvsArrowEnd);
}

function _cvsArrowMove(e) {
    if (!_cvsArrowState || !_cvsWorkspace) return;
    const rect = _cvsWorkspace.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const drawLayer = _cvsWorkspace.querySelector('.cvs-draw-layer');
    if (!drawLayer) return;
    drawLayer.innerHTML = '';

    const NS = 'http://www.w3.org/2000/svg';
    const color = CANVAS_DEFAULTS.arrow.color;

    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', _cvsArrowState.x1);
    line.setAttribute('y1', _cvsArrowState.y1);
    line.setAttribute('x2', Math.round(mx));
    line.setAttribute('y2', Math.round(my));
    line.setAttribute('stroke', color);
    line.setAttribute('stroke-width', '2');
    line.setAttribute('stroke-dasharray', '4 3');
    drawLayer.appendChild(line);
}

function _cvsArrowEnd(e) {
    document.removeEventListener('mousemove', _cvsArrowMove);
    document.removeEventListener('mouseup', _cvsArrowEnd);

    if (!_cvsArrowState || !_cvsWorkspace) { _cvsArrowState = null; return; }

    const rect = _cvsWorkspace.getBoundingClientRect();
    const x2 = Math.round(e.clientX - rect.left);
    const y2 = Math.round(e.clientY - rect.top);
    const x1 = _cvsArrowState.x1;
    const y1 = _cvsArrowState.y1;
    _cvsArrowState = null;

    // Clear draw layer
    const drawLayer = _cvsWorkspace.querySelector('.cvs-draw-layer');
    if (drawLayer) drawLayer.innerHTML = '';

    // Minimum length check
    const dist = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    if (dist < 10) return;

    const isLine = _cvsTool === 'line';
    const arrow = {
        id: _cvsNextId('arr'),
        type: 'arrow',
        x1: x1, y1: y1,
        x2: x2, y2: y2,
        label: '',
        color: CANVAS_DEFAULTS.arrow.color,
        headless: isLine,
    };
    _cvsLabelItem.canvasObjects.push(arrow);
    _cvsChange();
    // Stay in arrow tool
}

function _cvsEditArrowLabel(objId) {
    const obj = (_cvsLabelItem.canvasObjects || []).find(o => o.id === objId);
    if (!obj || obj.type !== 'arrow') return;
    const newLabel = prompt('Popisek \u0161ipky:', obj.label || '');
    if (newLabel !== null) {
        obj.label = newLabel;
        _cvsChange();
    }
}

// --- Text tool ---

function _cvsAddText(mx, my) {
    const txt = {
        id: _cvsNextId('txt'),
        type: 'text',
        x: Math.round(mx),
        y: Math.round(my),
        text: '',
        fontSize: CANVAS_DEFAULTS.text.fontSize,
        color: CANVAS_DEFAULTS.text.color,
    };
    _cvsLabelItem.canvasObjects.push(txt);
    _cvsSelectedId = txt.id;
    _cvsSetTool('select');
    // Defer inline edit to after mousedown/mouseup cycle completes,
    // otherwise mouseup steals focus from input → blur → empty commit → delete
    setTimeout(function() { _cvsEditText(txt.id); }, 0);
}

function _cvsEditText(objId) {
    const obj = (_cvsLabelItem.canvasObjects || []).find(o => o.id === objId);
    if (!obj || obj.type !== 'text') return;

    // Find the rendered text element
    const el = _cvsWorkspace.querySelector('[data-cvs-id="' + objId + '"]');
    if (!el) return;

    // Create input overlay
    const input = document.createElement('input');
    input.type = 'text';
    input.value = obj.text || '';
    input.style.cssText = 'position:absolute;'
        + 'left:' + obj.x + 'px;top:' + obj.y + 'px;'
        + 'font-size:' + (obj.fontSize || CANVAS_DEFAULTS.text.fontSize) + 'px;'
        + 'color:' + (obj.color || CANVAS_DEFAULTS.text.color) + ';'
        + 'background:rgba(0,0,0,0.7);border:1px solid #3182ce;outline:none;'
        + 'padding:0 2px;min-width:40px;font-family:inherit;';

    function commit() {
        const val = input.value.trim();
        if (val) {
            obj.text = val;
            _cvsChange();
        } else {
            // Empty text — remove object
            const objs = _cvsLabelItem.canvasObjects;
            const idx = objs.findIndex(o => o.id === objId);
            if (idx !== -1) objs.splice(idx, 1);
            _cvsSelectedId = null;
            _cvsChange();
        }
    }

    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
        if (e.key === 'Escape') { e.preventDefault(); input.value = obj.text || ''; input.blur(); }
        e.stopPropagation();
    });
    input.addEventListener('blur', commit);

    el.style.display = 'none';
    _cvsWorkspace.appendChild(input);
    input.focus();
    input.select();
}

// --- Image tool ---

function _cvsAddImage(mx, my, imageKey) {
    const img = {
        id: _cvsNextId('img'),
        type: 'image',
        x: Math.round(mx),
        y: Math.round(my),
        w: CANVAS_DEFAULTS.image.w,
        h: CANVAS_DEFAULTS.image.h,
        image: imageKey,
        label: '',
    };
    _cvsLabelItem.canvasObjects.push(img);
    _cvsSelectedId = img.id;
    _cvsSetTool('select');
    _cvsChange();
}

function showAutostoreImagePicker(callback, opts) {
    const allowCustom = !opts || opts.allowCustom !== false;
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);'
        + 'display:flex;align-items:center;justify-content:center;z-index:9999;';

    const modal = document.createElement('div');
    modal.style.cssText = 'background:#1a202c;border:1px solid #4a5568;border-radius:8px;'
        + 'padding:16px;max-width:500px;max-height:70vh;overflow-y:auto;';

    const title = document.createElement('h3');
    title.style.cssText = 'color:#e2e8f0;margin:0 0 12px 0;font-size:14px;';
    title.textContent = 'Vyberte obr\u00E1zek';
    modal.appendChild(title);

    // Image grid by category
    for (const cat of AUTOSTORE_IMAGE_CATEGORIES) {
        const catTitle = document.createElement('div');
        catTitle.style.cssText = 'color:#a0aec0;font-size:11px;margin:10px 0 4px 0;font-weight:600;';
        catTitle.textContent = cat.label;
        modal.appendChild(catTitle);

        const grid = document.createElement('div');
        grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;';

        for (const key of cat.keys) {
            const src = AUTOSTORE_IMAGES[key];
            if (!src) continue;

            const cell = document.createElement('div');
            cell.style.cssText = 'width:48px;height:48px;border:1px solid #4a5568;border-radius:4px;'
                + 'cursor:pointer;display:flex;align-items:center;justify-content:center;'
                + 'background:#2d3748;';
            cell.title = (AUTOSTORE_IMAGE_LABELS && AUTOSTORE_IMAGE_LABELS[key]) || key;

            const img = document.createElement('img');
            img.src = src;
            img.style.cssText = 'max-width:40px;max-height:40px;object-fit:contain;pointer-events:none;';
            cell.appendChild(img);

            cell.addEventListener('click', function() {
                document.body.removeChild(overlay);
                callback(key);
            });
            cell.addEventListener('mouseenter', function() { cell.style.borderColor = '#3182ce'; });
            cell.addEventListener('mouseleave', function() { cell.style.borderColor = '#4a5568'; });

            grid.appendChild(cell);
        }
        modal.appendChild(grid);
    }

    // Custom upload button
    if (allowCustom) {
        const uploadBtn = document.createElement('div');
        uploadBtn.style.cssText = 'margin-top:12px;padding:8px 12px;background:#4a5568;color:#e2e8f0;'
            + 'border-radius:4px;cursor:pointer;text-align:center;font-size:12px;';
        uploadBtn.textContent = '\u{1F4C2} Vlastn\u00ED obr\u00E1zek...';
        uploadBtn.addEventListener('click', function() {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.addEventListener('change', function() {
                if (!fileInput.files[0]) return;
                const reader = new FileReader();
                reader.onload = function(ev) {
                    document.body.removeChild(overlay);
                    callback(ev.target.result);
                };
                reader.readAsDataURL(fileInput.files[0]);
            });
            fileInput.click();
        });
        modal.appendChild(uploadBtn);
    }

    // Cancel button
    const cancelBtn = document.createElement('div');
    cancelBtn.style.cssText = 'margin-top:8px;padding:6px 12px;color:#a0aec0;'
        + 'cursor:pointer;text-align:center;font-size:12px;';
    cancelBtn.textContent = 'Zru\u0161it';
    cancelBtn.addEventListener('click', function() {
        document.body.removeChild(overlay);
        _cvsSetTool('select');
    });
    modal.appendChild(cancelBtn);

    overlay.appendChild(modal);
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            document.body.removeChild(overlay);
            _cvsSetTool('select');
        }
    });

    document.body.appendChild(overlay);
}

// Zpětná kompatibilita pro stávající volání z canvas-free.
function _cvsShowImagePicker(callback) {
    return showAutostoreImagePicker(callback, { allowCustom: true });
}

// ===== REVIEW UI (náměty KV-R16733, A1–A6 + C11/C12) =====
// Vykreslení diskuse k oknu (simulace, editor), odznaky v seznamech, přijetí verze.
// Datová logika je v review.js (čisté funkce, testované v tests.js).

const REVIEW_AUTHOR_KEY = 'sde-author';
let _rvFilter = 'all';            // all | analyst | customer | open
let _rvShowResolved = false;
let _rvReplyTo = null;            // id kořene, na který se právě odpovídá
let _rvHighlightChanges = true;   // C11: zapnuto/vypnuto zvýraznění změn

function reviewCurrentRole() { return window.SIM_ONLY ? 'customer' : 'analyst'; }
function reviewGetAuthor() { try { return localStorage.getItem(REVIEW_AUTHOR_KEY) || ''; } catch (_) { return ''; } }
function reviewSetAuthor(v) { try { localStorage.setItem(REVIEW_AUTHOR_KEY, (v || '').trim()); } catch (_) {} }

function _rvEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function _rvFmtTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Po každé změně diskuse: uložit + překreslit odznaky všude, kde jsou.
function _rvAfterChange() {
  if (window.SIM_ONLY) { _rvSimOnlyPersist(); }
  else {
    _projectDirty = true;
    if (typeof _scheduleAutosave === 'function') {
      // _scheduleAutosave v simulaci nic nedělá (APP._simMode) — dočasně ho povolíme
      const wasSim = APP._simMode; APP._simMode = false; _scheduleAutosave(); APP._simMode = wasSim;
    }
  }
  if (typeof renderScreenList === 'function') renderScreenList();
  if (typeof _simRenderScreenList === 'function' && document.getElementById('sim-sl-items')) _simRenderScreenList();
  if (typeof _refreshDiagramThumbnail === 'function' && typeof _editorMode !== 'undefined' && _editorMode === 'diagram') renderDiagram();
}

// ---- Exportovaná simulace: připomínky zákazníka přežijí zavření prohlížeče ----
function _rvSimOnlyKey() {
  const p = window.__SIM_PROJECT__ || {};
  return 'sde-sim-review:' + (p.projectName || '') + ':' + (window.__SIM_RUNTIME_BUILT_AT__ || '');
}
function _rvSimOnlyPersist() {
  try {
    const data = APP.screens.map(s => ({ uid: s.uid, comments: s.comments || [] }));
    localStorage.setItem(_rvSimOnlyKey(), JSON.stringify(data));
    window._rvSimDirty = true;
  } catch (_) {}
}
function reviewSimOnlyRestore() {
  try {
    const raw = localStorage.getItem(_rvSimOnlyKey());
    if (!raw) return 0;
    const res = reviewMergeComments(APP.screens, JSON.parse(raw));
    return res.added + res.updated;
  } catch (_) { return 0; }
}

// ---- Vlákno komentářů jednoho okna ----
// host: element; screen: obrazovka; opts: { theme: 'dark'|'light', compact }
// Vlákno patří do filtru role, pokud v něm daná strana psala (kořen nebo odpověď)
function _rvThreadHasRole(t, role) {
  return t.root.role === role || t.replies.some(r => r.role === role);
}

function renderReviewThread(host, screen, opts) {
  if (!host) return;
  opts = opts || {};
  host.classList.add('rv-host');
  host.classList.toggle('rv-light', opts.theme === 'light');
  if (!screen) { host.innerHTML = ''; return; }
  if (!Array.isArray(screen.comments)) screen.comments = [];
  const role = reviewCurrentRole();
  const threads = reviewThreads(screen);
  const counts = {
    all: threads.length,
    analyst: threads.filter(t => _rvThreadHasRole(t, 'analyst')).length,
    customer: threads.filter(t => _rvThreadHasRole(t, 'customer')).length,
    open: threads.filter(t => t.root.status !== 'resolved').length,
  };
  const resolvedCount = threads.filter(t => t.root.status === 'resolved').length;
  let visible = threads.filter(t =>
    _rvFilter === 'all' ? true :
    _rvFilter === 'open' ? t.root.status !== 'resolved' :
    _rvThreadHasRole(t, _rvFilter));
  const hiddenResolved = (!_rvShowResolved && _rvFilter !== 'open') ? visible.filter(t => t.root.status === 'resolved').length : 0;
  if (!_rvShowResolved && _rvFilter !== 'open') visible = visible.filter(t => t.root.status !== 'resolved');

  const tab = (key, label) =>
    `<button type="button" class="rv-tab${_rvFilter === key ? ' active' : ''}" data-rv-filter="${key}">${label} <span class="rv-tab-n">${counts[key]}</span></button>`;

  const card = (c, isReply) => {
    // A2: vlastní komentář lze smazat, ale ne vlákno, do kterého už odpověděla druhá strana
    const own = c.role === role && !(screen.comments || []).some(x => x.replyTo === c.id && x.role !== role);
    const roleMeta = REVIEW_ROLES[c.role] || REVIEW_ROLES.analyst;
    const resolved = c.status === 'resolved';
    return `
      <div class="rv-card rv-${c.role}${resolved ? ' rv-resolved' : ''}${isReply ? ' rv-reply' : ''}" data-rv-id="${_rvEsc(c.id)}">
        <div class="rv-card-head">
          <span class="rv-role">${roleMeta.label}</span>
          <span class="rv-author">${_rvEsc(c.author || (c.legacy ? 'starší simulace' : 'bez podpisu'))}</span>
          <span class="rv-time" title="${_rvEsc(c.createdAt)}">${_rvFmtTime(c.createdAt)}</span>
        </div>
        <div class="rv-text">${_rvEsc(c.text)}</div>
        ${!isReply ? `<div class="rv-card-foot">
          ${resolved ? `<span class="rv-status-done" title="${_rvEsc(_rvFmtTime(c.resolvedAt))}">✔ Vyřešeno${c.resolvedBy ? ' · ' + _rvEsc(c.resolvedBy) : ''}</span>` : '<span class="rv-status-open">● Otevřené</span>'}
          <span class="rv-actions">
            <button type="button" class="rv-link" data-rv-reply="${_rvEsc(c.id)}">Odpovědět</button>
            <button type="button" class="rv-link" data-rv-toggle="${_rvEsc(c.id)}">${resolved ? 'Znovu otevřít' : 'Vyřešit'}</button>
            ${own ? `<button type="button" class="rv-link rv-del" data-rv-del="${_rvEsc(c.id)}" title="Smazat (jen vlastní strana)">Smazat</button>` : ''}
          </span>
        </div>` : (own ? `<div class="rv-card-foot"><span></span><span class="rv-actions">
            <button type="button" class="rv-link rv-del" data-rv-del="${_rvEsc(c.id)}" title="Smazat (jen vlastní strana)">Smazat</button>
          </span></div>` : '')}
      </div>`;
  };

  const threadsHtml = visible.length
    ? visible.map(t => `
        <div class="rv-thread">
          ${card(t.root, false)}
          ${t.replies.map(r => card(r, true)).join('')}
          ${_rvReplyTo === t.root.id ? `
            <div class="rv-reply-form">
              <textarea class="rv-input" data-rv-reply-text rows="2" placeholder="Odpověď…"></textarea>
              <div class="rv-form-row">
                <button type="button" class="rv-btn" data-rv-reply-send="${_rvEsc(t.root.id)}">Odeslat odpověď</button>
                <button type="button" class="rv-link" data-rv-reply-cancel>Zrušit</button>
              </div>
            </div>` : ''}
        </div>`).join('')
    : `<div class="rv-empty">${counts.all ? 'Žádný komentář neodpovídá filtru.' : 'K tomuto oknu zatím nikdo nic nenapsal.'}</div>`;

  host.innerHTML = `
    <div class="rv-head">
      <span class="rv-title">💬 Diskuse k oknu</span>
      <span class="rv-open-count" title="Otevřené připomínky">${counts.open} otevřen${counts.open === 1 ? 'á' : (counts.open >= 2 && counts.open <= 4 ? 'é' : 'ých')}</span>
    </div>
    <div class="rv-tabs">
      ${tab('all', 'Vše')}${tab('open', 'Otevřené')}${role === 'customer'
        ? tab('customer', 'Moje připomínky') + tab('analyst', 'Od analytika')
        : tab('analyst', 'Naše poznámky') + tab('customer', 'Od zákazníka')}
    </div>
    <div class="rv-list">${threadsHtml}</div>
    ${hiddenResolved ? `<button type="button" class="rv-link rv-show-resolved" data-rv-show-resolved>Zobrazit vyřešené (${hiddenResolved})</button>`
      : (_rvShowResolved && resolvedCount ? `<button type="button" class="rv-link rv-show-resolved" data-rv-hide-resolved>Skrýt vyřešené</button>` : '')}
    <div class="rv-new">
      <div class="rv-new-title">Nový komentář <span class="rv-as">jako <b>${role === 'customer' ? 'zákazník' : 'analytik'}</b></span></div>
      <input class="rv-input rv-author-input" data-rv-author type="text" placeholder="Jméno / podpis (nepovinné)" value="${_rvEsc(reviewGetAuthor())}"/>
      <textarea class="rv-input" data-rv-text rows="3" placeholder="Napište připomínku k tomuto oknu…"></textarea>
      <button type="button" class="rv-btn" data-rv-add>Přidat komentář</button>
    </div>`;

  const rerender = () => renderReviewThread(host, screen, opts);
  host.querySelectorAll('[data-rv-filter]').forEach(b => b.onclick = () => { _rvFilter = b.dataset.rvFilter; rerender(); });
  const showR = host.querySelector('[data-rv-show-resolved]'); if (showR) showR.onclick = () => { _rvShowResolved = true; rerender(); };
  const hideR = host.querySelector('[data-rv-hide-resolved]'); if (hideR) hideR.onclick = () => { _rvShowResolved = false; rerender(); };
  const authorEl = host.querySelector('[data-rv-author]');
  if (authorEl) authorEl.onchange = () => reviewSetAuthor(authorEl.value);
  const addBtn = host.querySelector('[data-rv-add]');
  if (addBtn) addBtn.onclick = () => {
    const ta = host.querySelector('[data-rv-text]');
    if (authorEl) reviewSetAuthor(authorEl.value);
    const c = reviewAddComment(screen, { author: reviewGetAuthor(), role, text: ta.value });
    if (!c) { ta.focus(); return; }
    if (_rvFilter !== 'all' && _rvFilter !== 'open' && _rvFilter !== role) _rvFilter = 'all';
    _rvAfterChange(); rerender();
  };
  host.querySelectorAll('[data-rv-reply]').forEach(b => b.onclick = () => {
    _rvReplyTo = b.dataset.rvReply; rerender();
    const t = host.querySelector('[data-rv-reply-text]'); if (t) t.focus();
  });
  const cancel = host.querySelector('[data-rv-reply-cancel]'); if (cancel) cancel.onclick = () => { _rvReplyTo = null; rerender(); };
  const send = host.querySelector('[data-rv-reply-send]');
  if (send) send.onclick = () => {
    const t = host.querySelector('[data-rv-reply-text]');
    if (authorEl) reviewSetAuthor(authorEl.value);
    const c = reviewAddComment(screen, { author: reviewGetAuthor(), role, text: t.value, replyTo: send.dataset.rvReplySend });
    if (!c) { t.focus(); return; }
    _rvReplyTo = null; _rvAfterChange(); rerender();
  };
  host.querySelectorAll('[data-rv-toggle]').forEach(b => b.onclick = () => {
    const c = screen.comments.find(x => x.id === b.dataset.rvToggle);
    if (!c) return;
    if (authorEl) reviewSetAuthor(authorEl.value);
    reviewSetStatus(c, c.status === 'resolved' ? 'open' : 'resolved', reviewGetAuthor());
    _rvAfterChange(); rerender();
  });
  host.querySelectorAll('[data-rv-del]').forEach(b => b.onclick = () => {
    const id = b.dataset.rvDel;
    // smaže komentář i odpovědi na něj
    screen.comments = screen.comments.filter(x => x.id !== id && x.replyTo !== id);
    _rvAfterChange(); rerender();
  });
}

// ---- Odznaky do seznamů obrazovek / karet diagramu ----

// Vrátí element se stavem změny (C11) nebo null.
function reviewStatusBadgeEl(screen) {
  if (!_rvHighlightChanges) return null;
  const st = reviewScreenStatus(screen, APP.review);
  if (st !== 'new' && st !== 'changed') return null;
  const m = REVIEW_STATUS_META[st];
  const el = document.createElement('span');
  el.className = 'rv-chg-badge rv-chg-' + st;
  el.textContent = m.label;
  el.title = m.title;
  return el;
}
function reviewDecorateListItem(item, screen) {
  if (!item || !screen) return;
  const st = _rvHighlightChanges ? reviewScreenStatus(screen, APP.review) : null;
  item.classList.toggle('rv-chg-new', st === 'new');
  item.classList.toggle('rv-chg-changed', st === 'changed');
  const badge = reviewStatusBadgeEl(screen);
  if (badge) item.appendChild(badge);
  const open = reviewOpenCount(screen);
  if (open > 0) {
    const cb = document.createElement('span');
    cb.className = 'rv-count-badge';
    cb.textContent = '💬' + open;
    cb.title = open + ' otevřených připomínek';
    item.appendChild(cb);
  }
}

function reviewToggleHighlight(on) {
  _rvHighlightChanges = (on === undefined) ? !_rvHighlightChanges : !!on;
  document.querySelectorAll('[data-rv-hl-toggle]').forEach(cb => { cb.checked = _rvHighlightChanges; });
  document.body.classList.toggle('rv-hl-off', !_rvHighlightChanges);
  if (typeof renderScreenList === 'function') renderScreenList();
  if (typeof _simRenderScreenList === 'function' && document.getElementById('sim-sl-items')) _simRenderScreenList();
  if (typeof _editorMode !== 'undefined' && _editorMode === 'diagram') renderDiagram();
}

// Legenda + počty (C11) do kontejneru
function renderReviewLegend(host) {
  if (!host) return;
  const c = reviewStatusCounts(APP.screens, APP.review);
  const base = APP.review && APP.review.baseline;
  host.innerHTML = `
    <label class="rv-hl-label"><input type="checkbox" data-rv-hl-toggle ${_rvHighlightChanges ? 'checked' : ''} onchange="reviewToggleHighlight(this.checked)"> Zvýraznit změny</label>
    <span class="rv-legend-item"><i class="rv-dot rv-dot-new"></i>Nové ${c.new}</span>
    <span class="rv-legend-item"><i class="rv-dot rv-dot-changed"></i>Změněné ${c.changed}</span>
    <span class="rv-legend-base" title="${base ? _rvEsc('Přijato ' + _rvFmtTime(base.acceptedAt)) : 'Bez přijaté verze — nové = vytvořené ručně/ze šablony, importované = původní'}">
      ${base ? 'oproti: ' + _rvEsc(base.label || 'přijaté verzi') : 'oproti: importu'}</span>`;
}

// ---- B7/B8: stav projektu vedle menu Projekt (název souboru + uloženo / neuložené změny) ----
function updateProjectStateUi() {
  const el = document.getElementById('proj-state');
  if (!el) return;
  const dirty = (typeof _projectDirty !== 'undefined' && _projectDirty) || (typeof _autosaveDirty !== 'undefined' && _autosaveDirty);
  const file = (typeof _saveFileHandle !== 'undefined' && _saveFileHandle && _saveFileHandle.name) ? _saveFileHandle.name : null;
  const txt = (file || 'neuložený projekt') + (dirty ? ' • neuložené změny' : (file ? ' • uloženo' : ''));
  if (el.textContent !== txt) el.textContent = txt;
  el.classList.toggle('dirty', !!dirty);
}
if (typeof window !== 'undefined' && typeof setInterval === 'function') setInterval(updateProjectStateUi, 800);

// ---- C12: přijmout verzi a začít nové kolo ----
function openAcceptVersionModal() {
  const c = reviewStatusCounts(APP.screens, APP.review);
  const openTotal = APP.screens.reduce((n, s) => n + reviewOpenCount(s), 0);
  const resolvedTotal = APP.screens.reduce((n, s) => n + reviewThreads(s).filter(t => t.root.status === 'resolved').length, 0);
  const prev = APP.review && APP.review.baseline;
  const nextNo = (APP.review && APP.review.round ? APP.review.round : (prev ? 1 : 0)) + 1;
  document.getElementById('av-summary').innerHTML = `
    <li>Nové obrazovky: <b>${c.new}</b>, změněné: <b>${c.changed}</b> — po přijetí se označení vynuluje.</li>
    <li>Otevřené připomínky: <b>${openTotal}</b> (zůstanou otevřené), vyřešené: <b>${resolvedTotal}</b>.</li>
    ${prev ? `<li>Předchozí přijatá verze: ${_rvEsc(prev.label || '')} (${_rvFmtTime(prev.acceptedAt)})</li>` : ''}`;
  document.getElementById('av-label').value = 'Verze ' + nextNo;
  document.getElementById('av-archive').checked = true;
  openModal('accept-version-modal');
}

function confirmAcceptVersion() {
  const label = document.getElementById('av-label').value.trim() || null;
  const archive = document.getElementById('av-archive').checked;
  if (typeof _flushEditorSnapshot === 'function') _flushEditorSnapshot();
  reviewEnsureUids(APP.screens);
  const prevRound = (APP.review && APP.review.round) || (APP.review && APP.review.baseline ? 1 : 0);
  APP.review = APP.review || {};
  APP.review.baseline = reviewMakeBaseline(APP.screens, label);
  APP.review.round = prevRound + 1;
  if (archive) {
    // „načisto": vyřešená vlákna se archivují (zůstanou v projektu, v seznamu se nezobrazí)
    APP.screens.forEach(s => {
      const resolvedIds = new Set(reviewThreads(s).filter(t => t.root.status === 'resolved').map(t => t.root.id));
      if (!resolvedIds.size) return;
      s.commentsArchive = (s.commentsArchive || []).concat(
        (s.comments || []).filter(c => resolvedIds.has(c.id) || resolvedIds.has(c.replyTo)).map(c => Object.assign({}, c, { archivedIn: label })));
      s.comments = (s.comments || []).filter(c => !resolvedIds.has(c.id) && !resolvedIds.has(c.replyTo));
    });
  }
  if (typeof pushStructUndo === 'function') pushStructUndo();
  closeModal('accept-version-modal');
  _rvAfterChange();
  if (typeof showPropertyEmpty === 'function' && _editorMode === 'editor' && !APP.selectedCode) showPropertyEmpty();
  showToast('Verze přijata' + (label ? ': ' + label : '') + ' — začíná nové kolo připomínek');
}

// ---- Náměty A4: šířka pravého panelu diskuse v simulaci (táhlo, pamatuje se) ----
(function initSimReviewResizer() {
  const KEY = 'sde-sim-review-w';
  const apply = w => document.documentElement.style.setProperty('--sim-review-w', w + 'px');
  try { const saved = parseInt(localStorage.getItem(KEY), 10); if (saved >= 260) apply(saved); } catch (e) { /* bez localStorage */ }
  const bind = () => {
    const handle = document.getElementById('sim-review-resizer');
    const panel = document.getElementById('sim-comment-panel');
    if (!handle || !panel) return;
    handle.addEventListener('mousedown', ev => {
      ev.preventDefault();
      const startX = ev.clientX, startW = panel.getBoundingClientRect().width;
      const move = e => apply(Math.max(260, Math.min(window.innerWidth * 0.6, startW + (startX - e.clientX))));
      const up = () => {
        document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
        document.body.style.cursor = '';
        try { localStorage.setItem(KEY, String(Math.round(panel.getBoundingClientRect().width))); } catch (e) { /* ignore */ }
      };
      document.body.style.cursor = 'col-resize';
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
})();

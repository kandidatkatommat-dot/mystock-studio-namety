// ===== RECENT PROJECTS =====
// MRU seznam naposledy otevřených / uložených projektů. Ukládá pole
// FileSystemFileHandle do stejné IndexedDB jako save-handle-store.js
// (DB 'sde-meta', store 'handles'), pod klíčem 'recentProjects'.
// Sdílí _openHandleDb() a HANDLE_STORE ze save-handle-store.js → tento soubor se
// MUSÍ načítat až PO save-handle-store.js a PŘED import-export.js.
//
// Plnou cestu prohlížeč z bezpečnosti neexponuje; ukládáme handle + fileName +
// projectName + savedAt. Všechny async funkce jsou tolerantní k chybám
// (IndexedDB selže → [] / no-op), feature pak degraduje na prázdný seznam.

const RECENT_KEY = 'recentProjects';
const RECENT_MAX = 8;

// Pure: vlož newEntry na začátek, odstraň případnou existující shodu (matchIdx),
// ořež na RECENT_MAX. matchIdx = index existující shody (z isSameEntry) nebo -1.
// Nemutuje vstupní pole.
function _mruInsert(list, newEntry, matchIdx) {
  const next = list.slice();
  if (matchIdx >= 0) next.splice(matchIdx, 1);
  next.unshift(newEntry);
  return next.slice(0, RECENT_MAX);
}

async function _loadRecentProjects() {
  try {
    const db = await _openHandleDb();
    const list = await new Promise((resolve, reject) => {
      const tx = db.transaction(HANDLE_STORE, 'readonly');
      const req = tx.objectStore(HANDLE_STORE).get(RECENT_KEY);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror   = () => reject(req.error);
    });
    db.close();
    return Array.isArray(list) ? list : [];
  } catch (_) { return []; }
}

async function _saveRecentProjects(list) {
  try {
    const db = await _openHandleDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(HANDLE_STORE, 'readwrite');
      tx.objectStore(HANDLE_STORE).put(list, RECENT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error);
      tx.onabort    = () => reject(tx.error);
    });
    db.close();
  } catch (_) { /* silent — feature degraduje */ }
}

async function _pushRecentProject(handle, projectName) {
  if (!handle) return;
  try {
    const list = await _loadRecentProjects();
    // Najdi existující shodu přes nativní isSameEntry (stejný soubor na disku).
    let matchIdx = -1;
    for (let i = 0; i < list.length; i++) {
      try {
        if (list[i].handle && await handle.isSameEntry(list[i].handle)) { matchIdx = i; break; }
      } catch (_) { /* poškozený/nekompatibilní záznam ignoruj */ }
    }
    const entry = {
      handle,
      fileName: handle.name,
      projectName: projectName || null,
      savedAt: Date.now(),
    };
    await _saveRecentProjects(_mruInsert(list, entry, matchIdx));
  } catch (_) { /* silent */ }
}

async function _removeRecentProject(idx) {
  try {
    const list = await _loadRecentProjects();
    if (idx < 0 || idx >= list.length) return;
    await _saveRecentProjects(list.filter((_, i) => i !== idx));
  } catch (_) { /* silent */ }
}

async function _clearRecentProjects() {
  try { await _saveRecentProjects([]); } catch (_) { /* silent — konzistentní s ostatními */ }
}

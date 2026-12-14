// ===== SAVE HANDLE STORE =====
// IndexedDB CRUD pro FileSystemFileHandle "lastSaveHandle".
// Handle se ukládá do DB 'sde-meta', store 'handles'. Po reloadu stránky se načítá
// zpět do _saveFileHandle (memory). Chrome / Edge si umí strukturálně klonovat
// FileSystemFileHandle do IndexedDB; cesta jako string se z bezpečnosti neexponuje.
//
// Všechny funkce jsou tolerantní k chybám — pokud IndexedDB selže (private mode,
// kvóta, Firefox bez FSA API), vrací null / no-op. Feature pak degraduje na
// session-only chování.

const HANDLE_DB_NAME    = 'sde-meta';
const HANDLE_DB_VERSION = 1;
const HANDLE_STORE      = 'handles';
const HANDLE_KEY        = 'lastSaveHandle';

function _openHandleDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error('IndexedDB not available')); return; }
    const req = indexedDB.open(HANDLE_DB_NAME, HANDLE_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(HANDLE_STORE)) {
        db.createObjectStore(HANDLE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

async function _persistSaveHandle(handle) {
  try {
    const db = await _openHandleDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(HANDLE_STORE, 'readwrite');
      tx.objectStore(HANDLE_STORE).put(handle, HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error);
      tx.onabort    = () => reject(tx.error);
    });
    db.close();
  } catch (_) { /* silent — feature degraduje na session-only */ }
}

async function _loadPersistedSaveHandle() {
  try {
    const db = await _openHandleDb();
    const handle = await new Promise((resolve, reject) => {
      const tx = db.transaction(HANDLE_STORE, 'readonly');
      const req = tx.objectStore(HANDLE_STORE).get(HANDLE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror   = () => reject(req.error);
    });
    db.close();
    return handle || null;
  } catch (_) { return null; }
}

async function _clearPersistedSaveHandle() {
  try {
    const db = await _openHandleDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(HANDLE_STORE, 'readwrite');
      tx.objectStore(HANDLE_STORE).delete(HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error);
      tx.onabort    = () => reject(tx.error);
    });
    db.close();
  } catch (_) { /* silent */ }
}

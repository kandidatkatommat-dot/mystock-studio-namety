// ===== REVIEW (náměty KV-R16733) =====
//
// Čisté funkce (bez DOM) pro:
//   A) diskusi ke oknům — screen.comments[] (autor, role, čas, stav, odpovědi)
//   C) zvýraznění změn — screen.uid, screen.origin, APP.review.baseline
//   D) pravidla simulace — edge.simRule, item.simValidation
//
// Vše jsou PROJEKTOVÁ data: do XML/SQL se nic z toho nezapisuje (serializéry se nemění).
// screen.comment (jeden text) zůstává jako „Poznámka analytika" (popis okna — PDF, diagram);
// diskuse zákazník ↔ analytik žije výhradně v screen.comments[] a navzájem se nepřepisují.

const REVIEW_FORMAT_VERSION = 3;

function _reviewNewId(prefix) {
  const rnd = Math.random().toString(36).slice(2, 8);
  return prefix + '-' + Date.now().toString(36) + '-' + rnd;
}

// ---------- Stabilní identita obrazovky ----------

// Doplní chybějící uid a vyřeší duplicity (duplikovaná obrazovka nese uid zdroje → dostane nové).
// Vrací počet změněných obrazovek.
function reviewEnsureUids(screens) {
  const seen = new Set();
  let changed = 0;
  (screens || []).forEach(s => {
    if (!s) return;
    if (!s.uid || seen.has(s.uid)) { s.uid = _reviewNewId('scr'); changed++; }
    seen.add(s.uid);
    if (!Array.isArray(s.comments)) s.comments = [];
  });
  return changed;
}

// Pole, která patří jen projektu a musí přežít náhradu modelu (editace v XML/SQL panelu, import do okna).
const REVIEW_CARRY_FIELDS = ['uid', 'comments', 'origin'];
function reviewCarryProjectFields(fromModel, toModel) {
  if (!fromModel || !toModel) return toModel;
  REVIEW_CARRY_FIELDS.forEach(k => {
    if (fromModel[k] !== undefined && toModel[k] === undefined) toModel[k] = fromModel[k];
  });
  return toModel;
}

// Úprava v paneli XML/SQL nahradí celé okno modelom z textu. XML ani SQL nenesú údaje, ktoré žijú len
// v projekte (názov okna, poznámka analytika, ukážkové dáta, validácie simulácie…) – prenesieme ich zo
// starého modelu: na úrovni okna aj prvkov (párované podľa kódu). Prenáša sa len tam, kde nový model
// hodnotu nemá (null/undefined), takže nič z XML/SQL sa neprepíše.
const EDITOR_ONLY_SCREEN_FIELDS = ['screenName', 'comment', 'isStartScreen', 'ttsText', 'orientation'];
const EDITOR_ONLY_ITEM_FIELDS = ['comment', 'sampleValue', 'sampleRows', 'simValidation'];
function reviewCarryEditorFields(fromModel, toModel) {
  reviewCarryProjectFields(fromModel, toModel);
  if (!fromModel || !toModel) return toModel;
  EDITOR_ONLY_SCREEN_FIELDS.forEach(k => {
    if (fromModel[k] != null && toModel[k] == null) toModel[k] = fromModel[k];
  });
  const prevItems = new Map((fromModel.uiItems || []).map(i => [i.code, i]));
  (toModel.uiItems || []).forEach(it => {
    const prev = prevItems.get(it.code);
    if (!prev) return;
    EDITOR_ONLY_ITEM_FIELDS.forEach(k => {
      if (prev[k] != null && it[k] == null) it[k] = prev[k];
    });
  });
  return toModel;
}

function reviewMarkOrigin(screen, origin) {
  if (screen) screen.origin = origin;
  return screen;
}

// ---------- A) Diskuse ----------

const REVIEW_ROLES = {
  analyst:  { label: 'Analytik',  short: 'A' },
  customer: { label: 'Zákazník', short: 'Z' },
};

function reviewNowIso() { return new Date().toISOString(); }

function reviewAddComment(screen, { author, role, text, replyTo }, nowIso) {
  if (!screen) return null;
  const t = String(text || '').trim();
  if (!t) return null;
  if (!Array.isArray(screen.comments)) screen.comments = [];
  const ts = nowIso || reviewNowIso();
  const c = {
    id: _reviewNewId('c'),
    author: (author && String(author).trim()) || null,
    role: role === 'customer' ? 'customer' : 'analyst',
    text: t,
    createdAt: ts,
    updatedAt: ts,
    status: 'open',
    resolvedBy: null,
    resolvedAt: null,
    replyTo: replyTo || null,
  };
  screen.comments.push(c);
  return c;
}

function reviewSetStatus(comment, status, by, nowIso) {
  if (!comment) return;
  const ts = nowIso || reviewNowIso();
  comment.status = status === 'resolved' ? 'resolved' : 'open';
  comment.resolvedBy = comment.status === 'resolved' ? ((by && String(by).trim()) || null) : null;
  comment.resolvedAt = comment.status === 'resolved' ? ts : null;
  comment.updatedAt = ts;
}

// Kořenová vlákna (bez replyTo) chronologicky, každé s odpověďmi chronologicky.
// Stav vlákna = stav kořene (odpověď se neuzavírá samostatně).
function reviewThreads(screen) {
  const all = (screen && Array.isArray(screen.comments)) ? screen.comments.slice() : [];
  const byTime = (a, b) => String(a.createdAt).localeCompare(String(b.createdAt));
  const ids = new Set(all.map(c => c.id));
  const roots = all.filter(c => !c.replyTo || !ids.has(c.replyTo)).sort(byTime);
  return roots.map(r => ({ root: r, replies: all.filter(c => c.replyTo === r.id).sort(byTime) }));
}

function reviewOpenCount(screen) {
  return reviewThreads(screen).filter(t => t.root.status !== 'resolved').length;
}
function reviewTotalCount(screen) {
  return reviewThreads(screen).length;
}

// Sloučení komentářů z vrácené simulace / jiného projektu do aktuálních obrazovek.
// - obrazovka se páruje podle uid, jinak záložně podle ProcCode/názvu (matchFallback)
// - komentář se páruje podle id: nový → přidá se; existující → převezme se novější stav (updatedAt)
// - text existujícího komentáře se nepřepisuje (každý komentář má jednoho autora)
// - starší simulace (bez comments[]) vracely text v screen.comment → převezme se jako komentář zákazníka,
//   pokud se liší od naší poznámky
// Vrací { added, updated, screens: počet dotčených obrazovek, unmatched }.
function reviewMergeComments(currentScreens, returnedScreens, matchFallback) {
  const res = { added: 0, updated: 0, screens: 0, unmatched: 0 };
  const byUid = new Map();
  (currentScreens || []).forEach((s, i) => { if (s && s.uid) byUid.set(s.uid, i); });
  const usedLegacy = new Set();
  (returnedScreens || []).forEach(rs => {
    if (!rs) return;
    const hasThread = Array.isArray(rs.comments) && rs.comments.length > 0;
    const legacyText = (!Array.isArray(rs.comments) && rs.comment && String(rs.comment).trim()) ? String(rs.comment) : null;
    if (!hasThread && !legacyText) return;
    let idx = (rs.uid && byUid.has(rs.uid)) ? byUid.get(rs.uid) : -1;
    if (idx === -1 && typeof matchFallback === 'function') idx = matchFallback(currentScreens, rs);
    if (idx === -1) { res.unmatched++; return; }
    const target = currentScreens[idx];
    if (!Array.isArray(target.comments)) target.comments = [];
    let touched = false;
    if (hasThread) {
      const mine = new Map(target.comments.map(c => [c.id, c]));
      rs.comments.forEach(rc => {
        if (!rc || !rc.id) return;
        const ex = mine.get(rc.id);
        if (!ex) {
          target.comments.push(JSON.parse(JSON.stringify(rc)));
          res.added++; touched = true;
        } else if (String(rc.updatedAt || '') > String(ex.updatedAt || '')) {
          ex.status = rc.status; ex.resolvedBy = rc.resolvedBy; ex.resolvedAt = rc.resolvedAt;
          ex.updatedAt = rc.updatedAt;
          res.updated++; touched = true;
        }
      });
    } else if (legacyText && legacyText !== (target.comment || '') && !usedLegacy.has(idx)) {
      const dup = target.comments.some(c => c.text === legacyText.trim());
      if (!dup) {
        const c = reviewAddComment(target, { author: null, role: 'customer', text: legacyText });
        if (c) { c.legacy = true; res.added++; touched = true; }
      }
      usedLegacy.add(idx);
    }
    if (touched) res.screens++;
  });
  return res;
}

// ---------- C) Zvýraznění změn ----------

// Otisk obsahu okna = normalizované XML (to, co jde na server) + návrhové vlastnosti viditelné zákazníkovi.
function reviewFingerprint(screen) {
  let xml = '';
  try { xml = serializeXML(screen); } catch (_) { xml = JSON.stringify(screen.uiItems || []); }
  const norm = (typeof _normalizedXml === 'function') ? _normalizedXml(xml) : xml.replace(/>\s+</g, '><').trim();
  const extra = [screen.screenName || '', screen.ttsText || '', screen.orientation || ''].join('|');
  return norm + '§' + extra;
}

function reviewMakeBaseline(screens, label, nowIso) {
  const map = {};
  (screens || []).forEach(s => { if (s && s.uid) map[s.uid] = reviewFingerprint(s); });
  return { acceptedAt: nowIso || reviewNowIso(), label: label || null, screens: map };
}

// 'new' | 'changed' | 'same' | null (nelze určit — starý projekt bez baseline i bez origin)
function reviewScreenStatus(screen, review) {
  if (!screen) return null;
  const base = review && review.baseline;
  if (base && base.screens) {
    if (!screen.uid || !(screen.uid in base.screens)) return 'new';
    return base.screens[screen.uid] === reviewFingerprint(screen) ? 'same' : 'changed';
  }
  if (screen.origin === 'import') return 'same';
  if (screen.origin === 'manual' || screen.origin === 'template') return 'new';
  return null;
}

const REVIEW_STATUS_META = {
  new:     { label: 'Nové',   color: '#2f9e44', title: 'Nová obrazovka (není v přijaté verzi / nebyla importována)' },
  changed: { label: 'Změněno', color: '#e8590c', title: 'Obrazovka se změnila oproti přijaté verzi' },
  same:    { label: '',        color: null,      title: 'Beze změny' },
};

function reviewStatusCounts(screens, review) {
  const c = { new: 0, changed: 0, same: 0, unknown: 0 };
  (screens || []).forEach(s => { const st = reviewScreenStatus(s, review); c[st || 'unknown']++; });
  return c;
}

// ---------- D) Pravidla simulace ----------

const SIM_RULE_OPS = [
  { op: 'eq',       label: 'rovná se',            needsValue: true  },
  { op: 'neq',      label: 'nerovná se',          needsValue: true  },
  { op: 'contains', label: 'obsahuje',            needsValue: true  },
  { op: 'starts',   label: 'začíná na',           needsValue: true  },
  { op: 'regex',    label: 'odpovídá regulárnímu výrazu', needsValue: true },
  { op: 'ean',      label: 'je platný EAN (8/13)', needsValue: false },
  { op: 'numeric',  label: 'je číslo',            needsValue: false },
  { op: 'empty',    label: 'je prázdné',          needsValue: false },
  { op: 'notEmpty', label: 'není prázdné',        needsValue: false },
];
const SIM_RULE_OP_SHORT = { eq: '=', neq: '≠', contains: '∋', starts: 'začíná', regex: '~', ean: 'EAN ✓', numeric: 'číslo', empty: 'prázdné', notEmpty: 'vyplněno' };

function simEanValid(s) {
  const v = String(s == null ? '' : s).trim();
  if (!/^\d{8}$|^\d{13}$/.test(v)) return false;
  const digits = v.split('').map(Number);
  const check = digits.pop();
  // Váhy zprava: 3,1,3,1… (platí pro EAN-8 i EAN-13)
  let sum = 0;
  digits.reverse().forEach((d, i) => { sum += d * (i % 2 === 0 ? 3 : 1); });
  return (10 - (sum % 10)) % 10 === check;
}

function simEvalOp(op, actual, expected) {
  const a = actual == null ? '' : String(actual);
  const e = expected == null ? '' : String(expected);
  switch (op) {
    case 'eq':       return a.trim().toLowerCase() === e.trim().toLowerCase();
    case 'neq':      return a.trim().toLowerCase() !== e.trim().toLowerCase();
    case 'contains': return a.toLowerCase().includes(e.toLowerCase());
    case 'starts':   return a.trim().toLowerCase().startsWith(e.trim().toLowerCase());
    case 'regex':    try { return new RegExp(e).test(a); } catch (_) { return false; }
    case 'ean':      return simEanValid(a);
    case 'numeric':  return a.trim() !== '' && !isNaN(Number(a.trim().replace(',', '.')));
    case 'empty':    return a.trim() === '';
    case 'notEmpty': return a.trim() !== '';
    default:         return false;
  }
}

// rule: { kind:'input', screenUid?, itemCode, op, value } | { kind:'row', screenUid?, itemCode, column, op, value }
// ctx:  { inputs: { [itemCode]: string }            — poslední zadané hodnoty (napříč okny)
//         inputsByScreen: { [uid]: { [code]: str } } — hodnoty podle okna (kódy se mezi okny opakují)
//         row: { screenUid, itemCode, values:{[col]:string} } | null — naposledy vybraný řádek seznamu }
function simEvalRule(rule, ctx) {
  if (!rule || !rule.op) return true;
  ctx = ctx || {};
  if (rule.kind === 'row') {
    const row = ctx.row;
    if (!row || (rule.itemCode && row.itemCode !== rule.itemCode)) return false;
    if (rule.screenUid && row.screenUid && row.screenUid !== rule.screenUid) return false;
    return simEvalOp(rule.op, (row.values || {})[rule.column], rule.value);
  }
  const byScr = rule.screenUid && ctx.inputsByScreen && ctx.inputsByScreen[rule.screenUid];
  const v = (byScr && rule.itemCode in byScr) ? byScr[rule.itemCode] : (ctx.inputs || {})[rule.itemCode];
  return simEvalOp(rule.op, v, rule.value);
}

function simRuleSummary(rule) {
  if (!rule || !rule.op) return '';
  const subj = rule.kind === 'row' ? ('řádek.' + (rule.column || '?')) : (rule.itemCode || '?');
  const op = SIM_RULE_OP_SHORT[rule.op] || rule.op;
  const meta = SIM_RULE_OPS.find(o => o.op === rule.op);
  return (meta && meta.needsValue) ? `${subj} ${op} ${rule.value ?? ''}`.trim() : `${subj} ${op}`;
}

// Výběr přechodu podle pravidel. edges = hrany z tlačítka (v pořadí projektu).
// Vrací { edge } (jednoznačný), { choices: [...] } (bez pravidel — stávající dialog) nebo { none: true }.
function simPickEdge(edges, ctx) {
  const ruled = edges.filter(e => e.simRule && e.simRule.op);
  const plain = edges.filter(e => !(e.simRule && e.simRule.op));
  const hit = ruled.find(e => simEvalRule(e.simRule, ctx));
  if (hit) return { edge: hit };
  if (plain.length === 1) return { edge: plain[0] };
  if (plain.length > 1) return { choices: plain };
  return { none: true };
}

// Validace vstupů okna před odchodem (D14). Vrací první chybu { itemCode, message } nebo null.
function simValidateInputs(screen, inputs) {
  for (const item of (screen && screen.uiItems) || []) {
    if (item.type !== 'TextBoxItem' || !Array.isArray(item.simValidation)) continue;
    if (item.visible === false || item.visible === '0') continue;
    for (const r of item.simValidation) {
      if (!r || !r.op) continue;
      if (!simEvalOp(r.op, (inputs || {})[item.code], r.value)) {
        return { itemCode: item.code, message: (r.message && r.message.trim()) || `Neplatná hodnota v poli ${item.code}` };
      }
    }
  }
  return null;
}

// Tlačítka, která validaci nespouštějí (návrat / konec).
function simIsBackButton(screen, code) {
  const c = String(code || '').toLowerCase();
  if (c === 'button_esc' || c === 'button_end') return true;
  const r = screen && screen.menu && screen.menu.rightMenuButtonCode;
  return !!r && String(r).toLowerCase() === c && c !== 'button_ok';
}

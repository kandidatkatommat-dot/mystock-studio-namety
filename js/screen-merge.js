// ===== SCREEN_MERGE =====
// Sdílené pure helpery pro merge obrazovek při importu TA SQL logu a HTML logu.
// Určují, kdy se dvě okna stejného ProcCode sloučí do jedné obrazovky podle
// zvolené úrovně porovnání (mergeMode). Žádné side effects.
//
// mergeMode:
//   'proc'   — porovnává jen ProcCode (dnešní chování; XML se ignoruje)
//   'struct' — ProcCode + struktura prvků + přístupnost (enabled/visible/checked)
//   'xml'    — ProcCode + celé normalizované XML
//
// Závisí na parseXML() (js/xml-parser.js) — volá se až za běhu importu, po načtení
// všech skriptů, takže pořadí <script> tagů mezi parsery není kritické.

// Normalizace XML pro úroveň 'xml': odstraní whitespace MEZI tagy (pretty-print
// odsazení, nové řádky) + trim. Záměrně NEsahá na obsah uvnitř tagů ani na hodnoty
// atributů — pro 'celé XML' porovnání musí jakýkoli věcný rozdíl (i v hodnotách)
// zůstat zachován.
function _normalizedXml(xml) {
  if (!xml) return '';
  return String(xml)
    .replace(/>\s+</g, '><')
    .trim();
}

// Serializace přístupnostního atributu pro otisk:
// boolean → "1"/"0"; template string ($A:...) → ponecháno 1:1 a porovnává se literálně
// (shodný template = shodné, odlišné templaty = odlišné). V importovaných logách jsou
// hodnoty obvykle už rozlišené na "1"/"0"; template řetězce se vyskytují jen výjimečně.
function _accStr(v) {
  if (v === true) return '1';
  if (v === false) return '0';
  return String(v);
}

// Kanonický otisk struktury + přístupnosti. Naparsuje XML přes parseXML() a poskládá
// řetězec z:
//   - UI prvků v pořadí: type:code:enabled:visible (+ kódy sloupců u ListView)
//   - položek menu v pořadí: code:enabled:checked
// Ignoruje text, barvy, font, hodnoty polí, šířky sloupců, confirm*.
function _structFingerprint(xml) {
  if (!xml) return '<no-xml>';
  let model;
  try { model = parseXML(xml); }
  catch (e) { return '<parse-error>'; }

  const parts = [];
  for (const it of (model.uiItems || [])) {
    let p = it.type + ':' + it.code + ':' + _accStr(it.enabled) + ':' + _accStr(it.visible);
    if (it.type === 'ListViewItem' && Array.isArray(it.columns)) {
      p += ':cols=' + it.columns.map(c => c.code).join(',');
    }
    parts.push(p);
  }
  parts.push('--menu--');
  for (const mi of (model.menu && model.menu.menuItems ? model.menu.menuItems : [])) {
    parts.push(mi.code + ':' + _accStr(mi.enabled) + ':' + _accStr(mi.checked));
  }
  return parts.join('|');
}

// Vrátí merge-klíč okna dle úrovně. Stejný klíč = sloučit do jedné obrazovky.
function _screenMergeKey(procName, xml, mergeMode) {
  switch (mergeMode) {
    case 'xml':    return procName + '|' + _normalizedXml(xml);
    case 'struct': return procName + '|' + _structFingerprint(xml);
    case 'proc':
    default:       return procName;
  }
}

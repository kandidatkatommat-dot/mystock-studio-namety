// Režim ukážok pre prezentáciu námetov KV-R16733.
// Aktivuje sa len parametrom v adrese, napr. index.html?ukazka=N05. Bez neho nerobí nič
// (ani v exportovanej simulácii). Načíta ukážkový projekt „Vratky", doplní umelé komentáre
// a stav pre konkrétny námet, otvorí správne miesto v aplikácii a ukáže panel s návodom.
// Ukážka nič neukladá: autosave je vypnutý, pripomienky zákazníka sa pri každom otvorení vynulujú.
(function () {
  if (typeof window === 'undefined' || window.SIM_ONLY) return;
  const params = new URLSearchParams(location.search);
  const ID = (params.get('ukazka') || '').toUpperCase();
  if (!ID) return;

  const BASE = 'prezentacia/demo/';
  const LIST = 'prezentacia/ukazky.html';
  const ANALYTIK = 'Tomáš Mucha', ZAKAZNIK = 'Jana Nováková', ZAKAZNIK2 = 'Petr Dvořák';
  const DAY = 864e5;
  const ago = d => new Date(Date.now() - d * DAY).toISOString();

  // Obrazovky ukážky (indexy v projekte)
  const S = { SEZNAM: 0, EAN: 1, MNOZSTVI: 2, STAV: 3, LOKACE: 4, REKLAMACE: 5, HOTOVO: 6 };
  const EDGE_RADEK = 1;    // Seznam vratek → Důvod reklamace (podmienka na riadok)
  const EDGE_UZEL = 8;     // uzol „Stav OK?" → Lokace (podmienka na zadanú hodnotu)

  function loadYaml(file) {
    const x = new XMLHttpRequest();
    x.open('GET', BASE + file, false);   // synchrónne: projekt musí byť pripravený pred štartom aplikácie
    x.send();
    if (x.status && x.status !== 200) throw new Error('Nepodarilo sa načítať ' + file + ' (' + x.status + ')');
    return _parseYaml(x.responseText);
  }

  function add(scr, who, text, daysAgo, parent) {
    const author = who === 'A' ? ANALYTIK : who === 'Z2' ? ZAKAZNIK2 : ZAKAZNIK;
    return reviewAddComment(scr, { author, role: who === 'A' ? 'analyst' : 'customer', text, replyTo: parent ? parent.id : null }, ago(daysAgo));
  }
  function resolve(c, who, daysAgo) {
    reviewSetStatus(c, 'resolved', who === 'A' ? ANALYTIK : who === 'Z2' ? ZAKAZNIK2 : ZAKAZNIK, ago(daysAgo));
  }

  // Bohatá diskusia naprieč oknami – rovnaká pre väčšinu ukážok komentárov
  function seedDiskusia(p) {
    const s = p.screens;
    s.forEach(x => { x.comments = []; });
    let c = add(s[S.SEZNAM], 'A', 'Mají se zobrazovat i vratky z e-shopu, nebo jen z prodejen?', 3.2);
    add(s[S.SEZNAM], 'Z', 'Obojí. Vratky z e-shopu prosím odlišit ikonou nebo barvou.', 2.1, c);
    add(s[S.SEZNAM], 'A', 'Rozumím, doplníme sloupec „Zdroj" (Prodejna / E-shop).', 1.9, c);
    add(s[S.SEZNAM], 'Z2', 'Řadit prosím od nejstarší vratky, ať nic nezapadne.', 0.9);

    c = add(s[S.EAN], 'A', 'Prosím potvrďte, zda se skenuje EAN z obalu, nebo z dodacího listu.', 3.1);
    add(s[S.EAN], 'Z', 'Z obalu. Když chybí, skladník zadá EAN ručně.', 2.0, c);
    add(s[S.EAN], 'Z', 'Při špatném EAN by čtečka měla i pípnout, ne jen ukázat hlášku.', 1.4);

    add(s[S.MNOZSTVI], 'Z2', 'Může skladník vrátit jen část kusů z jedné řádky dokladu?', 1.1);

    c = add(s[S.STAV], 'A', 'Stačí dvě volby OK / POŠK, nebo chcete i „částečně poškozeno"?', 3.0);
    add(s[S.STAV], 'Z2', 'Souhlasí, stačí OK / POŠK.', 2.2, c);
    resolve(c, 'A', 2.0);
    c = add(s[S.STAV], 'Z', 'Prosíme doplnit i stav „Chybí příslušenství".', 0.8);
    add(s[S.STAV], 'A', 'Doplníme jako důvod reklamace na dalším okně, ne jako třetí stav.', 0.5, c);

    c = add(s[S.REKLAMACE], 'Z', 'V číselníku chybí důvod „Chybí příslušenství".', 1.0);
    add(s[S.REKLAMACE], 'A', 'Doplněno do číselníku jako kód R4.', 0.6, c);
    resolve(c, 'Z', 0.4);
    odsuhlasene(p);
    return p;
  }

  // Projekt je odsúhlasený ako „Verze 1" – okná nesvietia ako nové (to ukazujú len č. 11 a 12)
  function odsuhlasene(p) {
    p.review = { baseline: reviewMakeBaseline(p.screens, 'Verze 1', ago(5)), round: 1 };
  }

  // Jednoduchá diskusia – len otázky analytika (stav pred odpoveďou zákazníka)
  function seedLenAnalytik(p) {
    p.screens.forEach(x => { x.comments = []; });
    add(p.screens[S.EAN], 'A', 'Prosím potvrďte, zda se skenuje EAN z obalu, nebo z dodacího listu.', 1.2);
    add(p.screens[S.STAV], 'A', 'Stačí dvě volby OK / POŠK, nebo chcete i „částečně poškozeno"?', 1.1);
    odsuhlasene(p);
    return p;
  }

  // C: odsúhlasená „Verze 1", potom analytik jedno okno zmenil a jedno pridal
  function seedZmeny(p) {
    seedDiskusia(p);
    const zmenene = p.screens[S.MNOZSTVI];
    zmenene.screenName = 'Zadání vráceného množství';
    zmenene.ttsText = 'Zadejte vrácené množství v kusech.';
    delete p.review.baseline.screens[p.screens[S.REKLAMACE].uid];   // okno pribudlo po prijatí verzie 1
    return p;
  }

  function startSimNa(idx) {
    _simHistory = [];
    _simResetCtx();
    _simScreenIdx = idx;
    _simCurrentRef = { type: 'screen', id: idx };
    _simRender();
  }
  function otvorMenuProjekt() {
    setTimeout(() => toggleBtnGroup('project-group'), 50);
  }

  // ---------------- Ukážky: jedna na každý námet ----------------
  const U = [
    { id: 'N01', nazov: 'č. 1 · Identifikácia autora komentára', pohlad: 'zakaznik', okno: S.EAN,
      seed: seedDiskusia, autor: '',
      kroky: ['Vpravo dole je pole <b>Nový komentář</b> s menom – zatiaľ prázdne.',
              'Napíš meno, napr. <i>Jana Nováková</i>, a pridaj pripomienku.',
              'Pri pripomienke je meno, rola <b>Zákazník</b> a čas. Meno si prehliadač zapamätá.'],
      ciel: '#sim-comment-panel' },
    { id: 'N01A', nazov: 'č. 1 · Komentár analytika', pohlad: 'analytik', rezim: 'editor', okno: S.MNOZSTVI,
      seed: seedDiskusia, po: () => setTimeout(() => {
        const f = document.querySelector('[data-review-section] .rv-new');
        if (f) { f.id = 'ukz-rv-new'; f.scrollIntoView({ block: 'center' }); }
      }, 250),
      kroky: ['Editor analytika, okno <i>Zadání množství</i>. Vpravo je <b>Diskuse k oknu</b> s otázkou zákazníka Petra Dvořáka.',
              'Dole je <b>Nový komentář jako analytik</b>, meno <i>Tomáš Mucha</i> je predvyplnené.',
              'Napíš otázku, napr. <i>Má se množství předvyplnit z dokladu?</i>, a klikni <b>Přidat komentář</b> – pribudne s modrým štítkom <b>ANALYTIK</b> a časom.',
              'Pri otázke zákazníka klikni <b>Odpovědět</b> a odpíš mu – odpoveď sa zaradí pod jeho komentár.',
              'Ďalší krok: <b>Export → Export simulace…</b> vyrobí súbor pre zákazníka. Ako to uvidí on: <a href="?ukazka=N02">ukážka č. 2</a>.'],
      ciel: '#ukz-rv-new' },
    { id: 'N02', nazov: 'č. 2 · Oddelenie komentárov analytika a zákazníka', pohlad: 'zakaznik', okno: S.EAN,
      seed: seedDiskusia,
      kroky: ['Hore je <b>Poznámka analytika k oknu</b> – zákazník ju len číta, nemôže ju prepísať.',
              'Pod ňou diskusia: otázka analytika a odpoveď zákazníka, každá s farbou role.',
              'Prepni filter <b>Od analytika</b> / <b>Moje připomínky</b>.',
              '„Smazat" je len pri vlastných záznamoch.'],
      ciel: '#sim-comment-panel' },
    { id: 'N03', nazov: 'č. 3 · Dátum a čas pri komentári', pohlad: 'zakaznik', okno: S.SEZNAM,
      seed: seedDiskusia,
      kroky: ['Každý záznam má dátum a čas vzniku – diskusia je zoradená podľa času.',
              'Odpovede sú pod pôvodným komentárom: otázka pred 3 dňami, odpoveď zákazníka, doplnenie analytika.',
              'Pridaj komentár – dostane aktuálny čas.'],
      ciel: '#sim-comment-panel' },
    { id: 'N04', nazov: 'č. 4 · Panel komentárov vpravo', pohlad: 'zakaznik', okno: S.STAV,
      seed: seedDiskusia,
      kroky: ['Diskusia je v pravom stĺpci na celú výšku okna, telefón zostáva v strede.',
              'Chyť ľavý okraj panelu a ťahaj – šírka sa zapamätá.',
              'Pôvodne bolo jedno malé pole pod telefónom.'],
      ciel: '#sim-comment-panel' },
    { id: 'N05', nazov: 'č. 5 · Vlákna a počty pripomienok', pohlad: 'analytik', rezim: 'diagram',
      seed: seedDiskusia,
      kroky: ['Na kartách v diagrame aj v zozname okien je odznak s <b>počtom otvorených</b> pripomienok.',
              'Prepni na <b>Editor</b> a klikni na okno <i>Seznam vratek</i>: vpravo je vlákno s odpoveďami.',
              'Na <i>Důvod reklamace</i> je 0 – jediné vlákno je vyriešené.'],
      ciel: '#diagram-area' },
    { id: 'N06', nazov: 'č. 6 · Stav „vyriešené"', pohlad: 'zakaznik', okno: S.STAV,
      seed: seedDiskusia,
      kroky: ['Vlákno o voľbách OK / POŠK je <b>Vyřešeno</b> – s menom a časom, kto ho vyriešil.',
              'Kliknutím na <b>Zobrazit vyřešené</b> ho ukážeš alebo skryješ.',
              'Druhé vlákno vyrieš tlačidlom <b>Vyřešit</b>, potom ho môžeš <b>Znovu otevřít</b>.'],
      ciel: '#sim-comment-panel' },
    { id: 'N06B', nazov: 'č. 1–6 · Návrat pripomienok k analytikovi', pohlad: 'analytik', rezim: 'editor', okno: S.EAN,
      subor: 'vratky-analytik.yaml', seed: null,
      kroky: ['Projekt analytika: má len svoje dve otázky.',
              'Stiahni <a href="' + BASE + 'vratky-od-zakaznika.yaml" download>vratky-od-zakaznika.yaml</a> (súbor, ktorý poslal zákazník).',
              '<b>Import → Importovat připomínky ze simulace</b> a vyber stiahnutý súbor.',
              'Hláška <b>nové 3, aktualizované 1</b>. Nič sa neprepísalo; druhý import nepridá nič.'],
      ciel: '#import-group' },
    { id: 'N07', nazov: 'č. 7 · „Stáhnout projekt" vs. „Načíst projekt"', pohlad: 'analytik', rezim: 'editor', okno: S.SEZNAM,
      seed: seedDiskusia, po: otvorMenuProjekt,
      kroky: ['Menu <b>Projekt</b> je otvorené.',
              '„Načíst projekt" je teraz <b>Otevřít projekt…</b>, „Stáhnout projekt" je <b>Stáhnout kopii projektu (.yaml)</b>.',
              'Zákazník v simulácii vidí jediné tlačidlo <b>Odeslat připomínky</b> – pozri ukážku č. 1.'],
      ciel: '#project-group' },
    { id: 'N08', nazov: 'č. 8 · Práca s projektom vľavo ako vo Worde', pohlad: 'analytik', rezim: 'editor', okno: S.SEZNAM,
      seed: seedDiskusia, spinavy: true, po: otvorMenuProjekt,
      kroky: ['Všetko k súboru je v menu <b>Projekt</b> úplne vľavo: hore Nový / Otevřít / Nedávné, pod tým oddiely <i>Uložení</i> a <i>Připomínkové řízení</i>.',
              'Vedľa menu je názov súboru a stav <b>neuložené změny</b>.',
              'Skratky zostali: Ctrl+S uloží, Ctrl+O otvorí.'],
      ciel: '#project-group' },
    { id: 'N09', nazov: 'č. 9 · Orientácia obrazovky', pohlad: 'analytik', rezim: 'editor', okno: S.LOKACE,
      seed: seedDiskusia,
      kroky: ['Nad telefónom je prepínač <b>Na výšku / Na šírku</b>.',
              'Klikni <b>Na šírku</b> – zariadenie sa otočí, pole v lište sa zosúladí.',
              'Pre obrazovky typu 200 je prepínač zablokovaný (sú vždy na šírku).'],
      ciel: '#orient-switch' },
    { id: 'N10', nazov: 'č. 10 · Nový projekt s výberom', pohlad: 'analytik', rezim: 'editor', okno: S.SEZNAM,
      seed: seedDiskusia, spinavy: true, po: () => setTimeout(newProject, 80),
      kroky: ['<b>Nový projekt…</b> otvorí jeden dialóg: názov a výber, ako začať.',
              'Prázdny, zo šablóny, z Mermaid, z TA SQL logu, z HTML logu alebo otvoriť existujúci.',
              'Hore je varovanie o neuložených zmenách s odkazom na uloženie.',
              'Dialóg zavri krížikom – ukážka zostane.'],
      ciel: '#new-project-modal .modal' },
    { id: 'N11', nazov: 'č. 11 · Farebne nové a zmenené okná', pohlad: 'analytik', rezim: 'diagram',
      seed: seedZmeny, po: () => setTimeout(diagramFit, 120),
      kroky: ['Po prijatí <b>Verze 1</b> analytik zmenil okno <i>Zadání množství</i> a pridal <i>Důvod reklamace</i>.',
              'Zelený rámik = <b>nové</b>, oranžový = <b>zmenené</b>. Legenda ukazuje počty a verziu.',
              'Prepínač <b>Zvýraznit změny</b> farby vypne.',
              'To isté vidí zákazník v simulácii – ukážka <a href="?ukazka=N11Z">č. 11 u zákazníka</a>.'],
      ciel: '#diag-review-legend' },
    { id: 'N11Z', nazov: 'č. 11 · Zmeny v simulácii u zákazníka', pohlad: 'zakaznik', okno: S.MNOZSTVI,
      seed: seedZmeny,
      kroky: ['V zozname okien vľavo je pásik a štítok <b>NOVÉ</b> / <b>ZMĚNĚNO</b>.',
              'Zákazník hneď vie, čo má v tomto kole pozrieť.',
              'Legenda hore ukazuje, oproti ktorej verzii sa porovnáva.'],
      ciel: '#sim-screen-list' },
    { id: 'N12', nazov: 'č. 12 · Prijať verziu a začať nové kolo', pohlad: 'analytik', rezim: 'diagram',
      seed: seedZmeny, po: () => setTimeout(() => { diagramFit(); openAcceptVersionModal(); }, 120),
      kroky: ['Dialóg ukazuje súhrn: koľko okien je nových, zmenených, koľko pripomienok je otvorených a vyriešených.',
              'Zadaj označenie (<i>Verze 2</i>) a nechaj zaškrtnutý archív vyriešených.',
              'Po potvrdení zvýraznenie zmizne – nové kolo začína načisto.',
              'Ctrl+Z prijatie vráti.'],
      ciel: '#accept-version-modal .modal' },
    { id: 'N13', nazov: 'č. 13 · Vetvenie podľa zadanej hodnoty', pohlad: 'zakaznik', okno: S.STAV,
      seed: seedLenAnalytik,
      kroky: ['Do poľa <b>Stav</b> napíš <code>POŠK</code> a stlač Enter.',
              'Rozhodovací uzol „Stav OK?" ukáže, ako rozhodol, a ide na <i>Důvod reklamace</i>.',
              'Vráť sa <b>Zpět</b>, napíš <code>OK</code> – pokračuje na <i>Lokace naskladnění</i>.',
              'Ako sa to nastavuje: <a href="?ukazka=N13E">podmienka na šípke</a>.'],
      ciel: '#sim-pda-wrap' },
    { id: 'N13E', nazov: 'č. 13 · Nastavenie podmienky na šípke', pohlad: 'analytik', rezim: 'diagram',
      seed: seedLenAnalytik, po: () => setTimeout(() => _openEdgeEditModal(EDGE_UZEL), 150),
      kroky: ['Úprava šípky „ano" z uzla <i>Stav OK?</i>.',
              'Slovný popis zostal, pribudla <b>Podmínka pro simulaci</b>: pole <i>Kontrola stavu · Stav</i> = <code>OK</code>.',
              'Šípka bez podmienky (<i>ne</i>) je výchozia cesta.'],
      ciel: '#diag-edge-edit-modal .modal' },
    { id: 'N14', nazov: 'č. 14 · Chybové hlášky v simulácii', pohlad: 'zakaznik', okno: S.EAN,
      seed: seedLenAnalytik,
      kroky: ['Napíš zlý EAN <code>1234567890123</code> a stlač Enter.',
              'Na telefóne vyskočí hláška <b>„Zadali jste špatný EAN"</b> a okno sa nezmení.',
              'Správny EAN <code>8594001234561</code> pustí ďalej.',
              'Na okne <i>Lokace</i> skús <code>B7</code> – hláška o tvare <code>A01-03</code>. Tlačidlo Zpět nekontroluje.',
              'Nastavenie: <a href="?ukazka=N14E">validácia v paneli vlastností</a>.'],
      ciel: '#sim-pda-wrap' },
    { id: 'N14E', nazov: 'č. 14 · Nastavenie validácie poľa', pohlad: 'analytik', rezim: 'editor', okno: S.EAN,
      seed: seedLenAnalytik, po: () => setTimeout(() => {
        selectItem('Edit_text_1');
        setTimeout(() => {
          const t = [...document.querySelectorAll('#prop-panel .prop-section-title')].find(e => /validace vstupu/.test(e.textContent));
          if (t) { t.parentElement.id = 'ukz-validace'; t.scrollIntoView({ block: 'start' }); }
        }, 150);
      }, 150),
      kroky: ['Vybrané je pole EAN. Vpravo v paneli vlastností je sekcia <b>Simulace – validace vstupu</b>.',
              'Pravidlá: <i>není prázdné</i> a <i>je platný EAN (8/13)</i>, každé s vlastnou hláškou.',
              'Hlášky sa dostanú aj do PDF ako zadanie pre vývoj.'],
      ciel: '#ukz-validace' },
    { id: 'N15', nazov: 'č. 15 · Výber riadku zoznamu vedie inou vetvou', pohlad: 'zakaznik', okno: S.SEZNAM,
      seed: seedLenAnalytik,
      kroky: ['Klikni na riadok <b>VR-26-0413 · Poškozeno</b> – ide rovno na <i>Důvod reklamace</i>.',
              'Klikni <b>Reset</b> a vyber iný riadok (Nepoškozeno) – ide na <i>Sken EAN zboží</i>.',
              'Nastavenie: <a href="?ukazka=N15E">podmienka na vybraný riadok</a>.'],
      ciel: '#sim-pda-wrap' },
    { id: 'N15E', nazov: 'č. 15 · Nastavenie podmienky na riadok', pohlad: 'analytik', rezim: 'diagram',
      seed: seedLenAnalytik, po: () => setTimeout(() => _openEdgeEditModal(EDGE_RADEK), 150),
      kroky: ['Šípka „poškozená" zo <i>Seznam vratek</i>.',
              'Podmienka: <b>vybraný řádek · Stav</b> = <code>Poškozeno</code>.',
              'Ostatné riadky idú šípkou bez podmienky.'],
      ciel: '#diag-edge-edit-modal .modal' },
  ];
  window.UKAZKY = U.map(u => ({ id: u.id, nazov: u.nazov }));

  const u = U.find(x => x.id === ID);
  if (!u) { console.warn('Neznáma ukážka', ID); return; }

  // ---------------- Projekt pre ukážku ----------------
  let project;
  try {
    project = loadYaml(u.subor || 'vratky-ukazka.yaml');
    if (u.seed) u.seed(project);
    project.projectName = 'Vratky – ukážka ' + u.id;
  } catch (e) {
    console.error('Ukážka: ' + e.message);
    return;
  }

  try {
    if (u.autor !== undefined) localStorage.removeItem('sde-author');
    else localStorage.setItem('sde-author', u.pohlad === 'zakaznik' ? ZAKAZNIK : ANALYTIK);
  } catch (_) {}

  // Ukážka nič neukladá do prehliadača
  window._scheduleAutosave = function () {};

  if (u.pohlad === 'zakaznik') {
    // Rovnaký štart ako exportovaná simulácia u zákazníka
    window.SIM_ONLY = true;
    window.SIM_INCLUDE_DIAGRAM = false;
    window.__SIM_RUNTIME_BUILT_AT__ = 'ukazka';
    window.__SIM_PROJECT__ = project;
    try { localStorage.removeItem('sde-sim-review:' + project.projectName + ':ukazka'); } catch (_) {}
    window.addEventListener('beforeunload', () => { window._rvSimDirty = false; }, true);
  } else {
    window._checkAutosaveOnInit = async function () {
      init();
      _restoring = true;
      try { _applyProjectData(project); } finally { _restoring = false; }
      _projectDirty = !!u.spinavy;
      setEditorMode(u.rezim || 'editor');
      if (u.okno != null && (u.rezim || 'editor') === 'editor') switchScreen(u.okno);
      setTimeout(dokonci, 200);
    };
  }

  function dokonci() {
    if (u.pohlad === 'zakaznik' && u.okno != null) startSimNa(u.okno);
    if (u.po) u.po();
    setTimeout(zvyrazni, 400);
  }
  if (u.pohlad === 'zakaznik') {
    // _bootSimOnly beží synchrónne pri štarte, potom nastavíme okno a návod
    window.addEventListener('load', () => setTimeout(dokonci, 100));
  }

  // ---------------- Panel s návodom ----------------
  function zvyrazni() {
    document.querySelectorAll('.ukz-ciel').forEach(e => e.classList.remove('ukz-ciel'));
    const el = u.ciel && document.querySelector(u.ciel);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const naOkraji = r.left < 8 || r.top < 8 || r.right > innerWidth - 8 || r.bottom > innerHeight - 8;
    el.style.outlineOffset = naOkraji ? '-3px' : '3px';   // pri okraji okna dovnútra, inak by sa orezal
    el.classList.add('ukz-ciel');
  }

  // Krátke označenie do navigácie panela: „č. 5", „č. 13 · nastavenie"…
  function kratko(x) {
    const no = x.nazov.split(' · ')[0];
    if (/E$/.test(x.id)) return no + ' · nastavenie';
    if (/Z$/.test(x.id)) return no + ' · zákazník';
    if (x.id === 'N06B') return 'návrat pripomienok';
    return no;
  }

  function panel() {
    const i = U.indexOf(u);
    const prev = U[i - 1], next = U[i + 1];
    const [no, ...rest] = u.nazov.split(' · ');
    const css = document.createElement('style');
    // Vzhľad podľa lišty aplikácie: tmavé pozadie #2d3748/#1a202c, oranžová #F38F24, systémové písmo
    css.textContent = `
      #ukz { position: fixed; left: 12px; bottom: 12px; z-index: 2147483000; width: 320px; max-width: calc(100vw - 24px);
        max-height: calc(100vh - 90px); display: flex; flex-direction: column;
        background: #2d3748; color: #e2e8f0; border: 1px solid #4a5568; border-left: 4px solid #F38F24; border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0,0,0,.55); font: 13px/1.45 system-ui, sans-serif; }
      #ukz .hd { display: flex; align-items: flex-start; gap: 8px; padding: 9px 10px 6px 12px; }
      #ukz .hd div { flex: 1; }
      #ukz .tag { display: block; font-size: 10.5px; font-weight: 700; color: #F38F24; text-transform: uppercase; letter-spacing: .05em; margin-bottom: 2px; }
      #ukz .hd b { display: block; font-size: 14px; color: #fff; line-height: 1.3; }
      #ukz .hd b span { color: #F38F24; }
      #ukz button { flex: none; border: 1px solid #4a5568; background: #1a202c; color: #cbd5e0; border-radius: 4px; width: 26px; height: 24px; cursor: pointer; font: 600 14px/1 system-ui, sans-serif; }
      #ukz button:hover { color: #fff; border-color: #F38F24; }
      #ukz ol { margin: 0; padding: 2px 14px 8px 30px; overflow-y: auto; }
      #ukz li { margin: 4px 0; }
      #ukz li::marker { color: #F38F24; font-weight: 700; }
      #ukz li b { color: #fff; }
      #ukz code { background: #1a202c; color: #fbd38d; padding: 0 4px; border-radius: 3px; font-size: 12px; }
      #ukz a { color: #fbb162; }
      #ukz nav { display: flex; flex-wrap: wrap; gap: 4px 6px; justify-content: space-between; align-items: center; padding: 7px 12px 8px; border-top: 1px solid #4a5568; font-size: 12px; background: #262f40; border-radius: 0 0 8px 0; }
      #ukz nav a { text-decoration: none; white-space: nowrap; }
      #ukz nav a:hover { text-decoration: underline; }
      #ukz nav .mid { color: #718096; order: 3; width: 100%; text-align: center; padding-top: 4px; border-top: 1px dashed #4a5568; }
      #ukz.zbalene ol, #ukz.zbalene nav, #ukz.zbalene .tag { display: none; }
      .ukz-ciel { outline: 3px solid #F38F24 !important; animation: ukzPuls 1.4s ease-out 3; }
      @keyframes ukzPuls { 0% { outline-color: rgba(243,143,36,1); } 50% { outline-color: rgba(243,143,36,.25); } 100% { outline-color: rgba(243,143,36,1); } }`;
    document.head.appendChild(css);
    const d = document.createElement('div');
    d.id = 'ukz';
    d.setAttribute('role', 'complementary');
    d.setAttribute('aria-label', 'Návod k ukážke');
    d.innerHTML = `
      <div class="hd"><div>
        <span class="tag">Ukážka · ${u.pohlad === 'zakaznik' ? 'pohľad zákazníka' : 'pohľad analytika'}</span>
        <b><span>${no}</span> · ${rest.join(' · ')}</b></div>
        <button type="button" id="ukz-zbal" title="Zbaliť / rozbaliť návod" aria-expanded="true">–</button></div>
      <ol>${u.kroky.map(k => '<li>' + k + '</li>').join('')}</ol>
      <nav>
        <span>${prev ? `<a href="?ukazka=${prev.id}" title="${prev.nazov}">← ${kratko(prev)}</a>` : ''}</span>
        <span class="mid"><a href="${LIST}">Zoznam</a> · <a href="?ukazka=${u.id}">Znova</a> · <a href="#" id="ukz-ukaz">Ukázať kde</a></span>
        <span>${next ? `<a href="?ukazka=${next.id}" title="${next.nazov}">${kratko(next)} →</a>` : ''}</span>
      </nav>`;
    document.body.appendChild(d);
    const zb = d.querySelector('#ukz-zbal');
    zb.onclick = () => { const z = d.classList.toggle('zbalene'); zb.textContent = z ? '+' : '–'; zb.setAttribute('aria-expanded', String(!z)); };
    d.querySelector('#ukz-ukaz').onclick = e => { e.preventDefault(); zvyrazni(); };
  }
  if (document.body) panel(); else document.addEventListener('DOMContentLoaded', panel);
})();

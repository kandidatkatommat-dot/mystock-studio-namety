# mySTOCK Studio – analýza funkcionality

Stav: 14. 12. 2026. Analyzovaná verzia je kópia `K:\…\mySTOCK Studio - Design obrazovek mobilního klienta\Aktuální verze` (súbory zo 17. 9. 2026).
Pracovná kópia: `C:\claude\mystock-studio`. Prvý git commit obsahuje nezmenený originál. **Originál na K: sa nemení.**

Analýza vychádza z čítania kódu a z overenia v bežiacej aplikácii (Edge, Claude in Chrome, ukážkový projekt s 3 obrazovkami, podmienkou a 7 prechodmi).

---

## 1. Čo nástroj robí

mySTOCK Studio je webový návrhár obrazoviek mobilného klienta mySTOCK (PDA/Android, ale aj tablet „Screen 200“). Vedie od návrhu k výstupu pre server:

1. **Editor**: návrh jednej obrazovky (okna) na makete PDA. Prvky, menu, vlastnosti, ukážkové dáta.
2. **Diagram**: graf procesu. Obrazovky ako náhľady, prechody z tlačidiel, logické uzly (proces, podmienka) a aliasy.
3. **Simulácia**: preklikanie procesu podľa diagramu, komentáre k oknám a čítaný text (TTS).
4. **Výstupy**: XML `UIDefinition`, SQL výraz pre návratovú procedúru (`dbo.yb7_fn_ret_proc6 + …`), YAML okna, PDF dokumentácia procesu a samostatné HTML so simuláciou pre zákazníka.
5. **Vstupy**: XML, SQL, YAML, Mermaid, „TA SQL log“ (trasovanie procedúr z automatických testov), HTML log stavu terminálov (`dbo.yat_fn_lgs_wmsc_pda_log2html`) a komentáre vrátené zákazníkom zo simulácie.

Celý nástroj je statická stránka bez servera a bez buildu. Projekt sa ukladá ako `.yaml` súbor u používateľa.

## 2. Spustenie a prostredie

- Stačí otvoriť `index.html` (aj cez `file://`). Pre Claude in Chrome sa kópia spúšťa cez lokálny server:
  `python -m http.server 8766 --bind 127.0.0.1 --directory C:\claude\mystock-studio` → `http://127.0.0.1:8766/index.html`.
- Externé závislosti z CDN (jsdelivr): `graphlib`, `dagre` (automatické rozloženie diagramu), `sortablejs` (preťahovanie), `jspdf` a `jspdf-autotable` (PDF), `html2canvas` (snímky pre PDF), Google Fonts Roboto (náhľad HTML textov). **Bez internetu nefunguje PDF ani automatické rozloženie a nedá sa preťahovať.** Kód to ošetruje podmienkami `typeof X === 'undefined'`.
- Ukladanie na disk používa File System Access API (Chrome/Edge). Vo Firefoxe a Safari sa súbor len stiahne a zoznam „Poslední“ sa skryje.
- Úložisko prehliadača:
  - `localStorage['sde-autosave']`: automaticky uložený rozpracovaný projekt (JSON),
  - `sde-screen-panel-width`: šírka panelu,
  - používateľské šablóny,
  - IndexedDB: handle posledného súboru a zoznam „Poslední“ (`save-handle-store.js`, `recent-projects.js`).
  - Úložisko je viazané na pôvod (origin). `file://` a `http://127.0.0.1:8766` majú teda každý vlastné.

## 3. Architektúra kódu

- **Bez modulov a bez buildu.** 32 skriptov v `index.html` (poradie načítania je dané v HTML) zdieľa globálny priestor. Hlavné globálne objekty sú `APP` (`app.js`) a konštanty (`constants.js`). Funkcie s podčiarnikom sú „interné“ len menom.
- **HTML a CSS sú v `index.html`** (2 341 riadkov vrátane všetkých modálnych okien). Logika je v `js/`.
- Rozsah vlastného kódu (bez knižníc): približne 1,1 MB JS. Najväčšie súbory sú `diagram.js` (4 681 r.), `tests.js` (4 266 r.), `import-export.js` (1 991 r.), `pdf-export.js` (1 588 r.) a `canvas.js` (1 529 r.).
- Generované a veľké súbory:
  - `js/sim-bundle.js` (5,7 MB): kópia `index.html`, všetkých `js/*.js` a všetkých PNG pre export simulácie (pozri kap. 10),
  - `js/pdf-fonts.js` (0,7 MB): písma pre jsPDF s diakritikou.

| Súbor | Zodpovednosť |
|---|---|
| `app.js` | stav `APP`, štart, obnovenie autosave, nový projekt, prepínanie režimov Editor/Diagram/Simulácia, štart exportovanej simulácie (`SIM_ONLY`) |
| `model.js` | predvolená obrazovka, tvorba prvkov a položiek menu |
| `constants.js` | farby Androidu, farby lišty (`ScreenBackColor`), mapovanie `ScreenType` → layout, katalóg ~200 obrázkov AutoStore, predvolené hodnoty prvkov, mapovanie XML tagov, CSS pre WebView |
| `canvas.js` | vykreslenie makety PDA podľa typu obrazovky, výber a poradie prvkov, menu (hamburger), režim zoznam/detail pre 170/175 |
| `canvas-free.js` | voľné plátno pre `Text_upper` na Screen 200 (obrázky, šípky, texty) |
| `property-panel.js` | pravý panel vlastností prvku, položky menu, stĺpcov a ukážkových dát |
| `menu-editor.js` | modálne okno menu (pracuje na kópii, potvrdenie zapíše do modelu) |
| `html-builder.js` | skladanie HTML textov `Text_title`/`Text_middle` z blokov (nadpis, tabuľka, chyba, úspech, HTML, obrázok) ↔ SQL `dbo.yb7_fn_view_format_*` |
| `cond-builder.js` | skladanie `ConfirmCondition` z `dbo.YB7_FN_BUTTON_DIALOG_COND_*` (plochý zoznam podmienok s AND/OR a negáciou) |
| `screen-manager.js` | zoznam obrazoviek: filter, pridanie, duplikovanie, zmazanie, premenovanie, zoradenie, vstupná obrazovka 📌 |
| `diagram.js`, `diagram-selection.js` | celý diagram: karty, porty, hrany (krivky/pravé uhly, body zlomu), logické uzly, aliasy, filter šípok, zoom/pan, výber obdĺžnikom; **a zároveň** undo/redo, autosave, modálne okná, XML/SQL panel, toasty |
| `simulation.js` | simulácia |
| `xml-parser.js` / `xml-serializer.js` | XML `UIDefinition` ↔ model |
| `sql-parser.js` / `sql-serializer.js` | SQL výraz `yb7_fn_*` ↔ model |
| `xsd-validation.js` | ručne napísaná validácia podľa `UIDefinition.xsd` (tlačidlo je v UI skryté) |
| `project-yaml.js` | vlastný YAML serializér a parser projektu |
| `import-export.js` | všetky importy a exporty, ukladanie projektu, „Poslední“, export simulácie, Mermaid + automatické rozloženie (dagre) |
| `ta-sql-log-parser.js`, `html-log-parser.js`, `screen-merge.js` | parsovanie logov a zlučovanie rovnakých okien |
| `pdf-export.js`, `pdf-render-helpers.js` | PDF dokumentácia |
| `templates.js`, `templates-ui.js` | 16 vstavaných šablón a používateľské šablóny |
| `help.js` | klávesové skratky (`?`, `F1`) |
| `tests.js` | 1 144 vlastných testov, spúšťajú sa pri každom štarte |

## 4. Dátový model

```text
APP
├─ projectName
├─ screens[]                 ← obrazovky; IDENTITA = INDEX v poli
│   ├─ procCode, screenType ('10'…'200'), screenBackColor, orientation, extendedParameters
│   ├─ screenName, comment, ttsText, isStartScreen       (len projekt, neexportuje sa)
│   ├─ serverFlags[]         (atribúty "$S:…" z XML, zachovávajú sa)
│   ├─ uiItems[]             LabelItem | TextBoxItem | ButtonItem | ComboBoxItem | ListViewItem | MultiLineListItem
│   │    (code, text, enabled, visible, focus, farby, font, comment, sampleValue, …)
│   │    ListView: columns[], sampleRows[], sampleRowCount, viewType, initialMode, multiSelect…
│   │    LabelItem (Screen 200): visualSlots[] alebo canvasMode='canvas' + canvasObjects[]
│   └─ menu { showSWKeyboard, rightMenuButtonCode, menuItems[] (Button_OK, Button_Esc, Button_End, Button_Cust_N…) }
├─ diagram
│   ├─ positions { [screenIdx]: {x,y} }
│   ├─ edges[] { from:{type:'screen'|'logic'|'alias', id}, fromPort (kód tlačidla / strana uzla),
│   │            to:{…}, toPort, label, condition, color, colorRef, waypoints[] }
│   ├─ logicNodes[] { id:'logic-N', type:'process'|'condition', label, notes, color, x, y }
│   └─ aliasNodes[] { id:'alias-N', screenIdx, x, y }     (ďalší výskyt tej istej obrazovky v grafe)
└─ undo/redo zásobníky (pre každú obrazovku, štrukturálny, diagram) + poradové čísla na zlúčenie
```

- Hodnoty `enabled`, `visible`, `checked` a `focus` môžu byť boolean **alebo reťazec** so šablónou servera (`$A:…`). Preto sú v paneli vlastností ako textové polia `1`/`0`.
- Text môže byť reťazec alebo `{_raw: "…"}`, čo je SQL výraz z importu SQL (napr. volanie funkcie alebo premenná `@x`). Pozri zistenia N2 a N3.
- Tlačidlá OK, Zpět a Konec sú **položky menu** (`menuItems`), nie `ButtonItem`. `ButtonItem` sú vlastné tlačidlá v oblasti tlačidiel.

### Typy obrazoviek (`SCREEN_TYPE_LAYOUTS`)
| ScreenType | Layout |
|---|---|
| 10, 70, 80 | `form1` |
| 90 | `form2` |
| 20 | `formN` |
| 50 | `empty` |
| 30, 100, 110 | `list` |
| 170, 175 | `listDetail` (zoznam/detail, `InitialMode` LIST/DETAIL/AUTO, varianty `_ld` funkcií) |
| 60 | `grid2` |
| 160 | `signature` (podpis) |
| 200 | `screen200` (tablet na šírku, vizuálne sloty/voľné plátno, obrázky AutoStore) |

Orientácia „na šírku“ mimo 200 používa layout „landscape v4“ (70:30).

## 5. Editor

- **Lišta nástrojov:** Undo/Redo, Šablóny, Import ▾, Export ▾, Nový projekt, Uložiť projekt (tichý prepis posledného súboru), Uložiť ako…, Stiahnuť projekt, Načítať projekt, Poslední, prepínač Editor/Diagram/Simulácia, `?`.
- **Polia okna:** Projekt, Názov okna (len projekt), ProcCode, ScreenType, Farba okna (7 farieb + legacy aliasy `yellowdark` a `purpledark`), Orientácia.
- **Paleta:** Text (Label), Button, Combo, List. TextBox sa pridáva cez `pal-btn-textbox` podľa typu obrazovky. **MultiLineList v palete nie je**, vzniká len importom.
- **Maketa:** klik vyberie prvok, prvky sa dajú preťahovať (Sortable), `Delete` maže. Hamburger zobrazí menu. Obrazovky 170/175 majú prepínač zoznam/detail a listovanie záznamov.
- **Panel vlastností** (podľa typu):
  - všetky prvky: Code, Text (pri `Text_title`/`Text_middle` HTML builder), Enabled/Visible/Focus, komentár prvku,
  - Label: TextAlign (9 polôh),
  - TextBox: MaxLength, TextAlign, Mask, ReadOnly, Multiline, SelectOnFocus, ConfirmEAN, ShowInList, PasswordChar, ukážková hodnota,
  - ListView: NumberOfVisibleColumns, ViewType (Details/LargeIcon/SmallIcon), ReturnValueColumn, FullRowSelect, CheckBoxes, MultiSelect, InitialMode, stĺpce (kód, text, šírka, ShowInList/ShowInDetail…), ukážkové riadky (1–50),
  - Button: potvrdzovací dialóg (builder podmienky + správa),
  - MultiLineList: RowHeight, stĺpce, farby, HeaderFont,
  - **Chýba:** BackColor, ForeColor a Font bežných prvkov. Dajú sa meniť len cez XML/SQL panel alebo importom.
- **Menu (⚙):** zoznam položiek s kódom, textom, Enabled/Checked, separátorom, ImageCode, DisplayOrder, potvrdzovacím dialógom a komentárom. Je tu aj ShowSWKeyboard a RightMenuButtonCode.
- **Spodný panel XML / SQL / Builder:** živý text obrazovky. Úprava textu sa prenesie späť do modelu, pri chybe sa zobrazí stav. Ukážkové hodnoty, komentáre a názvy sa do XML/SQL **neexportujú**.
- **Zoznam obrazoviek:** filter (názov aj ProcCode), ⋮ menu (duplikovať, premenovať, zmazať, vstupná 📌), zoradenie podľa názvu, preťahovanie, meniteľná šírka.
- **Undo/Redo:** zvlášť pre každú obrazovku, plus štrukturálne operácie (pridanie či zmazanie obrazovky) a diagram. Poradové čísla zabezpečujú, aby Ctrl+Z vrátil naposledy vykonanú akciu naprieč typmi.
- **Autosave** do `localStorage` s oneskorením. Pri štarte sa ponúkne „Obnoviť prácu / Zahodiť“. Po explicitnom uložení sa autosave zmaže.

## 6. Diagram

- Karty obrazoviek sú živé náhľady (thumbnail). Každé tlačidlo a položka menu má port. Ťahom z portu alebo klikom na port a potom na cieľ vznikne prechod. Klávesa `L` otvorí výber cieľa zo zoznamu. Pri okraji sa plátno samo posúva.
- **Logické uzly:** Proces (zelený) a Podmienka (oranžová). Majú popis, poznámky, farbu a štyri porty (n/s/e/w).
- **Aliasy:** ďalšia karta tej istej obrazovky, aby sa graf nekrížil. Prechod z aliasu patrí pôvodnej obrazovke.
- **Hrany:** popis, podmienka (text), farba (automaticky čierna pre Esc a modrá ostatné, vlastná, alebo naviazaná na farbu uzla), body zlomu, vyrovnanie, krivky alebo pravé uhly.
- **Filter šípok** podľa tlačidiel a logických uzlov. Komentáre na kartách sa dajú pripnúť.
- **Ovládanie:** zoom kolieskom, posun ťahom, Ctrl+ťah vyberá obdĺžnikom, Shift+klik pridá do výberu, šípky posúvajú o 1 px a so Shift o 10 px, Delete maže, dvojklik otvorí editor.
- **Automatické rozloženie** cez dagre (tlačidlo v ľavom paneli, používa ho aj import Mermaid).
- Obrazovky sú v diagrame adresované **indexom**. Pri zmazaní a zoradení sa celý diagram preindexuje (`_reindexDiagramState`). **Overené:** zmazanie obrazovky zo stredu aj zoradenie podľa názvu zachovajú prechody správne.

## 7. Simulácia

- Začína na obrazovke 📌, inak na aktuálne otvorenej. Hore je drobčeková navigácia (klikateľná), tlačidlá Späť a Reset. Vľavo je zoznam obrazoviek s odznakmi 💬 a 📌.
- Tlačidlá s prechodom sú zvýraznené, ostatné potlačené. Prvky s `Enabled=0` sa skryjú, hodnoty `$A:…` zostávajú viditeľné.
- Viac prechodov z jedného tlačidla zobrazí dialóg „Vyberte cestu“ s popisom a podmienkou. **Podmienka sa nevyhodnocuje, len sa zobrazí.**
- Logický uzol: pri jednom výstupe pokračuje automaticky po 300 ms, pri viacerých ponúkne tlačidlá s popismi hrán (bez textu podmienky).
- Klik na riadok zoznamu znamená `Button_OK`. Pri MultiSelect klik riadok len označí.
- Komentár k oknu sa píše pod maketu (ukladá sa do projektu). Text k prečítaniu (TTS) sa tu len zobrazuje.
- `Button_Esc` (Zpět) nemá automatické správanie. Ak nie je nakreslený prechod, nerobí nič, hoci späť ide tlačidlo Späť v lište simulácie.

## 8. Importy a exporty

| Akcia | Formát a správanie |
|---|---|
| Import XML / XML (multi) | `UIDefinition` → nahradí aktuálnu obrazovku alebo pridá N obrazoviek |
| Import SQL / SQL (multi) | výraz `dbo.yb7_fn_ret_proc6(…) + '<UIElements>' + dbo.yb7_fn_text(…) …`. Typ sa odhadne, upozornenia sa zobrazia ako bannery |
| Import YAML | YAML jednej obrazovky (výstup `ExportOknaYaml…`) |
| Import Mermaid | `.mmd/.md` graf → obrazovky + prechody + logické uzly. Voliteľne sa dotiahnu YAML súbory okien. Rozloženie robí dagre |
| Import TA SQL log | log „PROC EXEC“ (EXEC + ResultSet s XML) → obrazovky a prechody. Zlúčenie okien: `proc` / `struct` / `xml`. Voliteľne sa pridá do projektu. Logika je zhodná s `tools/ProcExecLogToMermaid.ps1` |
| Import HTML log | starý aj nový („card“, KV-R16889) vzhľad logu terminálu → chronologické okná a prechody, rovnaké zlúčenie |
| Import komentárov ze simulace | z vráteného `.yaml` sa prenesú len `comment` obrazoviek. Párovanie podľa ProcCode + názvu, potom podľa názvu, potom podľa ProcCode |
| Export XML / SQL / YAML | kopírovať alebo stiahnuť aktuálne okno. V SQL idú `ButtonItem` vždy na koniec `UIElements` |
| PDF | titulná strana (projekt, autor, verzia, dátum, úvod), obsah, strana na obrazovku (maketa + pravý stĺpec s prvkami, TTS, komentármi), mini-diagram, prehľad diagramu (stratégie: prispôsobiť, dlaždice, zhluky), tabuľka prechodov. Nastavenia si pamätá |
| Export simulace | jedno HTML pre zákazníka (`SIM_ONLY`), voliteľne s grafom len na čítanie (pozri kap. 10) |

**Projektový súbor** (`*.yaml`) obsahuje `version: 1, formatVersion: 2, exportedFrom, projectName, screens[] (+ sqlSyntax každej obrazovky), diagram`. Pri načítaní sa `formatVersion` nekontroluje. Migrujú sa staré hrany (`fromScreen`) a doplnia chýbajúce pozície, logické uzly a aliasy.

## 9. Šablóny

16 vstavaných šablón: prázdna, vstupné pole, 2 polia, zoznam, 160 podpis, 170, 175, zoznam s 2 tlačidlami, grid, pole s 2 tlačidlami, informačná obrazovka a 5× Screen 200. Väčšina má `ProcCode = %PROCCODE%` a `ScreenType = %SCREENTYPE%`, teda zástupné hodnoty. Používateľ si môže uložiť vlastné šablóny a exportovať či importovať ich do JSON.

## 10. Export simulácie a `sim-bundle.js` (dôležité pre úpravy)

- Export číta **`js/sim-bundle.js`**, predpripravenú kópiu `index.html`, všetkých `js/*.js` a všetkých obrázkov, a vloží do nej projekt.
- **Po každej zmene v `js/`, `index.html` alebo `images/` treba bundle pregenerovať:**
  ```
  cd C:\claude\mystock-studio
  node tools/build-sim-bundle.mjs
  ```
  Potom znova načítať stránku. Inak zákazník dostane starú verziu runtime. Pri chýbajúcom súbore aplikácia hlási „Bundle je zastaralý“, pri zmenenom obsahu **nehlási nič**.
- Overené 14. 12.: bundle (`builtAt 2026-09-17T12:13:11Z`) je zhodný so zdrojmi. Kontrolný skript: `node <scratchpad>\check-bundle.js C:\claude\mystock-studio`.
- Alternatíva bez prehliadača: `node tools/build-sim.mjs projekt.yaml [vystup.html]`.
- Exportované HTML obsahuje celý kód editora vrátane `tests.js` (CDN knižnice sa vynechajú).

## 11. Testy

- `js/tests.js`: 1 144 testov pre parsery, serializéry, merge, YAML, diagram, simuláciu a export. **Spúšťajú sa pri každom štarte** (`init()` → `runTests()`) a výsledok ukáže toast „All tests passed (1144)“. V konzole sa výsledok objavil 2–3× pri jednom štarte.
- Pri úpravách je to najrýchlejšia regresná sieť: po zmene stačí obnoviť stránku a skontrolovať konzolu (`FAIL:`).

## 12. Priečinok `tools/` (mimo aplikácie)

- PowerShell `ProcExecLogToMermaid.ps1` a `SqlTraceToMermaid.ps1`: log alebo trace → Mermaid + YAML okien (vzory v `ProcExecLogToMermaidExamples/`).
- `ExportOknoYamlAndCreateMermaid/`: export okien do YAML (bez textu / s náhradou textu), `sql2mermaid.py`.
- `extract-images.js`, `sync-images.js`, `image-paths.json`, `split-sections.js`: údržba katalógu obrázkov.
- `build-sim-bundle.mjs`, `build-sim.mjs`: export simulácie.

---

## 13. Zistenia (overené v bežiacej kópii)

| # | Závažnosť | Zistenie | Overenie |
|---|---|---|---|
| N1 | stredná | **Prechod z aliasu nie je v simulácii klikateľný.** `_simCollectEdgesForScreen` hranu z aliasu pozná, ale `_simRender` zostavuje zoznam klikateľných tlačidiel len z hrán `from.id === index obrazovky`. Tlačidlo je preto označené „Žádný přechod“. | alias obrazovky 2 + hrana `Button_Esc` → tlačidlo zostalo `sim-btn-no-transition` |
| N2 | vysoká | **Import SQL a export XML zapíše `Text="[object Object]"`.** SQL výraz v texte (napr. `dbo.yb7_fn_view_format_text('Nadpis','H2')`) sa pri importe uloží ako `{_raw}` a XML serializér ho nevie zapísať. | `parseSQL` → `serializeXML` |
| N3 | vysoká | **SQL premenné sa pri spätnom exporte zmenia na text.** `@txt` alebo `@ean` v parametri `Text` sa naimportuje ako obyčajný reťazec a exportuje ako `'@txt'`. Import a následný export SQL tak potichu zmení význam procedúry. | `parseSQL` → `serializeSQL` |
| N4 | stredná (overiť s tímom) | **Nadpis zo šablón ide do SQL ako textový literál.** Šablóny majú `text = "dbo.yb7_fn_view_format_text('Nadpis', 'H2')"` ako obyčajný reťazec, takže SQL export vytvorí `'dbo.yb7_fn_view_format_text(''Nadpis'', ''H2'')'` namiesto volania funkcie. | `serializeSQL` na obrazovke zo šablóny |
| N5 | nízka | Nový projekt a „Prázdná obrazovka“ nesú `ScreenType = %SCREENTYPE%` a `ProcCode = %PROCCODE%`. Pole ScreenType ukazuje „%SCREE…“ a typ nemá layout. | prvé spustenie |
| N6 | nízka | Testy (1 144) bežia pri každom štarte, aj u používateľa, a pri jednom štarte opakovane. To spomaľuje štart a zobrazuje technický toast. | konzola |
| N7 | nízka | Panel vlastností nemá BackColor, ForeColor ani Font. ViewType ponúka len 3 z 5 hodnôt (chýba List a Tile, hoci serializér ich pozná). MultiLineList sa nedá pridať z palety. | kód `property-panel.js` |
| N8 | nízka | YAML projektu orezáva medzery na začiatku a konci textov. Ostatné „zákerné“ hodnoty (viacriadkové, `:`, `#`, úvodzovky, `null`, `true`, emoji, diakritika) prežijú bezo zmeny. | `_projectToYaml` → `_parseYaml` |
| N9 | informácia | V simulácii logický uzol nezobrazuje text podmienky na tlačidlách výstupu (dialóg pri tlačidle obrazovky áno). Podmienky sa nikde nevyhodnocujú. | simulácia |
| N10 | riziko | Zmena kódu bez pregenerovania `sim-bundle.js` sa do exportu simulácie nedostane a aplikácia na to neupozorní. | kód `exportSimulation` |
| N11 | riziko | Závislosť od CDN (PDF, automatické rozloženie, preťahovanie, písmo). Offline tieto funkcie nefungujú. | `index.html` |

Overené ako **v poriadku:** prevod XML (model → XML → model zachová obsah, rozdiely sú len v doplnení predvolených hodnôt), preindexovanie diagramu pri mazaní a zoraďovaní obrazoviek, robustnosť YAML, zhoda `sim-bundle.js` so zdrojmi, všetkých 1 144 testov.

## 14. Ako zapracovávať zmeny (kontrolný zoznam)

1. Meniť len v `C:\claude\mystock-studio`. Pred zmenou si pozrieť `git diff` oproti prvému commitu.
2. Nová vlastnosť prvku musí prejsť **celým reťazcom**:
   `ITEM_DEFAULTS` (constants) → `xml-parser` + `xml-serializer` → `sql-parser` + `sql-serializer` (správny parameter `yb7_fn_*`) → `xsd-validation` → `property-panel` (pole + `readFormIntoItem`) → `canvas.js` (vykreslenie) → `diagram.js` `renderThumbnail` (náhľad) → `pdf-export.js` (pravý stĺpec) → `tests.js`.
3. Nový typ obrazovky: `SCREEN_TYPE_LAYOUTS` a `SCREEN_TYPES_ALL`, renderer v `canvas.js` a thumbnail v `diagram.js`, `_autoDetectScreenType` v `sql-parser`, prípadne šablóna.
4. Zmena v diagrame alebo hranách: rešpektovať tri typy odkazov (`screen` index / `logic` / `alias`), `_reindexDiagramState`, `_migrateEdges` (spätná kompatibilita projektov) a undo (`pushDiagUndo`).
5. Vlastnosti, ktoré sa nemajú exportovať do servera (len projekt), ukladať len do modelu a vynechať v serializéroch. Tak je to už dnes pri `comment`, `ttsText`, `sample*` a `screenName`.
6. Po zmene: obnoviť stránku a skontrolovať konzolu (`Tests: N passed, 0 failed`), ručne prejsť Editor, Diagram a Simuláciu a **pregenerovať `sim-bundle.js`**.
7. Zachovať formát projektu (`formatVersion`). Staré `.yaml` projekty musia ísť načítať.

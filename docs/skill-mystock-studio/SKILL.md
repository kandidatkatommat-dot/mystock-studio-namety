---
name: mystock-studio-proces
description: >
  Navrhne proces mobilného klienta mySTOCK (PDA obrazovky + prechody) a vytvorí z neho projekt
  pre mySTOCK Studio (.yaml, formatVersion 3), ktorý sa otvorí cez Projekt → Otvoriť projekt.
  Použi, keď analytik popíše skladový proces (príjem, vratky, inventúra, vychystávanie…) a chce
  z neho rozpracovaný návrh obrazoviek na odsúhlasenie so zákazníkom.
---

# Generovanie procesu pre mySTOCK Studio (NÁVRH – KV-R16733 / E16)

> Stav: návrh na diskusiu (Mucha, Varga). Nie je nasadený v rozcestníku skillov (E17).
> Ukážkový výstup: `prezentacia/demo/vratky-ukazka.yaml`.

## Kedy ho použiť
- Analytik má slovný popis procesu, zápis z porady alebo zoznam krokov a chce **prvú verziu obrazoviek**.
- Nepoužívať na úpravu existujúceho projektu u zákazníka bez toho, aby ho analytik otvoril v Studiu
  a skontroloval: výstup je vždy **návrh**, nie podklad pre výrobu.

## Postup
1. **Vyjasni proces** (max. 3 otázky, ak niečo chýba): kroky, čo sa skenuje/zadáva, kde sa proces vetví,
   čo sa stane pri chybe, kam vedie „Zpět“.
2. **Rozpíš kroky na obrazovky** – jedna obrazovka = jeden krok skladníka. Typické vzory:
   | Krok | Šablóna Studia | Prvky |
   |---|---|---|
   | výber zo zoznamu dokladov | „Seznam“ | `Text_title`, `ListView_1` so stĺpcami a `sampleRows` |
   | sken / zadanie hodnoty | „Vstupní pole“ | `Text_title`, `Text_1` (popis), `Edit_text_1` |
   | dve hodnoty | „2 vstupní pole + dvě tlačítka“ | `Edit_text_1`, `Edit_text_2` |
   | potvrdenie / info | „Informační obrazovka“ | `Text_title`, tlačidlá |
3. **Vetvenie** modeluj ako šípky z tlačidla (`fromPort: Button_OK`) s pravidlom `simRule`,
   alebo cez rozhodovací uzol (`logicNodes`, `type: condition`) – jedna šípka bez pravidla = výchozí cesta.
4. **Validácie** vstupov daj do `simValidation` (napr. `ean`, `numeric`, `regex`) s hláškou pre skladníka.
5. **Poznámku analytika** k oknu (čo obrazovka robí, odkiaľ berie dáta) daj do `comment`.
   Otvorené otázky na zákazníka daj ako komentáre do `comments` (rola `analyst`).
6. Vygeneruj **celý súbor .yaml** (nižšie) a over ho kontrolným zoznamom.

## Formát projektu (formatVersion 3)
> **Pozor:** parser Studia (`js/project-yaml.js`) rozumie len **blokovému** YAML. Nepoužívaj skrátený zápis
> `{ a: 1 }` ani `[a, b]` ani komentáre `#` za hodnotou – načítajú sa ako text a projekt bude poškodený. Reťazce s dvojbodkou,
> apostrofom alebo úvodzovkami daj do úvodzoviek. Kompletný platný vzor: `prezentacia/demo/vratky-ukazka.yaml`.

```yaml
version: 1
formatVersion: 3
projectName: Vratky – ukázka
screens:
  - procCode: dbo.DEMO_VRATKY_EAN
    screenType: "10"
    screenName: Sken EAN zboží
    uid: scr-vratky-ean
    origin: manual
    comment: Skladník naskenuje EAN vraceného zboží.
    comments:
      - id: c-1
        author: Tomáš Mucha
        role: analyst
        text: Skenuje se EAN z obalu, nebo z dodacího listu?
        createdAt: "2026-12-10T09:15:00.000Z"
        updatedAt: "2026-12-10T09:15:00.000Z"
        status: open
        resolvedBy: null
        resolvedAt: null
        replyTo: null
    uiItems:
      - type: LabelItem
        code: Text_title
        text: dbo.yb7_fn_view_format_text('Naskenujte zboží', 'H2')
        enabled: true
        visible: true
        focus: false
        textAlign: MiddleCenter
      - type: LabelItem
        code: Text_1
        text: EAN
        enabled: true
        visible: true
        focus: false
      - type: TextBoxItem
        code: Edit_text_1
        enabled: true
        visible: true
        focus: true
        sampleValue: null
        simValidation:
          - op: notEmpty
            value: null
            message: Naskenujte EAN zboží
          - op: ean
            value: null
            message: Zadali jste špatný EAN
    menu:
      showSWKeyboard: false
      rightMenuButtonCode: Button_Esc
      menuItems:
        - code: Button_OK
          text: OK
          enabled: true
          checked: true
          isSeparator: false
          imageCode: null
          displayOrder: 1
          confirmCondition: null
          confirmMessage: null
        - code: Button_Esc
          text: Zpět
          enabled: true
          checked: true
          isSeparator: false
          imageCode: null
          displayOrder: 2
          confirmCondition: null
          confirmMessage: null
diagram:
  positions:
    '0':
      x: 40
      y: 60
  logicNodes:
    - id: logic-1
      type: condition
      label: Stav OK?
      notes: ''
      color: '#f0a500'
      x: 1060
      y: 120
  aliasNodes: []
  _logicNodeCounter: 1
  edges:
    - from:
        type: screen
        id: 0
      fromPort: Button_OK
      to:
        type: screen
        id: 5
      toPort: null
      label: poškozená
      condition: null
      simRule:
        kind: row
        screenUid: scr-vratky-seznam
        itemCode: ListView_1
        column: Stav
        op: eq
        value: Poškozeno
    - from:
        type: logic
        id: logic-1
      fromPort: null
      to:
        type: screen
        id: 4
      toPort: null
      label: ano
      condition: null
      simRule:
        kind: input
        screenUid: scr-vratky-stav
        itemCode: Edit_text_1
        op: eq
        value: OK
review:
  baseline: null
```
Vysvetlivky k vzoru:
- `procCode` – unikátny, veľkými písmenami; `screenType` je reťazec (`"200"` = vlastný landscape dizajn).
- `uid` – stabilné ID obrazovky (ľubovoľný unikátny reťazec); páruje pripomienky a porovnanie verzií.
- `comment` – poznámka analytika k oknu; `comments` – diskusia (rola `analyst` / `customer`).
- `diagram.positions` – kľúč je **index** obrazovky v poli `screens`; aj `edges[].from.id` / `to.id` sú indexy, nie `uid`.
- `condition` – slovný popis podmienky pre človeka; `simRule` – strojová podmienka pre simuláciu
  (`kind: row` = vybraný riadok zoznamu, `kind: input` = hodnota poľa); šípka z logického uzla má `fromPort: null`.

Vzor je skrátený. Či Studio korektne doplní chýbajúce vlastnosti prvkov, zatiaľ nie je overené – kým sa to neoverí,
kopíruj **úplné** prvky (všetky vlastnosti) z `prezentacia/demo/vratky-ukazka.yaml`. Neznámu vlastnosť **nevymýšľaj**.

### Operátory (`simRule.op`, `simValidation.op`)
`eq` rovná sa · `neq` nerovná sa · `contains` obsahuje · `starts` začína · `regex` regulárny výraz ·
`ean` platný EAN-8/13 (kontrolná číslica) · `numeric` číslo · `empty` prázdne · `notEmpty` neprázdne.
Porovnanie ignoruje veľkosť písmen a okrajové medzery.

## Konvencie
- Texty na obrazovkách **česky** (jazyk klienta), krátke; titulok cez `dbo.yb7_fn_view_format_text('…', 'H2')`.
- `procCode`: `dbo.<ZÁKAZNÍK alebo DEMO>_<PROCES>_<KROK>`; kódy prvkov podľa šablón (`Text_title`, `Text_1`, `Edit_text_1`, `ListView_1`).
- Každá obrazovka okrem prvej má šípku **Button_Esc** späť; každá šípka z rozhodovacieho uzla má `label`.
- Ukážkové dáta (`sampleRows`, `sampleValue`) musia byť zjavne fiktívne.
- Pozície: hlavný tok zľava doprava po ~280 px, vetvy nad/pod. Analytik aj tak môže použiť „Auto-layout“.

## Kontrolný zoznam pred odovzdaním
- [ ] Súbor sa otvorí v mySTOCK Studio bez chyby, testy v konzole: `0 failed`.
- [ ] Každý `procCode` a `uid` je unikátny; `edges[].from/to.id` ukazujú na existujúci index / logický uzol.
- [ ] Simulácia prejde hlavnou cestou od štartovacej obrazovky po koniec; zlá hodnota ukáže hlášku.
- [ ] Každá vetva má buď `simRule`, alebo je výchozia (práve jedna šípka bez pravidla na tlačidlo/uzol).
- [ ] Otvorené otázky sú v `comments`, nie v texte obrazovky.
- [ ] Žiadne skutočné dáta zákazníka (mená, doklady) v ukážkach.

## Čo skill nerobí
- Negeneruje SQL procedúry ani XML pre server – to zostáva na Studiu (Export) a vývojárovi.
- Neodhaduje `screenType` pre špeciálne obrazovky (160 podpis, 170/175, 200 vlastný dizajn) – použi ich len na výslovné zadanie.

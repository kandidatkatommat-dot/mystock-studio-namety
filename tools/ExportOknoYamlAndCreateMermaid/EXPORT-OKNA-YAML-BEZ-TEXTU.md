# ExportOknaYamlBezTextu.ps1

PowerShell skript pro export definic oken z databáze do YAML souborů **bez nahrazování textových placeholderů**. Placeholdery `$M:`, `$A:`, `$S:` zůstávají v syntaxi beze změny.

## Použití

```powershell
.\ExportOknaYamlBezTextu.ps1
```

Skript nemá parametry. Filtr a připojení se mění přímo v souboru.

## Konfigurace (v souboru)

| Proměnná | Výchozí hodnota | Popis |
|----------|----------------|-------|
| `$connectionString` | `Server=ROMADBI4\CRP;Database=DVENTUS;Trusted_Connection=True;` | Connection string k CRP databázi |
| `$query` (WHERE) | `O.PROC_KOD LIKE 'YU2%'` | Filtr na procedury — změnit dle potřeby |

## Vstup

SQL dotaz na tabulku `dbo.CRP_VMC_OKNA` (sloupce `PROC_KOD`, `okno_typ`, `popis`, `SYNTAX`), filtrovaný na `VALID = 1`.

## Výstup

YAML soubory ve složce skriptu. Jeden soubor na řádek, název = `{proc_code}.yaml`.

```yaml
proc_code: YU2_EXAMPLE_GET
okno_typ: 1
popis: Popis obrazovky
syntaxe: |-
  <Screens>
    <Screen>
      ...text s $M:BUTTON_OK a $A:TITLE placeholdery...
    </Screen>
  </Screens>
```

## YAML formátování

Funkce `Format-YamlValue` řeší:

| Typ hodnoty | Formát |
|-------------|--------|
| NULL / DBNull | `key: ""` |
| Číslo (int, long, decimal, double, float) | `key: 123` (bez uvozovek) |
| Prázdný řetězec | `key: ""` |
| Víceřádkový řetězec | Literal block scalar `key: \|-` s odsazením 2 mezery |
| Jednořádkový řetězec | `key: hodnota` (bez uvozovek) |

Soubory se zapisují v UTF-8 bez BOM.

## Rozdíl oproti ExportOknaYamlNahradaTextu.ps1

Tento skript je jednodušší varianta — exportuje surová data z DB bez jakékoliv transformace textů. Pro export s rozřešenými texty použijte `ExportOknaYamlNahradaTextu.ps1`.

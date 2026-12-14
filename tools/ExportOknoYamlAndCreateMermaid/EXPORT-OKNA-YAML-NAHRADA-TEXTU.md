# ExportOknaYamlNahradaTextu.ps1

PowerShell skript pro export definic oken z databáze do YAML souborů **s nahrazením textových placeholderů**. Resolvuje `$M:` (message texty), `$A:TITLE` a `$A:PROC_NAME` z tabulky `CRP_VMC_TEXTY`. SQL výrazy v textech evaluuje přes ALLSWAGS databázi.

## Použití

```powershell
.\ExportOknaYamlNahradaTextu.ps1                              # výchozí filtr YYC_%
.\ExportOknaYamlNahradaTextu.ps1 -ProcKodFilter 'YU2_%'
.\ExportOknaYamlNahradaTextu.ps1 -ProcKodFilter 'YU2_%','YYC_%'
.\ExportOknaYamlNahradaTextu.ps1 -Lang 'EN'                   # anglické texty
.\ExportOknaYamlNahradaTextu.ps1 -OutputDir 'C:\output'       # vlastní výstupní složka
```

## Parametry

| Parametr | Výchozí | Popis |
|----------|---------|-------|
| `-ProcKodFilter` | `@('YYC_%')` | Pole LIKE filtrů na `PROC_KOD` (lze zadat více) |
| `-Lang` | `'CZ'` | Jazyk textu — mapuje se na sloupec `text_{Lang}_F` v `CRP_VMC_TEXTY` |
| `-OutputDir` | Složka skriptu | Cílová složka pro YAML soubory |

## Databázová připojení (hardcoded)

| Databáze | Connection string | Účel |
|----------|------------------|------|
| CRP (DVENTUS) | `ROMADBI4\CRP` | Čtení oken (`CRP_VMC_OKNA`) a textů (`CRP_VMC_TEXTY`) |
| ALLSWAGS | `SEVERUS\SQL2K22` | Evaluace SQL výrazů v textech |

## Postup zpracování

### 1. Načtení slovníku textů

Načte všechny záznamy z `CRP_VMC_TEXTY` (VALID=1) do hash mapy `textsDict` s klíčem `{text_kod}|{proc_kod}`.

Lookup logika:
1. Hledá specifický záznam pro daný `proc_kod`
2. Fallback na obecný záznam (`proc_kod = ''`)

### 2. Načtení oken

Dotaz na `CRP_VMC_OKNA` s LIKE filtrem. Exportuje sloupce: `proc_code`, `okno_typ`, `popis`, `syntaxe`.

### 3. Nahrazení placeholderů v syntaxi

Pro každé okno se v poli `syntaxe` provádí tyto transformace (v tomto pořadí):

| Placeholder | Akce | Příklad |
|-------------|------|---------|
| `'$S:INTERAKCE'` | Odstraní (nahradí prázdným řetězcem) | Systémová proměnná |
| `'$S:TTS'` | Odstraní (nahradí prázdným řetězcem) | Systémová proměnná |
| `'$M:xxx'` | Nahradí textem z `CRP_VMC_TEXTY` pro daný `text_kod` | `'$M:BUTTON_OK'` → `'Ok'` |
| `'$A:TITLE'` | Nahradí textem z `CRP_VMC_TEXTY` pro `text_kod='TITLE'` | `'$A:TITLE'` → `'Příjem zboží'` |
| `'$A:PROC_NAME'` | Nahradí hodnotou `proc_code` (bez suffixu `_GET`) | `'$A:PROC_NAME'` → `'YYC_PRIJEM'` |

Ostatní `$A:` placeholdery (kromě TITLE a PROC_NAME) se **nechávají beze změny**.

### SQL výrazy v textech

Pokud text z `CRP_VMC_TEXTY` začíná na `'`, `N'`, `@` nebo `dbo.` (tj. je SQL výraz, ne literální text), skript ho vyhodnotí přes ALLSWAGS databázi:

```sql
DECLARE @syntax nvarchar(max)
SELECT @syntax = <výraz>
SELECT @syntax
```

Pokud evaluace selže, použije se originální text z `CRP_VMC_TEXTY`.

### TITLE speciální zpracování

U `$A:TITLE` se navíc odstraňuje HTML wrapper:
```
<p align="left"><font size="8" color="black" class="font08">{0}</font></p>{1}
```

## Výstup

Shodný formát jako `ExportOknaYamlBezTextu.ps1` — YAML soubory `{proc_code}.yaml` s UTF-8 bez BOM. Rozdíl je v obsahu pole `syntaxe`, kde jsou placeholdery nahrazeny skutečnými texty.

Nerozřešené `$M:` placeholdery se nahradí markerem `[?M:xxx]` pro snadnou identifikaci chybějících textů.

## Debug výstup

Skript vypisuje do konzole:
- Pro každé `$M:` — zda byl nalezen specifický/obecný záznam a výsledný text
- Pro `$A:TITLE` — výsledný text
- Pro první okno — diagnostický výpis (délka syntaxe, regex test, ukázka klíčů slovníku)
- Varování pro nenalezené texty

## Pomocné funkce

| Funkce | Popis |
|--------|-------|
| `Invoke-SqlQuery` | Vrací `DataTable` z SQL dotazu (timeout 120s) |
| `Invoke-SqlScalar` | Vrací skalární hodnotu (timeout 30s) |
| `Evaluate-SqlExpression` | Vyhodnotí SQL výraz přes ALLSWAGS |
| `Lookup-Text` | Hledá text v `textsDict` (specific → general fallback) |
| `Resolve-MessagePlaceholders` | Regex nahrazení `'$M:xxx'` (while loop, zpracuje všechny výskyty) |
| `Resolve-ArgumentPlaceholders` | Nahrazení pouze `'$A:TITLE'` |
| `Resolve-ProcName` | Nahrazení `'$A:PROC_NAME'` názvem procedury |
| `Is-SqlExpression` | Detekce SQL výrazů v textech |
| `Safe-String` | NULL/DBNull → prázdný řetězec |
| `Format-YamlValue` | YAML formátování (shodné s BezTextu variantou) |

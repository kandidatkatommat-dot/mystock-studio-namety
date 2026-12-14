# sql2mermaid.py

Python skript pro generování Mermaid flowchartů z Ventus KONFIG SQL procedur. Vizualizuje průchod procesem — obrazovky, větve a podmínky přechodů.

## Požadavky

- Python 3.6+ (žádné externí závislosti, jen standardní knihovna)
- SQL soubor s KONFIG procedurou ve standardní Ventus struktuře (viz sekce Vstup)

## Použití

### Základní spuštění

```powershell
# Přejít do složky se skriptem
cd C:\VYVOJ\Ventus\TfsTomasKor\MobileClient2\Main\ScreenDefinitionEditor\ExportOknoYamlAndCreateMermaid

# Výstup na stdout (pro náhled)
python sql2mermaid.py C:\cesta\k\PROCEDURA_KONFIG.sql

# Výstup do souboru
python sql2mermaid.py C:\cesta\k\PROCEDURA_KONFIG.sql output.mmd
```

### Typický workflow

1. **Získat SQL soubor** — exportovat KONFIG proceduru z databáze (např. `YYC_PRIJEM_KONFIG.sql`)
2. **Spustit konverzi:**
   ```powershell
   python sql2mermaid.py YYC_PRIJEM_KONFIG.sql YYC_PRIJEM_KONFIG.mmd
   ```
3. **Zobrazit výsledek** — otevřít `.mmd` soubor v ScreenDefinitionEditoru nebo jiném Mermaid rendereru (VS Code Mermaid extension, mermaid.live)

### Poznámky

- Vstupní SQL soubor musí být v kódování UTF-8 (s BOM i bez BOM)
- Pokud se nezadá výstupní soubor, Mermaid kód se vypíše na stdout — lze přesměrovat: `python sql2mermaid.py input.sql > output.mmd`
- Diagnostické hlášky (`Written to ...`) jdou na stderr, takže neovlivní přesměrování stdout

## Vstup

SQL soubor s KONFIG procedurou ve standardní Ventus struktuře:

```
WHILE 1=1 -- HLAVNÍ CYKLUS
BEGIN
    -- CYKLUS #PROCX
    WHILE 1=1
    BEGIN
        IF @procx = 'OBRAZOVKA_GET'
        BEGIN
            IF @tlacitko = 'OK'
            BEGIN
                SET @procx_next = 'DALSI_OBRAZOVKA_GET'
                BREAK
            END
            ...
        END
        BREAK
    END
    -- CYKLUS PROCX - END

    -- CYKLUS #PROCX_VETEV
    WHILE @procx_vetev <> ''
    BEGIN
        IF @procx_vetev = 'NAZEV_VETVE'
        BEGIN
            ...
            SET @procx_next = 'CIL_GET'
            BREAK
        END
        BREAK
    END
    -- CYKLUS PROCX_VETEV - END
END
```

Skript rozpoznává tři typy routingu:

| Typ | Identifikace | Popis |
|-----|-------------|-------|
| **PROCX handler** | `IF @procx = 'X'` | Obrazovka — routing dle `@tlacitko` a `@uskok` |
| **VETEV handler** | `IF @procx_vetev = 'X'` | Větev — business logika s podmíněnými přechody |
| **Průběžná větev** | `INSERT INTO @tbl_procx_vetev` | Sekvence kroků s pořadím a podmínkami vstupu |

## Výstup

Mermaid flowchart (`.mmd`) kompatibilní se ScreenDefinitionEditorem:

```mermaid
---
config:
 flowchart:
  defaultRenderer: elk
---
flowchart LR
classDef str stroke:#0f0
classDef 0 stroke:#8A2828
OBRAZOVKA_A:::0 --> |"@tlacitko = 'OK' AND @uskok = 'STAV_X'"|OBRAZOVKA_B
OBRAZOVKA_A:::0 --> |"@tlacitko = 'ESC'"|YAT_MENU_SELECTED_GET
linkStyle 0,1 stroke:#8A2828
```

- Každý zdrojový uzel má unikátní barvu (golden-ratio spacing)
- Podmínky na hranách odpovídají SQL podmínkám (`@tlacitko`, `@uskok`, `EXISTS`, proměnné)
- Výchozí/bezpodmínečná cesta má label `" "` (mezera)

## Jak parser funguje

### 1. Preprocessing

- Odstranění `/* */` a `--` komentářů (zachovává string literály)
- Odstranění `#ifdef`/`#endif`/`#else` direktiv (obsah mezi nimi zůstává)
- Zachování počtu řádků (pro konzistentní čísla řádků)

### 2. Detekce sekcí

Hledá komentářové markery v původním textu:
- `-- CYKLUS #PROCX` … `-- CYKLUS PROCX - END`
- `-- CYKLUS #PROCX_VETEV` … `-- CYKLUS PROCX_VETEV - END`

Parsuje pouze v rámci těchto sekcí (ignoruje error handling na konci procedury).

### 3. Parsování handler bloků

Pro každý `IF @procx = 'X'` / `IF @procx_vetev = 'X'` blok:

1. **Condition stack** — zásobník `(podmínka, hloubka)` sledující vnořené IF bloky
2. **BEGIN/END tracking** — počítání hloubky zanoření
3. **Multi-line akumulace** — IF podmínky přes více řádků (EXISTS subquery) se akumulují do BEGIN, s parenthesis trackingem
4. **Detekce přechodů** — `SET/SELECT @procx_next = 'cíl'` nebo `@procx_vetev = 'větev'`

Podmínky z vnořených IF bloků se spojují pomocí `AND`:

```sql
IF @tlacitko = 'OK'          -- podmínka 1
BEGIN
    IF @uskok = 'STAV_X'     -- podmínka 2
    BEGIN
        SET @procx_next = 'Y' -- → label: "@tlacitko = 'OK' AND @uskok = 'STAV_X'"
```

### 4. Průběžné větve

Rozpoznává vzor s `@tbl_procx_vetev` (např. `NK_ZABALENO_PRUB`):

1. **Parsování VALUES** — kroky s pořadím a `CASE WHEN podmínka THEN 1 ELSE 0 END`
2. **Kroky s `_GET` suffixem** — generují hrany s podmínkou z CASE WHEN
3. **End-marker handlery** (`NK_ZABALENO_END`, `NK_ZABALENO_AFTER_END`) — parsují se jako běžné bloky pro `@procx_prub_next`/`@procx_prub_vetev`

Výsledek — konkrétní cíle s podmínkami místo generických placeholderů:

```
NK_ZABALENO_PRUB --> |"@obal_nakl_prost_kod_l = 1"|ZHO_BALENI_NK_NAKL_PROST_GET
NK_ZABALENO_PRUB --> |"@obal_rozmery_l = 1"|ZHO_BALENI_NK_ROZMERY_GET
NK_ZABALENO_PRUB --> |" "|NK_ZABALENO_AFTER_PRUB
```

## Omezení

- **EXEC podprocesy** — volání jako `EXEC dbo.YZJ_OBAL_TYP_KONFIG` nejsou zobrazena jako explicitní hrany. Návrat z podprocesu je zachycen přes handler `IF @procx = 'YZJ_OBAL_TYP_GET'`.
- **Negace podmínek** — ELSE cesty nezobrazují negovanou podmínku předchozího IF (zobrazí se jen podmínky vnořených IF uvnitř ELSE bloku).
- **Dynamické cíle** — `SET @procx_next = @procx` (proměnná místo literálu) se ignoruje (typicky error handling).
- **Sekvence kroků v průběžné větvi** — zobrazuje se jako paralelní hrany z jednoho uzlu, ne jako sekvence (pořadí kroků není v mermaid zachyceno).

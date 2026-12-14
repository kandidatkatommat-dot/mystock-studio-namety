# ==============================================================================
# Export oken z DB do YAML souborů
# Soubory se ukládají do stejné složky jako tento skript.
# Název souboru = hodnota sloupce proc_code + .yaml
# ==============================================================================

# --- DB připojení (uprav dle prostředí) ----------------------------------------
$connectionString = "Server=ROMADBI4\CRP;Database=DVENTUS;Trusted_Connection=True;"

# --- SQL dotaz (napiš svůj SELECT) ---------------------------------------------
$query = @"
SELECT
    O.PROC_KOD AS proc_code,
    okno_typ,
    popis,
    SYNTAX AS syntaxe
FROM dbo.CRP_VMC_OKNA O
WHERE O.VALID = 1
AND O.PROC_KOD LIKE 'YU2%'
"@

# ==============================================================================

function Format-YamlValue {
    param(
        [string]$Key,
        $Value
    )

    # NULL nebo DBNull
    if ($null -eq $Value -or $Value -is [System.DBNull]) {
        return "${Key}: `"`""
    }

    # Číselné typy — bez uvozovek
    if ($Value -is [int] -or $Value -is [long] -or $Value -is [decimal] -or
        $Value -is [double] -or $Value -is [float] -or $Value -is [int16]) {
        return "${Key}: $Value"
    }

    $str = $Value.ToString()

    # Prázdný řetězec
    if ($str -eq "") {
        return "${Key}: `"`""
    }

    # Víceřádkový řetězec — literal block scalar  |-
    if ($str -match "`r`n|`n") {
        $lines = $str -split "`r?`n"
        $indented = $lines | ForEach-Object { "  $_" }
        return ("${Key}: |-`n" + ($indented -join "`n"))
    }

    # Jednořádkový řetězec
    return "${Key}: $str"
}

# ==============================================================================

$scriptDir = $PSScriptRoot

$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    Write-Host "Pripojeno k databazi."

    $command = New-Object System.Data.SqlClient.SqlCommand($query, $connection)
    $reader = $command.ExecuteReader()

    $count = 0

    while ($reader.Read()) {
        # Načti proc_code pro název souboru
        $procCode = $reader["proc_code"].ToString().Trim()

        if ($procCode -eq "") {
            Write-Warning "Radek bez proc_code - preskakuji."
            continue
        }

        # Sestav YAML řádky ze všech sloupců
        $yamlLines = @()

        for ($i = 0; $i -lt $reader.FieldCount; $i++) {
            $colName = $reader.GetName($i)
            $value   = $reader.GetValue($i)
            $yamlLines += Format-YamlValue -Key $colName -Value $value
        }

        $yamlContent = $yamlLines -join "`n"

        $filePath = Join-Path $scriptDir "$procCode.yaml"
        [System.IO.File]::WriteAllText($filePath, $yamlContent, (New-Object System.Text.UTF8Encoding($false)))

        Write-Host "Vytvoreno: $filePath"
        $count++
    }

    $reader.Close()
    Write-Host "Hotovo. Exportovano $count souboru."
}
catch {
    Write-Error "Chyba: $_"
}
finally {
    $connection.Close()
}

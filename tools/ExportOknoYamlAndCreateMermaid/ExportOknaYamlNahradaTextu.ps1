# ==============================================================================
# Export oken z DB do YAML souborů s nahrazením $M: a $A: textů
#
# - Čte definice oken z CRP_VMC_OKNA (CRP DB)
# - Nahrazuje $M:xxx a $A:xxx texty z CRP_VMC_TEXTY (CRP DB)
# - SQL výrazy v textech evaluuje přes ALLSWAGS DB
# - Výstup: YAML soubory ve formátu proc_code / okno_typ / popis / syntaxe
#
# Použití:
#   .\export_okno_yaml_resolved.ps1                          # výchozí filtr YU2_%
#   .\export_okno_yaml_resolved.ps1 -ProcKodFilter 'YYC_%'
#   .\export_okno_yaml_resolved.ps1 -ProcKodFilter 'YU2_%','YYC_%'
# ==============================================================================

param(
    [string[]]$ProcKodFilter = @('ZCP_%'),
    [string]$Lang = 'CZ',
    [string]$OutputDir = $PSScriptRoot
)

# --- DB připojení -------------------------------------------------------------
$crpConnectionString      = 'Server=ROMADBI4\CRP;Database=DVENTUS;Trusted_Connection=True;'
$allswagsConnectionString = 'Server=SEVERUS\SQL2K22;Database=ALLSWAGS2K22;Trusted_Connection=True;'

# --- Konstanty pro placeholder prefixy (aby PS neinterpretoval $ jako proměnnou) ---
$prefixM    = '$M:'
$prefixA    = '$A:'
$prefixSI   = '$S:INTERAKCE'
$prefixSTTS = '$S:TTS'
$ampQuot    = '&quot;'

# ==============================================================================
# Pomocné funkce
# ==============================================================================

function Invoke-SqlQuery {
    param(
        [string]$ConnectionString,
        [string]$Query
    )
    $conn = New-Object System.Data.SqlClient.SqlConnection($ConnectionString)
    try {
        $conn.Open()
        $cmd = New-Object System.Data.SqlClient.SqlCommand($Query, $conn)
        $cmd.CommandTimeout = 120
        $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($cmd)
        $table = New-Object System.Data.DataTable
        [void]$adapter.Fill($table)
        return ,$table
    }
    finally {
        $conn.Close()
    }
}

function Invoke-SqlScalar {
    param(
        [string]$ConnectionString,
        [string]$Query
    )
    $conn = New-Object System.Data.SqlClient.SqlConnection($ConnectionString)
    try {
        $conn.Open()
        $cmd = New-Object System.Data.SqlClient.SqlCommand($Query, $conn)
        $cmd.CommandTimeout = 30
        $result = $cmd.ExecuteScalar()
        if ($result -is [System.DBNull]) { return $null }
        return $result
    }
    finally {
        $conn.Close()
    }
}

function Evaluate-SqlExpression {
    param([string]$Expression)

    $sql = "DECLARE @syntax nvarchar(max)`r`nSELECT @syntax = $Expression`r`nSELECT @syntax"
    try {
        $result = Invoke-SqlScalar -ConnectionString $allswagsConnectionString -Query $sql
        return $result
    }
    catch {
        Write-Warning "  ALLSWAGS evaluace selhala pro: $Expression -- $($_.Exception.Message)"
        return $null
    }
}

function Safe-String {
    param($val)
    if ($null -eq $val -or $val -is [System.DBNull]) { return '' }
    return $val.ToString()
}

function Is-SqlExpression {
    param([string]$Text)
    if ([string]::IsNullOrEmpty($Text)) { return $false }
    $t = $Text.TrimStart()
    return ($t.StartsWith("'") -or $t.StartsWith("N'") -or $t.StartsWith("@") -or $t.StartsWith("dbo."))
}

function Format-YamlValue {
    param(
        [string]$Key,
        $Value
    )

    if ($null -eq $Value -or $Value -is [System.DBNull]) {
        return ($Key + ': ""')
    }

    if ($Value -is [int] -or $Value -is [long] -or $Value -is [decimal] -or
        $Value -is [double] -or $Value -is [float] -or $Value -is [int16]) {
        return ($Key + ': ' + $Value.ToString())
    }

    $str = $Value.ToString()

    if ($str -eq '') {
        return ($Key + ': ""')
    }

    if ($str -match "`r`n|`n") {
        $lines = $str -split "`r?`n"
        $indented = $lines | ForEach-Object { ('  ' + $_) }
        return ($Key + ": |-`n" + ($indented -join "`n"))
    }

    return ($Key + ': ' + $str)
}

# ==============================================================================
# 1) Načtení všech textů z CRP_VMC_TEXTY
# ==============================================================================

Write-Host 'Nacitam texty z CRP_VMC_TEXTY...'

$langColumn = 'text_' + $Lang + '_F'

$textsQuery = @"
SELECT T.text_kod
    , T.proc_kod
    , COALESCE(T.${langColumn}, T.text) AS text_value
    , T.popis_arg
FROM dbo.CRP_VMC_TEXTY T
WHERE T.VALID = 1
ORDER BY T.text_kod, CASE WHEN T.proc_kod = '' THEN 1 ELSE 0 END
"@

$textsTable = Invoke-SqlQuery -ConnectionString $crpConnectionString -Query $textsQuery

$textsDict = @{}
foreach ($row in $textsTable.Rows) {
    $rawTk = $row['text_kod']
    if ($null -eq $rawTk -or $rawTk -is [System.DBNull]) { continue }
    $tk = $rawTk.ToString().Trim()
    $pk = (Safe-String $row['proc_kod']).Trim()
    $key = $tk + '|' + $pk
    if (-not $textsDict.ContainsKey($key)) {
        $tv = $null
        $pa = $null
        $rawTv = $row['text_value']
        $rawPa = $row['popis_arg']
        if ($null -ne $rawTv -and -not ($rawTv -is [System.DBNull])) { $tv = $rawTv.ToString() }
        if ($null -ne $rawPa -and -not ($rawPa -is [System.DBNull])) { $pa = $rawPa.ToString() }
        $textsDict[$key] = @{ text_value = $tv; popis_arg = $pa }
    }
}

Write-Host ('Nacteno ' + $textsTable.Rows.Count.ToString() + ' zaznamu textu.')

function Lookup-Text {
    param(
        [string]$TextKod,
        [string]$ProcKod
    )

    # Specifický pro proceduru
    $key = $TextKod + '|' + $ProcKod
    if ($textsDict.ContainsKey($key)) {
        return $textsDict[$key]
    }

    # Obecný (proc_kod = '')
    $key = $TextKod + '|'
    if ($textsDict.ContainsKey($key)) {
        return $textsDict[$key]
    }

    return $null
}

# ==============================================================================
# Nahrazovací funkce
# ==============================================================================

function Resolve-MessagePlaceholders {
    param(
        [string]$Text,
        [string]$ProcKod
    )

    # Regex: hledáme '$M:xxx' (single quotes v SQL syntaxi)
    $regex = [regex]"'\x24M:([^']+)'"

    while ($regex.IsMatch($Text)) {
        $m = $regex.Match($Text)
        $textKod = $m.Groups[1].Value
        $fullMatch = $m.Value  # e.g. '$M:BUTTON_OK'

        $lookup = Lookup-Text -TextKod $textKod -ProcKod $ProcKod

        # DEBUG: výpis co se hledá a co se najde
        $specificKey = $textKod + '|' + $ProcKod
        $generalKey = $textKod + '|'
        $foundSpecific = $textsDict.ContainsKey($specificKey)
        $foundGeneral = $textsDict.ContainsKey($generalKey)
        Write-Host ''
        Write-Host ('    M: ' + $textKod + ' | specific=' + $foundSpecific.ToString() + ' general=' + $foundGeneral.ToString())

        if ($null -ne $lookup -and $null -ne $lookup.text_value) {
            $mess = $lookup.text_value
            Write-Host ('    M: -> ' + $mess)

            # SQL výraz → vyhodnotit na ALLSWAGS
            if (Is-SqlExpression $mess) {
                $evaluated = Evaluate-SqlExpression $mess
                if ($null -ne $evaluated) {
                    $mess = $evaluated
                    Write-Host ('    M: ALLSWAGS -> ' + $mess)
                }
            }

            $replacement = "'" + $mess + "'"
            $Text = $Text.Replace($fullMatch, $replacement)
        }
        else {
            Write-Warning ('  Text ' + $textKod + ' nenalezen v CRP_VMC_TEXTY (proc_kod=' + $ProcKod + ')')
            $replacement = "'[?M:" + $textKod + "]'"
            $Text = $Text.Replace($fullMatch, $replacement)
        }
    }

    return $Text
}

function Resolve-ArgumentPlaceholders {
    <#
    .SYNOPSIS
        Nahrazuje '$A:TITLE' a '$A:TITLE_MIDDLE' — ostatní $A: placeholdery nechává beze změny.
    #>
    param(
        [string]$Text,
        [string]$ProcKod
    )

    $titleKeys = @('TITLE', 'TITLE_MIDDLE')

    foreach ($titleKey in $titleKeys) {
        $token = "'" + $prefixA + $titleKey + "'"
        if (-not $Text.Contains($token)) {
            continue
        }

        $lookup = Lookup-Text -TextKod $titleKey -ProcKod $ProcKod

        if ($null -ne $lookup -and $null -ne $lookup.text_value) {
            $mess = $lookup.text_value

            # SQL výraz → vyhodnotit na ALLSWAGS
            if (Is-SqlExpression $mess) {
                $evaluated = Evaluate-SqlExpression $mess
                if ($null -ne $evaluated) {
                    $mess = $evaluated
                }
            }

            # Ořezání HTML obálky z TITLE
            $titleHtmlWrapper = '<p align="left"><font size="8" color="black" class="font08">{0}</font></p>{1}'
            $mess = $mess.Replace($titleHtmlWrapper, '')

            Write-Host ('    A:' + $titleKey + ' -> ' + $mess)
            $replacement = "'" + $mess + "'"
            $Text = $Text.Replace($token, $replacement)
        }
        else {
            Write-Warning ('  ' + $titleKey + ' nenalezen v CRP_VMC_TEXTY (proc_kod=' + $ProcKod + ')')
        }
    }

    return $Text
}

function Resolve-ProcName {
    param(
        [string]$Text,
        [string]$ProcKod
    )

    $token = "'" + $prefixA + "PROC_NAME'"
    if ($Text.Contains($token)) {
        $name = $ProcKod
        if ($name.EndsWith('_GET')) {
            $name = $name.Substring(0, $name.Length - 4)
        }
        $replacement = "'" + $name.ToUpper() + "'"
        $Text = $Text.Replace($token, $replacement)
    }

    return $Text
}

# ==============================================================================
# 2) Načtení oken z CRP_VMC_OKNA
# ==============================================================================

$likeConditions = $ProcKodFilter | ForEach-Object { "O.PROC_KOD LIKE '$_'" }
$whereClause = $likeConditions -join ' OR '

$oknaQuery = @"
SELECT
    O.PROC_KOD AS proc_code,
    O.okno_typ,
    O.popis,
    O.SYNTAX AS syntaxe
FROM dbo.CRP_VMC_OKNA O
WHERE O.VALID = 1
  AND ($whereClause)
ORDER BY O.PROC_KOD
"@

Write-Host ('Nacitam okna z CRP_VMC_OKNA (filtr: ' + ($ProcKodFilter -join ', ') + ')...')
$oknaTable = Invoke-SqlQuery -ConnectionString $crpConnectionString -Query $oknaQuery
Write-Host ('Nalezeno ' + $oknaTable.Rows.Count.ToString() + ' oken.')

# ==============================================================================
# 3) Zpracování každého okna
# ==============================================================================

$count = 0

foreach ($row in $oknaTable.Rows) {
    $procCode = (Safe-String $row['proc_code']).Trim()
    $oknoTyp  = $row['okno_typ']
    $popis    = Safe-String $row['popis']
    $syntax   = Safe-String $row['syntaxe']

    if ([string]::IsNullOrEmpty($procCode)) {
        Write-Warning 'Radek bez proc_code -- preskakuji.'
        continue
    }

    Write-Host ('Zpracovavam: ' + $procCode) -NoNewline

    # DEBUG: první okno — diagnostika
    if ($count -eq 0) {
        Write-Host ''
        Write-Host ('  DEBUG textsDict count: ' + $textsDict.Count.ToString())
        Write-Host ('  DEBUG syntax length: ' + $syntax.Length.ToString())
        Write-Host ('  DEBUG syntax first 200: ' + $syntax.Substring(0, [Math]::Min(200, $syntax.Length)))
        $testRegex = [regex]"'\x24M:([^']+)'"
        $testMatch = $testRegex.Match($syntax)
        Write-Host ('  DEBUG regex match: ' + $testMatch.Success.ToString())
        if ($testMatch.Success) {
            Write-Host ('  DEBUG matched: ' + $testMatch.Value)
        }
        # Zkusíme jednoduchý test
        $containsDollarM = $syntax.Contains('$' + 'M:')
        Write-Host ('  DEBUG contains dollar-M: ' + $containsDollarM.ToString())
        # Ukázka klíčů ve slovníku
        $sampleKeys = $textsDict.Keys | Select-Object -First 5
        foreach ($sk in $sampleKeys) {
            Write-Host ('  DEBUG sample key: ' + $sk)
        }
    }

    if (-not [string]::IsNullOrEmpty($syntax)) {
        # Nahrazení $S: systémových proměnných prázdným řetězcem
        $tokenSI   = "'" + $prefixSI + "'"
        $tokenSTTS = "'" + $prefixSTTS + "'"
        $syntax = $syntax.Replace($tokenSI, '')
        $syntax = $syntax.Replace($tokenSTTS, '')

        # Nahrazení $M:xxx
        $syntax = Resolve-MessagePlaceholders -Text $syntax -ProcKod $procCode

        # Nahrazení pouze $A:TITLE
        $syntax = Resolve-ArgumentPlaceholders -Text $syntax -ProcKod $procCode
    }

    # Sestavení YAML
    $yamlLines = @()
    $yamlLines += Format-YamlValue -Key 'proc_code' -Value $procCode
    $yamlLines += Format-YamlValue -Key 'okno_typ'  -Value $oknoTyp
    $yamlLines += Format-YamlValue -Key 'popis'     -Value $popis
    $yamlLines += Format-YamlValue -Key 'syntaxe'   -Value $syntax

    $yamlContent = $yamlLines -join "`n"

    $filePath = Join-Path $OutputDir ($procCode + '.yaml')
    [System.IO.File]::WriteAllText($filePath, $yamlContent, (New-Object System.Text.UTF8Encoding($false)))

    Write-Host (' -> ' + $filePath)
    $count++
}

Write-Host ''
Write-Host ('Hotovo. Exportovano ' + $count.ToString() + ' souboru do ' + $OutputDir)

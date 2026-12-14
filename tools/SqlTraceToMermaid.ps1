# ==============================================================================
# SqlTraceToMermaid.ps1
#
# Converts a SQL trace file (sequence of EXEC calls from a WMS process walkthrough)
# into YAML screen definitions + a Mermaid .mmd flow diagram, ready for import
# into ScreenDefinitionEditor.
#
# Usage:
#   .\SqlTraceToMermaid.ps1 -SqlFile "trace.sql" -Server "SERVER\INSTANCE" -Database "DB_NAME"
#   .\SqlTraceToMermaid.ps1 -SqlFile "trace.sql" -Server "SERVER\INSTANCE" -Database "DB_NAME" -OutputDir "./output"
# ==============================================================================

param(
    [Parameter(Mandatory = $true)]
    [string]$SqlFile,

    [Parameter(Mandatory = $true)]
    [string]$Server,

    [Parameter(Mandatory = $true)]
    [string]$Database,

    [string]$OutputDir = './output'
)

# ==============================================================================
# Phase 1: Parse SQL trace
# ==============================================================================

Write-Host '=== Phase 1: Parsing SQL trace ===' -ForegroundColor Cyan

if (-not (Test-Path $SqlFile)) {
    Write-Error "SQL file not found: $SqlFile"
    exit 1
}

$sqlContent = [System.IO.File]::ReadAllText((Resolve-Path $SqlFile).Path, [System.Text.Encoding]::UTF8)

# --- Extract declared variables ---
$declaredVars = @{}
$declareRegex = [regex]'(?i)DECLARE\s+(@\w+)\s+\w+(?:\(\d+\))?\s*=\s*N?''([^'']*?)'''
$declareMatches = $declareRegex.Matches($sqlContent)
foreach ($dm in $declareMatches) {
    $varName = $dm.Groups[1].Value.ToLower()
    $varValue = $dm.Groups[2].Value
    $declaredVars[$varName] = $varValue
    Write-Host "  Declared variable: $($dm.Groups[1].Value) = '$varValue'"
}

# --- Parse EXEC blocks ---
# Strategy: split content into lines, then scan for EXEC statements and collect
# their continuation lines (parameters span multiple lines, ending when we hit
# a blank line, comment, or another statement).

$lines = $sqlContent -split "`r?`n"
$steps = [System.Collections.ArrayList]::new()

$i = 0
while ($i -lt $lines.Count) {
    $line = $lines[$i].Trim()

    # Skip non-EXEC lines
    if ($line -notmatch '(?i)^\s*EXEC\s+dbo\.(\w+)') {
        $i++
        continue
    }

    # Found an EXEC — collect the full statement
    $procName = $Matches[1]

    # Gather the full EXEC text (current line + continuation lines)
    $execLines = @($lines[$i])
    $j = $i + 1
    while ($j -lt $lines.Count) {
        $nextLine = $lines[$j].Trim()
        # Stop at: empty line, comment line, another statement, ROLLBACK, etc.
        if ($nextLine -eq '' -or
            $nextLine.StartsWith('--') -or
            $nextLine -match '(?i)^(EXEC\s|DECLARE\s|SET\s+TRANSACTION|BEGIN\s|ROLLBACK|COMMIT)') {
            break
        }
        $execLines += $lines[$j]
        $j++
    }
    $execText = $execLines -join ' '
    $i = $j

    # --- Parse parameters from the EXEC text ---
    # Remove the "EXEC dbo.PROC_NAME" prefix
    $paramText = $execText -replace '(?i)^\s*EXEC\s+dbo\.\w+\s*', ''

    $params = @{}
    # Match parameters: @name = value (where value can be N'...', @var, or bare number)
    $paramRegex = [regex]"(?i)@(\w+)\s*=\s*(?:N?'([^']*)'|(@\w+)|(-?\d+(?:\.\d+)?))"
    $paramMatches = $paramRegex.Matches($paramText)
    foreach ($pm in $paramMatches) {
        $pName = $pm.Groups[1].Value
        if ($pm.Groups[2].Success) {
            # String literal (N'...' or '...')
            $pValue = $pm.Groups[2].Value
        }
        elseif ($pm.Groups[3].Success) {
            # Variable reference — resolve from declared vars
            $varRef = $pm.Groups[3].Value.ToLower()
            if ($declaredVars.ContainsKey($varRef)) {
                $pValue = $declaredVars[$varRef]
            }
            else {
                $pValue = $pm.Groups[3].Value
            }
        }
        elseif ($pm.Groups[4].Success) {
            # Bare number
            $pValue = $pm.Groups[4].Value
        }
        else {
            $pValue = ''
        }
        $params[$pName] = $pValue
    }

    $stepNum = $steps.Count + 1
    [void]$steps.Add(@{
        StepNum   = $stepNum
        ProcName  = $procName
        Params    = $params
        Xml       = $null
    })

    Write-Host "  Step $stepNum : EXEC dbo.$procName  (@okno_typ=$($params['okno_typ']), @menuCode=$($params['menuCode']), @button=$($params['button']))"
}

if ($steps.Count -eq 0) {
    Write-Error 'No EXEC statements found in the SQL trace file.'
    exit 1
}

Write-Host "  Parsed $($steps.Count) steps." -ForegroundColor Green

# ==============================================================================
# Phase 2: Execute procedures against DB
# ==============================================================================

Write-Host ''
Write-Host '=== Phase 2: Executing procedures against DB ===' -ForegroundColor Cyan
Write-Host "  Server:   $Server"
Write-Host "  Database: $Database"

$connectionString = "Server=$Server;Database=$Database;Integrated Security=True;"

foreach ($step in $steps) {
    $procName = $step.ProcName
    $stepNum = $step.StepNum

    Write-Host "  Step $stepNum : Executing dbo.$procName ... " -NoNewline

    try {
        $conn = New-Object System.Data.SqlClient.SqlConnection($connectionString)
        $conn.Open()

        $cmd = New-Object System.Data.SqlClient.SqlCommand
        $cmd.Connection = $conn
        $cmd.CommandType = [System.Data.CommandType]::StoredProcedure
        $cmd.CommandText = "dbo.$procName"
        $cmd.CommandTimeout = 60

        # Add parameters
        foreach ($pKey in $step.Params.Keys) {
            $pVal = $step.Params[$pKey]
            # Determine type: numeric or string
            if ($pVal -match '^\d+$') {
                [void]$cmd.Parameters.AddWithValue("@$pKey", [int]$pVal)
            }
            else {
                [void]$cmd.Parameters.AddWithValue("@$pKey", $pVal)
            }
        }

        $reader = $cmd.ExecuteReader()

        # Read 1st resultset, 2nd column (index 1)
        $xmlValue = $null
        if ($reader.HasRows) {
            while ($reader.Read()) {
                if ($reader.FieldCount -ge 2) {
                    $val = $reader.GetValue(1)
                    if ($null -ne $val -and -not ($val -is [System.DBNull])) {
                        $xmlValue = $val.ToString()
                    }
                }
                # We only need the first row
                break
            }
        }

        $reader.Close()
        $conn.Close()

        $step.Xml = $xmlValue

        if ($null -ne $xmlValue) {
            $preview = $xmlValue.Substring(0, [Math]::Min(80, $xmlValue.Length))
            Write-Host "OK ($($xmlValue.Length) chars)" -ForegroundColor Green
        }
        else {
            Write-Host 'WARNING: No XML returned (null)' -ForegroundColor Yellow
        }
    }
    catch {
        Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
        $step.Xml = $null
    }
}

# ==============================================================================
# Phase 3: Assign XML to screens and save YAML
# ==============================================================================

Write-Host ''
Write-Host '=== Phase 3: Generating YAML files ===' -ForegroundColor Cyan

# Create output directory
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
    Write-Host "  Created output directory: $OutputDir"
}

$OutputDir = (Resolve-Path $OutputDir).Path

# Step N's XML → screen for step (N+1)
# Last step's XML → screen for step 1 (cycle)
$screenCount = $steps.Count
$yamlFiles = [System.Collections.ArrayList]::new()

for ($si = 0; $si -lt $screenCount; $si++) {
    # Which step provided the XML for this screen?
    # Screen (si) gets XML from step (si - 1), wrapping around
    $xmlSourceIdx = if ($si -eq 0) { $screenCount - 1 } else { $si - 1 }

    # The screen's procedure = the procedure that RUNS on this screen = this step's procedure
    # The screen's okno_typ = from this step's @okno_typ parameter
    $screenProc = $steps[$si].ProcName
    $screenOknoTyp = $steps[$si].Params['okno_typ']
    $screenXml = $steps[$xmlSourceIdx].Xml

    $stepLabel = '{0:D2}' -f ($si + 1)
    $nodeId = "s${stepLabel}_${screenProc}"
    $fileName = "${nodeId}.yaml"
    $filePath = Join-Path $OutputDir $fileName

    # Build YAML content
    $yamlLines = [System.Collections.ArrayList]::new()
    [void]$yamlLines.Add("proc_code: $screenProc")
    [void]$yamlLines.Add("okno_typ: $screenOknoTyp")

    if ($null -ne $screenXml -and $screenXml -ne '') {
        [void]$yamlLines.Add('syntaxe: |-')
        $xmlLines = $screenXml -split "`r?`n"
        foreach ($xmlLine in $xmlLines) {
            [void]$yamlLines.Add("  $xmlLine")
        }
    }
    else {
        [void]$yamlLines.Add('syntaxe: ""')
    }

    $yamlContent = $yamlLines -join "`n"
    [System.IO.File]::WriteAllText($filePath, $yamlContent, (New-Object System.Text.UTF8Encoding($false)))

    [void]$yamlFiles.Add(@{
        NodeId   = $nodeId
        FileName = $fileName
        StepIdx  = $si
    })

    Write-Host "  $fileName"
}

Write-Host "  Generated $($yamlFiles.Count) YAML files." -ForegroundColor Green

# ==============================================================================
# Phase 4: Generate Mermaid .mmd
# ==============================================================================

Write-Host ''
Write-Host '=== Phase 4: Generating Mermaid diagram ===' -ForegroundColor Cyan

$mmdLines = [System.Collections.ArrayList]::new()
[void]$mmdLines.Add('flowchart LR')

for ($si = 0; $si -lt $screenCount; $si++) {
    $sourceNode = $yamlFiles[$si].NodeId

    # Target = next step (wrapping around for the last one)
    $targetIdx = ($si + 1) % $screenCount
    $targetNode = $yamlFiles[$targetIdx].NodeId

    # Edge label: use @menuCode if non-empty, otherwise @button
    $menuCode = $steps[$si].Params['menuCode']
    $button = $steps[$si].Params['button']

    if ($null -ne $menuCode -and $menuCode -ne '') {
        $edgeLabel = "@menuCode=$menuCode"
    }
    elseif ($null -ne $button -and $button -ne '') {
        $edgeLabel = "@button=$button"
    }
    else {
        $edgeLabel = ''
    }

    [void]$mmdLines.Add("$sourceNode --> |`"$edgeLabel`"| $targetNode")
}

$mmdContent = $mmdLines -join "`n"

# .mmd filename = SQL filename with .mmd extension
$sqlBaseName = [System.IO.Path]::GetFileNameWithoutExtension($SqlFile)
$mmdFileName = "${sqlBaseName}.mmd"
$mmdFilePath = Join-Path $OutputDir $mmdFileName

[System.IO.File]::WriteAllText($mmdFilePath, $mmdContent, (New-Object System.Text.UTF8Encoding($false)))

Write-Host "  $mmdFileName"
Write-Host "  Generated Mermaid diagram with $screenCount edges." -ForegroundColor Green

# ==============================================================================
# Summary
# ==============================================================================

Write-Host ''
Write-Host '=== Done ===' -ForegroundColor Green
Write-Host "  Output directory: $OutputDir"
Write-Host "  YAML files:      $($yamlFiles.Count)"
Write-Host "  Mermaid file:    $mmdFileName"
Write-Host ''
Write-Host 'Next steps:' -ForegroundColor Cyan
Write-Host '  1. Open ScreenDefinitionEditor'
Write-Host '  2. Click "Import Mermaid"'
Write-Host "  3. Select $mmdFileName -> choose to add YAML -> select all .yaml files"

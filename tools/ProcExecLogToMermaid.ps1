# ==============================================================================
# ProcExecLogToMermaid.ps1
#
# Parses a PROC EXEC log file (containing EXEC calls with their result sets)
# into YAML screen definitions + a Mermaid .mmd flow diagram, ready for import
# into ScreenDefinitionEditor.
#
# Unlike SqlTraceToMermaid.ps1, this script does NOT execute procedures against
# a database — the results are already captured in the log file.
#
# Log file format:
#   -- PROC EXEC log
#   -- Customer: XXX
#   -- Started: YYYY-MM-DD HH:MM:SS
#   -- [timestamp] step N
#   EXEC dbo.PROC_NAME @param = value, ...
#   GO
#   -- ResultSet[0] (1 rows):
#   --   screenType,<UIDefinition ...>
#   <UIElements>...</UIDefinition>
#
# Usage:
#   .\ProcExecLogToMermaid.ps1 -LogFile "proc_log.sql"
#   .\ProcExecLogToMermaid.ps1 -LogFile "proc_log.sql" -OutputDir "./output"
#   .\ProcExecLogToMermaid.ps1 -LogFile "proc_log.sql" -Merge
#
# -Merge: Deduplicate screens by ProcCode. Screens with the same procedure
#         are merged into a single node with multiple edges (e.g., OK and ESC
#         from the same screen go to different targets).
# ==============================================================================

param(
    [Parameter(Mandatory = $true)]
    [string]$LogFile,

    [string]$OutputDir = './output',

    [switch]$Merge
)

# ==============================================================================
# Phase 1: Parse log file
# ==============================================================================

Write-Host '=== Phase 1: Parsing PROC EXEC log ===' -ForegroundColor Cyan

if (-not (Test-Path $LogFile)) {
    Write-Error "Log file not found: $LogFile"
    exit 1
}

$logContent = [System.IO.File]::ReadAllText((Resolve-Path $LogFile).Path, [System.Text.Encoding]::UTF8)
$lines = $logContent -split "`r?`n"

# --- Extract metadata from header ---
$customer = ''
$startedAt = ''
for ($h = 0; $h -lt [Math]::Min(10, $lines.Count); $h++) {
    if ($lines[$h] -match '^--\s*Customer:\s*(.+)$') {
        $customer = $Matches[1].Trim()
    }
    elseif ($lines[$h] -match '^--\s*Started:\s*(.+)$') {
        $startedAt = $Matches[1].Trim()
    }
}

if ($customer) { Write-Host "  Customer: $customer" }
if ($startedAt) { Write-Host "  Started:  $startedAt" }

# --- Parse step blocks ---
# Each step: EXEC block (proc name + params) + ResultSet[0] containing XML

$steps = [System.Collections.ArrayList]::new()

# State variables
$currentStepNum = 0
$currentProcName = ''
$currentExecLines = @()
$currentStep = $null
$inExec = $false
$inRS0 = $false
$rs0DataLines = [System.Collections.ArrayList]::new()

function Complete-Step {
    param(
        [hashtable]$Step,
        [System.Collections.ArrayList]$RS0Lines
    )

    if ($null -eq $Step) { return }

    # Join RS0 data lines and extract XML
    $joinedText = ($RS0Lines -join "`n").Trim()

    if ($joinedText -ne '') {
        # Extract the XML: <UIDefinition...>...</UIDefinition>
        $xmlMatch = [regex]::Match($joinedText, '<UIDefinition[\s\S]*?</UIDefinition>')
        if ($xmlMatch.Success) {
            $Step.Xml = $xmlMatch.Value
        }
    }
}

for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $trimmed = $line.Trim()

    # --- Check for step marker: "-- [timestamp] step N" ---
    if ($trimmed -match '^--\s*\[([^\]]+)\]\s*step\s+(\d+)') {
        # Finalize previous step
        if ($null -ne $currentStep) {
            Complete-Step -Step $currentStep -RS0Lines $rs0DataLines
            [void]$steps.Add($currentStep)
        }

        $currentStepNum = [int]$Matches[2]
        $currentStep = $null
        $inExec = $false
        $inRS0 = $false
        $rs0DataLines = [System.Collections.ArrayList]::new()
        continue
    }

    # --- Check for EXEC statement ---
    if ($trimmed -match '(?i)^EXEC\s+dbo\.(\w+)') {
        $currentProcName = $Matches[1]
        $currentExecLines = @($line)
        $inExec = $true
        $inRS0 = $false
        continue
    }

    # --- Inside EXEC block: collect continuation lines until GO ---
    if ($inExec) {
        if ($trimmed -ieq 'GO') {
            # Parse parameters from collected EXEC text
            $execText = $currentExecLines -join ' '
            $paramText = $execText -replace '(?i)^\s*EXEC\s+dbo\.\w+\s*', ''

            $params = @{}
            $paramRegex = [regex]"(?i)@(\w+)\s*=\s*(?:N?'([^']*)'|(-?\d+(?:\.\d+)?))"
            $paramMatches = $paramRegex.Matches($paramText)
            foreach ($pm in $paramMatches) {
                $pName = $pm.Groups[1].Value
                if ($pm.Groups[2].Success) {
                    $params[$pName] = $pm.Groups[2].Value
                }
                elseif ($pm.Groups[3].Success) {
                    $params[$pName] = $pm.Groups[3].Value
                }
                else {
                    $params[$pName] = ''
                }
            }

            $currentStep = @{
                StepNum  = $currentStepNum
                ProcName = $currentProcName
                Params   = $params
                Xml      = $null
            }

            $inExec = $false
            continue
        }

        # Continuation line (parameter)
        if ($trimmed -ne '' -and -not $trimmed.StartsWith('--')) {
            $currentExecLines += $line
        }
        continue
    }

    # --- After EXEC+GO: look for ResultSet[0] and collect its data ---
    if ($null -ne $currentStep) {
        # Start of ResultSet[0]
        if ($trimmed -match '^--\s*ResultSet\[0\]') {
            $inRS0 = $true
            $rs0DataLines = [System.Collections.ArrayList]::new()
            continue
        }

        if ($inRS0) {
            # Stop at ResultSet[N] where N > 0
            if ($trimmed -match '^--\s*ResultSet\[[1-9]') {
                $inRS0 = $false
                continue
            }

            # Data line in comment (starts with "--" + 2 or more spaces)
            if ($trimmed -match '^--\s{2,}(.+)$') {
                [void]$rs0DataLines.Add($Matches[1])
            }
            # Raw non-comment continuation line (XML content like <UIElements>...)
            elseif ($trimmed -ne '' -and -not $trimmed.StartsWith('--')) {
                [void]$rs0DataLines.Add($trimmed)
            }
            # Blank lines and other comments are skipped
        }
    }
}

# Finalize last step
if ($null -ne $currentStep) {
    Complete-Step -Step $currentStep -RS0Lines $rs0DataLines
    [void]$steps.Add($currentStep)
}

if ($steps.Count -eq 0) {
    Write-Error 'No steps found in the log file.'
    exit 1
}

# --- Summary ---
foreach ($step in $steps) {
    $xmlLen = if ($step.Xml) { $step.Xml.Length } else { 0 }
    $mc = $step.Params['menuCode']
    $btn = $step.Params['button']
    Write-Host "  Step $($step.StepNum): dbo.$($step.ProcName)  (@okno_typ=$($step.Params['okno_typ']), @menuCode=$mc, @button=$btn) -> XML: $xmlLen chars"
}

Write-Host "  Parsed $($steps.Count) steps." -ForegroundColor Green

# ==============================================================================
# Phase 2: Generate YAML files
# ==============================================================================

Write-Host ''
Write-Host '=== Phase 2: Generating YAML files ===' -ForegroundColor Cyan

# Create output directory
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
    Write-Host "  Created output directory: $OutputDir"
}

$OutputDir = (Resolve-Path $OutputDir).Path

# Step N's XML -> screen for step (N+1)
# Last step's XML -> screen for step 1 (cycle)
$screenCount = $steps.Count
$yamlFiles = [System.Collections.ArrayList]::new()

# Helper: write a YAML file for a screen
function Write-ScreenYaml {
    param([string]$FilePath, [string]$ProcName, [string]$OknoTyp, [string]$Xml)

    $yamlLines = [System.Collections.ArrayList]::new()
    [void]$yamlLines.Add("proc_code: $ProcName")
    [void]$yamlLines.Add("okno_typ: $OknoTyp")

    if ($null -ne $Xml -and $Xml -ne '') {
        [void]$yamlLines.Add('syntaxe: |-')
        $xmlLines = $Xml -split "`r?`n"
        foreach ($xmlLine in $xmlLines) {
            [void]$yamlLines.Add("  $xmlLine")
        }
    }
    else {
        [void]$yamlLines.Add('syntaxe: ""')
    }

    $yamlContent = $yamlLines -join "`n"
    [System.IO.File]::WriteAllText($FilePath, $yamlContent, (New-Object System.Text.UTF8Encoding($false)))
}

# Build per-step node ID mapping (used by Phase 3)
# In merge mode: all steps with same ProcName share one node ID
# In normal mode: each step has its own node ID (s01_PROC, s02_PROC, ...)
$stepNodeId = New-Object string[] $screenCount
$canonicalMap = [ordered]@{}  # ProcName -> @{ NodeId; FileName; StepIdx }

if ($Merge) {
    Write-Host '  Merge mode: deduplicating screens by ProcCode...' -ForegroundColor Yellow

    for ($si = 0; $si -lt $screenCount; $si++) {
        $screenProc = $steps[$si].ProcName

        if (-not $canonicalMap.Contains($screenProc)) {
            $nodeId = $screenProc
            $canonicalMap[$screenProc] = @{
                NodeId   = $nodeId
                FileName = "${nodeId}.yaml"
                StepIdx  = $si
            }
        }

        $stepNodeId[$si] = $canonicalMap[$screenProc].NodeId
    }

    # Generate YAML only for canonical (first occurrence) screens
    foreach ($proc in $canonicalMap.Keys) {
        $info = $canonicalMap[$proc]
        $si = $info.StepIdx
        $xmlSourceIdx = if ($si -eq 0) { $screenCount - 1 } else { $si - 1 }

        Write-ScreenYaml `
            -FilePath (Join-Path $OutputDir $info.FileName) `
            -ProcName $proc `
            -OknoTyp $steps[$si].Params['okno_typ'] `
            -Xml $steps[$xmlSourceIdx].Xml

        [void]$yamlFiles.Add($info)
        Write-Host "  $($info.FileName)"
    }

    Write-Host "  $screenCount steps -> $($canonicalMap.Count) unique screens." -ForegroundColor Green
}
else {
    # --- Normal mode: one YAML per step ---
    for ($si = 0; $si -lt $screenCount; $si++) {
        $xmlSourceIdx = if ($si -eq 0) { $screenCount - 1 } else { $si - 1 }

        $screenProc = $steps[$si].ProcName
        $screenOknoTyp = $steps[$si].Params['okno_typ']
        $screenXml = $steps[$xmlSourceIdx].Xml

        $stepLabel = '{0:D2}' -f ($si + 1)
        $nodeId = "s${stepLabel}_${screenProc}"
        $fileName = "${nodeId}.yaml"

        Write-ScreenYaml `
            -FilePath (Join-Path $OutputDir $fileName) `
            -ProcName $screenProc `
            -OknoTyp $screenOknoTyp `
            -Xml $screenXml

        $stepNodeId[$si] = $nodeId
        [void]$yamlFiles.Add(@{
            NodeId   = $nodeId
            FileName = $fileName
            StepIdx  = $si
        })

        Write-Host "  $fileName"
    }

    Write-Host "  Generated $($yamlFiles.Count) YAML files." -ForegroundColor Green
}

# ==============================================================================
# Phase 3: Generate Mermaid .mmd
# ==============================================================================

Write-Host ''
Write-Host '=== Phase 3: Generating Mermaid diagram ===' -ForegroundColor Cyan

$mmdLines = [System.Collections.ArrayList]::new()
[void]$mmdLines.Add('flowchart LR')

$edgeCount = 0
$seenEdges = @{}

for ($si = 0; $si -lt $screenCount; $si++) {
    $sourceNode = $stepNodeId[$si]

    # Target = next step (wrapping around for the last one)
    $targetIdx = ($si + 1) % $screenCount
    $targetNode = $stepNodeId[$targetIdx]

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

    # In merge mode, deduplicate identical edges (same source, target, label)
    $edgeKey = "${sourceNode}|${targetNode}|${edgeLabel}"
    if ($Merge -and $seenEdges.ContainsKey($edgeKey)) {
        continue
    }
    $seenEdges[$edgeKey] = $true

    [void]$mmdLines.Add("$sourceNode --> |`"$edgeLabel`"| $targetNode")
    $edgeCount++
}

$mmdContent = $mmdLines -join "`n"

# .mmd filename = log filename with .mmd extension
$logBaseName = [System.IO.Path]::GetFileNameWithoutExtension($LogFile)
$mmdFileName = "${logBaseName}.mmd"
$mmdFilePath = Join-Path $OutputDir $mmdFileName

[System.IO.File]::WriteAllText($mmdFilePath, $mmdContent, (New-Object System.Text.UTF8Encoding($false)))

Write-Host "  $mmdFileName"
Write-Host "  Generated Mermaid diagram with $edgeCount edges." -ForegroundColor Green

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

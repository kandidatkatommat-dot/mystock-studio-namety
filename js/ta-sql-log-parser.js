// ===== TA_SQL_LOG_PARSER =====
//
// Parser pro "PROC EXEC log" soubory generované při tracingu mobilního klienta.
// Vstup: textový log se strukturou:
//
//   -- PROC EXEC log
//   -- Customer: XXX
//   -- Started: YYYY-MM-DD HH:MM:SS
//   -- [timestamp] step N
//   EXEC dbo.PROC_NAME @param = value, ...
//   GO
//   -- ResultSet[0] (1 rows):
//   --   screenType,<UIDefinition ...>
//   <UIElements>...</UIDefinition>
//
// Výstup: { customer, startedAt, steps: [{stepNum, procName, params, xml}, ...] }
//
// Pure funkce — žádné side effects. Logika přesně odpovídá
// `tools/ProcExecLogToMermaid.ps1` fázi 1 (parser). Když se PS skript změní,
// stejné změny aplikuj zde a otestuj přes runTaSqlLogParserTests() v tests.js.

function parseTaSqlLog(text) {
  if (typeof text !== 'string') throw new Error('parseTaSqlLog: vstup není string');
  const lines = text.replace(/\r\n/g, '\n').split('\n');

  // --- Header (prvních 10 řádků) ---
  let customer = '', startedAt = '';
  for (let h = 0; h < Math.min(10, lines.length); h++) {
    let m = lines[h].match(/^--\s*Customer:\s*(.+)$/);
    if (m) customer = m[1].trim();
    m = lines[h].match(/^--\s*Started:\s*(.+)$/);
    if (m) startedAt = m[1].trim();
  }

  // --- Step extraction (state machine) ---
  const steps = [];
  let currentStepNum = 0;
  let currentStep = null;
  let inExec = false;
  let inRS0 = false;
  let execLines = [];
  let rs0Lines = [];

  function completeStep() {
    if (!currentStep) return;
    const joined = rs0Lines.join('\n').trim();
    if (joined) {
      const m = joined.match(/<UIDefinition[\s\S]*?<\/UIDefinition>/);
      if (m) currentStep.xml = m[0];
    }
    steps.push(currentStep);
  }

  function parseExecParams(execText) {
    const paramText = execText.replace(/^\s*EXEC\s+dbo\.\w+\s*/i, '');
    const params = {};
    const re = /@(\w+)\s*=\s*(?:N?'((?:[^']|'')*)'|(-?\d+(?:\.\d+)?))/gi;
    let m;
    while ((m = re.exec(paramText)) !== null) {
      const name = m[1];
      // Unescape doubled single quotes inside string literals
      if (m[2] !== undefined) params[name] = m[2].replace(/''/g, "'");
      else if (m[3] !== undefined) params[name] = m[3];
      else params[name] = '';
    }
    return params;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Step marker — "-- [timestamp] step N"
    let m = trimmed.match(/^--\s*\[([^\]]+)\]\s*step\s+(\d+)/);
    if (m) {
      if (currentStep) completeStep();
      currentStepNum = parseInt(m[2], 10);
      currentStep = null;
      inExec = false;
      inRS0 = false;
      execLines = [];
      rs0Lines = [];
      continue;
    }

    // EXEC start
    m = trimmed.match(/^EXEC\s+dbo\.(\w+)/i);
    if (m) {
      currentStep = { stepNum: currentStepNum, procName: m[1], params: {}, xml: null };
      execLines = [line];
      inExec = true;
      inRS0 = false;
      continue;
    }

    // Inside EXEC block
    if (inExec) {
      if (trimmed.toUpperCase() === 'GO') {
        currentStep.params = parseExecParams(execLines.join(' '));
        inExec = false;
        continue;
      }
      if (trimmed !== '' && !trimmed.startsWith('--')) execLines.push(line);
      continue;
    }

    // After EXEC+GO: ResultSet[0] handling
    if (currentStep) {
      if (/^--\s*ResultSet\[0\]/.test(trimmed)) {
        inRS0 = true;
        rs0Lines = [];
        continue;
      }
      if (inRS0) {
        if (/^--\s*ResultSet\[[1-9]/.test(trimmed)) { inRS0 = false; continue; }
        // Data line: "-- " + 2+ spaces + content
        const dm = trimmed.match(/^--\s{2,}(.+)$/);
        if (dm) { rs0Lines.push(dm[1]); continue; }
        // Raw continuation (non-comment, non-empty)
        if (trimmed !== '' && !trimmed.startsWith('--')) rs0Lines.push(trimmed);
      }
    }
  }

  if (currentStep) completeStep();

  return { customer, startedAt, steps };
}

// Vrátí pole [{nodeId, procName, params, xml, stepIdx}] popisující obrazovky
// k vytvoření. XML krok N → obrazovka pro krok (N+1); poslední → krok 1 (cyklus).
// V merge módu se obrazovky se stejným procName sloučí do jednoho uzlu.
function buildTaSqlScreenList(steps, opts) {
  opts = opts || {};
  const merge = !!opts.merge;
  const mergeMode = opts.mergeMode || 'proc';
  const N = steps.length;
  if (N === 0) return { screens: [], stepNodeId: [] };

  const stepNodeId = new Array(N);
  const screens = [];
  const seen = {};          // mergeKey → nodeId (v merge módu)
  const variantCount = {};  // procName → počet dosud přidělených variant

  for (let si = 0; si < N; si++) {
    const procName = steps[si].procName;
    const xmlSourceIdx = (si === 0) ? (N - 1) : (si - 1);
    const xml = steps[xmlSourceIdx].xml;

    if (merge) {
      const key = _screenMergeKey(procName, xml, mergeMode);
      if (seen[key] === undefined) {
        const variant = (variantCount[procName] || 0) + 1;
        variantCount[procName] = variant;
        const nodeId = variant === 1 ? procName : `${procName} (var. ${variant})`;
        seen[key] = nodeId;
        screens.push({
          nodeId,
          procName,
          params: steps[si].params,
          xml,
          stepIdx: si,
        });
      }
      stepNodeId[si] = seen[key];
    } else {
      const stepLabel = (si + 1).toString().padStart(2, '0');
      const nodeId = `s${stepLabel}_${procName}`;
      screens.push({
        nodeId,
        procName,
        params: steps[si].params,
        xml,
        stepIdx: si,
      });
      stepNodeId[si] = nodeId;
    }
  }

  return { screens, stepNodeId };
}

// Vrátí pole [{from, to, label}] popisující hrany flow diagramu.
// Label = "@menuCode=X" pokud má step neprázdný menuCode, jinak "@button=X".
// V merge módu se duplikátní hrany (stejný from|to|label) zahodí.
function buildTaSqlEdgeList(steps, stepNodeId, opts) {
  opts = opts || {};
  const merge = !!opts.merge;
  const N = steps.length;
  const edges = [];
  const seen = {};

  for (let si = 0; si < N; si++) {
    const from = stepNodeId[si];
    const to   = stepNodeId[(si + 1) % N];

    const mc  = steps[si].params['menuCode'];
    const btn = steps[si].params['button'];
    let label = '';
    if (mc !== undefined && mc !== '') label = `@menuCode=${mc}`;
    else if (btn !== undefined && btn !== '') label = `@button=${btn}`;

    if (merge) {
      const key = `${from}|${to}|${label}`;
      if (seen[key]) continue;
      seen[key] = true;
    }
    edges.push({ from, to, label });
  }
  return edges;
}

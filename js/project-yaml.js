// ===== PROJECT_YAML_SERIALIZER =====

function _serializeYaml(obj, indent) {
  if (indent === undefined) indent = 0;
  var pad = '  '.repeat(indent);
  var pad1 = '  '.repeat(indent + 1);

  if (obj === null || obj === undefined) return 'null';
  if (typeof obj === 'boolean') return obj ? 'true' : 'false';
  if (typeof obj === 'number') return String(obj);

  if (typeof obj === 'string') {
    // 1. Multiline → block scalar |-
    if (obj.indexOf('\n') !== -1) {
      var lines = obj.split('\n');
      return '|-\n' + lines.map(function(l) { return pad1 + l; }).join('\n');
    }
    // 2. Needs double-quoting?
    var needsQuote =
      obj === '' ||
      obj === 'null' || obj === 'true' || obj === 'false' ||
      /^-?\d+(\.\d+)?$/.test(obj) ||
      obj.indexOf('#') !== -1 ||
      obj.indexOf(': ') !== -1 ||
      obj.indexOf('[') !== -1 ||
      obj.indexOf('{') !== -1 ||
      obj.indexOf('"') !== -1 ||
      obj.indexOf('\\') !== -1 ||
      /^[-:?!&*|>%@`']/.test(obj);
    if (needsQuote) {
      var escaped = obj
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t');
      return '"' + escaped + '"';
    }
    // 3. Plain scalar
    return obj;
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]';
    var lines = [];
    obj.forEach(function(item) {
      if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
        // Object item: first key on same line as dash
        var keys = Object.keys(item);
        if (keys.length === 0) {
          lines.push(pad + '- {}');
          return;
        }
        var firstKey = keys[0];
        var firstVal = item[firstKey];
        var firstSer = _serializeYaml(firstVal, indent + 2);
        var firstKeyStr = /^\d+$/.test(firstKey) ? "'" + firstKey + "'" : firstKey;
        if (firstSer.charAt(0) === '\n') {
          lines.push(pad + '- ' + firstKeyStr + ':' + firstSer);
        } else {
          lines.push(pad + '- ' + firstKeyStr + ': ' + firstSer);
        }
        for (var i = 1; i < keys.length; i++) {
          var k = keys[i];
          var v = item[k];
          var kStr = /^\d+$/.test(k) ? "'" + k + "'" : k;
          var ser = _serializeYaml(v, indent + 2);
          if (ser.charAt(0) === '\n') {
            lines.push(pad1 + kStr + ':' + ser);
          } else {
            lines.push(pad1 + kStr + ': ' + ser);
          }
        }
      } else {
        var ser = _serializeYaml(item, indent + 1);
        if (ser.indexOf('\n') !== -1) {
          lines.push(pad + '-\n' + pad1 + ser);
        } else {
          lines.push(pad + '- ' + ser);
        }
      }
    });
    return '\n' + lines.join('\n');
  }

  if (typeof obj === 'object') {
    var keys = Object.keys(obj);
    if (keys.length === 0) return '{}';
    var lines = [];
    keys.forEach(function(k) {
      var kStr = /^\d+$/.test(k) ? "'" + k + "'" : k;
      var v = obj[k];
      var ser = _serializeYaml(v, indent + 1);
      if (ser.charAt(0) === '\n') {
        // array or multiline block
        lines.push(pad + kStr + ':' + ser);
      } else if (ser.indexOf('\n') !== -1) {
        // block scalar (|-...)
        lines.push(pad + kStr + ': ' + ser);
      } else {
        lines.push(pad + kStr + ': ' + ser);
      }
    });
    return '\n' + lines.join('\n');
  }

  return String(obj);
}

function _projectToYaml(project) {
  var ser = _serializeYaml(project, 0);
  // Top-level object starts with \n — strip it
  return ser.charAt(0) === '\n' ? ser.slice(1) : ser;
}

// ===== PROJECT_YAML_PARSER =====

function _parseYaml(text) {
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  var lines = text.split('\n');
  var pos = { i: 0 };
  var result = _yamlParseValue(lines, pos, 0);
  return result;
}

function _yamlGetIndent(line) {
  var m = line.match(/^(\s*)/);
  return m ? m[1].length : 0;
}

function _yamlIsBlank(line) {
  return line.trim() === '' || line.trim().charAt(0) === '#';
}

function _yamlParseScalar(raw) {
  raw = raw.trim();
  if (raw === 'null' || raw === '~') return null;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  // Single-quoted
  if (raw.charAt(0) === "'" && raw.charAt(raw.length - 1) === "'") {
    return raw.slice(1, -1);
  }
  // Double-quoted
  if (raw.charAt(0) === '"' && raw.charAt(raw.length - 1) === '"') {
    var inner = raw.slice(1, -1);
    return inner
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t');
  }
  // Inline [] or {}
  if (raw === '[]') return [];
  if (raw === '{}') return {};
  return raw;
}

function _yamlParseValue(lines, pos, baseIndent) {
  // Skip blank/comment lines
  while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
  if (pos.i >= lines.length) return null;

  var line = lines[pos.i];
  var indent = _yamlGetIndent(line);
  var trimmed = line.trim();

  // Block scalar |- or |
  if (trimmed === '|-' || trimmed === '|') {
    var chomping = trimmed === '|-' ? 'strip' : 'clip';
    pos.i++;
    var blockLines = [];
    var blockIndent = -1;
    while (pos.i < lines.length) {
      var bl = lines[pos.i];
      if (bl.trim() === '') {
        blockLines.push('');
        pos.i++;
        continue;
      }
      var bi = _yamlGetIndent(bl);
      if (blockIndent === -1) blockIndent = bi;
      if (bi < blockIndent) break;
      blockLines.push(bl.slice(blockIndent));
      pos.i++;
    }
    // Remove trailing blank lines for strip
    while (blockLines.length > 0 && blockLines[blockLines.length - 1] === '') {
      blockLines.pop();
    }
    var result = blockLines.join('\n');
    if (chomping === 'clip') result += '\n';
    return result;
  }

  // Inline [] or {}
  if (trimmed === '[]') { pos.i++; return []; }
  if (trimmed === '{}') { pos.i++; return {}; }

  // Block sequence
  if (trimmed.charAt(0) === '-' && (trimmed.length === 1 || trimmed.charAt(1) === ' ')) {
    return _yamlParseSequence(lines, pos, indent);
  }

  // Block mapping — use _yamlFindKeyColon to skip colons inside quotes
  if (_yamlFindKeyColon(trimmed) !== -1) {
    return _yamlParseMapping(lines, pos, indent);
  }

  // Plain scalar on its own line (shouldn't normally happen at top-level)
  pos.i++;
  return _yamlParseScalar(trimmed);
}

function _yamlParseMapping(lines, pos, mappingIndent) {
  var obj = {};
  while (pos.i < lines.length) {
    while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
    if (pos.i >= lines.length) break;
    var line = lines[pos.i];
    var indent = _yamlGetIndent(line);
    if (indent !== mappingIndent) break;
    var trimmed = line.trim();
    // Must be a key: ... line
    var colonIdx = _yamlFindKeyColon(trimmed);
    if (colonIdx === -1) break;
    var rawKey = trimmed.slice(0, colonIdx).trim();
    var key = _yamlParseScalar(rawKey);
    if (typeof key !== 'string' && typeof key !== 'number') key = String(key);
    // Normalize: if key is a number from single-quote like '0' → stay as string
    // (integer normalization happens in _applyProjectData)
    var rest = trimmed.slice(colonIdx + 1).trim();
    pos.i++;
    if (rest === '' || rest === '|' || rest === '|-' || rest === '[]' || rest === '{}') {
      if (rest === '' ) {
        // Value is the next indented block
        while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
        if (pos.i < lines.length && _yamlGetIndent(lines[pos.i]) > mappingIndent) {
          obj[key] = _yamlParseValue(lines, pos, mappingIndent + 1);
        } else {
          obj[key] = null;
        }
      } else if (rest === '[]') {
        obj[key] = [];
      } else if (rest === '{}') {
        obj[key] = {};
      } else {
        // block scalar: create synthetic context with the marker at consistent indentation
        var blockLines = [' '.repeat(mappingIndent + 2) + rest].concat(lines.slice(pos.i));
        var blockPos = { i: 0 };
        obj[key] = _yamlParseValue(blockLines, blockPos, mappingIndent + 2);
        pos.i += blockPos.i - 1; // -1: synthetic header line doesn't exist in original lines[]
      }
    } else {
      obj[key] = _yamlParseScalar(rest);
    }
  }
  return obj;
}

function _yamlParseSequence(lines, pos, seqIndent) {
  var arr = [];
  while (pos.i < lines.length) {
    while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
    if (pos.i >= lines.length) break;
    var line = lines[pos.i];
    var indent = _yamlGetIndent(line);
    if (indent < seqIndent) break;
    if (indent > seqIndent) break;
    var trimmed = line.trim();
    if (trimmed.charAt(0) !== '-') break;
    var rest = trimmed.slice(1).trim();
    pos.i++;
    if (rest === '') {
      // Next indented block is the item value
      while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
      if (pos.i < lines.length && _yamlGetIndent(lines[pos.i]) > seqIndent) {
        arr.push(_yamlParseValue(lines, pos, seqIndent + 1));
      } else {
        arr.push(null);
      }
    } else if (rest === '[]') {
      arr.push([]);
    } else if (rest === '{}') {
      arr.push({});
    } else if (rest.indexOf(': ') !== -1 || _yamlFindKeyColon(rest) === rest.length - 1) {
      // Inline object start on the dash line, rest of object on following lines
      var colonIdx = _yamlFindKeyColon(rest);
      var rawKey = rest.slice(0, colonIdx).trim();
      var key = _yamlParseScalar(rawKey);
      if (typeof key !== 'string' && typeof key !== 'number') key = String(key);
      var valRest = rest.slice(colonIdx + 1).trim();
      var obj = {};
      var firstKeyIndent = seqIndent + 2; // effective indent of first key (after "- ")
      if (valRest === '') {
        // value is next indented block — only if DEEPER than key indent
        while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
        if (pos.i < lines.length && _yamlGetIndent(lines[pos.i]) > firstKeyIndent) {
          obj[key] = _yamlParseValue(lines, pos, firstKeyIndent + 1);
        } else {
          obj[key] = null;
        }
      } else if (valRest === '[]') { obj[key] = []; }
      else if (valRest === '{}') { obj[key] = {}; }
      else if (valRest === '|-' || valRest === '|') {
        var tempLines = [' '.repeat(seqIndent + 2) + valRest].concat(lines.slice(pos.i));
        var tempPos = { i: 0 };
        obj[key] = _yamlParseValue(tempLines, tempPos, seqIndent + 2);
        pos.i += tempPos.i - 1; // -1: synthetic header line doesn't exist in original lines[]
      } else {
        obj[key] = _yamlParseScalar(valRest);
      }
      // Continue reading rest of mapping at seqIndent+1
      while (pos.i < lines.length) {
        while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
        if (pos.i >= lines.length) break;
        var nextLine = lines[pos.i];
        var nextIndent = _yamlGetIndent(nextLine);
        if (nextIndent <= seqIndent) break;
        var nextTrimmed = nextLine.trim();
        var nextColon = _yamlFindKeyColon(nextTrimmed);
        if (nextColon === -1) break;
        var nKey = _yamlParseScalar(nextTrimmed.slice(0, nextColon).trim());
        if (typeof nKey !== 'string' && typeof nKey !== 'number') nKey = String(nKey);
        var nRest = nextTrimmed.slice(nextColon + 1).trim();
        pos.i++;
        if (nRest === '') {
          while (pos.i < lines.length && _yamlIsBlank(lines[pos.i])) pos.i++;
          if (pos.i < lines.length && _yamlGetIndent(lines[pos.i]) > nextIndent) {
            obj[nKey] = _yamlParseValue(lines, pos, nextIndent + 1);
          } else { obj[nKey] = null; }
        } else if (nRest === '[]') { obj[nKey] = []; }
        else if (nRest === '{}') { obj[nKey] = {}; }
        else if (nRest === '|-' || nRest === '|') {
          var nBlockLines = [' '.repeat(nextIndent + 2) + nRest].concat(lines.slice(pos.i));
          var nBlockPos = { i: 0 };
          obj[nKey] = _yamlParseValue(nBlockLines, nBlockPos, nextIndent + 2);
          pos.i += nBlockPos.i - 1; // -1: synthetic header line doesn't exist in original lines[]
        } else {
          obj[nKey] = _yamlParseScalar(nRest);
        }
      }
      arr.push(obj);
    } else {
      arr.push(_yamlParseScalar(rest));
    }
  }
  return arr;
}

function _yamlFindKeyColon(trimmed) {
  // Find ': ' or trailing ':' that is a mapping key separator
  // Must not be inside quotes
  var inSingle = false, inDouble = false;
  for (var i = 0; i < trimmed.length; i++) {
    var ch = trimmed.charAt(i);
    if (ch === "'" && !inDouble) { inSingle = !inSingle; continue; }
    if (ch === '"' && !inSingle) { inDouble = !inDouble; continue; }
    if (!inSingle && !inDouble && ch === ':') {
      if (i === trimmed.length - 1) return i; // trailing colon
      if (trimmed.charAt(i + 1) === ' ') return i; // ': '
    }
  }
  return -1;
}

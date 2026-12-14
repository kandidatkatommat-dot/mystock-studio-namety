#!/usr/bin/env python3
"""
sql2mermaid.py - Converts Ventus KONFIG SQL procedures to Mermaid flowcharts.

Parses routing logic (procx handlers, vetev branches, prubezne vetve) and generates
Mermaid flowcharts showing screen transitions with conditions.

Usage: python sql2mermaid.py input.sql [output.mmd]
       python sql2mermaid.py input.sql              (writes to stdout)
"""

import re
import sys
import colorsys


# ---------------------------------------------------------------------------
# Color generation
# ---------------------------------------------------------------------------

def generate_color(index):
    """Generate visually distinct colors using golden-ratio hue spacing."""
    hue = (index * 0.618033988749895) % 1.0
    sat = 0.55 + (index % 3) * 0.12
    light = 0.35 + (index % 2) * 0.12
    r, g, b = colorsys.hls_to_rgb(hue, light, sat)
    return f"#{int(r * 255):02X}{int(g * 255):02X}{int(b * 255):02X}"


# ---------------------------------------------------------------------------
# Preprocessing
# ---------------------------------------------------------------------------

def strip_comments(text):
    """Remove /* */ block comments and -- line comments, preserving line count."""
    result = []
    i = 0
    in_str = False
    while i < len(text):
        c = text[i]
        # Inside string literal
        if in_str:
            result.append(c)
            if c == "'" and i + 1 < len(text) and text[i + 1] == "'":
                result.append(text[i + 1])
                i += 2
                continue
            if c == "'":
                in_str = False
            i += 1
            continue
        # String start
        if c == "'":
            in_str = True
            result.append(c)
            i += 1
            continue
        # Block comment
        if text[i:i + 2] == '/*':
            end = text.find('*/', i + 2)
            if end < 0:
                break
            # Preserve newline count
            result.append('\n' * text[i:end + 2].count('\n'))
            i = end + 2
            continue
        # Line comment
        if text[i:i + 2] == '--':
            end = text.find('\n', i)
            if end < 0:
                break
            result.append('\n')
            i = end + 1
            continue
        result.append(c)
        i += 1
    return ''.join(result)


def preprocess(raw_text):
    """Strip comments and #ifdef directives. Return list of lines (line count preserved)."""
    text = strip_comments(raw_text)
    lines = []
    for line in text.split('\n'):
        s = line.strip().upper()
        if any(s.startswith(p) for p in (
            '#IFDEF', '#ENDIF', '#ELSE', '#IFNDEF', '#INSTALLAGENTS',
        )):
            lines.append('')
        else:
            lines.append(line)
    return lines


# ---------------------------------------------------------------------------
# Line-type helpers
# ---------------------------------------------------------------------------

def is_begin(line):
    s = line.strip().upper()
    return s == 'BEGIN'


def is_end(line):
    s = line.strip().upper()
    return s == 'END' or s.startswith('END ') or s == 'END;'


# ---------------------------------------------------------------------------
# Main loop detection
# ---------------------------------------------------------------------------

def find_main_loop(lines):
    """Find the WHILE 1=1 loop that directly contains IF @procx handler blocks.

    Handles nested WHILE loops by finding the innermost one that encloses
    the first IF @procx pattern.
    Returns (content_start, content_end) or None.
    """
    # Find the first IF @procx = or IF @procx IN pattern
    handler_pat = re.compile(
        r'(?:ELSE\s+)?IF\s+@PROCX\s*[=I]', re.IGNORECASE,
    )
    handler_line = None
    for i, line in enumerate(lines):
        if handler_pat.match(line.strip()):
            handler_line = i
            break
    if handler_line is None:
        return None

    # Find the closest WHILE 1=1 before the handler that encloses it
    best = None
    for i, line in enumerate(lines):
        if i >= handler_line:
            break
        if not re.match(r'\s*WHILE\s+1\s*=\s*1\b', line, re.IGNORECASE):
            continue
        # Find BEGIN
        j = i + 1
        while j < len(lines) and not is_begin(lines[j]):
            j += 1
        if j >= len(lines):
            continue
        # Find matching END
        depth = 1
        k = j + 1
        while k < len(lines):
            if is_begin(lines[k]):
                depth += 1
            if is_end(lines[k]):
                depth -= 1
                if depth == 0:
                    if k > handler_line:
                        best = (j + 1, k - 1)
                    break
            k += 1
    return best


# ---------------------------------------------------------------------------
# Handler block discovery
# ---------------------------------------------------------------------------

def find_handler_blocks(lines, start, end, var_name):
    """Find all  IF/ELSE IF <var_name> = 'X'  or  IN ('X','Y')  blocks
    at the top nesting level within [start..end].

    Returns [(name, content_start, content_end), ...] where content is between
    the handler's BEGIN and its matching END (exclusive).
    Multiple entries are returned for IN() with one per value (same block range).
    """
    handlers = []
    pat_eq = re.compile(
        rf"(?:ELSE\s+)?IF\s+{re.escape(var_name)}\s*=\s*'([^']+)'",
        re.IGNORECASE,
    )
    pat_in = re.compile(
        rf"(?:ELSE\s+)?IF\s+{re.escape(var_name)}\s+IN\s*\(([^)]+)\)",
        re.IGNORECASE,
    )

    depth = 0
    i = start
    while i <= end:
        stripped = lines[i].strip()

        if is_begin(stripped):
            depth += 1
            i += 1
            continue
        if is_end(stripped):
            depth -= 1
            i += 1
            continue

        # Only match at the top level (depth 0)
        if depth != 0:
            i += 1
            continue

        # Try equality match:  IF @var = 'X'
        m = pat_eq.match(stripped)
        if m:
            names = [m.group(1)]
        else:
            # Try IN match:  IF @var IN ('X', 'Y')
            m = pat_in.match(stripped)
            if m:
                names = re.findall(r"'([^']+)'", m.group(1))
            else:
                i += 1
                continue

        # Found a handler — find its BEGIN
        j = i + 1
        while j <= end and not is_begin(lines[j]):
            j += 1
        if j > end:
            i += 1
            continue
        # Find matching END
        blk_depth = 1
        k = j + 1
        while k <= end:
            if is_begin(lines[k]):
                blk_depth += 1
            if is_end(lines[k]):
                blk_depth -= 1
                if blk_depth == 0:
                    break
            k += 1
        for name in names:
            handlers.append((name, j + 1, k - 1))
        # Update outer depth — the handler's BEGIN/END was consumed
        i = k + 1

    return handlers


# ---------------------------------------------------------------------------
# Core: parse a handler block for routing edges
# ---------------------------------------------------------------------------

_STOP_KEYWORDS = frozenset([
    'SET', 'SELECT', 'EXEC', 'EXECUTE', 'BREAK', 'RAISERROR', 'THROW',
    'UPDATE', 'DELETE', 'INSERT', 'DECLARE', 'OPEN', 'CLOSE', 'FETCH',
    'DEALLOCATE', 'WHILE', 'RETURN', 'PRINT', 'GOTO',
])


def _line_starts_with_keyword(upper_line):
    """Check if line starts with a SQL keyword that would NOT be part of a multi-line IF condition."""
    for kw in _STOP_KEYWORDS:
        if upper_line.startswith(kw + ' ') or upper_line.startswith(kw + '\t') or upper_line == kw:
            return True
    return False


def parse_block_edges(lines, start, end, source, target_vars=None):
    """Parse a handler block and extract routing edges.

    target_vars maps variable names (e.g. '@procx_next') to an arbitrary type tag.
    Default: {'@procx_next': 'next', '@procx_vetev': 'vetev'}

    Returns [(source, target, condition_label), ...]
    """
    if target_vars is None:
        target_vars = {'@procx_next': 'next', '@procx_vetev': 'vetev'}

    edges = []
    depth = 0
    cond_stack = []       # [(condition_text, depth)]
    accum = False         # accumulating multi-line IF condition
    accum_buf = ''
    paren_depth = 0

    i = start
    while i <= end:
        raw_line = lines[i]
        line = raw_line.strip()
        if not line:
            i += 1
            continue

        upper = line.upper()

        # --- While accumulating multi-line condition ---
        if accum:
            if is_begin(line):
                depth += 1
                cond = re.sub(r'\s+', ' ', accum_buf).strip()
                if cond:
                    cond_stack.append((cond, depth))
                accum = False
                accum_buf = ''
                paren_depth = 0
                i += 1
                continue
            if is_end(line):
                # Should not happen during accumulation but handle gracefully
                accum = False
                accum_buf = ''
                paren_depth = 0
                # Fall through to END handling (don't increment i)
            elif paren_depth <= 0 and (
                _line_starts_with_keyword(upper) or
                upper.startswith('IF ') or
                upper.startswith('ELSE')
            ):
                # New statement at balanced parens → discard accumulation
                accum = False
                accum_buf = ''
                paren_depth = 0
                # Re-process this line
                continue
            else:
                accum_buf += ' ' + line
                paren_depth += line.count('(') - line.count(')')
                i += 1
                continue

        # --- BEGIN ---
        if is_begin(line):
            depth += 1
            i += 1
            continue

        # --- END ---
        if is_end(line):
            while cond_stack and cond_stack[-1][1] >= depth:
                cond_stack.pop()
            depth -= 1
            i += 1
            continue

        # --- ELSE IF ---
        if upper.startswith('ELSE IF ') or upper.startswith('ELSE IF\t'):
            accum = True
            m = re.match(r'ELSE\s+IF\s+(.*)', line, re.IGNORECASE | re.DOTALL)
            accum_buf = m.group(1).strip() if m else ''
            paren_depth = accum_buf.count('(') - accum_buf.count(')')
            i += 1
            continue

        # --- ELSE (without IF) ---
        if upper == 'ELSE' or (upper.startswith('ELSE') and not upper.startswith('ELSE IF')):
            i += 1
            continue

        # --- IF (new condition, not a handler-level IF) ---
        if upper.startswith('IF '):
            accum = True
            m = re.match(r'IF\s+(.*)', line, re.IGNORECASE | re.DOTALL)
            accum_buf = m.group(1).strip() if m else ''
            paren_depth = accum_buf.count('(') - accum_buf.count(')')
            i += 1
            continue

        # --- Check for target variable assignments ---
        # Skip EXEC lines — they contain @var = @var as parameters, not assignments
        if upper.startswith('EXEC ') or upper.startswith('EXECUTE '):
            i += 1
            continue

        for var in target_vars:
            esc = re.escape(var)
            # 1) Literal string:  SET @var = 'TARGET'
            m = re.search(esc + r"\s*=\s*'([^']+)'", line, re.IGNORECASE)
            if m:
                target = m.group(1)
            else:
                # 2) Dynamic target:  SET @var = dbo.func(...)  or  SET @var = @other
                # Require SET prefix to avoid matching EXEC parameters
                m = re.search(r'SET\s+' + esc + r"\s*=\s*([^\s,'][^\r\n]*)",
                              line, re.IGNORECASE)
                if not m:
                    continue
                raw = m.group(1).strip().rstrip(';')
                # Skip empty/trivial assignments
                if not raw or raw == "''" or raw.upper() == 'NULL':
                    continue
                # Clean up: remove @ signs and quotes for readability
                target = raw.replace('@', '').replace("'", '')
            conds = [c[0] for c in cond_stack]
            label = ' AND '.join(conds) if conds else ' '
            edges.append((source, target, label))
            break

        i += 1

    return edges


# ---------------------------------------------------------------------------
# Prubezna vetev (pipeline branch) parsing
# ---------------------------------------------------------------------------

def parse_prub_vetev_block(lines, start, end, vetev_name):
    """Parse a prubezna vetev handler and extract edges.

    Detects INSERT INTO @tbl_procx_vetev for step definitions,
    then parses the iteration loop for step handlers and end-marker logic.
    """
    edges = []

    # --- 1. Parse VALUES from INSERT INTO @tbl_procx_vetev ---
    steps = []  # (procx, poradi, condition_or_None)
    in_values = False
    val_pattern = re.compile(
        r"\(\s*'([^']+)'\s*,\s*@\w+\s*,\s*(\d+)\s*,\s*(.+?)\s*\)",
        re.IGNORECASE,
    )
    case_pattern = re.compile(
        r'CASE\s+WHEN\s+(.+?)\s+THEN\s+1\s+ELSE\s+0\s+END',
        re.IGNORECASE,
    )

    for i in range(start, end + 1):
        line = lines[i].strip()
        upper = line.upper()

        if not in_values:
            if '@TBL_PROCX_VETEV' in upper and 'INSERT' in upper:
                in_values = True
            continue

        # Inside or right after INSERT
        for m in val_pattern.finditer(line):
            procx = m.group(1)
            poradi = int(m.group(2))
            cond_expr = m.group(3).strip()

            cm = case_pattern.match(cond_expr)
            if cm:
                condition = cm.group(1).strip()
            elif cond_expr == '1':
                condition = ' '
            elif cond_expr == '0':
                condition = None
            else:
                condition = None
            steps.append((procx, poradi, condition))

        # Detect end of VALUES block (a line that doesn't look like a value entry or comment)
        if not val_pattern.search(line) and not upper.startswith('VALUES') and line and not line.startswith(',') and not line.startswith('--'):
            in_values = False

    # --- 2. Edges for actual screen steps (poradi > 0, condition present, ends with _GET) ---
    for procx, poradi, condition in steps:
        if poradi > 0 and condition is not None and procx.endswith('_GET'):
            edges.append((vetev_name, procx, condition))

    # --- 3. Parse end-marker handlers inside the WHILE @procx_prub_next loop ---
    end_marker_pattern = re.compile(
        r"IF\s+@akt_vetev_procx\s*=\s*'([^']*(?:END|COMPLETED)[^']*)'",
        re.IGNORECASE,
    )
    for i in range(start, end + 1):
        upper = lines[i].strip().upper()
        if 'WHILE' in upper and '@PROCX_PRUB_NEXT' in upper:
            # Scan for end-marker handlers
            j = i + 1
            while j <= end:
                line = lines[j].strip()
                m = end_marker_pattern.match(line)
                if m:
                    # Find its BEGIN/END block
                    k = j + 1
                    while k <= end and not is_begin(lines[k]):
                        k += 1
                    if k > end:
                        break
                    blk_depth = 1
                    blk_end = k + 1
                    while blk_end <= end:
                        if is_begin(lines[blk_end]):
                            blk_depth += 1
                        if is_end(lines[blk_end]):
                            blk_depth -= 1
                            if blk_depth == 0:
                                break
                        blk_end += 1
                    # Parse the block for literal targets
                    sub_edges = parse_block_edges(
                        lines, k + 1, blk_end - 1, vetev_name,
                        {'@procx_prub_next': 'next', '@procx_prub_vetev': 'vetev'},
                    )
                    edges.extend(sub_edges)
                    j = blk_end + 1
                else:
                    j += 1
            break  # only process the first WHILE loop

    return edges


# ---------------------------------------------------------------------------
# Mermaid generation
# ---------------------------------------------------------------------------

def generate_mermaid(all_edges):
    """Build Mermaid flowchart text from a list of (source, target, condition) edges."""
    # Group edges by source, preserving insertion order
    by_source = {}
    source_order = []
    for src, tgt, cond in all_edges:
        if src not in by_source:
            by_source[src] = []
            source_order.append(src)
        by_source[src].append((tgt, cond))

    # Sort sources alphabetically for deterministic output
    sorted_src = sorted(source_order)

    out = [
        '---',
        'config:',
        ' flowchart:',
        '  defaultRenderer: elk',
        '---',
        'flowchart LR',
        'classDef str stroke:#0f0',
    ]

    edge_idx = 0
    for si, src in enumerate(sorted_src):
        color = generate_color(si)
        cls_idx = edge_idx
        out.append(f'classDef {cls_idx} stroke:{color}')

        indices = []
        for tgt, cond in by_source[src]:
            out.append(f'{src}:::{cls_idx} --> |"{cond}"|{tgt}')
            indices.append(str(edge_idx))
            edge_idx += 1

        out.append(f'linkStyle {",".join(indices)} stroke:{color}')

    return '\n'.join(out) + '\n'


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    if len(sys.argv) < 2:
        print(f"Usage: {sys.argv[0]} input.sql [output.mmd]", file=sys.stderr)
        sys.exit(1)

    input_file = sys.argv[1]
    output_file = sys.argv[2] if len(sys.argv) > 2 else None

    with open(input_file, 'r', encoding='utf-8-sig') as f:
        raw_text = f.read()

    lines = preprocess(raw_text)
    loop_range = find_main_loop(lines)

    all_edges = []

    if loop_range:
        ls, le = loop_range

        # --- Parse PROCX handlers ---
        for name, bs, be in find_handler_blocks(lines, ls, le, '@procx'):
            all_edges.extend(parse_block_edges(lines, bs, be, name))

        # --- Parse VETEV handlers (inside main loop and beyond) ---
        # Vetev handlers can be inside the main loop OR in surrounding code
        for search_start, search_end in [(ls, le), (le + 1, len(lines) - 1)]:
            for name, bs, be in find_handler_blocks(
                lines, search_start, search_end, '@procx_vetev',
            ):
                block_text = '\n'.join(lines[bs:be + 1]).upper()
                if '@TBL_PROCX_VETEV' in block_text:
                    all_edges.extend(
                        parse_prub_vetev_block(lines, bs, be, name))
                else:
                    all_edges.extend(
                        parse_block_edges(lines, bs, be, name))

    # --- Generate output ---
    mermaid = generate_mermaid(all_edges)

    if output_file:
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(mermaid)
        print(f"Written to {output_file}", file=sys.stderr)
    else:
        print(mermaid, end='')


if __name__ == '__main__':
    main()

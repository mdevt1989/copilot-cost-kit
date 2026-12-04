#!/usr/bin/env node
// Blocks whole-file / very large reads of big files and tells the agent to
// delegate to the bulk-reader subagent. Ranged reads up to MAX_LINES are allowed.
const fs = require('fs');
const path = require('path');

const MAX_LINES = parseInt(process.env.COPILOT_GUARD_MAX_LINES || '350', 10);
const READ_TOOLS = new Set(['view', 'read', 'read_file', 'readfile', 'readfilecontent']);
const EXEMPT_AGENTS = ['bulk-reader', 'code-writer'];

function allow() { process.exit(0); }
function deny(reason) {
  process.stdout.write(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: reason }));
  process.stderr.write(reason + '\n');
  process.exit(2);
}

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let ev;
  try { ev = JSON.parse(raw); } catch { return allow(); }

  const tool = String(ev.tool_name || ev.toolName || '').toLowerCase();
  if (!READ_TOOLS.has(tool)) return allow();

  // Best effort: let the helper subagents through if the payload names them.
  const payloadText = JSON.stringify(ev).toLowerCase();
  if (EXEMPT_AGENTS.some((a) => payloadText.includes('"' + a + '"') && /agent/.test(payloadText))) return allow();

  let args = ev.tool_input ?? ev.toolArgs ?? {};
  if (typeof args === 'string') { try { args = JSON.parse(args); } catch { args = {}; } }

  const file = args.path || args.file_path || args.filePath || args.filepath || args.file;
  if (!file) return allow();

  const abs = path.resolve(ev.cwd || process.cwd(), String(file));
  let lines;
  try {
    const st = fs.statSync(abs);
    if (!st.isFile() || st.size < 4000) return allow();
    lines = fs.readFileSync(abs, 'utf8').split('\n').length;
  } catch { return allow(); }
  if (lines <= MAX_LINES) return allow();

  const start = args.startLine ?? args.start_line ?? args.start ?? (Array.isArray(args.view_range) ? args.view_range[0] : undefined);
  const end = args.endLine ?? args.end_line ?? args.end ?? (Array.isArray(args.view_range) ? args.view_range[1] : undefined);
  if (start != null && end != null && Number(end) - Number(start) + 1 <= MAX_LINES) return allow();

  deny(
    `Blocked: ${path.basename(abs)} has ${lines} lines (limit ${MAX_LINES}). ` +
    `Do not read it whole. Delegate to the bulk-reader subagent with your question, ` +
    `or re-read a specific range of at most ${MAX_LINES} lines.`
  );
});

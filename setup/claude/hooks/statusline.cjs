#!/usr/bin/env node
// Claude Code Statusline (Enhanced Community Edition — based on ilia-pluzhnikov/claude-code-statusline)
// Zero-dependency, single-file, <15ms execution, no network calls.
// Segments: Model+Effort | Dir (Branch) [Worktree] | Git Dirty/Sync | Context Bar (Tokens+%) | Cache | Cost/Diff/Time | Rate Limits | Baton/Task

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

let input = '';
const stdinTimeout = setTimeout(() => process.exit(0), 2500);
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  clearTimeout(stdinTimeout);
  try {
    const data = JSON.parse(input || '{}');

    // --- Helpers ---
    const dim = (s) => `\x1b[2m${s}\x1b[0m`;
    const fmtTokens = (n) => {
      if (n < 1000) return String(n);
      if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
      if (n < 1000000) return Math.round(n / 1000) + 'k';
      return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    };
    const fmtDuration = (ms) => {
      if (!Number.isFinite(ms) || ms <= 0) return '';
      const totalSec = Math.floor(ms / 1000);
      if (totalSec < 60) return `${totalSec}s`;
      const m = Math.floor(totalSec / 60);
      if (m < 60) return `${m}m`;
      const h = Math.floor(m / 60);
      const remM = m % 60;
      return remM > 0 ? `${h}h${remM}m` : `${h}h`;
    };

    // --- 1. Model + Effort + Context Size ---
    const shortModel = (name) => {
      const m = String(name).match(/^(?:claude[\s-]+)?(Opus|Sonnet|Haiku|Mythos|Fable)[\s-]+(\d+(?:[.-]\d+)?)(?:\s*\(([^)]+)\))?/i);
      if (!m) return { base: String(name || 'Claude'), ctx: '' };
      const family = /^fable$/i.test(m[1])
        ? 'Fb'
        : m[1].charAt(0).toUpperCase() + m[1].charAt(1).toLowerCase();
      const version = m[2].replace('-', '.');
      let suffix = '';
      if (m[3]) {
        const ctxMatch = m[3].match(/(\d+)\s*([KMG])/i);
        if (ctxMatch) suffix = ` (${ctxMatch[1]}${ctxMatch[2].toLowerCase()})`;
      }
      return { base: `${family}${version}`, ctx: suffix };
    };

    const rawModelName = data.model?.display_name || data.model?.name || 'Claude';
    const model = shortModel(rawModelName);
    const effortLevel = String(data.effort?.level || '').toLowerCase();
    const EFFORT_CODES = { low: 'lo', medium: 'md', high: 'hg', xhigh: 'xhg', max: 'max' };
    const effortCode = (Object.hasOwn(EFFORT_CODES, effortLevel) ? EFFORT_CODES[effortLevel] : '')
      || (effortLevel && effortLevel.slice(0, 2));

    const modelSeg = effortCode === 'max'
      ? `\x1b[1;36m${model.base}\x1b[0m\x1b[1;31m:max\x1b[0m${model.ctx ? dim(model.ctx) : ''}`
      : `\x1b[1;36m${model.base}\x1b[0m${effortCode ? dim(`:${effortCode}`) : ''}${model.ctx ? dim(model.ctx) : ''}`;

    // Non-default output style badge
    let styleSeg = '';
    const styleKey = String(data.output_style?.name || '').trim().toLowerCase();
    if (styleKey && styleKey !== 'default') {
      const STYLE_CODES = { explanatory: 'expl', learning: 'learn', concise: 'conc', proactive: 'proact' };
      const code = Object.hasOwn(STYLE_CODES, styleKey) ? STYLE_CODES[styleKey] : styleKey.slice(0, 7);
      styleSeg = `${dim('stl:')}\x1b[38;2;255;125;218m${code}\x1b[0m`;
    }

    // --- 2. Workspace, Worktree & Single-Spawn Git Status ---
    const dir = data.workspace?.current_dir || data.cwd || process.cwd();
    const launchDir = data.workspace?.project_dir || '';
    const rawSession = data.session_id || '';
    const session = /^[A-Za-z0-9_-]{1,128}$/.test(rawSession) ? rawSession : '';
    const homeDir = os.homedir();
    const claudeDir = process.env.CLAUDE_CONFIG_DIR || path.join(homeDir, '.claude');

    let branch = '';
    let detachedSha = '';
    let gitInfo = '';
    let wtBadge = '';

    // Detect worktree from stdin or .git file pointer (zero subprocess cost)
    try {
      if (data.worktree?.is_worktree || data.worktree?.name) {
        const wtName = data.worktree.name || (data.worktree.path ? path.basename(data.worktree.path) : '');
        wtBadge = wtName ? `\x1b[35m[wt:${wtName}]\x1b[0m` : '\x1b[35m[wt]\x1b[0m';
      } else {
        const dotGit = path.join(dir, '.git');
        const st = fs.statSync(dotGit, { throwIfNoEntry: false });
        if (st && st.isFile()) {
          const gitdirContent = fs.readFileSync(dotGit, 'utf8').trim();
          const wtMatch = gitdirContent.match(/\/worktrees\/([^/\s]+)$/);
          wtBadge = wtMatch ? `\x1b[35m[wt:${wtMatch[1]}]\x1b[0m` : '\x1b[35m[wt]\x1b[0m';
        }
      }
    } catch (e) {}

    // Single git call: branch, sha, upstream ahead/behind, and porcelain status
    try {
      const out = execFileSync(
        'git',
        ['--no-optional-locks', 'status', '--porcelain=v2', '--branch'],
        { encoding: 'utf8', cwd: dir, windowsHide: true, timeout: 800, stdio: ['pipe', 'pipe', 'ignore'] }
      );
      const buckets = { M: 0, A: 0, D: 0, R: 0, '?': 0, '!': 0 };
      let ahead = 0;
      let behind = 0;
      let oid = '';

      for (const line of out.split('\n')) {
        if (!line) continue;
        if (line.startsWith('# ')) {
          if (line.startsWith('# branch.head ')) {
            const h = line.slice(14).trim();
            if (h && h !== '(detached)') branch = h;
          } else if (line.startsWith('# branch.oid ')) {
            oid = line.slice(13).trim();
          } else if (line.startsWith('# branch.ab ')) {
            const m = line.match(/\+(\d+)\s+-(\d+)/);
            if (m) {
              ahead = parseInt(m[1], 10) || 0;
              behind = parseInt(m[2], 10) || 0;
            }
          }
          continue;
        }
        const kind = line.charAt(0);
        if (kind === '?') {
          buckets['?']++;
        } else if (kind === 'u') {
          buckets['!']++;
        } else if (kind === '2') {
          buckets.R++;
        } else if (kind === '1') {
          const xy = line.slice(2, 4);
          const X = xy.charAt(0);
          const Y = xy.charAt(1);
          if (X === 'D' || Y === 'D') buckets.D++;
          else if (X === 'A' || X === 'C') buckets.A++;
          else buckets.M++;
        }
      }

      if (!branch && oid && oid !== '(initial)') {
        detachedSha = oid.slice(0, 7);
      }

      const parts = [];
      const dirtyCounts = [];
      for (const k of ['M', 'A', 'D', 'R', '?']) {
        if (buckets[k] > 0) dirtyCounts.push(`${buckets[k]}${k}`);
      }
      if (dirtyCounts.length > 0) parts.push(dim(dirtyCounts.join(' ')));
      if (buckets['!'] > 0) parts.push(`\x1b[1;31m${buckets['!']}!\x1b[0m`);
      if (behind > 0) parts.push(`\x1b[31m↓${behind}\x1b[0m`);
      if (ahead > 0) parts.push(`\x1b[33m↑${ahead}\x1b[0m`);
      if (parts.length > 0) gitInfo = parts.join(' ');
    } catch (e) {}

    // --- 3. True Context Window Progress Bar + Token Summary ---
    let ctxSeg = '';
    const rawRemaining = data.context_window?.remaining_percentage;
    const rawUsed = data.context_window?.used_percentage;
    const totalInput = Number(data.context_window?.total_input_tokens) || 0;
    const ctxSize = Number(data.context_window?.context_window_size) || 0;
    const haveAbs = totalInput > 0 && ctxSize > 0;
    const hasPct = (rawRemaining != null && rawRemaining !== '') || (rawUsed != null && rawUsed !== '');

    if (haveAbs || hasPct) {
      const remaining = (rawRemaining != null && rawRemaining !== '')
        ? Number(rawRemaining)
        : Math.max(0, 100 - Number(rawUsed));
      const used = haveAbs
        ? Math.max(0, Math.min(100, Math.round((totalInput / ctxSize) * 100)))
        : Math.max(0, Math.min(100, Math.round(100 - remaining)));

      // Maintain bridge file for context-monitor PostToolUse hook compatibility
      if (session) {
        try {
          const bridgePath = path.join(os.tmpdir(), `claude-ctx-${session}.json`);
          fs.writeFileSync(bridgePath, JSON.stringify({
            session_id: session,
            remaining_percentage: Number.isFinite(remaining) ? remaining : Math.max(0, 100 - used),
            used_pct: used,
            timestamp: Math.floor(Date.now() / 1000)
          }));
        } catch (e) {}
      }

      // 5-character, 10-step half-block bar (█ = 20%, ▌ = 10%, ░ = 0%)
      const steps = Math.max(0, Math.min(10, Math.round(used / 10)));
      let bar = '';
      for (let i = 0; i < 5; i++) {
        const cell = Math.max(0, Math.min(2, steps - i * 2));
        bar += cell === 2 ? '█' : cell === 1 ? '▌' : '░';
      }

      let color;
      let prefix = '';
      if (used < 50) color = '\x1b[32m';
      else if (used < 65) color = '\x1b[33m';
      else if (used < 80) color = '\x1b[38;5;208m';
      else { color = '\x1b[1;31m'; prefix = '💀 '; }

      // Warn in yellow once crossing 250k tokens even on 1M context window
      if (haveAbs && totalInput >= 250000 && used < 50) {
        color = '\x1b[33m';
      }

      const absText = haveAbs ? ` ${fmtTokens(totalInput)}/${fmtTokens(ctxSize)}` : '';
      ctxSeg = `${color}${prefix}${bar} ${used}%${absText}\x1b[0m`;
    }

    // --- 4. Prompt Cache Analytics ---
    let cacheSeg = '';
    try {
      const usage = data.context_window?.current_usage;
      const read = (usage && Number(usage.cache_read_input_tokens)) || 0;
      const write = (usage && Number(usage.cache_creation_input_tokens)) || 0;
      const freshInput = (usage && Number(usage.input_tokens)) || 0;
      if (read > 0 || write > 0) {
        const denom = read + write + freshInput;
        if (denom > 0) {
          const ratio = read > 0 ? Math.round((read / denom) * 100) : 0;
          const rColor = ratio >= 80 ? '\x1b[32m' : ratio >= 50 ? '\x1b[33m' : '\x1b[38;5;208m';
          cacheSeg = `${dim('⚡')}${rColor}${ratio}%\x1b[0m`;
        }
      }
    } catch (e) {}

    // --- 5. Session Cost, Duration & Lines Changed ---
    let costSeg = '';
    try {
      const costUsd = Number(data.cost?.total_cost_usd);
      const durationMs = Number(data.cost?.total_duration_ms);
      const added = Number(data.cost?.total_lines_added) || 0;
      const removed = Number(data.cost?.total_lines_removed) || 0;
      const costParts = [];

      if (Number.isFinite(costUsd) && costUsd > 0) {
        const formatted = costUsd < 0.01 ? `$${costUsd.toFixed(3)}` : `$${costUsd.toFixed(2)}`;
        const cColor = costUsd >= 5 ? '\x1b[38;5;208m' : costUsd >= 1 ? '\x1b[33m' : '\x1b[2m';
        costParts.push(`${cColor}${formatted}\x1b[0m`);
      }
      if (added > 0 || removed > 0) {
        const diffParts = [];
        if (added > 0) diffParts.push(`\x1b[32m+${added}\x1b[0m`);
        if (removed > 0) diffParts.push(`\x1b[31m-${removed}\x1b[0m`);
        costParts.push(diffParts.join('/'));
      }
      const dur = fmtDuration(durationMs);
      if (dur) {
        costParts.push(dim(dur));
      }
      if (costParts.length > 0) {
        costSeg = costParts.join(' ');
      }
    } catch (e) {}

    // --- 6. Subscription Rate Limits (5h / 7d) ---
    let limitsSeg = '';
    const rl = data.rate_limits;
    if (rl) {
      const rlParts = [];
      const fmtBucket = (label, b) => {
        if (!b || b.used_percentage == null) return null;
        const pct = Math.round(Number(b.used_percentage));
        if (!Number.isFinite(pct)) return null;
        const c = pct >= 80 ? '\x1b[31m' : pct >= 60 ? '\x1b[33m' : '\x1b[2m';
        return `${dim(label + ':')}${c}${pct}%\x1b[0m`;
      };
      const p5 = fmtBucket('5h', rl.five_hour);
      const p7 = fmtBucket('7d', rl.seven_day);
      if (p5) rlParts.push(p5);
      if (p7) rlParts.push(p7);
      if (rlParts.length > 0) limitsSeg = rlParts.join(' ');
    }

    // --- 7. Active Agent Baton Task & Claude Todo ---
    let taskSeg = '';
    try {
      // Check Agent Baton active-task-id.txt first
      const searchRoots = launchDir && launchDir !== dir ? [dir, launchDir] : [dir];
      let batonId = '';
      for (const root of searchRoots) {
        const batonPath = path.join(root, '.claude', 'team-context', 'active-task-id.txt');
        if (fs.existsSync(batonPath)) {
          const raw = fs.readFileSync(batonPath, 'utf8').trim();
          if (raw) {
            batonId = raw.length > 22 ? raw.slice(0, 20) + '…' : raw;
            break;
          }
        }
      }
      // Check active Claude todo item if present
      let todoText = '';
      const todosDir = path.join(claudeDir, 'todos');
      if (session && fs.existsSync(todosDir)) {
        const files = fs.readdirSync(todosDir)
          .filter((f) => f.startsWith(session) && f.includes('-agent-') && f.endsWith('.json'))
          .map((f) => ({ name: f, mtime: fs.statSync(path.join(todosDir, f)).mtimeMs }))
          .sort((a, b) => b.mtime - a.mtime);
        if (files.length > 0) {
          const todos = JSON.parse(fs.readFileSync(path.join(todosDir, files[0].name), 'utf8'));
          const inProgress = Array.isArray(todos) && todos.find((t) => t.status === 'in_progress');
          if (inProgress && inProgress.activeForm) {
            const rawTodo = String(inProgress.activeForm).trim();
            todoText = rawTodo.length > 28 ? rawTodo.slice(0, 26) + '…' : rawTodo;
          }
        }
      }

      if (batonId && todoText) {
        taskSeg = `\x1b[33m🎯 ${batonId}\x1b[0m ${dim('·')} \x1b[1m${todoText}\x1b[0m`;
      } else if (batonId) {
        taskSeg = `\x1b[33m🎯 ${batonId}\x1b[0m`;
      } else if (todoText) {
        taskSeg = `\x1b[1m${todoText}\x1b[0m`;
      }
    } catch (e) {}

    // --- 8. Assemble & Width-Budget Output ---
    const shorten = (n) => (n.length > 18 ? n.slice(0, 8) + '…' + n.slice(-8) : n);
    const dirRaw = path.basename(dir);
    const dirShort = shorten(dirRaw);
    const normDir = (p) => (process.platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p));
    const moved = launchDir && normDir(launchDir) !== normDir(dir);
    const launchRaw = moved ? path.basename(launchDir) : '';

    const buildDirSegment = (name, launch) => {
      let s = `\x1b[2m${launch ? `${launch} ▸ ` : ''}${name}\x1b[0m`;
      if (branch) s += ` \x1b[36m(${branch})\x1b[0m`;
      else if (detachedSha) s += ` \x1b[31m(HEAD@${detachedSha})\x1b[0m`;
      if (wtBadge) s += ` ${wtBadge}`;
      return s;
    };

    const segments = [modelSeg];
    if (styleSeg) segments.push(styleSeg);
    segments.push(buildDirSegment(dirShort, shorten(launchRaw)));
    if (gitInfo) segments.push(gitInfo);
    if (ctxSeg) segments.push(ctxSeg);
    if (cacheSeg) segments.push(cacheSeg);
    if (costSeg) segments.push(costSeg);
    if (limitsSeg) segments.push(limitsSeg);
    if (taskSeg) segments.push(taskSeg);

    process.stdout.write(segments.join(' │ '));
  } catch (e) {
    // Silent fail on malformed stdin so statusline never disrupts Claude Code
  }
});

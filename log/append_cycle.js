// log/append_cycle.js - validate one pending cycle and append it to log/report-data.js.
// Run: cscript //nologo //E:JScript log\append_cycle.js [--check-only] [--status-only] [--no-path-check]
// Exit: 0 = appended or check passed; 1 = validation failed, files untouched; 2 = tool failure.
// Keep this file ASCII-only: Windows Script Host reads .js as ANSI.

var fso = new ActiveXObject("Scripting.FileSystemObject");
var logDir = fso.GetParentFolderName(WScript.ScriptFullName);
var repoRoot = fso.GetParentFolderName(logDir);
var reportPath = fso.BuildPath(logDir, "report-data.js");
var pendingPath = fso.BuildPath(logDir, "pending-cycle.js");

var checkOnly = false;
var statusOnly = false;
var noPathCheck = false;
var i;
for (i = 0; i < WScript.Arguments.length; i += 1) {
  var arg = String(WScript.Arguments(i));
  if (arg === "--check-only") { checkOnly = true; }
  else if (arg === "--status-only") { statusOnly = true; }
  else if (arg === "--no-path-check") { noPathCheck = true; }
  else { toolFail("unknown argument: " + arg); }
}

function toolFail(message) {
  WScript.StdErr.WriteLine("TOOL ERROR: " + message);
  WScript.Quit(2);
}

function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
function trimRight(s) { return String(s).replace(/\s+$/, ""); }
function pad2(n) { return n < 10 ? "0" + n : String(n); }

function nowStamp() {
  var d = new Date();
  return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate()) +
    " " + pad2(d.getUTCHours()) + ":" + pad2(d.getUTCMinutes());
}

function readUtf8(path) {
  try {
    var s = new ActiveXObject("ADODB.Stream");
    s.Type = 2; s.Charset = "utf-8"; s.Open(); s.LoadFromFile(path);
    var text = s.ReadText(); s.Close();
    if (text.charCodeAt(0) === 0xFEFF) { text = text.substring(1); }
    return text;
  } catch (e) {
    toolFail("cannot read " + path + ": " + e.message);
  }
}

function writeUtf8NoBom(path, text) {
  try {
    var s = new ActiveXObject("ADODB.Stream");
    s.Type = 2; s.Charset = "utf-8"; s.Open(); s.WriteText(text);
    s.SaveToFile(path, 2); s.Close();
    var raw = new ActiveXObject("ADODB.Stream");
    raw.Type = 1; raw.Open(); raw.LoadFromFile(path);
    var head = new VBArray(raw.Read(3)).toArray();
    raw.Close();
    if (head[0] === 0xEF && head[1] === 0xBB && head[2] === 0xBF) {
      var src = new ActiveXObject("ADODB.Stream");
      src.Type = 1; src.Open(); src.LoadFromFile(path); src.Position = 3;
      var rest = src.Read(); src.Close();
      var dst = new ActiveXObject("ADODB.Stream");
      dst.Type = 1; dst.Open(); dst.Write(rest); dst.SaveToFile(path, 2); dst.Close();
    }
  } catch (e2) {
    toolFail("cannot write " + path + ": " + e2.message);
  }
}

// Guard (B-24): a UTF-8 file decoded through the ANSI code page (CP1251 here)
// turns into "mojibake" characters that never occur in real Russian text. Such
// a file must never be appended to or written back, or the damage is cemented.
function mojibakeCount(text) {
  var n = 0;
  for (var i = 0; i < text.length; i++) {
    var c = text.charCodeAt(i);
    if ((c >= 0x0402 && c <= 0x040F) || (c >= 0x0452 && c <= 0x045F) ||
      c === 0x2030 || c === 0x2122 || c === 0x20AC) { n++; }
  }
  return n;
}

function requireCleanUtf8(text, label) {
  var bad = mojibakeCount(text);
  if (bad > 0) {
    toolFail(label + " is mis-decoded: " + bad + " mojibake characters. " +
      "It was read or written through the ANSI code page; re-save it as UTF-8 " +
      "with an explicit encoding (never PowerShell Get-Content/Set-Content).");
  }
}

function loadWindow(text, sourceName) {
  var window = {};
  try {
    eval(text);
  } catch (e) {
    WScript.Echo("ERROR: " + sourceName + ": syntax error: " + e.message);
    WScript.Echo("FAIL: 1 validation error(s)");
    WScript.Echo("result: NOT WRITTEN");
    WScript.Quit(1);
  }
  return window;
}

function isObj(v) { return v !== null && typeof v === "object" && !(v instanceof Array); }
function isArr(v) { return v instanceof Array; }
function isStr(v) { return typeof v === "string"; }
function isNum(v) { return typeof v === "number" && isFinite(v); }

function contains(list, value) {
  for (var j = 0; j < list.length; j += 1) {
    if (String(list[j]) === String(value)) { return true; }
  }
  return false;
}

function findMatching(src, start) {
  var open = src.charAt(start);
  var close = open === "[" ? "]" : (open === "{" ? "}" : "");
  if (!close) { return -1; }
  var depth = 0, i = start, quote = "", esc = false;
  while (i < src.length) {
    var ch = src.charAt(i);
    if (quote) {
      if (esc) { esc = false; }
      else if (ch === "\\") { esc = true; }
      else if (ch === quote) { quote = ""; }
      i += 1; continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; i += 1; continue; }
    if (ch === "/" && src.charAt(i + 1) === "/") {
      var nl = src.indexOf("\n", i);
      if (nl < 0) { return -1; }
      i = nl + 1; continue;
    }
    if (ch === "/" && src.charAt(i + 1) === "*") {
      var endc = src.indexOf("*/", i + 2);
      if (endc < 0) { return -1; }
      i = endc + 2; continue;
    }
    if (ch === open) { depth += 1; }
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) { return i; }
    }
    i += 1;
  }
  return -1;
}

function extractCycleText(pendingSrc) {
  var start = pendingSrc.search(/\bwindow\.PENDING_CYCLE\s*=/);
  if (start < 0) { return null; }
  var brace = pendingSrc.indexOf("{", start);
  if (brace < 0) { return null; }
  var close = findMatching(pendingSrc, brace);
  if (close < 0) { return null; }
  return pendingSrc.substring(brace, close + 1);
}

function indentRaw(raw) {
  var lines = raw.split("\n");
  var out = [];
  for (var k = 0; k < lines.length; k += 1) {
    var line = trimRight(lines[k]).replace(/\t/g, "  ");
    if (trim(line) === "") { out.push(""); }
    else { out.push("    " + line); }
  }
  return out.join("\n");
}

function insertCycle(src, cycleRaw) {
  var m = /(^|\n)([ \t]*)cycles\s*:\s*\[/.exec(src);
  if (!m) { return null; }
  var open = m.index + m[0].length - 1;
  var close = findMatching(src, open);
  if (close < 0) { return null; }
  var at = close;
  while (at > open + 1 && /\s/.test(src.charAt(at - 1))) { at -= 1; }
  var before = src.substring(open + 1, at);
  var hasItems = trim(before).length > 0;
  var piece = (hasItems ? ",\n" : "\n") + indentRaw(cycleRaw);
  return src.substring(0, at) + piece + src.substring(at);
}

function replaceField(src, regex, value) {
  if (!regex.test(src)) { return null; }
  return src.replace(regex, "$1" + value + "$3");
}

function jsStr(value) {
  return '"' + String(value).replace(/\\/g, "\\\\").replace(/"/g, "\\\"") + '"';
}

// Replace the status block under the goal (current/previous/next in plain words).
function replaceStatus(src, status) {
  var m = /(^|\n)([ \t]*)status\s*:\s*\{/.exec(src);
  if (!m) { return null; }
  var brace = m.index + m[0].length - 1;
  var close = findMatching(src, brace);
  if (close < 0) { return null; }
  var indent = m[2] || "  ";
  var inner = indent + "  ";
  var block = indent + "status: {\n" +
    inner + "current: " + jsStr(status.current) + ",\n" +
    inner + "previous: " + jsStr(status.previous) + ",\n" +
    inner + "next: " + jsStr(status.next) + "\n" +
    indent + "}";
  var head = src.substring(0, m.index + m[1].length);
  return head + block + src.substring(close + 1);
}

// Replace only current.previous (the preview line), not status.previous.
function replacePreview(src, preview) {
  var m = /(^|\n)([ \t]*)current\s*:\s*\{/.exec(src);
  if (!m) { return null; }
  var brace = m.index + m[0].length - 1;
  var close = findMatching(src, brace);
  if (close < 0) { return null; }
  var body = src.substring(brace, close + 1);
  if (!/(previous\s*:\s*")([^"]*)(")/.test(body)) { return null; }
  var escaped = jsStr(preview).slice(1, -1);
  var replaced = body.replace(/(previous\s*:\s*")([^"]*)(")/, function (all, head, old, tail) {
    return head + escaped + tail;
  });
  return src.substring(0, brace) + replaced + src.substring(close + 1);
}

function statusErrors(value, label) {
  var errs = [];
  if (value === undefined || value === null) { return errs; }
  if (!isObj(value)) { errs.push(label + ": must be an object or omitted"); return errs; }
  var keys = ["current", "previous", "next"];
  for (var k = 0; k < keys.length; k += 1) {
    var v = value[keys[k]];
    if (!isStr(v) || trim(v).length < 10 || v.length > 300 || v.indexOf("<") >= 0 || v.indexOf("\n") >= 0) {
      errs.push(label + "." + keys[k] + ": must be one real 10-300 char line without '<' or newlines");
    }
  }
  return errs;
}

function appendCovered(src, id) {
  var m = /coveredCycles\s*:\s*\[/.exec(src);
  if (!m) { return null; }
  var open = m.index + m[0].length - 1;
  var close = findMatching(src, open);
  if (close < 0) { return null; }
  var at = close;
  while (at > open + 1 && /\s/.test(src.charAt(at - 1))) { at -= 1; }
  var inside = src.substring(open + 1, at);
  var piece = trim(inside).length > 0 ? ', "' + id + '"' : '"' + id + '"';
  return src.substring(0, at) + piece + src.substring(at);
}

// Append one {at, current} entry to report.statusHistory.
function appendStatusHistory(src, status, stamp) {
  var m = /(^|\n)([ \t]*)statusHistory\s*:\s*\[/.exec(src);
  if (!m) { return null; }
  var open = m.index + m[0].length - 1;
  var close = findMatching(src, open);
  if (close < 0) { return null; }
  var at = close;
  while (at > open + 1 && /\s/.test(src.charAt(at - 1))) { at -= 1; }
  var before = src.substring(open + 1, at);
  var hasItems = trim(before).length > 0;
  var inner = (m[2] || "  ") + "  ";
  var entry = "{\n" +
    inner + "  at: " + jsStr(stamp) + ",\n" +
    inner + "  current: " + jsStr(status.current) + "\n" +
    inner + "}";
  var piece = (hasItems ? ",\n" : "\n") + inner + entry;
  return src.substring(0, at) + piece + src.substring(at);
}

// Clear only window.PENDING_STATUS, keeping PENDING_CYCLE/PENDING_PREVIEW intact.
function clearPendingStatus(src) {
  var m = /(^|\r?\n)([ \t]*)window\.PENDING_STATUS\s*=/.exec(src);
  if (!m) { return null; }
  var start = m.index + m[1].length;
  var i = start + m[0].length - m[1].length;
  while (i < src.length && (src.charAt(i) === " " || src.charAt(i) === "\t")) { i += 1; }
  var end;
  if (src.charAt(i) === "{") {
    var close = findMatching(src, i);
    if (close < 0) { return null; }
    end = close + 1;
    while (end < src.length && /\s/.test(src.charAt(end))) { end += 1; }
    if (src.charAt(end) === ";") { end += 1; }
  } else {
    end = i;
    while (end < src.length && src.charAt(end) !== "\r" && src.charAt(end) !== "\n") { end += 1; }
  }
  return src.substring(0, start) + "window.PENDING_STATUS = null;" + src.substring(end);
}

function historyErrors(report) {
  var errs = [], list = report.statusHistory;
  if (!isArr(list)) { errs.push("report.statusHistory: must be an array"); return errs; }
  if (list.length > 500) { errs.push("report.statusHistory: too long (max 500 entries)"); }
  for (var k = 0; k < list.length; k += 1) {
    var e = list[k], p = "report.statusHistory[" + k + "]";
    if (!isObj(e)) { errs.push(p + ": must be an object"); continue; }
    if (!isStr(e.at) || trim(e.at).length < 10 || e.at.length > 32) {
      errs.push(p + ".at: must be a 10-32 char timestamp");
    }
    var v = e.current;
    if (!isStr(v) || trim(v).length < 10 || v.length > 300 || v.indexOf("<") >= 0 || v.indexOf("\n") >= 0) {
      errs.push(p + ".current: must be one real 10-300 char line without '<' or newlines");
    }
  }
  return errs;
}
function basicReportErrors(report) {
  var errs = [];
  if (!isObj(report)) { errs.push("report: window.REPORT is not an object"); return errs; }
  if (!isArr(report.phases)) { errs.push("report.phases: not an array"); }
  if (!isArr(report.tasks)) { errs.push("report.tasks: not an array"); }
  if (!isArr(report.cycles)) { errs.push("report.cycles: not an array"); }
  if (errs.length) { return errs; }
  var phaseIds = {}, taskIds = {}, cycleIds = {}, total = 0, k;
  for (k = 0; k < report.phases.length; k += 1) {
    var ph = report.phases[k];
    if (!isObj(ph) || !isStr(ph.id) || trim(ph.id) === "") { errs.push("report.phases[" + k + "]: missing id"); continue; }
    if (phaseIds[ph.id]) { errs.push("report.phases: duplicate id " + ph.id); }
    phaseIds[ph.id] = true;
    if (!isNum(ph.weight)) { errs.push("report.phases[" + k + "]: weight is not a number"); }
    else { total += ph.weight; }
  }
  for (k = 0; k < report.tasks.length; k += 1) {
    var t = report.tasks[k];
    if (!isObj(t) || !isStr(t.id) || trim(t.id) === "") { errs.push("report.tasks[" + k + "]: missing id"); continue; }
    if (taskIds[t.id]) { errs.push("report.tasks: duplicate id " + t.id); }
    taskIds[t.id] = true;
    if (!phaseIds[String(t.phase)]) { errs.push("report.tasks: " + t.id + " has unknown phase " + t.phase); }
  }
  for (k = 0; k < report.cycles.length; k += 1) {
    var c = report.cycles[k];
    if (!isObj(c) || !isStr(c.id) || trim(c.id) === "") { errs.push("report.cycles[" + k + "]: missing id"); continue; }
    if (cycleIds[c.id]) { errs.push("report.cycles: duplicate id " + c.id); }
    cycleIds[c.id] = true;
  }
  var progress = report.progress;
  if (!isObj(progress) || !isNum(progress.accepted) || !isNum(progress.total)) {
    errs.push("report.progress: accepted/total must be numbers");
  } else {
    if (progress.accepted > progress.total) { errs.push("report.progress: accepted exceeds total"); }
    if (Math.abs(total - progress.total) > 0.001) {
      errs.push("report: phase weights sum " + total + " != progress.total " + progress.total);
    }
  }
  var stErrs = statusErrors(report.status, "report.status");
  for (var si = 0; si < stErrs.length; si += 1) { errs.push(stErrs[si]); }
  var hErrs = historyErrors(report);
  for (var hi = 0; hi < hErrs.length; hi += 1) { errs.push(hErrs[hi]); }
  return errs;
}

function relExists(rel) {
  var clean = trim(rel).replace(/\s*\([^()]*\)\s*$/, "");
  if (clean === "") { return false; }
  var full = fso.BuildPath(repoRoot, clean.replace(/\//g, "\\"));
  return fso.FileExists(full) || fso.FolderExists(full);
}

function pred(list, path, message) { list.push(path + ": " + message); }

function validateCycle(cycle, report, preview) {
  var errs = [];
  if (!isObj(cycle)) {
    errs.push("pending: window.PENDING_CYCLE is not an object (fill log/CYCLE_TEMPLATE.md)");
    return errs;
  }
  var id = cycle.id;
  if (!isStr(id) || !/^c-[a-z0-9][a-z0-9-]*$/.test(id)) {
    pred(errs, "id", "must match ^c-[a-z0-9][a-z0-9-]*$");
  } else {
    var seen = {};
    var k;
    for (k = 0; k < report.cycles.length; k += 1) { seen[String(report.cycles[k].id)] = true; }
    if (seen[id]) { pred(errs, "id", "duplicate: cycle " + id + " already exists"); }
    var covered = (isObj(report.time) && isArr(report.time.coveredCycles)) ? report.time.coveredCycles : [];
    if (contains(covered, id)) { pred(errs, "id", "duplicate: " + id + " already in time.coveredCycles"); }
  }
  if (!isStr(cycle.date) || !/^\d{4}-\d{2}-\d{2}$/.test(cycle.date) || !isValidDate(cycle.date)) {
    pred(errs, "date", "must be a real YYYY-MM-DD date");
  }
  if (!isStr(cycle.title) || trim(cycle.title).length < 5 || cycle.title.length > 120 || cycle.title.indexOf("<") >= 0) {
    pred(errs, "title", "must be a real 5-120 char string without '<'");
  }
  var phaseIds = {};
  var q;
  for (q = 0; q < report.phases.length; q += 1) { phaseIds[String(report.phases[q].id)] = true; }
  if (!isStr(cycle.phase) || !phaseIds[cycle.phase]) {
    pred(errs, "phase", "must be an existing phase id");
  }
  if (!isStr(cycle.summary) || trim(cycle.summary).length < 20 || cycle.summary.length > 600 || cycle.summary.indexOf("<") >= 0) {
    pred(errs, "summary", "must be a real 20-600 char result string without '<'");
  }
  validateChanged(errs, cycle.changed);
  validateProgress(errs, cycle, report);
  validateChecks(errs, cycle.checks);
  validateReview(errs, cycle.review);
  validateTime(errs, cycle.time);
  validateRemarks(errs, cycle.remarks);
  if (!isStr(cycle.next) || trim(cycle.next).length < 5 || cycle.next.length > 160 || cycle.next.indexOf("\n") >= 0 || cycle.next.indexOf("<") >= 0) {
    pred(errs, "next", "must be one real 5-160 char line without '<'");
  }
  if (preview !== undefined && preview !== null) {
    if (!isStr(preview) || trim(preview).length < 5 || preview.length > 200 || preview.indexOf("\n") >= 0 || preview.indexOf('"') >= 0) {
      pred(errs, "PENDING_PREVIEW", "must be one 5-200 char line without quotes or newlines");
    }
  }
  return errs;
}

function isValidDate(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) { return false; }
  var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  var dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}

function validateChanged(errs, changed) {
  if (!isArr(changed) || changed.length < 1 || changed.length > 40) {
    pred(errs, "changed", "must be an array of 1-40 real paths"); return;
  }
  for (var k = 0; k < changed.length; k += 1) {
    var p = "changed[" + k + "]";
    if (!isStr(changed[k]) || trim(changed[k]).length < 3 || changed[k].length > 200 || changed[k].indexOf("<") >= 0) {
      pred(errs, p, "must be a real path string without '<'"); continue;
    }
    if (!noPathCheck && !relExists(changed[k])) {
      pred(errs, p, "path not found: " + changed[k] + " (--no-path-check to skip)");
    }
  }
}

function validateProgress(errs, cycle, report) {
  var pa = cycle.progressAfter, weight = cycle.acceptedWeight;
  if (!isNum(weight) || weight < 0 || Math.round(weight * 100) !== weight * 100) {
    pred(errs, "acceptedWeight", "must be a number >= 0 with at most 2 decimals"); return;
  }
  if (!isObj(pa) || !isNum(pa.accepted) || !isNum(pa.total)) {
    pred(errs, "progressAfter", "must be { accepted: number, total: number }"); return;
  }
  var progress = report.progress;
  if (!isObj(progress) || !isNum(progress.accepted) || !isNum(progress.total)) { return; }
  if (pa.total !== progress.total) { pred(errs, "progressAfter.total", "must equal report.progress.total " + progress.total); }
  if (pa.accepted !== progress.accepted) { pred(errs, "progressAfter.accepted", "must equal report.progress.accepted " + progress.accepted); }
  var last = report.cycles.length ? report.cycles[report.cycles.length - 1] : null;
  var prev = (last && isObj(last.progressAfter) && isNum(last.progressAfter.accepted)) ? last.progressAfter.accepted : null;
  if (prev !== null && pa.accepted !== prev + weight) {
    pred(errs, "acceptedWeight", "delta does not match: " + prev + " + " + weight + " != " + pa.accepted);
  }
}

function validateChecks(errs, checks) {
  if (!isArr(checks) || checks.length < 1 || checks.length > 12) {
    pred(errs, "checks", "must be an array of 1-12 checks"); return;
  }
  var results = { passed: 1, failed: 1, blocked: 1, "not-run": 1 };
  for (var k = 0; k < checks.length; k += 1) {
    var ch = checks[k], p = "checks[" + k + "]";
    if (!isObj(ch)) { pred(errs, p, "must be an object"); continue; }
    if (!isStr(ch.name) || trim(ch.name).length < 3) { pred(errs, p + ".name", "must be a command or scenario"); }
    if (!isStr(ch.result) || !Object.prototype.hasOwnProperty.call(results, ch.result)) {
      pred(errs, p + ".result", "must be passed|failed|blocked|not-run"); continue;
    }
    if (!isStr(ch.evidence) || trim(ch.evidence).length < 5) {
      pred(errs, p + ".evidence", "must be a verifiable result, not empty");
    }
    if (ch.result === "passed") {
      if (!isNum(ch.exit) || ch.exit !== 0) { pred(errs, p + ".exit", "passed requires exit 0"); }
    } else if (ch.result === "failed") {
      if (!isNum(ch.exit) || ch.exit === 0) { pred(errs, p + ".exit", "failed requires a non-zero exit"); }
    } else if (ch.result === "not-run") {
      if (ch.exit !== "not recorded") { pred(errs, p + ".exit", "not-run requires exit \"not recorded\""); }
    } else if (!(ch.exit === "not recorded" || isNum(ch.exit))) {
      pred(errs, p + ".exit", "blocked requires an exit code or \"not recorded\"");
    }
  }
}

function validateReview(errs, review) {
  if (!isObj(review)) { pred(errs, "review", "must be an object"); return; }
  if (!isStr(review.verdict) || trim(review.verdict).length < 3 || review.verdict.length > 120) {
    pred(errs, "review.verdict", "must be a real 3-120 char verdict");
  }
  if (!isArr(review.findings)) { pred(errs, "review.findings", "must be an array (may be empty)"); return; }
  for (var k = 0; k < review.findings.length; k += 1) {
    if (!isStr(review.findings[k]) || trim(review.findings[k]).length < 5) {
      pred(errs, "review.findings[" + k + "]", "must be a real finding string");
    }
  }
}

function hm(s) {
  var m = /^(\d{2}):(\d{2})$/.exec(s);
  if (!m) { return -1; }
  var h = Number(m[1]), mi = Number(m[2]);
  if (h > 23 || mi > 59) { return -1; }
  return h * 60 + mi;
}

function validateTime(errs, time) {
  if (time === undefined || time === null) { return; }
  if (!isObj(time)) { pred(errs, "time", "must be an object or omitted"); return; }
  var start = isStr(time.start) ? hm(time.start) : -1;
  var end = isStr(time.end) ? hm(time.end) : -1;
  if (start < 0) { pred(errs, "time.start", "must be HH:MM (UTC)"); }
  if (end < 0) { pred(errs, "time.end", "must be HH:MM (UTC)"); }
  if (!isNum(time.minutes) || time.minutes !== Math.round(time.minutes) || time.minutes < 0) {
    pred(errs, "time.minutes", "must be an integer >= 0"); return;
  }
  if (start >= 0 && end >= 0) {
    if (end < start) { pred(errs, "time", "end is before start"); }
    else if (time.minutes !== end - start) {
      pred(errs, "time.minutes", "must equal end - start (" + (end - start) + ")");
    }
  }
}

function validateRemarks(errs, remarks) {
  if (remarks === undefined || remarks === null) { return; }
  if (!isArr(remarks) || remarks.length > 8) { pred(errs, "remarks", "must be an array of 0-8 remarks"); return; }
  var kinds = { bug: 1, risk: 1, deviation: 1, idea: 1 };
  for (var k = 0; k < remarks.length; k += 1) {
    var r = remarks[k], p = "remarks[" + k + "]";
    if (!isObj(r)) { pred(errs, p, "must be an object"); continue; }
    if (!isStr(r.kind) || !Object.prototype.hasOwnProperty.call(kinds, r.kind)) {
      pred(errs, p + ".kind", "must be bug|risk|deviation|idea");
    }
    if (!isStr(r.text) || trim(r.text).length < 5 || r.text.length > 300) {
      pred(errs, p + ".text", "must be a real 5-300 char text");
    }
  }
}

function statusPostChecks(errs, after, status, stamp) {
  var keys = ["current", "previous", "next"];
  if (!isObj(after.status)) { errs.push("status block is missing"); return; }
  for (var k = 0; k < keys.length; k += 1) {
    if (after.status[keys[k]] !== status[keys[k]]) { errs.push("status." + keys[k] + " was not replaced"); }
  }
  if (!isArr(after.statusHistory) || after.statusHistory.length < 1) {
    errs.push("statusHistory entry was not appended"); return;
  }
  var e = after.statusHistory[after.statusHistory.length - 1];
  if (!isObj(e) || e.at !== stamp) { errs.push("statusHistory last entry has a wrong timestamp"); return; }
  if (e.current !== status.current) { errs.push("statusHistory.current was not recorded"); }
}

function printErrors(list) {
  for (var k = 0; k < list.length; k += 1) { WScript.Echo("ERROR: " + list[k]); }
}

var reportSource = readUtf8(reportPath);
requireCleanUtf8(reportSource, "report-data.js");
var report = loadWindow(reportSource, "report-data.js").REPORT;
if (!isObj(report)) { toolFail("report-data.js: window.REPORT not found"); }

var pendingSource = readUtf8(pendingPath);
requireCleanUtf8(pendingSource, "pending-cycle.js");
var pendingWindow = loadWindow(pendingSource, "pending-cycle.js");
var cycle = pendingWindow.PENDING_CYCLE;
var preview = pendingWindow.PENDING_PREVIEW;
var pendingStatus = pendingWindow.PENDING_STATUS;

var errors = basicReportErrors(report).concat(statusErrors(pendingStatus, "PENDING_STATUS"));
if (!statusOnly) { errors = errors.concat(validateCycle(cycle, report, preview)); }
if (statusOnly && !isObj(pendingStatus)) {
  errors.push("PENDING_STATUS: --status-only needs the three status lines in log/pending-cycle.js");
}

WScript.Echo("report: " + reportPath);
WScript.Echo("pending: " + (isObj(cycle) && isStr(cycle.id) ? cycle.id : "(empty)"));
WScript.Echo("mode: " + (statusOnly ? "status only" : "cycle + status"));

if (errors.length > 0) {
  printErrors(errors);
  WScript.Echo("");
  WScript.Echo("FAIL: " + errors.length + " validation error(s)");
  WScript.Echo("result: NOT WRITTEN");
  WScript.Quit(1);
}

if (checkOnly) {
  WScript.Echo("CHECK PASS: " + (statusOnly ? "status only" : cycle.id));
  WScript.Echo("result: CHECK ONLY (files not written)");
  WScript.Echo(statusOnly ? "next: run without --check-only after the agent call" : "next: add time stamps, then run without --check-only");
  WScript.Quit(0);
}

if (statusOnly) {
  var stStamp = nowStamp();
  var stSource = replaceStatus(reportSource, pendingStatus);
  if (!stSource) { toolFail("report-data.js: status block not found"); }
  stSource = appendStatusHistory(stSource, pendingStatus, stStamp);
  if (!stSource) { toolFail("report-data.js: statusHistory array not found"); }
  stSource = replaceField(stSource, /(updatedAt\s*:\s*")([^"]*)(")/, stStamp);
  if (!stSource) { toolFail("report-data.js: updatedAt not found"); }
  var stErrs = [];
  requireCleanUtf8(stSource, "report-data.js (new)");
  statusPostChecks(stErrs, loadWindow(stSource, "report-data.js").REPORT, pendingStatus, stStamp);
  if (stErrs.length > 0) {
    printErrors(stErrs);
    WScript.Echo("");
    WScript.Echo("FAIL: post-check of the new report-data.js");
    WScript.Echo("result: NOT WRITTEN");
    WScript.Quit(1);
  }
  writeUtf8NoBom(reportPath, stSource);
  var stDisk = loadWindow(readUtf8(reportPath), "report-data.js").REPORT;
  var stWriteErrs = [];
  statusPostChecks(stWriteErrs, stDisk, pendingStatus, stStamp);
  if (stWriteErrs.length > 0) { toolFail("written report-data.js failed the status post-write check"); }
  var stCleared = clearPendingStatus(readUtf8(pendingPath));
  if (!stCleared) { toolFail("pending-cycle.js: window.PENDING_STATUS line not found"); }
  writeUtf8NoBom(pendingPath, stCleared);
  WScript.Echo("UPDATED: status block at " + stStamp);
  WScript.Echo("history: " + stDisk.statusHistory.length + " entries");
  WScript.Echo("result: WRITTEN (status only, no cycle)");
  WScript.Quit(0);
}

var raw = extractCycleText(pendingSource);
if (!raw) { toolFail("pending-cycle.js: cannot extract the cycle object text"); }

var stamp = nowStamp();
var newSource = insertCycle(reportSource, raw);
if (!newSource) { toolFail("report-data.js: cycles array not found"); }
newSource = replaceField(newSource, /(updatedAt\s*:\s*")([^"]*)(")/, stamp);
if (!newSource) { toolFail("report-data.js: updatedAt not found"); }
newSource = appendCovered(newSource, cycle.id);
if (!newSource) { toolFail("report-data.js: time.coveredCycles not found"); }
if (pendingStatus !== undefined && pendingStatus !== null) {
  newSource = replaceStatus(newSource, pendingStatus);
  if (!newSource) { toolFail("report-data.js: status block not found"); }
  newSource = appendStatusHistory(newSource, pendingStatus, stamp);
  if (!newSource) { toolFail("report-data.js: statusHistory array not found"); }
}
if (isStr(preview)) {
  newSource = replacePreview(newSource, preview);
  if (!newSource) { toolFail("report-data.js: current.previous not found"); }
}

var after;
after = loadWindow(newSource, "report-data.js").REPORT;
var postErrs = basicReportErrors(after).concat(validateCycle(after.cycles[after.cycles.length - 1], report, undefined));
if (!isArr(after.cycles) || after.cycles.length !== report.cycles.length + 1) {
  postErrs.push("cycles length mismatch after insert");
}
var lastCycle = (isArr(after.cycles) && after.cycles.length) ? after.cycles[after.cycles.length - 1] : null;
if (!lastCycle || lastCycle.id !== cycle.id) { postErrs.push("appended cycle is not last"); }
if (!isObj(after.time) || !isArr(after.time.coveredCycles) || !contains(after.time.coveredCycles, cycle.id)) {
  postErrs.push("time.coveredCycles does not contain " + cycle.id);
}
if (pendingStatus !== undefined && pendingStatus !== null) {
  statusPostChecks(postErrs, after, pendingStatus, stamp);
}

if (postErrs.length > 0) {
  printErrors(postErrs);
  WScript.Echo("");
  WScript.Echo("FAIL: post-check of the new report-data.js");
  WScript.Echo("result: NOT WRITTEN");
  WScript.Quit(1);
}

requireCleanUtf8(newSource, "report-data.js (new)");
writeUtf8NoBom(reportPath, newSource);

var disk = loadWindow(readUtf8(reportPath), "report-data.js").REPORT;
if (!isArr(disk.cycles) || disk.cycles[disk.cycles.length - 1].id !== cycle.id) {
  toolFail("written report-data.js failed the post-write check");
}
if (pendingStatus !== undefined && pendingStatus !== null) {
  var diskErrs = [];
  statusPostChecks(diskErrs, disk, pendingStatus, stamp);
  if (diskErrs.length > 0) { toolFail("written report-data.js failed the status post-write check: " + diskErrs.join("; ")); }
}

var stub = "// Empty: cycle " + cycle.id + " appended " + nowStamp() + " UTC.\n" +
  "// Fill a new object from log/CYCLE_TEMPLATE.md.\n" +
  "window.PENDING_CYCLE = null;\n" +
  "window.PENDING_PREVIEW = null;\n" +
  "window.PENDING_STATUS = null;\n";
writeUtf8NoBom(pendingPath, stub);

WScript.Echo("APPENDED: " + cycle.id + " (cycles " + report.cycles.length + " -> " + disk.cycles.length + ")");
WScript.Echo("updatedAt: " + stamp);
WScript.Echo("result: WRITTEN");
WScript.Echo("next: update docs/PROJECT_STATE.md, docs/WORK_LOG.md and 03-roadmap.md in the same step");
WScript.Quit(0);


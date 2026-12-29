// web/dns-review-cli.js
import { closeSync, constants, fstatSync, lstatSync, openSync, readSync } from "node:fs";

// src/registry-fields.ts
var timestamp = /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/i;
function registryInstant(value) {
  if (typeof value !== "string" || !timestamp.test(value)) return NaN;
  const date = value.slice(0, 10);
  const day = Date.parse(date + "T00:00:00Z");
  const instant = Date.parse(value);
  if (!Number.isFinite(day) || !Number.isFinite(instant) || new Date(day).toISOString().slice(0, 10) !== date || new Date(instant).toISOString().length !== 24) return NaN;
  return instant;
}
function registryName(value) {
  if (typeof value !== "string" || value.length > 253 || !/^[a-z0-9.-]+$/i.test(value)) return null;
  const name = value.toLowerCase();
  const labels2 = name.split(".");
  if (labels2.length < 2 || !labels2.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) || !/^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(labels2.at(-1))) return null;
  if (labels2.some((label) => label.startsWith("xn--"))) {
    let host;
    try {
      host = new URL("https://" + name.replace(".", "。")).hostname;
    } catch {
      return null;
    }
    if (host !== name) return null;
  }
  return name;
}

// src/ssrf.ts
var BLOCKED_HOSTNAMES = /* @__PURE__ */ new Set([
  "localhost",
  "metadata",
  "metadata.google.internal",
  "metadata.goog",
  "instance-data",
  "instance-data.ec2.internal",
  "kubernetes.default",
  "kubernetes.default.svc"
]);
var BLOCKED_SUFFIXES = [
  ".localhost",
  ".local",
  ".localdomain",
  ".internal",
  ".intranet",
  ".lan",
  ".home",
  ".home.arpa",
  ".corp",
  ".private",
  ".svc",
  ".cluster.local"
];
var BLOCKED_V4 = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  // link-local incl. 169.254.169.254 metadata
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4]
];
function ipv4ToInt(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}
function isIPv4(host) {
  return ipv4ToInt(host) !== null;
}
function isBlockedIPv4(ip) {
  const n = ipv4ToInt(ip);
  if (n === null) return true;
  for (const [net, bits] of BLOCKED_V4) {
    const base = ipv4ToInt(net);
    const mask = bits === 0 ? 0 : ~0 << 32 - bits >>> 0;
    if ((n & mask) >>> 0 === (base & mask) >>> 0) return true;
  }
  return false;
}
function parseIPv6(input) {
  let ip = input.toLowerCase();
  const zone = ip.indexOf("%");
  if (zone >= 0) ip = ip.slice(0, zone);
  if (!/^[0-9a-f:.]+$/.test(ip) || !ip.includes(":")) return null;
  const lastColon = ip.lastIndexOf(":");
  const maybeV4 = ip.slice(lastColon + 1);
  if (maybeV4.includes(".")) {
    const n = ipv4ToInt(maybeV4);
    if (n === null) return null;
    ip = `${ip.slice(0, lastColon + 1)}${(n >>> 16 & 65535).toString(16)}:${(n & 65535).toString(16)}`;
  }
  const doubleColon = ip.split("::");
  if (doubleColon.length > 2) return null;
  const toGroups = (s) => s === "" ? [] : s.split(":");
  const head = toGroups(doubleColon[0] ?? "");
  const rest = doubleColon.length === 2 ? toGroups(doubleColon[1] ?? "") : [];
  const groupsNeeded = 8;
  let groups;
  if (doubleColon.length === 2) {
    const fill = groupsNeeded - head.length - rest.length;
    if (fill < 0) return null;
    groups = [...head, ...Array(fill).fill("0"), ...rest];
  } else {
    groups = head;
  }
  if (groups.length !== groupsNeeded) return null;
  const nums = [];
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
    nums.push(parseInt(g, 16));
  }
  return nums;
}
function isBlockedIPv6(ip) {
  const g = parseIPv6(ip);
  if (!g) return true;
  const [g0 = 0, g1 = 0, g2 = 0, g3 = 0, g4 = 0, g5 = 0, g6 = 0, g7 = 0] = g;
  const allZeroPrefix = g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0;
  if (allZeroPrefix && g5 === 0 && g6 === 0 && (g7 === 0 || g7 === 1)) return true;
  const embeddedV4 = `${g6 >> 8}.${g6 & 255}.${g7 >> 8}.${g7 & 255}`;
  if (allZeroPrefix && g5 === 65535) return isBlockedIPv4(embeddedV4);
  if (allZeroPrefix && g5 === 0) return true;
  if (g0 === 100 && g1 === 65435) return isBlockedIPv4(embeddedV4);
  if ((g0 & 65024) === 64512) return true;
  if ((g0 & 65472) === 65152) return true;
  if ((g0 & 65472) === 65216) return true;
  if ((g0 & 65280) === 65280) return true;
  if (g0 === 8193 && g1 === 3512) return true;
  if (g0 === 8194) return isBlockedIPv4(`${g1 >> 8}.${g1 & 255}.${g2 >> 8}.${g2 & 255}`);
  return false;
}
function isBlockedHostname(hostname2) {
  const h = hostname2.toLowerCase().replace(/\.$/, "");
  if (!h) return true;
  if (h.startsWith("[") && h.endsWith("]")) return isBlockedIPv6(h.slice(1, -1));
  if (isIPv4(h)) return isBlockedIPv4(h);
  if (h.includes(":")) return isBlockedIPv6(h);
  if (/^[\d.]+$/.test(h)) return true;
  if (BLOCKED_HOSTNAMES.has(h)) return true;
  if (BLOCKED_SUFFIXES.some((s) => h.endsWith(s))) return true;
  if (!h.includes(".")) return true;
  return false;
}

// web/dns-compare.js
var types = ["mx", "ns", "a"];
var fileLimit = 1e5;
var recordLimit = 8;
var record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var unique = (rows) => [...new Set(rows)].sort();
function fail(code = "invalid") {
  throw Object.assign(Error("Cannot compare these DNS results."), { code });
}
function envelope(value) {
  if (!record(value) || "error" in value || "method" in value || "isError" in value && value.isError !== false || "success" in value && value.success !== true || "ok" in value && value.ok !== true || "sample" in value && typeof value.sample !== "boolean" || "_meta" in value && !record(value._meta)) fail();
  const meta = value._meta ?? {};
  if ("x402/error" in meta || "x402/payment-response" in meta && meta["x402/payment-response"]?.success !== true) fail();
  return value;
}
function readReport(file) {
  let text;
  try {
    text = typeof file === "string" ? file : JSON.stringify(file);
  } catch {
    fail();
  }
  if (typeof text !== "string") fail();
  if (text.length > fileLimit || new TextEncoder().encode(text).length > fileLimit) fail("size");
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    fail();
  }
  let report = envelope(raw);
  const wrappers = [];
  if ("jsonrpc" in report || "result" in report) {
    if (report.jsonrpc !== "2.0" || !(typeof report.id === "string" || Number.isSafeInteger(report.id)) || "structuredContent" in report) fail();
    wrappers.push(report);
    report = envelope(report.result);
    if (!("structuredContent" in report)) fail();
  }
  if ("structuredContent" in report) {
    if ("result" in report || "jsonrpc" in report) fail();
    wrappers.push(report);
    report = envelope(report.structuredContent);
  }
  if (report.tool !== "quick_dns_check" || "result" in report || "jsonrpc" in report || "structuredContent" in report) fail();
  for (const outer of wrappers) {
    if (["tool", "domain", "exists", "records", "coverage", "checkedAt", "guidance"].some((key) => key in outer) || "sample" in outer && outer.sample !== (report.sample === true)) fail();
  }
  return report;
}
function hostname(value) {
  const name = typeof value === "string" && registryName(value.replace(/\.$/, ""));
  if (!name || isBlockedHostname(name)) fail();
  return name;
}
function address(ip, sample) {
  if (typeof ip !== "string" || !isIPv4(ip) || /(?:^|\.)0\d/.test(ip)) fail();
  const documentation = /^(?:192\.0\.2|198\.51\.100|203\.0\.113)\./.test(ip);
  if (isBlockedIPv4(ip) && !(sample && documentation)) fail();
  return ip;
}
function mailRoutes(rows) {
  const routes = /* @__PURE__ */ new Map();
  for (const row of rows) {
    if (!record(row) || !Number.isInteger(row.priority) || row.priority < 0 || row.priority > 65535) fail();
    const { priority } = row;
    const host = row.host === "." ? "." : hostname(row.host);
    if (host === "." && (priority !== 0 || rows.length !== 1)) fail();
    routes.set(priority + " " + host, { priority, host });
  }
  return [...routes.values()].sort((a, b) => a.priority - b.priority || (a.host < b.host ? -1 : a.host > b.host ? 1 : 0));
}
function readCoverage(value) {
  const coverage = {};
  if (value === void 0) return coverage;
  if (!record(value)) fail();
  for (const key of types) {
    if (!(key in value)) continue;
    const entry = value[key];
    if (!record(entry) || !["complete", "truncated", "cname"].every((k) => typeof entry[k] === "boolean")) fail();
    const { complete, truncated, cname } = entry;
    coverage[key] = { complete, truncated, cname };
  }
  return coverage;
}
function dnsSnapshot(file) {
  const report = readReport(file);
  const { exists, records, guidance } = report;
  const domain = hostname(report.domain);
  const instant = registryInstant(report.checkedAt);
  if (!Number.isFinite(instant)) fail("time");
  if (typeof exists !== "boolean" || !record(records) || types.some((k) => !Array.isArray(records[k]) || records[k].length > recordLimit)) fail();
  const sample = report.sample === true;
  const mx = mailRoutes(records.mx);
  const ns = unique(records.ns.map(hostname));
  const a = unique(records.a.map((ip) => address(ip, sample)));
  const nullMx = mx[0]?.host === ".";
  if ("has" in report && (!record(report.has) || types.some((k) => report.has[k] !== !!records[k].length))) fail();
  if ("email" in report && (!record(report.email) || report.email.nullMx !== nullMx || report.email.acceptsMail !== (!!mx.length && !nullMx))) fail();
  const status = guidance?.status;
  if ("guidance" in report && !["inconclusive", "nxdomain", "mail", "host", "no_mx", "null_mx"].includes(status)) fail();
  if (status === "mail" && (!mx.length || nullMx) || status === "no_mx" && mx.length || status === "null_mx" && !nullMx) fail();
  return {
    tool: report.tool,
    domain,
    checkedAt: new Date(instant).toISOString(),
    sample,
    exists,
    records: { mx, ns, a },
    coverage: readCoverage(report.coverage),
    ...status ? { guidance: { status } } : {}
  };
}
function unverified(pair, key) {
  if (pair.some((r) => r.guidance?.status === "inconclusive")) return "inconclusive";
  if (pair.some((r) => !r.exists || r.guidance?.status === "nxdomain")) return "nxdomain";
  if (pair.some((r) => types.some((k) => r.coverage[k]?.cname))) return "cname";
  if (pair.some((r) => r.coverage[key]?.truncated)) return "truncated";
  if (pair.some((r) => !r.coverage[key])) return "legacy";
  if (pair.some((r) => types.every((k) => !r.records[k].length))) return "inconclusive";
  if (pair.some((r) => !r.coverage[key].complete)) return "incomplete";
}
var format = (route) => route.priority + " " + route.host;
var priorities = (rows, host) => rows.filter((m) => m.host === host).map((m) => m.priority);
function compareSet(pair, key) {
  const [previous, current] = pair.map((r) => r.records[key]);
  const mail = key === "mx";
  const reason = unverified(pair, key);
  const result = {
    type: key.toUpperCase(),
    status: "unchanged",
    before: mail ? previous.map(format) : previous,
    after: mail ? current.map(format) : current,
    removed: [],
    added: [],
    ...mail ? {
      beforeNullMx: previous[0]?.host === ".",
      afterNullMx: current[0]?.host === ".",
      priorityChanges: []
    } : {}
  };
  if (reason) return { ...result, status: "unverified", reason };
  if (mail) {
    const hosts = unique(previous.map((m) => m.host));
    for (const host of hosts) {
      const before = priorities(previous, host), after = priorities(current, host);
      if (after.length && before.join() !== after.join()) result.priorityChanges.push({ host, before, after });
    }
    result.removed = previous.filter((m) => !current.some((n) => m.host === n.host)).map(format);
    result.added = current.filter((m) => !hosts.includes(m.host)).map(format);
  } else {
    result.removed = previous.filter((v) => !current.includes(v));
    result.added = current.filter((v) => !previous.includes(v));
  }
  if (result.removed.length || result.added.length || result.priorityChanges?.length) result.status = "changed";
  return result;
}
function compareDns(before, after) {
  const first = dnsSnapshot(before), last = dnsSnapshot(after);
  if (first.sample !== last.sample) fail("sample");
  if (first.domain !== last.domain) fail("domain");
  if (first.checkedAt >= last.checkedAt) fail("time");
  return {
    domain: first.domain,
    beforeAt: first.checkedAt,
    afterAt: last.checkedAt,
    sample: first.sample,
    changes: types.map((key) => compareSet([first, last], key))
  };
}

// web/dns-change-brief.js
var unavailable = {
  legacy: "An older file has no coverage details. Save two new checks to verify this record.",
  truncated: "At least one answer was cut short. Check the full record list at the provider.",
  cname: "An alias was seen. Check its target separately before comparing.",
  nxdomain: "A snapshot could not find this hostname. Confirm the spelling and DNS zone.",
  inconclusive: "A resolver response was inconclusive. Verify the name and retry later.",
  incomplete: "A complete answer could not be established. Confirm it with your DNS provider."
};
var labels = { MX: "Incoming mail", NS: "Nameservers", A: "IPv4 addresses" };
var states = { changed: "Changed", unchanged: "No change", unverified: "Unverified" };
function preferred(values) {
  if (!values.length || values[0] === "0 .") return [];
  const rank = values[0].split(" ")[0];
  return values.filter((v) => v.startsWith(rank + " ")).map((v) => v.slice(rank.length + 1));
}
function explain(row) {
  if (row.reason) return [unavailable[row.reason] || unavailable.incomplete];
  if (row.type === "MX") {
    if (row.afterNullMx) return ["This name explicitly declines incoming mail. Check whether that is intended."];
    if (!row.after.length) return ["No MX answer. Mail may fall back to address records. Confirm the intended route with your mail provider."];
    const notes = [];
    const oldHosts = preferred(row.before);
    const newHosts = preferred(row.after);
    if (row.beforeNullMx) notes.push("The previous snapshot explicitly declined incoming mail.");
    if (newHosts.length && oldHosts.join() !== newHosts.join())
      notes.push("First preference now goes to " + newHosts.join(", ") + ". Confirm this with your mail provider.");
    for (const item of row.priorityChanges)
      notes.push(item.host + " changed preference from " + item.before.join(", ") + " to " + item.after.join(", ") + ".");
    if (row.status === "changed" && !notes.length) notes.push("Review the new routes and any removed backups with the mail provider.");
    return notes;
  }
  if (row.type === "NS" && !row.after.length) return ["No nameservers returned for this exact host. Check the registered domain."];
  if (row.type === "A" && !row.after.length) return ["No IPv4 address was returned. IPv6 is outside this comparison."];
  if (row.status === "unchanged") return [];
  return row.type === "NS" ? ["Compare this list with your intended DNS host. Check both zones if the change is still in progress."] : ["Check the address with your host or CDN. A rotated address alone does not indicate an outage."];
}
function dnsBrief(before, after) {
  const diff = compareDns(before, after);
  const rows = diff.changes.map((row) => ({ ...row, label: labels[row.type], state: states[row.status], notes: explain(row) }));
  const mail = rows.find((r) => r.type === "MX");
  const highlights = mail.status === "unverified" ? "Mail routing could not be compared. Verify the earlier and later records with your provider." : mail.afterNullMx ? "The later snapshot explicitly declines incoming mail." : !mail.after.length ? "No mail servers were listed in the later snapshot. Delivery is unverified." : mail.status === "changed" ? "Mail routing changed. " + (mail.notes[0] || "Review the provider settings.") : "The same MX hosts and preferences appeared in both snapshots.";
  const changed = rows.filter((r) => r.status === "changed").length;
  const unknown = rows.filter((r) => r.status === "unverified").length;
  return {
    ...diff,
    rows,
    highlights,
    title: diff.domain + " · " + (unknown === 3 ? "Unable to verify changes for any of the 3 record types" : changed + " of " + (3 - unknown) + " verified " + (unknown === 2 ? "record type" : "record types") + " changed" + (unknown ? " · " + unknown + " unverified" : "")),
    offer: !diff.sample && unknown < 3
  };
}
function dnsMemo(brief) {
  const lines = [
    "DOMAIN INTEL  /  DNS CHANGE REVIEW" + (brief.sample ? "  /  FICTIONAL EXAMPLE" : ""),
    brief.title,
    "Before  " + brief.beforeAt,
    "After   " + brief.afterAt,
    "",
    brief.highlights
  ];
  for (const r of brief.rows) lines.push(
    "",
    r.type + "  /  " + r.label + "  /  " + r.state,
    "Before  " + (r.before.join(", ") || "No rows returned"),
    "After   " + (r.after.join(", ") || "No rows returned"),
    ...r.notes.map((note) => "[ ] " + note)
  );
  return [
    ...lines,
    "",
    "Only MX, NS and A records observed at these times are covered.",
    "Check the provider's intended settings. This cannot establish delivery, an outage or worldwide propagation.",
    "This file contains hostnames and record values. Review it before sharing.",
    ""
  ].join("\n");
}

// web/dns-review-cli.js
var limit = 1e5;
function snapshot(path) {
  const entry = lstatSync(path);
  if (!entry.isFile() || !entry.size || entry.size > limit) throw Error();
  const fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW);
  try {
    const file = fstatSync(fd);
    if (!file.isFile() || file.dev !== entry.dev || file.ino !== entry.ino || file.size !== entry.size) throw Error();
    const buffer = Buffer.alloc(file.size + 1);
    let used = 0;
    while (used < buffer.length) {
      const count = readSync(fd, buffer, used, buffer.length - used, null);
      if (!count) break;
      used += count;
    }
    if (used !== file.size) throw Error();
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, used));
  } finally {
    closeSync(fd);
  }
}
function summary({ rows, sample }) {
  const types2 = (status) => rows.filter((row) => row.status === status).map((row) => row.type);
  const unchanged = types2("unchanged");
  return {
    decision: !sample && unchanged.length === 3 ? "UNCHANGED" : "REVIEW",
    sample,
    changed: types2("changed"),
    unverified: types2("unverified"),
    unchanged
  };
}
function review(args) {
  const [before, after, mode] = args;
  if (args.length < 2 || args.length > 3 || ![void 0, "--json", "--memo"].includes(mode) || [before, after].some((path) => !path || path.startsWith("-"))) {
    console.error("Use node dns-review.mjs before.json after.json [--json|--memo]");
    return 64;
  }
  const brief = dnsBrief(snapshot(before), snapshot(after));
  const result = summary(brief);
  if (mode === "--json") {
    console.log(JSON.stringify(result));
  } else if (mode === "--memo") {
    process.stdout.write(dnsMemo(brief));
  } else {
    const list = (types2) => types2.join(", ") || "none";
    console.log(result.decision + (result.sample ? " (fictional example)" : ""));
    console.log("Changed     " + list(result.changed));
    console.log("Unverified  " + list(result.unverified));
    console.log("Unchanged   " + list(result.unchanged));
    console.log("Compare against the intended settings. A change alone cannot establish an outage.");
  }
  return result.decision === "UNCHANGED" ? 0 : 2;
}
try {
  process.exitCode = review(process.argv.slice(2));
} catch {
  console.error("Invalid input. Use two regular quick_dns_check JSON files up to 100,000 bytes each for the same hostname, older first. Keep samples separate.");
  process.exitCode = 64;
}

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { asset, network, plan } from './x402-quotes/catalog.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const root = './skills/dns-change-review/';
const skill = read(root + 'SKILL.md');
const readme = read('./README.md');
const linkSkill = read('./skills/link-audit/SKILL.md');

test('the manual DNS skill has local instructions and a free stopping point', () => {
  assert.match(skill, /^---\ndisable-model-invocation: true\nname: dns-change-review\ndescription: .+\n---\n/);
  assert.ok(readme.includes('skills/dns-change-review/SKILL.md'));
  const checker = 'https://mcp-domain-intel.qdtns53.workers.dev/dns-change-checker/?via=github';
  for (const doc of [readme, skill]) assert.ok(doc.includes(checker));
  const [local, live] = skill.split('## Capture a free check');
  assert.match(local, /Never upload reports/);
  assert.match(local, /Stop if this answers the question/);
  assert.match(live, /permission to send .*public hostname/);
  assert.match(live, /quick_dns_check.*once/);
  assert.match(live, /NXDOMAIN.*inconclusive/);
  assert.match(live, /Never use a paid fallback/);
});

test('fictional snapshots show a priority reversal without a mail host change', () => {
  const [before, after] = ['before', 'after'].map(stage => {
    const path = 'examples/' + stage + '.json';
    assert.ok(skill.includes('](' + path + ')'));
    const raw = read(root + path);
    assert.ok(Buffer.byteLength(raw) <= 100_000);
    const report = JSON.parse(raw);
    assert.equal(report.sample, true);
    assert.equal(report.tool, 'quick_dns_check');
    assert.equal(report.domain, 'example.com');
    assert.equal(report.exists, true);
    for (const kind of ['a', 'mx', 'ns']) {
      assert.deepEqual(report.coverage[kind], { complete: true, truncated: false, cname: false });
      assert.ok(report.records[kind].length > 0 && report.records[kind].length <= 8);
    }
    return report;
  });
  assert.ok(Date.parse(before.checkedAt) < Date.parse(after.checkedAt));
  assert.deepEqual(before.records.a, ['192.0.2.10']);
  assert.deepEqual(after.records.a, ['192.0.2.20']);
  assert.equal(after.records.ns.filter(ns => !before.records.ns.includes(ns)).length, 2);
  const hosts = report => report.records.mx.map(mx => mx.host).sort();
  const preferred = report => [...report.records.mx].sort((a, b) => a.priority - b.priority)[0].host;
  assert.deepEqual(hosts(before), hosts(after));
  assert.equal(preferred(before), 'mail.example.com');
  assert.equal(preferred(after), 'backup.example.com');
  assert.deepEqual([before, after].map(report => report.records.mx.find(mx => mx.host === 'mail.example.com').priority), [10, 30]);
  assert.deepEqual([before, after].map(report => report.records.mx.find(mx => mx.host === 'backup.example.com').priority), [20, 20]);
  assert.ok(skill.includes('`backup.example.com` at 20 is now preferred'));
});

test('offline review guidance agrees with the MCP resources and current link sample', () => {
  for (const value of ['dns-review.mjs before.json after.json --json', 'Exit 2 means REVIEW',
    'Exit 64 means invalid input', 'compare-dns-changes', 'domain-intel://sample/dns-before.json',
    'domain-intel://sample/dns-after.json', 'Never download or execute code without permission'])
    assert.ok(skill.includes(value), value);
  for (const file of ['links', 'links-after']) {
    const sample = JSON.parse(read('./skills/link-audit/examples/' + file + '.json'));
    assert.equal(sample.sample, true);
    assert.equal(sample.url, 'https://example.com/');
    if (file === 'links') assert.deepEqual(sample.schema.issues[0].location, {block:1, line:10, column:1});
    else assert.deepEqual(sample.schema.issues, []);
  }
  assert.match(linkSkill, /opening script tag/);
  assert.match(linkSkill, /within the same batch/);
});

test('optional reports match the offline quote catalog and require separate approval', () => {
  const paid = skill.split('## Optional reports')[1];
  for (const name of ['get_domain_profile', 'audit_domain_security']) {
    const { endpoint, units } = plan(name);
    const row = paid.split('\n').find(line => line.includes(name));
    assert.ok(row.includes((units / 1e6).toFixed(2) + ' USDC'));
    assert.ok(skill.includes(endpoint));
    if (name === 'audit_domain_security') assert.match(row, /Only for a domain the user manages/);
  }
  for (const value of [network, asset, 'nameserverReview.status', 'nameserverReview.observedTtlSeconds',
    '`match`', '`different`', '`unverified`', 'unsigned x402 quote', 'separate explicit approval', 'one charge'])
    assert.ok(paid.includes(value), value);
});

test('shared 404 guidance distinguishes local browser review from older CLIs', () => {
  for (const doc of [readme, linkSkill]) {
    assert.ok(doc.includes('https://x402-hub.qdtns53.workers.dev/en/find-pages-linking-to-404/'));
    assert.match(doc, /origin or path.*Older CLI/);
  }
});

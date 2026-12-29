import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const dns = 'dns-change-review', links = 'link-audit';
const bundles = [
  [dns, 'dns-review.mjs', 'before.json', 'after.json'],
  [links, 'link-diff.mjs', 'links.json', 'links-after.json']
];

// Execute only known local scripts and literal fixture names, never code extracted
// from a SKILL.md file, a web page or an imported report.
function run([folder,script], args, status) {
  const proc = spawnSync(process.execPath, ['scripts/' + script, ...args], {
    cwd: new URL('./skills/' + folder + '/', import.meta.url), encoding: 'utf8',
    env: {}, timeout: 5000
  });
  assert.ifError(proc.error);
  assert.equal(proc.status, status);
  if (status === 64 || status === 3) {
    assert.equal(proc.stdout, '');
    assert.doesNotMatch(proc.stderr, /example\.com|\.json\b|examples\/|\.invalid\b/);
    return;
  }
  assert.equal(proc.stderr, '');
  assert.equal(proc.stdout.trim().split('\n').length, 1);
  assert.doesNotMatch(proc.stdout, /https?:|\.com|\.net|example|file:|\.json\b|\d{4}-\d{2}-\d{2}|0x[0-9a-f]{8}/i);
  return JSON.parse(proc.stdout);
}

test('each documented skill works from its own folder with the two packaged fixtures', () => {
  for (const [folder, script, before, after] of bundles) {
    const base = './skills/' + folder + '/';
    const guide = read(base + 'SKILL.md');
    assert.ok(guide.includes('name: ' + folder + '\n'));
    assert.ok(guide.includes('disable-model-invocation: true'));
    assert.ok(guide.includes('scripts/' + script));
    assert.ok(read(base + 'LICENSE').includes('MIT License'));
    const cli = read(base + 'scripts/' + script);
    assert.doesNotMatch(cli, /\b(?:fetch|require|eval|WebSocket)\s*\(|node:(?:net|tls|https?|child_process)\b|process\.env/);
    for (const file of [before, after]) {
      assert.ok(guide.includes('examples/' + file));
      assert.equal(JSON.parse(read(base + 'examples/' + file)).sample, true);
    }
  }
});

test('DNS example changes the preferred mail server and prints only record types', () => {
  const row = run(bundles[0], ['examples/before.json','examples/after.json','--json'], 2);
  assert.deepEqual(row, { decision:'REVIEW', sample:true, changed:['MX','NS','A'], unverified:[], unchanged:[] });
  run(bundles[0], ['examples/after.json','examples/before.json','--json'], 64);
});

test('link example reports the initial failure and exactly one confirmed restoration', () => {
  const flags = ['--summary','--include-fragments'];
  const before = 'examples/links.json', after = 'examples/links-after.json';
  const first = run(bundles[1], [...flags,'--review',before], 1);
  assert.equal(first.sample, true);
  assert.equal(first.missing, 1);
  assert.equal(first.uncertain, 1);
  assert.equal(first.markupIssues, 1);
  assert.equal(first.fragmentsToReview, 1);
  assert.equal(first.restored, undefined);
  const pair = run(bundles[1], [...flags,before,after], 0);
  assert.equal(pair.decision,'PASS');
  assert.equal(pair.sample,true);
  assert.equal(pair.restored,1);
  assert.equal(pair.checked,4);
  assert.equal(pair.markupIssues,0);
  assert.equal(pair.missing + pair.uncertain + pair.destinationChanges + pair.fragmentsToReview,0);
  run(bundles[1], [...flags,after,before], 3);
});

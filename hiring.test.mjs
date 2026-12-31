import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const folder = 'skills/compare-ai-hiring/';
const skill = read(folder + 'SKILL.md');
const guide = read('career-boards/README.md');
const dates = ['2026-12-25', '2026-12-30'];
const segments = ['remote', 'ml', 'infrastructure', 'sales', 'tokyo', 'london', 'recent'];

// Each field in these single-line snapshots is quoted, including the nested filter JSON.
function snapshot(file) {
  const [keys, ...rows] = read(folder + file).trimEnd().split(/\r?\n/).map(line => {
    const fields = [...line.matchAll(/"((?:[^"]|"")*)"/g)];
    assert.equal(fields.map(m => m[0]).join(','), line);
    return fields.map(m => m[1].replaceAll('""', '"'));
  });
  return rows.map(values => {
    assert.equal(values.length, keys.length);
    return Object.fromEntries(keys.map((key, i) => [key, values[i]]));
  });
}

test('the two company files reproduce the published comparison by board and UTC date', () => {
  const [before, after] = dates.map(date => {
    const rows = snapshot(date + '.csv');
    const baseline = JSON.parse(read(folder + 'baseline-' + date + '.json'));
    assert.equal(rows.length, 16);
    assert.deepEqual(baseline, rows.map(r => {
      const [ats, companySlug] = r.board.split(':');
      assert.equal(new Date(r.checked_at_utc).toISOString().slice(0,10), date);
      assert.equal(new URL(r.source).protocol, 'https:');
      return {type:'company-summary', ats, companySlug, openJobs:Number(r.listings), checkedAt:r.checked_at_utc};
    }));
    return new Map(rows.map(r => [r.board, Number(r.listings)]));
  });
  assert.equal(before.size, 16);
  assert.deepEqual(new Set(before.keys()), new Set(after.keys()));
  const sum = map => [...map.values()].reduce((a,b) => a+b, 0);
  assert.deepEqual([sum(before), sum(after), sum(after)-sum(before)], [4146,4109,-37]);
  assert.equal(after.get('greenhouse:databricks') - before.get('greenhouse:databricks'), -34);
  assert.equal(after.get('greenhouse:scaleai') - before.get('greenhouse:scaleai'), 6);
});

test('each segment covers every board once and uses the same filter on both dates', () => {
  const filters = new Map();
  const remote = dates.map(date => {
    const boards = snapshot(date + '.csv');
    const rows = snapshot('segments-' + date + '.csv');
    assert.equal(rows.length, boards.length * segments.length);
    for (const r of boards) {
      const subset = rows.filter(x => x.board === r.board);
      assert.deepEqual(subset.map(x => x.segment).sort(), [...segments].sort());
      for (const row of subset) {
        assert.equal(row.source, r.source);
        assert.equal(row.checked_at_utc.slice(0,10), date);
        assert.ok(Number(row.listings) >= 0 && Number(row.listings) <= Number(r.listings));
        const rule = JSON.parse(row.apify_filter);
        if (!filters.has(row.segment)) filters.set(row.segment, rule);
        assert.deepEqual(rule, filters.get(row.segment));
      }
    }
    return rows.filter(r => r.segment === 'remote').reduce((n,r) => n + Number(r.listings), 0);
  });
  assert.deepEqual(filters.get('remote'), {remoteOnly:true});
  assert.deepEqual(remote, [399,393]);
});

test('the quote uses one public metadata tool without any employer input or credentials', () => {
  const endpoint='https://mcp.apify.com/?tools=fetch-actor-details';
  for(const doc of [skill,guide,read('README.md')]) assert.ok(doc.includes(endpoint));
  for(const doc of [skill,guide]) {
    const metadata=JSON.parse(doc.split('```json\n')[1].split('\n```')[0]);
    assert.deepEqual(metadata,{actor:'k56-y/ats-jobs-hiring-signals',
      output:{pricing:true,inputSchema:true,outputSchema:true}});
    assert.ok(doc.includes('https://apify.com/k56-y/ats-jobs-hiring-signals/pricing'));
  }
});

test('the two-board salary example reproduces the dated CSV and caps output at two summaries', () => {
  const rows = snapshot('2026-12-30.csv');
  const companies = ['ashby:openai', 'greenhouse:anthropic'];
  const price = '$' + ((50 + 5000 * companies.length) / 1e6).toFixed(5);
  for (const doc of [guide, skill]) {
    const inputs = [...doc.matchAll(/```json\n([^\n]+)\n```/g)].map(m => JSON.parse(m[1]));
    assert.deepEqual(inputs.filter(i => i.outputMode === 'companies'), [
      { companies, outputMode: 'companies', maxItems: companies.length }
    ]);
    for (const board of companies) {
      const row = rows.find(r => r.board === board);
      const share = (100 * Number(row.with_salary) / Number(row.listings)).toFixed(1);
      assert.ok(doc.includes(row.with_salary + ' of ' + row.listings));
      assert.ok(doc.includes(share + '%'));
    }
    assert.ok(doc.includes(price) && doc.includes('jobsWithSalary') && doc.includes('openJobs'));
  }
  const readme = read('README.md');
  assert.ok(readme.includes(price) && readme.includes('career-boards/#compare-two-employers'));
});

test('the examples require separate approvals, bound job output and include startup in estimates', () => {
  const three = JSON.parse(read('career-boards/input.json'));
  assert.deepEqual(three, JSON.parse(read('apify-inputs/ats-jobs-hiring-signals.json')));
  assert.equal(three.outputMode, 'companies');
  assert.equal(three.maxItems, 3);
  assert.equal(new Set(three.companies).size, three.maxItems);
  const usd = (rows, rate, runs = 1) => '$' + ((50 + rows * rate) * runs / 1e6).toFixed(5);
  for (const [doc, count] of [[skill, 2], [guide, 3]]) {
    const input = JSON.parse(doc.split('```json\n')[2].split('\n```')[0]);
    assert.deepEqual(input, {companies:['ashby:openai'], outputMode:'jobs', maxItems:1});
    for (const fixture of [usd(1,1000), usd(count,5000), usd(count,5000,4), 'explicit approval before every paid run', 'matchedJobs', 'All fields (JSON)']) {
      assert.ok(doc.includes(fixture), fixture);
    }
  }
  for (const doc of [skill, guide, read('README.md')]) {
    for (const name of ['compare-ai-company-hiring', 'find-remote-fintech-jobs']) {
      assert.ok(doc.includes('https://apify.com/k56-y/ats-jobs-hiring-signals/examples/' + name));
    }
    for (const anchor of ['changes','job-changes']) {
      assert.match(doc, new RegExp('https://x402-hub\\.qdtns53\\.workers\\.dev/en/ai-hiring-tracker/\\?via=(skill|github)#' + anchor + '\\)'));
    }
  }
});

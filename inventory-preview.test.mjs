import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {spawnSync} from 'node:child_process';
import {inventory,auditPlan} from './skills/inventory-npm-licenses/scripts/inventory.mjs';

const cwd=new URL('./skills/inventory-npm-licenses/',import.meta.url);
const react={ecosystem:'npm',name:'react',version:'18.3.1'};
const lodash={ecosystem:'npm',name:'lodash',version:'4.17.21'};
const one='--pick=react@18.3.1',two='--pick=lodash@4.17.21';
function run(...args){
  const result=spawnSync(process.execPath,['scripts/scan.mjs','fixtures/demo-lock.json',...args],{cwd,encoding:'utf8'});
  assert.ifError(result.error);
  return result;
}
function read(...args){
  const {status,stdout,stderr}=run(...args);
  assert.equal(status,0,stderr);
  return JSON.parse(stdout);
}

test('demo shows one missing label and preserves free CSV and legacy batch JSON',()=>{
  const {rows,skipped}=read();
  assert.equal(skipped,0);
  assert.deepEqual(rows.map(r=>[r.name,r.status]),[['lodash','Missing'],['react','Declared']]);
  assert.match(run('--csv').stdout,/react.*MIT/);
  assert.deepEqual(read(one),{packages:[react]});
  assert.deepEqual(read('--prod',one,two),{packages:[lodash,react]});
});

test('the single public pick in both guides covers the missing demo label',()=>{
  const missing = read().rows.find(row=>row.status==='Missing');
  const flag = '--pick='+missing.name+'@'+missing.version;
  for(const path of ['README.md','skills/inventory-npm-licenses/SKILL.md']){
    const guide = readFileSync(new URL(path,import.meta.url),'utf8');
    assert.ok(guide.includes('node scripts/scan.mjs fixtures/demo-lock.json --plan '+flag+'\n'));
  }
  const plan = read('--plan',flag);
  assert.equal(plan.tool,'audit_package_health');
  assert.deepEqual(plan.input,lodash);
});

test('one distinct pick previews only single-tool input at the lower price',()=>{
  const row={...react,localOnly:false};
  assert.deepEqual(auditPlan([row,row]),auditPlan([row]));
  assert.throws(()=>auditPlan([{...row,localOnly:true},row]));
  const p=read('--plan',one,one);
  assert.equal(p.previewOnly,true);
  assert.equal(p.tool,'audit_package_health');
  assert.equal(p.cost,'0.01');
  assert.equal(p.currency,'USDC');
  assert.equal(p.network,'Base');
  assert.deepEqual(p.input,react);
  assert.match(p.notice,/separate payment approval/);
  assert.doesNotMatch(JSON.stringify(p),/lodash|registry\.npmjs|node_modules|MIT/);
});

test('two picks preview batch total with partial-coverage caveat',()=>{
  const p=read('--prod',one,'--plan',two);
  assert.deepEqual(p.input,{packages:[lodash,react]});
  assert.equal(p.tool,'audit_dependencies_batch');
  assert.equal(p.cost,'0.02');
  assert.match(p.notice,/Partial batch results cost the full batch price/);
});

test('missing or ambiguous CLI selections cannot dump the inventory',()=>{
  for(const flags of [[],['--csv',one],[one,'--pick=private-marker@1.0.0'],['--pick=']]){
    const {status,stdout,stderr}=run('--plan',...flags);
    assert.equal(status,1);
    assert.equal(stdout,'');
    assert.doesNotMatch(stderr,/private-marker|node_modules/);
  }
});

test('local-only duplicates block a plan even when filtered out by --prod',()=>{
  const entry={version:react.version,resolved:'https://registry.npmjs.org/react/-/react-18.3.1.tgz'};
  for(const patch of [{private:true},{link:true},{resolved:'file:private-marker'}, {resolved:undefined}]){
    const {rows}=inventory({lockfileVersion:2,packages:{
      'node_modules/react':entry,
      'node_modules/other/node_modules/react':{...entry,...patch,dev:true},
    }},true);
    assert.throws(()=>auditPlan(rows),/Local-only/);
  }
});

test('50 is the limit, fields outside the exact public input stay local',()=>{
  const rows=Array.from({length:51},(_,i)=>({name:'demo'+i,version:'1.0.0',localOnly:false,license:'private-marker'}));
  const plan=auditPlan(rows.slice(0,50));
  assert.equal(plan.input.packages.length,50);
  assert.doesNotMatch(JSON.stringify(plan),/private-marker|localOnly/);
  assert.throws(()=>auditPlan(rows));
  assert.throws(()=>auditPlan([]));
  for(const patch of [{name:'@scope/demo'},{version:'1.x'},{localOnly:undefined}]){
    assert.throws(()=>auditPlan([{...rows[0],...patch}]));
  }
});

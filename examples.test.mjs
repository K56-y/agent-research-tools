import assert from 'node:assert/strict';
import test from 'node:test';

const endpoint = 'https://mcp-site-audit.qdtns53.workers.dev/api/quick?url=https%3A%2F%2Fexample.com%2F';
const result = {
  url:'https://example.com/', checkedAt:'2026-11-01T10:00:00.000Z',
  robotsTxt:{status:200,found:true,verified:true}, llmsTxt:{found:false},
  aiBots:[{bot:'GPTBot',access:'allowed',matchedBy:'none',rootAllowed:true,pathAllowed:true}],
};

let run = 0;
async function demo(t, response, ...args) {
  const requests = [], messages = [], tables = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push({url,options});
    return response;
  });
  t.mock.method(console,'log', value => messages.push(value));
  t.mock.method(console,'error', value => messages.push(value));
  t.mock.method(console,'table', value => tables.push(value));
  const {argv,exitCode} = process;
  process.argv = ['node','examples.mjs','crawlers',...args];
  process.exitCode = 0;
  try {
    run += 1;
    await import('./examples.mjs?demo='+run);
    assert.equal(requests.length,args.length ? 0 : 1);
    for (const {url,options} of requests) {
      assert.equal(url,endpoint);
      assert.equal(options.credentials,'omit');
      assert.equal(options.redirect,'error');
      assert.equal(options.headers,undefined);
    }
    return {output:JSON.stringify(messages),tables,code:process.exitCode};
  } finally {
    process.argv = argv;
    process.exitCode = exitCode;
  }
}

for (const robotsTxt of [result.robotsTxt, {status:200,found:true}, {status:404,found:false}, {status:410,verified:true,found:false}]) {
  test('verified or legacy policy '+JSON.stringify(robotsTxt), async t => {
    const {output,tables,code} = await demo(t,Response.json({...result,robotsTxt}));
    assert.equal(code,0);
    assert.deepEqual(tables,[result.aiBots]);
    assert.match(output,/"llmsFound":false/);
  });
}

for (const [name,fields] of Object.entries({
  'explicitly unverified file':{robotsTxt:{status:200,found:true,verified:false}},
  'unverified missing file':{robotsTxt:{status:404,found:false,verified:false}},
  'companion redirect':{optionalReport:{pauseReason:'origin_redirect',notice:'private-data'}},
  'pause on legacy missing file':{robotsTxt:{status:404,found:false},optionalReport:{pauseReason:'robots_unverified'}},
  'new pause reason':{optionalReport:{pauseReason:'private-data'}},
  'truncated 410':{robotsTxt:{status:410,found:false,verified:true,truncated:true}},
  'contradictory status':{robotsTxt:{status:503,found:true,verified:true}},
  'unavailable policy':{robotsTxt:null},
  'different page':{url:'https://example.com/?private-data'},
})) {
  test(name+' stops before interpreting or rechecking', async t => {
    const {output,tables} = await demo(t,Response.json({...result,...fields}));
    assert.deepEqual(tables,[]);
    assert.match(output,/unknown.*Manually confirm.*only the free quick_ai_bot_check.*Do not request a quote.*retry payment/);
    assert.doesNotMatch(output,/private-data|GPTBot/);
  });
}

test('unexpected payment request stops without forwarding the response', async t => {
  const {output,tables,code} = await demo(t,new Response('private-data',{status:402}));
  assert.equal(code,1);
  assert.deepEqual(tables,[]);
  assert.match(output,/unknown/);
  assert.doesNotMatch(output,/private-data/);
});

test('successful responses expose only status and crawler fields', async t => {
  const {output,tables} = await demo(t,Response.json({...result,
    aiBots:[{...result.aiBots[0],details:'private-data'}],
    optionalReport:{quotePath:'/private-data'},optionalLinkReport:{notice:'private-data'},
  }));
  assert.deepEqual(tables,[result.aiBots]);
  assert.doesNotMatch(output,/private-data/);
});

test('custom URLs are never sent or echoed by the fixed demo', async t => {
  const {output,code} = await demo(t,null,'https://example.com/?private-data');
  assert.equal(code,1);
  assert.match(output,/no arguments/);
  assert.doesNotMatch(output,/private-data/);
});

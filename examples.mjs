// Node 22+. No dependencies, wallet, paid requests or link tracking.
const [task,...args] = process.argv.slice(2);
async function lookup(url) {
  const r = await fetch(url, {redirect:'error',signal:AbortSignal.timeout(15000)});
  if (!r.ok) throw new Error('Free lookup unavailable (HTTP '+r.status+')');
  return r.json();
}
if (task === 'gpu') {
  const [api,rate,hours,extras] = args.map(Number);
  if (args.length !== 4 || !args.every(a=>a.trim() && Number.isFinite(+a) && +a>=0) || !rate || hours>744) throw Error('Expected API bill, positive hourly rate, hours (0 to 744) and extras');
  const total=rate*hours+extras;
  console.log({gpuUSD:total.toFixed(2),gpuMinusApiUSD:(total-api).toFixed(2),budgetHours:api<extras?null:(Math.floor(Math.min(744,(api-extras)/rate)*100+1e-10)/100).toFixed(2)});
} else if (task === 'issuer' && /^[a-z0-9.-]{1,10}$/i.test(args[0]||'')) {
  const {best,us,jp} = await lookup('https://mcp-company-intel.qdtns53.workers.dev/api/resolve?q='+encodeURIComponent(args[0]));
  console.log({best,usMatches:us.matches.length,japanMatches:jp.matches.length});
} else if (task === 'crawlers') {
  const {robotsTxt,aiBots,checkedAt} = await lookup('https://mcp-site-audit.qdtns53.workers.dev/api/quick?url=https%3A%2F%2Fexample.com%2F');
  console.log({checkedAt,robotsStatus:robotsTxt.status});
  if (robotsTxt.found || [404,410].includes(robotsTxt.status)) console.table(aiBots);
  else console.log('Policy unavailable. Access is unknown.');
} else {
  console.error('Use crawlers, issuer 7203, issuer AAPL or gpu 30 0.50 60 5');
  process.exitCode=1;
}

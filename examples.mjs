// Node 22+. No dependencies, wallet, paid requests or link tracking.
const [task,...args] = process.argv.slice(2);
async function lookup(url) {
  const r = await fetch(url, {credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
  if (!r.ok) throw new Error('Free lookup unavailable (HTTP '+r.status+')');
  return r.json();
}
async function crawlers() {
  const page = 'https://example.com/';
  const data = await lookup('https://mcp-site-audit.qdtns53.workers.dev/api/quick?url='+encodeURIComponent(page))
    .catch(() => { process.exitCode=1; return null; });
  const {robotsTxt:r, aiBots, llmsTxt, checkedAt, optionalReport, url} = data ?? {};
  const status = Number.isInteger(r?.status) ? r.status : null;
  const flag = v => typeof v === 'boolean' ? v : null;
  console.log({checkedAt:typeof checkedAt==='string' && Number.isFinite(Date.parse(checkedAt)) ? new Date(checkedAt).toISOString() : null,
    robotsStatus:status, llmsFound:flag(llmsTxt?.found)});
  // Older responses omitted verified. A pause always overrides HTTP status.
  const conclusive = (status===200 && r.found===true) ||
    ([404,410].includes(status) && (r.found===false || r.found===undefined));
  if (!conclusive || (r.verified!==undefined && r.verified!==true) || r.truncated ||
      Object.hasOwn(optionalReport ?? {}, 'pauseReason') || (url!==undefined && url!==page) ||
      !Array.isArray(aiBots) || !aiBots.length) {
    console.log('Access is unknown. Manually confirm the final public URL and robots.txt. With permission, retry only the free quick_ai_bot_check without credentials, queries or fragments. Do not request a quote, sign, pay or retry payment.');
    return;
  }
  console.table(aiBots.map(row => ({
    bot:typeof row?.bot==='string' && /^[A-Za-z0-9-]{1,64}$/.test(row.bot) ? row.bot : 'unknown',
    access:['allowed','blocked','partially_allowed'].includes(row?.access) ? row.access : 'unknown',
    matchedBy:['specific','wildcard','none'].includes(row?.matchedBy) ? row.matchedBy : 'unknown',
    rootAllowed:flag(row?.rootAllowed), pathAllowed:flag(row?.pathAllowed),
  })));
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
  if (args.length) {
    console.error('Use node examples.mjs crawlers with no arguments. This free demo sends only https://example.com/ to Site Audit.');
    process.exitCode=1;
  } else await crawlers();
} else {
  console.error('Use crawlers, issuer 7203, issuer AAPL or gpu 30 0.50 60 5');
  process.exitCode=1;
}

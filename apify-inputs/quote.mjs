// Reads a checked-in public sample and requests an unsigned payment challenge only.
import { readFileSync } from 'node:fs';
const ids = new Map(Object.entries(
{
  "ats-jobs-hiring-signals": "ofDtuErgfIt42BdDY",
  "cinii-japan-research-papers-api": "cEwqwiuAd6nN7PRdg",
  "egov-japan-laws-api": "8UDPr6CfrhSeb4dpN",
  "jgrants-japan-subsidies-scraper": "m6Dm0SXTpAWoJgOY0",
  "jma-japan-weather-earthquake-alerts": "jCvbIpMv4LrxiYXaq",
  "kokkai-japan-diet-proceedings-api": "SL53kyA3l6OWGTLw9",
  "prtimes-japan-press-release-scraper": "28aC67kdUfuqWYyc1",
  "qiita-japan-engineering-articles-scraper": "nCkU6TfirtfDBFP3P",
  "zenn-japan-tech-articles-scraper": "y1jTX0YMAc3noNLeM"
}));
const slug = process.argv[2];
if (!slug) {
  console.log([...ids.keys()].join('\n'));
} else {
  const id = ids.get(slug);
  if (!id) throw Error('Choose an Actor from the list printed by node quote.mjs');
  const body = readFileSync(new URL(slug+'.json', import.meta.url), 'utf8');
  if (JSON.parse(body).maxItems !== 3) throw Error('Expected a three-result example');
  const url = 'https://agi.apify.com/api-proxy/actors/'+id+'/runs?amount=1&currency=usd';
  const res = await fetch(url, {method:'POST', body, headers:{'Content-Type':'application/json'}, redirect:'error', credentials:'omit', signal:AbortSignal.timeout(15000)});
  if (res.status !== 402) throw Error('Expected a quote, got HTTP '+res.status);
  const {accepts} = await res.json();
  const quote = accepts.find(x=>x.network==='eip155:8453' && x.scheme==='batch-settlement'
    && x.asset?.toLowerCase()==='0x833589fcd6edb6e08f4c7c32d4f71b54bda02913' && x.amount==='1000000');
  if (!quote || !/^\d{1,15}$/.test(quote.extra?.minDeposit ?? '')) throw Error('Unexpected payment terms. Check Apify AGI.');
  console.log(JSON.stringify({actor:slug,network:'Base',currency:'USDC',scheme:quote.scheme,
    ceiling:Number(quote.amount)/1e6,advertisedDeposit:Number(quote.extra.minDeposit)/1e6,
    recipient:quote.payTo,signed:false},null,2));
}

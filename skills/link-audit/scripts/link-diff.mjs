// Site Audit • offline review and comparison. No network, wallet or automatic payment.
// Keep both downloadable CLI files self-contained. Only read the tool's structured
// report, never parse display text or copy the MCP transport and payment metadata.
function savedReport(file,tool){
 const ok=value=>value && typeof value==='object' && !Array.isArray(value) &&
   (!('sample' in value)||typeof value.sample==='boolean') &&
   !('error' in value) && !('method' in value) && (value.isError===undefined||value.isError===false) &&
   !Object.hasOwn(value._meta??{},'x402/error') && (!Object.hasOwn(value._meta??{},'x402/payment-response')||
     value._meta['x402/payment-response']?.success===true);
 const raw=value=>ok(value) && value.tool===tool && !('jsonrpc' in value||'result' in value||'structuredContent' in value);
 if(raw(file))return file;
 const invalid=()=>{throw Error('Expected a successful MCP result or original report.')};
 if(!ok(file)||'tool' in file)invalid();
 let result=file;
 if('jsonrpc' in file||'result' in file){
   if(file.jsonrpc!=='2.0'||!(typeof file.id==='string'||Number.isSafeInteger(file.id))||'structuredContent' in file)invalid();
   result=file.result;
 }
 if(!ok(result)||'tool' in result||'jsonrpc' in result||'result' in result||!raw(result.structuredContent))invalid();
 for(const wrapper of [file,result]){
   if('sample' in wrapper && wrapper.sample!==(result.structuredContent.sample===true))invalid();
 }
 return result.structuredContent;
}
export function linkReport(file){
 return savedReport(file,'audit_links_and_schema');
}
function url(value) {
 if(typeof value!=='string'||value.length>8192||/[\u0000-\u001f\u007f<>]/.test(value))throw Error('Invalid URL.');
 let parsed;
 try{parsed=new URL(value)}catch{throw Error('Invalid URL.')}
 if(!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password)throw Error('Expected a public web URL.');
 return parsed.href;
}
function parse(r,formatIssue=i=>[i.severity,i.field,i.issue].join(' · ').slice(0,512)){
 if(r?.tool!=='audit_links_and_schema'||!Array.isArray(r.links?.results)||r.links.results.length>50||
    !Array.isArray(r.schema?.issues)||typeof r.checkedAt!=='string'||!Number.isFinite(Date.parse(r.checkedAt)))
  throw Error('Use an original Site Audit link report.');
 const results=new Map(),rows=new Map();
 for(const item of r.links.results){
  const key=url(item.url);
  if(results.has(key))throw Error('Duplicate URL in report.');
  const state=item.verdict==='broken'&&[404,410].includes(item.status)?'missing':
    item.verdict==='reachable'&&Number.isInteger(item.status)&&item.status>=200&&item.status<300?'reachable':'unverified';
  // Older snapshots omit these fields. Contradictory evidence cannot prove
  // that a destination is missing, working, or fixed between two scans.
  if(state!=='unverified'&&(
    (Object.hasOwn(item,'ok')&&item.ok!==(state==='reachable'))||
    (Object.hasOwn(item,'reason')&&item.reason!==(state==='reachable'?'reachable':'missing_on_get'))||
    (item.error!=null&&item.error!=='')))
    throw Error('Conflicting link evidence. Use an unmodified Site Audit report.');
  results.set(key,state);
  rows.set(key,item);
 }
 const skipped=r.coverage?.skippedLinks;
 if(!Number.isSafeInteger(skipped)||skipped<0||r.links.checked!==results.size||r.links.found!==results.size+skipped)
  throw Error('Missing or inconsistent link coverage.');
 // Old reports omit optional totals. Any supplied totals must agree with the rows.
 const count=(obj,key,total)=>{
  if(Object.hasOwn(obj,key)&&obj[key]!==total)throw Error('Inconsistent report counts.');
 };
 const states=[...results.values()];
 const broken=states.filter(s=>s==='missing').length;
 count(r.links,'broken',broken);
 count(r.links,'unverified',states.filter(s=>s==='unverified').length);
 count(r.links,'reachable',states.filter(s=>s==='reachable').length);
 if(Object.hasOwn(r.links,'brokenLinks')&&(!Array.isArray(r.links.brokenLinks)||r.links.brokenLinks.length!==broken))
  throw Error('Inconsistent missing links.');
 for(const i of r.schema.issues){
  if(!['error','warning','info'].includes(i?.severity)||typeof i.field!=='string'||typeof i.issue!=='string')
    throw Error('Invalid markup finding.');
 }
 for(const level of ['error','warning'])count(r.schema,level+'Count',r.schema.issues.filter(i=>i.severity===level).length);
 const issues=r.schema.issues.filter(i=>i.severity!=='info').map(formatIssue);
 return {page:url(r.url),final:url(r.finalUrl),at:new Date(r.checkedAt).toISOString(),results,rows,issues,skipped,truncated:r.coverage.htmlTruncated!==false||r.fragments?.reason==="incomplete_html",
  fragments:fragmentCheck(r)};
}
function limitedByBudget(report){
 const flag=report.coverage.budgetLimited;
 return flag!==undefined&&flag!==false;
}
function decisionFor(r,missing,uncertain,limited,fragments,destinationChanges=0){
 if(missing||r.issues.some(s=>s.startsWith('error ·')))return 'FAIL';
 if(destinationChanges)return 'REVIEW';
 if(fragments.includedInDecision&&fragments.needsReview)return 'REVIEW';
 return uncertain||r.skipped||r.truncated||limited||r.issues.length||!r.results.size?'REVIEW':'PASS';
}
// Parser failures and Open Graph warnings can contain snippets or credentialed URLs.
// Keep a useful category for the handoff without echoing page-derived text.
function reviewFinding({severity,field,issue}){
 const json=field.match(/^json-ld(?:\[\d{1,6}\])?(?=\.|$)/)?.[0];
 if(json)return [severity,json,issue.startsWith('Invalid JSON')?'Invalid JSON-LD syntax.':'Review JSON-LD properties.'].join(' · ');
 if(/^og:(?:url|image|title|type|description)$/.test(field))
  return [severity,field,issue.startsWith('Missing ')?'Missing '+field+'.':'Review Open Graph metadata.'].join(' · ');
 if(field==='canonical')return severity+' · canonical · Review the canonical URL.';
 if(field==='hreflang')return severity+' · hreflang · Review language alternates.';
 return severity+' · markup · Review the original report.';
}
const positive=n=>Number.isSafeInteger(n)&&n>0&&n<=3*1024*1024;
// Old range responses could mark only the fragment scan as incomplete.
// Their start offset is unknown. Keep positions on known first-byte prefixes.
function legacyExcerpt(report){
 return report.coverage.htmlTruncated===false&&report.fragments?.reason==='incomplete_html';
}
const precedes=(a,b)=>a.line<b.line||(a.line===b.line&&a.column<b.column);
// A saved report is untrusted. Require one matching issue and step, including
// their opening tag and comma coordinates. Do not copy action text or markup.
function syntaxEvidence(report,visible,locations,ordered){
 const {schema,nextSteps}=report;
 if(report.coverage.htmlTruncated!==false||!positive(schema.jsonLdBlocks)||
    !Array.isArray(nextSteps)||!visible.some(i=>i.syntaxHint))return {};
 function unique(rows,key){
  const byField=new Map();
  for(const row of rows){
   const field=row?.[key];
   if(typeof field==='string'&&field.startsWith('json-ld['))byField.set(field,byField.has(field)?null:row);
  }
  return byField;
 }
 const issues=unique(schema.issues,'field'),steps=unique(nextSteps,'target');
 const following=new Map(ordered.map((p,i)=>[p.block,ordered[i+1]]));
 const hints=visible.map((issue,i)=>{
  const open=locations[i],{field,severity,syntaxHint:hint}=issue;
  if(!open||severity!=='error'||field!=='json-ld['+(open.block-1)+']'||issues.get(field)!==issue||
     !issue.issue.startsWith('Invalid JSON')||hint?.kind!=='trailing_comma'||!positive(hint.line)||!positive(hint.column))return null;
  const step=steps.get(field),tag=step?.location,other=step?.syntaxHint,next=following.get(open.block);
  if(step?.priority!==2||tag?.block!==open.block||tag.line!==open.line||tag.column!==open.column||
     other?.kind!==hint.kind||other.line!==hint.line||other.column!==hint.column||
     !precedes(open,hint)||(next&&!precedes(hint,next)))return null;
  return {kind:'trailing_comma',line:hint.line,column:hint.column};
 });
 return hints.some(Boolean)?{findingSyntaxHints:hints}:{};
}
// Keep positions out of comparison keys. This optional array follows the
// non-info findings of one snapshot, never the previous scan or sorted steps.
function findingEvidence(report){
 if(legacyExcerpt(report))return {};
 const {schema,nextSteps}=report;
 const {jsonLdBlocks:total,issues}=schema;
 if(!issues.some(i=>i.location!==undefined)||(total!==undefined&&!positive(total)))return {};
 const blocks=new Map();
 function record(field,location,checkOnly=false){
  if(typeof field!=='string'||location===undefined)return;
  const match=/^json-ld\[(0|[1-9]\d{0,5})\](?:\.[A-Za-z@][A-Za-z0-9_-]*)?$/.exec(field);
  if(!match)return;
  const block=Number(match[1])+1;
  if((total!==undefined&&block>total)||(checkOnly&&!blocks.has(block)))return;
  const previous=blocks.get(block);
  const {line,column}=location??{};
  if(location?.block!==block||!positive(line)||!positive(column)||previous===null||
     (previous&&(previous.line!==line||previous.column!==column))){
   blocks.set(block,null);
  }else blocks.set(block,{block,line,column});
  return block;
 }
 const visible=issues.filter(i=>i.severity!=='info');
 const ids=visible.map(i=>record(i.field,i.location));
 // Hidden findings and steps can invalidate a visible block's position.
 // Neither may supply a missing position or add a finding to this report.
 for(const issue of issues)if(issue.severity==='info')record(issue.field,issue.location,true);
 if(Array.isArray(nextSteps))for(const step of nextSteps)record(step?.target,step?.location,true);
 const ordered=[...blocks.values()].filter(Boolean).sort((a,b)=>a.block-b.block);
 if(!ordered.length)return {};
 for(let i=1;i<ordered.length;i++)if(!precedes(ordered[i-1],ordered[i]))return {};
 const findingLocations=ids.map(id=>blocks.get(id)??null);
 return {findingLocations,...syntaxEvidence(report,visible,findingLocations,ordered)};
}
function sourceEvidence(source){
 if(!positive(source?.occurrences)||!Array.isArray(source.locations)||
    !source.locations.length||source.locations.length>Math.min(3,source.occurrences))return;
 const locations=[];
 for(const position of source.locations){
  if(!positive(position?.line)||!positive(position.column))return;
  const {line,column}=position,prev=locations.at(-1);
  if(prev&&(prev.line>line||prev.line===line&&prev.column>=column))return;
  locations.push({line,column});
 }
 return {occurrences:source.occurrences,locations};
}
function httpStatus(row){
 const code=row.status;
 return Number.isInteger(code)&&code>=100&&code<=599?code:null;
}
// Old reports locate missing links in nextSteps. Newer rows may carry the
// same evidence. Discard conflicting hints instead of guessing where to edit.
function missingSources(report,r){
 const sources=new Map();
 if(legacyExcerpt(report))return sources;
 const steps=Array.isArray(report.nextSteps)?report.nextSteps:[];
 for(const step of steps){
  if(r.results.get(step?.target)!=='missing')continue;
  const row=r.rows.get(step.target);
  const fromRow=sourceEvidence(row.source);
  const source=step.source===undefined?fromRow:sourceEvidence(step.source);
  const ambiguous=sources.has(step.target)||(step.priority!==undefined&&step.priority!==1)||
    (row.source!==undefined&&JSON.stringify(source)!==JSON.stringify(fromRow));
  sources.set(step.target,ambiguous?undefined:source);
 }
 if(!steps.length)for(const [target,row] of r.rows){
  if(r.results.get(target)==='missing')sources.set(target,sourceEvidence(row.source));
 }
 return sources;
}
// Only compare the final origin and path. The URL parser normalizes hosts,
// default ports and dot segments. Keep path case and reserved escapes distinct.
// Never copy a redirect URL (which may carry private state) into the diff.
function endpoint(value){
 const u=new URL(url(value));
 const path=u.pathname.replace(/%[a-f0-9]{2}/gi,escape=>{
  const char=String.fromCharCode(parseInt(escape.slice(1),16));
  return /^[A-Za-z0-9._~-]$/.test(char)?char:escape.toUpperCase();
 });
 return {origin:u.origin,protocol:u.protocol,key:u.origin+path};
}
function landing(row,original){
 const redirected=row.redirected===true||
   (Number.isInteger(row.redirectCount)&&row.redirectCount>0&&row.redirectCount<=5);
 // A failed fetch also sets redirected=false, but it observed no landing URL.
 if(httpStatus(row)===null||row.reason==='request_failed'||row.reason==='budget_exhausted')
  return {final:undefined,redirected};
 if(row.finalUrl==null||row.finalUrl===''){
  const direct=!redirected&&(row.redirected===false||row.redirectCount===0);
  return {final:direct?original:undefined,redirected};
 }
 const final=endpoint(row.finalUrl);
 if(row.redirected===false&&final.key!==original.key)throw Error('Conflicting redirect evidence.');
 return {final,redirected:redirected||final.key!==original.key};
}
function compareLandings(target,previous,current){
 const original=endpoint(target);
 const {final:before,redirected:wasRedirect}=landing(previous,original);
 const {final:after,redirected:isRedirect}=landing(current,original);
 // Old pairs with no evidence of a redirect keep their HTTP-only verdict.
 // Once either side shows a redirect, a 2xx alone cannot prove a repair.
 if(!before||!after)return wasRedirect||isRedirect?{change:'destination unverified'}:undefined;
 if(before.key===after.key)return;
 return {change:'destination changed',destinationChange:{
  kind:!wasRedirect?'redirect_added':!isRedirect?'redirect_removed':'redirect_changed',
  originChanged:before.origin!==after.origin,
  httpsDowngrade:before.protocol==='https:'&&after.protocol==='http:',
 }};
}
// Fragment IDs are deliberately absent. Only compare coverage and display each
// snapshot's positions. A drop in the review count cannot identify a repair.
function fragmentCheck(report){
 const f=report.fragments;
 if(f===undefined)return {status:'not_reported'};
 const invalid=()=>{throw Error('Inconsistent same-page link evidence.')};
 if(!['checked','partial','unavailable'].includes(f?.status)||
   ![f.checked,f.matched,f.review].every(n=>Number.isInteger(n)&&n>=0&&n<=40)||
   f.checked!==f.matched+f.review||!Array.isArray(f.issues)||f.issues.length!==f.review||
   (f.status==='unavailable'&&f.checked!==0))invalid();
 const issues=f.issues.map(item=>{
  const source=sourceEvidence(item?.source);
  if(item?.reason!=='target_not_found'||!source||source.locations.length!==Math.min(source.occurrences,3))invalid();
  return {reason:'target_not_found',source};
 });
 if(report.coverage.htmlTruncated!==false||legacyExcerpt(report)||f.status==='unavailable')return {status:'unavailable'};
 return {status:f.status,checked:f.checked,matched:f.matched,review:f.review,issues};
}
function fragmentSummary(includeFragments,after,before){
 const needsReview=after.status!=='checked'||after.review>0||
  (before!==undefined&&(before.status!=='checked'||before.checked>after.checked));
 return {...(before?{before,after}:after),needsReview,includedInDecision:includeFragments===true};
}
export function reviewOne(file,{includeFragments=false,includeUnverifiedSources=false}={}){
 const report=linkReport(file);
 const r=parse(report,reviewFinding);
 const sources=missingSources(report,r);
 const items=Array.from(r.results,([target,state])=>{
  const status=httpStatus(r.rows.get(target));
  // A failed request can still be located in the HTML. It is a manual
  // check, not evidence of a missing page. Keep the CLI's default shape.
  const source=state==='unverified'&&includeUnverifiedSources&&!legacyExcerpt(report)
    ?sourceEvidence(r.rows.get(target).source):sources.get(target);
  return {target,state,status,...(source?{source}:{})};
 });
 const missing=items.filter(x=>x.state==='missing').length;
 const uncertain=items.filter(x=>x.state==='unverified').length;
 const limited=limitedByBudget(report);
 const fragments=fragmentSummary(includeFragments,r.fragments);
 return {sample:report.sample===true,page:r.page,finalUrl:r.final,at:r.at,
  ...(limited?{budgetLimited:true}:{}),
  decision:decisionFor(r,missing,uncertain,limited,fragments),fragments,checked:items.length,skipped:r.skipped,truncated:r.truncated,
  missing,uncertain,reachable:items.length-missing-uncertain,findings:r.issues,...findingEvidence(report),items};
}
export function compare(before,after,{includeFragments=false}={}){
 before=linkReport(before);
 after=linkReport(after);
 const a=parse(before),b=parse(after);
 const fictional=before.sample===true;
 if(fictional!==(after.sample===true))throw Error('Do not mix a fictional example with a live report.');
 if(a.page!==b.page||a.final!==b.final)throw Error('Select reports for the same page and final URL.');
 if(a.at>=b.at)throw Error('Choose the older report first and a later report second.');
 const priorSources=missingSources(before,a),latestSources=missingSources(after,b);
 const changes=[];
 for(const target of new Set([...a.results.keys(),...b.results.keys()])){
  const from=a.results.get(target)??'not checked',to=b.results.get(target)??'not checked';
  const row=b.rows.get(target);
  // A restricted or rate-limited response can still establish the previous
  // destination. Do not assume anything about a URL missing from the first scan.
  const landingChange=to==='reachable'&&a.rows.has(target)
    ?compareLandings(target,a.rows.get(target),row):undefined;
  const change=landingChange?landingChange.change:to==='not checked'?'not retested':to==='unverified'?'unverified':
   to==='missing'?(from==='reachable'?'new failure':from==='missing'?'still missing':'missing'):
   from==='missing'?'restored':from==='reachable'?'unchanged':'now reachable';
  const item={target,from,to,change};
  if(landingChange?.destinationChange){
   item.destinationChange=landingChange.destinationChange;
   if(Number.isInteger(row.redirectCount)&&row.redirectCount>=0&&row.redirectCount<=5&&
      (row.redirectCount===0)===(item.destinationChange.kind==='redirect_removed'))item.redirectCount=row.redirectCount;
  }
  if(to==='missing'||to==='unverified'||change==='destination unverified')item.status=httpStatus(row);
  const source=to==='missing'?latestSources.get(target):
    !legacyExcerpt(after)&&(landingChange||to==='unverified')?sourceEvidence(row.source):undefined;
  if(source)item.source=source;
  if(change==='still missing'&&source&&!a.truncated&&!b.truncated){
   const prior=priorSources.get(target);
   if(prior)item.previousOccurrences=prior.occurrences;
  }
  changes.push(item);
 }
 const destinationChanges=changes.filter(x=>x.destinationChange).length;
 const restored=changes.filter(x=>x.change==='restored').length;
 const missing=changes.filter(x=>x.to==='missing').length;
 const uncertain=changes.filter(x=>['not checked','unverified'].includes(x.to)||x.change==='destination unverified').length;
 const limited=limitedByBudget(after);
 const fragments=fragmentSummary(includeFragments,b.fragments,a.fragments);
 const decision=decisionFor(b,missing,uncertain,limited,fragments,destinationChanges);
 return {...(fictional?{sample:true}:{}),page:b.page,finalUrl:b.final,before:a.at,after:b.at,decision,fragments,restored,missing,uncertain,destinationChanges,
   ...(limited?{budgetLimited:true}:{}),
   checked:b.results.size,skipped:b.skipped,truncated:b.truncated,changes,
   currentFindings:b.issues,...findingEvidence(after),
   newlyReported:b.issues.filter(i=>!a.issues.includes(i)),noLongerReported:a.issues.filter(i=>!b.issues.includes(i))};
}
export function sample(){
 const make=(later)=>({sample:true,tool:'audit_links_and_schema',url:'https://example.com/',finalUrl:'https://example.com/',
  checkedAt:later?'2026-02-05T10:00:00Z':'2026-02-04T10:00:00Z',
  links:{found:3,checked:3,results:['pricing','docs','contact'].map((key,i)=>{
   const status=(later?[200,429,200]:[404,200,200])[i];
   return {url:'https://example.com/'+key,status,verdict:status===200?'reachable':status===404?'broken':'unverified'};
  })},coverage:{skippedLinks:0,htmlTruncated:false},schema:{issues:later?[]:[{severity:'error',field:'json-ld[0]',issue:'Invalid JSON'}]}});
 return [make(false),make(true)];
}
if(typeof process!=='undefined'&&process.versions?.node){
 const {pathToFileURL}=await import('node:url');
 if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {readFileSync,statSync}=await import('node:fs');
  // CI logs get a new object made only from verdicts and aggregate counts.
  // Never copy a report, a finding or a row into this output.
  function summary(result){
   const f=result.fragments,latest=f.after??f;
   const out={
    decision:result.decision,sample:result.sample===true,
    checked:result.checked,skipped:result.skipped,truncated:result.truncated,budgetLimited:result.budgetLimited===true,
    missing:result.missing,uncertain:result.uncertain,markupIssues:(result.currentFindings??result.findings).length,
    fragmentsIncluded:f.includedInDecision,fragmentStatus:latest.status,fragmentsNeedReview:f.needsReview,
   };
   if(latest.status==='checked'||latest.status==='partial'){
    out.fragmentsChecked=latest.checked;
    out.fragmentsToReview=latest.review;
   }
   if(result.currentFindings){
    out.restored=result.restored;
    out.destinationChanges=result.destinationChanges;
   }
   return out;
  }
  const args=process.argv.slice(2);
  try{
   const flags=new Set(),files=[];
   for(const arg of args){
    if(!arg.startsWith('-')){files.push(arg);continue}
    // Never treat a misspelled privacy flag as a file, even if it exists.
    // A file named like an option needs an explicit path such as ./--name.
    if(!['--review','--include-fragments','--summary'].includes(arg)||flags.has(arg)||
       (arg==='--review'&&files.length))throw Error('Invalid arguments.');
    flags.add(arg);
   }
   const single=flags.has('--review');
   if(files.length!==(single?1:2))throw Error('Invalid arguments.');
   const options={includeFragments:flags.has('--include-fragments')};
   const read=path=>{
    const info=statSync(path);
    if(!info.isFile()||info.size>4*1024*1024)throw Error('Expected a file up to 4 MiB.');
    return JSON.parse(readFileSync(path,'utf8'));
   };
   const result=single?reviewOne(read(files[0]),options):compare(read(files[0]),read(files[1]),options);
   console.log(flags.has('--summary')?JSON.stringify(summary(result)):JSON.stringify(result,null,2));
   process.exitCode={PASS:0,FAIL:1,REVIEW:2}[result.decision];
  }catch{
   console.error(args.includes('--summary')?'Invalid input. Check the arguments and saved reports.':
    'Invalid input. Use node link-diff.mjs --review report.json or node link-diff.mjs before.json after.json. Add --include-fragments to include same-page checks in the decision. Use --summary for counts only. Supply original reports or successful MCP results with structuredContent for one page in chronological order. Keep sample and live files separate.');
   process.exitCode=3;
  }
 }
}

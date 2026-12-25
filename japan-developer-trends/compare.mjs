import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export function summarize(rows,source) {
  if (!['qiita','zenn'].includes(source)||!Array.isArray(rows)) throw Error('Expected a Qiita or Zenn JSON array');
  const seen=new Set(),labels=new Map(),likes=[];
  let invalid=0,duplicates=0,labeled=0;
  for (const row of rows) {
    let url;
    try { url=new URL(row?.url); } catch { invalid++; continue; }
    if(url.protocol!=='https:'||url.hostname!==(source==='qiita'?'qiita.com':'zenn.dev')||!url.pathname.includes(source==='qiita'?'/items/':'/articles/')){invalid++;continue;}
    const id=url.pathname.replace(/\/$/,'');
    if(seen.has(id)){ duplicates++;continue; }
    seen.add(id);
    const count=source==='qiita'?row.likesCount:row.likedCount;
    if(Number.isSafeInteger(count)&&count>=0)likes.push(count);
    const values=source==='qiita'?row.tags:row.topicNames;
    if(!Array.isArray(values))continue;
    const tags=new Set(values.filter(t=>typeof t==='string').map(t=>t.normalize('NFKC').trim().toLowerCase()).filter(Boolean));
    if(tags.size)labeled++;
    for(const tag of tags)labels.set(tag,(labels.get(tag)||0)+1);
  }
  likes.sort((a,b)=>a-b);
  const mid=Math.floor(likes.length/2);
  return {source,articles:seen.size,duplicates,invalid,withLikes:likes.length,
    medianLikes:!likes.length?null:likes.length%2?likes[mid]:(likes[mid-1]+likes[mid])/2,
    withLabels:labeled,labels:[...labels].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv.length!==4)throw Error('Usage: node compare.mjs qiita.json zenn.json');
  const summaries=['qiita','zenn'].map((source,i)=>summarize(JSON.parse(readFileSync(process.argv[i+2],'utf8').replace(/^\uFEFF/,'')),source));
  const right=new Set(summaries[1].labels.map(([k])=>k));
  const sharedLabels=summaries[0].labels.map(([k])=>k).filter(k=>right.has(k));
  console.log(JSON.stringify({summaries,sharedLabels},null,2));
}

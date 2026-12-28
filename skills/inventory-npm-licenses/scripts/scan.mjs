import {inventory,toCSV,batch,auditPlan} from './inventory.mjs';
import {readFileSync,statSync} from 'node:fs';

const [file,...args]=process.argv.slice(2);
try{
 if(!file||file.startsWith('--')||args.some(a=>!['--prod','--csv','--plan'].includes(a)&&!a.startsWith('--pick=')))
   throw Error('Usage: node scan.mjs package-lock.json [--prod] [--csv | [--plan] --pick=name@version ...]');
 const picks=new Set(args.filter(a=>a.startsWith('--pick=')).map(a=>a.slice(7)));
 const plan=args.includes('--plan');
 if(plan&&!picks.size)throw Error('Use --plan with at least one explicit --pick=name@version.');
 if(picks.size&&args.includes('--csv'))throw Error('Choose either CSV or JSON.');
 const stat=statSync(file);
 if(!stat.isFile()||stat.size>10000000)throw Error('Expected a lockfile up to 10 MB.');
 const {rows,skipped}=inventory(JSON.parse(readFileSync(file,'utf8')),args.includes('--prod'));
 if(picks.size){
   const selected=rows.filter(r=>picks.has(r.name+'@'+r.version));
   if(selected.length!==picks.size)throw Error('Selection missing from inventory. Check exact names and versions.');
   console.log(JSON.stringify(plan?auditPlan(selected):batch(selected),null,2));
 }else if(args.includes('--csv')){
   process.stdout.write(toCSV(rows));
   console.error(rows.length+' versions, '+skipped+' skipped');
 }else console.log(JSON.stringify({skipped,rows},null,2));
}catch(e){
 console.error(e instanceof SyntaxError?'Invalid lockfile JSON':e.code?'Cannot read lockfile.':e.message);
 process.exitCode=1;
}

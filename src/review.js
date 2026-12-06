import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import semver from 'semver';
export const states={clean:'completed with no findings',found:'completed with findings',unknown:'not checked'};
export function command(bin,args,cwd){const r=spawnSync(bin,args,{cwd,encoding:'utf8',timeout:120000,maxBuffer:16*1024*1024}); if(r.error||r.status!==0)throw Error('Command unavailable or failed'); return r.stdout.trim();}
export async function advisory(id){if(!/^GHSA-[23456789cfghjmpqrvwx]{4}-[23456789cfghjmpqrvwx]{4}-[23456789cfghjmpqrvwx]{4}$/.test(id))throw Error('Invalid advisory');const r=await fetch(`https://api.github.com/advisories/${id}`,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Advisory unavailable');return r.json();}
export function verify(alert,lock,a,repo){
 const name=alert.dependency?.package?.name;const id=alert.security_advisory?.ghsa_id;
 if(a.ghsa_id!==id||a.withdrawn_at)throw Error('Unverified advisory');
 const v=a.vulnerabilities.find(x=>x.package.ecosystem==='npm'&&x.package.name===name);
 if(!v||!semver.validRange(v.vulnerable_version_range))throw Error('Unsupported advisory');
 const entries=Object.entries(lock.packages||{}).filter(([p])=>p.endsWith('node_modules/'+name));
 if(!entries.length)throw Error('Package absent from selected lockfile');
 return entries.map(([p,x])=>{
 if(!semver.valid(x.version))throw Error('Unsupported version');
 let installed='not installed; lockfile only';
 if(repo&&fs.existsSync(path.join(repo,p,'package.json'))){const actual=JSON.parse(fs.readFileSync(path.join(repo,p,'package.json'))).version;installed=actual===x.version?'matches lockfile':'DIFFERS from lockfile';if(actual!==x.version)throw Error('Installed version differs from lockfile');}
 return {package:name,version:x.version,advisory:id,url:`https://github.com/advisories/${id}`,range:v.vulnerable_version_range,patched:v.first_patched_version||null,severity:['critical','high','moderate','low'].includes(a.severity)?a.severity:'unknown',status:semver.satisfies(x.version,v.vulnerable_version_range)?states.found:states.clean,installed};
 });
}
export function secrets(repo,bin='gitleaks'){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'prosite-scan-'));fs.chmodSync(tmp,0o700);
 try{
 const scans=['git','dir'].map(mode=>{const out=path.join(tmp,mode+'.json');const r=spawnSync(bin,[mode,repo,'--redact=100','--no-banner','--exit-code','10','--report-format','json','--report-path',out],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024,env:{...process.env,GITLEAKS_CONFIG:'',GITLEAKS_CONFIG_TOML:''}});if(r.error||![0,10].includes(r.status)||!fs.existsSync(out))throw Error();const rows=JSON.parse(fs.readFileSync(out));if(!Array.isArray(rows)||(r.status===10&&rows.length===0))throw Error();return rows.length;});
 return {status:scans.some(Boolean)?states.found:states.clean,count:scans.reduce((a,b)=>a+b,0),scope:'Git history and working directory; detections may overlap',next:scans.some(Boolean)?'Investigate locally with redaction; revoke and rotate confirmed credentials. Secret values, paths and snippets are omitted.':'No secrets detected within scanner coverage.'};
 }catch{return {status:states.unknown,next:'Install Gitleaks 8.30.1+ and rerun. Scan failure is not a clean result.'};}finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
// gh 2.46+ supports --paginate and --jq; avoid newer --slurp dependency.
export function readGitHubAlerts(slug,repo,run=command){
 const output=run('gh',['api','--paginate',`repos/${slug}/dependabot/alerts?state=open&per_page=100`,'--jq','.[] | tojson'],repo);
 return output.trim()?output.trim().split(/\r?\n/).map(line=>JSON.parse(line)):[];
}
export async function collect({repo,slug,alertsFile,fetchAdvisory=advisory,scanner='gitleaks'}){
 const commit=command('git',['rev-parse','HEAD'],repo);const dirty=Boolean(command('git',['status','--porcelain'],repo));
 const result={schemaVersion:2,repository:slug,commit,workingTree:dirty?'modified; lockfile may differ from commit':'clean',reviewedAt:new Date().toISOString(),checks:{},findings:[]};
 try{
 let alerts=alertsFile?JSON.parse(fs.readFileSync(alertsFile)):readGitHubAlerts(slug,repo);
 if(!Array.isArray(alerts))throw Error();
 let incomplete=false;
 for(const alert of alerts.filter(x=>!x.state||x.state==='open')){
 try{const manifest=alert.dependency?.manifest_path||'package-lock.json';if(path.isAbsolute(manifest)||manifest.split(/[\\/]/).includes('..')||!manifest.endsWith('package-lock.json'))throw Error();const lockPath=path.resolve(repo,manifest);if(!fs.realpathSync(lockPath).startsWith(fs.realpathSync(repo)+path.sep))throw Error();const lock=JSON.parse(fs.readFileSync(lockPath));if(![2,3].includes(lock.lockfileVersion))throw Error();const a=await fetchAdvisory(alert.security_advisory.ghsa_id);result.findings.push(...verify(alert,lock,a,path.dirname(lockPath)));}catch{incomplete=true;}
 }
 result.checks.dependencies={status:incomplete?states.unknown:result.findings.some(x=>x.status===states.found)?states.found:states.clean,source:alertsFile?'owner export (completeness and freshness owner-attested)':'GitHub open Dependabot alerts',note:incomplete?'Some alerts, lockfiles or advisories could not be verified.':'Selected open alerts checked; not an exhaustive dependency audit.'};
 }catch{result.checks.dependencies={status:states.unknown,note:'Alerts unavailable, invalid export, or insufficient permission. Retry with owner export.'};}
 result.checks.secrets=secrets(repo,scanner);return result;
}
export function approvedFields(r){return r.findings.filter(f=>f.status===states.found).map(({package:p,version,advisory,severity,patched})=>({package:p,version,advisory,severity,patched}));}
export async function reportModel(r,{endpoint=process.env.DEEPSEEK_BASE_URL||'https://api.deepseek.com',model=process.env.DEEPSEEK_MODEL||'deepseek-chat',approved=false}={}){
 const fallback={mode:'template',reason:'DeepSeek disabled, unavailable, or returned unverified content'};
 if(!approved)return fallback;
 try{const u=new URL(endpoint);if(u.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(u.hostname))return fallback;
 const facts=approvedFields(r);const res=await fetch(endpoint.replace(/\/$/,'')+'/chat/completions',{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json',...(process.env.DEEPSEEK_API_KEY?{Authorization:`Bearer ${process.env.DEEPSEEK_API_KEY}`}:{})},body:JSON.stringify({model,temperature:0,response_format:{type:'json_object'},messages:[{role:'system',content:'Return JSON {"findings": [...]} echoing every supplied finding exactly, with one additional action field equal to "schedule-update" or "assess-exposure". No other text, fields, tools or claims. Prefer schedule-update when patched is non-null.'},{role:'user',content:JSON.stringify({findings:facts})}]})});if(!res.ok)throw Error();const obj=JSON.parse((await res.json()).choices[0].message.content);if(!Array.isArray(obj.findings)||obj.findings.length!==facts.length)throw Error();obj.findings.forEach((f,i)=>{if(!['schedule-update','assess-exposure'].includes(f.action)||Object.keys(f).length!==6)throw Error();for(const k of Object.keys(facts[i]))if(f[k]!==facts[i][k])throw Error();});return {mode:'DeepSeek validated structured recommendations',actions:obj.findings.map(f=>f.action)};
 }catch{return fallback;}
}
export function markdown(r){const findings=r.findings.filter(f=>f.status===states.found).sort((a,b)=>['critical','high','moderate','low'].indexOf(a.severity)-['critical','high','moderate','low'].indexOf(b.severity));return `# ProSite Cybersecurity — GitHub Security Review\n\nRepository: ${r.repository} · Commit: ${r.commit}\n\n${r.reviewedAt} · Working tree: ${r.workingTree}\n\nReporting: **${r.reporting.mode}**${r.reporting.reason?' — '+r.reporting.reason:''}\n\n$249 scope: one JavaScript/TypeScript repository, prioritized report, one applicable routine dependency fix for developer approval, and a recheck after merge.\n\n## Checks\n${Object.entries(r.checks).map(([k,v])=>`- ${k}: **${v.status}**. ${v.note||v.next||''}`).join('\n')}\n\n## What matters first\n${findings.length?findings.slice(0,5).map(f=>`- **${f.severity}: ${f.package} ${f.version}** — [${f.advisory}](${f.url}). Lockfile version matches affected range ${f.range}; ${f.installed}. ${f.patched?'Update to '+f.patched+' or a newer compatible release, run project tests, and have the maintainer approve.':'Ask the maintainer to assess exposure and mitigation; no patched release is listed.'} Runtime reachability has not been established.`).join('\n'):'No confirmed dependency finding in the supplied evidence. This is not a guarantee of security.'}\n${findings.length>5?'\nAdditional findings are in result.json.':''}\n\n## Next action\n${r.reporting.actions?.length?"Validated model recommendation: "+r.reporting.actions.map(a=>a==="schedule-update"?"schedule the verified update":"assess exposure with the maintainer").join("; ")+". ":""}Resolve every “not checked” before closing the review. ${r.checks.secrets.status===states.found?'Investigate secret detections first; rotate confirmed credentials.':''} Review the prepared diff if available; maintainer merges. Rerun the same review on the merged commit and compare JSON findings.\n\nLimitations: npm lockfile v2/v3 only; owner exports can omit alerts. No penetration test or runtime exploitability assessment. Secret values, snippets, paths and scanner logs are excluded.\n`;}
export function save(r,root){fs.mkdirSync(root,{recursive:true,mode:0o700});const dir=fs.mkdtempSync(path.join(root,'review-'));fs.chmodSync(dir,0o700);fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(r,null,2),{mode:0o600});fs.writeFileSync(path.join(dir,'report.md'),markdown(r),{mode:0o600});return dir;}

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {collect,verify,secrets,states,reportModel,save,command} from './review.js';
const home=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {values:v,positionals}=parseArgs({allowPositionals:true,options:{repo:{type:'string'},github:{type:'string'},alerts:{type:'string'},out:{type:'string'},authorized:{type:'boolean'},'approve-model-fields':{type:'boolean'},'prepare-fix':{type:'string'},'test-command':{type:'string'}}});
try{
 let r;const demo=positionals[0]==='demo';
 if(demo){const a=JSON.parse(fs.readFileSync(path.join(home,'fixtures/advisory.json')));const lock=JSON.parse(fs.readFileSync(path.join(home,'fixtures/historical-lock.json')));r={schemaVersion:2,repository:'fictional/harbor-agency (historical fixture)',commit:command('git',['rev-parse','HEAD'],home),workingTree:'synthetic historical fixture; vulnerable package never installed',reviewedAt:new Date().toISOString(),findings:verify({dependency:{package:{name:'lodash'}},security_advisory:{ghsa_id:a.ghsa_id}},lock,a),checks:{dependencies:{status:states.found,note:'Historical fixture checked against archived published advisory. Current executable dependency is fixed.'},secrets:secrets(home)}};
 }else{if(positionals[0]!=='review'||!v.authorized||!v.repo||!/^[-\w.]+\/[-\w.]+$/.test(v.github||''))throw Error('Use review --repo /path --github owner/repo --authorized [--alerts export.json]');r=await collect({repo:path.resolve(v.repo),slug:v.github,alertsFile:v.alerts});}
 r.reporting=await reportModel(r,{approved:!!v['approve-model-fields']});
 const root=path.resolve(v.out||path.join(os.homedir(),'.prosite-security','results'));if(root===home||root.startsWith(home+path.sep))throw Error('Results must stay outside public release checkout');if(!demo&&(root===path.resolve(v.repo)||root.startsWith(path.resolve(v.repo)+path.sep)))throw Error('Results must be outside client repository');
 const dir=save(r,root);
 if(v['prepare-fix']){
 if(demo||!v['test-command'])throw Error('Fix requires client mode and --test-command');
 const match=/^(@?[^@]+)@([\d.]+)$/.exec(v['prepare-fix']);if(!match)throw Error('Use package@exact-version');
 const [,pkg,target]=match;const finding=r.findings.find(f=>f.package===pkg&&f.status===states.found&&f.patched);const semver=(await import('semver')).default;
 if(!finding||!semver.valid(target)||semver.satisfies(target,finding.range)||semver.major(target)!==semver.major(finding.version))throw Error('Fix must address a confirmed advisory without a major upgrade');
 if(r.workingTree!=='clean')throw Error('Fix requires clean checkout');
 const manifest=JSON.parse(fs.readFileSync(path.join(v.repo,'package.json')));if(!manifest.dependencies?.[pkg]&&!manifest.devDependencies?.[pkg])throw Error('Automatic fix supports root direct dependencies only');
 const worktree=path.join(dir,'fix');const branch='prosite/dependency-'+path.basename(dir);
 command('git',['worktree','add','-b',branch,worktree,r.commit],v.repo);
 let status='not checked';try{command('npm',['install','--ignore-scripts','--save-exact',`${pkg}@${target}`],worktree);command('sh',['-c',v['test-command']],worktree);status='tests passed';}catch{status='tests failed or unavailable; do not merge';}
 fs.writeFileSync(path.join(dir,'fix.diff'),command('git',['diff','--','package.json','package-lock.json'],worktree),{mode:0o600});r.fix={branch,worktree,status,merge:'maintainer only; changes uncommitted for review'};fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(r,null,2),{mode:0o600});fs.appendFileSync(path.join(dir,'report.md'),`\nFix: ${branch} — ${status}. See [diff](fix.diff).\n`);
 }
 console.log(dir);process.exitCode=Object.values(r.checks).some(x=>x.status===states.unknown)||r.fix?.status.startsWith('tests failed')?2:r.findings.some(x=>x.status===states.found)||r.checks.secrets.status===states.found?1:0;
}catch{console.error('Review could not complete. Check arguments, access, checkout and prerequisites. No clean result is implied.');process.exitCode=3;}

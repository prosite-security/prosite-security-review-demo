import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {verify,states,secrets,reportModel,approvedFields,markdown,save,collect,readGitHubAlerts} from '../src/review.js';import {headline} from '../src/agency.js';
const a=JSON.parse(fs.readFileSync(new URL('../fixtures/advisory.json',import.meta.url)));const alert={dependency:{package:{name:'lodash'}},security_advisory:{ghsa_id:a.ghsa_id}};const lock=v=>({packages:{'node_modules/lodash':{version:v}}});
test('agency headline escapes HTML using fixed lodash',()=>assert.equal(headline('<Harbor>'),'Welcome to &lt;Harbor&gt;'));
test('historical affected version confirmed and fixed version clear for advisory',()=>{assert.equal(verify(alert,lock('4.17.20'),a)[0].status,states.found);assert.equal(verify(alert,lock('4.18.1'),a)[0].status,states.clean)});
test('unverified advisory rejected',()=>assert.throws(()=>verify(alert,lock('4.17.20'),{...a,ghsa_id:'wrong'})));
test('missing scanner never clean',()=>assert.equal(secrets('.', '/nonexistent/scanner').status,states.unknown));
test('model unavailable uses template',async()=>assert.equal((await reportModel({findings:[]},{approved:true,endpoint:'http://127.0.0.1:1'})).mode,'template'));
test('reports and hosted payload omit secret values, logs and identifiers from findings',()=>{const sentinel='SYNTHETIC_SECRET_MUST_NOT_LEAK';const r={repository:'fictional/agency',commit:'a'.repeat(40),findings:verify(alert,lock('4.17.20'),a),checks:{secrets:{status:states.found}},reporting:{mode:'template'}};r.findings[0].Secret=sentinel;r.findings[0].log=sentinel;assert(!JSON.stringify(approvedFields(r)).includes(sentinel));assert(!markdown(r).includes(sentinel));});
test('empty owner export is checked; invalid export is unknown',async()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'ps-test-'));const file=path.join(d,'alerts.json');fs.writeFileSync(file,'[]');const r=await collect({repo:process.cwd(),slug:'fictional/demo',alertsFile:file,scanner:'/missing'});assert.equal(r.checks.dependencies.status,states.clean);fs.writeFileSync(file,'{}');assert.equal((await collect({repo:process.cwd(),slug:'fictional/demo',alertsFile:file,scanner:'/missing'})).checks.dependencies.status,states.unknown);fs.rmSync(d,{recursive:true});});

test('installed version mismatch is rejected instead of reporting the locked version as verified',()=>{const root=fs.mkdtempSync(path.join(os.tmpdir(),'ps-installed-'));try{fs.mkdirSync(path.join(root,'node_modules/lodash'),{recursive:true});fs.writeFileSync(path.join(root,'node_modules/lodash/package.json'),JSON.stringify({version:'4.18.1'}));assert.throws(()=>verify(alert,lock('4.17.20'),a,root),/differs/);}finally{fs.rmSync(root,{recursive:true,force:true});}});
test('repeat reports are separate private directories with correct client identities',()=>{const root=fs.mkdtempSync(path.join(os.tmpdir(),'ps-private-'));try{const result=repository=>({repository,commit:'a'.repeat(40),findings:[],checks:{secrets:{status:states.clean}},reporting:{mode:'template'}});const one=save(result('fictional/one'),root);const two=save(result('fictional/two'),root);assert.notEqual(one,two);assert.equal(JSON.parse(fs.readFileSync(path.join(one,'result.json'))).repository,'fictional/one');assert.equal(JSON.parse(fs.readFileSync(path.join(two,'result.json'))).repository,'fictional/two');if(process.platform!=='win32'){assert.equal(fs.statSync(one).mode&0o777,0o700);assert.equal(fs.statSync(path.join(one,'result.json')).mode&0o777,0o600);}}finally{fs.rmSync(root,{recursive:true,force:true});}});

test('GitHub pagination works without --slurp on older CLI and fails closed',()=>{
 const run=(bin,args)=>{assert.equal(bin,'gh');assert(args.includes('--paginate'));assert(!args.includes('--slurp'));return '{"number":1}\n{"number":2}\n';};
 assert.deepEqual(readGitHubAlerts('owner/repo','.',run),[{number:1},{number:2}]);
 assert.deepEqual(readGitHubAlerts('owner/repo','.',()=>''),[]);
 assert.throws(()=>readGitHubAlerts('owner/repo','.',()=>'{broken'));
 assert.throws(()=>readGitHubAlerts('owner/repo','.',()=>{throw Error('403');}));
});

test('owner export CLI does not produce a clean empty export when gh fails',async()=>{
 const {spawnSync}=await import('node:child_process');const root=fs.mkdtempSync(path.join(os.tmpdir(),'ps-export-'));
 try{fs.writeFileSync(path.join(root,'gh'),'#!/bin/sh\nexit 1\n',{mode:0o700});const out=path.join(root,'alerts.json');const r=spawnSync(process.execPath,['scripts/export-alerts.mjs','owner/repo',out],{env:{...process.env,PATH:root+path.delimiter+process.env.PATH}});assert.equal(r.status,2);assert(!fs.existsSync(out));}finally{fs.rmSync(root,{recursive:true,force:true});}
});

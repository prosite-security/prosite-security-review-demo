import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';
const script=fs.readFileSync(new URL('../scripts/github-project.sh',import.meta.url));
function fixture(){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'prosite-org-test-'));
 fs.mkdirSync(path.join(root,'scripts'));fs.mkdirSync(path.join(root,'bin'));
 fs.writeFileSync(path.join(root,'scripts/github-project.sh'),script);
 execFileSync('git',['init','-q',root]);
 fs.writeFileSync(path.join(root,'bin/gh'),`#!/bin/sh
[ "$GH_CONFIG_DIR" = "$TEST_ROOT/default-gh" ] || exit 9
case "$*" in
 'api user --jq .login') echo "\${FAKE_LOGIN:-treesbeats}";;
 'api user --jq .id') echo 91734988;;
 'api orgs/prosite-security --jq '*) printf 'prosite-security\\t%s\\n' "\${FAKE_TYPE:-Organization}";;
 'api graphql '*) printf '%s\\tprosite-security\\t%s\\n' "\${FAKE_LOGIN:-treesbeats}" "\${FAKE_CREATE:-true}";;
 'repo view '*) test -f "$TEST_ROOT/created";;
 'repo create prosite-security/prosite-security-review-demo --public '*) touch "$TEST_ROOT/created";;
 'api repos/prosite-security/prosite-security-review-demo --jq '*) printf 'prosite-security/prosite-security-review-demo\\tprosite-security\\tOrganization\\tpublic\\ttrue\\n';;
 *) echo 'Unexpected GitHub command' >&2;exit 9;;
esac
`,{mode:0o700});
 return root;
}
function run(root,action='create',owner='prosite-security',extra={}) {return spawnSync('bash',[path.join(root,'scripts/github-project.sh'),action,owner,'treesbeats'],{encoding:'utf8',env:{...process.env,GH_CONFIG_DIR:path.join(root,'default-gh'),TEST_ROOT:root,PATH:path.join(root,'bin')+path.delimiter+process.env.PATH,...extra}});}
test('existing signed-in user can create the allowlisted organization repository',()=>{const root=fixture();try{const r=run(root);assert.equal(r.status,0,r.stderr);assert(fs.existsSync(path.join(root,'created')));assert.match(r.stdout,/signed-in user: treesbeats; organization: prosite-security/);}finally{fs.rmSync(root,{recursive:true,force:true});}});
for(const [name,owner,extra] of [['another destination','treesbeats',{}],['non-organization owner','prosite-security',{FAKE_TYPE:'User'}],['missing creation permission','prosite-security',{FAKE_CREATE:'false'}],['different signed-in user','prosite-security',{FAKE_LOGIN:'someone-else'}]])test(`publishing rejects ${name} before remote writes`,()=>{const root=fixture();try{const r=run(root,'create',owner,extra);assert.equal(r.status,3);assert(!fs.existsSync(path.join(root,'created')));}finally{fs.rmSync(root,{recursive:true,force:true});}});
test('local author uses signed-in user identity and preserves existing remote and global config',()=>{const root=fixture();try{const global=path.join(root,'global-git');fs.writeFileSync(global,'[user]\n\tname = Original\n');execFileSync('git',['-C',root,'remote','add','origin','https://github.com/example/existing.git']);const r=run(root,'configure','prosite-security',{GIT_CONFIG_GLOBAL:global});assert.equal(r.status,0,r.stderr);assert.equal(execFileSync('git',['-C',root,'config','--local','user.email'],{encoding:'utf8'}).trim(),'91734988+treesbeats@users.noreply.github.com');assert.equal(execFileSync('git',['-C',root,'remote','get-url','origin'],{encoding:'utf8'}).trim(),'https://github.com/example/existing.git');assert.equal(fs.readFileSync(global,'utf8'),'[user]\n\tname = Original\n');}finally{fs.rmSync(root,{recursive:true,force:true});}});

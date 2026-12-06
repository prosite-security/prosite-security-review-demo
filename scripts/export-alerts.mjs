import fs from 'node:fs';
import path from 'node:path';
import {readGitHubAlerts} from '../src/review.js';
const [slug,destination]=process.argv.slice(2);
try {
 if(!/^[-\w.]+\/[-\w.]+$/.test(slug||'')||!destination)throw Error();
 const output=path.resolve(destination);
 // Fetch and parse every page before creating a file. Failed access never creates [].
 const alerts=readGitHubAlerts(slug,process.cwd());
 if(alerts.some(a=>!a.dependency?.package?.name||!a.security_advisory?.ghsa_id))throw Error();
 const minimal=alerts.map(a=>({state:a.state,dependency:{package:a.dependency.package,manifest_path:a.dependency.manifest_path},security_advisory:{ghsa_id:a.security_advisory.ghsa_id}}));
 fs.writeFileSync(output,JSON.stringify(minimal,null,2),{flag:'wx',mode:0o600});
 console.log(`Saved ${minimal.length} open alerts to ${output}. Confirm repository ${slug}, export time ${new Date().toISOString()}, and completeness in your authorization reply. Do not send credentials.`);
} catch {
 console.error('Export not saved: check read permission for Dependabot alerts, destination directory, and use a new filename. No empty export was substituted. Usage: node scripts/export-alerts.mjs OWNER/REPO /private/new-alerts.json');
 process.exitCode=2;
}

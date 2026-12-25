// Usage: node test/run.mjs   Runs the page in headless Edge or Chrome with stand-in storage.
import {readFileSync,writeFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const here=f=>fileURLToPath(new URL(f,import.meta.url)),read=f=>readFileSync(here(f),'utf8');
const demo=read('../index.html').replace('<meta charset="utf-8">',m=>m+'<script>'+read('mock.js')+'</script>');
writeFileSync(here('index.html'),demo);
writeFileSync(here('checked.html'),demo.replace('</body>',()=>'<script>'+read('checks.js')+'</script></body>'));
const browser=[process.env['ProgramFiles(x86)']+'/Microsoft/Edge/Application/msedge.exe',process.env.ProgramFiles+'/Microsoft/Edge/Application/msedge.exe',process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe'].find(existsSync);
if(!browser)throw Error('Edge or Chrome is needed to run the tests.');
const profile=mkdtempSync(join(tmpdir(),'chief-test-'));
let html;
try{html=execFileSync(browser,['--headless','--disable-gpu','--no-first-run','--user-data-dir='+profile,'--window-size=1280,900','--virtual-time-budget=15000','--dump-dom',pathToFileURL(here('checked.html')).href],{encoding:'utf8',maxBuffer:1e8,timeout:60000,stdio:['ignore','pipe','ignore']})}
finally{try{rmSync(profile,{recursive:true,force:true,maxRetries:5})}catch{}}
const results=html.match(/<pre id="results"[^>]*>([\s\S]*?)<\/pre>/)?.[1];
if(!results)throw Error('The page never finished its checks.');
const failed=(results.match(/^FAIL/gm)||[]).length;
console.log(results+'\n\n'+(failed?failed+' failed':'All '+results.split('\n').length+' checks passed'));
process.exit(failed?1:0);

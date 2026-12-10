import { assemble } from './assemble.mjs';
import { writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';

const args = process.argv.slice(2);
if (args.some(a => a !== '--test')) throw new Error('Unknown build argument');
const test = args.includes('--test');
const out = test ? 'dist-test' : 'dist';
let html = assemble();
function replaceOnce(from, to) {
  if (html.split(from).length !== 2) throw new Error('Expected one match: ' + from.slice(0, 100));
  html = html.replace(from, () => to);
}
{
  replaceOnce('const HUMANITY_SERVER_ENABLED = false;', 'const HUMANITY_SERVER_ENABLED = true;');
  replaceOnce("connect-src 'none'", "connect-src 'self'");
}
if (!test) {
  replaceOnce('SURVIVAL EXPERIMENT · 動作検証版', 'SURVIVAL EXPERIMENT');
  replaceOnce('const ALLOW_TEST_CPU = true;', 'const ALLOW_TEST_CPU = false;');
  const fixture = html.match(/const fixtureVotes = \[[^\n]*\];/);
  if (!fixture) throw new Error('Fixture records not found');
  replaceOnce(fixture[0], 'const fixtureVotes = [];');
  const start = html.indexOf('  function showSoundTest(){');
  const end = html.indexOf('  function showFeedback(){', start);
  if (start < 0 || end <= start) throw new Error('Debug function boundaries missing');
  html = html.slice(0,start) + '  function showSoundTest(){} function showCatalog(){} function showDebug(){} function startDebug(){}\n' + html.slice(end);
}
const cssStart = html.indexOf('<style>'), cssEnd = html.indexOf('</style>',cssStart);
if(cssStart < 0 || cssEnd < 0) throw new Error('Styles missing');
let css = html.slice(cssStart+7,cssEnd);
css = css.replace(/(font-size\s*:\s*)([^;{}]+)/g, (_, prefix, value) => prefix + value.replace(/(\d+(?:\.\d+)?)px\b/g, 'calc($1px * var(--rb-scale, 1))'));
css += '\n:root{--rb-scale:var(--rb-ui-scale,1);font-size:calc(16px * var(--rb-ui-scale,1))} body{font-size:calc(14px * var(--rb-ui-scale,1))} .speech-box,.scene-scroll,.monitor-op,.humanity-story,.story-stage,.disruption-notice,.status-card p{--rb-scale:var(--rb-message-scale,1);overflow-wrap:anywhere} .speech-box p,.scene-scroll p,.monitor-op p,.humanity-story p,.status-card p{font-size:calc(16px * var(--rb-message-scale,1));overflow-wrap:anywhere} .feedback-modal{max-height:calc(100dvh - 36px);overflow-y:auto} .rb-size-control{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.rb-size-control input{min-width:0;flex:1}\n';
html=html.slice(0,cssStart+7)+css+html.slice(cssEnd);
replaceOnce("  let textSpeed='normal';", "  let textSpeed='normal';\n"+[
"  const rbSizes={message:100,ui:100};",
"  for(const k of Object.keys(rbSizes)){try{const v=Number(localStorage.getItem('rb-size-'+k));if(v>=80&&v<=150&&v%10===0)rbSizes[k]=v;}catch{}}",
"  function applyRbSizes(){for(const k of Object.keys(rbSizes))document.documentElement.style.setProperty('--rb-'+k+'-scale',String(rbSizes[k]/100));}",
"  function bindRbSizes(){for(const k of Object.keys(rbSizes)){const input=document.getElementById('rb-size-'+k);input.value=rbSizes[k];document.getElementById('rb-value-'+k).textContent=rbSizes[k]+'%';input.oninput=()=>{rbSizes[k]=Number(input.value);applyRbSizes();document.getElementById('rb-value-'+k).textContent=rbSizes[k]+'%';try{localStorage.setItem('rb-size-'+k,String(rbSizes[k]));}catch{}};}}",
"  applyRbSizes();"
].join('\n'));
replaceOnce('<label for="layoutSetting">ゲーム画面</label>', '<label class="rb-size-control">メッセージ文字サイズ <input type="range" id="rb-size-message" min="80" max="150" step="10"><output id="rb-value-message"></output></label><label class="rb-size-control">UI文字サイズ <input type="range" id="rb-size-ui" min="80" max="150" step="10"><output id="rb-value-ui"></output></label><label for="layoutSetting">ゲーム画面</label>');
replaceOnce("bindVolume();$('#layoutSetting').onchange", "bindVolume();bindRbSizes();$('#layoutSetting').onchange");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2) throw new Error('Unexpected inline script count');
for(const s of scripts) new Script(s);
const hashes=scripts.map(s=>"'sha256-"+createHash('sha256').update(s.replace(/\r\n?/g,'\n')).digest('base64')+"'");
html=html.replace(/script-src 'sha256-[^']+' 'sha256-[^']+';/,()=> 'script-src '+hashes.join(' ')+';');
if(!hashes.every(h=>html.includes(h)))throw new Error('CSP update failed');

 // Web Analytics is enabled only for the production build.
 if (!test) {
   replaceOnce('script-src '+hashes.join(' ')+';', 'script-src '+hashes.join(' ')+' https://static.cloudflareinsights.com/beacon.min.js;');
   replaceOnce("connect-src 'self';", "connect-src 'self' https://cloudflareinsights.com;");
   replaceOnce('</body>', "<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\": \"f29c1f19e1754ce2b0a2ef38978a438d\"}'></script><!-- End Cloudflare Web Analytics -->\n</body>");
 }

rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
writeFileSync(out+'/index.html',html);cpSync('assets',out+'/assets',{recursive:true});
console.log('Built '+out+'; debug '+(test?'enabled':'disabled')+'; inline JavaScript syntax and CSP hashes checked.');

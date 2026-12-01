// Temporary staging-only integration harness; no fabricated votes.
export const STAGING_CHECK_HTML = `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>赤と青 API接続テスト</title><style>body{background:#111827;color:#e5e7eb;font:16px system-ui;max-width:640px;margin:40px auto;padding:16px}button{padding:12px;margin:6px;background:#273449;color:white;border:1px solid #64748b;border-radius:6px}button:disabled{opacity:.4}pre{white-space:pre-wrap;background:#1f2937;padding:16px}a{color:#93c5fd}</style><h1>全人類ルーム 接続テスト</h1><p>テストDBだけに実際の投票を書き込みます。1匿名セッションにつき同じ部屋で1票。結果は現在の集計です。</p><button id="health">DB接続確認</button><button id="join">匿名参加</button><div><button data-choice="0" disabled>赤</button><button data-choice="1" disabled>青</button><button data-choice="2" disabled>棄権</button><button id="result" disabled>結果更新</button></div><pre id="output" aria-live="polite">DB接続確認から開始してください。</pre><a href="/">ゲームへ戻る</a><script src="/online-check.js"></script></html>`;
export const STAGING_CHECK_JS = `
let roomId=null,busy=false;
const output=document.getElementById('output');
const buttons=[...document.querySelectorAll('button')];
function sync(){for(const b of buttons)b.disabled=busy||((b.hasAttribute('data-choice')||b.id==='result')&&roomId===null);}
async function api(path,body){const r=await fetch('/api/'+path,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(r.status+' '+(d.error||'request_failed'));return d;}
async function run(fn){if(busy)return;busy=true;sync();try{output.textContent=JSON.stringify(await fn(),null,2);}catch(e){output.textContent='エラー: '+e.message;}finally{busy=false;sync();}}
document.getElementById('health').onclick=()=>run(()=>api('health'));
document.getElementById('join').onclick=()=>run(async()=>{await api('session',{});const data=await api('humanity/join',{});roomId=data.roomId;return api('humanity/result?roomId='+roomId);});
for(const b of document.querySelectorAll('[data-choice]'))b.onclick=()=>run(()=>api('humanity/vote',{roomId,choice:Number(b.dataset.choice)}));
document.getElementById('result').onclick=()=>run(()=>api('humanity/result?roomId='+roomId));
sync();
`;

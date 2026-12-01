import {cpuOpinions} from './cpu-opinions.mjs';
import { combineVotes,ensureInitialRooms } from './cpu-backfill.mjs';
import { STAGING_CHECK_HTML, STAGING_CHECK_JS } from './staging-check.mjs';
import { stagingAuth } from './staging-auth.mjs';
import { pickHumanityRoom,humanityResult } from './matching.mjs';
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
class ApiError extends Error { constructor(status,message){super(message);this.status=status;} }
const fail=(s,m)=>{throw new ApiError(s,m);};
const now=()=>Math.floor(Date.now()/1000);
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const token=()=>crypto.randomUUID()+crypto.randomUUID();
const choices=[0,1,2];
const roomId=v=>{if(!Number.isSafeInteger(v)||v<1)fail(400,'invalid_room');return v;};
async function body(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))fail(415,'json_required');
 const reader=req.body?.getReader(); if(!reader)fail(400,'invalid_json');
 let bytes=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>4096){await reader.cancel();fail(413,'body_too_large');}chunks.push(value);}}
 finally{reader.releaseLock();}
 try{const buf=new Uint8Array(bytes);let offset=0;for(const c of chunks){buf.set(c,offset);offset+=c.length;}const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf));if(!v||typeof v!=='object'||Array.isArray(v))throw Error();return v;}catch{fail(400,'invalid_json');}
}
async function rate(db,key,limit,period=60){
 const row=await db.prepare('INSERT INTO rate_limits(key,window,count) VALUES(?,?,1) ON CONFLICT(key,window) DO UPDATE SET count=count+1 WHERE count<? RETURNING count').bind(key,Math.floor(now()/period),limit).first();
 if(!row)fail(429,'rate_limited');
}
async function player(req,db){
 const t=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('__Host-rb_session='))?.slice('__Host-rb_session='.length);
 if(!t||!/^[a-f0-9-]{72}$/.test(t))fail(401,'session_required');
 const p=await db.prepare('SELECT id,blocked FROM players WHERE token_hash=?').bind(await hash(t)).first();
 if(!p||p.blocked)fail(401,'session_required');return p.id;
}
async function membership(db,r,p){
 if(!await db.prepare('SELECT 1 AS ok FROM memberships WHERE room_id=? AND player_id=?').bind(r,p).first())fail(403,'not_member');
}
async function result(db,r,p,attempt){
 // A single SELECT provides a consistent snapshot of human votes and membership.
 const row=await db.prepare("SELECT (SELECT COUNT(*) FROM votes WHERE room_id=? AND choice=0) AS red,(SELECT COUNT(*) FROM votes WHERE room_id=? AND choice=1) AS blue,(SELECT COUNT(*) FROM votes WHERE room_id=? AND choice=2) AS abstain,(SELECT choice FROM votes WHERE room_id=? AND player_id=?) AS choice,(SELECT COUNT(*) FROM memberships WHERE room_id=?) AS humans").bind(r,r,r,r,p,r).first();
 const mixed=combineVotes(r,[row.red,row.blue,row.abstain]);
 const info={roomId:r,participantCount:row.humans+mixed.cpuCount,humanCount:row.humans,cpuCount:mixed.cpuCount,humanVoteCount:mixed.humanVoteCount};
 const marker=await db.prepare('SELECT count FROM rate_limits WHERE key=? AND window=0').bind('attempt:'+p+':'+r).first();
 const completed=Number.isSafeInteger(attempt)&&attempt>0&&marker?.count===-attempt;
 return completed&&row.choice!==null?{...info,choice:row.choice,counts:mixed.counts,humanCounts:mixed.humanCounts,cpuCounts:mixed.cpuCounts,...humanityResult(mixed.counts,row.choice)}:{...info,voteCount:mixed.humanVoteCount+mixed.cpuCount};
}
function profile(b){
 const optional=(v,allowed)=>{if(v==null||v==='')return null;if(!allowed.includes(v))fail(400,'invalid_profile');return v;};
 const portrait=b.portraitId||null;if(portrait!==null&&(typeof portrait!=='string'||!/^(young|middle|old|senior)-[mf]:[0-9]{1,2}$/.test(portrait)))fail(400,'invalid_portrait');
 return [optional(b.age,['幼年','若年','中年','高齢','老年']),optional(b.gender,['男性','女性']),portrait];
}
export async function api(req,env){
 const db=env.DB,url=new URL(req.url),path=url.pathname,method=req.method;
 if(path==='/api/health'&&method==='GET'){
  let database=false;
  if(db){try{database=!!await db.prepare("SELECT id FROM rooms WHERE kind='humanity' LIMIT 1").first();}catch{}}
  return json({enabled:env.ONLINE_ENABLED==='true'&&database&&!!env.RATE_LIMIT_SALT,database,sessionConfigured:!!env.RATE_LIMIT_SALT});
 }
 if(env.ONLINE_ENABLED!=='true'||!db||!env.RATE_LIMIT_SALT)fail(503,'online_disabled');
 if(!['GET','POST'].includes(method))fail(405,'method_not_allowed');
 if(method==='POST'&&req.headers.get('Origin')!==url.origin)fail(403,'origin_required');
 if(path==='/api/session'&&method==='POST'){
  try{return json({playerId:await player(req,db)});}catch(e){if(e.status!==401)throw e;}
  if(!env.RATE_LIMIT_SALT)fail(503,'rate_limit_not_configured');
  const ip=req.headers.get('CF-Connecting-IP');if(!ip)fail(503,'client_address_unavailable');
  await rate(db,'session:'+await hash(env.RATE_LIMIT_SALT+':'+ip),5,3600);
  const id=crypto.randomUUID(),t=token();
  await db.prepare('INSERT INTO players(id,token_hash,created_at) VALUES(?,?,?)').bind(id,await hash(t),now()).run();
  return json({playerId:id},201,{'Set-Cookie':'__Host-rb_session='+t+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=2592000'});
 }
 if(path.startsWith('/api/debug/')&&env.STAGING_AUTH_REQUIRED!=='true')fail(404,'not_found');
 const p=await player(req,db);await rate(db,'request:'+p,90);
 if(path==='/api/humanity/join'&&method==='POST'){
  const b=await body(req),[age,gender,portrait]=profile(b);
  await ensureInitialRooms(db);
  // One active attempt per anonymous player; reload resumes it.
  const prefix='attempt:'+p+':';
  const active=()=>db.prepare("SELECT m.room_id AS roomId,a.count AS attempt FROM memberships m JOIN rate_limits a ON a.key=?||m.room_id AND a.window=0 WHERE m.player_id=? AND a.count>0 LIMIT 1").bind(prefix,p).first();
  const existing=await active();if(existing)return json(existing);
  const rooms=(await db.prepare("SELECT id,vote_count FROM rooms WHERE kind='humanity' ORDER BY id LIMIT 1000").all()).results;
  let r=rooms.every(x=>x.vote_count<1000)?rooms[Math.floor(Math.random()*rooms.length)]?.id:pickHumanityRoom(rooms);
  if(r==null){
   const made=await db.prepare("INSERT INTO rooms(kind,created_at) SELECT 'humanity',? WHERE NOT EXISTS(SELECT 1 FROM rooms WHERE kind='humanity' AND vote_count<1000) RETURNING id").bind(now()).first();
   r=made?.id??(await db.prepare("SELECT id FROM rooms WHERE kind='humanity' AND vote_count<1000 ORDER BY RANDOM() LIMIT 1").first())?.id;
   if(!r)fail(409,'retry_join');
  }
  await db.batch([
   db.prepare("INSERT OR IGNORE INTO memberships(room_id,player_id,joined_at,age,gender,portrait_id) SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM rate_limits WHERE window=0 AND key LIKE ? AND count>0)").bind(r,p,now(),age,gender,portrait,prefix+'%'),
   db.prepare("INSERT INTO rate_limits(key,window,count) SELECT ?,0,1 WHERE NOT EXISTS(SELECT 1 FROM rate_limits WHERE window=0 AND key LIKE ? AND count>0) ON CONFLICT(key,window) DO UPDATE SET count=abs(count)+1 WHERE count<0").bind(prefix+r,prefix+'%')
  ]);
  const joined=await active();if(!joined)fail(409,'retry_join');
  return json(joined,201);
 }
 if(path==='/api/humanity/result'&&method==='GET'){
  const r=roomId(Number(url.searchParams.get('roomId')));await membership(db,r,p);return json(await result(db,r,p,Number(url.searchParams.get('attempt'))));
 }
 if(path==='/api/humanity/vote'&&method==='POST'){
  const b=await body(req),r=roomId(b.roomId);if(!choices.includes(b.choice))fail(400,'invalid_choice');await membership(db,r,p);
  const text=b.text===undefined?'':b.text;
  if(typeof text!=='string'||Array.from(text).length>50||/[\u0000-\u001f\u007f]/u.test(text))fail(400,'invalid_opinion');
  const comment=text.trim();
  const attempt=b.attempt,key='attempt:'+p+':'+r;
  if(!Number.isSafeInteger(attempt)||attempt<1)fail(409,'reload_required');
  const marker=await db.prepare('SELECT count FROM rate_limits WHERE key=? AND window=0').bind(key).first();
  if(marker?.count===-attempt)return json(await result(db,r,p,attempt));
  if(marker?.count!==attempt)fail(409,'attempt_expired');
  const guard='EXISTS(SELECT 1 FROM rate_limits WHERE key=? AND window=0 AND count=?)';
  const statements=[];
  if(comment)statements.push(db.prepare('INSERT INTO opinions(id,room_id,player_id,declaration,body,created_at,hidden) SELECT ?,?,?,NULL,?,?,1 WHERE '+guard).bind(crypto.randomUUID(),r,p,comment,now(),key,attempt));
  statements.push(db.prepare('INSERT INTO votes(room_id,player_id,choice,created_at) SELECT ?,?,?,? WHERE '+guard+' ON CONFLICT(room_id,player_id) DO UPDATE SET choice=excluded.choice,created_at=excluded.created_at').bind(r,p,b.choice,now(),key,attempt));
  statements.push(db.prepare('UPDATE rate_limits SET count=-count WHERE key=? AND window=0 AND count=?').bind(key,attempt));
  await db.batch(statements);
  return json(await result(db,r,p,attempt));
 }
 if(path==='/api/humanity/opinions'&&method==='GET'){
  const r=roomId(Number(url.searchParams.get('roomId')));await membership(db,r,p);
  // Read-only status; the full opinion list is no longer sent to clients.
  const attempt=Number(url.searchParams.get('attempt'));const used=await db.prepare("SELECT count FROM rate_limits WHERE key=? AND window=0").bind('listen:'+r+':'+attempt+':'+p).first();
  return json({remaining:Math.max(0,5-(used?.count||0))});
 }
 if(path==='/api/humanity/listen'&&method==='POST'){
  const b=await body(req),r=roomId(b.roomId);await membership(db,r,p);
  const attempt=b.attempt;if(!Number.isSafeInteger(attempt)||attempt<1)fail(409,'reload_required');
  const key='listen:'+r+':'+attempt+':'+p;
  // Permanent per-membership counter; atomic cap even across tabs or reloads.
  const used=await db.prepare("INSERT INTO rate_limits(key,window,count) SELECT ?,0,1 WHERE EXISTS(SELECT 1 FROM rate_limits WHERE key=? AND window=0 AND count=?) ON CONFLICT(key,window) DO UPDATE SET count=count+1 WHERE count<5 RETURNING count").bind(key,'attempt:'+p+':'+r,attempt).first();
  if(!used)fail(409,'listen_unavailable');
  const rows=(await db.prepare("SELECT o.id,o.declaration,CASE WHEN o.hidden=0 THEN o.body ELSE '' END AS body,m.rowid AS participant,m.age,m.gender,m.portrait_id AS portraitId FROM opinions o JOIN memberships m ON m.room_id=o.room_id AND m.player_id=o.player_id JOIN players p ON p.id=o.player_id WHERE o.room_id=? AND o.player_id<>? AND (o.declaration IS NOT NULL OR (o.hidden=0 AND trim(o.body)<>'')) AND p.blocked=0 AND NOT EXISTS(SELECT 1 FROM opinions newer WHERE newer.room_id=o.room_id AND newer.player_id=o.player_id AND (newer.declaration IS NOT NULL OR (newer.hidden=0 AND trim(newer.body)<>'')) AND (newer.created_at>o.created_at OR (newer.created_at=o.created_at AND newer.id>o.id))) ORDER BY m.rowid LIMIT 1000").bind(r,p).all()).results;
  const snapshot=await db.prepare('SELECT COUNT(*) AS n FROM votes WHERE room_id=?').bind(r).first();
  const cpu=cpuOpinions(r,snapshot.n);
  const seed=await hash(env.RATE_LIMIT_SALT+':listen:'+r+':'+attempt+':'+p);
  // Deterministic rotation within each priority group, avoiding repeats while available.
  const sample=(items,n,offset)=>items.length?Array.from({length:Math.min(n,items.length)},(_,i)=>items[(offset+i)%items.length]):[];
  const amount=1+(parseInt(seed.slice((used.count-1)*2,used.count*2),16)%2);
  let offset=0;for(let i=1;i<used.count;i++)offset+=1+(parseInt(seed.slice((i-1)*2,i*2),16)%2);
  const humans=sample(rows,amount,offset+parseInt(seed.slice(10,18),16));
  const bots=sample(cpu,amount-humans.length,Math.max(0,offset-rows.length)+parseInt(seed.slice(18,26),16));
  return json({opinions:humans,cpu:bots,remaining:5-used.count});
 }
 if(path==='/api/humanity/opinions'&&method==='POST'){
  const b=await body(req),r=roomId(b.roomId);await membership(db,r,p);
  if(!choices.includes(b.choice)||typeof b.text!=='string'||Array.from(b.text).length>50||/[\u0000-\u001f\u007f]/u.test(b.text))fail(400,'invalid_opinion');
  await rate(db,'opinion:'+p,5,60);
  // Existing hidden column is a fail-closed moderation gate; whitespace sentinel for color-only.
  await db.prepare('INSERT INTO opinions(id,room_id,player_id,declaration,body,created_at,hidden) VALUES(?,?,?,?,?,?,1)').bind(crypto.randomUUID(),r,p,b.choice,b.text.trim()||' ',now()).run();
  return json({ok:true},201);
 }
 if(path==='/api/humanity/report'&&method==='POST'){
  const b=await body(req),r=roomId(b.roomId);await membership(db,r,p);
  if(typeof b.id!=='string'||! /^[a-f0-9-]{36}$/.test(b.id)||!['abuse','personal_info','spam','other'].includes(b.reason))fail(400,'invalid_report');
  await rate(db,'report:'+p,10,3600);
  const op=await db.prepare('SELECT id FROM opinions WHERE id=? AND room_id=? AND player_id<>?').bind(b.id,r,p).first();if(!op)fail(404,'not_found');
  await db.prepare('INSERT OR IGNORE INTO reports(opinion_id,player_id,reason,created_at) VALUES(?,?,?,?)').bind(b.id,p,b.reason,now()).run();
  return json({ok:true});
 }
 if(path==='/api/debug/reset-votes'&&method==='POST'&&env.STAGING_AUTH_REQUIRED==='true'){
  const denied=await stagingAuth(req,env);if(denied)return denied;
  await db.batch([db.prepare('UPDATE rooms SET vote_count=vote_count-1 WHERE id IN (SELECT room_id FROM votes WHERE player_id=?)').bind(p),db.prepare('DELETE FROM votes WHERE player_id=?').bind(p),db.prepare("DELETE FROM rate_limits WHERE window=0 AND (key LIKE ? OR key LIKE ?)").bind('listen:%:'+p,'attempt:'+p+':%')]);
  return json({ok:true});
 }
 fail(404,'not_found');
}
export default {async fetch(req,env){
 if(env.STAGING_AUTH_REQUIRED==='true'){
  const denied=await stagingAuth(req,env);if(denied)return denied;
 }
 const path=new URL(req.url).pathname;
 if(path==='/online-check'&&env.STAGING_AUTH_REQUIRED==='true')return new Response(STAGING_CHECK_HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}});
 if(path==='/online-check.js'&&env.STAGING_AUTH_REQUIRED==='true')return new Response(STAGING_CHECK_JS,{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 if(!path.startsWith('/api/')){
  const asset=await env.ASSETS.fetch(req);
  if(env.STAGING_AUTH_REQUIRED!=='true')return asset;
  const response=new Response(asset.body,asset);response.headers.set('Cache-Control','private, no-store');response.headers.set('X-Robots-Tag','noindex, nofollow');return response;
 }
 try{return await api(req,env);}catch(e){if(e instanceof ApiError)return json({error:e.message},e.status);return json({error:'internal_error'},500);}
}};

import { STAGING_CHECK_HTML, STAGING_CHECK_JS } from './staging-check.mjs';
import { stagingAuth } from './staging-auth.mjs';
import { json, ApiError } from './http/response.mjs';
import { api } from './controllers/api.mjs';
export { api };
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

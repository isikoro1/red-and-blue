// Staging only. Fail closed if either secret is absent or weak.
const encoder = new TextEncoder();
async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}
async function equal(a,b) {
  const [x,y]=await Promise.all([digest(a),digest(b)]);
  let diff=0; for(let i=0;i<x.length;i++) diff |= x[i]^y[i];
  return diff===0;
}
export async function stagingAuth(request,env) {
  const user=env.STAGING_USERNAME, password=env.STAGING_PASSWORD;
  const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'};
  if(typeof user!=='string'||!user||user.includes(':')||typeof password!=='string'||password.length<24)
    return new Response('Staging unavailable',{status:503,headers});
  const auth=request.headers.get('Authorization')||'';
  let candidate='';
  if(/^Basic [A-Za-z0-9+/=]{1,1024}$/i.test(auth)){
    try{candidate=atob(auth.slice(6));}catch{}
  }
  if(!await equal(candidate,user+':'+password))
    return new Response('Authentication required',{status:401,headers:{...headers,'WWW-Authenticate':'Basic realm="Red and Blue Staging", charset="UTF-8"'}});
  return null;
}

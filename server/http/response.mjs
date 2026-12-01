export const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
export class ApiError extends Error { constructor(status,message){super(message);this.status=status;} }
export const fail=(s,m)=>{throw new ApiError(s,m);};

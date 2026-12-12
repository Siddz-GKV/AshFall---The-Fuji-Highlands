const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
export default {
 async fetch(request) {
  const headers = new Headers({
   'Content-Security-Policy':policy,
   'X-Content-Type-Options':'nosniff',
   'X-Frame-Options':'DENY',
   'Referrer-Policy':'no-referrer',
   'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
   'Strict-Transport-Security':'max-age=31536000',
   'Cache-Control':'public, max-age=0, must-revalidate'
  });
  const url=new URL(request.url);
  if(url.protocol==='http:'){url.protocol='https:';headers.set('Location',url.href);return new Response(null,{status:308,headers})}
  if(!['GET','HEAD'].includes(request.method)){headers.set('Allow','GET, HEAD');return new Response(null,{status:405,headers})}
  const path=url.pathname==='/'?'/index.html':url.pathname;
  const asset=Object.hasOwn(assets,path)?assets[path]:null;
  if(!asset){headers.set('Content-Type','text/plain; charset=utf-8');return new Response(request.method==='HEAD'?null:'Not found',{status:404,headers})}
  headers.set('Content-Type',asset[0]);
  const body=request.method==='HEAD'?null:Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0));
  return new Response(body,{headers});
 }
};

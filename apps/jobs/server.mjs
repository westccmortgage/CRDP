import http from 'node:http';
import {readFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createAPI} from './lib/api.mjs';
import {getConfig} from './lib/config.mjs';
const c=getConfig(), app=createAPI(c,r=>r.headers.get('x-local-client')||'localhost');
if(!c.preview)throw Error('Local server only accepts explicit CRDP_JOBS_MODE=local-preview');
const root=fileURLToPath(new URL('./public/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
const headers={'content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",'x-content-type-options':'nosniff','referrer-policy':'no-referrer','permissions-policy':'camera=(),microphone=(),geolocation=()','x-robots-tag':'noindex, nofollow'};
const server=http.createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,c.origin);
 if(u.pathname.startsWith('/api/')){
  const chunks=[];let bytes=0;for await(const part of req){bytes+=part.length;if(bytes>20000){res.writeHead(413);res.end();return}chunks.push(part)}
  const h=new Headers(req.headers);h.set('x-local-client',req.socket.remoteAddress??'local');
  const r=await app.handle(new Request(u,{method:req.method,headers:h,...(req.method==='GET'||req.method==='HEAD'?{}:{body:Buffer.concat(chunks)})}));
  res.writeHead(r.status,{...headers,...Object.fromEntries(r.headers)});res.end(Buffer.from(await r.arrayBuffer()));return;
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,headers);res.end();return}
 const pathname=u.pathname==='/'?'/index.html':u.pathname, name=path.resolve(root,'.'+pathname);
 if(!name.startsWith(root)||!types[path.extname(name)])throw Error('not found');
 const buf=readFileSync(name);res.writeHead(200,{...headers,'content-type':types[path.extname(name)]});res.end(req.method==='HEAD'?undefined:buf);
 }catch{res.writeHead(404,headers);res.end('Not found')}
});
server.listen(Number(new URL(c.origin).port)||8791,'127.0.0.1',()=>console.log('CRDP Jobs local preview: '+c.origin));

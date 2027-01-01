// Website mit Datenbank auf dem eigenen Computer: POSTGRES_URL=… npm start, dann http://localhost:3000
import http from 'node:http'; import {readFile} from 'node:fs/promises'; import {extname,join,normalize} from 'node:path';
import api from '../api/index.mjs';
const wurzel=new URL('..',import.meta.url).pathname, kopf=Object.fromEntries(JSON.parse(await readFile(join(wurzel,'vercel.json'))).headers[0].headers.filter(h=>h.key!='Strict-Transport-Security').map(h=>[h.key,h.value]));
const ART={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.pdf':'application/pdf'};
export const server=http.createServer(async(q,a)=>{
 const u=new URL(q.url,'http://'+q.headers.host);
 if(u.pathname.startsWith('/api/')){
  const t=[]; for await(const x of q) t.push(x);
  const r=await api.fetch(new Request(u,{method:q.method,headers:q.headers,...(t.length&&{body:Buffer.concat(t)})}));
  a.writeHead(r.status,{...kopf,...Object.fromEntries(r.headers)}); return a.end(Buffer.from(await r.arrayBuffer()));
 }
 const p=normalize(decodeURIComponent(u.pathname)).replace(/^(\.\.[\/\\])+/,''), d=join(wurzel,p=='/'?'index.html':p);
 if(!ART[extname(d)]) { a.writeHead(404); return a.end(); }
 readFile(d).then(b=>{a.writeHead(200,{...kopf,'content-type':ART[extname(d)]});a.end(b);},()=>{a.writeHead(404);a.end();});
});
if(process.argv[1]==new URL(import.meta.url).pathname) server.listen(process.env.PORT||3000,()=>console.log('http://localhost:'+server.address().port));

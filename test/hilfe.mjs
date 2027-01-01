// Gemeinsames für die Tests: eine eigene, frische Datenbank pro Datei und nachgebaute Dienste (E-Mail, Stripe). Es wird nie etwas verschickt.
import http from 'node:http'; import {createRequire} from 'node:module'; import assert from 'node:assert/strict';
const req=createRequire(import.meta.url);
export const R=req('../gemeinsam'), db=req('../server/db'), dienste=req('../server/dienste'), api=req('../server/app');
export const post=[], pruefungen={}, geloescht=[], stripe={wer:null};
export const geb=(a,tage=-30)=>{const d=new Date();d.setFullYear(d.getFullYear()-a);d.setDate(d.getDate()+tage);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const bestaetigt=(vorname,nachname,g)=>{const [year,month,day]=g.split('-').map(Number);return {status:'verified',verified_outputs:{first_name:vorname,last_name:nachname,dob:{year,month,day}}};};
export const codeFuer=m=>post.findLast(x=>(x.to[0]==m||x.html.includes(`an ${m} gegangen`))&&/Code/.test(x.subject)).subject.match(/\d{6}/)[0];
export const linkFuer=m=>post.findLast(x=>(x.to[0]==m||x.html.includes(`an ${m} gegangen`))&&/#eltern-/.test(x.text)).text.match(/#eltern-([\w-]+)/)[1];

const ALLES=['RESEND_API_KEY','MAIL_VON','STRIPE_KEY','TEAM_EMAILS'];
export const zu=()=>{ for(const k of ALLES) delete process.env[k]; Object.assign(R.BETREIBER,{name:'',adresse:'',mail:''}); };
export const testbetrieb=(mail=true)=>{ zu(); process.env.TEAM_EMAILS='chef@tactico.test, team@tactico.test'; if(mail) process.env.RESEND_API_KEY='re_x'; };
export const echt=()=>{ Object.assign(process.env,{RESEND_API_KEY:'re_x',MAIL_VON:'Tactico <info@tactico.test>',STRIPE_KEY:'rk_live_x',TEAM_EMAILS:'team@tactico.test'}); Object.assign(R.BETREIBER,{name:'Test',adresse:'Testweg 1',mail:'info@tactico.test'}); };

let nr=0, aussen;
export async function auf(name){
 assert.ok(process.env.TEST_DB,'TEST_DB fehlt, zum Beispiel: TEST_DB=postgres://postgres@localhost/postgres npm test');
 const pg=req('pg'), u=new URL(process.env.TEST_DB), c=new pg.Client({connectionString:u.href}); await c.connect();
 await c.query(`drop database if exists ${name} with (force)`); await c.query(`create database ${name}`); await c.end(); u.pathname='/'+name;
 aussen=http.createServer(async(q,a)=>{
  let t=''; for await(const x of q) t+=x; const aus=(s,d)=>{a.writeHead(s,{'content-type':'application/json'});a.end(JSON.stringify(d));};
  if(q.url=='/emails'){ post.push(JSON.parse(t)); return aus(200,{id:'x'}); }
  if(q.url.startsWith('/zeigen/')){ const p=pruefungen[q.url.split('/')[2]]; Object.assign(p,stripe.wer); a.writeHead(302,{location:p.zurueck}); return a.end(); } // die Seite von Stripe
  const [,id,was]=q.url.match(/verification_sessions(?:\/([^?\/]+))?(?:\/(\w+))?/);
  if(!id){ const f=new URLSearchParams(t); assert.equal(f.get('options[document][require_matching_selfie]'),'true'); const n='vs_'+(++nr); pruefungen[n]={id:n,status:'requires_input',url:basis+'/zeigen/'+n,created:Date.now()/1000,zurueck:f.get('return_url')}; return aus(200,pruefungen[n]); }
  if(was=='redact'){ geloescht.push(id); return aus(200,{}); }
  aus(200,pruefungen[id]);
 }); await new Promise(r=>aussen.listen(0,r)); const basis='http://localhost:'+aussen.address().port;
 Object.assign(process.env,{POSTGRES_URL:u.href,MAIL_BASIS:basis,STRIPE_BASIS:basis}); zu();
}
export async function ab(){ await db.ende(); aussen.close(); aussen.closeAllConnections(); }

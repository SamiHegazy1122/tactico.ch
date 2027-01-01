// Ein Browser für die Tests. Braucht einmalig: npm install --no-save playwright && npx playwright install chromium
// Ohne Playwright werden die Browser-Tests übersprungen.
import assert from 'node:assert/strict'; import {createRequire} from 'node:module'; import {codeFuer,auf,ab} from './hilfe.mjs';
let pw=null; try{ pw=createRequire(import.meta.url)('playwright'); }catch(e){}
export const skip=pw?false:'Playwright ist nicht installiert', HANDY=390, LAPTOP=1280; export let U; let b, server, bild;

export async function start(datenbank){
 if(skip) return; await auf(datenbank);
 server=(await import('../werkzeug/server.mjs')).server; await new Promise(r=>server.listen(0,r)); U=`http://localhost:${server.address().port}/`;
 b=await pw.chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
 const p=await b.newPage({viewport:{width:600,height:700}}); await p.setContent('<body style="margin:0;background:#8aa"><div style="margin:120px auto;width:260px;height:340px;border-radius:50%;background:#db9">'); bild={name:'ich.png',mimeType:'image/png',buffer:await p.screenshot()}; await p.close();
}
export async function ende(){ if(skip) return; await b.close(); server.close(); server.closeAllConnections(); await ab(); }

export async function neu(breite=HANDY,{vorschau=false,bewegt=false}={}){ // ein eigener Browser, als wäre es eine andere Person
 const c=await b.newContext({viewport:{width:breite,height:breite<700?844:800},hasTouch:breite<700,reducedMotion:bewegt?'no-preference':'reduce',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true}), p=await c.newPage(), fehler=[]; p.setDefaultTimeout(6000);
 if(vorschau) await p.addInitScript(()=>{window.claude={};});
 p.on('pageerror',e=>fehler.push(e.message)); p.on('console',m=>m.type()=='error'&&!/status of [45]/.test(m.text())&&fehler.push(m.text())); p.on('requestfailed',r=>!/ERR_ABORTED/.test(r.failure()?.errorText)&&fehler.push('fehlt: '+r.url()));
 const h={p,zu:async()=>{ await c.close(); assert.deepEqual(fehler,[],'Fehler im Browser'); },text:()=>p.textContent('#app'),geh:async s=>{ await p.goto(U+'#'+s); await p.waitForFunction(()=>!/Lädt …/.test(document.querySelector('#app').textContent)); },
  sieht:async r=>{ await p.waitForFunction(([q,f])=>new RegExp(q,f).test(document.querySelector('#app').textContent),[r.source,r.flags]).catch(async()=>{throw new Error(`«${r.source}» steht nicht auf ${p.url().split('#')[1]}: ${(await h.text()).slice(0,400)}`);}); },
  passt:async()=>{ const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth); assert.ok(o<=0,`${p.url()} ist ${o} Pixel zu breit bei ${breite}`); },
  login:async m=>{ if(await p.locator('#l-mail').count()){ await p.fill('#l-mail',m); await p.click('#lg button'); } await p.waitForSelector('#l-code'); const v=p.locator('#lg .vs b').nth(1); await p.fill('#l-code',await v.count()?(await v.textContent()).trim():codeFuer(m)); await p.click('#lg button:not([type=button])'); await p.waitForSelector('#l-code',{state:'detached'}); },
  profil:async(x,kind)=>{ await h.geh(kind?'kind':'registrieren'); await p.fill('#r-vor',x.v); await p.fill('#r-nach',x.n); await p.fill('#r-geb',x.g); await p.selectOption('#r-ver',{label:x.c}); await p.selectOption('#r-liga',x.l||'3. Liga'); await p.fill('#r-nr',x.p); if(x.e) await p.fill('#r-eltern',x.e); await p.check('#r-stimmt'); await p.check(kind?'#r-sorge':'#r-oeffentlich'); await h.passt(); await p.click('#reg button.navy'); if(!kind){ await p.setInputFiles('#r-foto',bild); await p.waitForSelector('.ablage img'); await p.click('#reg button.navy'); } },
  ausweis:async(wie='ok')=>{ await p.check('#a-ja'); await p.click('[data-a=ausweis]'); if(wie) await p.click(`[data-id=${wie}]`); },
  freigeben:async name=>{ const k=p.locator('.pruef',{hasText:name}), l=k.locator('input[type=checkbox]'); for(let i=0;i<await l.count();i++) await l.nth(i).check(); await k.locator('button.navy').click(); await p.locator('.pruef',{hasText:name}).getByText('✓ Freigegeben').waitFor(); }};
 return h;
}

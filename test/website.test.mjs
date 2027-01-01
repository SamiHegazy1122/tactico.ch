// Klickt die ganze Website durch, am Handy und am Laptop: jede Seite, jeder Knopf, jeder Filter, jedes PDF
import {describe,test,before,after} from 'node:test'; import assert from 'node:assert/strict'; import {readdirSync} from 'node:fs';
import {geb} from './hilfe.mjs'; import {skip,HANDY,LAPTOP,U,start,ende,neu} from './browser.mjs';
describe('Website',{skip,concurrency:3},()=>{
before(()=>start('tactico_test_website')); after(ende);

 test('Jede Seite in vier Breiten: kein Fehler, nichts zu breit, kein toter Link',async()=>{
 await Promise.all([LAPTOP,720,HANDY,320].map(async w=>{
  const h=await neu(w,{vorschau:true}), da=new Set(['start']), rest=['start','eltern-vorschau','kontrolle','ausweis-vorschau','gibt-es-nicht']; await h.geh('start');
  while(rest.length){ const s=rest.shift(); await h.p.evaluate(x=>location.hash=x,s); await h.p.waitForTimeout(60); await h.passt();
   const r=await h.p.evaluate(()=>({h1:document.querySelector('#app h1')?.textContent,leer:document.querySelectorAll('a:not([href])').length,l:[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href').slice(1))}));
   assert.equal(r.leer,0,s); if(!['start','gibt-es-nicht'].includes(s)) assert.ok(r.h1&&!r.h1.startsWith('Fussball verstehen'),'toter Link '+s); for(const l of r.l) if(!da.has(l)&&l!='app'){ da.add(l); rest.push(l); } }
  assert.ok(da.size>35,'nur '+da.size+' Seiten gefunden'); await h.zu();
 }));
});
 test('Startseite: Rasen geht beim Wischen und beim Tippen auf',async()=>{
 for(const w of [HANDY,LAPTOP]){ const h=await neu(w,{bewegt:true}), {p}=h; await h.geh('start'); const ziel=()=>p.waitForFunction(()=>scrollY>100&&getComputedStyle(document.querySelector('#menue')).visibility=='visible'&&document.querySelector('.kachel').getBoundingClientRect().top>0);
  await p.waitForTimeout(300); await p.evaluate(()=>scrollTo({top:130,behavior:'instant'})); await ziel(); await p.waitForTimeout(900); await p.evaluate(()=>scrollTo({top:scrollY-90,behavior:'instant'})); await p.waitForFunction(()=>scrollY<3);
  await p.waitForTimeout(300); await p.click('#oeffnen'); await ziel(); await p.waitForTimeout(1200); await p.click('.kachel[href="#coaching"]'); await h.sieht(/Fertige Übungen/); await h.zu(); }
});
 test('Menü am Handy führt überall hin',async()=>{
 const h=await neu(), {p}=h; await h.geh('abo'); await p.click('#menu'); const l=await p.locator('#blatt a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))); assert.ok(l.length>=15); await p.click('#zu'); assert.equal(await p.locator('#blatt[open]').count(),0);
 for(const x of l){ await p.click('#menu'); await p.click(`#blatt a[href="${x}"]`); assert.equal(new URL(p.url()).hash,x); assert.equal(await p.locator('#blatt[open]').count(),0); } for(const x of await p.locator('.tabs a').all()) await x.click(); await h.zu();
});
 test('Taktiken: alle zehn, Filter, Schritte, Abspielen',async()=>{
 const h=await neu(), {p}=h; await h.geh('taktiken'); const n=await p.locator('[data-takt]').count(); assert.equal(n,10);
 for(let i=0;i<n;i++){ await p.click(`[data-takt="${i}"]`); assert.equal(await p.textContent(`[data-takt="${i}"] b`),(await p.evaluate(()=>document.querySelector('.titel').firstChild.textContent)).trim()); assert.equal(await p.locator('#svg .sp').count(),23); assert.equal(await p.textContent('#spielen'),'Stopp'); }
 await p.click('#spielen'); assert.equal(await p.textContent('#spielen'),'Abspielen'); const satz=()=>p.textContent('#satz'), a=await satz(); await p.click('[data-weiter="1"]'); const c=await satz(); assert.notEqual(a,c); await p.click('[data-weiter="-1"]'); assert.notEqual(await satz(),c); await p.click('[data-schritt="0"]'); assert.equal(await p.locator('.punkte .on').count(),1);
 for(const f of ['Modern','Klassiker']) { await p.click(`[data-filter="${f}"]`); const x=await p.locator('[data-takt]').count(); assert.ok(x>0&&x<10); } await p.click('[data-filter="Alle"]'); assert.equal(await p.locator('[data-takt]').count(),10); await h.zu();
});
 test('Dein Board: Formationen, Regler, Rollen, Ziehen, Speichern, Zurücksetzen',async()=>{
 for(const w of [HANDY,LAPTOP]){ const h=await neu(w), {p}=h; await h.geh('board'); const ort=i=>p.getAttribute(`[data-sp="w${i}"]`,'transform'), ruhe=()=>p.waitForTimeout(120);
  for(const f of await p.locator('#t-f option').allTextContents()){ await p.selectOption('#t-f',f); assert.equal(await p.locator('.zieh').count(),11,f); }
  await p.selectOption('#t-f','4-3-3'); for(const k of ['linie','breite','laenge']) for(const v of ['0','100']){ const a=await Promise.all([1,2,3,4,5,8,9].map(ort)); await p.fill('#t-'+k,v); await ruhe(); assert.notDeepEqual(await Promise.all([1,2,3,4,5,8,9].map(ort)),a,k+' '+v); }
  for(const [k,v] of [['av','invers'],['st','falsch'],['sechs','fallen']]){ const a=await Promise.all([...Array(11).keys()].map(ort)); await p.selectOption('#t-'+k,v); await ruhe(); assert.notDeepEqual(await Promise.all([...Array(11).keys()].map(ort)),a,k); }
  for(const s of await p.locator('[data-stil]').all()) { await s.click(); } assert.equal(await p.locator('[data-stil].on').count(),1); await p.uncheck('#t-geg'); assert.equal(await p.locator('#gegner .sp').count(),0); await p.check('#t-geg'); assert.equal(await p.locator('#gegner .sp').count(),11);
  await p.click('[data-phase="ohne"]'); await ruhe(); await p.click('[data-phase="mit"]'); await ruhe(); const spieler=p.locator('[data-sp="w10"]'); await spieler.evaluate(e=>e.scrollIntoView({block:'center'})); const k=await spieler.locator('circle').first().boundingBox(), v=await ort(10); await p.mouse.move(k.x+k.width/2,k.y+k.height/2); await p.mouse.down(); await p.mouse.move(k.x+10,k.y+50,{steps:4}); await p.mouse.up(); const z=await ort(10); assert.notEqual(z,v,'ziehen');
  await p.reload(); await p.waitForSelector('#svg'); assert.equal(await ort(10),z,'gespeichert'); await spieler.focus(); await p.keyboard.press('ArrowUp'); assert.notEqual(await ort(10),z,'Pfeiltaste'); await p.click('#board-leer'); assert.notEqual(await ort(10),z,'zurücksetzen'); await p.click('#spielen'); await p.waitForTimeout(100); assert.ok(await p.locator('#svg').count()); await h.zu(); }
});
 test('Regelfragen drehen sich um',async()=>{ const h=await neu(), {p}=h; await h.geh('regeln'); for(const i of [0,1,2]){ const a=await p.textContent(`[data-regel="${i}"]`); await p.click(`[data-regel="${i}"]`); assert.notEqual(await p.textContent(`[data-regel="${i}"]`),a); await p.click(`[data-regel="${i}"]`); assert.equal(await p.textContent(`[data-regel="${i}"]`),a); } await h.zu(); });
 test('Coaching: Stufen, neun Übungen, alle PDFs öffnen sich',async()=>{
 const h=await neu(), {p}=h; await h.geh('coaching'); assert.equal(await p.locator('#ueb-liste .spieler').count(),9); for(const s of ['kinder','junioren','aktive']){ await p.click(`.leiste a[href="#coaching-${s}"]`); await p.waitForSelector(`.leiste a.on[href="#coaching-${s}"]`); const n=await p.locator('#ueb-liste .spieler').count(); assert.ok(n>0&&n<9,s); }
 await h.geh('coaching'); for(const u of await p.locator('#ueb-liste .spieler').evaluateAll(l=>l.map(x=>x.getAttribute('href')))){ await h.geh(u.slice(1)); await h.sieht(/Aufbau[^]*Ablauf[^]*Darauf achten/); const r=await p.request.get(U+await p.getAttribute('a[href$=".pdf"]','href')); assert.equal(r.status(),200); assert.equal((await r.body()).subarray(0,4).toString(),'%PDF'); }
 for(const f of readdirSync(new URL('../uebungen/',import.meta.url))) assert.equal((await p.request.get(U+'uebungen/'+f)).status(),200,f); await h.zu();
});
 test('Transfermarkt und Clubs: suchen, filtern, melden',async()=>{
 const h=await neu(HANDY,{vorschau:true}), {p}=h, n=()=>p.locator('#treffer .spieler').count(); await h.geh('transfermarkt'); assert.equal(await n(),6);
 await p.click('[data-pos="Sturm"]'); assert.equal(await n(),2); await p.fill('#tm-q','krasniqi'); assert.equal(await n(),1); await p.fill('#tm-q','gibtsnicht'); assert.equal(await n(),0); await p.click('#tm-leer'); assert.equal(await n(),6); await p.selectOption('#tm-liga','3. Liga'); assert.equal(await n(),2); await p.selectOption('#tm-liga','Alle'); await p.selectOption('#tm-jg','2010'); assert.equal(await n(),1); await p.selectOption('#tm-jg','Alle');
 await p.click('a[href="#spieler-luca-meier"]'); await h.sieht(/Jahrgang2007/); assert.ok(!/14\.03\.2007/.test(await h.text()),'kein ganzes Geburtsdatum'); await p.click('[data-meld]'); await p.getByText('Danke, wir schauen uns das an.').waitFor();
 await h.geh('clubs'); const c=()=>p.locator('.club').count(); assert.equal(await c(),5); await p.fill('#cl-q','muster'); assert.equal(await c(),2); await p.selectOption('#cl-v','Aargau'); assert.equal(await c(),1); await p.click('.club'); await h.sieht(/Spieler auf Tactico/); await h.zu();
});
 test('Vorschau ohne Server: Spieler, Eltern, Kind und Verein',async()=>{
 const h=await neu(HANDY,{vorschau:true}), {p}=h; await h.geh('registrieren'); await p.click('#reg button.navy'); await h.sieht(/echten Vor- und Nachnamen/); await h.sieht(/öffentlich sein darf/);
 await h.profil({v:'Tim',n:'Test',g:geb(22),c:'FC Musterdorf',p:'583921'}); await h.login('tim@test.ch'); await h.sieht(/Zeig deinen Ausweis/); await p.click('[data-a=ausweis]'); await h.sieht(/Bitte bestätige zuerst/); await h.ausweis(); await h.sieht(/wird geprüft/);
 await p.click('[data-a=nodaten]'); await p.getByText('In der Vorschau gibt es keine Datei.').waitFor(); await h.geh('kontrolle'); await p.locator('[data-a=vs-verein]').first().click(); await h.freigeben('Tim Test'); await h.geh('konto'); await h.sieht(/Profil ist online/); await p.click('[data-a=abmelden]');
 await h.profil({v:'Nina',n:'Jung',g:geb(16),c:'SV Muster',l:'Junioren B',p:'583922',e:'mama@test.ch'}); await h.login('nina@test.ch'); await h.sieht(/Wir haben deinen Eltern geschrieben/); await p.click('a[href="#eltern-vorschau"]'); await p.click('[data-a=oeffnen]'); await h.ausweis(); await h.sieht(/braucht deine Zustimmung/); await p.click('[data-a=zustimmen]'); await h.sieht(/beide Punkte/); await p.check('#e-sorge'); await p.check('#e-ja'); await p.click('[data-a=zustimmen]'); await h.sieht(/Du hast zugestimmt/);
 await h.profil({v:'Ben',n:'Jung',g:geb(13),c:'SV Muster',l:'Junioren C',p:'583923'},true); await h.sieht(/Ben Jung/); await h.geh('verein-verifizieren'); await p.fill('#v-name','F.C. Musterdorf'); await h.sieht(/schon verifiziert/); await p.fill('#v-name','FC Neu'); await p.fill('#v-web','facebook.com/neu'); await h.sieht(/keine eigene Vereinswebsite/); await p.fill('#v-web','fcneu.ch'); await h.sieht(/noch frei/); await p.fill('#v-wer','Maria Jung'); await p.check('#v-darf'); await p.click('#vf button.navy'); await h.sieht(/TACTICO-/); await p.click('[data-kopie]'); await p.getByText('Kopiert.').waitFor(); await p.click('[data-a=code]'); await h.sieht(/Wird geprüft/); await h.passt(); await h.zu();
});
});

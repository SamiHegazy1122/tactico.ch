// Spielt alle Abläufe gegen eine echte Datenbank durch. E-Mail und Stripe sind nachgebaut, es wird nichts verschickt.
// Starten: TEST_DB=postgres://… npm test   (Achtung: Die Datenbank wird dabei geleert!)
import {test,before,after} from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import {createRequire} from 'node:module';
const post=[], pruefungen={}, geloescht=[]; let aussen, api, R, db, dienste, nr=0;
const H='tactico.test';
const B='data:image/jpeg;base64,'+Buffer.concat([Buffer.from([0xff,0xd8,0xff]),Buffer.alloc(2000)]).toString('base64');
const geb=(a,tage=-30)=>{const d=new Date();d.setFullYear(d.getFullYear()-a);d.setDate(d.getDate()+tage);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};

before(async()=>{
 aussen=http.createServer(async(q,a)=>{
  let t=''; for await(const x of q) t+=x; const aus=(s,d)=>{a.writeHead(s,{'content-type':'application/json'});a.end(JSON.stringify(d));};
  if(q.url=='/emails'){ post.push(JSON.parse(t)); return aus(200,{id:'x'}); }
  const [,id,was]=q.url.match(/verification_sessions(?:\/([^?\/]+))?(?:\/(\w+))?/);
  if(!id){ const f=new URLSearchParams(t); assert.equal(f.get('options[document][require_matching_selfie]'),'true'); const n='vs_'+(++nr); pruefungen[n]={id:n,status:'requires_input',url:'https://verify.test/'+n,created:Date.now()/1000,zurueck:f.get('return_url')}; return aus(200,pruefungen[n]); }
  if(was=='redact'){ geloescht.push(id); return aus(200,{}); }
  aus(200,pruefungen[id]);
 }); await new Promise(r=>aussen.listen(0,r)); const basis='http://localhost:'+aussen.address().port;
 Object.assign(process.env,{POSTGRES_URL:process.env.TEST_DB,MAIL_BASIS:basis,STRIPE_BASIS:basis,RESEND_API_KEY:'re_x',MAIL_VON:'Tactico <info@tactico.test>',STRIPE_KEY:'rk_test_x',TEAM_EMAILS:'team@tactico.test'});
 const req=createRequire(import.meta.url); R=req('../gemeinsam'); Object.assign(R.BETREIBER,{name:'Test',adresse:'Testweg 1',mail:'info@tactico.test'});
 dienste=req('../server/dienste'); db=req('../server/db'); await db.sql('drop schema if exists tactico cascade'); api=req('../server/app');
});
after(async()=>{ await db.ende(); aussen.close(); });

// Ein Browser mit eigenem Cookie
const browser=(ip='1.1.1.'+Math.random())=>{ let keks='';
 const ruf=async(pfad,d,{origin='https://'+H,typ='application/json',methode='POST'}={})=>{ const r=await api.fetch(new Request(`https://${H}/api/${pfad}`,{method:d===undefined?'GET':methode,headers:{host:H,'x-real-ip':ip,cookie:keks,...(d!==undefined&&{origin,'content-type':typ})},...(d!==undefined&&{body:JSON.stringify(d)})}));
  const c=r.headers.get('set-cookie'); if(c){ assert.match(c,/HttpOnly; Secure; SameSite=Lax/); keks=c.split(';')[0]; } return /json/.test(r.headers.get('content-type'))?{status:r.status,...await r.json()}:{status:r.status,bild:r.headers.get('content-type'),cache:r.headers.get('cache-control')}; };
 return {ruf,async login(email){ const a=await ruf('code',{email}); assert.equal(a.status,200,JSON.stringify(a)); const c=post.findLast(m=>m.to[0]==email&&/Code/.test(m.subject)).subject.match(/\d{6}/)[0]; const r=await ruf('anmelden',{email,code:c}); assert.equal(r.status,200); return r; },
  async ausweis(vorname,nachname,geb){ const a=await ruf('ausweis',{}); assert.ok(a.url,JSON.stringify(a)); const id=a.url.split('/').pop(), [year,month,day]=geb.split('-').map(Number); Object.assign(pruefungen[id],{status:'verified',verified_outputs:{first_name:vorname,last_name:nachname,dob:{year,month,day}}}); return ruf('ausweis/stand',{}); }};};
const ok=r=>(assert.equal(r.status,200,JSON.stringify(r.fehler)),r), nein=(r,was,status)=>{assert.ok(r.status>=400,'sollte abgelehnt sein'); assert.match(r.fehler.join(' '),was); if(status) assert.equal(r.status,status);};
const daten=(x={})=>({vorname:'Luca',nachname:'Meier',geb:geb(20),verein:'fc-test',position:'Sturm',liga:'3. Liga',fuss:'rechts',pass:'583920',stimmt:true,foto:B,...x});
let team, club;

test('Nur eigene Seite, nur mit Anmeldung',async()=>{
 const b=browser(); nein(await b.ruf('code',{email:'a@b.ch'},{origin:'https://boese.test'}),/Nicht erlaubt/,403); nein(await b.ruf('code',{email:'a@b.ch'},{typ:'text/plain'}),/Nicht erlaubt/,403);
 nein(await b.ruf('spieler',daten()),/melde dich/,401); nein(await b.ruf('kontrolle',{}),/Team/,403); nein(await b.ruf('constructor',{}),/Nicht gefunden/,404); nein(await b.ruf('code',{email:{x:1}}),/Ungültig/);
});
test('Code: falsch, zu oft, abgelaufen',async()=>{
 const b=browser(); await b.ruf('code',{email:'x@y.ch'}); for(let i=0;i<5;i++) nein(await b.ruf('anmelden',{email:'x@y.ch',code:'abc'}),/stimmt nicht/);
 const c=post.at(-1).subject.match(/\d{6}/)[0]; nein(await b.ruf('anmelden',{email:'x@y.ch',code:c}),/abgelaufen/);
 for(let i=0;i<4;i++) ok(await b.ruf('code',{email:'x@y.ch'})); nein(await b.ruf('code',{email:'x@y.ch'}),/zu oft/,429);
});
test('Verein: Code auf der Website, Ausweis, Kontrolle',async()=>{
 team=browser(); const t=await team.login('team@tactico.test'); assert.equal(t.ich.team,true);
 club=browser(); await club.login('praesi@fctest.ch');
 const v={name:'FC Test',web:'https://www.fctest.ch/start',liga:'3. Liga',verband:'Aargau',wer:'Paula Präsi',funktion:'Präsidium',darf:true};
 nein(await club.ruf('verein',{...v,web:'facebook.com/fctest'}),/eigene Website/); nein(await club.ruf('ausweis',{}),/erst, wenn/);
 const a=ok(await club.ruf('verein',v)); assert.match(a.ich.verein.code,/^TACTICO-[A-Z2-9]{8}$/); assert.equal(a.vereine.length,0);
 const b=browser(); await b.login('dieb@x.ch'); nein(await b.ruf('verein',{...v,name:'Test F.C.',web:'anders.ch'}),/vergeben/); nein(await b.ruf('verein',{...v,name:'FC Anders',web:'fctest.ch'}),/vergeben/);
 dienste.lade=async()=>'<html>nichts</html>'; nein(await club.ruf('verein/code',{}),/noch nicht gefunden/); dienste.lade=async()=>{throw 1;}; nein(await club.ruf('verein/code',{}),/nicht öffnen/);
 dienste.lade=async u=>u.endsWith('/kontakt')?'x '+a.ich.verein.code:''; ok(await club.ruf('verein/code',{}));
 let k=ok(await team.ruf('kontrolle',{})); const id=k.vereine[0].uid; nein(await team.ruf('kontrolle/entscheid',{art:'verein',id,wert:'ok',haken:[1,1]}),/Ausweis fehlt/);
 const d=await club.ausweis('Paula','Praesi',geb(45)); assert.equal(d.ich.ausweis.ok,true); assert.ok(geloescht.length,'Bilder bei Stripe gelöscht'); assert.ok(post.some(m=>m.to[0]=='team@tactico.test'&&/Verein wartet/.test(m.subject)));
 nein(await team.ruf('kontrolle/entscheid',{art:'verein',id,wert:'ok',haken:[1]}),/abhaken/); ok(await team.ruf('kontrolle/entscheid',{art:'verein',id,wert:'ok',haken:[true,true]}));
 assert.deepEqual((await browser().ruf('stand')).vereine.map(x=>x.id),['fc-test']);
});
test('Spieler ab 18: eigener Ausweis muss passen',async()=>{
 const b=browser(); await b.login('luca@x.ch'); nein(await b.ruf('spieler',daten({foto:null})),/Bild/); nein(await b.ruf('spieler',daten({foto:'data:,'+btoa('<svg onload=1>')})),/kein Bild/); nein(await b.ruf('spieler',daten({liga:'U-16'})),/Jahrgang/);
 const a=ok(await b.ruf('spieler',daten())); const id=a.id; assert.equal(a.ich.spieler.person,false); nein(await b.ruf('spieler',daten({pass:'999123'})),/schon ein Profil/);
 const z=browser(); await z.login('zwei@x.ch'); nein(await z.ruf('spieler',daten()),/Registriernummer gibt es schon/);
 const f=(await b.ausweis('Marco','Anders',geb(33))); assert.equal(f.ich.ausweis.ok,true); assert.equal(f.ich.spieler.person,false,'fremder Ausweis zählt nicht');
 assert.equal((await club.ruf('stand')).ich.anfragen.length,1); ok(await club.ruf('verein/spieler',{id,ok:true})); nein(await team.ruf('kontrolle/entscheid',{art:'spieler',id,wert:'ok',haken:[1,1]}),/Ausweis/);
 ok(await b.ruf('konto/loeschen',{})); assert.equal((await db.sql('select * from tactico.spieler')).length,0);
});
test('Ganzer Weg bis sichtbar, Bild nur mit Recht',async()=>{
 const b=browser(), fremd=browser(); await b.login('noah@x.ch'); const id=ok(await b.ruf('spieler',daten({vorname:'Noah',nachname:'Müller'}))).id, bild='foto?id='+id;
 const f=await b.ausweis('Noah Elias','MUELLER',geb(20)); assert.equal(f.ich.spieler.person,true); nein(await fremd.ruf(bild),/Nicht gefunden/,404); assert.equal((await b.ruf(bild)).bild,'image/jpeg');
 nein(await fremd.ruf('verein/spieler',{id,ok:true}),/melde dich/); nein(await b.ruf('verein/spieler',{id,ok:true}),/geprüfter Verein/,403);
 ok(await club.ruf('verein/spieler',{id,ok:true})); assert.ok(post.some(m=>/Spieler wartet auf die Freigabe/.test(m.subject))); assert.equal((await fremd.ruf('stand')).spieler.length,0);
 ok(await team.ruf('kontrolle/entscheid',{art:'spieler',id,wert:'ok',haken:[true,true]})); const s=(await fremd.ruf('stand')).spieler; assert.equal(s.length,1); assert.equal(s[0].n,'Noah Müller'); assert.equal((await fremd.ruf(bild)).status,200);
 assert.ok(!/583920|noah@/.test(JSON.stringify(await fremd.ruf('stand'))),'Registriernummer und E-Mail bleiben geheim');
 const z=browser(); await z.login('kopie@x.ch'); ok(await z.ruf('spieler',daten({vorname:'Noah',nachname:'Müller',pass:'777123'}))); const d=await z.ausweis('Noah Elias','Mueller',geb(20)); assert.equal(d.ich.ausweis.ok,false); assert.match(d.ich.ausweis.grund,/schon ein Konto/); await z.ruf('konto/loeschen',{});
 ok(await b.ruf('spieler',daten({vorname:'Noah',nachname:'Müller',id,foto:null}))); assert.equal((await fremd.ruf('stand')).spieler.length,0,'nach Änderung neu prüfen'); ok(await b.ruf('spieler/loeschen',{id}));
});
test('16 und 17: nur mit Eltern und deren Ausweis',async()=>{
 const b=browser(); await b.login('kid@x.ch'); const k={vorname:'Mia',nachname:'Roth',geb:geb(16),liga:'Junioren B',pass:'612345'};
 nein(await b.ruf('spieler',daten(k)),/E-Mail deiner Eltern/); nein(await b.ruf('spieler',daten({...k,eltern:'kid@x.ch'})),/andere sein/);
 const id=ok(await b.ruf('spieler',daten({...k,eltern:'mama@x.ch'}))).id; nein(await b.ruf('ausweis',{}),/Unter 18/);
 const token=post.findLast(m=>m.to[0]=='mama@x.ch').text.match(/#eltern-([\w-]+)/)[1];
 ok(await club.ruf('verein/spieler',{id,ok:true})); nein(await team.ruf('kontrolle/entscheid',{art:'spieler',id,wert:'ok',haken:[1,1]}),/Eltern/);
 const m=browser(); nein(await m.ruf('eltern/ansehen',{token:'falsch'}),/abgelaufen/); assert.equal(ok(await m.ruf('eltern/ansehen',{token})).n,'Mia Roth');
 // Das Kind öffnet den Link selbst: landet in einem Eltern-Konto und braucht den Ausweis von einem Erwachsenen
 const o=ok(await b.ruf('eltern/oeffnen',{token})); assert.equal(o.ich.email,'mama@x.ch'); nein(await b.ruf('eltern/zustimmen',{id,sorge:true,ja:true}),/zuerst deinen Ausweis/);
 const j=await b.ausweis('Mia','Roth',geb(16)); assert.match(j.ich.ausweis.grund,/unter 18/);
 ok(await m.ruf('eltern/oeffnen',{token})); await m.ausweis('Sara','Roth',geb(44)); nein(await m.ruf('eltern/zustimmen',{id,ja:true}),/beide Punkte/); ok(await m.ruf('eltern/zustimmen',{id,sorge:true,ja:true})); nein(await m.ruf('eltern/ansehen',{token}),/abgelaufen/);
 ok(await team.ruf('kontrolle/entscheid',{art:'spieler',id,wert:'ok',haken:[1,1]})); const s=(await browser().ruf('stand')).spieler[0]; assert.equal(s.n,'Mia Roth'); assert.equal(s.geb,null,'nur der Jahrgang ist öffentlich');
 ok(await m.ruf('eltern/zurueck',{id})); assert.equal((await browser().ruf('stand')).spieler.length,0,'sofort offline');
 const c=browser(); await c.login('kid@x.ch'); ok(await c.ruf('eltern/nochmal',{})); const t2=post.at(-1).text.match(/#eltern-([\w-]+)/)[1]; ok(await m.ruf('eltern/oeffnen',{token:t2})); ok(await m.ruf('eltern/zustimmen',{id,sorge:true,ja:true}));
 const g=ok(await c.ruf('spieler',daten({...k,id,nachname:'Rot',foto:null,eltern:'mama@x.ch'}))); assert.equal(g.ich.spieler.zugestimmt,false,'andere Angaben brauchen eine neue Zustimmung'); ok(await c.ruf('konto/loeschen',{}));
});
test('Unter 16: nur über die Eltern, nie öffentlich',async()=>{
 const kid=browser(); await kid.login('klein@x.ch'); const k={vorname:'Tim',nachname:'Sommer',geb:geb(13),liga:'Junioren C',pass:'712345'}; nein(await kid.ruf('spieler',daten(k)),/Elternteil/); nein(await kid.ruf('spieler',daten({...k,geb:geb(11),kind:true,sorge:true})),/ab 12/);
 const p=browser(); await p.login('papa@x.ch'); nein(await p.ruf('spieler',daten({...k,kind:true})),/sorgeberechtigt/); nein(await p.ruf('spieler',daten({...k,geb:geb(17),kind:true,sorge:true,liga:'U-18'})),/meldet sich dein Kind selbst/);
 const a=ok(await p.ruf('spieler',daten({...k,kind:true,sorge:true}))), id=a.id; assert.equal(a.ich.kinder[0].foto,'','kein Bild von Kindern'); assert.equal(a.ich.kinder[0].person,false);
 const d=await p.ausweis('Peter','Sommer',geb(41)); assert.equal(d.ich.kinder[0].person,true); ok(await club.ruf('verein/spieler',{id,ok:true})); ok(await team.ruf('kontrolle/entscheid',{art:'spieler',id,wert:'ok',haken:[1]}));
 assert.equal((await browser().ruf('stand')).spieler.length,0); assert.equal((await kid.ruf('stand')).spieler.length,0); const s=(await club.ruf('stand')).spieler; assert.equal(s.length,1); assert.equal(s[0].n,'Tim S.'); assert.equal(s[0].geb,null); assert.ok(s[0].nurVereine);
 ok(await p.ruf('eltern/zurueck',{id})); assert.equal((await db.sql('select * from tactico.spieler')).length,0);
});
test('Gleichzeitig: eine Registriernummer, ein Profil',async()=>{
 const l=await Promise.all([1,2,3,4].map(async i=>{const b=browser(); await b.login(`g${i}@x.ch`); return b;})); const r=await Promise.all(l.map(b=>b.ruf('spieler',daten({pass:'555123'})))); assert.equal(r.filter(x=>x.status==200).length,1); for(const b of l) await b.ruf('konto/loeschen',{});
});
test('Abmelden, Meldungen, Anmeldung zu',async()=>{
 const b=browser(); nein(await b.ruf('melden',{art:'verein',id:'gibts-nicht'}),/Nicht gefunden/); ok(await b.ruf('melden',{art:'verein',id:'fc-test'})); const k=ok(await team.ruf('kontrolle',{})); assert.equal(k.meldungen.length,1); assert.equal(ok(await team.ruf('kontrolle/entscheid',{art:'meldung',id:k.meldungen[0].id})).meldungen.length,0);
 await b.login('weg@x.ch'); ok(await b.ruf('abmelden',{})); nein(await b.ruf('ausweis',{}),/melde dich/,401);
 R.BETREIBER.name=''; nein(await b.ruf('code',{email:'neu@x.ch'}),/noch nicht offen/,503); assert.match((await b.ruf('stand')).fehlt.join(),/Betreiber/); ok(await b.ruf('code',{email:'team@tactico.test'})); R.BETREIBER.name='Test';
});
test('Ausweis von Hand, nur vom Team',async()=>{
 const b=browser(), d={email:'hand@test.ch',vorname:'Rita',nachname:'Hand',geb:geb(33)}; await b.login('hand@test.ch');
 nein(await b.ruf('kontrolle/ausweis',d),/Team/,403); nein(await team.ruf('kontrolle/ausweis',{...d,email:'niemand@test.ch'}),/kein Konto/); nein(await team.ruf('kontrolle/ausweis',{...d,geb:geb(15)}),/unter 18/); nein(await team.ruf('kontrolle/ausweis',{...d,email:'team@tactico.test'}),/jemand anderes/);
 ok(await team.ruf('kontrolle/ausweis',d)); assert.equal((await b.ruf('stand')).ich.ausweis.name,'Rita Hand'); nein(await team.ruf('kontrolle/ausweis',d),/schon einen Ausweis/);
});
test('Aufräumen und interne Adressen',async()=>{
 await db.sql("update tactico.einstellungen set wert='2020-01-01' where name='geputzt'"); await db.sql("insert into tactico.vereine(slug,name,kern,web,liga,verband,kuerzel,code,bis) values('alt','Alt','alt','alt.ch','3. Liga','Aargau','A','X',now()-interval '1 day')");
 ok(await browser().ruf('stand')); assert.equal((await db.sql("select * from tactico.vereine where slug='alt'")).length,0);
 for(const a of ['127.0.0.1','10.1.1.1','169.254.169.254','192.168.1.1','::1','fd00::1','fe80::1','::ffff:127.0.0.1','100.64.1.1']) assert.equal(dienste.erlaubt(a),false,a); for(const a of ['8.8.8.8','2606:4700::1111']) assert.equal(dienste.erlaubt(a),true,a);
});

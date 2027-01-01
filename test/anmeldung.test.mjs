// Spielt alle Abläufe gegen eine echte Datenbank durch. E-Mail und Stripe sind nachgebaut, es wird nichts verschickt.
// Starten: TEST_DB=postgres://… npm test   (legt dort eigene Datenbanken mit Namen tactico_test_… an)
import {test,before,after} from 'node:test'; import assert from 'node:assert/strict';
import {R,db,dienste,api,post,pruefungen,geloescht,geb,bestaetigt,codeFuer,auf,ab,echt,testbetrieb,zu} from './hilfe.mjs';
const H='tactico.test', B='data:image/jpeg;base64,'+Buffer.concat([Buffer.from([0xff,0xd8,0xff]),Buffer.alloc(2000)]).toString('base64');
before(async()=>{ await auf('tactico_test_server'); echt(); }); after(ab);

// Ein Browser mit eigenem Cookie
const browser=(ip='1.1.1.'+Math.random())=>{ let keks='';
 const ruf=async(pfad,d,{origin='https://'+H,typ='application/json',methode='POST'}={})=>{ const r=await api.fetch(new Request(`https://${H}/api/${pfad}`,{method:d===undefined?'GET':methode,headers:{host:H,'x-real-ip':ip,cookie:keks,...(d!==undefined&&{origin,'content-type':typ})},...(d!==undefined&&{body:JSON.stringify(d)})}));
  const c=r.headers.get('set-cookie'); if(c){ assert.match(c,/HttpOnly; Secure; SameSite=Lax/); keks=c.split(';')[0]; } return /json/.test(r.headers.get('content-type'))?{status:r.status,...await r.json()}:{status:r.status,bild:r.headers.get('content-type'),cache:r.headers.get('cache-control')}; };
 return {ruf,async login(email){ const a=await ruf('code',{email}); assert.equal(a.status,200,JSON.stringify(a)); const r=await ruf('anmelden',{email,code:codeFuer(email)}); assert.equal(r.status,200); return r; },
  async ausweis(vorname,nachname,geb){ const a=await ruf('ausweis',{ja:true}); assert.ok(a.url,JSON.stringify(a)); Object.assign(pruefungen[a.url.split('/').pop()],bestaetigt(vorname,nachname,geb)); return ruf('ausweis/stand',{}); }};};
const ok=r=>(assert.equal(r.status,200,JSON.stringify(r.fehler)),r), nein=(r,was,status)=>{assert.ok(r.status>=400,'sollte abgelehnt sein'); assert.match(r.fehler.join(' '),was); if(status) assert.equal(r.status,status);};
const daten=(x={})=>({vorname:'Luca',nachname:'Meier',geb:geb(20),verein:'fc-test',position:'Sturm',liga:'3. Liga',fuss:'rechts',pass:'583920',stimmt:true,oeffentlich:true,foto:B,...x});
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
 const b=browser(); await b.login('luca@x.ch'); nein(await b.ruf('spieler',daten({foto:null})),/Bild/); nein(await b.ruf('spieler',daten({oeffentlich:false})),/öffentlich/); nein(await b.ruf('spieler',daten({foto:'data:,'+btoa('<svg onload=1>')})),/kein Bild/); nein(await b.ruf('spieler',daten({liga:'U-16'})),/Jahrgang/);
 const a=ok(await b.ruf('spieler',daten())); const id=a.id; nein(await b.ruf('ausweis',{}),/einverstanden/); assert.equal(a.ich.spieler.person,false); nein(await b.ruf('spieler',daten({pass:'999123'})),/schon ein Profil/);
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
 assert.ok(!/583920|noah@|-\d\d-\d\d/.test(JSON.stringify(await fremd.ruf('stand'))),'Registriernummer und E-Mail bleiben geheim');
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
 ok(await team.ruf('kontrolle/entscheid',{art:'spieler',id,wert:'ok',haken:[1,1]})); const s=(await browser().ruf('stand')).spieler[0]; assert.equal(s.n,'Mia Roth'); assert.ok(!('geb' in s),'nur der Jahrgang ist öffentlich');
 ok(await m.ruf('eltern/zurueck',{id})); assert.equal((await browser().ruf('stand')).spieler.length,0,'sofort offline');
 const c=browser(); await c.login('kid@x.ch'); ok(await c.ruf('eltern/nochmal',{})); const t2=post.at(-1).text.match(/#eltern-([\w-]+)/)[1]; ok(await m.ruf('eltern/oeffnen',{token:t2})); ok(await m.ruf('eltern/zustimmen',{id,sorge:true,ja:true}));
 const g=ok(await c.ruf('spieler',daten({...k,id,nachname:'Rot',foto:null,eltern:'mama@x.ch'}))); assert.equal(g.ich.spieler.zugestimmt,false,'andere Angaben brauchen eine neue Zustimmung'); ok(await c.ruf('konto/loeschen',{}));
});
test('Unter 16: nur über die Eltern, nie öffentlich',async()=>{
 const kid=browser(); await kid.login('klein@x.ch'); const k={vorname:'Tim',nachname:'Sommer',geb:geb(13),liga:'Junioren C',pass:'712345'}; nein(await kid.ruf('spieler',daten(k)),/Elternteil/); nein(await kid.ruf('spieler',daten({...k,geb:geb(11),kind:true,sorge:true})),/ab 12/);
 const p=browser(); await p.login('papa@x.ch'); nein(await p.ruf('spieler',daten({...k,kind:true})),/sorgeberechtigt/); nein(await p.ruf('spieler',daten({...k,geb:geb(17),kind:true,sorge:true,liga:'U-18'})),/meldet sich dein Kind selbst/);
 const a=ok(await p.ruf('spieler',daten({...k,kind:true,sorge:true}))), id=a.id; assert.equal(a.ich.kinder[0].foto,'','kein Bild von Kindern'); assert.equal(a.ich.kinder[0].person,false);
 const d=await p.ausweis('Peter','Sommer',geb(41)); assert.equal(d.ich.kinder[0].person,true); ok(await club.ruf('verein/spieler',{id,ok:true})); ok(await team.ruf('kontrolle/entscheid',{art:'spieler',id,wert:'ok',haken:[1]}));
 assert.equal((await browser().ruf('stand')).spieler.length,0); assert.equal((await kid.ruf('stand')).spieler.length,0); const s=(await club.ruf('stand')).spieler; assert.equal(s.length,1); assert.equal(s[0].n,'Tim S.'); assert.ok(!('geb' in s[0])); assert.ok(s[0].nurVereine);
 ok(await p.ruf('eltern/zurueck',{id})); assert.equal((await db.sql('select * from tactico.spieler')).length,0);
});
test('Gleichzeitig: eine Registriernummer, ein Profil',async()=>{
 const l=await Promise.all([1,2,3,4].map(async i=>{const b=browser(); await b.login(`g${i}@x.ch`); return b;})); const r=await Promise.all(l.map(b=>b.ruf('spieler',daten({pass:'555123'})))); assert.equal(r.filter(x=>x.status==200).length,1); for(const b of l) await b.ruf('konto/loeschen',{});
});
test('Abmelden, Meldungen, Anmeldung zu',async()=>{
 const b=browser(); nein(await b.ruf('melden',{art:'verein',id:'gibts-nicht'}),/Nicht gefunden/); ok(await b.ruf('melden',{art:'verein',id:'fc-test'})); const k=ok(await team.ruf('kontrolle',{})); assert.equal(k.meldungen.length,1); assert.equal(ok(await team.ruf('kontrolle/entscheid',{art:'meldung',id:k.meldungen[0].id})).meldungen.length,0);
 await b.login('weg@x.ch'); ok(await b.ruf('abmelden',{})); nein(await b.ruf('ausweis',{}),/melde dich/,401);
 zu(); nein(await b.ruf('code',{email:'team@tactico.test'}),/noch nicht offen/,503); assert.match((await b.ruf('stand')).fehlt.join(),/TEAM_EMAILS.*Betreiber/); echt();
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
test('E-Mails: Code gross, Text dabei, nichts Fremdes im HTML',async()=>{
 const b=browser(); await b.login('post@x.ch'); const m=post.findLast(x=>x.to[0]=='post@x.ch'), c=m.subject.slice(0,6);
 assert.equal(m.subject,c+' ist dein Tactico-Code'); assert.match(m.html,new RegExp(`letter-spacing:8px[^>]*>${c}<`)); assert.ok(m.text.includes(c)&&/10 Minuten/.test(m.text)); assert.equal(m.reply_to,'info@tactico.test'); assert.match(m.html,/#impressum/); assert.ok(!/Testbetrieb/.test(m.html));
 const {vorlage}=await import('../server/mailvorlage.js').then(x=>x.default), h=vorlage({titel:'<script>x</script>',zeilen:['<img src=x onerror=1>','https://tactico.test/#konto"><b>'],heimat:'https://'+H}).html; assert.ok(!/<script|<img src=x|"><b>/.test(h));
});
test('Meine Daten: alles drin, nur für mich',async()=>{
 const b=browser(); nein(await b.ruf('daten'),/melde dich/,401); await b.login('export@x.ch'); ok(await b.ruf('spieler',daten({vorname:'Ella',nachname:'Export',pass:'432198'}))); await b.ausweis('Ella','Export',geb(20));
 const d=ok(await b.ruf('daten')); assert.equal(d.konto.email,'export@x.ch'); assert.equal(d.profile[0].pass,'432198'); assert.match(d.profile[0].foto,/^data:image\/jpeg;base64,/); assert.ok(d.profile[0].einwilligung&&d.ausweis_pruefungen[0].einwilligung); assert.equal(d.profile.length,1); assert.ok(!/luca@|geheimnis/.test(JSON.stringify(d))); ok(await b.ruf('konto/loeschen',{}));
});
const putzen=async()=>{ await db.sql("update tactico.einstellungen set wert='2020-01-01' where name='geputzt'"); ok(await browser().ruf('stand')); };
test('Nach zwei Jahren Ruhe: zuerst warnen, dann löschen',async()=>{
 const b=browser(), da=async m=>(await db.sql('select 1 from tactico.konten where email=$1',[m])).length; await b.login('still@x.ch'); await db.sql("update tactico.konten set zuletzt=now()-interval '25 months' where email in('still@x.ch','praesi@fctest.ch','team@tactico.test')");
 await putzen(); assert.ok(post.some(m=>m.to[0]=='still@x.ch'&&/Brauchst du dein Konto/.test(m.subject))); assert.ok(!post.some(m=>/praesi|team@/.test(m.to[0])&&/Brauchst du/.test(m.subject))); assert.equal(await da('still@x.ch'),1);
 await db.sql("update tactico.konten set gewarnt=now()-interval '31 days' where email='still@x.ch'"); await putzen(); assert.equal(await da('still@x.ch'),0); assert.equal(await da('praesi@fctest.ch'),1);
});
test('Testbetrieb: gratis, nur Team und @test.ch, Mails nur ans Team, später ist alles weg',async()=>{
 testbetrieb(); const ab=post.length, n=browser(), chef=browser(); let s=await n.ruf('stand'); assert.ok(s.test&&!s.echt); assert.deepEqual(s.fehlt,[],'Fremde sehen nicht, was fehlt');
 nein(await n.ruf('code',{email:'fremd@x.ch'}),/noch nicht offen/,503); nein(await n.ruf('code',{email:'a@test.ch.boese.ch'}),/noch nicht offen/,503);
 await chef.login('chef@tactico.test'); const k=ok(await chef.ruf('kontrolle',{})); assert.match(k.fehlt.join(),/MAIL_VON.*rk_live_/); nein(await n.ruf('beispiele',{}),/Team/,403); ok(await chef.ruf('beispiele',{})); ok(await chef.ruf('beispiele',{})); assert.equal((await n.ruf('stand')).vereine.length,4);
 await n.login('nico@test.ch'); const id=ok(await n.ruf('spieler',daten({vorname:'Nico',nachname:'Probe',verein:'fc-musterdorf',pass:'246813'}))).id; assert.equal(ok(await n.ruf('ausweis',{ja:true})).url,'#ausweis-vorschau');
 assert.equal(ok(await n.ruf('vs-ausweis',{wie:'name'})).ich.spieler.person,false); ok(await n.ruf('spieler/loeschen',{id})); await n.ruf('konto/loeschen',{}); await n.login('nico@test.ch'); const i2=ok(await n.ruf('spieler',daten({vorname:'Nico',nachname:'Probe',verein:'fc-musterdorf',pass:'246813'}))).id;
 assert.match(ok(await n.ruf('vs-ausweis',{wie:'jung'})).ich.ausweis.grund,/unter 18/); assert.equal(ok(await n.ruf('vs-ausweis',{wie:'ok'})).ich.spieler.person,true); nein(await n.ruf('vs-verein',{id:i2}),/Team/,403); ok(await chef.ruf('vs-verein',{id:i2})); ok(await chef.ruf('kontrolle/entscheid',{art:'spieler',id:i2,wert:'ok',haken:[1,1]})); assert.ok((await browser().ruf('stand')).spieler.some(x=>x.n=='Nico Probe'));
 const neu=post.slice(ab); assert.ok(neu.length>3); assert.ok(neu.every(m=>m.to[0]=='chef@tactico.test'),'nie eine E-Mail an Fremde'); assert.ok(neu.some(m=>/wäre an nico@test.ch gegangen/.test(m.html)));
 testbetrieb(false); const zeilen=[], log=console.log; console.log=x=>zeilen.push(x); const o=browser(); const a=ok(await o.ruf('code',{email:'ohne@test.ch'})); console.log=log; assert.ok(a.logs); assert.ok(!('code' in a)); assert.match(zeilen.join(),/ist dein Tactico-Code/);
 echt(); s=await browser().ruf('stand'); assert.ok(s.echt&&!s.test); assert.deepEqual(s.vereine.map(x=>x.id),['fc-test']); assert.ok(!s.spieler.length); assert.equal((await n.ruf('stand')).ich,null,'Testkonto gilt nicht mehr'); nein(await chef.ruf('beispiele',{}),/Team/); nein(await n.ruf('vs-ausweis',{wie:'ok'}),/melde dich/); const t=browser(); await t.login('team@tactico.test'); nein(await t.ruf('beispiele',{}),/Nicht gefunden/,404);
 await putzen(); assert.equal((await db.sql('select 1 from tactico.konten where test union all select 1 from tactico.vereine where test')).length,0);
});

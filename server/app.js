// Die Schnittstelle /api/…: Anmeldung, Ausweis, Eltern-Portal, Vereine, Kontrolle
const {createHmac,createHash,randomBytes,randomInt}=require('crypto');
const {sql,gemeinsam,bereit,adresse}=require('./db'), dienste=require('./dienste'), R=require('../gemeinsam');
const {text,alter}=R;

class Fehler extends Error{ constructor(t,status=400){ super(Array.isArray(t)?t.join(' '):t); this.liste=[].concat(t); this.status=status; } }
const stop=(t,s)=>{throw new Fehler(t,s);};
const sha=x=>createHash('sha256').update(x).digest('hex');
const team=()=>(process.env.TEAM_EMAILS||'').toLowerCase().split(/[\s,;]+/).filter(Boolean);
const uuid=x=>/^[0-9a-f-]{36}$/.test(x||'')?x:stop('Nicht gefunden.',404);

// Was bis zur echten Anmeldung noch fehlt
function fehlt(){
 const e=process.env, l=[];
 if(!adresse()) l.push('Datenbank (POSTGRES_URL)');
 if(!team().length) l.push('E-Mail vom Team (TEAM_EMAILS)');
 if(!e.RESEND_API_KEY) l.push('E-Mail-Versand (RESEND_API_KEY)');
 if(!e.MAIL_VON) l.push('Absender mit eigener Domain (MAIL_VON)');
 if(!/^rk_live_/.test(e.STRIPE_KEY||'')) l.push('Echte Ausweis-Prüfung (STRIPE_KEY, ein eingeschränkter Schlüssel mit rk_live_)');
 if(!R.BETREIBER.name||!R.BETREIBER.adresse||!R.BETREIBER.mail) l.push('Betreiber für Impressum und Datenschutz (BETREIBER in gemeinsam.js)');
 return l;
}
// echt = alles ist eingerichtet, jeder kann sich anmelden. Vorher läuft der Testbetrieb: nur das Team und erfundene Adressen mit @test.ch.
// Im Testbetrieb gehen ALLE E-Mails ans Team, und ohne Stripe ist die Ausweis-Prüfung nur nachgestellt. Testdaten sind in der echten Anmeldung nie gültig.
const echt=()=>!fehlt().length, probe=()=>!!adresse()&&!!team().length&&!echt();
const darf=email=>echt()||probe()&&(team().includes(email)||email.endsWith('@test.ch'));
const stripeDa=()=>/^rk_/.test(process.env.STRIPE_KEY||'');

/* ---------- Helfer pro Aufruf ---------- */
async function grenze(was,max,minuten){ // höchstens max Mal in so vielen Minuten
 const [{n}]=await sql("with neu as(insert into tactico.grenzen(was) values($1)) select count(*)::int n from tactico.grenzen where was=$1 and zeit>now()-make_interval(mins=>$2)",[was,minuten]);
 if(n>=max) stop('Das war zu oft. Bitte versuch es später nochmals.',429);
}
const notiz=(konto,was,ziel)=>sql('insert into tactico.protokoll(konto,was,ziel) values($1,$2,$3)',[konto,was,ziel]);
async function mail(an,betreff,zeilen,mehr={}){
 const test=probe()&&an!=team()[0]&&!(process.env.MAIL_VON&&team().includes(an))?`Testbetrieb: Diese E-Mail wäre an ${an} gegangen.`:'';
 if(probe()&&!process.env.RESEND_API_KEY) return console.log(`E-Mail an ${an}: ${betreff}\n${zeilen.map(z=>z.code||z.klein||z).join('\n')}`); // steht in Vercel unter «Logs»
 if(test) await grenze('testpost',80,1440);
 await dienste.mail(test?team()[0]:an,betreff,{titel:betreff,zeilen,heimat,test,antwort:R.BETREIBER.mail,...mehr});
}
const senden=(...a)=>mail(...a).catch(e=>console.error(e.message)); // Hinweise: Ein Fehler beim Versand stoppt nichts

async function sitzung(antwort,konto){
 const t=randomBytes(32).toString('base64url');
 await sql("insert into tactico.sitzungen values($1,$2,now()+interval '30 days')",[sha(t),konto]);
 antwort.cookie=`__Host-tactico=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;
}
async function kontoFuer(email){
 if(echt()) await sql('delete from tactico.konten where email=$1 and test',[email]);
 return (await sql('insert into tactico.konten(email,test) values($1,$2) on conflict(email) do update set zuletzt=now(),gewarnt=null returning *,ausweis_geb::text',[email,!echt()]))[0];
}

/* ---------- Wer ist sichtbar? ---------- */
const SPIELER=`select s.id,s.konto,s.kind,s.vorname,s.nachname,s.geb::text,s.position,s.liga,s.fuss,s.pass,s.verein,s.verein_ok,s.team,s.grund,s.gemeldet,s.foto is not null foto,(k.test or v.test) test,v.code='TEST' beispiel,extract(epoch from s.geaendert)::bigint stand,
 v.name vname,v.slug vslug,v.team vteam, k.email,k.ausweis_am,k.ausweis_vorname,k.ausweis_nachname,k.ausweis_geb::text,
 f.id fid,f.email femail,f.zugestimmt,f.umfang,f.konto fkonto,f.bis fbis
 from tactico.spieler s join tactico.vereine v on v.id=s.verein join tactico.konten k on k.id=s.konto left join tactico.freigaben f on f.spieler=s.id`;
const volljaehrig=k=>!!k.ausweis_am&&alter(k.ausweis_geb)>=R.VOLLJAEHRIG;
const eigenerAusweis=s=>!s.kind&&volljaehrig(s)&&R.gleichePerson({vorname:s.ausweis_vorname,nachname:s.ausweis_nachname,geb:s.ausweis_geb},s);
// Ab 18 zählt der eigene Ausweis, darunter die Zustimmung von einem Elternteil mit Ausweis
const person=s=>eigenerAusweis(s)||!!s.zugestimmt;
const gilt=x=>!(x.test&&echt());
const online=s=>gilt(s)&&s.team=='ok'&&s.verein_ok=='ok'&&s.vteam=='ok'&&person(s);
const fuerAlle=s=>online(s)&&!s.kind&&(eigenerAusweis(s)||s.umfang=='oeffentlich');
const karte=s=>({id:s.id,n:s.kind?`${s.vorname} ${s.nachname[0]}.`:`${s.vorname} ${s.nachname}`,p:s.position,jg:s.geb.slice(0,4),c:s.vname,cid:s.vslug,l:s.liga,f:s.fuss,
 foto:s.foto?`/api/foto?id=${s.id}&v=${s.stand}`:'',spiele:null,nurVereine:s.kind||undefined});
const vereinKarte=v=>({id:v.slug,n:v.name,k:v.kuerzel,l:v.liga,v:v.verband,web:v.web,farbe:['#fff','#0A1138'],logo:v.haslogo?`/api/logo?id=${v.id}`:''});
const VEREIN='select id,konto,slug,name,web,liga,verband,kuerzel,logo is not null haslogo,wer,funktion,code,code_am,bis,team,grund,gemeldet,test from tactico.vereine';

const meinVerein=async k=>(await sql(VEREIN+' where konto=$1 order by erstellt desc limit 1',[k.id]))[0];
const vertritt=async k=>{ const v=await meinVerein(k); return v?.team=='ok'&&volljaehrig(k)?v:null; }; // geprüfter Verein und eigener Ausweis

// Alles, was jemand über das eigene Konto sieht
async function ich(k){
 if(!k) return null;
 const v=await meinVerein(k), rep=v?.team=='ok'&&volljaehrig(k);
 const s=await sql(SPIELER+' where s.konto=$1 or f.konto=$1 order by s.erstellt',[k.id]);
 const a=(await sql("select stand,grund from tactico.ausweise where konto=$1 order by erstellt desc limit 1",[k.id]))[0];
 const sicht=x=>({id:x.id,kind:x.kind,vorname:x.vorname,nachname:x.nachname,n:`${x.vorname} ${x.nachname}`,geb:x.geb,position:x.position,liga:x.liga,fuss:x.fuss,pass:x.pass,verein:x.vslug,c:x.vname,cid:x.vslug,
  foto:x.foto?`/api/foto?id=${x.id}&v=${x.stand}`:'',verein_ok:x.verein_ok,team:x.team,grund:x.grund,person:person(x),online:online(x),zugestimmt:!!x.zugestimmt,eltern:x.konto==k.id&&!x.kind?x.femail:null,unter18:alter(x.geb)<18});
 return {email:k.email,team:team().includes(k.email),test:k.test,ausweis:volljaehrig(k)?{ok:true,name:`${k.ausweis_vorname} ${k.ausweis_nachname}`}:{ok:false,stand:a?.stand,grund:a?.grund},
  spieler:s.filter(x=>x.konto==k.id&&!x.kind).map(sicht)[0]||null, kinder:s.filter(x=>x.kind&&x.konto==k.id||!x.kind&&x.fkonto==k.id).map(sicht),
  verein:v?{...vereinKarte(v),code:v.code,bis:v.bis.toLocaleDateString('de-CH',{timeZone:'Europe/Zurich'}),gesetzt:!!v.code_am,stand:v.team,grund:v.grund}:null,
  anfragen:rep?(await sql(SPIELER+' where s.verein=$1 and s.verein_ok is distinct from $2 and s.team is distinct from $2 order by s.verein_ok nulls first,s.erstellt',[v.id,'nein'])).map(x=>({ok:x.verein_ok=='ok',id:x.id,n:`${x.vorname} ${x.nachname}`,geb:x.geb,l:x.liga,p:x.position,pass:x.pass})):[]};
}
async function stand(k){
 const sieht=k&&await vertritt(k), l=(await sql(SPIELER+" where s.team='ok' and s.verein_ok='ok' order by s.erstellt desc")).filter(s=>fuerAlle(s)||(sieht&&online(s)));
 return {tactico:1,echt:echt(),test:probe(),fehlt:echt()||probe()?[]:fehlt(),vereine:(await sql(VEREIN+" where team='ok' order by name")).filter(gilt).map(vereinKarte),spieler:l.map(karte),ich:await ich(k)};
}

/* ---------- Ausweis ---------- */
// Merkt sich Name und Geburtsdatum. false = diese Person hat schon ein Konto
async function ausweisSpeichern(k,vorname,nachname,geb){
 const wer=createHmac('sha256',await bereit()).update([...`${vorname} ${nachname}`.toLowerCase().normalize('NFD').replace(/[^a-z ]/g,'').split(/\s+/)].sort().join(' ')+geb).digest('hex');
 try{ k=(await sql('update tactico.konten set ausweis_am=now(),ausweis_vorname=$2,ausweis_nachname=$3,ausweis_geb=$4,person=$5 where id=$1 returning *,ausweis_geb::text',[k.id,vorname,nachname,geb,wer]))[0]; }catch(e){ if(e.code!='23505') throw e; return false; }
 await kinderFreigeben(k); for(const x of await sql('select id from tactico.spieler where konto=$1',[k.id])) await melde(x.id); await meldeVerein(k); return true;
}
// Holt das Ergebnis bei Stripe, übernimmt Name und Geburtsdatum und lässt die Bilder dort löschen
async function ausweisStand(k){
 if(k.ausweis_am) return k;
 for(const a of await sql("select id from tactico.ausweise where konto=$1 and stand in('offen','laeuft') order by erstellt desc",[k.id])){
  const s=await dienste.ausweis.holen(a.id), setze=(stand,grund)=>sql('update tactico.ausweise set stand=$2,grund=$3 where id=$1',[a.id,stand,grund||null]);
  if(s.status=='processing') await setze('laeuft');
  else if(s.status=='canceled') await setze('nein');
  else if(s.status=='requires_input') await setze('offen',s.last_error?GRUND[s.last_error.code]||'Die Prüfung hat nicht geklappt. Bitte versuch es nochmals.':null);
  else if(s.status=='verified'){
   const o=s.verified_outputs||{}, d=o.dob;
   if(!d?.year&&Date.now()/1000-s.created>172800){ await setze('nein','Das Ergebnis ist abgelaufen. Bitte zeig deinen Ausweis nochmals.'); continue; } // Stripe gibt das Geburtsdatum nur 48 Stunden lang heraus
   if(!d?.year||!o.first_name||!o.last_name) throw new Error('Stripe liefert Name oder Geburtsdatum nicht. Dem Schlüssel fehlt das Recht «Recent Detailed Verification Results».');
   const geb=`${d.year}-${String(d.month).padStart(2,'0')}-${String(d.day).padStart(2,'0')}`;
   if(alter(geb)<R.VOLLJAEHRIG) await setze('nein','Das ist der Ausweis von jemandem unter 18. Diesen Schritt muss ein Erwachsener machen.');
   else if(await ausweisSpeichern(k,o.first_name,o.last_name,geb)) await setze('ok');
   else await setze('nein','Mit diesem Ausweis gibt es schon ein Konto. Bitte melde dich dort an.');
   await dienste.ausweis.loeschen(a.id).catch(e=>console.error(e.message));
   k=(await sql('select *,ausweis_geb::text from tactico.konten where id=$1',[k.id]))[0]; if(k.ausweis_am) break;
  }
 }
 return k;
}
const GRUND={consent_declined:'Du hast der Prüfung nicht zugestimmt. Ohne Ausweis geht es nicht weiter. Schreib uns, wenn du den Ausweis anders zeigen willst.',under_supported_age:'Diesen Schritt muss ein Erwachsener machen.',country_not_supported:'Dieser Ausweis wird nicht unterstützt. Bitte nimm einen anderen.',
 document_expired:'Der Ausweis ist abgelaufen. Bitte nimm einen gültigen.',document_type_not_supported:'Bitte nimm Identitätskarte, Pass oder Führerausweis.',document_unverified_other:'Der Ausweis war nicht gut lesbar. Bitte versuch es bei gutem Licht nochmals.',
 selfie_document_missing_photo:'Auf dem Ausweis fehlt das Foto. Bitte nimm einen anderen.',selfie_face_mismatch:'Das Gesicht passt nicht zum Ausweis. Bitte mach es selbst, mit deinem eigenen Ausweis.',selfie_manipulated:'Das Bild wurde nicht akzeptiert. Bitte mach ein echtes Foto mit der Kamera.',selfie_unverified_other:'Das Foto vom Gesicht hat nicht geklappt. Bitte versuch es bei gutem Licht nochmals.',abandoned:null};

/* ---------- Nachrichten ans Team, sobald etwas bereit ist ---------- */
async function melde(id){
 const s=(await sql(SPIELER+' where s.id=$1',[id]))[0]; if(!s||s.gemeldet||s.team||s.verein_ok!='ok'||!person(s)) return;
 await sql('update tactico.spieler set gemeldet=true where id=$1',[id]);
 for(const m of team()) await senden(m,'Ein Spieler wartet auf die Freigabe',['Verein und Ausweis sind bestätigt. Jetzt fehlt noch eure Kontrolle.',seite('#kontrolle')]);
}
async function meldeVerein(k){
 const v=await meinVerein(k); if(!v||v.gemeldet||v.team||!v.code_am||!volljaehrig(k)) return;
 await sql('update tactico.vereine set gemeldet=true where id=$1',[v.id]);
 for(const m of team()) await senden(m,'Ein Verein wartet auf die Freigabe',[`${v.name} (${v.web}): Code und Ausweis sind bestätigt. Jetzt fehlt noch eure Kontrolle.`,seite('#kontrolle')]);
}
let heimat='';
const seite=h=>heimat+'/'+h;

/* ---------- Bilder ---------- */
function bild(b64,max){ // nur echte JPG, PNG oder WebP
 const b=Buffer.from(String(b64||'').replace(/^data:[^,]*,/,''),'base64');
 const art=b[0]==0xff&&b[1]==0xd8?'image/jpeg':b.subarray(1,4).toString()=='PNG'?'image/png':b.subarray(8,12).toString()=='WEBP'?'image/webp':null;
 if(!art) stop('Diese Datei ist kein Bild.'); if(b.length>max) stop('Das Bild ist zu gross.');
 return b;
}
const bildart=b=>b[0]==0xff?'image/jpeg':b[0]==0x89?'image/png':'image/webp';

async function aufraeumen(){ // höchstens einmal am Tag
 const r=await sql("insert into tactico.einstellungen values('geputzt',now()::text) on conflict(name) do update set wert=excluded.wert where tactico.einstellungen.wert::timestamptz<now()-interval '1 day' returning 1"); if(!r.length) return;
 if(echt()){ await sql('delete from tactico.vereine where test or konto in(select id from tactico.konten where test)'); await sql('delete from tactico.konten where test'); } // Testdaten
 await sql("delete from tactico.codes where bis<now()"); await sql("delete from tactico.sitzungen where bis<now()"); await sql("delete from tactico.grenzen where zeit<now()-interval '2 days'");
 await sql("delete from tactico.vereine where (team is null and code_am is null and bis<now()) or (team='nein' and erstellt<now()-interval '90 days')");
 // Ergebnisse abholen von Leuten, die nach der Prüfung nicht zurückgekommen sind
 for(const k of await sql("select *,ausweis_geb::text from tactico.konten where id in(select konto from tactico.ausweise where stand in('offen','laeuft') and erstellt>now()-interval '7 days') limit 20")) await ausweisStand(k).catch(e=>console.error(e.message));
 // Halbfertige Profile nach 60 Tagen löschen, abgebrochene Ausweis-Prüfungen nach 7 Tagen
 await sql("delete from tactico.spieler s where s.team is distinct from 'ok' and s.geaendert<now()-interval '60 days'");
 for(const a of await sql("select id from tactico.ausweise where stand<>'ok' and erstellt<now()-interval '7 days' limit 20")){ await dienste.ausweis.loeschen(a.id).catch(e=>console.error(e.message)); await sql('delete from tactico.ausweise where id=$1',[a.id]); }
 await sql("delete from tactico.konten k where erstellt<now()-interval '60 days' and not exists(select 1 from tactico.spieler where konto=k.id) and not exists(select 1 from tactico.vereine where konto=k.id) and not exists(select 1 from tactico.freigaben where konto=k.id) and not(k.email=any($1)) and not exists(select 1 from tactico.sitzungen where konto=k.id)",[team()]);
 // Wer sich zwei Jahre nicht anmeldet, wird gewarnt und einen Monat später gelöscht. Geprüfte Vereine bleiben
 const still="k.zuletzt<now()-interval '2 years' and not(k.email=any($1)) and not exists(select 1 from tactico.vereine where konto=k.id and team='ok')";
 for(const k of await sql(`update tactico.konten k set gewarnt=now() where k.id in(select k.id from tactico.konten k where gewarnt is null and ${still} limit 20) returning email`,[team()]))
  await senden(k.email,'Brauchst du dein Konto noch?',['Du hast dich seit zwei Jahren nicht mehr bei Tactico angemeldet. Darum löschen wir dein Konto und alle Angaben in 30 Tagen.','Willst du es behalten? Dann melde dich einfach einmal an.',seite('#konto')]);
 await sql(`delete from tactico.konten k where gewarnt<now()-interval '30 days' and ${still}`,[team()]);
 await sql("delete from tactico.protokoll where zeit<now()-interval '2 years'");
}

/* ---------- Eltern ---------- */
// Neuer Link für die Eltern. Eine alte Zustimmung gilt ab hier nicht mehr
async function elternLink(q,spieler,email){
 const t=randomBytes(32).toString('base64url');
 await q(`insert into tactico.freigaben(spieler,email,hash,umfang,bis) values($1,$2,$3,'oeffentlich',now()+interval '14 days')
  on conflict(spieler) do update set email=excluded.email,hash=excluded.hash,bis=excluded.bis,konto=null,zugestimmt=null,fassung=null,umfang='oeffentlich'`,[spieler,email,sha(t)]);
 return t;
}
async function elternMail(t,name,email){
 await grenze('eltern '+sha(email),5,1440);
 await mail(email,`${name} möchte ein Profil auf Tactico`,[`Auf Tactico.ch zeigen sich Spieler aus dem Schweizer Amateurfussball. ${name} hat dich als Elternteil angegeben, denn unter 18 geht das nur mit deiner Zustimmung.`,
  `Im Eltern-Portal siehst du, was öffentlich wäre. Dort zeigst du kurz deinen Ausweis und entscheidest:`,seite('#eltern-'+t),{klein:`Der Link gilt 14 Tage. Ohne deine Zustimmung wird nichts veröffentlicht. Kennst du ${name} nicht? Dann ignoriere diese E-Mail einfach.`}],{warum:'Du bekommst diese E-Mail, weil dich jemand als Elternteil angegeben hat.'});
}
const freigabe=async t=>(await sql(SPIELER+' where f.hash=$1 and f.bis>now()',[sha(String(t||''))]))[0]||stop('Dieser Link ist abgelaufen oder wurde schon benutzt. Dein Kind kann dir in seinem Konto einen neuen schicken.',404);

/* ---------- Alle Aufrufe ---------- */
const offen={ // ohne Anmeldung
 async stand({k}){ await aufraeumen().catch(e=>console.error(e.message)); return stand(k); },
 async code({d,ip,antwort}){
  const email=text(d.email).toLowerCase(); if(!R.mailOk(email)) stop('Bitte eine gültige E-Mail angeben.');
  if(!darf(email)) stop('Die Anmeldung ist noch nicht offen.',503);
  await grenze('code '+sha(email),5,60); await grenze('ip '+ip,20,60);
  const c=String(randomInt(1e6)).padStart(6,'0');
  await sql("insert into tactico.codes values($1,$2,0,now()+interval '10 minutes') on conflict(email) do update set hash=excluded.hash,versuche=0,bis=excluded.bis",[email,createHmac('sha256',await bereit()).update(email+c).digest('hex')]);
  await mail(email,`${c} ist dein Tactico-Code`,['Mit diesem Code meldest du dich bei Tactico an:',{code:c},'Der Code gilt 10 Minuten. Gib ihn nie weiter. Wir fragen dich nie danach.',{klein:'Du wolltest dich nicht anmelden? Dann musst du nichts tun. Ohne den Code kommt niemand in dein Konto.'}],
   {titel:'Dein Anmeldecode',vorschau:`${c} ist dein Code. Er gilt 10 Minuten.`,warum:'Du bekommst diese E-Mail, weil sich jemand mit dieser Adresse bei Tactico anmelden will.'}).catch(e=>{ if(e instanceof Fehler) throw e; console.error(e.message);stop('Die E-Mail konnte nicht verschickt werden. Bitte versuch es später nochmals.',502);});
  return {logs:probe()&&!process.env.RESEND_API_KEY||undefined};
 },
 async anmelden({d,antwort}){
  const email=text(d.email).toLowerCase(), c=(await sql('update tactico.codes set versuche=versuche+1 where email=$1 and bis>now() returning *',[email]))[0];
  if(!c||c.versuche>5) stop('Der Code ist abgelaufen. Bitte fordere einen neuen an.');
  if(c.hash!=createHmac('sha256',await bereit()).update(email+text(d.code).replace(/\D/g,'')).digest('hex')) stop('Der Code stimmt nicht.');
  await sql('delete from tactico.codes where email=$1',[email]);
  const k=await kontoFuer(email); await sitzung(antwort,k.id); return stand(k);
 },
 async melden({d,ip}){
  await grenze('meldung '+ip,10,60);
  const s=d.art=='verein'?(await sql("select slug ziel,name from tactico.vereine where slug=$1 and team is distinct from 'nein'",[text(d.id)]))[0]:(await sql("select id::text ziel,vorname||' '||nachname name from tactico.spieler where id=$1",[uuid(d.id)]))[0];
  if(!s) stop('Nicht gefunden.',404);
  await sql('insert into tactico.meldungen(art,ziel,name) values($1,$2,$3)',[d.art=='verein'?'verein':'spieler',s.ziel,s.name]); return {};
 },
 async frei({d,ip}){ // Ist der Verein noch frei?
  await grenze('frei '+ip,60,10);
  return {v:(await sql("select name n,web,team='ok' ok from tactico.vereine where team is distinct from 'nein' and (kern=$1 or web=$2) limit 1",[R.kern(d.name)||'-',R.domain(d.web)]))[0]||null};
 },
 async 'eltern/ansehen'({d}){
  const s=await freigabe(d.token); return {id:s.id,n:`${s.vorname} ${s.nachname}`,vorname:s.vorname,jg:s.geb.slice(0,4),p:s.position,c:s.vname,l:s.liga,f:s.fuss,zugestimmt:!!s.zugestimmt};
 },
 async 'eltern/oeffnen'({d,k,antwort}){ // Der Link kam per E-Mail, damit ist die Adresse bestätigt
  const s=await freigabe(d.token); if(s.zugestimmt) stop('Das Profil ist schon freigegeben.');
  if(!k||k.id==s.konto){ k=await kontoFuer(s.femail); await sitzung(antwort,k.id); }
  await sql('update tactico.freigaben set konto=$2 where id=$1',[s.fid,k.id]); return stand(k);
 }
};
const angemeldet={
 async abmelden({k,schluessel,antwort}){ await sql('delete from tactico.sitzungen where hash=$1',[schluessel]); antwort.cookie='__Host-tactico=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'; return stand(null); },
 async spieler({d,k}){ // anlegen oder ändern
  const kind=!!d.kind, f=R.pruefeSpieler(d,{kind,mail:k.email}); if(f.length) stop(f);
  const v=(await sql("select id,konto,name from tactico.vereine where slug=$1 and team='ok' and(not test or $2)",[text(d.verein),!echt()]))[0]||stop('Bitte den Verein aus der Liste wählen.');
  const alt=d.id?(await sql(SPIELER+' where s.id=$1 and s.konto=$2 and s.kind=$3',[uuid(d.id),k.id,kind]))[0]||stop('Nicht gefunden.',404):null;
  if(kind&&!alt&&(await sql('select count(*)::int n from tactico.spieler where konto=$1',[k.id]))[0].n>=6) stop('Mehr als 6 Profile pro Konto gehen nicht.');
  const foto=kind?null:d.foto?bild(d.foto,7e5):alt?.foto?undefined:stop('Bitte lade ein Bild hoch.');
  await grenze('spieler '+k.id,10,60);
  const w=[text(d.vorname),text(d.nachname),d.geb,v.id,d.position,d.liga,d.fuss,R.passNr(d.pass)];
  const eltern=!kind&&alter(d.geb)<R.VOLLJAEHRIG&&text(d.eltern).toLowerCase(); let id, link, hinweis;
  try{ await gemeinsam(async q=>{
   id=(alt?await q(`update tactico.spieler set vorname=$1,nachname=$2,geb=$3,verein=$4,position=$5,liga=$6,fuss=$7,pass=$8,foto=coalesce($9,foto),verein_ok=null,team=null,grund=null,gemeldet=false,geaendert=now(),einwilligung=now(),fassung=$11 where id=$10 returning id`,[...w,foto??null,alt.id,R.EINWILLIGUNG])
    :await q('insert into tactico.spieler(vorname,nachname,geb,verein,position,liga,fuss,pass,foto,konto,kind,einwilligung,fassung) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,now(),$12) returning id',[...w,foto,k.id,kind,R.EINWILLIGUNG]))[0].id;
   if(eltern) link=await elternLink(q,id,eltern);
   else if(kind) await q(`insert into tactico.freigaben(spieler,email,konto,umfang,fassung,zugestimmt,bis) values($1,$2,$3,'vereine',$4,case when $5 then now() end,now()+interval '60 days')
    on conflict(spieler) do update set zugestimmt=excluded.zugestimmt,fassung=excluded.fassung`,[id,k.email,k.id,R.EINWILLIGUNG,volljaehrig(k)]);
   else await q('delete from tactico.freigaben where spieler=$1',[id]);
  }); }catch(e){ if(e.code!='23505') throw e; stop(e.constraint=='spieler_selbst'?'Du hast schon ein Profil. Du kannst es in deinem Konto ändern.':'Mit dieser Registriernummer gibt es schon ein Profil. Bist du das nicht? Dann melde dich bei deinem Verein.'); }
  if(link) await elternMail(link,text(d.vorname)+' '+text(d.nachname),eltern).catch(e=>{ console.error(e.message); hinweis='Die E-Mail an deine Eltern ging nicht raus. Schick sie in deinem Konto nochmals.'; });
  const rep=(await sql('select email from tactico.konten where id=$1',[v.konto]))[0];
  if(rep) await senden(rep.email,`${v.name}: Ein Spieler wartet auf eure Bestätigung`,['Jemand möchte sich auf Tactico als Spieler von eurem Verein zeigen. Bitte bestätigt in eurem Konto, ob das stimmt:',seite('#konto')]);
  return {...await stand(k),id,hinweis};
 },
 async 'spieler/loeschen'({d,k}){ const r=await sql('delete from tactico.spieler where id=$1 and konto=$2 returning id',[uuid(d.id),k.id]); if(!r.length) stop('Nicht gefunden.',404); return stand(k); },
 async ausweis({d,k}){ // Link zur Prüfung bei Stripe
  if(k.ausweis_am) return stand(k);
  const braucht=(await sql("select 1 from tactico.spieler where konto=$1 union select 1 from tactico.vereine where konto=$1 and code_am is not null union select 1 from tactico.freigaben where konto=$1 and bis>now()",[k.id])).length; // jede Prüfung kostet
  if(!braucht) stop('Den Ausweis brauchst du erst, wenn du ein Profil oder einen Verein angemeldet hast.');
  const eigen=(await sql('select geb::text from tactico.spieler where konto=$1 and not kind',[k.id]))[0];
  if(eigen&&alter(eigen.geb)<R.VOLLJAEHRIG) stop('Unter 18 brauchst du keinen Ausweis. Deine Eltern bestätigen dich mit ihrem.');
  if(!d.ja) stop('Bitte bestätige zuerst, dass du mit der Prüfung einverstanden bist.'); // Gesichtsdaten sind besonders geschützt und brauchen ein ausdrückliches Ja
  if(!stripeDa()) return k.test&&probe()?{url:'#ausweis-vorschau'}:stop('Die Ausweis-Prüfung ist noch nicht eingerichtet.');
  const a=(await sql("select id from tactico.ausweise where konto=$1 and stand='offen' order by erstellt desc limit 1",[k.id]))[0];
  if(a){ const s=await dienste.ausweis.holen(a.id); if(s.status=='requires_input'&&s.url) return {url:s.url}; }
  await grenze('ausweis '+k.id,4,43200);
  const s=await dienste.ausweis.neu(k.id,seite(d.eltern?'#eltern':'#konto'));
  await sql('insert into tactico.ausweise(id,konto,einwilligung,fassung) values($1,$2,now(),$3)',[s.id,k.id,R.EINWILLIGUNG]); return {url:s.url};
 },
 async 'vs-ausweis'({d,k}){ // nur im Testbetrieb ohne Stripe: So könnte die Prüfung ausgehen
  if(!probe()||stripeDa()||!k.test) stop('Nicht gefunden.',404); if(k.ausweis_am) return stand(k);
  const s=(await sql('select vorname,nachname,geb::text from tactico.spieler where konto=$1 and not kind',[k.id]))[0], v=await meinVerein(k), w=text(v?.wer).split(' ');
  const wer=s&&alter(s.geb)>=18?[s.vorname,s.nachname,s.geb]:w[1]?[w[0],w.slice(1).join(' '),'1980-04-12']:[k.email.split('@')[0].replace(/[^a-z]+/gi,' ').trim()||'Test','Beispiel','1980-04-12'];
  const nein=g=>sql('insert into tactico.ausweise(id,konto,stand,grund) values($1,$2,$3,$4)',['test_'+randomBytes(9).toString('hex'),k.id,'nein',g]);
  if(d.wie=='jung') await nein('Das ist der Ausweis von jemandem unter 18. Diesen Schritt muss ein Erwachsener machen.');
  else if(d.wie=='name'&&!s) await nein('Das Gesicht passt nicht zum Ausweis. Bitte mach es selbst, mit deinem eigenen Ausweis.');
  else if(!await ausweisSpeichern(k,...(d.wie=='name'?['Andere','Person '+k.email.split('@')[0],'1990-01-01']:wer))) await nein('Mit diesem Ausweis gibt es schon ein Konto. Bitte melde dich dort an.');
  return stand((await sql('select *,ausweis_geb::text from tactico.konten where id=$1',[k.id]))[0]);
 },
 async 'ausweis/stand'({k}){ await grenze('stand '+k.id,120,60); return stand(await ausweisStand(k)); },
 async 'eltern/zustimmen'({d,k}){
  const s=(await sql(SPIELER+' where s.id=$1 and f.konto=$2 and not s.kind and f.zugestimmt is null and f.bis>now()',[uuid(d.id),k.id]))[0]||stop('Dieser Link ist abgelaufen. Dein Kind kann dir in seinem Konto einen neuen schicken.',404);
  if(!volljaehrig(k)) stop('Bitte zeig zuerst deinen Ausweis.');
  if(s.konto==k.id) stop('Diesen Schritt muss ein Elternteil machen.');
  if(!d.sorge||!d.ja) stop('Bitte beide Punkte bestätigen.');
  if((await sql('select count(*)::int n from tactico.freigaben where konto=$1',[k.id]))[0].n>=6) stop('Mehr als 6 Kinder pro Konto gehen nicht.');
  await sql('update tactico.freigaben set konto=$2,zugestimmt=now(),fassung=$3,hash=null where id=$1',[s.fid,k.id,R.EINWILLIGUNG]);
  await notiz(k.id,'eltern-ja',s.id); await senden(s.email,'Dein Elternteil hat zugestimmt',['Dein Profil auf Tactico ist von deinen Eltern freigegeben. Den Rest siehst du in deinem Konto:',seite('#konto')]);
  await melde(s.id); return stand(k);
 },
 async 'eltern/zurueck'({d,k}){ // Zustimmung zurückziehen: sofort offline
  const s=(await sql(SPIELER+' where s.id=$1 and f.konto=$2',[uuid(d.id),k.id]))[0]||stop('Nicht gefunden.',404);
  if(s.kind) await sql('delete from tactico.spieler where id=$1',[s.id]);
  else{ if(alter(s.geb)>=R.VOLLJAEHRIG) stop(`${s.vorname} ist volljährig und entscheidet jetzt selbst.`);
   await sql('update tactico.freigaben set zugestimmt=null,konto=null,hash=null where id=$1',[s.fid]); await sql('update tactico.spieler set team=null,gemeldet=false where id=$1',[s.id]);
   await senden(s.email,'Dein Profil ist nicht sichtbar',['Deine Eltern haben nicht zugestimmt oder ihre Zustimmung zurückgezogen. Dein Profil auf Tactico ist darum nicht sichtbar.']); }
  await notiz(k.id,'eltern-zurueck',s.id); return stand(k);
 },
 async 'eltern/nochmal'({d,k}){
  const s=(await sql(SPIELER+' where s.konto=$1 and not s.kind',[k.id]))[0]; if(!s||s.zugestimmt||alter(s.geb)>=R.VOLLJAEHRIG) stop('Nicht nötig.');
  const mail=text(d.eltern||s.femail).toLowerCase(); if(!R.mailOk(mail)||mail==k.email) stop('Bitte die E-Mail deiner Eltern angeben.');
  await elternMail(await elternLink(sql,s.id,mail),`${s.vorname} ${s.nachname}`,mail).catch(e=>{ if(e instanceof Fehler) throw e; console.error(e.message); stop('Die E-Mail konnte nicht verschickt werden. Bitte versuch es später nochmals.',502); }); return stand(k);
 },
 async verein({d,k}){
  const f=R.pruefeVerein(d); if(f.length) stop(f);
  await grenze('verein '+k.id,5,1440);
  await sql("delete from tactico.vereine where team is null and code_am is null and bis<now()"); // abgelaufene Reservationen geben den Namen frei
  const name=text(d.name), code='TACTICO-'+[...randomBytes(8)].map(z=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[z%32]).join('');
  const slug=name.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  try{ await sql("insert into tactico.vereine(konto,slug,name,kern,web,liga,verband,kuerzel,logo,wer,funktion,code,test,bis) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,now()+interval '7 days')",
   [k.id,slug,name,R.kern(name),R.domain(d.web),d.liga,d.verband,R.kuerzel(name),d.logo?bild(d.logo,3e5):null,text(d.wer),d.funktion,code,!echt()]); }
  catch(e){ if(e.code!='23505') throw e; stop(e.constraint=='vereine_konto'?'Du hast schon einen Verein angemeldet.':'Dieser Verein ist schon vergeben.'); }
  return stand(k);
 },
 async 'verein/code'({k}){
  const v=await meinVerein(k); if(!v||v.team) stop('Nicht gefunden.',404);
  if(!v.code_am){ await grenze('website '+k.id,20,60);
   const r=await dienste.codeAufWebsite(v.web,v.code); if(!r.da&&!(v.test&&probe())) stop(r.erreicht?`Wir haben den Code auf ${v.web} noch nicht gefunden. Setzt ihn auf die Startseite, auf «Kontakt» oder ins Impressum und versucht es nochmals.`:`Wir konnten ${v.web} nicht öffnen. Stimmt die Adresse?`);
   await sql('update tactico.vereine set code_am=now() where id=$1',[v.id]); await meldeVerein(k); }
  return stand(k);
 },
 async 'verein/weg'({k}){ const v=await meinVerein(k); if(!v) stop('Nicht gefunden.',404); if(v.team=='ok') stop('Einen geprüften Verein entfernen wir von Hand, weil Spieler daran hängen. Bitte schreib uns.'); await sql('delete from tactico.vereine where id=$1',[v.id]); return stand(k); },
 async 'verein/spieler'({d,k}){ // Der Verein bestätigt: gehört zu uns oder nicht
  const v=await vertritt(k)||stop('Das darf nur ein geprüfter Verein.',403);
  const s=(await sql('update tactico.spieler set verein_ok=$3,team=case when $3=$4 then team end where id=$1 and verein=$2 and (verein_ok is null or $3=$5) returning id,konto,vorname',[uuid(d.id),v.id,d.ok?'ok':'nein','ok','nein']))[0]||stop('Nicht gefunden.',404);
  await notiz(k.id,'verein-'+(d.ok?'ja':'nein'),s.id);
  if(d.ok) await melde(s.id); else { const e=(await sql('select email from tactico.konten where id=$1',[s.konto]))[0]; await senden(e.email,`${v.name} hat das Profil nicht bestätigt`,[`${v.name} hat angegeben, dass ${s.vorname} nicht zum Verein gehört. Stimmen Verein, Name und Registriernummer? Du kannst die Angaben im Konto ändern:`,seite('#konto')]); }
  return stand(k);
 },
 async 'konto/loeschen'({k,antwort}){ // alles weg, auch bei Stripe
  for(const a of await sql("select id from tactico.ausweise where konto=$1 and stand<>'ok'",[k.id])) await dienste.ausweis.loeschen(a.id).catch(e=>console.error(e.message));
  await gemeinsam(async q=>{ await q("delete from tactico.vereine where konto=$1 and team is distinct from 'ok'",[k.id]); await q('update tactico.vereine set wer=null,funktion=null where konto=$1',[k.id]); await q('delete from tactico.konten where id=$1',[k.id]); });
  antwort.cookie='__Host-tactico=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'; return stand(null);
 }
};
// Eltern, die ihr Kind vor dem Ausweis angemeldet haben: Mit dem Ausweis gilt die Zustimmung
async function kinderFreigeben(k){
 if(!volljaehrig(k)) return;
 for(const f of await sql("update tactico.freigaben f set zugestimmt=now() from tactico.spieler s where s.id=f.spieler and s.kind and f.konto=$1 and f.zugestimmt is null returning f.spieler",[k.id])) await melde(f.spieler);
}
const nurTeam={
 async kontrolle(){
  const v=await sql(`select v.id,v.slug,v.name,v.web,v.liga,v.verband,v.kuerzel,v.logo is not null haslogo,v.wer,v.funktion,v.code,v.team,v.grund,k.email,k.ausweis_am,k.ausweis_vorname,k.ausweis_nachname,k.ausweis_geb::text from tactico.vereine v left join tactico.konten k on k.id=v.konto where v.code_am is not null and v.code<>'TEST' order by v.team nulls first,v.erstellt desc limit 100`);
  const s=await sql(SPIELER+' order by s.team nulls first,s.erstellt desc limit 200');
  return {fehlt:fehlt(),test:probe(),
   vereine:v.map(x=>({...vereinKarte(x),uid:x.id,wer:`${x.wer||'gelöscht'}${x.funktion?', '+x.funktion:''}`,mail:x.email||'',code:x.code,ausweis:volljaehrig(x)?`${x.ausweis_vorname} ${x.ausweis_nachname}`:null,stand:x.team,bereit:volljaehrig(x)})),
   spieler:s.map(x=>({id:x.id,n:`${x.vorname} ${x.nachname}`,kind:x.kind,p:x.position,geb:x.geb,c:x.vname,l:x.liga,pass:x.pass,foto:x.foto?`/api/foto?id=${x.id}&v=${x.stand}`:'',verein_ok:x.verein_ok,beispiel:x.beispiel,person:person(x),unter18:alter(x.geb)<18,stand:x.team,bereit:x.verein_ok=='ok'&&person(x)})),
   meldungen:await sql('select id::int,art,name from tactico.meldungen order by id desc limit 100')};
 },
 // Nur im Testbetrieb: drei Beispielvereine zum Ausprobieren, und ihre Bestätigung per Klick
 async beispiele(){
  if(!probe()) stop('Nicht gefunden.',404);
  for(const [n,l,v,web] of [['FC Musterdorf','3. Liga','Aargau','fcmusterdorf.test.ch'],['SC Beispielstadt','2. Liga','Aargau','scbeispielstadt.test.ch'],['SV Muster','4. Liga','Solothurn','svmuster.test.ch']])
   await sql("insert into tactico.vereine(slug,name,kern,web,liga,verband,kuerzel,code,code_am,bis,team,test) values($1,$2,$3,$4,$5,$6,$7,'TEST',now(),now(),'ok',true) on conflict do nothing",[n.toLowerCase().replace(/ /g,'-'),n,R.kern(n),web,l,v,R.kuerzel(n)]);
  return nurTeam.kontrolle();
 },
 async 'vs-verein'({d}){ if(!probe()) stop('Nicht gefunden.',404); await sql("update tactico.spieler s set verein_ok='ok' from tactico.vereine v where v.id=s.verein and v.test and s.id=$1 and s.verein_ok is null",[uuid(d.id)]); await melde(d.id); return nurTeam.kontrolle(); },
 async 'kontrolle/ausweis'({d,k}){ // Wer den Ausweis nicht online zeigen will, zeigt ihn dem Team im Videoanruf
  const z=(await sql('select * from tactico.konten where email=$1',[text(d.email).toLowerCase()]))[0]||stop('Zu dieser E-Mail gibt es kein Konto.');
  if(z.ausweis_am) stop('Dieses Konto hat schon einen Ausweis gezeigt.'); if(z.id==k.id) stop('Den eigenen Ausweis muss jemand anderes vom Team bestätigen.');
  if(!R.nameOk(d.vorname)||!R.nameOk(d.nachname)||R.alter(d.geb)===null) stop('Bitte Vorname, Nachname und Geburtsdatum vom Ausweis abschreiben.');
  if(alter(d.geb)<R.VOLLJAEHRIG) stop('Das ist der Ausweis von jemandem unter 18. Diesen Schritt muss ein Erwachsener machen.');
  if(!await ausweisSpeichern(z,text(d.vorname),text(d.nachname),d.geb)) stop('Mit diesem Ausweis gibt es schon ein Konto.');
  await notiz(k.id,'ausweis-von-hand',z.id); await senden(z.email,'Dein Ausweis ist bestätigt',['Danke für den Videoanruf. Den Stand siehst du in deinem Konto:',seite('#konto')]); return nurTeam.kontrolle();
 },
 async 'kontrolle/entscheid'({d,k}){
  if(d.art=='meldung'){ await sql('delete from tactico.meldungen where id=$1',[+d.id||0]); return nurTeam.kontrolle(); }
  const wert=d.wert=='ok'?'ok':d.wert=='nein'?'nein':null, grund=wert=='nein'?text(d.grund).slice(0,300)||null:null;
  if(d.art=='verein'){
   const v=(await sql('select v.*,k.email,k.ausweis_am,k.ausweis_geb::text from tactico.vereine v left join tactico.konten k on k.id=v.konto where v.id=$1',[uuid(d.id)]))[0]||stop('Nicht gefunden.',404);
   if(wert=='ok'&&(!v.code_am||!volljaehrig(v))) stop('Code oder Ausweis fehlt noch.');
   if(wert=='ok'&&!R.CHECKS_VEREIN.every((x,i)=>d.haken?.[i])) stop('Bitte zuerst alle Punkte abhaken.');
   await sql('update tactico.vereine set team=$2,grund=$3 where id=$1',[v.id,wert,grund]).catch(e=>{ if(e.code=='23505') stop('Der Name oder die Website ist inzwischen vergeben.'); throw e; });
   if(wert&&v.email) await senden(v.email,wert=='ok'?`${v.name} ist verifiziert`:`${v.name}: Antrag abgelehnt`,[wert=='ok'?'Euer Verein hat jetzt das Häkchen. Eure Spieler können ab sofort ein Profil erstellen, und ihr bestätigt sie in eurem Konto.':'Wir konnten den Antrag nicht bestätigen.'+(grund?' Grund: '+grund:''),seite('#konto')]);
  }else{
   const s=(await sql(SPIELER+' where s.id=$1',[uuid(d.id)]))[0]||stop('Nicht gefunden.',404);
   if(wert=='ok'&&(s.verein_ok!='ok'||!person(s))) stop('Verein, Ausweis oder Eltern fehlen noch.');
   if(wert=='ok'&&!R.CHECKS_SPIELER(s.foto).every((x,i)=>d.haken?.[i])) stop('Bitte zuerst alle Punkte abhaken.');
   await sql('update tactico.spieler set team=$2,grund=$3 where id=$1',[s.id,wert,grund]).catch(e=>{ if(e.code=='23505') stop('Die Registriernummer ist inzwischen vergeben.'); throw e; });
   if(wert) await senden(s.email,wert=='ok'?'Das Profil ist freigegeben':'Das Profil wurde abgelehnt',[wert=='ok'?`${s.vorname} ist jetzt auf Tactico${s.kind?', sichtbar nur für geprüfte Vereine':''}.`:'Etwas an den Angaben oder am Bild stimmt nicht.'+(grund?' Grund: '+grund:'')+' Du kannst es im Konto ändern und nochmals schicken.',seite('#konto')]);
  }
  await notiz(k.id,`${d.art=='verein'?'verein':'spieler'}-${wert||'offen'}`,d.id); return nurTeam.kontrolle();
 }
};

/* ---------- Auskunft: alles, was wir über jemanden haben, als Datei (Art. 25 und 28 DSG) ---------- */
async function daten(k){
 await grenze('daten '+k.id,10,60); const bild=b=>b?`data:${bildart(b)};base64,${b.toString('base64')}`:null;
 const {person,...konto}=k, alle=await sql('select s.*,s.geb::text,v.name verein_name from tactico.spieler s join tactico.vereine v on v.id=s.verein where s.konto=$1',[k.id]);
 return {erstellt_am:new Date().toISOString(),hinweis:'Das ist alles, was Tactico über dich gespeichert hat. So verwenden wir es: '+seite('#datenschutz'),konto,
  ausweis_pruefungen:await sql('select stand,grund,erstellt,einwilligung,fassung from tactico.ausweise where konto=$1 order by erstellt',[k.id]),
  profile:alle.map(({foto,...x})=>({...x,foto:bild(foto)})),
  zustimmungen_als_elternteil:await sql("select s.vorname,s.nachname,f.umfang,f.fassung,f.zugestimmt,f.erstellt from tactico.freigaben f join tactico.spieler s on s.id=f.spieler where f.konto=$1",[k.id]),
  vereine:(await sql('select name,web,liga,verband,wer,funktion,team,grund,erstellt,logo from tactico.vereine where konto=$1',[k.id])).map(({logo,...x})=>({...x,logo:bild(logo)})),
  entscheide:await sql('select was,ziel,zeit from tactico.protokoll where konto=$1 order by zeit',[k.id]),angemeldete_geraete:(await sql('select count(*)::int n from tactico.sitzungen where konto=$1 and bis>now()',[k.id]))[0].n};
}

/* ---------- Eingang ---------- */
const antworten=(d,status=200,kopf={})=>new Response(d instanceof Uint8Array?d:JSON.stringify(d),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...kopf}});
async function bildHolen(pfad,id,k){
 id=uuid(id); const aus=(b,offen)=>antworten(new Uint8Array(b),200,{'content-type':bildart(b),'cache-control':offen?'public, max-age=300':'private, no-store','content-security-policy':"default-src 'none'"});
 if(pfad=='logo'){ const v=(await sql('select logo,konto,team from tactico.vereine where id=$1',[id]))[0]; if(!v?.logo||(v.team!='ok'&&v.konto!=k?.id&&!team().includes(k?.email))) stop('Nicht gefunden.',404); return aus(v.logo,v.team=='ok'); }
 const s=(await sql(SPIELER+' where s.id=$1',[id]))[0], alle=s&&fuerAlle(s);
 if(!s?.foto||!(alle||k&&(s.konto==k.id||s.fkonto==k.id||team().includes(k.email)))) stop('Nicht gefunden.',404);
 return aus((await sql('select foto from tactico.spieler where id=$1',[id]))[0].foto,alle);
}
async function fetchApi(req){
 const u=new URL(req.url), pfad=(u.searchParams.get('pfad')||u.pathname.replace(/^\/api\/?/,'')).replace(/\/$/,''), host=req.headers.get('x-forwarded-host')||req.headers.get('host')||u.host;
 try{
  if(!adresse()) return pfad=='stand'?antworten({tactico:1,echt:false,test:false,fehlt:fehlt(),vereine:[],spieler:[],ich:null}):antworten({fehler:['Die Anmeldung ist noch nicht offen.']},503);
  heimat=process.env.SEITE||(process.env.VERCEL_ENV=='production'&&process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:(/^(localhost|127\.)/.test(host)?'http://':'https://')+host);
  await bereit();
  const cookie=/(?:^|;\s*)__Host-tactico=([\w-]{43})/.exec(req.headers.get('cookie')||'')?.[1], schluessel=cookie&&sha(cookie);
  const k=cookie&&(await sql('select k.*,k.ausweis_geb::text from tactico.sitzungen s join tactico.konten k on k.id=s.konto where s.hash=$1 and s.bis>now() and not(k.test and $2)',[schluessel,echt()]))[0]||null;
  if(req.method=='GET'){
   if(pfad=='stand') return antworten(await offen.stand({k}));
   if(pfad=='daten') return antworten(await daten(k||stop('Bitte melde dich zuerst an.',401)),200,{'content-disposition':'attachment; filename="tactico-meine-daten.json"'});
   if(pfad=='foto'||pfad=='logo') return await bildHolen(pfad,u.searchParams.get('id'),k);
   stop('Nicht gefunden.',404);
  }
  if(req.method!='POST') stop('Nicht erlaubt.',405);
  // Nur Aufrufe von der eigenen Seite
  let her; try{her=new URL(req.headers.get('origin')).host;}catch(e){}
  if(her!=host||!/^application\/json/.test(req.headers.get('content-type')||'')) stop('Nicht erlaubt.',403);
  const roh=await req.text(); if(roh.length>1.5e6) stop('Das ist zu gross.',413);
  let d; try{d=JSON.parse(roh||'{}');}catch(e){stop('Ungültig.');} if(!d||typeof d!='object'||Object.entries(d).some(([n,x])=>n=='haken'?!Array.isArray(x):x&&typeof x=='object')) stop('Ungültig.');
  const f=Object.hasOwn(offen,pfad)?offen[pfad]:Object.hasOwn(angemeldet,pfad)?(k?angemeldet[pfad]:stop('Bitte melde dich zuerst an.',401)):Object.hasOwn(nurTeam,pfad)?(k&&team().includes(k.email)?nurTeam[pfad]:stop('Nur für das Team.',403)):stop('Nicht gefunden.',404);
  if(angemeldet[pfad]==f&&!darf(k.email)&&!/abmelden|loeschen|zurueck/.test(pfad)) stop('Die Anmeldung ist noch nicht offen.',503);
  const ip=createHmac('sha256',await bereit()).update((req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')||'').split(',')[0].trim()).digest('hex').slice(0,24), antwort={};
  const aus=await f({d,k,ip,schluessel,antwort}); return antworten(aus,200,antwort.cookie?{'set-cookie':antwort.cookie}:{});
 }catch(e){
  if(e instanceof Fehler) return antworten({fehler:e.liste},e.status);
  console.error(pfad,e); return antworten({tactico:1,fehler:['Da ist etwas schiefgelaufen. Bitte versuch es später nochmals.']},500);
 }
}
module.exports={fetch:fetchApi};

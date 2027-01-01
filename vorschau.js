// Nur für die Vorschau ohne Server (claude.ai, index.html per Doppelklick, Live Server): tut so, als wäre es der Server, alles nur im Browser.
// Auf der echten Website wird diese Datei nicht benutzt. Alle Namen sind erfunden.
const Vorschau=()=>{
const R=Regeln, FARBEN={ 'fc-musterdorf':['#E2231A','#fff'],'sc-beispielstadt':['#0A1138','#FFE11F'],'sv-muster':['#2C8526','#fff'],'fc-probe':['#FFE11F','#0A1138'],'sc-testdorf':['#fff','#E2231A'],'fc-vorlage':['#FFE11F','#0A1138'] };
const verein=(id,n,l,v,web,x={})=>({id,uid:'v-'+id,n,k:R.kuerzel(n),l,v,web,farbe:FARBEN[id]||['#fff','#0A1138'],logo:'',konto:null,stand:'ok',gesetzt:true,...x});
const VEREINE=[verein('fc-musterdorf','FC Musterdorf','3. Liga','Aargau','fcmusterdorf.example'),verein('sc-beispielstadt','SC Beispielstadt','2. Liga','Aargau','scbeispielstadt.example'),verein('sv-muster','SV Muster','4. Liga','Solothurn','svmuster.example'),verein('fc-probe','FC Probe','1. Liga Classic','Zürich','fcprobe.example'),verein('sc-testdorf','SC Testdorf','4. Liga','Bern/Jura','sctestdorf.example'),
 verein('fc-vorlage','FC Vorlage','5. Liga','Ostschweiz','fcvorlage.example',{stand:null,mail:'info@fcvorlage.example',wer:'Reto Vorlage, Präsidium',ausweis:'Reto Vorlage'})];
const sp=(id,name,position,geb,verein,liga,pass,fuss,x={})=>({id,vorname:name.split(' ')[0],nachname:name.split(' ')[1],position,geb,verein,liga,pass,fuss,foto:'',kind:false,konto:null,verein_ok:'ok',team:'ok',person:true,...x});
let SPIELER=[sp('luca-meier','Luca Meier','Torhüter','2007-03-14','fc-musterdorf','3. Liga','100001','rechts'),sp('arben-krasniqi','Arben Krasniqi','Sturm','2004-08-02','sc-beispielstadt','2. Liga','100009','links'),sp('noah-steiner','Noah Steiner','Mittelfeld','2006-11-21','fc-probe','1. Liga Classic','100008','rechts'),
 sp('david-rossi','David Rossi','Verteidigung','2001-05-09','fc-musterdorf','3. Liga','100004','rechts'),sp('elias-brunner','Elias Brunner','Mittelfeld','2010-01-30','sv-muster','U-19','100010','beidfüssig'),sp('malik-osei','Malik Osei','Sturm','1999-06-17','sc-testdorf','4. Liga','100011','rechts'),
 sp('jonas-keller','Jonas Keller','Verteidigung','2003-02-18','sv-muster','4. Liga','100201','rechts',{team:null}),sp('leon-fischer','Leon Fischer','Mittelfeld','2010-09-05','fc-musterdorf','Junioren B','100202','links',{team:null,verein_ok:null})];
const konten={}, meldungen=[]; let ich=null, zahl=0, code='';
const stop=(...l)=>{throw {fehler:l};}, v=id=>VEREINE.find(x=>x.id==id), unter18=p=>R.alter(p.geb)<18, erwachsen=k=>!!k?.ausweis;
const passt=p=>p.kind?erwachsen(konten[p.konto]):unter18(p)?!!p.zugestimmt:!p.konto||erwachsen(konten[p.konto])&&R.gleichePerson(konten[p.konto].ausweis,p);
const person=p=>p.konto?passt(p):p.person, online=p=>p.team=='ok'&&p.verein_ok=='ok'&&v(p.verein)?.stand=='ok'&&person(p);
const mein=()=>VEREINE.filter(x=>x.konto==ich?.email).at(-1), vertritt=()=>{const m=mein();return ich&&m?.stand=='ok'&&erwachsen(ich)?m:null;};
const sicht=p=>({...p,n:`${p.vorname} ${p.nachname}`,c:v(p.verein).n,cid:p.verein,person:person(p),online:online(p),unter18:unter18(p)});
const karte=p=>({id:p.id,n:p.kind?`${p.vorname} ${p.nachname[0]}.`:`${p.vorname} ${p.nachname}`,p:p.position,jg:p.geb.slice(0,4),c:v(p.verein).n,cid:p.verein,l:p.liga,f:p.fuss,foto:p.foto,spiele:null,nurVereine:p.kind||undefined});
const stand=()=>{ const m=mein(), rep=vertritt(); return {tactico:1,echt:true,test:false,fehlt:[],vereine:VEREINE.filter(x=>x.stand=='ok'),spieler:SPIELER.filter(p=>online(p)&&(!p.kind||rep)).map(karte),
 ich:ich&&{email:ich.email,team:false,ausweis:erwachsen(ich)?{ok:true,name:`${ich.ausweis.vorname} ${ich.ausweis.nachname}`}:{ok:false,grund:ich.grund},spieler:SPIELER.filter(p=>p.konto==ich.email&&!p.kind).map(sicht)[0]||null,kinder:SPIELER.filter(p=>p.konto==ich.email&&p.kind||p.fkonto==ich.email).map(sicht),
  verein:m||null,anfragen:rep?SPIELER.filter(p=>p.verein==rep.id&&p.verein_ok!='nein').map(p=>({ok:p.verein_ok=='ok',id:p.id,n:`${p.vorname} ${p.nachname}`,geb:p.geb,l:p.liga,pass:p.pass})):[]}}; };
const kontrolle=()=>({fehlt:[],test:false,vereine:VEREINE.filter(x=>x.mail&&x.gesetzt).map(x=>{const a=x.konto?konten[x.konto]?.ausweis:null;const n=x.konto?a&&`${a.vorname} ${a.nachname}`:x.ausweis;return {...x,ausweis:n,bereit:!!n};}).reverse(),
 spieler:SPIELER.map(p=>({...sicht(p),p:p.position,l:p.liga,stand:p.team,bereit:p.verein_ok=='ok'&&person(p)})).filter(p=>p.konto||/jonas|leon/.test(p.id)).reverse(),meldungen:[...meldungen]});
const meins=id=>SPIELER.find(p=>p.id==id&&(p.konto==ich?.email||p.fkonto==ich?.email))||stop('Nicht gefunden.');
const konto=email=>konten[email]??={email}, linkKind=()=>SPIELER.find(p=>p.eltern&&!p.zugestimmt)||stop('Dieser Link ist abgelaufen oder wurde schon benutzt.');
const WEGE={
 stand, kontrolle,
 code({email}){ if(!R.mailOk(email)) stop('Bitte eine gültige E-Mail angeben.'); code=String(Math.floor(1e5+Math.random()*9e5)); return {code}; },
 anmelden(d){ if(R.text(d.code)!=code) stop('Der Code stimmt nicht.'); ich=konto(d.email); return stand(); },
 abmelden(){ ich=null; return stand(); },
 'konto/loeschen'(){ SPIELER=SPIELER.filter(p=>p.konto!=ich.email); for(let i=VEREINE.length;i--;) if(VEREINE[i].konto==ich.email) VEREINE.splice(i,1); delete konten[ich.email]; ich=null; return stand(); },
 melden({art,id}){ const x=art=='verein'?v(id):SPIELER.find(p=>p.id==id); meldungen.unshift({id:++zahl,art,name:x.n||`${x.vorname} ${x.nachname}`}); return {}; },
 frei({name,web}){ const x=VEREINE.find(x=>x.stand!='nein'&&(R.kern(name)&&R.kern(x.n)==R.kern(name)||x.web==R.domain(web))); return {v:x?{n:x.n,web:x.web,ok:x.stand=='ok'}:null}; },
 spieler(d){
  const f=R.pruefeSpieler(d,{kind:!!d.kind,mail:ich.email}); if(f.length) stop(...f); const alt=d.id?meins(d.id):null, pass=R.passNr(d.pass);
  if(SPIELER.some(p=>p.pass==pass&&p!=alt&&p.team!='nein')) stop('Mit dieser Registriernummer gibt es schon ein Profil. Bist du das nicht? Dann melde dich bei deinem Verein.');
  if(!d.kind&&!d.foto&&!alt?.foto) stop('Bitte lade ein Bild hoch.');
  const p=alt||{id:'neu-'+ ++zahl,konto:ich.email}; if(!alt) SPIELER.push(p);
  Object.assign(p,{vorname:R.text(d.vorname),nachname:R.text(d.nachname),geb:d.geb,verein:d.verein,position:d.position,liga:d.liga,fuss:d.fuss,pass,kind:!!d.kind,foto:d.kind?'':d.foto||p.foto,verein_ok:null,team:null,grund:null,zugestimmt:false,fkonto:null,eltern:!d.kind&&R.alter(d.geb)<18?R.text(d.eltern).toLowerCase():null});
  return {...stand(),id:p.id};
 },
 'spieler/loeschen'({id}){ meins(id); SPIELER=SPIELER.filter(p=>p.id!=id); return stand(); },
 ausweis({ja}){ if(!ja) stop('Bitte bestätige zuerst, dass du mit der Prüfung einverstanden bist.'); return {url:'#ausweis-vorschau'}; }, 'ausweis/stand':stand,
 'vs-ausweis'({wie}){ // So könnte die Prüfung ausgehen
  const p=SPIELER.find(x=>x.konto==ich.email&&!x.kind&&!unter18(x)), w=mein()?.wer?.split(',')[0].split(' '); ich.grund=null;
  if(wie=='jung') ich.grund='Das ist der Ausweis von jemandem unter 18. Diesen Schritt muss ein Erwachsener machen.';
  else if(wie=='name'&&p) ich.ausweis={vorname:'Andere',nachname:'Person',geb:'1990-01-01'};
  else if(wie=='name') ich.grund='Das Gesicht passt nicht zum Ausweis. Bitte mach es selbst, mit deinem eigenen Ausweis.';
  else ich.ausweis=p?{vorname:p.vorname,nachname:p.nachname,geb:p.geb}:{vorname:w?.[0]||'Erika',nachname:w?.slice(1).join(' ')||'Beispiel',geb:'1982-04-12'};
  return stand();
 },
 'vs-verein'({id}){ SPIELER.find(p=>p.id==id).verein_ok='ok'; return stand(); },
 'eltern/ansehen'(){ const p=linkKind(); return {...sicht(p),zugestimmt:false}; },
 'eltern/oeffnen'(){ const p=linkKind(); ich=konto(p.eltern); p.fkonto=ich.email; return stand(); },
 'eltern/zustimmen'({id,sorge,ja}){ const p=meins(id); if(!erwachsen(ich)) stop('Bitte zeig zuerst deinen Ausweis.'); if(!sorge||!ja) stop('Bitte beide Punkte bestätigen.'); p.zugestimmt=true; return stand(); },
 'eltern/zurueck'({id}){ const p=meins(id); if(p.kind) SPIELER=SPIELER.filter(x=>x!=p); else Object.assign(p,{zugestimmt:false,fkonto:null,team:null}); return stand(); },
 'eltern/nochmal':stand,
 verein(d){
  const f=R.pruefeVerein(d); if(f.length) stop(...f); if(WEGE.frei(d).v) stop('Dieser Verein ist schon vergeben.'); const n=R.text(d.name), bis=new Date(Date.now()+7*864e5);
  VEREINE.push(verein('v'+ ++zahl,n,d.liga,d.verband,R.domain(d.web),{konto:ich.email,mail:ich.email,wer:`${R.text(d.wer)}, ${d.funktion}`,logo:d.logo||'',stand:null,gesetzt:false,bis:bis.toLocaleDateString('de-CH'),code:'TACTICO-'+Array.from({length:8},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('')}));
  return stand();
 },
 'verein/code'(){ mein().gesetzt=true; return stand(); }, 'verein/weg'(){ VEREINE.splice(VEREINE.indexOf(mein()),1); return stand(); },
 'verein/spieler'({id,ok}){ const p=SPIELER.find(x=>x.id==id); p.verein_ok=ok?'ok':'nein'; if(!ok) p.team=null; return stand(); },
 'kontrolle/entscheid'({art,id,wert,grund}){ if(art=='meldung') meldungen.splice(meldungen.findIndex(m=>m.id==id),1); else{ const x=art=='verein'?VEREINE.find(x=>x.uid==id):SPIELER.find(p=>p.id==id); x[art=='verein'?'stand':'team']=wert||null; x.grund=wert=='nein'?grund:null; } return kontrolle(); }
};
return async(pfad,d={})=>structuredClone(WEGE[pfad](d));
};

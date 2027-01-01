// Regeln, die im Browser und auf dem Server gleich gelten. Der Server prüft immer alles nochmals.
const Regeln=(()=>{

// Wer Tactico betreibt. Muss vor dem Start ausgefüllt sein, sonst bleibt die Anmeldung zu (Impressum und Datenschutz brauchen es).
const BETREIBER={name:'',adresse:'',mail:''};

// Kinderschutz. Ab AB_SELBST darf man sich selbst anmelden, darunter legt ein Elternteil das Profil an.
const AB_KIND=12, AB_SELBST=16, VOLLJAEHRIG=18;
const EINWILLIGUNG='2027-01'; // Fassung vom Einwilligungstext. Bei jeder Änderung am Text erhöhen

// Alle Ligen im Schweizer Fussball. jung:true = Kategorien bis 15 Jahre
const LIGEN=[
 {g:'Männer',l:['Super League','Challenge League','Promotion League','1. Liga Classic','2. Liga interregional','2. Liga','3. Liga','4. Liga','5. Liga']},
 {g:'Frauen',l:["Women's Super League",'Nationalliga B Frauen','1. Liga Frauen','2. Liga Frauen','3. Liga Frauen','4. Liga Frauen']},
 {g:'Junioren Spitzenfussball',l:['U-19','U-18','U-17','U-16']},
 {g:'Junioren Spitzenfussball bis 15',l:['U-15','FE-14','FE-13','FE-12'],jung:true},
 {g:'Juniorinnen Spitzenfussball',l:['U-20 Frauen','U-18 Frauen','U-16 Frauen']},
 {g:'Juniorinnen Spitzenfussball bis 15',l:['U-15 Frauen'],jung:true},
 {g:'Youth League',l:['Youth League A','Youth League B','Youth League FF-17']},
 {g:'Youth League bis 15',l:['Youth League C'],jung:true},
 {g:'Junioren regional',l:['Junioren A','Junioren B','Juniorinnen FF']},
 {g:'Junioren regional bis 15',l:['Junioren C','Junioren D','Junioren E','Junioren F','Junioren G'],jung:true},
 {g:'Senioren',l:['Senioren 30+','Senioren 40+','Senioren 50+']},
 {g:'Futsal',l:['Swiss Futsal Premier League','Futsal, andere Liga']}
];
const POSITIONEN=['Torhüter','Verteidigung','Mittelfeld','Sturm'], FUESSE=['rechts','links','beidfüssig'];
const VERBAENDE=['Aargau','Bern/Jura','Freiburg','Genf','Innerschweiz','Neuenburg','Nordwestschweiz','Ostschweiz','Solothurn','Tessin','Waadt','Wallis','Zürich']; // die 13 Regionalverbände
const FUNKTIONEN=['Präsidium','Vorstand','Sekretariat','Sportchef/in'];
// Seiten, auf denen jeder ein Konto eröffnen kann, beweisen keinen Verein
const KEINE_WEBSITE=['facebook.com','instagram.com','tiktok.com','youtube.com','x.com','linktr.ee','google.com','wikipedia.org','football.ch'];
const ligaListe=LIGEN.flatMap(g=>g.l);

const text=x=>String(x??'').trim().replace(/\s+/g,' ');
function alter(d,heute=new Date()){ if(!/^\d{4}-\d{2}-\d{2}$/.test(d||'')) return null; const b=new Date(d+'T00:00'); if(isNaN(b)||b.getDate()!=+d.slice(8)) return null; let a=heute.getFullYear()-b.getFullYear(); if(heute.getMonth()<b.getMonth()||(heute.getMonth()==b.getMonth()&&heute.getDate()<b.getDate())) a--; return a; }
const mailOk=x=>/^[^@\s]{1,64}@[^@\s]+\.[^@\s.]{2,}$/.test(text(x))&&text(x).length<=200;
const nameOk=(x,ganz)=>{x=text(x);return x.length<=60&&/^\p{L}[\p{L}'’ .-]+$/u.test(x)&&(!ganz||/\S\s+\S/.test(x));};
const passNr=x=>text(x).replace(/[\s.]/g,'');
const passOk=n=>/^\d{4,12}$/.test(n)&&!/^(\d)\1+$/.test(n)&&!'0123456789'.includes(n);

const domain=x=>text(x).toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/?#:]/)[0];
const domainOk=d=>d.length<=100&&/^([a-z0-9äöüéèà-]+\.)+[a-z]{2,}$/.test(d);
const fremd=d=>KEINE_WEBSITE.some(x=>d==x||d.endsWith('.'+x));
// «F.C. Musterdorf», «Musterdorf FC» und «Fussballclub Musterdorf» sind der gleiche Verein
const kern=n=>text(n).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').normalize('NFD').replace(/[\u0300-\u036f.]/g,'').replace(/fu(ss|ß)ball-?\s?(club|klub)/g,'fc').replace(/sport-?\s?(club|klub)/g,'sc').replace(/sportverein/g,'sv').split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
const kuerzel=n=>{const w=text(n).split(' ');return (w.length>1?w.map(x=>x.length<=3&&x==x.toUpperCase()?x:x[0]).join(''):n).replace(/[^\p{L}\d]/gu,'').slice(0,4).toUpperCase();};

// Passt der Jahrgang zur Kategorie? Ein Jahr Spielraum, weil einzelne Kategorien ältere Spieler erlauben. Genau prüft es der Verein.
function ligaPasst(l,geb,h=new Date()){
 const saison=h.getFullYear()+(h.getMonth()>5?1:0), alt=saison-+geb.slice(0,4);
 const u=l.match(/^(?:U|FE)-(\d+)/)?.[1]??{'Junioren A':21,'Youth League A':21,'Junioren B':19,'Youth League B':19,'Youth League FF-17':17,'Juniorinnen FF':21,'Junioren C':16,'Youth League C':16,'Junioren D':14,'Junioren E':12,'Junioren F':10,'Junioren G':8}[l], s=l.match(/^Senioren (\d+)/)?.[1];
 return !(u&&alt>+u+1)&&!(s&&alt<+s-1);
}

// Steht auf dem Ausweis die gleiche Person? Zweite Vornamen und Umlaute (Müller, Mueller, Muller) dürfen anders sein
const teile=n=>text(n).toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').split(/[^\p{L}]+/u).filter(Boolean);
const enthaelt=(alle,x)=>x.length>0&&x.every(t=>alle.includes(t));
const gleichePerson=(a,b)=>a.geb==b.geb&&enthaelt(teile(a.vorname),teile(b.vorname))&&enthaelt(teile(a.nachname),teile(b.nachname));

// Alle Fehler in einer Anmeldung. kind:true = ein Elternteil meldet sein Kind an
function pruefeSpieler(d,{kind=false,heute=new Date(),mail=''}={}){
 const e=[], a=alter(d.geb,heute);
 if(!nameOk(d.vorname)||!nameOk(d.nachname)) e.push(kind?'Bitte den echten Vor- und Nachnamen vom Kind angeben.':'Bitte deinen echten Vor- und Nachnamen angeben.');
 if(a===null) e.push('Bitte Geburtsdatum angeben.');
 else if(a>80) e.push('Bitte das Geburtsdatum kontrollieren.');
 else if(a<AB_KIND) e.push(`Tactico ist ab ${AB_KIND} Jahren.`);
 else if(!kind&&a<AB_SELBST) e.push(`Unter ${AB_SELBST} legt ein Elternteil das Profil an, im Eltern-Portal.`);
 else if(kind&&a>=AB_SELBST) e.push(`Ab ${AB_SELBST} meldet sich dein Kind selbst an. Du bekommst dann eine E-Mail und gibst das Profil frei.`);
 else if(!ligaPasst(d.liga||'',d.geb,heute)) e.push(`Der Jahrgang passt nicht zu «${text(d.liga)}».`);
 if(!ligaListe.includes(d.liga)||!POSITIONEN.includes(d.position)||!FUESSE.includes(d.fuss)) e.push('Bitte Liga, Position und Fuss auswählen.');
 if(!d.verein) e.push(`Bitte den Verein ${kind?'vom Kind ':''}aus der Liste wählen.`);
 if(!passOk(passNr(d.pass))) e.push(`Bitte die Registriernummer aus dem Spielerpass angeben (nur Zahlen).`);
 if(!kind&&a!==null&&a>=AB_SELBST&&a<VOLLJAEHRIG){
  if(!mailOk(d.eltern)) e.push('Unter 18: Bitte die E-Mail deiner Eltern angeben.');
  else if(mail&&text(d.eltern).toLowerCase()==text(mail).toLowerCase()) e.push('Die E-Mail der Eltern muss eine andere sein als deine.');
 }
 if(!kind&&!d.oeffentlich) e.push('Bitte bestätigen, dass dein Profil öffentlich sein darf.');
 if(!d.stimmt) e.push('Bitte bestätigen, dass die Angaben stimmen.');
 if(kind&&!d.sorge) e.push('Bitte bestätigen, dass du für das Kind sorgeberechtigt bist.');
 return e;
}
function pruefeVerein(d){
 const e=[], w=domain(d.web);
 if(text(d.name).length<4||text(d.name).length>60||!kern(d.name)) e.push('Bitte den offiziellen Namen vom Verein angeben.');
 if(!domainOk(w)) e.push('Bitte die Website vom Verein angeben, zum Beispiel fcmusterdorf.ch.');
 else if(fremd(w)) e.push('Bitte die eigene Website vom Verein angeben, kein Profil auf einer anderen Seite.');
 if(!ligaListe.includes(d.liga)||!VERBAENDE.includes(d.verband)||!FUNKTIONEN.includes(d.funktion)) e.push('Bitte Liga, Verband und Funktion auswählen.');
 if(!nameOk(d.wer,true)) e.push('Bitte deinen Vor- und Nachnamen angeben.');
 if(!d.darf) e.push('Bitte bestätigen, dass du den Verein vertreten darfst.');
 return e;
}
// Was das Team abhaken muss, bevor es etwas freigeben kann. Den Rest (Code, Ausweis, Eltern, Verein) prüft der Server selbst
const CHECKS_VEREIN=['Den Verein gibt es beim SFV, und die Website gehört zu ihm','Rückruf auf die Telefonnummer von der Website gemacht'];
const CHECKS_SPIELER=foto=>['Name in einer Aufstellung auf football.ch gefunden',...(foto?['Bild zeigt den Spieler: frontal, neutral, ohne Filter']:[])];

return {BETREIBER,AB_KIND,AB_SELBST,VOLLJAEHRIG,EINWILLIGUNG,LIGEN,POSITIONEN,FUESSE,VERBAENDE,FUNKTIONEN,KEINE_WEBSITE,CHECKS_VEREIN,CHECKS_SPIELER,
 text,alter,mailOk,nameOk,passNr,passOk,domain,domainOk,fremd,kern,kuerzel,ligaPasst,gleichePerson,pruefeSpieler,pruefeVerein};
})();
if(typeof module!=='undefined') module.exports=Regeln;

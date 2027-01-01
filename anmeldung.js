// Anmelden, Mein Konto, Eltern-Portal, Vereine und Kontrolle. Geprüft wird alles auf dem Server (server/app.js), hier ist nur die Oberfläche.
const Anmeldung=({$,$$,esc,S,seite:blank,stufen,liste,haken,wappen,portrait,figur,ligaWahl,zeichne,neu,toast,merken})=>{
const R=Regeln, {alter}=R, datum=d=>d.split('-').reverse().join('.');
// D = was vom Server kommt. ich = das eigene Konto oder null
const D={geladen:false,vorschau:false,echt:false,test:false,fehlt:[],vereine:[],spieler:[],ich:null};
const F=k=>esc(S.form[k]??''), an=k=>S.form[k]?'checked':'';
const wahl=(id,o)=>`<select id="${id}">${o.map(x=>`<option ${S.form[id]==x?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
const fehler=()=>S.errs.length?`<div role="alert" style="margin-top:16px">${S.errs.map(e=>`<p class="fehler">${esc(e)}</p>`).join('')}</div>`:'';
// Testbetrieb auf der echten Website: nur das Team und erfundene Adressen mit @test.ch, bis alles eingerichtet ist
const probiert=()=>D.test&&(S.testen||D.ich);
const seite=(t,v,inhalt)=>blank(t,v,(probiert()?`<div class="hinweis vs" style="margin:0 0 20px"><b>Testbetrieb:</b> Bitte keine echten Personen eintragen. Nimm erfundene Adressen mit @test.ch, zum Beispiel papa@test.ch. Alle E-Mails landen beim Team.</div>`:'')+inhalt);
const nurVorschau=t=>D.vorschau?`<div class="hinweis vs"><b>Nur in der Vorschau:</b> ${t}</div>`:'';
const schutz='<a href="#datenschutz">Datenschutz</a>';

/* ---------- Verbindung zum Server ---------- */
let mock;
async function api(pfad,d){
 if(mock) return mock(pfad,d);
 let a=null, r; try{ r=await fetch('/api/'+pfad,d===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}); a=await r.json(); }catch(e){}
 if(!a) throw {fehler:['Keine Verbindung. Bitte versuch es nochmals.'],still:!r||r.status==404}; if(!r.ok) throw a; return a;
}
const nimm=a=>{ if(a.tactico) Object.assign(D,a,{geladen:true}); return a; };
async function laden(){
 try{ S.testen||=localStorage.getItem('tactico-testen')=='1'; }catch(e){}
 // Ohne Server (Vorschau auf claude.ai, Doppelklick auf index.html, Live Server) läuft alles mit Beispieldaten im Browser
 if(window.claude||location.protocol=='file:'||/(^|\.)claude(usercontent)?\.(ai|com)$/.test(location.hostname)) mock=Vorschau();
 try{ nimm(await api('stand')); }
 catch(e){ if(e.still&&/^(localhost|127\.)/.test(location.hostname)){ mock=Vorschau(); nimm(await api('stand')); } else { D.geladen=true; D.kaputt=true; } }
 D.vorschau=!!mock;
 if(D.ich&&!D.ich.ausweis.ok&&D.ich.ausweis.stand) await ausweisHolen();
}
async function tun(knopf,pfad,d,danach){
 if(knopf){ if(knopf.disabled) return; knopf.disabled=true; }
 try{ const a=nimm(await api(pfad,d)); S.errs=[]; await danach?.(a); }
 catch(e){ S.errs=e.fehler||['Da ist etwas schiefgelaufen. Bitte versuch es nochmals.']; if(!e.fehler) console.error(e); neu(); $('[role=alert]')?.scrollIntoView({block:'center',behavior:'smooth'}); }
 finally{ if(knopf) knopf.disabled=false; }
}
const geh=h=>{ S.errs=[]; if(location.hash=='#'+h) zeichne(true); else location.hash=h; };

/* ---------- Anmelden mit E-Mail und Code ---------- */
const login=(titel,text)=>`<form id="lg" class="karte schmal" novalidate><h2>${titel}</h2><p style="margin:10px 0 18px">${S.login.gesendet?`Wir haben einen Code an <b>${esc(S.login.email)}</b> geschickt. Schau auch im Spam nach.`:text}</p>
 ${S.login.gesendet?`<label class="f">Code aus der E-Mail<input id="l-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 Ziffern"></label>${nurVorschau(`Der Code ist <b>${esc(S.login.vorschau||'')}</b>. Es wird keine E-Mail verschickt.`)}${S.login.logs?'<div class="hinweis vs">Der E-Mail-Versand ist noch nicht eingerichtet. Der Code steht bei Vercel im Projekt unter «Logs».</div>':''}`
  :`<label class="f">Deine E-Mail<input id="l-mail" type="email" value="${esc(S.login.email||'')}" autocomplete="email"></label>`}${fehler()}
 <div class="reihe" style="margin-top:20px"><button class="btn navy">${S.login.gesendet?'Bestätigen':'Code schicken'}</button>${S.login.gesendet?'<button type="button" class="btn linie" data-a="anderemail">Andere E-Mail</button>':''}</div>
 <p class="klein" style="margin-top:16px">Ohne Passwort. Der Code gilt 10 Minuten.</p></form>`;
const zu=()=>!D.vorschau&&!D.echt&&!probiert();
const baldOffen=(titel)=>seite(titel,'',`<div class="karte schmal"><h2>Die Anmeldung öffnet bald</h2><p style="margin-top:10px">Wir richten gerade die letzten Dinge ein. Taktiken und Übungen kannst du schon jetzt nutzen.</p><div class="reihe" style="margin-top:20px"><a class="btn navy" href="#taktiken">Taktiken ansehen</a>${D.test?'<button class="btn linie" data-a="testen">Ich bin vom Team und will testen</button>':''}</div></div>`);

/* ---------- Ausweis ---------- */
let holen=0;
async function ausweisHolen(rest=15){
 clearTimeout(holen);
 try{ nimm(await api('ausweis/stand',{})); }catch(e){ return; }
 if(D.ich?.ausweis.stand=='laeuft'&&rest) holen=setTimeout(async()=>{ await ausweisHolen(rest-1); if(/konto|eltern|verein/.test(location.hash)&&!/INPUT|SELECT/.test(document.activeElement?.tagName)) neu(); },4000);
}
const brauchtAusweis=()=>{const i=D.ich;return i&&!i.ausweis.ok&&((i.spieler&&!i.spieler.unter18)||i.kinder.length||i.verein?.gesetzt&&i.verein.stand!='nein');};
function ausweisKarte(eltern){
 const a=D.ich.ausweis;
 if(a.stand=='laeuft') return `<div class="karte"><h2>Dein Ausweis wird geprüft</h2><p style="margin-top:10px">Das dauert normalerweise nur ein paar Minuten. Du kannst die Seite offen lassen oder später wiederkommen.</p></div>`;
 return `<div class="karte betont"><h2>Zeig deinen Ausweis</h2><p style="margin:10px 0 14px">Identitätskarte, Pass oder Führerausweis, dazu ein Foto von deinem Gesicht. Eine KI von unserem Partner Stripe prüft, ob der Ausweis echt ist und ob du es bist.</p>
 <ul class="punkteliste"><li>Wir speichern nur Name, Geburtsdatum und den Tag der Prüfung.</li><li>Die Bilder lassen wir nach der Prüfung bei Stripe löschen.</li><li>Du brauchst ein Handy oder einen Computer mit Kamera.</li></ul>
 ${a.grund?`<p class="fehler" style="margin-top:14px">${esc(a.grund)}</p>`:''}<label class="check" style="margin-top:16px"><input type="checkbox" id="a-ja" ${an('a-ja')}> <span>Ich bin einverstanden, dass Stripe dafür Bilder von meinem Ausweis und meinem Gesicht prüft. Mehr dazu im ${schutz}.</span></label>${fehler()}<div class="reihe" style="margin-top:16px"><button class="btn navy" data-a="ausweis" ${eltern?'data-eltern="1"':''}>${a.grund?'Nochmals versuchen':'Ausweis zeigen'}</button></div><p class="klein" style="margin-top:14px">Lieber nicht online? Schreib uns, dann schauen wir den Ausweis im Videoanruf an. Das gilt auch, wenn die KI ihn zu Unrecht ablehnt.</p></div>`;
}
const ausweisVorschau=()=>seite('Ausweis zeigen','Auf der echten Website öffnet sich hier die Prüfung von Stripe. Zum Ausprobieren wählst du einfach, wie sie ausgeht.',`<div class="karte schmal"><div class="g wahlen"><button class="btn navy" data-a="vs-ausweis" data-id="ok">Alles passt</button><button class="btn linie" data-a="vs-ausweis" data-id="name">Auf dem Ausweis steht ein anderer Name</button><button class="btn linie" data-a="vs-ausweis" data-id="jung">Der Ausweis gehört jemandem unter 18</button></div></div>`);

/* ---------- Profil erstellen, für sich selbst oder für ein Kind ---------- */
const minderjaehrig=()=>{const a=alter(S.form['r-geb']);return a!==null&&a>=R.AB_SELBST&&a<R.VOLLJAEHRIG;};
const daten=()=>{const f=S.form;return {id:S.edit||undefined,kind:S.kind,vorname:f['r-vor'],nachname:f['r-nach'],geb:f['r-geb'],verein:f['r-ver'],position:f['r-pos']||R.POSITIONEN[0],liga:f['r-liga']||(S.kind?'U-15':'3. Liga'),fuss:f['r-fuss']||R.FUESSE[0],pass:f['r-nr'],eltern:f['r-eltern'],stimmt:!!f['r-stimmt'],oeffentlich:!!f['r-oeffentlich'],sorge:!!f['r-sorge']};};
const registrieren=()=>formular(false), kind=()=>formular(true);
function formular(k){
 if(zu()) return baldOffen(k?'Profil für dein Kind':'Profil erstellen');
 if(S.kind!==k){ S.kind=k; S.step=1; S.edit=null; for(const x in S.form) if(x.startsWith('r-')) delete S.form[x]; S.photo=null; }
 if(!k&&D.ich?.spieler&&!S.edit) return seite('Profil erstellen','Du hast schon ein Profil.',`<div class="g g2">${spielerKarte(D.ich.spieler)}</div>`);
 const schritte=k?['Daten','E-Mail']:['Daten','Bild','E-Mail'], name=schritte[S.step-1]; let t='';
 if(name=='Daten') t=`<h2>${k?'Angaben vom Kind':'Deine Daten'}</h2><div class="g g3" style="margin-top:20px">
  <label class="f">Vorname (wie im Spielerpass)<input id="r-vor" value="${F('r-vor')}" autocomplete="${k?'off':'given-name'}"></label><label class="f">Nachname<input id="r-nach" value="${F('r-nach')}" autocomplete="${k?'off':'family-name'}"></label><label class="f">Geburtsdatum<input id="r-geb" type="date" value="${F('r-geb')}"></label>
  <label class="f">Verein<select id="r-ver"><option value="">Bitte wählen</option>${D.vereine.map(v=>`<option value="${esc(v.id)}" ${S.form['r-ver']==v.id?'selected':''}>${esc(v.n)}</option>`).join('')}</select></label><label class="f">Position${wahl('r-pos',R.POSITIONEN)}</label><label class="f">Liga${ligaWahl('r-liga',S.form['r-liga']||(k?'U-15':'3. Liga'),k?'kind':'selbst')}</label><label class="f">Starker Fuss${wahl('r-fuss',R.FUESSE)}</label><label class="f">Registriernummer (Spielerpass)<input id="r-nr" value="${F('r-nr')}" inputmode="numeric"></label></div>
  <div class="hinweis" style="margin-top:20px"><b>Der Verein fehlt in der Liste?</b> Dann muss er sich zuerst anmelden. So kann niemand behaupten, irgendwo zu spielen. <button type="button" class="melden" style="color:inherit" data-kopie="Hallo zusammen, können wir unseren Verein auf Tactico.ch anmelden? Es ist gratis. Danach können wir Spieler ein Profil im Transfermarkt erstellen.">Text für den Vorstand kopieren</button></div>
  ${k?`<div class="hinweis" style="margin-top:20px"><b>So schützen wir dein Kind:</b> Das Profil ist nicht öffentlich. Nur geprüfte Vereine sehen es, mit Vorname und erstem Buchstaben vom Nachnamen, ohne Foto.</div>
  <label class="check" style="margin-top:14px"><input type="checkbox" id="r-sorge" ${an('r-sorge')}> Ich bin für dieses Kind sorgeberechtigt, und mein Kind ist mit dem Profil einverstanden.</label>`
  :`<div class="hinweis" id="eltern" style="margin-top:20px" ${minderjaehrig()?'':'hidden'}><b>Du bist unter 18.</b> Deine Eltern bekommen eine E-Mail. Sie sehen dein Profil, zeigen ihren Ausweis und stimmen zu. Du selbst brauchst keinen Ausweis.<label class="f" style="margin-top:12px">E-Mail der Eltern<input id="r-eltern" type="email" value="${F('r-eltern')}" placeholder="eltern@beispiel.ch"></label></div>
  <p style="margin-top:16px">Unter ${R.AB_SELBST}? Dann legen deine Eltern das Profil an, im <a href="#eltern">Eltern-Portal</a>.</p>
  <label class="check" style="margin-top:10px"><input type="checkbox" id="r-oeffentlich" ${an('r-oeffentlich')}> <span>Mein Name, Jahrgang, Verein und Bild dürfen öffentlich auf Tactico stehen. Ich kann das Profil jederzeit löschen.</span></label>`}
  <label class="check" style="margin-top:6px"><input type="checkbox" id="r-stimmt" ${an('r-stimmt')}> <span>Die Angaben stimmen, und der Verein darf sie bestätigen. Es gelten die <a href="#agb">AGB</a> und der ${schutz}.</span></label>`;
 if(name=='Bild') t=`<h2>Dein Profilbild</h2><p style="margin-top:8px">Wir prüfen jedes Bild von Hand. Es muss mindestens 400 Pixel breit sein und dich zeigen.</p><div class="g g2" style="margin-top:20px">
  <label class="ablage">${S.photo||S.altfoto?`<img src="${esc(S.photo||S.altfoto)}" alt="Dein Bild">`:'<span><b>Bild hochladen</b><br>JPG oder PNG, Gesicht frontal</span>'}<input type="file" id="r-foto" accept="image/*" aria-label="Bild hochladen"></label>
  <div class="g" style="align-content:center"><div class="reihe" style="flex-wrap:nowrap"><div class="foto" style="background:#E9EEF0">${figur()}</div><p><b>So passt es</b><br>Heller, neutraler Hintergrund, frontal, ohne Filter.</p></div><div class="reihe" style="flex-wrap:nowrap"><div class="foto" style="background:linear-gradient(135deg,#7a4b2a,#2b5f9e,#c49a2c)">${figur()}</div><p><b>So nicht</b><br>Unruhiger Hintergrund, Gruppenbild oder Sonnenbrille.</p></div></div></div>`;
 const leiste=`<div class="schritte">${[...schritte,k?'Ausweis':minderjaehrig()?'Eltern':'Ausweis'].map((s,i)=>`<div class="${S.step==i+1?'on':S.step>i+1?'fertig':''}" ${S.step==i+1?'aria-current="step"':''}>${s}</div>`).join('')}</div>`;
 const kopf=k?['Profil für dein Kind',`Für Kinder von ${R.AB_KIND} bis ${R.AB_SELBST-1}. Nur ein Elternteil kann es anlegen.`]:[S.edit?'Angaben ändern':'Profil erstellen',S.edit?'Nach einer Änderung prüfen wir alles nochmals. So lange ist das Profil nicht sichtbar.':'Auf Tactico gibt es nur echte Spieler. Darum prüfen wir jede Person. <a href="#pruefung">So prüfen wir</a>'];
 if(name=='E-Mail') t=null;
 return seite(...kopf,`<div class="mittel">${leiste}${t===null?login('Bestätige deine E-Mail','Damit meldest du dich später wieder an. Wir schicken dir einen Code.')+`<div class="reihe" style="margin-top:16px"><button class="btn linie" data-a="zurueck">Zurück</button></div>`
  :`<form id="reg" class="karte" novalidate>${t}${fehler()}<div class="reihe zwischen" style="margin-top:26px">${S.step>1?'<button type="button" class="btn linie" data-a="zurueck">Zurück</button>':S.edit?'<a class="btn linie" href="#konto">Abbrechen</a>':'<span></span>'}<button class="btn navy">${name=='Daten'&&!k?'Weiter zum Bild':D.ich?'Zur Prüfung schicken':'Weiter'}</button></div></form>`}</div>`);
}
async function abschicken(knopf){
 const letzter=S.kind?1:2;
 await tun(knopf,'spieler',{...daten(),foto:S.photo||undefined},a=>{ const k=S.kind; fertigMitFormular(); if(a.hinweis) toast(a.hinweis); geh(k?'eltern':'konto'); });
 if(S.errs.length&&S.step>letzter){ S.step=1; neu(); } // Fehler in den Angaben zeigen, wo man sie ändern kann
}
function fertigMitFormular(){ S.step=1; S.edit=null; S.photo=null; S.altfoto=null; S.login={}; for(const x in S.form) if(x.startsWith('r-')) delete S.form[x]; }
function bearbeiten(p){ fertigMitFormular(); S.kind=p.kind; S.edit=p.id; S.altfoto=p.foto; Object.assign(S.form,{'r-vor':p.vorname,'r-nach':p.nachname,'r-geb':p.geb,'r-ver':p.verein,'r-pos':p.position,'r-liga':p.liga,'r-fuss':p.fuss,'r-nr':p.pass,'r-eltern':p.eltern||''}); geh(p.kind?'kind':'registrieren'); }
// Bild verkleinern. Dabei verschwinden auch versteckte Angaben wie der Ort der Aufnahme
function bildLesen(datei,max,min,gut){
 const url=URL.createObjectURL(datei), i=new Image(), weg=x=>{URL.revokeObjectURL(url);S.errs=[x];neu();};
 i.onload=()=>{ if(Math.min(i.naturalWidth,i.naturalHeight)<min) return weg(`Das Bild ist zu klein. Es muss mindestens ${min} × ${min} Pixel haben.`);
  const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement('canvas'); c.width=Math.round(i.naturalWidth*k); c.height=Math.round(i.naturalHeight*k); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(i,0,0,c.width,c.height);
  URL.revokeObjectURL(url); S.errs=[]; gut(c.toDataURL('image/jpeg',.85)); };
 i.onerror=()=>weg('Diese Datei ist kein Bild.'); i.src=url;
}

/* ---------- Mein Konto ---------- */
function spielerKarte(p){
 const a=D.ich.ausweis, schritt=p.unter18?[p.kind?'Ausweis von einem Elternteil':'Deine Eltern stimmen zu',p.person]:[p.kind?'Ausweis von einem Elternteil':'Du zeigst deinen Ausweis',p.person];
 const titel=p.online?(p.kind?`${esc(p.vorname)} ist für Vereine sichtbar`:'Dein Profil ist online'):p.team=='nein'||p.verein_ok=='nein'?(p.kind?`${esc(p.vorname)}: Profil abgelehnt`:'Dein Profil wurde abgelehnt'):p.kind?esc(p.n):'Dein Profil wird geprüft';
 const grund=p.verein_ok=='nein'?`${p.c} hat angegeben, dass ${p.kind?p.vorname:'du'} nicht dort ${p.kind?'spielt':'spielst'}.`:p.team=='nein'?(p.grund||'Etwas an den Angaben oder am Bild stimmt nicht.'):'';
 return `<div class="karte"><h2>${titel}</h2>${grund?`<p style="margin:14px 0 4px">${esc(grund)} Du kannst die Angaben ändern und nochmals schicken.</p>`:stufen([['Angaben erhalten',1],schritt,[`${esc(p.c)} bestätigt die Angaben`,p.verein_ok=='ok'],['Tactico prüft von Hand',p.team=='ok']])}
 ${!p.kind&&!p.unter18&&a.ok&&!p.person?`<p class="fehler" style="margin-bottom:14px">Auf dem Ausweis steht ${esc(a.name)}. Name oder Geburtsdatum passen nicht zu deinem Profil. Bitte ändere die Angaben.</p>`:''}
 ${!p.kind&&p.unter18&&!p.person&&!grund?`<div class="hinweis" style="margin-bottom:16px">Wir haben deinen Eltern geschrieben: <b>${esc(p.eltern||'')}</b><div class="reihe" style="margin-top:12px"><button class="btn linie" data-a="elternnochmal">Nochmals schicken</button></div></div>${nurVorschau(`Diese E-Mail bekämen deine Eltern. <a href="#eltern-vorschau">Link aus der E-Mail öffnen</a>`)}`:''}
 ${liste([['Name',p.n],['Verein',p.c],['Liga',p.liga]])}
 <div class="reihe" style="margin-top:20px">${p.online&&!p.kind?`<a class="btn navy" href="#spieler-${p.id}">Mein Profil ansehen</a>`:''}<button type="button" class="btn linie" data-a="aendern" data-id="${p.id}">Angaben ändern</button><button type="button" class="btn linie" data-a="profilweg" data-id="${p.id}">Profil löschen</button></div></div>`;
}
const vereinKarte=()=>{const v=D.ich.verein;return v?`<div class="karte"><h2>${esc(v.n)}</h2><p style="margin:10px 0 20px">${v.stand=='ok'?'Euer Verein ist verifiziert.':v.stand=='nein'?'Der Antrag wurde abgelehnt.':!v.gesetzt?'Der Code muss noch auf die Website.':D.ich.ausweis.ok?'Euer Verein wird geprüft.':'Es fehlt noch dein Ausweis.'}</p><a class="btn linie" href="#verein-verifizieren">Zum Antrag</a></div>`
 :`<div class="karte"><h2>Bist du im Vorstand?</h2><p style="margin:10px 0 20px">Melde deinen Verein an, damit eure Spieler ein Profil erstellen können.</p><a class="btn linie" href="#verein-verifizieren">Verein anmelden</a></div>`;};
function kaderKarte(){
 const l=D.ich.anfragen; if(!l.length) return ''; const zeile=(x,k)=>`<div class="zeile"><div><b>${esc(x.n)}</b><p class="klein">${datum(x.geb)}, ${esc(x.l)}, Registriernummer ${esc(x.pass)}</p></div><div class="reihe">${k}</div></div>`;
 const neue=l.filter(x=>!x.ok), da=l.filter(x=>x.ok);
 return `<div class="karte breitkarte ${neue.length?'betont':''}"><h2>Eure Spieler</h2>${neue.length?`<p style="margin:10px 0 14px">Spielen diese Personen bei euch? Vergleicht Name, Geburtsdatum und Registriernummer mit euren Unterlagen.</p>${neue.map(x=>zeile(x,`<button class="btn navy" data-a="gehoert" data-id="${x.id}" data-ja="1">Ja, stimmt</button><button class="btn linie" data-a="gehoert" data-id="${x.id}">Nein</button>`)).join('')}`:''}
 ${da.length?`<h3 style="margin:20px 0 8px">Bestätigt</h3>${da.map(x=>zeile(x,`<button class="btn linie" data-a="gehoert" data-id="${x.id}">Spielt nicht mehr hier</button>`)).join('')}`:''}${fehler()}</div>`;
}
function konto(){
 if(!D.geladen) return seite('Mein Konto','','<p>Lädt …</p>');
 if(!D.ich) return zu()&&!S.teamlogin?baldOffen('Mein Konto'):seite('Mein Konto','',login('Anmelden','Gib deine E-Mail ein. Wir schicken dir einen Code.')+'<p style="margin-top:20px">Noch kein Profil? <a href="#registrieren">Profil erstellen</a></p>');
 const i=D.ich, kinder=i.kinder.length;
 return seite('Mein Konto',`Angemeldet als ${esc(i.email)}`,`${i.team?'<p style="margin-bottom:20px"><a class="btn gelb" href="#kontrolle">Zur Kontrolle</a></p>':''}<div class="g g2">${brauchtAusweis()?ausweisKarte():''}${kaderKarte()}
 ${i.spieler?spielerKarte(i.spieler):`<div class="karte"><h2>Du hast noch kein Profil</h2><p style="margin:10px 0 20px">Spielst du selbst? Dann zeig dich im Transfermarkt.</p><a class="btn navy" href="#registrieren">Profil erstellen</a></div>`}
 ${kinder?`<div class="karte"><h2>${kinder==1?'Dein Kind':'Deine Kinder'}</h2><p style="margin:10px 0 20px">${i.kinder.map(x=>esc(x.n)).join(', ')}. Im Eltern-Portal siehst du den Stand und kannst deine Zustimmung jederzeit zurückziehen.</p><a class="btn navy" href="#eltern">Zum Eltern-Portal</a></div>`:''}${vereinKarte()}
 <div class="karte"><h2>Deine Daten</h2><p style="margin:10px 0 20px">Hier bekommst du alles, was wir über dich gespeichert haben, als Datei. Ändern kannst du es direkt im Profil.</p><a class="btn linie" ${D.vorschau?'href="#konto" data-a="nodaten"':'href="/api/daten" download'}>Meine Daten herunterladen</a></div>
 <div class="karte"><h2>Abmelden oder löschen</h2><p style="margin:10px 0 20px">Wenn du dein Konto löschst, sind alle Angaben, Bilder und Profile weg. Das lässt sich nicht rückgängig machen.</p><div class="reihe"><button class="btn navy" data-a="abmelden">Abmelden</button><button class="btn linie" data-a="kontoweg">${S.sicher=='konto'?'Wirklich alles löschen?':'Konto löschen'}</button></div></div></div>`);
}

/* ---------- Eltern-Portal ---------- */
function zustimmung(p){
 const i=D.ich.ausweis.ok;
 return `<div class="karte betont breitkarte"><h2>${esc(p.vorname)} braucht deine Zustimmung</h2><div class="einsicht"><div class="spieler">${portrait({n:p.n,foto:p.foto})}</div><div><p><b>Das wäre für alle sichtbar:</b></p>${liste([['Name',p.n],['Jahrgang',p.geb.slice(0,4)],['Verein',p.c],['Liga',p.liga],['Position',p.position],['Starker Fuss',p.fuss]])}<p class="klein" style="margin-top:12px">Nicht öffentlich sind genaues Geburtsdatum, E-Mail und Registriernummer.</p></div></div>
 ${i?`<label class="check"><input type="checkbox" id="e-sorge"> Ich bin für ${esc(p.vorname)} sorgeberechtigt.</label><label class="check"><input type="checkbox" id="e-ja"> Ich bin einverstanden, dass dieses Profil mit Bild öffentlich auf Tactico steht. Ich kann das jederzeit zurückziehen.</label>${fehler()}
 <div class="reihe" style="margin-top:18px"><button class="btn navy" data-a="zustimmen" data-id="${p.id}">Zustimmen</button><button class="btn linie" data-a="elternnein" data-id="${p.id}">Ablehnen</button></div>`:'<p style="margin-top:16px">Zeig zuerst deinen Ausweis. Danach kannst du hier zustimmen oder ablehnen.</p>'}</div>`;
}
const kindKarte=p=>p.kind?spielerKarte(p):`<div class="karte"><h2>${esc(p.n)}</h2><p style="margin:10px 0 18px">Du hast zugestimmt. ${p.online?'Das Profil ist online.':'Das Profil wird noch geprüft.'}</p><div class="reihe">${p.online?`<a class="btn navy" href="#spieler-${p.id}">Profil ansehen</a>`:''}${p.unter18?`<button class="btn linie" data-a="elternnein" data-id="${p.id}">${S.sicher==p.id?'Wirklich zurückziehen?':'Zustimmung zurückziehen'}</button>`:'<span>Volljährig, entscheidet jetzt selbst.</span>'}</div></div>`;
function eltern(){
 if(zu()) return baldOffen('Eltern-Portal');
 const k=D.ich?.kinder||[], warten=k.filter(x=>!x.kind&&!x.zugestimmt), da=k.filter(x=>x.kind||x.zugestimmt);
 return seite('Eltern-Portal','Unter 18 geht auf Tactico nichts ohne die Eltern. Hier bestimmst du, was von deinem Kind zu sehen ist.',`<div class="g g2">${k.length&&brauchtAusweis()?ausweisKarte(1):''}${warten.map(zustimmung).join('')}${da.map(kindKarte).join('')}
 <div class="karte"><h2>${R.AB_KIND} bis ${R.AB_SELBST-1} Jahre</h2><p style="margin:10px 0 20px">Du legst das Profil an und zeigst deinen Ausweis. Nur geprüfte Vereine sehen es, ohne Foto und ohne ganzen Nachnamen.</p><a class="btn navy" href="#kind">Profil für mein Kind anlegen</a></div>
 <div class="karte"><h2>${R.AB_SELBST} und ${R.VOLLJAEHRIG-1} Jahre</h2><p style="margin:10px 0 20px">Dein Kind meldet sich selbst an und gibt deine E-Mail an. Du bekommst einen Link, zeigst deinen Ausweis und stimmst zu oder lehnst ab.</p>${D.ich?'':'<a class="btn linie" href="#konto">Schon zugestimmt? Anmelden</a>'}</div></div>
 <div class="karte" style="margin-top:20px"><h2>So schützen wir Kinder</h2><ul class="punkteliste" style="margin-top:12px"><li>Unter ${R.AB_KIND} gibt es keine Profile.</li><li>Kinder zeigen nie einen Ausweis, nur die Eltern.</li><li>Ein Profil erscheint erst, wenn Eltern, Verein und Tactico ja gesagt haben.</li><li>Ziehst du die Zustimmung zurück, ist das Profil sofort weg.</li><li>Niemand kann auf Tactico einem Kind schreiben. Es gibt keine Nachrichten und keine Kontaktdaten.</li></ul></div>`);
}
function elternLink(token){
 if(token=='vorschau'&&D.vorschau) token='vorschau';
 if(S.link?.token!=token){ S.link={token}; api('eltern/ansehen',{token}).then(a=>S.link={token,...a},e=>S.link={token,fehler:e.fehler}).then(()=>neu()); }
 const l=S.link; if(!l.n&&!l.fehler) return seite('Eltern-Portal','','<p>Lädt …</p>');
 if(l.fehler) return seite('Eltern-Portal','',`<div class="karte schmal"><h2>Der Link geht nicht mehr</h2><p style="margin:10px 0 20px">${esc(l.fehler[0])}</p><a class="btn navy" href="#eltern">Zum Eltern-Portal</a></div>`);
 return seite('Eltern-Portal','',`<div class="karte schmal"><h2>${esc(l.n)} möchte ein Profil auf Tactico</h2><p style="margin:10px 0 6px">${esc(l.vorname)} hat dich als Elternteil angegeben. Ohne deine Zustimmung wird nichts veröffentlicht.</p>${stufen([['Du siehst das ganze Profil',0],['Du zeigst kurz deinen Ausweis',0],['Du stimmst zu oder lehnst ab',0]])}${fehler()}<button class="btn navy" data-a="oeffnen">Weiter</button><p class="klein" style="margin-top:16px">Du kennst ${esc(l.vorname)} nicht? Dann schliess diese Seite einfach. ${schutz}</p></div>`);
}

/* ---------- Verein anmelden: Wer den Code auf die Website setzen kann, gehört zum Verein. Name und Website gibt es nur einmal. ---------- */
const vdaten=()=>{const f=S.form;return {name:f['v-name'],web:f['v-web'],liga:f['v-liga']||'3. Liga',verband:f['v-verband']||R.VERBAENDE[0],wer:f['v-wer'],funktion:f['v-funktion']||R.FUNKTIONEN[0],darf:!!f['v-darf'],logo:S.vlogo||undefined};};
let freiZeit=0, belegt=null;
function freiText(){
 const n=S.form['v-name'], d=R.domain(S.form['v-web']), v=belegt;
 if(v) return `<b class="fehler">${esc(v.n)} (${esc(v.web)}) ist ${v.ok?'schon verifiziert':'schon angemeldet und wird gerade geprüft'}.</b> Jeden Verein gibt es nur einmal. Gehörst du zum Verein und warst das nicht du? Dann melde es uns auf der Vereinsseite.`;
 if(d&&R.fremd(d)) return '<b class="fehler">Das ist keine eigene Vereinswebsite.</b> Dort kann jeder ein Konto eröffnen, darum zählt es nicht als Beweis.';
 return R.kern(n)&&R.domainOk(d)?`<b>✓ ${esc(R.text(n))} ist noch frei.</b>`:'Name und Website werden sofort geprüft. Jeden Verein gibt es nur einmal.';
}
function freiPruefen(){ clearTimeout(freiZeit); freiZeit=setTimeout(async()=>{ const d=vdaten(); belegt=d.name||d.web?(await api('frei',{name:d.name||'',web:d.web||''}).catch(()=>({}))).v||null:null; if($('#v-frei')) $('#v-frei').innerHTML=freiText(); },350); }
function verifizieren(){
 if(zu()) return baldOffen('Verein anmelden');
 const v=D.ich?.verein;
 if(v&&!(v.stand=='nein'&&S.vneu)){ const ok=v.stand=='ok', nein=v.stand=='nein', a=D.ich.ausweis.ok;
  return seite('Verein anmelden','',`<div class="g" style="max-width:860px">${v.gesetzt&&brauchtAusweis()?ausweisKarte():''}<div class="karte"><div class="reihe" style="flex-wrap:nowrap;gap:20px">${wappen(v)}<div><h2>${esc(v.n)}</h2><p>${ok?haken:nein?'<b>Antrag abgelehnt</b>':v.gesetzt?'<b>Wird geprüft</b>':`<b>Reserviert bis ${v.bis}</b>`}</p></div></div>
  ${nein?`<p style="margin:18px 0">Wir konnten nicht bestätigen, dass der Antrag vom Verein kommt. Der Name ist wieder frei.${v.grund?` Grund: ${esc(v.grund)}`:''}</p>`:stufen([['Name und Website sind frei',1],['Code auf der Website',v.gesetzt],['Du zeigst deinen Ausweis',a],['Tactico ruft den Verein an',ok],['Der Verein bekommt das Häkchen',ok]])}
  ${!nein&&!v.gesetzt?`<div class="hinweis" style="margin-bottom:20px"><h3>Setzt diesen Code auf ${esc(v.web)}</h3><p class="code">${v.code}</p><p>Auf die Startseite, auf «Kontakt» oder ins Impressum. Das kann nur, wer Zugang zur Website hat. Wir suchen ihn automatisch. Nach der Prüfung könnt ihr ihn wieder löschen.</p>${fehler()}<div class="reihe" style="margin-top:16px"><button class="btn linie" data-kopie="${v.code}">Code kopieren</button><button class="btn navy" data-a="code">Der Code ist online</button></div>${D.test?'<p class="klein" style="margin-top:12px">Im Testbetrieb musst du nichts auf eine Website setzen. Drück einfach auf «Der Code ist online».</p>':''}</div><p>Ohne Code verfällt die Reservation am ${v.bis}. So kann niemand einen fremden Verein blockieren.</p>`:''}
  <div class="reihe" style="margin-top:20px">${ok?`<a class="btn navy" href="#club-${v.id}">Zur Vereinsseite</a><a class="btn linie" href="#konto">Spieler bestätigen</a>`:nein?'<button class="btn navy" data-a="vneu">Neuer Antrag</button>':'<button class="btn linie" data-a="vweg">Antrag zurückziehen</button>'}</div></div></div>`); }
 if(S.vlogin&&!D.ich) return seite('Verein anmelden','',login('Bestätige deine E-Mail','Am besten die offizielle E-Mail vom Verein. Wir schicken dir einen Code.')+'<div class="reihe" style="margin-top:16px"><button class="btn linie" data-a="vzurueck">Zurück zu den Angaben</button></div>');
 return seite('Verein anmelden','Für Vorstand und Sekretariat, gratis. Jeden Verein gibt es nur einmal, und nur der echte Verein kommt durch.',`<form id="vf" class="karte" novalidate><h2>Dein Verein</h2><div class="g g2" style="margin-top:20px">
  <label class="f">Offizieller Name vom Verein<input id="v-name" value="${F('v-name')}" placeholder="z. B. FC Musterdorf" autocomplete="organization"></label><label class="f">Eigene Website vom Verein<input id="v-web" value="${F('v-web')}" placeholder="fcmusterdorf.ch" inputmode="url" autocapitalize="none"></label></div>
  <div class="hinweis" id="v-frei" aria-live="polite" style="margin:16px 0 20px">${freiText()}</div>
  <div class="g g3"><label class="f">Liga der ersten Mannschaft${ligaWahl('v-liga',S.form['v-liga']||'3. Liga')}</label><label class="f">Regionalverband${wahl('v-verband',R.VERBAENDE)}</label><label class="f">Logo (freiwillig)<input type="file" id="v-logo" accept="image/png,image/jpeg,image/webp"></label></div>
  <h2 style="margin-top:34px">Du</h2><div class="g g3" style="margin-top:20px"><label class="f">Vor- und Nachname<input id="v-wer" value="${F('v-wer')}" autocomplete="name"></label><label class="f">Funktion im Verein${wahl('v-funktion',R.FUNKTIONEN)}</label></div>
  <label class="check" style="margin-top:14px"><input type="checkbox" id="v-darf" ${an('v-darf')}> Ich darf diesen Verein offiziell vertreten und zeige dafür später meinen Ausweis.</label>${fehler()}
  <div class="reihe" style="margin-top:24px"><button class="btn navy">Weiter</button><a href="#pruefung">So prüfen wir</a></div></form>`);
}
const vereinSenden=knopf=>tun(knopf,'verein',vdaten(),()=>{ S.vlogin=S.vneu=false; S.vlogo=null; S.login={}; for(const x in S.form) if(x.startsWith('v-')) delete S.form[x]; geh('verein-verifizieren'); }).then(()=>{ if(S.errs.length&&S.vlogin){ S.vlogin=false; neu(); } });

/* ---------- Kontrolle: nur für das Team ---------- */
function fall(art,id,x,bild,text,bedingungen,checks){
 const c=S.check[id]||{}, alles=x.bereit&&checks.every((_,i)=>c[i]), da=x.stand;
 return `<div class="karte pruef">${bild}<div>${text}<ul class="auto">${bedingungen.map(([t,ok])=>`<li class="${ok?'ja':''}">${ok?'✓':'…'} ${t}</li>`).join('')}</ul><div class="haekchen">${checks.map((t,i)=>`<label class="check"><input type="checkbox" data-check="${id}" data-nr="${i}" ${c[i]||da=='ok'?'checked':''} ${da?'disabled':''}> ${t}</label>`).join('')}</div>${!da&&S.nein==id?`<label class="f" style="margin-top:12px">Grund (die Person sieht ihn)<input id="k-grund" maxlength="300" placeholder="z. B. Hintergrund im Bild ist unruhig"></label>`:''}</div>
 <div class="reihe akt">${da?`<b>${da=='ok'?'✓ Freigegeben':'Abgelehnt'}</b><button class="btn linie" data-a="entscheid" data-art="${art}" data-id="${id}" data-wert="">Rückgängig</button>`:`<button class="btn navy" data-a="entscheid" data-art="${art}" data-id="${id}" data-wert="ok" ${alles?'':'disabled'}>Freigeben</button><button class="btn linie" data-a="nein" data-art="${art}" data-id="${id}">${S.nein==id?'Ablehnung senden':'Ablehnen'}</button>`}</div></div>`;
}
const einrichtung=l=>l.length?`<div class="karte betont" style="margin-bottom:28px"><h2>Das fehlt noch bis zum Start</h2><ul class="punkteliste" style="margin-top:12px">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p style="margin-top:12px">${D.test?'Bis dahin läuft der Testbetrieb. Testdaten verschwinden von selbst, sobald die echte Anmeldung offen ist.':'Der Testbetrieb braucht nur die ersten zwei Punkte.'}</p>${D.test&&!D.vereine.length?'<div class="reihe" style="margin-top:16px"><button class="btn navy" data-a="beispiele">Beispielvereine zum Testen anlegen</button></div>':''}</div>`:'';
function kontrolle(){
 if(!D.vorschau&&!D.ich) return seite('Kontrolle','Nur für das Tactico-Team.',D.fehlt.length?einrichtung(D.fehlt):login('Anmelden','Mit der E-Mail vom Team.'));
 if(!D.vorschau&&!D.ich.team) return seite('Kontrolle','',`<div class="karte schmal"><p>Diese Seite ist nur für das Team. Du bist als ${esc(D.ich.email)} angemeldet.</p></div>`);
 if(!S.k){ S.k={laedt:1}; api('kontrolle',{}).then(a=>{S.k=a;neu();},e=>{S.errs=e.fehler;neu();}); }
 const k=S.k; if(!k.spieler) return seite('Kontrolle','',fehler()||'<p>Lädt …</p>');
 const offen=l=>`<p class="offen">${l.filter(x=>!x.stand).length} offen</p>`;
 return seite('Kontrolle','Nur für das Tactico-Team. Ausweis, Eltern und Verein prüft das System. Den Rest hakst du ab.',`${einrichtung(k.fehlt)}${fehler()}<h2>Vereine</h2>${offen(k.vereine)}
 <div class="g">${k.vereine.map(v=>fall('verein',v.uid,v,wappen(v),`<h3>${esc(v.n)}</h3><p>${esc(v.l)}, ${esc(v.v)}</p><p>${esc(v.wer)}, ${esc(v.mail)}</p><p><a href="https://${esc(v.web)}" target="_blank" rel="noopener noreferrer">${esc(v.web)}</a></p>`,[['Code auf der Website gefunden',1],[v.ausweis?`Ausweis: ${esc(v.ausweis)}`:'Ausweis fehlt noch',v.ausweis]],R.CHECKS_VEREIN)).join('')}</div>
 <h2 style="margin-top:44px">Spieler</h2>${offen(k.spieler)}
 <div class="g">${k.spieler.map(p=>fall('spieler',p.id,p,p.kind?'<div class="ohnebild">Kind, ohne Bild</div>':`<div style="width:110px">${portrait(p)}</div>`,`<h3>${esc(p.n)}</h3><p>${esc(p.p)}, ${datum(p.geb)}</p><p>${esc(p.c)}, ${esc(p.l)}</p><p>Registriernummer <b>${esc(p.pass)}</b></p>`,[[p.verein_ok=='ok'?`${esc(p.c)} hat bestätigt`:p.verein_ok=='nein'?`${esc(p.c)} sagt nein`:`${esc(p.c)} hat noch nicht bestätigt`,p.verein_ok=='ok'],[p.unter18?(p.person?'Eltern haben zugestimmt, mit Ausweis':'Eltern haben noch nicht zugestimmt'):(p.person?'Ausweis passt zu Name und Geburtsdatum':'Ausweis fehlt oder passt nicht'),p.person]],R.CHECKS_SPIELER(!p.kind))
  +((D.vorschau||p.beispiel)&&!p.verein_ok?`<div class="hinweis vs"><b>Nur zum Testen:</b> <button class="melden" style="color:inherit" data-a="vs-verein" data-id="${p.id}">Als ${esc(p.c)} bestätigen</button></div>`:'')).join('')}</div>
 ${D.vorschau?'':`<h2 style="margin-top:44px">Ausweis von Hand</h2><form id="kh" class="karte" novalidate style="margin-top:16px"><p>Für Leute, die ihren Ausweis nicht online zeigen wollen. Schaut ihn im Videoanruf an, macht keine Aufnahme, und schreibt Name und Geburtsdatum genau ab.</p><div class="g g2" style="margin-top:16px">${[['email','E-Mail vom Konto','email'],['vorname','Vorname','text'],['nachname','Nachname','text'],['geb','Geburtsdatum','date']].map(([n,b,a])=>`<label class="f">${b}<input name="${n}" type="${a}" autocomplete="off"></label>`).join('')}</div><div class="reihe" style="margin-top:20px"><button class="btn linie">Ausweis bestätigen</button></div></form>`}
 <h2 style="margin-top:44px">Meldungen</h2>${k.meldungen.length?`<div class="karte" style="margin-top:16px">${k.meldungen.map(m=>`<div class="zeile"><p><b>${esc(m.name)}</b>: Jemand meldet falsche Angaben.</p><button class="btn linie" data-a="entscheid" data-art="meldung" data-id="${m.id}">Erledigt</button></div>`).join('')}</div>`:'<p class="offen">Keine Meldungen</p>'}`);
}

/* ---------- Klicks und Eingaben ---------- */
const sicher=(was,tunWas)=>{ if(S.sicher==was){ S.sicher=null; tunWas(); } else { S.sicher=was; neu(); } }; // zweimal drücken, bevor etwas gelöscht wird
const KLICK={
 zurueck(){ S.step=Math.max(1,S.step-1); S.login={}; S.errs=[]; neu(); }, anderemail(){ S.login={email:S.login.email}; S.errs=[]; neu(); }, vzurueck(){ S.vlogin=false; S.errs=[]; neu(); }, vneu(){ S.vneu=true; neu(); },
 ausweis:b=>tun(b,'ausweis',{eltern:!!b.dataset.eltern,ja:!!$('#a-ja')?.checked},a=>{ if(a.url?.[0]=='#') geh(a.url.slice(1)); else if(a.url) location.href=a.url; else neu(); }),
 aendern:b=>bearbeiten([D.ich.spieler,...D.ich.kinder].find(x=>x?.id==b.dataset.id)),
 profilweg:b=>{ b.textContent='Wirklich löschen?'; b.dataset.a='profilweg2'; }, profilweg2:b=>tun(b,'spieler/loeschen',{id:b.dataset.id},()=>{neu();toast('Profil gelöscht.');}),
 elternnochmal:b=>tun(b,'eltern/nochmal',{},()=>toast('E-Mail verschickt.')), abmelden:b=>tun(b,'abmelden',{},()=>{S.k=null;S.login={};geh('konto');}),
 kontoweg:b=>sicher('konto',()=>tun(b,'konto/loeschen',{},()=>{S.k=null;S.login={};geh('start');toast('Dein Konto ist gelöscht.');})),
 gehoert:b=>tun(b,'verein/spieler',{id:b.dataset.id,ok:!!b.dataset.ja},()=>neu()),
 oeffnen:b=>tun(b,'eltern/oeffnen',{token:S.link.token},()=>{S.link=null;geh('eltern');}),
 zustimmen:b=>tun(b,'eltern/zustimmen',{id:b.dataset.id,sorge:$('#e-sorge').checked,ja:$('#e-ja').checked},()=>{neu();toast('Danke. Wir prüfen jetzt den Rest.');}),
 elternnein:b=>sicher(b.dataset.id,()=>tun(b,'eltern/zurueck',{id:b.dataset.id},()=>{neu();toast('Erledigt. Das Profil ist nicht sichtbar.');})),
 code:b=>tun(b,'verein/code',{},()=>neu()), vweg:b=>tun(b,'verein/weg',{},()=>neu()),
 nein:b=>{ if(S.nein!=b.dataset.id){ S.nein=b.dataset.id; neu(); $('#k-grund')?.focus(); } else { b.dataset.wert='nein'; KLICK.entscheid(b); } },
 entscheid:b=>{ const d=b.dataset, c=S.check[d.id]||{}; tun(b,'kontrolle/entscheid',{art:d.art,id:d.id,wert:d.wert||'',grund:$('#k-grund')?.value||'',haken:Array.from({length:3},(_,i)=>!!c[i])},a=>{S.k=a;S.nein=null;frisch();neu();}); },
 'vs-ausweis':b=>tun(b,'vs-ausweis',{wie:b.dataset.id},()=>{delete S.form['a-ja'];geh(D.ich.kinder.length&&!D.ich.spieler?'eltern':'konto');}), 'vs-verein':b=>tun(b,'vs-verein',{id:b.dataset.id},async()=>{S.k=null;await frisch();neu();}),
 nodaten:()=>toast('In der Vorschau gibt es keine Datei.'), testen(){ S.testen=true; try{localStorage.setItem('tactico-testen','1');}catch(e){} neu(); }, beispiele:b=>tun(b,'beispiele',{},async a=>{S.k=a;await frisch();neu();toast('Drei Beispielvereine sind da.');})
};
const frisch=()=>api('stand').then(nimm).catch(()=>{}); // Listen nach einer Entscheidung neu holen
document.addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(b) KLICK[b.dataset.a]?.(b); });
document.addEventListener('submit',e=>{
 const f=e.target.id, knopf=e.target.querySelector('button:not([type=button])'); e.preventDefault();
 if(f=='lg'){
  if(!S.login.gesendet){ const email=R.text($('#l-mail').value).toLowerCase(); S.login.email=email; return tun(knopf,'code',{email},a=>{ S.login={email,gesendet:true,vorschau:a.code,logs:a.logs}; neu(); $('#l-code')?.focus(); }); }
  return tun(knopf,'anmelden',{email:S.login.email,code:$('#l-code').value},async()=>{ S.login={}; S.k=null; const h=location.hash.slice(1);
   if(h=='registrieren'||h=='kind') return D.ich.spieler&&!S.kind&&!S.edit?geh('konto'):abschicken(); if(h=='verein-verifizieren') return D.ich.verein&&D.ich.verein.stand!='nein'?neu():vereinSenden(); zeichne(true); });
 }
 if(f=='kh') return tun(knopf,'kontrolle/ausweis',Object.fromEntries(new FormData(e.target)),a=>{S.k=a;neu();toast('Ausweis bestätigt.');});
 if(f=='reg'){
  S.errs=S.step==1?R.pruefeSpieler(daten(),{kind:S.kind,mail:D.ich?.email}):!S.photo&&!S.altfoto?['Bitte lade ein Bild hoch.']:[];
  if(S.errs.length) return neu(); const vorLogin=S.kind?1:2;
  if(S.step==vorLogin&&D.ich) return abschicken(knopf); S.step++; zeichne(true);
 }
 if(f=='vf'){ S.errs=R.pruefeVerein(vdaten()); if(belegt) S.errs.push('Dieser Verein ist schon vergeben.'); if(S.errs.length) return neu(); if(D.ich) return vereinSenden(knopf); S.vlogin=true; zeichne(true); }
});
document.addEventListener('input',e=>{ const t=e.target; if(!/^[arv]-/.test(t.id)||t.type=='file') return; S.form[t.id]=t.type=='checkbox'?t.checked:t.value;
 if(t.id=='v-name'||t.id=='v-web'){ belegt=null; $('#v-frei').innerHTML=freiText(); freiPruefen(); } if(t.id=='r-geb'&&$('#eltern')){ $('#eltern').hidden=!minderjaehrig(); $('.schritte>:last-child').textContent=minderjaehrig()?'Eltern':'Ausweis'; } merken(); });
document.addEventListener('change',e=>{ const t=e.target;
 if(t.id=='r-foto'&&t.files[0]) bildLesen(t.files[0],1000,400,x=>{S.photo=x;neu();}); if(t.id=='v-logo'&&t.files[0]) bildLesen(t.files[0],400,80,x=>{S.vlogo=x;});
 if(t.dataset.check){ (S.check[t.dataset.check]??={})[t.dataset.nr]=t.checked; neu(); } });

return {D,api,tun,laden,ausweisHolen,seiten:{registrieren,kind,konto,eltern,kontrolle,'verein-verifizieren':verifizieren,'ausweis-vorschau':ausweisVorschau},elternLink,wechsel(){ S.errs=[]; S.sicher=null; S.nein=null; S.k=null; }};
};

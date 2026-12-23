{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const weich=t=>t*t*(3-2*t);

/* ---------- Inhalte (hier kannst du Texte ändern) ---------- */

// Jeder Buchstabe von TACTICO ist ein Menü. x/y = Platz in der Aufstellung (in % vom Feld)
const MENUE=[
 {b:'T',n:'Taktiken',s:'Am Board erklärt',h:'taktiken',x:9,y:50},
 {b:'A',n:'Abo',s:'Start ist gratis',h:'abo',x:29,y:23},
 {b:'C',n:'Clubs',s:'Schweizer Vereine',h:'clubs',x:29,y:77},
 {b:'T',n:'Transfermarkt',s:'Ohne Marktwert',h:'transfermarkt',x:50,y:50},
 {b:'I',n:'Ich',s:'Mein Konto',h:'konto',x:71,y:23},
 {b:'C',n:'Coaching',s:'Übungen fürs Training',h:'coaching',x:71,y:77},
 {b:'O',n:'Online gehen',s:'Profil erstellen',h:'registrieren',x:91,y:50}
];

const SPIELER=[
 {id:'luca-meier',n:'Luca Meier',p:'Torhüter',y:2007,c:'FC Musterdorf',l:'3. Liga',r:'Aargau',s:'5 Zu-Null',st:[14,1260,5,3,1],sl:['Spiele','Minuten','Zu-Null','Penaltys gehalten','Gelbe Karten'],nr:1,f:'rechts'},
 {id:'arben-krasniqi',n:'Arben Krasniqi',p:'Sturm',y:2004,c:'SC Beispielstadt',l:'2. Liga',r:'Aargau',s:'11 Tore',st:[15,1188,11,4,2],nr:9,f:'links'},
 {id:'noah-steiner',n:'Noah Steiner',p:'Mittelfeld',y:2006,c:'FC Probe',l:'3. Liga',r:'Zürich',s:'6 Assists',st:[13,1040,3,6,0],nr:8,f:'rechts'},
 {id:'david-rossi',n:'David Rossi',p:'Verteidigung',y:2001,c:'FC Musterdorf',l:'3. Liga',r:'Aargau',s:'14 Spiele',st:[14,1230,1,1,4],nr:4,f:'rechts'},
 {id:'elias-brunner',n:'Elias Brunner',p:'Mittelfeld',y:2009,c:'SV Muster',l:'Junioren A',r:'Solothurn',s:'4 Tore',st:[12,860,4,3,0],nr:10,f:'beidfüssig'},
 {id:'malik-osei',n:'Malik Osei',p:'Sturm',y:1999,c:'SC Testdorf',l:'4. Liga',r:'Bern',s:'9 Tore',st:[13,990,9,2,1],nr:11,f:'rechts'}
];
const WERTE=['Spiele','Minuten','Tore','Assists','Gelbe Karten'];
// Trikotfarben: [Stoff, Ärmel, Schrift]
const TRIKOT={'FC Musterdorf':['#ffe11f','#0a1138','#0a1138'],'SC Beispielstadt':['#e2231a','#ffffff','#ffffff'],'FC Probe':['#ffffff','#0a1138','#0a1138'],'SV Muster':['#0a1138','#ffe11f','#ffffff'],'SC Testdorf':['#ffffff','#e2231a','#e2231a']};

// Taktiken: Feld 100 x 64. wir = Navy, geg = Weiss, z = Schritte.
// Pro Schritt: t = Text, w/g = neue Positionen {Spieler:[x,y]}, b = Ball, l = Abseitslinie
const TAKTIKEN=[
 {t:'Pressing einfach erklärt',k:'Taktik',d:'0:48',x:'Wann anlaufen, wer schiebt nach?',
  wir:[[79,35],[71,14],[71,50],[60,24],[60,40],[46,12],[44,32],[46,52]],geg:[[95,32],[85,11],[87,25],[87,39],[85,53],[72,28]],b:[88.5,27],
  z:[{t:'Der Gegner baut hinten auf. Wir stehen kompakt und warten.'},
     {t:'Pass nach aussen: Das ist das Signal. Der Flügel läuft sofort an.',b:[86,13],w:{1:[81,14],0:[80,26]}},
     {t:'Der Stürmer stellt den Rückpass zu, das Mittelfeld schiebt nach.',w:{0:[84,20],3:[75,13],4:[71,27],2:[74,40]},g:{5:[76,24]}},
     {t:'Kein Ausweg mehr. Ball erobert, direkt vor dem gegnerischen Tor.',b:[80,16],w:{1:[82,13]}}]},
 {t:'So baut der FC Aarau von hinten auf',k:'Clubs',d:'1:12',x:'Der Spielaufbau über den Goalie.',
  wir:[[5,32],[16,24],[16,40],[22,8],[22,56],[32,32],[46,20],[46,46],[62,32]],geg:[[27,26],[27,39],[40,14],[40,50],[42,32]],b:[7,34],
  z:[{t:'Der Goalie hat den Ball. Die Innenverteidiger gehen breit.',w:{1:[13,17],2:[13,47]}},
     {t:'Der Sechser lässt sich fallen und zieht einen Stürmer mit.',w:{5:[21,32]},g:{0:[24,29]}},
     {t:'Damit ist der Innenverteidiger frei. Flacher Pass vom Goalie.',b:[15,18.5]},
     {t:'Er dribbelt an und spielt durch die erste Linie. Aufbau gelungen.',w:{1:[27,17],6:[50,24]},b:[48,24]}]},
 {t:'Abseitsfalle: was der Schiri sieht',k:'Regeln',d:'0:55',x:'Das Timing der Viererkette entscheidet.',
  wir:[[6,32],[22,12],[22,25],[22,39],[22,52],[42,26]],geg:[[25,32],[50,34],[44,12],[44,52]],b:[48.5,36],
  z:[{t:'Der Stürmer lauert neben der Viererkette. Noch ist alles erlaubt.',l:22},
     {t:'Kurz vor dem Pass rückt die ganze Kette gemeinsam hoch.',w:{1:[33,12],2:[33,25],3:[33,39],4:[33,52]},l:33},
     {t:'Jetzt kommt der Pass. Genau in diesem Moment schaut der Schiri auf die Linie.',b:[36,34],l:33},
     {t:'Der Stürmer steht näher am Tor als Ball und Kette: Abseits.',b:[26.5,33.5],l:33}]},
 {t:'Die Raute im Mittelfeld',k:'Taktik',d:'1:05',x:'Vier Mittelfeldspieler, vier Aufgaben.',
  wir:[[34,32],[47,18],[47,46],[60,32],[74,24],[74,40],[18,12],[15,25],[15,39],[18,52]],geg:[[55,10],[55,26],[55,38],[55,54]],b:[36,34],
  z:[{t:'Unten der Sechser: Er sichert ab und verteilt die Bälle.'},
     {t:'Links und rechts die Achter: Sie ziehen den Gegner nach aussen.',w:{1:[48,13],2:[48,51]},g:{1:[54,19],2:[54,45]}},
     {t:'Oben der Zehner: Er bekommt den Ball im freien Raum dazwischen.',b:[60,34]},
     {t:'Die Stürmer laufen auseinander, der Zehner spielt steil.',w:{4:[86,18],5:[84,46]},b:[84.5,20]}]},
 {t:'FC Baden: Umschalten nach Ballgewinn',k:'Clubs',d:'0:59',x:'Drei Pässe bis zum Abschluss.',
  wir:[[30,32],[34,16],[34,48],[46,24],[50,46],[56,32]],geg:[[39,36],[48,14],[46,38],[62,18],[64,44],[96,32]],b:[34,33],
  z:[{t:'Der Gegner greift an, viele seiner Spieler sind aufgerückt.'},
     {t:'Ballgewinn. Der erste Pass geht sofort nach vorne.',w:{0:[34,30]},b:[47.5,25.5]},
     {t:'Zweiter Pass in die Mitte, die Flügel starten durch.',b:[58,33],w:{4:[72,54],1:[56,8]}},
     {t:'Dritter Pass in den Lauf, Abschluss. Der Gegner kommt zu spät.',w:{4:[86,42],5:[74,30]},b:[87.5,40]}]},
 {t:'Handspiel: was ist strafbar?',k:'Regeln',d:'0:44',x:'Die Regel 12 in 44 Sekunden.',
  wir:[[5,32],[11,26],[12,40],[24,32]],geg:[[26,18],[15.5,33],[34,40]],b:[24.5,19],
  z:[{t:'Flanke in den Strafraum, der Ball fliegt zum Verteidiger.'},
     {t:'Arm eng am Körper: normalerweise kein strafbares Handspiel.',b:[12.6,24.6]},
     {t:'Arm abgespreizt, der Körper wird unnatürlich grösser: strafbar.',w:{1:[11,28]},b:[13,27]},
     {t:'Das war im Strafraum. Es gibt Penalty.',b:[11,32],w:{0:[2,32],1:[24,24],2:[24,42],3:[26,30]},g:{1:[18,32],0:[27,19]}}]}
];
const UEBUNGEN=[
 {t:'Rondo 4 gegen 1',a:'E- bis D-Junioren',m:'15 Min.',x:'Ballsicherheit und Freilaufen unter Druck.'},
 {t:'Pressing-Spiel 6 gegen 6',a:'C-Junioren',m:'20 Min.',x:'Gemeinsam anlaufen, Passwege zustellen, Ball erobern.'},
 {t:'Aufbau über den Goalie',a:'B- bis A-Junioren',m:'25 Min.',x:'Flach rausspielen gegen hohes Pressing.'},
 {t:'Abschluss nach Flanke',a:'Aktive',m:'20 Min.',x:'Laufwege im Strafraum: erster Pfosten, zweiter Pfosten, Rückraum.'}
];
const CLUBS={'FC Aarau':['Spielaufbau über den Goalie','Pressing gegen Dreierkette','Standards: die kurze Ecke','Umschalten nach Ballverlust','Die Rolle der Achter'],'Grasshopper Club':['Das 3-4-3 im Ballbesitz','Flügelspiel und Hinterlaufen'],'FC Zürich':['Hohes Pressing im Derby','Konter über die Seiten','Der Sechser als Taktgeber'],'FC Baden':['Umschalten nach Ballgewinn','Kompakt im 4-4-2'],'FC Wettingen':['Lange Bälle und zweite Bälle']};
const REGELN=[
 {q:'Gibt es Abseits beim Einwurf?',a:'Nein. Beim Einwurf gibt es kein Abseits.'},
 {q:'Rückpass mit dem Kopf: Darf der Goalie den Ball in die Hand nehmen?',a:'Ja. Verboten ist nur der absichtliche Pass mit dem Fuss.'},
 {q:'Zählt ein Tor direkt aus dem Schiedsrichterball?',a:'Nein. Vorher müssen mindestens zwei Spieler den Ball berührt haben.'}
];
const PRUEFUNG=[
 {n:'Arben Krasniqi',c:'SC Beispielstadt',t:'vor 2 Std.',note:'Hintergrund neutral, Gesicht frontal.',bg:'#E9EEF0'},
 {n:'Noah Steiner',c:'FC Probe',t:'vor 5 Std.',note:'Hintergrund blau und unruhig.',bg:'#5E86B8'},
 {n:'Elias Brunner',c:'SV Muster',t:'gestern',note:'Unter 18: Eltern haben bestätigt.',bg:'#E4E8E2'}
];
const ABOS=[
 {n:'Fan',p:'Gratis',e:'',l:['Alle Taktiken und Clubanalysen','Übungen als PDF','Im Transfermarkt suchen'],k:'Gratis starten',h:'#warteliste'},
 {n:'Spielerprofil',p:'CHF 5',e:'einmalig',l:['Dein Profil im Transfermarkt','Bild von uns geprüft','Verifiziert mit Registriernummer','Für die ersten 100 gratis'],k:'Profil erstellen',h:'#registrieren',plan:'profil'},
 {n:'Profil Plus',p:'CHF 5',e:'pro Monat',l:['Alles vom Spielerprofil','Statistiken automatisch','Eigene Highlight-Clips','Oben in der Suche','Monatlich kündbar'],k:'Abo starten',h:'#registrieren',plan:'plus',top:1}
];

/* ---------- Zustand ---------- */
const S={takt:0,filter:'Alle',club:'FC Aarau',regel:{},pos:'Alle',liga:'Alle',q:'',step:1,plan:'profil',pay:'twint',form:{},errs:[],abo:true,dec:{},sent:false,photo:null};
const merken=()=>{try{window.claude?.hot?.snapshot?.(()=>({...S,photo:null}))}catch(e){}};
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(ruhig) document.documentElement.classList.add('ruhig');

/* ---------- Bausteine ---------- */
function trikot(p){
 const [st,ae,sc]=TRIKOT[p.c]||['#fff','#0a1138','#0a1138'], id='k'+p.id, name=esc(p.n.split(' ').pop().toUpperCase());
 const koerper='M84 26C100 40 160 40 176 26L206 38 200 120C198 170 200 214 204 250 160 262 100 262 56 250 60 214 62 170 60 120L54 38Z';
 return `<svg viewBox="0 0 260 270" role="img" aria-label="Trikot Nummer ${p.nr}, ${esc(p.n)}"><defs><clipPath id="${id}"><path d="${koerper}"/></clipPath></defs>
 <path d="M66 262c50 14 110 12 152-4l22-140 14-8-40-74z" fill="#062c08" opacity=".32"/>
 <path d="M54 38 6 92l32 30 26-22zM206 38l48 54-32 30-26-22z" fill="${ae}"/><path d="m12 86 32 30M248 86l-32 30" stroke="${st}" stroke-width="5"/>
 <path d="${koerper}" fill="${st}"/><g clip-path="url(#${id})"><path d="M168 20h50v250h-34c10-80 4-160-16-250z" fill="#000" opacity=".1"/><path d="M60 120c12 40 6 90 0 140M92 262c6-20 4-40 0-56" stroke="#000" stroke-opacity=".12" stroke-width="5" fill="none"/></g>
 <path d="M84 26c16 18 76 18 92 0" fill="none" stroke="${ae}" stroke-width="8"/>
 <g fill="${sc}" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900"><text x="130" y="84" font-size="${name.length>7?17:20}" letter-spacing="1">${name}</text><text x="130" y="184" font-size="104" style="font-stretch:112%">${p.nr}</text></g></svg>`;
}
const karte=p=>`<a class="trikot" href="#spieler-${p.id}">${trikot(p)}<div><h3>${p.n}</h3><p>${p.p}, Jahrgang ${p.y}</p><p>${p.c}, ${p.l}</p><p class="plus"><span>${p.s}</span><span>✓ Verifiziert</span></p></div></a>`;
const figur=()=>`<svg width="70" height="86" viewBox="0 0 70 86" aria-hidden="true"><circle cx="35" cy="30" r="17" fill="#33513a"/><path d="M2 86c4-24 16-34 33-34s29 10 33 34z" fill="#33513a"/></svg>`;

/* ---------- Taktikboard ---------- */
let schritt=0, uhr=0;
function stand(tk,s){
 const w=tk.wir.map(p=>p), g=tk.geg.map(p=>p); let b=tk.b, l=null;
 for(let i=0;i<=s;i++){const z=tk.z[i]; for(const k in z.w||{}) w[k]=z.w[k]; for(const k in z.g||{}) g[k]=z.g[k]; if(z.b) b=z.b; l=z.l??null;}
 return {w,g,b,l};
}
const ort=p=>`transform:translate(${p[0]}px,${p[1]}px)`;
function board(){
 const tk=TAKTIKEN[S.takt], s=stand(tk,schritt);
 return `<svg viewBox="-3.5 -1 107 66" role="img" aria-label="Taktikboard: ${esc(tk.t)}">
 <g fill="none" stroke="#fff" stroke-width=".55"><rect width="100" height="64"/><path d="M50 0v64M0 13.5h15.5v37H0M0 23h5.5v18H0M100 13.5H84.5v37H100M100 23h-5.5v18h5.5M0 28h-2.5v8H0M100 28h2.5v8H100M15.5 25.5a8.6 8.6 0 0 1 0 13M84.5 25.5a8.6 8.6 0 0 0 0 13"/><circle cx="50" cy="32" r="8.6"/></g>
 <g fill="#fff"><circle cx="50" cy="32" r=".7"/><circle cx="11" cy="32" r=".7"/><circle cx="89" cy="32" r=".7"/></g>
 <line id="abseits" y1="0" y2="64" stroke="#ffe11f" stroke-width=".9" stroke-dasharray="2 1.2" x1="0" x2="0" style="transition:transform 1s,opacity .3s;transform:translateX(${s.l||0}px);opacity:${s.l?1:0}"/>
 ${s.g.map((p,i)=>`<g class="sp" id="g${i}" style="${ort(p)}"><ellipse cx=".7" cy="1" rx="2.7" ry="2.6" fill="#062c08" opacity=".4"/><circle r="2.5" fill="#fff" stroke="#0a1138" stroke-width=".5"/></g>`).join('')}
 ${s.w.map((p,i)=>`<g class="sp" id="w${i}" style="${ort(p)}"><ellipse cx=".7" cy="1" rx="2.7" ry="2.6" fill="#062c08" opacity=".4"/><circle r="2.5" fill="#0a1138" stroke="#fff" stroke-width=".5"/></g>`).join('')}
 <g class="sp" id="b" style="${ort(s.b)}"><circle r="1.45" fill="#ffe11f" stroke="#0a1138" stroke-width=".45"/></g></svg>`;
}
const taktText=()=>TAKTIKEN[S.takt].z[schritt].t;
function taktTeil(mitFilter){
 const f=mitFilter?S.filter:'Alle';
 return `<div id="takt" class="auf-rasen">${mitFilter?`<div class="reihe" role="group" aria-label="Taktiken filtern" style="margin-bottom:22px">${['Alle','Taktik','Clubs','Regeln'].map(k=>`<button class="chip ${f==k?'on':''}" data-filter="${k}" aria-pressed="${f==k}">${k}</button>`).join('')}</div>`:''}
 <div class="takt"><div class="liste">${TAKTIKEN.map((t,i)=>f=='Alle'||t.k==f?`<button data-takt="${i}" class="${S.takt==i?'on':''}" aria-pressed="${S.takt==i}"><b>${t.t}</b><span class="klein">${t.d}</span><small>${t.x}</small></button>`:'').join('')}</div>
 <div class="board"><div id="brett">${board()}</div>
  <div class="ansagen"><p id="satz" aria-live="polite">${taktText()}</p><button class="btn gelb" id="spielen">Abspielen</button></div>
  <div class="punkte">${TAKTIKEN[S.takt].z.map((z,i)=>`<button data-schritt="${i}" class="${i<=schritt?'on':''}" aria-label="Schritt ${i+1}"></button>`).join('')}</div>
  <p class="klein">Navy sind wir, Weiss ist der Gegner, Gelb ist der Ball. Das fertige Video kommt später dazu.</p></div></div></div>`;
}
function zeige(n){
 schritt=n; const s=stand(TAKTIKEN[S.takt],n); if(!$('#brett')) return;
 s.w.forEach((p,i)=>$('#w'+i).style=ort(p)); s.g.forEach((p,i)=>$('#g'+i).style=ort(p)); $('#b').style=ort(s.b);
 const a=$('#abseits'); a.style.opacity=s.l?1:0; if(s.l) a.style.transform=`translateX(${s.l}px)`;
 $('#satz').textContent=taktText(); $$('.punkte button').forEach((b,i)=>b.classList.toggle('on',i<=n));
}
function halt(){clearInterval(uhr);uhr=0;const k=$('#spielen');if(k)k.textContent='Abspielen';}
function spiele(){
 halt(); zeige(0); $('#spielen').textContent='Stopp';
 uhr=setInterval(()=>{ if(!$('#brett')) return halt(); if(schritt<TAKTIKEN[S.takt].z.length-1) zeige(schritt+1); else halt(); },2600);
}

/* ---------- Startseite ---------- */
function start(){
 return `<section class="szene" id="szene">
 ${ruhig?ansage():''}
 <div class="buehne" id="buehne">
  <div class="feld" id="feld"><div class="gras"></div><svg id="striche" aria-hidden="true"></svg>
   <div class="wort" id="wort" aria-hidden="true">${MENUE.map(m=>`<span>${m.b}</span>`).join('')}</div>
   <nav aria-label="Menü als Aufstellung">${MENUE.map(m=>`<a class="platz ${m.b=='O'?'o':''}" href="#${m.h}"><i></i><span>${m.n}<small>${m.s}</small></span></a>`).join('')}</nav>
  </div>
  <div class="licht" id="licht"></div><div class="wurf" id="wurf"></div><div class="ball" id="ball"></div>
  ${ruhig?'':ansage()}
 </div></section>

 <section class="teil"><div class="w"><div class="kopf"><h2>Taktiken, die man sofort versteht</h2><p>Wähle eine Taktik und schau zu, wie sie Schritt für Schritt funktioniert.</p></div>${taktTeil(false)}</div></section>

 <section class="teil weiss"><div class="w zwei">
  <div><h2>Wie spielt dein Club?</h2><p>Wir zeichnen die Taktik nach, von der Super League bis zum Regionalfussball.</p>
   <div class="zeilen">${Object.keys(CLUBS).slice(0,4).map(c=>`<div class="zeile"><h3>${c}</h3><span>${CLUBS[c].length} Analysen</span></div>`).join('')}</div><a class="btn navy" href="#clubs">Alle Clubs</a></div>
  <div><h2>Dein nächstes Training</h2><p>Fertige Übungen für Juniorentrainer, gratis als PDF.</p>
   <div class="zeilen">${UEBUNGEN.map(e=>`<div class="zeile"><h3>${e.t}</h3><span>${e.m}</span></div>`).join('')}</div><a class="btn navy" href="#coaching">Alle Übungen</a></div>
 </div></section>

 <section class="teil"><div class="w"><div class="kopf"><h2>Weisst du es besser als der Schiri?</h2><p>Hinter Tactico steht ein aktiver Schiedsrichter aus dem Aargau. Tippe auf eine Karte für die Antwort.</p></div>${regeln()}</div></section>

 <section class="teil" style="padding-top:0"><div class="w"><div class="kopf"><h2>Der Transfermarkt für Amateure</h2><p>Hier zählt, was du auf dem Platz zeigst. Darum gibt es bei uns keinen Marktwert.</p></div>
  <div class="streifen" tabindex="0" aria-label="Beispielprofile">${SPIELER.slice(0,4).map(karte).join('')}</div>
  <div class="reihe" style="margin-top:22px"><a class="btn gelb" href="#transfermarkt">Alle Spieler ansehen</a><span class="klein">Beispielprofile</span></div></div></section>

 <section class="teil" style="padding-top:0"><div class="w"><div class="kopf"><h2>Dein Abonnement</h2><p>Drei Tickets, keine versteckten Kosten. Die Preise sind ein Vorschlag und noch nicht fix.</p></div>${tickets()}</div></section>

 <section class="torteil" id="warteliste"><div class="w">${tor()}</div><div class="torlinie"></div><div style="height:clamp(50px,7vw,90px)"></div></section>`;
}
const ansage=()=>`<div class="ansage" id="ansage"><div class="w"><h1>Fussball verstehen.<br>Gesehen werden.</h1><p>Taktik einfach erklärt und dein eigenes Spielerprofil im Schweizer Amateurfussball.</p><div class="reihe"><a class="btn gelb" href="#registrieren">Profil erstellen</a><a class="btn linie" href="#taktiken">Taktiken ansehen</a></div></div></div>`;
const regeln=()=>`<div class="schiri" id="regeln">${REGELN.map((r,i)=>S.regel[i]?`<button class="auf" data-regel="${i}"><span>${r.a}</span><small>Nochmal die Frage</small></button>`:`<button data-regel="${i}"><span>${r.q}</span><small>Antwort zeigen</small></button>`).join('')}</div>`;
const tickets=()=>`<div class="tickets">${ABOS.map(a=>`<div class="ticket ${a.top?'top':''}"><div><h3>${a.n}</h3><p class="zahl" style="margin-top:12px">${a.p} <small>${a.e}</small></p></div><ul>${a.l.map(x=>`<li>${x}</li>`).join('')}</ul><div class="abriss"><a class="btn navy" href="${a.h}" ${a.plan?`data-plan="${a.plan}"`:''}>${a.k}</a></div></div>`).join('')}</div>`;
const tor=()=>`<div class="tor" id="tor">${S.sent?`<h2>Tor! Du bist dabei.</h2><p>Sobald die Profile starten, melden wir uns. Im Entwurf wird noch nichts gesendet.</p>`:`<h2>Die ersten 100 Profile sind gratis</h2><p>Trag dich ein und du erfährst als Erster, wenn es losgeht.</p>
 <form id="wl"><label class="f">E-Mail<input id="wl-mail" type="email" required placeholder="du@beispiel.ch" autocomplete="email" style="width:min(290px,78vw)"></label><label class="f">Ich bin<select id="wl-rolle"><option>Spieler/in</option><option>Trainer/in</option><option>Fan</option></select></label><button class="btn gelb">Eintragen</button></form>`}<div class="ball" id="torball"></div></div>`;

/* Scroll-Szene: p läuft von 0 (Spielfeldrand) bis 1 (Aufstellung) */
let mass=null;
function messen(){
 const b=$('#buehne'); mass=null; if(!b) return;
 const W=b.clientWidth,H=b.clientHeight,hoch=W<H*1.05, wort=$('#wort'), sp=[...wort.children];
 wort.style.fontSize='100px'; const fs=100*(W*(hoch?.95:.9))/wort.offsetWidth; wort.style.fontSize=fs+'px';
 const ox=(W-wort.offsetWidth)/2, oy=H*(hoch?.2:.31)-wort.offsetHeight/2;
 wort.style.transform=`translate(${ox}px,${oy}px)`;
 const d=klemm(Math.min(W,H)*(hoch?.17:.15),58,112);
 b.style.setProperty('--d',d+'px');
 // Hochformat: gleiche Aufstellung, um 90 Grad gedreht
 const plaetze=MENUE.map(m=>hoch?[W*(m.y==50?.5:m.y<50?.27:.73),H*(.075+(m.x-9)/82*.76)]:[W*m.x/100,H*(.47+(m.y-50)/100*.98)]);
 mass={W,H,hoch,d,fs,plaetze,ky:hoch?2.9:1.6,sp:sp.map(e=>({e,x:ox+e.offsetLeft+e.offsetWidth/2,y:oy+e.offsetTop+e.offsetHeight/2}))};
 const r=Math.min(W,H)*.16,m=14, A=hoch?H:W, B=hoch?W:H, q=(x,y)=>hoch?`${y} ${x}`:`${x} ${y}`;
 const box=(t,h)=>{const o=(B-h)/2;return `M${q(m,o)}L${q(m+t,o)}L${q(m+t,o+h)}L${q(m,o+h)}M${q(A-m,o)}L${q(A-m-t,o)}L${q(A-m-t,o+h)}L${q(A-m,o+h)}`};
 const paesse=[[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[4,6],[5,6]].map(([a,z])=>`<path class="pass" pathLength="1" d="M${plaetze[a]}L${plaetze[z]}"/>`).join('');
 $('#striche').innerHTML=`<path class="linien" d="M${m} ${m}H${W-m}V${H-m}H${m}Z M${q(A/2,m)}L${q(A/2,B-m)} ${box(A*.15,B*.62)} ${box(A*.055,B*.32)}"/><circle class="linien" cx="${W/2}" cy="${H/2}" r="${r}"/>${paesse}`;
 $$('.platz').forEach((e,i)=>e.style.transform=`translate(${plaetze[i][0]}px,${plaetze[i][1]}px)`);
}
const rolle=(el,weg,gr)=>{ // Ballbild passend zum zurückgelegten Weg (12 Bilder = 72 Grad)
 const g=weg/(Math.PI*gr)*360, i=((Math.floor(g/6)%12)+12)%12; el.style.backgroundPosition=`${i/11*100}% 0`; };
function bild(){
 const sz=$('#szene');
 if(sz&&mass){
  const {W,H,hoch,d,fs,plaetze,ky}=mass, weg=sz.offsetHeight-$('#buehne').offsetHeight;
  const p=ruhig?1:klemm((scrollY-sz.offsetTop+$('header').offsetHeight)/(weg*.88));
  const k=weich(klemm(p/.62));
  $('#feld').style.transform=p>=.62?'none':`translateY(${(1-k)*H*(hoch?.02:.05)}px) rotateX(${(1-k)*(hoch?46:50)}deg)`;
  mass.sp.forEach((s,i)=>{
   const t=weich(klemm((p-.2-i*.035)/.42)), z=1+(d*.62/(fs*.72)-1)*t, bogen=Math.sin(t*Math.PI)*H*.05;
   s.e.style.transform=`translate(${(plaetze[i][0]-s.x)*t}px,${(plaetze[i][1]-s.y)*t-bogen}px) scale(${z},${z*(1+(ky-1)*(1-t))})`;
  });
  $$('.platz').forEach((e,i)=>{const t=klemm((p-.52-i*.035)/.12); e.style.visibility=t>.02?'visible':'hidden'; e.style.opacity=t; e.firstChild.style.transform=`scale(${.4+.6*weich(t)})`;});
  $$('.pass').forEach((e,i)=>e.style.strokeDashoffset=1-klemm((p-.76-i*.02)/.1));
  if(!ruhig){
   const a=$('#ansage'), o=1-klemm(p/.2); a.style.opacity=o; a.style.visibility=o?'visible':'hidden'; a.style.transform=`translateY(${-p*160}px)`;
   $('#licht').style.opacity=1-k;
   // Ball rollt vom Vordergrund neben den Stürmer
   const t=weich(klemm((p-.05)/.72)), g0=hoch?88:150, g1=d*.42, gr=g0+(g1-g0)*t;
   const x0=W*(hoch?.82:.8),y0=H*(hoch?.88:.75),zx=plaetze[6][0]-(hoch?d*.95:d*.1),zy=plaetze[6][1]-(hoch?d*.05:d*.86);
   const x=x0+(zx-x0)*t,y=y0+(zy-y0)*t;
   const ball=$('#ball'); ball.style.transform=`translate(${x-65}px,${y-65}px) scale(${gr/130})`; rolle(ball,(x-x0+(y0-y))*1.3,gr);
   $('#wurf').style.transform=`translate(${x-65+gr*.14}px,${y-22+gr*.42}px) scale(${gr/130*1.15})`;
  }
 }
 const tb=$('#torball');
 if(tb){ const r=$('#tor').getBoundingClientRect(), g=tb.offsetWidth, t=ruhig?1:klemm((innerHeight*1.02-r.bottom)/(innerHeight*.42)+.25);
  const x=-g-60+(r.width*.5+g*.5+60)*weich(klemm(t)); tb.style.transform=`translateX(${x}px)`; rolle(tb,x,g); }
}
let dran=0; const anstoss=()=>{ if(!dran) dran=requestAnimationFrame(()=>{dran=0;bild();}); };

/* ---------- Unterseiten ---------- */
const seite=(t,v,inhalt)=>`<section class="seite"><div class="w"><h1>${t}</h1>${v?`<p class="vor">${v}</p>`:''}${inhalt}</div></section>`;
const taktiken=()=>seite('Taktiken','Such dir eine Taktik aus und spiel sie am Board ab.',taktTeil(true));
const abo=()=>seite('Abonnement','Drei Tickets, keine versteckten Kosten. Die Preise sind ein Vorschlag und noch nicht fix.',tickets());
const clubs=()=>seite('Clubs','Wir zeichnen die Taktik am Board nach, ohne TV-Bilder. Von der Super League bis zum Regionalfussball.',`<div id="clubteil" class="karte"><div class="reihe">${Object.keys(CLUBS).map(c=>`<button class="chip ${S.club==c?'on':''}" data-club="${c}" aria-pressed="${S.club==c}">${c}</button>`).join('')}<button class="chip" style="border-style:dashed" data-toast="Danke! Vorschläge sammeln wir ab dem Start.">Club vorschlagen</button></div>
 <h2 style="margin:32px 0 18px">${S.club}</h2>${CLUBS[S.club].map((t,i)=>`<div class="zeile"><h3>${t}</h3><span>${['1:12','0:58','1:04','0:49','1:20'][i]} Min.</span></div>`).join('')}<p class="klein" style="margin-top:14px">Beispieltitel, die Videos kommen zum Start.</p></div>`);
const coaching=()=>seite('Coaching','Übungen für Juniorentrainer. Jedes PDF zeigt Aufbau, Ablauf und Coaching-Punkte.',`<div class="karte">${UEBUNGEN.map(e=>`<div class="zeile"><div><h3>${e.t}</h3><p>${e.x}</p><p><b>${e.a}, ${e.m}</b></p></div><button class="btn navy" data-toast="Das PDF zu «${e.t}» kommt mit dem Start der Website.">PDF</button></div>`).join('')}</div>`);

function markt(){
 const ligen=['Alle',...new Set(SPIELER.map(p=>p.l))];
 return seite('Transfermarkt','Spieler aus dem Schweizer Amateurfussball an einem Ort. Ohne Marktwert, denn hier zählt die Leistung.',`<div class="karte" style="margin-bottom:26px"><div class="suche"><label class="f">Suche<input id="tm-q" type="search" placeholder="Spieler, Verein oder Region" value="${esc(S.q)}"></label><label class="f">Liga<select id="tm-liga">${ligen.map(l=>`<option ${S.liga==l?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="reihe" id="tm-pos">${['Alle','Torhüter','Verteidigung','Mittelfeld','Sturm'].map(k=>`<button class="chip ${S.pos==k?'on':''}" data-pos="${k}" aria-pressed="${S.pos==k}">${k}</button>`).join('')}</div></div><div id="treffer">${treffer()}</div>
 <div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Du fehlst hier noch?</h3><p>Die ersten 100 Profile sind gratis.</p></div><a class="btn navy" href="#registrieren">Profil erstellen</a></div>`);
}
function treffer(){
 const q=S.q.trim().toLowerCase(), l=SPIELER.filter(p=>(S.pos=='Alle'||p.p==S.pos)&&(S.liga=='Alle'||p.l==S.liga)&&(!q||[p.n,p.c,p.r].join(' ').toLowerCase().includes(q)));
 return `<p style="margin-bottom:16px" aria-live="polite">${l.length} Spieler gefunden (Beispielprofile)</p>${l.length?`<div class="kabine">${l.map(karte).join('')}</div>`:'<div class="karte">Keine Spieler gefunden. Versuch einen anderen Filter.</div>'}`;
}
function profil(id){
 const p=SPIELER.find(x=>x.id==id)||SPIELER[0], spiele=[['23.11.','FC Beispiel','2:0'],['16.11.','SV Muster II','1:1'],['09.11.','FC Vorlage','0:2'],['02.11.','SC Testdorf II','3:1']];
 return `<section class="seite"><div class="w"><a href="#transfermarkt">Zurück zum Transfermarkt</a>
 <div class="profil">${trikot(p)}<div><h1>${p.n}</h1><p style="font-size:19px;font-weight:650">${p.p}, Nummer ${p.nr}<br>${p.c}, ${p.l}<br>Jahrgang ${p.y}, Fuss: ${p.f}</p><p style="margin:14px 0 20px">✓ Registriernummer verifiziert &nbsp; ✓ Bild geprüft</p><div class="reihe"><button class="btn gelb" data-toast="Profil teilen kommt mit dem Start.">Profil teilen</button><button class="btn linie" data-toast="Folgen kommt mit dem Start.">Folgen</button></div></div></div>
 <h2 style="margin-bottom:16px">Saison 2026/27</h2><div class="werte">${p.st.map((v,i)=>`<div><div class="zahl">${v}</div>${(p.sl||WERTE)[i]}</div>`).join('')}</div>
 <div class="breit"><div class="karte"><h3 style="margin-bottom:14px">Letzte Spiele</h3>${spiele.map(g=>`<div class="zeile"><span>${g[0]} &nbsp; <b>${g[1]}</b></span><b>${g[2]}</b></div>`).join('')}</div>
 <div class="karte"><h3 style="margin-bottom:10px">Stationen</h3><p><b>${p.c}</b>, seit 2024</p><p><b>${p.c} Junioren</b>, bis 2024</p><h3 style="margin:22px 0 10px">Highlights</h3><p>Noch kein Clip hochgeladen.</p></div></div>
 <p class="klein" style="margin-top:16px">Beispieldaten. Später sollen sie automatisch aus den Verbandsresultaten kommen.</p></div></section>`;
}
function alter(d){ if(!d) return null; const b=new Date(d+'T00:00'); if(isNaN(b)) return null; const t=new Date(); let a=t.getFullYear()-b.getFullYear(); if(t.getMonth()<b.getMonth()||(t.getMonth()==b.getMonth()&&t.getDate()<b.getDate())) a--; return a; }
const jung=()=>{const a=alter(S.form['r-geb']);return a!==null&&a>=16&&a<18;};
const F=k=>esc(S.form[k]||'');
const wahl=(id,o)=>`<select id="${id}">${o.map(x=>`<option ${S.form[id]==x?'selected':''}>${x}</option>`).join('')}</select>`;
function registrieren(){
 let t='';
 if(S.step==1) t=`<h2>Deine Daten</h2><div class="g g3" style="margin-top:20px">
  <label class="f">Vorname<input id="r-vor" value="${F('r-vor')}" autocomplete="given-name"></label><label class="f">Nachname<input id="r-nach" value="${F('r-nach')}" autocomplete="family-name"></label><label class="f">Geburtsdatum<input id="r-geb" type="date" value="${F('r-geb')}"></label>
  <label class="f">Verein<input id="r-ver" value="${F('r-ver')}" placeholder="z. B. FC Musterdorf"></label><label class="f">Position${wahl('r-pos',['Torhüter','Verteidigung','Mittelfeld','Sturm'])}</label><label class="f">Liga${wahl('r-liga',['2. Liga inter','2. Liga','3. Liga','4. Liga','5. Liga','Junioren'])}</label></div>
  <label class="f" style="margin-top:20px">Registriernummer (Spielerpass)<input id="r-nr" value="${F('r-nr')}" inputmode="numeric" placeholder="Nummer von deiner Spielerlizenz"></label><p class="klein" style="margin-top:6px">Damit bestätigen wir, dass du wirklich lizenziert spielst.</p>
  <div class="hinweis" style="margin-top:20px"><b>Mindestalter 16 Jahre.</b> Bist du unter 18, bestätigen deine Eltern die Anmeldung per E-Mail.<label class="f" id="eltern" style="margin-top:12px" ${jung()?'':'hidden'}>E-Mail der Eltern<input id="r-eltern" type="email" value="${F('r-eltern')}" placeholder="eltern@beispiel.ch"></label></div>
  <label class="check" style="margin-top:14px"><input type="checkbox" id="r-agb" ${S.form['r-agb']?'checked':''}> Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung.</label>`;
 if(S.step==2) t=`<h2>Dein Profilbild</h2><p style="margin-top:8px">Wir prüfen jedes Bild von Hand, damit der Transfermarkt seriös aussieht.</p><div class="g g2" style="margin-top:20px">
  <label class="ablage">${S.photo?`<img src="${S.photo}" alt="Dein Bild">`:'<span><b>Bild hochladen</b><br>JPG oder PNG, Gesicht frontal</span>'}<input type="file" id="r-foto" accept="image/*" aria-label="Bild hochladen"></label>
  <div class="g" style="align-content:center"><div class="reihe" style="flex-wrap:nowrap"><div class="foto" style="background:#E9EEF0">${figur()}</div><p><b>So passt es</b><br>Heller, neutraler Hintergrund, frontal, ohne Filter.</p></div><div class="reihe" style="flex-wrap:nowrap"><div class="foto" style="background:linear-gradient(135deg,#7a4b2a,#2b5f9e,#c49a2c)">${figur()}</div><p><b>So nicht</b><br>Unruhiger Hintergrund, Gruppenbild oder Sonnenbrille.</p></div></div></div>`;
 if(S.step==3) t=`<h2>Wähle dein Ticket</h2><div class="g g2" style="margin-top:18px">${[['profil','Spielerprofil','CHF 5 einmalig, für die ersten 100 gratis'],['plus','Profil Plus','CHF 5 pro Monat, mit Statistiken und Clips']].map(o=>`<label class="wahl ${S.plan==o[0]?'on':''}"><input type="radio" name="plan" value="${o[0]}" ${S.plan==o[0]?'checked':''}><span><b>${o[1]}</b><br>${o[2]}</span></label>`).join('')}</div>
  <h3 style="margin:28px 0 14px">Bezahlen mit</h3><div class="g g2">${[['twint','TWINT'],['karte','Kredit- oder Debitkarte']].map(o=>`<label class="wahl ${S.pay==o[0]?'on':''}"><input type="radio" name="pay" value="${o[0]}" ${S.pay==o[0]?'checked':''}><b>${o[1]}</b></label>`).join('')}</div><p class="klein" style="margin-top:12px">Im Entwurf wird nichts bezahlt. Die Zahlung wird erst beim Start angebunden.</p>`;
 if(S.step==4) t=`<h2>Fast geschafft${S.form['r-vor']?', '+F('r-vor'):''}!</h2><ol class="ablauf">${['Daten und Registriernummer erhalten','Bild hochgeladen','Tactico prüft dein Bild, meist innert 24 Stunden','Dein Profil erscheint im Transfermarkt'].map((x,i)=>`<li><i style="${i>1?'background:var(--hell);color:var(--navy)':''}">${i<2?'✓':i+1}</i>${x}</li>`).join('')}</ol><a class="btn navy" href="#konto">Zu meinem Konto</a>`;
 return `<section class="seite"><div class="w" style="max-width:980px"><h1>Profil erstellen</h1><p class="vor">In vier Schritten bist du im Transfermarkt. Die ersten 100 Profile sind gratis.</p>
 <div class="schritte">${['Daten','Bild','Ticket','Prüfung'].map((s,i)=>`<div class="${S.step==i+1?'on':S.step>i+1?'fertig':''}" ${S.step==i+1?'aria-current="step"':''}>${s}</div>`).join('')}</div>
 <form id="reg" class="karte" novalidate>${t}${S.errs.length?`<div role="alert" style="margin-top:16px">${S.errs.map(e=>`<p class="fehler">${e}</p>`).join('')}</div>`:''}
 ${S.step<4?`<div class="reihe zwischen" style="margin-top:26px">${S.step>1?'<button type="button" class="btn linie" id="zurueck">Zurück</button>':'<span></span>'}<button class="btn navy">${['','Weiter zum Bild','Weiter zum Ticket','Absenden'][S.step]}</button></div>`:''}</form></div></section>`;
}
function pruefe(){
 const f=S.form,e=[];
 if(S.step==1){
  if(!f['r-vor']||!f['r-nach']) e.push('Bitte Vor- und Nachname ausfüllen.');
  const a=alter(f['r-geb']);
  if(a===null) e.push('Bitte Geburtsdatum angeben.'); else if(a<16) e.push('Du musst mindestens 16 Jahre alt sein.');
  else if(a<18&&!/.+@.+\..+/.test(f['r-eltern']||'')) e.push('Unter 18: Bitte die E-Mail deiner Eltern angeben.');
  if(!f['r-ver']) e.push('Bitte deinen Verein angeben.');
  if(!/^\d{4,}$/.test((f['r-nr']||'').replace(/\s/g,''))) e.push('Bitte eine gültige Registriernummer angeben (nur Zahlen).');
  if(!f['r-agb']) e.push('Bitte die Nutzungsbedingungen akzeptieren.');
 }
 if(S.step==2&&!S.photo) e.push('Bitte lade ein Bild hoch.');
 return e;
}
const konto=()=>seite('Mein Konto','',`<div class="karte reihe zwischen" style="background:var(--gelb);margin-bottom:20px"><div><h2>Dein Bild wird geprüft</h2><p style="margin-top:8px">Sobald es freigegeben ist, geht dein Profil im Transfermarkt online.</p></div><a class="btn navy" href="#spieler-luca-meier">Mein Profil ansehen</a></div>
 <div class="g g3"><div class="karte"><h3>Abo: ${S.abo?'Profil Plus':'Spielerprofil'}</h3><p style="margin:8px 0 18px">${S.abo?'CHF 5 pro Monat, monatlich kündbar.':'Einmalig bezahlt. Ohne Statistiken und Clips.'}</p><button class="btn ${S.abo?'linie':'navy'}" id="abo-knopf">${S.abo?'Abo kündigen':'Auf Plus wechseln'}</button></div>
 <div class="karte"><h3>Registriernummer verknüpft</h3><p style="margin-top:8px">Statistiken kommen automatisch, sobald die Zusammenarbeit mit SFV und AFV steht.</p></div>
 <div class="karte"><h3>1 von 5 Highlight-Clips</h3><p style="margin:8px 0 18px">Lade deine besten Szenen hoch.</p><button class="btn navy" data-toast="Clip-Upload kommt mit dem Start.">Clip hochladen</button></div></div>
 <div class="karte" style="margin-top:20px"><h3 style="margin-bottom:10px">Einstellungen</h3><label class="check"><input type="checkbox" id="k-pub" checked> Profil öffentlich im Transfermarkt</label><label class="check"><input type="checkbox" id="k-mail" checked> E-Mail bei neuen Taktiken</label><label class="check"><input type="checkbox" id="k-trainer"> Trainer dürfen mich kontaktieren</label></div><p class="klein" style="margin-top:14px">Beispielkonto</p>`);
function kontrolle(){
 const offen=PRUEFUNG.filter((r,i)=>!S.dec[i]).length, frei=37+Object.values(S.dec).filter(d=>d=='ok').length;
 return seite('Bildkontrolle','Nur für das Tactico-Team. Erlaubt sind: heller, neutraler Hintergrund, Gesicht frontal, keine Filter, nur eine Person.',`<p style="font-size:20px;font-weight:750;margin-bottom:18px">${offen} Bilder offen, ${frei} von 100 Gratis-Plätzen vergeben (Beispieldaten)</p>
 <div class="g">${PRUEFUNG.map((r,i)=>{const d=S.dec[i];return `<div class="karte pruef"><div class="foto" style="background:${r.bg}">${figur()}</div><div><h3>${r.n}</h3><p>${r.c}, ${r.t}</p><p>${r.note}</p></div><div class="reihe akt">${d?`<b>${d=='ok'?'✓ Freigegeben, Account wird erstellt':'Abgelehnt, Spieler bekommt eine E-Mail'}</b><button class="btn linie" data-undo="${i}">Rückgängig</button>`:`<button class="btn navy" data-ok="${i}">Freigeben</button><button class="btn linie" data-no="${i}">Ablehnen</button>`}</div></div>`}).join('')}</div><p class="klein" style="margin-top:14px">Bei «Ablehnen» bekommt der Spieler den Grund per E-Mail und kann gratis ein neues Bild hochladen.</p>`);
}

/* ---------- Navigation ---------- */
const SEITEN={start,taktiken,abo,clubs,transfermarkt:markt,coaching,registrieren,konto,bildkontrolle:kontrolle};
const ALT={videos:'taktiken',preise:'abo',vereine:'clubs',uebungen:'coaching'}; // alte Links funktionieren weiter
let letzte='';
function zeichne(springen){
 let h=location.hash.slice(1)||'start'; h=ALT[h]||h;
 const v=h.startsWith('spieler-')?h:SEITEN[h]?h:'start';
 if(v!=letzte){halt();schritt=0;}
 $('#app').innerHTML=v.startsWith('spieler-')?profil(v.slice(8)):SEITEN[v]();
 const an=v.startsWith('spieler-')?'transfermarkt':v;
 $$('.links a,.tabs a').forEach(a=>{const o=a.getAttribute('href')=='#'+an;a.classList.toggle('on',o);o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
 messen(); bild();
 if(springen){ const z=v=='start'&&h!='start'&&document.getElementById(h); if(z) z.scrollIntoView({behavior:'instant'}); else scrollTo({top:0,behavior:'instant'}); }
 letzte=v; merken();
}
const neu=()=>{const y=scrollY;zeichne(false);scrollTo({top:y,behavior:'instant'});};
const tausche=(sel,html)=>{$(sel).outerHTML=html;merken();};
function toast(t){ $$('.toast').forEach(x=>x.remove()); const d=document.createElement('div'); d.className='toast'; d.setAttribute('role','status'); d.textContent=t; document.body.append(d); setTimeout(()=>d.remove(),2800); }

$('#blatt').innerHTML=`<div class="blatt"><button class="chip zu" id="zu">Schliessen</button>${MENUE.map(m=>`<a href="#${m.h}">${m.b}<span>${m.n}<small>${m.s}</small></span></a>`).join('')}</div>`;
$('#blatt').addEventListener('click',e=>{ if(e.target.id=='blatt'||e.target.closest('a,#zu')) $('#blatt').close(); });
$('#menu').addEventListener('click',()=>$('#blatt').showModal());

document.addEventListener('click',e=>{
 const pl=e.target.closest('[data-plan]'); if(pl) S.plan=pl.dataset.plan;
 const a=e.target.closest('a[href^="#"]');
 if(a&&a.getAttribute('href')==(location.hash||'#start')) { e.preventDefault(); zeichne(true); return; }
 const b=e.target.closest('button'); if(!b) return; const d=b.dataset, taktiksSeite=letzte=='taktiken';
 const tk=()=>tausche('#takt',taktTeil(taktiksSeite));
 if(d.takt!==undefined){halt();S.takt=+d.takt;schritt=0;tk();$(`[data-takt="${d.takt}"]`).focus({preventScroll:true});if(innerWidth<=860)$('.board').scrollIntoView({behavior:ruhig?'auto':'smooth'});requestAnimationFrame(()=>requestAnimationFrame(spiele));}
 else if(d.filter){halt();S.filter=d.filter;const i=TAKTIKEN.findIndex(t=>d.filter=='Alle'||t.k==d.filter);if(d.filter!='Alle'&&TAKTIKEN[S.takt].k!=d.filter){S.takt=i;schritt=0;}tk();}
 else if(d.schritt!==undefined){halt();zeige(+d.schritt);}
 else if(b.id=='spielen'){uhr?halt():spiele();}
 else if(d.regel!==undefined){S.regel[d.regel]=!S.regel[d.regel];tausche('#regeln',regeln());$(`[data-regel="${d.regel}"]`).focus({preventScroll:true});}
 else if(d.club){S.club=d.club;neu();}
 else if(d.pos){S.pos=d.pos;$$('#tm-pos button').forEach(x=>{const o=x.dataset.pos==S.pos;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});$('#treffer').innerHTML=treffer();merken();}
 else if(d.ok){S.dec[d.ok]='ok';neu();} else if(d.no){S.dec[d.no]='no';neu();} else if(d.undo){delete S.dec[d.undo];neu();}
 else if(d.toast) toast(d.toast);
 else if(b.id=='abo-knopf'){S.abo=!S.abo;neu();toast(S.abo?'Profil Plus ist wieder aktiv.':'Abo gekündigt. Läuft bis Ende Monat.');}
 else if(b.id=='zurueck'){S.step--;S.errs=[];neu();}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id=='tm-q'){S.q=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id=='tm-liga'){S.liga=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id.startsWith('r-')&&t.type!='file'){S.form[t.id]=t.type=='checkbox'?t.checked:t.value;if(t.id=='r-geb')$('#eltern').hidden=!jung();}
 merken();
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.name=='plan'){S.plan=t.value;neu();} else if(t.name=='pay'){S.pay=t.value;neu();}
 else if(t.id=='r-foto'&&t.files[0]){if(S.photo)URL.revokeObjectURL(S.photo);S.photo=URL.createObjectURL(t.files[0]);S.errs=[];neu();}
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id=='wl'){S.sent=true;tausche('#tor',tor());bild();}
 if(e.target.id=='reg'){S.errs=pruefe();if(!S.errs.length){S.step++;zeichne(true);}else neu();}
});
addEventListener('hashchange',()=>zeichne(true));
addEventListener('scroll',anstoss,{passive:true});
addEventListener('resize',()=>{messen();anstoss();});
document.fonts?.ready.then(()=>{messen();bild();});
document.fonts?.load?.('900 100px Archivo').then(()=>{messen();bild();}).catch(()=>{});

const los=d=>{ if(d&&typeof d=='object') Object.assign(S,d,{photo:null}); if(S.step>2&&!S.photo&&S.step<4) S.step=2; zeichne(true); };
window.claude?.hot?.ready?window.claude.hot.ready(los):los(window.claude?.hot?.data??{});
}

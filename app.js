{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const weich=t=>t*t*(3-2*t);

/* ---------- Inhalte (hier kannst du Texte ändern) ---------- */

// Jeder Buchstabe von TACTICO ist ein Menü. x/y = Platz in der Aufstellung (in % vom Feld)
const MENUE=[
 {b:'T',n:'Taktiken',s:'Barça, Real, dein Board',h:'taktiken',x:9,y:50},
 {b:'A',n:'Abo',s:'Start ist gratis',h:'abo',x:29,y:23},
 {b:'C',n:'Clubs',s:'Dein Verein, geprüft',h:'clubs',x:29,y:77},
 {b:'T',n:'Transfermarkt',s:'Ohne Marktwert',h:'transfermarkt',x:50,y:50},
 {b:'I',n:'Ich',s:'Mein Konto',h:'konto',x:71,y:23},
 {b:'C',n:'Coaching',s:'Übungen fürs Training',h:'coaching',x:71,y:77},
 {b:'O',n:'Online gehen',s:'Profil erstellen',h:'registrieren',x:91,y:50}
];

// Spielerprofile. foto: Dateiname vom Bild (Hochformat 4:5), leer = Platzhalter. spiele: null = Daten folgen
const SPIELER=[
 {id:'luca-meier',n:'Luca Meier',p:'Torhüter',geb:'2007-03-14',c:'FC Musterdorf',l:'3. Liga',r:'Aargau',nr:1,f:'rechts',foto:'',spiele:null},
 {id:'arben-krasniqi',n:'Arben Krasniqi',p:'Sturm',geb:'2004-08-02',c:'SC Beispielstadt',l:'2. Liga',r:'Aargau',nr:9,f:'links',foto:'',spiele:null},
 {id:'noah-steiner',n:'Noah Steiner',p:'Mittelfeld',geb:'2006-11-21',c:'FC Probe',l:'1. Liga Classic',r:'Zürich',nr:8,f:'rechts',foto:'',spiele:null},
 {id:'david-rossi',n:'David Rossi',p:'Verteidigung',geb:'2001-05-09',c:'FC Musterdorf',l:'3. Liga',r:'Aargau',nr:4,f:'rechts',foto:'',spiele:null},
 {id:'elias-brunner',n:'Elias Brunner',p:'Mittelfeld',geb:'2009-01-30',c:'SV Muster',l:'U-19',r:'Solothurn',nr:10,f:'beidfüssig',foto:'',spiele:null},
 {id:'malik-osei',n:'Malik Osei',p:'Sturm',geb:'1999-06-17',c:'SC Testdorf',l:'4. Liga',r:'Bern',nr:11,f:'rechts',foto:'',spiele:null}
];
// Alle Ligen im Schweizer Fussball. ab16:false = Kategorie ist jünger als unser Mindestalter und fehlt darum bei der Registrierung
const LIGEN=[
 {g:'Männer',l:['Super League','Challenge League','Promotion League','1. Liga Classic','2. Liga interregional','2. Liga','3. Liga','4. Liga','5. Liga']},
 {g:'Frauen',l:["Women's Super League",'Nationalliga B Frauen','1. Liga Frauen','2. Liga Frauen','3. Liga Frauen','4. Liga Frauen']},
 {g:'Junioren Spitzenfussball',l:['U-19','U-18','U-17','U-16']},
 {g:'Junioren Spitzenfussball bis 15',l:['U-15','FE-14','FE-13','FE-12'],ab16:false},
 {g:'Juniorinnen Spitzenfussball',l:['U-20 Frauen','U-18 Frauen','U-16 Frauen']},
 {g:'Juniorinnen Spitzenfussball bis 15',l:['U-15 Frauen'],ab16:false},
 {g:'Youth League',l:['Youth League A','Youth League B','Youth League FF-17']},
 {g:'Youth League bis 15',l:['Youth League C'],ab16:false},
 {g:'Junioren regional',l:['Junioren A','Junioren B','Juniorinnen FF']},
 {g:'Junioren regional bis 15',l:['Junioren C','Junioren D','Junioren E','Junioren F','Junioren G'],ab16:false},
 {g:'Senioren',l:['Senioren 30+','Senioren 40+','Senioren 50+']},
 {g:'Futsal',l:['Swiss Futsal Premier League','Futsal, andere Liga']}
];
const REGELN=[
 {q:'Gibt es Abseits beim Einwurf?',a:'Nein. Beim Einwurf gibt es kein Abseits.'},
 {q:'Rückpass mit dem Kopf: Darf der Goalie den Ball in die Hand nehmen?',a:'Ja. Verboten ist nur der absichtliche Pass mit dem Fuss.'},
 {q:'Zählt ein Tor direkt aus dem Schiedsrichterball?',a:'Nein. Vorher müssen mindestens zwei Spieler den Ball berührt haben.'}
];
// Vereine. ok:true = geprüft und sichtbar, ok:false = wartet in der Kontrolle. logo: Dateiname, leer = Wappen mit Kürzel
const VEREINE=[
 {id:'fc-musterdorf',n:'FC Musterdorf',k:'FCM',l:'3. Liga',v:'Aargau',web:'fcmusterdorf.example',mail:'info@fcmusterdorf.example',wer:'Sandra Muster, Präsidium',farbe:['#E2231A','#fff'],logo:'',ok:true},
 {id:'sc-beispielstadt',n:'SC Beispielstadt',k:'SCB',l:'2. Liga',v:'Aargau',web:'scbeispielstadt.example',mail:'sekretariat@scbeispielstadt.example',wer:'Marco Beispiel, Sekretariat',farbe:['#0A1138','#FFE11F'],logo:'',ok:true},
 {id:'sv-muster',n:'SV Muster',k:'SVM',l:'4. Liga',v:'Solothurn',web:'svmuster.example',mail:'info@svmuster.example',wer:'Nina Probst, Sportchefin',farbe:['#2C8526','#fff'],logo:'',ok:true},
 {id:'fc-probe',n:'FC Probe',k:'FCP',l:'1. Liga Classic',v:'Zürich',web:'fcprobe.example',mail:'info@fcprobe.example',wer:'Reto Probe, Präsidium',farbe:['#FFE11F','#0A1138'],logo:'',ok:false},
 {id:'sc-testdorf',n:'SC Testdorf',k:'SCT',l:'4. Liga',v:'Bern/Jura',web:'sctestdorf.example',mail:'sctestdorf@mail.example',wer:'Ali Test, Trainer',farbe:['#fff','#E2231A'],logo:'',ok:false,beleg:'bestaetigung.pdf'}
];
// Die 13 Regionalverbände
const VERBAENDE=['Aargau','Bern/Jura','Freiburg','Genf','Innerschweiz','Neuenburg','Nordwestschweiz','Ostschweiz','Solothurn','Tessin','Waadt','Wallis','Zürich'];
const PRUEFUNG=[
 {n:'Arben Krasniqi',c:'SC Beispielstadt',t:'vor 2 Std.',note:'Hintergrund neutral, Gesicht frontal.',bg:'#E9EEF0'},
 {n:'Noah Steiner',c:'FC Probe',t:'vor 5 Std.',note:'Hintergrund blau und unruhig.',bg:'#5E86B8'},
 {n:'Elias Brunner',c:'SV Muster',t:'gestern',note:'Unter 18: Eltern haben bestätigt.',bg:'#E4E8E2'}
];
const ABOS=[
 {n:'Fan',p:'Gratis',e:'',l:['Alle Taktiken und dein eigenes Board','Übungen als PDF','Im Transfermarkt suchen'],k:'Gratis starten',h:'#warteliste'},
 {n:'Spielerprofil',p:'CHF 5',e:'einmalig',l:['Dein Profil im Transfermarkt','Bild von uns geprüft','Verifiziert mit Registriernummer','Für die ersten 100 gratis'],k:'Profil erstellen',h:'#registrieren',plan:'profil'},
 {n:'Profil Plus',p:'CHF 5',e:'pro Monat',l:['Alles vom Spielerprofil','Statistiken automatisch','Eigene Highlight-Clips','Oben in der Suche','Monatlich kündbar'],k:'Abo starten',h:'#registrieren',plan:'plus',top:1}
];

/* ---------- Zustand ---------- */
const S={takt:0,filter:'Alle',brett:null,regel:{},pos:'Alle',liga:'Alle',jg:'Alle',stufe:'Alle',q:'',step:1,plan:'profil',pay:'twint',form:{},errs:[],abo:true,dec:{},vdec:{},cq:'',cv:'Alle',antrag:null,verr:[],vlogo:null,sent:false,photo:null};
const merken=()=>{try{window.claude?.hot?.snapshot?.(()=>({...S,photo:null}))}catch(e){}};
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(ruhig) document.documentElement.classList.add('ruhig');

/* ---------- Bausteine ---------- */
// Bild vom Spieler oder, solange keins da ist, der Platz dafür
const portrait=p=>`<div class="portrait">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.n)}" loading="lazy">`:`<svg viewBox="0 0 200 250" role="img" aria-label="Platz für das Foto von ${esc(p.n)}"><path d="M20 250c2-46 20-68 58-76l22 14 22-14c38 8 56 30 58 76z" fill="#8fa294"/><path d="M80 146h40v32l-20 14-20-14z" fill="#a9b9ad"/><path d="M80 158c12 10 28 10 40 0v10c-12 10-28 10-40 0z" fill="#8fa294"/><ellipse cx="100" cy="106" rx="37" ry="48" fill="#b9c7bc"/><path d="M61 104c-6-44 14-62 40-62s44 18 38 62c-4-18-10-28-18-32-16 6-34 6-46 0-8 6-12 16-14 32z" fill="#7d9183"/></svg><span>Foto folgt</span>`}</div>`;
const jahr=p=>p.geb.slice(0,4), datum=d=>d.split('-').reverse().join('.');
// Unter 18 zeigen wir öffentlich nur den Jahrgang
const geboren=p=>alter(p.geb)>=18?['Geburtsdatum',datum(p.geb)]:['Jahrgang',jahr(p)];
const angaben=p=>[geboren(p),['Liga',p.l],['Spiele',p.spiele??'Daten folgen']];
const liste=l=>`<dl>${l.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
const karte=p=>`<a class="spieler" href="#spieler-${p.id}">${portrait(p)}<div class="info"><h3>${esc(p.n)}</h3><p>${p.p}, ${esc(p.c)}</p>${liste(angaben(p))}</div></a>`;
const ligaWahl=(id,wert,nurAb16,alle)=>`<select id="${id}">${alle?`<option ${wert=='Alle'?'selected':''} value="Alle">Alle Ligen</option>`:''}${LIGEN.filter(g=>!nurAb16||g.ab16!==false).map(g=>`<optgroup label="${g.g}">${g.l.map(l=>`<option ${wert==l?'selected':''}>${l}</option>`).join('')}</optgroup>`).join('')}</select>`;
const figur=()=>`<svg width="70" height="86" viewBox="0 0 70 86" aria-hidden="true"><circle cx="35" cy="30" r="17" fill="#33513a"/><path d="M2 86c4-24 16-34 33-34s29 10 33 34z" fill="#33513a"/></svg>`;

/* ---------- Taktikboard ---------- */
// B = was gerade auf dem Feld steht. Bewegung läuft über die Zeit, damit der Ball den Spielern folgt.
const B={art:'',w:[],g:[],ball:null,ref:null,schritt:0,lauf:0,spielt:false,wart:0,spur:[],zug:null};
const kopie=l=>l.map(p=>[p[0],p[1]]);
const hoch=()=>innerWidth<=700;                       // Handy: Feld steht hochkant
const P=p=>hoch()?[p[1],100-p[0]]:[p[0],p[1]];
const ZP=(x,y)=>hoch()?[100-y,x]:[x,y];
const wo=(r,w=B.w,g=B.g)=>{ if(Array.isArray(r)) return r; const i=+r.slice(1), p=r[0]=='w'?w[i]:g[i]; return r[0]=='w'?[p[0]+2.3,p[1]+1.3]:[p[0]-2.3,p[1]+1.3]; };
const tk=()=>TAKTIKEN[S.takt];
function endstand(t,n){ // Positionen nach Schritt n (-1 = Startelf)
 const w=t.e.map(p=>[p[2],p[3]]), g=kopie(t.geg); let r=t.ball;
 for(let i=0;i<=n;i++){const z=t.z[i]; for(const k in z.w||{}) w[k]=[...z.w[k]]; for(const k in z.g||{}) g[k]=[...z.g[k]]; if(z.ab) r=z.ab; if(z.b) r=z.b.at(-1);}
 return {w,g,r};
}
function feld(titel,team,farbe,gegnerFarbe,ziehen){
 const h=hoch(), r=h?2.7:2.5, gf=gegnerFarbe||'#fff', q=(x,y)=>P([x,y]).join(' '), kreis=(x,y,rr)=>{const [a,b]=P([x,y]);return `<circle cx="${a}" cy="${b}" r="${rr}"/>`;};
 const kasten=(x,t,b)=>`M${q(x,32-b/2)}L${q(x+t,32-b/2)}L${q(x+t,32+b/2)}L${q(x,32+b/2)}`, bogen=(x,s)=>`M${q(x,25.5)}Q${q(x+s*6.5,32)} ${q(x,38.5)}`;
 return `<svg id="svg" viewBox="${h?'-1 -3.5 66 107':'-3.5 -1 107 66'}" role="group" aria-label="Taktikboard: ${esc(titel)}">
 <g fill="none" stroke="#fff" stroke-width=".5"><path d="${kasten(0,100,64)}ZM${q(50,0)}L${q(50,64)}${kasten(0,15.5,37)}${kasten(0,5.5,18)}${kasten(100,-15.5,37)}${kasten(100,-5.5,18)}${kasten(0,-2.5,8)}${kasten(100,2.5,8)}${bogen(15.5,1)}${bogen(84.5,-1)}"/>${kreis(50,32,8.6)}</g>
 <g fill="#fff">${kreis(50,32,.7)}${kreis(11,32,.7)}${kreis(89,32,.7)}</g><g id="flaeche"></g><g id="spur"></g>
 <g id="gegner">${B.g.map((p,i)=>`<g class="sp" data-sp="g${i}"><ellipse cx=".6" cy=".9" rx="${r+.2}" ry="${r}" fill="#062c08" opacity=".4"/><circle r="${r-.1}" fill="${gf}" stroke="${gf=='#fff'?'#0a1138':'#fff'}" stroke-width=".45"/></g>`).join('')}</g>
 ${B.w.map((p,i)=>`<g class="sp ${ziehen?'zieh':''}" data-sp="w${i}" ${ziehen?`tabindex="0" role="button" aria-label="${esc(team[i][1])} verschieben, mit den Pfeiltasten"`:''}><circle r="${r+1.8}" fill="transparent"/><ellipse cx=".6" cy=".9" rx="${r+.2}" ry="${r}" fill="#062c08" opacity=".4"/><circle r="${r}" fill="${farbe[0]}" stroke="${farbe[1]}" stroke-width=".55"/><text class="nr" y=".85" font-size="${String(team[i][0]).length>2?1.7:2.4}" fill="${farbe[2]||farbe[1]}">${team[i][0]}</text><text class="nm" y="${r+2.3}" font-size="${h?2.35:1.95}">${esc(team[i][1])}</text></g>`).join('')}
 <g class="sp" data-sp="b"><circle r="1.35" fill="#ffe11f" stroke="#0a1138" stroke-width=".45"/></g></svg>`;
}
function male(){
 if(!$('#svg')) return;
 const setz=(k,p)=>{const e=$(`[data-sp="${k}"]`); if(e){const [x,y]=P(p); e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)})`);}};
 B.w.forEach((p,i)=>setz('w'+i,p)); B.g.forEach((p,i)=>setz('g'+i,p)); if(B.ball) setz('b',B.ball);
 const q=p=>P(p).map(v=>v.toFixed(2)).join(' ');
 let f=''; const z=B.art=='famos'?tk().z[B.schritt]:{};
 if(z.f) f+=`<polygon points="${z.f.map(i=>q(B.w[i])).join(' ')}" fill="#ffe11f" fill-opacity=".26" stroke="#ffe11f" stroke-width=".4" stroke-linejoin="round"/>`;
 if(z.l){f+=`<path d="M${q([z.l,0])}L${q([z.l,64])}" stroke="#ffe11f" stroke-width=".7" stroke-dasharray="1.8 1.2"/>`;}
 (z.m||[]).forEach(([a,b])=>f+=`<path d="M${q(B.w[a])}L${q(B.g[b])}" stroke="#ffe11f" stroke-width=".6"/>`);
 (z.r||[]).forEach(i=>{const [x,y]=P(B.w[i]);f+=`<circle cx="${x}" cy="${y}" r="4.3" fill="none" stroke="#ffe11f" stroke-width=".7"/>`;});
 $('#flaeche').innerHTML=f;
 $('#spur').innerHTML=B.spur.map(s=>{const p=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);return `<path d="M${q(s.a)}L${q(s.b)}" fill="none" stroke="${s.pass?'#ffe11f':'#fff'}" stroke-opacity="${s.pass?.9:.6}" stroke-width="${s.pass?.45:.4}" ${s.pass||p<1?'':'stroke-dasharray="1.2 1"'}/>`}).join('');
}
// Lässt alle Punkte von hier zum Ziel gleiten. weg = Stationen des Balls
function gleite(ziel,weg,dauer,fertig){
 cancelAnimationFrame(B.lauf);
 const w0=kopie(B.w), g0=kopie(B.g), b0=B.ball?[...B.ball]:null, von=B.ref, n=weg.length, t0=performance.now();
 B.spur=[];
 if(ruhig) dauer=1;
 const bild1=t=>{
  const p=klemm((t-t0)/dauer), k=weich(klemm(p/(n>1?.72:.85)));
  B.w=w0.map((a,i)=>[a[0]+(ziel.w[i][0]-a[0])*k,a[1]+(ziel.w[i][1]-a[1])*k]);
  B.g=g0.map((a,i)=>[a[0]+(ziel.g[i][0]-a[0])*k,a[1]+(ziel.g[i][1]-a[1])*k]);
  B.spur=ziel.pfeile?w0.map((a,i)=>({a,b:B.w[i]})).filter((s,i)=>Math.hypot(ziel.w[i][0]-s.a[0],ziel.w[i][1]-s.a[1])>4):[];
  if(b0){
   if(!n) B.ball=von?wo(von):b0;
   else { const h=Math.min(n-1,Math.floor(p*n)), l=klemm((p*n-h-.25)/.75), a=h?wo(weg[h-1]):(von?wo(von):b0), z=wo(weg[h]);
    B.ball=[a[0]+(z[0]-a[0])*l,a[1]+(z[1]-a[1])*l];
    for(let i=0;i<=h;i++) B.spur.push({a:i?wo(weg[i-1]):(von?wo(von):b0),b:i<h?wo(weg[i]):B.ball,pass:1}); }
  }
  male();
  if(p<1) B.lauf=requestAnimationFrame(bild1); else { if(n) B.ref=weg[n-1]; fertig&&fertig(); }
 };
 B.lauf=requestAnimationFrame(bild1);
}
function halt(){ clearTimeout(B.wart); cancelAnimationFrame(B.lauf); B.spielt=false; const k=$('#spielen'); if(k) k.textContent=B.art=='eigen'?'Angriff abspielen':'Abspielen'; }

/* Berühmte Taktiken */
function setzeFamos(n){ B.art='famos'; B.schritt=n; const s=endstand(tk(),n); B.w=s.w; B.g=s.g; B.ref=s.r; B.ball=wo(s.r); B.spur=[]; }
function text(n){ $('#satz').textContent=tk().z[n].t; $$('.punkte button').forEach((b,i)=>b.classList.toggle('on',i<=n)); }
function schrittZu(n,danach){
 const z=tk().z[n], s=endstand(tk(),n); B.schritt=n; text(n);
 if(z.ab){B.ref=z.ab;}
 gleite({w:s.w,g:s.g,pfeile:true},z.b||[],1500+650*(z.b||[]).length,danach);
}
function spiele(){
 halt(); B.spielt=true; $('#spielen').textContent='Stopp'; setzeFamos(-1); B.schritt=0; male();
 const weiter=n=>schrittZu(n,()=>{ if(n<tk().z.length-1) B.wart=setTimeout(()=>B.spielt&&weiter(n+1),ruhig?3000:1700); else halt(); });
 weiter(0);
}
function taktTeil(mitFilter){
 const f=mitFilter?S.filter:'Alle', t=tk(); setzeFamos(0);
 return `<div id="takt" class="auf-rasen">${mitFilter?`<div class="reihe" role="group" aria-label="Taktiken filtern" style="margin-bottom:22px">${['Alle','Modern','Klassiker'].map(k=>`<button class="chip ${f==k?'on':''}" data-filter="${k}" aria-pressed="${f==k}">${k}</button>`).join('')}</div>`:''}
 <div class="takt"><div class="liste">${TAKTIKEN.map((x,i)=>f=='Alle'||x.k==f?`<button data-takt="${i}" class="${S.takt==i?'on':''}" aria-pressed="${S.takt==i}"><b>${x.t}</b><small>${x.c} ${x.j}</small></button>`:'').join('')}</div>
 <div class="board"><h3 class="titel">${t.t}: ${t.c} ${t.j}</h3><div id="brett">${feld(t.t,t.e,t.farbe,t.gegner)}</div>
  <div class="ansagen"><p id="satz" aria-live="polite">${t.z[0].t}</p><button class="btn gelb" id="spielen">Abspielen</button></div>
  <div class="punkte">${t.z.map((z,i)=>`<button data-schritt="${i}" class="${i<=0?'on':''}" aria-label="Schritt ${i+1}"></button>`).join('')}</div>
  <p class="klein">${t.i}</p></div></div></div>`;
}

/* Eigenes Board: Formation, Spielstil und Rollen ändern, Punkte ziehen */
const LEER=()=>({f:'4-3-3',stil:'Ausgewogen',ball:true,geg:true,off:{},...STILE.Ausgewogen});
function eigenLaden(){ let b=null; try{b=JSON.parse(localStorage.getItem('tactico-board'));}catch(e){} S.brett={...LEER(),...(S.brett||b||{})}; if(!FORMATIONEN[S.brett.f]) S.brett=LEER(); }
const eigenSpeichern=()=>{try{localStorage.setItem('tactico-board',JSON.stringify(S.brett));}catch(e){} merken();};
const nummern=f=>{const frei={TW:[1],RV:[2],RAV:[2],LV:[3],LAV:[3],IV:[4,5,15],ZDM:[6,16],ZM:[8,14,18],ZOM:[10],RF:[7],RM:[7],LF:[11],LM:[11],ST:[9,19]};const z={};return FORMATIONEN[f].map(([n])=>{z[n]=(z[n]??-1)+1;return [frei[n][z[n]],n];});};
function eigenZiel(mitBall=S.brett.ball){
 const o=S.brett, k=(mitBall?'m':'o')+o.f;
 const w=aufstellung(o.f,o,mitBall).map((p,i)=>{const d=o.off[k+i]||[0,0];return [klemm(p[0]+d[0],1,99),klemm(p[1]+d[1],1,63)];});
 const g=o.geg?aufstellung('4-4-2',{...STILE.Ausgewogen,linie:mitBall?35:50},!mitBall).map(p=>[100-p[0],64-p[1]]):[];
 // Kein Gegner steht genau auf einem von uns
 g.forEach(a=>w.forEach(b=>{const dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy);if(l<5.5){a[0]=klemm(a[0]+(dx||1)/(l||1)*(5.5-l),1,99);a[1]=klemm(a[1]+dy/(l||1)*(5.5-l),1,63);}}));
 return {w,g};
}
const finde=(...n)=>{for(const x of n){const i=FORMATIONEN[S.brett.f].findIndex(p=>p[0]==x);if(i>=0)return 'w'+i;}return 'w1';};
const ballOrt=m=>m?finde('ZDM','ZM'):S.brett.geg?'g6':finde('IV');
function setzeEigen(){ B.art='eigen'; const s=eigenZiel(); B.w=s.w;B.g=s.g;B.ref=ballOrt(S.brett.ball);B.ball=wo(B.ref);B.spur=[]; }
function umbau(){ // Regler oder Rolle geändert: Punkte gleiten an den neuen Ort
 halt(); const z=eigenZiel(); if(z.g.length!=B.g.length) return brettNeu(); gleite(z,[ballOrt(S.brett.ball)],650); $('#tipps').innerHTML=tipps(); $('#stile').innerHTML=stile(); eigenSpeichern();
}
function brettNeu(){ halt(); setzeEigen(); $('#brett').innerHTML=feld('Eigene Aufstellung',nummern(S.brett.f),['#0a1138','#fff'],null,true); male(); $('#tipps').innerHTML=tipps(); $('#stile').innerHTML=stile(); eigenSpeichern(); }
function eigenSpielen(){
 halt(); const o=S.brett; B.spielt=true; $('#spielen').textContent='Stopp';
 gleite(eigenZiel(false),[ballOrt(false)],900,()=>{ B.wart=setTimeout(()=>{
  o.ball=true; phaseZeigen(); const z=eigenZiel(true), st=+finde('ST').slice(1);
  gleite(z,[finde('IV'),finde('ZDM','ZM'),finde('ZOM','LF','LM','LAV'),'w'+st],3600,()=>{ const s=eigenZiel(true); s.w[st]=[90,30]; gleite({...s,pfeile:true},['w'+st,[101,32]],1500,()=>{halt();eigenSpeichern();}); });
 },900); });
}
const phaseZeigen=()=>$$('[data-phase]').forEach(b=>{const a=(b.dataset.phase=='mit')==S.brett.ball;b.classList.toggle('on',a);b.setAttribute('aria-pressed',a);});
function tipps(){
 const o=S.brett,l=[];
 l.push(o.linie>=70?'<b>Hohe Linie:</b> viel Druck, aber viel Raum hinter der Abwehr.':o.linie<=30?'<b>Tiefe Linie:</b> hinten sicher, dafür ist der Weg zum Tor lang.':'<b>Mittlere Linie:</b> ausgewogen zwischen Druck und Sicherheit.');
 l.push(o.laenge<=30?'<b>Kompakt:</b> gut fürs Gegenpressing, wenig Anspiele in die Tiefe.':o.laenge>=70?'<b>Weite Abstände:</b> gut für Konter, im Mittelfeld entstehen Lücken.':o.breite>=75?'<b>Breites Spiel:</b> zieht den Gegner auseinander, bei Ballverlust ist die Mitte offen.':o.breite<=35?'<b>Enges Spiel:</b> stark im Zentrum, über aussen verwundbar.':'<b>Abstände:</b> kurze Wege und trotzdem Platz zum Passen.');
 l.push(o.sechs=='fallen'?'<b>Sechser zwischen den Verteidigern:</b> ein Mann mehr im Spielaufbau.':o.st=='falsch'?'<b>Falsche Neun:</b> Überzahl im Mittelfeld, die Flügel müssen in die Tiefe.':o.av=='invers'?'<b>Inverse Aussenverteidiger:</b> mehr Kontrolle im Zentrum, die Flügel sind auf sich gestellt.':o.av=='offensiv'?'<b>Offensive Aussenverteidiger:</b> Überzahl am Flügel, hinten bleiben wenige.':'<b>Klassische Rollen:</b> jeder bleibt nah an seiner Position.');
 return l.map(x=>`<li>${x}</li>`).join('');
}
const stile=()=>Object.keys(STILE).map(k=>`<button class="chip ${S.brett.stil==k?'on':''}" data-stil="${k}" aria-pressed="${S.brett.stil==k}">${k}</button>`).join('');
function eigen(){
 eigenLaden(); setzeEigen(); const o=S.brett;
 const regler=(k,n,a,b)=>`<label class="regler"><span>${n}</span><input type="range" id="t-${k}" min="0" max="100" step="1" value="${o[k]}"><span class="enden"><i>${a}</i><i>${b}</i></span></label>`;
 const rolle1=(k,n,l)=>`<label class="f">${n}<select id="t-${k}">${l.map(([v,t])=>`<option value="${v}" ${o[k]==v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 return seite('Dein Board','Du bist der Trainer. Wähle Formation und Spielstil oder zieh die Spieler dorthin, wo du sie haben willst.',`<div class="wahlzeile auf-rasen"><label class="f">Formation<select id="t-f">${Object.keys(FORMATIONEN).map(f=>`<option ${f==o.f?'selected':''}>${f}</option>`).join('')}</select></label><div class="stilwahl"><b>Spielstil</b><div id="stile">${stile()}</div></div></div><div class="eigen">
 <div class="karte steuer"><div class="g g2x">${rolle1('av','Aussenverteidiger',[['klassisch','Klassisch'],['invers','Invers'],['offensiv','Offensiv']])}${rolle1('st','Stürmer',[['ziel','Zielspieler'],['falsch','Falsche Neun']])}${rolle1('sechs','Sechser',[['halten','Sichert ab'],['fallen','Fällt zurück']])}</div>
  ${regler('linie','Abwehrlinie','Tief','Hoch')}${regler('breite','Breite','Eng','Breit')}${regler('laenge','Abstände','Kompakt','Weit')}
  <label class="check"><input type="checkbox" id="t-geg" ${o.geg?'checked':''}> Gegner anzeigen (4-4-2)</label></div>
 <div class="board"><div class="reihe zwischen" style="margin-bottom:14px"><div class="reihe auf-rasen" role="group" aria-label="Spielphase"><button class="chip ${o.ball?'on':''}" data-phase="mit" aria-pressed="${o.ball}">Mit Ball</button><button class="chip ${o.ball?'':'on'}" data-phase="ohne" aria-pressed="${!o.ball}">Gegen den Ball</button></div><button class="btn gelb" id="spielen">Angriff abspielen</button></div>
  <div id="brett">${feld('Eigene Aufstellung',nummern(o.f),['#0a1138','#fff'],null,true)}</div>
  <ul id="tipps">${tipps()}</ul><button class="btn linie" id="board-leer">Zurücksetzen</button></div></div>`);
}
// Ziehen mit Maus oder Finger
const zieh=(i,x,y)=>{ const o=S.brett,k=(o.ball?'m':'o')+o.f+i, a=aufstellung(o.f,o,o.ball)[i]; B.w[i]=[klemm(x,1,99),klemm(y,1,63)]; o.off[k]=[B.w[i][0]-a[0],B.w[i][1]-a[1]]; if(B.ref&&!Array.isArray(B.ref)) B.ball=wo(B.ref); male(); };
document.addEventListener('pointerdown',e=>{ const s=e.target.closest?.('.zieh'); if(!s) return; if(B.spielt||B.art!='eigen'){halt();} cancelAnimationFrame(B.lauf); B.spur=[]; const ziel=eigenZiel(); if(B.ref&&Array.isArray(B.ref)) B.ref=ballOrt(S.brett.ball); B.w=ziel.w;B.g=ziel.g; B.zug=+s.dataset.sp.slice(1); s.setPointerCapture(e.pointerId); s.classList.add('greift'); s.focus({preventScroll:true}); male(); e.preventDefault(); });
document.addEventListener('pointermove',e=>{ if(B.zug===null) return; const m=$('#svg').getScreenCTM().inverse(), p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m); zieh(B.zug,...ZP(p.x,p.y)); });
for(const t of ['pointerup','pointercancel']) document.addEventListener(t,()=>{ if(B.zug===null) return; B.zug=null; $$('.greift').forEach(x=>x.classList.remove('greift')); eigenSpeichern(); });
document.addEventListener('keydown',e=>{ const s=e.target.closest?.('.zieh'), d={ArrowUp:[0,-2],ArrowDown:[0,2],ArrowLeft:[-2,0],ArrowRight:[2,0]}[e.key]; if(!s||!d) return; e.preventDefault(); halt(); const i=+s.dataset.sp.slice(1), [x,y]=P(B.w[i]); zieh(i,...ZP(x+d[0],y+d[1])); eigenSpeichern(); });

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

 <section class="teil"><div class="w"><div class="kopf"><h2>Die berühmtesten Taktiken</h2><p>Von Cruyffs Holland bis zu Barça heute. Wähle eine aus und schau zu, wie sie funktioniert.</p></div>${taktTeil(false)}<div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Und wie würdest du spielen?</h3><p>Stell deine eigene Elf auf, ändere Rollen und Spielstil.</p></div><a class="btn navy" href="#board">Dein Board öffnen</a></div></div></section>

 <section class="teil weiss"><div class="w zwei">
  <div><h2>Ist dein Verein dabei?</h2><p>Echte Schweizer Vereine können sich hier verifizieren. Wir prüfen jeden Antrag von Hand.</p>
   <div class="zeilen">${gepruefte().slice(0,3).map(v=>`<a class="zeile" href="#club-${v.id}"><h3>${esc(v.n)}</h3><span>${haken}</span></a>`).join('')}</div><div class="reihe"><a class="btn navy" href="#verein-verifizieren">Verein verifizieren</a><a class="btn linie" href="#clubs">Alle Clubs</a></div><span class="klein">Beispielvereine</span></div>
  <div><h2>Dein nächstes Training</h2><p>Fertige Übungen von den G-Junioren bis zu den Aktiven, gratis als PDF.</p>
   <div class="zeilen">${UEBUNGEN.slice(0,5).map(e=>`<div class="zeile"><h3><a href="#uebung-${e.id}">${e.t}</a></h3><span>${e.m}</span></div>`).join('')}</div><a class="btn navy" href="#coaching">Alle Übungen</a></div>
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
const taktiken=()=>seite('Taktiken','Zehn Ideen von Barça, Real, Milan und anderen grossen Teams, alle an einem Board. Oder bau deine eigene.',`${taktTeil(true)}<div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Dein Board</h3><p>Formation, Spielstil und Rollen ändern, Spieler frei verschieben.</p></div><a class="btn navy" href="#board">Selbst aufstellen</a></div>`);
const abo=()=>seite('Abonnement','Drei Tickets, keine versteckten Kosten. Die Preise sind ein Vorschlag und noch nicht fix.',tickets());
const haken='<span class="haken"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#2C8526"/><path d="M5.5 10.4l3 3 6-6.6" fill="none" stroke="#fff" stroke-width="2.4"/></svg>Verifiziert</span>';
const alleVereine=()=>S.antrag?[S.antrag,...VEREINE]:VEREINE;
const gepruefte=()=>alleVereine().filter(v=>v.ok||S.vdec[v.id]=='ok');
const logoVon=v=>v.id=='antrag'?S.vlogo:v.logo;
const wappen=v=>logoVon(v)?`<img class="wappen" src="${esc(logoVon(v))}" alt="Logo ${esc(v.n)}">`:`<svg class="wappen" viewBox="0 0 80 92" aria-hidden="true"><path d="M4 4h72v44c0 22-18 34-36 40C22 82 4 70 4 48z" fill="${v.farbe[0]}" stroke="#0A1138" stroke-width="4"/><text x="40" y="51" text-anchor="middle" font-size="24" font-weight="850" fill="${v.farbe[1]}">${esc(v.k)}</text></svg>`;
const spielerVon=v=>SPIELER.filter(p=>p.c==v.n);
function clubListe(){
 const q=S.cq.trim().toLowerCase(), l=gepruefte().filter(v=>(S.cv=='Alle'||v.v==S.cv)&&(!q||v.n.toLowerCase().includes(q)));
 return l.length?`<div class="g gross">${l.map(v=>`<a class="karte club" href="#club-${v.id}">${wappen(v)}<div><h3>${esc(v.n)}</h3><p>${esc(v.l)}, ${esc(v.v)}</p>${haken}</div></a>`).join('')}</div>`:`<div class="karte"><h3>Kein geprüfter Verein gefunden</h3><p>Ist es dein Verein? Dann verifiziere ihn oben als Erster.</p></div>`;
}
const clubs=()=>seite('Clubs','Echte Schweizer Vereine, von Tactico geprüft. Das Häkchen zeigt, dass wirklich der Verein dahintersteht.',`<div class="karte reihe zwischen" style="background:var(--gelb);margin-bottom:20px"><div><h2>Verifiziere deinen Verein</h2><p style="margin-top:8px">Für Vorstand, Sekretariat und Trainer. Gratis und in wenigen Minuten ausgefüllt.</p></div><a class="btn navy" href="#verein-verifizieren">${S.antrag?'Mein Antrag':'Verein verifizieren'}</a></div>
 <div class="karte" style="margin-bottom:20px"><div class="suche" style="margin:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"><label class="f">Verein suchen<input id="cl-q" type="search" placeholder="Name vom Verein" value="${esc(S.cq)}"></label><label class="f">Regionalverband<select id="cl-v">${['Alle',...VERBAENDE].map(x=>`<option ${S.cv==x?'selected':''}>${x}</option>`).join('')}</select></label></div></div>
 <div id="club-liste">${clubListe()}</div><p class="klein" style="margin-top:14px">Beispielvereine</p>`);
function club(id){
 const v=gepruefte().find(x=>x.id==id); if(!v) return clubs();
 const l=spielerVon(v);
 return `<section class="seite"><div class="w"><a href="#clubs">Zurück zu allen Clubs</a><div class="clubkopf">${wappen(v)}<div><h1>${esc(v.n)}</h1>${haken}</div></div>
 <div class="karte" style="max-width:620px;margin-bottom:36px">${liste([['Liga',v.l],['Regionalverband',v.v],['Website',v.web]])}</div>
 <h2 style="margin-bottom:18px">Spieler auf Tactico</h2>${l.length?`<div class="kabine">${l.map(karte).join('')}</div>`:'<p>Noch kein Spieler von diesem Verein hat ein Profil.</p>'}<p class="klein" style="margin-top:16px">${v.id=='antrag'?'Dein Verein, nur in diesem Entwurf sichtbar':'Beispielverein'}</p></div></section>`;
}
/* Verein verifizieren: Die offizielle E-Mail muss zur Website passen, sonst braucht es eine Bestätigung vom Vorstand */
const domain=x=>(x||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/?#]/)[0];
const mailOk=x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((x||'').trim());
const mailPasst=()=>{const d=domain(S.form['v-web']),m=(S.form['v-mail']||'').trim().toLowerCase().split('@')[1]||'';return !!d&&(m==d||m.endsWith('.'+d));};
const brauchtBeleg=()=>mailOk(S.form['v-mail'])&&!!domain(S.form['v-web'])&&!mailPasst();
const belegText=()=>S.form['v-beleg']?`Ausgewählt: ${esc(S.form['v-beleg'])}`:'PDF oder Foto, vom Vorstand unterschrieben';
function verifizieren(){
 if(S.antrag){ const d=S.vdec.antrag, v=S.antrag;
  return seite('Verein verifizieren','',`<div class="karte"><div class="reihe" style="flex-wrap:nowrap;gap:20px">${wappen(v)}<div><h2>${esc(v.n)}</h2><p>${d=='ok'?haken:d=='no'?'<b>Antrag abgelehnt</b>':'<b>In Prüfung</b>'}</p></div></div>
  ${d=='no'?'<p style="margin:18px 0">Die Angaben haben nicht gereicht. Du kannst den Antrag anpassen und nochmals schicken.</p>':`<ol class="ablauf">${['Antrag ausgefüllt','Tactico prüft Verein, E-Mail und Funktion','Der Verein bekommt das Häkchen'].map((x,i)=>{const f=i==0||d=='ok';return `<li><i style="${f?'':'background:var(--hell);color:var(--navy)'}">${f?'✓':i+1}</i>${x}</li>`}).join('')}</ol>`}
  <div class="reihe">${d=='ok'?'<a class="btn navy" href="#club-antrag">Zur Vereinsseite</a>':'<a class="btn navy" href="#clubs">Zu den Clubs</a>'}<button class="btn linie" id="v-neu">Antrag ändern</button></div><p class="klein" style="margin-top:16px">Im Entwurf wird noch nichts gesendet. Unter <a href="#bildkontrolle">Kontrolle (Team)</a> kannst du den Antrag selbst freigeben.</p></div>`);
 }
 return seite('Verein verifizieren','Damit niemand einen Verein erfinden kann, prüfen wir jeden Antrag von Hand.',`<form id="vf" class="karte" novalidate><h2>Dein Verein</h2><div class="g g3" style="margin-top:20px">
  <label class="f">Name vom Verein<input id="v-name" value="${F('v-name')}" placeholder="z. B. FC Musterdorf" autocomplete="organization"></label><label class="f">Liga der ersten Mannschaft${ligaWahl('v-liga',S.form['v-liga']||'3. Liga')}</label><label class="f">Regionalverband${wahl('v-verband',VERBAENDE)}</label>
  <label class="f">Website vom Verein<input id="v-web" value="${F('v-web')}" placeholder="fcmusterdorf.ch" inputmode="url" autocapitalize="none"></label><label class="f">Vereinsnummer beim SFV (falls bekannt)<input id="v-nr" value="${F('v-nr')}" inputmode="numeric"></label>
  <label class="f">Logo (freiwillig)<input type="file" id="v-logo" accept="image/*"></label></div>
  <h2 style="margin-top:34px">Du</h2><div class="g g3" style="margin-top:20px"><label class="f">Vor- und Nachname<input id="v-wer" value="${F('v-wer')}" autocomplete="name"></label><label class="f">Funktion${wahl('v-funktion',['Präsidium','Vorstand','Sekretariat','Sportchef/in','Juniorenobmann/-frau','Trainer/in'])}</label><label class="f">Offizielle E-Mail vom Verein<input id="v-mail" type="email" value="${F('v-mail')}" placeholder="info@fcmusterdorf.ch" autocomplete="email"></label></div>
  <div class="hinweis" style="margin-top:20px"><b>So prüfen wir.</b> Am schnellsten geht es, wenn die E-Mail zur Website gehört, zum Beispiel info@fcmusterdorf.ch.<div id="v-belegteil" style="margin-top:14px" ${brauchtBeleg()?'':'hidden'}><label class="f">Deine E-Mail gehört nicht zur Website. Lade bitte eine Bestätigung vom Verein hoch.<input type="file" id="v-beleg" accept="application/pdf,image/*"></label><p class="klein" id="v-belegname" style="margin-top:6px">${belegText()}</p></div></div>
  <label class="check" style="margin-top:14px"><input type="checkbox" id="v-darf" ${S.form['v-darf']?'checked':''}> Ich darf diesen Verein offiziell vertreten.</label>
  ${S.verr.length?`<div role="alert" style="margin-top:16px">${S.verr.map(e=>`<p class="fehler">${e}</p>`).join('')}</div>`:''}
  <div class="reihe" style="margin-top:24px"><button class="btn navy">Antrag absenden</button></div></form>
 <div class="g g3" style="margin-top:20px">${[['Häkchen','Alle sehen, dass euer Verein echt ist.'],['Eigene Vereinsseite','Mit Logo, Liga und Website.'],['Eure Spieler','Profile aus eurem Verein erscheinen auf eurer Seite.']].map(([a,b])=>`<div class="karte"><h3>${a}</h3><p style="margin-top:6px">${b}</p></div>`).join('')}</div>`);
}
function vereinPruefen(){
 const f=S.form,e=[];
 if(!(f['v-name']||'').trim()) e.push('Bitte den Namen vom Verein angeben.');
 if(!/^[^\s.]+(\.[^\s.]+)+$/.test(domain(f['v-web']))) e.push('Bitte die Website vom Verein angeben, zum Beispiel fcmusterdorf.ch.');
 if(!(f['v-wer']||'').trim()) e.push('Bitte deinen Namen angeben.');
 if(!mailOk(f['v-mail'])) e.push('Bitte die offizielle E-Mail vom Verein angeben.');
 else if(brauchtBeleg()&&!f['v-beleg']) e.push('Bitte die Bestätigung vom Verein hochladen, weil die E-Mail nicht zur Website gehört.');
 if(!f['v-darf']) e.push('Bitte bestätigen, dass du den Verein vertreten darfst.');
 if(gepruefte().some(v=>v.id!='antrag'&&v.n.toLowerCase()==(f['v-name']||'').trim().toLowerCase())) e.push('Dieser Verein ist schon verifiziert.');
 return e;
}
function antragAus(f){
 const n=f['v-name'].trim(), w=n.split(/\s+/);
 return {id:'antrag',n,k:(w.length>1?w.map(x=>x.length<=3&&x==x.toUpperCase()?x:x[0]).join(''):n).slice(0,4).toUpperCase(),l:f['v-liga']||'3. Liga',v:f['v-verband']||VERBAENDE[0],web:domain(f['v-web']),mail:f['v-mail'].trim(),wer:`${f['v-wer'].trim()}, ${f['v-funktion']||'Präsidium'}`,nr:f['v-nr']||'',beleg:brauchtBeleg()?f['v-beleg']:'',farbe:['#fff','#0A1138'],ok:false};
}
const uebKarte=u=>`<a class="spieler" href="#uebung-${u.id}">${skizze(u.bilder[0])}<div class="info"><h3>${u.t}</h3><p>${u.x}</p>${liste([['Stufe',u.a],['Dauer',u.m],['Spieler',u.s]])}</div></a>`;
const uebListe=()=>`<div class="kabine breit">${UEBUNGEN.filter(u=>S.stufe=='Alle'||u.gr.includes(S.stufe)).map(uebKarte).join('')}</div>`;
const coaching=()=>seite('Coaching','Fertige Übungen mit Zeichnung, Ablauf und Tipps. Jede gibt es auch als PDF zum Ausdrucken.',`<div class="reihe zwischen" style="margin-bottom:24px"><div class="reihe" id="ueb-stufe">${[['Alle','Alle'],['Kinder','Kinder (G bis E)'],['Junioren','Junioren (D bis A)'],['Aktive','Aktive']].map(([k,n])=>`<button class="chip ${S.stufe==k?'on':''}" data-stufe="${k}" aria-pressed="${S.stufe==k}">${n}</button>`).join('')}</div><a class="btn gelb" href="uebungen/alle-uebungen.pdf" target="_blank" rel="noopener">Alle Übungen als PDF</a></div><div id="ueb-liste">${uebListe()}</div>`);
// Video: YouTube-Link oder Videodatei, sonst der Platz dafür
function film(v){
 if(!v) return '<p>Das Video zu dieser Übung folgt.</p>';
 const y=v.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
 return y?`<iframe class="film" src="https://www.youtube-nocookie.com/embed/${y[1]}" title="Video zur Übung" allowfullscreen loading="lazy"></iframe>`:`<video class="film" src="${esc(v)}" controls playsinline preload="metadata"></video>`;
}
function uebung(id){
 const u=UEBUNGEN.find(x=>x.id==id)||UEBUNGEN[0], li=l=>l.map(x=>`<li>${x}</li>`).join('');
 return `<section class="seite uebung"><div class="w"><a href="#coaching">Zurück zu allen Übungen</a><div class="reihe zwischen kopf"><div><h1>${u.t}</h1><p>${u.x}</p></div><a class="btn gelb" href="uebungen/${u.id}.pdf" target="_blank" rel="noopener">PDF öffnen</a></div>
 <div class="g g2">${u.bilder.map((b,i)=>`<figure>${skizze(b)}<figcaption>Bild ${i+1}: ${b.t}</figcaption></figure>`).join('')}</div>${LEGENDE}
 <div class="g g2"><div class="karte">${liste([['Stufe',u.a],['Dauer',u.m],['Spieler',u.s],['Feld',u.f],['Material',u.mat]])}</div><div class="karte"><h3>Aufbau</h3><ul>${li(u.auf)}</ul></div>
 <div class="karte"><h3>Ablauf</h3><ol>${li(u.abl)}</ol></div><div class="karte"><h3>Darauf achten</h3><ul>${li(u.co)}</ul></div>
 <div class="karte"><h3>Anpassen</h3><p><b>Leichter:</b> ${u.lei}</p><p style="margin-top:8px"><b>Schwerer:</b> ${u.sch}</p></div><div class="karte"><h3>Video</h3>${film(u.video)}</div></div></div></section>`;
}

function markt(){
 // Alle Jahrgänge vom Mindestalter 16 bis 1960
 const neuster=new Date().getFullYear()-16, jg=['Alle',...Array.from({length:neuster-1959},(_,i)=>String(neuster-i))];
 return seite('Transfermarkt','Spieler aus dem Schweizer Amateurfussball an einem Ort. Ohne Marktwert, denn hier zählt die Leistung.',`<div class="karte" style="margin-bottom:26px"><div class="suche"><label class="f">Suche<input id="tm-q" type="search" placeholder="Spieler, Verein oder Region" value="${esc(S.q)}"></label><label class="f">Liga${ligaWahl('tm-liga',S.liga,false,true)}</label><label class="f">Jahrgang<select id="tm-jg">${jg.map(l=>`<option ${S.jg==l?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="reihe" id="tm-pos">${['Alle','Torhüter','Verteidigung','Mittelfeld','Sturm'].map(k=>`<button class="chip ${S.pos==k?'on':''}" data-pos="${k}" aria-pressed="${S.pos==k}">${k}</button>`).join('')}</div></div><div id="treffer">${treffer()}</div>
 <div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Du fehlst hier noch?</h3><p>Die ersten 100 Profile sind gratis.</p></div><a class="btn navy" href="#registrieren">Profil erstellen</a></div>`);
}
function treffer(){
 const q=S.q.trim().toLowerCase(), l=SPIELER.filter(p=>(S.pos=='Alle'||p.p==S.pos)&&(S.liga=='Alle'||p.l==S.liga)&&(S.jg=='Alle'||jahr(p)==S.jg)&&(!q||[p.n,p.c,p.r].join(' ').toLowerCase().includes(q)));
 return `<p style="margin-bottom:16px" aria-live="polite">${l.length} Spieler gefunden (Beispielprofile)</p>${l.length?`<div class="kabine">${l.map(karte).join('')}</div>`:`<div class="karte reihe zwischen"><div><h3>Hier ist noch niemand</h3><p>${S.liga=='Alle'?'Versuch einen anderen Filter.':`Für «${S.liga}» gibt es mit diesen Filtern noch kein Profil.`}</p></div><button class="btn linie" id="tm-leer">Filter zurücksetzen</button></div>`}`;
}
function profil(id){
 const p=SPIELER.find(x=>x.id==id)||SPIELER[0];
 return `<section class="seite"><div class="w"><a href="#transfermarkt">Zurück zum Transfermarkt</a>
 <div class="profil">${portrait(p)}<div><h1>${p.n}</h1><p style="font-size:19px;font-weight:650">${p.p}, Nummer ${p.nr}</p>${liste([geboren(p),['Verein',p.c+(gepruefte().some(v=>v.n==p.c)?' ✓':'')],['Liga',p.l],['Region',p.r],['Starker Fuss',p.f],['Spiele',p.spiele??'Daten folgen']])}<div class="reihe" style="margin-top:22px">${gepruefte().filter(v=>v.n==p.c).map(v=>`<a class="btn navy" href="#club-${v.id}">Zum Verein</a>`).join('')}<button class="btn gelb" data-toast="Profil teilen kommt mit dem Start.">Profil teilen</button><button class="btn linie" data-toast="Folgen kommt mit dem Start.">Folgen</button></div></div></div>
 <div class="g g2"><div class="karte"><h3 style="margin-bottom:10px">Statistik Saison 2026/27</h3><p>Anzahl Spiele, Tore und Resultate erscheinen hier, sobald die genauen Daten vorliegen.</p></div>
 <div class="karte"><h3 style="margin-bottom:10px">Highlights</h3><p>Noch kein Clip hochgeladen.</p></div></div>
 <p class="klein" style="margin-top:16px">Beispielprofil</p></div></section>`;
}
function alter(d){ if(!d) return null; const b=new Date(d+'T00:00'); if(isNaN(b)) return null; const t=new Date(); let a=t.getFullYear()-b.getFullYear(); if(t.getMonth()<b.getMonth()||(t.getMonth()==b.getMonth()&&t.getDate()<b.getDate())) a--; return a; }
const jung=()=>{const a=alter(S.form['r-geb']);return a!==null&&a>=16&&a<18;};
const F=k=>esc(S.form[k]||'');
const wahl=(id,o)=>`<select id="${id}">${o.map(x=>`<option ${S.form[id]==x?'selected':''}>${x}</option>`).join('')}</select>`;
function registrieren(){
 let t='';
 if(S.step==1) t=`<h2>Deine Daten</h2><div class="g g3" style="margin-top:20px">
  <label class="f">Vorname<input id="r-vor" value="${F('r-vor')}" autocomplete="given-name"></label><label class="f">Nachname<input id="r-nach" value="${F('r-nach')}" autocomplete="family-name"></label><label class="f">Geburtsdatum<input id="r-geb" type="date" value="${F('r-geb')}"></label>
  <label class="f">Verein<input id="r-ver" value="${F('r-ver')}" placeholder="z. B. FC Musterdorf"></label><label class="f">Position${wahl('r-pos',['Torhüter','Verteidigung','Mittelfeld','Sturm'])}</label><label class="f">Liga${ligaWahl('r-liga',S.form['r-liga']||'3. Liga',true)}</label></div>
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
 const vo=alleVereine().filter(v=>!v.ok);
 return seite('Kontrolle','Nur für das Tactico-Team. Hier gibst du Vereine und Profilbilder frei.',`<h2>Vereine</h2><p style="font-size:20px;font-weight:750;margin:10px 0 18px">${vo.filter(v=>!S.vdec[v.id]).length} Anträge offen</p>
 <div class="g">${vo.map(v=>{const d=S.vdec[v.id];return `<div class="karte pruef">${wappen(v)}<div><h3>${esc(v.n)}</h3><p>${esc(v.l)}, ${esc(v.v)}${v.nr?', Vereinsnummer '+esc(v.nr):''}</p><p>${esc(v.wer)}</p><p>${esc(v.web)} und ${esc(v.mail)}</p><p><b>${v.beleg?'E-Mail passt nicht zur Website, Bestätigung: '+esc(v.beleg):'E-Mail passt zur Website'}</b></p></div><div class="reihe akt">${d?`<b>${d=='ok'?'✓ Verifiziert, steht jetzt bei den Clubs':'Abgelehnt, Verein bekommt eine E-Mail'}</b><button class="btn linie" data-vundo="${v.id}">Rückgängig</button>`:`<button class="btn navy" data-vok="${v.id}">Verifizieren</button><button class="btn linie" data-vno="${v.id}">Ablehnen</button>`}</div></div>`}).join('')}</div>
 <p class="klein" style="margin:14px 0 44px">Vor dem Verifizieren: Website öffnen und schauen, ob die Person dort mit dieser Funktion steht. Im Zweifel die Nummer auf der Website anrufen.</p>
 <h2>Profilbilder</h2><p style="margin:8px 0">Erlaubt sind: heller, neutraler Hintergrund, Gesicht frontal, keine Filter, nur eine Person.</p><p style="font-size:20px;font-weight:750;margin-bottom:18px">${offen} Bilder offen, ${frei} von 100 Gratis-Plätzen vergeben (Beispieldaten)</p>
 <div class="g">${PRUEFUNG.map((r,i)=>{const d=S.dec[i];return `<div class="karte pruef"><div class="foto" style="background:${r.bg}">${figur()}</div><div><h3>${r.n}</h3><p>${r.c}, ${r.t}</p><p>${r.note}</p></div><div class="reihe akt">${d?`<b>${d=='ok'?'✓ Freigegeben, Account wird erstellt':'Abgelehnt, Spieler bekommt eine E-Mail'}</b><button class="btn linie" data-undo="${i}">Rückgängig</button>`:`<button class="btn navy" data-ok="${i}">Freigeben</button><button class="btn linie" data-no="${i}">Ablehnen</button>`}</div></div>`}).join('')}</div><p class="klein" style="margin-top:14px">Bei «Ablehnen» bekommt der Spieler den Grund per E-Mail und kann gratis ein neues Bild hochladen.</p>`);
}

/* ---------- Navigation ---------- */
const SEITEN={start,taktiken,board:eigen,abo,clubs,transfermarkt:markt,coaching,registrieren,konto,bildkontrolle:kontrolle,'verein-verifizieren':verifizieren};
const ALT={videos:'taktiken',preise:'abo',vereine:'clubs',kontrolle:'bildkontrolle',uebungen:'coaching'}; // alte Links funktionieren weiter
let letzte='';
function zeichne(springen){
 let h=location.hash.slice(1)||'start'; h=ALT[h]||h;
 const ti=h.startsWith('taktik-')?TAKTIKEN.findIndex(t=>'taktik-'+t.id==h):-1; if(ti>=0){S.takt=ti;S.filter='Alle';}
 const v=h.startsWith('spieler-')||h.startsWith('uebung-')||h.startsWith('club-')?h:h.startsWith('taktik-')?'taktiken':SEITEN[h]?h:'start';
 halt();
 $('#app').innerHTML=v.startsWith('spieler-')?profil(v.slice(8)):v.startsWith('uebung-')?uebung(v.slice(7)):v.startsWith('club-')?club(v.slice(5)):SEITEN[v]();
 const an=v.startsWith('spieler-')?'transfermarkt':v.startsWith('uebung-')?'coaching':v.startsWith('club-')||v=='verein-verifizieren'?'clubs':v=='board'?'taktiken':v;
 $$('.links a,.tabs a').forEach(a=>{const o=a.getAttribute('href')=='#'+an;a.classList.toggle('on',o);o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
 messen(); bild(); male();
 if(springen){ const z=v=='start'&&h!='start'&&document.getElementById(h); if(z) z.scrollIntoView({behavior:'instant'}); else scrollTo({top:0,behavior:'instant'}); if(ti>=0){ $('.board').scrollIntoView({behavior:'instant'}); spiele(); } }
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
 const neuTakt=()=>{const x=$('.liste')?.scrollLeft||0;tausche('#takt',taktTeil(taktiksSeite));$('.liste').scrollLeft=x;male();};
 if(d.takt!==undefined){halt();S.takt=+d.takt;neuTakt();$(`[data-takt="${d.takt}"]`).focus({preventScroll:true});spiele();}
 else if(d.filter){halt();S.filter=d.filter;if(d.filter!='Alle'&&tk().k!=d.filter)S.takt=TAKTIKEN.findIndex(t=>t.k==d.filter);neuTakt();}
 else if(d.schritt!==undefined){halt();setzeFamos(+d.schritt-1);schrittZu(+d.schritt);}
 else if(b.id=='spielen'){B.spielt?halt():B.art=='eigen'?eigenSpielen():spiele();}
 else if(d.phase){S.brett.ball=d.phase=='mit';phaseZeigen();umbau();}
 else if(d.stil){Object.assign(S.brett,STILE[d.stil],{stil:d.stil});for(const k of ['linie','breite','laenge','av','st','sechs'])$('#t-'+k).value=S.brett[k];umbau();$(`[data-stil="${d.stil}"]`).focus({preventScroll:true});}
 else if(b.id=='board-leer'){S.brett=LEER();neu();eigenSpeichern();}
 else if(d.regel!==undefined){S.regel[d.regel]=!S.regel[d.regel];tausche('#regeln',regeln());$(`[data-regel="${d.regel}"]`).focus({preventScroll:true});}
 else if(d.pos){S.pos=d.pos;$$('#tm-pos button').forEach(x=>{const o=x.dataset.pos==S.pos;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});$('#treffer').innerHTML=treffer();merken();}
 else if(d.stufe){S.stufe=d.stufe;$$('#ueb-stufe button').forEach(x=>{const o=x.dataset.stufe==S.stufe;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});$('#ueb-liste').innerHTML=uebListe();merken();}
 else if(b.id=='tm-leer'){Object.assign(S,{pos:'Alle',liga:'Alle',jg:'Alle',q:''});neu();}
 else if(d.ok){S.dec[d.ok]='ok';neu();} else if(d.no){S.dec[d.no]='no';neu();} else if(d.undo){delete S.dec[d.undo];neu();}
 else if(d.vok){S.vdec[d.vok]='ok';neu();} else if(d.vno){S.vdec[d.vno]='no';neu();} else if(d.vundo){delete S.vdec[d.vundo];neu();}
 else if(b.id=='v-neu'){S.antrag=null;delete S.vdec.antrag;zeichne(true);}
 else if(d.toast) toast(d.toast);
 else if(b.id=='abo-knopf'){S.abo=!S.abo;neu();toast(S.abo?'Profil Plus ist wieder aktiv.':'Abo gekündigt. Läuft bis Ende Monat.');}
 else if(b.id=='zurueck'){S.step--;S.errs=[];neu();}
});
// Nur in der Vorschau auf claude.ai: Dort öffnen sich keine PDFs, darum wird die Datei gespeichert. Auf der echten Website öffnet der Link normal.
if(window.claude?.use){
 const laden=window.claude.use('downloads');
 document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href$=".pdf"]'); if(!a) return; e.preventDefault();
  try{ const d=await laden, r=await fetch(a.getAttribute('href')); if(!d||!r.ok) throw 0; await d.save({filename:a.getAttribute('href').split('/').pop(),data:await r.blob()}); }
  catch(f){ if(f?.code!='declined') toast('Das PDF lässt sich in der Vorschau nicht öffnen.'); }
 });
}
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id.startsWith('t-')){const k=t.id.slice(2),o=S.brett;if(k=='geg'){o.geg=t.checked;brettNeu();}else if(k=='f'){o.f=t.value;brettNeu();}else{o[k]=t.type=='range'?+t.value:t.value;o.stil='';umbau();}return;}
 if(t.id=='tm-q'){S.q=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id=='cl-q'||t.id=='cl-v'){S[t.id=='cl-q'?'cq':'cv']=t.value;$('#club-liste').innerHTML=clubListe();}
 if(t.id.startsWith('v-')&&t.type!='file'){S.form[t.id]=t.type=='checkbox'?t.checked:t.value;$('#v-belegteil').hidden=!brauchtBeleg();}
 if(t.id=='tm-jg'){S.jg=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id=='tm-liga'){S.liga=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id.startsWith('r-')&&t.type!='file'){S.form[t.id]=t.type=='checkbox'?t.checked:t.value;if(t.id=='r-geb')$('#eltern').hidden=!jung();}
 merken();
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.name=='plan'){S.plan=t.value;neu();} else if(t.name=='pay'){S.pay=t.value;neu();}
 else if(t.id=='v-logo'){if(S.vlogo)URL.revokeObjectURL(S.vlogo);S.vlogo=t.files[0]?URL.createObjectURL(t.files[0]):null;}
 else if(t.id=='v-beleg'){S.form['v-beleg']=t.files[0]?.name||'';$('#v-belegname').innerHTML=belegText();}
 else if(t.id=='r-foto'&&t.files[0]){if(S.photo)URL.revokeObjectURL(S.photo);S.photo=URL.createObjectURL(t.files[0]);S.errs=[];neu();}
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id=='wl'){S.sent=true;tausche('#tor',tor());bild();}
 if(e.target.id=='vf'){S.verr=vereinPruefen();if(S.verr.length)neu();else{S.antrag=antragAus(S.form);zeichne(true);}}
 if(e.target.id=='reg'){S.errs=pruefe();if(!S.errs.length){S.step++;zeichne(true);}else neu();}
});
addEventListener('hashchange',()=>zeichne(true));
addEventListener('scroll',anstoss,{passive:true});
let warHoch=hoch(); addEventListener('resize',()=>{messen();anstoss();if(hoch()!=warHoch){warHoch=hoch();if($('#brett')){halt();if(B.art=='eigen')brettNeu();else{setzeFamos(B.schritt);$('#brett').innerHTML=feld(tk().t,tk().e,tk().farbe,tk().gegner);male();}}}});
document.fonts?.ready.then(()=>{messen();bild();});
document.fonts?.load?.('900 100px Archivo').then(()=>{messen();bild();}).catch(()=>{});

const los=d=>{ if(d&&typeof d=='object') Object.assign(S,d,{photo:null,vlogo:null}); if(S.step>2&&!S.photo&&S.step<4) S.step=2; zeichne(true); };
window.claude?.hot?.ready?window.claude.hot.ready(los):los(window.claude?.hot?.data??{});
}

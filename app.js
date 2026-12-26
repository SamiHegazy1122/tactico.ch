{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const weich=t=>t*t*(3-2*t);

/* ---------- Inhalte (hier kannst du Texte ändern) ---------- */

// Jeder Buchstabe von TACTICO ist ein Menü
const MENUE=[
 {b:'T',n:'Taktiken',s:'Barça, Real, dein Board',h:'taktiken'},
 {b:'A',n:'Abo',s:'Start ist gratis',h:'abo'},
 {b:'C',n:'Clubs',s:'Dein Verein, geprüft',h:'clubs'},
 {b:'T',n:'Transfermarkt',s:'Ohne Marktwert',h:'transfermarkt'},
 {b:'I',n:'Ich',s:'Mein Konto',h:'konto'},
 {b:'C',n:'Coaching',s:'Übungen fürs Training',h:'coaching'},
 {b:'O',n:'Online gehen',s:'Profil erstellen',h:'registrieren'}
];

// Spielerprofile. foto: Dateiname vom Bild (Hochformat 4:5), leer = Platzhalter. spiele: null = Daten folgen
const SPIELER=[
 {id:'luca-meier',n:'Luca Meier',p:'Torhüter',geb:'2007-03-14',c:'FC Musterdorf',l:'3. Liga',pass:'100001',f:'rechts',foto:'',spiele:null},
 {id:'arben-krasniqi',n:'Arben Krasniqi',p:'Sturm',geb:'2004-08-02',c:'SC Beispielstadt',l:'2. Liga',pass:'100009',f:'links',foto:'',spiele:null},
 {id:'noah-steiner',n:'Noah Steiner',p:'Mittelfeld',geb:'2006-11-21',c:'FC Probe',l:'1. Liga Classic',pass:'100008',f:'rechts',foto:'',spiele:null},
 {id:'david-rossi',n:'David Rossi',p:'Verteidigung',geb:'2001-05-09',c:'FC Musterdorf',l:'3. Liga',pass:'100004',f:'rechts',foto:'',spiele:null},
 {id:'elias-brunner',n:'Elias Brunner',p:'Mittelfeld',geb:'2009-01-30',c:'SV Muster',l:'U-19',pass:'100010',f:'beidfüssig',foto:'',spiele:null},
 {id:'malik-osei',n:'Malik Osei',p:'Sturm',geb:'1999-06-17',c:'SC Testdorf',l:'4. Liga',pass:'100011',f:'rechts',foto:'',spiele:null}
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
 {q:'Rückpass mit dem Kopf: Darf der Goalie den Ball in die Hand nehmen?',a:'Ja. Verboten ist es nach einem absichtlichen Pass mit dem Fuss und nach einem Einwurf vom Mitspieler.'},
 {q:'Zählt ein Tor direkt aus dem Schiedsrichterball?',a:'Nein. Vorher müssen mindestens zwei Spieler den Ball berührt haben.'}
];
// Vereine. ok:true = geprüft und sichtbar, ok:false = wartet in der Kontrolle. logo: Dateiname, leer = Wappen mit Kürzel
const VEREINE=[
 {id:'fc-musterdorf',n:'FC Musterdorf',k:'FCM',l:'3. Liga',v:'Aargau',web:'fcmusterdorf.example',farbe:['#E2231A','#fff'],logo:'',ok:true},
 {id:'sc-beispielstadt',n:'SC Beispielstadt',k:'SCB',l:'2. Liga',v:'Aargau',web:'scbeispielstadt.example',farbe:['#0A1138','#FFE11F'],logo:'',ok:true},
 {id:'sv-muster',n:'SV Muster',k:'SVM',l:'4. Liga',v:'Solothurn',web:'svmuster.example',farbe:['#2C8526','#fff'],logo:'',ok:true},
 {id:'fc-probe',n:'FC Probe',k:'FCP',l:'1. Liga Classic',v:'Zürich',web:'fcprobe.example',farbe:['#FFE11F','#0A1138'],logo:'',ok:true},
 {id:'sc-testdorf',n:'SC Testdorf',k:'SCT',l:'4. Liga',v:'Bern/Jura',web:'sctestdorf.example',farbe:['#fff','#E2231A'],logo:'',ok:true},
 {id:'fc-vorlage',n:'FC Vorlage',k:'FCV',l:'5. Liga',v:'Ostschweiz',web:'fcvorlage.example',mail:'info@fcvorlage.example',wer:'Reto Vorlage, Präsidium',code:'TACTICO-7KQ4MX',farbe:['#FFE11F','#0A1138'],logo:'',ok:false},
 {id:'sc-entwurf',n:'SC Entwurf',k:'SCE',l:'4. Liga',v:'Innerschweiz',web:'scentwurf.example',mail:'scentwurf@mail.example',wer:'Ali Entwurf, Sekretariat',code:'TACTICO-P93WHD',farbe:['#fff','#0A1138'],logo:'',ok:false}
];
// Seiten, auf denen jeder ein Konto eröffnen kann, beweisen keinen Verein
const KEINE_WEBSITE=['facebook.com','instagram.com','tiktok.com','youtube.com','x.com','linktr.ee','google.com','wikipedia.org','football.ch'];
// Die 13 Regionalverbände
const VERBAENDE=['Aargau','Bern/Jura','Freiburg','Genf','Innerschweiz','Neuenburg','Nordwestschweiz','Ostschweiz','Solothurn','Tessin','Waadt','Wallis','Zürich'];
// Spieler, die in der Kontrolle warten (Beispiele)
const WARTEN=[
 {id:'w-jonas-keller',n:'Jonas Keller',p:'Verteidigung',geb:'2003-02-18',c:'SV Muster',l:'4. Liga',pass:'100201',f:'rechts',foto:''},
 {id:'w-leon-fischer',n:'Leon Fischer',p:'Mittelfeld',geb:'2009-09-05',c:'FC Musterdorf',l:'Junioren B',pass:'100202',f:'links',foto:''}
];
// Was das Team abhaken muss, bevor es etwas freigeben kann
const CHECKS_VEREIN=()=>['Der Code steht auf der Website','Den Verein gibt es beim SFV, und die Website gehört zu ihm','Rückruf auf die Telefonnummer von der Website gemacht'];
const CHECKS_SPIELER=p=>['Der Verein hat Name, Geburtsdatum und Registriernummer bestätigt','Name in einer Aufstellung auf football.ch gefunden','Bild zeigt den Spieler: frontal, neutral, ohne Filter',...(alter(p.geb)<18?['Die Eltern haben per E-Mail zugestimmt']:[])];
const ABOS=[
 {n:'Fan',p:'Gratis',e:'',l:['Alle Taktiken und dein eigenes Board','Übungen als PDF','Im Transfermarkt suchen'],k:'Taktiken ansehen',h:'#taktiken'},
 {n:'Spielerprofil',p:'CHF 5',e:'einmalig',l:['Dein Profil im Transfermarkt','Von deinem Verein bestätigt','Bild von Hand geprüft','Für die ersten 100 gratis'],k:'Profil erstellen',h:'#registrieren',plan:'profil'},
 {n:'Profil Plus',p:'CHF 5',e:'pro Monat',l:['Alles vom Spielerprofil','Bis zu 5 Highlight-Clips','Statistiken, sobald die SFV-Daten da sind','Monatlich kündbar'],k:'Abo wählen',h:'#registrieren',plan:'plus',top:1}
];

/* ---------- Zustand ---------- */
const S={takt:0,filter:'Alle',brett:null,regel:{},pos:'Alle',liga:'Alle',jg:'Alle',stufe:'Alle',q:'',step:1,plan:'profil',form:{},errs:[],vdec:{},check:{},meld:[],cq:'',cv:'Alle',antrag:null,reg:null,verr:[],vlogo:null,photo:null};
const merken=()=>{try{window.claude?.hot?.snapshot?.(()=>({...S,photo:null,vlogo:null}))}catch(e){}};
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(ruhig) document.documentElement.classList.add('ruhig');

/* ---------- Bausteine ---------- */
// Bild vom Spieler oder, solange keins da ist, der Platz dafür
const fotoVon=p=>p.id=='mein-profil'?S.photo:p.foto;
const portrait=p=>`<div class="portrait">${fotoVon(p)?`<img src="${esc(fotoVon(p))}" alt="${esc(p.n)}" loading="lazy">`:`<svg viewBox="0 0 200 250" role="img" aria-label="Platz für das Foto von ${esc(p.n)}"><path d="M20 250c2-46 20-68 58-76l22 14 22-14c38 8 56 30 58 76z" fill="#8fa294"/><path d="M80 146h40v32l-20 14-20-14z" fill="#a9b9ad"/><path d="M80 158c12 10 28 10 40 0v10c-12 10-28 10-40 0z" fill="#8fa294"/><ellipse cx="100" cy="106" rx="37" ry="48" fill="#b9c7bc"/><path d="M61 104c-6-44 14-62 40-62s44 18 38 62c-4-18-10-28-18-32-16 6-34 6-46 0-8 6-12 16-14 32z" fill="#7d9183"/></svg><span>Foto folgt</span>`}</div>`;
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
const klein=()=>innerWidth<=700;                      // Handy: Punkte grösser, nur die wichtigen Namen
const hoch=()=>klein()&&B.art=='eigen';               // Dein Board steht am Handy hochkant, damit man die Punkte gut greifen kann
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
 const h=hoch(), k=klein()&&!h, r=k?2.9:h?2.7:2.5, gf=gegnerFarbe||'#fff', q=(x,y)=>P([x,y]).join(' '), kreis=(x,y,rr)=>{const [a,b]=P([x,y]);return `<circle cx="${a}" cy="${b}" r="${rr}"/>`;};
 const kasten=(x,t,b)=>`M${q(x,32-b/2)}L${q(x+t,32-b/2)}L${q(x+t,32+b/2)}L${q(x,32+b/2)}`, bogen=(x,s)=>`M${q(x,25.5)}Q${q(x+s*6.5,32)} ${q(x,38.5)}`;
 return `<svg id="svg" class="${k?'kompakt':''}" viewBox="${h?'-1 -3.5 66 107':'-3.5 -1 107 66'}" role="group" aria-label="Taktikboard: ${esc(titel)}">
 <g fill="none" stroke="#fff" stroke-width=".5"><path d="${kasten(0,100,64)}ZM${q(50,0)}L${q(50,64)}${kasten(0,15.5,37)}${kasten(0,5.5,18)}${kasten(100,-15.5,37)}${kasten(100,-5.5,18)}${kasten(0,-2.5,8)}${kasten(100,2.5,8)}${bogen(15.5,1)}${bogen(84.5,-1)}"/>${kreis(50,32,8.6)}</g>
 <g fill="#fff">${kreis(50,32,.7)}${kreis(11,32,.7)}${kreis(89,32,.7)}</g><g id="flaeche"></g><g id="spur"></g>
 <g id="gegner">${B.g.map((p,i)=>`<g class="sp" data-sp="g${i}"><ellipse cx=".6" cy=".9" rx="${r+.2}" ry="${r}" fill="#062c08" opacity=".4"/><circle r="${r-.1}" fill="${gf}" stroke="${gf=='#fff'?'#0a1138':'#fff'}" stroke-width=".45"/></g>`).join('')}</g>
 ${B.w.map((p,i)=>`<g class="sp ${ziehen?'zieh':''}" data-sp="w${i}" ${ziehen?`tabindex="0" role="button" aria-label="${esc(team[i][1])} verschieben, mit den Pfeiltasten"`:''}><circle r="${r+1.8}" fill="transparent"/><ellipse cx=".6" cy=".9" rx="${r+.2}" ry="${r}" fill="#062c08" opacity=".4"/><circle r="${r}" fill="${farbe[0]}" stroke="${farbe[1]}" stroke-width=".55"/><text class="nr" y="${k?1.1:.85}" font-size="${k?3.1:String(team[i][0]).length>2?1.7:2.4}" fill="${farbe[2]||farbe[1]}">${team[i][0]}</text><text class="nm" y="${r+(k?3.3:2.3)}" font-size="${k?3.7:h?2.35:1.95}">${esc(team[i][1])}</text></g>`).join('')}
 <g class="sp" data-sp="b"><circle r="${k?1.7:1.35}" fill="#ffe11f" stroke="#0a1138" stroke-width=".45"/></g></svg>`;
}
// Wer in diesem Schritt wichtig ist: eingekreiste Spieler, wer den Ball bekommt, die markierte Fläche, sonst wer läuft
function wichtig(){
 const z=tk().z[B.schritt]||{}, l=[...(z.r||[]),...(z.b||[]).filter(x=>x[0]=='w').map(x=>+x.slice(1)),...(z.f||[]),...(z.m||[]).map(x=>x[0])];
 return new Set((l.length?l:Object.keys(z.w||{}).map(Number)).slice(0,6));
}
function betone(){
 if(B.art!='famos'||!$('#svg')) return; const h=wichtig();
 $$('#svg .sp').forEach(e=>{const k=e.dataset.sp;if(k!='b')e.classList.toggle('neben',h.size>0&&!(k[0]=='w'&&h.has(+k.slice(1))));});
 // Am Handy: Stehen zwei wichtige Spieler dicht zusammen, zeigt nur der erste seinen Namen
 const w=endstand(tk(),B.schritt).w, mit=[];
 h.forEach(i=>{const eng=mit.some(j=>Math.abs(w[i][0]-w[j][0])<11&&Math.abs(w[i][1]-w[j][1])<4.5);if(!eng)mit.push(i);$(`[data-sp="w${i}"]`).classList.toggle('stumm',eng);});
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
 $('#spur').innerHTML=B.spur.map(s=>{const p=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);return `<path d="M${q(s.a)}L${q(s.b)}" fill="none" stroke="${s.pass?'#ffe11f':'#fff'}" stroke-opacity="${s.pass?.9:.8}" stroke-width="${(s.pass?.45:.4)*(klein()?1.7:1.2)}" ${s.pass||p<1?'':'stroke-dasharray="1.2 1"'}/>`}).join('');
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
function text(n){ $('#satz').textContent=tk().z[n].t; betone(); $$('.punkte button').forEach((b,i)=>b.classList.toggle('on',i<=n)); }
function schrittZu(n,danach){
 const z=tk().z[n], s=endstand(tk(),n); B.schritt=n; text(n);
 if(z.ab){B.ref=z.ab;}
 gleite({w:s.w,g:s.g,pfeile:true},z.b||[],1500+650*(z.b||[]).length,danach);
}
// Ruhebild: der entscheidende Moment, mit den Laufwegen seit der Startelf
function zeigeKern(){ const t=tk(), a=endstand(t,-1).w; setzeFamos(t.s); B.spur=a.map((p,i)=>({a:p,b:B.w[i]})).filter(s=>Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1])>4); }
function spiele(){
 halt(); B.spielt=true; $('#spielen').textContent='Stopp'; setzeFamos(-1); B.schritt=0; male();
 const weiter=n=>schrittZu(n,()=>{ if(n<tk().z.length-1) B.wart=setTimeout(()=>B.spielt&&weiter(n+1),ruhig?3000:1700); else halt(); });
 weiter(0);
}
function taktTeil(mitFilter){
 const f=mitFilter?S.filter:'Alle', t=tk(); zeigeKern();
 return `<div id="takt" class="auf-rasen">${mitFilter?`<div class="reihe" role="group" aria-label="Taktiken filtern" style="margin-bottom:22px">${['Alle','Modern','Klassiker'].map(k=>`<button class="chip ${f==k?'on':''}" data-filter="${k}" aria-pressed="${f==k}">${k}</button>`).join('')}</div>`:''}
 <div class="takt"><div class="liste">${TAKTIKEN.map((x,i)=>f=='Alle'||x.k==f?`<button data-takt="${i}" class="${S.takt==i?'on':''}" aria-pressed="${S.takt==i}"><b>${x.t}</b><small>${x.c} ${x.j}</small></button>`:'').join('')}</div>
 <div class="board"><h3 class="titel">${t.t} <small>${t.c} ${t.j}</small></h3><p class="kern">${t.a}</p><div id="brett">${feld(t.t,t.e,t.farbe,t.gegner)}</div>
  <p id="satz" aria-live="polite">${t.z[t.s].t}</p>
  <div class="punkte">${t.z.map((z,i)=>`<button data-schritt="${i}" class="${i<=t.s?'on':''}" aria-label="Schritt ${i+1}"></button>`).join('')}</div>
  <div class="tasten"><button class="btn linie" data-weiter="-1" aria-label="Schritt zurück">‹</button><button class="btn gelb" id="spielen">Abspielen</button><button class="btn linie" data-weiter="1" aria-label="Schritt vor">›</button></div>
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
// Die Kacheln hinter dem Rasen: h = Seite, f = Farbe, z = Zeichnung
const KACHELN=[
 {h:'taktiken',f:'k-navy',z:'<path class="lauf weg" pathLength="1" d="M16 62C38 62 40 30 66 34S104 58 132 18"/><path class="lauf spitze" d="M121 18h12v12"/><circle cx="16" cy="62" r="7"/><circle cx="66" cy="34" r="7"/><circle cx="96" cy="68" r="7"/><circle cx="40" cy="12" r="7"/><circle class="gegner" cx="98" cy="26" r="7"/><circle class="gegner" cx="58" cy="66" r="7"/>'},
 {h:'transfermarkt',f:'k-gelb',z:'<rect x="12" y="6" width="40" height="52" rx="4"/><circle cx="32" cy="25" r="8"/><path d="M18 50c1-10 7-13 14-13s13 3 14 13"/>'},
 {h:'coaching',f:'k-weiss',z:'<path d="M6 54h52M14 54 28 12h8l14 42M23 28h18M18 42h28"/>'},
 {h:'clubs',f:'k-weiss',z:'<path d="M32 6c8 5 15 6 22 6v18c0 14-9 23-22 28C19 53 10 44 10 30V12c7 0 14-1 22-6Z"/><path d="m22 31 7 7 13-15"/>'},
 {h:'konto',f:'k-gruen',z:'<circle cx="32" cy="20" r="12"/><path d="M8 58c1-16 11-22 24-22s23 6 24 22"/>'},
 {h:'abo',f:'k-gruen',z:'<path d="M6 16h52v11a5 5 0 0 0 0 10v11H6V37a5 5 0 0 0 0-10Z"/><path d="M40 18v28" stroke-dasharray="4 5"/>'},
 {h:'registrieren',f:'k-rot',z:'<path d="M10 54 54 10M24 10h30v30"/>'}
];
const rasen=()=>'<div class="feld" aria-hidden="true"><svg></svg><div class="wort"><span>TACTIC<i></i></span></div></div>';
function start(){
 return `<section class="szene" id="szene">
 ${ruhig?ansage():''}
 <div class="buehne" id="buehne">
  <nav class="kacheln" id="kacheln" aria-label="Menü">${KACHELN.map(k=>{const m=MENUE.find(x=>x.h==k.h); return `<a class="kachel ${k.f}" href="#${k.h}"><svg viewBox="${k.h=='taktiken'?'0 0 150 80':'0 0 64 64'}" aria-hidden="true">${k.z}</svg><b>${m.n}</b><small>${m.s}</small></a>`;}).join('')}</nav>
  ${ruhig?'':`<div class="haelfte oben" id="oben">${rasen()}</div><div class="haelfte unten" id="unten">${rasen()}${ansage()}</div><div class="ball" id="ball"></div>`}
 </div></section>

 <section class="teil"><div class="w"><div class="kopf"><h2>Die berühmtesten Taktiken</h2><p>Von Cruyffs Holland bis zu Barça heute. Wähle eine aus und schau zu, wie sie funktioniert.</p></div>${taktTeil(false)}<div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Und wie würdest du spielen?</h3><p>Stell deine eigene Elf auf, ändere Rollen und Spielstil.</p></div><a class="btn navy" href="#board">Dein Board öffnen</a></div></div></section>

 <section class="teil weiss"><div class="w zwei">
  <div><h2>Ist dein Verein dabei?</h2><p>Echte Schweizer Vereine können sich hier verifizieren. Jeder Verein kommt nur einmal vor und wird von Hand geprüft.</p>
   <div class="zeilen">${gepruefte().slice(0,3).map(v=>`<a class="zeile" href="#club-${v.id}"><h3>${esc(v.n)}</h3><span>${haken}</span></a>`).join('')}</div><div class="reihe"><a class="btn navy" href="#verein-verifizieren">Verein verifizieren</a><a class="btn linie" href="#clubs">Alle Clubs</a></div><span class="klein">Beispielvereine</span></div>
  <div><h2>Dein nächstes Training</h2><p>Fertige Übungen von den G-Junioren bis zu den Aktiven, gratis als PDF.</p>
   <div class="zeilen">${UEBUNGEN.slice(0,5).map(e=>`<div class="zeile"><h3><a href="#uebung-${e.id}">${e.t}</a></h3><span>${e.m}</span></div>`).join('')}</div><a class="btn navy" href="#coaching">Alle Übungen</a></div>
 </div></section>

 <section class="teil"><div class="w"><div class="kopf"><h2>Weisst du es besser als der Schiri?</h2><p>Hinter Tactico steht ein aktiver Schiedsrichter aus dem Aargau. Tippe auf eine Karte für die Antwort.</p></div>${regeln()}</div></section>

 <section class="teil" style="padding-top:0"><div class="w"><div class="kopf"><h2>Der Transfermarkt für Amateure</h2><p>Hier zählt, was du auf dem Platz zeigst. Darum gibt es bei uns keinen Marktwert.</p></div>
  <div class="streifen" tabindex="0" aria-label="Beispielprofile">${sichtbar().slice(0,4).map(karte).join('')}</div>
  <div class="reihe" style="margin-top:22px"><a class="btn gelb" href="#transfermarkt">Alle Spieler ansehen</a><span class="klein">Beispielprofile</span></div></div></section>

 <section class="torteil"><div class="w">${tor()}</div><div class="torlinie"></div><div style="height:clamp(50px,7vw,90px)"></div></section>`;
}
const ansage=()=>`<div class="ansage" id="ansage"><div class="w"><h1>Fussball verstehen.<br>Gesehen werden.</h1><p>Taktik einfach erklärt und dein eigenes Spielerprofil im Schweizer Amateurfussball.</p><div class="reihe"><a class="btn gelb" href="#registrieren">Profil erstellen</a><a class="btn linie" href="#taktiken">Taktiken ansehen</a></div>${ruhig?'':'<button class="wisch" id="oeffnen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13M4.5 10.5 10 16l5.5-5.5"/></svg>Scroll runter, der Platz geht auf</button>'}</div></div>`;
const regeln=()=>`<div class="schiri" id="regeln">${REGELN.map((r,i)=>S.regel[i]?`<button class="auf" data-regel="${i}"><span>${r.a}</span><small>Nochmal die Frage</small></button>`:`<button data-regel="${i}"><span>${r.q}</span><small>Antwort zeigen</small></button>`).join('')}</div>`;
const tickets=()=>`<div class="tickets">${ABOS.map(a=>`<div class="ticket ${a.top?'top':''}"><div><h3>${a.n}</h3><p class="zahl" style="margin-top:12px">${a.p} <small>${a.e}</small></p></div><ul>${a.l.map(x=>`<li>${x}</li>`).join('')}</ul><div class="abriss"><a class="btn navy" href="${a.h}" ${a.plan?`data-plan="${a.plan}"`:''}>${a.k}</a></div></div>`).join('')}</div>`;
const tor=()=>`<div class="tor" id="tor"><h2>Die ersten 100 Profile sind gratis</h2><p>Zeig dich im Transfermarkt oder bring deinen Verein auf Tactico.</p><div class="reihe" style="justify-content:center;margin-top:24px"><a class="btn gelb" href="#registrieren">Profil erstellen</a><a class="btn linie" href="#verein-verifizieren">Verein verifizieren</a></div><div class="ball" id="torball"></div></div>`;

/* Scroll-Szene: p läuft von 0 (Rasen zu) bis 1 (Rasen offen, Menü sichtbar) */
let mass=null;
function messen(){
 const b=$('#buehne'); mass=null; if(!b||ruhig) return;
 const W=b.clientWidth,H=b.clientHeight,schmal=W<H*1.05, frei=$('#ansage').offsetHeight;
 const naht=Math.round(schmal?Math.max(H*.2,(H-frei)*.52):(H-frei)*.56); // hier geht der Rasen auf
 b.style.setProperty('--naht',naht+'px'); b.style.setProperty('--h',H+'px');
 const r=schmal?Math.min(W*.34,naht*.72):naht*.7, m=14, bw=schmal?W*.56:W*.34, bh=(naht-r-m)*.66;
 const linien=`<path d="M${m} ${H+9}V${m}H${W-m}V${H+9}M${W/2-bw/2} ${m}V${m+bh}H${W/2+bw/2}V${m}M${m} ${naht}H${W/2-r}M${W/2+r} ${naht}H${W-m}"/><circle cx="${W/2}" cy="${naht}" r="${r}"/>`;
 $$('.feld>svg').forEach(e=>e.innerHTML=linien);
 const woerter=$$('.wort'); let fs=100;
 woerter.forEach(e=>{ e.style.fontSize='100px'; fs=Math.min(100*W*(schmal?.88:.8)/e.firstChild.offsetWidth,naht*1.15); e.style.fontSize=fs+'px'; });
 const o=woerter[0].querySelector('i').getBoundingClientRect(), bx=b.getBoundingClientRect();
 mass={W,H,naht,gr:o.width,x:o.left-bx.left+o.width/2};
}
const rolle=(el,weg,gr)=>{ // Ballbild passend zum zurückgelegten Weg (12 Bilder = 72 Grad)
 const g=weg/(Math.PI*gr)*360, i=((Math.floor(g/6)%12)+12)%12; el.style.backgroundPosition=`${i/11*100}% 0`; };
function bild(){
 const sz=$('#szene');
 if(sz&&mass){
  const {W,H,naht,gr,x}=mass, weg=sz.offsetHeight-$('#buehne').offsetHeight;
  const p=klemm((scrollY-sz.offsetTop+$('header').offsetHeight)/(weg*.88));
  const t=weich(klemm((p-.03)/.8)), auf=(H-naht+gr)*t;
  $('#oben').style.transform=`translateY(${-(naht+30)*t}px)`;
  $('#unten').style.transform=`translateY(${auf}px)`;
  $('#buehne').style.setProperty('--spalt',klemm(p/.05));
  // Der Ball ist das O. Er liegt auf der Kante und rollt mit ihr nach unten weg
  const bx=x+(gr*.7-x)*t, by=naht+auf-gr/2*klemm(t/.08), ball=$('#ball');
  ball.style.transform=`translate(${bx-65}px,${by-65}px) scale(${gr/130})`; rolle(ball,bx-x,gr);
  $('#kacheln').style.visibility=t>.01?'visible':'hidden';
  $$('.kachel').forEach((e,i)=>{ const k=weich(klemm((p-.12-i*.035)/.5)); e.style.transform=`translateY(${(1-k)*46}px) scale(${.86+.14*k})`; });
  $('.weg').style.strokeDashoffset=1-klemm((p-.45)/.4); $('.spitze').style.opacity=klemm((p-.8)/.05);
 }
 const tb=$('#torball');
 if(tb){ const r=$('#tor').getBoundingClientRect(), g=tb.offsetWidth, t=ruhig?1:klemm((innerHeight*1.02-r.bottom)/(innerHeight*.42)+.25);
  const x=-g-60+(r.width*.5+g*.5+60)*weich(klemm(t)); tb.style.transform=`translateX(${x}px)`; rolle(tb,x,g); }
}
document.addEventListener('click',e=>{ if(e.target.closest('#oeffnen')){ const sz=$('#szene'); scrollTo({top:sz.offsetTop-$('header').offsetHeight+(sz.offsetHeight-$('#buehne').offsetHeight)*.9,behavior:'smooth'}); } });
let dran=0; const anstoss=()=>{ if(!dran) dran=requestAnimationFrame(()=>{dran=0;bild();}); };

/* ---------- Unterseiten ---------- */
const seite=(t,v,inhalt)=>`<section class="seite"><div class="w"><h1>${t}</h1>${v?`<p class="vor">${v}</p>`:''}${inhalt}</div></section>`;
const taktiken=()=>seite('Taktiken','Zehn Ideen von Barça, Real, Milan und anderen grossen Teams, alle an einem Board. Oder bau deine eigene.',`${taktTeil(true)}<div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Dein Board</h3><p>Formation, Spielstil und Rollen ändern, Spieler frei verschieben.</p></div><a class="btn navy" href="#board">Selbst aufstellen</a></div>`);
const abo=()=>seite('Abonnement','Taktiken und Übungen sind für alle gratis. Du zahlst nur für dein Spielerprofil, und erst wenn es geprüft ist.',`${tickets()}<p class="klein" style="margin-top:22px">Vereine zahlen nichts. Die Preise sind ein Vorschlag und noch nicht fix.</p>`);
const haken='<span class="haken"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#2C8526"/><path d="M5.5 10.4l3 3 6-6.6" fill="none" stroke="#fff" stroke-width="2.4"/></svg>Verifiziert</span>';
const status=id=>S.vdec[id]; // 'ok', 'no' oder leer = wird geprüft
const alleVereine=()=>S.antrag?[S.antrag,...VEREINE]:VEREINE;
const gepruefte=()=>alleVereine().filter(v=>v.ok||status(v.id)=='ok');
const vereinVon=p=>gepruefte().find(v=>v.n==p.c);
const freigegeben=()=>[...(S.reg?[S.reg]:[]),...WARTEN].filter(p=>status(p.id)=='ok');
const sichtbar=()=>[...freigegeben(),...SPIELER].filter(vereinVon); // im Transfermarkt steht nur, wer zu einem geprüften Verein gehört
const melden=n=>`<button class="melden" data-meld="${esc(n)}">Falsche Angaben melden</button>`;
const logoVon=v=>v.id=='antrag'?S.vlogo:v.logo;
const wappen=v=>logoVon(v)?`<img class="wappen" src="${esc(logoVon(v))}" alt="Logo ${esc(v.n)}">`:`<svg class="wappen" viewBox="0 0 80 92" aria-hidden="true"><path d="M4 4h72v44c0 22-18 34-36 40C22 82 4 70 4 48z" fill="${v.farbe[0]}" stroke="#0A1138" stroke-width="4"/><text x="40" y="51" text-anchor="middle" font-size="24" font-weight="850" fill="${v.farbe[1]}">${esc(v.k)}</text></svg>`;
const spielerVon=v=>sichtbar().filter(p=>p.c==v.n);
function clubListe(){
 const q=S.cq.trim().toLowerCase(), l=gepruefte().filter(v=>(S.cv=='Alle'||v.v==S.cv)&&(!q||v.n.toLowerCase().includes(q)));
 return l.length?`<div class="g gross">${l.map(v=>`<a class="karte club" href="#club-${v.id}">${wappen(v)}<div><h3>${esc(v.n)}</h3><p>${esc(v.l)}, ${esc(v.v)}</p>${haken}</div></a>`).join('')}</div>`:`<div class="karte"><h3>Kein geprüfter Verein gefunden</h3><p>Ist es dein Verein? Dann verifiziere ihn oben.</p></div>`;
}
const clubs=()=>seite('Clubs','Echte Schweizer Vereine, von Tactico geprüft. Jeder Verein kommt nur einmal vor.',`<div class="karte reihe zwischen" style="background:var(--gelb);margin-bottom:20px"><div><h2>Verifiziere deinen Verein</h2><p style="margin-top:8px">Für Vorstand und Sekretariat, gratis. Ihr beweist mit einem Code auf eurer Website, dass ihr es wirklich seid. <a href="#pruefung">So prüfen wir</a></p></div><a class="btn navy" href="#verein-verifizieren">${S.antrag?'Mein Antrag':'Verein verifizieren'}</a></div>
 <div class="karte" style="margin-bottom:20px"><div class="suche" style="margin:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"><label class="f">Verein suchen<input id="cl-q" type="search" placeholder="Name vom Verein" value="${esc(S.cq)}"></label><label class="f">Regionalverband<select id="cl-v">${['Alle',...VERBAENDE].map(x=>`<option ${S.cv==x?'selected':''}>${x}</option>`).join('')}</select></label></div></div>
 <div id="club-liste">${clubListe()}</div><p class="klein" style="margin-top:14px">Beispielvereine</p>`);
function club(id){
 const v=gepruefte().find(x=>x.id==id); if(!v) return clubs();
 const l=spielerVon(v);
 return `<section class="seite"><div class="w"><a href="#clubs">Zurück zu allen Clubs</a><div class="clubkopf">${wappen(v)}<div><h1>${esc(v.n)}</h1>${haken}</div></div>
 <div class="karte" style="max-width:620px;margin-bottom:36px">${liste([['Liga',v.l],['Regionalverband',v.v],['Website',v.web]])}</div>
 <h2 style="margin-bottom:18px">Spieler auf Tactico</h2>${l.length?`<div class="kabine">${l.map(karte).join('')}</div>`:'<p>Noch kein Spieler von diesem Verein hat ein Profil.</p>'}<p class="klein" style="margin-top:16px">${v.id=='antrag'?'Dein Verein, nur in diesem Entwurf sichtbar':'Beispielverein'}</p>${melden(v.n)}</div></section>`;
}
/* Verein verifizieren: Wer den Code auf die Website vom Verein setzen kann, gehört zum Verein. Name und Website gibt es nur einmal. */
const domain=x=>(x||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/?#:]/)[0];
const mailOk=x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((x||'').trim());
const domainOk=d=>/^([a-z0-9äöüéèà-]+\.)+[a-z]{2,}$/.test(d);
const fremd=d=>KEINE_WEBSITE.some(x=>d==x||d.endsWith('.'+x));
// «F.C. Musterdorf», «Musterdorf FC» und «Fussballclub Musterdorf» sind der gleiche Verein
const kern=n=>(n||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').normalize('NFD').replace(/[\u0300-\u036f.]/g,'').replace(/fu(ss|ß)ball-?\s?(club|klub)/g,'fc').replace(/sport-?\s?(club|klub)/g,'sc').replace(/sportverein/g,'sv').split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
const vergeben=(name,web)=>alleVereine().find(v=>v.id!='antrag'&&status(v.id)!='no'&&((kern(name)&&kern(v.n)==kern(name))||(web&&v.web==web)));
function freiText(){
 const n=S.form['v-name'],d=domain(S.form['v-web']),v=vergeben(n,d);
 if(v) return `<b class="fehler">${esc(v.n)} (${esc(v.web)}) ist ${v.ok||status(v.id)=='ok'?'schon verifiziert':'schon angemeldet und wird gerade geprüft'}.</b> Jeden Verein gibt es nur einmal. Gehörst du zum Verein und warst das nicht du? ${melden(v.n)}`;
 if(d&&fremd(d)) return '<b class="fehler">Das ist keine eigene Vereinswebsite.</b> Dort kann jeder ein Konto eröffnen, darum zählt es nicht als Beweis.';
 return kern(n)&&domainOk(d)?`<b>✓ ${esc(n.trim())} ist noch frei.</b>`:'Name und Website werden sofort geprüft. Jeden Verein gibt es nur einmal.';
}
const code=()=>'TACTICO-'+[...crypto.getRandomValues(new Uint8Array(6))].map(z=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[z%32]).join('');
const stufen=l=>`<ol class="ablauf">${l.map(([t,f],i)=>`<li><i style="${f?'':'background:var(--hell);color:var(--navy)'}">${f?'✓':i+1}</i>${t}</li>`).join('')}</ol>`;
const selbst='<p class="klein" style="margin-top:16px">Im Entwurf wird nichts gesendet. In der <a href="#kontrolle">Kontrolle vom Team</a> kannst du selbst ausprobieren, wie geprüft wird.</p>';
function verifizieren(){
 const v=S.antrag, d=v&&status('antrag');
 if(v) return seite('Verein verifizieren','',`<div class="karte"><div class="reihe" style="flex-wrap:nowrap;gap:20px">${wappen(v)}<div><h2>${esc(v.n)}</h2><p>${d=='ok'?haken:d=='no'?'<b>Antrag abgelehnt</b>':v.gesetzt?'<b>Wird geprüft</b>':`<b>Reserviert bis ${v.bis}</b>`}</p></div></div>
  ${d=='no'?'<p style="margin:18px 0">Wir konnten nicht bestätigen, dass der Antrag vom Verein kommt. Der Name ist wieder frei.</p>':stufen([['Name und Website sind frei',1],['Code auf der Website',v.gesetzt],['Tactico prüft und ruft den Verein an',d=='ok'],['Der Verein bekommt das Häkchen',d=='ok']])}
  ${!d&&!v.gesetzt?`<div class="hinweis" style="margin-bottom:20px"><h3>Setzt diesen Code auf ${esc(v.web)}</h3><p class="code">${v.code}</p><p>Irgendwo auf der Website, zum Beispiel ganz unten oder bei «Kontakt». Das kann nur, wer Zugang zur Website hat. Nach der Prüfung könnt ihr ihn wieder löschen.</p><div class="reihe" style="margin-top:16px"><button class="btn linie" data-kopie="${v.code}">Code kopieren</button><button class="btn navy" id="v-gesetzt">Der Code ist online</button></div></div><p>Ohne Code verfällt die Reservation am ${v.bis}. So kann niemand einen fremden Verein blockieren.</p>`:''}
  <div class="reihe" style="margin-top:20px">${d=='ok'?'<a class="btn navy" href="#club-antrag">Zur Vereinsseite</a>':''}<button class="btn linie" id="v-neu">${d=='ok'?'Verein entfernen':d=='no'?'Neuer Antrag':'Antrag zurückziehen'}</button></div>${selbst}</div>`);
 return seite('Verein verifizieren','Für Vorstand und Sekretariat. Jeden Verein gibt es nur einmal, und nur der echte Verein kommt durch.',`<form id="vf" class="karte" novalidate><h2>Dein Verein</h2><div class="g g2" style="margin-top:20px">
  <label class="f">Offizieller Name vom Verein<input id="v-name" value="${F('v-name')}" placeholder="z. B. FC Musterdorf" autocomplete="organization"></label><label class="f">Eigene Website vom Verein<input id="v-web" value="${F('v-web')}" placeholder="fcmusterdorf.ch" inputmode="url" autocapitalize="none"></label></div>
  <div class="hinweis" id="v-frei" aria-live="polite" style="margin:16px 0 20px">${freiText()}</div>
  <div class="g g3"><label class="f">Liga der ersten Mannschaft${ligaWahl('v-liga',S.form['v-liga']||'3. Liga')}</label><label class="f">Regionalverband${wahl('v-verband',VERBAENDE)}</label><label class="f">Logo (freiwillig)<input type="file" id="v-logo" accept="image/png,image/jpeg,image/webp"></label></div>
  <h2 style="margin-top:34px">Du</h2><div class="g g3" style="margin-top:20px"><label class="f">Vor- und Nachname<input id="v-wer" value="${F('v-wer')}" autocomplete="name"></label><label class="f">Funktion im Verein${wahl('v-funktion',['Präsidium','Vorstand','Sekretariat','Sportchef/in'])}</label><label class="f">E-Mail<input id="v-mail" type="email" value="${F('v-mail')}" placeholder="info@fcmusterdorf.ch" autocomplete="email"></label></div>
  <label class="check" style="margin-top:14px"><input type="checkbox" id="v-darf" ${S.form['v-darf']?'checked':''}> Ich darf diesen Verein offiziell vertreten.</label>
  ${S.verr.length?`<div role="alert" style="margin-top:16px">${S.verr.map(e=>`<p class="fehler">${e}</p>`).join('')}</div>`:''}
  <div class="reihe" style="margin-top:24px"><button class="btn navy">Weiter zum Code</button><a href="#pruefung">So prüfen wir</a></div></form>`);
}
function vereinPruefen(){
 const f=S.form,e=[],d=domain(f['v-web']);
 if((f['v-name']||'').trim().length<4) e.push('Bitte den offiziellen Namen vom Verein angeben.');
 if(!domainOk(d)) e.push('Bitte die Website vom Verein angeben, zum Beispiel fcmusterdorf.ch.');
 else if(fremd(d)) e.push('Bitte die eigene Website vom Verein angeben, kein Profil auf einer anderen Seite.');
 if(vergeben(f['v-name'],d)) e.push('Dieser Verein ist schon vergeben.');
 if(!nameOk(f['v-wer'],true)) e.push('Bitte deinen Vor- und Nachnamen angeben.');
 if(!mailOk(f['v-mail'])) e.push('Bitte deine E-Mail angeben.');
 if(!f['v-darf']) e.push('Bitte bestätigen, dass du den Verein vertreten darfst.');
 return e;
}
function antragAus(f){
 const n=f['v-name'].trim(), w=n.split(/\s+/), bis=new Date(); bis.setDate(bis.getDate()+7);
 return {id:'antrag',n,k:(w.length>1?w.map(x=>x.length<=3&&x==x.toUpperCase()?x:x[0]).join(''):n).replace(/[^\p{L}\d]/gu,'').slice(0,4).toUpperCase(),l:f['v-liga']||'3. Liga',v:f['v-verband']||VERBAENDE[0],web:domain(f['v-web']),mail:f['v-mail'].trim(),wer:`${f['v-wer'].trim()}, ${f['v-funktion']||'Präsidium'}`,code:code(),bis:bis.toLocaleDateString('de-CH'),gesetzt:false,farbe:['#fff','#0A1138'],ok:false};
}
const pruefung=()=>seite('So prüfen wir','Auf Tactico erscheint nichts automatisch. Jeder Verein und jeder Spieler wird bestätigt, bevor ihn jemand sieht.',`<div class="g g2">
 <div class="karte"><h2>Vereine</h2>${stufen(['Name und Website dürfen noch nicht vergeben sein.','Der Verein setzt einen Code auf seine eigene Website. Das kann nur, wer wirklich Zugang hat.','Wir prüfen, ob es den Verein beim SFV gibt und ob die Website zu ihm gehört.','Wir rufen die Telefonnummer an, die auf der Website steht.'].map(x=>[x,0]))}<p>Ohne Code wird der Name nach 7 Tagen wieder frei.</p></div>
 <div class="karte"><h2>Spieler</h2>${stufen(['Nur wer zu einem verifizierten Verein gehört, kann ein Profil erstellen.','Der Verein bestätigt Name, Geburtsdatum und Registriernummer.','Wir suchen den Namen in den Aufstellungen auf football.ch.','Wir schauen jedes Bild von Hand an.'].map(x=>[x,0]))}<p>Pro Registriernummer gibt es nur ein Profil. Unter 18 müssen die Eltern zustimmen.</p></div>
 <div class="karte"><h3>Zahlen kann niemand selbst eintragen</h3><p style="margin-top:8px">Spiele und Tore kommen später direkt aus den offiziellen Daten. Bis dahin steht «Daten folgen».</p></div>
 <div class="karte"><h3>Etwas stimmt nicht?</h3><p style="margin-top:8px">Auf jedem Profil und jeder Vereinsseite gibt es «Falsche Angaben melden». Stimmt eine Angabe nicht, nehmen wir das Profil offline.</p></div></div>
 <div class="reihe" style="margin-top:26px"><a class="btn gelb" href="#registrieren">Profil erstellen</a><a class="btn linie" href="#verein-verifizieren">Verein verifizieren</a></div>`);
const uebKarte=u=>`<a class="spieler" href="#uebung-${u.id}">${skizze(u.bilder[0])}<div class="info"><h3>${u.t}</h3><p>${u.x}</p>${liste([['Stufe',u.a],['Dauer',u.m],['Spieler',u.s]])}</div></a>`;
const uebListe=()=>`<div class="kabine breit">${UEBUNGEN.filter(u=>S.stufe=='Alle'||u.gr.includes(S.stufe)).map(uebKarte).join('')}</div>`;
const coaching=()=>seite('Coaching','Fertige Übungen mit Zeichnung, Ablauf und Tipps. Jede gibt es auch als PDF zum Ausdrucken.',`<div class="reihe zwischen" style="margin-bottom:24px"><div class="reihe" id="ueb-stufe">${[['Alle','Alle'],['Kinder','Kinder (G bis E)'],['Junioren','Junioren (D bis A)'],['Aktive','Aktive']].map(([k,n])=>`<button class="chip ${S.stufe==k?'on':''}" data-stufe="${k}" aria-pressed="${S.stufe==k}">${n}</button>`).join('')}</div><a class="btn gelb" href="uebungen/alle-uebungen.pdf" target="_blank" rel="noopener">Alle Übungen als PDF</a></div><div id="ueb-liste">${uebListe()}</div>`);
// Video: YouTube-Link oder Videodatei. Die Karte erscheint, sobald bei der Übung ein Video eingetragen ist
function film(v){
 const y=v.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
 return y?`<iframe class="film" src="https://www.youtube-nocookie.com/embed/${y[1]}" title="Video zur Übung" allowfullscreen loading="lazy"></iframe>`:`<video class="film" src="${esc(v)}" controls playsinline preload="metadata"></video>`;
}
function uebung(id){
 const u=UEBUNGEN.find(x=>x.id==id); if(!u) return coaching();
 const li=l=>l.map(x=>`<li>${x}</li>`).join('');
 return `<section class="seite uebung"><div class="w"><a href="#coaching">Zurück zu allen Übungen</a><div class="reihe zwischen kopf"><div><h1>${u.t}</h1><p>${u.x}</p></div><a class="btn gelb" href="uebungen/${u.id}.pdf" target="_blank" rel="noopener">PDF öffnen</a></div>
 <div class="g g2">${u.bilder.map((b,i)=>`<figure>${skizze(b)}<figcaption>Bild ${i+1}: ${b.t}</figcaption></figure>`).join('')}</div>${LEGENDE}
 <div class="g g2"><div class="karte">${liste([['Stufe',u.a],['Dauer',u.m],['Spieler',u.s],['Feld',u.f],['Material',u.mat]])}</div><div class="karte"><h3>Aufbau</h3><ul>${li(u.auf)}</ul></div>
 <div class="karte"><h3>Ablauf</h3><ol>${li(u.abl)}</ol></div><div class="karte"><h3>Darauf achten</h3><ul>${li(u.co)}</ul></div>
 <div class="karte" ${u.video?'':'style="grid-column:1/-1"'}><h3>Anpassen</h3><p><b>Leichter:</b> ${u.lei}</p><p style="margin-top:8px"><b>Schwerer:</b> ${u.sch}</p></div>${u.video?`<div class="karte"><h3>Video</h3>${film(u.video)}</div>`:''}</div></div></section>`;
}

function markt(){
 // Alle Jahrgänge vom Mindestalter 16 bis 1960
 const neuster=new Date().getFullYear()-16, jg=['Alle',...Array.from({length:neuster-1959},(_,i)=>String(neuster-i))];
 return seite('Transfermarkt','Spieler aus dem Schweizer Amateurfussball an einem Ort. Ohne Marktwert, dafür vom eigenen Verein bestätigt.',`<div class="karte" style="margin-bottom:26px"><div class="suche"><label class="f">Suche<input id="tm-q" type="search" placeholder="Spieler, Verein oder Region" value="${esc(S.q)}"></label><label class="f">Liga${ligaWahl('tm-liga',S.liga,false,true)}</label><label class="f">Jahrgang<select id="tm-jg">${jg.map(l=>`<option ${S.jg==l?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="reihe" id="tm-pos">${['Alle','Torhüter','Verteidigung','Mittelfeld','Sturm'].map(k=>`<button class="chip ${S.pos==k?'on':''}" data-pos="${k}" aria-pressed="${S.pos==k}">${k}</button>`).join('')}</div></div><div id="treffer">${treffer()}</div>
 <div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Du fehlst hier noch?</h3><p>Dein Verein bestätigt dich, danach bist du sichtbar. <a href="#pruefung">So prüfen wir</a></p></div><a class="btn navy" href="#registrieren">Profil erstellen</a></div>`);
}
function treffer(){
 const q=S.q.trim().toLowerCase(), l=sichtbar().filter(p=>(S.pos=='Alle'||p.p==S.pos)&&(S.liga=='Alle'||p.l==S.liga)&&(S.jg=='Alle'||jahr(p)==S.jg)&&(!q||[p.n,p.c,vereinVon(p).v].join(' ').toLowerCase().includes(q)));
 return `<p style="margin-bottom:16px" aria-live="polite">${l.length} Spieler gefunden (Beispielprofile)</p>${l.length?`<div class="kabine">${l.map(karte).join('')}</div>`:`<div class="karte reihe zwischen"><div><h3>Hier ist noch niemand</h3><p>${S.liga=='Alle'?'Versuch einen anderen Filter.':`Für «${S.liga}» gibt es mit diesen Filtern noch kein Profil.`}</p></div><button class="btn linie" id="tm-leer">Filter zurücksetzen</button></div>`}`;
}
function profil(id){
 const p=sichtbar().find(x=>x.id==id); if(!p) return markt();
 const v=vereinVon(p);
 return `<section class="seite"><div class="w"><a href="#transfermarkt">Zurück zum Transfermarkt</a>
 <div class="profil">${portrait(p)}<div><h1>${esc(p.n)}</h1><p style="font-size:19px;font-weight:650;margin-bottom:14px">${p.p}</p><span class="weisshaken">${haken.replace('Verifiziert','Vom Verein bestätigt')}</span>${liste([geboren(p),['Verein',p.c],['Liga',p.l],['Region',v.v],['Starker Fuss',p.f],['Spiele',p.spiele??'Daten folgen']])}<div class="reihe" style="margin-top:22px"><a class="btn gelb" href="#club-${v.id}">Zum Verein</a><button class="btn linie" data-kopie="${esc(location.href)}">Link kopieren</button></div></div></div>
 <p class="klein">${p.id=='mein-profil'?'Dein Profil, nur in diesem Entwurf sichtbar':'Beispielprofil'}</p>${melden(p.n)}</div></section>`;
}
function alter(d){ if(!d) return null; const b=new Date(d+'T00:00'); if(isNaN(b)) return null; const t=new Date(); let a=t.getFullYear()-b.getFullYear(); if(t.getMonth()<b.getMonth()||(t.getMonth()==b.getMonth()&&t.getDate()<b.getDate())) a--; return a; }
const jung=()=>{const a=alter(S.form['r-geb']);return a!==null&&a>=16&&a<18;};
const nameOk=(x,ganz)=>{x=(x||'').trim();return /^\p{L}[\p{L}'’ .-]+$/u.test(x)&&(!ganz||/\S\s+\S/.test(x));};
// Passt der Jahrgang zur Kategorie? Ein Jahr Spielraum, weil einzelne Kategorien ältere Spieler erlauben. Genau prüft es der Verein.
function ligaPasst(l,geb){
 const h=new Date(), saison=h.getFullYear()+(h.getMonth()>5?1:0), alt=saison-+geb.slice(0,4);
 const u=l.match(/^U-(\d+)/)?.[1]??{'Junioren A':21,'Youth League A':21,'Junioren B':19,'Youth League B':19,'Youth League FF-17':17,'Juniorinnen FF':21}[l], s=l.match(/^Senioren (\d+)/)?.[1];
 return !(u&&alt>+u+1)&&!(s&&alt<+s-1);
}
const passNr=()=>(S.form['r-nr']||'').replace(/[\s.]/g,'');
const F=k=>esc(S.form[k]||'');
const wahl=(id,o)=>`<select id="${id}">${o.map(x=>`<option ${S.form[id]==x?'selected':''}>${x}</option>`).join('')}</select>`;
function registrieren(){
 let t='';
 if(S.step==1) t=`<h2>Deine Daten</h2><div class="g g3" style="margin-top:20px">
  <label class="f">Vorname (wie im Spielerpass)<input id="r-vor" value="${F('r-vor')}" autocomplete="given-name"></label><label class="f">Nachname<input id="r-nach" value="${F('r-nach')}" autocomplete="family-name"></label><label class="f">Geburtsdatum<input id="r-geb" type="date" value="${F('r-geb')}"></label>
  <label class="f">Verein<select id="r-ver"><option value="">Bitte wählen</option>${gepruefte().map(v=>`<option ${S.form['r-ver']==v.n?'selected':''}>${esc(v.n)}</option>`).join('')}</select></label><label class="f">Position${wahl('r-pos',['Torhüter','Verteidigung','Mittelfeld','Sturm'])}</label><label class="f">Liga${ligaWahl('r-liga',S.form['r-liga']||'3. Liga',true)}</label><label class="f">Starker Fuss${wahl('r-fuss',['rechts','links','beidfüssig'])}</label><label class="f">Deine E-Mail<input id="r-mail" type="email" value="${F('r-mail')}" autocomplete="email"></label><label class="f">Registriernummer (Spielerpass)<input id="r-nr" value="${F('r-nr')}" inputmode="numeric" ></label></div>
  <div class="hinweis" style="margin-top:20px"><b>Dein Verein fehlt in der Liste?</b> Dann muss er sich zuerst verifizieren. So kann niemand behaupten, irgendwo zu spielen. <button type="button" class="melden" style="color:inherit" data-kopie="Hallo zusammen, können wir unseren Verein auf Tactico.ch verifizieren? Es ist gratis. Danach können wir Spieler ein Profil im Transfermarkt erstellen.">Text für den Vorstand kopieren</button></div>
  <div class="hinweis" style="margin-top:20px"><b>Mindestalter 16 Jahre.</b> Bist du unter 18, bestätigen deine Eltern die Anmeldung per E-Mail.<label class="f" id="eltern" style="margin-top:12px" ${jung()?'':'hidden'}>E-Mail der Eltern<input id="r-eltern" type="email" value="${F('r-eltern')}" placeholder="eltern@beispiel.ch"></label></div>
  <label class="check" style="margin-top:14px"><input type="checkbox" id="r-agb" ${S.form['r-agb']?'checked':''}> Meine Angaben stimmen. Mein Verein darf sie bestätigen, und falsche Profile werden gelöscht.</label>`;
 if(S.step==2) t=`<h2>Dein Profilbild</h2><p style="margin-top:8px">Wir prüfen jedes Bild von Hand. Es muss mindestens 400 Pixel breit sein und dich zeigen.</p><div class="g g2" style="margin-top:20px">
  <label class="ablage">${S.photo?`<img src="${S.photo}" alt="Dein Bild">`:'<span><b>Bild hochladen</b><br>JPG oder PNG, Gesicht frontal</span>'}<input type="file" id="r-foto" accept="image/*" aria-label="Bild hochladen"></label>
  <div class="g" style="align-content:center"><div class="reihe" style="flex-wrap:nowrap"><div class="foto" style="background:#E9EEF0">${figur()}</div><p><b>So passt es</b><br>Heller, neutraler Hintergrund, frontal, ohne Filter.</p></div><div class="reihe" style="flex-wrap:nowrap"><div class="foto" style="background:linear-gradient(135deg,#7a4b2a,#2b5f9e,#c49a2c)">${figur()}</div><p><b>So nicht</b><br>Unruhiger Hintergrund, Gruppenbild oder Sonnenbrille.</p></div></div></div>`;
 if(S.step==3) t=`<h2>Wähle dein Ticket</h2><div class="g g2" style="margin-top:18px">${[['profil','Spielerprofil','CHF 5 einmalig, für die ersten 100 gratis'],['plus','Profil Plus','CHF 5 pro Monat, mit Highlight-Clips und später Statistiken']].map(o=>`<label class="wahl ${S.plan==o[0]?'on':''}"><input type="radio" name="plan" value="${o[0]}" ${S.plan==o[0]?'checked':''}><span><b>${o[1]}</b><br>${o[2]}</span></label>`).join('')}</div>
  <p style="margin-top:18px">Du bezahlst erst, wenn dein Profil freigegeben ist, mit TWINT oder Karte. Wird es abgelehnt, kostet es nichts.</p>`;
 if(S.step==4) t=meinStand();
 return `<section class="seite"><div class="w" style="max-width:980px"><h1>Profil erstellen</h1><p class="vor">In vier Schritten bist du im Transfermarkt. <a href="#pruefung">So prüfen wir</a></p>
 <div class="schritte">${['Daten','Bild','Ticket','Prüfung'].map((s,i)=>`<div class="${S.step==i+1?'on':S.step>i+1?'fertig':''}" ${S.step==i+1?'aria-current="step"':''}>${s}</div>`).join('')}</div>
 <form id="reg" class="karte" novalidate>${t}${S.errs.length?`<div role="alert" style="margin-top:16px">${S.errs.map(e=>`<p class="fehler">${e}</p>`).join('')}</div>`:''}
 ${S.step<4?`<div class="reihe zwischen" style="margin-top:26px">${S.step>1?'<button type="button" class="btn linie" id="zurueck">Zurück</button>':'<span></span>'}<button class="btn navy">${['','Weiter zum Bild','Weiter zum Ticket','Zur Prüfung schicken'][S.step]}</button></div>`:''}</form></div></section>`;
}
function pruefe(){
 const f=S.form,e=[];
 if(S.step==1){
  if(!nameOk(f['r-vor'])||!nameOk(f['r-nach'])) e.push('Bitte deinen echten Vor- und Nachnamen angeben.');
  const a=alter(f['r-geb']);
  if(a===null) e.push('Bitte Geburtsdatum angeben.'); else if(a<16) e.push('Du musst mindestens 16 Jahre alt sein.'); else if(a>80) e.push('Bitte das Geburtsdatum kontrollieren.');
  else if(!ligaPasst(f['r-liga']||'3. Liga',f['r-geb'])) e.push(`Dein Jahrgang passt nicht zu «${f['r-liga']}».`);
  if(!mailOk(f['r-mail'])) e.push('Bitte deine E-Mail angeben.');
  if(jung()&&!mailOk(f['r-eltern'])) e.push('Unter 18: Bitte die E-Mail deiner Eltern angeben.');
  else if(jung()&&f['r-eltern'].trim().toLowerCase()==(f['r-mail']||'').trim().toLowerCase()) e.push('Die E-Mail der Eltern muss eine andere sein als deine.');
  if(!gepruefte().some(v=>v.n==f['r-ver'])) e.push('Bitte deinen Verein aus der Liste wählen.');
  if(!/^\d{4,12}$/.test(passNr())||/^(\d)\1+$/.test(passNr())||'0123456789'.includes(passNr())) e.push('Bitte die Registriernummer aus deinem Spielerpass angeben (nur Zahlen).');
  else if([...SPIELER,...WARTEN].some(p=>p.pass==passNr()&&status(p.id)!='no')) e.push('Mit dieser Registriernummer gibt es schon ein Profil. Bist du das nicht? Dann melde dich bei deinem Verein.');
  if(!f['r-agb']) e.push('Bitte bestätigen, dass deine Angaben stimmen.');
 }
 if(S.step==2&&!S.photo) e.push('Bitte lade ein Bild hoch.');
 return e;
}
const pruefeAlles=()=>{const m=S.step;S.step=1;const e=pruefe();S.step=m;return e;}; // zwischen Schritt 1 und 3 kann sich etwas geändert haben
const profilAus=f=>({id:'mein-profil',n:`${f['r-vor'].trim()} ${f['r-nach'].trim()}`,p:f['r-pos']||'Torhüter',geb:f['r-geb'],c:f['r-ver'],l:f['r-liga']||'3. Liga',f:f['r-fuss']||'rechts',pass:passNr(),foto:'',spiele:null,plan:S.plan});
function meinStand(){
 const p=S.reg,d=status(p.id);
 return `<h2>${d=='ok'?'Dein Profil ist online':d=='no'?'Dein Profil wurde abgelehnt':'Dein Profil wird geprüft'}</h2>${d=='no'?'<p style="margin:14px 0 20px">Etwas an deinen Angaben oder am Bild stimmt nicht. Du kannst es ändern und nochmals schicken.</p>':stufen([['Angaben und Bild erhalten',1],[`${esc(p.c)} bestätigt, dass du dort spielst`,d=='ok'],...(alter(p.geb)<18?[['Deine Eltern stimmen zu',d=='ok']]:[]),['Tactico prüft Bild und Angaben',d=='ok'],['Dein Profil erscheint im Transfermarkt',d=='ok']])}
 ${liste([['Name',p.n],['Ticket',p.plan=='plus'?'Profil Plus, CHF 5 pro Monat':'Spielerprofil']])}
 <div class="reihe" style="margin-top:20px">${d=='ok'?'<a class="btn navy" href="#spieler-mein-profil">Mein Profil ansehen</a>':''}<button type="button" class="btn linie" id="r-neu">Angaben ändern</button><button type="button" class="btn linie" id="r-weg">Profil löschen</button></div>${selbst}`;
}
const konto=()=>seite('Mein Konto','',`<div class="g g2"><div class="karte">${S.reg?meinStand():'<h2>Du hast noch kein Profil</h2><p style="margin:10px 0 20px">Erstelle dein Spielerprofil. Danach siehst du hier, wie weit die Prüfung ist.</p><a class="btn navy" href="#registrieren">Profil erstellen</a>'}</div>
 <div class="karte">${S.antrag?`<h2>${esc(S.antrag.n)}</h2><p style="margin:10px 0 20px">${status('antrag')=='ok'?'Dein Verein ist verifiziert.':status('antrag')=='no'?'Der Antrag wurde abgelehnt.':S.antrag.gesetzt?'Dein Verein wird geprüft.':'Der Code muss noch auf die Website.'}</p><a class="btn navy" href="#verein-verifizieren">Zum Antrag</a>`:'<h2>Bist du im Vorstand?</h2><p style="margin:10px 0 20px">Verifiziere deinen Verein, damit eure Spieler ein Profil erstellen können.</p><a class="btn linie" href="#verein-verifizieren">Verein verifizieren</a>'}</div></div>`);
// Ein Fall in der Kontrolle: Freigeben geht erst, wenn alles abgehakt ist
function fall(id,bild,text,checks,gut,schlecht){
 const d=status(id), c=S.check[id]||{}, alles=checks.every((x,i)=>c[i]);
 return `<div class="karte pruef">${bild}<div>${text}<div class="haekchen">${checks.map((x,i)=>`<label class="check"><input type="checkbox" data-check="${id}" data-nr="${i}" ${c[i]?'checked':''} ${d?'disabled':''}> ${x}</label>`).join('')}</div></div>
 <div class="reihe akt">${d?`<b>${d=='ok'?'✓ '+gut:schlecht}</b><button class="btn linie" data-vundo="${id}">Rückgängig</button>`:`<button class="btn navy" data-vok="${id}" ${alles?'':'disabled'}>Freigeben</button><button class="btn linie" data-vno="${id}">Ablehnen</button>`}</div></div>`;
}
function kontrolle(){
 const vo=alleVereine().filter(v=>!v.ok&&(v.id!='antrag'||v.gesetzt)), sp=[...(S.reg?[S.reg]:[]),...WARTEN], offen=l=>l.filter(x=>!status(x.id)).length;
 return seite('Kontrolle','Nur für das Tactico-Team. Freigeben geht erst, wenn jeder Punkt abgehakt ist.',`<h2>Vereine</h2><p class="offen">${offen(vo)} offen</p>
 <div class="g">${vo.map(v=>fall(v.id,wappen(v),`<h3>${esc(v.n)}</h3><p>${esc(v.l)}, ${esc(v.v)}</p><p>${esc(v.wer)}, ${esc(v.mail)}</p><p>Code <b>${v.code}</b> auf <a href="https://${esc(v.web)}" target="_blank" rel="noopener noreferrer">${esc(v.web)}</a></p>`,CHECKS_VEREIN(),'Verifiziert, steht bei den Clubs','Abgelehnt, der Name ist wieder frei')).join('')}</div>
 <h2 style="margin-top:44px">Spieler</h2><p class="offen">${offen(sp)} offen</p>
 <div class="g">${sp.map(p=>fall(p.id,`<div style="width:110px">${portrait(p)}</div>`,`<h3>${esc(p.n)}</h3><p>${p.p}, ${datum(p.geb)}</p><p>${esc(p.c)}, ${esc(p.l)}</p><p>Registriernummer <b>${esc(p.pass)}</b></p>`,CHECKS_SPIELER(p),'Freigegeben, steht im Transfermarkt','Abgelehnt, der Spieler wird informiert')).join('')}</div>
 <h2 style="margin-top:44px">Meldungen</h2>${S.meld.length?`<div class="karte" style="margin-top:16px">${S.meld.map(n=>`<div class="zeile"><p><b>${esc(n)}</b>: Jemand meldet falsche Angaben.</p><button class="btn linie" data-erledigt="${esc(n)}">Erledigt</button></div>`).join('')}</div>`:'<p class="offen">Keine Meldungen</p>'}
 <p class="klein" style="margin-top:14px">Alle Fälle sind Beispiele. Zum Start kommt diese Seite hinter ein Login.</p>`);
}

/* ---------- Navigation ---------- */
const SEITEN={start,taktiken,board:eigen,abo,clubs,transfermarkt:markt,coaching,registrieren,konto,kontrolle,pruefung,'verein-verifizieren':verifizieren};
const ALT={videos:'taktiken',preise:'abo',vereine:'clubs',bildkontrolle:'kontrolle',warteliste:'registrieren',uebungen:'coaching'}; // alte Links funktionieren weiter
let letzte='';
function zeichne(springen){
 let h=location.hash.slice(1)||'start'; h=ALT[h]||h;
 const ti=h.startsWith('taktik-')?TAKTIKEN.findIndex(t=>'taktik-'+t.id==h):-1; if(ti>=0){S.takt=ti;S.filter='Alle';}
 const v=h.startsWith('spieler-')||h.startsWith('uebung-')||h.startsWith('club-')?h:h.startsWith('taktik-')?'taktiken':SEITEN[h]?h:'start';
 halt();
 $('#app').innerHTML=v.startsWith('spieler-')?profil(v.slice(8)):v.startsWith('uebung-')?uebung(v.slice(7)):v.startsWith('club-')?club(v.slice(5)):SEITEN[v]();
 const an=v.startsWith('spieler-')?'transfermarkt':v.startsWith('uebung-')?'coaching':v.startsWith('club-')||v=='verein-verifizieren'?'clubs':v=='board'?'taktiken':v;
 $$('.links a,.tabs a').forEach(a=>{const o=a.getAttribute('href')=='#'+an;a.classList.toggle('on',o);o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
 messen(); bild(); male(); betone();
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
 const neuTakt=()=>{const x=$('.liste')?.scrollLeft||0;tausche('#takt',taktTeil(taktiksSeite));$('.liste').scrollLeft=x;male();betone();};
 if(d.takt!==undefined){halt();S.takt=+d.takt;neuTakt();$(`[data-takt="${d.takt}"]`).focus({preventScroll:true});spiele();}
 else if(d.filter){halt();S.filter=d.filter;if(d.filter!='Alle'&&tk().k!=d.filter)S.takt=TAKTIKEN.findIndex(t=>t.k==d.filter);neuTakt();}
 else if(d.schritt!==undefined){halt();setzeFamos(+d.schritt-1);schrittZu(+d.schritt);}
 else if(d.weiter){const n=(B.schritt+ +d.weiter+tk().z.length)%tk().z.length;halt();setzeFamos(n-1);schrittZu(n);}
 else if(b.id=='spielen'){B.spielt?halt():B.art=='eigen'?eigenSpielen():spiele();}
 else if(d.phase){S.brett.ball=d.phase=='mit';phaseZeigen();umbau();}
 else if(d.stil){Object.assign(S.brett,STILE[d.stil],{stil:d.stil});for(const k of ['linie','breite','laenge','av','st','sechs'])$('#t-'+k).value=S.brett[k];umbau();$(`[data-stil="${d.stil}"]`).focus({preventScroll:true});}
 else if(b.id=='board-leer'){S.brett=LEER();neu();eigenSpeichern();}
 else if(d.regel!==undefined){S.regel[d.regel]=!S.regel[d.regel];tausche('#regeln',regeln());$(`[data-regel="${d.regel}"]`).focus({preventScroll:true});}
 else if(d.pos){S.pos=d.pos;$$('#tm-pos button').forEach(x=>{const o=x.dataset.pos==S.pos;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});$('#treffer').innerHTML=treffer();merken();}
 else if(d.stufe){S.stufe=d.stufe;$$('#ueb-stufe button').forEach(x=>{const o=x.dataset.stufe==S.stufe;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});$('#ueb-liste').innerHTML=uebListe();merken();}
 else if(b.id=='tm-leer'){Object.assign(S,{pos:'Alle',liga:'Alle',jg:'Alle',q:''});neu();}
 else if(d.vok){S.vdec[d.vok]='ok';neu();} else if(d.vno){S.vdec[d.vno]='no';neu();} else if(d.vundo){delete S.vdec[d.vundo];neu();}
 else if(b.id=='v-neu'){S.antrag=null;delete S.vdec.antrag;delete S.check.antrag;zeichne(true);}
 else if(b.id=='v-gesetzt'){S.antrag.gesetzt=true;neu();}
 else if(b.id=='r-neu'||b.id=='r-weg'){S.reg=null;S.step=1;delete S.vdec['mein-profil'];delete S.check['mein-profil'];if(b.id=='r-weg'){for(const k in S.form)if(k.startsWith('r-'))delete S.form[k];if(S.photo)URL.revokeObjectURL(S.photo);S.photo=null;zeichne(true);toast('Profil gelöscht.');}else if(letzte=='registrieren')zeichne(true);else location.hash='registrieren';}
 else if(d.kopie) navigator.clipboard.writeText(d.kopie).then(()=>toast('Kopiert.'),()=>toast('Kopieren geht hier nicht.'));
 else if(d.meld){if(!S.meld.includes(d.meld))S.meld.push(d.meld);merken();toast('Danke, wir schauen uns das an.');}
 else if(d.erledigt){S.meld=S.meld.filter(n=>n!=d.erledigt);neu();}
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
 if(t.id.startsWith('v-')&&t.type!='file'){S.form[t.id]=t.type=='checkbox'?t.checked:t.value;if(t.id=='v-name'||t.id=='v-web')$('#v-frei').innerHTML=freiText();}
 if(t.id=='tm-jg'){S.jg=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id=='tm-liga'){S.liga=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id.startsWith('r-')&&t.type!='file'){S.form[t.id]=t.type=='checkbox'?t.checked:t.value;if(t.id=='r-geb')$('#eltern').hidden=!jung();}
 merken();
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.name=='plan'){S.plan=t.value;neu();}
 else if(t.id=='v-logo'){if(S.vlogo)URL.revokeObjectURL(S.vlogo);S.vlogo=t.files[0]?URL.createObjectURL(t.files[0]):null;}
 else if(t.dataset.check){(S.check[t.dataset.check]??={})[t.dataset.nr]=t.checked;neu();}
 else if(t.id=='r-foto'&&t.files[0]){
  const url=URL.createObjectURL(t.files[0]),i=new Image(),weg=x=>{URL.revokeObjectURL(url);S.errs=[x];neu();};
  i.onload=()=>{if(i.naturalWidth<400||i.naturalHeight<400)return weg('Das Bild ist zu klein. Es muss mindestens 400 × 400 Pixel haben.');if(S.photo)URL.revokeObjectURL(S.photo);S.photo=url;S.errs=[];neu();};
  i.onerror=()=>weg('Diese Datei ist kein Bild.');i.src=url;
 }
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id=='vf'){S.verr=vereinPruefen();if(S.verr.length)neu();else{S.antrag=antragAus(S.form);zeichne(true);}}
 if(e.target.id=='reg'){S.errs=pruefe();if(!S.errs.length){if(S.step==3){const r=pruefeAlles();if(r.length){S.errs=r;S.step=1;return zeichne(true);}S.reg=profilAus(S.form);}S.step++;zeichne(true);}else neu();}
});
addEventListener('hashchange',()=>zeichne(true));
addEventListener('scroll',anstoss,{passive:true});
let warKlein=klein(); addEventListener('resize',()=>{messen();anstoss();if(klein()!=warKlein){warKlein=klein();if($('#brett')){halt();if(B.art=='eigen')brettNeu();else{setzeFamos(B.schritt);$('#brett').innerHTML=feld(tk().t,tk().e,tk().farbe,tk().gegner);betone();male();}}}});
document.fonts?.ready.then(()=>{messen();bild();});
document.fonts?.load?.('900 100px Archivo').then(()=>{messen();bild();}).catch(()=>{});

const los=d=>{ if(d&&typeof d=='object') Object.assign(S,d,{photo:null,vlogo:null}); if(S.step>2&&!S.photo&&S.step<4) S.step=2; if(S.step==4&&!S.reg) S.step=1; zeichne(true); };
window.claude?.hot?.ready?window.claude.hot.ready(los):los(window.claude?.hot?.data??{});
}

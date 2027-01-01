{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const weich=t=>t*t*(3-2*t);

/* ---------- Inhalte (hier kannst du Texte ändern) ---------- */

// So ist die Website aufgeteilt: vier Abteilungen und "Für dich". Startseite, Menü und die Leiste oben auf jeder Seite kommen von hier.
// h = Seite, n = Name, s = Beschrieb, f = Farbe der Kachel, u = Unterpunkte [Seite, Name], z = Zeichnung
const BEREICHE=[
 {h:'taktiken',n:'Taktiken',s:'Berühmte Taktiken und dein Board',f:'k-navy',u:[['taktiken','Berühmte Taktiken'],['board','Dein Board'],['regeln','Regelfragen']],z:'<path class="lauf weg" pathLength="1" d="M16 62C38 62 40 30 66 34S104 58 132 18"/><path class="lauf spitze" d="M121 18h12v12"/><circle cx="16" cy="62" r="7"/><circle cx="66" cy="34" r="7"/><circle cx="96" cy="68" r="7"/><circle cx="40" cy="12" r="7"/><circle class="gegner" cx="98" cy="26" r="7"/><circle class="gegner" cx="58" cy="66" r="7"/>'},
 {h:'transfermarkt',n:'Transfermarkt',s:'Amateurspieler suchen',f:'k-gelb',u:[['transfermarkt','Spieler suchen']],z:'<rect x="12" y="6" width="40" height="52" rx="4"/><circle cx="32" cy="25" r="8"/><path d="M18 50c1-10 7-13 14-13s13 3 14 13"/>'},
 {h:'coaching',n:'Coaching',s:'Übungen fürs Training, als PDF',f:'k-weiss',u:[['coaching','Alle'],['coaching-kinder','Kinder'],['coaching-junioren','Junioren'],['coaching-aktive','Aktive']],z:'<path d="M6 54h52M14 54 28 12h8l14 42M23 28h18M18 42h28"/>'},
 {h:'clubs',n:'Clubs',s:'Geprüfte Schweizer Vereine',f:'k-weiss',u:[['clubs','Alle Clubs'],['verein-verifizieren','Verein anmelden'],['pruefung','So prüfen wir']],z:'<path d="M32 6c8 5 15 6 22 6v18c0 14-9 23-22 28C19 53 10 44 10 30V12c7 0 14-1 22-6Z"/><path d="m22 31 7 7 13-15"/>'},
 {h:'konto',n:'Für dich',u:[['konto','Mein Konto'],['registrieren','Profil erstellen'],['eltern','Eltern'],['abo','Abo']]}
];
// Die drei kleinen Kacheln unter den Abteilungen
const FUERDICH=[
 {h:'konto',n:'Ich',s:'Mein Konto',z:'<circle cx="32" cy="20" r="12"/><path d="M8 58c1-16 11-22 24-22s23 6 24 22"/>'},
 {h:'abo',n:'Abo',s:'Start ist gratis',z:'<path d="M6 16h52v11a5 5 0 0 0 0 10v11H6V37a5 5 0 0 0 0-10Z"/><path d="M40 18v28" stroke-dasharray="4 5"/>'},
 {h:'registrieren',n:'Online gehen',s:'Profil erstellen',z:'<path d="M10 54 54 10M24 10h30v30"/>'}
];

const REGELN=[
 {q:'Gibt es Abseits beim Einwurf?',a:'Nein. Beim Einwurf gibt es kein Abseits.'},
 {q:'Rückpass mit dem Kopf: Darf der Goalie den Ball in die Hand nehmen?',a:'Ja. Verboten ist es nach einem absichtlichen Pass mit dem Fuss und nach einem Einwurf vom Mitspieler.'},
 {q:'Zählt ein Tor direkt aus dem Schiedsrichterball?',a:'Nein. Vorher müssen mindestens zwei Spieler den Ball berührt haben.'}
];
const ABOS=[
 {n:'Fan',p:'Gratis',e:'',l:['Alle Taktiken und dein eigenes Board','Übungen als PDF','Im Transfermarkt suchen'],k:'Taktiken ansehen',h:'#taktiken'},
 {n:'Spielerprofil',p:'CHF 5',e:'einmalig',l:['Dein Profil im Transfermarkt','Mit Ausweis und vom Verein bestätigt','Bild von Hand geprüft','Für die ersten 100 gratis'],k:'Profil erstellen',h:'#registrieren'},
 {n:'Profil Plus',p:'CHF 5',e:'pro Monat',l:['Alles vom Spielerprofil','Bis zu 5 Highlight-Clips','Statistiken, sobald die SFV-Daten da sind','Monatlich kündbar'],top:1}
];

/* ---------- Zustand ---------- */
const S={takt:0,filter:'Alle',brett:null,regel:{},pos:'Alle',liga:'Alle',jg:'Alle',stufe:'Alle',q:'',cq:'',cv:'Alle',step:1,form:{},errs:[],check:{},login:{},kind:false,edit:null,photo:null,vlogo:null};
const merken=()=>{try{window.claude?.hot?.snapshot?.(()=>({...S,photo:null,altfoto:null,vlogo:null,k:null,link:null}))}catch(e){}};
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(ruhig) document.documentElement.classList.add('ruhig');

/* ---------- Bausteine ---------- */
// Bild vom Spieler oder, solange keins da ist, der Platz dafür
const portrait=p=>`<div class="portrait">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.n)}" loading="lazy">`:`<svg viewBox="0 0 200 250" role="img" aria-label="Platz für das Foto von ${esc(p.n)}"><path d="M20 250c2-46 20-68 58-76l22 14 22-14c38 8 56 30 58 76z" fill="#8fa294"/><path d="M80 146h40v32l-20 14-20-14z" fill="#a9b9ad"/><path d="M80 158c12 10 28 10 40 0v10c-12 10-28 10-40 0z" fill="#8fa294"/><ellipse cx="100" cy="106" rx="37" ry="48" fill="#b9c7bc"/><path d="M61 104c-6-44 14-62 40-62s44 18 38 62c-4-18-10-28-18-32-16 6-34 6-46 0-8 6-12 16-14 32z" fill="#7d9183"/></svg><span>${p.nurVereine?'Kind, ohne Foto':'Foto folgt'}</span>`}</div>`;
// Öffentlich steht nur der Jahrgang, nie das genaue Geburtsdatum
const geboren=p=>['Jahrgang',p.jg];
const angaben=p=>[geboren(p),['Liga',p.l],['Spiele',p.spiele??'Daten folgen']];
const liste=l=>`<dl>${l.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
const karte=p=>`<a class="spieler" href="#spieler-${p.id}">${portrait(p)}<div class="info"><h3>${esc(p.n)}</h3><p>${p.p}, ${esc(p.c)}</p>${liste(angaben(p))}</div></a>`;
// wer: 'selbst' = ab 16, 'kind' = Kategorien für Kinder und Junioren, leer = alle Ligen
const ligaWahl=(id,wert,wer,alle)=>`<select id="${id}">${alle?`<option ${wert=='Alle'?'selected':''} value="Alle">Alle Ligen</option>`:''}${Regeln.LIGEN.filter(g=>wer=='selbst'?!g.jung:wer=='kind'?g.jung||/Junior|Youth/.test(g.g):true).map(g=>`<optgroup label="${g.g}">${g.l.map(l=>`<option ${wert==l?'selected':''}>${l}</option>`).join('')}</optgroup>`).join('')}</select>`;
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
function taktTeil(){
 const f=S.filter, t=tk(); zeigeKern();
 return `<div id="takt" class="auf-rasen"><div class="reihe" role="group" aria-label="Taktiken filtern" style="margin-bottom:22px">${['Alle','Modern','Klassiker'].map(k=>`<button class="chip ${f==k?'on':''}" data-filter="${k}" aria-pressed="${f==k}">${k}</button>`).join('')}</div>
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
const rasen=()=>'<div class="feld" aria-hidden="true"><svg></svg><div class="wort"><span>TACTIC<i></i></span></div></div>';
function start(){
 return `<section class="szene" id="szene">
 ${ruhig?ansage():''}
 <div class="buehne" id="buehne">
  <nav class="menue" id="menue" aria-label="Menü"><h2>Wohin willst du?</h2>
   <div class="kacheln">${BEREICHE.filter(b=>b.z).map(b=>`<a class="kachel ${b.f}" href="#${b.h}"><svg viewBox="${b.h=='taktiken'?'0 0 150 80':'0 0 64 64'}" aria-hidden="true">${b.z}</svg><b>${b.n}</b><small>${b.s}</small></a>`).join('')}</div>
   <h3>Für dich</h3>
   <div class="kacheln drei">${FUERDICH.map(b=>`<a class="kachel ${b.h=='registrieren'?'k-rot':'k-gruen'}" href="#${b.h}"><svg viewBox="0 0 64 64" aria-hidden="true">${b.z}</svg><b>${b.n}</b><small>${b.s}</small></a>`).join('')}</div>
  </nav>
  ${ruhig?'':`<div class="haelfte oben" id="oben">${rasen()}</div><div class="haelfte unten" id="unten">${rasen()}${ansage()}</div><div class="ball" id="ball"></div>`}
 </div></section>`;
}
const ansage=()=>`<div class="ansage" id="ansage"><div class="w"><h1>Fussball verstehen.<br>Gesehen werden.</h1><p>Taktiken, Übungen, Clubs und Spielerprofile für den Schweizer Amateurfussball.</p>${ruhig?'':'<div class="reihe"><button class="btn gelb" id="oeffnen">Menü öffnen</button><span class="wisch"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13M4.5 10.5 10 16l5.5-5.5"/></svg>oder runterscrollen</span></div>'}</div></div>`;
const regelKarten=()=>`<div class="schiri" id="regeln">${REGELN.map((r,i)=>S.regel[i]?`<button class="auf" data-regel="${i}"><span>${r.a}</span><small>Nochmal die Frage</small></button>`:`<button data-regel="${i}"><span>${r.q}</span><small>Antwort zeigen</small></button>`).join('')}</div>`;
const tickets=()=>`<div class="tickets">${ABOS.map(a=>`<div class="ticket ${a.top?'top':''}"><div><h3>${a.n}</h3><p class="zahl" style="margin-top:12px">${a.p} <small>${a.e}</small></p></div><ul>${a.l.map(x=>`<li>${x}</li>`).join('')}</ul><div class="abriss">${a.h?`<a class="btn navy" href="${a.h}">${a.k}</a>`:'<b>Kommt später</b>'}</div></div>`).join('')}</div>`;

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
  $('#menue').style.visibility=t>.01?'visible':'hidden';
  $$('.kachel').forEach((e,i)=>{ const k=weich(klemm((p-.12-i*.035)/.5)); e.style.transform=`translateY(${(1-k)*46}px) scale(${.86+.14*k})`; });
  $('.weg').style.strokeDashoffset=1-klemm((p-.45)/.4); $('.spitze').style.opacity=klemm((p-.8)/.05);
 }
}
// Startseite ist entweder zu oder offen: Wer nur ein Stück wischt, landet trotzdem am Ziel
const fahre=auf=>{ const sz=$('#szene'); scrollTo({top:auf?sz.offsetTop-$('header').offsetHeight+(sz.offsetHeight-$('#buehne').offsetHeight)*.9:0,behavior:'smooth'}); };
let vorher=0,richtung=1,finger=false,ruhe=0;
const fertig=()=>{ clearTimeout(ruhe); ruhe=setTimeout(()=>{ const sz=$('#szene'); if(!sz||!mass||finger) return; const p=scrollY/(sz.offsetHeight-$('#buehne').offsetHeight); if(p>.01&&p<.86) fahre(richtung>0); },140); };
addEventListener('scroll',()=>{ if(scrollY!=vorher){richtung=scrollY-vorher;vorher=scrollY;} if($('#szene')) fertig(); },{passive:true});
addEventListener('touchstart',()=>finger=true,{passive:true});
for(const t of ['touchend','touchcancel']) addEventListener(t,e=>{ finger=e.touches.length>0; if($('#szene')) fertig(); },{passive:true});
document.addEventListener('click',e=>{ if(e.target.closest('#oeffnen')) fahre(true); });
let dran=0; const anstoss=()=>{ if(!dran) dran=requestAnimationFrame(()=>{dran=0;bild();}); };

/* ---------- Unterseiten ---------- */
const bereichVon=v=>BEREICHE.find(b=>b.u.some(x=>x[0]==v))||BEREICHE.find(b=>b.h=={spieler:'transfermarkt',uebung:'coaching',club:'clubs',eltern:'konto',kind:'konto',ausweis:'konto'}[v.split('-')[0]]);
const leiste=v=>{ const b=bereichVon(v); return b&&b.u.length>1?`<nav class="leiste" aria-label="${b.n}"><div class="w">${b.u.map(([h,n])=>`<a href="#${h}" ${h==v?'class="on" aria-current="page"':''}>${n}</a>`).join('')}</div></nav>`:''; };
const seite=(t,v,inhalt)=>`<section class="seite"><div class="w"><h1>${t}</h1>${v?`<p class="vor">${v}</p>`:''}${inhalt}</div></section>`;
const taktiken=()=>seite('Taktiken','Zehn Ideen von Barça, Real, Milan und anderen grossen Teams, alle an einem Board.',taktTeil());
const regeln=()=>seite('Regelfragen','Weisst du es besser als der Schiri? Hinter Tactico steht ein aktiver Schiedsrichter aus dem Aargau. Tippe auf eine Karte für die Antwort.',regelKarten());
const abo=()=>seite('Abonnement','Taktiken und Übungen sind für alle gratis. Die ersten 100 Spielerprofile auch.',`${tickets()}<p class="klein" style="margin-top:22px">Vereine zahlen nichts. Die Preise sind ein Vorschlag und noch nicht fix.</p>`);
const haken='<span class="haken"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#2C8526"/><path d="M5.5 10.4l3 3 6-6.6" fill="none" stroke="#fff" stroke-width="2.4"/></svg>Verifiziert</span>';
const A=Anmeldung({$,$$,esc,S,seite,liste,haken,portrait,figur,ligaWahl,toast,merken,stufen:l=>stufen(l),wappen:v=>wappen(v),zeichne:x=>zeichne(x),neu:()=>neu()});
const D=A.D, vereinVon=p=>D.vereine.find(v=>v.id==p.cid);
const laedt=()=>D.geladen?D.kaputt?'<div class="karte"><h3>Gerade keine Verbindung</h3><p>Bitte lade die Seite neu.</p></div>':'':'<p>Lädt …</p>';
const melden=(art,id)=>`<button class="melden" data-meld="${esc(id)}" data-art="${art}">Falsche Angaben melden</button>`;
const wappen=v=>v.logo?`<img class="wappen" src="${esc(v.logo)}" alt="Logo ${esc(v.n)}">`:`<svg class="wappen" viewBox="0 0 80 92" aria-hidden="true"><path d="M4 4h72v44c0 22-18 34-36 40C22 82 4 70 4 48z" fill="${v.farbe[0]}" stroke="#0A1138" stroke-width="4"/><text x="40" y="51" text-anchor="middle" font-size="24" font-weight="850" fill="${v.farbe[1]}">${esc(v.k)}</text></svg>`;
const spielerVon=v=>D.spieler.filter(p=>p.cid==v.id);
function clubListe(){
 const q=S.cq.trim().toLowerCase(), l=D.vereine.filter(v=>(S.cv=='Alle'||v.v==S.cv)&&(!q||v.n.toLowerCase().includes(q)));
 if(laedt()) return laedt();
 return l.length?`<div class="g gross">${l.map(v=>`<a class="karte club" href="#club-${v.id}">${wappen(v)}<div><h3>${esc(v.n)}</h3><p>${esc(v.l)}, ${esc(v.v)}</p>${haken}</div></a>`).join('')}</div>`:`<div class="karte"><h3>Kein geprüfter Verein gefunden</h3><p>Ist es dein Verein? Dann melde ihn oben an.</p></div>`;
}
const clubs=()=>seite('Clubs','Echte Schweizer Vereine, von Tactico geprüft. Jeder Verein kommt nur einmal vor.',`<div class="karte reihe zwischen" style="background:var(--gelb);margin-bottom:20px"><div><h2>Melde deinen Verein an</h2><p style="margin-top:8px">Für Vorstand und Sekretariat, gratis. Ihr beweist mit einem Code auf eurer Website und einem Ausweis, dass ihr es wirklich seid. <a href="#pruefung">So prüfen wir</a></p></div><a class="btn navy" href="#verein-verifizieren">${D.ich?.verein?'Mein Verein':'Verein anmelden'}</a></div>
 <div class="karte" style="margin-bottom:20px"><div class="suche" style="margin:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"><label class="f">Verein suchen<input id="cl-q" type="search" placeholder="Name vom Verein" value="${esc(S.cq)}"></label><label class="f">Regionalverband<select id="cl-v">${['Alle',...Regeln.VERBAENDE].map(x=>`<option ${S.cv==x?'selected':''}>${x}</option>`).join('')}</select></label></div></div>
 <div id="club-liste">${clubListe()}</div>${D.vorschau?'<p class="klein" style="margin-top:14px">Beispielvereine</p>':''}`);
function club(id){
 const v=D.vereine.find(x=>x.id==id); if(!v) return clubs();
 const l=spielerVon(v);
 return `<section class="seite"><div class="w"><a href="#clubs">Zurück zu allen Clubs</a><div class="clubkopf">${wappen(v)}<div><h1>${esc(v.n)}</h1>${haken}</div></div>
 <div class="karte" style="max-width:620px;margin-bottom:36px">${liste([['Liga',v.l],['Regionalverband',v.v],['Website',v.web]])}</div>
 <h2 style="margin-bottom:18px">Spieler auf Tactico</h2>${l.length?`<div class="kabine">${l.map(karte).join('')}</div>`:'<p>Noch kein Spieler von diesem Verein hat ein Profil.</p>'}${D.vorschau?'<p class="klein" style="margin-top:16px">Beispielverein</p>':''}${melden('verein',v.id)}</div></section>`;
}
const stufen=l=>`<ol class="ablauf">${l.map(([t,f],i)=>`<li><i style="${f?'':'background:var(--hell);color:var(--navy)'}">${f?'✓':i+1}</i>${t}</li>`).join('')}</ol>`;
const pruefung=()=>seite('So prüfen wir','Auf Tactico gibt es keine erfundenen Profile. Hinter jedem Profil steht ein Mensch mit Ausweis, und nichts erscheint, bevor alles geprüft ist.',`<div class="g g2">
 <div class="karte"><h2>Spieler ab 18</h2>${stufen(['Du zeigst deinen Ausweis. Name und Geburtsdatum müssen genau zum Profil passen.','Dein Verein bestätigt, dass du dort spielst.','Wir suchen dich in den Aufstellungen auf football.ch und schauen dein Bild von Hand an.'].map(x=>[x,0]))}<p>Pro Ausweis gibt es ein Konto, pro Registriernummer ein Profil.</p></div>
 <div class="karte"><h2>Spieler unter 18</h2>${stufen(['Ein Elternteil zeigt den Ausweis und stimmt zu. Kinder zeigen nie einen Ausweis.','Der Verein bestätigt das Kind.','Wir prüfen von Hand. Unter 16 sehen das Profil nur geprüfte Vereine, ohne Foto.'].map(x=>[x,0]))}<p>Alles dazu steht im <a href="#eltern">Eltern-Portal</a>.</p></div>
 <div class="karte"><h2>Vereine</h2>${stufen(['Name und Website dürfen noch nicht vergeben sein.','Der Verein setzt einen Code auf seine eigene Website. Das kann nur, wer wirklich Zugang hat.','Die Person vom Vorstand zeigt ihren Ausweis.','Wir prüfen den Verein beim SFV und rufen die Nummer auf der Website an.'].map(x=>[x,0]))}<p>Ohne Code wird der Name nach 7 Tagen wieder frei.</p></div>
 <div class="karte"><h2>Was passiert mit dem Ausweis?</h2><ul class="punkteliste" style="margin:18px 0"><li>Eine KI von unserem Partner Stripe prüft, ob er echt ist, und vergleicht ihn mit deinem Gesicht.</li><li>Wir bekommen nur Name und Geburtsdatum. Die Bilder lassen wir danach bei Stripe löschen.</li><li>Das Team sieht deinen Ausweis nie.</li></ul><p>Mehr dazu im <a href="#datenschutz">Datenschutz</a>.</p></div>
 <div class="karte"><h3>Zahlen kann niemand selbst eintragen</h3><p style="margin-top:8px">Spiele und Tore kommen später direkt aus den offiziellen Daten. Bis dahin steht «Daten folgen».</p></div>
 <div class="karte"><h3>Etwas stimmt nicht?</h3><p style="margin-top:8px">Auf jedem Profil und jeder Vereinsseite gibt es «Falsche Angaben melden». Stimmt eine Angabe nicht, nehmen wir das Profil offline.</p></div></div>
 <div class="reihe" style="margin-top:26px"><a class="btn gelb" href="#registrieren">Profil erstellen</a><a class="btn linie" href="#verein-verifizieren">Verein anmelden</a></div>`);
const uebKarte=u=>`<a class="spieler" href="#uebung-${u.id}">${skizze(u.bilder[0])}<div class="info"><h3>${u.t}</h3><p>${u.x}</p>${liste([['Stufe',u.a],['Dauer',u.m],['Spieler',u.s]])}</div></a>`;
const uebListe=()=>`<div class="kabine breit">${UEBUNGEN.filter(u=>S.stufe=='Alle'||u.gr.includes(S.stufe)).map(uebKarte).join('')}</div>`;
const STUFEN={Alle:['Coaching','Fertige Übungen mit Zeichnung, Ablauf und Tipps. Jede gibt es auch als PDF zum Ausdrucken.'],Kinder:['Kinder','Übungen für die G- bis E-Junioren.'],Junioren:['Junioren','Übungen für die D- bis A-Junioren.'],Aktive:['Aktive','Übungen für Aktive und Senioren.']};
const coaching=()=>seite(...STUFEN[S.stufe],`<div class="reihe" style="margin-bottom:24px"><a class="btn gelb" href="uebungen/alle-uebungen.pdf" target="_blank" rel="noopener">Alle Übungen als PDF</a></div><div id="ueb-liste">${uebListe()}</div>`);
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
 // Öffentlich ab 16. Geprüfte Vereine sehen auch die Jüngeren
 const neuster=new Date().getFullYear()-(D.spieler.some(p=>p.nurVereine)?Regeln.AB_KIND:Regeln.AB_SELBST), jg=['Alle',...Array.from({length:neuster-1959},(_,i)=>String(neuster-i))];
 return seite('Transfermarkt','Spieler aus dem Schweizer Amateurfussball an einem Ort. Ohne Marktwert, dafür vom eigenen Verein bestätigt.',`<div class="karte" style="margin-bottom:26px"><div class="suche"><label class="f">Suche<input id="tm-q" type="search" placeholder="Spieler, Verein oder Region" value="${esc(S.q)}"></label><label class="f">Liga${ligaWahl('tm-liga',S.liga,'',true)}</label><label class="f">Jahrgang<select id="tm-jg">${jg.map(l=>`<option ${S.jg==l?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="reihe" id="tm-pos">${['Alle',...Regeln.POSITIONEN].map(k=>`<button class="chip ${S.pos==k?'on':''}" data-pos="${k}" aria-pressed="${S.pos==k}">${k}</button>`).join('')}</div></div><div id="treffer">${treffer()}</div>
 <div class="karte reihe zwischen" style="margin-top:36px"><div><h3>Du fehlst hier noch?</h3><p>Mit Ausweis und der Bestätigung von deinem Verein bist du dabei. <a href="#pruefung">So prüfen wir</a></p></div><a class="btn navy" href="#registrieren">Profil erstellen</a></div>`);
}
function treffer(){
 if(laedt()) return laedt();
 const q=S.q.trim().toLowerCase(), l=D.spieler.filter(p=>(S.pos=='Alle'||p.p==S.pos)&&(S.liga=='Alle'||p.l==S.liga)&&(S.jg=='Alle'||p.jg==S.jg)&&(!q||[p.n,p.c,vereinVon(p)?.v].join(' ').toLowerCase().includes(q)));
 return `<p style="margin-bottom:16px" aria-live="polite">${l.length} Spieler gefunden${D.vorschau?' (Beispielprofile)':''}</p>${l.length?`<div class="kabine">${l.map(karte).join('')}</div>`:`<div class="karte reihe zwischen"><div><h3>Hier ist noch niemand</h3><p>${!D.spieler.length?'Sei der Erste in deinem Verein.':S.liga=='Alle'?'Versuch einen anderen Filter.':`Für «${S.liga}» gibt es mit diesen Filtern noch kein Profil.`}</p></div>${D.spieler.length?'<button class="btn linie" id="tm-leer">Filter zurücksetzen</button>':''}</div>`}`;
}
function profil(id){
 const p=D.spieler.find(x=>x.id==id); if(!p) return markt();
 const v=vereinVon(p);
 return `<section class="seite"><div class="w"><a href="#transfermarkt">Zurück zum Transfermarkt</a>
 <div class="profil">${portrait(p)}<div><h1>${esc(p.n)}</h1><p style="font-size:19px;font-weight:650;margin-bottom:14px">${p.p}</p><span class="weisshaken">${haken.replace('Verifiziert','Echt, mit Ausweis und vom Verein bestätigt')}</span>${p.nurVereine?'<p style="margin-top:12px"><b>Nur geprüfte Vereine sehen dieses Profil.</b> Bitte gebt es nicht weiter.</p>':''}${liste([geboren(p),['Verein',p.c],['Liga',p.l],['Region',v?.v||''],['Starker Fuss',p.f],['Spiele',p.spiele??'Daten folgen']])}<div class="reihe" style="margin-top:22px"><a class="btn gelb" href="#club-${p.cid}">Zum Verein</a><button class="btn linie" data-kopie="${esc(location.href)}">Link kopieren</button></div></div></div>
 ${D.vorschau?'<p class="klein">Beispielprofil</p>':''}${melden('spieler',p.id)}</div></section>`;
}
/* ---------- Rechtliches: Entwurf, vor dem Start von einer Fachperson prüfen lassen ---------- */
const recht=(t,l)=>seite(t,'',`<div class="karte recht-text"><p class="klein">Stand Januar 2027${D.vorschau||D.fehlt.length?'. Das ist ein Entwurf.':''}</p>${l.map(([h,...x])=>`<h2>${h}</h2>${x.map(y=>Array.isArray(y)?`<ul class="punkteliste">${y.map(z=>`<li>${z}</li>`).join('')}</ul>`:`<p>${y}</p>`).join('')}`).join('')}</div>`);
const betreiber=()=>{const b=Regeln.BETREIBER;return b.name?`${esc(b.name)}, ${esc(b.adresse)}, <a href="mailto:${esc(b.mail)}">${esc(b.mail)}</a>`:'Name, Adresse und E-Mail stehen hier, bevor die Anmeldung öffnet.';};
const impressum=()=>recht('Impressum',[['Betreiber von Tactico.ch',betreiber()],['Inhalte','Taktiken und Übungen erklären wir nach bestem Wissen. Für die Angaben in den Profilen sind die Spieler, ihre Eltern und die Vereine verantwortlich. Falsche Angaben kannst du auf jedem Profil melden.'],['Namen und Marken','Die Namen von Clubs und Trainern bei den Taktiken dienen nur der Erklärung. Tactico gehört zu keinem dieser Clubs und auch nicht zum Schweizerischen Fussballverband.']]);
const datenschutz=()=>recht('Datenschutz',[
 ['Das Wichtigste',['Wir sammeln nur, was es braucht, damit Profile echt sind.','Wir verkaufen nichts, zeigen keine Werbung und verfolgen dich nicht.','Du kannst alles jederzeit ansehen, herunterladen und löschen, in deinem <a href="#konto">Konto</a>.','Kinder zeigen nie einen Ausweis, und unter 16 ist nie etwas öffentlich.']],
 ['Wer ist verantwortlich?',betreiber()],
 ['Was wir speichern und wofür',['<b>Konto:</b> deine E-Mail und wann du dich zuletzt angemeldet hast. Ein Passwort gibt es nicht.','<b>Spielerprofil:</b> Name, Geburtsdatum, Verein, Liga, Position, starker Fuss, Registriernummer und Bild, damit dein Profil im Transfermarkt erscheinen kann.','<b>Verein:</b> Name, Website, Liga, Verband, Logo sowie Name und Funktion der Person, die ihn anmeldet.','<b>Ausweis:</b> Name, Geburtsdatum und Tag der Prüfung, damit niemand sich als jemand anderes ausgibt. Keine Ausweisbilder, keine Ausweisnummer, keine Gesichtsdaten.','<b>Zustimmung:</b> wann du oder deine Eltern ja gesagt haben, und zu welchem Text.','<b>Sicherheit:</b> wer wann etwas freigegeben oder zurückgezogen hat, und für höchstens 2 Tage eine verschlüsselte Form der IP-Adresse gegen Missbrauch.'],'Grundlage ist deine Einwilligung und der Vertrag mit dir. Die Angaben sind freiwillig, aber ohne sie können wir kein Profil freigeben.'],
 ['Was andere sehen',['<b>Ab 16:</b> Name, Jahrgang, Verein, Liga, Position, starker Fuss und Bild. Mit 16 und 17 erst, wenn die Eltern zugestimmt haben.','<b>12 bis 15:</b> nichts davon ist öffentlich. Nur geprüfte Vereine sehen Vorname, ersten Buchstaben vom Nachnamen, Jahrgang, Verein, Liga, Position und starken Fuss. Nie ein Bild.'],'E-Mail, genaues Geburtsdatum und Registriernummer sind nie öffentlich. Geburtsdatum und Registriernummer sieht der Verein, den du angibst, damit er dich bestätigen kann. Dafür und für nichts anderes darf er sie brauchen. Was öffentlich ist, kann man weltweit aufrufen.'],
 ['Die Prüfung vom Ausweis','Den Ausweis prüft unser Partner Stripe, aber nur, wenn du vorher ausdrücklich zustimmst. Du fotografierst den Ausweis und dein Gesicht. Eine KI schaut, ob der Ausweis echt ist, und vergleicht beide Bilder. Dabei entstehen biometrische Daten, die das Gesetz besonders schützt.','Gleich nach der Prüfung verlangen wir bei Stripe die Löschung. Das kann ein paar Tage dauern. Stripe speichert gewisse Angaben auch in eigener Verantwortung, mehr dazu in der <a href="https://stripe.com/ch/privacy" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Stripe</a>.','Du willst das nicht, oder die KI hat deinen Ausweis zu Unrecht abgelehnt? Dann schreib uns. Ein Mensch schaut ihn im Videoanruf an, ohne Aufnahme.'],
 ['Kinder und Jugendliche','Unter 18 braucht es die Zustimmung von einem Elternteil, der sich mit dem eigenen Ausweis ausweist. Sie ist freiwillig und kann im <a href="#eltern">Eltern-Portal</a> jederzeit zurückgezogen werden. Das Profil ist dann sofort weg. Auch das Kind selbst muss einverstanden sein. Unter 12 gibt es keine Profile.'],
 ['Wer uns hilft, und in welchen Ländern',['<b>Supabase:</b> Datenbank. Die Daten liegen in Zürich.','<b>Vercel</b> (USA): Website und Server. Die Server stehen in Frankfurt, Deutschland.','<b>Resend</b> (USA): verschickt unsere E-Mails.','<b>Stripe</b> (Irland und USA): prüft die Ausweise.'],'Diese Firmen arbeiten in unserem Auftrag und mit Vertrag. Daten können dabei in die USA gelangen, bei Supabase auch in weitere Länder, aus denen das Team Support leistet. Geschützt sind sie dort durch das Datenschutz-Framework Schweiz-USA oder durch die Standardvertragsklauseln, die der Eidgenössische Datenschutzbeauftragte anerkennt. Auf Wunsch zeigen wir dir, was gilt.'],
 ['Wie lange?',['Dein Profil bleibt, bis du es löschst.','Meldest du dich 2 Jahre nicht an, schreiben wir dir und löschen 30 Tage später alles.','Profile, die nie fertig geprüft werden, löschen wir nach 60 Tagen.','Abgebrochene Ausweis-Prüfungen löschen wir nach 7 Tagen.','Einträge zur Sicherheit löschen wir nach 2 Jahren.']],
 ['Cookies und Videos','Es gibt nur ein Cookie. Es hält dich angemeldet und verschwindet nach 30 Tagen oder wenn du dich abmeldest. Dein Taktikboard merkt sich nur dein eigener Browser. Erst wenn du die Seite von einer Übung mit Video öffnest, lädt YouTube (Google, USA) eigene Dienste.'],
 ['So schützen wir die Daten',['Alle Verbindungen sind verschlüsselt.','Anmelden geht nur mit einem Code, der 10 Minuten gilt.','Nur wenige Personen vom Team können Profile prüfen, und jeder Entscheid wird festgehalten.'],'Geht trotzdem etwas schief und ist das Risiko für dich hoch, melden wir es dem Eidgenössischen Datenschutzbeauftragten und dir so schnell wie möglich.'],
 ['Deine Rechte',['<b>Auskunft und Kopie:</b> Im Konto unter «Meine Daten herunterladen», oder schreib uns. Du bekommst die Antwort gratis und innert 30 Tagen.','<b>Ändern und löschen:</b> jederzeit selbst im Konto.','<b>Zustimmung zurückziehen:</b> jederzeit, ohne Grund.','<b>Beschwerde:</b> beim <a href="https://www.edoeb.admin.ch" target="_blank" rel="noopener noreferrer">Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten</a>.']],
 ['Änderungen','Ändern wir etwas Wichtiges, sagen wir es dir vorher per E-Mail. Wofür es deine Zustimmung braucht, fragen wir neu.']
]);
const agb=()=>recht('AGB',[
 ['Worum es geht','Tactico.ch zeigt Taktiken und Übungen und bietet einen Transfermarkt für Amateurspieler in der Schweiz. Betreiber: '+betreiber()],
 ['Wer mitmachen darf',['Ab 18 mit dem eigenen Ausweis.','Mit 16 und 17 mit der Zustimmung von einem Elternteil.','Von 12 bis 15 nur über das Konto von einem Elternteil.','Vereine durch eine volljährige Person, die den Verein vertreten darf.']],
 ['Echte Angaben','Jede Person hat ein Konto und jeder Spieler ein Profil. Name, Geburtsdatum, Verein und Registriernummer müssen stimmen. Das Bild muss dich zeigen, und du musst es verwenden dürfen. Mit dem Hochladen erlaubst du uns, es in deinem Profil zu zeigen, bis du es löschst.'],
 ['Was nicht geht','Sich als jemand anderes ausgeben, fremde Ausweise benutzen, Profile oder Angaben von Kindern weitergeben, Daten automatisch auslesen. Solche Konten sperren wir. Schwere Fälle können wir anzeigen.'],
 ['Vereine','Wer einen Verein anmeldet, darf Name, Geburtsdatum und Registriernummer der Spieler nur brauchen, um sie zu bestätigen. Profile von Kindern bleiben im Verein und werden nicht weitergegeben.'],
 ['Prüfung','Wir entscheiden, welche Profile und Vereine erscheinen, und können sie offline nehmen, wenn etwas nicht stimmt. Das Häkchen heisst, dass wir die Person oder den Verein geprüft haben. Es ist keine Garantie für alle Angaben und keine Empfehlung.'],
 ['Kosten','Im Moment ist alles gratis. Bevor ein Angebot etwas kostet, sagen wir es dir, und du musst ausdrücklich zustimmen. Nichts wird automatisch kostenpflichtig.'],
 ['Transfers','Tactico vermittelt keine Spieler und verdient nichts an Wechseln. Für Wechsel gelten die Regeln vom Schweizerischen Fussballverband.'],
 ['Ende','Du kannst dein Konto jederzeit löschen. Wir können den Dienst ändern oder beenden und sagen es dir vorher.'],
 ['Recht','Es gilt Schweizer Recht.']
]);

/* ---------- Navigation ---------- */
const SEITEN={start,taktiken,board:eigen,regeln,abo,clubs,transfermarkt:markt,coaching,'coaching-kinder':coaching,'coaching-junioren':coaching,'coaching-aktive':coaching,pruefung,datenschutz,agb,impressum,...A.seiten};
const FEST=/^(start|taktik|board|regeln|coaching|uebung|abo|pruefung)/; // Seiten, die ohne Daten vom Server auskommen
const ALT={videos:'taktiken',preise:'abo',vereine:'clubs',bildkontrolle:'kontrolle',warteliste:'registrieren',uebungen:'coaching'}; // alte Links funktionieren weiter
let letzte='';
function zeichne(springen){
 let h=location.hash.slice(1)||'start'; h=ALT[h]||h;
 const ti=h.startsWith('taktik-')?TAKTIKEN.findIndex(t=>'taktik-'+t.id==h):-1; if(ti>=0){S.takt=ti;S.filter='Alle';}
 const v=h.startsWith('spieler-')||h.startsWith('uebung-')||h.startsWith('club-')||h.startsWith('eltern-')?h:h.startsWith('taktik-')?'taktiken':SEITEN[h]?h:'start';
 if(v.startsWith('coaching')) S.stufe={kinder:'Kinder',junioren:'Junioren',aktive:'Aktive'}[v.slice(9)]||'Alle';
 halt(); if(springen&&v!=letzte) A.wechsel();
 $('#app').innerHTML=leiste(v=='kind'||v.startsWith('eltern-')?'eltern':v)+(v.startsWith('spieler-')?profil(v.slice(8)):v.startsWith('uebung-')?uebung(v.slice(7)):v.startsWith('club-')?club(v.slice(5)):v.startsWith('eltern-')?A.elternLink(v.slice(7)):SEITEN[v]());
 document.body.classList.toggle('auf-start',v=='start');
 const an=v=='start'?v:bereichVon(v)?.h;
 $('#menu').classList.toggle('on',!!an&&!$(`.tabs a[href="#${an}"]`));
 $$('.links a,.tabs a').forEach(a=>{const o=a.getAttribute('href')=='#'+an;a.classList.toggle('on',o);o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
 messen(); bild(); male(); betone();
 if(springen){ const z=v=='start'&&h!='start'&&document.getElementById(h); if(z) z.scrollIntoView({behavior:'instant'}); else scrollTo({top:0,behavior:'instant'}); if(ti>=0){ $('.board').scrollIntoView({behavior:'instant'}); spiele(); } }
 letzte=v; merken();
}
const neu=()=>{const y=scrollY;zeichne(false);scrollTo({top:y,behavior:'instant'});};
const tausche=(sel,html)=>{$(sel).outerHTML=html;merken();};
function toast(t){ $$('.toast').forEach(x=>x.remove()); const d=document.createElement('div'); d.className='toast'; d.setAttribute('role','status'); d.textContent=t; document.body.append(d); setTimeout(()=>d.remove(),2800); }

$('#blatt').innerHTML=`<div class="blatt"><div class="reihe zwischen"><h2>Menü</h2><button class="chip zu" id="zu">Schliessen</button></div>${BEREICHE.map(b=>`<section><h3>${b.n}</h3><div>${b.u.map(([h,n])=>`<a href="#${h}">${h=='coaching'?'Alle Übungen':n}</a>`).join('')}</div></section>`).join('')}</div>`;
$('#blatt').addEventListener('click',e=>{ if(e.target.id=='blatt'||e.target.closest('a,#zu')) $('#blatt').close(); });
$('#menu').addEventListener('click',()=>$('#blatt').showModal());

document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&a.getAttribute('href')==(location.hash||'#start')) { e.preventDefault(); zeichne(true); return; }
 const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
 const neuTakt=()=>{const x=$('.liste')?.scrollLeft||0;tausche('#takt',taktTeil());$('.liste').scrollLeft=x;male();betone();};
 if(d.takt!==undefined){halt();S.takt=+d.takt;neuTakt();$(`[data-takt="${d.takt}"]`).focus({preventScroll:true});spiele();}
 else if(d.filter){halt();S.filter=d.filter;if(d.filter!='Alle'&&tk().k!=d.filter)S.takt=TAKTIKEN.findIndex(t=>t.k==d.filter);neuTakt();}
 else if(d.schritt!==undefined){halt();setzeFamos(+d.schritt-1);schrittZu(+d.schritt);}
 else if(d.weiter){const n=(B.schritt+ +d.weiter+tk().z.length)%tk().z.length;halt();setzeFamos(n-1);schrittZu(n);}
 else if(b.id=='spielen'){B.spielt?halt():B.art=='eigen'?eigenSpielen():spiele();}
 else if(d.phase){S.brett.ball=d.phase=='mit';phaseZeigen();umbau();}
 else if(d.stil){Object.assign(S.brett,STILE[d.stil],{stil:d.stil});for(const k of ['linie','breite','laenge','av','st','sechs'])$('#t-'+k).value=S.brett[k];umbau();$(`[data-stil="${d.stil}"]`).focus({preventScroll:true});}
 else if(b.id=='board-leer'){S.brett=LEER();neu();eigenSpeichern();}
 else if(d.regel!==undefined){S.regel[d.regel]=!S.regel[d.regel];tausche('#regeln',regelKarten());$(`[data-regel="${d.regel}"]`).focus({preventScroll:true});}
 else if(d.pos){S.pos=d.pos;$$('#tm-pos button').forEach(x=>{const o=x.dataset.pos==S.pos;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});$('#treffer').innerHTML=treffer();merken();}
 else if(b.id=='tm-leer'){Object.assign(S,{pos:'Alle',liga:'Alle',jg:'Alle',q:''});neu();}
 else if(d.kopie) navigator.clipboard.writeText(d.kopie).then(()=>toast('Kopiert.'),()=>toast('Kopieren geht hier nicht.'));
 else if(d.meld) A.api('melden',{art:d.art,id:d.meld}).then(()=>{b.disabled=true;toast('Danke, wir schauen uns das an.');},f=>toast(f.fehler?.[0]||'Das hat nicht geklappt.'));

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
 if(t.id=='tm-jg'){S.jg=t.value;$('#treffer').innerHTML=treffer();}
 if(t.id=='tm-liga'){S.liga=t.value;$('#treffer').innerHTML=treffer();}
 merken();
});
addEventListener('hashchange',()=>zeichne(true));
addEventListener('scroll',anstoss,{passive:true});
let warKlein=klein(); addEventListener('resize',()=>{messen();anstoss();if(klein()!=warKlein){warKlein=klein();if($('#brett')){halt();if(B.art=='eigen')brettNeu();else{setzeFamos(B.schritt);$('#brett').innerHTML=feld(tk().t,tk().e,tk().farbe,tk().gegner);betone();male();}}}});
document.fonts?.ready.then(()=>{messen();bild();});
document.fonts?.load?.('900 100px Archivo').then(()=>{messen();bild();}).catch(()=>{});

const los=d=>{ if(d&&typeof d=='object') Object.assign(S,d,{photo:null,vlogo:null}); if(S.step>1) S.step=1; zeichne(true); A.laden().then(()=>{ if(!FEST.test(letzte)) neu(); }); };
window.claude?.hot?.ready?window.claude.hot.ready(los):los(window.claude?.hot?.data??{});
}

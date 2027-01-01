/* Erstellt die PDFs im Ordner uebungen/ aus uebungen.js. Braucht Node und Playwright: node werkzeug/pdf-erstellen.js */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ort=path.join(__dirname,'..'),{UEBUNGEN,skizze,LEGENDE}=new Function(fs.readFileSync(path.join(ort,'uebungen.js'),'utf8')+';return{UEBUNGEN,skizze,LEGENDE}')();
const b64=f=>fs.readFileSync(path.join(ort,f)).toString('base64');
const css=`@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${b64('archivo.woff2')});font-weight:100 900;font-stretch:62% 125%}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:11.2pt/1.44 Archivo,sans-serif;color:#0A1138;-webkit-print-color-adjust:exact}
.blatt{width:210mm;height:296.5mm;overflow:hidden;display:flex;flex-direction:column;break-after:page}.blatt:last-child{break-after:auto}
header{background:#1B5C1A;color:#fff;padding:9mm 14mm 8mm}header .m{display:flex;align-items:center;gap:3mm;font-weight:800;font-size:12pt}header img{height:11mm}
h1{font-size:27pt;line-height:1.05;font-stretch:120%;font-weight:850;margin:5mm 0 2mm}header p{font-size:12pt}
.fakten{display:grid;grid-template-columns:1.1fr .7fr 1fr 1.1fr 1.7fr;gap:5mm;background:#FFE11F;padding:4mm 14mm;font-size:9.6pt;line-height:1.3}.fakten b{display:block}
main{padding:7mm 14mm 0;flex:1}.zwei{display:grid;grid-template-columns:1fr 1fr;gap:7mm}figure svg{width:100%;display:block;border-radius:2mm}figcaption{font-weight:750;margin-top:1.8mm}
.legende{width:92mm;display:block;margin:4mm 0 6mm}h2{font-size:14pt;font-stretch:115%;font-weight:850;margin-bottom:2mm}li{margin:0 0 1.5mm 5mm}li::marker{font-weight:800}.block{margin-bottom:5.5mm}
footer{padding:0 14mm 8mm;font-size:9pt;display:flex;justify-content:space-between}`;
const li=l=>l.map(x=>`<li>${x}</li>`).join('');
const blatt=u=>`<section class="blatt"><header><div class="m"><img src="data:image/png;base64,${b64('tactico-logo.png')}" alt="">Tactico.ch</div><h1>${u.t}</h1><p>${u.x}</p></header>
<div class="fakten"><div><b>Stufe</b>${u.a}</div><div><b>Dauer</b>${u.m}</div><div><b>Spieler</b>${u.s}</div><div><b>Feld</b>${u.f}</div><div><b>Material</b>${u.mat}</div></div>
<main><div class="zwei">${u.bilder.map((b,i)=>`<figure>${skizze(b)}<figcaption>Bild ${i+1}: ${b.t}</figcaption></figure>`).join('')}</div>${LEGENDE}
<div class="zwei"><div><div class="block"><h2>Aufbau</h2><ul>${li(u.auf)}</ul></div><div class="block"><h2>Darauf achten</h2><ul>${li(u.co)}</ul></div></div>
<div><div class="block"><h2>Ablauf</h2><ol>${li(u.abl)}</ol></div><div class="block"><h2>Anpassen</h2><p><b>Leichter:</b> ${u.lei}</p><p style="margin-top:1.5mm"><b>Schwerer:</b> ${u.sch}</p></div></div></div></main>
<footer><span>Tactico.ch, Fussball einfach erklärt</span><span>Coaching-Übung</span></footer></section>`;
(async()=>{
 const b=await chromium.launch(),p=await b.newPage();
 for(const [name,l] of [...UEBUNGEN.map(u=>[u.id,[u]]),['alle-uebungen',UEBUNGEN]]){
  await p.setContent(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${l.length>1?'Alle Übungen':l[0].t} | Tactico.ch</title><style>${css}</style></head><body>${l.map(blatt).join('')}</body></html>`);
  await p.evaluate(()=>document.fonts.ready);
  for(const [i,x] of (await p.$$eval('main',m=>m.map(e=>e.scrollHeight>e.clientHeight+1))).entries()) if(x) console.log('Zu viel Text für eine Seite:',l[i].t);
  await p.pdf({path:path.join(ort,'uebungen',name+'.pdf'),preferCSSPageSize:true,printBackground:true});
 }
 await b.close();
})();

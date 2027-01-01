// Alles, was ausserhalb liegt: E-Mail (Resend), Ausweis-Prüfung (Stripe Identity) und die Websites der Vereine
const http=require('http'), https=require('https'), dns=require('dns'), net=require('net'), {randomUUID}=require('crypto');
const basis={get mail(){return process.env.MAIL_BASIS||'https://api.resend.com';},get stripe(){return process.env.STRIPE_BASIS||'https://api.stripe.com';}}; // nur die Tests ändern das

const {vorlage}=require('./mailvorlage');
// Ohne eigene Domain verschickt Resend nur an die eigene Adresse. Für den Testbetrieb reicht das
async function mail(an,betreff,inhalt){
 if(!process.env.RESEND_API_KEY) throw new Error('E-Mail: RESEND_API_KEY fehlt');
 const r=await fetch(basis.mail+'/emails',{method:'POST',headers:{authorization:'Bearer '+process.env.RESEND_API_KEY,'content-type':'application/json'},
  body:JSON.stringify({from:process.env.MAIL_VON||'Tactico <onboarding@resend.dev>',to:[an],subject:betreff,...vorlage(inhalt),headers:{'X-Entity-Ref-ID':randomUUID()},...(inhalt.antwort&&{reply_to:inhalt.antwort})}),signal:AbortSignal.timeout(8000)});
 if(!r.ok) throw new Error('E-Mail '+r.status+' '+(await r.text()).slice(0,200));
}

// Stripe speichert die Bilder vom Ausweis, wir nie. Nach der Prüfung lassen wir sie dort löschen (redact).
async function stripe(pfad,felder,einmal){
 const r=await fetch(basis.stripe+'/v1/identity/verification_sessions'+pfad,{method:felder?'POST':'GET',signal:AbortSignal.timeout(10000),
  headers:{authorization:'Bearer '+process.env.STRIPE_KEY,...(felder&&{'content-type':'application/x-www-form-urlencoded'}),...(einmal&&{'idempotency-key':einmal})},
  ...(felder&&{body:new URLSearchParams(felder)})});
 const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error('Stripe '+r.status+' '+(d.error?.message||'')); return d;
}
const ausweis={
 neu:(konto,zurueck,einmal)=>stripe('',{type:'document','options[document][require_matching_selfie]':'true','options[document][require_live_capture]':'true',
  'options[document][allowed_types][0]':'id_card','options[document][allowed_types][1]':'passport','options[document][allowed_types][2]':'driving_license','metadata[konto]':konto,return_url:zurueck},einmal),
 holen:id=>stripe('/'+encodeURIComponent(id)+'?expand[]=verified_outputs.dob'),
 loeschen:id=>stripe('/'+encodeURIComponent(id)+'/redact',{})
};

// Steht der Code auf der Website vom Verein? Nur echte Adressen im Internet, nie interne
const intern=new net.BlockList();
for(const [a,n] of [['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],['192.0.0.0',24],['192.168.0.0',16],['198.18.0.0',15],['224.0.0.0',3]]) intern.addSubnet(a,n,'ipv4');
const erlaubt=a=>net.isIPv4(a)?!intern.check(a,'ipv4'):/^[23]/.test(a)&&!/^(2002|2001:0?:|64:ff9b)/i.test(a);
const suche=(host,opt,fertig)=>dns.lookup(host,{...opt,all:true},(e,l)=>{ if(e) return fertig(e); const g=l.filter(x=>erlaubt(x.address)); if(!g.length) return fertig(new Error('gesperrt')); opt.all?fertig(null,g):fertig(null,g[0].address,g[0].family); });
function lade(url,rest=3){
 return new Promise((ja,nein)=>{
  const u=new URL(url); if(!['https:','http:'].includes(u.protocol)||u.port||net.isIP(u.hostname.replace(/[\[\]]/g,''))) return nein(new Error('gesperrt'));
  const r=(u.protocol=='https:'?https:http).get(u,{lookup:suche,headers:{'user-agent':'TacticoCheck/1.0',accept:'text/html'}},a=>{
   if(a.statusCode>=300&&a.statusCode<400&&a.headers.location&&rest){ a.resume(); clearTimeout(z); return ja(lade(new URL(a.headers.location,u).href,rest-1)); }
   let t=''; a.setEncoding('utf8'); a.on('data',x=>{t+=x; if(t.length>2e6) r.destroy(new Error('zu gross'));}); a.on('end',()=>{clearTimeout(z);ja(t);}); a.on('error',nein);
  }), z=setTimeout(()=>r.destroy(new Error('zu langsam')),7000); r.on('error',e=>{clearTimeout(z);nein(e);});
 });
}
async function codeAufWebsite(web,code){
 const host=new URL('https://'+web).hostname, seiten=['','/kontakt','/impressum'].flatMap(p=>[`https://${host}${p}`,`https://www.${host}${p}`]).concat('http://'+host,'http://www.'+host);
 const l=await Promise.allSettled(seiten.map(s=>module.exports.lade(s)));
 return {da:l.some(x=>x.status=='fulfilled'&&x.value.includes(code)),erreicht:l.some(x=>x.status=='fulfilled')};
}
module.exports={mail,ausweis,codeAufWebsite,lade,erlaubt};

// So sehen alle E-Mails aus. Aufgebaut mit Tabellen und Angaben direkt am Element, weil Outlook, Gmail und Apple Mail nichts anderes zuverlässig zeigen.
// zeilen: normaler Text, {code:'123456'}, {klein:'…'} oder eine Adresse unserer Website (wird ein Knopf)
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KNOPF={kontrolle:'Zur Kontrolle',konto:'Zum Konto',eltern:'Profil ansehen'}, istLink=z=>/^https?:\/\/\S+$/.test(z);
const SCHRIFT="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
function vorlage({titel,zeilen,vorschau,warum,heimat,test}){
 const teil=z=>z.code?`<tr><td style="padding:12px 0 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#eef5ec" style="background:#eef5ec;border-radius:10px;padding:22px 8px;${SCHRIFT};font-size:36px;line-height:44px;font-weight:700;letter-spacing:8px;color:#0a1138">${esc(z.code)}</td></tr></table></td></tr>`
  :z.klein?`<tr><td style="padding:0 0 16px;${SCHRIFT};font-size:14px;line-height:21px;color:#5a6472">${esc(z.klein)}</td></tr>`
  :istLink(z)?`<tr><td style="padding:10px 0 26px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#0a1138" style="background:#0a1138;border-radius:8px"><a href="${esc(z)}" style="display:inline-block;padding:14px 26px;${SCHRIFT};font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${KNOPF[z.match(/#(\w+)/)?.[1]]||'Zu Tactico'}</a></td></tr></table></td></tr>`
  :`<tr><td style="padding:0 0 16px;${SCHRIFT};font-size:16px;line-height:25px;color:#26303f">${esc(z)}</td></tr>`;
 const fuss=(h,t)=>`<a href="${esc(heimat)}/#${h}" style="color:#5a6472;text-decoration:underline">${t}</a>`;
 const html=`<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(titel)}</title></head>
<body style="margin:0;padding:0;background:#f2f4f2" bgcolor="#f2f4f2"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(vorschau||zeilen.find(z=>typeof z=='string'&&!istLink(z))||titel)}${'&#8199;&#65279;'.repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f2f4f2" style="background:#f2f4f2"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:500px">
<tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:14px;padding:32px 28px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="padding:0 0 26px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding:0 10px 0 0"><img src="${esc(heimat)}/logo-mail.png" width="40" height="40" alt="" style="display:block;border:0"></td><td style="${SCHRIFT};font-size:20px;font-weight:800;color:#0a1138">Tactico.ch</td></tr></table></td></tr>
${test?`<tr><td style="padding:0 0 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="#fff3b0" style="background:#fff3b0;border-radius:8px;padding:12px 14px;${SCHRIFT};font-size:14px;line-height:20px;color:#26303f">${esc(test)}</td></tr></table></td></tr>`:''}
<tr><td style="padding:0 0 14px;${SCHRIFT};font-size:24px;line-height:31px;font-weight:700;color:#0a1138">${esc(titel)}</td></tr>
${zeilen.map(teil).join('\n')}
</table></td></tr>
<tr><td align="center" style="padding:22px 20px 0;${SCHRIFT};font-size:13px;line-height:20px;color:#5a6472">${esc(warum||'Du bekommst diese E-Mail, weil du ein Konto bei Tactico hast.')}<br>${fuss('impressum','Impressum')} &nbsp; ${fuss('datenschutz','Datenschutz')}</td></tr>
</table></td></tr></table></body></html>`;
 return {html,text:[test,titel,...zeilen.map(z=>z.code||z.klein||z),`Tactico.ch\n${heimat}/#impressum`].filter(Boolean).join('\n\n')};
}
module.exports={vorlage};

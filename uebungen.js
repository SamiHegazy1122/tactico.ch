/* Übungen fürs Coaching. Eine neue Übung = ein neuer Block in UEBUNGEN.
   video: Dateiname (zum Beispiel 'videos/rondo.mp4') oder YouTube-Link, leer = «Video folgt».
   Nach einer Änderung die PDFs neu erstellen: node werkzeug/pdf-erstellen.js

   Zeichnungen (bilder): Masse in Metern, x nach rechts, y nach unten.
   g/r/n/b = Spieler gelb/rot/neutral (weiss)/blau [x,y,'Text'], ball = [x,y], huetli = [x,y]
   tor = [x,y,'o'|'u'|'l'|'r',Breite] (Seite, auf der das Tor steht), feld/zone = [x,y,Breite,Höhe], linie = [x1,y1,x2,y2]
   pass/lauf/dribbling = [x1,y1,x2,y2,'Nummer',Bogen] */
const UEBUNGEN=[
 {id:'schatzjagd',t:'Schatzjagd',a:'G- und F-Junioren',gr:['Kinder'],m:'15 Min.',s:'8 bis 12 Kinder',f:'20 × 20 m',mat:'12 Bälle, 16 Hütchen, 4 Farben Überzieher',video:'',
  x:'Dribbeln mit Kopf hoch, viele Ballkontakte und viel Spass.',
  auf:['Feld abstecken, in jede Ecke ein «Haus» von 4 × 4 m.','Vier Teams mit 2 bis 3 Kindern, jedes startet in seinem Haus.','Alle Bälle liegen in der Mitte.'],
  abl:['Auf Kommando rennen alle los. Jedes Kind holt einen Ball und dribbelt ihn nach Hause.','Pro Weg nur ein Ball, und nur mit dem Fuss.','Ist die Mitte leer, darf man bei den anderen Teams Bälle holen.','Nach 90 Sekunden ist Schluss. Das Team mit den meisten Bällen gewinnt. 5 bis 6 Runden.'],
  co:['Ball eng am Fuss, viele kleine Berührungen.','Kopf hoch: Wo ist Platz, wo sind die anderen?','Ball im Haus mit der Sohle stoppen.'],
  lei:'Mehr Bälle in die Mitte legen und nicht klauen lassen.',sch:'Nur mit dem schwächeren Fuss dribbeln oder unterwegs eine Drehung machen.',
  bilder:[{w:28,h:20,t:'Zur Mitte rennen, Ball nach Hause dribbeln',feld:[4,.5,19,19],zone:[[4,.5,4,4],[19,.5,4,4],[4,15.5,4,4],[19,15.5,4,4]],
    g:[[5.4,1.9],[7,3.6]],r:[[21.6,1.9],[20,3.6]],b:[[5.4,18.1],[7,16.4]],n:[[21.6,18.1],[20,16.4]],
    baelle:[[12.4,9],[13.5,8.6],[14.6,9],[12.2,10],[13.5,10],[14.8,10],[12.6,11],[13.6,11.3],[14.6,11]],lauf:[[7,3.6,12,8.6,'1'],[20,16.4,15,11.4,'1']],dribbling:[[12,11.6,7.6,16,'2'],[15,8.4,19.5,4,'2']]},
   {w:28,h:20,t:'Mitte leer: Bälle bei den anderen holen',feld:[4,.5,19,19],zone:[[4,.5,4,4],[19,.5,4,4],[4,15.5,4,4],[19,15.5,4,4]],
    g:[[5.4,1.9],[10,2.4]],r:[[21.6,1.9],[21.4,8]],b:[[5.4,18.1],[6,11]],n:[[21.6,18.1],[17,17.4]],
    baelle:[[7,1.4],[5.2,3.7],[19.8,1.5],[20.2,3.5],[5.2,16.4],[7.2,18],[19.8,18.4],[21.8,16.2]],lauf:[[10,2.4,18.8,2.2],[21.4,8,21.2,15.2],[17,17.4,8.4,17.6]],dribbling:[[5.6,4.6,5.9,10.2]]}]},
 {id:'eins-gegen-eins',t:'1 gegen 1 auf zwei Minitore',a:'F- bis D-Junioren',gr:['Kinder','Junioren'],m:'15 Min.',s:'6 bis 8 pro Feld',f:'15 × 12 m',mat:'2 Minitore, 4 Hütchen, 6 Bälle',video:'',
  x:'Mutig ins Dribbling gehen und den Gegner mit einer Finte ausspielen.',
  auf:['Zwei Minitore stehen auf der gleichen Grundlinie, je in einer Ecke.','Angreifer (gelb) gegenüber, Verteidiger (rot) zwischen den Toren mit Ball.','Bei mehr als 8 Kindern ein zweites Feld aufbauen, damit niemand lange wartet.'],
  abl:['Der Verteidiger spielt einen flachen Pass zum Angreifer und läuft sofort heraus.','Der Angreifer nimmt den Ball nach vorne mit und greift eines der zwei Tore an.','Gewinnt der Verteidiger den Ball, dribbelt er über die Linie des Angreifers.','Nach jeder Aktion Rollen tauschen. Nach 6 bis 8 Sekunden ist die Aktion fertig.'],
  co:['Erster Kontakt nach vorne, mit Tempo auf den Verteidiger zu.','Finte etwa 2 m vor dem Gegner, danach sofort Tempo.','Verteidiger: seitlich stehen, kleine Schritte, auf eine Seite lenken.'],
  lei:'Der Verteidiger startet 2 m weiter hinten.',sch:'Tor zählt nur nach einer Finte oder innert 5 Sekunden.',
  bilder:[{w:20,h:14,t:'Pass spielen und herauslaufen',feld:[2.5,1,15,12],tor:[[17.5,3.2,'r',2],[17.5,10.8,'r',2]],g:[[3.4,7,'A'],[1,3.5],[1,10.5]],r:[[16.6,7,'V'],[19,6],[19,8.2]],ball:[15.7,6.2],pass:[[15.6,6.4,3.8,6.6,'1']],lauf:[[16.4,8,10.4,8,'2']]},
   {w:20,h:14,t:'Finte zur einen, Tempo zur anderen Seite',feld:[2.5,1,15,12],tor:[[17.5,3.2,'r',2],[17.5,10.8,'r',2]],g:[[5,7,'A'],[1,3.5],[1,10.5]],r:[[12.4,9.3,'V'],[19,6],[19,8.2]],ball:[6,6.6],dribbling:[[5.8,7,9.4,8.4,'1'],[9.4,8.4,13.4,3.8,'2']],pass:[[13.4,3.8,17.2,3.2,'3']]}]},
 {id:'rondo',t:'Rondo 4 gegen 1',a:'E- und D-Junioren',gr:['Kinder','Junioren'],m:'15 Min.',s:'5 pro Feld',f:'8 × 8 m',mat:'4 Hütchen, 2 Bälle pro Feld',video:'',
  x:'Ballsicherheit und Freilaufen unter Druck.',
  auf:['Quadrat von 8 × 8 m abstecken.','Vier Spieler (gelb) stehen auf den Seitenlinien, ein Verteidiger (rot) in der Mitte.','Mehrere Felder nebeneinander, damit alle spielen.'],
  abl:['Gelb hält den Ball mit höchstens 3 Kontakten.','Die zwei Nachbarn vom Ballführenden rücken auf ihrer Linie näher, damit er immer links und rechts eine Lösung hat.','Erobert Rot den Ball oder geht er raus, wechselt der Spieler, der den Fehler gemacht hat, in die Mitte.','10 Pässe in Folge geben einen Punkt. Ein Pass durch die Mitte zählt doppelt.'],
  co:['Offene Stellung: Hüfte zum Feld, nicht zum Ball.','Vor dem Zuspiel schauen, wo der Verteidiger steht.','Fester, flacher Pass in den Fuss, der vom Gegner weiter weg ist.'],
  lei:'Feld auf 10 × 10 m vergrössern, freie Kontakte.',sch:'Nur 2 Kontakte oder Feld auf 7 × 7 m verkleinern.',
  bilder:[{w:14,h:10,t:'Links und rechts anbieten',feld:[3,1,8,8],g:[[3,5],[8.8,1],[11,5],[8.8,9]],r:[[6.8,5]],ball:[3.8,5.5],lauf:[[8.8,1,5.4,1,'1'],[8.8,9,5.4,9,'1'],[6.8,5,4.5,5]],pass:[[3.3,4.4,5,1.7,'2'],[3.3,5.9,5,8.3,'2']]},
   {w:14,h:10,t:'Lücke sehen: Pass durch die Mitte',feld:[3,1,8,8],g:[[3,5],[7.4,1],[11,5],[7,9]],r:[[5,6.8]],ball:[7.7,8.4],pass:[[7.2,8.8,7.4,1.2]],lauf:[[5,6.8,6.4,7.9]]}]},
 {id:'passform',t:'Passform in die Tiefe',a:'D- bis B-Junioren',gr:['Junioren'],m:'20 Min.',s:'6 bis 8 pro Form',f:'25 × 15 m',mat:'4 Hütchen, 4 Bälle',video:'',
  x:'Saubere Pässe, Klatschenlassen und Nachlaufen im richtigen Moment.',
  auf:['Hütchen A am Start, B 12 m davor, C und D schräg dahinter links und rechts.','Bei A stehen mindestens zwei Spieler mit Ball, an den anderen Hütchen je einer.','Abwechselnd über C und über D spielen.'],
  abl:['A passt flach auf B und läuft nach.','B kommt dem Ball entgegen und lässt auf A klatschen.','A spielt direkt in die Tiefe auf C.','C nimmt den Ball mit und dribbelt aussen herum zurück zum Start. A geht zu B, B geht zu C.'],
  co:['Vor dem Anspiel kurz weg vom Hütchen und dann entgegenkommen.','Klatschball mit der Innenseite, in den Lauf von A.','C steht offen und nimmt den Ball in der Bewegung mit.'],
  lei:'A darf den Ball vor dem Pass in die Tiefe stoppen.',sch:'Alles direkt, oder B dreht sich nach dem Klatschen und läuft zusätzlich in die Tiefe.',
  bilder:[{w:27,h:18,t:'Pass, klatschen, in die Tiefe',huetli:[[2.2,9],[15.4,9],[24.5,2],[24.5,16]],g:[[3.6,9,'A'],[14,9,'B'],[23,3,'C'],[23,15,'D'],[1,12]],ball:[4.7,9.9],pass:[[3.8,9.3,14,9.3,'1'],[13.8,8.6,8.4,5,'2'],[8.4,5,23,3,'3']],lauf:[[3.8,8,8,5.2]]},
   {w:27,h:18,t:'Eine Position weiter',huetli:[[2.2,9],[15.4,9],[24.5,2],[24.5,16]],g:[[8.6,6.2,'A'],[14,9,'B'],[21.6,3,'C'],[23,15,'D'],[3.6,9]],ball:[20.4,2.6],dribbling:[[21.4,2.4,4.2,3,'',-1],[4.2,3,3.4,7.8]],lauf:[[8.8,6.4,13.2,8.6],[14.2,8.6,20.6,4]]}]},
 {id:'pressing',t:'Pressing-Spiel 6 gegen 6',a:'C-Junioren',gr:['Junioren'],m:'20 Min.',s:'12 mit Goalies',f:'45 × 35 m',mat:'2 Tore, Hütchen für die Mittellinie, 6 Bälle',video:'',
  x:'Gemeinsam anlaufen, Passwege zustellen, Ball erobern.',
  auf:['Feld mit zwei Toren und einer Mittellinie, 5 gegen 5 plus zwei Goalies.','Jeder Angriff beginnt flach beim Goalie.','Ersatzbälle liegen in den Toren, damit es sofort weitergeht.'],
  abl:['Rot baut auf. Gelb wartet kompakt, bis der Pass nach aussen kommt.','Dieser Pass ist das Signal: Der vorderste Gelbe läuft im Bogen an und schliesst den Weg zurück in die Mitte.','Die anderen rücken nach und stellen die nächsten Anspielstationen zu.','Tor nach Ballgewinn in der gegnerischen Hälfte und innert 8 Sekunden zählt doppelt. 4 × 4 Minuten.'],
  co:['Alle zusammen oder niemand: Nie alleine anlaufen.','Im Bogen anlaufen, damit der Gegner nur nach aussen kann.','Nach dem Ballgewinn zuerst nach vorne schauen.'],
  lei:'Rot darf höchstens 2 Kontakte im eigenen Drittel haben, so gewinnt Gelb den Ball leichter.',sch:'Feld auf 50 × 40 m vergrössern oder Rot einen neutralen Spieler dazugeben.',
  bilder:[{w:49,h:35,t:'Pass nach aussen: alle rücken nach',feld:[2,1,45,33],linie:[[24.5,1,24.5,34]],tor:[[2,17.5,'l',5],[47,17.5,'r',5]],r:[[4.2,17.5,'T'],[11,7],[11,28],[19.5,11],[19.5,24],[32,17.5]],g:[[17.5,17.5],[27,7],[27,22.5],[34,12],[36,22],[44.8,17.5,'T']],ball:[5.4,15.6],pass:[[4.6,16.6,10.8,7.4]],lauf:[[17.3,17.2,12.8,9.4,'1',-1.6],[27,7,21.8,8.6,'2'],[27,22.5,22,22.6,'2'],[34,12,28.5,12,'3'],[36,22,33.6,19.2,'3']]},
   {w:49,h:35,t:'Ball erobert: schnell zum Abschluss',feld:[2,1,45,33],linie:[[24.5,1,24.5,34]],tor:[[2,17.5,'l',5],[47,17.5,'r',5]],r:[[4.6,17,'T'],[9.6,5.4],[11,28],[18.8,14.4],[19.5,26],[32,17.5]],g:[[13,8.6],[21.5,8],[21.5,20.6],[28,12],[33.5,21.6],[44.8,17.5,'T']],ball:[12.2,10.2],pass:[[13,9,14,18.8,'1'],[14,18.8,2.2,19.2,'3']],lauf:[[21.5,20.6,15,19.2,'2'],[21.5,8,15.4,6]]}]},
 {id:'umschalten',t:'Umschaltspiel 4 gegen 4 plus 3',a:'B-Junioren bis Aktive',gr:['Junioren','Aktive'],m:'20 Min.',s:'11 Spieler',f:'24 × 19 m',mat:'4 Hütchen, 3 Farben Überzieher, 8 Bälle',video:'',
  x:'Ball halten, nach Ballverlust sofort umschalten.',
  auf:['Vier Gelbe stehen aussen, je zwei auf den langen Seiten.','Drei Neutrale (weiss) spielen immer mit dem Team am Ball: einer in der Mitte, zwei an den kurzen Seiten.','Vier Rote verteidigen im Feld.'],
  abl:['Gelb und die Neutralen halten den Ball zu siebt gegen vier.','Erobert Rot den Ball, passt es zuerst zu einem Neutralen und besetzt sofort die Aussenpositionen.','Gelb geht im selben Moment nach innen und will den Ball innert 5 Sekunden zurück.','10 Pässe in Folge geben einen Punkt. 5 × 3 Minuten, dazwischen 1 Minute Pause.'],
  co:['Vor dem Ballkontakt über die Schulter schauen.','Den Neutralen in der Mitte suchen, dann auf die andere Seite.','Die ersten 2 Sekunden nach dem Ballverlust entscheiden.'],
  lei:'Feld auf 28 × 22 m vergrössern.',sch:'Aussen höchstens 2 Kontakte, der Neutrale in der Mitte nur einen.',
  bilder:[{w:32,h:22,t:'Ballbesitz: aussen, Mitte, andere Seite',feld:[4,1.5,24,19],g:[[11,1.5],[21,1.5],[11,20.5],[21,20.5]],n:[[4,11],[28,11],[16,11]],r:[[10.6,7.4],[20.6,7.6],[11.4,14.6],[21.8,14]],ball:[5,9.8],pass:[[4.4,10.4,10.8,1.8,'1'],[11.2,1.8,16,10.8,'2'],[16.2,11.4,20.9,20.2,'3']]},
   {w:32,h:22,t:'Ballgewinn: Rot nach aussen, Gelb nach innen',feld:[4,1.5,24,19],g:[[11,1.5],[21,1.5],[11,20.5],[21,20.5]],n:[[4,11],[28,11],[17.4,9]],r:[[8,6.4],[24,7],[12.6,13.4],[24,15.4]],ball:[11.4,12.6],pass:[[12.2,13.2,4.4,11.2,'1']],lauf:[[8,6.4,7.2,2.2,'2'],[24,7,24.6,2.2,'2'],[24,15.4,24.8,19.9,'2'],[12.6,13.4,15.2,19.6,'2'],[11,1.5,10.6,9.2,'3'],[11,20.5,9.4,14,'3'],[21,1.5,20.8,8,'3'],[21,20.5,18.6,14,'3']]}]},
 {id:'aufbau',t:'Aufbau über den Goalie',a:'B- und A-Junioren',gr:['Junioren','Aktive'],m:'25 Min.',s:'12 mit Goalie',f:'Halbes Feld, 60 × 45 m',mat:'1 Tor, 2 Minitore, 8 Bälle',video:'',
  x:'Flach rausspielen gegen hohes Pressing.',
  auf:['Gelb: Goalie, Viererkette und zwei Sechser.','Rot: fünf Spieler, die hoch pressen.','Zwei Minitore auf der Mittellinie sind das Ziel für Gelb.'],
  abl:['Der Goalie eröffnet. Die Innenverteidiger ziehen breit neben den Strafraum, die Aussenverteidiger stehen hoch.','Rot läuft an. Ist eine Seite zu, geht der Ball über den Goalie zurück auf die andere Seite.','Gelb punktet mit einem Tor in eines der Minitore.','Gewinnt Rot den Ball, darf es sofort auf das grosse Tor abschliessen. 5 × 4 Minuten.'],
  co:['Der Goalie ist der freie Mann: immer anspielbar, nie auf der Torlinie.','Den Gegner anlocken und erst dann passen.','Sechser: nicht hinter dem Gegner verstecken, auf Lücke stehen.'],
  lei:'Rot startet mit vier Spielern.',sch:'Rot bekommt einen sechsten Spieler, oder Gelb muss innert 15 Sekunden über die Mittellinie.',
  bilder:[{w:60,h:46,t:'Breit machen und Gegner anlocken',feld:[1,3,58,40],strafraum:[30,43,'u'],tor:[[12,3,'o',4],[48,3,'o',4],[30,43,'u',7.3]],g:[[30,40,'T'],[23,34],[37,34],[6,24],[54,24],[24,22],[36,24.5]],r:[[30,29.5],[14,27.5],[46,27],[25.6,16.5],[38,18]],ball:[31.8,38],pass:[[30.8,40,43,37,'2']],lauf:[[23,34,16.4,37,'1'],[37,34,43,36.4,'1'],[30,29.5,39,34.2,'3']]},
   {w:60,h:46,t:'Seite zu: über den Goalie verlagern',feld:[1,3,58,40],strafraum:[30,43,'u'],tor:[[12,3,'o',4],[48,3,'o',4],[30,43,'u',7.3]],g:[[30,40,'T'],[16,36],[44,37],[6,24],[54,24],[25,24],[37,27.5]],r:[[41,33],[24,29.5],[49.5,27.5],[32,21],[41.6,22]],ball:[42,38.6],pass:[[44,37.4,30.4,40.4,'1'],[29.6,40,16.2,36.4,'2'],[15.6,35.6,6.2,24.4,'3'],[6.4,23.6,11.6,4,'4']]}]},
 {id:'viererkette',t:'Viererkette verschieben',a:'B-Junioren bis Aktive',gr:['Junioren','Aktive'],m:'20 Min.',s:'8 plus Goalie',f:'Halbes Feld, 60 × 40 m',mat:'1 Tor, 4 Hütchen, 4 Bälle',video:'',
  x:'Als Kette zusammenbleiben: herausrücken, sichern, aufrücken.',
  auf:['Viererkette (gelb) und Goalie vor dem Tor.','Vier Angreifer (rot) in einer Reihe, 15 bis 20 m vor der Kette.','Zuerst ohne Zweikampf, nur mit dem richtigen Verschieben.'],
  abl:['Rot passt den Ball langsam von Seite zu Seite. Die Kette verschiebt mit jedem Pass.','Ball aussen: Der Aussenverteidiger rückt heraus, die anderen sichern schräg dahinter.','Ball zurück: Die ganze Kette rückt gemeinsam 5 m auf.','Nach 5 Minuten auf Kommando freies Spiel, 4 gegen 4 auf das Tor.'],
  co:['Abstand in der Kette höchstens 10 bis 12 m.','Verschieben, solange der Ball rollt, nicht erst wenn er ankommt.','Einer führt mit klaren Worten: «Raus!», «Schieben!», «Stopp!»'],
  lei:'Rot stoppt den Ball nach jedem Pass.',sch:'Rot darf jederzeit einen Pass in die Tiefe spielen.',
  bilder:[{w:60,h:44,t:'Ball aussen: herausrücken und sichern',feld:[1,1,58,40],strafraum:[30,41,'u'],tor:[[30,41,'u',7.3]],g:[[14,27],[24.6,28.5],[35.4,28.5],[46,27],[30,38,'T']],r:[[6,10],[22,8],[38,8],[54,10]],ball:[39.8,9.6],pass:[[38.4,8.2,53.8,10]],lauf:[[46,27,52,15.4,'1'],[35.4,28.5,43,22,'2'],[24.6,28.5,33,24,'2'],[14,27,22.6,24,'2']]},
   {w:60,h:44,t:'Ball zurück: gemeinsam aufrücken',feld:[1,1,58,40],strafraum:[30,41,'u'],tor:[[30,41,'u',7.3]],g:[[23,25],[33,25],[43,23.6],[51.4,17],[31,38,'T']],r:[[6,10],[22,8],[38,5],[54,10]],ball:[52.6,8.4],pass:[[53.6,9.6,38.4,5]],lauf:[[23,25,18,17.6],[33,25,27.6,17.6],[43,23.6,37,17.6],[51.4,17,45.8,17.8]]}]},
 {id:'flanke',t:'Abschluss nach Flanke',a:'A-Junioren und Aktive',gr:['Junioren','Aktive'],m:'20 Min.',s:'8 bis 12 plus Goalie',f:'Angriffsdrittel, 60 × 40 m',mat:'1 Tor, 4 Hütchen, 10 Bälle',video:'',
  x:'Laufwege im Strafraum: erster Pfosten, zweiter Pfosten, Rückraum.',
  auf:['Ein Zentrumsspieler mit den Bällen, ein Flügel auf der Seite, drei Spieler für den Strafraum.','Goalie im Tor.','Nach der Hälfte der Zeit die Seite wechseln.'],
  abl:['Der Zentrumsspieler spielt den Flügel in den Lauf an.','Der Flügel dribbelt bis fast zur Grundlinie und schaut hoch.','Drei Läufe in den Strafraum: erster Pfosten, zweiter Pfosten, Rückraum.','Flanke und Abschluss mit höchstens 2 Kontakten. Danach rotieren alle eine Position weiter.'],
  co:['Nicht zu früh starten: Tempo erst, wenn der Flügel den Kopf hebt.','Kurz vom Tor weg, dann scharf in die Lücke.','Rückraum etwa beim Penaltypunkt freihalten, dort landen viele Abpraller.'],
  lei:'Ohne Gegner und mit flachen Hereingaben.',sch:'Zwei Verteidiger im Strafraum dazunehmen.',
  bilder:[{w:60,h:43,t:'Flügel in den Lauf anspielen',feld:[1,3,58,39],strafraum:[30,3,'o'],tor:[[30,3,'o',7.3]],g:[[33,38,'Z'],[53,29,'F'],[20,30],[29,29],[39,28]],b:[[30,5.4,'T']],ball:[34.8,36.2],pass:[[33.6,37.6,55,22,'1',1]],lauf:[[53,29,55,23.4]],dribbling:[[55,22,54.4,8.6,'2']]},
   {w:60,h:43,t:'Drei Läufe und die Flanke',feld:[1,3,58,39],strafraum:[30,3,'o'],tor:[[30,3,'o',7.3]],g:[[33,38,'Z'],[54,8,'F'],[20,28],[29,28],[39,27]],b:[[30,5.4,'T']],ball:[52,8.6],pass:[[53,8,35.6,9,'2',2]],lauf:[[39,27,35.2,10.2,'1'],[20,28,24,10,'1'],[29,28,30,16,'1']]}]}
];
let skizzeNr=0;
function skizze(b){
 const s=600/b.w,H=b.h*s,W=600,R=16,id='sk'+(++skizzeNr),z=n=>+n.toFixed(1),X=v=>z(v*s);
 const rect=(r,a)=>`<rect x="${X(r[0])}" y="${X(r[1])}" width="${X(r[2])}" height="${X(r[3])}" ${a}/>`;
 let o='',zahlen='';
 for(let i=0;i<8;i+=2) o+=`<rect x="${i*75}" width="75" height="${z(H)}" fill="#33902c"/>`;
 (b.zone||[]).forEach(r=>o+=rect(r,'fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"'));
 if(b.feld) o+=rect(b.feld,'fill="none" stroke="#fff" stroke-width="3"');
 (b.linie||[]).forEach(l=>o+=`<line x1="${X(l[0])}" y1="${X(l[1])}" x2="${X(l[2])}" y2="${X(l[3])}" stroke="#fff" stroke-width="2.5" stroke-dasharray="9 7"/>`);
 if(b.strafraum){const [x,y,d]=b.strafraum,k=d=='u'?-1:1; // Strafraum und Torraum in echten Massen
  for(const [bb,t] of [[40.3,16.5],[18.3,5.5]]) o+=rect([x-bb/2,k<0?y-t:y,bb,t],'fill="none" stroke="#fff" stroke-width="2.5"');
  o+=`<circle cx="${X(x)}" cy="${X(y+k*11)}" r="3" fill="#fff"/>`;}
 (b.tor||[]).forEach(([x,y,d,w])=>{const t=13/s,r={o:[x-w/2,y-t,w,t],u:[x-w/2,y,w,t],l:[x-t,y-w/2,t,w],r:[x,y-w/2,t,w]}[d];o+=rect(r,'fill="#0A1138" fill-opacity=".35" stroke="#fff" stroke-width="4"');});
 (b.huetli||[]).forEach(([x,y])=>o+=`<path d="M${X(x)} ${z(y*s-11)}l9 17h-18z" fill="#E2231A" stroke="#fff" stroke-width="1.5"/>`);
 const pfeil=(a,art)=>{ // Pfeile beginnen und enden am Rand der Punkte
  let [x1,y1,x2,y2,nr,bg=0]=a;x1*=s;y1*=s;x2*=s;y2*=s;
  const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,ab=art=='pass'?[8,15]:[17,4],ax=x1+ux*ab[0],ay=y1+uy*ab[0],ex=x2-ux*ab[1],ey=y2-uy*ab[1],l=Math.hypot(ex-ax,ey-ay);
  const mx=(ax+ex)/2+uy*bg*s*2,my=(ay+ey)/2-ux*bg*s*2; let d;
  if(art=='dribbling'){const n=Math.max(2,Math.round(l/26)),g=l-10;d=`M${z(ax)} ${z(ay)}`;for(let i=0;i<n;i++){const v=i%2?-1:1,m=(i+.5)*g/n,e=(i+1)*g/n;d+=`Q${z(ax+ux*m-uy*9*v)} ${z(ay+uy*m+ux*9*v)} ${z(ax+ux*e)} ${z(ay+uy*e)}`;}d+=`L${z(ex)} ${z(ey)}`;}
  else d=`M${z(ax)} ${z(ay)}Q${z(mx)} ${z(my)} ${z(ex)} ${z(ey)}`;
  o+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="3.5" ${art=='lauf'?'stroke-dasharray="9 7"':''} marker-end="url(#${id})"/>`;
  if(nr){const cx=art=='dribbling'?(ax+ex)/2:(ax+2*mx+ex)/4,cy=art=='dribbling'?(ay+ey)/2:(ay+2*my+ey)/4;zahlen+=`<circle cx="${z(cx)}" cy="${z(cy)}" r="10" fill="#fff" stroke="#0A1138" stroke-width="1.5"/><text x="${z(cx)}" y="${z(cy+4.6)}" font-size="13" fill="#0A1138">${nr}</text>`;}
 };
 for(const k of ['lauf','dribbling','pass']) (b[k]||[]).forEach(a=>pfeil(a,k));
 const F={g:['#FFE11F','#0A1138'],r:['#E2231A','#fff'],n:['#fff','#0A1138'],b:['#0A1138','#fff']};
 for(const k in F) (b[k]||[]).forEach(([x,y,t])=>o+=`<circle cx="${X(x)}" cy="${X(y)}" r="${R}" fill="${F[k][0]}" stroke="${k=='b'?'#fff':'#0A1138'}" stroke-width="2"/>${t?`<text x="${X(x)}" y="${z(y*s+5.5)}" font-size="16" fill="${F[k][1]}">${t}</text>`:''}`);
 [...(b.baelle||[]),...(b.ball?[b.ball]:[])].forEach(([x,y])=>o+=`<circle cx="${X(x)}" cy="${X(y)}" r="7" fill="#fff" stroke="#0A1138" stroke-width="2.5"/><circle cx="${X(x)}" cy="${X(y)}" r="2.4" fill="#0A1138"/>`);
 return `<svg class="skizze" viewBox="0 0 ${W} ${z(H)}" role="img" aria-label="${b.t}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs><rect width="600" height="${z(H)}" fill="#2C8526"/><g text-anchor="middle" font-weight="800">${o}${zahlen}</g></svg>`;
}
const LEGENDE=`<svg class="legende" viewBox="0 0 560 30" role="img" aria-label="Legende: durchgezogen Pass, gestrichelt Laufweg, gewellt Dribbling"><rect width="560" height="30" rx="5" fill="#1B5C1A"/><g fill="none" stroke="#fff" stroke-width="3"><path d="M16 15h44"/><path d="M190 15h44" stroke-dasharray="8 6"/><path d="M382 15q6-10 11 0t11 0 11 0 11 0"/></g><g fill="#fff"><path d="M58 9l11 6-11 6zM232 9l11 6-11 6zM425 9l11 6-11 6z"/><g font-size="15" font-weight="700"><text x="80" y="20">Pass, Schuss</text><text x="254" y="20">Lauf ohne Ball</text><text x="447" y="20">Dribbling</text></g></g></svg>`;

/* Taktiken und Board. Feld: 100 lang (x), 64 breit (y). Unser Team spielt nach rechts, y gross = rechte Seite.
   e   = Startelf [Nummer, Name, x, y]     geg = Gegner [x, y]     ball = wer den Ball hat ('w3' = wir Nr. 3 der Liste, 'g2' = Gegner)
   a   = Kernidee in einem Satz     s = Schritt, der sie am besten zeigt (0 = erster), damit startet das Board
   z   = Schritte: t Text, w/g neue Positionen, b Ballweg, ab Ball startet neu bei, f Fläche, r Ring, m Manndeckung, l Abseitslinie */
const BLOCK442=[[96,32],[82,14],[85,26],[85,38],[82,50],[62,10],[62,25],[62,39],[62,54],[44,26],[44,38]];
const TAKTIKEN=[
 {id:'hohe-linie',s:2,a:'Die Abwehr rückt bis zur Mittellinie',t:'Die hohe Linie',c:'FC Barcelona',j:'2026/27',k:'Modern',farbe:['#9b1040','#fff'],
  i:'Trainer: Hansi Flick. Aufstellung als Beispiel mit Spielern aus dem Kader 2026/27.',
  e:[[1,'J. Garcia',18,32],[23,'Koundé',48,50],[5,'Cubarsí',44,38],[24,'E. García',44,26],[3,'Balde',48,13],[16,'Rodri',56,39],[8,'Pedri',56,23],[10,'Yamal',66,53],[20,'Olmo',67,33],[17,'Gordon',66,11],[11,'Raphinha',76,32]],
  geg:[[95,32],[80,12],[84,24],[84,40],[80,52],[71,25],[71,43],[53,7],[53,57],[47,31],[60,31]],ball:'g2',
  z:[{t:'Barças Viererkette steht fast an der Mittellinie. So wird das Feld für den Gegner winzig.',l:44},
     {t:'Vorne wird der Ballführende sofort gestört. Er hat kaum Zeit für einen genauen Pass.',w:{10:[80,28],8:[74,29],6:[64,24]},b:['g5'],l:44},
     {t:'Kurz vor dem langen Pass rückt die ganze Kette gemeinsam hoch.',w:{1:[52,50],2:[49,38],3:[49,26],4:[52,13]},g:{9:[44,31]},l:49},
     {t:'Der Pass kommt, aber der Stürmer steht hinter der Kette: Abseits.',g:{9:[34,31]},b:['g9'],l:49},
     {t:'Das Risiko: Startet einer aus der zweiten Reihe im richtigen Moment, ist der Weg frei. Dann muss der Goalie raus.',ab:'g5',w:{0:[24,34]},g:{9:[52,33],10:[34,37]},b:['g10']}]},
 {id:'zentrum',s:2,a:'Vier Spieler bilden ein Quadrat',t:'Das Quadrat im Zentrum',c:'Manchester City',j:'2022/23',k:'Modern',farbe:['#7db9e6','#0a1138'],
  i:'Trainer: Pep Guardiola. City gewann 2023 mit diesem System das Triple.',
  e:[[31,'Ederson',6,32],[25,'Akanji',27,52],[5,'Stones',20,39],[3,'Dias',20,25],[6,'Aké',27,12],[16,'Rodri',36,32],[17,'De Bruyne',54,42],[8,'Gündogan',54,22],[20,'B. Silva',68,57],[9,'Haaland',75,32],[10,'Grealish',68,7]],
  geg:[[96,32],[82,8],[85,20],[86,32],[85,44],[82,56],[66,19],[64,32],[66,45],[45,25],[45,39]],ball:'w3',
  z:[{t:'Auf dem Papier eine Viererkette. Rodri steht allein vor der Abwehr.'},
     {t:'Stones verlässt die Abwehr und stellt sich neben Rodri. Dahinter bleibt eine Dreierkette.',w:{2:[37,41],5:[37,23],3:[20,32],1:[23,49],4:[23,15]},r:[2]},
     {t:'De Bruyne und Gündogan stehen davor. Zusammen ergibt das ein Quadrat im Zentrum.',w:{6:[57,41],7:[57,23]},f:[2,5,7,6]},
     {t:'Vier gegen drei: Einer ist immer frei. City spielt sich durch die Mitte.',b:['w5','w2','w6'],f:[2,5,7,6]},
     {t:'Die Flügel ziehen die Abwehr auseinander. In die Lücke startet Haaland.',w:{9:[88,38],6:[62,41]},g:{1:[80,7],5:[80,57],4:[84,49]},b:['w9']}]},
 {id:'inverse-verteidiger',s:1,a:'Der Aussenverteidiger geht in die Mitte',t:'Inverse Aussenverteidiger',c:'FC Arsenal',j:'2022/23',k:'Modern',farbe:['#d3121b','#fff'],
  i:'Trainer: Mikel Arteta. Zinchenko kam 2022 von Manchester City.',
  e:[[1,'Ramsdale',6,32],[4,'White',28,52],[12,'Saliba',18,40],[6,'Gabriel',18,24],[35,'Zinchenko',28,12],[5,'Partey',36,32],[8,'Ødegaard',54,43],[34,'Xhaka',54,20],[7,'Saka',69,57],[9,'Jesus',75,32],[11,'Martinelli',69,6]],
  geg:BLOCK442,ball:'w3',
  z:[{t:'Normalerweise steht der Aussenverteidiger an der Seitenlinie. Hier ist es Zinchenko, links.',r:[4]},
     {t:'Sobald Arsenal den Ball hat, zieht er nach innen neben Partey.',w:{4:[36,25],5:[36,39],1:[22,49],2:[18,36],3:[20,19]},r:[4]},
     {t:'Geht sein Gegenspieler mit nach innen, ist Martinelli aussen frei.',g:{5:[48,22]},b:['w4','w3','w10'],r:[10]},
     {t:'Geht keiner mit, hat Arsenal im Mittelfeld einen Mann mehr.',ab:'w3',g:{5:[62,10]},b:['w4','w6'],f:[4,5,6,7]},
     {t:'Und bei Ballverlust steht er schon richtig: mitten im Weg des Konters.',w:{4:[53,28],5:[50,40]},g:{6:[60,27]},b:['g6'],r:[4]}]},
 {id:'dreierabwehr',s:2,a:'Beide Aussen stürmen mit nach vorne',t:'Die Dreierabwehr',c:'Bayer Leverkusen',j:'2023/24',k:'Modern',farbe:['#141414','#ff5a4d','#fff'],
  i:'Trainer: Xabi Alonso. Leverkusen wurde ohne Niederlage Deutscher Meister.',
  e:[[1,'Hradecky',5,32],[6,'Kossounou',18,48],[4,'Tah',15,32],[12,'Tapsoba',18,16],[30,'Frimpong',44,57],[25,'Palacios',35,40],[34,'Xhaka',35,24],[20,'Grimaldo',44,7],[7,'Hofmann',57,46],[10,'Wirtz',57,18],[22,'Boniface',74,32]],
  geg:BLOCK442,ball:'w2',
  z:[{t:'Drei Innenverteidiger statt zwei. Gegen zwei Stürmer ist hinten immer einer frei.',f:[1,2,3]},
     {t:'Tapsoba hat Zeit und findet Xhaka zwischen den Linien.',b:['w3','w6']},
     {t:'Frimpong und Grimaldo schieben ganz nach vorne. Aus dem 3-4-3 wird ein 3-2-5.',w:{4:[76,57],7:[74,7],8:[74,45],9:[72,20],10:[79,32]},r:[4,7]},
     {t:'Fünf Angreifer gegen vier Verteidiger. Die Abwehr muss zu Grimaldo rüberschieben.',b:['w9','w7'],g:{1:[82,9],2:[86,20],3:[86,30],4:[84,40]}},
     {t:'Seitenwechsel: Auf der anderen Seite steht Frimpong völlig frei.',w:{4:[88,53]},b:['w4'],r:[4]},
     {t:'Ohne Ball fallen beide zurück. Aus der Dreierkette wird eine Fünferkette.',ab:'g6',w:{4:[20,56],7:[20,8],1:[16,44],3:[16,20],5:[32,39],6:[32,25],8:[42,47],9:[42,17],10:[52,32]},g:{1:[66,12],2:[70,25],3:[70,39],4:[66,52],5:[40,8],6:[47,24],7:[47,40],8:[40,56],9:[25,26],10:[25,38]},f:[4,1,2,3,7]}]},
 {id:'gegenpressing',s:1,a:'Drei Spieler jagen sofort den Ball',t:'Gegenpressing',c:'FC Liverpool',j:'2018/19',k:'Modern',farbe:['#c8102e','#fff'],
  i:'Trainer: Jürgen Klopp. Liverpool gewann 2019 die Champions League.',
  e:[[13,'Alisson',12,32],[66,'Alexander-A.',52,55],[32,'Matip',36,41],[4,'Van Dijk',36,23],[26,'Robertson',52,9],[3,'Fabinho',47,32],[14,'Henderson',60,45],[5,'Wijnaldum',60,20],[11,'Salah',76,50],[9,'Firmino',75,33],[10,'Mané',77,16]],
  geg:[[96,32],[84,11],[86,25],[86,39],[84,53],[69,10],[68,27],[68,39],[69,54],[50,25],[50,39]],ball:'w10',
  z:[{t:'Liverpool greift an und verliert den Ball.',b:['g2']},
     {t:'Statt zurückzulaufen, jagen die drei nächsten Spieler sofort den Ball.',w:{10:[83,19],9:[80.5,28],7:[75,20]},r:[10,9,7]},
     {t:'Alle Passwege sind zu, der Rest rückt nach.',w:{8:[81,41],6:[72,36],5:[60,30],3:[46,23],2:[46,41],4:[65,8],1:[65,56]}},
     {t:'Ballgewinn nach wenigen Sekunden. Der Gegner wollte gerade aufrücken und ist unsortiert.',w:{9:[83,29]},g:{1:[77,8],4:[77,57],3:[85,36]},b:['w9']},
     {t:'Ein Pass, ein Abschluss. Für Klopp war das Gegenpressing der beste Spielmacher der Welt.',w:{8:[89,43]},b:['w8',[101,33]]}]},
 {id:'falsche-neun',s:2,a:'Der Stürmer lässt sich tief fallen',t:'Die falsche Neun',c:'FC Barcelona',j:'2009',k:'Klassiker',farbe:['#9b1040','#fff'],
  i:'Real Madrid gegen Barcelona 2:6, 2. Mai 2009. Trainer: Pep Guardiola.',
  e:[[1,'Valdés',6,32],[20,'Alves',38,55],[3,'Piqué',22,40],[5,'Puyol',22,24],[22,'Abidal',28,9],[24,'Touré',38,32],[6,'Xavi',50,42],[8,'Iniesta',50,20],[10,'Messi',70,56],[9,"Eto'o",77,32],[14,'Henry',70,8]],
  geg:BLOCK442,ball:'w6',
  z:[{t:'Barça im Bernabéu. Messi beginnt wie gewohnt auf dem rechten Flügel.',r:[8]},
     {t:"Dann der Trick: Messi geht ins Sturmzentrum, Eto'o auf den Flügel.",w:{8:[76,31],9:[71,56]},r:[8]},
     {t:'Messi lässt sich fallen. Im Zentrum steht es plötzlich vier gegen zwei.',w:{8:[55,31]},b:['w8'],f:[5,6,8,7]},
     {t:'Die Innenverteidiger haben ein Problem: Gehen sie mit, ist hinter ihnen alles offen.',g:{3:[64,32]},r:[8]},
     {t:"Genau in diese Lücke starten Henry und Eto'o. Messi spielt den Pass.",w:{10:[90,20],9:[86,46]},b:['w10']},
     {t:'Barça gewinnt 6:2. Die falsche Neun verändert danach den ganzen Fussball.',b:[[101,31]]}]},
 {id:'konter',s:3,a:'In Sekunden von hinten nach vorne',t:'Der perfekte Konter',c:'Real Madrid',j:'2011/12',k:'Klassiker',farbe:['#ffffff','#0a1138'],gegner:'#0a1138',
  i:'Trainer: José Mourinho. Seit Juni 2026 ist er wieder Trainer von Real Madrid.',
  e:[[1,'Casillas',4,32],[17,'Arbeloa',16,50],[3,'Pepe',13,38],[4,'Ramos',13,26],[12,'Marcelo',16,14],[6,'Khedira',26,39],[14,'Alonso',26,25],[22,'Di María',32,53],[10,'Özil',36,32],[7,'Ronaldo',38,10],[9,'Benzema',47,35]],
  geg:[[90,32],[60,8],[70,24],[70,40],[58,56],[55,30],[40,20],[39,44],[23,57],[20,32],[25,7]],ball:'g7',
  z:[{t:'Real steht tief und lockt den Gegner nach vorne.'},
     {t:'Khedira erobert den Ball. Jetzt zählt jede Sekunde.',w:{5:[34,42]},b:['w5'],r:[5]},
     {t:'Kurz zu Xabi Alonso, dann sofort steil zu Özil. Vorne starten alle.',w:{8:[50,36],9:[56,12],7:[54,53],10:[62,34]},b:['w6','w8']},
     {t:'Özil treibt den Ball. Ronaldo, Benzema und Di María sprinten mit.',w:{8:[68,34],9:[79,14],10:[80,43],7:[75,55]},g:{1:[70,10],2:[82,25],3:[82,37],4:[70,54],5:[66,29]},f:[8,9,10,7]},
     {t:'Pass in den Lauf, Ronaldo schliesst ab. Real wurde 2012 mit 121 Toren und 100 Punkten Meister.',w:{9:[89,21]},b:['w9',[101,30]]}]},
 {id:'raumdeckung',s:1,a:'Das ganze Team bleibt eng zusammen',t:'Pressing und Raumdeckung',c:'AC Milan',j:'1989',k:'Klassiker',farbe:['#141414','#ff5a4d','#fff'],
  i:'Trainer: Arrigo Sacchi. Milan gewann 1989 und 1990 den Europapokal der Landesmeister.',
  e:[[1,'G. Galli',16,32],[2,'Tassotti',39,49],[5,'Costacurta',37,38],[6,'Baresi',37,26],[3,'Maldini',39,15],[4,'Colombo',51,49],[8,'Rijkaard',49,38],[11,'Ancelotti',49,26],[7,'Donadoni',51,14],[10,'Gullit',62,38],[9,'Van Basten',62,26]],
  geg:[[95,32],[79,10],[82,25],[82,39],[79,54],[68,32],[57,20],[57,44],[45,57],[43,32],[45,7]],ball:'g2',
  z:[{t:'Früher lief jeder seinem Gegenspieler nach. Milan verteidigt stattdessen den Raum.'},
     {t:'Zwischen Abwehr und Angriff liegen nur rund 25 Meter. Dazwischen ist kein Platz.',f:[1,2,3,4,10,9]},
     {t:'Der Ball geht nach aussen, die ganze Mannschaft schiebt gemeinsam mit.',w:{1:[41,57],2:[38,46],3:[38,34],4:[40,23],5:[57,57],6:[52,47],7:[52,35],8:[53,22],9:[71,50],10:[69,37]},g:{8:[47,63]},b:['g3','g4'],f:[1,2,3,4,8,10,9,5]},
     {t:'Unter Druck bleibt nur der lange Ball. Baresi gibt das Kommando, die Kette rückt hoch: Abseits.',w:{1:[47,56],2:[46,46],3:[46,34],4:[47,23]},g:{9:[35,38]},b:['g9'],l:46,r:[3]}]},
 {id:'totaler-fussball',s:3,a:'Die Spieler tauschen ständig die Plätze',t:'Totaler Fussball',c:'Niederlande',j:'1974',k:'Klassiker',farbe:['#ff6a00','#0a1138'],
  i:'Trainer: Rinus Michels. Holland erreichte 1974 den WM-Final und verlor gegen Deutschland.',
  e:[[8,'Jongbloed',8,32],[20,'Suurbier',30,53],[17,'Rijsbergen',22,40],[2,'Haan',22,25],[12,'Krol',30,10],[6,'Jansen',42,45],[3,'V. Hanegem',42,19],[13,'Neeskens',50,33],[16,'Rep',70,56],[14,'Cruyff',75,32],[15,'Rensenbrink',70,8]],
  geg:BLOCK442,ball:'w3',
  z:[{t:'Holland im 4-3-3. Die Positionen sind aber nur ein Startpunkt.'},
     {t:'Cruyff lässt sich fallen und holt sich den Ball im Mittelfeld.',w:{9:[52,22]},b:['w9'],r:[9]},
     {t:'Dafür stösst Neeskens in die Spitze.',w:{7:[77,33]},r:[7]},
     {t:'Krol stürmt links nach vorne, Van Hanegem übernimmt seinen Platz.',w:{4:[68,7],6:[30,11],10:[78,20]},b:['w4'],r:[4,6]},
     {t:'Jeder Platz bleibt besetzt, nur die Namen wechseln. Der Gegner weiss nicht mehr, wen er decken soll.',w:{5:[50,42],7:[88,32]},b:['w7']}]},
 {id:'catenaccio',s:1,a:'Ein freier Mann hinter der Abwehr',t:'Catenaccio mit Libero',c:'Inter Mailand',j:'1965',k:'Klassiker',farbe:['#0a4fa3','#fff'],
  i:'Trainer: Helenio Herrera. Inter gewann 1964 und 1965 den Europapokal der Landesmeister.',
  e:[[1,'Sarti',4,32],[2,'Burgnich',19,50],[5,'Guarneri',19,35],[3,'Facchetti',19,15],[6,'Picchi',11,31],[4,'Bedin',30,41],[10,'Suárez',30,24],[7,'Jair',40,55],[8,'Mazzola',47,37],[11,'Corso',40,11],[9,'Peiró',54,27]],
  geg:[[95,32],[64,11],[74,25],[74,39],[64,54],[47,19],[41,45],[25,54],[25,37],[25,11],[37,32]],ball:'g6',
  z:[{t:'Jeder Verteidiger bekommt einen festen Gegenspieler: Manndeckung.',m:[[1,7],[2,8],[3,9]]},
     {t:'Hinter ihnen steht Picchi ohne Gegenspieler. Er ist der Libero, der freie Mann.',r:[4],m:[[1,7],[2,8],[3,9]]},
     {t:'Kommt doch ein Stürmer durch, räumt Picchi auf.',g:{8:[15,39]},w:{4:[10,38],2:[20,41]},b:['g8','w4'],r:[4]},
     {t:'Dann geht es schnell. Suárez schlägt den langen Ball auf Jair.',w:{7:[70,57],8:[63,37],10:[68,25]},b:['w6','w7']},
     {t:'Verteidiger Facchetti stürmt mit nach vorne. In den Sechzigern war das eine Sensation.',w:{3:[82,13],7:[80,53],8:[82,36]},b:['w3'],r:[3]}]}
];

/* Aufstellungen fürs eigene Board: [Position, Tiefe 0-1, Seite -1 bis 1] */
const FORMATIONEN={
 '4-3-3':[['TW'],['RV',.2,1],['IV',0,.36],['IV',0,-.36],['LV',.2,-1],['ZDM',.36,0],['ZM',.58,.46],['ZM',.58,-.46],['RF',.9,.95],['ST',1,0],['LF',.9,-.95]],
 '4-2-3-1':[['TW'],['RV',.2,1],['IV',0,.36],['IV',0,-.36],['LV',.2,-1],['ZDM',.36,.32],['ZDM',.36,-.32],['RM',.76,.95],['ZOM',.72,0],['LM',.76,-.95],['ST',1,0]],
 '4-4-2':[['TW'],['RV',.2,1],['IV',0,.36],['IV',0,-.36],['LV',.2,-1],['RM',.6,1],['ZM',.46,.32],['ZM',.46,-.32],['LM',.6,-1],['ST',1,.28],['ST',.95,-.28]],
 '4-3-1-2':[['TW'],['RV',.25,1],['IV',0,.36],['IV',0,-.36],['LV',.25,-1],['ZDM',.34,0],['ZM',.52,.55],['ZM',.52,-.55],['ZOM',.74,0],['ST',1,.34],['ST',1,-.34]],
 '3-4-3':[['TW'],['IV',0,.58],['IV',-.04,0],['IV',0,-.58],['RAV',.5,1],['ZM',.4,.28],['ZM',.4,-.28],['LAV',.5,-1],['RF',.88,.6],['ST',1,0],['LF',.88,-.6]],
 '3-5-2':[['TW'],['IV',0,.58],['IV',-.04,0],['IV',0,-.58],['RAV',.52,1],['ZDM',.34,0],['ZM',.56,.42],['ZM',.56,-.42],['LAV',.52,-1],['ST',1,.28],['ST',1,-.28]],
 '5-3-2':[['TW'],['RAV',.12,1],['IV',0,.5],['IV',-.04,0],['IV',0,-.5],['LAV',.12,-1],['ZDM',.4,0],['ZM',.54,.5],['ZM',.54,-.5],['ST',1,.28],['ST',1,-.28]]
};
const STILE={
 Ausgewogen:{linie:50,breite:60,laenge:50,av:'klassisch',st:'ziel',sechs:'halten'},
 Ballbesitz:{linie:75,breite:90,laenge:45,av:'invers',st:'falsch',sechs:'halten'},
 Gegenpressing:{linie:88,breite:55,laenge:25,av:'offensiv',st:'ziel',sechs:'halten'},
 Konter:{linie:18,breite:65,laenge:85,av:'klassisch',st:'ziel',sechs:'halten'},
 Mauer:{linie:0,breite:30,laenge:5,av:'klassisch',st:'ziel',sechs:'fallen'}
};
function aufstellung(formation,o,mitBall){
 const L=o.linie/100,W=o.breite/100,K=o.laenge/100;
 const x0=mitBall?20+L*26:12+L*28, lang=Math.min(mitBall?36+K*22:20+K*20,(mitBall?90:80)-x0), halb=mitBall?19+W*10:13+W*10;
 const kette=FORMATIONEN[formation].filter(p=>p[0]=='IV').length;
 const l=FORMATIONEN[formation].map(([n,d=0,s=0],i,alle)=>{
  if(n=='TW') return [mitBall?5+L*13:3+L*9,32];
  if(mitBall){
   if(/^[RL]A?V$/.test(n)){ if(o.av=='invers'){d=.34;s=Math.sign(s)*(kette==3?.62:.44);} else if(o.av=='offensiv'){d=.84;s=Math.sign(s);} }
   if(o.av=='offensiv'&&/^[RL][FM]$/.test(n)) s*=.55; // Flügel machen aussen Platz
   if(n=='ST'&&o.st=='falsch'&&i==alle.findIndex(p=>p[0]=='ST')) d=.66;
   if(o.sechs=='fallen'){ if(i==alle.findIndex(p=>p[0]=='ZDM'||p[0]=='ZM')){d=-.03;s=kette==3?.3:0;} else if(n=='IV') s*=kette==3?1.25:1.9; }
  } else if(/^[RL]A?V$/.test(n)) d=0;
  return [x0+d*lang,32+s*halb];
 });
 // Spieler, die sich zu nahe kommen, machen einander Platz
 for(let k=0;k<30;k++) l.forEach((a,i)=>l.slice(i+1).forEach(b=>{ const dx=a[0]-b[0],dy=a[1]-b[1],w=Math.hypot(dx,dy); if(w<5.6){const m=(5.7-w)/2,x=w?dx/w:1,y=w?dy/w:0; a[0]+=x*m;a[1]+=y*m;b[0]-=x*m;b[1]-=y*m;} }));
 return l.map(p=>[Math.min(98,Math.max(2,p[0])),Math.min(62,Math.max(2,p[1]))]);
}

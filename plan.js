// Calcul des journées. Aucune case n'est cochée ici : tout part du fichier .xls.
const PLAN=(()=>{
// Les deux pages du fichier n'ont pas la même échelle de km. Repères communs [page Arrêts, page Route 66].
let REP=[[0,0],[1845,1845],[1860,1868],[1897,1906],[1930,1937],[2022,2033],[2086,2090],[2164,2166],[2220,2232],[2247,2243],[2294,2289],[2344,2342],[2379,2384],[2387,2391],[2445,2465],[2508,2526],[2680,2671],[2701,2694],[2717,2705],[2728,2716],[2739,2743],[2777,2797],[2832,2862],[2856,2881],[2872,2901],[2975,3015],[3025,3069],[3050,3107],[3069,3130],[3156,3222],[3187,3245],[3225,3283],[3314,3360],[3396,3436],[3453,3491],[3478,3502],[3540,3559],[3576,3589],[3640,3650],[3735,3744],[3843,3865],[3918,3920],[4003,4002],[4039,4041],[4144,4125],[4178,4164],[4253,4224],[4293,4262],[4321,4281],[4348,4316],[4378,4347],[4440,4400],[4491,4446],[4556,4515],[4630,4614],[4669,4653],[4700,4698],[4777,4752],[4910,4874],[4958,4951],[5003,4982],[5035,5020],[5056,5035],[5118,5096],[5240,5234],[5300,5294]];
const uni=k=>{for(let i=1;i<REP.length;i++){const[a,b]=REP[i-1],[c,d]=REP[i];if(k<=c)return Math.round(b+(k-a)*(d-b)/(c-a))}return k};
// Même lieu dans les deux pages : on garde la ligne R.
let DOUBLE={A2:'R1',A3:'R6',A4:'R13',A5:'R17',A6:'R27',A7:'R34',A8:'R43',A9:'R49',A10:'R58',A11:'R63',A12:'R65',A13:'R70',A14:'R75',A15:'R86',A16:'R91',A17:'R94',A18:'R108',A19:'R124',A21:'R133',A22:'R136',A23:'R141',A24:'R146',A25:'R149',A26:'R150',A27:'R153',A28:'R154',A29:'R157',A30:'R162',A31:'R168',A32:'R173',A33:'R176',A34:'R181',A35:'R183',A36:'R184',A37:'R185',A38:'R192',A39:'R195',A40:'R200',A41:'R201',A42:'R205',A43:'R211',A45:'R221',A46:'R225',A47:'R235',N2:'R50',N5:'R180'};
// Durées par défaut (minutes) : estimations, modifiables dans la page.
const TYPE={Attraction:75,'Musée':60,Vestige:25,'Géant':15,Station:20,Restaurant:45,Motel:15,Pont:20,'TRONÇON':0};
let MIN={A1:75,A2:120,R1:120,A5:60,A7:60,A9:45,R49:45,A10:105,R58:105,A19:30,A20:75,A21:75,A22:75,A25:75,R149:75,A26:30,R150:30,A29:30,A30:30,R162:30,A31:90,A32:120,R173:120,A36:30,A37:90,A38:60,A41:75,A42:90,R205:60,A44:120,A47:120,R235:90,N1:120,N2:150,R50:150,N3:90,N4:120,N5:180,R180:180,N6:75,N7:150,N8:360,N9:120,N10:240,N11:300,R18:60,R21:30,R22:30,R34:45,R36:30,R37:150,R39:20,R40:20,R69:25,R79:75,R99:45,R107:75,R108:30,R110:75,R112:60,R116:20,R124:30,R126:75,R132:75,R148:60,R155:60,R159:90,R163:180,R167:75,R168:60,R170:25,R176:60,R184:60,R189:75,R190:45,R192:60,R195:45,R196:90,R201:75,R202:60,R203:20,R204:15,R208:0,R210:0,R212:75,R213:0,R217:45,R219:0,R224:20,R225:60,R227:150,R232:20,R234:75};
// Aller-retour hors de la route principale (km), estimé.
let DET={A32:45,R173:50,N8:190,N10:200,N11:400,N7:110,N4:40,N9:80,G2:40,G3:140,A42:90,R202:90,R203:60,R204:75,R205:90,A43:60,R211:60,R212:60,R105:12,R163:170,R37:10,N2:12,R50:12};
// Distance entre la sortie et le poste (km, aller simple). iExit, décembre 2026; E2 et E4 : trajet routier OpenStreetMap; E3 : sur l'autoroute; E1 : non trouvée.
// Postes sans nom précis dans le fichier (E5 à E7, E13, E16, E17, E20, E21, E25, E26) et E12 : poste proche de la sortie indiquée.
let SORTIE={E2:.7,E3:0,E4:1.1,E5:.4,E6:.1,E7:.2,E8:.2,E9:.4,E10:.5,E11:1,E12:.2,E13:.1,E14:.5,E15:.3,E16:.3,E17:.2,E18:.1,E19:.2,E20:.9,E21:.1,E22:.3,E23:.3,E24:.4,E25:.3,E26:.2};
const sortie=x=>{if(x.c[0]=='X')return(x.dkm||0)/2;if(!AUTRE)return SORTIE[x.c]??null;const m=/^Sur la route du trajet/.test(x.det)?[0,'0']:/^À ([\d,]+) km de la (?:sortie|route)/.exec(x.det||'');return m?+m[1].replace(',','.'):null},tropLoin=(x,m)=>m!=null&&x.cat=='essence'&&(sortie(x)??0)>+m+1e-9;
let OAT=['A42','R202','R203','R204','R205'],AMB0=['A43','R211','R212'];
// Tronçons de l'ancienne 66 roulés avec la roulotte [début, fin] : vitesse réduite.
let LENT={R4:[1847,1868],R12:[1895,1937],R28:[2035,2052],R44:[2168,2182],R55:[2296,2327],R61:[2356,2391],R71:[2468,2472],R77:[2529,2580],R81:[2602,2671],R90:[2702,2722],R102:[2772,2881],R114:[2931,3069],R129:[3168,3207],R138:[3312,3337],R142:[3361,3406],R166:[3895,3905],R171:[3979,4041],R177:[4163,4190],R194:[4515,4653],R208:[4760,4821],R213:[4879,4982],R219:[4989,5035]};
// Sites officiels, trouvés le 22 décembre 2026. Les autres liens du fichier sont des articles ou des répertoires.
let SITE={A1:'https://iowa80truckingmuseum.com/visit-the-museum/',R1:'https://www.jolietprison.org/',R17:'https://il66assoc.org/',R34:'https://www.cozydogdrivein.com/',R50:'https://www.nps.gov/jeff/',R58:'https://www.americascave.com/',R63:'https://www.wagonwheel66cuba.com/',R124:'https://pops66.com/',A20:'https://memorialmuseum.com/',R133:'https://www.okhistory.org/sites/route66.php',R136:'https://www.elkcity.com/museums',R149:'https://www.bigtexan.com/',R157:'https://blueswallowmotel.com/',R173:'https://acomaskycity.org/page/tours',R180:'https://www.nps.gov/pefo/',R181:'https://www.nps.gov/places/wigwam-village-motel-6.htm',R185:'https://meteorcrater.com/',C30:'https://meteorcrater.com/',R201:'https://www.explorekingman.com/attraction-powerhouse-route-66-museum/',A44:'https://parks.sbcounty.gov/park/calico-ghost-town-regional-park',R235:'https://www.santamonicapier.org/',N1:'https://www.nps.gov/indu/',N3:'https://www.nps.gov/petr/',N4:'https://www.nps.gov/elma/',N6:'https://www.nps.gov/waca/',N7:'https://www.nps.gov/sucr/',N8:'https://www.nps.gov/grca/',N9:'https://www.nps.gov/moja/',N10:'https://www.nps.gov/jotr/',N11:'https://www.nps.gov/deva/',DOUANE:'https://www.cdc.gov/importation/dogs/rabies-free-low-risk-countries.html'};
let SEUL={A2:1,A7:1,A13:1,A17:1,A20:1,A31:1,A42:1,A43:1,A47:1,N2:1,N6:1,N8:1};
const ETAT0=['MI','IA','TX','NM','AZ'],ETATX=['MO','OK'];
const cat=(c,r)=>r?.[11]||(r?.[1]=='Restaurant'||/^B\d/.test(c)?'resto':/^V[GP]/.test(c)?'vidange':/^E/.test(c)?'essence':/^W/.test(c)?'epicerie':/^[HTGC]/.test(c)?'nuit':'tour');
const RANG={passage:0,tour:1,prep:0,essence:2,vidange:3,resto:3,epicerie:4,nuit:5};
const etat=v=>(String(v).match(/\b([A-Z]{2})\s*$/)||[])[1]||'';
function lire(r,dur={}){ // ligne du fichier -> arrêt
  const[c,type,nom,ville,route,km,cout,det,roul,prop,url]=r,k=cat(c,r);
  let min=k=='nuit'||AUTRE&&/^Arrivée/.test(nom)?0:r[12]!=null?r[12]:k=='essence'?20:k=='vidange'?30:k=='epicerie'?45:/^B\d/.test(c)?50:(MIN[c]??TYPE[type]??30);
  const base=min;if(dur[c]!=null)min=+dur[c];
  return{c,type,nom:nom.replace(/^PLEIN : |^Partiel : /,''),plein:/^PLEIN/.test(nom)?'Plein complet':/^Partiel/.test(nom)?'Plein partiel':'',ville,route,dkm:r[13]||0,km:c[0]=='X'?+km:c[0]=='R'?(LENT[c]?.[0]??+km):uni(+km),cout,det,roul,prop,url,cat:k,min,base,
    seul:!!SEUL[c]||/Camion seul|Interdit/.test(roul)&&c!='R210',
    vide:/^V/.test(c)||k=='vidange'||(/^C/.test(c)&&/vidange|services complets/i.test(det)),
    etat:etat(ville),gratuit:/gratuit/i.test(cout)};
}
let FUSEAUX=[[0,0,'heure de l’Est'],[1235,-60,'heure du Centre'],[3589,-120,'heure des Rocheuses'],[4150,-180,'heure de l’Arizona'],[4740,-180,'heure du Pacifique']];
function fuseau(km,date){let f=FUSEAUX[0];for(const x of FUSEAUX)if(km>=x[0])f=x;
  // Après le retour à l'heure normale (7 nov. 2027), l'Arizona, qui ne change pas l'heure, rejoint les Rocheuses.
  const hiver=date.getMonth()==11||date.getMonth()<2||(date.getMonth()==10&&date.getDate()>=premierDim(date.getFullYear()));
  return{dec:f[2].includes('Arizona')&&hiver?-120:f[1],nom:f[2]}}
const premierDim=y=>1+(7-new Date(y,10,1).getDay())%7;
let VUES=['R17','R27','R58','R65','R91','R108','R124','R133','R141','R150','R157','R162','R180','R184','R185','R195','R235'];
// Un autre voyage que la US-66 : les tableaux propres à la US-66 (codes, détours, douane, fuseaux) ne s'appliquent pas.
const T66={REP,DOUBLE,MIN,DET,LENT,SITE,SEUL,SORTIE,FUSEAUX,OAT,AMB:AMB0,VUES};let AUTRE=null,AMB=AMB0;
function generique(a){AUTRE=a||null;const t=a?{REP:[[0,0],[1e6,1e6]],DOUBLE:{},MIN:{},DET:{},LENT:{},SITE:{},SEUL:{},SORTIE:{},FUSEAUX:[[0,0,'']],OAT:[],AMB:[],VUES:[]}:T66;
  ({REP,DOUBLE,MIN,DET,LENT,SITE,SEUL,SORTIE,FUSEAUX,OAT,AMB,VUES}=t)}
const codesDe=j=>[...j.lignes.filter(l=>l.c).map(l=>l.c),...(j.nuit?[j.nuit.c]:[])];
const bref=x=>x&&{c:x.c,nom:x.nom,ville:x.ville,cat:x.cat,km:x.km,min:x.min,h:x.h,abs:x.abs,cle:x.cle,fixe:x.fixe,meme:x.meme,route:x.route||'',cout:x.cout||''};
const geler=(j,reel)=>JSON.parse(JSON.stringify({gele:1,reel:reel||null,no:j.no,date:[j.date.getFullYear(),j.date.getMonth(),j.date.getDate()],depart:{nom:j.depart.nom,ville:j.depart.ville},kmDebut:j.kmDebut,kmFin:j.kmFin,lignes:j.lignes.map(l=>l.t=='route'?l:{t:'arret',...bref(l)}),route:j.route,arrets:j.arrets,km:j.km,total:j.total,cats:j.cats,arrivee:j.arrivee,absFin:j.absFin,fuseau:j.fuseau,libre:j.libre,pres:j.pres,entre:j.entre,vid:j.vid,vidFaite:!!j.vidFaite,fini:!!j.fini,dep:j.dep,nuit:bref(j.nuit)||null,apres:j.apres}));
const degeler=(g,par)=>{const p=x=>x&&{det:'',...(par[x.c]||{}),...x};return{...g,date:new Date(...g.date),lignes:g.lignes.map(l=>l.t=='route'?l:p(l)),nuit:g.nuit?{...p(g.nuit),planB:[]}:null,alertes:[]}};
// Un repas remplace les pauses automatiques de la même journée (15 min aux 2 h), au lieu de s'y ajouter.
function calculer(rows,ticks,o){
  const R=calculer1(rows,ticks,o),rep={};let n=0;
  for(const j of R.jours){const m=j.gele?0:j.lignes.reduce((a,l)=>a+(l.cat=='resto'&&(AUTRE||l.c?.[0]=='X')?l.min:0),0);if(m){rep[j.no]=m;n++}}
  return n?calculer1(rows,ticks,{...o,rep}):R}
function calculer1(rows,ticks,o){
  const reg={max:10,dep:510,debut:new Date().toLocaleDateString('en-CA'),vit:88,lente:60,...o.reg},sleep=o.sleep||{},T=new Set(ticks),notes=[];
  const tous=rows.map(r=>lire(r,o.dur)),par={};tous.forEach(x=>par[x.c]=x);
  // Autre voyage : l'arrivée du fichier compte toujours comme un arrêt, sans la cocher.
  if(AUTRE){const f=tous.find(x=>/^Arrivée/.test(x.nom));if(f)T.add(f.c)}
  const dbl=[];for(const a in DOUBLE)if(T.has(a)&&T.has(DOUBLE[a])){T.delete(a);dbl.push(`${a} = ${DOUBLE[a]}`)}
  if(dbl.length)notes.push(`Cochés sur les deux pages, donc comptés une seule fois : ${dbl.join(', ')}.`);
  const choix=tous.filter(x=>T.has(x.c));
  if(!choix.length)return{jours:[],notes,tous,choix};
  const lents=choix.filter(x=>LENT[x.c]).map(x=>LENT[x.c]);
  const estLent=k=>lents.some(([a,b])=>k>=a&&k<b);
  const minKm=(a,b)=>{let m=0;for(let k=Math.min(a,b);k<Math.max(a,b);k++)m+=60/(estLent(k)?reg.lente:reg.vit);return m};
  // Nuitées : regroupées si à moins de 40 km. Une seule sert, les autres deviennent des plans B.
  // Journées gelées : terminées, elles ne sont jamais recalculées. La suite repart de leur fin.
  const gel=(o.gel||[]).map(g=>degeler(g,par)),dg=gel.at(-1),k0=dg?dg.apres.km:-1,vus=new Set(gel.flatMap(g=>g.lignes.map(l=>l.c)));
  // Voyage en une journée : aucune nuitée, tout le trajet tient dans le même jour.
  const nu=reg.un?[]:choix.filter(x=>(x.cat=='nuit'||x.cat=='epicerie')&&(!dg||x.km>k0)).sort((a,b)=>a.km-b.km),gr=[];
  for(const n of nu){const g=gr.at(-1);if(g&&n.km-g[0].km<=40)g.push(n);else gr.push([n])}
  const nuits=[];
  for(const g of gr){
    const cand=g.filter(x=>sleep[x.c]!==false);if(!cand.length)continue;
    const note=x=>(sleep[x.c]===true?0:10)+(x.gratuit?0:4)+(x.cat=='nuit'?0:1);
    const s=[...cand].sort((a,b)=>note(a)-note(b)||a.km-b.km);
    nuits.push({...s[0],cat:'nuit',min:0,planB:s.slice(1)});
  }
  const suite=[...choix.filter(x=>x.cat!='nuit'&&(!dg||!vus.has(x.c)&&x.km>=k0-30)),...nuits];
  const fin=Math.max(0,...suite.map(x=>x.km));
  if(!AUTRE&&fin>810&&k0<808)suite.push({c:'DOUANE',nom:'Douane américaine, pont Blue Water',ville:'Sarnia, ON à Port Huron, MI',km:808,cat:'passage',min:45,base:45,det:'Pont à péage. Formulaire CDC de chaque chien en main.',cout:'',route:'402 / I-94'});
  suite.sort((a,b)=>a.km-b.km||RANG[a.cat]-RANG[b.cat]);
  const max=reg.un?1e6:(reg.max-(reg.voulu||0))*60,tol=max<600?30:0,libre=(reg.libre??2)*60;
  // Une nuitée cochée trop tôt est sautée si une autre nuitée choisie, plus loin, tient dans la journée.
  const plusLoin=(i,x,u)=>{let k=x.km,t=u;for(let q=i+1;q<suite.length;q++){const n=suite[q],d=n.dkm||DET[n.c]||0;const leg=(n.km==k&&!d)?0:Math.max(d?0:5,minKm(k,n.km))+d*.8;t+=leg+Math.floor(leg/120)*15+(n.seul?30:0)+n.min;if(t>max+(n.cat=='nuit'?tol:0))return false;if(n.cat=='nuit')return true;k=n.km}return false};
  const D0=reg.debut.split('-').map(Number),jours=[];
  let km=0,i=0,lieu=AUTRE?{nom:AUTRE.depart,ville:AUTRE.depart}:{nom:'Maison, Saint-Anicet',ville:'Saint-Anicet, QC'},depVid=0,vidJour=1,essKm=0,essAl=false,prevNuit=null,seulKm=-1e9,oat=false,amb=false,jourNo=0,repos=0;
  if(dg){const a=dg.apres;km=a.km;vidJour=a.vidJour;essKm=a.essKm;seulKm=a.seulKm??-1e9;oat=a.oat;amb=a.amb;jourNo=dg.no;prevNuit=dg.nuit;lieu=dg.nuit||{nom:dg.entre?'Point '+dg.entre:`Près de ${dg.pres}`,ville:dg.entre?'Point '+dg.entre:dg.pres};jours.push(...gel);
    // Date de la suite : le lendemain de l'arrivée réelle, ou aujourd'hui si on est resté sur place
    const J1=864e5,pr=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()+1);let d=pr(dg.date);const reel=dg.reel?new Date(dg.reel):null;if(reel&&reel>=dg.date){const q=pr(reel);if(q>d)d=q;if(o.auj){const t=new Date(o.auj);t.setHours(0,0,0,0);if(t>d&&t-d<60*J1&&!(o.fait||{})['dep-'+d.toDateString()])d=t}}
    repos=Math.round((d-new Date(D0[0],D0[1]-1,D0[2]+dg.no))/J1)}
  while(i<suite.length&&jourNo<400){
    jourNo++;const date=new Date(D0[0],D0[1]-1,D0[2]+jourNo-1+repos);
    const j={no:jourNo,date,depart:lieu,kmDebut:km,lignes:[],route:0,arrets:0,km:0,alertes:[],nuit:null,cats:{tour:0,resto:0,essence:0,epicerie:0,vidange:0,passage:0,prep:0}};
    let abs=0,used=0,vide=false,repas=o.rep?.[jourNo]||0;const pau=m=>Math.max(0,Math.floor(m/120)*15-repas);essAl=false;const f0=fuseau(km,date).dec,hor=k=>reg.dep+abs+fuseau(k,date).dec-f0;
    const rouler=(vers,det,min)=>{const p=pau(min);repas=Math.max(0,repas-Math.floor(min/120)*15);const d=Math.abs(vers-km)+det;j.lignes.push({t:'route',km:d,min:min+p,pause:p,det,lent:lents.some(([a,b])=>km<b&&vers>a)});
      const avant=fuseau(km,date),apres=fuseau(vers,date);abs+=min+p;used+=min+p;j.route+=min+p;j.km+=d;essKm+=d;km=vers;
      if(avant.dec!=apres.dec)j.alertes.push({n:'info',x:`Changement de fuseau : ${apres.nom}. Reculer la montre de ${(avant.dec-apres.dec)/60} h.`});
      if(essKm>(o.portee||280)&&!essAl){essAl=true;const s=tous.filter(x=>x.cat=='essence'&&!tropLoin(x,reg.detour)&&!T.has(x.c)&&x.km<=km&&x.km>km-280).sort((a,b)=>b.km-a.km).slice(0,3);
        j.alertes.push({n:essKm>(o.portee||280)*1.1?'mal':'att',x:`Plus de ${o.portee||280} km sans ravitaillement choisi (${Math.round(essKm)} km).`+(s.length?` Postes du fichier sur ce trajet : ${s.map(x=>`${x.c} ${x.nom}`).join('; ')}.`:'')})}};
    let clos=false;
    while(i<suite.length){
      const x=suite[i];let det=x.dkm||DET[x.c]||0;
      if(OAT.includes(x.c)&&oat||AMB.includes(x.c)&&amb)det=0;
      const mm=minKm(km,x.km),leg=(x.km==km&&!det)?0:Math.max(det?0:5,mm)+det*60/75,p=pau(leg);
      const nouvSeul=x.seul&&x.km-seulKm>15,prep=nouvSeul?30:0,cout=leg+p+prep+x.min,marge=x.cat=='nuit'?tol:0;
      if(used+cout>max+marge&&!(used==0&&(mm<=90||!det&&leg+p<=max*.6))){
        // La journée ne peut pas contenir cet arrêt : on s'arrête avant.
        const coucher=()=>{const pn=suite.findIndex((n,q)=>q>=i&&n.cat=='nuit'&&Math.abs(n.km-km)<=25&&used+minKm(km,n.km)<=max+tol);if(pn<0)return false;
          const n=suite.splice(pn,1)[0];if(n.km!=km)rouler(n.km,0,Math.max(5,minKm(km,n.km)));j.nuit={...n,h:hor(km)};if(n.vide)vide=true;return true};
        if(coucher()){}
        else if(!det&&used+leg+p<=max&&x.km>km){rouler(x.km,0,leg);coucher()}
        else if(!(prevNuit&&Math.abs(km-prevNuit.km)<=40&&used>max*.5)){let k=km,m=0;const reste=max-used;if(reste>45){while(k<x.km&&m+60/reg.lente+pau(m)<reste){m+=60/(estLent(k)?reg.lente:reg.vit);k++}if(k-km>10)rouler(k,0,m)}}
        clos=true;break;
      }
      if(x.cat=='nuit'&&sleep[x.c]!==true&&max-used-leg-p>libre&&plusLoin(i,x,used+leg+p)){(j.sautes=j.sautes||[]).push(x);suite.splice(i,1);continue}
      if(leg>0)rouler(x.km,det,leg);
      if(OAT.includes(x.c))oat=true;if(AMB.includes(x.c))amb=true;
      if(prep){j.lignes.push({t:'arret',cat:'prep',nom:'Dételer, puis atteler la roulotte',ville:'Arrêt à faire avec le camion seul',min:30,h:hor(km),abs,cle:'prep-'+x.c,fixe:1});abs+=30;used+=30;j.arrets+=30;j.cats.prep+=30}
      if(x.seul)seulKm=x.km;
      const h=hor(km);
      if(x.cat=='nuit'){j.nuit={...x,h};if(x.vide)vide=true;i++;clos=true;break}
      j.lignes.push({t:'arret',...x,h,abs,cle:x.c});abs+=x.min;used+=x.min;j.arrets+=x.min;j.cats[x.cat]+=x.min;
      if(x.cat=='essence'){essKm=0;essAl=false;if(tropLoin(x,reg.detour))j.alertes.push({n:'att',x:`${x.nom} est à environ ${String(sortie(x)).replace('.',',')} km de la sortie, plus que ton détour maximum de ${String(reg.detour).replace('.',',')} km.`})}
      if(x.cat=='vidange')vide=true;
      alerter(x,j,h);i++;
    }
    j.total=used;j.absFin=abs;j.arrivee=hor(km);j.fuseau=fuseau(km,date).nom;j.kmFin=km;
    if(!j.nuit){
      if(i>=suite.length&&clos==false)j.fini=true;
      if(prevNuit&&Math.abs(prevNuit.km-km)<=40&&!j.fini)j.nuit={...prevNuit,h:j.arrivee,meme:true,planB:[]};
      else{j.choisir=tous.filter(x=>(x.cat=='nuit'||x.cat=='epicerie')&&!T.has(x.c)&&x.km>=km-130&&x.km<=km+30&&x.km>j.kmDebut-1).sort((a,b)=>Math.abs(a.km-km)-Math.abs(b.km-km)).slice(0,6);
        const p=tous.filter(x=>!/ à |Près|\//.test(x.ville)).reduce((a,b)=>Math.abs(b.km-km)<Math.abs(a.km-km)?b:a);j.pres=km==0?lieu.ville:p.ville;
        // Loin de toute ville du fichier : « entre A et B », plutôt qu'une ville où l'on n'est pas
        if(AUTRE&&km>0&&Math.abs(p.km-km)>40){const c=v=>v.split(',')[0],V=tous.filter(x=>!/ à |Près|\//.test(x.ville)),a=V.filter(x=>x.km<km).sort((a,b)=>b.km-a.km)[0],b=V.filter(x=>x.km>km).sort((a,b)=>a.km-b.km)[0];if(b){const A=c(a&&a.km>0?a.ville:AUTRE.depart),B=c(b.ville);j.entre=`entre ${A} et ${B}`}}}
    }
    j.vid=jourNo-vidJour+1; if(vide){vidJour=jourNo+1;j.vidFaite=true}
    if(j.vid>3){const s=tous.filter(x=>/^V/.test(x.c)&&!T.has(x.c)&&x.km>=j.kmDebut-20&&x.km<=km+120).slice(0,3);
      j.alertes.push({n:j.vid>5?'mal':'att',x:(j.vidFaite?`Vidange faite au jour ${j.vid} du cycle`:`${j.vid} jours sans vidange choisie`)+(j.vid>5?' : limite de 5 jours dépassée.':' (cible : 3 jours, maximum 5).')+(!j.vidFaite&&s.length?` Dans le fichier, à proximité : ${s.map(x=>`${x.c} ${x.nom}, ${x.ville}`).join('; ')}.`:'')})}
    if(used>Math.max(10,reg.max)*60)j.alertes.unshift({n:'mal',x:reg.un?`Journée de ${Math.floor(used/60)} h ${String(Math.round(used%60)).padStart(2,'0')}, plus que ton maximum de ${reg.max} h. Enlève un arrêt ou décoche « Voyage en une journée ».`:'Journée de plus de '+Math.max(10,reg.max)+' h'+('. Raccourcir un arrêt ou choisir une nuitée plus tôt.')});
    else if(used>reg.max*60+10)j.alertes.unshift({n:'att',x:`Journée un peu plus longue que ta limite de ${reg.max} h.`});
    j.libre=Math.max(0,reg.max*60-used);
    if(max-used>libre&&!j.fini&&j.nuit&&!j.nuit.meme)j.alertes.push({n:'att',x:`Il reste ${Math.floor(j.libre/60)} h ${String(Math.round(j.libre%60)).padStart(2,'0')} de temps libre, plus que voulu : aucune nuitée choisie plus loin ne tient dans la journée.`});
    prevNuit=j.nuit;lieu=j.nuit||{nom:`Nuitée à choisir, ${j.entre||'près de '+j.pres}`,ville:j.entre?'Point '+j.entre:j.pres};
    j.dep=reg.dep;j.apres={km,vidJour,essKm,seulKm:seulKm<0?null:seulKm,oat,amb};
    jours.push(j);
    if(!used&&!j.nuit&&jours.length>1&&!jours.at(-2).total)break;
  }
  return{jours,notes,tous,choix,reg};
}
const JR=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function alerter(x,j,h){const d=j.date.getDay(),a=(n,t)=>j.alertes.push({n,x:t});
  if(AUTRE){if(/Interdit/.test(x.roul||''))a('mal',`${x.c}, ${x.nom} : interdit avec la roulotte.`);return}
  if(['A2','R1'].includes(x.c)){if(d==2||d==3)a('mal',`La prison de Joliet est fermée le ${JR[d]} (horaire 2026 : jeudi au lundi, 10 h à 16 h).`);else if(h<600||h+x.min>960)a('att','La prison de Joliet ouvre de 10 h à 16 h (horaire 2026) : ajuster l’heure de départ.')}
  if(x.c=='A1'){if(d==1||d==2)a('mal',`Le musée Iowa 80 est fermé le ${JR[d]}.`);else if(h<(d==0?720:540)||h+x.min>1020)a('att',`Le musée Iowa 80 ouvre de ${d==0?'12':'9'} h à 17 h.`)}
  if(['A21','R133'].includes(x.c)){const m=j.date.getMonth(),hv=m>9||m<1;if(d==0||hv&&d==1)a('mal',`Le musée de Clinton est fermé le ${JR[d]} (horaire 2026 : 9 h à 17 h, fermé le dimanche, et aussi le lundi de novembre à janvier).`)}
  if(['A32','R173'].includes(x.c)&&(d==1||d==2))a('att',`Acoma : le site officiel annonce une fermeture le ${JR[d]}. Confirmer avant d'y aller.`);
  if(x.c=='R210')a('mal','R210, Essex à Amboy : tronçon fermé (ponts emportés). Contourner par la I-40 et Kelbaker Rd.');
  else if(/Interdit/.test(x.roul||''))a('mal',`${x.c}, ${x.nom} : interdit avec la roulotte. Camion seul.`);
  if(x.c=='R163')a('info','Boucle de Santa Fe : environ 170 km de plus que le tracé direct.');
  if(x.c=='N8')a('info','Grand Canyon : 235 $ US à deux, ou laissez-passer annuel à 250 $ US qui couvre aussi les autres parcs.');
  if(x.cat=='epicerie'){if(ETAT0.includes(x.etat))a('bon',`Épicerie à ${x.ville} : 0 % de taxe de l’État, bon endroit pour les grosses provisions.`);else if(ETATX.includes(x.etat))a('info',`Épicerie à ${x.ville} : État qui taxe la nourriture, acheter le minimum.`)}
}
// Prix au litre en $ CA. Autre voyage : le prix noté dans la colonne Coût (ex. « 1,55 $/L », « 3,10 $ US/gal »), sinon la moyenne connue.
function prixDe(x,prix){
  if(AUTRE&&/^prix inconnu/i.test(x.cout||''))return null;
  const m=AUTRE&&String(x.cout||'').match(/(\d+(?:[.,]\d+)?)\s*(\$|¢)\s*(CA|US)?\s*(?:\/|par |le )\s*(L\b|litre|gal)/i);
  if(m){let v=+m[1].replace(',','.');if(m[2]=='¢')v/=100;if(/us/i.test(m[3]||''))v*=prix.taux;if(/gal/i.test(m[4]))v/=3.78541;if(v>.4&&v<6)return v}
  return(AUTRE?null:prix.station[x.c])??prix.ca[x.etat]??(prix.us[x.etat]?prix.us[x.etat]*prix.taux/3.78541:null)}
// Essence : quantité à prendre à chaque poste pour payer le moins possible jusqu'à Santa Monica.
// La réserve choisie est respectée; si c'est impossible, le calcul descend plus bas plutôt que de ne rien proposer.
function essence(tous,choix,prix,o,tout){
  if(o.res==null||!AUTRE&&o.res==20)return essence1(tous,choix,prix,o,tout,false);
  const R=essence1(tous,choix,prix,o,tout,true);
  return tout||!(R.finSec||R.some(e=>e.manque))?R:essence1(tous,choix,prix,o,tout,false)}
function essence1(tous,choix,prix,o,tout,ferme){
  // Autre voyage : si les postes déjà choisis suffisent, le conseil porte seulement sur eux.
  const pris=new Set(choix.map(x=>x.c));
  if(AUTRE&&!tout){const C=choix.filter(x=>x.cat=='essence'&&prixDe(x,prix)!=null);if(C.length){const R=essence(C,choix,prix,o,1);if(R.length&&!R.finSec&&!R.some(e=>e.manque))return R}}
  const arret=o.rou===false?8:4;
  const cap=Math.round(o.tank),conso=o.conso/100,res=Math.round(cap*(o.res??(o.rou===false?10:20))/100),mini=ferme?res:Math.min(res,Math.round(cap*.08)),FIN=AUTRE?Math.max(1,...choix.map(x=>x.km)):5234;
  const det=choix.filter(x=>x.dkm||DET[x.c]).map(x=>({km:x.km,l:(x.dkm||DET[x.c])*conso*(x.seul?.57:1)}));
  const cum=k=>Math.round(k*conso+det.reduce((a,d)=>a+(d.km<k?d.l:0),0));
  const p=x=>prixDe(x,prix);
  const L=tous.filter(x=>x.cat=='essence'&&!tropLoin(x,o.detour)&&p(x)!=null&&x.km<FIN).sort((a,b)=>a.km-b.km).map(x=>({x,prix:p(x),c:cum(x.km)}));
  const malus=(f)=>f<mini?1e6*(mini-f+1):f<res?(res-f)*.6:0; // sous la réserve de 20 % : permis au besoin, mais évité
  let V=new Map([[cap,0]]),av=0;const T=[];
  for(const e of L){const u=e.c-av;av=e.c;const N=new Map(),de=new Map();
    for(const[f,v]of V){const a=f-u,m=v+malus(a);for(let q=Math.max(a,0);q<=cap;q++){const b=q-a;if(b>0&&b<10)continue;const c=m+(b>0?b*e.prix+arret+(o.rou===false&&a>cap*.35?6:0):0);if(c<(N.get(q)??1/0)){N.set(q,c);de.set(q,[f,b,a])}}}
    T.push(de);V=N}
  let best=null,bv=1/0;for(const[f,v]of V){const a=f-(cum(FIN)-av),c=v+malus(a);if(c<bv){bv=c;best=f}}
  let f=best;for(let i=L.length-1;i>=0;i--){const[g,b,a]=T[i].get(f);const q=Math.min(b,cap);Object.assign(L[i],{litres:q,manque:a<mini,arrive:Math.max(0,a),part:f,cout:q*L[i].prix});f=g}
  L.finSec=L.length?best-(cum(FIN)-av)<mini:cum(FIN)>cap-mini;
  for(const e of L){e.plein=e.part>=cap-6;e.reste=Math.round(e.arrive/conso)}
  return L}
// Proposition de trajet. Rien n'est appliqué : la page affiche la liste, à accepter ou décocher.
function proposer(rows,ticks,o,cfg,prix){
  // cfg : {portee:'jour'|'coches'|'tout', jour:index, types:{essence,epicerie,vidange,nuit,visite}, exclus:[codes]}
  const non=new Set(cfg.exclus||[]),S=new Set(ticks),aj=new Map(),sleep={...o.sleep},ty=o.reg.un?{...cfg.types,nuit:0}:cfg.types;
  const sim=()=>calculer(rows,[...S],{...o,sleep}),plus=(c,k)=>{S.add(c);aj.set(c,k);if(k=='nuit')sleep[c]=true;if(k=='epicerie')sleep[c]=false};
  const moins=c=>{S.delete(c);aj.delete(c);delete sleep[c]};
  const T=rows.map(r=>lire(r,o.dur)),P={};T.forEach(x=>P[x.c]=x);
  const pris=c=>S.has(c)||S.has(DOUBLE[c])||Object.keys(DOUBLE).some(a=>DOUBLE[a]==c&&S.has(a));
  const gN=(o.gel||[]).length,k0=gN?o.gel.at(-1).apres.km:-1;
  if(cfg.portee=='tout'&&!AUTRE){
    if(P.R1.km>k0&&!pris('R1')&&!non.has('R1'))plus('R1','visite');
    if(!pris('R235')&&!non.has('R235'))plus('R235','visite');
    }
  // Autre voyage : l'arrivée du fichier, sinon l'arrêt le plus loin
  if(AUTRE){const f=T.find(x=>/^Arrivée/.test(x.nom));if(f)S.add(f.c)}
  if(cfg.portee=='tout'&&AUTRE&&T.length&&!T.some(x=>/^Arrivée/.test(x.nom))){const f=T.reduce((a,x)=>x.km>a.km?x:a);if(!pris(f.c)&&!non.has(f.c))plus(f.c,'visite')}
  if(cfg.portee=='tout'&&!AUTRE&&ty.visite&&P.A1.km>k0&&!pris('A1')&&!non.has('A1'))plus('A1','visite');
  let r=sim();if(!r.jours.length)return{aj:[],r,sleep};
  const fin=cfg.portee=='jour'?r.jours[cfg.jour].kmFin:Math.max(...r.choix.map(x=>x.km)),deb=cfg.portee=='jour'?r.jours[cfg.jour].kmDebut:k0;
  const dans=x=>x.km>deb&&x.km<=fin&&!non.has(x.c)&&!pris(x.c);
  if(ty.visite)for(const c of VUES)if(dans(P[c]))plus(c,'visite');
  if(ty.essence&&prix){r=sim();for(const e of essence(r.tous,r.choix,prix,o.reg))if(e.litres&&dans(e.x))plus(e.x.c,'essence')}
  const vil=x=>/signalée fermée/i.test(x.det)||AUTRE&&/maximum (de )?4 h|pas une halte pour la nuit|nuit n['’]est pas permise/i.test(x.det)?99:/fermée|interdi(?!t à plus)|refus|éviter|loin/i.test(x.det)?5:/fermetures|à confirmer|confirmer/i.test(x.det)?2:0;
  const pub=T.filter(x=>/^V/.test(x.c)&&(AUTRE||!['VP3','VG5','VG3'].includes(x.c))&&!non.has(x.c));
  let cour=0; // journées depuis la dernière épicerie
  for(let d=cfg.portee=='jour'?cfg.jour:gN,g=0;g<70;d++,g++){
    r=sim();let j=r.jours[d];if(!j)break;
    if(cfg.portee!='jour')for(cour=0;cour<=d;cour++)if(d-cour<=0||r.jours[d-cour-1].cats.epicerie)break;
    const du=cour>=4||(!AUTRE&&d>0&&j.kmFin>812&&j.kmDebut<=1194&&!r.jours.slice(0,d).some(y=>y.kmFin>812&&y.cats.epicerie));
    const MX=(o.reg.max-(o.reg.voulu||0))*60,LB=(o.reg.libre??2)*60;
    const poserNuit=(camp)=>{
      const ref=r.jours[d],anc=ref.nuit,av=r,haut=ref.kmFin+(anc?Math.max(0,MX-ref.total)/60*90:0)+75;
      const L=T.filter(x=>(x.cat=='nuit'||x.cat=='epicerie')&&(!S.has(x.c)||aj.get(x.c)=='epicerie')&&!non.has(x.c)&&!DET[x.c]&&x.km>(anc?anc.km:ref.kmDebut+40)&&x.km<=haut&&vil(x)<99&&(!camp||/^C/.test(x.c)&&x.vide)).sort((a,b)=>b.km-a.km).slice(0,26);
      let best=null,bv=1/0;
      for(const x of L){const k0=aj.get(x.c),s0=sleep[x.c];plus(x.c,'nuit');const t=sim(),y=t.jours[d];
        if(y?.nuit?.c==x.c&&y.total<=MX+(MX<600?31:1)){const h=(MX-y.total)/60,lb=LB/60,v=(/^C/.test(x.c)?(camp?0:14):/^G/.test(x.c)?2:/^H/.test(x.c)?1:/^W/.test(x.c)?(du?-1:.8):0)+(!AUTRE&&x.c=='T3'?-4:0)+vil(x)+(h<=lb?h*.4:1+(h-lb)*6);if(v<bv){bv=v;best={x,t}}}
        moins(x.c);if(k0){S.add(x.c);aj.set(x.c,k0);sleep[x.c]=s0}}
      if(!best||anc&&best.t.jours[d].total<=ref.total){r=av;return false}
      plus(best.x.c,'nuit');r=best.t;return true};
    // Vidange : visée au 3e jour, plus tôt s'il n'y a rien plus loin. Choisie avant la nuitée, pour que la journée reste pleine.
    let camp=false;
    if(ty.vidange&&!j.vidFaite){
      const ici=pub.filter(x=>!S.has(x.c)&&x.km>=j.kmDebut&&x.km<=j.kmFin),loin=(k)=>pub.some(x=>x.km>j.kmFin&&x.km<=j.kmFin+k);
      const faut=j.vid>=3||(j.vid==2&&!loin(600))||(j.vid==1&&!loin(1200)&&d>0);
      if(faut){let ok=false;for(const x of ici.sort((a,b)=>vil(a)-vil(b)||b.km-a.km)){const n0=j.nuit?.c;plus(x.c,'vidange');const t=sim(),y=t.jours[d];if(y.vidFaite&&(!n0||y.nuit?.c==n0||y.fini)){r=t;ok=true;break}moins(x.c)}
        if(!ok&&j.vid>=3)camp=true}}
    j=r.jours[d];
    if(ty.nuit&&!j.fini&&(!j.nuit||(sleep[j.nuit.c]!==true&&MX-j.total>LB))){if(!(camp&&poserNuit(true)))poserNuit(false)}
    j=r.jours[d];
    if(ty.epicerie&&!j.cats.epicerie&&du){
      const L=T.filter(x=>/^W/.test(x.c)&&!S.has(x.c)&&!non.has(x.c)&&x.km>j.kmDebut&&x.km<=j.kmFin&&(!ETATX.includes(x.etat)||cour>=6)).sort((a,b)=>ETAT0.includes(b.etat)-ETAT0.includes(a.etat)||b.km-a.km);
      for(const x of L){const n0=j.nuit?.c;plus(x.c,'epicerie');const t=sim(),y=t.jours[d];if(y.cats.epicerie&&(y.nuit?.c==n0||y.fini)){r=t;break}moins(x.c)}}
    // Temps libre encore trop long : une visite courte sur le chemin du jour
    j=r.jours[d];
    if(ty.visite&&j.nuit&&MX-j.total>LB){const n0=j.nuit.c,L=T.filter(x=>/^[AR]/.test(x.c)&&!x.seul&&!DET[x.c]&&!LENT[x.c]&&x.min>=20&&!/Interdit|vérifier/i.test(x.roul)&&!/ferm/i.test(x.det)&&!pris(x.c)&&!non.has(x.c)&&x.km>j.kmDebut&&x.km<j.kmFin&&x.min<=MX-j.total).sort((a,b)=>(Math.max(0,MX-j.total-LB-a.min)-Math.max(0,MX-j.total-LB-b.min))||/Attraction|Musée/.test(b.type)-/Attraction|Musée/.test(a.type)||a.min-b.min);
      for(const x of L.slice(0,8)){plus(x.c,'visite');const t=sim(),y=t.jours[d];if(y.nuit?.c==n0&&!y.alertes.some(a=>a.n=='mal')){r=t;break}moins(x.c)}}
    if(cfg.portee=='jour')break;
  }
  r=sim();return{aj:[...aj].map(([c,k])=>({c,k,x:P[c]})),r,sleep}}
return{prixDe,sortie,tropLoin,geler,codesDe,proposer,essence,calculer,lire,cat,uni,generique,get DOUBLE(){return DOUBLE},get SITE(){return SITE},get DET(){return DET}};
})();
if(typeof module!='undefined')module.exports=PLAN;

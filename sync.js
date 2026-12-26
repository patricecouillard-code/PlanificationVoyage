self.VOYAGE_DEPOT="patricecouillard-code/PlanificationVoyage-Data";
// Données de Planification de Voyage : gardées sur l'appareil, fusionnées avec un dépôt GitHub privé.
// Chaque réglage, case, durée, plein et ligne d'historique porte l'heure de son dernier changement :
// à la fusion, le changement le plus récent l'emporte, élément par élément.
(function(g){
const CLE='pv-donnees',CFG='pv-github',DERN='pv-derniere',FICHIER='planification-voyage.json';
const cop=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x)),txt=x=>JSON.stringify(x);
const ENS=['ticks','ajouts','retires'],MAP=['dur','sleep','fait'],ID={perso:x=>x[0],pleins:x=>x.id},TOUT=['file','titre','at','extra','autre','odo0','gel','trace'];
const cleH=h=>h.t+'~'+h.k+'~'+h.x;
function aplatir(e){const o={};
  for(const k of ENS)for(const c of e[k]||[])o[k+'|'+c]=1;
  for(const k of MAP)for(const c in e[k]||{})o[k+'|'+c]=e[k][c];
  for(const k in ID)for(const x of e[k]||[])o[k+'|'+ID[k](x)]=x;
  for(const h of e.hist||[])o['hist|'+cleH(h)]=h;
  for(const c in e.reg||{})o['reg|'+c]=e.reg[c];
  for(const k of TOUT)if(e[k]!==undefined)o[k]=e[k];
  return o}
function regrouper(V){const e={ticks:[],ajouts:[],retires:[],dur:{},sleep:{},fait:{},perso:[],pleins:[],hist:[],reg:{}};
  for(const [q,c] of Object.entries(V)){if(c.length<2)continue;const i=q.indexOf('|'),k=i<0?q:q.slice(0,i),n=q.slice(i+1),v=cop(c[1]);
    if(i<0)e[k]=v;else if(ENS.includes(k))e[k].push(n);else if(MAP.includes(k)||k=='reg')e[k][n]=v;else e[k].push(v)}
  e.hist.sort((a,b)=>a.t-b.t);e.hist=e.hist.slice(-300);e.pleins.sort((a,b)=>a.km-b.km);return e}
// Note les changements entre l'état gardé et le nouvel état
function noter(V,e,t){const o=aplatir(e),neuf=!Object.keys(V).length;let n=0;
  // Voyage tout neuf sur cet appareil : ses réglages de départ ne doivent jamais l'emporter sur ceux déjà gardés sur GitHub.
  for(const k in o)if(!V[k]||V[k].length<2||txt(V[k][1])!==txt(o[k])){V[k]=[neuf&&(k.startsWith('reg|')||k=='gel'||k=='odo0')?1:Math.max(t,(V[k]?.[0]||0)+1),cop(o[k])];n++}
  for(const k in V)if(V[k].length>1&&!(k in o)&&!k.startsWith('hist|')){V[k]=[Math.max(t,V[k][0]+1)];n++}
  // Lignes d'historique effacées par la personne (e.heff) : une marque, pour qu'un autre appareil ne les ramène pas
  for(const c of e.heff||[]){const k='hist|'+c;if(V[k]?.length>1&&!(k in o)){V[k]=[Math.max(t,V[k][0]+1)];n++}}
  const H=Object.keys(V).filter(k=>k.startsWith('hist|')&&V[k].length>1);if(H.length>300)H.sort((a,b)=>V[a][1].t-V[b][1].t).slice(0,H.length-300).forEach(k=>delete V[k]);
  return n}
// Voyage effacé : chaque élément garde une marque, pour qu'un autre appareil ne le ramène pas
const effacer=(V,t)=>{for(const k in V)V[k]=[Math.max(t,V[k][0]+1)]};
const vide=()=>({version:1,courant:null,voyages:{},autres:{}});
const mieux=(a,b)=>!a?b:!b?a:a[0]!==b[0]?(a[0]>b[0]?a:b):txt(a)>=txt(b)?a:b;
const joindre=(a={},b={})=>{const o={};for(const k of [...new Set([...Object.keys(a),...Object.keys(b)])].sort())o[k]=mieux(a[k],b[k]);return o};
function fusionner(a,b){const o=vide();o.courant=mieux(a.courant,b.courant);o.autres=joindre(a.autres,b.autres);
  for(const k of [...new Set([...Object.keys(a.voyages),...Object.keys(b.voyages)])].sort()){const V=joindre(a.voyages[k],b.voyages[k]),H=Object.keys(V).filter(q=>q.startsWith('hist|')&&V[q].length>1);
    if(H.length>300)H.sort((x,y)=>V[x][1].t-V[y][1].t).slice(0,H.length-300).forEach(q=>delete V[q]);o.voyages[k]=V}
  return o}
const valide=d=>d&&d.version===1&&d.voyages&&typeof d.voyages=='object'&&d.autres&&typeof d.autres=='object';
const cleV=n=>'v-'+(String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'voyage');
if(typeof module!='undefined')module.exports={aplatir,regrouper,noter,effacer,fusionner,vide,cleV};
if(!g.document)return;

let D=vide();try{const d=JSON.parse(localStorage.getItem(CLE));if(valide(d))D=d}catch{}
const ecrire=()=>{try{localStorage.setItem(CLE,txt(D));return true}catch{dire('Cet appareil n’a plus de place pour enregistrer.',1);return false}};
let ici=D.courant?.[1]||null; // voyage ouvert sur cet appareil
const la=k=>k&&D.voyages[k]&&Object.values(D.voyages[k]).some(c=>c.length>1);
const lireDoc=p=>p=='plan/etat'?(la(ici)?regrouper(D.voyages[ici]):D.courant?.[1]===''?{...regrouper({}),file:'',titre:'',at:'',reg:D.autres['plan/dernier']?.[1]?.reg||{},dernier:D.autres['plan/dernier']?.[1]||null}:undefined):p.startsWith('voyages/')?(la(p.slice(8))?regrouper(D.voyages[p.slice(8)]):undefined):D.autres[p]?.[1];
async function ecrireDoc(p,v){const t=Date.now();let n=0;
  if(p=='plan/etat'&&!v.file&&v.dernier){if(D.courant?.[1]===''&&!ici)return;ici=null;D.courant=[t,''];D.autres['plan/dernier']=[t,cop(v.dernier)];n++}else
  if(p=='plan/etat'||p.startsWith('voyages/')){const k=p=='plan/etat'?cleV(v.file):p.slice(8);n=noter(D.voyages[k]??={},v,t);
    if(p=='plan/etat'&&ici!=k){ici=k;if(v.file)D.courant=[t,k];n++}}
  else if(txt(D.autres[p]?.[1])!==txt(v)){D.autres[p]=[t,cop(v)];n++}
  if(n){if(!ecrire())throw Error('plein');attente(true);planifier(8000);liste()}}
g.claude={use:async n=>n=='db'?{doc:p=>({get:async()=>{const v=cop(lireDoc(p));return{exists:v!==undefined,data:()=>v}},set:v=>ecrireDoc(p,v),delete:async()=>{if(D.autres[p]?.length>1){D.autres[p]=[Math.max(Date.now(),D.autres[p][0]+1)];if(!ecrire())throw Error('plein');attente(true);planifier(8000)}}}),
  collection:n=>({get:async()=>({docs:Object.keys(D.autres).filter(k=>k.startsWith(n+'/')&&D.autres[k].length>1).map(k=>({id:k.slice(n.length+1),data:()=>cop(D.autres[k][1])}))})})}:null};
g.VOYAGE_APP=true;
g.VOYAGES_GARDES=()=>Object.entries(D.voyages).filter(([,V])=>V.file?.[1]).map(([k,V])=>({k,titre:V.titre?.[1]||V.file[1],file:V.file[1],ici:k==ici}));
g.OUVRIR_GARDE=k=>{if(!la(k))return;ici=k;D.courant=[Date.now(),k];ecrire();attente(true);planifier(8000);g.dispatchEvent(new CustomEvent('voyage:donnees',{detail:{etat:regrouper(D.voyages[k])}}));liste();scrollTo({top:0})};

// ---- GitHub ----
const cfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(CFG))||{}}catch{}return{depot:g.VOYAGE_DEPOT||'',jeton:'',...c}};
const attente=v=>{try{v?localStorage.setItem('pv-attente','1'):localStorage.removeItem('pv-attente')}catch{}etatS()};
const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=0x8000)o+=String.fromCharCode(...b.subarray(i,i+0x8000));return btoa(o)},de64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(c,u,o={}){let r;try{r=await fetch('https://api.github.com/repos/'+c.depot+u,{...o,cache:'no-store',headers:{Authorization:'Bearer '+c.jeton,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...o.headers}})}catch{throw Error('Pas de connexion Internet. Tes changements sont gardés ici et partiront plus tard.')}
  if(r.status==401||r.status==403)throw Error('GitHub refuse le jeton. Il est peut-être expiré, ou il n’a pas accès au dépôt de données.');return r}
// Partage du trajet : gists du même compte. Le jeton a besoin de la permission de compte « Gists : Read and write ».
g.GIST=async(m,id,corps)=>{const c=cfg();if(!c.jeton)throw Error('GitHub n’est pas relié à cet appareil : voir Réglages.');let r;
  try{r=await fetch('https://api.github.com/gists'+(id?'/'+id:''),{method:m,cache:'no-store',keepalive:document.hidden,headers:{Authorization:'Bearer '+c.jeton,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},...(corps?{body:txt(corps)}:{})})}catch{throw Error('Pas de connexion Internet.')}
  if(m=='DELETE'&&(r.ok||r.status==404))return null;
  if(r.status==401)throw Error('GitHub refuse le jeton. Il est peut-être expiré.');
  if(r.status==403||r.status==404&&!id)throw Error('Il manque la permission « Gists » à ton jeton GitHub.');
  if(r.status==404)throw Error('Ce partage n’existe plus. Arrête-le, puis recommence.');
  if(!r.ok)throw Error('GitHub a répondu '+r.status+'.');return r.json()};
// Robot de création de voyage : une demande déposée ici fait partir le travail dans GitHub (.github/workflows/creer-voyage.yml)
g.ROBOT={pret:()=>!!(cfg().jeton&&cfg().depot),
  demander:async(id,d)=>{const r=await gh(cfg(),'/contents/demandes/'+id+'.json',{method:'PUT',body:txt({message:'Nouveau voyage demandé',content:b64(JSON.stringify(d))})});if(!r.ok&&r.status!=422)throw Error('La demande n’est pas partie : GitHub a répondu '+r.status+'. Réessaie.')},
  etat:async id=>{const r=await gh(cfg(),'/contents/robot/etats/'+id+'.json');if(r.status==404)return null;if(!r.ok)throw Error('GitHub a répondu '+r.status);return JSON.parse(de64((await r.json()).content))}};
async function lire(c){const r=await gh(c,'/contents/'+FICHIER);if(r.status==404)return null;if(!r.ok)throw Error('GitHub a répondu '+r.status+'. Réessaie plus tard.');
  const j=await r.json();let t=j.content;if(!t&&j.size){const q=await gh(c,'/git/blobs/'+j.sha);if(!q.ok)throw Error('Le fichier de données n’a pas pu être lu.');t=(await q.json()).content}
  let d;try{d=JSON.parse(de64(t||''))}catch{}if(!valide(d))throw Error('Le fichier de données sur GitHub est illisible. Je n’y touche pas, pour ne rien effacer.');return{sha:j.sha,d}}

// ---- Fichiers .xls : le dossier voyages/ du dépôt est la référence. Une copie reste dans l'appli (IndexedDB), pour choisir un voyage sans Internet. ----
const RAC='voyages/',XLS=/\.xlsx?$/i;
const base=(nom,mag,m,f)=>new Promise((ok,ko)=>{const o=indexedDB.open(nom,1);o.onupgradeneeded=()=>{for(const x of nom=='pv-dossier'?['d']:['f','m'])o.result.createObjectStore(x)};o.onerror=()=>ko(o.error);o.onsuccess=()=>{const t=o.result.transaction(mag,m),q=f(t.objectStore(mag));t.oncomplete=()=>{o.result.close();ok(q?.result)};t.onerror=t.onabort=()=>{o.result.close();ko(t.error)}}});
const copies=()=>base('pv-fichiers','f','readonly',s=>s.getAll()),garderF=x=>base('pv-fichiers','f','readwrite',s=>s.put(x,x.p)),oterF=p=>base('pv-fichiers','f','readwrite',s=>s.delete(p));
const vusF=async()=>await base('pv-fichiers','m','readonly',s=>s.get('vus'))||{},garderV=v=>base('pv-fichiers','m','readwrite',s=>s.put(v,'vus'));
const shaGit=async b=>{const e=new TextEncoder().encode('blob '+b.byteLength+'\0'),u=new Uint8Array(e.length+b.byteLength);u.set(e);u.set(new Uint8Array(b),e.length);return[...new Uint8Array(await crypto.subtle.digest('SHA-1',u))].map(x=>x.toString(16).padStart(2,'0')).join('')};
const oct64=b=>{const u=new Uint8Array(b);let o='';for(let i=0;i<u.length;i+=0x8000)o+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(o)},url=p=>'/contents/'+p.split('/').map(encodeURIComponent).join('/');
const dateF=async(c,p)=>{try{const r=await gh(c,'/commits?per_page=1&path='+encodeURIComponent(p));return Date.parse((await r.json())[0].commit.committer.date)||Date.now()}catch{return Date.now()}};
async function envoyerF(c,p,b,sha,t){const r=await gh(c,url(p),{method:'PUT',body:txt({message:'Voyage : '+p.slice(RAC.length),content:oct64(b),...(sha?{sha}:{})})});if(!r.ok)throw Error('Un fichier de voyage n’a pas pu être envoyé : GitHub a répondu '+r.status+'.');const n=(await r.json()).content.sha;await garderF({p,sha:n,t,b});return n}
// Dossier de l'ordinateur relié par « Relier un dossier » : seulement <dossier>/<voyage>/<fichier>.xls
const permis=async h=>{try{return h&&(await h.queryPermission({mode:'readwrite'}))=='granted'}catch{return false}};
async function locaux(h){const L=new Map();for await(const[n,d]of h.entries()){if(d.kind!='directory'||n.startsWith('.')||/^(PlanificationVoyage(-Data)?|node_modules|source)$/i.test(n))continue;for await(const[m,f]of d.entries())if(f.kind=='file'&&XLS.test(m)&&!/^(~\$|\.)/.test(m)){try{const x=await f.getFile(),b=await x.arrayBuffer();L.set(RAC+n+'/'+m,{b,t:x.lastModified,sha:await shaGit(b)})}catch{}}}return L}
async function ecrireL(h,p,b){const[,v,...n]=p.split('/');if(!v||n.length!=1)return false;const d=await h.getDirectoryHandle(v,{create:true}),w=await(await d.getFileHandle(n[0],{create:true})).createWritable();await w.write(b);await w.close();return true}
async function oterL(h,p){const[,v,n]=p.split('/'),d=await h.getDirectoryHandle(v);await d.removeEntry(n);for await(const _ of d.keys())return;await h.removeEntry(v)}
async function fichiers(c){
  const r=await gh(c,'/git/trees/HEAD?recursive=1');if(r.status==404||r.status==409)return;if(!r.ok)throw Error('La liste des voyages n’a pas pu être lue. GitHub a répondu '+r.status+'.');
  const R=new Map((await r.json()).tree.filter(x=>x.type=='blob'&&x.path.startsWith(RAC)&&XLS.test(x.path)).map(x=>[x.path,x.sha])),K=new Map((await copies()).map(x=>[x.p,x])),change=[];
  let h=null,L=null,V=null;try{h=await base('pv-dossier','d','readonly',s=>s.get('d'))}catch{}
  if(await permis(h)){V=await vusF();L=await locaux(h);
    for(const[p,x]of L){const q=R.get(p);if(x.sha==q){V[p]=q;continue}
      // Effacé avec l'option « aussi sur l'ordinateur » : seulement si le fichier n'a pas changé depuis
      if(!q&&D.autres['plan/effaces']?.[1]?.[p]==x.sha){try{await oterL(h,p);delete V[p]}catch{}continue}
      if(!q&&V[p]==x.sha)continue; // effacé du dépôt : ne pas le ramener
      if(q&&V[p]==x.sha)continue; // changé dans le dépôt : recopié plus bas
      if(q&&V[p]!=q&&x.t<=await dateF(c,p))continue; // différent, mais plus vieux que celui du dépôt
      const n=await envoyerF(c,p,x.b,q,x.t);if(K.has(p))change.push(p);R.set(p,n);V[p]=n;K.set(p,{p,sha:n,t:x.t,b:x.b});x.sha=n}
    await garderV(V)}
  for(const[p,sha]of R){if(K.get(p)?.sha==sha)continue;const q=await gh(c,'/git/blobs/'+sha);if(!q.ok)throw Error('Un fichier de voyage n’a pas pu être téléchargé.');
    const b=Uint8Array.from(atob((await q.json()).content.replace(/\s/g,'')),x=>x.charCodeAt(0)).buffer,x={p,sha,t:await dateF(c,p),b};await garderF(x);if(K.has(p))change.push(p);K.set(p,x)}
  for(const p of K.keys())if(!R.has(p)){await oterF(p);K.delete(p)}
  if(L){for(const[p,sha]of R){const l=L.get(p);if(l?l.sha!=sha&&V[p]==l.sha:!V[p])try{if(await ecrireL(h,p,K.get(p).b))V[p]=sha}catch{}}await garderV(V)}
  // Le voyage ouvert a de nouvelles cases : on le relit, sans toucher à la progression
  for(const p of change)g.RECHARGER?.(enFichier(K.get(p)))}
const enFichier=x=>new File([x.b],x.p.split('/').at(-1),{lastModified:x.t});
g.VOYAGES_DEPOT=async()=>{try{return(await copies()).map(x=>({ch:x.p.slice(RAC.length),f:async()=>enFichier(x)}))}catch{return[]}};
g.EFFACER_DEPOT=async(ch,ordi)=>{const c=cfg(),p=RAC+ch,r=await gh(c,url(p)),t=Date.now();
  if(r.status!=404){if(!r.ok)throw Error('GitHub a répondu '+r.status);const sha=(await r.json()).sha,d=await gh(c,url(p),{method:'DELETE',body:txt({message:'Voyage effacé : '+ch,sha})});if(!d.ok)throw Error('GitHub a répondu '+d.status);
    if(ordi)D.autres['plan/effaces']=[t,{...D.autres['plan/effaces']?.[1],[p]:sha}]}
  await oterF(p);const k=cleV(ch.split('/').at(-1));if(k!=ici&&la(k))effacer(D.voyages[k],t);
  ecrire();attente(true);planifier(500);liste()};
g.SYNCHRONISER=()=>synchroniser(false,true);
let cours=null,minut=null;
const occupe=()=>document.activeElement?.matches?.('input,select,textarea')&&!document.activeElement.closest('#p-sync');
function appliquer(R,ouverture){const av=ici&&txt(regrouper(D.voyages[ici]||{})),df=txt(D.autres['plan/defauts']),k0=ici;D=fusionner(D,R);if((ouverture||!la(ici))&&D.courant&&la(D.courant[1]))ici=D.courant[1];if(ouverture&&D.courant?.[1]==='')ici=null;ecrire();
  const e=lireDoc('plan/etat')||null,det={};if(e&&(ici!=k0||ici&&txt(e)!==av))det.etat=e;if(txt(D.autres['plan/defauts'])!==df)det.defauts=D.autres['plan/defauts'][1];
  if(det.etat||det.defauts)g.dispatchEvent(new CustomEvent('voyage:donnees',{detail:det}));liste()}
async function faire(ouverture,main){const c=cfg();if(!c.jeton||!c.depot){if(main)dire('Entre d’abord le dépôt et le jeton dans Réglages.',1);return}
  clearTimeout(minut);minut=null;$('syb').disabled=true;$('syb').textContent='Synchronisation…';
  try{for(let i=0;;i++){const f=await lire(c);
      if(!main)for(let n=0;occupe()&&n<60;n++)await new Promise(r=>setTimeout(r,1000));
      if(f)appliquer(f.d,ouverture);const v=txt(D);if(f&&v===txt(fusionner(f.d,vide())))break;
      const env=txt(fusionner(D,vide())),r=await gh(c,'/contents/'+FICHIER,{method:'PUT',body:txt({message:'Synchronisation',content:b64(env),...(f?{sha:f.sha}:{})})});
      if(r.ok){if(txt(D)!==v)planifier(8000);break}
      if((r.status==409||r.status==422)&&i<3)continue;
      throw Error(r.status==404?'Dépôt introuvable. Vérifie son nom et les droits du jeton.':'GitHub a répondu '+r.status+'. Réessaie plus tard.')}
    await fichiers(c);g.COMPLETER?.();
    try{localStorage.setItem(DERN,Date.now())}catch{}if(!minut)attente(false);dire('')
  }catch(e){dire(e.message,1)}finally{$('syb').disabled=false;$('syb').textContent='Synchroniser';etatS()}}
const synchroniser=(o,m)=>cours=(cours||Promise.resolve()).then(()=>faire(o,m)).catch(()=>{});
function planifier(ms){if(!cfg().jeton)return;clearTimeout(minut);minut=setTimeout(()=>{minut=null;synchroniser()},ms)}

// ---- Interface ----
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function dire(t,er){const p=$('sy-m');if(p){p.textContent=t;p.style.color=er?'var(--red)':''}if($('sye'))$('sye').textContent=er?t:''}
function etatS(){const s=$('sys');if(!s)return;const c=cfg(),d=+localStorage.getItem(DERN),q=localStorage.getItem('pv-attente');
  s.textContent=!c.jeton?'Gardé sur cet appareil seulement. GitHub n’est pas encore relié : voir Réglages.':(d?'Synchronisé '+new Date(d).toLocaleString('fr-CA',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'Pas encore synchronisé')+(q?'. Des changements restent à envoyer.':'.')}
let eff=null;
function liste(){const u=$('sy-v');if(!u)return;const L=Object.entries(D.voyages).filter(([,V])=>V.file?.[1]);
  u.innerHTML=L.length?L.map(([k,V])=>`<div class="li"><span>${E(V.titre?.[1]||V.file[1])}</span>${k==ici?'<b>Ouvert</b>':eff==k?`<span style="flex:none;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end"><b>Effacer pour de bon?</b><button type="button" data-o="${E(k)}">Oui, effacer</button><button type="button" data-x="">Non</button></span>`:`<span style="flex:none;display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-v="${E(k)}">Ouvrir</button><button type="button" data-x="${E(k)}">Effacer</button></span>`}</div>`).join(''):'<p>Aucun voyage pour l’instant.</p>'}
g.addEventListener('DOMContentLoaded',()=>{
  const c=cfg();$('sy-d').value=c.depot;$('sy-j').value=c.jeton;etatS();liste();
  $('syb').onclick=()=>synchroniser(false,true);
  $('sy-f').onsubmit=async e=>{e.preventDefault();const n={depot:$('sy-d').value.trim().replace(/^https:\/\/github\.com\//,'').replace(/\/$/,''),jeton:$('sy-j').value.trim()};
    if(!/^[\w.-]+\/[\w.-]+$/.test(n.depot))return dire('Le dépôt s’écrit : compte/nom-du-dépôt.',1);if(!n.jeton)return dire('Il manque le jeton.',1);
    dire('Vérification…');try{const r=await gh(n,'');if(r.status==404)throw Error('Dépôt introuvable. Vérifie son nom et les droits du jeton.');const j=await r.json();
      if(j.private===false)throw Error('Ce dépôt est public : tout le monde verrait tes données. Rends-le privé, puis recommence.');
      if(j.permissions&&!j.permissions.push)throw Error('Le jeton peut lire le dépôt, mais pas y écrire. Il lui faut « Contents : Read and write ».');
      localStorage.setItem(CFG,txt(n));await synchroniser(true,true);if(!$('sye').textContent)dire('GitHub est relié à cet appareil.')}catch(x){dire(x.message,1)}};
  $('sy-o').onclick=()=>{try{localStorage.removeItem(CFG)}catch{}$('sy-j').value='';etatS();dire('Le jeton est effacé de cet appareil. Tes données restent ici.')};
  $('sy-v').onclick=e=>{const x=e.target.closest('[data-x]'),o=e.target.closest('[data-o]')?.dataset.o;if(x){eff=x.dataset.x||null;liste();return}
    if(o&&o!=ici){eff=null;effacer(D.voyages[o],Date.now());ecrire();attente(true);planifier(8000);liste();return}
    const k=e.target.closest('[data-v]')?.dataset.v;if(!k)return;g.OUVRIR_GARDE(k)}});
g.addEventListener('load',()=>{const d=D.autres['plan/defauts'];if(d)g.dispatchEvent(new CustomEvent('voyage:donnees',{detail:{defauts:d[1]}}));setTimeout(()=>synchroniser(true),300);navigator.storage?.persist?.().catch(()=>{})});
g.addEventListener('online',()=>synchroniser());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(minut){clearTimeout(minut);minut=null;synchroniser()}}else synchroniser()});
})(typeof window=='undefined'?globalThis:window);

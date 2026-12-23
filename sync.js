self.VOYAGE_DEPOT="patricecouillard-code/PlanificationVoyage-Data";
// Données de Planification de Voyage : gardées sur l'appareil, fusionnées avec un dépôt GitHub privé.
// Chaque réglage, case, durée, plein et ligne d'historique porte l'heure de son dernier changement :
// à la fusion, le changement le plus récent l'emporte, élément par élément.
(function(g){
const CLE='pv-donnees',CFG='pv-github',DERN='pv-derniere',FICHIER='planification-voyage.json';
const cop=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x)),txt=x=>JSON.stringify(x);
const ENS=['ticks','ajouts','retires'],MAP=['dur','sleep','fait'],ID={perso:x=>x[0],pleins:x=>x.id},TOUT=['file','titre','at','extra','autre','odo0','gel'];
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
async function lire(c){const r=await gh(c,'/contents/'+FICHIER);if(r.status==404)return null;if(!r.ok)throw Error('GitHub a répondu '+r.status+'. Réessaie plus tard.');
  const j=await r.json();let t=j.content;if(!t&&j.size){const q=await gh(c,'/git/blobs/'+j.sha);if(!q.ok)throw Error('Le fichier de données n’a pas pu être lu.');t=(await q.json()).content}
  let d;try{d=JSON.parse(de64(t||''))}catch{}if(!valide(d))throw Error('Le fichier de données sur GitHub est illisible. Je n’y touche pas, pour ne rien effacer.');return{sha:j.sha,d}}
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
g.addEventListener('load',()=>{const d=D.autres['plan/defauts'];if(d)g.dispatchEvent(new CustomEvent('voyage:donnees',{detail:{defauts:d[1]}}));setTimeout(()=>synchroniser(true),300)});
g.addEventListener('online',()=>synchroniser());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(minut){clearTimeout(minut);minut=null;synchroniser()}}else synchroniser()});
})(typeof window=='undefined'?globalThis:window);

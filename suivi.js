// Page de suivi : ce que voit une personne qui a reçu le lien. Lecture seule, aucune donnée personnelle ici.
// const s=PageSuivi(element); s.montrer(voyage,position); voyage null : aucun partage en cours.
//   voyage {dep,arr,km,trace:[[lon,lat,km]],jours:[{no,a,b,nuit,arrets:[{nom,ville,km,cat,fait}]}]}
//   position {t,phase:'avant'|'route'|'nuit'|'fin',j,k,lon,lat,ville,ici,hors,proch:{nom,km,h},fin:{nom,km,h}}
(g=>{
const css=`.sv{--t:#0b6e74;--f:#07484c;--j:#f2b632;min-height:100%;background:light-dark(#fff,#0f1f22);color:light-dark(#14282b,#e9f1f0);font:16px/1.45 Overpass,system-ui,sans-serif}.sv *{box-sizing:border-box}.sv p,.sv h1,.sv h2,.sv ol{margin:0;padding:0}
.sv header{background:var(--t);color:#fff;padding:20px max(16px,calc(50% - 440px)) 22px}.sv main{padding:20px max(16px,calc(50% - 440px)) 40px}
.sv h1{font-size:clamp(20px,5.4vw,26px);line-height:1.2;font-weight:800;color:#fff}.sv h2{font-size:20px;font-weight:800;margin:26px 0 6px}.sv .et{font-size:clamp(24px,7vw,34px);line-height:1.15;font-weight:800;margin:14px 0 4px;color:#fff}.sv .maj{font-size:15px}.sv .al{background:var(--j);color:#2a1d00;font-weight:700;border-radius:10px;padding:10px 14px;margin-top:12px}
.sv .ra{position:relative;height:12px;border-radius:7px;background:var(--f);margin:18px 13px 8px}.sv .ra i{position:absolute;inset:0 auto 0 -13px;border-radius:7px;background:var(--j)}.sv .ra em{position:absolute;top:50%;width:26px;height:26px;margin:-13px;border-radius:50%;background:#fff;border:6px solid var(--j)}.sv .ra~p{display:flex;justify-content:space-between;gap:16px;font-size:15px}
.sv .ca{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}.sv .ca div{background:light-dark(#eef5f4,#1a3034);border-radius:12px;padding:14px 16px}.sv .ca span{font-size:15px;opacity:.85}.sv .ca b{display:block;font-size:19px;line-height:1.3;overflow-wrap:anywhere}
.sv svg{display:block;width:100%;height:auto;border-radius:12px;background:light-dark(#b9dbe0,#0a2c33);margin-top:16px}.sv a{display:inline-flex;align-items:center;min-height:46px;margin-top:10px;padding:0 18px;border-radius:8px;background:var(--f);color:#fff;font-weight:700;text-decoration:none}.sv a:focus-visible{outline:3px solid var(--j);outline-offset:2px}
.sv ol{list-style:none}.sv li{display:flex;gap:12px;align-items:baseline;padding:11px 0;border-top:1px solid light-dark(#d5e2e1,#2c484c)}.sv li>b{flex:1;overflow-wrap:anywhere}.sv li>b small{display:block;font-size:15px;font-weight:400;opacity:.85}.sv li>span{text-align:right;font-size:15px}.sv li.ok{opacity:.65}`;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KM=k=>Math.round(k).toLocaleString('fr-CA')+' km',
  H=t=>{const d=new Date(t);return d.getHours()+' h '+String(d.getMinutes()).padStart(2,'0')},
  DU=m=>m<60?m+' min':m<1440?Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''):Math.floor(m/1440)+(m<2880?' jour':' jours');
const VIEUX=20; // minutes sans nouvelles avant d'avertir
let fond=null;
function carte(V,P,F){const T=V.trace;if(!T?.length)return'';
  const la=T.map(p=>p[1]),m=(Math.min(...la)+Math.max(...la))/2,c=Math.cos(m*Math.PI/180),X=p=>p[0]*c,Y=p=>-p[1],xs=T.map(X),ys=T.map(Y);
  let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const pad=Math.max(x1-x0,y1-y0)*.07;x0-=pad;x1+=pad;y0-=pad;y1+=pad;const minH=(x1-x0)*.5,minW=(y1-y0)*.9;if(y1-y0<minH){const d=(minH-y1+y0)/2;y0-=d;y1+=d}if(x1-x0<minW){const d=(minW-x1+x0)/2;x0-=d;x1+=d}
  const k=800/(x1-x0),hh=(y1-y0)*k,q=p=>[(X(p)-x0)*k,(Y(p)-y0)*k],d=L=>'M'+L.map(p=>q(p).map(v=>v.toFixed(1)).join(' ')).join('L'),
    vis=L=>{let a=1/0,b=-1/0,e=1/0,f=-1/0;for(const p of L){const[x,y]=q(p);a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);f=Math.max(f,y)}return b>0&&a<800&&f>0&&e<hh};
  const S=F?F.etats.filter(vis).map(L=>`<path d="${d(L)}Z" style="fill:light-dark(#f7faf8,#17343a);stroke:light-dark(#b8c9c8,#31545a)"/>`).join('')+F.lacs.filter(vis).map(L=>`<path d="${d(L)}Z" style="fill:light-dark(#b9dbe0,#0a2c33)"/>`).join(''):'';
  const fait=P?.k!=null?T.filter(p=>p[2]<=P.k):[],pos=P?.lon!=null?[P.lon,P.lat]:null;if(pos&&!P.hors)fait.push(pos);
  const A=V.jours.flatMap(j=>j.arrets).map(a=>{const i=T.findIndex(p=>p[2]>=a.km),p=T[i<0?T.length-1:i],[x,y]=q(p);return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${a.fait?'#7fa3a5':'#1b5fb0'}" stroke="#fff" stroke-width="3"><title>${E(a.nom)}</title></circle>`}).join('');
  const nom=(p,t,bas)=>{const[x,y]=q(p),dr=x>560;return`<circle cx="${x}" cy="${y}" r="9" fill="#07484c" stroke="#fff" stroke-width="3"/><text x="${dr?x-4:x+4}" y="${bas?y+38:y-20}" text-anchor="${dr?'end':'start'}" style="font:700 25px Overpass,sans-serif;fill:light-dark(#14282b,#f1f7f6);paint-order:stroke;stroke:light-dark(#f7faf8,#17343a);stroke-width:6px;stroke-linejoin:round">${E(t.split(',')[0])}</text>`};
  const z=pos&&q(pos);return`<svg viewBox="0 0 800 ${hh.toFixed(0)}" role="img" aria-label="Carte du trajet et position">${S}<path d="${d(T)}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="${d(T)}" fill="none" stroke="#d8857b" stroke-width="6" stroke-linejoin="round"/>${fait.length>1?`<path d="${d(fait)}" fill="none" stroke="#c62f22" stroke-width="6" stroke-linejoin="round"/>`:''}${A}${nom(T[0],V.dep,la[0]<m)}${nom(T.at(-1),V.arr,la.at(-1)<m)}${z?`<circle cx="${z[0]}" cy="${z[1]}" r="26" fill="#1a73e8" opacity=".28"/><circle class="moi" cx="${z[0]}" cy="${z[1]}" r="13" fill="#1a73e8" stroke="#fff" stroke-width="4"/>`:''}</svg>`}
g.PageSuivi=el=>{let V=null,P=null,vu=false;
  if(!document.getElementById('sv-css')){const s=document.createElement('style');s.id='sv-css';s.textContent=css;document.head.append(s)}
  el.classList.add('sv');
  function dessiner(){
    if(!vu){el.innerHTML='<header><h1>Suivi du trajet</h1><p class="et">Chargement…</p></header>';return}
    if(!V){el.innerHTML='<header><h1>Suivi du trajet</h1><p class="et">Aucun partage en cours</p><p class="maj">Le partage n’est pas commencé, ou il est terminé.</p></header>';return}
    const p=P||{phase:'avant',j:0},min=p.t?Math.max(0,Math.floor((Date.now()-p.t)/6e4)):null,k=p.phase=='fin'?V.km:p.k||0,pc=Math.max(0,Math.min(100,k/V.km*100)),j=V.jours[p.j]||V.jours[0],n=V.jours.length;
    const et=p.phase=='avant'?'Pas encore parti':p.phase=='fin'?'Arrivé à destination':p.phase=='nuit'?'Arrêté pour la nuit':p.ici?'À un arrêt':'En route',ou=p.phase=='nuit'?p.lieu:p.phase=='route'?p.ici||(p.ville?'Près de '+p.ville:''):'';
    const es=p.essai?'<p class="al"><b>Essai</b> : la position est simulée, ce n’est pas un vrai déplacement.</p>':'',al=p.phase=='route'&&min>=VIEUX?`Pas de nouvelles depuis ${DU(min)}. L’appli est peut-être fermée ou sans réseau.`:p.phase=='route'&&p.hors?`En dehors du trajet prévu, à ${KM(p.hors)}.`:'';
    const ca=p.phase!='route'?'':(p.proch?`<div><span>Prochain arrêt</span><b>${E(p.proch.nom)}</b><p>Vers ${H(p.proch.h)}, dans ${KM(p.proch.km)}</p></div>`:'')+(p.fin?`<div><span>Arrivée prévue${n>1?' aujourd’hui':''}</span><b>${E(p.fin.nom)}</b><p>Vers ${H(p.fin.h)}, dans ${KM(p.fin.km)}</p></div>`:'');
    const li=(j?.arrets||[]).map(a=>{const ok=a.fait||p.phase=='nuit'||p.phase=='fin'||p.phase=='route'&&p.k>a.km+.7;return`<li${ok?' class="ok"':''}><b>${E(a.nom)}<small>${E(a.ville)}</small></b><span>${a.fait?'Fait':ok?'Passé':'Km '+Math.round(a.km)}</span></li>`}).join('');
    el.innerHTML=`<header><h1>${E(V.dep.split(',')[0])} à ${E(V.arr.split(',')[0])}</h1><p class="et">${et}</p>${ou?`<p><b>${E(ou)}</b></p>`:''}${min!=null?`<p class="maj">Dernière mise à jour à ${H(p.t)}${min?`, il y a ${DU(min)}`:', à l’instant'}.</p>`:''}${es}${al?`<p class="al" role="status">${al}</p>`:''}
      <div class="ra" role="progressbar" aria-label="Progression du voyage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pc)}"><i style="width:calc(${pc}% + 13px)"></i><em style="left:${pc}%"></em></div><p><b>${Math.round(pc)} %</b><span>${KM(k)} sur ${KM(V.km)}${n>1?`, jour ${j.no} sur ${n}`:''}</span></p></header>
      <main>${ca?`<div class="ca">${ca}</div>`:''}${carte(V,p,fond)}${p.lon!=null&&p.phase!='avant'?`<a href="https://www.google.com/maps/search/?api=1&query=${+p.lat.toFixed(5)},${+p.lon.toFixed(5)}" target="_blank" rel="noopener">Voir la position dans Google Maps</a>`:''}${li?`<h2>${n>1?`Arrêts du jour ${j.no}`:'Arrêts'}</h2><ol>${li}</ol>`:''}</main>`}
  dessiner();fetch('fond.json').then(r=>r.json()).then(f=>{fond=f;if(V)dessiner()}).catch(()=>{});
  const h=setInterval(()=>{if(V)dessiner()},3e4);
  return{erreur(t){el.innerHTML=`<header><h1>Suivi du trajet</h1><p class="et">Pas de réponse</p><p class="maj">${E(t)}</p></header>`},montrer(v,p){vu=true;V=v;P=p;dessiner()},fermer(){clearInterval(h);el.innerHTML=''}}};
})(self);

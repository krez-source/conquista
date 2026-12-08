// ===================== MI DECK LEGACY: mazo propio con cartas de todas las facciones =====================
// 18 cartas (v719; antes 17): 1 orbe, 7 legendarias (1 de cada; la runa cuenta como legendaria) y 10 normales (hasta 2 de cada). Solo 1 runa, 1 legendaria que cura y 1 que pone bendiciones.
// Una misma carta (mismo código) solo puede venir de UNA facción (p. ej. no Comandante de la Luz y de la Oscuridad a la vez).
// Hasta MYD_SLOTS mazos con nombre: localStorage 'lgc:mydecks' = {sel, list:[{name, cards:[{t,sk}]}]} (y en tu cuenta). El viejo 'lgc:mydeck' pasa al mazo 1.
// En partida: S.myd = {lado: mazo}; cada pieza lleva su facción en p.sk y p.my=1 (applyFac no la convierte).
// Se carga después de rapido.js.
const MYD_MAX={F:1,L:7,N:10},MYD_N=18,MYD_SLOTS=5;
PREFK.push('lgc:mydeck','lgc:mydecks');
const mydKind=t=>t==='F'?'F':ISLEG(t)?'L':'N';
const mydCap=t=>t==='F'||ISLEG(t)?1:2;
const mydFacs=()=>FACS.filter(f=>!f[3]).map(f=>f[0]);
const mydCards=f=>[...ORDF(f)].reverse().filter(t=>t!=='Db'&&T[t]);
function mydAll(){let a=null;try{a=JSON.parse(localStorage.getItem('lgc:mydecks'))}catch(e){}
  if(!a||!Array.isArray(a.list)){let old=[];try{old=JSON.parse(localStorage.getItem('lgc:mydeck'))||[]}catch(e){}a={sel:0,list:[{name:'Mazo 1',cards:Array.isArray(old)?old:[]}]}}
  for(let i=0;i<MYD_SLOTS;i++){const x=a.list[i]=a.list[i]||{};x.name=String(x.name||'Mazo '+(i+1)).slice(0,24);x.cards=(Array.isArray(x.cards)?x.cards:[]).filter(z=>z&&T[z.t]&&z.sk)}
  a.list.length=MYD_SLOTS;if(!(a.sel>=0&&a.sel<MYD_SLOTS))a.sel=0;return a}
function mydStore(a){try{localStorage.setItem('lgc:mydecks',JSON.stringify(a))}catch(e){}}
const mydLoad=i=>{const a=mydAll();return a.list[i==null?a.sel:i].cards};
// mazo elegido en cada fila de la elección de facciones (si no, el último que tocaste en el creador)
const MYDROW={};const mydPick=rk=>{const a=mydAll();let i=MYDROW[rk];if(i==null||!mydFull(a.list[i].cards)){i=mydFull(a.list[a.sel].cards)?a.sel:a.list.findIndex(x=>mydFull(x.cards))}return i<0?a.sel:i};
// legendarias que curan y que bendicen: solo 1 de cada grupo por mazo (y solo 1 runa)
const MYD_ROLE={cura:['H','Rq','Dh','Ms','Ns','Bk','Re','Ce','Md'],bend:['Br','Dz','Sc','Sl','Lm','Zk','Ka','Du','Ep']},MYD_RN={cura:'que cura',bend:'que pone bendiciones'};
const mydRole=t=>MYD_ROLE.cura.includes(t)?'cura':MYD_ROLE.bend.includes(t)?'bend':null;
const mydRoleOk=d=>['cura','bend'].every(r=>d.filter(z=>mydRole(z.t)===r).length<=1)&&d.filter(z=>z.t==='B').length<=1;
const mydFull=d=>d.length===MYD_N&&d.filter(z=>z.t==='F').length===1&&mydRoleOk(d);
const mydFac=d=>{const o=(d||mydLoad()).find(z=>z.t==='F');return o?o.sk:'blue'};
// se puede jugar con el mazo: completo y en el modo Normal (18 cartas)
const mydOk=()=>mydAll().list.some(x=>mydFull(x.cards))&&FASTD&&!RAPM;
function mydWhyNot(d,z){const k=mydKind(z.t),nk=d.filter(q=>mydKind(q.t)===k).length;
  if(nk>=MYD_MAX[k])return k==='F'?'Ya tienes un orbe':k==='L'?'Ya tienes 7 legendarias':'Ya tienes 10 normales';
  if(z.t==='B'&&d.some(q=>q.t==='B'))return'Solo se puede llevar una runa';
  {const r=mydRole(z.t),o=r&&d.find(q=>mydRole(q.t)===r);if(o)return`Solo una legendaria ${MYD_RN[r]} (ya llevas ${N(o.t,o.sk)})`}
  if(d.some(q=>q.t===z.t&&q.sk!==z.sk))return'Ya llevas esa carta de otra facción';
  if(d.filter(q=>q.t===z.t).length>=mydCap(z.t))return ISLEG(z.t)?'Las legendarias van 1 de cada':'Máximo 2 de cada normal';
  return null}
// ---- en partida ----
// online: el mazo va en la partida como myd_red / myd_blue
const MYD=V=>{try{return typeof S!=='undefined'&&S&&(S.myd&&S.myd[V]||S['myd_'+V])||null}catch(e){return null}};
const mydTypes=V=>{const d=MYD(V)||[],o=t=>t==='F'?0:t==='B'?1:ISLEG(t)?2:3;return[...new Set(d.map(z=>z.t))].sort((a,b)=>o(a)-o(b))};
const mydCount=(V,t)=>(MYD(V)||[]).filter(z=>z.t===t).length;
const mydSk=(V,t)=>{const z=(MYD(V)||[]).find(q=>q.t===t);return z?z.sk:FV(V)};
// al elegir «Mi Deck»: la facción del lado es la del orbe del mazo
function mydPre(o,keys){const m={};for(const k of keys){m[k]=o[k]==='my'?mydLoad(mydPick(k)).slice():null;if(m[k])o[k]=mydFac(m[k])}return m}
function mydPost(sd,mine,foe){if(!mine&&!foe)return;S.myd={};if(mine)S.myd[sd.my]=mine;if(foe)S.myd[other(sd.my)]=foe}
{const cap0=capLeft;capLeft=function(t,pl){let V=null;try{V=viewer()}catch(e){}const d=V&&!ADVD?MYD(V):null;if(!d)return cap0(t,pl);
  if(Object.values(pl).reduce((a,b)=>a+b,0)>=DK())return 0;return Math.max(0,mydCount(V,t)-(pl[t]||0))}}
{const de0=deckErr;deckErr=function(dr){let V=null;try{V=viewer()}catch(e){}const d=V&&!ADVD?MYD(V):null;if(!d)return de0(dr);
  const m={},e=[];Object.values(dr).forEach(t=>m[t]=(m[t]||0)+1);const n=Object.values(dr).length;if(n>DK())e.push(`hay ${n} cartas y el máximo es ${DK()}`);
  for(const t in m)if(m[t]>mydCount(V,t))e.push(`${N(t,mydSk(V,t))} no está en tu mazo${mydCount(V,t)?' tantas veces':''}`);return e.join(' · ')}}
// ---- botón en la elección de facciones ----
function mydBtn(rk,on){const d=mydLoad(mydPick(rk)),ok=mydOk(),lead=d.find(z=>z.t!=='F'&&ISLEG(z.t))||d[0];
  const why=!mydAll().list.some(x=>mydFull(x.cards))?'No tienes ningún mazo completo (crea uno en Mi Deck Legacy)':!FASTD||RAPM?'Mi Deck solo se juega en el modo Normal':'';
  return`<button class="ft myd ${on==='my'?'on':''}" style="--fc:#d8b45a" data-r="${rk}" data-f="my" ${ok?'':'disabled'} title="${why||'Mi Deck'}"><img src="ui/mideck.webp" alt=""><span>Mi Deck</span></button>`}
function mydBig(who,rk){const a=mydAll(),i=mydPick(rk),d=a.list[i].cards,lead=d.find(z=>z.t!=='F'&&ISLEG(z.t))||d[0];
  return`<div class="fpb" style="--fc:#d8b45a"><div class="fpi"><img src="ui/mideck.webp" alt="" style="object-fit:contain"></div><b>${a.list[i].name.replace(/[<>&"]/g,'')}</b><small>Mi Deck · ${d.length}/${MYD_N} cartas</small><em>${who}</em></div>`}
// debajo de la fila, con «Mi Deck» elegido: qué mazo usar (solo los completos)
function mydChips(rk){const a=mydAll(),i0=mydPick(rk);return`<div class="mydc">${a.list.map((x,i)=>`<button data-md="${rk}" data-i="${i}" class="${i===i0?'on':''}" ${mydFull(x.cards)?'':'disabled'} title="${mydFull(x.cards)?'Jugar con este mazo':'Incompleto'}">${x.name.replace(/[<>&`"]/g,'')} · ${x.cards.length}/${MYD_N}</button>`).join('')}</div>`}
// partida online: botones «Mi Deck» (uno por mazo completo) al elegir bando
function mydSeatBtns(){const a=mydAll(),ok=a.list.map((x,i)=>({x,i})).filter(o=>mydFull(o.x.cards));
  if(!ok.length||!FASTD||RAPM)return`<button class="btn-gold" disabled title="${!ok.length?'No tienes ningún mazo completo (crea uno en Mi Deck Legacy)':'Mi Deck solo se juega en el modo Normal'}">Mi Deck</button>`;
  return ok.map(o=>`<button class="btn-gold" data-om="${o.i}" title="Jugar con tu mazo">Mi Deck<small style="display:block;font-size:10px;opacity:.85">${o.x.name.replace(/[<>&`\"]/g,'')}</small></button>`).join('')}
// ---- creador de mazo ----
{const st=document.createElement('style');st.textContent=`
.mydk{position:fixed;inset:0;z-index:60;background:#000d;display:flex;align-items:center;justify-content:center;padding:14px}
.mydk .box{width:min(1280px,100%);height:min(860px,100%);display:flex;flex-direction:column;gap:10px;padding:16px 18px}
.mydk .hd{display:flex;align-items:center;gap:12px}.mydk .hd h2{margin:0;flex:1}.mydk .hd .cnt{font-weight:700;color:var(--gold,#d8b45a)}
.mydk .bd{flex:1;min-height:0;display:flex;gap:14px}
.mydk .dk{width:330px;flex:none;overflow:auto;border:1px solid #d8b45a55;border-radius:10px;padding:10px;background:#0008;transition:box-shadow .15s}
.mydk .dk.ov,.mydk .cat.ov{box-shadow:0 0 0 2px #d8b45a,0 0 24px #d8b45a66}
.mydk .sec{font:600 12px Cinzel,serif;letter-spacing:.08em;color:#d8b45a;margin:8px 2px 4px;display:flex;justify-content:space-between}
.mydk .sl{display:flex;align-items:center;gap:8px;height:42px;margin:3px 0;padding:3px 6px;border-radius:7px;background:#ffffff0c;border:1px solid #ffffff14}
.mydk .sl.e{border-style:dashed;background:transparent;color:#fff4;font-size:12px;justify-content:center}
.mydk .sl img{height:36px;width:24px;object-fit:cover;border-radius:3px;background:#0006}.mydk .sl b{flex:1;font-size:13px;line-height:1.1}.mydk .sl small{display:block;font-weight:400;font-size:11px;opacity:.65}
.mydk .sl button{padding:2px 8px;min-width:0;font-size:14px;line-height:1}
.mydk .sl[draggable=true]{cursor:grab}
.mydk .cat{flex:1;overflow:auto;border:1px solid #ffffff18;border-radius:10px;padding:6px 10px;background:#0006}
.mydk .fh{position:sticky;top:-6px;z-index:2;background:#0c0a10ee;padding:8px 4px 6px;font:700 15px Cinzel,serif;letter-spacing:.06em;color:var(--fc,#d8b45a);border-bottom:1px solid #ffffff14;margin-bottom:6px}
.mydk .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px;margin-bottom:12px}
.mydk .cc{position:relative;padding:4px;border-radius:8px;background:#ffffff08;border:1px solid #ffffff14;cursor:grab;text-align:center;font-size:11px;line-height:1.15;color:#eee;user-select:none}
.mydk .cc:hover{border-color:#d8b45a99;background:#d8b45a14}.mydk .cc.no{opacity:.35;cursor:not-allowed}
.mydk .cc img{width:100%;aspect-ratio:2/3;object-fit:cover;background:#0006;display:block;border-radius:5px;margin-bottom:3px;pointer-events:none}
.mydk .cc .tg{position:absolute;top:6px;left:6px;font-size:10px;padding:1px 5px;border-radius:4px;background:#000b;color:#d8b45a}
.mydk .cc .ct{position:absolute;top:6px;right:6px;font-size:11px;font-weight:700;padding:1px 6px;border-radius:9px;background:#d8b45a;color:#000}
.mydk .ft2{display:flex;gap:6px;flex-wrap:wrap}.mydk .ft2 button{padding:4px 10px;font-size:12px}
.mydk .tip{position:fixed;z-index:70;width:330px;max-height:80vh;overflow:hidden;pointer-events:none;padding:10px 12px;border-radius:10px;background:#0d0b12f4;border:1px solid var(--fc,#d8b45a);box-shadow:0 10px 30px #000c,0 0 18px color-mix(in srgb,var(--fc,#d8b45a) 35%,transparent);font-size:12.5px;line-height:1.35;color:#eee;display:none}
.mydk .tip h4{margin:0 0 2px;font:700 15px Cinzel,serif;color:var(--fc,#d8b45a)}.mydk .tip .st{opacity:.8;margin-bottom:6px}.mydk .tip .mv{opacity:.75;margin-top:6px;font-size:11.5px}.mydk .tip .wn{color:#ff9a7a;margin-top:6px}
.mydk .tip .ab{margin:4px 0}
.mydk .ms{min-height:1.2em;font-size:13px;color:#ff9a7a;text-align:center}
.ft.myd img{object-fit:cover}
.mydc{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0 2px}.mydc button{padding:4px 10px;font-size:12px}.mydc button.on{border-color:#d8b45a;background:#d8b45a33;color:#fff}
.mydk .tabs{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.mydk .tabs button{padding:5px 10px;font-size:12px}.mydk .tabs button.on{border-color:#d8b45a;background:#d8b45a33;color:#fff}.mydk .tabs small{opacity:.7;margin-left:4px}
.mydk .tabs input{width:170px;padding:5px 8px;font-size:13px}`;document.head.appendChild(st)}
// miniaturas: se dibujan poco a poco (cada una tarda) y se guardan para la próxima vez
const MYDT={};let MYDG=0;
const mydImg=(t,f)=>`<img data-lz="${t}|${f}" src="${MYDT[t+'|'+f]||'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'}" alt="">`;
function mydLazy(root){const g=++MYDG,L=[...root.querySelectorAll('img[data-lz]')].filter(i=>!MYDT[i.dataset.lz]);let k=0;
  const step=()=>{if(g!==MYDG||!root.isConnected)return;const t0=performance.now();
    while(k<L.length&&performance.now()-t0<25){const i=L[k++],key=i.dataset.lz;if(!MYDT[key]){const[t,f]=key.split('|');try{MYDT[key]=thumb(t,f,false)}catch(e){MYDT[key]=''}}
      root.querySelectorAll(`img[data-lz="${key}"]`).forEach(x=>{if(MYDT[key])x.src=MYDT[key]})}
    if(k<L.length)setTimeout(step,0)};setTimeout(step,0)}
function mydOpen(){const A=mydAll();let cur=A.sel,d=A.list[cur].cards,msg='';const mydSave=dd=>{A.list[cur].cards=dd;A.sel=cur;mydStore(A)};const esc=s=>String(s).replace(/[<>&"]/g,'');const ov=document.createElement('div');ov.className='mydk pe';
  const nm=z=>N(z.t,z.sk),fn=f=>(FACS.find(x=>x[0]===f)||[])[1]||f;
  const add=z=>{const w=mydWhyNot(d,z);if(w){msg=w;draw();return}d.push(z);msg='';mydSave(d);try{sfx.select()}catch(e){}draw()};
  const del=i=>{d.splice(i,1);msg='';mydSave(d);draw()};
  const slots=(k,lbl)=>{const L=d.map((z,i)=>({z,i})).filter(o=>mydKind(o.z.t)===k).sort((a,b)=>a.z.sk.localeCompare(b.z.sk)||a.z.t.localeCompare(b.z.t)),n=MYD_MAX[k];
    let h=`<div class="sec"><span>${lbl}</span><span>${L.length}/${n}</span></div>`;
    for(const o of L)h+=`<div class="sl" draggable="true" data-i="${o.i}" style="border-left:3px solid ${GLOWC[o.z.sk]||'#d8b45a'}">${mydImg(o.z.t,o.z.sk)}<b>${nm(o.z)}<small>${fn(o.z.sk)}</small></b><button data-x="${o.i}" title="Quitar">×</button></div>`;
    for(let j=L.length;j<n;j++)h+=`<div class="sl e">Arrastra aquí ${k==='F'?'un orbe':k==='L'?'una legendaria':'una normal'}</div>`;return h};
  const draw=()=>{const sc=ov.querySelector('.cat')?ov.querySelector('.cat').scrollTop:0,sd=ov.querySelector('.dk')?ov.querySelector('.dk').scrollTop:0;
    ov.innerHTML=`<div class="menu-card glass box"><div class="hd"><h2>Mi Deck Legacy</h2><span class="cnt">${d.length}/${MYD_N} cartas</span></div>
      <div class="tabs">${A.list.map((x,i)=>`<button data-sl="${i}" class="${i===cur?'on':''}">${esc(x.name)}<small>${x.cards.length}/${MYD_N}</small></button>`).join('')}<input id="mydNm" maxlength="24" value="${esc(A.list[cur].name)}" title="Nombre del mazo" aria-label="Nombre del mazo">
      <div class="ft2">${mydFacs().map(f=>`<button data-go="${f}" style="border-color:${GLOWC[f]||'#d8b45a'}">${fn(f)}</button>`).join('')}</div></div>
      <div class="note" style="margin:0">Arrastra cartas de la derecha a tu mazo (o haz clic en ellas). Para quitar una, arrástrala fuera o pulsa ×. 1 orbe, 7 legendarias (1 de cada; la runa cuenta como legendaria) y 10 normales (hasta 2 de cada). Solo 1 runa, 1 legendaria que cura y 1 que pone bendiciones. Puedes mezclar facciones; una misma carta solo de una facción. Se juega en el modo Normal eligiendo «Mi Deck».</div>
      <div class="bd"><div class="dk" id="mydDk">${slots('F','Orbe')}${slots('L','Legendarias')}${slots('N','Normales')}</div>
      <div class="cat" id="mydCat">${mydFacs().map(f=>`<div class="fh" id="myf_${f}" style="--fc:${GLOWC[f]||'#d8b45a'}">${fn(f)}</div><div class="gr">${mydCards(f).map(t=>{const z={t,sk:f},w=mydWhyNot(d,z),c=d.filter(q=>q.t===t&&q.sk===f).length;
        return`<div class="cc${w?' no':''}" draggable="${w?'false':'true'}" data-t="${t}" data-f="${f}" data-w="${w||''}">${c?`<span class="ct">${c}/${mydCap(t)}</span>`:''}<span class="tg">${t==='F'?'Orbe':t==='B'?'Runa':mydRole(t)==='cura'?'Leg. · Cura':mydRole(t)==='bend'?'Leg. · Bendice':ISLEG(t)?'Leg.':'×2'}</span>${mydImg(t,f)}${N(t,f)}</div>`}).join('')}</div>`).join('')}</div></div>
      <div class="ms">${msg}</div>
      <div class="gbtn"><button id="mydClr">Vaciar</button><button class="btn-gold" id="mydOk">${mydFull(d)?'Listo':'Guardar y salir'}</button></div></div>`;
    const cat=ov.querySelector('.cat'),dk=ov.querySelector('.dk');cat.scrollTop=sc;dk.scrollTop=sd;
    ov.querySelectorAll('.cc').forEach(b=>{const z={t:b.dataset.t,sk:b.dataset.f};b.onclick=()=>add(z);b.ondragstart=e=>{e.dataTransfer.setData('text/plain','add:'+z.t+'|'+z.sk);e.dataTransfer.effectAllowed='copy'}});
    ov.querySelectorAll('.sl[draggable=true]').forEach(b=>{b.ondragstart=e=>{e.dataTransfer.setData('text/plain','del:'+b.dataset.i);e.dataTransfer.effectAllowed='move'}});
    // descripción al pasar el ratón por una carta (de la lista o del mazo)
    const tip=document.createElement('div');tip.className='tip';ov.appendChild(tip);
    const tipShow=(el,t,f,w)=>{tip.style.setProperty('--fc',GLOWC[f]||'#d8b45a');const th=T[t];
      tip.innerHTML=`<h4>${N(t,f)}</h4><div class="st">${fn(f)} · ${t==='F'?'Orbe':t==='B'?'Runa (legendaria, solo 1)':mydRole(t)==='cura'?'Legendaria que cura (solo 1 por mazo)':mydRole(t)==='bend'?'Legendaria que bendice (solo 1 por mazo)':ISLEG(t)?'Legendaria':'Normal'}${t==='F'?' · ♥ '+th.hp:t==='B'?'':' · ⚔ '+th.r+' · ♥ '+th.hp}</div>${DESC2(t,f)}<div class="mv"><b>Movimiento:</b> ${MOVE(t)}</div>${w?`<div class="wn">${w}</div>`:''}`;tip.style.display='block'};
    const tipMove=e=>{const W=tip.offsetWidth,H=tip.offsetHeight;let x=e.clientX+18,y=e.clientY+14;if(x+W>innerWidth-8)x=e.clientX-W-18;if(y+H>innerHeight-8)y=Math.max(8,innerHeight-H-8);tip.style.left=x+'px';tip.style.top=y+'px'};
    ov.querySelectorAll('.cc').forEach(b=>{b.onmouseenter=e=>{tipShow(b,b.dataset.t,b.dataset.f,b.dataset.w);tipMove(e)};b.onmousemove=tipMove;b.onmouseleave=()=>tip.style.display='none'});
    ov.querySelectorAll('.sl[data-i]').forEach(b=>{const z=d[+b.dataset.i];if(!z)return;b.onmouseenter=e=>{tipShow(b,z.t,z.sk,'');tipMove(e)};b.onmousemove=tipMove;b.onmouseleave=()=>tip.style.display='none'});
    ov.querySelectorAll('.cc,.sl').forEach(b=>b.addEventListener('dragstart',()=>tip.style.display='none'));
    ov.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>del(+b.dataset.x));
    /* PRUEBA (lo pidió David, 8-dic-2026): en el móvil, tocar una carta abre su ficha (dibujo arriba, descripción abajo);
       para meterla en el mazo se mantiene el dedo un momento sobre ella y se arrastra hasta el mazo (deslizar rápido mueve la lista) */
    if(typeof MOVIL!=='undefined'&&MOVIL){
      const ficha=(t,f,w,iDel)=>{const th=T[t];let big='';try{big=bigImg(t,f)}catch(e){}if(!big)big=MYDT[t+'|'+f]||'';
        const z=document.createElement('div');z.className='mydz';z.style.setProperty('--fc',GLOWC[f]||'#d8b45a');
        z.innerHTML=`<div class="zb"><img src="${big}" alt=""><div class="zt"><h4>${N(t,f)}</h4><div class="st">${fn(f)} · ${t==='F'?'Orbe':t==='B'?'Runa (legendaria, solo 1)':mydRole(t)==='cura'?'Legendaria que cura (solo 1 por mazo)':mydRole(t)==='bend'?'Legendaria que bendice (solo 1 por mazo)':ISLEG(t)?'Legendaria':'Normal'}${t==='F'?' · ♥ '+th.hp:t==='B'?'':' · ⚔ '+th.r+' · ♥ '+th.hp}</div>${DESC2(t,f)}<div class="mv"><b>Movimiento:</b> ${MOVE(t)}</div>${w?`<div class="wn">${w}</div>`:''}</div>
          <div class="zg">${iDel!=null?'<button class="btn-red" data-zq>Quitar del mazo</button>':w?'':'<button class="btn-gold" data-za>Añadir al mazo</button>'}<button data-zc>Cerrar</button></div></div>`;
        ov.appendChild(z);try{sfx.select()}catch(e){}
        z.onclick=e=>{if(e.target===z||e.target.closest('[data-zc]'))z.remove()};
        const qa=z.querySelector('[data-za]');if(qa)qa.onclick=()=>{z.remove();add({t,sk:f})};
        const qq=z.querySelector('[data-zq]');if(qq)qq.onclick=()=>{z.remove();del(iDel)}};
      ov.querySelectorAll('.sl[data-i]').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-x]'))return;const z=d[+b.dataset.i];if(z)ficha(z.t,z.sk,'',+b.dataset.i)});
      ov.querySelectorAll('.cc').forEach(b=>{b.draggable=false;const t=b.dataset.t,f=b.dataset.f;let tm=null,x0=0,y0=0,gh=null,on=false,lock=0;
        b.onclick=()=>{if(Date.now()<lock)return;ficha(t,f,b.dataset.w,null)};
        const fin=()=>{clearTimeout(tm);tm=null;if(gh){gh.remove();gh=null}dk.classList.remove('ov');on=false};
        b.addEventListener('touchstart',e=>{const p=e.touches[0];x0=p.clientX;y0=p.clientY;clearTimeout(tm);
          tm=setTimeout(()=>{tm=null;on=true;lock=Date.now()+600;try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}
            gh=document.createElement('img');gh.className='mydgh';gh.src=MYDT[t+'|'+f]||'';document.body.appendChild(gh);gh.style.left=(x0-34)+'px';gh.style.top=(y0-50)+'px'},260)},{passive:true});
        b.addEventListener('touchmove',e=>{const p=e.touches[0];if(!on){if(tm&&Math.hypot(p.clientX-x0,p.clientY-y0)>9){clearTimeout(tm);tm=null}return}
          e.preventDefault();gh.style.left=(p.clientX-34)+'px';gh.style.top=(p.clientY-50)+'px';const r=dk.getBoundingClientRect();dk.classList.toggle('ov',p.clientY>=r.top&&p.clientY<=r.bottom&&p.clientX>=r.left&&p.clientX<=r.right)},{passive:false});
        b.addEventListener('touchend',e=>{if(!on){fin();return}const p=e.changedTouches[0],r=dk.getBoundingClientRect(),dentro=p.clientY>=r.top&&p.clientY<=r.bottom&&p.clientX>=r.left&&p.clientX<=r.right;e.preventDefault();lock=Date.now()+600;fin();if(dentro)add({t,sk:f})});
        b.addEventListener('touchcancel',fin);b.addEventListener('contextmenu',e=>e.preventDefault())})}
    const zone=(el,fn2)=>{el.ondragover=e=>{e.preventDefault();el.classList.add('ov')};el.ondragleave=()=>el.classList.remove('ov');el.ondrop=e=>{e.preventDefault();el.classList.remove('ov');fn2(e.dataTransfer.getData('text/plain')||'')}};
    zone(dk,s=>{if(s.startsWith('add:')){const[t,sk]=s.slice(4).split('|');add({t,sk})}});
    zone(cat,s=>{if(s.startsWith('del:'))del(+s.slice(4))});
    ov.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{cur=+b.dataset.sl;d=A.list[cur].cards;A.sel=cur;mydStore(A);msg='';draw()});
    {const ni=ov.querySelector('#mydNm');ni.onchange=()=>{A.list[cur].name=ni.value.trim().slice(0,24)||'Mazo '+(cur+1);mydStore(A);draw()}}
    ov.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const h=ov.querySelector('#myf_'+b.dataset.go);if(h)cat.scrollTop=h.offsetTop-cat.offsetTop});
    {const cb=ov.querySelector('#mydClr');let arm=0,tm=null;   // sin confirm(): en la página publicada las ventanas del navegador están bloqueadas
      cb.onclick=()=>{if(!d.length)return;if(!arm){arm=1;cb.textContent='¿Seguro? Pulsa otra vez';cb.classList.add('btn-red');tm=setTimeout(()=>{arm=0;cb.textContent='Vaciar';cb.classList.remove('btn-red')},3000);return}
        clearTimeout(tm);d=[];msg='';mydSave(d);draw()}}
    mydLazy(ov);ov.querySelector('#mydOk').onclick=()=>{mydSave(d);ov.remove();if(!mydFull(d))toast(`Mazo guardado (${d.length}/${MYD_N}). Complétalo para poder jugar con él.`);else toast('Mazo guardado. Elige «Mi Deck» al escoger facción (modo Normal).')}};
  draw();document.body.appendChild(ov)}

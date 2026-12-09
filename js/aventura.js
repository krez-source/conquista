// ===================== MODO AVENTURA: combates, campo pequeño y mazo =====================
// Todo esto solo se usa dentro del Modo Aventura (ADV/FIELD/ADVD a null fuera de él).
// Campos pequeños: filas r0..r1 y columnas c0..c1 del tablero; z = filas de despliegue de cada bando; bl = obstáculos.
// campos de la historia: justo la fila de 6 cartas; por bando una fila de orbe detrás y otra de cartas delante, y una fila que separa
const ADV_CAMPO={r0:4,r1:8,c0:3,c1:8,z:2,fila:1},ADV_MAX=6;// cartas por bando, además del orbe
const ADV_FIELDS={entreno:ADV_CAMPO,duelo1:ADV_CAMPO,duelo2:ADV_CAMPO};
// mezcla de aspectos: cada carta puede ser de la Luz o de la Oscuridad aunque luche en tu bando
const advMix=a=>a.map((t,i)=>t==='F'?{t}:{t,sk:i%2?'red':'blue'});
// Mazo Básico del jugador: 6 criaturas salvajes
const ADV_SAL_MINE=['Rn','Ec','Ln','Cz','Cu','Pf'].map(t=>({t,sk:'blue'}));
const advRival=a=>a.map(t=>({t,sk:'red'}));
const ADV_BASIC=[['So','blue'],['So','red'],['Te','blue'],['Te','red'],['G','blue'],['G','red'],['R','blue'],['R','red'],['D','blue'],['D','red'],['A','blue'],['A','red'],['Es','blue'],['Es','red'],['Gr','blue'],['Gr','red']].map(([t,sk])=>({t,sk}));
const ADV_FIGHTS={
  entreno:{field:'entreno',foeName:'Desconocido',who:'Desconocido',hints:1,muestraOrbe:1,diff:'estupida',style:'neutra',sub:'Combate de práctica · 6 cartas y un orbe · el orbe rival tiene 10 de vida · gana quien destruya el orbe contrario o acabe con todas sus criaturas.',
    foe:[{t:'F',sk:'blue',hp:10},...advRival(['Si','Si','Al','Al','Lv','Rg'])]},
  duelo1:{field:'duelo1',foeName:'Aldeano',who:'Aldeano',diff:'normal',style:'defensiva',sub:'Combate amistoso · 6 cartas y un orbe · el aldeano juega con calma y protege bien su orbe.',
    foe:[{t:'F'},...advRival(['D','Si','Al','Al','Lv','Rg'])]},
  duelo2:{field:'duelo2',foeName:'Aldeana',who:'Aldeana',diff:'normal',style:'ataque',sub:'Combate amistoso · 6 cartas y un orbe · le encanta competir y va siempre al ataque.',
    foe:[{t:'F'},...advRival(['D','Si','Si','Al','Lv','Rg'])]}};
// listas del combate de la historia (para la bandeja y el panel): tipos sin repetir, su aspecto y el nombre del ejército
const advTipos=L=>[...new Set(L.map(z=>z.t))],advSk=(L,t)=>(L.find(z=>z.t===t)||{}).sk||'blue';
function advEjercito(lado){if(lado!==HUC())return'Ejército de '+ADV.foeName;const n=typeof accName==='function'&&accName();return n?'Ejército de '+String(n).replace(/[<>&"]/g,''):'Tu ejército'}
// «Al azar» en los campos pequeños: las cartas en la fila de delante y el orbe detrás, en el centro
function advAzar(V){draft={};const F=FIELD,del=V==='red'?F.r0+1:F.r1-1,atras=V==='red'?F.r0:F.r1,cols=shuffle(Array.from({length:F.c1-F.c0+1},(_,i)=>F.c0+i));
  const L=shuffle(ADV.mine.filter(z=>z.t!=='F').map(z=>z.t));L.forEach((t,i)=>draft[del+','+cols[i]]=t);draft[atras+','+Math.round((F.c0+F.c1)/2)]='F'}
let ADVCOL=null,ADVDECK=null,ADVV=null,ADVPOOL=[];
const advMine=()=>[{t:'F'},...(ADVDECK||[]).slice(0,ADV_MAX).map(i=>ADVCOL[i])];
// despliegue del rival en su zona: orbe atrás y cerca del centro, tiradores atrás, el resto delante
function advSetup(deck){const F=FIELD,cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inZone('red',r,c))cells.push([r,c]);
  const back=cells.filter(z=>z[0]===F.r0),front=cells.filter(z=>z[0]!==F.r0),used=new Set(),out=[];
  const put=(z,t,sk)=>{if(!z)return;used.add(z+'');out.push({id:'r'+out.length,c:'red',t,r:z[0],x:z[1],sk})},free=L=>shuffle(L.filter(z=>!used.has(z+'')));
  const mid=back.filter(z=>Math.abs(z[1]-(F.c0+F.c1)/2)<=(F.fila?.5:2)),o=deck.find(z=>z.t==='F')||{};put(free(mid.length?mid:back)[0],'F',o.sk);
  if(o.hp&&out[0])out[0].hp=o.hp;if(ADV&&ADV.muestraOrbe&&out[0])out[0].rv=true;
  for(const z of deck){if(z.t==='F')continue;const L=free(!F.fila&&['R','H','G','Ma','Br','Cz','Cu'].includes(z.t)?back:front).concat(free(cells));put(L[0],z.t,z.sk)}
  return out}
// rejilla: solo se ven las casillas del campo (lo de fuera cuenta como muro y no se dibuja)
function advGridMask(){if(typeof GRIDMAT==='undefined'||!GRIDMAT)return;const tx=GRIDMAT.uniforms.mask.value,md=tx.image.data,z=FIELD&&(FIELD.z||2);
  for(let r=0;r<ROWS;r++)for(let c=0;c<12;c++){const t=terr(r,c),i=(r*12+c)*4;md[i]=t==='barr'||t==='mount'||t==='lake'?255:0;md[i+1]=t==='cR'?255:t==='cB'?128:0;
    md[i+2]=FIELD?(t===''&&r<=FIELD.r0+z-1?255:t===''&&r>=FIELD.r1-z+1?128:0):(r<=2?255:r>=ROWS-3?128:0);md[i+3]=255}tx.needsUpdate=true}
// el campo pequeño flotando en el vacío (provisional: luego se cambia por uno hecho en Unreal)
function advVisual(on){if(!R3)return;const sc=R3.scene;
  if(on&&!ADVV){ADVV={hid:[],bg:sc.background,fog:sc.fog};const keep=o=>o===R3.dyn||o.isLight||o.isCamera||(o.material&&o.material===GRIDMAT);
    const has=o=>{let f=false;o.traverse(z=>{if(z!==o&&keep(z))f=true});return f};
    const walk=o=>{for(const ch of o.children){if(keep(ch))continue;if(has(ch))walk(ch);else if(ch.visible){ch.visible=false;ADVV.hid.push(ch)}}};walk(sc);
    sc.background=new THREE.Color(0x0a0714);sc.fog=null;
    const F=FIELD,a=W(F.r0,F.c0),b=W(F.r1,F.c1),w=F.c1-F.c0+1,d=(F.r1-F.r0+1)*CZ,g=new THREE.Group();g.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);
    const stone=new THREE.MeshStandardMaterial({color:0x3a3442,roughness:.9,metalness:.05});
    const slab=new THREE.Mesh(new THREE.BoxGeometry(w+.3,.6,d+.3),stone);slab.position.y=-.3;g.add(slab);
    const top=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({color:0x4a4452,roughness:.85}));top.rotation.x=-Math.PI/2;top.position.y=.002;top.receiveShadow=true;g.add(top);
    const rim=new THREE.MeshStandardMaterial({color:0xc9a24a,emissive:0x6a4a10,emissiveIntensity:.6,metalness:.6,roughness:.4});
    for(const[sx,sz,px,pz]of[[w+.42,.12,0,d/2+.15],[w+.42,.12,0,-d/2-.15],[.12,d+.42,w/2+.15,0],[.12,d+.42,-w/2-.15,0]]){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,.14,sz),rim);m.position.set(px,.02,pz);g.add(m)}
    const M=Math.max(w,d),rock=new THREE.Mesh(new THREE.ConeGeometry(M*.55,M*.9,7),stone);rock.rotation.x=Math.PI;rock.position.y=-.6-M*.45;g.add(rock);
    for(let k=0;k<7;k++){const r2=new THREE.Mesh(new THREE.DodecahedronGeometry(.3+Math.random()*.6),stone);r2.position.set((Math.random()-.5)*(w+8),-1.5-Math.random()*5,(Math.random()-.5)*(d+8));g.add(r2)}
    if(F.boss){// muros finos de piedra negra: un pilar por casilla y tramos que lo unen con los muros vecinos
      const sc=document.createElement('canvas');sc.width=sc.height=128;const sx=sc.getContext('2d');sx.fillStyle='#0d0c0f';sx.fillRect(0,0,128,128);
      for(let i=0;i<900;i++){const v=12+Math.random()*34|0;sx.fillStyle=`rgb(${v},${v},${v+3})`;sx.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*4,1+Math.random()*3)}
      sx.strokeStyle='#000';sx.lineWidth=2;for(let y=0;y<128;y+=32){sx.beginPath();sx.moveTo(0,y);sx.lineTo(128,y);sx.stroke();for(let x=(y/32%2)*24;x<128;x+=48){sx.beginPath();sx.moveTo(x,y);sx.lineTo(x,y+32);sx.stroke()}}
      const stx=new THREE.CanvasTexture(sc);stx.wrapS=stx.wrapT=THREE.RepeatWrapping;
      const wall=new THREE.MeshStandardMaterial({map:stx,color:0x6a6670,roughness:.95,metalness:.05}),TH=.22,HH=.75,isW=(r,c)=>F.bl[r+','+c]==='barr';
      const box=(sx2,sz2,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx2,HH,sz2),wall);m.position.set(x-g.position.x,HH/2,z-g.position.z);m.castShadow=m.receiveShadow=true;g.add(m)};
      for(const k in F.bl){if(F.bl[k]!=='barr')continue;const[r,c]=k.split(',').map(Number),ww=W(r,c);box(TH+.04,TH+.04,ww.x,ww.z);
        if(isW(r,c+1)){const w2=W(r,c+1);box(Math.abs(w2.x-ww.x),TH,(ww.x+w2.x)/2,ww.z)}
        if(isW(r+1,c)){const w2=W(r+1,c);box(TH,Math.abs(w2.z-ww.z),ww.x,(ww.z+w2.z)/2)}
        if(!isW(r,c-1)&&!isW(r,c+1)&&!isW(r-1,c)&&!isW(r+1,c))box(.9,TH,ww.x,ww.z)}
      const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');x.translate(256,256);x.strokeStyle='#ff3a5a';x.shadowColor='#ff0030';x.shadowBlur=24;x.lineWidth=7;
      for(const rr of[230,196]){x.beginPath();x.arc(0,0,rr,0,7);x.stroke()}x.lineWidth=5;x.beginPath();for(let i=0;i<=5;i++){const a=-Math.PI/2+i*4*Math.PI/5;x[i?'lineTo':'moveTo'](Math.cos(a)*190,Math.sin(a)*190)}x.stroke();
      x.font='bold 30px serif';x.fillStyle='#ff6a80';for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.fillText('ᚱᛟᚦᛉ'[i%4],-9,-203);x.restore()}
      const tx=new THREE.CanvasTexture(cv),a=W(5,5),b2=W(6,6),pl=new THREE.Mesh(new THREE.PlaneGeometry(2,2*CZ),new THREE.MeshBasicMaterial({map:tx,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
      pl.rotation.x=-Math.PI/2;pl.position.set((a.x+b2.x)/2-g.position.x,.012,(a.z+b2.z)/2-g.position.z);g.add(pl);FX.push(t=>{if(!ADVV||ADVV.g!==g)return false;pl.material.opacity=.65+.35*Math.sin(t/500);pl.rotation.z=t/9000;return true})}
    else if(F.bl)for(const k in F.bl){const[r,c]=k.split(',').map(Number),ww=W(r,c),t=F.bl[k],
      m=new THREE.Mesh(t==='lake'?new THREE.BoxGeometry(.98,.05,.98*CZ):new THREE.ConeGeometry(.5,1.1,5),t==='lake'?new THREE.MeshStandardMaterial({color:0x2a5a8a,emissive:0x0a2040,roughness:.2}):stone);
      m.position.set(ww.x-g.position.x,t==='lake'?.03:.55,ww.z-g.position.z);g.add(m)}
    ADVV.g=g;sc.add(g);advGridMask()}
  else if(!on&&ADVV){for(const o of ADVV.hid)o.visible=true;sc.background=ADVV.bg;sc.fog=ADVV.fog;sc.remove(ADVV.g);ADVV=null;advGridMask()}}
// empezar un combate de la historia
function advFight(cfg){ADV={...cfg,end:0,h:{},cn:{...CN}};FIELD=ADV_FIELDS[cfg.field];ADVD={};for(const z of cfg.mine)ADVD[z.t]=(ADVD[z.t]||0)+1;DECK=cfg.mine.length;
  STORY=false;RIVAL=null;mode='ai';AISIDE='red';S=fresh();S.ai={diff:cfg.diff||'normal',style:cfg.style||'neutra',name:cfg.foeName};draft={};sel=null;pick=null;prevPos={};
  CN[HUC()]=(typeof accName==='function'&&accName())||'Tú';CN[AIC()]=cfg.team||'Rival';
  advVisual(true);if(R3)R3.side=null;render();ADV.iv=setInterval(advTick,400)}
// práctica: antes del primer turno se quita la interfaz, sale el compañero a un lado, explica las reglas y señala su orbe.
// Al terminar se va, vuelve la interfaz y sigue el combate. Mientras habla, el rival y el tablero esperan (coinBusy).
const ADV_CHARLA=[
  {x:'Antes de empezar, fíjate bien en el campo.'},
  {x:'Ese de ahí es mi orbe. Solo tiene {vida} puntos de vida: si lo destruyes, ganas el combate.',orbe:1},
  {x:'También vencerás si acabas con todas mis criaturas. Y ten presente que yo puedo ganarte igual.',orbe:1},
  {x:'Mantén tu orbe protegido detrás de tus cartas y piensa bien cada movimiento. ¡Adelante!'}];
let ADVZK=null;
function advCharlaFin(ya){const z=ADVZK;if(!z)return;ADVZK=null;clearInterval(z.hold);clearInterval(z.tm);removeEventListener('keydown',z.key,true);if(z.ring&&z.ring.parent)z.ring.parent.remove(z.ring);
  const fin=()=>{z.el.remove();document.body.classList.remove('advcharla');coinBusy=false;if(S)render()};
  if(ya)return fin();z.el.classList.add('sale');setTimeout(fin,600)}
function advMuestraOrbe(){const yo=ADV;if(!document.getElementById('advzkcss'))document.head.insertAdjacentHTML('beforeend',`<style id="advzkcss">
body.advcharla #ui,body.advcharla .toast,body.advcharla .cban{visibility:hidden!important}
#advzk{--dw:min(96vw,1500px,140vh);position:fixed;inset:0;z-index:9600;cursor:pointer;overflow:hidden;font-family:var(--display,Cinzel,serif);color:#efe6d2;user-select:none}
#advzk .p{position:absolute;left:-8vw;top:6vh;height:min(112vh,70vw);filter:drop-shadow(0 0 34px #000);animation:zkIn .6s cubic-bezier(.2,.8,.3,1) both}
#advzk .st{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--dw)*-.026);width:var(--dw);aspect-ratio:2000/667;background:url(ui/marco_dialogo2.webp) center/100% 100% no-repeat;filter:drop-shadow(0 10px 30px #000);animation:zkUp .5s .15s both}
#advzk .n{position:absolute;left:35%;width:30%;top:10.5%;height:7.2%;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:calc(var(--dw)*.019);letter-spacing:.1em;color:#f0d27a;white-space:nowrap}
#advzk .t{position:absolute;left:14%;right:14%;top:25%;bottom:35%;display:flex;align-items:center;justify-content:center;text-align:center;font-size:calc(var(--dw)*.022);line-height:1.4;text-shadow:0 2px 4px #000}
#advzk .t p{margin:0;text-wrap:balance}#advzk .t p span+span{visibility:hidden}
#advzk .st i{position:absolute;right:13.5%;bottom:33%;font-style:normal;color:#d8b45a;font-size:calc(var(--dw)*.015)}
#advzk.sale .p{animation:zkOut .55s ease-in both}#advzk.sale .st{animation:zkDown .45s ease-in both}
@keyframes zkIn{from{transform:translateX(-110%)}}@keyframes zkOut{to{transform:translateX(-110%)}}
@keyframes zkUp{from{opacity:0}}@keyframes zkDown{to{opacity:0}}
</style>`);
  const z=ADVZK={n:0,k:0};coinBusy=true;z.hold=setInterval(()=>{coinBusy=true},40);
  // espera a que termine la moneda de «quién empieza»
  const espera=setInterval(()=>{if(ADV!==yo||ADVZK!==z){clearInterval(espera);return}if(document.querySelector('.coinov'))return;clearInterval(espera);empieza()},120);
  function empieza(){const o=S.board.find(q=>q.t==='F'&&q.c!==HUC());if(!o)return advCharlaFin(1);
    document.body.classList.add('advcharla');
    const el=z.el=document.createElement('div');el.id='advzk';el.innerHTML=`<img class="p" src="ui/aventura/companero.webp" alt=""><div class="st"><div class="n"></div><div class="t"><p><span></span><span></span></p></div><i>▼</i></div>`;
    el.querySelector('.n').textContent=yo.who;document.body.appendChild(el);const[a,b]=el.querySelectorAll('.t span');
    const pinta=()=>{a.textContent=z.full.slice(0,z.k);b.textContent=z.full.slice(z.k)};
    const aro=on=>{if(!on){if(z.ring&&z.ring.parent)z.ring.parent.remove(z.ring);z.ring=null;return}if(z.ring||!R3||!ADVV||!ADVV.g)return;const g=ADVV.g,w=W(o.r,o.x),
        m=z.ring=new THREE.Mesh(new THREE.RingGeometry(.52,.72,48),new THREE.MeshBasicMaterial({color:0xffd76a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
      m.rotation.x=-Math.PI/2;m.position.set(w.x-g.position.x,.06,w.z-g.position.z);g.add(m);FX.push(t=>{if(z.ring!==m)return false;const p=.5+.5*Math.sin(t/200);m.material.opacity=.45+.55*p;m.scale.set(1+.14*p,CZ*(1+.14*p),1);return true});try{sfx.reveal()}catch(_){}};
    const linea=()=>{const L=ADV_CHARLA[z.n];z.full=L.x.replace('{vida}',HP(o));z.k=0;pinta();aro(L.orbe);clearInterval(z.tm);
      z.tm=setInterval(()=>{z.k++;pinta();if(z.k%5===0)try{sfx.select()}catch(_){}if(z.k>=z.full.length)clearInterval(z.tm)},14)};
    let listo=performance.now()+500;
    const sigue=()=>{if(ADVZK!==z||performance.now()<listo)return;if(z.k<z.full.length){clearInterval(z.tm);z.k=z.full.length;pinta();return}
      if(++z.n>=ADV_CHARLA.length)return advCharlaFin();listo=performance.now()+200;linea()};
    el.addEventListener('click',e=>{e.stopPropagation();sigue()});
    z.key=e=>{e.preventDefault();e.stopPropagation();if(e.key===' '||e.key==='Enter')sigue()};addEventListener('keydown',z.key,true);
    linea()}}
// consejos del compañero (solo en el entrenamiento) y fin del combate
function advTick(){if(!ADV||!S||ADVZK)return;const H=ADV.h,say=(k,m)=>{if(H[k]||!ADV.hints)return;H[k]=1;toast(ADV.who+': «'+m+'»')},hu=HUC();
  if(S.phase==='play'&&ADV.muestraOrbe&&!H.ver){H.ver=1;advMuestraOrbe()}
  if(S.phase==='setup'&&Object.keys(draft).length>=1)say('inv','¡Bien! Has conseguido invocar tu primera criatura.');
  if(S.phase==='play'&&!H.inc&&!animating&&(S.board.some(q=>q.t==='D'&&q.c!==hu&&q.rv)||(S.dead||[]).some(d=>d.t==='D'&&d.c!==hu))){H.inc=1;document.querySelectorAll('.cban').forEach(e=>e.remove());const el=document.createElement('div');el.className='cban';
    el.style.cssText='--cb:#ff3b2a99;--cc:#ff7a5a;animation-duration:7s;top:16%';el.innerHTML='<small>⚠ Carta revelada</small><b>¡Es un Incursor!</b><span>Su <b style="display:inline;font-size:inherit;color:#ffb38a">Asalto al orbe</b> hace 15 de daño de golpe:<br>destruye orbes muchísimo más rápido que cualquier otra carta. ¡No le dejes llegar al tuyo!</span>';
    document.body.appendChild(el);setTimeout(()=>el.remove(),7000);try{sfx.reveal()}catch(_){}}
  if(S.phase==='play'){if(H.inv)say('orb','Recuerda que tu orbe es lo más importante. Si cae, termina el combate.');
    if(H.orb&&(S.dead||[]).some(d=>d.c!==hu))say('kill','¡Eso es! Has acabado con una de mis criaturas.');
    if(H.orb&&(S.dead||[]).some(d=>d.c===hu))say('loss','Perder una carta no es el fin. Lo que importa es tu orbe.')}
  if(S.phase==='over'&&!animating&&!ADV.end){ADV.end=1;const won=S.winner===hu;const blk=document.createElement('div');blk.id='advblk';blk.style.cssText='position:fixed;inset:0;z-index:9790;background:transparent';['click','pointerdown','mousedown','touchstart','contextmenu','wheel'].forEach(e=>blk.addEventListener(e,ev=>{ev.preventDefault();ev.stopPropagation()},{passive:false}));document.body.appendChild(blk);
    setTimeout(()=>{const bk=document.createElement('div');bk.style.cssText='position:fixed;inset:0;z-index:9800;background:#000;opacity:0;transition:opacity 1.3s;pointer-events:none';document.body.appendChild(bk);
      requestAnimationFrame(()=>requestAnimationFrame(()=>bk.style.opacity='1'));
      setTimeout(()=>{advEnd(won);setTimeout(()=>{bk.style.opacity='0';setTimeout(()=>bk.remove(),1400)},700)},1500)},6500)}}
function advEnd(won){if(!ADV)return;advCharlaFin(1);try{stopEndMusic()}catch(_){}const bl=document.getElementById('advblk');if(bl)bl.remove();const cb=ADV.onEnd;clearInterval(ADV.iv);Object.assign(CN,ADV.cn);advVisual(false);ADV=null;FIELD=null;ADVD=null;DECK=DECK0;
  mode=null;S=null;draft={};sel=null;pick=null;AISIDE='blue';if(R3)R3.side=null;render();if(cb)cb(won)}
// editor de mazo de la aventura: el orbe siempre va; hasta 16 cartas más (de ellas, como mucho 6 legendarias)
function advDeckUI(o){if(!ADVCOL)return;let sl=new Set(ADVDECK||ADVCOL.map((_,i)=>i).slice(0,ADV_MAX));
  if(!document.getElementById('advdkcss'))document.head.insertAdjacentHTML('beforeend','<style id="advdkcss">.advdk .advc{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border:2px solid #fff2;border-radius:10px;background:#0006;color:inherit;font:inherit;cursor:pointer;opacity:.42;transition:opacity .15s,border-color .15s}.advdk .advc.on{opacity:1;border-color:var(--gold,#e9c46a);box-shadow:0 0 14px #e9c46a44}.advdk .advc img{width:100%;border-radius:6px}.advdk .advc span{font-size:12px;text-align:center;line-height:1.2}.advdk .advc small{display:block;font-size:10px;opacity:.7}.advdk .fixed{cursor:default}</style>');
  const ov=document.createElement('div');ov.className='advdk';ov.style.cssText='position:fixed;inset:0;z-index:9700;background:#000d;display:flex;align-items:center;justify-content:center;padding:16px';
  const draw=()=>{const n=sl.size,leg=[...sl].filter(i=>LEG.includes(ADVCOL[i].t)).length,err=n>ADV_MAX?`Máximo ${ADV_MAX} cartas además del orbe`:leg>6?'Máximo 6 legendarias':!n?'Elige al menos una carta':'';
    ov.innerHTML=`<div class="menu-card glass" style="width:min(900px,100%);max-height:94vh;overflow:auto"><div class="tag">Modo Aventura</div><h2 style="margin:4px 0">${o.title}</h2>${o.sub?`<p class="note">${o.sub}</p>`:''}
      <p class="note">Orbe 1/1 · Cartas <b>${n}</b>/${ADV_MAX} · Toca una carta para meterla o sacarla del mazo.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px">
        <div class="advc on fixed">${cardImg('F','blue')}<span>${N('F','blue')}<small>Siempre va contigo</small></span></div>
        ${ADVCOL.map((z,i)=>`<button class="advc ${sl.has(i)?'on':''}" data-i="${i}">${cardImg(z.t,z.sk||'blue')}<span>${N(z.t,z.sk||'blue')}<small>${LEG.includes(z.t)?'Legendaria':'Normal'} · ${isSal(z.t)?'Salvaje':FACN[z.sk]||'Luz'}</small></span></button>`).join('')}</div>
      ${err?`<p class="note" style="color:#ff8a7a">${err}</p>`:''}
      <div class="row" style="justify-content:center;gap:10px;margin-top:12px;flex-wrap:wrap"><button id="dkAll">Todas</button><button id="dkNone">Ninguna</button>${o.cancel!==false?'<button id="dkX">Volver</button>':''}<button class="btn-gold" id="dkOk" ${err?'disabled':''}>${o.btn}</button></div></div>`;
    ov.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sl.has(i)?sl.delete(i):sl.add(i);try{sfx.select()}catch(_){}draw()});
    ov.querySelector('#dkAll').onclick=()=>{sl=new Set(ADVCOL.map((_,i)=>i).slice(0,ADV_MAX));draw()};ov.querySelector('#dkNone').onclick=()=>{sl=new Set();draw()};
    const x=ov.querySelector('#dkX');if(x)x.onclick=()=>{ov.remove();o.onCancel&&o.onCancel()};
    ov.querySelector('#dkOk').onclick=()=>{if(err)return;ADVDECK=[...sl].sort((a,b)=>a-b);try{sfx.ui()}catch(_){}ov.remove();o.onDone&&o.onDone()}};
  draw();document.body.appendChild(ov)}
// recompensa: n cartas boca abajo; al tocarlas se dan la vuelta y se ve qué criatura es
const ADV_REWARDS={duelo1:()=>[{t:'Lv',sk:'blue'},{t:'D',sk:'red'},{t:'Sm',sk:'blue'}],
  duelo2:()=>[{t:'D',sk:'red'},{t:'R',sk:'blue'},{t:shuffle(['Rn','Ec','Ln','Cz','Cu','Sm','Pf','Pc','Si','Al','Lv','Rg'])[0],sk:'blue'}]};
function advRewardUI(n,onDone){const got=typeof n==='string'?(ADV_REWARDS[n]?ADV_REWARDS[n]():[]):ADVPOOL.splice(0,n);if(!got.length)return onDone&&onDone();
  for(const z of got){ADVCOL.push(z);if((ADVDECK||[]).length<ADV_MAX)ADVDECK.push(ADVCOL.length-1)}
  if(!document.getElementById('advrwcss'))document.head.insertAdjacentHTML('beforeend',`<style id="advrwcss">
.advrw{position:fixed;inset:0;z-index:9700;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;background:radial-gradient(ellipse at 50% 45%,#2a1d08 0%,#0b0805 55%,#000 100%);animation:rwIn .6s ease both;overflow:hidden}
.advrw:before{content:'';position:absolute;inset:-50%;background:repeating-conic-gradient(from 0deg,#ffd76a10 0 6deg,transparent 6deg 18deg);animation:rwSpin 40s linear infinite;pointer-events:none}
.advrw .ttl{position:relative;font-family:var(--display,Cinzel,serif);font-size:clamp(30px,6vw,58px);letter-spacing:.06em;background:linear-gradient(90deg,#b8862e,#fff3c4,#e9b84a,#fff3c4,#b8862e);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:rwShine 3s linear infinite,rwDrop .8s cubic-bezier(.2,1.6,.4,1) both;filter:drop-shadow(0 0 18px #e9b84a88)}
.advrw .sub{position:relative;color:#e6dccb;opacity:.85;margin:6px 0 4px;font-size:15px;animation:rwIn .8s .3s both}
.advrw .cards{position:relative;display:flex;gap:34px;justify-content:center;flex-wrap:wrap;margin:26px 0 22px}
.advrw .slot{position:relative;width:170px;display:flex;flex-direction:column;align-items:center;animation:rwDeal .7s cubic-bezier(.2,1.4,.4,1) both}
.advrw .rc{position:relative;width:170px;height:255px;cursor:pointer;background:none;border:0;padding:0}
.advrw .rc .in{position:relative;width:100%;height:100%;transition:transform .2s ease-in}
.advrw .rc img{position:absolute;inset:0;width:100%;height:100%;border-radius:10px}
.advrw .rc .bk{filter:grayscale(1) brightness(.42) contrast(.9);box-shadow:0 10px 26px #000c}
.advrw .rc .q{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--display,serif);font-size:64px;color:#ffffff22;pointer-events:none}
.advrw .rc:not(.up){animation:rwBob 2s ease-in-out infinite}
.advrw .rc:not(.up):hover .bk{filter:grayscale(.6) brightness(.7)}
.advrw .rc:not(.up):hover .in{transform:translateY(-8px) scale(1.03)}
.advrw .rc.charge .in{animation:rwShake .45s linear both}
.advrw .rc.half .in{transform:scaleX(0)}
.advrw .rc .fr{display:none}
.advrw .rc.up .fr{display:block;animation:rwPop .7s cubic-bezier(.2,1.8,.4,1) both,rwGlow 2.2s 0.7s ease-in-out infinite;box-shadow:0 0 34px var(--gl),0 0 80px var(--gl)}
.advrw .rc.up .bk,.advrw .rc.up .q{display:none}
.advrw .rc .gr,.advrw .rc .gf{display:none}
.advrw .rc.drop .gf{display:block;z-index:3;filter:drop-shadow(0 0 18px #2fe06a) drop-shadow(0 0 40px #2fe06a);animation:rwFDrop .55s cubic-bezier(.5,0,.75,0) both}
.advrw .rc.own .gf{display:block;z-index:3;animation:rwFOut .5s ease-out forwards}
.advrw .rc.own .gr{display:block;z-index:2;box-shadow:0 0 34px #2fe06a,0 0 80px #2fe06a;animation:rwGlowG 2.2s .5s ease-in-out infinite}
.advrw .rc.own .fr{display:none}
.advrw .rc.own .in{animation:rwThud .45s ease-out}
.advrw .slot .ring{position:absolute;left:50%;top:128px;width:170px;height:255px;margin:-128px 0 0 -85px;border:3px solid #6dff9a;border-radius:14px;opacity:0;pointer-events:none}
.advrw .slot.own .ring{animation:rwRing .8s ease-out both}
.advrw .slot.own .ring.b{animation-delay:.12s}
.advrw .own-t{position:absolute;left:50%;top:-30px;transform:translateX(-50%);white-space:nowrap;font:700 13px var(--display,serif);letter-spacing:.14em;color:#8dffb0;text-shadow:0 0 12px #2fe06a;opacity:0;pointer-events:none}
.advrw .slot.own .own-t{animation:rwOwnT 2.4s ease forwards}
@keyframes rwFDrop{0%{opacity:0;transform:translateY(-140px) scale(1.55) rotate(-6deg)}60%{opacity:1}100%{opacity:1;transform:none}}
@keyframes rwFOut{0%{opacity:1;filter:brightness(3)}100%{opacity:0}}
@keyframes rwThud{0%{transform:scale(.94)}40%{transform:scale(1.06)}100%{transform:none}}
@keyframes rwRing{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.45)}}
@keyframes rwOwnT{0%{opacity:0;transform:translate(-50%,8px)}15%,75%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
@keyframes rwGlowG{50%{box-shadow:0 0 18px #2fe06a,0 0 46px #2fe06a}}
.advrw .rays{position:absolute;left:50%;top:128px;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:repeating-conic-gradient(from 0deg,var(--gl) 0 7deg,transparent 7deg 22deg);-webkit-mask:radial-gradient(circle,#000 0,#0000 68%);mask:radial-gradient(circle,#000 0,#0000 68%);opacity:0;pointer-events:none;transform:scale(.3)}
.advrw .slot.up .rays{animation:rwRays 1s ease-out both,rwSpin 14s linear infinite}
.advrw .flash{position:absolute;left:50%;top:128px;width:20px;height:20px;margin:-10px;border-radius:50%;background:#fff;opacity:0;pointer-events:none}
.advrw .slot.up .flash{animation:rwFlash .6s ease-out both}
.advrw .sp{position:absolute;left:50%;top:128px;width:7px;height:7px;border-radius:50%;background:var(--gl);box-shadow:0 0 10px var(--gl);pointer-events:none;animation:rwSpark 1.1s ease-out forwards}
.advrw .nm{position:relative;margin-top:14px;text-align:center;opacity:0;transform:translateY(8px);transition:all .5s .25s}
.advrw .slot.up .nm{opacity:1;transform:none}
.advrw .nm b{display:block;font-family:var(--display,serif);font-size:17px;color:#fff3d6;text-shadow:0 0 12px var(--gl)}
.advrw .nm small{display:inline-block;margin-top:4px;padding:2px 10px;border-radius:20px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:var(--kc,var(--gl))}
.advrw .new{position:absolute;top:-12px;right:-12px;z-index:6;padding:3px 9px;border-radius:12px;background:#ffd76a;color:#2a1a00;font:700 12px var(--display,serif);letter-spacing:.08em;opacity:0;transform:scale(0) rotate(-20deg)}
.advrw .slot.up .new{animation:rwNew .5s .45s cubic-bezier(.2,2,.4,1) forwards}
.advrw #rwOk{position:relative;opacity:0;pointer-events:none;transition:opacity .5s}
.advrw #rwOk.on{opacity:1;pointer-events:auto;animation:rwGlowB 1.6s ease-in-out infinite}
@keyframes rwIn{from{opacity:0}}@keyframes rwSpin{to{transform:rotate(360deg)}}@keyframes rwShine{to{background-position:-200% 0}}
@keyframes rwDrop{from{opacity:0;transform:translateY(-40px) scale(.7)}}
@keyframes rwDeal{from{opacity:0;transform:translateY(80px) rotate(-8deg) scale(.6)}}
@keyframes rwBob{50%{transform:translateY(-6px)}}
@keyframes rwShake{0%,100%{transform:none}20%{transform:translateX(-5px) rotate(-2deg)}40%{transform:translateX(5px) rotate(2deg)}60%{transform:translateX(-6px) rotate(-3deg) scale(1.04)}80%{transform:translateX(6px) rotate(3deg) scale(1.06)}}
@keyframes rwPop{0%{transform:scale(1.35);filter:brightness(3)}100%{transform:scale(1);filter:none}}
@keyframes rwGlow{50%{box-shadow:0 0 20px var(--gl),0 0 50px var(--gl)}}
@keyframes rwRays{0%{opacity:0;transform:scale(.3)}30%{opacity:.9}100%{opacity:.45;transform:scale(1)}}
@keyframes rwFlash{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(30)}}
@keyframes rwSpark{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
@keyframes rwNew{to{opacity:1;transform:scale(1) rotate(-8deg)}}
@keyframes rwGlowB{50%{box-shadow:0 0 26px #ffd76aaa}}
</style>`);
  const glow=z=>isSal(z.t)?'#2fe06a':z.sk==='pac'?'#d0306a':z.sk==='drg'?'#9a4aff':z.sk==='red'?'#ff4a3a':'#5fb4ff',kind=z=>isSal(z.t)?'Salvaje':FACN[z.sk]||'Luz';
  const ov=document.createElement('div');ov.className='advrw';
  ov.innerHTML=`<div class="ttl">NUEVAS CARTAS DESBLOQUEADAS</div><div class="sub">Nuevas criaturas responden a tu llamada. Revélalas y descubre su origen.</div>
    <div class="cards">${got.map((z,i)=>`<div class="slot" style="--gl:${glow(z)};--kc:${glow(z)};animation-delay:${.35+i*.18}s"><div class="rays"></div><div class="flash"></div><div class="ring"></div><div class="ring b"></div><div class="own-t">¡AHORA SE UNIÓ A TI!</div><button class="rc" data-i="${i}"><span class="new">¡NUEVA!</span><div class="in"><img class="bk" src="${thumb(z.t,'blue',true)}" alt=""><img class="fr" src="${thumbFr(z.t,z.sk,isSal(z.t)?'g':'')}" alt=""><img class="gr" src="${thumbFr(z.t,z.sk,'g')}" alt=""><img class="gf" src="${advFrURL()}" alt=""></div></button><div class="nm"><b>${N(z.t,z.sk)}</b><small>${kind(z)}</small></div></div>`).join('')}</div>
    <button class="btn-gold" id="rwOk">Añadir a mi mazo</button>`;
  let left=got.length;ov.querySelectorAll('.rc').forEach(b=>b.onclick=()=>{const sl=b.parentNode;if(b.classList.contains('up')||b.classList.contains('charge'))return;b.classList.add('charge');try{sfx.flip()}catch(_){}
    setTimeout(()=>{b.classList.add('half')},430);
    setTimeout(()=>{b.classList.remove('charge','half');b.classList.add('up');sl.classList.add('up');try{sfx.reveal()}catch(_){}try{sfx.heal()}catch(_){}
      for(let k=0;k<26;k++){const e=document.createElement('i');e.className='sp';const a=Math.random()*Math.PI*2,d=90+Math.random()*150;e.style.setProperty('--dx',Math.cos(a)*d+'px');e.style.setProperty('--dy',Math.sin(a)*d+'px');e.style.animationDelay=Math.random()*.15+'s';sl.appendChild(e);setTimeout(()=>e.remove(),1400)}
      if(isSal(got[+b.dataset.i].t)){if(--left===0)setTimeout(()=>ov.querySelector('#rwOk').classList.add('on'),700);return}
      setTimeout(()=>{b.classList.add('drop');try{sfx.whoosh()}catch(_){}},1500);
      setTimeout(()=>{b.classList.remove('drop');b.classList.add('own');sl.classList.add('own');sl.style.setProperty('--gl','#2fe06a');try{sfx.clash()}catch(_){}try{sfx.heal()}catch(_){}
        for(let k=0;k<18;k++){const e=document.createElement('i');e.className='sp';const a=Math.random()*Math.PI*2,d=70+Math.random()*110;e.style.setProperty('--dx',Math.cos(a)*d+'px');e.style.setProperty('--dy',Math.sin(a)*d+'px');sl.appendChild(e);setTimeout(()=>e.remove(),1300)}
        if(--left===0)setTimeout(()=>ov.querySelector('#rwOk').classList.add('on'),700)},2050)},650)});
  ov.querySelector('#rwOk').onclick=()=>{try{sfx.ui()}catch(_){}ov.style.transition='opacity .5s';ov.style.opacity=0;setTimeout(()=>{ov.remove();onDone&&onDone()},500)};document.body.appendChild(ov)}
window.ADVAPI={fight:(k,cb)=>advFight({...ADV_FIGHTS[k],mine:advMine(),onEnd:cb}),fights:ADV_FIGHTS,deckUI:advDeckUI,
  newRun:()=>{ADVCOL=null;ADVDECK=null},giveBasic:()=>{ADVCOL=ADV_SAL_MINE.map(z=>({...z}));ADVPOOL=shuffle(ADV_BASIC.map(z=>({...z}))).slice(0,6);ADVDECK=ADVCOL.map((_,i)=>i)},reward:advRewardUI,hasCards:()=>!!ADVCOL,basicHTML:()=>ADV_SAL_MINE.map(z=>{try{return`<img src="${faceTex(z.t,z.sk).image.toDataURL('image/webp',.95)}" alt="">`}catch(e){return cardImg(z.t,z.sk)}}).join('')};
// ---------- los 3 presets del Imposible ----------
const AI_PRESETS={
  bastion:{n:'Bastión',st:'tactica',cells:[[13,5,'F'],[13,4,'B'],[13,6,'G'],[12,4,'G'],[13,7,'H'],[12,7,'So'],[11,5,'M'],[11,6,'Ca'],[12,3,'Ma'],[12,8,'Br'],[11,4,'Te'],[11,7,'Te'],[13,2,'R'],[13,9,'R'],[11,3,'So'],[11,1,'D'],[11,10,'D']]},
  tormenta:{n:'Tormenta',st:'ataque',cells:[[13,5,'F'],[13,4,'B'],[13,6,'G'],[12,4,'G'],[13,7,'H'],[12,7,'So'],[11,5,'M'],[11,6,'Ca'],[12,3,'Ma'],[12,8,'Br'],[11,4,'Te'],[11,7,'Te'],[13,2,'R'],[13,9,'R'],[11,3,'So'],[11,1,'Gr'],[11,10,'Gr']]},
  equilibrio:{n:'Equilibrio',st:'tactica',cells:[[13,9,'F'],[13,5,'B'],[13,10,'G'],[12,9,'G'],[12,10,'So'],[13,6,'H'],[13,7,'Ma'],[12,4,'M'],[12,7,'Ca'],[12,2,'Br'],[13,1,'R'],[13,11,'R'],[11,4,'Te'],[11,8,'Te'],[11,2,'D'],[11,9,'D'],[11,6,'A']]}};
// ---------- memoria del jugador: cómo despliega y cómo ataca (se guarda entre partidas) ----------
let AIPROF=(()=>{try{return JSON.parse(localStorage.getItem('lgc:aiprof')||'null')||{}}catch(e){return{}}})();
const PROF=()=>(S&&S.ai&&S.ai.prof)||AIPROF;
let GST={tn:-1,adv:0,n:0};
// cada turno de la IA mira lo adelantado que viene el jugador
function profSample(){if(!S||S.phase!=='play'||GST.tn===S.tn)return;GST.tn=S.tn;const hu=HUC(),ps=S.board.filter(q=>q.c===hu&&!T[q.t].fixed);if(!ps.length)return;
  const adv=ps.reduce((a,q)=>a+(hu==='blue'?LR-q.r:q.r)/LR,0)/ps.length;GST.adv+=adv;GST.n++}
// al acabar: guarda dónde puso el orbe y las runas, lo agresivo que fue y cómo le fue a cada preset
function profRecord(){try{if(!S||!S.ai||typeof AISIM!=='undefined'&&AISIM)return;const P=AIPROF,hu=HUC(),pcs=(S[hu]&&S[hu].pieces)||[];P.g=(P.g||0)+1;P.orb=P.orb||{};P.rune=P.rune||{};
  for(const q of pcs){if(q.t!=='F'&&q.t!=='B')continue;const k=(hu==='blue'?LR-q.r:q.r)+','+q.x,o=q.t==='F'?P.orb:P.rune;o[k]=(o[k]||0)+1}
  const ai=AIC(),lost=(S.dead||[]).filter(d=>d.c===ai).length,tn=Math.max(1,S.tn||1),adv=GST.n?GST.adv/GST.n:.3;
  const ag=Math.min(1,Math.max(0,(adv-.2)*1.6+lost/tn*4));P.ag=P.g>1?P.ag*.6+ag*.4:ag;
  if(S.ai.preset){P.pw=P.pw||{};const w=P.pw[S.ai.preset]||[0,0];w[1]++;if(S.winner===ai)w[0]++;P.pw[S.ai.preset]=w}
  localStorage.setItem('lgc:aiprof',JSON.stringify(P))}catch(e){}}
// elige preset: contra quien ataca mucho, Bastión; contra quien se encierra, Tormenta; si no, Equilibrio; y aprende cuál te gana más
function aiPickPreset(P){P=P||{};const ag=P.ag==null?.5:P.ag,fit={bastion:ag-.5,tormenta:.5-ag,equilibrio:.18-Math.abs(ag-.5)};
  let best=null;for(const k in AI_PRESETS){const w=(P.pw||{})[k]||[0,0],wr=(w[0]+1)/(w[1]+2),sc=fit[k]*1.2+wr+Math.random()*.25;if(!best||sc>best.sc)best={k,sc}}return best.k}
// el lado del orbe: lejos de donde el jugador suele atacar (y si no se sabe, al azar)
function aiPresetSetup(k){const P=AI_PRESETS[k],mir=Math.random()<.5;return fastFix(P.cells.map(([r,c,t],i)=>({id:'b'+i,c:'blue',t,r,x:mir?11-c:c})))}
// despliegue de la IA: elige al azar entre varias formaciones con sentido (y las refleja a veces)
function aiSetup(copy){const out=aiSetup0(copy);try{if(FV(AIC())==='drg'&&!out.some(q=>q.t==='Dh'||q.t==='Dz')&&Math.random()<.6){const ks=['Ma','Br'].filter(t=>out.some(q=>q.t===t));if(ks.length){const t=ks[Math.random()*ks.length|0];out.find(q=>q.t===t).t=Math.random()<.5?'Dh':'Dz'}}}catch(e){}return out}
function aiSetup0(copy){
  if(S&&S.ai&&S.ai.preset&&AI_PRESETS[S.ai.preset])return aiPresetSetup(S.ai.preset);
  // Difícil e Imposible: nada de faroles con el orbe; atrás y con runas o cartas pegadas
  if(S&&S.ai&&(S.ai.diff==='dificil'||S.ai.diff==='imposible')&&!aiSetup._in){aiSetup._in=1;let best=null;
    for(let k=0;k<12;k++){const f=aiSetup(copy),o=f.find(q=>q.t==='F');if(!o)continue;const guard=f.filter(q=>q!==o&&Math.abs(q.r-o.r)<=1&&Math.abs(q.x-o.x)<=1).length;
      const sc=(o.r===LR?10:0)+guard*2+(o.x>0&&o.x<11?1:0);if(!best||sc>best.sc)best={f,sc}}aiSetup._in=0;if(best)return best.f}
  if(S&&S.ai&&(S.ai.diff==='estupida'&&Math.random()<.7||S.ai.diff==='muyfacil')){const deck=shuffle(randDeck()),cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inZone('blue',r,c))cells.push([r,c]);shuffle(cells);return fastFix(deck.map((t,i)=>({id:'b'+i,c:'blue',t,r:cells[i][0],x:cells[i][1]})))}
  // 1 de cada 10 partidas copia tu formación (reflejada en su lado)
  if(copy&&copy.length===DECK&&Math.random()<.1)return copy.map((p,i)=>({id:'b'+i,c:'blue',t:p.t,r:p.r>=ROWS-3?p.r:LR-p.r,x:p.x}));
  const mir=Math.random()<.5,X=c=>mir?11-c:c;
  const put={},used=new Set(),take=(r,c,t)=>{c=X(c);const k=r+','+c;if(used.has(k)||!inZone('blue',BOSSM&&r>=11?r-2:r,c))return false;used.add(k);put[k]=t;return true};
  const place=(cells,ts)=>{const L=cells.slice();for(const t of ts){while(L.length){const[r,c]=L.shift();if(take(r,c,t))break}}};
  const row=(r,cs)=>shuffle(cs.slice()).map(c=>[r,c]),ALL=[0,1,2,3,4,5,6,7,8,9,10,11];
  const styles=[
    // fortaleza: orbe atrás en el centro, runas y paladines alrededor
    ()=>{const oc=Math.random()<.5?5:6,o2=oc===5?6:5;take(13,oc,'F');take(13,o2,'B');take(12,oc,'B');take(12,oc-1,'G');take(12,oc+1,'G');take(12,o2+(o2>oc?1:-1),'So');
      place(row(13,[0,1,2,9,10,11]),['H','R','R','Ma','Ma']);place(row(12,ALL),shuffle(['M','Ca','Te']));place(row(11,[0,1,2,3,4,7,8,9,10,11]),shuffle(['D','D','D','D','A','A','Gr','Gr','So','Te']))},
    // flanco: orbe escondido en una esquina, runas como señuelo en el centro
    ()=>{take(13,0,'F');take(13,5,'B');take(13,6,'B');take(12,0,'G');take(13,1,'G');take(12,1,'So');
      place(row(13,[2,3,8,9,10,11]),['H','Ma','R','R','Ma']);place(row(12,[2,3,4,5,6,7,8,9,10,11]),shuffle(['M','Ca','Te','Te']));place(row(11,ALL),shuffle(['D','D','D','D','A','A','Gr','Gr','So']))},
    // señuelo: orbe en la fila del medio rodeado de tanques, runas atrás en el centro
    ()=>{const oc=Math.random()<.5?3:8;take(12,oc,'F');take(13,5,'B');take(13,6,'B');take(12,oc-1,'G');take(12,oc+1,'G');take(13,oc,'So');take(11,oc,'So');
      place(row(13,[0,1,2,3,4,7,8,9,10,11]),['H','R','R','Ma','Ma','M']);place(row(12,ALL),shuffle(['Ca','Te','Te']));place(row(11,ALL),shuffle(['D','D','D','D','A','A','Gr','Gr']))},
    // muralla: primera línea dura, orbe atrás desplazado, explosivos guardando el orbe
    ()=>{const oc=Math.random()<.5?3:8;take(13,oc,'F');take(13,oc-1,'Gr');take(13,oc+1,'Gr');take(12,oc,'B');take(13,11-oc,'B');
      place(row(11,[1,2,3,4,7,8,9,10]),shuffle(['G','G','So','So','Te','Te','Ca','M']));place(row(12,ALL),shuffle(['H','Ma','Ma','R','R']));place(row(11,ALL).concat(row(12,ALL)),shuffle(['D','D','D','D','A','A']))},
    // cuña: pícaros e incursores en punta por el centro, orbe atrás protegido
    ()=>{take(13,5,'F');take(13,4,'B');take(13,6,'G');take(12,5,'B');take(12,4,'G');
      place(row(11,[4,5,6,7]),shuffle(['A','A','D','D']));place(row(11,[2,3,8,9]),shuffle(['So','So','Te','Te']));place(row(12,[6,7,3]),['M','Ca','H'])},
    // doble esquina: orbe en una esquina y una runa en la otra para despistar
    ()=>{take(13,11,'F');take(13,0,'B');take(12,11,'B');take(13,10,'G');take(12,10,'So');take(13,1,'G');
      place(row(12,[0,1,2]),['Gr','R','H']);place(row(12,[8,9]),['Ma','Ca']);place(row(11,[9,10,11]),shuffle(['Te','So','D']))},
    // línea trasera: orbe atrás en cualquier columna, una runa a cada lado
    ()=>{const oc=2+(Math.random()*8|0);take(13,oc,'F');take(13,oc-1,'B');take(13,oc+1,'B');take(12,oc,'G');take(12,oc-1,'So');take(12,oc+1,'G');
      place(row(11,ALL),shuffle(['D','D','A','A','Te','Te']))},
    // lanceros al frente: muro de lanzas en el centro, incursores por las bandas
    ()=>{take(13,6,'F');take(13,5,'B');take(12,6,'B');take(11,5,'Te');take(11,6,'Te');take(11,4,'So');take(11,7,'So');
      place(row(11,[0,1,10,11]),['D','D','D','D']);place(row(12,[4,5,7,8]),shuffle(['G','G','M','Ca']))},
    // farol: el orbe en la fila de delante entre tanques; las runas atrás parecen el orbe
    ()=>{const oc=Math.random()<.5?2:9;take(11,oc,'F');take(11,oc-1,'G');take(11,oc+1,'G');take(12,oc,'So');take(13,5,'B');take(13,6,'B');take(12,5,'H')},
    // artillería: arqueros y magos atrás alrededor del orbe, sanador cerca
    ()=>{take(13,6,'F');take(13,5,'R');take(13,7,'R');take(12,6,'B');take(13,4,'Ma');take(13,8,'Ma');take(12,5,'H');take(13,0,'B');
      place(row(11,[4,5,6,7,8]),shuffle(['G','G','So','So','Te']))},
  ];
  styles[Math.random()*styles.length|0]();
  let deck=randDeck();if(FASTD){const nl=t=>t!=='F'&&!LEG.includes(t),pool=ORDER.filter(nl).flatMap(t=>Array(T[t].c).fill(t)),want=Object.values(put).filter(nl),d=[];const pl=[...new Set(Object.values(put).filter(t=>LEG.includes(t)))],k=Math.max(pl.length,4+(Math.random()*3|0)),lg=[...pl,...shuffle(LEG.filter(t=>!pl.includes(t)))].slice(0,k),nn=DECK-1-k;for(const t of shuffle(want)){const i=pool.indexOf(t);if(i>=0&&d.length<nn){d.push(t);pool.splice(i,1)}}deck=['F',...lg,...d,...shuffle(pool).slice(0,nn-d.length)]}
  {const n={},m={};deck.forEach(t=>m[t]=(m[t]||0)+1);for(const k of shuffle(Object.keys(put))){const t=put[k];n[t]=(n[t]||0)+1;if(n[t]>(m[t]||0))delete put[k]}}// fuera lo que no está en su mazo
  const rest=deck.slice();for(const v of Object.values(put)){const k=rest.indexOf(v);if(k>=0)rest.splice(k,1)}
  // lo que falte (por casillas bloqueadas) va a cualquier hueco libre
  const free=[];for(let r=11;r<=13;r++)for(let c=0;c<12;c++)free.push([r,c]);place(shuffle(free),rest);
  return fastFix(Object.entries(put).map(([k,t],i)=>{const[r,x]=k.split(',').map(Number);return{id:'b'+i,c:'blue',t,r,x}}));
}
const VAL=t=>t==='F'?100:t==='B'?6:T[t].r*1.5+T[t].hp/3;
// ---------- conocimiento justo: solo lo que el jugador azul puede ver ----------
// ---------- dificultad, estilo y personalidad de la IA ----------
/* 9-dic-2026 (lo pidió David: sus primos no ganaban ni en el nivel más fácil): nuevo «Muy fácil», «Estúpida» pasa a llamarse «Fácil»
   y es más torpe, y la «Normal» piensa algo peor. noIA2 = sin las mejoras de la IA de v707; act = jugadas máximas por turno.
   En el Ascenso al Castillo siguen los valores de antes (asc). */
const AI_DIFF={muyfacil:{n:'Muy fácil',noise:12,rand:.65,look:0,thr:.25,luck:-1,pass:.5,noIA2:1},
  estupida:{n:'Fácil',noise:9,rand:.4,look:0,thr:.25,luck:-1,pass:.25,noIA2:1,asc:{noise:9,rand:.3,look:0,thr:.25,luck:-1,pass:.25}},
  normal:{n:'Normal',noise:2,rand:.05,look:0,thr:1,luck:0,pass:0,asc:{noise:.8,rand:0,look:0,thr:1,luck:0,pass:0}},
  dificil:{n:'Difícil',noise:.25,rand:0,look:6,lw:.6,thr:1.15,luck:0,pass:0},
  imposible:{n:'Imposible',noise:0,rand:0,look:18,lw:1,thr:1.3,luck:0,pass:0,prof:1,combo:1}};
const AI_STYLE={defensiva:{n:'Defensiva',agg:.55,def:1.6},neutra:{n:'Neutra',agg:1,def:1},tactica:{n:'Táctica',agg:1.15,def:1.15,tac:1},
  ataque:{n:'Ataque',agg:1.6,def:.75},ultra:{n:'Ultra atacante',agg:2.6,def:.3,allIn:1}};
const AI_NAMES={defensiva:['Morgrath el Muro','Hilda la Inamovible','Torvald Escudonegro'],neutra:['Aldric el Gris','Selene la Paciente','Bran el Sereno'],
  tactica:['Vexor el Estratega','Isolde la Calculadora','Kael Mil Jugadas'],ataque:['Ragnar Hachasangre','Lyra la Feroz','Grom el Cazador'],ultra:['Kragg el Desatado','Furia Sinnombre','Mordak Rompeorbes']};
const AI_TITLE={muyfacil:['(Novato)','(Aprendiz)'],estupida:['(Despistado)','(Atolondrado)','(Torpe)'],normal:[''],dificil:['(Veterano)','(Astuto)'],imposible:['(Gran Maestre)','(el que Te Estudia)']};
const pickW=w=>{let t=Math.random()*Object.values(w).reduce((a,b)=>a+b,0);for(const k in w){t-=w[k];if(t<=0)return k}return Object.keys(w)[0]};
function aiResolve(c){c=c||{};const d=c.diff==='random'?pickW({normal:.45,dificil:.35,estupida:.12,imposible:.08}):(AI_DIFF[c.diff]?c.diff:'normal');
  let st=c.style==='random'?pickW({neutra:.3,ataque:.3,tactica:.25,defensiva:.1,ultra:.05}):(AI_STYLE[c.style]?c.style:'neutra');
  const pr=d==='imposible'?aiPickPreset(AIPROF):null;if(pr)st=AI_PRESETS[pr].st;
  const nm=AI_NAMES[st][Math.random()*AI_NAMES[st].length|0],tt=AI_TITLE[d][Math.random()*AI_TITLE[d].length|0];
  const o={diff:d,style:st,name:nm,title:tt,rd:c.diff==='random',rs:c.style==='random'};if(pr){o.preset=pr;o.rs=false}return o}
const aiD=()=>{const d=AI_DIFF[S&&S.ai&&S.ai.diff]||AI_DIFF.normal;return(typeof ASCB!=='undefined'&&ASCB&&d.asc)||d},aiSt=()=>AI_STYLE[S&&S.ai&&S.ai.style]||AI_STYLE.neutra;
// dados: la Estúpida tira dos y se queda el peor (las demás tiran normal; luck>0 haría que se quedara el mejor)
const aiDie=()=>{const l=aiD().luck;return l>0?Math.max(DIE(),DIE()):l<0?Math.min(DIE(),DIE()):DIE()};
const AI_LINES={
  start:{estupida:['¿Esto cómo se juega?','Voy a ganar… creo.','¡Mis cartas son las de colores!'],normal:['Que gane el mejor.','Veamos de qué eres capaz.'],
    dificil:['He estudiado tus jugadas.','No cometas errores.'],imposible:['Ya sé cómo vas a perder.','Te he estado estudiando.','Juega. No cambiará nada.']},
  kill:{estupida:['¡Uy! ¿Eso lo he hecho yo?','¡Toma! Sin querer.'],normal:['Una menos.','Buen golpe, ¿eh?'],dificil:['Previsible.','Justo donde esperaba.'],
    imposible:['Lo vi venir hace tres turnos.','Inevitable.','Tu estrategia ya estaba resuelta.']},
  lost:{estupida:['¡Eh! ¡Eso no vale!','¿Dónde se ha ido mi carta?'],normal:['Bien jugado.','Me la has quitado…'],dificil:['Un precio aceptable.','Sacrificio calculado.'],
    imposible:['Un peón. Nada más.','Todo forma parte del plan.']},
  win:{estupida:['¿¡He ganado!? ¡No me lo creo!'],normal:['¡Victoria!'],dificil:['Era cuestión de tiempo.'],imposible:['Te lo dije.']},
  lose:{estupida:['Ah… pues vale.'],normal:['Me has ganado. Bien jugado.'],dificil:['Impresionante. La próxima no.'],imposible:['…Imposible.']}};
let AISAY={n:-1,t:0};
function aiSay(k){if(!S||!S.ai)return;let L=(AI_LINES[k]||{})[S.ai.diff==='muyfacil'?'estupida':S.ai.diff];if(!L)return;
  if(k==='start'&&S.ai.preset){const P=AIPROF,pn=AI_PRESETS[S.ai.preset].n;L=!P.g?['Primera partida. Voy a aprender cómo juegas. Hoy: '+pn+'.']:
    P.ag>.6?['Te gusta lanzarte al ataque. Por eso traigo '+pn+'.','Sé que vendrás a por mí. '+pn+' te espera.']:P.ag<.4?['Siempre te encierras. '+pn+' romperá tu muralla.','Juegas con miedo. '+pn+' lo aprovechará.']:['Te conozco de '+P.g+' partida'+(P.g>1?'s':'')+'. Hoy: '+pn+'.']}const now=Date.now();if(k!=='start'&&k!=='win'&&k!=='lose'&&now-AISAY.t<9000)return;AISAY.t=now;
  toast(S.ai.name+(k==='start'&&S.ai.title?' '+S.ai.title:'')+(k==='start'?' · '+AI_DIFF[S.ai.diff].n+' · '+AI_STYLE[S.ai.style].n:'')+': «'+L[Math.random()*L.length|0]+'»')}
function aiChatter(){if(ADV)return;if(mode==='ai'&&S&&S.ai&&!RIVAL&&!STORY){profSample();if(S.phase==='over'&&!GST.done){GST.done=1;profRecord()}}if(mode!=='ai'||!S||!S.ai||RIVAL||STORY||typeof AISIM!=='undefined'&&AISIM)return;const ai=AIC(),dead=S.dead||[],hu=dead.filter(d=>d.c!==ai).length,mi=dead.filter(d=>d.c===ai).length;
  if(AISAY.n<0){AISAY.n=0;AISAY.hu=hu;AISAY.mi=mi;if(S.phase==='play')aiSay('start');return}
  if(S.phase==='over'){if(!AISAY.end){AISAY.end=1;aiSay(S.winner===ai?'win':'lose')}return}
  if(hu>AISAY.hu&&Math.random()<.7)aiSay('kill');else if(mi>AISAY.mi&&Math.random()<.6)aiSay('lost');AISAY.hu=hu;AISAY.mi=mi}
function aiKnow(S){
  const b=aiD().omni?S.board.map(q=>q.c===HUC()?{...q,rv:true}:q):S.board,mine=b.filter(q=>q.c===AIC()),foes=b.filter(q=>q.c===HUC());
  const deadRed=(S.dead||[]).filter(d=>d.c===HUC());
  const runesLeft=Math.max(0,T.B.c-deadRed.filter(d=>d.t==='B').length);
  // opción apagada: con aiD().sense=N la IA sabría dónde está tu orbe desde el turno N (ninguna dificultad la usa)
  const orb=foes.find(q=>q.rv&&q.t==='F')||(aiD().sense&&(S.tn||0)>=aiD().sense?foes.find(q=>q.t==='F'):null)||null;
  const unknownStill=foes.filter(q=>!q.rv&&!q.mv);   // pueden ser runa, orbe o carta quieta
  const myOrb=mine.find(q=>q.t==='F');
  const healer=mine.find(q=>AT(q.t)==='H');
  // lectura de la partida: material visible y peligro sobre mi orbe -> cuánto atacar
  const mat=q=>T[q.t].fixed?0:VAL(q.t)*HP(q)/T[q.t].hp,myM=mine.reduce((a,q)=>a+mat(q),0),foM=foes.reduce((a,q)=>a+(q.rv?mat(q):9),0);
  const K0={b,mine,foes,orb,unknownStill,runesLeft,myOrb,healer,m:occ(b)};
  // Imposible: reparte la probabilidad del orbe entre tus cartas quietas según dónde sueles ponerlo y cuánto las proteges
  if(aiD().prof&&!orb&&unknownStill.length&&!RIVAL&&!STORY){const P=PROF(),H=P.orb||{},hu=HUC(),w={};let tot=0;
    for(const q of unknownStill){const rr=hu==='blue'?LR-q.r:q.r,k1=rr+','+q.x,k2=rr+','+(11-q.x);
      let v=(1+3*((H[k1]||0)+.5*(H[k2]||0))/Math.max(1,P.g||0))*(rr===0?2.2:rr===1?1:.6);
      const guards=foes.filter(z=>z!==q&&Math.abs(z.r-q.r)<=1&&Math.abs(z.x-q.x)<=1).length;v*=1+guards*.18;w[q.id]=v;tot+=v}
    K0.orbP={};for(const id in w)K0.orbP[id]=Math.min(.9,w[id]/tot)}
  const thr=myOrb?Math.max(0,...foes.map(e=>orbThreat(K0,e))):0;
  K0.thr=thr;K0.agg=thr>=8?.8:thr>=4?1.1:(myM>=foM*1.1?2:1.6);if(RIVAL&&S&&AIC()==='blue'){K0.agg=2.6;K0.thr=0;K0.allIn=1}
  // con reloj: si la IA va perdiendo en puntos, se lanza más al ataque cuanto menos tiempo le queda
  if(S&&S.clock&&mode==='ai'&&!RIVAL){const ai=AIC(),hu=other(ai),k=S.rule==='kills',sc=c=>k?kills(S,c):(S.dmg||{})[c]||0;
    if(sc(ai)<=sc(hu)&&!(sc(ai)===sc(hu)&&clockLeft(S,ai)>60000)){const left=clockLeft(S,ai);
      if(left<=30000){K0.agg=3;K0.thr=0;K0.allIn=1}else if(left<=60000)K0.agg=Math.max(K0.agg,2.3);else if(left<=180000)K0.agg=Math.max(K0.agg,1.9)}}
  if(!RIVAL&&!STORY&&S&&S.ai){const st=aiSt(),D=aiD();K0.agg*=st.agg;K0.def=st.def*D.thr;K0.tac=st.tac;if(st.allIn)K0.def=Math.min(K0.def,.3);
    if(D.prof){const ag=PROF().ag;if(ag!=null){K0.def*=1+.5*(ag-.5);K0.agg*=1+.35*(.5-ag)}K0.tac=1}}
  /* v616 Ascenso al Castillo (enemigos de las salas, no los Bosses): no huye al verse herida; ataca, y se lanza a por las cartas
     que puede matar entre varias este turno aunque pierda una (K0.kill = cartas tuyas que puede rematar sumando sus golpes) */
  if(typeof ASCB!=='undefined'&&ASCB&&!ADV&&!(S&&S.jefB)&&AIC()==='red'&&!window.ASC_IA_OFF){K0.asc=1;K0.agg=Math.max(K0.agg,2.2);K0.def=Math.min(K0.def||1,.5);K0.kill={};
    const ap=Math.max(1,apOf(S)),mvOf=q=>(typeof ascMvBase==='function'?ascMvBase(q.t):MVN[q.t]||1);
    for(const e of foes){if(!e.rv||T[e.t].fixed)continue;const dm=mine.filter(q=>!T[q.t].fixed&&!q.zz&&!actedOf(S,q.id).atk&&md(q,e)<=Math.min(8,mvOf(q))+rngOf(q.t)).map(q=>Math.max(0,ATK(q.t)+1-(e.t==='Gc'?1:0))).sort((a,z)=>z-a).slice(0,ap);
      const tot=dm.reduce((a,v)=>a+v,0);if(dm.length>=1&&tot>=HP(e))K0.kill[e.id]=dm.length}}
  return K0}
const md=(a,b2)=>Math.abs(a.r-b2.r)+Math.abs(a.x-b2.x);
// distancia real por el tablero (rodeando terreno y cartas)
function aiDist(K,from,to){
  const key=(r,c)=>r*COLS+c,seen=new Int16Array(ROWS*COLS).fill(-1),q=[[from.r,from.x]];seen[key(from.r,from.x)]=0;
  while(q.length){const[r,c]=q.shift(),d=seen[key(r,c)];if(Math.abs(r-to.r)+Math.abs(c-to.x)<=1)return d+1;
    for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const r2=r+dr,c2=c+dc;if(r2<0||c2<0||r2>=ROWS||c2>=COLS||seen[key(r2,c2)]>=0)continue;
      const t=terr(r2,c2);if(t==='barr'||t==='mount'||t==='lake'||castleOf(t))continue;if(K.m[r2+','+c2])continue;seen[key(r2,c2)]=d+1;q.push([r2,c2])}}
  return 40}
// probabilidad de que una carta oculta sea runa u orbe (según lo visto)
function aiGuess(K,d){
  if(d.rv)return{rune:d.t==='B'?1:0,orb:d.t==='F'?1:0};if(d.mv)return{rune:0,orb:0};
  const n=Math.max(1,K.unknownStill.length);let orb=K.orb?0:1/n;if(!K.orb&&K.orbP)orb=K.orbP[d.id]||0;else if(!K.orb&&d.r===(AIC()==='red'?LR:0))orb*=2.2;
  return{rune:Math.min(.9,K.runesLeft/n),orb:Math.min(.9,orb)}}
// valor esperado de atacar a d con p
// amenaza de un rival sobre mi orbe: crece mucho al acercarse (más si el orbe está descubierto o herido)
function orbThreat(K,e){if(K.allIn)return 0;if(!K.myOrb||!e||e.c===K.myOrb.c||e.rv&&T[e.t].fixed||!e.rv&&!e.mv)return 0;const dd=md(e,K.myOrb);if(dd>6)return 0;
  const o=K.myOrb,hurt=1+(1-HP(o)/T.F.hp)*1.5;return (7-dd)*(7-dd)*(o.rv?1.6:1)*(e.rv&&e.t==='D'?1.8:1)*hurt*.55*(K.def||1)}
function aiAttackValue(K,p,d,far){
  const hpP=HP(p),thr=orbThreat(K,d);
  if(!d.rv)return aiAttackValue0(K,p,d,far)+thr*(p.t==='D'?.3:.8);
  return aiAttackValue0(K,p,d,far)+thr}
function aiAttackValue0(K,p,d,far){
  const hpP=HP(p);
  if(!d.rv){const g=aiGuess(K,d);
    if(p.t==='D')return g.rune*9+g.orb*30+(1-g.rune-g.orb)*(d.mv?1:2);
    const avg=(1-g.rune-g.orb);return -g.rune*(VAL(p.t)+4)+g.orb*(ATK(p.t,far)*1.6+8)+avg*(['So','Te','D','Gr'].includes(AT(p.t))?2.5:VAL(p.t)>14?-3:.8)}
  if(d.t==='B')return p.t==='D'?10:-VAL(p.t)-5;
  if(d.t==='F'){const dmg=p.t==='D'?15:ATK(p.t,far)+2;return (HP(d)<=dmg?400:dmg*3.2)+(p.t==='D'?20:0)}
  // combate conocido: se simula con un dado medio
  const ab=aiAbility(p,d),B=resolve(p,d,ab,4,far);
  const dealt=HP(d)-B.dHp1,taken=hpP-B.aHp1;
  let v=(B.dHp1<=0?VAL(d.t)+6:dealt/T[d.t].hp*VAL(d.t)*.8)-(B.aHp1<=0?VAL(p.t)+5:taken/T[p.t].hp*VAL(p.t)*.7);
  if(K.asc){const kl=K.kill&&K.kill[d.id];if(B.aHp1<=0&&(B.dHp1<=0||kl))v+=(VAL(p.t)+5)*.6;   /* cambio de cartas que merece la pena */
    if(kl&&B.dHp1>0)v+=(VAL(d.t)+6)*.55*dealt/Math.max(1,HP(d));   /* golpe que deja a tiro una carta que se remata este turno */
    if(B.aHp1>0)v+=1}
  if(B.dHp1>0&&!T[d.t].fixed){const n=ab==='mordisco'?2:ab==='sangria'?2:ab==='garra'||ab==='mordida'||ab==='acecho'?1:ab==='colmillo'?1.3:ab==='barrido'?1.5:ab==='dominio'?.5:0;if(n)v+=n*3/T[d.t].hp*VAL(d.t)*.8;if(ab==='dominio')v+=1.2;if(d.bl&&['Lh','Va','Dr'].includes(p.t))v+=.5
    const qn=['sxFuego','cenizaG','punal','picotazo','picado','escupe','ensarte'].includes(ab)?1:ab==='flecha'?1.3:0;if(qn)v+=qn*2.5/T[d.t].hp*VAL(d.t)*.8;if(ab==='devora')v+=(d.qm||0)*.4}
  return v}
// habilidad elegida, respetando puntos y límites del turno
function aiAbility(p,d){const ab=aiAbility0(p,d);if(!ab)return null;const ap=apOf(S),ac=actedOf(S,p.id);
  if(H2AB.includes(ab)){if((S.h2||ap<2)&&!(CF(p)&&!ac.h2)){const h=(ABH[T[p.t].ab]||[])[0];return h&&!ac.h1?h[0]:null}return ab}
  if(H1AB.includes(ab)&&ac.h1)return null;return ab}
function occAdjFoes(p){let n=0;for(const q of S.board)if(q.c!==p.c&&!T[q.t].fixed&&Math.abs(q.r-p.r)+Math.abs(q.x-p.x)===1)n++;return n}
function aiAbility0(p,d){const me=T[p.t].ab,tn=(S&&S.tn)||0;
  if(me==='drakhul'){if(!(p.cdD!=null&&tn-p.cdD<20)&&!T[d.t].fixed&&d.t!=='Bo'){const B=resolve(p,d,'duelo',4,false);if(B.dHp1<=0&&B.aHp1>0)return'duelo'}return'dkGolpe'}
  if(me==='krognar')return'krGolpe';
  if(typeof legAI==='function'){const lg=legAI(p,d);if(lg!==undefined)return lg}
  if(T[p.t].fur){const fr=furAI(p,d);if(fr!==undefined)return fr}
  if(T[p.t].crm){const cr=crmAI(p,d);if(cr!==undefined)return cr}
  if(T[p.t].bos){const bo=bosAI(p,d);if(bo!==undefined)return bo}
  if(T[p.t].ena&&typeof enaAI==='function'){const en=enaAI(p,d);if(en!==undefined)return en}
  if(me==='manticora')return'mcAguijon';if(me==='medusa')return d.vn>=2&&apOf(S)>=2&&!S.h2?'mePetrif':'meMirada';if(me==='quimera')return'qtZarpa';if(me==='pantera')return'pvGarra';
  if(me==='basilisco')return'bsMordisco';if(me==='oso')return'opZarpa';if(me==='aracne')return'arPicadura';if(me==='salamandra')return'szLengua';
  if(me==='wyvern')return'wpPlaga';
  if(me==='gmaestre')return(p.gb||0)<5?'gmFuria':null;if(me==='elemental')return'elem';if(me==='inquisidor')return d.mk?'inqDisp':'inq';if(me==='mguerrero')return'mgMarca';
  if(me==='ballestero')return d.mk&&d.rv&&HP(d)<=ATK(p.t)+4?'bpRemate':'bpMarca';if(me==='alquimista')return S.board.filter(z=>z.c===d.c&&z!==d&&z.mk&&cheb(z,d)<=1).length>=2?'aqMezcla':'aqMarca';
  if(me==='caballeroA')return'cbCarga';if(me==='redimido')return'vrGolpe';
  if(p.t==='D'&&p.sk==='drg')return'punal';if(me==='caballeroD')return'mandatoD';if(me==='wyrm'||me==='escuderoD')return'furia';if(me==='jinetea')return'flecha';if(me==='draco')return'escupe';if(me==='brasa')return'picotazo';
  if(me==='devora')return d.qm>0?'devora':null;if(me==='ceniza')return'cenizaG';if(me==='sectario')return T[d.t].fixed?null:'sxFuego';if(me==='sombria')return p.cdP!=null&&tn-p.cdP<4?null:'picado';
  if(me==='viajero')return p.cdA!=null&&tn-p.cdA<8||!d.rv||T[d.t].fixed||HP(p)<=ATK(d.t)+3?null:'abismo';
  if(me==='jinetel'){const q=occ(S.board)[(d.r+(d.r-p.r))+','+(d.x+(d.x-p.x))];return q&&q.c!==p.c&&!T[q.t].fixed?'ensarte':null}
  if(me==='alfa')return'colmillo';if(me==='dracula')return'mordisco';if(me==='anciano')return'sangria';if(me==='brujo')return'mente';if(me==='hibrido')return'garra';if(me==='noble')return'dominio';
  if(me==='necrofago')return'furia';if(me==='acechador')return BEHIND(p,d)&&d.t!=='F'?'acecho':'zarpazo';
  if(me==='licantropo'){const dr=d.r-p.r,side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]];return side.some(([a,b2])=>S.board.some(q=>q.r===d.r+a&&q.x===d.x+b2&&q.c!==p.c&&!T[q.t].fixed))?'barrido':'mordida'}
  if(me==='sucubo')return d.t!=='F'&&HP(d)>4?'atraer':null;
  if(me==='recluta')return'embestida';if(me==='sombra')return'empuje';if(me==='picaro')return'ejecucion';if(me==='subdito')return'furia';if(me==='larva')return d.st?null:'veneno';
  if(me==='escudero')return d.rv&&ATK(d.t)>=2?'escudo':null;
  if(me==='lancero'){const q=occ(S.board)[(d.r+(d.r-p.r))+','+(d.x+(d.x-p.x))];return q&&q.c!==p.c&&!['B','Gr','F'].includes(q.t)?'desafio':null}
  if(me==='dragon')return Math.abs(d.r-p.r)+Math.abs(d.x-p.x)>1?'fuegodragon':(d.rv&&HP(d)>12&&apOf(S)>=2&&!S.h2?'fuegodragon':'furiadragon');if(me==='espectro')return'empuje';if(me==='comandante')return'mandato';if(me==='mago')return'fuego';if(me==='guerrero'){const q=occ(S.board)[(d.r+(d.r-p.r))+','+(d.x+(d.x-p.x))];return q&&q.c!==p.c&&!['B','Gr','F'].includes(q.t)?'desafio':'embestida'}if(me==='capitan')return'furia';if(me==='soldado')return d.rv&&ATK(d.t)>=HP(p)*.5?'escudo':'embestida';
  if(me==='paladin')return'vigor';if(me==='fe')return d.rv&&ATK(d.t)>=HP(p)*.6?'escudo':'furia';
  if(me==='asesino'&&(occAdjFoes(p)>=2||HP(p)<=4))return'ejecucion';
  if(me==='asesino')return d.rv&&d.t!=='F'&&HP(d)>T.A.r&&HP(p)<=6?'sigilo':(d.rv&&HP(d)<=T.A.r?'sigilo':'ejecucion');return null}
// lo bien colocada que está una carta
function aiPos(K,p,r,x){
  const at={r,x},hpk=HP(p)/T[p.t].hp;let s=0;
  // peligro: rivales conocidos que la matarían, y desconocidos que se han movido
  for(const e of K.foes){if(e.rv&&T[e.t].fixed)continue;const dd=Math.abs(e.r-r)+Math.abs(e.x-x);if(dd>2)continue;
    const dg=K.asc?.3:K.agg>1.5?.65:1;if(e.rv){const hit=ATK(e.t)+2;if(hit>=HP(p))s-=(dd===1?1:.5)*(VAL(p.t)+4)*(K.asc?.3:1);else s-=(dd===1?.5:.2)*hit*dg}else if(e.mv&&dd===1)s-=VAL(p.t)*.15*dg}
  if(p.t==='F'||p.t==='B')return s;
  // heridas: hacia el sanador
  if(hpk<.45&&K.healer&&p!==K.healer&&!K.asc)s-=md(at,K.healer)*.9;
  // defensa del orbe
  const threats=K.myOrb?K.foes.filter(e=>(e.rv?!T[e.t].fixed:e.mv)&&md(e,K.myOrb)<=4):[];
  if(['G'].includes(AT(p.t))&&K.myOrb&&K.mine.filter(q=>AT(q.t)==='G').indexOf(p)===0)s-=Math.max(0,md(at,K.myOrb)-2)*1.2;
  if(threats.length&&!['H'].includes(AT(p.t))){const near=Math.min(...threats.map(e=>md(at,e)));s-=near*(VAL(p.t)>12?.9:.5)}
  // defensa a toda costa: si alguien va de camino a mi orbe, ir a por él y taponar el paso
  {const top=K.myOrb?K.foes.map(e=>({e,w:orbThreat(K,e)})).filter(z=>z.w>0).sort((a,b)=>b.w-a.w)[0]:null;
   if(top&&AT(p.t)!=='H'&&!(p.t==='D'&&K.orb&&top.w<8)){const k=Math.min(4,top.w/6);s-=md(at,top.e)*k*(hpk<.3?.4:1);
     const dO=md(at,K.myOrb),dE=md(top.e,K.myOrb);if(dO<=dE&&dO<=2)s+=k*1.5}}
  // sanador: detrás y cerca de los suyos
  if(AT(p.t)==='H'){s+=(AIC()==='red'?LR-r:r)*.4;const allies=K.mine.filter(q=>q!==p&&!T[q.t].fixed);if(allies.length)s-=Math.min(...allies.map(q=>md(at,q)))*.3;return s}
  // ataque: al orbe si se conoce; si no, a las cartas quietas (posible orbe) o hacia el campo rival
  const atkRole=['D','A','So','Te','Ca','Ma','G','M','R','Gr','BE','Es','Br'].includes(AT(p.t));
  // los dragones van siempre a por ti
  if(p.t==='BE'){const tg=K.foes.filter(e=>!(e.rv&&T[e.t].fixed));if(tg.length)s-=Math.min(...tg.map(e=>md(at,e)))*1.4}
  const A=K.agg||1;
  if(atkRole&&(K.asc||hpk>=(A>1.5?.3:.45))){
    if(RAPM&&!ADV){const tg=K.foes.filter(e=>!T[e.t].fixed);if(tg.length)s-=Math.min(...tg.map(e=>md(at,e)))*.9*A}   // modo Rápido: no hay orbe, a por la carta rival más cercana
    else if(K.orb)s-=aiDist(K,at,K.orb)*(p.t==='D'?2.2:1.1)*Math.max(1,A*.8);
    else if(p.t==='D'&&K.unknownStill.length){s-=Math.min(...K.unknownStill.map(e=>md(at,e)-(K.orbP?8*(K.orbP[e.id]||0):0)))*1.1*A}
    else if(K.orbP){const tg=K.unknownStill.reduce((a,e)=>(K.orbP[e.id]||0)>(K.orbP[a.id]||0)?e:a);s-=md(at,tg)*.45*A;s+=(AIC()==='red'?r:LR-r)*.15*A}
    else s+=(AIC()==='red'?r:LR-r)*.35*A;
    // cazar: acercarse a rivales descubiertos que puede matar o dañar mucho
    const prey=K.foes.filter(e=>e.rv&&!T[e.t].fixed&&(HP(e)<=ATK(p.t)+4||K.kill&&K.kill[e.id]));if(prey.length)s-=Math.min(...prey.map(e=>md(at,e)))*(K.asc?.7:.35)*A;
    // mantenerse junto a aliados (no ir solo al matadero)
    const al=K.mine.filter(q=>q!==p&&!T[q.t].fixed);if(al.length)s-=Math.max(0,Math.min(...al.map(q=>md(at,q)))-2)*.25}
  if(castleOf(terr(r,x))===AIC()&&p.t!=='F')s-=.6;
  return s}
// valor de atravesar cartas (Espectro/Alma y Noctis): daño a rivales, cura a aliados; nt = con Noche de sangre
function aiPassV(K,p,t,nt){if(p.t!=='Es'&&p.t!=='Nx'&&!p.rs)return 0;const rs=!!p.rs;const dr=Math.sign(t.r-p.r),dc=Math.sign(t.x-p.x),L=Math.max(Math.abs(t.r-p.r),Math.abs(t.x-p.x));let s=0;
  for(let j=1;j<L;j++){const q=K.m[(p.r+dr*j)+','+(p.x+dc*j)];if(!q||T[q.t].fixed&&q.rv)continue;
    if(q.c!==p.c){if(q.air)continue;const dm=rs?2:3;if(!q.rv)s+=1.2+(nt||rs?.6:0);else s+=HP(q)<=dm?VAL(q.t)+6:(dm+(nt||rs?3:0))/T[q.t].hp*VAL(q.t)*.8}else if(!rs){const miss=T[q.t].hp-HP(q);if(miss>0)s+=Math.min(2,miss)/T[q.t].hp*VAL(q.t)*.5}}
  return s}
// lo que vale bendecir/limpiar a un aliado: sangrado y quemadura (cada turno), maldición, aturdimiento y marca
function aiCleanV(q){const n=(q.bl||0)+(SEALED(q)?0:(q.qm||0)),hp=HP(q),w=VAL(q.t)/T[q.t].hp;let v=Math.min(n*3,hp+2)*w*1.4;
  if(q.st==='curse')v+=Math.min((q.stn||1)*3,hp+2)*w*1.2;if(q.zz)v+=2;if(q.mk)v+=.6;if(n>=hp)v+=VAL(q.t)*.6;return v}
// valor de la quemadura y de los refuerzos de un tablero para la IA
function aiFire(bd,ai){let v=0;for(const z of bd){if(T[z.t].fixed)continue;const s=z.c===ai?-1:1;v+=s*Math.min(z.qm||0,HP(z))*1.6;if(z.c===ai)v+=(z.gr?1.3:0)+(z.ob?.9:0)+(z.gd?1.2:0)+(z.air?1:0);else if(z.qm&&SEALED(z))v+=.4}return v}
function aiSimV(S,fn){try{const ai=AIC(),pt=fn(),b2=pt.board||S.board;if(pt.phase==='over')return pt.winner===ai?500:-200;return aiMat(b2,ai)-aiMat(S.board,ai)+aiFire(b2,ai)-aiFire(S.board,ai)}catch(e){return 0}}
// todas las jugadas posibles con su valor
function aiPlans(S,K){
  const plans=[],b=K.b;
  for(const p of K.mine){if(T[p.t].fixed)continue;if(p.t==='BE'&&!p.rv)continue;
    const here=aiPos(K,p,p.r,p.x);
    for(const t of(actedOf(S,p.id).atk?[]:attacks(p,b))){const d=K.m[t.r+','+t.x];plans.push({s:aiAttackValue(K,p,d,!!t.far)+(K.agg||1)*.6+(K.tac&&d.rv&&!T[d.t].fixed&&HP(d)<=ATK(p.t)+3?3:0),atk:1,id:p.id,r:t.r,x:t.x,p,d})}
    const AC=actedOf(S,p.id),AP=apOf(S);
    for(const h of(AC.h1?[]:healTargets(p,b))){const t=K.m[h.r+','+h.x],miss=T[t.t].hp-HP(t);if(miss<3)continue;plans.push({s:Math.min(miss,3.5)/T[t.t].hp*VAL(t.t)*2.2+(miss>=T[t.t].hp*.5?3:0),heal:1,id:p.id,r:h.r,x:h.x})}
    for(const t of chestTargets(p,b).filter((t,i,a)=>a.findIndex(z=>z.chest===t.chest)===i)){if(HP(p)>5)plans.push({s:5.5,chest:t.chest,id:p.id})}
    if((p.t==='Br'||p.t==='Dz')&&!AC.h1)for(const h of hexTargets(p,b)){const q=K.m[h.r+','+h.x];plans.push({s:q.c===p.c?Math.min(4,T[q.t].hp-HP(q))*.6+aiCleanV(q):(q.rv?Math.min(HP(q),6)*.5+VAL(q.t)*.08:1.2),hex:1,id:p.id,r:h.r,x:h.x})}
    const H2OK=AP>=2&&!S.h2;
    // Revelación (Bruja/Oráculo): descubrir una carta quieta que puede ser el orbe o una runa; además cura +3 al aliado más herido
    if(H2OK&&(p.t==='Br'||p.t==='Dz')){const hu=K.mine.filter(z=>!T[z.t].fixed&&HP(z)<T[z.t].hp).sort((a,z)=>HP(a)-HP(z))[0],hv=hu?Math.min(3,T[hu.t].hp-HP(hu))/T[hu.t].hp*VAL(hu.t)*2.2:0;
      for(const q of K.foes){if(q.rv||q.mv)continue;const g=aiGuess(K,q);plans.push({s:.5*(g.orb*14+g.rune*4)+hv-1.5,rev:1,id:p.id,r:q.r,x:q.x})}}
    // Pacto de Sangre: Súcubo (sangrado/bendición) y habilidades propias de Drácula y el Anciano
    if(p.t==='Sc'&&!AC.h1)for(const h of spTargets(p,b)){const q=K.m[h.r+','+h.x];if(!q)continue;if(q.c!==p.c&&q.rv&&q.t!=='F'&&!q.bl)plans.push({s:1.3+VAL(q.t)*.04,sp:'sucu',id:p.id,r:h.r,x:h.x});else if(q.c===p.c&&(q.bl||q.zz||q.st==='curse'||q.qm>0&&!SEALED(q)))plans.push({s:1+aiCleanV(q),sp:'sucu',id:p.id,r:h.r,x:h.x})}
    if(H2OK&&p.t==='Lh'&&spOk(S,p,'embiste'))for(const h of spTargets(p,b))if(h.sp==='embiste'){const d=K.m[h.r+','+h.x];if(!d)continue;const dr=Math.sign(h.r-p.r),dc=Math.sign(h.x-p.x),B=resolve({...p,r:h.r-dr,x:h.x-dc},d,'embiste',4,false);
      plans.push({s:(B.dHp1<=0?VAL(d.t)+6:(HP(d)-B.dHp1)/T[d.t].hp*VAL(d.t)*.8)-(B.aHp1<=0?VAL(p.t)+5:(HP(p)-B.aHp1)/T[p.t].hp*VAL(p.t)*.7)+.6,sp:'embiste',id:p.id,r:h.r,x:h.x})}
    if(H2OK&&AP>=3&&p.t==='Nb'&&spOk(S,p,'sacri'))for(const h of spTargets(p,b))if(h.sp==='sacri'){const a=K.m[h.r+','+h.x];if(!a||actedOf(S,a.id).atk)continue;let best=0;
      for(const t of attacks(a,b)){const d=K.m[t.r+','+t.x];if(!d||!d.rv||T[d.t].fixed&&d.t!=='F')continue;const B0=resolve(a,d,null,4,t.far),B5=resolve({...a,bf:5},d,null,4,t.far);if(B0.dHp1>0&&B5.dHp1<=0)best=Math.max(best,d.t==='F'?50:VAL(d.t)*.7)}
      if(best)plans.push({s:best-Math.floor(HP(p)/2)*.12,sp:'sacri',id:p.id,r:h.r,x:h.x})}
    if(H2OK&&p.t==='Bm'&&spOk(S,p,'marca'))for(const h of spTargets(p,b))if(h.sp==='marca'){const q=K.m[h.r+','+h.x];if(q&&q.rv&&!T[q.t].fixed)plans.push({s:VAL(q.t)*.22+(HP(q)>6?1:0),sp:'marca',id:p.id,r:h.r,x:h.x})}
    if(T[p.t].drg||T[p.t].alb||T[p.t].tox||T[p.t].fur||T[p.t].crm||T[p.t].bos||T[p.t].ena||p.t==='D'&&p.sk==='drg'){
      for(const h of spTargets(p,b)){if(!(SPD[h.sp]||SPA[h.sp]||SPT[h.sp]||SPF[h.sp])||h.sp==='cbEscolta'||h.sp==='control'||SPEMPTY.includes(h.sp)&&!(typeof crmAiSp==='function'&&crmAiSp(h,b,p))||!spOk(S,p,h.sp))continue;const v=aiSimV(S,()=>applySp(S,p.id,h.r,h.x,h.sp,4))-(h.sp==='ofrenda'?.5:0)+(h.sp==='wpCharcos'||h.sp==='dcFuego'?1.2*[[h.r,h.x],[h.r+Math.sign(h.r-p.r),h.x+Math.sign(h.x-p.x)]].filter(([r,c])=>b.some(z=>z.r===r&&z.x===c&&z.c!==p.c&&!T[z.t].fixed&&!(h.sp==='wpCharcos'&&(TOXI(z)||z.vn>2)))).length:0);if(v>.4)plans.push({s:v,sp:h.sp,id:p.id,r:h.r,x:h.x})}
      if(H2OK)for(const[k]of selfAbs(S,p)){let v=-1;
        if(k==='rasante'){const pr={...p,rs:1};for(const t of moves(pr,b)){const pv=aiPassV(K,pr,t,0);if(pv>0)v=Math.max(v,aiPos(K,p,t.r,t.x)-here+pv-.5)}}
        else v=aiSimV(S,()=>applySelf(S,p.id,k))-.3;
        if(v>.4)plans.push({s:v,self:k,id:p.id})}
      if(T[p.t].ena&&typeof enaAiPlans==='function')try{enaAiPlans(S,p,b,plans,H2OK)}catch(e){console.warn(e)}}
    if(typeof legAiPlans==='function')try{legAiPlans(S,p,b,plans)}catch(e){console.warn(e)}
    if(H2OK)for(const[k]of selfAbs(S,p)){let v=-1;if(k==='banquete'){const n=b.filter(q=>q.c!==p.c&&q.bl>0&&cheb(q,p)<=3).length;if(n>=2&&HP(p)<T[p.t].hp)v=n*1.3}
      if(k==='estallido'){let d2=0;for(const q of b)if(q.c!==p.c&&q.bl>0&&cheb(q,p)<=2)d2+=q.bl*2;let kl=0;for(const q of b)if(q.c!==p.c&&q.bl>0&&cheb(q,p)<=2&&HP(q)<=q.bl*2)kl+=VAL(q.t)*.5+3;if(d2>=2)v=d2*1.3+kl}if(k==='manada'){const mv=manada(p,b),gain=mv.reduce((a,[q,[r,c]])=>a+Math.max(0,md(q,p)-2),0),near=b.some(q=>q.c!==p.c&&!T[q.t].fixed&&md(q,p)<=4);if(gain>=3)v=gain*.7+(near?2.5:0)}
      // Noche de sangre: va ANTES de atravesar; vale lo que el mejor paso con sangrado (+ un poco para que la elija primero)
      if(k==='nocturno'&&AP>=3&&!AC.mv){let bv=-1;for(const t of moves(p,b)){const pv=aiPassV(K,p,t,1);if(pv>aiPassV(K,p,t,0))bv=Math.max(bv,aiPos(K,p,t.r,t.x)-here+pv)}if(bv>0)v=bv+.4}
      if(v>0)plans.push({s:v,self:k,id:p.id})}
    // Lluvia de flechas (Arquero): si alcanza a 2 o más rivales
    if(H2OK&&!AC.atk&&p.t==='R')for(const t of attacks(p,b)){const hs=volleyCells(p,t.r,t.x).map(c=>K.m[c.r+','+c.x]).filter(q=>q&&q.c!==p.c);if(hs.length<2)continue;
      let v=0;for(const q of hs){if(q.rv&&T[q.t].fixed)continue;v+=q.rv?(HP(q)<=2?VAL(q.t)+6:2/T[q.t].hp*VAL(q.t)*1.8):1.3}
      plans.push({s:v-1.2,volley:1,id:p.id,r:t.r,x:t.x})}
    // Teletransporte (Mago): cambiar el sitio con un aliado o un rival a la vista
    if(H2OK&&!AC.mv&&p.t==='Ma')for(const t of teleTargets(p,b)){const q=K.m[t.r+','+t.x];if(!q)continue;
      const pp={...p,r:q.r,x:q.x},qq={...q,r:p.r,x:p.x},bb=b.map(z=>z.id===p.id?pp:z.id===q.id?qq:z),K2={...K,m:occ(bb)};
      let v=aiPos(K2,p,q.r,q.x)-here;
      if(q.c===p.c)v+=aiPos(K2,q,p.r,p.x)-aiPos(K,q,q.r,q.x);
      else if(K.myOrb){v+=(md(qq,K.myOrb)-md(q,K.myOrb))*(q.rv?VAL(q.t)*.25:.6)}
      let bestA=0;for(const a2 of attacks(pp,bb)){const d=K2.m[a2.r+','+a2.x];if(d&&d.c!==p.c)bestA=Math.max(bestA,aiAttackValue(K2,pp,d,!!a2.far))}
      plans.push({s:v+bestA*.7-3,tele:1,id:p.id,r:t.r,x:t.x})}
    // Llamada (Capitán): traer a un aliado junto a él
    if(H2OK&&p.t==='Ca')for(const t of callTargets(p,b)){const q=K.m[t.r+','+t.x],cell=rezCell(p,b);if(!q||!cell)continue;
      const qq={...q,r:cell[0],x:cell[1]},bb=b.map(z=>z.id===q.id?qq:z),K2={...K,m:occ(bb)};
      let v=aiPos(K2,q,cell[0],cell[1])-aiPos(K,q,q.r,q.x);
      if(HP(q)/T[q.t].hp<.45&&K.healer&&q!==K.healer)v+=(md(q,K.healer)-md(qq,K.healer))*.9;
      let bestA=0;for(const a2 of attacks(qq,bb)){const d=K2.m[a2.r+','+a2.x];if(d&&d.c!==q.c)bestA=Math.max(bestA,aiAttackValue(K2,qq,d,!!a2.far))}
      plans.push({s:(v+bestA*.6)*(K.agg>1.5?1.3:1)-1.5,call:1,id:p.id,r:t.r,x:t.x})}
    if(canRez(S,p)){const best=rezList(S,AIC(),p).sort((a,b2)=>VAL(b2)-VAL(a))[0];plans.push({s:VAL(best)*.9,rez:best,id:p.id})}
    for(const t of(AC.mv&&S.freeMv!==p.id?[]:moves(p,b))){
      let s=aiPos(K,p,t.r,t.x)-here;
      s+=aiPassV(K,p,t,p.nt);
      // tras moverse, ¿podrá atacar algo bueno?
      const pp={...p,r:t.r,x:t.x},bb=b.map(q=>q.id===p.id?pp:q);let bestA=0;
      for(const a2 of attacks(pp,bb)){const d=K.m[a2.r+','+a2.x];bestA=Math.max(bestA,aiAttackValue(K,pp,d,!!a2.far))}
      plans.push({s:s+bestA*.85,id:p.id,r:t.r,x:t.x,mv:1})}}
  return plans}
// anticipación: cuánto empeora (o mejora) la jugada lo que el rival puede hacer después
function aiWorst(bd,ai,omni){let worst=0;const m2=occ(bd);
  for(const e of bd){if(e.c===ai||T[e.t].fixed)continue;if(!omni&&!e.rv&&!e.mv)continue;
    for(const t of attacks(e,bd)){const d=m2[t.r+','+t.x];if(!d||d.c!==ai)continue;let loss;
      if(d.t==='F'){const dm=e.t==='D'?15:ATK(e.t,!!t.far)+2;loss=HP(d)<=dm?300:dm*3}
      else if(d.t==='B')loss=0;else{const B=resolve(e,d,null,4,!!t.far);loss=(B.dHp1<=0?VAL(d.t)+6:(HP(d)-B.dHp1)/T[d.t].hp*VAL(d.t))-(B.aHp1<=0?VAL(e.t)+5:0)}
      if(loss>worst)worst=loss}}return worst}
function aiMat(bd,ai){let v=0;for(const z of bd){if(T[z.t].fixed&&z.t!=='F')continue;const w=z.t==='F'?40*HP(z)/T.F.hp:VAL(z.t)*HP(z)/T[z.t].hp;v+=z.c===ai?w:-w}return v}
function _getS(){return S}function _setS(v){S=v}
function aiLook(S,K,q,w0){try{if(!(q.mv||q.atk))return 0;const ai=AIC(),omni=aiD().omni;
    const ab=q.atk?aiAbility(q.p,q.d):null,pt=applyMove(S,q.id,q.r,q.x,ab,ab&&ab!=='sigilo'?4:0),b2=(pt.board||S.board);
    if(pt.phase==='over')return pt.winner===ai?500:-500;
    let v=(aiMat(b2,ai)-aiMat(S.board,ai))*.5-Math.max(0,aiWorst(b2,ai,omni)-w0)*(K.asc?.25:.6);
    if(aiD().combo&&!aiLook._in){const S2={...S,...pt};if(S2.turn===ai&&apOf(S2)>=1){const S0=_getS();aiLook._in=1;try{_setS(S2);const K2=aiKnow(S2),pl=aiPlans(S2,K2);let m=0;for(const z of pl)if(z.s>m)m=z.s;v+=m*.45}finally{_setS(S0);aiLook._in=0}}}
    return v}catch(e){return 0}}
let BOSSBUSY=0;   // hasta cuándo dura la animación de aparición del boss
/* v807 (lo pidió David): la IA juega más pausada: tras una animación (combate, cura…) espera AI_PAUSA ms antes de la siguiente jugada,
   y entre jugadas sin animación AI_PASO ms (save, escenario.js). Así se ve bien qué ha hecho. */
let AIWAIT=0;const AI_PAUSA=1100,AI_PASO=1400;
function aiMove(){
  if(mode!=='ai'||S.phase!=='play'||S.turn!==AIC())return;
  if(!AISIM&&performance.now()<BOSSBUSY){setTimeout(aiMove,BOSSBUSY-performance.now()+150);return}
  aiChatter();
  if(animating||coinBusy||RVBUSY){if(!AISIM)AIWAIT=1;return setTimeout(aiMove,300)}
  if(AIWAIT&&!AISIM){AIWAIT=0;return setTimeout(aiMove,AI_PAUSA)}
  const K=aiKnow(S),b=K.b,EX=S.extra;
  if(S.land===AIC()){const e=(S.abyss||[]).find(z=>z.p.c===AIC()),cs=landCells(S,AIC());if(e&&cs.length){let best=null;
      for(const[r,x]of cs){let v=aiPos(K,{...e.p,r,x},r,x)*.3;for(const q of S.board)if(q.c!==AIC()&&!T[q.t].fixed&&!q.air&&cheb({r,x},q)<=2)v+=q.rv?(HP(q)<=2?VAL(q.t)+6:2):1;if(!best||v>best.v)best={v,r,x}}
      return save(applyLand(S,best.r,best.x))}}
  if(false){const p=b.find(q=>q.id===EX.id);if(!p)return save(passExtra(S));
    if(EX.stage==='move'){// sigilo: alejarse del peligro y volver hacia los suyos
      let best=null;for(const t of moves(p,b)){const s=aiPos(K,p,t.r,t.x)+(K.healer?-md(t,K.healer)*.4:0);if(!best||s>best.s)best={s,t}}
      const here=aiPos(K,p,p.r,p.x);return save(best&&best.s>here?applyMove(S,p.id,best.t.r,best.t.x):passExtra(S))}
    let best=null;
    for(const t of attacks(p,b)){const d=K.m[t.r+','+t.x],s=aiAttackValue(K,p,d,!!t.far);if(!best||s>best.s)best={s,t,d}}
    for(const h of healTargets(p,b)){const t=K.m[h.r+','+h.x],s=(T[t.t].hp-HP(t))/T[t.t].hp*VAL(t.t)*2;if(!best||s>best.s)best={s,t:h,heal:1}}
    if(!best||best.s<=.5)return save(passExtra(S));
    if(best.heal)return save(applyHeal(S,p.id,best.t.r,best.t.x,DIE()));
    const ab=aiAbility(p,best.d);return save(applyMove(S,p.id,best.t.r,best.t.x,ab,ab&&ab!=='sigilo'?DIE():0))}
  if(apOf(S)<1){const p=S.freeMv&&b.find(q=>q.id===S.freeMv);if(p){let best=null;for(const t of moves(p,b)){const s=aiPos(K,p,t.r,t.x)+aiPassV(K,p,t,p.nt)+(K.healer?-md(t,K.healer)*.4:0);if(!best||s>best.s)best={s,t}}
    if(best&&best.s>aiPos(K,p,p.r,p.x))return save(applyMove(S,p.id,best.t.r,best.t.x))}return save(passTurn(S))}
  const plans=aiPlans(S,K);if(!plans.length)return save(passTurn(S));
  const D=aiD();
  // anticipación (Difícil e Imposible): simula cada jugada buena y mira la mejor respuesta del rival
  const LK=Math.max(D.look||0,K.tac?5:0),LW=D.look?D.lw:.6;
  if(LK){plans.sort((a,b2)=>b2.s-a.s);const w0=aiWorst(S.board,AIC(),D.omni);for(const q of plans.slice(0,LK))q.s+=aiLook(S,K,q,w0)*LW}
  // variedad entre jugadas casi iguales (mucha en la Estúpida)
  plans.forEach(q=>q.s+=Math.random()*D.noise);plans.sort((a,b2)=>b2.s-a.s);let best=plans[0];
  // la Estúpida a veces hace cualquier cosa, o se olvida de seguir jugando
  if(D.rand&&Math.random()<D.rand)best=plans[Math.random()*plans.length|0];
  if(D.pass&&Math.random()<D.pass&&apOf(S)<AP_MAX)return save(passTurn(S));
  /* 9-dic-2026: los niveles fáciles hacen menos jugadas por turno (D.act) */
  if(D.act&&apOf(S)<=AP_MAX-D.act)return save(passTurn(S));
  // si nada merece la pena, termina el turno
  if(best.s<(K.agg>1.5?-.6:.2)&&apOf(S)<AP_MAX)return save(passTurn(S));
  if(best.rez)return save(applyRez(S,best.id,best.rez));
  if(best.chest)return save(applyChest(S,best.id,best.chest));
  if(best.volley)return save(applyVolley(S,best.id,best.r,best.x,aiDie()));
  if(best.tele){sfx.whoosh();return save(applyTele(S,best.id,best.r,best.x))}
  if(best.call){sfx.whoosh();return save(applyCall(S,best.id,best.r,best.x))}
  if(best.heal)return save(applyHeal(S,best.id,best.r,best.x,aiDie()));
  if(best.hex)return save(applyHex(S,best.id,best.r,best.x));
  if(best.rev)return save(applyRev(S,best.id,best.r,best.x,aiDie()));
  if(best.self)return save(applySelf(S,best.id,best.self));
  if(best.sp)return save(applySp(S,best.id,best.r,best.x,best.sp,aiDie()));
  if(best.atk){const ab=aiAbility(best.p,best.d);return save(applyMove(S,best.id,best.r,best.x,ab,ab&&ab!=='sigilo'?aiDie():0))}
  save(applyMove(S,best.id,best.r,best.x));
}

// pruebas internas: partidas IA contra IA sin pantalla (simGame / simBatch desde la consola)
window.simGame=(cR,cB,maxT=900)=>{const m0=mode,S0=S;mode='ai';AISIM=true;S=fresh();S.ai=cB;const bl=aiSetup();S.ai=cR;const rl=aiSetup().map((p,i)=>({...p,id:'r'+i,c:'red',r:LR-p.r,x:11-p.x}));
  S={...S,board:[...rl,...bl],phase:'play',turn:'red',red:{ready:true},blue:{ready:true}};let n=0,err=null;
  while(S.phase==='play'&&n<maxT){AISIDE=S.turn;S.ai=S.turn==='red'?cR:cB;try{aiMove()}catch(e){err=String(e.stack||e);break}n++}
  const r={w:S.winner,n,err,tn:S.tn,dead:(S.dead||[]).length,why:S.reason};AISIM=false;S=S0;mode=m0;AISIDE='blue';return r};
window.simFac=(fR,fB,cR,cB,maxT=900)=>{const m0=mode,S0=S;mode='ai';AISIM=true;S=fresh();S.fac={red:fR,blue:fB};S.ai=cB;AISIDE='blue';const bl=aiSetup();S.ai=cR;AISIDE='red';const rl=aiSetup().map((p,i)=>({...p,id:'r'+i,c:'red',r:LR-p.r,x:11-p.x}));
  const fx2=q=>({...q,sk:S.fac[q.c],t:facT(q.t,S.fac[q.c])});S={...S,board:[...rl,...bl].map(fx2).filter(q=>q.t!=='Db'),phase:'play',turn:'red',red:{ready:true},blue:{ready:true}};let n=0,err=null;const ab={};
  while(S.phase==='play'&&n<maxT){AISIDE=S.turn;S.ai=S.turn==='red'?cR:cB;try{aiMove()}catch(e){err=String(e.stack||e);break}const l=S.last;if(l&&l.selfab)ab[l.selfab.k]=(ab[l.selfab.k]||0)+1;if(l&&l.battle&&l.battle.ab)ab[l.battle.ab]=(ab[l.battle.ab]||0)+1;n++}
  const r={w:S.winner,n,err,ab,boss:BOSSM?{at:S.bossAt,done:S.bossDone,kill:S.bossKill,bad:S.board.filter(q=>q.t!=='Bo'&&terr(q.r,q.x)).map(q=>q.t+'@'+q.r+','+q.x+':'+terr(q.r,q.x)+(q.air?'(aire)':'')).join(' ')}:null};AISIM=false;S=S0;mode=m0;AISIDE='blue';return r};
window.simBatch=(a,b,N)=>{let wa=0,wb=0,dr=0,tn=0,err=0;for(let i=0;i<N;i++){const sw=i%2,r=sw?simGame(b,a):simGame(a,b);if(r.err){err++;window.lastErr=r.err}
  const aw=sw?r.w==='blue':r.w==='red',bw=sw?r.w==='red':r.w==='blue';if(aw)wa++;else if(bw)wb++;else dr++;tn+=r.tn||0}return{wa,wb,dr,tn:Math.round(tn/N),err}};
try{init3D()}catch(e){console.error(e);R3=null}
// precarga del resplandor del orbe (texturas y shaders listos antes de que aparezca)
try{if(R3){const pre=new THREE.Group();pre.position.set(0,-60,0);pre.add(orbHalo('red'),orbHalo('blue'));R3.scene.add(pre);R3.renderer.compile(R3.scene,R3.cam)}}catch(e){console.warn(e)}
// ---------- marcador: daño causado (números que ruedan como un candado), bajas y reloj ----------
const SB=document.createElement('div');SB.id='sb';SB.className='glass';app.appendChild(SB);
new MutationObserver(()=>{if(SB.parentNode!==app)app.appendChild(SB)}).observe(app,{childList:true});let sbKey='',sbBusy=false;
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function sbName(col){if(mode==='online')return S['name_'+col]||CN[col];if(mode==='ai')return col===AIC()?((S&&S.ai&&S.ai.name)||'IA'):(accName()||'Tú');return CN[col]}
function odoSet(el,v){const s=String(Math.max(0,v|0)).padStart(4,'0');if(el.children.length!==s.length){el.innerHTML=[...s].map(()=>'<i><b>'+[0,1,2,3,4,5,6,7,8,9].map(n=>'<span>'+n+'</span>').join('')+'</b></i>').join('')}
  [...s].forEach((d,i)=>{el.children[i].firstChild.style.transform='translateY('+(-1.1*d)+'em)'})}
const fmtT=ms=>{ms=Math.max(0,ms);const t=Math.ceil(ms/1000);return (t/60|0)+':'+String(t%60).padStart(2,'0')};
const SBK=MOVIL?'lgc:sbm':'lgc:sb',ICK=MOVIL?'lgc:icompm':'lgc:icomp';   /* móvil: marcador y botones recogidos por defecto, guardados aparte */
let ICOMP=(()=>{try{const v=localStorage.getItem(ICK);return v===null?MOVIL:v==='1'}catch(e){return MOVIL}})();   // botones recogidos en el engranaje
let SBON=(()=>{try{const v=localStorage.getItem(SBK);return v===null?MOVIL:v==='1'}catch(e){return MOVIL}})();   // marcador: oculto por defecto; se enseña con su botón
let SBBT=0;   // borde inferior real del marcador: el panel de info se coloca justo debajo
function sbTick(){const on=!!(SBON&&S&&mode&&!STORY&&!RIVAL&&(S.phase==='play'||S.phase==='over')&&S.dmg);SB.classList.toggle('on',on);document.body.classList.toggle('hassb',on);document.body.classList.toggle('icomp',!on&&ICOMP);if(!on){sbKey='';return}
  const k=S.rule==='kills',ord=mode==='ai'?[HUC(),AIC()]:mode==='online'&&me?[me,other(me)]:['red','blue'];
  const key=ord.join()+!!S.clock+S.rule;if(key!==sbKey){sbKey=key;
    SB.innerHTML='<div class="sbh"><span>MARCADOR</span><span>'+(S.clock?'⏱ 10 MIN':'')+'</span></div>'+ord.map(c=>'<div class="sbr '+c+'" data-c="'+c+'"><span class="bar"></span><span class="nm"></span><span class="odo"></span>'+(S.clock?'<span class="ck"></span>':'')+'</div>').join('')+'<div class="rl">'+(S.clock?'Si se acaba el tiempo gana quien tenga '+(k?'más cartas destruidas':'más daño causado'):'')+'</div>';
    document.body.style.setProperty('--sbh',SB.offsetHeight+'px')}
  {const bt=Math.ceil(SB.getBoundingClientRect().bottom);if(bt!==SBBT){SBBT=bt;document.body.style.setProperty('--sbh',Math.max(0,bt-12)+'px')}}
  for(const c of ord){const r=SB.querySelector('[data-c="'+c+'"]');const D=S.dmg||{},HL=S.heal||{};const sub=(k?'Cartas destruidas · daño '+(D[c]||0):'Daño causado · '+kills(S,c)+' bajas');
    {const b=r.querySelector('.bar'),cc=ADV?(c===HUC()?'#2dff5a':'#ff1a10'):'';if(b.style.background!==cc){b.style.background=cc;b.style.boxShadow=cc?'0 0 10px '+cc:''}}
    const n=r.querySelector('.nm');const h=escH(sbName(c))+'<small>'+sub+'</small><small>❤ Curación · '+(HL[c]||0)+'</small>';if(n.innerHTML!==h)n.innerHTML=h;
    if(!animating||!r.dataset.v){const v=k?kills(S,c):D[c]||0;r.dataset.v=v;odoSet(r.querySelector('.odo'),v)}
    if(S.clock){const ms=clockLeft(S,c),e=r.querySelector('.ck');e.textContent=fmtT(ms);e.classList.toggle('run',S.phase==='play'&&S.turn===c);e.classList.toggle('low',S.phase==='play'&&S.turn===c&&ms<60000)}}
  {const rr=SB.querySelector('.rl');if(rr){let b=rr.getBoundingClientRect();if(!b.height)b={bottom:SB.getBoundingClientRect().bottom+24};   /* pantallas estrechas (vertical): .rl está oculta y los botones se iban por arriba de la pantalla */const v=(b.bottom-17).toFixed(1)+'px';if(document.body.style.getPropertyValue('--sbc')!==v)document.body.style.setProperty('--sbc',v)}}
  if(S.clock&&S.phase==='play'&&S.clock.t0){const ms=clockLeft(S,S.turn);
    if(ms<=0&&!sbBusy&&(mode!=='online'||me===S.turn||ms<-4000)){sbBusy=true;const w=timeWinner(S),lo=S.turn;
      Promise.resolve(save({phase:'over',winner:w,extra:null,why:'⏱ Se acabó el tiempo de '+CN[lo]+'. '+(w?'Gana '+CN[w]+' por '+(S.rule==='kills'?'más cartas destruidas':'más daño causado'):'Empate')+'.'})).finally(()=>setTimeout(()=>sbBusy=false,1500))}}}
setInterval(()=>{try{sbTick()}catch(e){}},250);
// pantalla completa del juego (sin la barra de la página); si la página no lo permite, avisa
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.fsbtn'))return;const d=document,el=d.documentElement;
  if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}
  const rq=el.requestFullscreen||el.webkitRequestFullscreen;const no=()=>toast('Esta página no deja poner el juego a pantalla completa. Usa F11.');
  if(!rq||d.fullscreenEnabled===false)return no();try{const p=rq.call(el);if(p&&p.catch)p.catch(no)}catch(_){no()}});
// recuerda la pantalla completa: si estaba puesta al cerrar, se vuelve a poner con el primer clic o tecla (el navegador no deja hacerlo sin que pulses algo)
document.addEventListener('fullscreenchange',()=>{try{localStorage.setItem('lgc:fs',document.fullscreenElement?'1':'0')}catch(_){}});
/* v791 (lo pidió David): el juego va SIEMPRE a pantalla completa: con cada clic o tecla, si no lo está, se vuelve a poner (el navegador no deja ponerla sin que pulses algo).
   Si la quitas con el botón ⛶ del juego, deja de ponerse sola hasta que la vuelvas a poner con ese botón o recargues. */
{let fsOff=false;const fsOn=()=>{const d=document;return!!(d.fullscreenElement||d.webkitFullscreenElement)};
  const fsGo=e=>{try{if(e&&e.target&&e.target.closest&&e.target.closest('.fsbtn')){fsOff=fsOn();return}if(fsOff||fsOn())return;if(e&&e.type==='keydown'&&(e.key==='Escape'||e.key==='F11'))return;
    const d=document,el=d.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;if(!rq||d.fullscreenEnabled===false)return;const p=rq.call(el);if(p&&p.then)p.then(()=>{   /* móvil: solo en vertical (lo pidió David, 8-dic-2026); el navegador solo deja bloquearlo a pantalla completa */
      if(MOVIL&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('portrait').catch(()=>{})}).catch(()=>{})}catch(_){}};
  addEventListener('pointerdown',fsGo,true);addEventListener('keydown',fsGo,true)}
setInterval(()=>{try{if(camFix&&R3&&!R3.follow&&!R3.fly?.on&&curV&&document.getElementById('cfix'))fixCam(curV)}catch(e){}},400);// cámara fija: se reencuadra si cambia la interfaz
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('#gear');if(!g)return;const o=document.body.classList.toggle('gopen');g.classList.toggle('on',o)});
render();
try{const pk=sessionStorage.getItem('lgc:pend');if(pk){sessionStorage.removeItem('lgc:pend');window.PENDGO=1;/* 9-dic-2026: esperar a que estén cargados todos los archivos (en el móvil, a los 300 ms aún faltaban y no salía la elección de facción) */const go=()=>setTimeout(()=>startKind(pk),300);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go,{once:true});else go()}}catch(e){}
(async()=>{
  try{db=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){db=null}
  try{const u=window.claude&&window.claude.use?await window.claude.use('user'):null;UID=u?await u.id():null}catch(e){UID=null}
  await accRestore();
  /* v725: recuperar la partida cuando ya se han cargado TODOS los archivos (antes, al recargar en la colocación fallaba: MYD está en mideck.js) */
  if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  tryResume();
  if(!mode)render();
})();

// tablero Boss: se dibuja el campo propio en cuanto la escena 3D está lista
// tablero Boss sobre el cementerio de siempre: se quitan tumbas y adornos que caen dentro del tablero y se ponen los muros y el círculo
function bossStage(){if(!R3)return;const a=W(0,0),z=W(ROWS-1,COLS-1),x0=Math.min(a.x,z.x)-.6,x1=Math.max(a.x,z.x)+.6,z0=Math.min(a.z,z.z)-.6*CZ,z1=Math.max(a.z,z.z)+.6*CZ;
  const B=new THREE.Box3(),c=new THREE.Vector3(),sz=new THREE.Vector3(),keep=o=>{for(let q=o;q;q=q.parent)if(q===R3.dyn||q===R3.bossG)return true;return false};
  for(const root of[typeof STAGE_ROOT!=='undefined'?STAGE_ROOT:null,typeof CEM!=='undefined'?CEM:null])if(root){root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||!o.visible||keep(o))return;B.setFromObject(o);if(B.isEmpty())return;B.getCenter(c);B.getSize(sz);
    if(c.x>x0&&c.x<x1&&c.z>z0&&c.z<z1&&sz.x<4.5&&sz.z<4.5&&o.material!==GRIDMAT)o.visible=false})}
  if(typeof TOMB_CUBES!=='undefined'&&TOMB_CUBES)TOMB_CUBES.forEach(o=>o.visible=false);
  if(R3.chests)for(const k in R3.chests){const C=R3.chests[k];if(C.g)C.g.visible=false}   // sin cofres en este tablero
  try{advGridMask()}catch(e){}
  try{bossBoomMake()}catch(e){}
  if(R3.bossG)return;const g=new THREE.Group();R3.bossG=g;R3.scene.add(g);
  const sc=document.createElement('canvas');sc.width=sc.height=128;const sx=sc.getContext('2d');sx.fillStyle='#0d0c0f';sx.fillRect(0,0,128,128);
  for(let i=0;i<900;i++){const v=12+Math.random()*34|0;sx.fillStyle=`rgb(${v},${v},${v+3})`;sx.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*4,1+Math.random()*3)}
  sx.strokeStyle='#000';sx.lineWidth=2;for(let y=0;y<128;y+=32){sx.beginPath();sx.moveTo(0,y);sx.lineTo(128,y);sx.stroke();for(let x=(y/32%2)*24;x<128;x+=48){sx.beginPath();sx.moveTo(x,y);sx.lineTo(x,y+32);sx.stroke()}}
  const stx=new THREE.CanvasTexture(sc),wall=new THREE.MeshStandardMaterial({map:stx,color:0x6a6670,roughness:.95,metalness:.05}),HH=.32;
  for(const k in BOSSF.bl){if(BOSSF.bl[k]!=='barr')continue;const[r,cc]=k.split(',').map(Number),ww=W(r,cc),m=new THREE.Mesh(new THREE.BoxGeometry(1.001,HH,CZ*1.001),wall);m.position.set(ww.x,HH/2,ww.z);m.castShadow=m.receiveShadow=true;g.add(m)}
  const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');x.translate(256,256);x.strokeStyle='#ff3a5a';x.shadowColor='#ff0030';x.shadowBlur=24;x.lineWidth=7;
  for(const rr of[230,196]){x.beginPath();x.arc(0,0,rr,0,7);x.stroke()}x.lineWidth=5;x.beginPath();for(let i=0;i<=5;i++){const an=-Math.PI/2+i*4*Math.PI/5;x[i?'lineTo':'moveTo'](Math.cos(an)*190,Math.sin(an)*190)}x.stroke();
  x.font='bold 30px serif';x.fillStyle='#ff6a80';for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.fillText('ᚱᛟᚦᛉ'[i%4],-9,-203);x.restore()}
  const a5=W(5,5),b6=W(6,6),pl=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
  pl.rotation.x=-Math.PI/2;pl.position.set((a5.x+b6.x)/2,.02,(a5.z+b6.z)/2);g.add(pl);FX.push(t=>{pl.material.opacity=.65+.35*Math.sin(t/500);return true})}
if(BOSSM){let k=0;const iv=setInterval(()=>{if(typeof R3==='undefined'||!R3)return;k++;try{bossStage()}catch(e){console.warn(e)}if(k>=60)clearInterval(iv)},1000)}   // el escenario y el cementerio terminan de cargar más tarde

// monedas del sorteo: se cargan ya (al colocar las cartas) para que no salgan invisibles la primera vez
const COIN_PRE=['tu','rival','luz','osc'].map(n=>{const i=new Image();i.src='ui/moneda_'+n+'.webp';return i});

// botón del marcador: lo enseña u oculta (y se guarda)
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#sbtg');if(!b)return;SBON=!SBON;try{localStorage.setItem(SBK,SBON?'1':'0')}catch(_){}if(!SBON)document.body.classList.remove('gopen');try{sbTick()}catch(_){}render()});

// recoger / abrir los botones de arriba (sin marcador): la flecha los recoge en el engranaje y el engranaje los abre
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#icol,#gear');if(!c)return;if(document.body.classList.contains('hassb'))return;ICOMP=c.id==='icol';try{localStorage.setItem(ICK,ICOMP?'1':'0')}catch(_){}document.body.classList.toggle('icomp',ICOMP);document.body.classList.remove('gopen')},true);

// botón de Opciones (menú principal y fila de arriba)
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#gfxbtn,#gfxbtn2'))gfxUI()});
setTimeout(fpsBox,0);


/* ---- tablero del Boss (v651): la IA pelea por el Demonio del Caos ----
   bossPrize = lo que vale llevarse el premio (ataque extra a todas sus cartas y curación); aiAttackValue: golpearle vale según cuánto le acerca
   a matarlo (y matarlo, mucho más); si lo deja a tiro del rival, vale menos. aiPos: las cartas que atacan se acercan al Boss mientras está
   y cuando le quedan 4 turnos o menos para volver. */
function bossPrize(S0,c){const k=(S0.bossKills||0)+1,amt=k>=3?3:k,mine=S0.board.filter(q=>q.c===c&&!T[q.t].fixed);let heal=0;for(const q of mine)heal+=T[q.t].hp-HP(q);
  return mine.length*amt*1.6+heal*(k>=2?.5:.15)+6}
{const av0=aiAttackValue;aiAttackValue=function(K,p,d,far){if(!(BOSSM&&!JEFON()&&d&&d.t==='Bo'&&S))return av0.apply(this,arguments);
  try{const B=resolve(p,d,aiAbility(p,d),4,far),hp=HP(d),dealt=hp-B.dHp1,R=bossPrize(S,p.c);
    let v=B.dHp1<=0?R*1.5+8:dealt/Math.max(1,hp)*R*.7*(B.dHp1<=6?.45:1);
    v-=B.aHp1<=0?VAL(p.t)+5:(HP(p)-B.aHp1)/T[p.t].hp*VAL(p.t)*.7;return v}catch(e){return av0.apply(this,arguments)}}}
{const ap0=aiPos;aiPos=function(K,p,r,x){let s=ap0.apply(this,arguments);try{if(!BOSSM||JEFON()||!S||!p||T[p.t].fixed||AT(p.t)==='H')return s;
  const bo=S.board.filter(q=>q.t==='Bo'),soon=!bo.length&&S.bossDone&&S.bossNext!=null&&S.bossNext-(S.tn||0)<=8;if(!bo.length&&!soon)return s;
  const cells=bo.length?bo:[{r:5,x:5},{r:5,x:6},{r:6,x:5},{r:6,x:6}],d=Math.min(...cells.map(q=>Math.abs(q.r-r)+Math.abs(q.x-x)));
  const k=(S.bossKills||0)+1,w=(k>=3?1:k===2?.85:.6)*(HP(p)/T[p.t].hp<.35?.4:1);s-=Math.max(0,d-rngOf(p.t))*w}catch(e){}return s}}

/* v700: IA de Dragones del Abismo: busca pasar por áreas de fuego para ganar Brasas (pasiva de la facción) */
{const ap0=aiPos;aiPos=function(K,p,r,x){let s=ap0.apply(this,arguments);try{
  if(!p||!BRS(p)||p.br&&!p.brN||(r===p.r&&x===p.x)||!S||!S.pools)return s;
  const cells=pathCells(p.r,p.x,r,x);let own=0,foe=0;for(const[a,c]of cells){const pl=S.pools[a+','+c];if(!pl||pl.k!=='fire')continue;if(pl.c===p.c)own=1;else foe=1}
  if(!own&&!foe)return s;let near=0;for(const q of S.board)if(q.c!==p.c&&!T[q.t].fixed&&cheb(q,{r,x})<=4)near++;
  s+=(near?1.2+Math.min(near,3)*.3:.4)}catch(e){}return s}}
﻿
/* ---- v707: IA mejorada para todas las facciones. window.IA2_OFF='red'|'blue'|'both' la apaga en ese bando (para comparar en simulaciones) ----
   1) Explosivas (Granada, Fanático, Sectario, Rata, Yrzka, Daichi, Fanático del Bosque, Bombardero): antes valían como una carta de 12 de ataque y
      la IA nunca las gastaba; ahora explotar casi no cuesta (IA2EXV) y cuenta lo que hace la explosión alrededor.
   2) Áreas enemigas (ácido, sangre, fuego, espinas, magia carmesí): la IA no las pisa ni se queda dentro si puede evitarlo.
   3) Habilidades que no usaba: área de sangre del Fenrulk, humo de Shin. */
const IA2=c=>{const o=window.IA2_OFF;if(o&&(o==='both'||o===c))return false;return!aiD().noIA2};const IA2F=k=>!(window.IA2X&&window.IA2X[k]);
const IA2EXV=4;
function ia2Blast(p,b){const al=p.t==='Yz'||p.t==='Bb',w={Vf:1.6,Ci:1.6,Da:.8,Fb:.9,Yz:1,Bb:.8}[p.t]||0;if(!w)return 0;let n=0;
  for(const q of b){if(q===p||q.id===p.id||T[q.t].fixed||q.air||HP(q)<=0||cheb(q,p)>2)continue;if(al?q.c===p.c:q.c!==p.c)n++}return n*w}
{const av0=aiAttackValue;aiAttackValue=function(K,p,d,far){let v=av0.apply(this,arguments);try{if(!p||!d||!EXT.includes(p.t)||!IA2(p.c)||!IA2F('ex'))return v;
  const bl=ia2Blast(p,K.b);
  if(!d.rv){const g=aiGuess(K,d),ex=T[p.t].r;return g.orb*(ex*3.2+8)+g.rune*8+(1-g.rune-g.orb)*3-IA2EXV+bl}
  if(d.t==='F')return v-IA2EXV+bl;if(d.t==='B')return 6-IA2EXV+bl;
  return v+VAL(p.t)+5-IA2EXV+bl}catch(e){return v}}}
{const am0=aiMat;aiMat=function(bd,ai){let v=am0.apply(this,arguments);if(!IA2(ai)||!IA2F('ex'))return v;for(const z of bd)if(EXT.includes(z.t)){const d=VAL(z.t)-IA2EXV;v+=z.c===ai?-d:d}return v}}
{const ap0=aiPos;aiPos=function(K,p,r,x){let s=ap0.apply(this,arguments);try{if(!p||!K||!IA2(p.c)||T[p.t].fixed)return s;
  /* explosiva: casi no teme que la ataquen (quien la golpea recibe la explosión) */
  if(EXT.includes(p.t)&&IA2F('ex')){for(const e of K.foes){if(!e.rv||T[e.t].fixed)continue;const dd=Math.abs(e.r-r)+Math.abs(e.x-x);if(dd>2)continue;s+=(dd===1?1:.5)*(VAL(p.t)+4)*(K.asc?.3:1)*.85}}
  /* áreas enemigas: lo que perdería al pisarlas o quedarse dentro */
  const PL=S&&S.pools;if(!PL||p.air||!IA2F('pool'))return s;const tn=S.tn||0,stay=r===p.r&&x===p.x,cells=stay?[[r,x]]:pathCells(p.r,p.x,r,x);let dm=0;
  for(const[a,c]of cells){const pl=PL[a+','+c];if(!pl||pl.c===p.c)continue;const end=a===r&&c===x;
    if(pl.k==='magia'){if(end)dm+=2*Math.min(2,Math.max(1,(pl.d||POOL_TURNS)-(pl.n||0)));continue}
    if(stay||pl.hit&&pl.hit[p.id]===tn)continue;
    if(pl.k==='acid'&&!TOXI(p))dm+=p.vn>=2?2:3;else if(pl.k==='blood')dm+=3.5;else if(pl.k==='fire'&&!BRS(p))dm+=3.5;else if(pl.k==='thorn')dm+=3}
  if(dm){s-=dm*Math.max(.45,VAL(p.t)/T[p.t].hp)*.9;if(dm>=HP(p))s-=VAL(p.t)+4}}catch(e){}return s}}
/* 5) Rematar entre varias: cartas rivales que se pueden matar este turno sumando los golpes de varias cartas (K.kill2).
      Golpear a una de ellas vale más aunque ese golpe solo no la mate (antes cada carta pegaba por su cuenta). */
{const ak0=aiKnow;aiKnow=function(S0){const K=ak0.apply(this,arguments);try{if(!K||K.asc||!IA2(AIC())||!IA2F('kill'))return K;const ap=Math.max(1,apOf(S0));K.kill2={};
  for(const e of K.foes){if(!e.rv||T[e.t].fixed)continue;const dm=K.mine.filter(q=>!T[q.t].fixed&&!q.zz&&!actedOf(S0,q.id).atk&&md(q,e)<=Math.min(8,MVN[q.t]||1)+(rngOf(q.t)||1)).map(q=>ATK(q.t)+1).sort((a,z)=>z-a).slice(0,ap);
    const tot=dm.reduce((a,v)=>a+v,0);if(dm.length>=2&&tot>=HP(e))K.kill2[e.id]=dm.length}}catch(e){}return K}}
{const av0=aiAttackValue;aiAttackValue=function(K,p,d,far){let v=av0.apply(this,arguments);try{if(!K||!K.kill2||!d||!d.rv||!K.kill2[d.id]||!IA2(p.c))return v;
  const dealt=Math.min(HP(d),Math.max(0,ATK(p.t,far)+1));if(dealt<HP(d))v+=(VAL(d.t)+6)*.35*dealt/HP(d)}catch(e){}return v}}
/* 4) Estados: al simular una habilidad, antes solo contaba la vida; ahora también lo que valen los estados que pone o quita
      (sangrado, veneno, maldición, aturdido, marca, enraizar… y bendición, Evasión, Inmortalidad, Frenesí, Equipamiento…) */
function ia2St(bd,ai){let v=0;for(const z of bd){if(!z||T[z.t].fixed||HP(z)<=0||z.t==='Bo')continue;const hp=HP(z),w=VAL(z.t)/T[z.t].hp,sg=z.c===ai?1:-1;let n=0;
    n-=Math.min((z.bl||0)*2,hp)*w;n-=Math.min((z.vn||0)*1.3,hp)*w*(TOXI(z)?0:1);if(z.st==='curse')n-=Math.min((z.stn||1)*2,hp)*w;if(z.zz)n-=VAL(z.t)*.15;if(z.mk)n-=.8;if(z.en)n-=VAL(z.t)*.07;
    if(z.st==='bless')n+=Math.min(2,T[z.t].hp-hp+1)*w+.5;if(z.ev)n+=VAL(z.t)*.05;if(z.ec)n+=VAL(z.t)*.1;if(z.im)n+=VAL(z.t)*.08;if(z.fr)n+=1;if(z.eq)n+=1;if(z.sc)n+=1.5;if(z.tx)n+=.8;if(z.br)n+=.6;if(z.mt)n+=1.2;
    v+=sg*n}return v}
{const as0=aiSimV;aiSimV=function(S,fn){const ai=AIC();if(!IA2(ai)||!IA2F('st'))return as0.apply(this,arguments);try{const pt=fn(),b2=pt.board||S.board;if(pt.phase==='over')return pt.winner===ai?500:-200;
  return aiMat(b2,ai)-aiMat(S.board,ai)+aiFire(b2,ai)-aiFire(S.board,ai)+ia2St(b2,ai)-ia2St(S.board,ai)}catch(e){return 0}}}
{const p0=aiPlans;aiPlans=function(S0,K){const L=p0.apply(this,arguments);try{const b=K.b,AP=apOf(S0);
  for(const p of K.mine){if(T[p.t].fixed||!IA2(p.c))continue;
    /* Fenrulk: área de sangre en 2 casillas hacia los enemigos (los enemigos ya no quieren pisarla: corta el paso) */
    if(p.t==='Fn'&&IA2F('fn')&&AP>=2&&!S0.h2&&spOk(S0,p,'fnCharco'))for(const h of spTargets(p,b)){if(h.sp!=='fnCharco')continue;
      const dr=Math.sign(h.r-p.r),dc=Math.sign(h.x-p.x),cs=[[p.r+dr,p.x+dc],[h.r,h.x]];let v=0;
      for(const q of K.foes){if(T[q.t].fixed&&q.rv||q.air)continue;const dd=Math.min(...cs.map(([a,c])=>Math.max(Math.abs(q.r-a),Math.abs(q.x-c))));v+=dd<=1?1:dd===2?.45:0}
      if(v-1.6>.4)L.push({s:v-1.6,sp:'fnCharco',id:p.id,r:h.r,x:h.x})}
    /* Shin: humo en su casilla (no le pueden atacar y él pega +2 desde dentro) o sobre un aliado herido y amenazado */
    if(p.t==='Sh'&&IA2F('sh')&&AP>=1&&!actedOf(S0,p.id).h1&&spOk(S0,p,'shHumo')){const thr=q=>K.foes.filter(e=>e.rv&&!T[e.t].fixed&&md(e,q)<=(MVN[e.t]||1)+rngOf(e.t)).length;
      for(const h of spTargets(p,b)){if(h.sp!=='shHumo')continue;const q=K.m[h.r+','+h.x];let v=-9;
        if(h.r===p.r&&h.x===p.x){if(inSmoke(p))continue;const n=Math.min(3,thr(p));const canHit=!actedOf(S0,p.id).atk&&AP>=2&&attacks(p,b).some(t=>{const d=K.m[t.r+','+t.x];return d&&d.c!==p.c&&d.rv&&!T[d.t].fixed});
          v=n*.9*(1+(1-HP(p)/T[p.t].hp))+(canHit?1.6:0)-1}
        else if(q&&q.c===p.c&&!T[q.t].fixed&&!inSmoke(q)&&HP(q)/T[q.t].hp<.45){const n=Math.min(3,thr(q));if(n)v=n*VAL(q.t)*.12+1-1}
        if(v>.4)L.push({s:v,sp:'shHumo',id:p.id,r:h.r,x:h.x})}}}}catch(e){console.warn(e)}return L}}
/* ---- v718 (lo pidió David): la IA guarda la Resurrección (1 vez por partida) para una carta importante ----
   Antes resucitaba a la primera que moría. Ahora compara la mejor caída con la carta más valiosa que le queda viva:
   si aún tiene en pie algo bastante mejor, espera (salvo que le queden pocas cartas o la que resucita corra peligro).
   Las explosivas y la runa casi no valen para resucitar; las legendarias valen más. window.RZ_OFF='red'|'blue'|'both' lo apaga. */
const RZX=['Gr','Vf','Ci','Rx','Yz','Da','Fb','Bb','B'];
const rzV=t=>RZX.includes(t)?2:VAL(t)+(ISLEG(t)?5:0);
{const p0=aiPlans;aiPlans=function(S0,K){const L=p0.apply(this,arguments);try{const ai=AIC(),o=window.RZ_OFF;if(o&&(o==='both'||o===ai)||!S0||!S0.board)return L;
  for(const q of L){if(!q.rez)continue;const h=S0.board.find(z=>z.id===q.id);if(!h)continue;
    const t=rezList(S0,ai,h).sort((a,z)=>rzV(z)-rzV(a))[0];if(!t)continue;q.rez=t;const v=rzV(t);
    const mine=S0.board.filter(z=>z.c===ai&&!T[z.t].fixed&&z.t!=='F'&&z.t!=='B'&&z.id!==h.id);
    let res=0;for(const z of mine)if(!RZX.includes(z.t))res=Math.max(res,rzV(z.t));
    let keep=mine.length<=4?.3:mine.length<=7?.65:1;
    const danger=S0.board.some(e=>e.c!==ai&&e.c!=='boss'&&!T[e.t].fixed&&md(e,h)<=(MVN[e.t]||1)+rngOf(e.t)+1);
    if(HP(h)<=6||HP(h)/T[h.t].hp<.35)keep*=.4;else if(danger)keep*=.75;
    q.s=v*.9-Math.max(0,res-v)*keep*1.1}}catch(e){console.warn(e)}return L}}

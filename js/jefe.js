// ===================== MODO «DERROTAR AL BOSS» =====================
// Botón del menú de inicio (debajo de «Dos jugadores en este PC»). Guarda lgc:board='jefe' y recarga: JEFM (reglas.js).
// Tablero 8×8 del modo Rápido (RAPM también es true). Tú llevas 6 cartas (sin repetir, sin orbe ni runa) en el lado azul.
// Arriba en el centro está el Boss: una carta de 2×2 hecha con 4 piezas 'Bo' (bo0 = arriba a la izquierda, bo1 derecha,
// bo2 abajo izquierda, bo3 abajo derecha) que comparten la vida. Se mueve 1 casilla por turno y ataca a una carta pegada.
// Ganas si lo dejas a 0 de vida; pierdes si te quedas sin cartas. Se carga después de mideck.js.
// Hay varios Bosses (JEF_BOSS): todos son la misma pieza 'Bo'; JEFB (= S.jefB) decide dibujo, nombre y habilidades.
const JEF_ATK=6,JEF_HP=100,JEF_DECK=6;
let JEF_NATK=2,JEF_CD=[3,5];   // acciones por turno (golpes con casillas distintas; una habilidad cuenta como 1) y cada cuántos turnos suyos usa una habilidad
const JEF_BOSS={
  dem:{n:'Demonio del Caos',al:'al',el:'El',img:'art/Bo_boss.webp',d:'Lluvia de sangre · Mar de sangre · Golpe demoledor'},
  gar:{n:'Gárgola Ancestral',al:'a la',el:'La',img:'art/Bo_gar.webp',d:'Lluvia de piedras · Piel de piedra · Golpe demoledor'},
  /* Boss final del Ascenso al Castillo (3.er ascenso): no sale en «Derrotar al Boss» (asc:1) */
  vor:{n:'Vorax, devora castillos',al:'a',el:'',img:'art/Bo_vor.webp',d:'Aliento de fuego · Mar de fuego · Orbes de fuego',asc:1}};
const VOR_ATK=8,VOR_HP=130;   /* Vorax: 8 de daño, 130 de vida (v610: ~34 % de victorias simuladas llegando con 4-6 cartas; antes 160 y 200), no devuelve golpes a distancia, ataca a 4 casillas en línea recta y se mueve sin límite */
let JEFB='dem';
if(JEFM){
  T.Bo={r:JEF_ATK,hp:JEF_HP,c:0};DECK=JEF_DECK;RAP_L=3;RAP_N=3;   // sin «fixed»: recibe estados (sangrado, aturdido, marca…); las 4 piezas los comparten
  const lo1=loses;
  loses=function(col,b){if(ADV||!(JEFON()||b.some(p=>p.t==='Bo')))return lo1(col,b);
    if(col==='red'){const bo=b.filter(p=>p.t==='Bo');return bo.length<4||bo.some(p=>HP(p)<=0)?'ha sido derrotado':null}
    if(!b.some(p=>p.c===col&&!(T[p.t]&&T[p.t].tur)))return'perdió todas sus cartas';return null};
  const aim1=aiMove;
  aiMove=function(){if(!ADV&&JEFON()&&mode==='ai'&&S&&S.phase==='play'&&S.turn==='red'&&S.turn===AIC())return jefMove();return aim1.apply(this,arguments)};
  const im=new Image();im.onload=()=>{IMGART.Bo_gar=im;if(JEFB==='gar')jefRedraw()};im.src='art/Bo_gar.webp';
  const iv=new Image();iv.onload=()=>{IMGART.Bo_vor=iv;if(JEFB==='vor')jefRedraw()};iv.src='art/Bo_vor.webp';
}
// cambia de Boss: nombre y dibujo de la carta
function jefSetBoss(k){if(!JEF_BOSS[k])k='dem';JEFB=k;if(k==='vor')RANGE.Bo=3;   /* v817 (lo pidió David): Vorax ataca a 3 (antes 4) */
  else delete RANGE.Bo;for(const c in NAMES)NAMES[c].Bo=JEF_BOSS[k].n;jefRedraw()}
function jefRedraw(){for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2==='Bo'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}
  if(typeof VSTX!=='undefined')for(const k in VSTX)if(k.startsWith('aBo|'))delete VSTX[k];
  for(const k in THUMB)delete THUMB[k];if(typeof BIGIMG!=='undefined')for(const k in BIGIMG)delete BIGIMG[k]}
// empezar: eliges tu facción y, debajo, el Boss; luego colocas 6 cartas en tus 2 filas
function jefStart(){let jb='dem';try{jb=localStorage.getItem('lgc:jefb')||'dem'}catch(e){}if(!JEF_BOSS[jb])jb='dem';
  const extra={html:()=>`<div class="glab">Boss</div><div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:4px 0 10px">${Object.entries(JEF_BOSS).filter(([k,B])=>!B.asc).map(([k,B])=>
      `<button data-jb="${k}" style="display:flex;flex-direction:column;align-items:center;gap:4px;width:150px;padding:8px;border-radius:10px;cursor:pointer;color:#efe6d2;background:${jb===k?'#3a1810':'#140f18cc'};border:2px solid ${jb===k?'#ff5a2a':'#b8902e55'};box-shadow:${jb===k?'0 0 18px #ff3a1a88':'none'}">
        <img src="${B.img}" alt="" style="width:120px;height:158px;object-fit:cover;border-radius:6px"><b style="font-size:14px">${B.n}</b><small style="font-size:11px;opacity:.8;line-height:1.3">${B.d}</small></button>`).join('')}</div>`,
    bind:(ov,draw)=>ov.querySelectorAll('[data-jb]').forEach(b=>b.onclick=()=>{jb=b.dataset.jb;try{localStorage.setItem('lgc:jefb',jb)}catch(e){}draw()})};
  facPick('Derrotar al Boss',[{k:'me',lbl:'Tu facción',def:'blue'}],o=>{AISIDE='red';mode='ai';S=fresh();S.ap=null;/* sin fijar: apOf da 4 si empiezas tú */S.fac={blue:o.me,red:'red'};S.jefB=jb;jefSetBoss(jb);
    S.ai=aiResolve({diff:'normal',style:'neutra'});AISAY={n:-1,t:0};GST={tn:-1,adv:0,n:0};draft={};prevPos={};if(R3)R3.side=null;render();
    setTimeout(()=>toast(`👹 ${JEF_BOSS[jb].n}: ${JEF_ATK} de ataque y ${JEF_HP} de vida. Coloca ${JEF_DECK} cartas en tus 2 filas y déjalo a 0 para ganar.`),600)},extra)}
// el Boss: arriba en el centro del 8×8
function jefSetup(){const F=RAPF,r=F.r0,x=Math.floor((F.c0+F.c1)/2);
  return[[r,x],[r,x+1],[r+1,x],[r+1,x+1]].map(([rr,xx],i)=>({id:'bo'+i,c:'red',t:'Bo',r:rr,x:xx,rv:true,sk:'red'}))}
// después de cada jugada: las 4 piezas comparten la vida (se quedan con la más baja) y no se pueden separar
function jefPatch(P){if(!JEFM||ADV||!S||!P||!P.board)return;if(!S.jefB&&!P.jefB&&!P.board.some(q=>q.t==='Bo')&&!(S.board||[]).some(q=>q.t==='Bo'))return;
  if(P.dead){const k0=P.dead.length;P.dead=P.dead.filter(d=>d.t!=='Bo');if(P.last&&P.last.nl)P.last.nl=Math.max(0,P.last.nl-(k0-P.dead.length))}
  const bo=P.board.filter(q=>q.t==='Bo');
  if(bo.length&&(bo.length<4||bo.some(q=>HP(q)<=0))){P.board=P.board.filter(q=>q.t!=='Bo');P.phase='over';P.winner='blue'}
  else if(bo.length===4){const h=Math.min(...bo.map(HP));for(const q of bo){q.hp=h;q.c='red';delete q.ctl}
    // estados: si una de las 4 piezas cambia (le ponen sangrado, se le quita la marca…), las otras 3 copian ese cambio
    const SKIP=new Set(['id','r','x','t','c','sk','hp','rv','mv','mvd','ctl']),prev=id=>(S.board||[]).find(q=>q.id===id)||{},ks=new Set();
    for(const q of bo){Object.keys(q).forEach(k=>ks.add(k));Object.keys(prev(q.id)).forEach(k=>ks.add(k))}
    for(const k of ks){if(SKIP.has(k))continue;const ch=bo.find(q=>JSON.stringify(q[k])!==JSON.stringify(prev(q.id)[k]));if(!ch)continue;const v=ch[k];
      for(const q of bo){if(v===undefined)delete q[k];else q[k]=JSON.parse(JSON.stringify(v))}}
    const a0=!P.jefMv&&(S.board||[]).find(q=>q.id==='bo0');
    if(a0)for(const q of bo){const k=+q.id.slice(2),tr=a0.r+(k>>1),tx=a0.x+(k&1);if(q.r===tr&&q.x===tx)continue;
      const z=P.board.find(o=>o.t!=='Bo'&&o.r===tr&&o.x===tx);q.r=tr;q.x=tx;
      if(z){let best=null;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(terr(r,c)||P.board.some(o=>o!==z&&(o.r===r&&o.x===c||o.t==='Bo'&&r>=a0.r&&r<=a0.r+1&&c>=a0.x&&c<=a0.x+1)))continue;
        const d=Math.abs(r-z.r)+Math.abs(c-z.x);if(!best||d<best.d)best={d,r,c}}if(best){z.r=best.r;z.x=best.c}}}}
  if('jefMv' in P)P.jefMv=0;
  if(P.phase==='over'){const B=JEF_BOSS[JEFB];P.why=P.winner==='blue'?`¡Has derrotado ${B.al} ${B.n}!`:`${B.el} ${B.n} ha acabado con todas tus cartas`}}
// turno del Boss: habilidad (si toca), golpes a cartas pegadas (primero la que puede matar, si no la de menos vida) y, si no, se acerca 1 casilla
function jefMove(){
  if(!AISIM&&(animating||coinBusy||RVBUSY))return setTimeout(aiMove,300);
  const b=S.board,bo=b.filter(q=>q.t==='Bo');if(bo.length<4)return save(passTurn(S));
  const a=bo.find(q=>q.id==='bo0'),foes=b.filter(q=>q.c!=='red'&&!q.air),acted=S.acted||{},did=k=>bo.some(q=>acted[q.id]&&acted[q.id][k]);
  if(a.zz)return save(passTurn(S));   // aturdido: pierde el turno
  /* Vorax: si los orbes de fuego siguen en pie al cumplirse sus 5 turnos, estallan y arrasan a todo tu ejército */
  if(S.jefOrb!=null&&(S.tn||0)>=S.jefOrb&&b.some(q=>q.t==='Fo'))return save(jefAbility('estallido'));
  // habilidad especial al azar cada 3–5 turnos suyos (S.tn suma 1 por turno de cada jugador)
  const tn=S.tn||0,cd=()=>2*(JEF_CD[0]+(Math.random()*(JEF_CD[1]-JEF_CD[0]+1)|0));if(S.jefNx==null)S.jefNx=tn+cd()-2;
  // acciones del turno: golpes + habilidad (la habilidad cuenta como 1 de sus JEF_NATK golpes)
  const nAct=bo.filter(q=>acted[q.id]&&acted[q.id].atk).length+(did('h2')?1:0);
  // habilidad avisada el turno anterior (golpe demoledor, lluvia de piedras): ahora cae sobre las casillas marcadas
  if(S.jefWarn&&(S.jefWarn.tn??-1)<tn&&!did('h2'))return save(jefAbility(S.jefWarn.k||'golpe'));   // solo en un turno POSTERIOR al aviso (entre medias juegas tú)
  if(tn>=S.jefNx&&!did('h2')&&!S.jefWarn&&nAct<JEF_NATK){
    const ring=foes.some(q=>jefRing(a,q)),opts=JEFB==='vor'?['llamas','mar',...(b.some(q=>q.t==='Fo')?[]:['orbes'])]:JEFB==='gar'?['piedras','piedras',...(HP(a)<=T.Bo.hp-5?['cura']:[]),...(ring?['golpe','golpe']:[])]:['lluvia','charcos',...(ring?['golpe','golpe']:[])];
    S.jefNx=tn+cd();const k=opts[Math.random()*opts.length|0];return save(JEF_WARN[k]?jefWarnPatch(a,k):jefAbility(k))}
  if(nAct<JEF_NATK){let best=null;
    for(const p of bo){if(acted[p.id]&&acted[p.id].atk)continue;for(const d of foes){if(JEFB==='vor'?!attacks(p,b).some(t=>t.r===d.r&&t.x===d.x):Math.abs(p.r-d.r)+Math.abs(p.x-d.x)!==1)continue;   /* Vorax: a 3 casillas en línea recta */const s=(HP(d)<=ATK('Bo')?100:0)-HP(d);if(!best||s>best.s)best={s,p,d}}}
    if(best)return save(applyMove(S,best.p.id,best.d.r,best.d.x))}
  if(!did('mv')&&!(S.jefWarn&&!['piedras','mar'].includes(S.jefWarn.k))&&apOf(S)>=1&&foes.length){   // con un golpe avisado se queda quieto (las casillas rojas siguen a su alrededor)
    const dist=(r,x)=>Math.min(...foes.map(d=>Math.max(0,r-d.r,d.r-(r+1))+Math.max(0,x-d.x,d.x-(x+1))));
    const here=dist(a.r,a.x);let best=null;
    const free=(r,x)=>![[0,0],[0,1],[1,0],[1,1]].some(([i,j])=>r+i<RAPF.r0||r+i>RAPF.r1||x+j<RAPF.c0||x+j>RAPF.c1||terr(r+i,x+j)||b.some(q=>q.t!=='Bo'&&q.r===r+i&&q.x===x+j));
    if(JEFB==='vor'){/* Vorax: sin límite de movimiento, va al sitio libre (al que pueda llegar) más cerca de tus cartas */const seen={[a.r+','+a.x]:1},Q=[[a.r,a.x]];
      while(Q.length){const[r0,x0]=Q.shift();for(const[dr,dc]of[[1,0],[0,1],[0,-1],[-1,0]]){const r=r0+dr,x=x0+dc;if(seen[r+','+x]||!free(r,x))continue;seen[r+','+x]=1;Q.push([r,x]);const v=dist(r,x);if(!best||v<best.v)best={v,dr:r-a.r,dc:x-a.x}}}}
    else for(const[dr,dc]of[[1,0],[0,1],[0,-1],[-1,0]]){const r=a.r+dr,x=a.x+dc;
      if([[0,0],[0,1],[1,0],[1,1]].some(([i,j])=>terr(r+i,x+j)||b.some(q=>q.t!=='Bo'&&q.r===r+i&&q.x===x+j)))continue;
      const v=dist(r,x);if(!best||v<best.v)best={v,dr,dc}}
    if(best&&best.v<here){const nb=b.map(q=>({...q}));for(const q of nb)if(q.t==='Bo'){q.r+=best.dr;q.x+=best.dc;q.mv=true}
      const last={from:[a.r,a.x],to:[a.r+best.dr,a.x+best.dc],battle:null};
      const patch=endTurn(S,nb,last,[],null,!isFinal(S,1));patch.jefMv=1;try{sfx.whoosh()}catch(e){}return save(spend(S,patch,a.id,1,'mv'))}}
  return save(passTurn(S))}
// casillas de alrededor del Boss (a 1 casilla de su 2×2, también en diagonal); a = bo0
const jefRing=(a,q)=>q.r>=a.r-1&&q.r<=a.r+2&&q.x>=a.x-1&&q.x<=a.x+2&&!(q.r>=a.r&&q.r<=a.r+1&&q.x>=a.x&&q.x<=a.x+1);
const jefIn=(a,r,c)=>r>=a.r&&r<=a.r+1&&c>=a.x&&c<=a.x+1;
const JEF_AB={lluvia:'🩸 Lluvia de sangre: sangrado +1 a todas tus cartas',golpe:'💥 Golpe demoledor: 7 de daño a todo lo que tiene alrededor',charcos:'🩸 Mar de sangre: áreas de sangrado +2 por todo el tablero',
  piedras:'🪨 Lluvia de piedras: 5 de daño en las casillas marcadas',cura:'💚 Piel de piedra: se cura +10',
  llamas:'🔥 Aliento de fuego: 10 de daño y quemadura +1 en las casillas marcadas',mar:'🔥 Mar de fuego: medio tablero en llamas (áreas de fuego: quemadura +2, 3 turnos)',
  orbes:'🔥 Orbes de fuego: ¡rómpelos (10 de vida) antes de 5 turnos o todo tu ejército arderá!',estallido:'💥 ¡Los orbes de fuego estallan y arrasan a todo tu ejército!'};
const JEF_WARN={golpe:'prepara un Golpe demoledor: ¡apártate de las casillas rojas antes de su próximo turno!',piedras:'hace temblar el cielo: ¡van a caer piedras en las casillas rojas en su próximo turno!',
  llamas:'toma aire: ¡en su próximo turno lanzará fuego sobre las casillas rojas!',mar:'ruge al cielo: ¡en su próximo turno la mitad del tablero arderá!'};
const JEF_PIEDRAS=8;   // casillas de la lluvia de piedras (la mitad, como mucho, donde hay cartas tuyas)
// habilidades del Boss (1 acción): lluvia (todo el tablero), golpe (alrededor), áreas (10–12 casillas al azar, 3 turnos), piedras (casillas avisadas), cura (+10)
function jefAbility(k){POOLW=poolsCopy(S);
  const b=S.board.map(q=>({...q})),a=b.find(q=>q.id==='bo0'),AR=[],losers=[],foe=q=>q.c!=='red'&&HP(q)>0;
  if(k==='lluvia')for(const q of b)if(foe(q)&&!T[q.t].fixed){addBl(q,1);q.rv=true;AR.push({r:q.r,x:q.x,txt:'🩸+1',col:'#ff2a4a',dmg:1})}
  const W0=S.jefWarn&&S.jefWarn.cells,inW=q=>W0?W0.some(([r,x])=>r===q.r&&x===q.x):jefRing(a,q);
  if((k==='golpe'||k==='piedras')&&W0)for(const[r,x]of W0)if(!b.some(q=>q.r===r&&q.x===x&&foe(q)))AR.push({r,x,txt:k==='golpe'?'💥':'🪨',col:k==='golpe'?'#ff5a3a':'#c8b08a'});
  const hit=(q,v,ic)=>{const h0=HP(q);q.hp=Math.max(0,h0-v);q.rv=true;AR.push({r:q.r,x:q.x,txt:ic+'−'+v,col:'#ff5a3a',dmg:1,dead:q.hp<=0,t:q.t,c:q.c});if(q.hp<=0)losers.push(q)};
  if(k==='golpe')for(const q of b)if(foe(q)&&inW(q))hit(q,7,'');
  if(k==='piedras'&&W0)for(const q of b)if(foe(q)&&inW(q))hit(q,5,'🪨');
  if(k==='llamas'&&W0)for(const[r,x]of W0){const q=b.find(z=>z.r===r&&z.x===x&&foe(z));if(!q){AR.push({r,x,txt:'🔥',col:'#ff8a2a'});continue}hit(q,10,'🔥');if(HP(q)>0&&!T[q.t].fixed)addQm(q,1)}
  if(k==='mar'&&W0)for(const[r,c]of W0){POOLW[r+','+c]={k:'fire',c:'red',n:0,hit:{}};const q=b.find(z=>z.r===r&&z.x===c);if(q&&foe(q))poolTouch(POOLW,q,[[r,c]],AR);AR.push({r,x:c,txt:'🔥',col:'#ff8a2a'})}
  let orb=null;if(k==='orbes'){const F=RAPF,cells=[];for(let r=F.r0;r<=F.r1;r++)for(let c=F.c0;c<=F.c1;c++)if(!terr(r,c)&&!b.some(q=>q.r===r&&q.x===c))cells.push([r,c]);
    shuffle(cells).slice(0,2).forEach(([r,c],i)=>{b.push({id:'fo'+(S.n||0)+i,c:'red',t:'Fo',r,x:c,rv:true,sk:'red'});AR.push({r,x:c,txt:'🔥 5',col:'#ff8a2a'})});orb=(S.tn||0)+10}
  if(k==='estallido'){for(const q of b)if(foe(q)&&!T[q.t].fixed)hit(q,HP(q),'💥');for(const q of b)if(q.t==='Fo')losers.push(q)}
  if(k==='cura'){const h0=HP(a),h1=Math.min(T.Bo.hp,h0+10);for(const q of b)if(q.t==='Bo')q.hp=h1;AR.push({r:a.r,x:a.x,txt:'+'+(h1-h0),col:'#5dff8a'})}
  if(k==='charcos'){const F=RAPF,cells=[];for(let r=F.r0;r<=F.r1;r++)for(let c=F.c0;c<=F.c1;c++)if(!jefIn(a,r,c))cells.push([r,c]);
    for(const[r,c]of shuffle(cells).slice(0,10+(Math.random()*3|0))){POOLW[r+','+c]={k:'blood',c:'red',n:0,hit:{}};const q=b.find(z=>z.r===r&&z.x===c);if(q&&foe(q))poolTouch(POOLW,q,[[r,c]],AR);AR.push({r,x:c,txt:'🩸',col:'#ff2a4a'})}}
  const last={from:[a.r,a.x],to:[a.r,a.x],battle:null,sp:{k:'jef_'+k,txt:'👹 '+JEF_AB[k]},area:AR};
  const patch=endTurn(S,b.filter(q=>!losers.includes(q)),last,losers,null,!isFinal(S,1));patch.pools=POOLW;POOLW=null;if(JEF_WARN[k])patch.jefWarn=null;if(orb!=null)patch.jefOrb=orb;if(k==='estallido')patch.jefOrb=null;
  if(!AISIM)try{toast('👹 '+JEF_AB[k])}catch(e){}
  return spend(S,patch,a.id,1,'h2')}
// aviso (golpe demoledor: las casillas de alrededor; piedras: casillas al azar): se marcan en rojo y caen al empezar su siguiente turno (avisar no gasta acción)
function jefWarnPatch(a,k){k=k||'golpe';let cells=[];
  if(k==='golpe'){for(let r=a.r-1;r<=a.r+2;r++)for(let x=a.x-1;x<=a.x+2;x++){if(jefRing(a,{r,x})&&!terr(r,x))cells.push([r,x])}}
  else if(k==='llamas'){/* 2 de ancho y 4 de largo desde su 2×2, hacia donde haya más cartas tuyas */const F=RAPF,ok=([r,x])=>r>=F.r0&&r<=F.r1&&x>=F.c0&&x<=F.c1&&!terr(r,x),L=[];
    for(let i=1;i<=4;i++){L[0]=(L[0]||[]).concat([[a.r+1+i,a.x],[a.r+1+i,a.x+1]]);L[1]=(L[1]||[]).concat([[a.r-i,a.x],[a.r-i,a.x+1]]);L[2]=(L[2]||[]).concat([[a.r,a.x-i],[a.r+1,a.x-i]]);L[3]=(L[3]||[]).concat([[a.r,a.x+1+i],[a.r+1,a.x+1+i]])}
    const sc=C=>C.filter(([r,x])=>S.board.some(q=>q.r===r&&q.x===x&&q.c!=='red')).length*10+C.filter(ok).length+Math.random();
    cells=L.map(C=>C.filter(ok)).sort((p,q)=>sc(q)-sc(p))[0]}
  else if(k==='mar'){/* medio tablero: una casilla sí y otra no (como un tablero de ajedrez) */const F=RAPF,par=Math.random()<.5?0:1;for(let r=F.r0;r<=F.r1;r++)for(let c=F.c0;c<=F.c1;c++)if((r+c)%2===par&&!jefIn(a,r,c)&&!terr(r,c))cells.push([r,c])}
  else{const F=RAPF,occ=[],free=[];for(let r=F.r0;r<=F.r1;r++)for(let c=F.c0;c<=F.c1;c++){if(jefIn(a,r,c))continue;(S.board.some(q=>q.r===r&&q.x===c&&q.c!=='red')?occ:free).push([r,c])}
    cells=shuffle(occ).slice(0,JEF_PIEDRAS>>1);cells=cells.concat(shuffle(free).slice(0,JEF_PIEDRAS-cells.length))}
  const txt=`👹 ${JEF_BOSS[JEFB].el} ${JEF_BOSS[JEFB].n} ${JEF_WARN[k]}`;if(!AISIM)try{toast(txt)}catch(e){}
  return spend(S,{last:{from:[a.r,a.x],to:[a.r,a.x],battle:null,sp:{k:'jef_aviso',txt},area:cells.map(([r,x])=>({r,x,txt:'⚠',col:'#ff3a2a'}))},jefWarn:{k,cells,tn:S.tn||0}},a.id,0,'wn')}
// casillas avisadas: rojo que late (combate.js las dibuja con jefWarnMat)
let JEFWM=null;function jefWarnMat(){if(!JEFWM){JEFWM=new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:.45,depthWrite:false});FX.push(t=>{JEFWM.opacity=.5+.35*(.5+.5*Math.sin(t/180));return true})}return JEFWM}
// sus propias áreas de sangre no le afectan
{const pt0=poolTouch;poolTouch=function(PL,q,cells,AF){if(JEFM&&q&&q.t==='Bo'&&PL)cells=cells.filter(([r,c])=>{const pl=PL[r+','+c];return!(pl&&pl.c===q.c)});return pt0(PL,q,cells,AF)}}
// ---- Vorax: áreas de fuego, orbes de fuego y su cuenta atrás ----
POOLK.fire.fx=(q,AF)=>{addQm(q,2);AF.push({r:q.r,x:q.x,txt:'🔥+2',col:'#ff8a2a',dmg:1})};
T.Fo={r:0,hp:10,c:0,fixed:1,ab:'orbefuego'};for(const c in NAMES)NAMES[c].Fo='Orbe de fuego';
ART.Fo={sky:['#1a0602','#5a1a04'],glow:'#ff7a1a',m:'storm',fl:'Arde la cuenta atrás.'};
ABILA.orbefuego='10 de vida · el desactivador lo rompe de un golpe · si sigue en pie 5 turnos, arrasa tu ejército';
ABDESC.orbefuego='<div class="ab"><span class="ak">Especial</span><b>Orbe de fuego</b><span class="ad">10 de vida. Los incursores (desactivadores) lo rompen de un golpe. Si los orbes siguen en pie cuando pasan 5 turnos, estallan y mueren todas tus cartas.</span></div>';
setInterval(()=>{let el=document.getElementById('jeforb');const on=typeof S!=='undefined'&&S&&S.phase==='play'&&S.jefOrb!=null&&(S.board||[]).some(q=>q.t==='Fo');
  if(!on){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='jeforb';el.style.cssText='position:fixed;left:50%;top:124px;transform:translateX(-50%);z-index:40;padding:8px 16px;border-radius:12px;background:#2a0a04e6;border:2px solid #ff6a1a;color:#ffe0c0;font:700 15px Inter,sans-serif;box-shadow:0 0 22px #ff4a1a88;pointer-events:none';document.body.appendChild(el)}
  const n=Math.max(0,Math.ceil((S.jefOrb-(S.tn||0))/2)),k=S.board.filter(q=>q.t==='Fo').length;el.innerHTML=`🔥 ${k} orbe${k>1?'s':''} de fuego · ${n?`estalla${k>1?'n':''} dentro de <b style="color:#ffb040">${n}</b> turno${n>1?'s':''} de Vorax`:'¡estallan ya!'}`},500);
/* ---- v661 (lo pidió David): los Bosses (piezas `Bo`, en todos los modos) acumulan como mucho 3 cargas de cada estado ----
   Se recorta antes de que los estados hagan daño (tickStatus) y al guardar cada jugada. Al volver a ponerlo se reinicia su duración, pero no pasa de 3 */
const BOSS_STACK=3;
function bossCap(b){if(b)for(const q of b)if(q&&q.t==='Bo')for(const k of['bl','qm','vn','mk','stn'])if(q[k]>BOSS_STACK)q[k]=BOSS_STACK}
{const ts0=tickStatus;tickStatus=function(S0,patch,nx){try{bossCap(patch&&patch.board)}catch(e){console.warn(e)}return ts0.apply(this,arguments)}}
{const jp0=jefPatch;jefPatch=function(P){bossCap(P&&P.board);return jp0.apply(this,arguments)}}   /* lo último que hace save, en todos los modos (después del droide y demás) */

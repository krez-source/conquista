// ===================== ORDEN DEL ALBA =====================
// Gran Maestre: los aliados pegados a él (también en diagonal) hacen +2 de daño, también al devolver golpes
const GMB=()=>typeof S!=='undefined'&&S?S.board:null;
const GMA=(q,b)=>q&&q.t!=='Gm'&&b&&b.some(z=>z.t==='Gm'&&z.c===q.c&&z.id!==q.id&&cheb(z,q)<=3)?1:0;
// casilla de detrás de una carta (mirando hacia el rival)
const albBehind=q=>{const r=q.r-(q.c==='red'?1:-1);return r>=0&&r<ROWS?[r,q.x]:null};
// casilla donde cae el Monje Sanador junto a su aliado: detrás si puede; si no, la primera pegada que esté libre (lados, luego delante)
const albSpot=(p,q,m)=>{const f=q.c==='red'?1:-1;for(const c of[[q.r-f,q.x],[q.r,q.x-1],[q.r,q.x+1],[q.r-f,q.x-1],[q.r-f,q.x+1],[q.r+f,q.x],[q.r+f,q.x-1],[q.r+f,q.x+1]]){if(c[0]<0||c[0]>=ROWS)continue;const o=m[c[0]+','+c[1]];if(o===p)return c;if(!o&&canEnter(p,c[0],c[1]))return c}return null};
const albFoes=(b,d)=>b.filter(z=>z.c===d.c&&z!==d&&!T[z.t].fixed&&cheb(z,d)<=1);
function albTargets(p,b,out){const m=occ(b);
  if(p.t==='El')for(const t of attacks(p,b)){const q=m[t.r+','+t.x];if(q&&!(q.rv&&T[q.t].fixed))out.push({r:t.r,x:t.x,sp:'bolaF'})}
  if(p.t==='Ms')for(const q of b){if(q===p){if(HP(p)<T[p.t].hp)out.push({r:p.r,x:p.x,sp:'saltoC'});continue}   /* v813 (lo pidió David): el Monje Sanador también se cura a sí mismo (sin saltar) */
    if(q.c!==p.c||T[q.t].fixed||cheb(q,p)>4)continue;if(albSpot(p,q,m))out.push({r:q.r,x:q.x,sp:'saltoC'})}
  if(p.t==='Sl')for(const q of b){if(q===p||T[q.t].fixed||cheb(q,p)>4)continue;if(q.c!==p.c&&q.mk)out.push({r:q.r,x:q.x,sp:'luzJuicio'});else if(q.c===p.c||!q.mk)out.push({r:q.r,x:q.x,sp:'luzMarca'})}
  if(p.t==='Mg'&&!castleOf(terr(p.r,p.x)))for(const q of b){if(q.c!==p.c&&q.mk&&!T[q.t].fixed&&cheb(q,p)<=3&&!castleOf(terr(q.r,q.x)))out.push({r:q.r,x:q.x,sp:'mgCambio'})}
  if((p.t==='Cb'||p.t==='G')&&!p.mvd&&!p.esAl)for(const q of b){if(q!==p&&q.c===p.c&&!T[q.t].fixed&&!q.zz&&cheb(q,p)<=1&&!(GMB()&&actedOf(S,q.id).mv))out.push({r:q.r,x:q.x,sp:'cbEscolta'})}}
const SPA={bolaF:[2,['h2','atk']],saltoC:[1,'h1'],luzMarca:[1,'h1'],luzJuicio:[2,'h2'],mgCambio:[2,'h2'],cbEscolta:[2,'h2'],control:[2,'h2']};Object.assign(SPC,SPA);
const SPAT={bolaF:['🔥 Bola de fuego','2 de daño al objetivo y a sus lados. Dado 1–3: quemadura +1 · 4–6: áreas de fuego en esas casillas (quemadura +2)'],
  saltoC:['✚ Salto sanador','Salta detrás de este aliado (si no puede, a otra casilla pegada a él que esté libre) y lo cura: dado 1–2 = +2 · 3–4 = +3 · 5–6 = +4. Sobre sí mismo: se cura sin saltar'],
  luzJuicio:['☀ Juicio de luz','Le quita la marca, le hace 3 de daño y cura +3 al aliado tuyo más cercano a él'],
  mgCambio:['🔄 Cambio marcado','Os cambiáis de sitio y le golpeas con +2 de daño, sin réplica'],
  cbEscolta:['🐎 Escolta','Elige a este aliado ahora. Después mueve a tu Caballero: el aliado podrá moverse gratis tantas casillas como se haya movido el Caballero'],
  control:['🧠 Control mental','Dado 2, 4 o 6: controlas esta carta marcada durante este turno (puede atacar a sus aliados y usar sus 2 habilidades gratis) · si falla, le hace 5 de daño']};
function spOptA(k,p,q){const[c,m]=SPA[k],cost=`${c} punto${c>1?'s':''} · habilidad ${[].concat(m).includes('h2')?2:1}`;
  if(k==='luzMarca')return q.c===p.c?['luzMarca','✚ Bendición de luz','Se cura +1 cada turno hasta llenarse y se le quitan los estados negativos',cost]:['luzMarca','🎯 Marca de luz','Marca a este enemigo y le pone quemadura +1',cost];
  return[k,...SPAT[k],cost]}
function applySpA(S,id,r,x,k,die){const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPA[k],nm=z=>N(z.t,z.sk||FV(z.c));
  let vw=null;try{vw=viewer()}catch(e){}const who=z=>z.rv||z.c===vw?nm(z):'una carta oculta';let txt='',AR=[];const los=[];
  const hurt=(z,n)=>{z.hp=Math.max(0,HP(z)-n);z.rv=true;AR.push({r:z.r,x:z.x,txt:'−'+n,col:'#ffd25a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0&&!los.includes(z))los.push(z)};
  const heal=(z,n)=>{const h0=HP(z);z.hp=Math.min(T[z.t].hp,h0+n);AR.push({r:z.r,x:z.x,txt:'+'+(z.hp-h0),col:'#5dff8a'});return z.hp-h0};
  if(k==='bolaF'){const dm=2+GMA(p,b),dr=Math.sign(r-p.r);let n=0,na=0;p.rv=true;   /* v782: el objetivo y sus 2 lados: 2 de daño y quemadura +1; dado 4–6 además áreas de fuego */
    const cells=volleyCells(p,r,x).filter(c=>dr?c.r===r:c.x===x);
    for(const c of cells){const z=b.find(w=>w.r===c.r&&w.x===c.x);if(!z||z.c===p.c||z.t==='B'||z.air)continue;hurt(z,dm);n++;
      if(die<4&&z.hp>0&&!T[z.t].fixed){const q0=z.qm||0;addQm(z,1);   /* v784: con 4–6 la quemadura la pone solo el área (+2) */if((z.qm||0)>q0)AR[AR.length-1].txt+=' 🔥'}}
    if(die>=4){POOLW=POOLW||poolsCopy(S);for(const c of cells){const z=b.find(w=>w.r===c.r&&w.x===c.x);if(z&&(T[z.t].fixed||z.t==='F'||z.t==='B'))continue;
      POOLW[c.r+','+c.x]={k:'fire',c:p.c,n:0,hit:{}};AR.push({r:c.r,x:c.x,txt:'🔥',col:'#ff8a2a'});na++;if(z&&!z.air&&HP(z)>0)poolTouch(POOLW,z,[[c.r,c.x]],AR)}}   /* v783: quema también al aparecer */
    txt=`🔥 ${nm(p)}: Bola de fuego (dado ${die}) sobre ${n} enemigo${n===1?'':'s'}${die<4?' · quemadura +1':''}${na?` · ${na} área${na===1?'':'s'} de fuego`:''}`}
  if(k==='saltoC'){const me=q===p;if(!me){const c=albSpot(p,q,occ(b));p.r=c[0];p.x=c[1]}const n=die<=2?2:die<=4?3:4,h=heal(q,n);txt=me?`✚ ${nm(p)} se cura +${h} (dado ${die})`:`✚ ${nm(p)} salta junto a ${nm(q)} y lo cura +${h} (dado ${die})`}
  if(k==='luzMarca'){if(q.c!==p.c){q.mk=1;q.mkN=0;const q0=q.qm||0;addQm(q,1);const qb=(q.qm||0)>q0;AR.push({r,x,txt:'🎯'+(qb?' 🔥':''),col:'#ffd25a'});txt=`🎯 ${nm(p)} marca a ${who(q)}${qb?' · quemadura +1':''}`}
    else{delete q.bl;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}AR.push({r,x,txt:'✚',col:'#5dff8a'});txt=`✚ ${nm(p)} bendice a ${nm(q)}`}}
  if(k==='luzJuicio'){delete q.mk;hurt(q,3+GMA(p,b));const al=b.filter(z=>z.c===p.c&&!T[z.t].fixed&&!los.includes(z)&&HP(z)<T[z.t].hp).sort((a,z)=>cheb(a,q)-cheb(z,q))[0];
    const h=al?heal(al,3):0;txt=`☀ ${nm(p)}: Juicio de luz sobre ${who(q)}${al?` · ${nm(al)} +${h}`:''}`}
  if(k==='mgCambio'){[p.r,p.x,q.r,q.x]=[q.r,q.x,p.r,p.x];const n=ATK(p.t)+2+GMA(p,b);hurt(q,n);txt=`🔄 ${nm(p)} cambia el sitio con ${who(q)} y le hace ${n}`}
  if(k==='cbEscolta'){p.esAl=q.id;AR.push({r,x,txt:'🐎',col:'#ffd25a'});txt=`🐎 ${nm(p)} escolta a ${nm(q)}: cuando el Caballero se mueva, ${nm(q)} se moverá gratis lo mismo`}
  if(k==='control'){const qn=who(q);if(die%2===0){q.ctl={o:q.c,n:1};q.c=p.c;q.rv=true;AR.push({r,x,txt:'🧠',col:'#c060ff'});txt=`🧠 ${nm(p)} (dado ${die}) ¡TOMA EL CONTROL de ${nm(q)} este turno!`}
    else{hurt(q,5);txt=`🧠 ${nm(p)} intenta controlar a ${qn} (dado ${die}: falla) y le hace 5 de daño`}}   /* v685: si falla, 5 de daño */
  const nb=b.filter(z=>!los.includes(z)),last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt},area:AR};
  const cOnly=k==='control'&&q&&q.ctl&&HP(q)>0&&isFinal(S,cost);   /* v686: sin puntos: el turno sigue hasta que actúe la carta controlada */
  const patch=endTurn(S,nb,last,los,null,!isFinal(S,cost)||cOnly);if(POOLW){patch.pools=POOLW;POOLW=null}
  if(cOnly&&patch.phase!=='over'){patch.extra=null;patch.turn=S.turn;patch.ap=1;patch.acted={...(S.acted||{}),[id]:{...actedOf(S,id),h2:1}};patch.h2=true;patch.orb=!!S.orb;patch.ctlOnly=q.id;return patch}
  // Escolta: el aliado se mueve gratis aunque ya no queden puntos
  return spend(S,patch,id,cost,mark)}
// efectos de los golpes de la Orden del Alba (después del combate); devuelve el tablero sin las cartas caídas
function albCombat(S,p,d,B,ab,die,b,losers,AF,last){const live=z=>z&&!losers.includes(z)&&HP(z)>0,add=t=>{B.lbl=(B.lbl?B.lbl+' · ':'')+t};
  const mark=z=>{if(live(z)&&!T[z.t].fixed&&z.t!=='Gt'&&!z.mk){z.mk=1;z.mkN=0;AF.push({r:z.r,x:z.x,txt:'🎯',col:'#ffd25a'})}};
  const hit=(z,n)=>{z.hp=Math.max(0,HP(z)-n);z.rv=true;AF.push({r:z.r,x:z.x,txt:'−'+n,col:'#ffd25a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z)};
  const wasMk=!!d.mk;
  if(ab==='gmFuria'&&live(p)){p.gb=(p.gb||0)+(B.bonus||0);if(p.gb>=5){p.gb=5;p.gbR=1}}
  if(['inq','mgMarca','bpMarca','aqMarca','gmFuria'].includes(ab)&&live(d)){mark(d);add('MARCADO')}
  if(ab==='aqMarca'){const fs=albFoes(b,d).filter(live);fs.forEach(mark);if(fs.length)add(`MARCA A ${fs.length} MÁS`)}
  if(ab==='elem'&&die>=4){let n=0;for(const z of[d])if(live(z)&&!T[z.t].fixed&&z.t!=='Gt'){z.zz=1;n++;AF.push({r:z.r,x:z.x,txt:'❄',col:'#9fe0ff'})}if(n)add(`CONGELA A ${n}`)}
  if(ab==='inqDisp'&&wasMk){delete d.mk;const fs=albFoes(b,d).filter(live);fs.forEach(z=>hit(z,3));add(fs.length?`ESTALLIDO SAGRADO: −3 A ${fs.length}`:'QUITA LA MARCA')}
  if(ab==='bpRemate'&&wasMk&&live(d)&&HP(d)<=3&&d.t!=='F'){d.hp=0;B.dHp1=0;B.res=B.aHp1>0?'a':'both';losers.push(d);add('¡REMATADO!')}
  if(ab==='aqMezcla'&&die>=4&&live(p)){const n=ATK(p.t)+1+GMA(p,b),fs=albFoes(b,d).filter(live);fs.forEach(z=>hit(z,n));if(fs.length)add(`SALPICA −${n} A ${fs.length}`)}
  if(ab==='vrGolpe'&&die>=4&&wasMk&&live(p)){delete d.mk;const h0=HP(p);p.hp=Math.min(T[p.t].hp,h0+3);B.aHp1=p.hp;AF.push({r:p.r,x:p.x,txt:'+'+(p.hp-h0),col:'#5dff8a'});add('QUITA LA MARCA Y SE CURA')}
  else if(ab==='vrGolpe'&&die<=3&&live(d)){mark(d);add('MARCADO')}   // Golpe redimido: con 1–3 marca al enemigo
  // Runa de Luz: al destruirse revive a un aliado caído al azar (no legendario) con la mitad de vida, donde estaba la runa
  if(d.t==='B'&&d.sk==='alb'&&B.dHp1<=0&&!DSX(p)){const c=(S.dead||[]).map((z,i)=>({z,i})).filter(({z})=>z.c===d.c&&z.t!=='F'&&z.t!=='B'&&!ISLEG(z.t));
    if(c.length){const{z,i}=c[Math.random()*c.length|0],np={id:d.c[0]+'w'+(S.n||0),c:d.c,t:z.t,r:d.r,x:d.x,hp:Math.ceil(T[z.t].hp/2),rv:true,mv:true,...(z.sk?{sk:z.sk}:{})};
      b.push(np);last.runaI=i;AF.push({r:d.r,x:d.x,txt:'✦',col:'#ffe08a'});add(`LA RUNA DE LUZ REVIVE A ${N(z.t,z.sk||d.sk).toUpperCase()}`)}}
  return b.filter(z=>!losers.includes(z))}
// al terminar cada acción: el Guardián no sufre efectos negativos; el Vampiro Redimido herido queda bendecido
function albEnd(S,b){for(const q of b){
  if(q.t==='Gt'){delete q.bl;delete q.mk;delete q.zz;delete q.qm;delete q.qmN;delete q.pz;if(q.st==='curse'){delete q.st;delete q.stn}if(q.ctl){q.c=q.ctl.o;delete q.ctl}}
  if(q.t==='Vr'&&S&&S.board){const o=S.board.find(z=>z.id===q.id);if(o&&HP(q)<HP(o)&&HP(q)>0){delete q.mk;delete q.zz;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}if(q.st!=='bless'){q.st='bless';q.stn=1}}}}}
// al cambiar de turno: el Guardián golpea al terminar el turno de su dueño; el Monje Sanador cura al empezar el suyo
function albTick(b,nx,fx,dead){const en=other(nx);
  for(const g of b){if(g.t!=='Gt'||g.c!==en||dead.includes(g))continue;
    for(const e of b){if(e.c!==nx||T[e.t].fixed||dead.includes(e)||cheb(e,g)>3)continue;const n=e.mk?2:1;e.hp=HP(e)-n;e.rv=true;fx.push({r:e.r,x:e.x,v:-n,t:e.t,c:e.c,dead:e.hp<=0});if(e.hp<=0)dead.push(e)}}
  for(const m of b){if(m.t!=='Ms'||m.c!==nx||dead.includes(m))continue;
    for(const a of b){if(a===m||a.c!==nx||T[a.t].fixed||dead.includes(a)||cheb(a,m)>4)continue;const h0=HP(a);a.hp=Math.min(T[a.t].hp,h0+1);if(a.hp>h0)fx.push({r:a.r,x:a.x,v:a.hp-h0})}}
  for(const q of b)if(q.c===nx&&q.gbR){delete q.gb;delete q.gbR}}


// ===================== CHARCOS =====================
// Efecto de suelo en una casilla. No es una carta: no tiene vida, no se ataca ni se destruye. Uno por casilla (uno nuevo sustituye al anterior).
// Solo afecta a los enemigos de quien lo puso, y a cada enemigo como mucho una vez por turno. Se activa al entrar andando, al atravesarlo,
// al acabar el movimiento en él, al ser empujado dentro y al crearse encima de un enemigo. Dura POOL_TURNS turnos de su dueño.
const POOL_TURNS=3;
// tipos de charco: color del suelo y qué le hace al enemigo que lo pisa
const POOLK={acid:{n:'Área ácida',col:[.45,1,.12],fx:(q,AF)=>{const n=addVn(q,2);if(n)AF.push({r:q.r,x:q.x,txt:'🧪 ☠+2',col:'#9dff3a',dmg:1})}},
  blood:{n:'Área de sangre',col:[.85,.05,.08],fx:(q,AF)=>{addBl(q,2);AF.push({r:q.r,x:q.x,txt:'🩸+2',col:'#ff2a4a',dmg:1})}},fire:{n:'Área de fuego',col:[1,.45,.05],fx:()=>{}},water:{n:'Área de agua',col:[.15,.55,1],fx:()=>{}}};
let POOLW=null;   // copia de trabajo de las áreas durante una jugada
const poolsCopy=S=>JSON.parse(JSON.stringify((S&&S.pools)||{}));
// casillas que pisa al ir de (r0,x0) a (r1,x1) en línea recta: las de en medio y la de destino
function pathCells(r0,x0,r1,x1){const dr=Math.sign(r1-r0),dc=Math.sign(x1-x0),n=Math.max(Math.abs(r1-r0),Math.abs(x1-x0)),out=[];
  if(dr&&dc&&Math.abs(r1-r0)!==Math.abs(x1-x0))return[[r1,x1]];for(let k=1;k<=n;k++)out.push([r0+dr*k,x0+dc*k]);return out}
// activa las áreas enemigos de esas casillas sobre la carta q
function poolTouch(PL,q,cells,AF){if(!PL||!q||HP(q)<=0||T[q.t].fixed)return;const tn=(typeof S!=='undefined'&&S&&S.tn)||0;
  for(const[r,c]of cells){const pl=PL[r+','+c];if(!pl)continue;const tx=pl.k==='acid'&&TOXI(q);if(!tx&&pl.c===q.c&&!(pl.k==='fire'&&BRS(q)))continue;pl.hit=pl.hit||{};if(pl.hit[q.id]===tn)continue;pl.hit[q.id]=tn;
    if(tx){if(!q.tx||q.txN){addTx(q);AF.push({r:q.r,x:q.x,txt:'🧪 ☣',col:'#9dff3a'})}continue}
    if(pl.k==='fire'&&BRS(q)){if(!q.br||q.brN){addBr(q);AF.push({r:q.r,x:q.x,txt:'♨ Brasas',col:'#ff8a2a'})}continue}
    const K=POOLK[pl.k];if(K)K.fx(q,AF)}}
// al empezar el turno de su dueño cuentan un turno; al llegar a POOL_TURNS desaparecen
function poolsTick(pools,nx){if(!pools)return pools;const o={};for(const k in pools){const p={...pools[k]};if(p.c===nx){p.n=(p.n||0)+1;if(p.n>=(p.d||POOL_TURNS))continue}o[k]=p}return o}
const poolCells=p=>squareCells(p,1).filter(([r,c])=>{const tt=terr(r,c);return tt!=='barr'&&tt!=='mount'&&tt!=='lake'&&!castleOf(tt)&&!(typeof chestAt==='function'&&!FIELD&&chestAt(r,c))});
function poolMat(k){R3.poolMats=R3.poolMats||{};if(R3.poolMats[k])return R3.poolMats[k];const c=(POOLK[k]||POOLK.acid).col;
  return R3.poolMats[k]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cT:CARD_T,col:{value:new THREE.Color(c[0],c[1],c[2])}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float cT;uniform vec3 col;varying vec2 vU;void main(){vec2 p=vU-.5;float r=length(p*vec2(1.,1.1));'+
      'float w=.04*sin(atan(p.y,p.x)*5.+cT*1.3)+.03*sin(atan(p.y,p.x)*9.-cT*2.1);float edge=smoothstep(.47+w,.38+w,r);'+
      'float bub=0.;for(int i=0;i<5;i++){float fi=float(i);vec2 c=vec2(sin(fi*2.3+cT*.4)*.25,cos(fi*1.7+cT*.33)*.25);bub+=smoothstep(.06,.0,length(p-c)-.02*sin(cT*3.+fi));}'+
      'float glow=.55+.25*sin(cT*2.2+r*14.);vec3 cc=col*(glow+bub*.8)+vec3(bub*.25);float a=edge*(.62+.25*bub);gl_FragColor=vec4(cc,a);}'})}
// ===================== NATURALEZA TÓXICA =====================
function toxTargets(p,b,out){const m=occ(b),foe=q=>q.c!==p.c&&!T[q.t].fixed&&!q.air;
  if(p.t==='Ns')for(const q of b){if(q!==p&&q.c===p.c&&!T[q.t].fixed&&cheb(q,p)<=4)out.push({r:q.r,x:q.x,sp:'nsCura'})}
  if(p.t==='Lm')for(const q of b){if(q===p||T[q.t].fixed||cheb(q,p)>4)continue;if(q.c===p.c||!q.air)out.push({r:q.r,x:q.x,sp:'lmToque'});if(foe(q)&&q.vn>0)out.push({r:q.r,x:q.x,sp:'lmEstallido'})}
  if(p.t==='Pv')for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){for(let k=2;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;let ok=true;
    for(let j=1;j<k;j++){const rr=p.r+dr*j,cc=p.x+dc*j;if(m[rr+','+cc]||!canEnter(p,rr,cc)){ok=false;break}}if(!ok)break;const q=m[r+','+c];if(q){if(foe(q)&&q.vn>0)out.push({r,x:c,sp:'pvSalto'});break}}}
  if(p.t==='Wp')for(const[r,c]of squareCells(p,3)){if(!enaOk(r,c))continue;const o=m[r+','+c];if(!o||o.c!==p.c&&!T[o.t].fixed&&!o.air)out.push({r,x:c,sp:'wpCharcos'})}
  if(p.t==='Ar')for(const q of b){if(foe(q)&&cheb(q,p)<=3&&arLand(p,q,b))out.push({r:q.r,x:q.x,sp:'arSalto'})}}
// Aracne: cae justo al otro lado del objetivo (o en cualquier casilla libre pegada a él)
function arLand(p,q,b){const m=occ(b),ok=(r,c)=>r>=0&&c>=0&&r<ROWS&&c<COLS&&!m[r+','+c]&&canEnter(p,r,c);const dr=Math.sign(q.r-p.r),dc=Math.sign(q.x-p.x);
  if(ok(q.r+dr,q.x+dc))return[q.r+dr,q.x+dc];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])if(ok(q.r+a,q.x+c))return[q.r+a,q.x+c];return null}
const SPT={bsCharco:[2,'h2'],wpCharcos:[2,'h2'],nsCura:[1,'h1'],lmToque:[1,'h1'],lmEstallido:[2,'h2'],pvSalto:[2,['h2','atk']],arSalto:[2,['h2','atk']]};Object.assign(SPC,SPT);
const SPTT={wpCharcos:['☠ Áreas venenosas','Crea 2 áreas ácidas durante 3 turnos: en esta casilla y en la de detrás (veneno +2 a cada enemigo que esté dentro, entre o la cruce) · Rango 3'],bsCharco:['🧪 Área ácida','Pone un área ácida en esta casilla durante 3 turnos: cada enemigo que entre, lo atraviese, acabe en él o sea empujado dentro recibe veneno +2 (1 vez por turno)'],nsCura:['✚ Cura tóxica','Dado 1–3: +3 · 4–6: +5 de vida y le pone Tóxico'],
  lmEstallido:['☠ Estallido de veneno','Explota todos sus venenos: pierde tanta vida como cargas tenga'],
  pvSalto:['🐆 Salto venenoso','Carga sobre él (está envenenado): +2 de daño y lo empuja 1 casilla'],
  arSalto:['🕷 Salto de Aracne','Salta sobre él: +2 de daño y área ácida bajo él (veneno +2, 3 turnos), sin réplica']};
function spOptT(k,p,q){const[c,m]=SPT[k],cost=`${c} punto${c>1?'s':''} · habilidad ${[].concat(m).includes('h2')?2:1}`;
  if(k==='lmToque')return q.c===p.c?['lmToque','✚ Toque tóxico','Le pone Tóxico y lo bendice (se cura +1 cada turno y se le quitan los estados negativos)',cost]:['lmToque','☠ Veneno','Veneno +1',cost];
  return[k,...SPTT[k],cost]}
function applySpT(S,id,r,x,k,die){
  if(k==='bsCharco'){POOLW=poolsCopy(S);const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),AR=[];POOLW[r+','+x]={k:'acid',c:p.c,n:0,hit:{}};p.rv=true;
    const q=b.find(z=>z.r===r&&z.x===x);if(q)poolTouch(POOLW,q,[[r,x]],AR);AR.push({r,x,txt:'🧪',col:'#9dff3a'});
    const last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt:`🧪 ${N(p.t,p.sk||FV(p.c))} deja un área ácida`},area:AR};
    const patch=endTurn(S,b,last,[],null,!isFinal(S,2));patch.pools=POOLW;POOLW=null;return spend(S,patch,id,2,'h2')}
  if(k==='pvSalto'){const p0=S.board.find(q=>q.id===id),dr=Math.sign(r-p0.r),dc=Math.sign(x-p0.x);return applyMove({...S,board:S.board.map(q=>q.id===id?{...q,r:r-dr,x:x-dc,mv:true}:q)},id,r,x,'pvCarga',die)}
  const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPT[k],nm=z=>N(z.t,z.sk||FV(z.c));
  let vw=null;try{vw=viewer()}catch(e){}const who=z=>z.rv||z.c===vw?nm(z):'una carta oculta';let txt='';const AR=[],los=[];
  const hurt=(z,n)=>{z.hp=Math.max(0,HP(z)-n);z.rv=true;AR.push({r:z.r,x:z.x,txt:'−'+n,col:'#7dff4a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0&&!los.includes(z))los.push(z)};
  if(k==='nsCura'){const n=die<=3?3:5,h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+n);addTx(q);AR.push({r,x,txt:'+'+(q.hp-h0)+' ☣',col:'#5dff8a'});txt=`✚ ${nm(p)} cura a ${nm(q)} +${q.hp-h0} (dado ${die}) y le pone Tóxico`}
  if(k==='lmToque'){if(q.c===p.c){delete q.bl;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}addTx(q);if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}AR.push({r,x,txt:'☣ ✚',col:'#5dff8a'});txt=`✚ ${nm(p)} pone Tóxico a ${nm(q)} y lo bendice`}
    else{addVn(q,1);AR.push({r,x,txt:'☠+1',col:'#7dff4a',dmg:1});txt=`☠ ${nm(p)} envenena a ${who(q)}`}}
  if(k==='lmEstallido'){const n=q.vn||0;delete q.vn;hurt(q,n);txt=`☠ ${nm(p)}: Estallido de veneno sobre ${who(q)} (−${n})`}
  if(k==='arSalto'){const c=arLand(p,q,b);if(c){p.r=c[0];p.x=c[1]}p.rv=true;hurt(q,Math.max(0,ATK(p.t))+2);if(!T[q.t].fixed){POOLW=POOLW||poolsCopy(S);POOLW[r+','+x]={k:'acid',c:p.c,n:0,hit:{}};AR.push({r,x,txt:'🧪',col:'#9dff3a'});if(HP(q)>0)poolTouch(POOLW,q,[[r,x]],AR)}txt=`🕷 ${nm(p)} salta sobre ${who(q)} y deja un área ácida`}
  if(k==='wpCharcos'){POOLW=POOLW||poolsCopy(S);p.rv=true;const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),okC=([a,c])=>enaOk(a,c)&&!(a===p.r&&c===p.x);
    /* la casilla elegida y la de detrás; si esa no vale (muro, obstáculo, borde), la de delante o una de los lados */
    const sec=[[r+dr,x+dc],[r-dr,x-dc],[r+dc,x-dr],[r-dc,x+dr]].find(okC);
    for(const[a,c]of[[r,x],...(sec?[sec]:[])]){POOLW[a+','+c]={k:'acid',c:p.c,n:0,hit:{}};AR.push({r:a,x:c,txt:'🧪',col:'#9dff3a'});const z=b.find(w=>w.r===a&&w.x===c);if(z&&!z.air)poolTouch(POOLW,z,[[a,c]],AR)}
    txt=`☠ ${nm(p)} crea 2 áreas ácidas`}
  const nb=b.filter(z=>!los.includes(z)),last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt},area:AR};
  const patch=endTurn(S,nb,last,los,null,!isFinal(S,cost));if(POOLW){patch.pools=POOLW;POOLW=null}return spend(S,patch,id,cost,mark)}
// efectos de los golpes de la Naturaleza Tóxica (después del combate); devuelve el tablero sin las cartas caídas
function toxCombat(S,p,d,B,ab,die,b,losers,AF,last,r0,x0){const live=z=>z&&!losers.includes(z)&&HP(z)>0,add=t=>{B.lbl=(B.lbl?B.lbl+' · ':'')+t};
  const vn=(z,n)=>{if(live(z)&&addVn(z,n))AF.push({r:z.r,x:z.x,txt:'☠+'+n,col:'#7dff4a',dmg:1})};
  const hit=(z,n)=>{if(!live(z)||!n)return;z.hp=Math.max(0,HP(z)-n);z.rv=true;AF.push({r:z.r,x:z.x,txt:'−'+n,col:'#7dff4a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z)};
  const push=(z,n)=>{if(!live(z)||T[z.t].fixed)return 0;const dr=Math.sign(z.r-p.r),dc=Math.sign(z.x-p.x);let k=0;
    while(k<n){const nr=z.r+dr,nc=z.x+dc;if(!canEnter(z,nr,nc)||b.some(q=>q!==z&&!losers.includes(q)&&q.r===nr&&q.x===nc))break;z.r=nr;z.x=nc;k++}add(k?'EMPUJADO '+k:'NO SE PUEDE EMPUJAR');return k};
  const foesNear=(c,rad)=>b.filter(z=>z.c===d.c&&z!==d&&!T[z.t].fixed&&live(z)&&cheb(z,c)<=rad);
  const dHit=B.dHp1<B.dHp0,aHit=B.aHp1<B.aHp0;
  if(live(d)&&!T[d.t].fixed){
    if(ab==='mcAguijon'){vn(d,2);push(d,1)}
    if(ab==='meMirada'){vn(d,1);const dr=Math.sign(d.r-p.r),side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]],dm=Math.max(0,ATK(p.t,B.far))+(B.bonus||0);
      for(const[a,c]of side){const z=b.find(q=>q.r===d.r+a&&q.x===d.x+c);if(z&&z.c===d.c&&!T[z.t].fixed&&live(z)){hit(z,dm);vn(z,1)}}}
    if(ab==='mePetrif'){if(die%2===0){d.zz=1;AF.push({r:d.r,x:d.x,txt:'🗿',col:'#c8c8c8'})}else if(d.vn>0){const n=d.vn;delete d.vn;hit(d,n);add(`EXPLOTA ${n} VENENO${n>1?'S':''}`)}}
    if(ab==='qtZarpa'){if(die<=2)vn(d,1);else if(die<=4)push(d,1);else{const n=Math.max(0,ATK(p.t)-(p.qd||0)*2);const fs=foesNear(d,1);fs.forEach(z=>hit(z,n));if(fs.length)add(`GOLPEA A ${fs.length} MÁS`)}}
    if(ab==='pvGarra'||ab==='bsMordisco'||ab==='opZarpa'){vn(d,1);if(live(d)){addBl(d,1);AF.push({r:d.r,x:d.x,txt:'🩸+1',col:'#ff2a4a',dmg:1})}}
    if(ab==='pvCarga')push(d,1);
    if(ab==='bsAliento'||ab==='opRugido'){const nb=ab==='opRugido'?2:1;vn(d,2);if(live(d)){addBl(d,nb);AF.push({r:d.r,x:d.x,txt:'🩸+'+nb,col:'#ff2a4a',dmg:1})}}
    if(ab==='arPicadura'||ab==='szLengua')vn(d,1);
    if(ab==='wpPlaga')vn(d,die<=3?1:3);}
  if(ab==='wpEstallido'){let n=0;for(const z of[d,...foesNear(d,2)]){if(!live(z)||!(z.vn>0)||T[z.t].fixed)continue;const v=z.vn;delete z.vn;hit(z,v);n++}add(n?`EXPLOTA EL VENENO DE ${n}`:'SIN VENENO QUE EXPLOTAR')}
  // Mantícora: cuando recibe daño, veneno +2 al enemigo
  if(d.t==='Mc'&&dHit)vn(p,2);if(p.t==='Mc'&&aHit)vn(d,2);
  // Tóxico: quien le pegue cuerpo a cuerpo recibe veneno +1
  if(!B.far){if(d.tx&&dHit)vn(p,1);if(p.tx&&aHit)vn(d,1)}
  // Brasas (Dragones del Abismo): quien la golpee (cuerpo a cuerpo o a distancia) recibe quemadura +1
  {const brn=z=>{if(live(z)&&!T[z.t].fixed&&z.t!=='Gt'&&!BRS(z)){addQm(z,1);AF.push({r:z.r,x:z.x,txt:'♨ 🔥+1',col:'#ff8a2a',dmg:1})}};if(d.br&&dHit&&p.c!==d.c)brn(p);if(p.br&&aHit&&p.c!==d.c)brn(d)}
  // Rata Explosiva (cuando ataca o la atacan): veneno +1 al que la atacó y a las cartas pegadas a ella; Tóxico a sus aliados pegados
  for(const rat of[p,d]){if(rat.t!=='Rx')continue;const o=rat===p?d:p;if(rat===d&&DSX(p))continue;/* desactivada: no hace nada */if(o.c!==rat.c)vn(o,1);
    for(const z of b){if(z===rat||z===o||!live(z)||cheb(z,rat)>1)continue;if(z.c===rat.c)addTx(z);else vn(z,1)}}
  // Runa Tóxica: al explotar pone Tóxico a los aliados pegados
  if(d.t==='B'&&d.sk==='tox'&&B.dHp1<=0&&!DSX(p)){let n=0;for(const z of b)if(z!==d&&z.c===d.c&&!T[z.t].fixed&&cheb(z,d)<=1&&live(z)){addTx(z);n++;AF.push({r:z.r,x:z.x,txt:'☣',col:'#7dff4a'})}if(n)add(`TÓXICO A ${n} ALIADO${n>1?'S':''}`)}
  // empujado = se mueve: el veneno hace daño
  if(live(d)&&(d.r!==r0||d.x!==x0)&&d.vn>0&&!TOXI(d)){const v=vnStep(d);AF.push({r:d.r,x:d.x,txt:'☠−'+v,col:'#7dff4a',dmg:1,dead:HP(d)<=0,t:d.t,c:d.c});add('EL VENENO HACE −'+v);if(HP(d)<=0)losers.push(d)}
  if(live(d)&&(d.r!==r0||d.x!==x0))poolTouch(POOLW,d,pathCells(r0,x0,d.r,d.x),AF);
  if(B.dHp1>0&&HP(d)<=0){B.dHp1=0;B.res=B.aHp1>0?'a':'both'}
  return b.filter(z=>!losers.includes(z))}
// Quimera Tóxica: tiene que morir 3 veces. Al perder una vida vuelve con toda la vida y su daño base baja 2
function toxRevive(b,losers,last){for(const q of losers.slice()){if(q.t!=='Qt'||(q.lv??2)<=0||b.includes(q))continue;
  q.lv=(q.lv??2)-1;q.qd=(q.qd||0)+1;q.hp=T.Qt.hp;delete q.vn;b.push(q);losers.splice(losers.indexOf(q),1);
  if(last){(last.area=last.area||[]).push({r:q.r,x:q.x,txt:`♻ ${q.lv+1}/3`,col:'#7dff4a'});const B=last.battle;
    if(B){if(B.dt==='Qt'&&B.dc===q.c&&B.dHp1<=0){B.dHp1=q.hp;B.res=B.aHp1>0?'none':'d'}else if(B.at==='Qt'&&B.ac===q.c&&B.aHp1<=0){B.aHp1=q.hp;B.res=B.dHp1>0?'none':'a'}}}}}
function toxReviveT(b,dead,fx){for(const q of dead.slice()){if(q.t!=='Qt'||(q.lv??2)<=0)continue;q.lv=(q.lv??2)-1;q.qd=(q.qd||0)+1;q.hp=T.Qt.hp;dead.splice(dead.indexOf(q),1);fx.push({r:q.r,x:q.x,v:q.hp})}}
// ---- habilidades propias (sin objetivo) ----
const SELFAB={Dr:[['banquete','🩸 Banquete de sangre','Cada enemigo con sangrado a 3 casillas o menos (también en diagonal) le cura +1; después les quita 1 sangrado']],
  Va:[['estallido','💥 Estallido de sangre','Los enemigos a 2 casillas o menos reciben el doble de los sangrados que tengan; después se quitan']],
  Ax:[['manada','🐺 Manada','Llama hasta 2 licántropos aliados a 3 casillas o menos y los coloca a sus lados (si no caben, detrás)']],
  Nx:[['nocturno','🌑 Paso nocturno','Este turno, al atravesar rivales también les pone sangrado +1']]};
Object.assign(SELFAB,{Kd:[['grito','🐉 Grito del Dragón','Los dragones aliados a 3 casillas o menos: su siguiente golpe hace +1 y pone quemadura 1']],
  Ds:[['rasante','🪽 Vuelo Rasante','Vuela gratis en línea recta hasta 3 casillas sobre las cartas: cada enemigo cruzado recibe 2 de daño y quemadura 2']],
  Dd:[['estallidoA','💥 Estallido Abisal','Cada enemigo quemado a 2 casillas o menos recibe el doble de daño que quemaduras tenga y le quita todas las quemaduras']],
  Db:[['avivar','🔥 Avivar','Los enemigos ya quemados a 3 casillas o menos: quemadura +1']]});
function selfAbs(S,p){if(!p||p.zz||!SELFAB[p.t]||(apOf(S)<2||S.h2)&&!(CF(p)&&!actedOf(S,p.id).h2))return[];return SELFAB[p.t].filter(([k])=>(k!=='nocturno'||!p.nt)&&(k!=='manada'||manada(p,S.board).length)&&(k!=='rasante'||!p.rs)&&(k!=='grito'||S.board.some(q=>q.c===p.c&&DRG(q)&&cheb(q,p)<=3))&&(k!=='avivar'||S.board.some(q=>q.c!==p.c&&q.qm>0&&cheb(q,p)<=3))&&(k!=='estallidoA'||S.board.some(q=>q.c!==p.c&&q.qm>0&&!T[q.t].fixed&&!q.air&&cheb(q,p)<=2))&&(k!=='martirio'||furMartirioOk(S,p))&&(k!=='evcSelf'||crmEvOk(S,p)))}
// Manada del Licántropo Alfa: hasta 2 licántropos aliados a 4 casillas van a sus lados (si no caben, detrás)
const LICT=['Lc','Lh','La'];
function manada(p,b){const m=occ(b),f=p.c==='red'?1:-1,free=(r,c)=>r>=0&&c>=0&&r<ROWS&&c<COLS&&!m[r+','+c]&&!['barr','mount','lake'].includes(terr(r,c))&&!castleOf(terr(r,c));
  const cells=[[p.r,p.x-1],[p.r,p.x+1],[p.r-f,p.x],[p.r-f,p.x-1],[p.r-f,p.x+1]].filter(([r,c])=>free(r,c));
  const w=b.filter(q=>q!==p&&q.c===p.c&&LICT.includes(q.t)&&!q.zz&&cheb(q,p)<=3&&!(q.r===p.r&&Math.abs(q.x-p.x)===1)).sort((a,z)=>md(a,p)-md(z,p)),out=[];
  for(const q of w){if(out.length>=2||!cells.length)break;out.push([q,cells.shift()])}return out}
function applySelf(S,id,k){const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),fx=[],losers=[],AR=[];let txt='';
  if(k==='banquete'){let n=0;for(const q of b)if(q.c!==p.c&&q.bl>0&&cheb(q,p)<=3){n++;q.bl--;if(!q.bl)delete q.bl}const h0=HP(p);p.hp=Math.min(T[p.t].hp,h0+n);if(p.hp>h0)fx.push({r:p.r,x:p.x,v:p.hp-h0});txt=`🩸 Banquete de sangre: ${n} sangrado${n===1?'':'s'} · se cura +${p.hp-h0}`}
  if(k==='estallido'){for(const q of b)if(q.c!==p.c&&q.bl>0&&cheb(q,p)<=2){const d2=q.bl*2;q.hp=Math.max(0,HP(q)-d2);q.rv=true;delete q.bl;fx.push({r:q.r,x:q.x,v:-d2,t:q.t,c:q.c,dead:q.hp<=0});if(q.hp<=0)losers.push(q)}txt=`💥 Estallido de sangre: ${fx.length} enemigo${fx.length===1?'':'s'} dañado${fx.length===1?'':'s'}`}
  if(k==='manada'){const mv=manada(p,b);for(const[q,[r,c]]of mv){const wasIn=q.inC;AR.push({r,x:c,txt:'🐺',col:'#ffb020'});q.r=r;q.x=c;const nowIn=castleOf(terr(r,c))===q.c;if(nowIn&&!wasIn){q.inC=true;q.k=0}if(!nowIn&&wasIn){q.inC=false;q.used=true}}txt=`🐺 Manada: ${mv.length} licántropo${mv.length===1?'':'s'} acude${mv.length===1?'':'n'} junto al Alfa`}
  if(k==='nocturno'){p.nt=1;txt='🌑 Paso nocturno: este turno, quien atraviese sangrará'}
  if(k==='grito'){let n=0;for(const q of b)if(q.c===p.c&&DRG(q)&&cheb(q,p)<=3){q.gr=1;n++;AR.push({r:q.r,x:q.x,txt:'🐉 +1',col:'#b060ff'})}txt=`🐉 Grito del Dragón: ${n} dragón${n===1?'':'es'} arde${n===1?'':'n'} de furia`}
  if(k==='estallidoA'){for(const q of b)if(q.c!==p.c&&q.qm>0&&!T[q.t].fixed&&!q.air&&cheb(q,p)<=2){const d2=2*q.qm;q.hp=Math.max(0,HP(q)-d2);q.qm=0;q.qmN=0;q.rv=true;fx.push({r:q.r,x:q.x,v:-d2,t:q.t,c:q.c,dead:q.hp<=0});if(q.hp<=0)losers.push(q)}txt=`💥 Estallido Abisal: ${fx.length} enemigo${fx.length===1?'':'s'} dañado${fx.length===1?'':'s'}`}
  if(k==='avivar'){let n=0;for(const q of b)if(q.c!==p.c&&q.qm>0&&!q.air&&cheb(q,p)<=3){addQm(q,1);n++;AR.push({r:q.r,x:q.x,txt:'🔥+1',col:'#ff8a2a',dmg:1})}txt=`🔥 Avivar: ${n} enemigo${n===1?'':'s'} arde${n===1?'':'n'} más`}
  if(k==='martirio')txt=furMartirio(p,b,fx,AR);
  if(k==='evcSelf')txt=crmEvcSelf(p,fx,AR);
  if(k==='rasante'){p.rs=1;txt='🪽 Vuelo Rasante: puede volar gratis hasta 3 casillas sobre las cartas'}
  const nb=b.filter(q=>!losers.includes(q)),last={from:[p.r,p.x],to:[p.r,p.x],battle:null,selfab:{k,txt},pass:fx.length?fx:undefined,area:AR.length?AR:undefined};
  const patch=endTurn(S,nb,last,losers,null,!isFinal(S,2));
  // Vuelo Rasante: el vuelo es gratis (aunque ya se hayan gastado todos los puntos)
  if(k==='rasante'&&patch.phase!=='over'){if(apOf(S)-2<=0){patch.extra=null;patch.turn=S.turn;patch.ap=0;patch.acted={...(S.acted||{}),[id]:{...actedOf(S,id),h2:1}};patch.h2=true;patch.orb=!!S.orb;patch.freeMv=id;return patch}const r2=spend(S,patch,id,2,'h2');r2.freeMv=id;return r2}
  return spend(S,patch,id,2,'h2')}
function applyCall(S,id,r,x){
  const b=S.board.map(q=>({...q})),cap=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),cell=rezCell(cap,b);
  const last={from:[q.r,q.x],to:cell,battle:null,call:{t:q.t,c:q.c}};
  const wasIn=q.inC;q.r=cell[0];q.x=cell[1];q.mv=true;const nowIn=castleOf(terr(q.r,q.x))===q.c;if(nowIn&&!wasIn){q.inC=true;q.k=0}if(!nowIn&&wasIn){q.inC=false;q.used=true}
  const patch=endTurn(S,b,last,[],null,!isFinal(S,2));return spend(S,patch,id,2,'h2')}

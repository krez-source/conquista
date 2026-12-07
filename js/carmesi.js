// ===================== SOMBRA CARMESÍ (8.ª facción, `crm`, de David) =====================
// Va en su propio archivo (se carga después de furia.js). Los pocos enganches en otros archivos son llamadas a las funciones de aquí.
// Estados: Marca `q.mk` (la de siempre) · Evasión `q.ev/evN` (3 turnos: su golpe no recibe réplica) ·
//   Evasión Carmesí `q.ec` (sin réplica + hasta el final del próximo turno enemigo no se le puede atacar). Todo lo demás (áreas, estados, daño en área o indirecto) SÍ le afecta.
// Charcos: humo (`smoke`) y viento (`wind`), ver POOLK más abajo.
Object.assign(T,{
  Re:{r:2,hp:13,c:1,crm:1,ab:'renji'},Ka:{r:2,hp:13,c:1,crm:1,ab:'kaede'},Ku:{r:5,hp:30,c:1,crm:1,ab:'kunoichi'},Ji:{r:3,hp:12,c:1,crm:1,ab:'jin'},Kt:{r:4,hp:25,c:1,crm:1,ab:'kaito'},
  Da:{r:11,hp:1,c:2,crm:1,ab:'daichi'},Tk:{r:3,hp:20,c:2,crm:1,ab:'tankurai'},Ym:{r:3,hp:12,c:2,crm:1,ab:'yumitori'},Hs:{r:3,hp:14,c:2,crm:1,ab:'hoshi'},
  Ro:{r:3,hp:12,c:2,crm:1,ab:'ronin'},Ni:{r:4,hp:15,c:2,crm:1,ab:'nitoryu'},Sh:{r:3,hp:15,c:2,crm:1,ab:'shin'}});
// los menús y la galería la recorren al revés: salen Orbe, Runa, las legendarias (x1) y luego las normales (x2), en el orden del documento de David. Kage es el desactivador D
const ORDER_C=['D','Sh','Ni','Ro','Hs','Ym','Tk','Da','Kt','Ji','Ku','Ka','Re','B','F'],LEGC=['Ku','Kt','Ji','Ka','Re','B'];
const EQC={M:'Ku',Ca:'Kt',Ma:'Ji',H:'Re',Br:'Ka',Gr:'Da',R:'Ym',Es:'Hs',A:'Ro',So:'Ni',Te:'Sh',G:'Tk'};
EQX.crm=EQC;for(const k in EQC)EQB[EQC[k]]=k;
Object.assign(AIEQ,{Re:'H',Ka:'Br',Ku:'M',Kt:'Ca',Ji:'R',Da:'Gr',Tk:'G',Ym:'R',Hs:'R',Ro:'A',Ni:'So',Sh:'Te'});
Object.assign(RANGE,{Ji:3,Ym:3,Hs:3});Object.assign(MVN,{Ku:2,Kt:2,Hs:2,Ro:2,Ni:2,Sh:2});
EXT.push('Da');
const CRMN={F:'Orbe Carmesí',B:'Runa Carmesí',D:'Kage',Re:'Renji',Ka:'Kaede',Ku:'Kunoichi',Ji:'Jin',Kt:'Kaito',Da:'Daichi',Tk:'Tankurai',Ym:'Yumitori',Hs:'Hoshi',Ro:'Ronin',Ni:'Nitōryū',Sh:'Shin'};
NAMES.crm={...SALN,...CRMN};for(const c of['red','blue','pac','drg','alb','tox','fur'])for(const k in CRMN)if(!NAMES[c][k])NAMES[c][k]=CRMN[k];
FACN.crm='Sombra Carmesí';FACS.push(['crm','Sombra Carmesí','btn-crm']);
// ---- áreas ----
POOLK.smoke={n:'Área de humo',col:[.6,.6,.68],fx:()=>{}};
/* Jin, H2 «Magia carmesí» (v640): área de 1 casilla a 3 en cuadrado. Al crearse (o moverse) encima de un enemigo: −3 y marca.
   v743 (lo pidió David): −2 en vez de −3; al ACABAR cada turno del rival (= al empezar el de Jin), el enemigo que esté dentro pierde 2 (crmTick). Dura 5 turnos de Jin (pl.d=5; antes 3 = POOL_TURNS).
   Mientras exista (pl.jid = id de Jin), la H2 es gratis y la MUEVE a otra casilla a 3 (1 vez por turno, pl.mv = turno en que se creó/movió). Al acabar, vuelve a costar 2. */
POOLK.magia={n:'Área de magia carmesí',col:[1,.08,.25],fx:()=>{}};
const jiPool=p=>{const PL=(typeof S!=='undefined'&&S&&S.pools)||{};for(const k in PL){const pl=PL[k];if(pl.k==='magia'&&pl.jid===p.id)return[k,pl]}return null};
const crmAiSp=(h,b,p)=>(h.sp==='wpCharcos'||h.sp==='dcFuego'||h.sp==='jiMagia'||h.sp==='jiMagiaM')&&b.some(q=>q.r===h.r&&q.x===h.x&&q.c!==p.c&&!T[q.t].fixed);POOLK.wind={n:'Área de viento',col:[.7,.95,1],fx:()=>{}};
const inSmoke=q=>{if(!q||typeof S==='undefined'||!S||!S.pools)return false;const pl=S.pools[q.r+','+q.x];return!!pl&&pl.k==='smoke'};
const crmOk=(r,c)=>{if(r<0||c<0||r>=ROWS||c>=COLS)return false;const tt=terr(r,c);return tt!=='barr'&&tt!=='mount'&&tt!=='lake'&&!castleOf(tt)&&!(typeof chestAt==='function'&&!FIELD&&chestAt(r,c))};
// Humo: quien está dentro no puede ser objetivo de ataques directos ni atacar (salvo Shin; Kunoichi solo con su habilidad 1)
/* v728 (lo pidió David): pasiva de toda Sombra Carmesí (también Kage): puede atacar desde el humo y a quien esté en él; si lo hace, +1 de daño (Shin conserva su +2/+3) */
const CRMF=q=>!!q&&!!T[q.t]&&!T[q.t].fixed&&(!!T[q.t].crm||q.t==='D'&&q.sk==='crm');
const crmNoAtk=p=>inSmoke(p)&&!CRMF(p);
function crmUntargetable(p,o,k){if(o.ec)return true;if(o.t==='Tk'&&k>1)return true;if(inSmoke(o)&&!CRMF(p))return true;return false}
// Viento: un enemigo que lo cruza (o sale de él) se queda en la casilla de justo detrás; devuelve la casilla donde acaba o null
function crmWind(S,p,r,x){const PL=S&&S.pools;if(!PL||!p||T[p.t].fixed||p.air)return null;if(!(p.r===r||p.x===x||Math.abs(r-p.r)===Math.abs(x-p.x)))return null;
  const path=pathCells(p.r,p.x,r,x),isW=(a,c)=>{const pl=PL[a+','+c];return!!pl&&pl.k==='wind'&&pl.c!==p.c};
  if(path.length<2)return null;if(isW(p.r,p.x))return path[0];
  for(let i=0;i<path.length-2;i++)if(isW(path[i][0],path[i][1]))return path[i+1];return null}
// Shin (pasiva): +2 de daño si él o el enemigo están en humo; +1 más si el enemigo está marcado
/* Tankurai (pasiva «Muro de escudos»): el aliado pegado detrás de él (justo detrás o en diagonal detrás) no recibe contraataques a distancia */
function tkCover(a){try{const b=(typeof S!=='undefined'&&S&&S.board)||[];return b.some(q=>q.t==='Tk'&&q.c===a.c&&q.id!==a.id&&HP(q)>0&&a.r===q.r-(q.c==='red'?1:-1)&&Math.abs(a.x-q.x)<=1)}catch(e){return false}}
/* Kunoichi (pasiva «Velo de sombras», v637): los aliados a 2 casillas o menos de ella (en cuadrado) tienen siempre Evasión.
   kuAura = cuenta en el golpe (resolve, con la casilla desde la que se ataca); kuAuraPatch pone/quita q.ev en cada jugada para el icono
   (q.kuEv = esa Evasión viene del aura: al salir del aura se quita; una Evasión de Kaede/Renji no se toca) */
function kuAura(a,b){try{b=b||((typeof S!=='undefined'&&S&&S.board)||[]);return b.some(k=>k.t==='Ku'&&k.c===a.c&&k.id!==a.id&&HP(k)>0&&cheb(k,a)<=3)}catch(e){return false}}
function kuAuraPatch(b){for(const q of b){if(!q||T[q.t]&&T[q.t].fixed)continue;const on=kuAura(q,b);
  if(on){if(!q.ev){q.ev=1;q.evN=0;q.kuEv=1}else if(q.kuEv)q.evN=0}else if(q.kuEv){delete q.ev;delete q.evN;delete q.kuEv}}}
{const sv0=save;save=function(patch){try{if(patch&&patch.board)kuAuraPatch(patch.board)}catch(e){console.warn(e)}return sv0(patch)}}
const crmShin=(x,y)=>!(inSmoke(x)||inSmoke(y))?0:x.t==='Sh'?2+(y.mk?1:0):CRMF(x)?1:0;   /* v752 (lo pidió David): Shin = +1 (+1 si marcado) más el +1 de la facción (antes +2) */
// ---- estados: al empezar el turno de su dueño ----
function crmTick(b,nx,PL,fx,dead){
  if(PL&&fx)for(const key in PL){const pl=PL[key];if(!pl||pl.k!=='magia'||pl.c!==nx)continue;const[r,c]=key.split(',').map(Number);
    const q=b.find(z=>z.r===r&&z.x===c&&z.c!==pl.c&&!T[z.t].fixed&&HP(z)>0);if(!q||dead.includes(q))continue;
    q.hp=HP(q)-2;fx.push({r:q.r,x:q.x,v:-2,t:q.t,c:q.c,dead:q.hp<=0});if(q.hp<=0)dead.push(q)}
  for(const q of b){if(q.c!==nx)continue;
  if(q.ev){q.evN=(q.evN||0)+1;if(q.evN>=3){delete q.ev;delete q.evN}}
  if(q.ec)delete q.ec}}
// los ataques con objetivo (habilidades) tampoco pueden elegir a un enemigo con Evasión Carmesí o en humo
function crmFilter(p,b,out){return out.filter(t=>{const q=b.find(z=>z.r===t.r&&z.x===t.x);return!(q&&q.c!==p.c&&(q.ec||inSmoke(q)&&!CRMF(p)))})}
// ---- habilidades con objetivo ----
function crmJump(p,b,out,sp){const m=occ(b);for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=2;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;let ok=true;
  for(let j=1;j<k;j++){const rr=p.r+dr*j,cc=p.x+dc*j;if(m[rr+','+cc]||!canEnter(p,rr,cc)){ok=false;break}}if(!ok)break;
  const q=m[r+','+c];if(q){if(q.c!==p.c&&!T[q.t].fixed&&!q.air&&q.mk&&!crmUntargetable(p,q,k))out.push({r,x:c,sp});break}}}
function crmTargets(p,b,out){const tn=(typeof S!=='undefined'&&S&&S.tn)||0,foe=q=>q.c!==p.c&&!T[q.t].fixed&&!q.air;
  if(p.t==='Re')for(const q of b)if(q.c===p.c&&!T[q.t].fixed&&HP(q)<T[q.t].hp&&cheb(q,p)<=4)out.push({r:q.r,x:q.x,sp:'reCura'});
  if(p.t==='Ka')for(const q of b){if(T[q.t].fixed||cheb(q,p)>4)continue;if(q.c===p.c||foe(q))out.push({r:q.r,x:q.x,sp:'kaApoyo'})}
  /* v794 (lo pidió David): Kaede tiene también la Magia carmesí de Jin como H2 (cada una la suya: pl.jid = id de quien la crea); su Evasión Carmesí (kaEvC) ya no sale */
  if(p.t==='Ji'||p.t==='Ka'){const J=jiPool(p);if(!J){for(const[r,c]of squareCells(p,3))if(crmOk(r,c))out.push({r,x:c,sp:'jiMagia'})}   /* v759: crear a 4; v760: moverla también a 4 */
    else if(J[1].mv!==tn)for(const[r,c]of squareCells(p,3))if(crmOk(r,c)&&r+','+c!==J[0])out.push({r,x:c,sp:'jiMagiaM'})}
  if(p.t==='Ni')crmJump(p,b,out,'niSalto');
  if(p.t==='Sh')for(const[r,c]of[[p.r,p.x],...squareCells(p,2)])if(crmOk(r,c))out.push({r,x:c,sp:'shHumo'})}
const SPCRM={reCura:[1,'h1'],kaApoyo:[1,'h1'],kaEvC:[2,'h2'],jiViento:[2,'h2'],jiVientoL:[2,'h2'],jiMagia:[2,'h2'],jiMagiaM:[0,'jm'],shHumo:[1,'h1'],ktSalto:[1,['h1','atk']],niSalto:[2,['h2','atk']]};
Object.assign(SPF,SPCRM);Object.assign(SPC,SPCRM);
const SPEMPTY=['bsCharco','wpCharcos','dcFuego','fnCharco','jiViento','jiVientoL','jiMagia','jiMagiaM','shHumo'];   // habilidades cuyo objetivo es una casilla vacía
Object.assign(SPFT,{reCura:['✚ Cura','Cura a un aliado herido a 4 casillas: dado 1–3 = +3 · 4–6 = +5 y crea un área de humo bajo él · Rango 4'],
  kaApoyo:['✨ Evasión y bendición','A un aliado: lo bendice y le da Evasión Carmesí (su golpe no recibe réplica y no se le puede atacar hasta que empiece tu siguiente turno). A un enemigo: lo marca y pone un área de humo en su casilla · Rango 4'],
  kaEvC:['🌫 Evasión Carmesí','Una vez cada 10 turnos: a un aliado, sin réplica y no se le puede atacar durante el próximo turno enemigo · Rango 4'],
  jiViento:['🌬 Área de viento → derecha','Crea un área de viento en esa casilla y en la de su derecha (2 casillas seguidas en horizontal). Los enemigos que lo cruzan o salen de él se quedan justo detrás · Rango 3'],
  jiVientoL:['🌬 Área de viento ← izquierda','Crea un área de viento en esa casilla y en la de su izquierda (2 casillas seguidas en horizontal). Los enemigos que lo cruzan o salen de él se quedan justo detrás · Rango 3'],
  jiMagia:['✦ Magia carmesí','Crea un área en esta casilla durante 5 turnos: si hay un enemigo, −2 y lo marca; el enemigo que esté dentro pierde 2 al acabar cada turno suyo. Mientras dure, moverla es gratis · Rango 3'],
  jiMagiaM:['✦ Mover Magia carmesí','Mueve el área de Magia carmesí a esta casilla (gratis, 1 vez por turno): si hay un enemigo, −2 y lo marca · Rango 3'],
  shHumo:['💨 Área de humo','Crea un área de humo en una casilla a 2 casillas o menos (también en la suya): quien esté dentro no puede ser atacado ni atacar · Rango 2'],
  ktSalto:['🥷 Salto del Carmesí','Salta sobre un enemigo marcado (a 2 o 3 casillas en línea recta) y golpea: dado 1–3 +2 · 4–6 +3 · Rango 3'],
  niSalto:['🥷 Salto sobre el marcado','Salta sobre un enemigo marcado (a 2 o 3 casillas en línea recta) y le hace +3 de daño · Rango 3']});
{const o=spOptF;spOptF=function(k,p,q){if(k==='jiMagiaM')return[k,...SPFT[k],'Gratis · habilidad 2'];if(k==='kaApoyo'&&q&&q.c!==p.c)return['kaApoyo','🎯 Marca y humo','Marca al enemigo y pone un área de humo en su casilla · Rango 4','1 punto · habilidad 1'];return o(k,p,q)}}
function applySpCrm(S,id,r,x,k,die){
  if(k==='ktSalto'||k==='niSalto'){const p0=S.board.find(q=>q.id===id),dr=Math.sign(r-p0.r),dc=Math.sign(x-p0.x);
    return applyMove({...S,board:S.board.map(q=>q.id===id?{...q,r:r-dr,x:x-dc,mv:true}:q)},id,r,x,k==='ktSalto'?'ktGolpe':'niSalto',die)}
  const[cost,mark]=SPF[k],nm=z=>N(z.t,z.sk||FV(z.c));
  if(k==='jiMagia'||k==='jiMagiaM'){POOLW=poolsCopy(S);const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),AR=[],los=[];let n=0;
    if(k==='jiMagiaM')for(const key in POOLW){const pl=POOLW[key];if(pl.k==='magia'&&pl.jid===id){n=pl.n||0;delete POOLW[key];AR.push({r:+key.split(',')[0],x:+key.split(',')[1],txt:'✦',col:'#ff7a8a'})}}
    POOLW[r+','+x]={k:'magia',c:p.c,n,d:5,hit:{},jid:id,mv:S.tn||0};
    const q=b.find(z=>z.r===r&&z.x===x&&z.c!==p.c&&!T[z.t].fixed&&HP(z)>0);let txt=`✦ ${nm(p)} ${k==='jiMagia'?'crea':'mueve'} su Magia carmesí`;
    if(q){q.hp=HP(q)-2;q.mk=1;q.mkN=0;const dd=q.hp<=0;AR.push({r,x,txt:'✦ −2 🎯',col:'#ff3a5a',dmg:1,...(dd?{dead:true,t:q.t,c:q.c}:{})});txt+=` sobre ${q.rv?nm(q):'una carta oculta'}: −2 y marca`;if(dd)los.push(q)}
    else AR.push({r,x,txt:'✦',col:'#ff3a5a'});
    p.rv=true;const nb=b.filter(z=>!los.includes(z)),last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt},area:AR};
    const patch=endTurn(S,nb,last,los,null,!isFinal(S,cost));patch.pools=POOLW;POOLW=null;return spend(S,patch,id,cost,mark)}
  if(k==='jiViento'||k==='jiVientoL'||k==='shHumo'){POOLW=poolsCopy(S);const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),AR=[];let cells=[[r,x]];
    if(k==='jiViento')cells=[[r,x],[r,x+1]];if(k==='jiVientoL')cells=[[r,x],[r,x-1]];
    const kind=k==='shHumo'?'smoke':'wind';
    for(const[cr,cc]of cells){POOLW[cr+','+cc]={k:kind,c:p.c,n:0,hit:{}};AR.push({r:cr,x:cc,txt:kind==='wind'?'🌬':'💨',col:kind==='wind'?'#b8f0ff':'#c8c8d0'})}
    p.rv=true;const last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt:`${kind==='wind'?'🌬':'💨'} ${nm(p)} crea un área de ${kind==='wind'?'viento':'humo'}`},area:AR};
    const patch=endTurn(S,b,last,[],null,!isFinal(S,cost));patch.pools=POOLW;POOLW=null;return spend(S,patch,id,cost,mark)}
  const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x);let txt='',AR=[];
  let rePw=null;
  if(k==='reCura'){const n=die<=3?3:5,h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+n);AR=[{r,x,txt:'+'+(q.hp-h0)+' 💨',col:'#5dff8a'}];txt=`✚ ${nm(p)} cura a ${nm(q)} +${q.hp-h0} (dado ${die}) y lo envuelve en un área de humo`;
    /* v731 (lo pidió David): la Cura de Renji crea un área de humo bajo el aliado */
    rePw=poolsCopy(S);rePw[r+','+x]={k:'smoke',c:p.c,n:0,hit:{}}}   /* sustituye a la que hubiera en esa casilla (fuego, ácido...) */
  if(k==='kaApoyo'){
    if(q.c===p.c){delete q.bl;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}
      if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}q.ec=1;/* v794: Evasión Carmesí (antes Evasión normal) */AR=[{r,x,txt:'✨ 🌫',col:'#ffe08a'}];txt=`✨ ${nm(p)} bendice a ${nm(q)} y le da Evasión Carmesí`}
    else{q.mk=1;q.mkN=0;/* v758 (lo pidió David): marca y área de humo en la casilla del enemigo (sustituye a la maldición de v747) */
      rePw=poolsCopy(S);rePw[r+','+x]={k:'smoke',c:p.c,n:0,hit:{}};
      AR=[{r,x,txt:'🎯 💨',col:'#ff4a6a'}];txt=`🎯 ${nm(p)} marca a ${q.rv?nm(q):'una carta oculta'} y lo envuelve en un área de humo`}}
  if(k==='kaEvC'){q.ec=1;p.cdE=S.tn||0;AR=[{r,x,txt:'🌫 Evasión Carmesí',col:'#ff4a6a'}];txt=`🌫 ${nm(p)} da Evasión Carmesí a ${nm(q)}`}
  const last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt},area:AR};
  const patch=endTurn(S,b,last,[],null,!isFinal(S,cost));if(rePw)patch.pools=rePw;return spend(S,patch,id,cost,mark)}
// Kaito, Evasión Carmesí sobre sí mismo (1 vez cada 10 turnos)
/* v753 (lo pidió David): la Evasión Carmesí de Kaito ya no se pulsa (era SELFAB evcSelf, 1 vez cada 10 turnos): es pasiva, ver B.ktMk en resolve y crmCombat */
const crmEvOk=(S,p)=>p.t!=='Kt'||!(p.cdE!=null&&(S.tn||0)-p.cdE<20);
function crmEvcSelf(p,fx,AR){p.ec=1;p.cdE=(typeof S!=='undefined'&&S&&S.tn)||0;p.rv=true;AR.push({r:p.r,x:p.x,txt:'🌫',col:'#ff4a6a'});return`🌫 ${N(p.t,p.sk||FV(p.c))} se envuelve en Evasión Carmesí`}
// ---- efectos de los golpes (después del combate) ----
function crmCombat(S,p,d,B,b,losers,AF){const live=z=>z&&!losers.includes(z)&&HP(z)>0,ab=B.ab,add=t=>{B.lbl=(B.lbl?B.lbl+' · ':'')+t};
  const mark=z=>{if(live(z)&&!T[z.t].fixed){z.mk=1;z.mkN=0;AF.push({r:z.r,x:z.x,txt:'🎯',col:'#ff4a6a'})}};
  if(B.ktMk&&p.t==='Kt'&&live(p)){p.ec=1;p.rv=true;AF.push({r:p.r,x:p.x,txt:'🌫',col:'#ff4a6a'});add('EVASIÓN CARMESÍ')}   /* v753: golpea a un marcado = sin réplica y no se le puede atacar hasta su turno */
  if(ab==='ktGolpe'&&!B.ktMk&&live(d)&&!T[d.t].fixed&&!d.mk){mark(d);add('MARCA')}   /* v756: Golpe Carmesí marca al enemigo que no lo estaba */
  if(live(d)&&!T[d.t].fixed){
    if(ab==='tkGolpe'||ab==='ymMarca'||ab==='jiGolpe'){mark(d);add('MARCA')}
    if(ab==='hsMarca'){mark(d);const dr=d.r-p.r,side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]];for(const[a1,a2]of side){const z=b.find(q=>q.r===d.r+a1&&q.x===d.x+a2);if(z&&z.c===d.c)mark(z)}add('MARCA A LOS LADOS')}}
  /* v730 (lo pidió David): Crítico del Ronin fallido (dado 1–4): además del golpe normal deja un área de humo en su propia casilla (interpretación mía) */
  if(ab==='ejecucion'&&p.t==='Ro'&&(B.die||0)>=3&&(B.die||0)<5&&live(p)){POOLW=POOLW||poolsCopy(S);POOLW[p.r+','+p.x]={k:'smoke',c:p.c,n:0,hit:{}};AF.push({r:p.r,x:p.x,txt:'💨',col:'#c8c8d8'});add((B.lbl?'':'CRÍTICO FALLIDO · ')+'ÁREA DE HUMO')}
  // Yumitori, Flecha Carmesí: los enemigos marcados pegados al objetivo reciben el mismo daño
  if(ab==='ymFlecha'&&B.dHp0>B.dHp1){const dealt=B.dHp0-B.dHp1;let n=0;
    for(const z of b){if(z===d||z.c!==d.c||T[z.t].fixed||!live(z)||!z.mk||cheb(z,d)>1)continue;z.hp=Math.max(0,HP(z)-dealt);z.rv=true;n++;AF.push({r:z.r,x:z.x,txt:'−'+dealt,col:'#ff4a6a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z)}
    if(n)add(`FLECHA CARMESÍ: ${n} MÁS`)}
  // Runa Carmesí: al destruirse marca a los enemigos pegados y da Evasión a los aliados pegados
  if(d.t==='B'&&d.sk==='crm'&&B.dHp1<=0&&!DSX(p)){let m=0,e=0;for(const z of b){if(z===d||!live(z)||T[z.t].fixed||cheb(z,d)>1)continue;if(z.c===d.c){z.ev=1;z.evN=0;e++;AF.push({r:z.r,x:z.x,txt:'💨',col:'#9ad8ff'})}else{mark(z);m++}}
    add(`LA RUNA ESTALLA: MARCA A ${m} Y EVASIÓN A ${e}`)}
  // Daichi: al explotar marca a los enemigos a 2 casillas
  {const da=p.t==='Da'?p:d.t==='Da'&&!DSX(p)?d:null;if(da){let n=0;for(const z of b)if(z.c!==da.c&&!T[z.t].fixed&&live(z)&&cheb(z,da)<=2){mark(z);n++}if(n)add(`MARCA A ${n} ENEMIGO${n>1?'S':''}`)}}
  // Kunoichi, Harakiri (pasiva): si tras un combate le quedan 5 de vida o menos, muere y marca a los enemigos a 2 casillas. Lo mismo si cae en combate
  for(const q of[p,d]){if(q.t!=='Ku')continue;const hp=q===p?B.aHp1:B.dHp1;if(hp>0&&HP(q)>0&&HP(q)<=5&&!losers.includes(q)){q.hp=0;losers.push(q);
      if(q===p){B.aHp1=0;B.res=B.dHp1>0?'d':'both'}else{B.dHp1=0;B.res=B.aHp1>0?'a':'both'}add('¡HARAKIRI!')}
    if(losers.includes(q)){let n=0;for(const z of b)if(z.c!==q.c&&!T[z.t].fixed&&live(z)&&cheb(z,q)<=3){mark(z);n++}if(n)add(`MARCA A ${n} ENEMIGO${n>1?'S':''}`)}}
  return b.filter(z=>!losers.includes(z))}
// IA: qué habilidad usar al golpear
function crmAI(p,d){const me=T[p.t].ab;
  if(me==='kunoichi')return'kuGolpe';if(me==='jin')return'jiGolpe';if(me==='kaito')return'ktGolpe';if(me==='tankurai')return'tkGolpe';
  if(me==='yumitori')return S.board.some(z=>z.c!==p.c&&z!==d&&z.mk&&cheb(z,d)<=1)?'ymFlecha':'ymMarca';
  if(me==='hoshi')return d.mk?'hsRafaga':'hsMarca';
  if(me==='ronin')return'ejecucion';if(me==='nitoryu')return'niGolpe';
  if(me==='shin'||me==='renji'||me==='kaede'||me==='daichi')return null;
  return undefined}
// ---- habilidades de ataque: puntos y textos ----
H1AB.push('kuGolpe','jiGolpe','ktGolpe','tkGolpe','ymMarca','hsMarca','niGolpe');H2AB.push('ymFlecha','hsRafaga');
Object.assign(ABDESC,{
  renji:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 4</span><b>Cura</b><span class="ad">Cura a un aliado: dado 1–3 = +3 · 4–6 = +5. Crea un área de humo bajo el aliado (sustituye a la que hubiera).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Resurrección</b><span class="ad">1 vez por partida: revive a un aliado caído y le da Evasión.</span></div>',
  kaede:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 4</span><b>Evasión y bendición</b><span class="ad">A un aliado: lo bendice y le da Evasión Carmesí. A un enemigo: lo marca y pone área de humo.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 3</span><b>Magia carmesí</b><span class="ad">Crea un área en una casilla a 3 o menos durante 5 turnos. Si se crea encima de un enemigo: 2 de daño y lo marca. El enemigo que esté dentro pierde 2 al acabar cada turno suyo. Mientras el área exista, esta habilidad es gratis y sirve para moverla a otra casilla a 3 o menos (1 vez por turno); al acabarse, vuelve a costar 2.</span></div>',
  kunoichi:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 1</span><b>Golpe doble</b><span class="ad">+2 de daño al objetivo y al enemigo pegado que tenga detrás.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Harakiri</b><span class="ad">Si tras un combate se queda con 5 de vida o menos, muere y marca a los enemigos a 3 casillas.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Velo de sombras</b><span class="ad">Los aliados a 3 casillas o menos de ella tienen siempre Evasión (su golpe no recibe réplica).</span></div>',
  jin:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 3</span><b>Orbe Carmesí</b><span class="ad">Suma el número del dado al daño. Pon una marca.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 3</span><b>Magia carmesí</b><span class="ad">Crea un área en una casilla a 3 o menos durante 5 turnos. Si se crea encima de un enemigo: 2 de daño y lo marca. El enemigo que esté dentro pierde 2 al acabar cada turno suyo. Mientras el área exista, esta habilidad es gratis y sirve para moverla a otra casilla a 3 o menos (1 vez por turno); al acabarse, vuelve a costar 2.</span></div>',
  kaito:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 1</span><b>Golpe Carmesí</b><span class="ad">Dado 1–3: +2 · 4–6: +3. Si el enemigo no está marcado, lo marca.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Evasión Carmesí</b><span class="ad">Si Kaito golpea a un enemigo marcado, su golpe no recibe réplica y durante el próximo turno enemigo no se le puede atacar.</span></div>',
  daichi:'<div class="ab"><span class="ak">Habilidad 1 · Rango 1</span><b>Kamikaze</b><span class="ad">Cuando golpea o lo golpean, se destruye y hace 11 de daño al enemigo. Marca a los enemigos a 2 casillas.</span></div>',
  tankurai:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 1</span><b>Golpe marcador</b><span class="ad">Dado 1–3: daño base y marca · 4–6: +1 y marca.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Coraza</b><span class="ad">No puede recibir daño directo a distancia.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Muro de escudos</b><span class="ad">Los aliados pegados detrás de él (justo detrás o en las diagonales de detrás) no reciben contraataques a distancia.</span></div>',
  yumitori:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 3</span><b>Flecha marcadora</b><span class="ad">Daño base y marca al enemigo.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 3</span><b>Flecha Carmesí</b><span class="ad">+1. Los enemigos marcados pegados al objetivo reciben el mismo daño.</span></div>',
  hoshi:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 3</span><b>Estrella marcadora</b><span class="ad">+1 de daño y marca al objetivo y a los enemigos de sus lados (izquierda y derecha).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 3</span><b>Ráfaga</b><span class="ad">Daño base. Ataca una vez y tira el dado: repite el ataque tantas veces como salga par (máx. 3 ataques).</span></div>',
  ronin:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 1</span><b>Crítico</b><span class="ad">Dado 1–2: +1 de daño. 3–4: +1 y se coloca en un área de humo. 5–6: mata de un golpe.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 1</span><b>Sigilo</b><span class="ad">Golpe de 4 sin réplica; se oculta y puede volver a moverse. +1 si el enemigo está marcado.</span></div>',
  nitoryu:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 1</span><b>Golpe Nitōryū</b><span class="ad">Dado 1–2: +1 · 3–4: +2 · 5–6: +3.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 3</span><b>Salto sobre el marcado</b><span class="ad">Si el enemigo está marcado, salta sobre él (a 2 o 3 casillas en línea recta) y le hace +3 de daño.</span></div>',
  shin:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 2</span><b>Área de humo</b><span class="ad">Crea un área de humo en una casilla a 2 casillas o menos. También puede ponerlo sobre sí mismo.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Cazador en la niebla</b><span class="ad">+1 en área de humo o enemigo en ella. +1 más si está marcado.</span></div>'});
Object.assign(ABH,{kunoichi:[['kuGolpe','⚔ Golpe doble','+2 de daño al objetivo y al enemigo pegado que tenga detrás · Rango 1']],jin:[['jiGolpe','🔴 Orbe Carmesí','Suma el número del dado al daño y marca al enemigo · Rango 3']],
  kaito:[['ktGolpe','⚔ Golpe Carmesí','Dado 1–3: +2 · 4–6: +3 · Rango 1. Si el enemigo no está marcado, lo marca']],tankurai:[['tkGolpe','🎯 Golpe marcador','Dado 1–3: daño base y marca · 4–6: +1 y marca · Rango 1']],
  yumitori:[['ymMarca','🎯 Flecha marcadora','Daño base y marca al enemigo · Rango 3'],['ymFlecha','🏹 Flecha Carmesí','+1. Los enemigos marcados pegados al objetivo reciben el mismo daño · Rango 3']],
  hoshi:[['hsMarca','🌟 Estrella marcadora','+1 y marca al objetivo y a los de sus lados · Rango 3'],['hsRafaga','🌟 Ráfaga','Daño base. Repite el ataque tantas veces como salga par en el dado (máx. 3) · Rango 3']],
  ronin:[['ejecucion','☠ Crítico','Dado 1–2: +1 · 3–4: +1 y se coloca en un área de humo · 5–6: mata de un golpe · Rango 1'],['sigilo','👁 Sigilo','Golpe de 4 sin réplica, se oculta y puede volver a moverse. +1 si el enemigo está marcado · Rango 1']],
  nitoryu:[['niGolpe','⚔ Golpe Nitōryū','Dado 1–2: +1 · 3–4: +2 · 5–6: +3 · Rango 1']]});
Object.assign(ABILA,{renji:'Cura a 4 · Resucita con Evasión',kaede:'Evasión y bendición · Magia carmesí',kunoichi:'Golpe doble · Harakiri · Evasión a los aliados a 3',jin:'Ataca a 3 · Orbe Carmesí (marca) · Magia carmesí',kaito:'Golpe Carmesí (marca) · Evasión Carmesí (pasiva)',
  daichi:'Explota: 11 de daño · Marca',tankurai:'Marca · Inmune a distancia · Protege a los de detrás',yumitori:'Ataca a 3 · Flecha marcadora · Flecha Carmesí',hoshi:'Ataca a 3 · Marca · Ráfaga',ronin:'Crítico · Sigilo',nitoryu:'Golpe · Salto sobre el marcado',shin:'Área de humo · Cazador en la niebla'});
// ---- rango en el tablero (regla de la facción, igual que Furia Guerrera) ----
// AL AÑADIR UNA CARTA NUEVA con alcance: ponerla en CRMAR (cuadrado) o en crmRange (línea recta). Colores: h verde curar · c cian apoyo · t morado objetivo/salto · v naranja zona.
const CRMAR={Ku:['c',3],Re:['h',4],Ka:['t',4],Sh:['v',2],Ji:['v',3]};
function crmRange(p){const out=[];if(!p||!T[p.t]||!T[p.t].crm)return out;const a=CRMAR[p.t];if(a)out.push({k:a[0],c:squareCells(p,a[1])});
  if(p.t==='Ni'){const c=[];for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=2;k<=3;k++){const r=p.r+dr*k,x=p.x+dc*k;if(r<0||x<0||r>=ROWS||x>=COLS)break;c.push([r,x])}
    out.push({k:'t',c})}
  return out}
// ---- colores, brillo, marco y dibujos ----
THM.crm={grad:['#ffd6dc','#e0305a'],stroke:'#000',glow:'#ff2a55',ink:'#e8c4cc',plate:['#1c060c','#0c0306'],trim:'#a01838',rune:'rgba(240,60,100,',bar:['#ff4a6a','#7a0c22']};
SWIRL.crm={bg:['#1a0308','#4a0a1c','#10020a'],arm:[255,70,110],arm2:[255,170,190],deep:[100,10,40],line:'#d83a60',dark:'#2a0410'};
TEAM.crm=['#a01838','#2a0410','#ff4a70'];GLOWC.crm='#ff2a55';
function crmFrame(F,real){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  if(!real){g.globalCompositeOperation='color';g.fillStyle='#b01840';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0)}
  FRAME.crm=cv;NORM.crm=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='crm'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{const fc=new Image();fc.onload=()=>{FRAME.crmF=1;crmFrame(cutWhite(fc),1)};fc.src='frame_crm.webp'}
if(FRAME.red&&!FRAME.crmF)crmFrame(FRAME.red);
for(const t of ORDER_C){const img=new Image();img.onload=()=>{IMGART[t+'_crm']=img;
  for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='crm'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/crm_'+t+'.webp'}

/* v728: texto de la pasiva del humo en todas las cartas de la facción (al acabar de cargar, para incluir las de otros archivos) */
document.addEventListener('DOMContentLoaded',()=>{try{const P='<div class="ab"><span class="ak">Pasiva de la facción</span><b>Hijos del humo</b><span class="ad">Puede atacar desde un área de humo y atacar a enemigos que estén dentro. Si lo hace, +1 de daño.</span></div>';
  const done=new Set(['shin']);for(const t in T)if(T[t].crm&&!T[t].fixed){const k=T[t].ab;if(!k||done.has(k)||typeof ABDESC[k]!=='string')continue;done.add(k);ABDESC[k]+=P}}catch(e){console.warn(e)}});
/* ---- v737 (lo pidió David): IA de Sombra Carmesí con el humo de v728–v732. window.CF2_OFF='red'|'blue'|'both' lo apaga en ese bando ----
   (1) Busca el humo: dentro, las cartas que no son de Carmesí no la pueden atacar, y ella pega +1 desde dentro (aiPos).
   (2) Renji: su cura también deja humo bajo el aliado: vale más curar al que está en peligro (aiPlans).
   (3) Ronin: elige entre Crítico y Sigilo por lo que vale de media con los 6 dados (antes casi siempre Crítico).
   Simulado (normal, 160 partidas contra todas): Carmesí 51 → 66 victorias (32 % → 41 %). Lo mismo para Furia no la mejoraba y no se puso. */
const CF2=c=>{const o=window.CF2_OFF;return!(o&&(o==='both'||o===c))};
/* el mismo «peligro» que resta aiPos (rivales a 2 o menos); flt = qué rivales cuentan */
const cf2Dg=(K,p,r,x,flt)=>{let s=0;for(const e of K.foes){if(e.rv&&T[e.t].fixed||!flt(e))continue;const dd=Math.abs(e.r-r)+Math.abs(e.x-x);if(dd>2)continue;
  const dg=K.asc?.3:K.agg>1.5?.65:1;if(e.rv){const hit=ATK(e.t)+2;if(hit>=HP(p))s+=(dd===1?1:.5)*(VAL(p.t)+4)*(K.asc?.3:1);else s+=(dd===1?.5:.2)*hit*dg}else if(e.mv&&dd===1)s+=VAL(p.t)*.15*dg}return s};
const cf2Smk=(r,x)=>{const pl=S&&S.pools&&S.pools[r+','+x];return!!pl&&pl.k==='smoke'};
{const ap0=aiPos;aiPos=function(K,p,r,x){let s=ap0.apply(this,arguments);try{if(!p||!K||!CF2(p.c)||T[p.t].fixed||EXT.includes(p.t)||!CRMF(p)||!cf2Smk(r,x))return s;
  s+=cf2Dg(K,p,r,x,e=>!CRMF(e));const rg=rngOf(p.t)||1;if(K.foes.some(e=>e.rv&&!T[e.t].fixed&&e.t!=='F'&&Math.abs(e.r-r)+Math.abs(e.x-x)<=rg))s+=.6}catch(e){}return s}}
{const p0=aiPlans;aiPlans=function(S0,K){const L=p0.apply(this,arguments);try{if(!CF2(AIC()))return L;const b=K.b,AP=apOf(S0);
  for(const p of K.mine){if(p.t!=='Re'||AP<1||actedOf(S0,p.id).h1||!spOk(S0,p,'reCura'))continue;
    for(const h of spTargets(p,b)){if(h.sp!=='reCura')continue;const q=K.m[h.r+','+h.x];if(!q||q.c!==p.c||inSmoke(q))continue;
      const ex=cf2Dg(K,q,q.r,q.x,e=>!CRMF(e))*.6;if(ex<=0)continue;
      const o=L.find(z=>z.sp==='reCura'&&z.id===p.id&&z.r===h.r&&z.x===h.x);if(o)o.s+=ex;
      else{const miss=T[q.t].hp-HP(q),v=ex+Math.min(4,miss)/T[q.t].hp*VAL(q.t)*.5;if(v>.4)L.push({s:v,sp:'reCura',id:p.id,r:h.r,x:h.x})}}}}catch(e){console.warn(e)}return L}}
{const cf2V=(p,d,ab,die,far)=>{const B=resolve(p,d,ab,die,far),dealt=HP(d)-B.dHp1,taken=HP(p)-B.aHp1;return(B.dHp1<=0?VAL(d.t)+6:dealt/T[d.t].hp*VAL(d.t)*.8)-(B.aHp1<=0?VAL(p.t)+5:taken/T[p.t].hp*VAL(p.t)*.7)};
 const cf2EV=(p,d,ab,far)=>{let s=0;for(let k=1;k<=6;k++)s+=cf2V(p,d,ab,k,far);return s/6};
 const a0=aiAbility0;aiAbility0=function(p,d){const ab=a0.apply(this,arguments);try{if(!p||!d||!CF2(p.c)||p.t!=='Ro'||!d.rv||T[d.t].fixed||d.t==='F'||d.t==='Bo')return ab;
  const ap=apOf(S),ac=actedOf(S,p.id),h2=ap>=2&&!S.h2||CF(p)&&!ac.h2,c=[];if(!ac.h1)c.push(['ejecucion',cf2EV(p,d,'ejecucion',false)]);
  if(h2)c.push(['sigilo',cf2EV(p,d,'sigilo',false)-.6]);   /* Sigilo cuesta 2 puntos */
  if(!c.length)return ab;c.sort((a,b)=>b[1]-a[1]);return c[0][0]}catch(e){}return ab}}

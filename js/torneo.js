// ===================== TORNEO VS IA (30-nov-2026) =====================
// Botón «Torneo vs IA» del menú de inicio (donde estaba el Duelo de cartas) → torOpen().
// Eliges tu facción y la dificultad; la IA coge 7 facciones al azar entre las demás. Eliminatoria de 8: cuartos, semifinal y final.
// Tus combates los juegas tú contra la IA; los demás se juegan solos IA contra IA (simFac, sin pantalla, menos de 1 s cada uno).
// Combates: modo Normal en el tablero del Boss (lgc:board='boss'; si la página tiene otro tablero, se cambia y se recarga).
// Temporizador: 20 min de partida y 35 s por turno (si se acaba tu turno, se pasa solo). Si se acaban los 20 min sin ganador,
// gana quien haya destruido más cartas; si empatan, más daño causado; si empatan, más curación; si todo empata, a suertes.
// v639: salir de un combate a medias NO es derrota: se guarda (localStorage 'lgc:torsnap' = {k, s: S en JSON}) y se continúa con «Continuar tu combate». Ganar el torneo da TOR_PREMIO de oro (ALBUM.addCoins), una sola vez.
// Guardado en localStorage 'lgc:torneo' = {v,id,me,dif,slots:[8 facciones],w:[[4],[2],[1]] ganadores,r:ronda,playing,paid,msg}
const TOR_KEY='lgc:torneo',TOR_PREMIO=1000,TOR_MIN=20,TOR_TURNO=35;
const TOR_RONDAS=['Cuartos de final','Semifinal','Final'];
let TORB=null,TORSIM=null,TORLIVE=null;
function torLoad(){try{const t=JSON.parse(localStorage.getItem(TOR_KEY));return t&&t.v===1?t:null}catch(e){return null}}
function torSave(t){try{if(t)localStorage.setItem(TOR_KEY,JSON.stringify(t));else localStorage.removeItem(TOR_KEY)}catch(e){}}
const torN=k=>(FACS.find(z=>z[0]===k)||[])[1]||k;
const torImg=k=>{try{if(PORTADA[k]&&PORTADA[k].ok)return'ui/portada_'+k+'.webp';return bigImg(facT('M',k),k)}catch(e){return''}};
/* parejas de la ronda r: en cuartos salen de slots; después, de los ganadores de la ronda anterior */
function torPairs(t,r){const src=r===0?t.slots:t.w[r-1],out=[];for(let i=0;i<src.length;i+=2)out.push([src[i]||null,src[i+1]||null]);return out}
/* tu combate pendiente en la ronda actual: {i, foe} */
function torMyMatch(t){if(!t||t.r>2)return null;const P=torPairs(t,t.r);for(let i=0;i<P.length;i++){const[a,b]=P[i];if(t.w[t.r][i])continue;if(a===t.me)return{i,foe:b};if(b===t.me)return{i,foe:a}}return null}
/* sigues vivo si no has perdido ningún combate */
function torAlive(t){for(let r=0;r<3;r++){const P=torPairs(t,r);for(let i=0;i<P.length;i++)if(P[i].includes(t.me)&&t.w[r][i]&&t.w[r][i]!==t.me)return false}return true}
/* pasa de ronda cuando están todos los ganadores; al acabar la final, premio si ganas */
function torAdvance(t){while(t.r<3&&t.w[t.r].every(x=>x))t.r++;
  if(t.r===3&&t.w[2][0]===t.me&&!t.paid){t.paid=1;try{ALBUM.addCoins(TOR_PREMIO)}catch(e){console.warn(e)}}}

/* ---------- tablero del Boss: si la página tiene otro, se cambia y se recarga ---------- */
function torBoard(pend){if(BOSSM)return true;
  try{if(localStorage.getItem('lgc:torprev')==null)localStorage.setItem('lgc:torprev',localStorage.getItem('lgc:board')||'fast');localStorage.setItem('lgc:board','boss');sessionStorage.setItem('lgc:pend',pend)}catch(e){}
  try{if(typeof ACC!=='undefined'&&ACC){clearTimeout(prefT);accPatch({prefs:prefsGet()})}}catch(e){}
  try{toast('Preparando el tablero del torneo…')}catch(e){}setTimeout(()=>location.reload(),700);return false}
/* al cerrar el torneo, vuelve el tablero que tenías (se nota la próxima vez que cargue la página) */
function torRestoreBoard(){try{const p=localStorage.getItem('lgc:torprev');if(p!=null){localStorage.setItem('lgc:board',p);localStorage.removeItem('lgc:torprev')}}catch(e){}}
{const sk0=startKind;startKind=function(k){if(k==='torneo')return torOpen();if(k==='torplay'){torOpen();return torPlay()}return sk0(k)}}

/* ---------- pantallas ---------- */
function torOpen(){if(!torBoard('torneo'))return;const t=torLoad();
  torShow()}
function torClose(){document.querySelectorAll('.torov').forEach(o=>o.remove());clearTimeout(TORSIM);TORSIM=null;TORLIVE=null}
function torOv(){torCss();let ov=document.querySelector('.torov');if(!ov){ov=document.createElement('div');ov.className='torov screen pe';ov.style.cssText='position:fixed;inset:0;z-index:55;background:#000d';document.body.appendChild(ov)}return ov}
function torShow(){const t=torLoad();if(!t)return torSetup();const ov=torOv();
  const my=torMyMatch(t),alive=torAlive(t),done=t.r>2,champ=done?t.w[2][0]:null;
  const pend=!done&&torPairs(t,t.r).some((p,i)=>!t.w[t.r][i]&&!p.includes(t.me));
  const box=(k,w)=>{if(!k)return`<div class="tm empty"><i>?</i><span>Por decidir</span></div>`;const cls=(w?w===k?' win':' lose':'')+(k===t.me?' me':'');
    return`<div class="tm${cls}"><img src="${torImg(k)}" alt=""><span>${torN(k)}</span>${k===t.me?'<b>TÚ</b>':''}</div>`};
  const col=r=>`<div class="tcol"><div class="tr">${TOR_RONDAS[r]}</div>${torPairs(t,r).map((p,i)=>{const live=TORLIVE&&TORLIVE[0]===r&&TORLIVE[1]===i;
    return`<div class="tmatch${live?' live':''}${!done&&r===t.r&&p.includes(t.me)&&!t.w[r][i]?' mine':''}">${box(p[0],t.w[r][i])}<div class="tvs">${live?'⚔ combatiendo…':'VS'}</div>${box(p[1],t.w[r][i])}</div>`}).join('')}</div>`;
  let msg='';
  if(done)msg=champ===t.me?`🏆 <b>¡Eres el campeón del torneo!</b> Has ganado <b>${TOR_PREMIO.toLocaleString('es-ES')} 🪙</b> de oro.`:`🏆 Campeón: <b>${torN(champ)}</b>.${alive?'':' Esta vez no ha podido ser.'}`;
  else if(my)msg=`${TOR_RONDAS[t.r]} · Tu rival: <b>${torN(my.foe)}</b>${pend?'<br><small style="opacity:.75">Los demás combates de la ronda se jugarán cuando termines el tuyo.</small>':''}`;
  else if(!alive)msg=`Has quedado eliminado. ${pend?'Los demás combates siguen…':''}`;
  else msg='Esperando a los demás combates…';
  ov.innerHTML=`<div class="menu-card glass torc"><div class="tag">Torneo vs IA · ${torN(t.me)} · IA ${torDifN(t.dif)}</div><h2>🏆 Torneo</h2>
    ${t.msg?`<div class="tmsg">${t.msg}</div>`:''}${t.sim?`<div class="tmsg" style="color:#c9b88a;font-weight:500">${t.sim}</div>`:''}
    <div class="tbr">${col(0)}${col(1)}${col(2)}<div class="tcol"><div class="tr">Campeón</div><div class="tmatch champ">${champ?box(champ,champ):box(null)}</div></div></div>
    <div class="tinfo">${msg}</div>
    <div class="tnote">Modo Normal en el tablero del Boss · ⏱ ${TOR_MIN} min por partida y ${TOR_TURNO} s por turno. Si se acaba el tiempo gana quien destruyó más cartas; si empatan, más daño causado; si empatan, más curación. Puedes salir de un combate a medias y continuarlo en otro momento.</div>
    <div class="gbtn">${done||!alive?'<button id="torNew">Nuevo torneo</button>':'<button id="torQuit">Abandonar torneo</button>'}<button id="torX">Menú</button>${my?`<button class="btn-gold" id="torGo">⚔ ${torSnap(t)?'Continuar tu combate':'Jugar tu combate'}</button>`:''}</div></div>`;
  ov.querySelector('#torX').onclick=()=>{torClose();if(done||!alive)torRestoreBoard()};
  const nw=ov.querySelector('#torNew');if(nw)nw.onclick=()=>{if(!done&&pend)return;torSave(null);torSetup()};if(nw&&!done&&pend)nw.disabled=true;
  /* abandonar: hay que pulsar 2 veces (en la página publicada confirm() no sale) */
  const q=ov.querySelector('#torQuit');if(q){let arm=0,tm=null;q.onclick=()=>{if(!arm){arm=1;q.textContent='¿Seguro? Pulsa otra vez para abandonar';q.style.borderColor='#ff6a5a';q.style.color='#ffb0a8';
      tm=setTimeout(()=>{arm=0;q.textContent='Abandonar torneo';q.style.borderColor='';q.style.color=''},4000);return}
    clearTimeout(tm);clearTimeout(TORSIM);TORSIM=null;TORLIVE=null;torSave(null);torSnapDel();torClose();torRestoreBoard();try{toast('Has abandonado el torneo.')}catch(e){}}}
  const go=ov.querySelector('#torGo');if(go){go.disabled=!!TORSIM;go.onclick=()=>torPlay()}
  /* los demás combates de la ronda solo se juegan cuando ya has jugado el tuyo (o si estás eliminado) */
  if(pend&&!my&&!TORSIM&&!mode)TORSIM=setTimeout(torSimStep,900)}
const TOR_DIF=[['muyfacil','Muy fácil'],['estupida','Fácil'],['normal','Normal'],['dificil','Difícil'],['imposible','Imposible']];
const torDifN=k=>(TOR_DIF.find(z=>z[0]===k)||[,k])[1];
function torSetup(){const ov=torOv();const L=FACOK();let me=L.includes((AIOPT&&AIOPT.torFac)||'')?AIOPT.torFac:L[0],dif=(TOR_DIF.find(z=>z[0]===(AIOPT&&AIOPT.diff))||['normal'])[0];
  const draw=()=>{ov.innerHTML=`<div class="menu-card glass torc"><div class="tag">Torneo vs IA</div><h2>🏆 Elige tu facción</h2>
    <div class="tnote" style="margin-top:0">Tú y 7 facciones elegidas al azar por la IA. Eliminatoria: quien gana pasa de ronda y quien pierde queda fuera. Si ganas el torneo te llevas <b>${TOR_PREMIO.toLocaleString('es-ES')} 🪙</b> de oro.</div>
    <div class="tfacs">${L.map(k=>`<button class="tfac${k===me?' on':''}" data-tf="${k}" style="--fc:${(typeof GLOWC!=='undefined'&&GLOWC[k])||'#d8b45a'}"><img src="${torImg(k)}" alt=""><span>${torN(k)}</span></button>`).join('')}</div>
    <div class="glab">Dificultad de la IA en tus combates</div><div class="bsel2" style="grid-template-columns:repeat(${TOR_DIF.length},1fr)">${TOR_DIF.map(([k,n])=>`<button data-tdf="${k}" class="${dif===k?'on':''}">${n}</button>`).join('')}</div>
    <div class="gbtn"><button id="torX">Cancelar</button><button class="btn-gold" id="torY">¡Empezar torneo!</button></div></div>`;
    ov.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>{me=b.dataset.tf;draw()});
    ov.querySelectorAll('[data-tdf]').forEach(b=>b.onclick=()=>{dif=b.dataset.tdf;draw()});
    ov.querySelector('#torX').onclick=()=>{torClose();torRestoreBoard()};
    ov.querySelector('#torY').onclick=()=>{try{AIOPT={...AIOPT,torFac:me};localStorage.setItem('lgc:aiopt',JSON.stringify(AIOPT))}catch(e){}
      const rivals=shuffle(L.filter(k=>k!==me)).slice(0,7);
      torSnapDel();torSave({v:1,id:Math.random().toString(36).slice(2,8),me,dif,slots:shuffle([me,...rivals]),w:[[null,null,null,null],[null,null],[null]],r:0,playing:0,paid:0,msg:''});torShow()}};
  draw()}

/* ---------- combates IA contra IA (uno a uno, con un poco de pausa para verlos) ---------- */
function torSimStep(){TORSIM=null;const t=torLoad();if(!t||t.r>2||mode||!document.querySelector('.torov'))return;
  if(torMyMatch(t))return torShow();
  const P=torPairs(t,t.r),i=P.findIndex((p,j)=>!t.w[t.r][j]&&!p.includes(t.me)&&p[0]&&p[1]);if(i<0)return torShow();
  TORLIVE=[t.r,i];const r0=t.r,[a0,b0]=P[i];
  TORSIM=setTimeout(()=>{TORSIM=null;const t2=torLoad();if(!t2||mode){TORLIVE=null;return}
    /* solo se simula si sigue siendo el mismo combate, sin decidir y sin el jugador (antes un aviso repetido llegaba a simular su final) */
    const[a,b]=torPairs(t2,r0)[i]||[];if(t2.id!==t.id||t2.r!==r0||t2.w[r0][i]||a!==a0||b!==b0||a===t2.me||b===t2.me){TORLIVE=null;return torShow()}
    let w=null;try{const sw=Math.random()<.5,fR=sw?a:b,fB=sw?b:a,cfg=()=>aiResolve({diff:'normal',style:'random'});
      mode=null;S=null;const r=simFac(fR,fB,cfg(),cfg(),1500);w=r.w==='red'?fR:r.w==='blue'?fB:null}catch(e){console.warn(e)}
    mode=null;S=null;if(!w)w=Math.random()<.5?a:b;
    t2.w[t2.r][i]=w;t2.sim=`${torN(w)} gana a ${torN(w===a?b:a)}.`;torAdvance(t2);torSave(t2);TORLIVE=null;torShow()},1300);
  torShow()}   /* se pinta DESPUÉS de poner TORSIM: si no, torShow programaba otra simulación repetida */

/* ---------- tu combate ---------- */
/* combate guardado al salir a medias (solo vale si es el de esta ronda) */
function torSnap(t){try{const z=JSON.parse(localStorage.getItem('lgc:torsnap')||'null');if(z&&t&&z.k===t.id+'_'+t.r&&z.s&&z.s.phase!=='over')return z}catch(e){}return null}
function torSnapDel(){try{localStorage.removeItem('lgc:torsnap')}catch(e){}}
function torPlay(){const t=torLoad(),m=torMyMatch(t);if(!m||!m.foe)return;if(!torBoard('torplay'))return;
  torClose();try{stopEndMusic()}catch(e){}
  const sd=facSides(t.me,m.foe),snap=torSnap(t);AISIDE=other(sd.my);STORY=false;RIVAL=null;mode='ai';
  if(snap){S=snap.s;animating=false}else{S=fresh();delete S.clock;delete S.rule;delete S.tclkOn;
  if(sd.fac)S.fac=sd.fac;S.ai=aiResolve({diff:t.dif,style:'random'});S.torn=t.id+'_'+t.r;S.torEl=0}
  AISAY={n:-1,t:0};GST={tn:-1,adv:0,n:0};draft={};sel=null;pick=null;prevPos={};if(R3)R3.side=null;
  t.playing=S.torn;t.msg='';torSave(t);
  TORB={k:S.torn,end:0,last:Date.now(),tt:0,turn:null};document.body.classList.add('torfight');render();
  if(snap&&S.phase==='play'&&S.turn===AIC())setTimeout(aiMove,1200);/* se salió en el turno de la IA: que siga jugando */
  setTimeout(()=>{try{toast(snap?`🏆 Continúas tu combate contra ${torN(m.foe)}.`:`🏆 ${TOR_RONDAS[t.r]} contra ${torN(m.foe)} · ⏱ ${TOR_MIN} min de partida y ${TOR_TURNO} s por turno.`)}catch(e){}},600)}
/* ganador al acabarse los 20 minutos: cartas destruidas → daño causado → curación → a suertes */
function torTimeWinner(S0){const D=S0.dmg||{},H=S0.heal||{},sc=c=>[kills(S0,c),D[c]||0,H[c]||0],a=sc('red'),b=sc('blue');
  for(let i=0;i<3;i++){if(a[i]>b[i])return{w:'red',i};if(b[i]>a[i])return{w:'blue',i}}return{w:Math.random()<.5?'red':'blue',i:3}}
const torFN=c=>torN((S&&S.fac&&S.fac[c])||c);
function torTick(){const t=torLoad();
  /* la página se recargó a mitad de un combate del torneo y el juego lo recuperó: se sigue contando */
  if(!TORB&&t&&t.playing&&mode==='ai'&&S&&S.torn===t.playing){TORB={k:S.torn,end:0,last:Date.now(),tt:0,turn:null};document.body.classList.add('torfight')}
  if(!TORB){torClk(null);return}
  if(!S||mode!=='ai'||S.torn!==TORB.k){/* se ha salido del combate */const B=TORB;TORB=null;clearTimeout(B.tm);document.body.classList.remove('torfight');torClk(null);
    if(t&&t.playing===B.k){if(B.end)torResult(t,B.won);else{t.msg='Combate guardado: pulsa «Continuar tu combate» cuando quieras seguir.';torSave(t)}}return}
  if(S.phase!=='over'&&now0()-(TORB.sv||0)>800){TORB.sv=now0();try{const j=JSON.stringify(S);if(j!==TORB.js){TORB.js=j;localStorage.setItem('lgc:torsnap','{"k":'+JSON.stringify(TORB.k)+',"s":'+j+'}')}}catch(e){}}
  const now=Date.now(),dt=Math.min(1000,now-TORB.last);TORB.last=now;
  if(S.phase==='play'&&!TORB.end){const busy=animating||(typeof coinBusy!=='undefined'&&coinBusy);
    if(!busy||S.torEl>0)S.torEl=(S.torEl||0)+dt;
    const tk=S.turn+':'+(S.tn||0);if(TORB.turn!==tk){TORB.turn=tk;TORB.tt=0;TORB.pass=0}
    if(!busy)TORB.tt+=dt;
    if(S.torEl>=TOR_MIN*60000&&!busy&&!TORB.over){TORB.over=1;const r=torTimeWinner(S),why=['más cartas destruidas','más daño causado','más curación','sorteo (empate en todo)'][r.i];
      save({phase:'over',winner:r.w,extra:null,why:`⏱ Se acabaron los ${TOR_MIN} minutos. Gana ${torFN(r.w)} por ${why}.`})}
    else if(TORB.tt>=TOR_TURNO*1000&&!busy&&!TORB.pass&&S.turn===HUC()){TORB.pass=1;sel=null;pend=null;try{toast('⏱ Se acabó tu tiempo: pasa el turno.')}catch(e){}save(passTurn(S))}}
  torClk(S.phase==='play'?{all:TOR_MIN*60000-(S.torEl||0),turn:TOR_TURNO*1000-TORB.tt,mine:S.turn===HUC()}:null);
  if(S.phase==='over'&&!animating&&!TORB.end){TORB.end=1;TORB.won=S.winner===HUC();TORB.tm=setTimeout(torAfter,4500)}}
setInterval(()=>{try{torTick()}catch(e){console.warn(e)}},250);
/* v708 (lo pidió David): el Temporizador de «Reglas de la partida» es este mismo reloj; v711: también online y 35 s por turno.
   20 min de partida y 35 s por turno (el turno se pasa solo), sin contar mientras hay animación. Al acabarse gana más bajas → más daño → más curación → a suertes.
   La partida lleva S.tclkOn, S.tclkEl (ms jugados) y S.tclkId (para saber que es otra partida). TCK = estado del reloj en esta pantalla.
   Online: cada pantalla cuenta por su cuenta (TCK.el) y se queda con el mayor de los dos (cada jugada lo guarda, prepPatch en escenario.js).
   Pasa el turno / acaba la partida la pantalla del que tiene el turno; si esa pantalla no responde, la otra lo hace 25 s después. */
let TCK=null;
function tclkTick(){if(TORB)return;
  const onl=mode==='online',on=S&&S.tclkOn&&(mode==='ai'||mode==='local'||onl)&&!AISIM&&!(typeof ADV!=='undefined'&&ADV)&&!STORY&&!RIVAL&&!(typeof ASCB!=='undefined'&&ASCB)&&!S.jefB;
  if(!on){if(TCK){TCK=null;torClk(null)}return}
  if(!TCK||TCK.id!==S.tclkId)TCK={id:S.tclkId,last:Date.now(),tt:0,turn:null,el:S.tclkEl||0};
  const now=Date.now(),dt=Math.min(1000,now-TCK.last);TCK.last=now;
  if(S.phase==='play'){const busy=animating||(typeof coinBusy!=='undefined'&&coinBusy);
    TCK.el=Math.max(TCK.el||0,S.tclkEl||0);if(!busy||TCK.el>0)TCK.el+=dt;if(!onl)S.tclkEl=TCK.el;
    const tk=S.turn+':'+(S.tn||0);if(TCK.turn!==tk){TCK.turn=tk;TCK.tt=0;TCK.pass=0}
    if(!busy)TCK.tt+=dt;const mine=onl?me===S.turn:(mode==='local'||S.turn===HUC()),late=onl&&!mine?25000:0,human=mine||onl;
    if(TCK.el>=TOR_MIN*60000+late&&!busy&&!TCK.over){TCK.over=1;const r=torTimeWinner(S),why=['más cartas destruidas','más daño causado','más curación','sorteo (empate en todo)'][r.i];
      const nm=c=>mode==='local'&&S.pn&&S.pn[c]?S.pn[c]:torFN(c);save({phase:'over',winner:r.w,extra:null,why:`⏱ Se acabaron los ${TOR_MIN} minutos. Gana ${nm(r.w)} por ${why}.`})}
    else if(TCK.tt>=TOR_TURNO*1000+late&&!busy&&!TCK.pass&&human){TCK.pass=1;if(mine){sel=null;pend=null}try{toast(mine?'⏱ Se acabó el tiempo del turno: pasa el turno.':'⏱ El rival se quedó sin tiempo: pasa su turno.')}catch(e){}save(passTurn(S))}}
  const lbl=mode==='local'?'Turno de '+((S.pn&&S.pn[S.turn])||CN[S.turn]):onl?(me===S.turn?'Tu turno':'Turno rival'):null;
  torClk(S.phase==='play'?{all:TOR_MIN*60000-TCK.el,turn:TOR_TURNO*1000-TCK.tt,mine:onl?me===S.turn:S.turn===HUC(),lbl}:null)}
setInterval(()=>{try{tclkTick()}catch(e){console.warn(e)}},250);
/* la IA se lanza al ataque si va perdiendo por tiempo (Torneo y este temporizador), como hacía con el reloj de 10 minutos */
{const ak0=aiKnow;aiKnow=function(S0){const K=ak0.apply(this,arguments);try{if(!K||!S0||!(S0.tclkOn||S0.torn)||RIVAL||STORY)return K;
  const left=TOR_MIN*60000-((S0.tclkOn?S0.tclkEl:S0.torEl)||0),ai=AIC(),hu=other(ai),D=S0.dmg||{},H=S0.heal||{},sc=c=>[kills(S0,c),D[c]||0,H[c]||0],a=sc(ai),b=sc(hu);
  let ahead=false;for(let i=0;i<3;i++){if(a[i]!==b[i]){ahead=a[i]>b[i];break}}if(ahead)return K;
  if(left<=60000){K.agg=3;K.thr=0;K.allIn=1}else if(left<=180000)K.agg=Math.max(K.agg,2.3);else if(left<=360000)K.agg=Math.max(K.agg,1.9)}catch(e){}return K}}
function torAfter(){if(!TORB)return;const B=TORB;TORB=null;document.body.classList.remove('torfight');torClk(null);try{stopEndMusic()}catch(e){}
  mode=null;S=null;draft={};sel=null;pick=null;AISIDE='blue';if(R3)R3.side=null;render();
  const t=torLoad();if(t&&t.playing===B.k)torResult(t,B.won)}
const now0=()=>Date.now();
function torResult(t,won,why){const m=torMyMatch(t);t.playing=0;torSnapDel();
  if(m){t.w[t.r][m.i]=won?t.me:m.foe;t.msg=won?`⚔ ¡Has ganado a ${torN(m.foe)}!`:why==='abandono'?`Saliste del combate contra ${torN(m.foe)}: cuenta como derrota.`:`Has perdido contra ${torN(m.foe)}.`}
  torAdvance(t);torSave(t);torShow()}
/* reloj arriba en el centro: tiempo de partida y del turno */
const TORC=document.createElement('div');TORC.id='torclk';document.body.appendChild(TORC);
function torClk(v){if(!v){if(TORC.classList.contains('on'))TORC.classList.remove('on');return}TORC.classList.add('on');const f=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return(s/60|0)+':'+String(s%60).padStart(2,'0')};
  const h=`<span>⏱ Partida <b>${f(v.all)}</b></span><span class="${v.turn<10000?'low':''}">${v.lbl||(v.mine?'Tu turno':'Turno IA')} <b>${f(v.turn)}</b></span>`;if(TORC.innerHTML!==h)TORC.innerHTML=h}
function torCss(){if(document.getElementById('torCss'))return;const s=document.createElement('style');s.id='torCss';s.textContent=`
.torov{position:fixed;inset:0;z-index:55;background:#000d;display:flex;align-items:center;justify-content:center;overflow:auto}
.torc{width:min(1100px,96vw)!important;max-width:none!important;max-height:94vh;overflow:auto}.torc h2{margin:4px 0 10px}
.tmsg{text-align:center;color:#f3d27e;font-weight:600;margin:0 0 8px}.tinfo{text-align:center;font-size:17px;margin:12px 0 4px}.tnote{text-align:center;opacity:.75;font-size:12.5px;margin:8px auto;max-width:760px}
.tbr{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;align-items:stretch}
.tcol{display:flex;flex-direction:column;justify-content:space-around;gap:10px}.tr{text-align:center;font-family:var(--display);color:#d8b45a;letter-spacing:.08em;font-size:14px}
.tmatch{display:flex;flex-direction:column;gap:3px;padding:6px;border-radius:10px;background:#140f18cc;border:1px solid #4a3a20}
.tmatch.mine{border-color:#4f8cff;box-shadow:0 0 14px #4f8cff66}.tmatch.live{border-color:#f0d27a;box-shadow:0 0 18px #f0d27a88;animation:torp 1s ease-in-out infinite}.tmatch.champ{border-color:#f0d27a;box-shadow:0 0 22px #f0d27a55}
@keyframes torp{50%{box-shadow:0 0 4px #f0d27a44}}
.tvs{text-align:center;font-size:10px;letter-spacing:.12em;color:#c9b88a}
.tm{display:flex;align-items:center;gap:7px;padding:3px 6px;border-radius:7px;background:#0c0a12;font-size:13px;font-weight:600;min-height:34px}
.tm img{width:26px;height:34px;object-fit:cover;border-radius:3px;flex:none}.tm span{flex:1;line-height:1.1}.tm b{font-size:10px;color:#8fb6ff;letter-spacing:.06em}
.tm.me{background:#13203a}.tm.win{outline:1px solid #f0d27a;color:#ffe9a8}.tm.lose{opacity:.38;filter:grayscale(.8);text-decoration:line-through}
.tm.empty{opacity:.45}.tm.empty i{width:26px;text-align:center;font-style:normal}
.tfacs{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;margin:10px 0}
.tfac{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border-radius:10px;border:1px solid #4a3a20;background:#140f18;color:#f3e2b0;cursor:pointer;font:600 12px Inter,sans-serif}
.tfac img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:6px}.tfac.on{border-color:var(--fc);box-shadow:0 0 0 2px var(--fc),0 0 16px var(--fc)}
#torclk{position:fixed;bottom:64px;left:50%;transform:translateX(-50%);z-index:45;display:none;gap:14px;padding:5px 14px;border-radius:10px;background:#0c0a14e0;border:1px solid #b8902e;color:#f3e2b0;font:600 13px Inter,sans-serif;pointer-events:none}
#torclk.on{display:flex}#torclk b{color:#f3d27e;font-variant-numeric:tabular-nums}#torclk .low b{color:#ff6a5a}
body.torfight #again{display:none!important}
@media(max-width:700px){.tbr{grid-template-columns:1fr 1fr}}`;document.head.appendChild(s)}
torCss();
/* ---- v761 (lo pidió David, 6-dic-2026): GRABACIÓN DE PARTIDAS (contra la IA y 2 jugadores en este PC; no online ni simulaciones) ----
   Para que Claude vea cómo juega David y enseñe esas jugadas a la IA. Por cada turno se guarda: el tablero y las áreas al empezar,
   quién juega (persona o IA) y cada jugada (de dónde a dónde, habilidad, dado, combate) con los cambios de vida y posición que causó.
   Va a la base de datos de la página (colección rec: doc rec/<id> = datos de la partida; rec/<id>/t/<nº> = cada turno) y una copia
   en el navegador ('lgc:rec', últimas 5 partidas). Botón «🎥 Mis partidas» en el menú (recOpen): grabar sí/no y descargar. */
const REC={cur:null};
const recOn=()=>{try{return localStorage.getItem('lgc:recoff')!=='1'}catch(e){return true}};
const recJ=o=>JSON.parse(JSON.stringify(o==null?null:o));
const recDiff=(b0,b1)=>{const m1={},ids={};for(const q of b1||[])m1[q.id]=q;const out=[];
  for(const q of b0||[]){ids[q.id]=1;const z=m1[q.id],h0=HP(q),h1=z?HP(z):0;if(!z||h0!==h1||z.r!==q.r||z.x!==q.x)out.push([q.id,q.t,q.c,h0,h1,q.r,q.x,z?z.r:null,z?z.x:null])}
  for(const z of b1||[])if(!ids[z.id])out.push([z.id,z.t,z.c,null,HP(z),null,null,z.r,z.x]);return out};
const recLast=l=>{if(!l)return null;const B=l.battle,o={from:l.from||null,to:l.to||null};
  if(l.sp)o.sp={k:l.sp.k||null,txt:l.sp.txt||null};
  if(B)o.b={ab:B.ab,die:B.die,at:B.at,dt:B.dt,ac:B.ac,dc:B.dc,far:B.far,lbl:B.lbl||null,aHp0:B.aHp0,aHp1:B.aHp1,dHp0:B.dHp0,dHp1:B.dHp1};
  if(l.selfab)o.self=recJ(l.selfab);if(l.txt)o.txt=l.txt;return o};
const recHuman=side=>mode==='local'||mode==='ai'&&typeof AIC==='function'&&side!==AIC();
function recDb(path,obj){try{if(typeof db!=='undefined'&&db&&db.doc){const p=db.doc(path).set(recJ(obj));if(p&&p.catch)p.catch(()=>{})}}catch(e){}}
function recLocal(){try{const g=REC.cur;if(!g)return;let all={games:[]};try{all=JSON.parse(localStorage.getItem('lgc:rec')||'{"games":[]}')}catch(e){}
  all.games=all.games.filter(x=>x.meta&&x.meta.id!==g.meta.id);all.games.push({meta:g.meta,turns:g.turns});
  while(all.games.length>5)all.games.shift();
  for(;;){try{localStorage.setItem('lgc:rec',JSON.stringify(all));break}catch(e){if(all.games.length<=1){break}all.games.shift()}}}catch(e){}}
function recFlush(){const g=REC.cur;if(!g||!g.t)return;const t=g.t;g.t=null;g.turns.push(t);
  recDb('rec/'+g.meta.id+'/t/'+String(t.i).padStart(4,'0'),t);g.meta.turnos=g.turns.length;recDb('rec/'+g.meta.id,g.meta);recLocal()}
function recStart(id){let old=null;try{old=(JSON.parse(localStorage.getItem('lgc:rec')||'{"games":[]}').games||[]).find(x=>x.meta&&x.meta.id===id)}catch(e){}
  if(old){REC.cur={meta:old.meta,turns:old.turns||[],t:null};return}
  const brd=(()=>{try{return localStorage.getItem('lgc:board')||'normal'}catch(e){return'normal'}})();
  REC.cur={turns:[],t:null,meta:{id,v:1,fecha:new Date().toISOString(),user:(typeof ACC!=='undefined'&&ACC&&ACC.u)||null,mode,fac:recJ(S.fac),ia:mode==='ai'?recJ(S.ai):null,
    iaLado:mode==='ai'&&typeof AIC==='function'?AIC():null,tablero:brd,torneo:!!S.torn,ascenso:!!(typeof ASCB!=='undefined'&&ASCB),aventura:!!(typeof ADV!=='undefined'&&ADV),turnos:0,fin:null}};
  recDb('rec/'+id,REC.cur.meta)}
{const sv0=save;save=async function(patch){
  let pre=null;try{if(!AISIM&&recOn()&&(mode==='ai'||mode==='local')&&S&&patch)pre={turn:S.turn,phase:S.phase,board:S.board,last:S.last}}catch(e){}
  const r=sv0.apply(this,arguments);
  try{if(pre&&S&&S.phase!=='setup'){
    if(!S.recId){if(S.phase!=='play')return r;S.recId=Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
    if(!REC.cur||REC.cur.meta.id!==S.recId)recStart(S.recId);const g=REC.cur;
    if(S.last&&S.last!==pre.last&&pre.phase==='play'){if(!g.t)g.t={i:g.turns.length,lado:pre.turn,persona:recHuman(pre.turn),tn:S.tn||0,ap:null,tablero:recJ(pre.board),areas:recJ(S.pools||{}),jugadas:[]};
      g.t.jugadas.push({lado:pre.turn,j:recLast(S.last),cambios:recDiff(pre.board,S.board),ap:S.ap==null?null:S.ap})}
    if(S.phase==='over'){recFlush();g.meta.fin={ganador:S.winner||null,por:S.why||null,tn:S.tn||0};recDb('rec/'+g.meta.id,g.meta);recLocal();REC.cur=null}
    else if(S.phase==='play'&&(S.turn!==pre.turn||!g.t)){recFlush();g.t={i:g.turns.length,lado:S.turn,persona:recHuman(S.turn),tn:S.tn||0,ap:S.ap==null?null:S.ap,tablero:recJ(S.board),areas:recJ(S.pools||{}),jugadas:[]}}}}
  catch(e){console.warn('grabación',e)}
  return r}}
function recOpen(){let all={games:[]};try{all=JSON.parse(localStorage.getItem('lgc:rec')||'{"games":[]}')}catch(e){}
  const FN=f=>{try{return(FACS.find(x=>x[0]===f)||[0,f])[1]}catch(e){return f}};
  const rows=all.games.slice().reverse().map(g=>{const m=g.meta||{},f=m.fac||{},d=m.fecha?new Date(m.fecha):null;
    const res=m.fin?(m.fin.ganador?('Gana '+(m.iaLado?(m.fin.ganador===m.iaLado?'la IA':'tú'):FN(f[m.fin.ganador]))):'Sin ganador'):'Sin acabar';
    return`<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid #ffffff22"><span>${d?d.toLocaleString():'—'} · ${FN(f.blue)} contra ${FN(f.red)}</span><span>${(g.turns||[]).length} turnos · ${res}</span></div>`}).join('')||'<div class="note">Todavía no hay partidas grabadas.</div>';
  const ov=document.createElement('div');ov.id='recov';ov.style.cssText='position:fixed;inset:0;z-index:9999;background:#000a;display:flex;align-items:center;justify-content:center';
  ov.innerHTML=`<div class="menu-card glass" style="max-width:640px;width:92%;max-height:84vh;overflow:auto;padding:22px">
    <h2 style="margin:0 0 6px">🎥 Mis partidas</h2>
    <div class="note" style="margin-bottom:10px">Se graban tus partidas contra la IA y las de 2 jugadores en este PC (no las online), para enseñar tus jugadas a la IA. Se guardan en la página y en este navegador (las 5 últimas).</div>
    <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="recck" ${recOn()?'checked':''}> Grabar mis partidas</label>
    <div style="margin:10px 0">${rows}</div>
    <div class="row" style="justify-content:center;gap:8px"><button id="recdl">Descargar</button><button id="recx">Cerrar</button></div></div>`;
  document.body.appendChild(ov);
  ov.querySelector('#recck').onchange=e=>{try{localStorage.setItem('lgc:recoff',e.target.checked?'0':'1')}catch(er){}};
  ov.querySelector('#recx').onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove()};
  ov.querySelector('#recdl').onclick=()=>{try{const bl=new Blob([JSON.stringify(all)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='partidas_conquista_'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove()}catch(e){toast('No se pudo descargar')}}}

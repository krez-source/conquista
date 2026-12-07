// ---------- cofres del centro (donde estaban la cripta y el portal) ----------
// cofre L: filas 6-7, columnas 3-4 · cofre R: filas 6-7, columnas 7-8. Solo los abre el Incursor/Exorcista pegado a una de sus casillas.
const CHEST=FAST?{L:[[5,3],[5,4],[6,3],[6,4]],R:[[5,7],[5,8],[6,7],[6,8]]}:{L:[[6,3],[6,4],[7,3],[7,4]],R:[[6,7],[6,8],[7,7],[7,8]]},CHEST_OPEN_TURNS=8,CHEST_HEAL=6;
const chestAt=(r,c)=>Object.keys(CHEST).find(k=>CHEST[k].some(([a,b])=>a===r&&b===c))||null;
const chestOpen=(S,k)=>{const o=S.chests&&S.chests[k];return o!=null&&(S.tn||0)-o<CHEST_OPEN_TURNS};
function chestTargets(p,b){if(p.t!=='D'||!S||FIELD)return[];const out=[];
  for(const k in CHEST){if(chestOpen(S,k))continue;const near=CHEST[k].some(([r,c])=>Math.abs(r-p.r)+Math.abs(c-p.x)===1);if(near)CHEST[k].forEach(([r,c])=>out.push({r,x:c,chest:k}))}
  return out}
function applyChest(S,id,k,roll){
  const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id);roll=roll==null?Math.random():roll;
  const res=roll<.4?'mana':roll<.7?'heal':'bite';const ch={k,res,c:p.c};let losers=[];
  if(res==='bite'){const h0=HP(p);p.hp=Math.max(0,h0-5);ch.who=p.id;ch.t=p.t;ch.v=h0-p.hp;if(p.hp<=0)losers.push(p)}
  if(res==='heal'){const hurt=b.filter(q=>q.c===p.c&&!T[q.t].fixed&&HP(q)<T[q.t].hp);
    if(hurt.length){const mx=Math.max(...hurt.map(q=>T[q.t].hp-HP(q))),top=hurt.filter(q=>T[q.t].hp-HP(q)===mx),q=top[Math.random()*top.length|0];
      const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+CHEST_HEAL);ch.who=q.id;ch.t=q.t;ch.v=q.hp-h0;ch.at=[q.r,q.x]}else ch.v=0}
  const nb=b.filter(q=>!losers.includes(q));
  const last={from:[p.r,p.x],to:[p.r,p.x],battle:null,chest:ch};
  // mordisco: combate de atrezzo, el cofre (5 de ataque, 0 de vida) ataca al Incursor y se destruye
  if(res==='bite'){const mc=p.c==='red'?'blue':'red';last.battle={far:false,ac:mc,at:'Mi',dc:p.c,dt:p.t,arv:true,drv:true,ab:null,die:0,bonus:0,aHp0:0,aHp1:0,dHp0:ch.v+p.hp,dHp1:p.hp,
    ev:[{to:'d',v:5,fx:'claw'}],res:p.hp<=0?'both':'d',lbl:'¡ERA UN COFRE CON DIENTES!',prop:1}}
  const patch=endTurn(S,nb,last,losers,null,!isFinal(S,1));patch.chests={...(S.chests||{}),[k]:S.tn||0};
  if(res==='mana')patch.bonus={...(S.bonus||{}),[p.c]:1};
  return spend(S,patch,id,1,'atk')}
function loses(col,b){
  const mine=b.filter(p=>p.c===col);
  if(!mine.some(p=>p.t==='F'))return'perdió su orbe';
  if(mine.every(p=>['F','B','Gr','Vf','Ci','Rx','Yz','Da','Bb','Tp','Tq','Dq','Ks','Dn'].includes(p.t)))return'solo le quedan runas, explosivos y el orbe';
  if(!mine.some(p=>p.zz||moves(p,b).length||attacks(p,b).length||healTargets(p,b).length))return'no puede mover ninguna carta';
  return null;
}
// combate: ab = habilidad elegida, die = tirada del dado (1-6)
function resolve(a,d,ab,die,far){
  const bon=die?BON(die):0,ev=[];
  const B={far:!!far,ac:a.c,at:a.t,dc:d.c,dt:d.t,arv:!!a.rv,drv:!!d.rv,ab:ab||null,die:die||0,bonus:bon,aHp0:HP(a),dHp0:HP(d),aQd:a.qd||0,dQd:d.qd||0,aKh:a.kh||0,dKh:d.kh||0,aGb:a.gb||0,dGb:d.gb||0,aLk:a.ctl?a.ctl.o:a.c,dLk:d.ctl?d.ctl.o:d.c,ev};
  let aHp=HP(a),dHp=HP(d);if(a.t==='Kt'&&d.mk&&!T[d.t].fixed)B.ktMk=1;   /* v753: Evasión Carmesí de Kaito, pasiva (sin réplica; crmCombat le da q.ec) */
  if(d.t==='B'){if(DSX(a)){dHp=0;ev.push({to:'d',txt:'DESACTIVADA',fx:'disarm'})}else{aHp=0;if(d.sk==='pac'||d.sk==='drg'||d.sk==='alb'||d.sk==='tox'||d.sk==='fur'||d.sk==='crm'||d.sk==='bos'||d.sk==='ena')dHp=0;ev.push({to:'a',txt:'¡BOOM!',fx:'boom'})}}
  else if(d.t==='Fo'&&DSX(a)){dHp=0;ev.push({to:'d',txt:'¡ROTO!',fx:'disarm'})}   /* orbe de fuego de Vorax: el desactivador lo rompe de un golpe */
  else if(EXT.includes(a.t)){const ex=T[a.t].r+(a.fr?1:0);aHp=0;if(EXT.includes(d.t))dHp=0;else dHp-=ex;ev.push({to:'d',v:ex,fx:'boom'})}
  else if(EXT.includes(d.t)){if(DSX(a)){dHp=0;ev.push({to:'d',txt:'DESACTIVADA',fx:'disarm'})}else{const ex=T[d.t].r+(d.fr?1:0);dHp=0;aHp-=ex;ev.push({to:'a',v:ex,fx:'boom'})}}
  else if((ab==='ejecucion'&&(a.t==='Pf'?die===6:die>=5)||ab==='acecho'&&die>=5||ab==='devorar'&&HP(d)<=4)&&d.t!=='F'&&d.t!=='Bo'){dHp=0;ev.push({to:'d',txt:'¡CRÍTICO!',fx:'claw'})}
  else if(a.t==='Dt'&&(d.vn||0)>=5&&d.t!=='F'&&!T[d.t].fixed&&d.t!=='Bo'){dHp=0;B.dtKill=1;ev.push({to:'d',txt:'¡VENENO MORTAL!',fx:far?'arrow':'claw'})}   /* Druida Tóxica (legendarias.js) */
  else if(ab==='duelo'&&!far&&d.t!=='F'&&d.t!=='Bo'&&!isEx(d.t)){
    const ba=Math.max(0,T[a.t].r-(a.qd||0)*2),bd=Math.max(0,T[d.t].r-(d.qd||0)*2)+(d.t==='Kh'?d.kh||0:0);let n=0;
    while(aHp>0&&dHp>0&&n<40&&(ba||bd)){n++;dHp-=ba;ev.push({to:'d',v:ba,fx:'claw'});if(dHp<=0)break;aHp-=bd;ev.push({to:'a',v:bd,fx:'claw'})}
    B.lbl=`DUELO A MUERTE · ${n} GOLPE${n>1?'S':''}`;B.duel=n}
  else{
    let aSh=!!a.sh,dSh=!!d.sh;
    // ataque base y bonus de la habilidad elegida
    let base=Math.max(0,ATK(a.t,far)-(a.qd||0)*2),add=0;
    if(DSX(a)&&(d.t==='F'||d.t==='Bo')){base=15;B.lbl=d.t==='F'?'ASALTO AL ORBE':'ASALTO AL BOSS'}   /* v666: los Incursores también hacen 15 al Boss */
    if(['furia','orden','carga','mandato'].includes(ab)){add=ab==='furia'&&a.t==='Ca'?(die<=2?1:die<=4?2:4):bon;B.bonus=add}
    else if(ab==='embestida'){add=a.t==='Rn'?(die<=4?1:2):die<=2?1:die<=4?2:3;B.bonus=add}
    else if(ab==='desafio'&&a.t==='Ln'){B.lbl='PERFORAR';B.pierce=1}
    else if(ab==='desafio'){add=die<=3?1:2;B.bonus=add;B.lbl=`DESAFÍO +${add}`;B.pierce=base+add}
    else if(ab==='fuego'){add=die;B.bonus=die;B.lbl=`BOLA DE FUEGO +${die}`}
    else if(ab==='furiadragon'){add=die<=2?0:die<=4?2:4;B.bonus=add;B.lbl=add?`FURIA DEL DRAGÓN +${add}`:'FALLÓ SU FURIA DEL DRAGÓN'}
    else if(ab==='fuegodragon'){base=7;B.lbl='FUEGO DEL DRAGÓN'}
    else if(ab==='vigor'){}
    else if(ab==='guardia'){const ok=a.c==='blue'?die%2===0:die%2===1;if(ok)aSh=true;B.lbl=ok?`GUARDIA DEL ${a.c==='blue'?'ALBA':'ABISMO'}`:'GUARDIA FALLIDA'}
    // Pacto de Sangre
    if(ab==='sangria'){add=1;B.bonus=1}
    else if(ab==='mente'){add=(die<=3?1:2)+(d.mk?die:0);B.bonus=add;B.lbl=d.mk?`MENTE +${add} (MARCADO)`:`MENTE +${add}`}
    else if(ab==='garra'||ab==='colmillo'){add=die<=2?0:die<=4?1:2;B.bonus=add}
    else if(ab==='mordida'){add=die<=3?0:1;B.bonus=add}
    else if(ab==='embiste'){add=3;B.bonus=3;B.lbl='CARGA +3'}
    else if(ab==='zarpazo'){add=die<=3?1:2;B.bonus=add}
    else if(ab==='acecho'){add=2;B.bonus=2;B.lbl='POR LA ESPALDA +2'}
    else if(ab==='dominio'){add=die<=3?1:2;B.bonus=add}
    // Dragones del Abismo
    else if(ab==='mandatoD'){add=bon+(d.qm>0?1:0);B.bonus=add;B.lbl=`MANDATO DRACÓNICO +${add}`}
    else if(ab==='picado'){add=2;B.bonus=2}
    else if(ab==='punal'||ab==='picotazo'||ab==='cenizaG'){add=1;B.bonus=1}
    else if(ab==='escupe'){add=die<=3?1:0;B.bonus=add}
    else if(ab==='flecha'){add=1;B.bonus=add}
    else if(ab==='ensarte'){add=3;B.bonus=3;B.lbl='ENSARTE +3';B.pierce=base+3}
    else if(ab==='cargaP'){add=bon;B.bonus=bon;B.lbl=`CARGA EN PICADO +${bon}`}
    else if(ab==='devora'){add=Math.min(4,d.qm||0);B.bonus=add;B.lbl=`DEVORAR LLAMAS +${add}`}
    else if(ab==='abismo'){add=die<=2?1:die<=4?2:3;/* v821 (lo pidió David): +1/+2/+3, antes +2/+4/+6 */B.bonus=add;B.lbl=`VUELTA AL ABISMO +${add}`}
    // Orden del Alba
    // Naturaleza Tóxica
    else if(ab==='mcAguijon'){add=0;B.lbl='AGUIJÓN · VENENO +2'}
    else if(ab==='meMirada'){add=die<=3?1:2;B.bonus=add;B.lbl=`MIRADA DE MEDUSA +${add}`}
    else if(ab==='mePetrif'){add=die%2===0?2:1;B.bonus=add;B.lbl=die%2===0?'¡PETRIFICADO! +2':'ESTALLIDO DE VENENO +1'}
    else if(ab==='qtZarpa'){add=0;B.lbl='ZARPAZO DE LA QUIMERA'}
    else if(ab==='pvGarra'||ab==='arPicadura'||ab==='bsMordisco'){add=die<=3?1:2;B.bonus=add}
    else if(ab==='pvCarga'){add=2;B.bonus=2;B.lbl='SALTO VENENOSO +2'}
    else if(ab==='opZarpa'){add=die<=3?2:3;B.bonus=add}
    else if(ab==='bsAliento'||ab==='opRugido'){add=2;B.bonus=2}
    else if(ab==='szLengua'){add=0;B.bonus=0}
    else if(ab==='gmFuria'){add=Math.min(die<=3?1:2,5-(a.gb||0));B.bonus=add;B.lbl=`FURIA DEL MAESTRE +${(a.gb||0)+add}`}
    else if(ab==='elem'){add=die<=3?die:2;B.bonus=add;B.lbl=die<=3?`GOLPE ELEMENTAL +${add}`:'GOLPE ELEMENTAL +2 · ¡CONGELA!'}
    else if(ab==='inq'){add=die<=3?1:2;B.bonus=add;B.lbl=`MARCA DEL INQUISIDOR +${add}`}
    else if(ab==='inqDisp'){add=2;B.bonus=2;B.lbl='DISPARO SAGRADO +2'}
    else if(ab==='mgMarca'){add=die<=2?1:die<=4?2:4;B.bonus=add;B.lbl=`GOLPE MARCADO +${add}`}
    else if(ab==='bpMarca'){add=die<=3?0:1;B.bonus=add;B.lbl=add?'VIROTE MARCADO +1':'VIROTE MARCADO'}
    else if(ab==='bpRemate'){add=1;B.bonus=1;B.lbl='REMATE +1'}
    else if(ab==='aqMarca'){add=1;B.bonus=1;B.lbl='FRASCO MARCADOR +1'}
    else if(ab==='aqMezcla'){const bd=GMB()||[];add=die<=3?bd.filter(z=>z.c===d.c&&z.id!==d.id&&z.mk&&cheb(z,d)<=1).length:1;B.bonus=add;B.lbl=`MEZCLA VOLÁTIL +${add}`}
    else if(ab==='cbCarga'){const bd=GMB()||[];add=bd.filter(z=>z.c!==a.c&&z.id!==d.id&&!T[z.t].fixed&&cheb(z,d)<=1).length;B.bonus=add;B.lbl=`CARGA DEL ALBA +${add}`}
    else if(ab==='vrGolpe'){add=die>=4?1:2;B.bonus=add;B.lbl='GOLPE REDIMIDO +'+add}
    // Furia Guerrera
    else if(ab==='dkGolpe'){add=die<=3?1:2;B.bonus=add;B.lbl=`GOLPE DEL DUELISTA +${add}`}
    else if(ab==='vkHacha'){add=die<=3?0:1;B.bonus=add;B.lbl=add?'HACHA VOLADORA +1':'HACHA VOLADORA'}
    else if(ab==='bzGolpe'||ab==='thGolpe'){add=die<=3?1:2;B.bonus=add;B.lbl='GOLPE +'+add}
    else if(ab==='skGolpe'){add=die<=2?1:die<=4?2:3;B.bonus=add;B.lbl=`GOLPE DE SERKIAK +${add}`}
    else if(ab==='skEscudo'){B.lbl=`ESCUDO: −${die<=3?3:4} AL DAÑO QUE LE DEVUELVAN`}
    else if(ab==='gzGolpe'){add=die>=4?1:0;B.bonus=add;B.lbl=add?'GOLPE +1':'GOLPE SANGRANTE'}
    else if(ab==='asGolpe'){add=die<=3?1:2;B.bonus=add;B.lbl=`GOLPE VENGATIVO +${add}`}
    else if(ab==='fnSalto'){add=1;B.bonus=1;B.lbl='SALTO DEL CARNICERO +1'}
    else if(ab==='vkLluvia'){B.lbl='LLUVIA DE HACHAS'}
    // Sombra Carmesí
    else if(ab==='kuGolpe'){add=2;B.bonus=2;B.lbl='GOLPE DOBLE +2';B.pierce=base+2}
    else if(ab==='jiGolpe'){add=die;B.bonus=die;B.lbl=`ORBE CARMESÍ +${die}`}
    else if(ab==='ktGolpe'){add=die<=3?2:3;B.bonus=add;B.lbl=`GOLPE CARMESÍ +${add}`}   /* v756 (lo pidió David): si no está marcado lo marca (crmCombat); ya no da Evasión (lo marcado lo cubre la pasiva, B.ktMk) */
    else if(ab==='tkGolpe'){add=die<=3?0:1;B.bonus=add;B.lbl=add?'GOLPE MARCADOR +1':'GOLPE MARCADOR'}
    else if(ab==='ymMarca'){B.lbl='FLECHA MARCADORA'}
    else if(ab==='ymFlecha'||ab==='hsMarca'){add=1;B.bonus=1}
    else if(ab==='niGolpe'){add=die<=2?1:die<=4?2:3;B.bonus=add;B.lbl=`GOLPE NITŌRYŪ +${add}`}
    else if(ab==='niSalto'){add=3;B.bonus=3;B.lbl='SALTO SOBRE EL MARCADO +3'}
    else if(ab==='ejecucion'&&a.t==='Ro'){add=1;B.bonus=1;B.lbl=die<=2?'CRÍTICO FALLIDO +1':'CRÍTICO FALLIDO +1 · ÁREA DE HUMO'}   /* v749: dado 1–4 = +1 (3–4 además humo en su casilla, crmCombat); 5–6 mata (arriba) */
    else if(ab==='sigilo'&&a.t==='An'){add=1;B.bonus=1;B.lbl='SIGILO +1'}   /* v766 (lo pidió David): Sigilo del Acechador = golpe de 4 */
    else if(ab==='sigilo'&&a.t==='Ro'){add=1+(d.mk?1:0);B.bonus=add;B.lbl=d.mk?'SIGILO +2 (MARCADO)':'SIGILO +1'}
    else if(ab==='krGolpe'){add=die<=3?2:3;B.bonus=add;B.lbl=`GOLPE INMORTAL +${add}`}
    /* Criaturas del Bosque (bosque.js): BOSAB[ab](a,d,die,base) = {add, lbl, pierce} */
    else if(typeof BOSAB!=='undefined'&&BOSAB[ab]){const o=BOSAB[ab](a,d,die,base)||{};add=o.add||0;B.bonus=add;if(o.lbl)B.lbl=o.lbl;if(o.pierce)B.pierce=o.pierce}
    // Furia pasiva del Comandante / General: con 8 o menos de vida, daño doble
    const furyA=(a.t==='M'||a.t==='Kd')&&HP(a)<=10?2:1,furyD=(d.t==='M'||d.t==='Kd')&&HP(d)<=10?2:1;
    const gmA=GMA(a,GMB()),gbA=a.gb||0;let atk=(base+add+(a.pk?1:0)+(a.bf||0)+(a.bb?(a.bbA||1):0)+(a.gr?1:0)+(a.ob?1:0)+(a.fr?1:0)+(a.mt||0)+crmShin(a,d)+gbA+gmA+(a.sc?3:0)+(typeof enaAtk==='function'?enaAtk(a):0))*furyA;if(a.sc)B.lbl=(B.lbl?B.lbl+' · ':'')+'SOBRECARGA +3';if(gmA)B.lbl=(B.lbl?B.lbl+' · ':'')+'GRAN MAESTRE +1';if(gbA)B.lbl=(B.lbl?B.lbl+' · ':'')+'FURIA ACUMULADA +'+gbA;if(furyA>1)B.fury=1;if(a.pk)B.lbl=(B.lbl?B.lbl+' · ':'')+'MANADA +1';if(a.fr)B.lbl=(B.lbl?B.lbl+' · ':'')+'FRENESÍ +1';
    if(a.t==='Si'&&ab&&die===1){atk=0;B.lbl='IDIOTIZADO: FALLA EL GOLPE'}
    if(ab==='hsRafaga'){let n=1,dd=die;while(dd%2===0&&n<3){n++;dd=DIE()}atk*=n;B.lbl=(B.lbl?B.lbl+' · ':'')+(n>1?`RÁFAGA ×${n}`:'RÁFAGA')}
    if(dSh){dSh=false;ev.push({to:'d',txt:'BLOQUEADO',fx:'claw'})}else{const atk2=Math.max(0,(d.t==='Wy'?Math.max(0,atk-1):atk)-(d.fr?2:0)-casRed(d));dHp-=atk2;const fb=a.t==='Ma'||a.t==='BE'&&ab==='fuegodragon';ev.push({to:'d',v:atk2,fx:fb?'fireball':far?'arrow':'claw',fc:a.t==='BE'||a.c==='blue'?'blue':'red'})}
    /* v820 (lo pidió David): Devorar del Necrófago = pasiva: si tras su golpe al enemigo le quedan 3 o menos, muere (sin réplica) y el Necrófago se cura del todo */
    if(a.t==='Nf'&&dHp<=3&&d.t!=='F'&&d.t!=='Bo'&&d.t!=='Fo'&&!T[d.t].fixed){if(dHp>0)ev.push({to:'d',txt:'¡DEVORADO!',fx:'claw'});dHp=0;B.dev=1}
    // a distancia solo replica otro arquero, con su flecha
    if(d.t==='Bo'&&!JEFM){aHp-=3;ev.push({to:'a',v:3,fx:far?'arrow':'claw'})}
    else if(dHp>0&&d.t!=='F'&&d.t!=='Fo'&&!T[d.t].tur&&(!far||d.t!=='Bo'&&rngOf(d.t)>=Math.abs(a.r-d.r)+Math.abs(a.x-d.x))&&T[a.t].ab!=='orden'&&ab!=='sigilo'&&ab!=='empuje'&&ab!=='fuegodragon'&&!a.ev&&!(typeof kuAura==='function'&&kuAura(a))&&!a.ec&&!B.ktEv&&!B.ktMk&&!(far&&typeof tkCover==='function'&&tkCover(a))){const ct=Math.max(0,(Math.max(0,ATK(d.t,far)-(d.qd||0)*2)+(d.gb||0)+(d.t==='As'?(d.ad||0):0)+(d.mt||0)+crmShin(d,a)+GMA(d,GMB())+(d.sc?3:0)+(d.t==='Tl'?2:0)+(typeof enaAtk==='function'?enaAtk(d):0))*furyD-(ab==='escudo'?(a.t==='So'?bon*2:bon):0)-(a.t==='Wy'?1:0)-(ab==='skEscudo'?(die<=3?3:4):0)+(d.fr?1:0)-(a.fr?2:0)-casRed(a));
      if(aSh&&ct>0){aSh=false;ev.push({to:'a',txt:'BLOQUEADO',fx:'claw'})}else{aHp-=ct;if(a.im&&aHp<=0){aHp=1;B.lbl=(B.lbl?B.lbl+' · ':'')+'INMORTAL: SE QUEDA CON 1'}ev.push({to:'a',v:ct,fx:far?'arrow':'claw'})}}
    // Vigor: tras golpear, se cura
    if(ab==='vigor'&&aHp>0){const h=die<=3?3:6,h2=Math.min(T[a.t].hp,aHp+h)-aHp;aHp+=h2;B.bonus=h;B.lbl=`VIGOR +${h} VIDA`;ev.push({to:'a',txt:'+'+h2,fx:'heal'})}
    B.aSh1=aSh;B.dSh1=dSh;
  }
  aHp=Math.max(0,aHp);dHp=Math.max(0,dHp);
  B.aHp1=aHp;B.dHp1=dHp;B.res=aHp>0&&dHp<=0?'a':aHp<=0&&dHp>0?'d':aHp<=0?'both':'none';
  return B;
}
function endTurn(S,b,last,losers,entered,noTick){
  toxRevive(b,losers,last);furEnd(S,b);lopEnd(S,b,last);
  albEnd(S,b);
  const lostC=[];
  if(!noTick)b.forEach(q=>{if(q.c===S.turn&&q.inC&&q!==entered)q.k=(q.k||0)+1});
  b=b.filter(q=>{if(q.inC&&q.k>3){lostC.push(q.t);return false}return true});
  last.castleLost=lostC;last.by=S.turn;last.nl=losers.length;
  // cementerio: primero las bajas del castillo, al final las del combate (son las que se animan)
  const dead=[...(S.dead||[]),...lostC.map(t=>({t,c:S.turn})),...losers.map(q=>({t:q.t,c:q.ctl?q.ctl.o:q.c,...(q.sk?{sk:q.sk}:{})}))];
  const patch={board:b,last,dead,turn:other(S.turn),n:(S.n||0)+1};
  {const rx=losers.filter(q=>q.t==='Rx'&&!q.noAcid);if(rx.length){const PL=POOLW||poolsCopy(S);for(const q of rx)PL[q.r+','+q.x]={k:'acid',c:q.ctl?q.ctl.o:q.c,n:0,hit:{}};patch.pools=PL;(last.area=last.area||[]).push(...rx.map(q=>({r:q.r,x:q.x,txt:'🧪',col:'#9dff3a'})))}}
  const opp=other(S.turn),lo=loses(opp,b),lm=loses(S.turn,b);
  if(lo&&lm){patch.phase='over';patch.winner=null;patch.why=`${CN[opp]} ${lo} y ${CN[S.turn]} ${lm}`}
  else if(lo){patch.phase='over';patch.winner=S.turn;patch.why=`${CN[opp]} ${lo}`}
  else if(lm){patch.phase='over';patch.winner=opp;patch.why=`${CN[S.turn]} ${lm}`}
  return patch;
}
function applyMove(S,id,r,x,ab,die){POOLW=poolsCopy(S);
  let b=S.board.map(p=>({...p}));
  const p=b.find(q=>q.id===id),m=occ(b),d=m[r+','+x];
  if(!d){const w=crmWind(S,p,r,x);if(w){r=w[0];x=w[1]}}   // área de viento: el enemigo se queda justo detrás
  const last={from:[p.r,p.x],to:[r,x],battle:null};
  let moveIn=!d,entered=null,losers=[];
  const orbHit=d&&(p.t==='D'&&d.t==='F'||DSX(p)&&d.t==='Bo');const freeMv=!d&&S.freeMv===id;const flyHit=!d&&p.t==='BE'&&(()=>{const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),n=Math.max(Math.abs(r-p.r),Math.abs(x-p.x));for(let k=1;k<n;k++){const q=b.find(z=>z.r===p.r+dr*k&&z.x===p.x+dc*k);if(q&&q.c!==p.c&&!T[q.t].fixed)return true}return false})();
  const anS=ab==='sigilo'&&p.t==='An',anJ=ab==='anSalto';   /* v766: el Salto del Acechador es pasiva: golpe de 1 punto que solo gasta el ataque */   /* Acechador nocturno: su Sigilo es la habilidad 1 (1 punto) */
  const cost=freeMv?0:orbHit?2:d?(ab?(anS||anJ?1:abCost(ab)):0):flyHit?2:1,marks=orbHit?['atk','orb']:d?[anS?'h1':anJ?'atk':abMark(ab),'atk']:'mv';
  if(d){
    if(p.t==='Pc'&&b.some(q=>q!==p&&q.c===p.c&&!T[q.t].fixed&&Math.abs(q.r-p.r)+Math.abs(q.x-p.x)===1))p.pk=1;else delete p.pk;
    const B=resolve(p,d,ab,die,Math.abs(r-p.r)+Math.abs(x-p.x)>1);last.battle=B;delete p.pk;
    // Muro de Escamas: el Escudero recibe el golpe dirigido a su protegido, con −2
    if(d.gd){const g=b.find(z=>z.id===d.gd&&z.c===d.c&&z!==d);delete d.gd;const dealt=B.dHp0-B.dHp1;
      if(g&&dealt>0&&!T[d.t].fixed){B.dHp1=B.dHp0;const lost=Math.max(0,dealt-2);g.hp=Math.max(0,HP(g)-lost);g.rv=true;B.lbl=(B.lbl?B.lbl+' · ':'')+`MURO DE ESCAMAS: ${N(g.t,g.sk||g.c)} −${lost}`;B.res=B.aHp1>0?'none':'d';if(g.hp<=0)losers.push(g)}}
    if(typeof legShield==='function')legShield(p,d,B,b,losers);   /* Kurimozon: su sombra recibe el daño */
    p.hp=B.aHp1;d.hp=B.dHp1;if('aSh1' in B){p.sh=B.aSh1;d.sh=B.dSh1}
    if(B.aHp1<=0)losers.push(p);if(B.dHp1<=0)losers.push(d);
    // Desafío del lancero: atraviesa y golpea también al enemigo que está justo detrás (sin réplica)
    if(B.pierce&&B.aHp1>0){const q=m[(d.r+(d.r-p.r))+','+(d.x+(d.x-p.x))];
      if(q&&q.c!==p.c&&!['B','Gr','F','Vf','Ci','Rx','Yz','Da'].includes(q.t)&&!q.air){const h0=HP(q);q.hp=Math.max(0,h0-B.pierce);q.rv=true;if(ab==='ensarte'&&q.hp>0)addQm(q,1);B.second={t:q.t,c:q.c,v:h0-q.hp,dead:q.hp<=0,r:q.r,x:q.x};B.lbl+=` · ${N(q.t,q.c)} −${h0-q.hp}`;if(q.hp<=0)losers.push(q)}}
    b=b.filter(q=>!losers.includes(q));
    // quien combate queda a la vista, salvo las bombas y el asesino (vuelven boca abajo)
    if(B.aHp1>0)p.rv=ab!=='sigilo';
    if(B.dHp1>0)d.rv=d.t!=='B';
    // ---- efectos del Pacto de Sangre ----
    const AF=last.area=[];{const live=z=>z&&!losers.includes(z)&&HP(z)>0,add=(B2,t)=>{B2.lbl=(B2.lbl?B2.lbl+' · ':'')+t};
      const bln=ab==='mordisco'?2:ab==='sangria'?(die<=3?1:3):ab==='garra'||ab==='mordida'?1:ab==='colmillo'?(die<=4?1:2):ab==='barrido'?(die<=3?1:2):ab==='acecho'?1:ab==='dominio'&&die<=3?1:0;
      const bleed=(q,n)=>{addBl(q,n);AF.push({r:q.r,x:q.x,txt:'🩸+'+n,col:'#ff2a4a',dmg:1})};
      if(bln&&B.dHp1>0&&!T[d.t].fixed){bleed(d,bln);add(B,'SANGRADO +'+bln)}
      if(p.bfBl&&B.dHp1>0&&!T[d.t].fixed){bleed(d,p.bfBl);add(B,'SANGRADO +'+p.bfBl)}
      if(ab==='embiste'&&d.bl>0){d.bl--;if(!d.bl)delete d.bl}
      if(ab==='dominio'&&die>=4&&B.dHp1>0&&!T[d.t].fixed){d.zz=1;add(B,'¡ATURDIDO!')}
      if((ab==='devorar'||B.dev&&p.t==='Nf')&&B.dHp1<=0&&B.aHp1>0){p.hp=T[p.t].hp;B.aHp1=p.hp;B.lbl='¡DEVORADO! · SE CURA POR COMPLETO'}
      if(ab==='zarpazo'&&B.dHp1>0&&B.aHp1>0&&!T[d.t].fixed){const dr=Math.sign(d.r-p.r),dc=Math.sign(d.x-p.x),want=die<=3?1:2;let k=0;
        while(k<want){const nr=d.r+dr,nc=d.x+dc;if(!canEnter(d,nr,nc)||b.some(q=>q!==d&&!losers.includes(q)&&q.r===nr&&q.x===nc))break;d.r=nr;d.x=nc;k++}add(B,k?'EMPUJADO '+k:'NO SE PUEDE EMPUJAR')}
      if(ab==='atraer'&&B.dHp1>0&&B.aHp1>0&&!T[d.t].fixed){if(die%2===0){const nr=p.r+Math.sign(p.r-d.r),nc=p.x+Math.sign(p.x-d.x);
        if(canEnter(d,nr,nc)&&!b.some(q=>q!==d&&!losers.includes(q)&&q.r===nr&&q.x===nc)){d.r=nr;d.x=nc;add(B,'¡ATRAÍDO DETRÁS DE ELLA!')}else add(B,'NO SE PUDO ATRAER')}else add(B,'NO LO ATRAE')}
      if(ab==='barrido'){const dr=d.r-p.r,side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]];let n=0;
        for(const[a1,a2]of side){const q=b.find(z=>z.r===d.r+a1&&z.x===d.x+a2);if(!q||q.c===p.c||T[q.t].fixed||!live(q))continue;q.rv=true;bleed(q,bln);n++}
        if(n)add(B,`BARRIDO: SANGRADO +${bln} A ${n} MÁS`)}
      if(B.dHp1<=0&&p.bf&&p.bfBy&&p.bfHp){const nb=b.find(z=>z.id===p.bfBy);if(nb&&live(nb)){nb.hp=T[nb.t].hp;add(B,'EL NOBLE SE CURA AL MÁXIMO')}delete p.bfHp}
      /* el desactivador anula también el efecto de las bombas y explosivos (no sangran, no curan, no dejan área…) */if(DSX(p)&&d.t==='Rx')d.noAcid=1;
      if(p.t==='Vf'||d.t==='Vf'&&!DSX(p)){const vf=p.t==='Vf'?p:d;let n=0;for(const q of b)if(q.c!==vf.c&&!T[q.t].fixed&&live(q)&&cheb(q,vf)<=2){addBl(q,1);n++;AF.push({r:q.r,x:q.x,txt:'🩸+1',col:'#ff2a4a',dmg:1})}if(n)add(B,`SANGRADO +1 A ${n}`)}
      if(d.t==='B'&&d.sk==='pac'&&B.dHp1<=0&&!DSX(p)){let n=0;for(const q of b)if(q.c===d.c&&q!==d&&!T[q.t].fixed&&live(q)){{const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+(VAMP(q)?3:2));if(q.hp>h0)AF.push({r:q.r,x:q.x,txt:'+'+(q.hp-h0),col:'#5dff8a'})}n++}if(n)add(B,'LA RUNA DE SANGRE CURA A SU EJÉRCITO')}
      // ---- Dragones del Abismo ----
      const burn=(q,n)=>{if(BRS(q))return;addQm(q,n);AF.push({r:q.r,x:q.x,txt:'🔥+'+n,col:'#ff8a2a',dmg:1})};
      const qmn=ab==='picado'?2:ab==='ensarte'||ab==='cenizaG'?1:ab==='flecha'||ab==='escupe'||ab==='punal'||ab==='picotazo'?(die>=4?1:0):ab==='cargaP'?((p.trv||0)>=3?1:0):0;delete p.trv;
      if(qmn&&B.dHp1>0&&!T[d.t].fixed){burn(d,qmn);add(B,'QUEMADURA +'+qmn)}
      if(p.gr){if(B.dHp1>0&&!T[d.t].fixed){burn(d,1);add(B,'GRITO DEL DRAGÓN: QUEMADURA +1')}delete p.gr}
      delete p.ob;
      if(ab==='sxFuego'&&!T[d.t].fixed&&typeof enaOk==='function'&&enaOk(d.r,d.x)){POOLW=POOLW||poolsCopy(S);POOLW[d.r+','+d.x]={k:'fire',c:p.c,n:0,hit:{}};AF.push({r:d.r,x:d.x,txt:'🔥',col:'#ff8a2a'});add(B,'ÁREA DE FUEGO');if(B.dHp1>0&&!d.air)poolTouch(POOLW,d,[[d.r,d.x]],AF)}
      if(ab==='devora'&&B.aHp1>0){const x2=B.bonus||0;if(!SEALED(d))delete d.qm;if(x2){p.hp=Math.min(T[p.t].hp,HP(p)+x2);B.aHp1=p.hp;add(B,'SE CURA +'+x2)}}
      if(ab==='picado'){p.cdP=S.tn||0;if(B.aHp1>0){p.air=1;add(B,'¡EN EL AIRE!')}}
      if(ab==='abismo')p.cdA=S.tn||0;
      if(ab==='duelo')p.cdD=S.tn||0;
      if((p.t==='Ci'||d.t==='Ci')&&!(d.t==='Ci'&&DSX(p))){const ci=p.t==='Ci'?p:d;let n=0;for(const q of b)if(q.c!==ci.c&&!T[q.t].fixed&&!q.air&&live(q)&&cheb(q,ci)<=2){addQm(q,1);n++;AF.push({r:q.r,x:q.x,txt:'🔥+1',col:'#ff8a2a',dmg:1})}if(n)add(B,`QUEMADURA +1 A ${n}`)}
      if(d.t==='B'&&d.sk==='drg'&&B.dHp1<=0&&!DSX(p)){let n=0;for(const q of b)if(q.c!==d.c&&!T[q.t].fixed&&!q.air&&live(q)&&cheb(q,d)<=2){addQm(q,1);n++;AF.push({r:q.r,x:q.x,txt:'🔥+1',col:'#ff8a2a',dmg:1})}add(B,n?`¡EL HUEVO EXPLOTA! QUEMADURA +1 A ${n}`:'¡EL HUEVO EXPLOTA!')}}
    b=albCombat(S,p,d,B,ab,die,b,losers,AF,last);
    b=toxCombat(S,p,d,B,ab,die,b,losers,AF,last,r,x);
    b=furCombat(S,p,d,B,b,losers,AF);
    b=crmCombat(S,p,d,B,b,losers,AF);b=lopCombat(S,p,d,B,b,losers,AF);
    // Vuelta al Abismo: si el Dragón sobrevive a la réplica, se hunde y sale del tablero hasta el próximo turno de su dueño
    if(ab==='abismo'&&B.aHp1>0&&!losers.includes(p)&&b.includes(p)){b=b.filter(q=>q!==p);last.abyss={p:{...p},r:p.r,x:p.x};B.lbl=(B.lbl?B.lbl+' · ':'')+'SE HUNDE EN EL ABISMO'}
    if(ab==='veneno'&&B.dHp1>0&&B.aHp1>0&&!T[d.t].fixed){d.st='curse';d.stn=1;d.pz=2;delete d.sg;B.lbl='ENVENENADO · −1 DURANTE 2 TURNOS'}
    // Empuje del Espectro: el rival que sigue vivo sale despedido hasta 2 casillas
    if(ab==='empuje'&&B.dHp1>0&&B.aHp1>0&&!T[d.t].fixed){const dr=Math.sign(d.r-p.r),dc=Math.sign(d.x-p.x);let k=0;
      while(k<2){const nr=d.r+dr,nc=d.x+dc;if(!canEnter(d,nr,nc)||b.some(q=>q!==d&&!losers.includes(q)&&q.r===nr&&q.x===nc))break;d.r=nr;d.x=nc;k++}
      B.lbl=(B.lbl?B.lbl+' · ':'')+(k?`EMPUJADO ${k}`:'NO SE PUEDE EMPUJAR');B.push=k}
  }
  // Espectro: al atravesar cartas, daña 3 a los enemigos y cura 2 a los aliados
  if(moveIn&&(p.t==='Es'||p.t==='BE'||p.t==='Nx'||p.t==='Hv')){   /* Hv: Hada verde (bosque.js) */const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),n=Math.max(Math.abs(r-p.r),Math.abs(x-p.x)),pass=[];
    for(let k=1;k<n;k++){const q=b.find(z=>z.r===p.r+dr*k&&z.x===p.x+dc*k);if(!q||T[q.t].fixed)continue;
      if(p.t==='BE'&&q.c===p.c)continue;
      if(q.c!==p.c){q.hp=Math.max(0,HP(q)-3);q.rv=true;if(p.t==='Nx'&&p.nt&&q.hp>0)addBl(q,1);pass.push({t:q.t,c:q.c,v:-3,r:q.r,x:q.x,dead:q.hp<=0});if(q.hp<=0)losers.push(q)}
      else{const h=Math.min(T[q.t].hp,HP(q)+2)-HP(q);q.hp=HP(q)+h;pass.push({t:q.t,c:q.c,v:h,r:q.r,x:q.x})}}
    if(pass.length){last.pass=pass;b=b.filter(q=>!losers.includes(q))}}
  // Salamandra: al atravesar, daño base y veneno +1 a cada enemigo cruzado
  if(moveIn&&p.t==='Sz'){const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),n=Math.max(Math.abs(r-p.r),Math.abs(x-p.x)),pass=[];
    for(let k=1;k<n;k++){const q=b.find(z=>z.r===p.r+dr*k&&z.x===p.x+dc*k);if(!q||q.c===p.c||T[q.t].fixed||q.air)continue;const dm=Math.max(0,T.Sz.r);q.hp=Math.max(0,HP(q)-dm);q.rv=true;if(q.hp>0)addVn(q,1);pass.push({t:q.t,c:q.c,v:-dm,r:q.r,x:q.x,dead:q.hp<=0});if(q.hp<=0)losers.push(q)}
    if(pass.length){last.pass=pass;last.passT=p.t;b=b.filter(q=>!losers.includes(q))}}
  // Veneno: al moverse pierde tanta vida como cargas tenga
  if(moveIn&&p.vn>0&&!TOXI(p)){const v=vnStep(p);(last.area=last.area||[]).push({r,x,txt:'☠−'+v,col:'#7dff4a',dmg:1,dead:HP(p)<=0,t:p.t,c:p.c});if(HP(p)<=0){losers.push(p);b=b.filter(q=>!losers.includes(q))}}
  // charcos: primero el veneno que ya tenía (arriba), después las áreas de su camino
  if(moveIn&&HP(p)>0&&!losers.includes(p)){const AFm=last.area=last.area||[],q0={...p,r,x};poolTouch(POOLW,q0,pathCells(p.r,p.x,r,x),AFm);for(const f of['vn','vnN','tx','txN','qm','qmN','bl','blN','br','brN'])if(q0[f]!==p[f]){if(q0[f]==null)delete p[f];else p[f]=q0[f]}}
  // Vuelo Rasante (Dragona Sombría): cada enemigo cruzado recibe 2 de daño y quemadura 2
  if(moveIn&&p.rs){const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),n=Math.max(Math.abs(r-p.r),Math.abs(x-p.x)),pass=[];
    for(let k=1;k<n;k++){const q=b.find(z=>z.r===p.r+dr*k&&z.x===p.x+dc*k);if(!q||q.c===p.c||T[q.t].fixed||q.air)continue;q.hp=Math.max(0,HP(q)-2);q.rv=true;if(q.hp>0)addQm(q,2);pass.push({t:q.t,c:q.c,v:-2,r:q.r,x:q.x,dead:q.hp<=0});if(q.hp<=0)losers.push(q)}
    if(pass.length){last.pass=pass;last.passT=p.t;b=b.filter(q=>!losers.includes(q))}}
  if(moveIn&&p.t==='Ic')casPass(p,b,r,x,last);   /* Incursor del Castillo: si atraviesa obstáculos, cura +1 a sus aliados */
  if(moveIn){
    const wasIn=p.inC;p.mvd=(p.mvd||0)+Math.max(Math.abs(r-p.r),Math.abs(x-p.x));p.r=r;p.x=x;p.mv=true;delete p.rs;delete p.esc;
    const nowIn=castleOf(terr(r,x))===p.c;
    if(nowIn&&!wasIn){p.inC=true;p.k=0;entered=p}
    if(!nowIn&&wasIn){p.inC=false;p.used=true}
  }
  const patch=endTurn(S,b,last,losers,entered,!isFinal(S,cost));patch.pools=POOLW;POOLW=null;if(last.runaI!=null){patch.dead=patch.dead.slice();patch.dead.splice(last.runaI,1)}if(last.abyss)patch.abyss=[...(S.abyss||[]),last.abyss];
  if(freeMv){patch.freeMv=null;if(patch.phase==='over')return patch;patch.extra=null;if(apOf(S)>0){patch.turn=S.turn;patch.ap=apOf(S);patch.acted={...(S.acted||{}),[id]:{...actedOf(S,id),mv:1}}}else turnOver(S,patch);return patch}
  if(d&&(ab==='sigilo'||ab==='gbBuho')&&B0(last)&&last.battle.aHp1>0&&patch.phase!=='over'){patch.freeMv=id;const rem=apOf(S)-cost;spend(S,patch,id,cost,marks);if(rem<=0){patch.turn=S.turn;patch.ap=0;patch.acted={...(S.acted||{}),[id]:{...actedOf(S,id),atk:1,h2:1}};patch.h2=true;patch.orb=!!S.orb;delete patch.tn;patch.bonus=S.bonus||{}}patch.freeMv=id;return patch}
  // Escolta del Caballero del Alba: tras moverse él, el aliado elegido antes se mueve gratis lo mismo
  {const cb=moveIn&&(p.t==='Cb'||p.t==='G')&&patch.board&&patch.board.find(z=>z.id===id);
    if(cb&&cb.esAl&&patch.phase!=='over'){const al=patch.board.find(z=>z.id===cb.esAl&&z.c===cb.c);delete cb.esAl;
      if(al&&!al.zz&&!T[al.t].fixed&&cb.mvd>0){al.esc=cb.mvd;const rem=apOf(S)-cost;
        if(rem<=0){patch.extra=null;patch.turn=S.turn;patch.ap=0;patch.acted={...(S.acted||{}),[id]:{...actedOf(S,id),mv:1}};patch.h2=!!S.h2;patch.orb=!!S.orb;patch.freeMv=al.id;return patch}
        const r2=spend(S,patch,id,cost,marks);r2.freeMv=al.id;return r2}}}
  if(S.freeMv)patch.freeMv=null;
  return spend(S,patch,id,cost,marks);
}
function volleyCells(p,r,x){
  const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),out=[];
  // el rival elegido y los dos que tiene a sus lados
  // 6 casillas: la fila del objetivo (él y sus dos lados) y las 3 de detrás
  for(const k of[0,1])for(const s of[-1,0,1]){const rr=r+dr*k+(dr?0:s),cc=x+dc*k+(dc?0:s);
    if(rr<0||cc<0||rr>=ROWS||cc>=COLS)continue;const tt=terr(rr,cc);if(tt==='barr'||tt==='mount'||castleOf(tt))continue;out.push({r:rr,x:cc})}
  return out;
}
// lluvia de flechas: daña con el daño base del arquero a todos los rivales de la zona, sin réplica
function applyVolley(S,id,r,x,die){
  let b=S.board.map(q=>({...q}));const p=b.find(q=>q.id===id),m=occ(b),bon=ATK(p.t,true);die=0;/* daño base del arquero (3; más si tiene mejoras) */
  const hit=volleyCells(p,r,x).map(c=>m[c.r+','+c.x]).filter(q=>q&&q.c!==p.c&&q.t!=='B');
  const f=hit[0]||m[r+','+x];const hp0=f?HP(f):0;
  hit.forEach(q=>q.hp=Math.max(0,HP(q)-bon));
  const losers=hit.filter(q=>q.hp<=0);b=b.filter(q=>!losers.includes(q));p.rv=true;
  const B={far:true,ac:p.c,at:p.t,dc:f.c,dt:f.t,arv:true,drv:!!f.rv,ab:'lluvia',die,bonus:bon,aHp0:HP(p),aHp1:HP(p),dHp0:hp0,dHp1:hit.includes(f)?f.hp:hp0,
    ev:[{to:'d',v:bon,fx:'arrow'}],vol:{n:hit.length,k:losers.length,cells:hit.map(q=>[q.r,q.x,q.hp<=0,q.t,q.c])}};
  B.res=B.dHp1<=0?'a':'none';
  const last={from:[p.r,p.x],to:[p.r,p.x],battle:B};
  const patch=endTurn(S,b,last,losers,null,!isFinal(S,2));return spend(S,patch,id,2,['h2','atk']);
}
// ---------- 3 puntos de acción por turno para todo el equipo ----------
const AP_MAX=3,H1AB=['mandatoD','cenizaG','sxFuego','punal','picotazo','picado','escupe','flecha','devora','cargaP','colmillo','mordisco','sangria','mente','garra','mordida','zarpazo','dominio','veneno','furia','mandato','embestida','fuego','vigor','ejecucion','orden','carga','empuje','hex','furiadragon'],H2AB=['abismo','ensarte','embiste','barrido','devorar','acecho','atraer','escudo','desafio','guardia','sigilo','lluvia','rev','fuegodragon'];
H1AB.push('mcAguijon','meMirada','qtZarpa','pvGarra','bsMordisco','opZarpa','arPicadura','wpPlaga','szLengua');H2AB.push('mePetrif','bsAliento','opRugido','wpEstallido','pvCarga');
H1AB.push('gmFuria','elem','inq','mgMarca','bpMarca','aqMarca','cbCarga','vrGolpe');H2AB.push('inqDisp','bpRemate','aqMezcla');
const apOf=S=>S.ap==null?AP_MAX+(JEFON()&&S.turn==='blue'?1:0):S.ap,actedOf=(S,id)=>(S.acted&&S.acted[id])||{};
const abCost=ab=>H2AB.includes(ab)?2:1,abMark=ab=>!ab?'atk':H2AB.includes(ab)?'h2':'h1';
const isFinal=(S,cost)=>!!S.ctlOnly||apOf(S)-(CFREE?0:cost)<=0;
// tras una acción: si quedan puntos sigue el mismo jugador; si no, pasa el turno
const B0=l=>l&&l.battle;
function spend(S,patch,id,cost,marks){
  patch.extra=null;if(patch.phase==='over')return patch;
  if(S.ctlOnly){patch.ctlOnly=null;turnOver(S,patch);return patch}   /* v686: la carta controlada ya ha actuado: se acaba el turno */
  const cfh2=CFREE&&!S.h2;if(CFREE)cost=0;   /* v685: habilidad de una carta controlada: gratis y no gasta la habilidad 2 del equipo */
  const rem=apOf(S)-cost;
  if(rem>0){const acted={...(S.acted||{})};acted[id]={...(acted[id]||{})};for(const k of[].concat(marks))acted[id][k]=1;
    patch.turn=S.turn;patch.ap=rem;patch.acted=acted;patch.h2=cfh2?false:!!(S.h2||[].concat(marks).includes('h2'));patch.orb=!!(S.orb||[].concat(marks).includes('orb'))}
  else turnOver(S,patch);
  return patch}
// al pasar el turno: el siguiente empieza con 3 puntos (+1 si sacó maná extra de un cofre) y cuenta el turno
function turnOver(S,patch){const nx=patch.turn||other(S.turn);tickStatus(S,patch,nx);patch.pools=poolsTick(patch.pools||S.pools,nx);{const ab=patch.abyss||S.abyss||[];patch.land=ab.some(z=>z.p.c===nx)?nx:null}const bon={...(S.bonus||{}),...(patch.bonus||{})};
  patch.ap=AP_MAX+(bon[nx]||0)+(JEFON()&&nx==='blue'?1:0);patch.acted={};patch.h2=false;patch.orb=false;patch.freeMv=null;patch.ctlOnly=null;patch.bonus={...bon,[nx]:0};patch.tn=(S.tn||0)+1;return patch}
function passTurn(S){if(S.land&&S.land===S.turn&&S.phase==='play'){const c=landCells(S,S.turn)[0];if(c){const lp=applyLand(S,c[0],c[1]);if(lp.phase==='over')return lp;return{...lp,...passTurn({...S,...lp})}}}const b=S.board.map(q=>({...q})),to=S.last&&S.last.to||[0,0];
  const patch=endTurn(S,b,{from:to,to,battle:null},[],null,false);patch.extra=null;return turnOver(S,patch)}
const passExtra=passTurn;
function applyHeal(S,id,r,x,die){
  const b=S.board.map(p=>({...p}));
  const h=b.find(q=>q.id===id),t=occ(b)[r+','+x],bon=h.t==='Rq'?(v=>Math.max(1,die<=3?7-v:3+v))(b.filter(q=>q.c===h.c&&q!==h&&VAMP(q)).length):BON(die)*(h.t==='Cu'?1:2),hp0=HP(t),hp1=Math.min(T[t.t].hp,hp0+bon);
  t.hp=hp1;
  const last={from:[h.r,h.x],to:[r,x],battle:null,heal:{hc:h.c,ht:h.t,hsk:h.sk||null,tsk:t.sk||null,tt:t.t,tc:t.c,hrv:!!h.rv,trv:!!t.rv,die,bonus:bon,hp0,hp1}};
  const patch=endTurn(S,b,last,[],null,!isFinal(S,1));return spend(S,patch,id,1,'h1');
}

/* ---------- motor 3D (Three.js) ---------- */
let R3=null,GRIDMAT=null;
const CZ=1.35; // las casillas son más largas que anchas para que quepan las cartas
const W=(r,c)=>({x:c-5.5,z:(r-LR/2)*CZ});
const ICON_IMG={};
function loadIcons(){
  loadFrames();
  for(const col of['red','blue'])for(const t of ORDER){
    const fill=col==='red'?'#8e1416':'#132f72';
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="${fill}" color="${fill}">${ICON[t]}</svg>`;
    const img=new Image();img.onload=()=>{const tx=FACE[t+col];if(tx){drawFace(tx.image,t,col);tx.needsUpdate=true}};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);ICON_IMG[t+col]=img;
  }
}
const FACE={};
const CARDPX=[768,1152];
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const TEAM={red:['#b3161b','#4a0508','#ff5040'],blue:['#1f48b0','#060f38','#4f8cff'],pac:['#7a1030','#24040e','#ff3a6a'],drg:['#5a1a9a','#12041f','#b060ff'],alb:['#b8902e','#2a1e06','#ffe08a'],tox:['#3a8a1e','#0a1e04','#9dff4a']};
function rng(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ambientación de cada carta: cielo, brillo, motivo y frase
const ART={
  M:{sky:['#1a0b2e','#4b1a5c'],glow:'#c08cff',m:'storm',fl:'El trono se alza sobre cenizas.'},
  G:{sky:['#1c0505','#5c1408'],glow:'#ff6a2a',m:'fire',fl:'Avanza sin mirar atrás.'},
  Co:{sky:['#07101e','#1d3350'],glow:'#cfe3ff',m:'moon',fl:'La luna guarda sus órdenes.'},
  Ma:{sky:['#060f0a','#1d3a26'],glow:'#8dffb0',m:'forest',fl:'Conoce cada sendero maldito.'},
  Ca:{sky:['#0f0d14','#33303f'],glow:'#e0d6ff',m:'graves',fl:'Sus hombres nunca descansan.'},
  Te:{sky:['#120714','#3a1640'],glow:'#ff9ae6',m:'moon',fl:'Sombra fiel del capitán.'},
  Sa:{sky:['#0d0a06','#3b2a12'],glow:'#ffc36a',m:'forest',fl:'Grita y la niebla obedece.'},
  So:{sky:['#0b0b10','#2a2a36'],glow:'#c9c9ff',m:'graves',fl:'Uno más entre mil sombras.'},
  D:{sky:['#03120f','#0f3b33'],glow:'#4dffd2',m:'runes',fl:'Se cuela donde nadie se atreve.'},
  Gr:{sky:['#170802','#5a2205'],glow:'#ffae3a',m:'fire',fl:'Muere matando.'},
  B:{sky:['#100303','#3d0909'],glow:'#ff3b2a',m:'runes',fl:'Duerme bajo la tierra.'},
  F:{sky:['#120f02','#4a3b0a'],glow:'#ffe27a',m:'storm',fl:'Si cae, cae el reino.'},
  Bo:{sky:['#1a0206','#5a0a1a'],glow:'#ff3a5a',m:'storm',fl:'Quien da el último golpe se lo lleva todo.'},
  BE:{sky:['#06102a','#20406a'],glow:'#9fd8ff',m:'moon',fl:'Leyenda blanca.'},
  Es:{sky:['#05050a','#1a1a2a'],glow:'#b8c8ff',m:'moon',fl:'Ni muros de carne lo detienen.'},
  Br:{sky:['#0a050c','#2a1030'],glow:'#c070ff',m:'forest',fl:'Su palabra pesa más que el acero.'},
  A:{sky:['#0c0408','#2e0a1c'],glow:'#ff4a7a',m:'moon',fl:'Golpea y desaparece.'},
  H:{sky:['#04100a','#123a26'],glow:'#7dffb0',m:'runes',fl:'Cierra heridas con una palabra.'},
  R:{sky:['#0a0a12','#26283e'],glow:'#b8d0ff',m:'forest',fl:'Su flecha llega antes que el miedo.'}
};
const ABILA={manticora:'Mueve 3 · Aguijón · Veneno al que le hiera',medusa:'Ataca a 3 · Mirada · Petrificar',quimera:'3 vidas · Zarpazo',naga:'Ataca a 4 · Cura tóxica · Resucita 1 vez',lamia:'Ataca a 4 · Veneno o Tóxico · Estallido',pantera:'Mueve 2 · Garra · Salto venenoso',basilisco:'Mueve 2 · Mordisco · Aliento',aracne:'Ataca a 2 · Picadura · Salto',wyvern:'Vuela · Ataca a 3 · Plaga · Áreas venenosas',oso:'Zarpazo · Rugido',salamandra:'Ataca a 3 · Atraviesa todo · Lengua',rataX:'Explota: 10 y veneno · Deja área',gmaestre:'Furia acumulada · +1 a aliados a 3 casillas',brujo:'Ataca a 3 · Golpe mental · Control de marcados',elemental:'Ataca a 3 · Congela · Bola de fuego',monje:'Mueve 2 · Salto sanador · Resurrección · Cura a su alrededor',sacerdotisa:'Ataca a 4 · Marca o Bendición · Juicio',inquisidor:'Ataca a 3 · Marca · Disparo sagrado',mguerrero:'Golpe marcado · Cambio',ballestero:'Ataca a 3 · Marca · Remate',guardian:'Ataca a 2 · Castigo al acabar el turno · Inmune',alquimista:'Ataca a 3 · Marca en grupo · Mezcla',caballeroA:'Mueve 8 · Carga · Escolta',redimido:'Mueve 3 · Sin sangrado · Se bendice'};
const ABIL=t=>ABILA[T[t].ab]||({caballeroD:'Mandato · Grito del Dragón · Furia',viajero:'Vuela · Aliento · Vuelta al Abismo',sanadorD:'Vuela · Sanación · Resurrección',benditoD:'Vuela · Maldición / Bendición · Revelación',sombria:'Vuela 5 · Picado · Vuelo Rasante',ceniza:'Vuela · Ataca a 2 · Cenizas · Áreas de fuego',wyrm:'Escamas · Mordisco · Coletazo',devora:'Vuela · Devorar Llamas · Estallido',jinetel:'Vuela · Carga en Picado · Ensarte',jinetea:'Vuela · Ataca a 3 · Flecha Ígnea · Lluvia',cria:'Vuela · Explota: 7 y quemadura',draco:'Ataca a 2 · Escupitajo · Llamarada',escuderoD:'Golpe de Escudo · Muro de Escamas',sectario:'Ataca a 3 · Disparo Ígneo · Ofrenda',brasa:'Mueve 4 · Picotazo · Avivar',dracula:'Mordisco · Banquete de sangre',reina:'Sanación · Resurrección',sucubo:'Ataca a 2 · Sangrado o Bendición · Atracción',anciano:'Ataca a 2 · Sangría · Estallido',brujo:'Ataca a 3 · Golpe mental · Marca',hibrido:'Garra · Carga',fanatico:'Explota: 8 y sangrado',licantropo:'Mordida · Barrido',alfa:'Colmillo · Manada · mueve 2',necrofago:'Hambre · Devorar',noctis:'Atraviesa cartas · Noche de sangre',acechador:'Zarpazo · Acecho · mueve 6',noble:'Dominio · Sacrificio',recluta:'Embestida',escudero:'Escudo',lancero:'Perforar',cazadora:'Ataca a 2',curandera:'Sana a un aliado pegado',sombra:'Atraviesa · Empuje',picaro:'Crítico · mueve 4',perro:'Manada',subdito:'Arrebato · Idiotizado',aldeano:'Asustadizo',larva:'Mordisco infecto',rata:'Mueve 2',comandante:'Mandato con dado · Furia a 10 de vida',paladin:'Vigor · Escolta',guerrero:'Embestida o Desafío',soldado:'Embestida o Escudo',capitan:'Furia · Llamada a un aliado',mago:'Ataca a 3 · Bola de fuego · Teletransporte',orden:'Orden real: dado y sin réplica',carga:'Carga: dado al ataque',fe:'Furia o Escudo con dado',desactiva:'Desactiva runas · 15 al orbe · mueve 3',
  dragon:'Furia del dragón · Fuego del dragón · Vuelo',espectro:'Atraviesa cartas · Empuje',bruja:'Maldición / Bendición · Revelación',
  asesino:'Crítico o Sigilo · mueve 6',arco:'Flecha · Daga 4 · Lluvia',sana:'Cura 2/4/6 · Resucita 1 vez',explota:'Explota: 12 de daño y muere'}[T[t].ab]||(t==='F'?'30 de vida · si cae, se pierde':'Mata a quien la toque'));
// arte pintado (imágenes del usuario): si existe, sustituye al dibujo del código
const ART_FILES=['Mi','F','M','G','Co','Ma','Ca','A','Te','Sa','So','D','R','H','Gr','B','Es','Br'].flatMap(t=>[t+'_blue',t+'_red']).concat(['BE_blue']),IMGART={};
function drawArt(g,x,y,w,h,t,col){
  if(t==='Bo'&&(IMGART.Bo_boss||IMGART.Bo_gar)){const im=(typeof JEFB!=='undefined'&&IMGART['Bo_'+JEFB])||IMGART.Bo_boss;/* modo Boss: la Gárgola usa su propio dibujo */g.save();rr(g,x,y,w,h,10);g.clip();const k=Math.max(w/im.width,h/im.height),iw=im.width*k,ih=im.height*k;g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);g.restore();return}
  if(t==='Mi'&&(col==='pac'||col==='drg'||col==='alb'||col==='tox'||col==='fur'||col==='crm'||col==='bos'||col==='ena'))col='red';const xf=col==='pac'||T[t]&&T[t].pac?'_pac':col==='drg'||T[t]&&T[t].drg?'_drg':col==='alb'||T[t]&&T[t].alb?'_alb':col==='tox'||T[t]&&T[t].tox?'_tox':col==='fur'||T[t]&&T[t].fur?'_fur':col==='crm'||T[t]&&T[t].crm?'_crm':col==='bos'||T[t]&&T[t].bos?'_bos':col==='ena'||T[t]&&T[t].ena?'_ena':'_sal';if(isSal(t)||xf!=='_sal'){const im=IMGART[t+xf];g.save();rr(g,x,y,w,h,10);g.clip();
    if(im){const k=Math.max(w/im.width,h/im.height),iw=im.width*k,ih=im.height*k;g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
    else{const gr=g.createLinearGradient(0,y,0,y+h);const pc=!isSal(t);gr.addColorStop(0,pc?'#1c0610':'#0d1a10');gr.addColorStop(1,pc?'#080204':'#050806');g.fillStyle=gr;g.fillRect(x,y,w,h);
      g.fillStyle=pc?'#6a2034':'#2f5a38';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${w*.07}px Cinzel, Georgia, serif`;g.fillText('SIN DIBUJO',x+w/2,y+h/2)}
    g.restore();return}
  const im=IMGART[t==='BE'?'BE_blue':STORY&&t==='M'&&col==='red'&&IMGART.RP_red?'RP_red':t+'_'+col];
  if(im){g.save();rr(g,x,y,w,h,10);g.clip();const k=Math.max(w/im.width,h/im.height),iw=im.width*k,ih=im.height*k;
    g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);g.restore();return}
  const A=ART[t],R=rng(t.charCodeAt(0)*97+(t.charCodeAt(1)||7));
  g.save();rr(g,x,y,w,h,10);g.clip();
  let gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,A.sky[0]);gr.addColorStop(1,A.sky[1]);g.fillStyle=gr;g.fillRect(x,y,w,h);
  for(let i=0;i<70;i++){g.fillStyle=`rgba(255,255,255,${R()*.6})`;g.fillRect(x+R()*w,y+R()*h*.6,1.5,1.5)}
  // luz principal
  const lx=x+w*(.3+R()*.4),ly=y+h*.32;
  gr=g.createRadialGradient(lx,ly,4,lx,ly,w*.7);gr.addColorStop(0,A.glow+'aa');gr.addColorStop(.25,A.glow+'33');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.lineCap='round';
  if(A.m==='moon'){g.fillStyle='#f4f1e6';g.shadowColor=A.glow;g.shadowBlur=40;g.beginPath();g.arc(lx,ly,34,0,7);g.fill();g.shadowBlur=0;
    g.fillStyle=A.sky[0]+'cc';g.beginPath();g.arc(lx+14,ly-8,30,0,7);g.fill();
    for(let i=0;i<4;i++){g.strokeStyle='#000a';g.lineWidth=2;const bx=x+R()*w,by=y+R()*h*.4;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+6,by-5,bx+12,by);g.quadraticCurveTo(bx+18,by-5,bx+24,by);g.stroke()}}
  if(A.m==='storm'){g.strokeStyle=A.glow;g.shadowColor=A.glow;g.shadowBlur=18;
    for(let k=0;k<3;k++){g.lineWidth=3-k*.7;let px=x+w*(.15+R()*.7),py=y;g.beginPath();g.moveTo(px,py);while(py<y+h*.75){px+=(R()-.5)*30;py+=10+R()*16;g.lineTo(px,py)}g.stroke()}g.shadowBlur=0;
    for(let i=0;i<6;i++){g.fillStyle='#0007';g.beginPath();g.ellipse(x+R()*w,y+R()*h*.25,60+R()*40,14+R()*10,0,0,7);g.fill()}}
  if(A.m==='fire'){gr=g.createLinearGradient(0,y+h,0,y+h*.4);gr.addColorStop(0,A.glow+'cc');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(x,y,w,h);
    g.shadowColor=A.glow;g.shadowBlur=8;for(let i=0;i<55;i++){g.fillStyle=`rgba(255,${120+R()*120|0},40,${.4+R()*.6})`;g.beginPath();g.arc(x+R()*w,y+h*(.25+R()*.75),.8+R()*2.2,0,7);g.fill()}g.shadowBlur=0}
  if(A.m==='runes'){g.strokeStyle=A.glow;g.shadowColor=A.glow;g.shadowBlur=14;g.lineWidth=2;const cx=x+w/2,cy=y+h*.55;
    for(const r of[96,78]){g.beginPath();g.ellipse(cx,cy,r,r*.42,0,0,7);g.stroke()}
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2,px=cx+Math.cos(a)*87,py=cy+Math.sin(a)*87*.42;g.beginPath();g.moveTo(px-4,py-5);g.lineTo(px+4,py);g.lineTo(px-3,py+5);g.stroke()}
    g.beginPath();for(let i=0;i<6;i++){const a=i/5*Math.PI*2*2-Math.PI/2;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*74,cy+Math.sin(a)*74*.42)}g.stroke();g.shadowBlur=0}
  // horizonte negro con su motivo
  g.fillStyle='#050308';g.beginPath();g.moveTo(x,y+h);let hx=x;g.lineTo(x,y+h*.78);
  while(hx<x+w){hx+=20+R()*30;g.lineTo(hx,y+h*(.72+R()*.1))}g.lineTo(x+w,y+h);g.fill();
  if(A.m==='graves')for(let i=0;i<7;i++){const gx=x+10+R()*(w-20),gh=18+R()*26,gw=12+R()*12,gy=y+h*.8;g.fillStyle='#050308';
    if(R()<.4){g.fillRect(gx-2,gy-gh,5,gh);g.fillRect(gx-9,gy-gh*.75,19,5)}else{g.beginPath();g.moveTo(gx-gw/2,gy);g.lineTo(gx-gw/2,gy-gh+gw/2);g.arc(gx,gy-gh+gw/2,gw/2,Math.PI,0);g.lineTo(gx+gw/2,gy);g.fill()}}
  if(A.m==='forest'||A.m==='moon'){const tree=(tx,ty,len,ang,d)=>{if(d<0)return;const ex=tx+Math.cos(ang)*len,ey=ty+Math.sin(ang)*len;g.lineWidth=d*1.6+.6;g.beginPath();g.moveTo(tx,ty);g.lineTo(ex,ey);g.stroke();
      tree(ex,ey,len*.72,ang-.35-R()*.4,d-1);tree(ex,ey,len*.68,ang+.3+R()*.4,d-1)};
    g.strokeStyle='#050308';for(const tx of A.m==='forest'?[x+28,x+w-30,x+w*.25,x+w*.8]:[x+w-36])tree(tx,y+h*.82,26+R()*14,-Math.PI/2+(R()-.5)*.3,5)}
  if(A.m==='moon'){g.fillStyle='#050308';const cx=x+w*.28,by=y+h*.8;g.fillRect(cx-30,by-46,60,46);g.fillRect(cx-40,by-74,18,74);g.fillRect(cx+22,by-64,16,64);
    for(let i=0;i<4;i++)g.fillRect(cx-40+i*6,by-80,4,7);g.beginPath();g.moveTo(cx+18,by-64);g.lineTo(cx+30,by-90);g.lineTo(cx+42,by-64);g.fill()}
  // personaje
  g.save();g.translate(x,y);g.scale(w/300,h/400);drawChar(g,t,col,A.glow);g.restore();
  // niebla y viñeta
  for(let i=0;i<5;i++){gr=g.createRadialGradient(0,0,0,0,0,1);const ex=x+R()*w,ey=y+h*(.78+R()*.2);g.fillStyle='rgba(220,220,240,.07)';g.beginPath();g.ellipse(ex,ey,90+R()*60,10+R()*8,0,0,7);g.fill()}
  gr=g.createRadialGradient(x+w/2,y+h/2,h*.25,x+w/2,y+h/2,h*.85);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000c');g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.restore();
}
function grain(g,Wd,Ht,n,a){for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*a})`;g.fillRect(Math.random()*Wd,Math.random()*Ht,2,2)}}

// ===================== Pasivas de Luz y Oscuridad (23-nov-2026) =====================
// Luz: al llegar a 5 o menos de vida, la carta recibe Bendición. Oscuridad: con 5 o menos de vida, quien la golpea recibe Maldición +1.
// No les afecta a orbe, runa, mártir/fanático ni cartas fijas, ni en el Modo Aventura.
function lopFac(q){if(!q||typeof ADV!=='undefined'&&ADV||T[q.t].fixed||q.t==='Gr'||q.t==='B'||q.t==='F'||q.t==='Mi'||q.t==='Bo')return null;
  if(T[q.t].pac||T[q.t].drg||T[q.t].alb||T[q.t].tox||T[q.t].fur||T[q.t].crm||T[q.t].bos||T[q.t].ena)return null;const f=q.sk||FV(q.c);return f==='blue'||f==='red'?f:null}
function lopBless(q){delete q.bl;delete q.blN;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}q.st='bless';q.stn=1}
// al terminar la jugada (o al empezar un turno): quien pierde vida y se queda en 5 o menos recibe Bendición
function lopEnd(S,b,last){for(const q of b){if(lopFac(q)!=='blue'||q.lsh||HP(q)<=0||HP(q)>5||q.st==='bless')continue;
  const o=S.board.find(z=>z.id===q.id);if(!o||HP(q)>=HP(o))continue;
  lopBless(q);q.lsh=1;/* una vez por partida para cada carta */if(last)last.area=(last.area||[]).concat([{r:q.r,x:q.x,txt:'✨',col:'#ffe27a'}])}}
// Oscuridad: si la carta recibe un golpe y su vida queda en 5 o menos (de ataque o de réplica), el que la golpea recibe Maldición +1
function lopCombat(S,p,d,B,b,losers,AF){const live=z=>z&&!losers.includes(z)&&HP(z)>0,cur=(z,by)=>{if(!live(z)||T[z.t].fixed||z.c===by.c)return false;if(z.st==='curse')z.stn=(z.stn||1)+1;else{z.st='curse';z.stn=1}AF.push({r:z.r,x:z.x,txt:'☠',col:'#b060ff'});return true};
  /* una vez por partida para cada carta (q.lsh) */let n=0;if(lopFac(d)==='red'&&!d.lsh&&B.dHp1<=5&&B.dHp1<B.dHp0&&cur(p,d)){n++;d.lsh=1}if(lopFac(p)==='red'&&!p.lsh&&B.aHp1<=5&&B.aHp1<B.aHp0&&cur(d,p)){n++;p.lsh=1}
  if(n)B.lbl=(B.lbl?B.lbl+' · ':'')+'ÚLTIMA SOMBRA: MALDICIÓN +1';return b}
function lopDesc(t,col){if(col!=='blue'&&col!=='red'||t==='Gr'||t==='B'||t==='F'||T[t].fixed)return'';
  return col==='blue'?'<div class="ab"><span class="ak">Pasiva</span><b>Última luz</b><span class="ad">Cuando recibe daño y su vida queda en 5 o menos, recibe Bendición. Solo una vez por partida.</span></div>':'<div class="ab"><span class="ak">Pasiva</span><b>Última sombra</b><span class="ad">Cuando la golpean y su vida queda en 5 o menos, quien la golpea recibe Maldición +1. Solo una vez por partida.</span></div>'}
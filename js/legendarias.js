// ===================== LEGENDARIAS NUEVAS (una por facción, de David; 3-dic-2026, v666) =====================
// Se carga después de enanos.js y antes de rapido.js (necesita todas las facciones y boOne, enaOk, D8, enaEqd).
// Sf Serafín (Luz) / Serafín Caído (Oscuridad, mismo código) · Lp Líder del Pacto de Sangre · Cs Caballero Supremo (Alba) · Dt Druida Tóxica (Tóxica)
// Kh Karah Furia de Sangre (Furia) · Kz Kurimuzon (Carmesí; Ks = su sombra) · Gb Guardián del Bosque (Gh búho, Gl lobo) · Ae Artificiera Enana · Rv Reina del Vacío (Dragones; Dn = su dragón)
// Enganches: partida.js (resolve: muerte de la Druida; applyMove: legShield, gbBuho = volver a moverse; loses), reglas.js (ORDF usa ORDER_L), enanos.js (enaAtk: Karah; enaEqd: legRed; minas de la Artificiera),
//   aliados.js (casRed: legRed), combate.js (icono 'ctr'), menus.js (legRange), aventura.js (legAI, legAiPlans), escenario.js (galería), cartas.js (precarga).
// Marcas en la pieza: ct = contador de Serafín/Líder (0–4) · kh = daño ganado por Karah (máx. 8) · gf/gfN = forma del Guardián y turnos · svN = turnos de la sombra o el dragón.
Object.assign(T,{
  Sf:{r:6,hp:25,c:1,legW:1,ab:'serafin'},Lp:{r:6,hp:25,c:1,legW:1,pac:1,ab:'liderPac'},Cs:{r:6,hp:25,c:1,legW:1,alb:1,ab:'cabSupremo'},Dt:{r:3,hp:20,c:1,legW:1,tox:1,ab:'druidaTox'},
  Kh:{r:2,hp:25,c:1,legW:1,fur:1,ab:'karah'},Kz:{r:3,hp:15,c:1,legW:1,crm:1,ab:'kurimozon'},Gb:{r:3,hp:25,c:1,legW:1,bos:1,ab:'guardianB'},Ae:{r:4,hp:25,c:1,legW:1,ena:1,ab:'artificiera'},Rv:{r:3,hp:25,c:1,legW:1,drg:1,ab:'reinaVacio'},
  Ks:{r:3,hp:10,c:0,crm:1,fixed:1,tur:1,ab:'sombraKz'},Dn:{r:3,hp:10,c:0,drg:1,fixed:1,tur:1,ab:'dragonVacio'}});
/* las formas del Guardián comparten ataque y vida con él (también con las mejoras del Ascenso) */
for(const[t,a]of[['Gh','guardianH'],['Gl','guardianL']])T[t]={c:0,bos:1,legW:1,ab:a,get r(){return T.Gb.r},get hp(){return T.Gb.hp},set r(v){},set hp(v){}};
const LEGN={red:'Sf',blue:'Sf',pac:'Lp',alb:'Cs',tox:'Dt',fur:'Kh',crm:'Kz',bos:'Gb',ena:'Ae',drg:'Rv'};
if(!FASTD)for(const f in LEGN)T[LEGN[f]].c=0;   /* tablero grande antiguo: los mazos son fijos */
const ORDER_L=ORDER.slice();   /* Luz y Oscuridad con el Serafín (ORDER se queda como estaba: lo usan los presets, la IA y la Aventura) */
for(const[o,t]of[[ORDER_L,'Sf'],[ORDER_P,'Lp'],[ORDER_A,'Cs'],[ORDER_T,'Dt'],[ORDER_F,'Kh'],[ORDER_C,'Kz'],[ORDER_W,'Gb'],[ORDER_E,'Ae'],[ORDER_D,'Rv']]){const i=o.indexOf('B');o.splice(i<0?o.length:i===0?1:i,0,t)}
Object.assign(AIEQ,{Sf:'M',Lp:'M',Cs:'M',Dt:'R',Kh:'M',Kz:'M',Gb:'M',Gh:'M',Gl:'M',Ae:'R',Rv:'M'});   /* M: no se lanzan contra cartas ocultas (runas) */
Object.assign(RANGE,{Dt:3,Gb:3,Gh:3,Gl:3,Ae:3});Object.assign(MVN,{Sf:2,Lp:2,Dt:2,Kz:3,Rv:3,Gh:7,Gl:3});
{const L={Lp:'Líder del Pacto de Sangre',Cs:'Caballero Supremo',Dt:'Druida Tóxica',Kh:'Karah Furia de Sangre',Kz:'Kurimuzon',Ks:'Sombra de Kurimuzon',Gb:'Guardián del Bosque',Gh:'Guardián del Bosque (búho)',Gl:'Guardián del Bosque (lobo)',Ae:'Artificiera Enana',Rv:'Reina del Vacío',Dn:'Dragón del Vacío'};
 for(const c in NAMES){Object.assign(NAMES[c],L);NAMES[c].Sf=c==='red'?'Serafín Caído':'Serafín'}}
{const A=(g,m,fl,s)=>({sky:s||['#080808','#202028'],glow:g,m,fl});
 Object.assign(ART,{Sf:A('#ffe08a','moon','Donde caen sus alas, nadie vuelve a levantarse.'),Lp:A('#ff3a4a','storm','Toda sangre le pertenece.'),Cs:A('#ffd25a','moon','Mientras él brille, ninguno caerá.'),Dt:A('#7dff4a','runes','Cinco gotas bastan.'),
  Kh:A('#ff6a2a','storm','Cada golpe la enfurece más.'),Kz:A('#ff4a6a','moon','Él golpea. Su sombra también.'),Ks:A('#8a2a4a','moon','Recibe lo que iba para él.'),Gb:A('#9dff6a','runes','Búho, lobo o raíz: siempre vigila.'),
  Gh:A('#c8e0ff','moon','Ve desde arriba lo que nadie ve.'),Gl:A('#ffb05a','moon','El bosque también muerde.'),Ae:A('#ffb050','storm','Primero la mina. Después las preguntas.'),Rv:A('#b060ff','storm','El vacío le responde con alas.'),Dn:A('#b060ff','storm','Arde donde ella golpea.')})}
// ---- ayudas ----
const legFac=p=>p.sk||FV(p.c);
const legKind=p=>p.t==='Lp'?'bl':legFac(p)==='red'?'cu':'qm';   // Líder: sangrado · Serafín Caído: maldición · Serafín: quemadura
const legBlessMe=(q,AF)=>{bosBless(q);if(q.st!=='bless'){q.st='bless';q.stn=1}if(AF)AF.push({r:q.r,x:q.x,txt:'✨',col:'#ffe08a'})};
const legMine=(b,c,t)=>b.find(q=>q.t===t&&q.c===c&&HP(q)>0);
// Caballero Supremo (pasiva): mientras está bendecido, −1 al daño que reciben sus aliados a 3 casillas
function legRed(q){try{if(!q||!T[q.t]||T[q.t].fixed)return 0;const b=GMB()||[];return b.some(z=>z.t==='Cs'&&z.c===q.c&&z.id!==q.id&&z.st==='bless'&&HP(z)>0&&cheb(z,q)<=3)?1:0}catch(e){return 0}}
// icono de contador: [valor, texto]; 99 = solo reloj (sombra, dragón, formas)
function legCtr(p){if(!p)return null;if(p.t==='Sf'||p.t==='Lp')return p.ct?[p.ct,`Contador ${p.ct} de 5: al llegar a 5 salta su pasiva`]:null;
  if(p.t==='Ks'||p.t==='Dn'||p.t==='Gh'||p.t==='Gl')return[99,'Turnos que le quedan'];return null}
const legT=p=>p.t==='Ks'?Math.max(1,5-(p.svN||0)):p.t==='Dn'?Math.max(1,3-(p.svN||0)):p.t==='Gh'||p.t==='Gl'?Math.max(1,6-(p.gfN||0)):0;
// contador de Serafín / Líder: +1 cada vez que ataca; al llegar a 5 salta y vuelve a 0
function legCount(p,b,AF,add){p.ct=(p.ct||0)+1;if(p.ct<5){add(`CONTADOR ${p.ct} DE 5`);return}p.ct=0;const k=legKind(p);let n=0;
  if(k==='qm'){for(const z of b)if(z!==p&&z.c===p.c&&!T[z.t].fixed&&HP(z)>0&&cheb(z,p)<=3){bosBless(z);AF.push({r:z.r,x:z.x,txt:'✨',col:'#ffe08a'});n++}add(`LUZ DEL SERAFÍN: BENDICE A ${n}`);return}
  for(const z of boOne(b,b.filter(z=>z.c!==p.c&&!T[z.t].fixed&&!z.air&&HP(z)>0&&cheb(z,p)<=3))){z.rv=true;n++;
    if(k==='cu'){bosCurse(z);AF.push({r:z.r,x:z.x,txt:'☠',col:'#c060ff'})}else{addBl(z,1);AF.push({r:z.r,x:z.x,txt:'🩸+1',col:'#ff2a4a',dmg:1})}}
  add(k==='cu'?`CAÍDA DEL SERAFÍN: MALDICE A ${n}`:`PACTO DE SANGRE: ${n} SANGRAN`)}
// ---- habilidades de golpe ----
Object.assign(BOSAB,{
  csGolpe:(a,d,die)=>{const n=die<=3?1:2;return{add:n,lbl:`ESPADA SUPREMA +${n} · MARCA · BENDICIÓN`}},
  dtGolpe:()=>({add:1,lbl:'SAVIA VENENOSA +1 · VENENO +1'}),
  khGolpe:()=>({add:0,lbl:'GOLPE DE KARAH'}),
  kzGolpe:(a,d)=>d.mk?{add:1,lbl:'CORTE DE KURIMUZON +1 (MARCADO)'}:{add:0,lbl:'CORTE DE KURIMUZON · LO MARCA'},
  gbNormal:()=>({add:0,lbl:'GOLPE DEL GUARDIÁN · BENDICIÓN'}),gbBuho:()=>({add:1,lbl:'PICADO DEL BÚHO +1 · VUELVE A MOVERSE'}),gbLobo:()=>({add:3,lbl:'DENTELLADA +3 · SANGRADO +1'}),
  aeGolpe:(a,d,die)=>die<=3?{add:2,lbl:'CARTUCHO +2 · BOOST'}:{add:2,lbl:'CARTUCHO +2 Y METRALLA · BOOST'},
  rvGolpe:(a,d,die)=>die<=3?{add:1,lbl:'FILO DEL VACÍO +1'}:{add:2,lbl:'FILO DEL VACÍO +2 · QUEMADURA +1'}});
H1AB.push('csGolpe','dtGolpe','khGolpe','kzGolpe','gbNormal','gbBuho','gbLobo','aeGolpe','rvGolpe');
// ---- Kurimuzon: el daño directo del combate (golpe o réplica) lo recibe su sombra ----
function legShield(p,d,B,b,losers){dfShield(p,d,B,b,losers);const go=(z,me)=>{if(z.t!=='Kz')return;const ks=legMine(b,z.c,'Ks');if(!ks||losers.includes(ks))return;const h0=me?B.aHp0:B.dHp0,n=h0-(me?B.aHp1:B.dHp1);if(n<=0)return;
    if(me&&d.t==='B')return;   /* una runa destruye a Kurimuzon: no es daño */
    if(me)B.aHp1=h0;else B.dHp1=h0;const k0=HP(ks);ks.hp=Math.max(0,k0-n);B.lbl=(B.lbl?B.lbl+' · ':'')+`LA SOMBRA RECIBE ${Math.min(n,k0)}`;if(ks.hp<=0)losers.push(ks)};
  go(d,0);go(p,1);B.res=B.aHp1>0&&B.dHp1<=0?'a':B.aHp1<=0&&B.dHp1>0?'d':B.aHp1<=0?'both':'none'}
// ---- efectos después del combate ----
const legFury=k=>{if((k.kh||0)>=10-T.Kh.r)return false;k.kh=(k.kh||0)+1;return true};   // Karah: +1 a su daño base (máx. 10)
function legCombat(S0,p,d,B,b,losers,AF){const live=z=>z&&!losers.includes(z)&&HP(z)>0,ab=B.ab,die=B.die||0,add=t=>{B.lbl=(B.lbl?B.lbl+' · ':'')+t};
  const foe=live(d)&&!T[d.t].fixed;
  if(p.t==='Dt'&&B.dtKill)add('¡VENENO MORTAL!');
  if(ab==='csGolpe'&&live(p))legBlessMe(p,AF);
  if(ab==='csGolpe'&&foe&&d.t!=='Gt'){d.mk=1;d.mkN=0;AF.push({r:d.r,x:d.x,txt:'🎯',col:'#ffd25a'})}   /* v683: también marca */
  if(ab==='dtGolpe'&&foe){const v=addVn(d,1);if(v)AF.push({r:d.r,x:d.x,txt:'☠+1',col:'#7dff4a',dmg:1})}
  for(const k of[p,d])if(k.t==='Kh'&&p.c!==d.c&&(k===d||ab==='khGolpe')&&live(k)&&legFury(k))add(`KARAH: SU DAÑO BASE SUBE A ${T.Kh.r+k.kh}`);   /* v672: al atacar con su habilidad 1 y al ser atacada */
  if(ab==='gbNormal'&&live(p))legBlessMe(p,AF);
  if(ab==='gbLobo'&&foe){addBl(d,1);AF.push({r:d.r,x:d.x,txt:'🩸+1',col:'#ff2a4a',dmg:1})}
  if(ab==='rvGolpe'&&die>=4&&foe){addQm(d,1);AF.push({r:d.r,x:d.x,txt:'🔥+1',col:'#ff8a2a',dmg:1})}
  if(ab==='aeGolpe'){if(live(p))enaGive(p,AF);
    if(die>=4&&B.aHp1>0){let n=0;for(const z of boOne(b,b.filter(z=>z!==d&&z.c===d.c&&z.c!=='boss'&&!T[z.t].fixed&&!z.air&&live(z)&&cheb(z,d)<=1&&!(z.t==='Bo'&&d.t==='Bo')))){const dm=enaEqd(z,1);z.hp=Math.max(0,HP(z)-dm);boSync(b,z);z.rv=true;n++;AF.push({r:z.r,x:z.x,txt:'−'+dm,col:'#ff8a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z)}if(n)add(`METRALLA A ${n} MÁS`)}}
  // Kurimuzon: su sombra se mueve junto al enemigo y hace el mismo daño (sin réplica)
  if(p.t==='Kz'&&d.c!==p.c){const ks=legMine(b,p.c,'Ks'),dealt=B.dHp0-B.dHp1;
    if(ks&&!losers.includes(ks)&&live(d)&&dealt>0){const m=occ(b.filter(z=>z!==ks&&!losers.includes(z)));let best=null,bd=99;for(const[dr,dc]of[[0,0],...D8]){const r=dr||dc?d.r+dr:ks.r,x=dr||dc?d.x+dc:ks.x;if(Math.max(Math.abs(r-d.r),Math.abs(x-d.x))!==1||!enaOk(r,x)||m[r+','+x])continue;const q=cheb({r,x},ks);if(q<bd){bd=q;best=[r,x]}}
      if(best){ks.r=best[0];ks.x=best[1];d.hp=Math.max(0,HP(d)-dealt);B.ev.push({to:'d',v:dealt,fx:'claw'});B.dHp1=d.hp;B.res=B.aHp1>0&&d.hp<=0?'a':B.aHp1<=0&&d.hp>0?'d':B.aHp1<=0?'both':'none';add(`LA SOMBRA GOLPEA: −${dealt}`);if(d.hp<=0)losers.push(d)}
      else add('LA SOMBRA NO TIENE SITIO')}
    if(ab==='kzGolpe'&&live(d)&&!T[d.t].fixed&&!d.mk){d.mk=1;d.mkN=0;AF.push({r:d.r,x:d.x,txt:'🎯',col:'#c060ff'})}}
  // Reina del Vacío: su dragón deja un área de fuego en la casilla del objetivo
  if(p.t==='Rv'&&d.c!==p.c&&POOLW){const dn=legMine(b,p.c,'Dn');if(dn&&cheb(dn,d)<=3&&enaOk(d.r,d.x)){POOLW[d.r+','+d.x]={k:'fire',c:p.c,n:0,hit:{}};add('EL DRAGÓN INCENDIA LA CASILLA');if(live(d)&&!T[d.t].fixed)poolTouch(POOLW,d,[[d.r,d.x]],AF);else AF.push({r:d.r,x:d.x,txt:'🔥',col:'#ff8a2a'})}}
  if((p.t==='Sf'||p.t==='Lp')&&d.c!==p.c&&live(p))legCount(p,b.filter(z=>!losers.includes(z)),AF,add);
  return b.filter(z=>!losers.includes(z))}
{const cc0=crmCombat;crmCombat=function(S0,p,d,B,b,losers,AF){b=cc0.apply(this,arguments);try{return legCombat(S0,p,d,B,b,losers,AF)}catch(e){console.warn(e);return b}}}
// ---- habilidades con objetivo ----
const SPL={legCarga:[1,['h1','atk']],kzSombra:[2,'h2'],rvDragon:[2,'h2']};
Object.assign(SPF,SPL);Object.assign(SPC,SPL);SPEMPTY.push('kzSombra','rvDragon');
// Carga (v670): casillas por las que avanza hasta quedar pegado al enemigo (máx. 3 pasos, en cualquier dirección, sin atravesar cartas ni obstáculos); [] = ya está pegado; null = no llega
function legPath(p,q,b){if(cheb(p,q)<=1)return[];if(p.en)return null;const m=occ(b),seen={[p.r+','+p.x]:1};let lv=[{r:p.r,x:p.x,path:[]}];
  for(let k=0;k<3;k++){const nx=[];for(const c of lv)for(const[dr,dc]of D8){const r=c.r+dr,x=c.x+dc,key=r+','+x;if(seen[key]||m[key]||!enaOk(r,x))continue;seen[key]=1;nx.push({r,x,path:[...c.path,[r,x]]})}
    const end=nx.filter(c=>cheb(c,q)===1).sort((a,z)=>md(a,q)-md(z,q)||md(a,p)-md(z,p))[0];if(end)return end.path;lv=nx}
  return null}
function legTargets(p,b,out){const m=occ(b);
  if(p.t==='Sf'||p.t==='Lp'){if(crmNoAtk(p))return;for(const o of b)if(o.c!==p.c&&!o.air&&HP(o)>0&&(!T[o.t].fixed||o.t==='Bo'||T[o.t].tur)&&cheb(o,p)<=3&&!crmUntargetable(p,o,cheb(o,p))&&legPath(p,o,b))out.push({r:o.r,x:o.x,sp:'legCarga'})}
  if(p.t==='Kz'&&!legMine(b,p.c,'Ks')||p.t==='Rv'&&!legMine(b,p.c,'Dn'))for(const[dr,dc]of D8){const r=p.r+dr,c=p.x+dc;if(enaOk(r,c)&&!m[r+','+c])out.push({r,x:c,sp:p.t==='Kz'?'kzSombra':'rvDragon'})}}
{const st0=spTargets;spTargets=function(p,b){const out=st0(p,b);if(!p||p.zz||!['Sf','Lp','Kz','Rv'].includes(p.t))return out;const o2=[];legTargets(p,b,o2);return out.concat(crmFilter(p,b,o2))}}
const LEGST={qm:'quemadura +1',cu:'maldición',bl:'sangrado +1'};
Object.assign(SPFT,{kzSombra:['👤 Crear la sombra','Crea aquí la Sombra de Kurimuzon (3/10, dura 5 turnos). Recibe el daño directo que le hagan y, cada vez que él golpea, va junto al enemigo y le hace el mismo daño'],
  rvDragon:['🐉 Llamar al dragón','Crea aquí el Dragón del Vacío (3/10, dura 3 turnos). Cada vez que la Reina ataca a un enemigo a 3 casillas o menos del dragón, él deja un área de fuego (quemadura +2) en su casilla']});
{const o=spOptF;spOptF=function(k,p,q){if(!SPL[k])return o(k,p,q);if(k==='legCarga')return['legCarga','⚔ Carga',`Avanza hasta quedar pegado al enemigo y le hace 5 de daño y ${LEGST[legKind(p)]} (sin réplica). Suma 1 al contador · Rango 3`,'1 punto · habilidad 1'];return[k,...SPFT[k],'2 puntos · habilidad 2']}}
{const a0=applySpF;applySpF=function(S0,id,r,x,k,die){const P=SPL[k]?applyLeg(S0,id,r,x,k):a0.apply(this,arguments);
  /* una Carga (Serafín, Líder, Guerrero enano) también es atacar a Karah */
  if((k==='legCarga'||k==='gnCarga')&&P&&P.board){const me=P.board.find(q=>q.id===id),z=P.board.find(q=>q.r===r&&q.x===x);if(me&&z&&z.t==='Kh'&&z.c!==me.c&&HP(z)>0&&legFury(z)&&P.last&&P.last.sp)P.last.sp.txt+=` · Karah sube a ${T.Kh.r+z.kh} de daño`}
  return P}}
function applyLeg(S0,id,r,x,k){POOLW=poolsCopy(S0);const b=S0.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPL[k],AR=[],los=[],nm=z=>N(z.t,legFac(z)),f0=[p.r,p.x];let txt='';p.rv=true;
  if(k==='kzSombra'||k==='rvDragon'){const t=k==='kzSombra'?'Ks':'Dn';b.push({id:t.toLowerCase()+(S0.n||0)+'_'+r+'_'+x,t,c:p.c,sk:t==='Ks'?'crm':'drg',r,x,rv:true,svN:0});AR.push({r,x,txt:t==='Ks'?'👤':'🐉',col:t==='Ks'?'#ff4a6a':'#b060ff'});txt=t==='Ks'?`👤 ${nm(p)} crea su sombra`:`🐉 ${nm(p)} llama al Dragón del Vacío`}
  else{const path=legPath(p,q,b)||[],[lr,lc]=path.length?path[path.length-1]:[p.r,p.x],kd=legKind(p);
    if(lr!==p.r||lc!==p.x){p.r=lr;p.x=lc;p.mv=true;if(vnStep(p)&&HP(p)<=0)los.push(p);else poolTouch(POOLW,p,path,AR)}
    if(!los.includes(p)){let z=q;const ks=q.t==='Kz'&&legMine(b,q.c,'Ks');if(ks)z=ks;   /* Kurimuzon: el golpe lo recibe su sombra */
      if(z.t==='Bo'&&z.c!=='boss')boOne(b,[z]);const dm=enaEqd(z,5);z.rv=true;z.hp=Math.max(0,HP(z)-dm);boSync(b,z);AR.push({r:z.r,x:z.x,txt:'−'+dm,col:'#ff4a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)los.push(z);q.rv=true;
      if(HP(q)>0&&!T[q.t].fixed){if(kd==='qm'){addQm(q,1);AR.push({r:q.r,x:q.x,txt:'🔥+1',col:'#ff8a2a',dmg:1})}else if(kd==='cu'){bosCurse(q);AR.push({r:q.r,x:q.x,txt:'☠',col:'#c060ff'})}else{addBl(q,1);AR.push({r:q.r,x:q.x,txt:'🩸+1',col:'#ff2a4a',dmg:1})}}
      txt=`⚔ ${nm(p)} carga contra ${nm(q)}: −${dm} y ${LEGST[kd]}`;legCount(p,b.filter(w=>!los.includes(w)),AR,t=>{txt+=' · '+t.toLowerCase()})}
    else txt=`${nm(p)} cae antes de llegar`}
  const nb=b.filter(z=>!los.includes(z)),last={from:f0,to:[r,x],battle:null,sp:{k,txt},area:AR};
  const patch=endTurn(S0,nb,last,los,null,!isFinal(S0,cost));patch.pools=POOLW;POOLW=null;return spend(S0,patch,id,cost,mark)}
// ---- Guardián del Bosque: transformaciones (habilidad 2, sobre sí mismo) ----
{const h=['gbFh','🦉 Forma de búho','Se transforma en búho durante 5 turnos: se mueve hasta 7 casillas y su golpe es +1 y puede volver a moverse'],l=['gbFl','🐺 Forma de lobo','Se transforma en lobo durante 5 turnos: se mueve hasta 3 casillas y su golpe es +3 y sangrado +1'],n=['gbFn','🌳 Volver a su forma','Vuelve a su forma normal y se cura +8'];
 Object.assign(SELFAB,{Gb:[h,l],Gh:[l,n],Gl:[h,n]})}
{const as0=applySelf;applySelf=function(S0,id,k){if(!['gbFh','gbFl','gbFn'].includes(k))return as0.apply(this,arguments);
  const b=S0.board.map(q=>({...q})),p=b.find(q=>q.id===id),nm=N('Gb',legFac(p)),AR=[];p.rv=true;let txt;
  if(k==='gbFn'){p.t='Gb';delete p.gf;delete p.gfN;const h0=HP(p);p.hp=Math.min(T.Gb.hp,h0+8);AR.push({r:p.r,x:p.x,txt:'+'+(p.hp-h0),col:'#5dff8a'});txt=`🌳 ${nm} vuelve a su forma y se cura +${p.hp-h0}`}
  else{p.t=k==='gbFh'?'Gh':'Gl';p.gf=1;p.gfN=0;AR.push({r:p.r,x:p.x,txt:k==='gbFh'?'🦉':'🐺',col:'#9dff6a'});txt=k==='gbFh'?`🦉 ${nm} se transforma en búho: mueve 7`:`🐺 ${nm} se transforma en lobo: mueve 3`}
  const last={from:[p.r,p.x],to:[p.r,p.x],battle:null,selfab:{k,txt},area:AR};
  const patch=endTurn(S0,b,last,[],null,!isFinal(S0,2));return spend(S0,patch,id,2,'h2')}}
// ---- al empezar el turno de su dueño: duración de la sombra (5), del dragón (3) y de las formas del Guardián (sus 5 turnos siguientes; v764: al acabarse solas, +3) ----
{const ts0=tickStatus;tickStatus=function(S0,patch,nx){ts0.apply(this,arguments);try{const b=patch.board;if(!b||patch.phase==='over')return;const gone=[];
  for(const q of b){if(q.c!==nx)continue;if(q.t==='Ks'||q.t==='Dn'){q.svN=(q.svN||0)+1;if(q.svN>=(q.t==='Ks'?5:3))gone.push(q)}
    if(q.gf&&(q.t==='Gh'||q.t==='Gl')){q.gfN=(q.gfN||0)+1;if(q.gfN>=6){q.t='Gb';delete q.gf;delete q.gfN;if(HP(q)>0)q.hp=Math.min(T.Gb.hp,HP(q)+3)}}}
  if(gone.length)patch.board=b.filter(q=>!gone.includes(q))}catch(e){console.warn(e)}}}
// el Guardián muerto en otra forma va al cementerio como Guardián
{const sv0=save;save=function(patch){try{if(patch&&patch.dead&&patch.dead.some(d=>d.t==='Gh'||d.t==='Gl'))patch.dead=patch.dead.map(d=>d.t==='Gh'||d.t==='Gl'?{...d,t:'Gb'}:d)}catch(e){}return sv0.apply(this,arguments)}}
// ---- IA ----
function legAI(p,d){const H={Cs:'csGolpe',Dt:'dtGolpe',Kh:'khGolpe',Kz:'kzGolpe',Gb:'gbNormal',Gh:'gbBuho',Gl:'gbLobo',Ae:'aeGolpe',Rv:'rvGolpe'};if(H[p.t])return H[p.t];if(p.t==='Sf'||p.t==='Lp')return null;return undefined}
function legAiPlans(S0,p,b,plans){if(!LEGN||!['Sf','Lp','Kz','Rv','Gb','Gh','Gl'].includes(p.t))return;const on=legOn(),foe=z=>z.c!==p.c&&z.rv&&!T[z.t].fixed&&!z.air&&HP(z)>0,near=n=>b.filter(z=>foe(z)&&cheb(z,p)<=n).length;
  for(const h of spTargets(p,b)){if(!SPL[h.sp]||!spOk(S0,p,h.sp))continue;
    if(h.sp==='legCarga'){const q=b.find(z=>z.r===h.r&&z.x===h.x);if(!q||!q.rv&&T[q.t].fixed)continue;let v=aiSimV(S0,()=>applySp(S0,p.id,h.r,h.x,h.sp,4))+1.2;
      if(on){if(v<100){v+=legState(legKind(p),q)+legCtV(p,b);if(q.c!=='boss'&&HP(q)<=5&&!(q.t==='Kz'&&legMine(b,q.c,'Ks'))&&!T[q.t].fixed&&q.t!=='Bo')v+=5;}
        try{const K=aiKnow(S0),pt=legPath(p,q,b)||[],[lr,lc]=pt.length?pt[pt.length-1]:[p.r,p.x];v+=(aiPos(K,p,lr,lc)-aiPos(K,p,p.r,p.x))*.35}catch(e){}}
      plans.push({s:v,sp:h.sp,id:p.id,r:h.r,x:h.x})}
    else{const c={r:h.r,x:h.x};if(on&&near(5)){
        if(h.sp==='kzSombra'){let s=4+Math.min(3,near(3))*.9+(b.some(z=>foe(z)&&cheb(z,p)<=2)?1:0);s-=b.filter(z=>foe(z)&&cheb(z,c)<=1).length*.3;plans.push({s,sp:h.sp,id:p.id,r:h.r,x:h.x})}
        else{const n=b.filter(z=>foe(z)&&cheb(z,c)<=4).length,hit=b.some(z=>foe(z)&&cheb(z,p)<=4);if(hit){let s=2.6+Math.min(3,n)*.5+(b.some(z=>foe(z)&&cheb(z,p)<=2)?1.4:0)-b.filter(z=>foe(z)&&cheb(z,c)<=1).length*.5;plans.push({s,sp:h.sp,id:p.id,r:h.r,x:h.x})}}}
      else if(!on&&b.some(z=>z.c!==p.c&&!T[z.t].fixed&&cheb(z,p)<=4)){let s=h.sp==='kzSombra'?4.5:3.5;plans.push({s,sp:h.sp,id:p.id,r:h.r,x:h.x})}}}
  if(!on||S0.h2||apOf(S0)<2){if(!on&&p.t==='Gb'&&apOf(S0)>=3&&!S0.h2&&near(4)&&!actedOf(S0,p.id).atk)plans.push({s:2.4,self:'gbFl',id:p.id});return}
  /* Guardián: lobo para pegar, búho para huir o rematar lejos, forma normal para curarse */
  if(['Gb','Gh','Gl'].includes(p.t)){const ac=actedOf(S0,p.id),ap=apOf(S0),miss=T.Gb.hp-HP(p),reach=n=>b.some(z=>foe(z)&&cheb(z,p)<=n);
    for(let i=plans.length-1;i>=0;i--)if(plans[i].id===p.id&&['gbFh','gbFl','gbFn'].includes(plans[i].self))plans.splice(i,1);
    if(p.t!=='Gl'){let s=-1;if(reach(3)&&!ac.atk&&ap>=3)s=3.4;else if(reach(6))s=1.5;if(p.t==='Gb'&&miss>=8)s+=.8;if(p.t==='Gh'&&miss>=8)s-=2;if(s>0)plans.push({s,self:'gbFl',id:p.id})}
    if(p.t!=='Gb'){const h=Math.min(8,miss);let s=h/T.Gb.hp*VAL('Gb')*1.1-(p.t==='Gl'&&reach(4)?Math.max(0,5-(p.gfN||0))*.7:0);if(HP(p)<=8)s+=2;if(h>=6&&s>.4)plans.push({s,self:'gbFn',id:p.id})}
    if(p.t!=='Gh'&&ap>=3&&!ac.mv&&HP(p)<=9)try{const K=aiKnow(S0),o={...p,t:'Gh'},h0=aiPos(K,p,p.r,p.x);let bs=0;for(const t of moves(o,b))bs=Math.max(bs,aiPos(K,o,t.r,t.x)-h0);if(bs>4)plans.push({s:bs*.45,self:'gbFh',id:p.id})}catch(e){}}}
// ===== la IA sabe jugar con y contra las legendarias (v668) =====
const legOn=()=>!window.LEG_IA_OFF||window.LEG_IA_OFF!=='both'&&window.LEG_IA_OFF!==AIC();   // LEG_IA_OFF='red'/'blue': ese bando juega como antes (para comparar en simulaciones)
// lo que vale poner un estado a una carta enemiga
function legState(k,q){if(!q||!q.rv||T[q.t].fixed)return 0;const w=VAL(q.t)/T[q.t].hp*.8;return (k==='bl'?2.2:k==='qm'?1.8:2.4)*w+(q.t==='Cs'&&q.st==='bless'&&k!=='qm'?1.2:0)}
// lo que vale que Serafín/Líder sumen 1 al contador (mucho si con ese ataque salta y pilla a varios)
function legCtV(p,b){const n=p.ct||0,k=legKind(p);if(n<4)return .25+n*.15;let v=0;for(const z of b){if(z===p||T[z.t].fixed||HP(z)<=0||cheb(z,p)>3)continue;
  if(k==='qm'){if(z.c===p.c)v+=.5+(HP(z)<T[z.t].hp?.7:0)+aiCleanV(z)*.6}else if(z.c!==p.c&&!z.air)v+=z.rv?legState(k,z):1}return v}
const legLiveDt=(b,c)=>b.some(z=>z.t==='Dt'&&z.c===c&&HP(z)>0);
const POISON_AB=['dtGolpe','mcAguijon','meMirada','arPicadura','bsMordisco','opZarpa','wpPlaga','szLengua','pvGarra','qtZarpa'],BLEED_AB=['mordisco','sangria','garra','mordida','zarpazo','colmillo','gbLobo'];
{const av0=aiAttackValue;aiAttackValue=function(K,p,d,far){let v=av0.apply(this,arguments);if(!d||!legOn())return v;try{const b=K.b;
  if(d.rv&&d.t==='Ks'){const B=resolve(p,d,aiAbility(p,d),4,far),h=HP(d)-Math.max(0,B.dHp1);return h/10*5+(B.dHp1<=0?2.5:0)}   /* sombra enemiga: quitarle el escudo a Kurimuzon, sin réplica */
  if(d.rv&&d.t==='Dn'){const B=resolve(p,d,aiAbility(p,d),4,far),h=HP(d)-Math.max(0,B.dHp1);return h/10*2+(B.dHp1<=0?2.5*(3-(d.svN||0))/3:0)}
  if(d.t==='F'||d.t==='B'||!d.rv)return v;
  const ab=aiAbility(p,d),B=resolve(p,d,ab,4,far),fx=T[d.t].fixed,dealt=HP(d)-Math.max(0,B.dHp1),w=fx?0:VAL(d.t)/T[d.t].hp*.8,alive=B.dHp1>0;
  /* ---- con ellas ---- */
  if(p.t==='Sf'||p.t==='Lp')v+=legCtV(p,b);
  if(p.t==='Cs'&&p.st!=='bless')v+=.8+.4*K.mine.filter(z=>z.id!==p.id&&!T[z.t].fixed&&cheb(z,p)<=3).length;
  if(p.t==='Kh'&&ab==='khGolpe'){const lf=8-(p.kh||0);if(B.aHp1>0&&lf>0)v+=1.4;if(B.aHp1<=0)v-=(p.kh||0)*1.2}
  if(p.t==='Kz'){const ks=legMine(b,p.c,'Ks');if(ks){const own=HP(p)-Math.max(0,B.aHp1);v+=B.aHp1<=0?VAL(p.t)+5:own/T.Kz.hp*VAL('Kz')*.7;v-=Math.min(own,HP(ks))/10*3;   /* la réplica la paga la sombra */
      if(alive&&!fx){const h1=Math.max(0,B.dHp1-dealt);v+=h1<=0?VAL(d.t)+6-dealt*w:dealt*w}}
    else if(!fx&&alive&&!d.mk)v+=.5}
  if(p.t==='Gb'&&p.st!=='bless'&&HP(p)<T.Gb.hp)v+=.6;if(p.t==='Gh')v+=1;if(ab==='gbLobo'&&alive)v+=2.2*w;
  if(p.t==='Ae'){v+=(p.eq?0:.5)+.5*K.foes.filter(z=>z.rv&&z.id!==d.id&&!T[z.t].fixed&&cheb(z,d)<=1).reduce((a,z)=>a+(HP(z)<=1?6:VAL(z.t)/T[z.t].hp),0)}
  if(p.t==='Rv'&&alive&&!fx){v+=w;const dn=legMine(b,p.c,'Dn');if(dn&&cheb(dn,d)<=3)v+=3.6*w}
  if(T[p.t].tox&&alive&&!fx&&legLiveDt(b,p.c)&&POISON_AB.includes(ab)){const n=d.vn||0;v+=n>=5?0:n===4?VAL(d.t)*.3:n*.35}   /* acercarlo a 5 venenos para la Druida */
  /* ---- contra ellas ---- */
  if(d.t==='Sf'||d.t==='Lp')v+=alive?dealt*(d.ct||0)*.06:(d.ct||0)*.6;
  if(d.t==='Kh'){v+=alive?dealt*.12+dealt*(d.kh||0)*.05-((d.kh||0)<8?.9:0):2+(d.kh||0)*1.2}
  if(d.t==='Kz'){const ks=legMine(b,d.c,'Ks');if(ks){const own=HP(p)-Math.max(0,B.aHp1);v=Math.min(dealt,HP(ks))/10*4+(dealt>=HP(ks)?2:0)-(B.aHp1<=0?VAL(p.t)+5:own/T[p.t].hp*VAL(p.t)*.7)}   /* con sombra no se le hiere: se hiere a la sombra y encima devuelve */
    else v+=alive?.8:2}
  if(d.t==='Cs'&&d.st==='bless')v+=(alive?.5:2)+(BLEED_AB.includes(ab)&&alive?1.5:0);
  if(d.t==='Dt'&&K.mine.some(z=>(z.vn||0)>=4&&!T[z.t].fixed))v+=alive?dealt*.2:3;
  if(d.t==='Gl')v+=dealt*.08;if(d.t==='Ae'||d.t==='Rv')v+=dealt*.06+(alive?0:1)}catch(e){}return v}}
// dónde ponerse: aprovechar sus pasivas y no quedarse a tiro de las del rival
{const ap0=aiPos;aiPos=function(K,p,r,x){let s=ap0.apply(this,arguments);if(!K||!p||T[p.t].fixed||!legOn())return s;try{
  const at={r,x},foes=K.foes,ln=(q)=>{const a=Math.abs(q.r-r),b=Math.abs(q.x-x);return a===0||b===0||a===b};
  if(p.t==='Sf'||p.t==='Lp'){const lined=foes.some(q=>q.rv&&!T[q.t].fixed&&cheb(q,at)<=3&&!actedOf(S,p.id).h1);if(lined)s+=1;
    if((p.ct||0)>=3){const k=legKind(p);s+=.35*(k==='qm'?K.mine:foes).filter(z=>z.id!==p.id&&!T[z.t].fixed&&cheb(z,at)<=3).length}}
  if(p.t==='Cs')s+=.3*Math.min(5,K.mine.filter(z=>z.id!==p.id&&!T[z.t].fixed&&cheb(z,at)<=3).length);
  else if(p.c&&!['Cs'].includes(p.t)){const cs=K.mine.find(z=>z.t==='Cs'&&z.st==='bless');if(cs&&cheb(cs,at)<=3)s+=.35}
  if(p.t==='Dt'||p.t==='Ae'){const tg=foes.filter(z=>z.rv&&!T[z.t].fixed);if(p.t==='Dt'){const v5=tg.filter(z=>(z.vn||0)>=5);if(v5.length)s-=Math.max(0,Math.min(...v5.map(z=>cheb(z,at)))-3)*1.5}
    if(tg.some(z=>cheb(z,at)<=1))s-=.8}
  if(p.t==='Kz'&&legMine(K.b,p.c,'Ks')){const tg=foes.filter(z=>z.rv&&!T[z.t].fixed);if(tg.length)s-=Math.min(...tg.map(z=>cheb(z,at)))*.35}
  if(p.t==='Kh'&&HP(p)>8){const tg=foes.filter(z=>z.rv&&!T[z.t].fixed);if(tg.length)s-=Math.min(...tg.map(z=>cheb(z,at)))*.25}
  if(p.t==='Rv'){const dn=legMine(K.b,p.c,'Dn');if(dn)s-=Math.max(0,cheb(dn,at)-3)*.3}
  /* peligro de las legendarias rivales (poco: con más, la IA se vuelve miedosa y pierde) */
  for(const e of foes){if(!e.rv||e.zz)continue;const dd=cheb(e,at);let hit=0;
    if(e.t==='Sf'||e.t==='Lp'){if(dd<=3){hit=5;s-=.2}if((e.ct||0)>=4&&legKind(e)!=='qm'&&dd<=4)s-=.6}
    else if(e.t==='Dt'){if(dd<=5&&(p.vn||0)>=5)s-=VAL(p.t)*.45;else if(dd<=4&&ln(e))hit=4}
    else if(e.t==='Kh'){if(dd<=2)hit=T.Kh.r+(e.kh||0);if(hit>=HP(p)&&dd<=2){s-=dd===1?VAL(p.t)*.3:VAL(p.t)*.12}else if(hit>5)s-=(hit-4)*.12;hit=0}
    else if(e.t==='Kz'){if(dd<=4&&legMine(K.b,e.c,'Ks'))hit=(T.Kz.r+(p.mk?1:0))*2}
    else if(e.t==='Gl'){if(dd<=6)hit=T.Gb.r+3}else if(e.t==='Gb'||e.t==='Gh'){if(dd<=5)hit=T.Gb.r+1}
    else if(e.t==='Ae'){if(dd<=5)hit=T.Ae.r+2;if(dd<=6&&K.mine.some(z=>z.id!==p.id&&!T[z.t].fixed&&cheb(z,at)<=1))s-=.2}
    else if(e.t==='Rv'){if(dd<=4)hit=T.Rv.r+2}else continue;
    if(hit&&hit>=HP(p))s-=VAL(p.t)*(K.asc?.05:.15)*(K.allIn?.3:1)}}catch(e){}return s}}
// limpiar veneno si el rival tiene Druida Tóxica; bendecir al Caballero Supremo
{const c0=aiCleanV;aiCleanV=function(q){let v=c0.apply(this,arguments);try{if(!legOn()||!S)return v;const n=q.vn||0;if(n>=3&&S.board.some(z=>z.t==='Dt'&&z.c!==q.c&&z.rv))v+=n>=5?VAL(q.t)*.6:n*.5;if(q.t==='Cs'&&q.st!=='bless'&&HP(q)<T.Cs.hp)v+=1.8}catch(e){}return v}}
// estados con habilidad de apoyo (maldición, marca…): quitarle la bendición al Caballero Supremo rival y marcar para Kurimuzon
{const p0=aiPlans;aiPlans=function(S0,K){const L=p0.apply(this,arguments);if(!legOn())return L;try{for(const q of L){if(!(q.hex||q.sp))continue;const z=K.m[q.r+','+q.x];if(!z||!z.rv||z.c===AIC()||z.t!=='Cs'||z.st!=='bless')continue;if(q.hex||['sucu','epApoyo','zkBendice'].includes(q.sp))q.s+=1.5}}catch(e){}return L}}
// v719: con 18 cartas la IA lleva SIEMPRE la legendaria nueva de su facción como 7.ª legendaria (sus formaciones son de 17)
{const a0=aiSetup;aiSetup=function(copy){const out=a0(copy);try{if(ADV||STORY||RIVAL||!FASTD||RAPM||aiSetup._in)return out;const t=LEGN[FV(AIC())];
  if(!t||!T[t].c||out.some(q=>q.t===t))return out;
  /* ya tiene las 18 (sus formaciones normales): cambia una normal repetida por la legendaria nueva */
  if(out.length>=DECK){const nm=out.filter(q=>q.t!=='F'&&!ISLEG(q.t)),cnt={};nm.forEach(q=>cnt[q.t]=(cnt[q.t]||0)+1);const L=nm.filter(q=>cnt[q.t]>1&&q.t!=='D');const pick=(L.length?L:nm);if(pick.length)pick[Math.random()*pick.length|0].t=t;return out}
  {const c=(out[0]&&out[0].c)||'blue',used=new Set(out.map(q=>q.r+','+q.x)),cells=[];
    for(let r=0;r<ROWS;r++)for(let x=0;x<COLS;x++)if(inZone(c,r,x)&&!used.has(r+','+x))cells.push([r,x]);
    /* lo más adelante posible (fila más cercana al rival), en una columna al azar */
    cells.sort((a,b)=>(c==='blue'?a[0]-b[0]:b[0]-a[0])||Math.random()-.5);if(cells.length)out.push({id:c[0]+out.length,c,t,r:cells[0][0],x:cells[0][1]})}}catch(e){console.warn(e)}return out}}
/* v723 (lo pidió David): las formaciones de la IA y los presets se escriben con cartas de la Luz y se pasan a la facción con facT.
   En Dragones el Asesino pasaba a Dragoncillo (no va en el mazo: se quitaba y la IA jugaba con 16-17) y el Guerrero a Draco (tampoco va).
   deckFix(L,f): L = objetos con .t; cambia las cartas que no valen en el mazo de 18 de la facción f (no está en su baraja, no va en mazos,
   pasa de su máximo, más de 7 legendarias o más de 1 orbe) por una normal de la facción que aún quepa (o, si no, una legendaria que falte). */
const DFIXO=f=>({pac:ORDER_P,drg:ORDER_D,alb:ORDER_A,tox:ORDER_T,fur:ORDER_F,crm:ORDER_C,bos:ORDER_W,ena:ORDER_E})[f]||ORDER_L;
function deckFix(L,f){if(!FASTD||RAPM||!L||!L.length)return L;const O=DFIXO(f),cnt={},bad=[];let nl=0,nf=0;
  for(const q of L){const t=facT(q.t,f);const ok=O.includes(t)&&T[t]&&T[t].c>0&&(cnt[t]||0)<T[t].c&&(t!=='F'||!nf)&&(!ISLEG(t)||nl<NLEG);
    if(!ok){bad.push(q);continue}cnt[t]=(cnt[t]||0)+1;if(t==='F')nf++;else if(ISLEG(t))nl++}
  for(const q of bad){const nm=shuffle(O.filter(t=>t!=='F'&&!ISLEG(t)&&T[t].c>(cnt[t]||0))).sort((a,b)=>(cnt[a]||0)-(cnt[b]||0));
    const lg=O.filter(t=>t!=='F'&&ISLEG(t)&&T[t].c>(cnt[t]||0));let t=!nf?'F':nm[0]||(nl<NLEG?lg[0]:null);if(!t)continue;q.t=t;cnt[t]=(cnt[t]||0)+1;if(t==='F')nf++;else if(ISLEG(t))nl++}
  return L}
{const a1=aiSetup;aiSetup=function(copy){const out=a1(copy);try{if(!ADV&&!STORY&&!RIVAL&&FASTD&&!RAPM&&!aiSetup._in)deckFix(out,FV(AIC()))}catch(e){console.warn(e)}return out}}
// ---- textos ----
{const A=(h,n,t)=>`<div class="ab"><span class="ak">${h}</span><b>${n}</b><span class="ad">${t}</span></div>`;
Object.assign(ABDESC,{
  serafin:A('Habilidad 1 · 1 punto · Rango 3','Carga','Avanza hasta quedar pegado a un enemigo a 3 casillas o menos y le hace 5 de daño y quemadura +1 (el Serafín Caído: 5 de daño y maldición). Sin réplica. También si ya está pegado.')+A('Pasiva · Rango 3','Contador','Cada vez que ataca suma 1. Al llegar a 5, Serafín: bendición a todos los aliados a 3 casillas · Serafín Caído: maldición a todos los enemigos a 3 casillas.'),
  liderPac:A('Habilidad 1 · 1 punto · Rango 3','Carga','Avanza hasta quedar pegado a un enemigo a 3 casillas o menos y le hace 5 de daño y sangrado +1. Sin réplica. También si ya está pegado.')+A('Pasiva · Rango 3','Pacto de sangre','Cada vez que ataca suma 1 al contador. Al llegar a 5 pone sangrado a todos los enemigos a 3 casillas.'),
  cabSupremo:A('Habilidad 1 · 1 punto · Rango 1','Espada suprema','Marca. Dado 1–3: +1 y se bendice · 4–6: +2 y se bendice.')+A('Pasiva · Rango 3','Égida','Mientras tiene bendición, todos los aliados a 3 casillas reciben 1 de daño menos.'),
  druidaTox:A('Habilidad 1 · 1 punto · Rango 3','Savia venenosa','+1 de daño y veneno +1.')+A('Pasiva','Veneno mortal','Si el enemigo tiene 5 o más de veneno, su ataque lo mata (no al orbe ni al Boss).'),
  karah:A('Habilidad 1 · 1 punto · Rango 1','Golpe de Karah','Daño base.')+A('Habilidad 2 · Pasiva · Rango 3','Grito Guerrero','Los aliados a 3 casillas o menos +1 de daño.')+A('Pasiva','Furia de sangre','Cada vez que ataca con su habilidad 1 o es atacada, su daño base sube +1 (máximo 10).'),
  kurimozon:A('Habilidad 1 · 1 punto · Rango 1','Corte de Kurimuzon','Si el enemigo está marcado: +1. Si no: daño base y lo marca.')+A('Habilidad 2 · 2 puntos · Rango 1','Sombra','Crea su sombra (3/10) en una casilla pegada, durante 5 turnos (solo 1 en el tablero). Cada vez que él golpea a un enemigo, la sombra va junto a ese enemigo y le hace el mismo daño, sin réplica. El daño directo a Kurimuzon lo recibe la sombra.'),
  sombraKz:A('Automático','Sombra','Recibe el daño directo que le hagan a Kurimuzon. Cuando él golpea, se coloca junto al enemigo y le hace el mismo daño. No recibe réplica y no se mueve a mano. Dura 5 turnos.'),
  guardianB:A('Habilidad 1 · 1 punto · Rango 3','Golpe del guardián','Forma normal: daño base y se bendice. Búho: +1 y puede volver a moverse. Lobo: +3 y sangrado +1.')+A('Habilidad 2 · 2 puntos','Transformación','Búho: se mueve hasta 7. Lobo: se mueve hasta 3. Volver a su forma: se cura +8. Cada transformación dura 5 turnos; si se acaba sola, se cura +3.'),
  guardianH:A('Habilidad 1 · 1 punto · Rango 3','Picado del búho','+1 y puede volver a moverse.')+A('Habilidad 2 · 2 puntos','Transformación','Pasa a lobo, o vuelve a su forma normal y se cura +8. Si la forma se acaba sola, no se cura.'),
  guardianL:A('Habilidad 1 · 1 punto · Rango 3','Dentellada','+3 y sangrado +1.')+A('Habilidad 2 · 2 puntos','Transformación','Pasa a búho, o vuelve a su forma normal y se cura +8. Si la forma se acaba sola, no se cura.'),
  artificiera:A('Habilidad 1 · 1 punto · Rango 3','Cartucho','Recibe Boost. Dado 1–3: +2 al objetivo · 4–6: +2 al objetivo y 1 de daño a los enemigos pegados a él.')+A('Habilidad 2 · 2 puntos · Rango 3','Minas','Área de minas durante 3 turnos: 3 de daño al enemigo de la casilla y 2 a los enemigos pegados, al crearse y al acabar cada turno del rival.'),
  reinaVacio:A('Habilidad 1 · 1 punto · Rango 1','Filo del vacío','Dado 1–3: +1 · 4–6: +2 y quemadura +1.')+A('Habilidad 2 · 2 puntos · Rango 1','Dragón del Vacío','Crea un dragón (3/10) en una casilla pegada, durante 3 turnos (solo 1). Cuando la Reina ataca a un enemigo a 3 casillas o menos del dragón, él deja un área de fuego (quemadura +2) en su casilla.'),
  dragonVacio:A('Automático · Rango 3','Aliento del vacío','Cuando la Reina ataca a un enemigo a 3 casillas o menos de él, deja un área de fuego (quemadura +2) en la casilla del enemigo. No se mueve ni ataca a mano. Dura 3 turnos.')})}
Object.assign(ABH,{cabSupremo:[['csGolpe','⚔ Espada suprema','Marca. Dado 1–3: +1 · 4–6: +2. Se bendice']],druidaTox:[['dtGolpe','☠ Savia venenosa','+1 y veneno +1']],karah:[['khGolpe','🪓 Golpe de Karah','Daño base. Su daño base sube +1 (máx. 10)']],
  kurimozon:[['kzGolpe','🗡 Corte de Kurimuzon','Marcado: +1 · Sin marcar: daño base y lo marca']],guardianB:[['gbNormal','🌳 Golpe del guardián','Daño base y se bendice']],guardianH:[['gbBuho','🦉 Picado del búho','+1 y puede volver a moverse']],guardianL:[['gbLobo','🐺 Dentellada','+3 y sangrado +1']],
  artificiera:[['aeGolpe','💥 Cartucho','Dado 1–3: +2 · 4–6: +2 y 1 a los enemigos pegados. Recibe Boost']],reinaVacio:[['rvGolpe','🗡 Filo del vacío','Dado 1–3: +1 · 4–6: +2 y quemadura +1']]});
Object.assign(ABILA,{serafin:'Mueve 2 · Carga · Contador',liderPac:'Mueve 2 · Carga · Contador de sangre',cabSupremo:'Bendición · −1 de daño a los aliados',druidaTox:'Ataca a 3 · Veneno · Mata con 5',karah:'Su daño crece hasta 10 · Aliados a 3: +1 de daño',kurimozon:'Mueve 3 · Marca · Sombra',sombraKz:'Protege a Kurimuzon',
  guardianB:'Ataca a 3 · Búho · Lobo',guardianH:'Mueve 7 · Vuelve a moverse',guardianL:'Mueve 3 · +3 y sangrado',artificiera:'Ataca a 3 · Metralla · Minas',reinaVacio:'Mueve 3 · Dragón del Vacío',dragonVacio:'Áreas de fuego a 3'});
// el Serafín y el Caído comparten código: cada uno enseña su propio texto (DESC2)
const legDesc=(t,col)=>t!=='Sf'||!(col==='red'||col==='blue')?null:`<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 3</span><b>Carga</b><span class="ad">Avanza hasta quedar pegado a un enemigo a 3 casillas o menos y le hace 5 de daño y ${col==='red'?'maldición':'quemadura +1'}. Sin réplica. También si ya está pegado.</span></div><div class="ab"><span class="ak">Pasiva · Rango 3</span><b>${col==='red'?'Caída del Serafín':'Luz del Serafín'}</b><span class="ad">Cada vez que ataca suma 1 al contador. Al llegar a 5, ${col==='red'?'maldice a todos los enemigos':'bendice a todos los aliados'} a 3 casillas.</span></div>`;
// ---- rango en el tablero ----
function legRange(p){const out=[];if(!p)return out;const a={Sf:['v',3],Lp:['v',3],Cs:['c',3],Kz:['t',1],Rv:['t',1]}[p.t];if(a)out.push({k:p.t==='Sf'&&legKind(p)==='qm'?'c':a[0],c:squareCells(p,a[1])});
  if(p.t==='Sf'||p.t==='Lp')out.push({k:'t',c:squareCells(p,3)});
  return out}
// ---- dibujos ----
for(const n of['Sf_blue','Sf_red','pac_Lp','alb_Cs','tox_Dt','fur_Kh','crm_Kz','crm_Ks','bos_Gb','bos_Gh','bos_Gl','ena_Ae','drg_Rv','drg_Dn']){const[a,z]=n.split('_'),t=a==='Sf'?'Sf':z,f=a==='Sf'?z:a,img=new Image();
  img.onload=()=>{IMGART[t+'_'+f]=img;for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/'+n+'.webp'}

/* v685 (lo pidió David): carta controlada por el Control mental del Brujo: sus habilidades 1 y 2 son gratis y no gastan la habilidad 2 del equipo (CFREE lo leen spend e isFinal) */
{const cfOn=(S0,id,isAb)=>{const p=S0&&S0.board&&S0.board.find(q=>q.id===id);return isAb&&p&&p.ctl&&p.c===S0.turn?1:0};
 const wrap=(fn,isAb)=>function(S0,id,...a){const o=CFREE;CFREE=cfOn(S0,id,isAb(a));try{return fn.call(this,S0,id,...a)}finally{CFREE=o}};
 applyMove=wrap(applyMove,a=>!!a[2]);   /* con habilidad (no golpe normal ni movimiento) */
 applySp=wrap(applySp,()=>true);applySelf=wrap(applySelf,()=>true);if(typeof applyRez==='function')applyRez=wrap(applyRez,()=>true);if(typeof applyHeal==='function')applyHeal=wrap(applyHeal,()=>true)}
let CTLAB=null;   /* golpe elegido para la carta controlada (lo lee aiAbility) */
/* v687 (lo pidió David): IA del Control mental del Brujo.
   ctlBest: lo mejor que puede hacer la carta q si la controla el bando c (golpes contra sus aliados; la réplica que reciba q también le viene bien a c) */
const ctlHitV=(q,d,far,ab)=>{let B;try{B=resolve(q,d,ab||null,4,far)}catch(e){return-9}const dealt=Math.max(0,HP(d)-B.dHp1),kill=B.dHp1<=0;
  let v=d.t==='F'?dealt*1.2+(kill?60:0):dealt/T[d.t].hp*VAL(d.t)*.9+(kill?VAL(d.t)+4:0);if(T[d.t].fixed&&d.t!=='F')v=Math.min(v,1);
  const back=Math.max(0,HP(q)-B.aHp1);v+=back/T[q.t].hp*VAL(q.t)*.6+(B.aHp1<=0?VAL(q.t)*.7+3:0);return v};
function ctlBest(b,q,c){const qc={...q,c,ctl:{o:q.c,n:1}},bb=b.map(z=>z.id===q.id?qc:z);let best=null;
  for(const t of attacks(qc,bb)){const d=bb.find(z=>z.r===t.r&&z.x===t.x);if(!d||d.c===c)continue;
    const abs=[null,...(ABH[T[q.t].ab]||[]).map(h=>h[0]).filter(k=>H1AB.includes(k)||H2AB.includes(k))];
    for(const ab of abs){const v=ctlHitV(qc,d,!!t.far,ab);if(!best||v>best.v)best={v,r:t.r,x:t.x,ab}}}
  return best}
{const p0=aiPlans;aiPlans=function(S0,K){const L=p0.apply(this,arguments);try{
  for(const p of K.mine){if(p.t!=='Bm'||p.zz||!spOk(S0,p,'control'))continue;
    for(const h of spTargets(p,K.b)){if(h.sp!=='control')continue;const q=K.m[h.r+','+h.x];if(!q||!q.rv||T[q.t].fixed)continue;
      const bt=ctlBest(K.b,q,p.c),ok=bt?bt.v:0,f5=Math.min(5,HP(q)),fail=f5/T[q.t].hp*VAL(q.t)*.9+(HP(q)<=5?VAL(q.t)+4:0);
      const v=.5*ok+.5*fail-1.2;if(v>.4)L.push({s:v,sp:'control',id:p.id,r:h.r,x:h.x})}}
  /* carta ya controlada (quedaban puntos): golpear a sus aliados con lo mejor que tenga */
  for(const q of K.mine){if(!q.ctl||actedOf(S0,q.id).atk)continue;const bt=ctlBest(K.b,{...q,c:q.ctl.o},q.c);
    if(bt&&bt.v>0){const d=K.m[bt.r+','+bt.x];for(let i=L.length-1;i>=0;i--)if(L[i].id===q.id&&L[i].atk)L.splice(i,1);CTLAB={id:q.id,r:bt.r,x:bt.x,ab:bt.ab||null};L.push({s:bt.v+1,atk:1,id:q.id,r:bt.r,x:bt.x,p:q,d})}}}catch(e){console.warn(e)}return L}}
{const a0=aiAbility;aiAbility=function(p,d){if(p&&p.ctl&&d&&CTLAB&&CTLAB.id===p.id&&CTLAB.r===d.r&&CTLAB.x===d.x)return CTLAB.ab;return a0.apply(this,arguments)}}
{const am=aiMove;aiMove=function(...a){CTLAB=null;return am.apply(this,a)}}
/* con S.ctlOnly (Control con los últimos puntos) la IA juega la carta controlada: su mejor golpe o habilidad; si no puede, pasa */
{const am=aiMove;aiMove=function(...a){if(typeof S!=='undefined'&&S&&S.ctlOnly&&S.phase==='play'&&mode==='ai'&&S.turn===AIC()){
  const q=S.board.find(z=>z.id===S.ctlOnly);let bt=null;if(q&&q.ctl){let best=null;
    for(const t of attacks(q,S.board)){const d=S.board.find(z=>z.r===t.r&&z.x===t.x);if(!d||d.c===q.c)continue;
      for(const ab of[null,...(ABH[T[q.t].ab]||[]).map(h=>h[0]).filter(k=>H1AB.includes(k)||H2AB.includes(k))]){const v=ctlHitV(q,d,!!t.far,ab);if(!best||v>best.v)best={v,r:t.r,x:t.x,ab}}}bt=best}
  if(bt&&bt.v>0)return save(applyMove(S,q.id,bt.r,bt.x,bt.ab,bt.ab?aiDie():0));return save(passTurn(S))}
  return am.apply(this,a)}}

/* v727 (lo pidió David): Grito Guerrero de Karah (pasiva): los aliados a 4 casillas o menos de ella hacen +1 de daño al golpear y al devolver (por enaAtk, que resolve suma en los dos) */
{const ea0=enaAtk;enaAtk=function(a){let v=ea0.apply(this,arguments);try{if(a&&a.t!=='Kh'&&T[a.t]&&!T[a.t].fixed){const b=GMB()||[];
  if(b.some(z=>z.t==='Kh'&&z.c===a.c&&z.id!==a.id&&HP(z)>0&&cheb(z,a)<=3))v+=1}}catch(e){}return v}}
/* ---- v763 (lo pidió David, 6-dic-2026): la IA usa la Forma de lobo del Cambia Pieles (Pi) y las formas del Guardián del Bosque (Gb)
   para ir a por el rival. Antes solo se transformaban si ya tenían un enemigo encima, y casi nunca. window.BOSF_OFF='red'|'blue'|'both' lo apaga. */
{const la0=legAiPlans;legAiPlans=function(S0,p,b,plans){la0.apply(this,arguments);
  try{const off=window.BOSF_OFF;if(off==='both'||off===p.c||(p.t!=='Pi'&&p.t!=='Gb'))return;
    const ac=actedOf(S0,p.id),ap=apOf(S0),foe=z=>z.c!==p.c&&!T[z.t].fixed&&!z.air&&HP(z)>0&&z.t!=='Bo';
    let d=99;for(const z of b)if(foe(z))d=Math.min(d,cheb(z,p));
    const sa=selfAbs(S0,p),has=k=>sa.some(([x])=>x===k);
    if(p.t==='Pi'&&has('piLobo')&&!ac.mv&&!ac.atk){let s=-1;
      if(d<=1)s=2.2;else if(d<=4&&ap>=3)s=3.6;else if(d<=7&&window.BOSF_FAR)s=1.6;
      if(HP(p)<=4)s-=1.5;if(s>0)plans.push({s,self:'piLobo',id:p.id})}
    if(p.t==='Gb'&&!ac.mv){
      if(has('gbFl')&&d<=6&&(d>1||!ac.atk))if(d<=4||window.BOSF_FAR)plans.push({s:d<=4&&ap>=3?3.6:d<=1?2.6:2.4,self:'gbFl',id:p.id});
      if(window.BOSF_FAR&&has('gbFh')&&d>=7&&d<99&&ap>=3)plans.push({s:2.2,self:'gbFh',id:p.id})}
  }catch(e){}}}
/* ---- v772 (lo pidió David, 6-dic-2026): la IA usa el Polvo de Hada (H2 del Hada Verde, duerme 2 turnos). Antes no lo usaba nunca.
   Vale más cuanto más valiosa es la carta enemiga y si está lo bastante cerca para atacar a alguna de las suyas. window.HVD_OFF='red'|'blue'|'both' lo apaga. */
{const la1=legAiPlans;legAiPlans=function(S0,p,b,plans){la1.apply(this,arguments);
  try{const off=window.HVD_OFF;if(p.t!=='Hv'||off==='both'||off===p.c||!spOk(S0,p,'hvDuerme'))return;
    const mine=b.filter(z=>z.c===p.c&&!T[z.t].fixed&&HP(z)>0);
    for(const h of spTargets(p,b)){if(h.sp!=='hvDuerme')continue;const q=b.find(z=>z.r===h.r&&z.x===h.x);if(!q||q.zz||T[q.t].fixed||HP(q)<=0)continue;
      const reach=(MVN[q.t]||1)+(RANGE[q.t]||1)+1,near=mine.some(z=>cheb(z,q)<=reach),v=VAL(q.t);if(v>=60)continue;
      let s=(window.HVD_K||.18)*v*(near?1:.35)+(near?.8:0)-(q.rv?0:.6)-(HP(q)<=3?1:0);if(s>.6)plans.push({s,sp:'hvDuerme',id:p.id,r:h.r,x:h.x})}
  }catch(e){}}}

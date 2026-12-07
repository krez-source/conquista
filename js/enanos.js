// ===================== INGENIERÍA ENANA (10.ª facción, `ena`, de David; 1-dic-2026) =====================
// Va en su propio archivo (se carga después de bosque.js y antes de rapido.js). Enganches en otros archivos:
//   partida.js: runa 'ena' en resolve, enaAtk (Máquina) en el golpe y la réplica, las torretas no replican (T.tur), dibujos '_ena', loses;
//   aliados.js: casRed resta 1 con Boost; reglas.js: ORDF; rapido.js / jefe.js: las torretas no cuentan como cartas vivas;
//   combate.js: efecto del golpe, icono 🚀 Boost, runa en DESC2; escenario.js: galería; menus.js: portada y rango;
//   aventura.js: IA (enaAI, enaAiPlans); cartas.js: aura; mideck.js: el Médico cura y el Especialista bendice.
// v666 (lo pidió David): la Munición YA NO EXISTE; las habilidades que la daban dan Boost `q.eq/eqN` (3 turnos: −1 al daño recibido, no se acumula).
// Área nueva: Minas (`mina`): al crearse 3 al enemigo de la casilla y 2 a los enemigos pegados; lo mismo al acabar cada turno del rival (3 turnos).
// Torretas (piezas fijas `Tp` pesada 1/3 desde v647 y `Tq` reparadora 0/3, `T.tur`): máx. 2 de cada tipo por bando. Al crearse (v664: ya NO dan Munición) la pesada da Boost
//   a los aliados a 2. Las torretas funcionan todos los turnos sin condiciones (v666): la reparadora cura +2 a los aliados a 2 al acabar el turno de su dueño; la pesada hace 1 a los
//   enemigos a 2 al crearse y al ACABAR cada turno del rival, y además 1 a cada enemigo que entre o se mueva dentro de su alcance (turPatch). Funcionan 3 veces y se autodestruyen (`q.tuN`).
Object.assign(T,{
  Ig:{r:3,hp:20,c:1,ena:1,legW:1,ab:'ingeniero'},Ld:{r:6,hp:25,c:1,ena:1,legW:1,ab:'liderEn'},Md:{r:3,hp:13,c:1,ena:1,legW:1,ab:'medicoEn'},
  Ep:{r:2,hp:13,c:1,ena:1,legW:1,ab:'especialista'},Mq:{r:3,hp:25,c:1,ena:1,legW:1,ab:'maquina'},
  Mz:{r:3,hp:13,c:2,ena:1,ab:'mecanico'},Py:{r:3,hp:12,c:2,ena:1,ab:'piromano'},Fs:{r:3,hp:14,c:2,ena:1,ab:'fusilero'},Fj:{r:2,hp:14,c:2,ena:1,ab:'forjador'},
  Gn:{r:4,hp:15,c:2,ena:1,ab:'guerreroEn'},Bb:{r:12,hp:1,c:2,ena:1,ab:'bombardero'},Df:{r:2,hp:20,c:2,ena:1,ab:'defensor'},
  Tp:{r:1,hp:3,c:0,ena:1,fixed:1,tur:1,ab:'torretaP'},Tq:{r:0,hp:3,c:0,ena:1,fixed:1,tur:1,ab:'torretaR'},
  Dq:{r:2,hp:1,c:0,ena:1,fixed:1,tur:1,ab:'droide'}});   /* v659: droide explosivo del Forjador */
// en los menús salen al revés: Orbe, Runa, legendarias y normales; el Incursor enano es el desactivador D
const ORDER_E=['D','Df','Bb','Gn','Fj','Fs','Py','Mz','Mq','Ep','Md','Ld','Ig','B','F'],LEGE=['Ig','Ld','Md','Ep','Mq','B'];
const EQE={M:'Ld',Ca:'Mq',Ma:'Ig',H:'Md',Br:'Ep',Gr:'Bb',R:'Fs',Es:'Py',A:'Gn',So:'Mz',Te:'Fj',G:'Df'};
EQX.ena=EQE;for(const k in EQE)EQB[EQE[k]]=k;
Object.assign(AIEQ,{Ld:'M',Mq:'Ca',Ig:'G',Md:'H',Ep:'Br',Bb:'Gr',Fs:'R',Py:'R',Gn:'So',Mz:'So',Fj:'So',Df:'G'});
Object.assign(RANGE,{Ld:3,Ep:4,Mq:3,Py:3,Fs:3,Fj:2});Object.assign(MVN,{Ld:2,Ep:2,Mq:2});
EXT.push('Bb');
const ENAN={F:'Orbe Enano',B:'Runa Enana',D:'Incursor Enano',Ig:'Ingeniero Enano',Ld:'Líder Enano',Md:'Médico Enano',Ep:'Especialista Enano',Mq:'Máquina Enana',
  Mz:'Mecánico Enano',Py:'Pirómano Enano',Fs:'Fusilero Enano',Fj:'Forjador Enano',Gn:'Guerrero Enano',Bb:'Bombardero Enano',Df:'Defensor Enano',Tp:'Torreta Pesada',Tq:'Torreta Reparadora',Dq:'Droide Explosivo'};
NAMES.ena={...SALN,...ENAN};for(const c in NAMES)for(const k in ENAN)if(!NAMES[c][k])NAMES[c][k]=ENAN[k];
FACN.ena='Ingeniería Enana';FACS.push(['ena','Ingeniería Enana','btn-ena']);
{const A0=(g,m,fl)=>({sky:['#0c0804','#3a2410'],glow:g,m,fl});
 Object.assign(ART,{Ig:A0('#ffb050','runes','Donde hay una tuerca, hay una torreta.'),Ld:A0('#ffc060','storm','La montaña entera marcha tras él.'),Md:A0('#7dffa0','runes','Remienda acero y carne por igual.'),
  Ep:A0('#ffe08a','moon','Sabe qué pieza falla antes de que falle.'),Mq:A0('#ff9a3a','storm','Cuantas más torretas, más ruge.'),Mz:A0('#ffb050','runes','Un golpe de llave y todo vuelve a disparar.'),
  Py:A0('#ff7a2a','storm','Lo que no se forja, se quema.'),Fs:A0('#e8d0a0','moon','Nunca le falta pólvora.'),Fj:A0('#ff9a3a','runes','Sus droides solo saben correr hacia delante.'),
  Gn:A0('#ffb050','storm','Carga como un yunque que cae.'),Bb:A0('#ff6a2a','storm','Lleva la mina puesta.'),Df:A0('#c8d0e0','moon','Detrás de su escudo cabe todo el clan.'),
  Tp:A0('#ff8a3a','storm','Escupe hierro a todo lo que se mueve.'),Tq:A0('#7dffa0','runes','Tuercas, vendas y vapor.'),Dq:A0('#ff5a2a','storm','Sonríe hasta el final.')})}
// ---- estados ----
const addEq=q=>{if(!q||!T[q.t]||T[q.t].fixed||q.t==='Bo')return false;q.eq=1;q.eqN=0;return true};   // no se acumula: solo reinicia sus 3 turnos
const enaGive=(q,AF)=>{const ok=addEq(q);if(ok&&AF)AF.push({r:q.r,x:q.x,txt:'🚀',col:'#ffb050'});return ok};
const enaEqd=(q,n)=>Math.max(0,n-(typeof legRed==='function'?legRed(q):0));   // daño con el Caballero Supremo (v793: el Boost ya no quita daño)
// ---- área de minas ----
POOLK.mina={n:'Área de minas',col:[.85,.55,.15],fx:()=>{}};
// ---- torretas ----
const ENA_TUR={Tp:1,Tq:1};
/* v660: Bosses de «Derrotar al Boss» y Ascenso (4 piezas `Bo` con la misma vida): cada efecto les pega UNA vez. boOne = de una lista de objetivos deja
   una sola pieza del Boss (la primera); antes iguala las 4 a la vida más baja. boSync = tras el golpe, las 4 se quedan con su vida. El Boss neutral (c:'boss') no cuenta */
const boOne=(b,L)=>{const bo=b.filter(q=>q.t==='Bo'&&q.c!=='boss');if(!bo.length)return L.filter(z=>z.t!=='Bo');const h=Math.min(...bo.map(HP));for(const q of bo)q.hp=h;let y=0;return L.filter(z=>z.t!=='Bo'||z.c!=='boss'&&!y++)};
const boSync=(b,z)=>{if(z.t==='Bo')for(const q of b)if(q.t==='Bo'&&q.c===z.c)q.hp=HP(z)};
const enaTurs=(b,c,t)=>b.filter(q=>ENA_TUR[q.t]&&(!c||q.c===c)&&(!t||q.t===t)&&HP(q)>0);
// Máquina enana (pasiva): +1 de daño base por cada torreta aliada en el tablero
function enaAtk(a){try{if(a&&a.t==='Kh')return a.kh||0;   /* Karah (legendarias.js): daño base ganado */if(!a||a.t!=='Mq')return 0;const b=GMB()||[];return enaTurs(b,a.c).length}catch(e){return 0}}
// efecto al crearse (o reactivarse con el Especialista): v664 ya no da Munición; la pesada da Boost a los aliados a 2 (la reparadora, nada) — v652: alcance 2 otra vez (v648 lo bajó a 1)
function enaInit(tu,b,AF){let n=0;if(tu.t!=='Tp')return 0;for(const z of b)if(z!==tu&&z.c===tu.c&&!T[z.t].fixed&&HP(z)>0&&cheb(z,tu)<=3&&enaGive(z,AF))n++;return n}
// función de la torreta (v647/v648): la reparadora cura +2 a los aliados a 2; la pesada hace 1 (0 con Boost) a los enemigos a 2
function enaFire(tu,b,heal,hurt){let n=0;
  if(tu.t==='Tq'){for(const z of b)if(z.c===tu.c&&!T[z.t].fixed&&HP(z)>0&&HP(z)<T[z.t].hp&&cheb(z,tu)<=3){const h0=HP(z);z.hp=Math.min(T[z.t].hp,h0+2);heal(z,z.hp-h0);n++}}
  else for(const z of boOne(b,b.filter(z=>z.c!==tu.c&&!T[z.t].fixed&&!z.air&&HP(z)>0&&cheb(z,tu)<=3))){const d=enaEqd(z,1);z.hp=Math.max(0,HP(z)-d);boSync(b,z);z.rv=true;hurt(z,d);n++}
  return n}
// ---- Líder enano (pasiva): 1 vez por turno, un enano pegado a él usa su habilidad 2 por 1 punto y sin gastar la del equipo ----
const ENAH2=['igTorreta','epReact','pyFuego','fsMinas','fsPrec','fjDroide','gnCarga','dfMuralla'];
const enaLd=(p,b)=>!!p&&(b||[]).some(z=>z.t==='Ld'&&z.c===p.c&&z.id!==p.id&&HP(z)>0&&cheb(z,p)<=1);
// ---- habilidades de golpe: bonus (lo lee resolve por BOSAB) ----
Object.assign(BOSAB,{
  igGolpe:(a,d,die)=>{const n=die<=3?1:2;return{add:n,lbl:`LLAVE DEL INGENIERO +${n}`}},
  ldGolpe:(a,d,die)=>die<=3?{add:1,lbl:'MARTILLO DEL LÍDER +1'}:{add:2,lbl:'MARTILLO DEL LÍDER +2 · BOOST'},
  mqGolpe:(a,d,die)=>die<=3?{add:0,lbl:'CAÑONAZO · BOOST'}:{add:1,lbl:'CAÑONAZO +1 · BOOST'},
  mzGolpe:()=>({add:1,lbl:'LLAVE INGLESA +1 · BOOST'}),
  pyGolpe:(a,d,die)=>die<=3?{add:0,lbl:'BOTELLA ARDIENTE · QUEMADURA +1'}:{add:1,lbl:'BOTELLA ARDIENTE +1 · QUEMADURA +1'},
  fsGolpe:(a,d,die)=>die<=3?{add:0,lbl:'DISPARO'}:{add:1,lbl:'DISPARO +1 · BOOST'},
  fjGolpe:()=>({add:2,lbl:'MARTILLO DE FORJA +2 · BOOST'}),
  fjArco:()=>({add:2,lbl:'GOLPE EN ARCO +2'}),
  fsPrec:(a,d,die)=>{const n=die<=3?2:3;return{add:n,lbl:`TIRO DE PRECISIÓN +${n}`}},
  gnGolpe:(a,d,die)=>{const n=die<=2?1:die<=4?2:3;return{add:n,lbl:`HACHA ENANA +${n}`}},
  dfGolpe:(a,d,die)=>die<=3?{add:0,lbl:'GOLPE DE ESCUDO'}:{add:1,lbl:'GOLPE DE ESCUDO +1 · BOOST'}});
H1AB.push('igGolpe','ldGolpe','mqGolpe','mzGolpe','pyGolpe','fsGolpe','fjGolpe','gnGolpe','dfGolpe');H2AB.push('fsPrec','fjArco');
// ---- habilidades con objetivo ----
const SPE={igTorreta:[2,'h2'],mdTorreta:[1,'h1'],epApoyo:[1,'h1'],epReact:[2,'h2'],pyFuego:[2,'h2'],fsMinas:[2,'h2'],fsPrec:[2,['h2','atk']],fjDroide:[2,'h2'],gnCarga:[2,['h2','atk']],dfMuralla:[2,'h2']};
Object.assign(SPF,SPE);Object.assign(SPC,SPE);SPEMPTY.push('igTorreta','mdTorreta','pyFuego','fsMinas','fjDroide');
const enaOk=(r,c)=>{if(r<0||c<0||r>=ROWS||c>=COLS)return false;const tt=terr(r,c);return tt!=='barr'&&tt!=='mount'&&tt!=='lake'&&!castleOf(tt)&&!(typeof chestAt==='function'&&!FIELD&&chestAt(r,c))};
/* v648–v653: poner una torreta se recargaba cada 3 turnos (v654 lo quita: enaCd ya no se usa) (p.cdT = turno en que la puso; S.tn cuenta 2 por ronda) */
const enaCd=p=>p.cdT!=null&&((typeof S!=='undefined'&&S&&S.tn)||0)-p.cdT<6;
const D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function enaTargets(p,b,out){const m=occ(b),ally=q=>q.c===p.c&&!T[q.t].fixed&&HP(q)>0,foe=q=>q.c!==p.c&&!T[q.t].fixed&&!q.air&&q.c!=='boss'&&HP(q)>0,myTur=q=>ENA_TUR[q.t]&&q.c===p.c;
  if(p.t==='Ig'&&enaTurs(b,p.c,'Tp').length<2)for(const[r,c]of squareCells(p,1))/* v792 (lo pidió David): torretas a 1 casilla (antes 4) */if(enaOk(r,c)&&!m[r+','+c])out.push({r,x:c,sp:'igTorreta'});
  if(p.t==='Md'&&enaTurs(b,p.c,'Tq').length<2)for(const[r,c]of squareCells(p,1))if(enaOk(r,c)&&!m[r+','+c])out.push({r,x:c,sp:'mdTorreta'});
  if(p.t==='Ep')for(const q of b){if(cheb(q,p)>4)continue;if(ally(q)||foe(q))out.push({r:q.r,x:q.x,sp:'epApoyo'});if(myTur(q))out.push({r:q.r,x:q.x,sp:'epReact'})}
  if(p.t==='Py')for(const[dr,dc]of D8)for(let k=1;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;if(!enaOk(r,c))break;const o=m[r+','+c];if(!o||o.c!==p.c)out.push({r,x:c,sp:'pyFuego'})}
  if(p.t==='Fs')for(const t of attacks(p,b))out.push({r:t.r,x:t.x,sp:'fsPrec'});
  if(p.t==='Ae')for(const[r,c]of squareCells(p,3))if(enaOk(r,c)){const o=m[r+','+c];if(!o||o.c!==p.c)out.push({r,x:c,sp:'fsMinas'})}
  if(p.t==='Df')for(const q of b)if(q.id!==p.id&&(ally(q)||myTur(q)&&HP(q)>0)&&q.t!=='Df'&&q.t!=='Bo'&&!EXT.includes(q.t)&&cheb(q,p)<=3)out.push({r:q.r,x:q.x,sp:'dfMuralla'});
  if(p.t==='Gn')for(const[dr,dc]of D8)for(let k=1;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;if(!enaOk(r,c)&&!(r>=0&&c>=0&&r<ROWS&&c<COLS&&m[r+','+c]))break;const o=m[r+','+c];
    if(o){if((foe(o)||o.t==='Bo'&&o.c!==p.c&&HP(o)>0)&&!crmUntargetable(p,o,k))out.push({r,x:c,sp:'gnCarga'});break}}}
{const st0=spTargets;spTargets=function(p,b){const out=st0(p,b);if(!p||p.zz||!T[p.t]||!T[p.t].ena)return out;const o2=[];enaTargets(p,b,o2);return out.concat(crmFilter(p,b,o2))}}
/* v665 (lo pidió David): 1 vez por turno, UN enano pegado al Líder usa su habilidad 2 por 1 punto y esa NO gasta la habilidad 2 del equipo
   (S.ldU = ya se ha usado este turno). Así en un turno caben 2 habilidades 2: la del Líder (1) y la normal (2). Cada carta, 1 vez por turno */
const enaFree=(S0,p)=>!!p&&!!S0&&!S0.ldU&&enaLd(p,S0.board)&&!actedOf(S0,p.id).h2;
const enaCost=(S0,p,k)=>{const c=(SPE[k]||[2])[0];return ENAH2.includes(k)&&enaFree(S0,p)?Math.max(1,c-1):c};
// tras usar la del Líder: se apunta y la habilidad 2 del equipo queda como estaba (si el turno ya ha pasado, nada)
const enaUse=(S0,P,fr)=>{if(fr&&P&&P.phase!=='over'&&P.turn===S0.turn){P.ldU=1;P.h2=!!S0.h2}return P};
{const t0=turnOver;turnOver=function(S0,patch){const r=t0.apply(this,arguments);patch.ldU=0;return r}}
{const ok0=spOk;spOk=function(S0,p,k){if(ENAH2.includes(k)&&SPC[k]&&p&&S0){if(actedOf(S0,p.id).h2)return false;
  if(enaFree(S0,p)){const o=SPC[k];SPC[k]=[Math.max(1,o[0]-1),o[1]];try{return ok0({...S0,h2:false},p,k)}finally{SPC[k]=o}}}return ok0.apply(this,arguments)}}
Object.assign(SPFT,{igTorreta:['🔧 Torreta Pesada','Coloca una Torreta Pesada (1 de daño, 3 de vida) en una casilla libre pegada a él: da Boost a los aliados a 3 casillas. Dispara al crearse y al acabar cada turno del rival: 1 de daño a los enemigos a 3 casillas. También 1 a cada enemigo que entre o se mueva en su alcance. Dura 3 turnos · Máx. 2'],
  mdTorreta:['🔧 Torreta Reparadora','Coloca una Torreta Reparadora (3 de vida) en una casilla libre pegada a él. Al acabar tu turno cura +2 a los aliados a 3 casillas. Dura 3 turnos · Máx. 2'],
  epApoyo:['✨ Bendición del taller','Aliado: lo bendice y le da Boost · Rango 4'],
  epReact:['⚙ Reactivar torreta','Le da 1 turno más de duración a esta torreta. Si es pesada, además vuelve a dar Boost a los aliados a 3 casillas de ella y a disparar · Rango 4'],
  pyFuego:['🔥 Reguero de fuego','Crea 2 áreas de fuego en línea recta: en esta casilla y en la siguiente (quemadura +2 a los enemigos que las pisen) · Rango 3'],
  fsPrec:['🎯 Tiro de precisión','Dado 1–3: +2 · 4–6: +3 · Rango 3'],
  fsMinas:['💣 Minas','Crea un área de minas durante 3 turnos: 3 de daño al enemigo de la casilla y 2 a los enemigos pegados, al crearse y al acabar cada turno del rival · Rango 3'],
  fjDroide:['🤖 Droide explosivo','Coloca un Droide Explosivo (2/1) en una casilla libre a 2. En cuanto tiene un enemigo a 3 casillas con el camino libre, corre hacia él y explota: 4 de daño y sangrado +1 · Rango 2'],
  gnCarga:['🪓 Carga enana','Carga en línea recta contra el enemigo y le hace 5 de daño (sin réplica) · Rango 3'],
  dfMuralla:['🛡 Muralla de escudo','Durante 3 turnos, todo el daño que reciba este aliado (o torreta) lo recibe el Defensor · Rango 3']});
{const o=spOptF;spOptF=function(k,p,q){if(!SPE[k])return o(k,p,q);const c=enaCost(typeof S!=='undefined'?S:null,p,k),h=[].concat(SPE[k][1]).includes('h2')?2:1,cost=`${c} punto${c>1?'s':''} · habilidad ${h}`;
  if(k==='epApoyo'&&q&&q.c!==p.c)return['epApoyo','☠ Maldición','Enemigo: lo maldice · Rango 3',cost];return[k,...SPFT[k],cost]}}
{const a0=applySpF;applySpF=function(S0,id,r,x,k,die){return SPE[k]?applyEna(S0,id,r,x,k,die):a0.apply(this,arguments)}}
function applyEna(S0,id,r,x,k,die){
  if(k==='fsPrec'){const p0=S0.board.find(z=>z.id===id),fr=enaFree(S0,p0);return enaUse(S0,applyMove(fr?{...S0,ap:apOf(S0)+1}:S0,id,r,x,'fsPrec',die),fr)}
  POOLW=poolsCopy(S0);const b=S0.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),cost=enaCost(S0,S0.board.find(z=>z.id===id),k),fr=ENAH2.includes(k)&&enaFree(S0,S0.board.find(z=>z.id===id)),mark=SPE[k][1],AR=[],los=[],rm=[],nm=z=>N(z.t,z.sk||FV(z.c));let txt='';
  const hurt=(z,n)=>{z.rv=true;z.hp=Math.max(0,HP(z)-n);AR.push({r:z.r,x:z.x,txt:'−'+n,col:'#ff8a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0&&!los.includes(z))los.push(z)};
  const heal=(z,n)=>AR.push({r:z.r,x:z.x,txt:'+'+n,col:'#5dff8a'}),hurtF=(z,n)=>{AR.push({r:z.r,x:z.x,txt:'−'+n,col:'#ff8a3a',dmg:1,dead:HP(z)<=0,t:z.t,c:z.c});if(HP(z)<=0&&!los.includes(z))los.push(z)};
  p.rv=true;
  if(k==='igTorreta'||k==='mdTorreta'){const t=k==='igTorreta'?'Tp':'Tq',tu={id:'tu'+(S0.n||0)+'_'+r+'_'+x,t,c:p.c,sk:'ena',r,x,rv:true,tuN:0};b.push(tu);p.cdT=S0.tn||0;
    AR.push({r,x,txt:'🔧',col:'#ffb050'});const n=enaInit(tu,b,AR),sh=t==='Tp'?enaFire(tu,b,heal,hurtF):0;txt=`🔧 ${nm(p)} coloca una ${ENAN[t]}${n?` · ${n} aliado${n>1?'s':''} con Boost`:''}${sh?` · dispara a ${sh} enemigo${sh>1?'s':''}`:''}`}
  if(k==='epApoyo'){if(q.c===p.c){bosBless(q);enaGive(q,AR);AR.push({r,x,txt:'✨',col:'#ffe08a'});txt=`✨ ${nm(p)} bendice a ${nm(q)} y le da Boost`}
    else{bosCurse(q);q.rv=true;AR.push({r,x,txt:'☠',col:'#c060ff'});txt=`☠ ${nm(p)} maldice a ${nm(q)}`}}
  if(k==='epReact'){const n=enaInit(q,b,AR);if(q.t==='Tp')enaFire(q,b,heal,hurtF);q.tuN=(q.tuN||0)-1;   /* v657: +1 turno de duración */AR.push({r,x,txt:'⚙',col:'#ffb050'});txt=`⚙ ${nm(p)} reactiva la ${ENAN[q.t]}${n?`: ${n} aliado${n===1?'':'s'} con Boost`:''} · dura 1 turno más`}
  if(k==='fjDroide'){b.push({id:'dq'+(S0.n||0)+'_'+r+'_'+x,t:'Dq',c:p.c,sk:'ena',r,x,rv:true});AR.push({r,x,txt:'🤖',col:'#ff8a3a'});txt=`🤖 ${nm(p)} crea un Droide Explosivo`}
  if(k==='fsMinas'){POOLW[r+','+x]={k:'mina',c:p.c,n:0,hit:{}};let n=0;
    for(const z of boOne(b,b.filter(z=>z.c!==p.c&&!T[z.t].fixed&&!z.air&&HP(z)>0&&cheb(z,{r,x})<=1).sort((u,v)=>cheb(u,{r,x})-cheb(v,{r,x})))){hurt(z,enaEqd(z,z.r===r&&z.x===x?3:2));boSync(b,z);n++}
    if(!q||q.c===p.c)AR.push({r,x,txt:'💣',col:'#ffb050'});txt=`💣 ${nm(p)} siembra minas${n?`: ${n} enemigo${n>1?'s':''} herido${n>1?'s':''}`:''}`}
  if(k==='pyFuego'){const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),okC=([a,c])=>enaOk(a,c)&&!(a===p.r&&c===p.x);
    /* v654: siempre 2 áreas: la casilla elegida y la siguiente en la línea; si esa no vale (muro, obstáculo, borde), la de antes; si tampoco, una de los lados */
    const sec=[[r+dr,x+dc],[r-dr,x-dc],[r+dc,x-dr],[r-dc,x+dr]].find(okC),cells=[[r,x],...(sec?[sec]:[])];
    for(const[a,c]of cells){POOLW[a+','+c]={k:'fire',c:p.c,n:0,hit:{}};const z=b.find(w=>w.r===a&&w.x===c);if(z&&z.c!==p.c)poolTouch(POOLW,z,[[a,c]],AR);else AR.push({r:a,x:c,txt:'🔥',col:'#ff8a2a'})}
    txt=`🔥 ${nm(p)} prende un reguero de fuego`}
  if(k==='dfMuralla'){for(const z of b)if(z.df===p.id){delete z.df;delete z.dfN}q.df=p.id;q.dfN=0;AR.push({r,x,txt:'🛡',col:'#c8d0e0'});txt=`🛡 ${nm(p)} protege a ${nm(q)}: recibirá su daño`}
  if(k==='gnCarga'){const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),lr=r-dr,lc=x-dc;if(lr!==p.r||lc!==p.x){p.r=lr;p.x=lc;p.mv=true;if(vnStep(p)&&HP(p)<=0)los.push(p);else poolTouch(POOLW,p,[[lr,lc]],AR)}
    if(!los.includes(p))hurt(q,enaEqd(q,5));txt=`🪓 ${nm(p)} carga contra ${nm(q)}: −${enaEqd(q,5)}`}
  const nb=b.filter(z=>!los.includes(z)&&!rm.includes(z)),last={from:[S0.board.find(z=>z.id===id).r,S0.board.find(z=>z.id===id).x],to:[r,x],battle:null,sp:{k,txt},area:AR};
  const patch=endTurn(S0,nb,last,los,null,!isFinal(S0,cost));patch.pools=POOLW;POOLW=null;return enaUse(S0,spend(S0,patch,id,cost,mark),fr)}
// ---- Defensor (v675, lo pidió David): Muralla de escudo: todo el daño del aliado elegido (q.df = id del Defensor, 3 turnos q.dfN) lo recibe él ----
// En combate: dfShield (llamado desde legShield). Lo demás: se comparan las vidas en endTurn (jugadas) y tickStatus (estados, minas, torretas). Torreta Pesada y droide: dfTo.
const dfOf=(q,b)=>q&&q.df?b.find(z=>z.id===q.df&&z.t==='Df'&&z.c===q.c&&HP(z)>0):null;
const dfTo=(q,b)=>dfOf(q,b)||q;
function dfShield(p,d,B,b,losers){const go=(z,me)=>{if(EXT.includes(z.t)||z.t==='Kz'&&b.some(w=>w.t==='Ks'&&w.c===z.c&&HP(w)>0))return;const g=dfOf(z,b);if(!g||g===p||g===d||losers.includes(g))return;
    const h0=me?B.aHp0:B.dHp0,n=h0-(me?B.aHp1:B.dHp1);if(n<=0||me&&d.t==='B')return;
    if(me)B.aHp1=h0;else B.dHp1=h0;const k0=HP(g);g.hp=Math.max(0,k0-n);g.rv=true;B.lbl=(B.lbl?B.lbl+' · ':'')+`EL DEFENSOR RECIBE ${Math.min(n,k0)}`;if(g.hp<=0)losers.push(g)};
  go(d,0);go(p,1);B.res=B.aHp1>0&&B.dHp1<=0?'a':B.aHp1<=0&&B.dHp1>0?'d':B.aHp1<=0?'both':'none'}
// devuelve la vida perdida a los protegidos y se la quita a su Defensor. old = cartas antes; b = tablero nuevo (se cambia); los = caídos (se cambia); hit(z,n) = aviso
function dfMove(old,b,los,hit){for(const o of old){if(!o.df)continue;const g=b.find(z=>z.id===o.df&&z.t==='Df'&&z.c===o.c&&HP(z)>0);if(!g)continue;let z=b.find(q=>q.id===o.id);const di=los.findIndex(q=>q.id===o.id),n=HP(o)-(z?HP(z):di>=0?0:HP(o));if(n<=0||!z&&di<0||EXT.includes(o.t))continue;
    if(!z){z=los[di];los.splice(di,1);b.push(z);const m=occ(b.filter(q=>q!==z));if(m[z.r+','+z.x]){const c=D8.map(([a,c2])=>[z.r+a,z.x+c2]).find(([r,x])=>enaOk(r,x)&&!m[r+','+x]);if(c){z.r=c[0];z.x=c[1]}}}
    z.hp=HP(o);const k0=HP(g);g.hp=Math.max(0,k0-n);g.rv=true;hit(g,Math.min(n,k0));if(g.hp<=0){los.push(g);b.splice(b.indexOf(g),1)}}}
{const e0=endTurn;endTurn=function(S0,nb,last,losers,...r){try{if(nb&&losers&&S0.board.some(q=>q.df)){nb=nb.map(q=>({...q}));const L=losers.slice();dfMove(S0.board,nb,L,(g,n)=>{if(last)(last.area=last.area||[]).push({r:g.r,x:g.x,txt:'🛡−'+n,col:'#c8d0e0',dmg:1,...(g.hp<=0?{dead:true,t:g.t,c:g.c}:{})})});losers=L}}catch(e){console.warn(e)}return e0.call(this,S0,nb,last,losers,...r)}}
{const t0=tickStatus;tickStatus=function(S0,patch,nx){const old=(patch.board||[]).map(q=>({...q})),D0=patch.dead,ph=patch.phase,pw=patch.winner,py=patch.why,res=t0.apply(this,arguments);try{if(!old.some(q=>q.df)||!patch.board||ph==='over')return res;
  const b=patch.board.map(q=>({...q})),D=(patch.dead||S0.dead||[]).slice(),n0=(D0||S0.dead||[]).length,los=old.filter(o=>!b.some(q=>q.id===o.id)&&D.slice(n0).some(d=>d.t===o.t)).map(q=>({...q,hp:0})),was=los.slice(),fx=(patch.tickFx&&patch.tickFx.list)||[];
  dfMove(old,b,los,(g,n)=>fx.push({r:g.r,x:g.x,v:-n,t:g.t,c:g.c,dead:g.hp<=0}));
  for(const z of was)if(!los.includes(z)){const i=D.findIndex((d,k)=>k>=n0&&d.t===z.t&&d.c===(z.ctl?z.ctl.o:z.c));if(i>=0)D.splice(i,1);for(const f of fx)if(f.dead&&f.r===z.r&&f.x===z.x&&f.t===z.t)f.dead=false}
  for(const z of los)if(!was.includes(z))D.push({t:z.t,c:z.ctl?z.ctl.o:z.c,...(z.sk?{sk:z.sk}:{})});
  if(D.length!==(patch.dead||S0.dead||[]).length||los.length!==was.length||was.some(z=>!los.includes(z)))patch.dead=D;
  for(const q of b)if(q.df&&q.c===nx){q.dfN=(q.dfN||0)+1;if(q.dfN>=3){delete q.df;delete q.dfN}}
  for(const q of b)if(q.df&&!dfOf(q,b)){delete q.df;delete q.dfN}
  patch.board=b;if(fx.length&&!patch.tickFx)patch.tickFx={n:patch.n||((S0.n||0)+1),list:fx};
  if(patch.phase==='over'&&was.some(z=>!los.includes(z))){patch.phase=ph||'play';patch.winner=pw===undefined?null:pw;patch.why=py===undefined?null:py}
  if(patch.phase!=='over')for(const c of[nx,other(nx)]){const lo=loses(c,b);if(lo){patch.phase='over';patch.winner=other(c);patch.why=`${CN[c]} ${lo}`;break}}}catch(e){console.warn(e)}return res}}
// IA: golpear a un protegido es golpear a su Defensor
{const av0=aiAttackValue;aiAttackValue=function(K,p,d,far){try{if(d&&d.rv&&(!T[d.t].fixed||ENA_TUR[d.t])){const g=dfOf(d,K.b);if(g&&!EXT.includes(p.t)){const B=resolve(p,d,aiAbility(p,d),4,far),n=HP(d)-Math.max(0,B.dHp1),own=HP(p)-Math.max(0,B.aHp1);return(n>=HP(g)?VAL('Df')+6:n/T.Df.hp*VAL('Df')*.8)-(B.aHp1<=0?VAL(p.t)+5:own/T[p.t].hp*VAL(p.t)*.7)}}}catch(e){}return av0.apply(this,arguments)}}
// ---- Médico enano: resucita (1 vez por partida) y la carta vuelve con Boost ----
{const c0=canRez;canRez=function(S0,h){if(h&&h.t==='Md'){if(actedOf(S0,h.id).h2)return false;if(enaFree(S0,h))return apOf(S0)>=1&&c0({...S0,h2:false,ap:apOf(S0)+1},{...h,t:'H'});return c0(S0,{...h,t:'H'})}return c0(S0,h)}}
{const a0=applyRez;applyRez=function(S0,hid,t){const h=S0.board.find(q=>q.id===hid),fr=h&&h.t==='Md'&&enaFree(S0,h),P=enaUse(S0,fr?a0.call(this,{...S0,ap:apOf(S0)+1},hid,t):a0.apply(this,arguments),fr);   /* v665: cuesta 1 si es la del Líder */
  try{if(h&&h.t==='Md'&&P&&P.board){const ids=new Set(S0.board.map(q=>q.id)),np=P.board.find(q=>!ids.has(q.id)&&q.c===h.c);if(np){addEq(np);if(P.last)(P.last.area=P.last.area||[]).push({r:np.r,x:np.x,txt:'🚀',col:'#ffb050'})}}}catch(e){console.warn(e)}return P}}
// ---- efectos de los golpes (después del combate; va detrás de los del Bosque) ----
function enaCombat(S0,p,d,B,b,losers,AF){const live=z=>z&&!losers.includes(z)&&HP(z)>0,ab=B.ab,die=B.die||0,add=t=>{B.lbl=(B.lbl?B.lbl+' · ':'')+t};
  if(live(p)){
    if((ab==='ldGolpe'||ab==='fsGolpe'||ab==='dfGolpe')&&die>=4||['mqGolpe','mzGolpe','fjGolpe'].includes(ab))enaGive(p,AF)}
  /* v703: Golpe en arco del Forjador: daño base +2 también a los enemigos de los lados del objetivo */
  if(ab==='fjArco'){const dr=d.r-p.r,side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]];let n=0;
    for(const[a1,a2]of side){const z=b.find(q=>q.r===d.r+a1&&q.x===d.x+a2);if(!z||z.c===p.c||T[z.t].fixed||!live(z))continue;
      const dm=enaEqd(z,Math.max(0,ATK(p.t,true)+2));z.hp=Math.max(0,HP(z)-dm);z.rv=true;n++;
      AF.push({r:z.r,x:z.x,txt:'−'+dm,col:'#ff8a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z)}
    if(n)add(`Y ${n} A LOS LADOS`)}
  if(ab==='pyGolpe'&&live(d)&&!T[d.t].fixed){addQm(d,1);AF.push({r:d.r,x:d.x,txt:'🔥+1',col:'#ff8a2a',dmg:1})}
  // Mecánico (pasiva): al golpear a un enemigo activa las torretas aliadas a 4 casillas de él (v789; antes 2)
  if(p.t==='Mz'&&live(p)&&d.c!==p.c){let n=0;for(const tu of enaTurs(b,p.c))if(cheb(tu,p)<=3&&!losers.includes(tu)){n++;
      enaFire(tu,b,(z,v)=>AF.push({r:z.r,x:z.x,txt:'+'+v,col:'#5dff8a'}),(z,v)=>{AF.push({r:z.r,x:z.x,txt:'−'+v,col:'#ff8a3a',dmg:1,dead:HP(z)<=0,t:z.t,c:z.c});if(HP(z)<=0&&!losers.includes(z))losers.push(z)})}
    if(n)add(`ACTIVA ${n} TORRETA${n>1?'S':''}`)}
  // Runa Enana: al destruirse da Boost a los aliados a 2 (el desactivador lo anula)
  if(d.t==='B'&&d.sk==='ena'&&B.dHp1<=0&&!DSX(p)){let n=0;for(const z of b)if(z!==d&&z.c===d.c&&live(z)&&cheb(z,d)<=2&&enaGive(z,AF))n++;add(`LA RUNA ENANA ARMA A ${n}`)}
  // Bombardero: al explotar da Boost a los aliados a 2 (desactivado, nada)
  {const bb=p.t==='Bb'?p:d.t==='Bb'&&!DSX(p)?d:null;if(bb){let n=0;for(const z of b)if(z!==bb&&z.c===bb.c&&live(z)&&cheb(z,bb)<=2&&enaGive(z,AF))n++;if(n)add(`ARMA A ${n} ALIADO${n>1?'S':''}`)}}
  return b.filter(z=>!losers.includes(z))}
{const cc0=crmCombat;crmCombat=function(S0,p,d,B,b,losers,AF){b=cc0.apply(this,arguments);try{return enaCombat(S0,p,d,B,b,losers,AF)}catch(e){console.warn(e);return b}}}
// ---- al empezar el turno de 'nx': el Boost cuenta sus turnos; las torretas y las minas del otro bando funcionan ----
{const ts0=tickStatus;tickStatus=function(S0,patch,nx){ts0.apply(this,arguments);try{enaTick(S0,patch,nx)}catch(e){console.warn(e)}}}
function enaTick(S0,patch,nx){let b=patch.board;if(!b||patch.phase==='over')return;const fx=(patch.tickFx&&patch.tickFx.list)||[],dead=[],gone=[];
  const kill=z=>{if(HP(z)<=0&&!dead.includes(z))dead.push(z)};
  for(const tu of b.filter(q=>ENA_TUR[q.t]&&(q.t==='Tp'?q.c===nx:q.c!==nx)&&HP(q)>0)){   /* v656: Pesada al acabar el turno del rival */
    enaFire(tu,b,(z,v)=>fx.push({r:z.r,x:z.x,v}),(z,v)=>{fx.push({r:z.r,x:z.x,v:-v,t:z.t,c:z.c,dead:HP(z)<=0});kill(z)});
    tu.tuN=(tu.tuN||0)+1;if(tu.tuN>=3)gone.push(tu)}   /* v655: funcionan 3 veces (v648–v654 eran 2) */
  for(const q of b){if(q.c!==nx)continue;
    if(q.eq){q.eqN=(q.eqN||0)+1;if(q.eqN>=3){delete q.eq;delete q.eqN}}}
  const PL=patch.pools||S0.pools||{};
  for(const key in PL){const pl=PL[key];if(!pl||pl.k!=='mina'||pl.c!==nx)continue;   /* v649: al acabar el turno del rival (empieza el del dueño) */const[r,c]=key.split(',').map(Number);
    for(const z of boOne(b,b.filter(z=>z.c!==pl.c&&!T[z.t].fixed&&!z.air&&HP(z)>0&&!dead.includes(z)&&cheb(z,{r,x:c})<=1).sort((u,v)=>cheb(u,{r,x:c})-cheb(v,{r,x:c})))){const d=enaEqd(z,z.r===r&&z.x===c?3:2);z.hp=Math.max(0,HP(z)-d);boSync(b,z);fx.push({r:z.r,x:z.x,v:-d,t:z.t,c:z.c,dead:z.hp<=0});kill(z)}}
  if(fx.length&&!patch.tickFx)patch.tickFx={n:patch.n||((S0.n||0)+1),list:fx};
  if(gone.length||dead.length){patch.board=b.filter(q=>!gone.includes(q)&&!dead.includes(q));
    if(dead.length){patch.dead=[...(patch.dead||S0.dead||[]),...dead.map(q=>({t:q.t,c:q.ctl?q.ctl.o:q.c,...(q.sk?{sk:q.sk}:{})}))];
      for(const c of[nx,other(nx)]){if(patch.phase==='over')break;const lo=loses(c,patch.board);if(lo){patch.phase='over';patch.winner=other(c);patch.why=`${CN[c]} ${lo}`}}}}}
// ---- v659: Droide Explosivo (`Dq`, habilidad 2 del Forjador) ----
// Salta SOLO tras cada jugada de cualquiera (en save): si tiene un enemigo a 3 pasos (8 direcciones, sin atravesar cartas ni obstáculos) va y explota.
// droGoal: enemigo más cercano que alcanza (a igualdad, el de menos vida) y el camino; no ve runas, orbe, torretas ni al Boss neutral
function droGoal(dq,b){const m={};for(const q of b)if(q!==dq)m[q.r+','+q.x]=q;const seen={[dq.r+','+dq.x]:1};let front=[{r:dq.r,x:dq.x,path:[[dq.r,dq.x]]}];
  for(let k=1;k<=3;k++){const nx=[],hits=[];
    for(const f of front)for(const[dr,dc]of D8){const r=f.r+dr,x=f.x+dc,key=r+','+x;if(seen[key]||!enaOk(r,x))continue;const o=m[key];
      if(o){if(o.c!==dq.c&&o.c!=='boss'&&!T[o.t].fixed&&!o.air&&HP(o)>0&&!crmUntargetable(dq,o,1)){seen[key]=1;hits.push({q:o,path:[...f.path,[r,x]]})}continue}
      seen[key]=1;nx.push({r,x,path:[...f.path,[r,x]]})}
    if(hits.length)return hits.sort((u,v)=>HP(u.q)-HP(v.q))[0];front=nx}
  return null}
function droPatch(P){if(!P||!S||S.phase!=='play')return;
  /* torretas y droides destruidos no van al cementerio: ni se resucitan ni cuentan como bajas */
  if(P.dead){const k0=P.dead.length;P.dead=P.dead.filter(d=>!(T[d.t]&&T[d.t].tur));if(P.last&&P.last.nl)P.last.nl=Math.max(0,P.last.nl-(k0-P.dead.length))}
  if(!P.board||P.phase==='over')return;
  for(let n=0;n<12;n++){let g=null,dq=null;for(const q of P.board)if(q.t==='Dq'&&HP(q)>0&&(g=droGoal(q,P.board))){dq=q;break}
    if(!g)break;const z0=g.q;if(z0.t!=='Bo')g.q=dfTo(g.q,P.board);const z={...g.q},d=enaEqd(z,4);if(z.t==='Bo')z.hp=Math.min(...P.board.filter(q=>q.t==='Bo'&&q.c===z.c).map(HP));z.hp=Math.max(0,HP(z)-d);z.rv=true;const zb=z0===g.q?z:{...z0,rv:true};if(HP(zb)>0)addBl(zb,1);   /* protegido por el Defensor: el daño para él, el sangrado no */
    P.board=P.board.filter(q=>q!==dq).map(q=>q===g.q?z:q===z0?zb:q).filter(q=>q!==z||z.hp>0);
    if(z.t==='Bo')P.board=P.board.map(q=>q.t==='Bo'&&q!==z&&q.c===z.c?{...q,hp:z.hp}:q);
    if(P.last){P.last.area=[...(P.last.area||[]),{r:z.r,x:z.x,txt:'🤖💥 −'+d+(z.hp>0?' 🩸+1':''),col:'#ff6a2a',dmg:1,...(z.hp<=0?{dead:true,t:z.t,c:z.c}:{})}];
      P.last.droids=[...(P.last.droids||[]),{path:g.path}]}
    if(z.hp<=0){const nl=P.last&&P.last.nl||0,D=[...(P.dead||S.dead||[])];D.splice(D.length-nl,0,{t:z.t,c:z.ctl?z.ctl.o:z.c,...(z.sk?{sk:z.sk}:{})});P.dead=D;   /* antes de las del combate (son las últimas) */
      const lo=loses(z.c,P.board);if(lo){P.phase='over';P.winner=other(z.c);P.why=`${CN[z.c]} ${lo}`;break}}}}
/* v666: Torreta Pesada: cada enemigo que entra en su alcance (2) o se mueve dentro de él recibe 1 (−1 con Boost), una vez por movimiento y torreta;
   cuenta también si lo atraviesa o si lo empujan. La torreta tiene que estar ya puesta antes de esa jugada */
function turPatch(P){if(!P||!P.board||P.phase==='over'||!S||!S.board||S.phase!=='play')return;const old={};for(const q of S.board)old[q.id]=q;
  for(const tu of P.board.filter(q=>q.t==='Tp'&&HP(q)>0&&old[q.id]&&old[q.id].t==='Tp')){
    const mv=P.board.filter(q=>{const o=old[q.id];return o&&q.c!==tu.c&&(!T[q.t].fixed||q.t==='Bo'&&JEFON())&&!q.air&&HP(q)>0&&(o.r!==q.r||o.x!==q.x)&&pathCells(o.r,o.x,q.r,q.x).some(([r,x])=>cheb({r,x},tu)<=3)});
    for(const g of boOne(P.board,mv)){let z=P.board.find(q=>q.id===g.id);if(!z)continue;z=dfTo(z,P.board);const d=enaEqd(z,1),n={...z,hp:Math.max(0,HP(z)-d),rv:true};
      P.board=P.board.map(q=>q===z?n:q.t==='Bo'&&z.t==='Bo'&&q.c===z.c?{...q,hp:n.hp}:q).filter(q=>q!==n||n.hp>0);
      if(P.last)P.last.area=[...(P.last.area||[]),{r:n.r,x:n.x,txt:'🔫−'+d,col:'#ff8a3a',dmg:1,...(n.hp<=0?{dead:true,t:n.t,c:n.c}:{})}];
      if(n.hp<=0){const nl=P.last&&P.last.nl||0,D=[...(P.dead||S.dead||[])];D.splice(D.length-nl,0,{t:n.t,c:n.ctl?n.ctl.o:n.c,...(n.sk?{sk:n.sk}:{})});P.dead=D;
        const lo=loses(n.c,P.board);if(lo){P.phase='over';P.winner=other(n.c);P.why=`${CN[n.c]} ${lo}`;return}}}}}
{const sv0=save;save=function(patch){try{turPatch(patch)}catch(e){console.warn(e)}try{droPatch(patch)}catch(e){console.warn(e)}return sv0.apply(this,arguments)}}
// animación: el droide corre por su camino y estalla (cuando acaba la escena de combate, si la hay)
let DROSEEN=null,DROTEX=null;
function droAnim(path){const im=IMGART.Dq_ena;if(!R3||!R3.scene)return;
  if(!DROTEX&&im){const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.beginPath();g.arc(128,128,124,0,7);g.clip();const w=im.width;g.drawImage(im,0,(im.height-w)/2,w,w,0,0,256,256);DROTEX=new THREE.CanvasTexture(cv);DROTEX.encoding=THREE.sRGBEncoding}
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:DROTEX,depthTest:false,transparent:true,color:0xffffff}));sp.scale.set(.75,.75,1);sp.renderOrder=20;R3.scene.add(sp);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0xff7a20,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));R3.scene.add(ball);
  const pts=path.map(([r,c])=>{const w=W(r,c);return new THREE.Vector3(w.x,.55,w.z)}),L=pts.length-1,run=L*170,t0=performance.now();let bang=0;
  FX.push(t=>{const e=t-t0;if(e<run){const k=Math.max(0,e/run*L),i=Math.min(L-1,k|0);sp.position.lerpVectors(pts[i],pts[i+1],k-i);sp.position.y+=Math.abs(Math.sin(k*Math.PI*2))*.15;return true}
    if(!bang){bang=1;R3.scene.remove(sp);sp.material.dispose();ball.position.copy(pts[L]);try{sfx.boom()}catch(_){}}
    const q=(e-run)/450;if(q>=1){R3.scene.remove(ball);ball.geometry.dispose();ball.material.dispose();return false}ball.scale.setScalar(.2+.9*Math.sqrt(q));ball.material.opacity=.9*(1-q);return true})}
setInterval(()=>{try{if(AISIM||!S||!S.last||!mode)return;const d=S.last.droids;if(!d||animating)return;const k=S.tn+'_'+JSON.stringify(d)+'_'+(S.n||0);if(DROSEEN===k)return;DROSEEN=k;d.forEach((z,i)=>setTimeout(()=>droAnim(z.path),i*350))}catch(e){}},120);
// ---- IA: qué habilidad usar al golpear ----
function enaAI(p,d){const me=T[p.t].ab;
  const H1={ingeniero:'igGolpe',liderEn:'ldGolpe',maquina:'mqGolpe',mecanico:'mzGolpe',piromano:'pyGolpe',fusilero:'fsGolpe',forjador:'fjGolpe',guerreroEn:'gnGolpe',defensor:'dfGolpe'};
  if(me==='forjador'){const dr=d.r-p.r,side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]];return side.some(([a,c])=>S.board.some(q=>q.r===d.r+a&&q.x===d.x+c&&q.c!==p.c&&!T[q.t].fixed))?'fjArco':'fjGolpe'}
  if(H1[me])return H1[me];if(me==='medicoEn'||me==='especialista'||me==='bombardero')return null;return undefined}
// ---- IA de cualquier facción (v650): huir de las minas enemigas y de las Torretas Pesadas enemigas ----
// aiPos puntúa la casilla donde acabaría una carta: se le resta el daño que le harían allí las minas al acabar su turno
// (3 en la casilla, 2 pegada; −1 con Boost) y la torreta pesada (1, y 1 más si se mueve dentro de su alcance); si ese daño la mata, mucho más
{const ap0=aiPos;aiPos=function(K,p,r,x){let s=ap0.apply(this,arguments);try{if(!p||T[p.t].fixed||p.air)return s;
  const PL=(typeof S!=='undefined'&&S&&S.pools)||{},b=(typeof S!=='undefined'&&S&&S.board)||[];let dm=0;
  for(const key in PL){const pl=PL[key];if(!pl||pl.k!=='mina'||pl.c===p.c)continue;const[mr,mc]=key.split(',').map(Number),d=Math.max(Math.abs(mr-r),Math.abs(mc-x));if(d>1)continue;
    const left=3-(pl.n||0);if(left<=0)continue;dm+=enaEqd(p,d===0?3:2)*Math.min(2,left)}
  for(const tu of b)if(tu.t==='Tp'&&tu.c!==p.c&&HP(tu)>0&&Math.max(Math.abs(tu.r-r),Math.abs(tu.x-x))<=3)dm+=enaEqd(p,1)*(r!==p.r||x!==p.x?2:1);
  for(const q of b)if(q.t==='Dq'&&q.c!==p.c&&Math.max(Math.abs(q.r-r),Math.abs(q.x-x))<=3){dm+=enaEqd(p,4);break}   /* droide enemigo */
  if(dm){s-=dm*1.1;if(dm>=HP(p))s-=VAL(p.t)+4}}catch(e){}return s}}
// ---- IA: torretas, minas, fuego y forja (casillas vacías: se puntúan aquí) ----
function enaAiPlans(S0,p,b,plans,H2OK){const foe=z=>z.c!==p.c&&!T[z.t].fixed&&!z.air&&z.c!=='boss'&&HP(z)>0,ally=z=>z.c===p.c&&!T[z.t].fixed&&HP(z)>0;
  const can=k=>spOk(S0,p,k);
  let best=null;const take=(s,sp,r,x)=>{if(s>.4&&(!best||s>best.s))best={s,sp,id:p.id,r,x}};
  for(const h of spTargets(p,b)){if(!SPE[h.sp]||!can(h.sp))continue;const c={r:h.r,x:h.x},o=b.find(z=>z.r===h.r&&z.x===h.x);
    if(h.sp==='igTorreta'||h.sp==='mdTorreta'){const al=b.filter(z=>ally(z)&&cheb(z,c)<=3),arm=1;
      if(h.sp==='igTorreta'){const fo=b.filter(z=>foe(z)&&cheb(z,c)<=3).length,near=b.filter(z=>foe(z)&&cheb(z,c)<=4).length;take(al.length*.25+fo*1.6+near*(arm?.3:.1),h.sp,h.r,h.x)}
      else{let miss=0;for(const z of al)miss+=Math.min(3,T[z.t].hp-HP(z));take(miss*(arm?.45:.15),h.sp,h.r,h.x)}}
    if(h.sp==='fsMinas'){let s=0;for(const z of b)if(foe(z)&&cheb(z,c)<=1){const dm=enaEqd(z,z.r===c.r&&z.x===c.x?3:2);s+=dm*.9+(HP(z)<=dm?VAL(z.t)*.6:0)+(z.r===c.r&&z.x===c.x?2:0)}if(s)take(s,h.sp,h.r,h.x)}
    if(h.sp==='pyFuego'&&o&&foe(o))take(2.2,h.sp,h.r,h.x);
    /* droide: vale por el enemigo al que alcanzaría nada más crearse; si no hay ninguno, un poco por guardar el paso */
    if(h.sp==='dfMuralla'&&o&&!o.df&&HP(p)>=9&&!b.some(z=>z.df===p.id)){const n=b.filter(z=>foe(z)&&z.rv&&cheb(z,o)<=3).length;if(n)take(.6+Math.min(3,n)*.7+VAL(o.t)*.06+(HP(o)<=8?1.5:0)+(ISLEG(o.t)?.8:0),h.sp,h.r,h.x)}
    if(h.sp==='fjDroide'){const g=droGoal({r:c.r,x:c.x,c:p.c,t:'Dq'},b);if(g){const d=enaEqd(g.q,4);take(2.2+d*.9+(HP(g.q)<=d?VAL(g.q.t)*.7+4:0),h.sp,h.r,h.x)}
      else if(b.filter(z=>z.t==='Dq'&&z.c===p.c).length<2&&b.some(z=>foe(z)&&cheb(z,c)<=5))take(.9,h.sp,h.r,h.x)}
    /* v658: Reactivar = Boost otra vez + disparo ahora (Pesada) + 1 turno más; vale más si la torreta está a punto de acabarse */
    if(h.sp==='epReact'&&o){let s=0;const fo=b.filter(z=>foe(z)&&cheb(z,o)<=3),al=b.filter(z=>ally(z)&&cheb(z,o)<=3);
      for(const z of al)s+=o.t==='Tp'&&!z.eq?.5:0;
      if(o.t==='Tp'){s+=fo.length*1.6;for(const z of fo)if(HP(z)<=enaEqd(z,1))s+=VAL(z.t)*.6}
      else{let miss=0;for(const z of al)miss+=Math.min(2,T[z.t].hp-HP(z));s+=miss*.5}
      s*=1+(o.tuN||0)*.35;take(s,h.sp,h.r,h.x)}}
  if(best)plans.push(best)}
// ---- textos ----
const EAB=(h,n,t)=>`<div class="ab"><span class="ak">${h}</span><b>${n}</b><span class="ad">${t}</span></div>`;
Object.assign(ABDESC,{
  ingeniero:EAB('Habilidad 1 · 1 punto · Rango 1','Llave del ingeniero','Dado 1–3: +1 · 4–6: +2.')+EAB('Habilidad 2 · 2 puntos · Rango 1','Torreta Pesada','Coloca una Torreta Pesada (1/3) pegada a él: da Boost a los aliados a 3 casillas. Dispara al crearse y al acabar cada turno del rival: 1 de daño a los enemigos a 3 casillas. También 1 a cada enemigo que entre o se mueva en su alcance. Dura 3 turnos. Máx. 2.'),
  liderEn:EAB('Habilidad 1 · 1 punto · Rango 3','Martillo del Líder','Dado 1–3: +1 · 4–6: +2 y él recibe Boost.')+EAB('Pasiva · Rango 1','Voz del clan','1 vez por turno, un enano pegado a él puede usar su habilidad 2 por 1 punto. Esa no cuenta como la habilidad 2 del turno: se puede usar otra más (2 puntos).'),
  medicoEn:EAB('Habilidad 1 · 1 punto · Rango 1','Torreta Reparadora','Coloca una Torreta Reparadora (0/3) pegada a él. Al acabar tu turno cura +2 a los aliados a 3 casillas. Dura 3 turnos. Máx. 2.')+EAB('Habilidad 2 · 2 puntos','Resurrección','1 vez por partida: revive a un aliado caído y le da Boost.'),
  especialista:EAB('Habilidad 1 · 1 punto · Rango 4','Bendición del taller','A un aliado: lo bendice y le da Boost. A un enemigo: lo maldice.')+EAB('Habilidad 2 · 2 puntos · Rango 4','Reactivar torreta','Da un turno más de duración a una torreta aliada. Si es pesada, además vuelve a dar Boost y a disparar.'),
  maquina:EAB('Habilidad 1 · 1 punto · Rango 3','Cañonazo','Dado 1–3: daño base y Boost · 4–6: +1 y Boost.')+EAB('Pasiva','Motor de guerra','+1 de daño base por cada torreta aliada en el tablero.'),
  mecanico:EAB('Habilidad 1 · 1 punto · Rango 1','Llave inglesa','+1 y Boost.')+EAB('Pasiva','Ajuste rápido','Cuando golpea a un enemigo, las torretas aliadas a 3 casillas de él hacen su función.'),
  piromano:EAB('Habilidad 1 · 1 punto · Rango 3','Botella ardiente','Dado 1–3: daño base y quemadura +1 · 4–6: +1 y quemadura +1.')+EAB('Habilidad 2 · 2 puntos · Rango 3','Reguero de fuego','Crea 2 áreas de fuego en línea recta (quemadura +2 a los enemigos que las pisen).'),
  fusilero:EAB('Habilidad 1 · 1 punto · Rango 3','Disparo','Dado 1–3: daño base · 4–6: +1 y Boost.')+EAB('Habilidad 2 · 2 puntos · Rango 3','Tiro de precisión','Dado 1–3: +2 · 4–6: +3.'),
  forjador:EAB('Habilidad 1 · 1 punto · Rango 2','Martillo de forja','+2 y Boost.')+EAB('Habilidad 2 · 2 puntos · Rango 2','Golpe en arco','+2. Golpea al objetivo y a los enemigos de su izquierda y su derecha.'),
  guerreroEn:EAB('Habilidad 1 · 1 punto · Rango 1','Hacha enana','Dado 1–2: +1 · 3–4: +2 · 5–6: +3.')+EAB('Habilidad 2 · 2 puntos · Rango 3','Carga enana','Carga en línea recta contra el enemigo y le hace 5 de daño (sin réplica).'),
  bombardero:EAB('Habilidad 1 · Rango 1','Barril de pólvora','Cuando ataca o lo atacan se destruye y hace su daño base (12). Da Boost a los aliados a 2 casillas.'),
  defensor:EAB('Habilidad 1 · 1 punto · Rango 1','Golpe de escudo','Dado 1–3: daño base · 4–6: +1 y Boost.')+EAB('Habilidad 2 · 2 puntos · Rango 3','Muralla de escudo','Selecciona a un aliado: durante 3 turnos, todo el daño que reciba lo recibe el Defensor Enano. Solo un aliado a la vez. También vale para torretas.'),
  torretaP:EAB('Torreta','Fuego de cobertura','Dispara al crearse y al acabar cada turno del rival: 1 de daño a los enemigos a 3 casillas. También hace 1 a cada enemigo que entre en su alcance o se mueva dentro de él. Dura 3 turnos y se autodestruye. No devuelve golpes.'),
  droide:EAB('Automático · Rango 3','Carga explosiva','En cuanto tiene un enemigo a 3 casillas con el camino libre, corre solo hacia él y explota: 4 de daño y sangrado +1. No se puede mover a mano y no devuelve golpes.'),
  torretaR:EAB('Torreta','Vapor reparador','Al acabar el turno de su dueño cura +2 a los aliados a 3 casillas. Funciona 3 veces y se autodestruye.')});
Object.assign(ABH,{ingeniero:[['igGolpe','🔧 Llave del ingeniero','Dado 1–3: +1 · 4–6: +2']],liderEn:[['ldGolpe','🔨 Martillo del Líder','Dado 1–3: +1 · 4–6: +2 y Boost']],
  maquina:[['mqGolpe','💥 Cañonazo','Dado 1–3: daño base y Boost · 4–6: +1 y Boost']],mecanico:[['mzGolpe','🔧 Llave inglesa','+1 y Boost']],
  piromano:[['pyGolpe','🔥 Botella ardiente','Dado 1–3: daño base · 4–6: +1. Quemadura +1']],fusilero:[['fsGolpe','🎯 Disparo','Dado 1–3: daño base · 4–6: +1 y Boost']],
  forjador:[['fjGolpe','⚒ Martillo de forja','+2 y Boost'],['fjArco','⚒ Golpe en arco','+2 al objetivo y a los enemigos de su izquierda y su derecha']],guerreroEn:[['gnGolpe','🪓 Hacha enana','Dado 1–2: +1 · 3–4: +2 · 5–6: +3']],
  defensor:[['dfGolpe','🛡 Golpe de escudo','Dado 1–3: daño base · 4–6: +1 y Boost']]});
Object.assign(ABILA,{ingeniero:'Llave · Torreta Pesada',liderEn:'Ataca a 3 · Martillo · H2 −1 a los pegados',medicoEn:'Torreta Reparadora · Resucita',especialista:'Ataca a 4 · Bendice / maldice · Reactiva torretas',
  maquina:'Ataca a 3 · Cañonazo · +1 por torreta',mecanico:'Llave inglesa · Activa torretas',piromano:'Ataca a 3 · Quemadura · Fuego',fusilero:'Ataca a 3 · Tiro de precisión',
  forjador:'Ataca a 2 · Boost · Golpe en arco',guerreroEn:'Hacha enana · Carga (5)',bombardero:'Explota: 12 de daño · Boost a los aliados',defensor:'Boost · Recibe el daño de un aliado',
  torretaP:'Torreta: 1 de daño a los enemigos a 3',torretaR:'Torreta: cura +2 a los aliados a 3',droide:'Corre a 3 y explota: 4 y sangrado'});
// ---- rango en el tablero (misma regla que Furia, Carmesí y Bosque) ----
const ENAAR={Ig:['t',1],Md:['t',1],Ep:['c',4],Ae:['v',3],Fj:['t',2],Df:['c',3],Ld:['c',1],Tp:['v',3],Tq:['h',3],Dq:['v',3]};
function enaRange(p){const out=[];if(!p||!T[p.t]||!T[p.t].ena)return out;const a=ENAAR[p.t];if(a)out.push({k:a[0],c:squareCells(p,a[1])});
  if(p.t==='Py'||p.t==='Gn'){const c=[];for(const[dr,dc]of D8)for(let k=1;k<=3;k++){const r=p.r+dr*k,x=p.x+dc*k;if(r<0||x<0||r>=ROWS||x>=COLS)break;c.push([r,x])}out.push({k:p.t==='Py'?'v':'t',c})}
  return out}
// ---- colores, brillo, marco (el rojo teñido de bronce) y dibujos (art/ena_<tipo>.webp) ----
THM.ena={grad:['#fff0d0','#e0a040'],stroke:'#000',glow:'#ffa030',ink:'#f0e0c0',plate:['#1a1006','#0a0602'],trim:'#b07a2a',rune:'rgba(255,170,60,',bar:['#ffb050','#5a3008']};
SWIRL.ena={bg:['#140a02','#4a2a08','#0a0602'],arm:[255,160,60],arm2:[255,220,150],deep:[90,50,10],line:'#d08a2a',dark:'#2a1404'};
TEAM.ena=['#b07a2a','#2a1404','#ffb050'];GLOWC.ena='#ffa030';
{const st=document.createElement('style');st.textContent='.btn-ena{background:linear-gradient(180deg,#9a6420,#2a1404);color:#fff0d0;border-color:#d08a2a}.gsb.e i{background:#ffa030;box-shadow:0 0 8px #ffa030}';document.head.appendChild(st)}
function enaFrame(F,real){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  if(!real){g.globalCompositeOperation='color';g.fillStyle='#b8742a';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0)}
  FRAME.ena=cv;NORM.ena=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='ena'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{const fb=new Image();fb.onload=()=>{FRAME.enaF=1;enaFrame(cutWhite(fb),1)};fb.onerror=()=>{let tries=0;const w=()=>{if(FRAME.enaF)return;if(FRAME.red)enaFrame(FRAME.red);else if(tries++<60)setTimeout(w,500)};w()};fb.src='frame_ena.webp'}
for(const t of[...ORDER_E,'Tp','Tq','Dq']){const img=new Image();img.onload=()=>{IMGART[t+'_ena']=img;
  for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='ena'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/ena_'+t+'.webp'}

// ===================== CRIATURAS DEL BOSQUE (9.ª facción, `bos`, de David; 29-nov-2026) =====================
// Va en su propio archivo (se carga después de aliados.js y antes de rapido.js). Enganches en otros archivos:
//   partida.js: runa 'bos' en resolve, BOSAB (bonus de las habilidades de golpe), Troll +2 al devolver, Sigilo del Acechador = 1 punto,
//               Hada verde atraviesa como el Espectro (−3 enemigos / +2 aliados), dibujos '_bos'; reglas.js: ISLEG (legW) y ORDF;
//   combate.js: iconos 🌿 Enraizar y 🔗 Vínculo y la runa en DESC2; escenario.js: galería; menus.js: portada y rango; aventura.js: IA;
//   rapido.js: listas de facciones; mideck.js: el Chamán cura y el Druida bendice.
// Estados: Enraizar `q.en/enN` (no se puede mover durante el próximo turno de su dueño) · Vínculo `q.vk/vkN` (3 turnos: el daño y la
//   curación de una carta vinculada se reparte entre todas las de su bando con Vínculo; daño a la baja, mín. 1; cura al alza, mín. 1).
// Área nueva: Espinas (`thorn`) = sangrado +1 y veneno +1.
Object.assign(T,{
  Ce:{r:2,hp:13,c:1,bos:1,legW:1,ab:'chaman'},Rb:{r:3,hp:30,c:1,bos:1,legW:1,ab:'roble'},Du:{r:3,hp:13,c:1,bos:1,legW:1,ab:'druida'},
  Rc:{r:5,hp:25,c:1,bos:1,legW:1,ab:'ciervo'},Dl:{r:2,hp:15,c:1,bos:1,legW:1,ab:'dama'},
  Ay:{r:3,hp:13,c:2,bos:1,ab:'driada'},Hv:{r:3,hp:13,c:2,bos:1,ab:'hada'},Ze:{r:4,hp:15,c:2,bos:1,ab:'cazador'},Tl:{r:4,hp:16,c:2,bos:1,ab:'troll'},
  Fb:{r:12,hp:1,c:2,bos:1,ab:'fanbosque'},An:{r:3,hp:13,c:2,bos:1,ab:'sombranoc'},Pi:{r:4,hp:15,c:2,bos:1,ab:'cambia'},   /* v625: vuelven a 4 de ataque (David lo probó y no estaba tan fuerte) */
  Pw:{r:5,hp:15,c:0,bos:1,ab:'lobo'}});   // Pw = el Cambia pieles transformado en lobo (no va en los mazos)
// en los menús salen al revés: Orbe, Runa, legendarias y normales; el Incursor elfo es el desactivador D
const ORDER_W=['D','Pi','An','Fb','Tl','Ze','Hv','Ay','Dl','Rc','Du','Rb','Ce','B','F'],LEGW=['Ce','Rb','Du','Rc','Dl','B'];
const EQW={M:'Rc',Ca:'Rb',Ma:'Dl',H:'Ce',Br:'Du',Gr:'Fb',R:'Ay',Es:'Hv',A:'An',So:'Ze',Te:'Pi',G:'Tl'};
EQX.bos=EQW;for(const k in EQW)EQB[EQW[k]]=k;
Object.assign(AIEQ,{Ce:'H',Du:'Br',Rc:'M',Rb:'Ca',Dl:'R',Ay:'R',Hv:'Es',Ze:'R',Tl:'G',Fb:'Gr',An:'A',Pi:'So',Pw:'So'});
Object.assign(RANGE,{Ce:4,Du:4,Dl:3,Ay:3,Hv:3,Ze:3});Object.assign(MVN,{Ce:2,Du:2,Rc:4,Dl:3,Ay:2,Ze:2,Fb:2,An:3,Pw:3});
EXT.push('Fb');
const BOSN={F:'Orbe del Bosque',B:'Runa del Bosque',D:'Incursor Elfo',Ce:'Chamán Elfo',Rb:'Roble Anciano',Du:'Druida',Rc:'Rey Ciervo Blanco',Dl:'Dama del Lago',
  Ay:'Arquera Dríada',Hv:'Hada Verde',Ze:'Cazador Elfo',Tl:'Troll',Fb:'Fanático del Bosque',An:'Acechador Nocturno',Pi:'Cambia Pieles',Pw:'Cambia Pieles (lobo)'};
NAMES.bos={...SALN,...BOSN};for(const c in NAMES)for(const k in BOSN)if(!NAMES[c][k])NAMES[c][k]=BOSN[k];
FACN.bos='Criaturas del Bosque';FACS.push(['bos','Criaturas del Bosque','btn-bos']);
Object.assign(ART,{Ce:{sky:['#04100a','#123a20'],glow:'#7dff9a',m:'runes',fl:'Las raíces le cuentan quién sufre.'},Rb:{sky:['#0a0804','#2a2010'],glow:'#c8a85a',m:'runes',fl:'Tenía mil años cuando llegaron los reyes.'},
  Du:{sky:['#060c04','#1e3010'],glow:'#a8ff6a',m:'moon',fl:'Bendice a los suyos y ata al enemigo a la tierra.'},Rc:{sky:['#060a14','#1a2a40'],glow:'#bfe8ff',m:'moon',fl:'Donde pisa, el bosque despierta.'},
  Dl:{sky:['#04081a','#102a40'],glow:'#7fd0ff',m:'moon',fl:'Sus aguas unen a los que luchan juntos.'},Ay:{sky:['#060c04','#1c3010'],glow:'#9dff6a',m:'runes',fl:'Sus flechas echan raíces.'},
  Hv:{sky:['#041008','#104020'],glow:'#7dffb0',m:'storm',fl:'Pasa entre las hojas sin moverlas.'},Ze:{sky:['#060a06','#1a2a14'],glow:'#c8ff8a',m:'moon',fl:'Nunca falla dos veces.'},
  Tl:{sky:['#080806','#2a2a18'],glow:'#a8c07a',m:'storm',fl:'Golpea más fuerte cuando le golpean.'},Fb:{sky:['#0c0604','#3a1a08'],glow:'#ffb05a',m:'storm',fl:'Se entrega al bosque entero.'},
  An:{sky:['#020404','#0c1a14'],glow:'#5ae0a0',m:'moon',fl:'Solo se le ve cuando ya es tarde.'},Pi:{sky:['#0a0604','#2a1a0c'],glow:'#ffc07a',m:'moon',fl:'Bajo la luna, otra piel.'},
  Pw:{sky:['#0a0402','#3a1606'],glow:'#ff9a4a',m:'moon',fl:'El lobo recuerda lo que el hombre olvida.'}});
// ---- estados ----
const addEn=q=>{if(!q||!T[q.t]||T[q.t].fixed||q.t==='Bo')return false;q.en=1;q.enN=0;return true};
const addVk=q=>{if(!q||!T[q.t]||T[q.t].fixed||q.t==='An'||q.t==='Bo')return false;q.vk=1;q.vkN=0;return true};   // el Acechador nocturno no puede recibir Vínculo
const bosRoot=(q,AF)=>{if(addEn(q)&&AF)AF.push({r:q.r,x:q.x,txt:'🌿',col:'#8ad04a'})};
const bosLink=(q,AF)=>{if(addVk(q)&&AF)AF.push({r:q.r,x:q.x,txt:'🔗',col:'#5ae0c0'})};
// ---- área de espinas ----
POOLK.thorn={n:'Área de espinas',col:[.4,.62,.18],fx:(q,AF)=>{addBl(q,1);const v=addVn(q,1);AF.push({r:q.r,x:q.x,txt:'🌵 🩸+1'+(v?' ☠+1':''),col:'#9adf4a',dmg:1})}};
// ---- movimiento: enraizado no se mueve; el Hada verde vuela sobre obstáculos y cartas (hasta 3, en línea recta, como el vuelo) ----
{const mv0=moves;moves=function(p,b,onlyMove){if(p&&p.en)return[];
  if(p&&p.t==='Hv'&&!p.zz){const m=occ(b),out=[];
    for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])for(let k=1;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;if(r<0||c<0||r>=ROWS||c>=COLS)break;const tt=terr(r,c);if(castleOf(tt))break;if(tt==='mount'||tt==='lake'||tt==='barr'||m[r+','+c])continue;out.push({r,x:c})}
    return out}
  return mv0(p,b,onlyMove)}}
// ---- habilidades de golpe: bonus (lo lee resolve) ----
const BOSAB={
  rbGolpe:(a,d,die,base)=>die<=3?{add:1,lbl:'GOLPE DE RAÍZ +1 · ALCANZA AL DE DETRÁS',pierce:base+1}:{add:2,lbl:'GOLPE DE RAÍZ +2 · ¡ENRAIZADO!'},
  rcGolpe:(a,d,die)=>{const n=die<=3?1:2;return{add:n,lbl:`ASTA DEL REY +${n} · ¡ENRAIZADO!`}},
  rcCarga:()=>({add:0,lbl:'CARGA DEL REY'}),
  dlGolpe:(a)=>{const n=(GMB()||[]).filter(z=>z.c===a.c&&z.id!==a.id&&z.vk&&cheb(z,a)<=3).length;   /* v631: el Agua del lago vuelve a contar a 3 */return{add:n,lbl:`AGUA DEL LAGO +${n}`}},
  ayGolpe:(a,d,die)=>({add:die<=3?0:1,lbl:die<=3?'FLECHA DE RAÍZ · ¡ENRAIZADO!':'FLECHA DE RAÍZ +1 · ¡ENRAIZADO!'}),
  hvGolpe:(a,d,die)=>{const n=die>=4&&d.en?3:1;return{add:n,lbl:n===3?'POLVO DE HADA +3 (ENRAIZADO)':'POLVO DE HADA +1'}},   /* v770 (lo pidió David): +1 / +3 si enraizado (antes base / +2) */
  zeGolpe:(a,d,die)=>({add:die<=3?0:1,lbl:die<=3?'DISPARO CERTERO':'DISPARO CERTERO +1'}),
  zeDiag:(a,d,die)=>({add:die<=3?0:1,lbl:die<=3?'DISPARO CRUZADO':'DISPARO CRUZADO +1'}),
  tlGolpe:(a,d,die)=>{const n=die<=2?1:die<=4?2:3;return{add:n,lbl:`MAZAZO DEL TROLL +${n}`}},
  piGolpe:(a,d,die)=>({add:1,lbl:die<=3?'ZARPAZO +1':'ZARPAZO +1 · SANGRADO'}),
  anSalto:()=>({add:2,lbl:'SALTO DEL ACECHADOR +2'})};
H1AB.push('rbGolpe','rcGolpe','dlGolpe','ayGolpe','hvGolpe','zeGolpe','tlGolpe','piGolpe');H2AB.push('rcCarga','zeDiag');   /* v766: anSalto ya es pasiva (golpe de 1 punto) */
// ---- habilidades con objetivo ----
const SPB={ceCura:[1,'h1'],duApoyo:[1,'h1'],duRevela:[2,'h2'],ayEspinas:[2,'h2'],zeDiagS:[2,['h2','atk']],anSaltoS:[1,'atk'],hvDuerme:[2,'h2']};
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(i||j)SPB['rbLanza_'+i+'_'+j]=[2,'h2'];
Object.assign(SPF,SPB);Object.assign(SPC,SPB);
const bosOk=(r,c)=>{if(r<0||c<0||r>=ROWS||c>=COLS)return false;const tt=terr(r,c);return tt!=='barr'&&tt!=='mount'&&tt!=='lake'&&!castleOf(tt)};
const bosBlk=(r,c)=>{if(r<0||c<0||r>=ROWS||c>=COLS)return false;const tt=terr(r,c);return tt==='barr'||tt==='mount'||tt==='lake'};
// casilla libre pegada al enemigo q para el aliado z: v629, siempre DELANTE del enemigo (mirando al bando de z) o a uno de sus LADOS, así puede atacarle sin moverse;
// primero delante y después el lado más cercano a z (nunca detrás ni en diagonal)
function bosNextTo(q,z,b){const f=z.c==='red'?-1:1,L=[[q.r+f,q.x],...[[q.r,q.x-1],[q.r,q.x+1]].sort((u,v)=>Math.abs(u[1]-z.x)-Math.abs(v[1]-z.x))];
  for(const[a,c]of L){if(!bosOk(a,c)||b.some(w=>w!==z&&w.r===a&&w.x===c))continue;if(typeof chestAt==='function'&&!FIELD&&chestAt(a,c))continue;return{r:a,x:c}}return null}
/* v769: casilla donde cae el Acechador tras el Salto: detrás del enemigo y, si no, la libre pegada al enemigo más cercana a esa (null = no puede usarlo) */
function anLand(p,er,ec,b){const dr=Math.sign(er-p.r),dc=Math.sign(ec-p.x),br=er+dr,bc=ec+dc,L=[];
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)L.push([er+i,ec+j]);L.sort((u,v)=>Math.max(Math.abs(u[0]-br),Math.abs(u[1]-bc))-Math.max(Math.abs(v[0]-br),Math.abs(v[1]-bc))||Math.abs(u[0]-br)+Math.abs(u[1]-bc)-Math.abs(v[0]-br)-Math.abs(v[1]-bc));
  for(const[a,c]of L){if(a===p.r&&c===p.x)continue;if(!bosOk(a,c)||b.some(q=>q.r===a&&q.x===c&&q.id!==p.id&&HP(q)>0))continue;if(typeof chestAt==='function'&&!FIELD&&chestAt(a,c))continue;return[a,c]}return null}
function bosTargets(p,b,out){const ally=q=>q.c===p.c&&!T[q.t].fixed,foe=q=>q.c!==p.c&&!T[q.t].fixed&&!q.air&&q.t!=='Bo';
  if(p.t==='Ce')for(const q of b)if(ally(q)&&HP(q)<T[q.t].hp&&cheb(q,p)<=4)out.push({r:q.r,x:q.x,sp:'ceCura'});
  if(p.t==='Du'){for(const q of b)if((ally(q)||foe(q))&&q!==p&&cheb(q,p)<=4||q===p)out.push({r:q.r,x:q.x,sp:'duApoyo'});
    for(const q of b)if(ally(q)&&['Rc','Rb','Dl'].includes(q.t))out.push({r:q.r,x:q.x,sp:'duRevela'})}
  if(p.t==='Rb'){const al=b.filter(z=>ally(z)&&z!==p&&cheb(z,p)<=3);   /* v786: a 4 (antes 3) */
    /* v628: se toca al ALIADO (a 3 del Roble); hay una opción por cada enemigo a 3 del aliado (la clave lleva dónde está el enemigo respecto al aliado) */
    for(const z of al)for(const q of b){if(!foe(q)||cheb(z,q)>3||!bosNextTo(q,z,b))continue;out.push({r:z.r,x:z.x,sp:'rbLanza_'+(q.r-z.r)+'_'+(q.x-z.x)})}}
  if(p.t==='Ay')for(const q of b)if(foe(q)&&cheb(q,p)<=3)out.push({r:q.r,x:q.x,sp:'ayEspinas'});
  if(p.t==='Hv')for(const q of b)if(foe(q)&&cheb(q,p)<=3&&!(q.zz&&q.zs))out.push({r:q.r,x:q.x,sp:'hvDuerme'});   /* v770: Polvo de Hada (H2) a 3 en cuadrado */
  if(p.t==='Ze'){const m=occ(b);for(const[dr,dc]of[[1,1],[1,-1],[-1,1],[-1,-1]])for(let k=1;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;if(r<0||c<0||r>=ROWS||c>=COLS)break;const tt=terr(r,c);if(tt==='barr'||tt==='mount'||castleOf(tt))break;
      const o=m[r+','+c];if(o){if(o.c!==p.c&&!o.air&&!crmUntargetable(p,o,k))out.push({r,x:c,sp:'zeDiagS'});break}}}
  if(p.t==='An'){const m=occ(b);for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const r1=p.r+dr,c1=p.x+dc,r=p.r+2*dr,c=p.x+2*dc;if(r<0||c<0||r>=ROWS||c>=COLS)continue;
      const mid=m[r1+','+c1],o=m[r+','+c];if(!(bosBlk(r1,c1)||mid&&mid.c===p.c&&!mid.air))continue;if(o&&o.c!==p.c&&!o.air&&o.t!=='Bo'&&!crmUntargetable(p,o,2)&&anLand(p,r,c,b))out.push({r,x:c,sp:'anSaltoS'})}}}
{const st0=spTargets;spTargets=function(p,b){const out=st0(p,b);if(!p||p.zz||!T[p.t]||!(T[p.t].bos))return out;const o2=[];bosTargets(p,b,o2);return out.concat(crmFilter(p,b,o2))}}
Object.assign(SPFT,{ceCura:['✚ Cura del Chamán','Cura a un aliado: dado 1–3 = +3 · 4–6 = +5. Si tiene Vínculo, +2 más · Rango 4'],
  duApoyo:['🌿 Bendición del bosque','Aliado: lo bendice y le da Vínculo · Rango 4'],
  duRevela:['👁 Ojos del bosque','Desde el Rey Ciervo, el Roble o la Dama del Lago elegidos: descubre a los enemigos a 2 casillas a su alrededor y los enraíza'],
  ayEspinas:['🌵 Lluvia de espinas','1 de daño al enemigo y a los que tenga a izquierda y derecha, y deja áreas de Espinas (sangrado +1 y veneno +1) en las 3 casillas · Rango 3'],
  zeDiagS:['🏹 Disparo cruzado (diagonal)','Dispara en diagonal: dado 1–3 daño base · 4–6 +1 · Rango 3'],
  hvDuerme:['💤 Polvo de Hada','Duerme a un enemigo durante sus 2 próximos turnos: no puede hacer nada (la Bendición lo despierta) · Rango 3'],
  anSaltoS:['🌑 Salto del Acechador','Pasiva: salta por encima del aliado u obstáculo que tiene delante, golpea al enemigo de detrás (daño base +2) y cae detrás de él o, si está ocupado, pegado a él']});
{const o=spOptF;spOptF=function(k,p,q){const cost=SPB[k]?(k==='anSaltoS'?'1 punto · golpe (pasiva)':SPB[k][0]===1?'1 punto · habilidad 1':'2 puntos · habilidad 2'):'';
  if(k==='duApoyo'&&q&&q.c!==p.c)return['duApoyo','🌿 Raíces del Druida','Enemigo: lo enraíza (no se mueve en su próximo turno) y lo maldice · Rango 4',cost];
  if(k.startsWith('rbLanza_')){const[,i,j]=k.split('_'),e=q&&((typeof S!=='undefined'&&S&&S.board)||[]).find(w=>w.r===q.r+ +i&&w.x===q.x+ +j);
    return[k,`🌳 Lanzar junto a ${e?casNm(e):'un enemigo'}`,`${q?casNm(q):'El aliado'} recibe Vínculo, se coloca junto a ${e?casNm(e):'el enemigo'} y le hace 5 de daño (sin réplica) · Rango 3`,cost]}
  return o(k,p,q)}}
{const a0=applySpF;applySpF=function(S0,id,r,x,k,die){return SPB[k]?applyBos(S0,id,r,x,k,die):a0.apply(this,arguments)}}
function bosBless(q){delete q.bl;delete q.zz;delete q.mk;delete q.vn;delete q.en;delete q.enN;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}}
function bosCurse(q){if(q.st==='curse')q.stn=(q.stn||1)+1;else{q.st='curse';q.stn=1}delete q.sg;delete q.sgN}
function applyBos(S0,id,r,x,k,die){
  if(k==='zeDiagS')return applyMove(S0,id,r,x,'zeDiag',die);
  if(k==='anSaltoS'){const p0=S0.board.find(q=>q.id===id),pt=applyMove(S0,id,r,x,'anSalto',die);
    /* v768–v769 (lo pidió David): tras el golpe cae detrás del enemigo; si no puede, en una casilla pegada a él (anLand); al caer activa las áreas */
    try{if(p0&&pt&&pt.board){const me=pt.board.find(q=>q.id===id),L=me&&HP(me)>0?anLand(p0,r,x,pt.board):null;
      if(L){const m2={...me,r:L[0],x:L[1]},PL=pt.pools||poolsCopy(S0),AF=[];poolTouch(PL,m2,[L],AF);pt.pools=PL;
        pt.board=pt.board.map(q=>q.id===id?m2:q);if(pt.last)pt.last={...pt.last,jumpTo:L,area:[...(pt.last.area||[]),...AF]}}}}catch(e){console.warn(e)}
    return pt}
  POOLW=poolsCopy(S0);const b=S0.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPB[k],AR=[],los=[],nm=z=>N(z.t,z.sk||FV(z.c));let txt='';
  const hurt=(z,n)=>{z.rv=true;z.hp=Math.max(0,HP(z)-n);AR.push({r:z.r,x:z.x,txt:'−'+n,col:'#ff4a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0&&!los.includes(z))los.push(z)};
  if(k==='ceCura'){const n=(die<=3?3:5)+(q.vk?2:0),h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+n);AR.push({r,x,txt:'+'+(q.hp-h0),col:'#5dff8a'});txt=`✚ ${nm(p)} cura a ${nm(q)} +${q.hp-h0} (dado ${die}${q.vk?', Vínculo +2':''})`}
  if(k==='duApoyo'){if(q.c===p.c){bosBless(q);bosLink(q,AR);AR.push({r,x,txt:'✨',col:'#ffe08a'});txt=`🌿 ${nm(p)} bendice a ${nm(q)} y le da Vínculo`}
    else{bosRoot(q,AR);bosCurse(q);q.rv=true;AR.push({r,x,txt:'💀',col:'#b06aff'});txt=`🌿 ${nm(p)} enraíza y maldice a ${nm(q)}`}}   /* v631: sin maldición; v772 (lo pidió David): vuelve la maldición */
  if(k==='duRevela'){let n=0;for(const z of b)if(z.c!==p.c&&!T[z.t].fixed&&!z.air&&cheb(z,q)<=2){z.rv=true;addEn(z);n++;AR.push({r:z.r,x:z.x,txt:'👁 🌿',col:'#8ad04a'})}txt=`👁 Ojos del bosque desde ${nm(q)}: ${n} enemigo${n===1?'':'s'} descubierto${n===1?'':'s'} y enraizado${n===1?'':'s'}`}   /* v631: Enraizar en vez de maldición */
  if(k.startsWith('rbLanza_')){const[,i,j]=k.split('_'),z=q,e=b.find(w=>w.r===q.r+ +i&&w.x===q.x+ +j),cell=e&&bosNextTo(e,z,b);
    if(z&&e&&cell){z.r=cell.r;z.x=cell.x;z.rv=true;bosLink(z,AR);if(vnStep(z)&&HP(z)<=0){los.push(z)}else poolTouch(POOLW,z,[[z.r,z.x]],AR);hurt(e,5);txt=`🌳 ${nm(p)} lanza a ${nm(z)} junto a ${nm(e)}: −5`}}
  if(k==='ayEspinas'){const cells=[[q.r,q.x],[q.r,q.x-1],[q.r,q.x+1]].filter(([a,c])=>bosOk(a,c));let n=0;
    for(const[a,c]of cells){POOLW[a+','+c]={k:'thorn',c:p.c,n:0,hit:{}};const z=b.find(w=>w.r===a&&w.x===c);if(z&&z.c!==p.c&&!T[z.t].fixed&&!z.air){hurt(z,1);n++;if(HP(z)>0)poolTouch(POOLW,z,[[a,c]],AR)}else AR.push({r:a,x:c,txt:'🌵',col:'#9adf4a'})}
    p.rv=true;txt=`🌵 ${nm(p)}: lluvia de espinas sobre ${n} enemigo${n===1?'':'s'}`}
  if(k==='hvDuerme'){q.zz=1;q.zs=2;q.rv=true;AR.push({r,x,txt:'💤',col:'#b8a0ff'});txt=`💤 ${nm(p)} duerme a ${nm(q)} durante 2 turnos`}
  const nb=b.filter(z=>!los.includes(z)),last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k:k.split('_')[0],txt},area:AR};
  const patch=endTurn(S0,nb,last,los,null,!isFinal(S0,cost));patch.pools=POOLW;POOLW=null;return spend(S0,patch,id,cost,mark)}
/* v770: Sueño del Polvo de Hada: q.zz (aturdido) + q.zs = turnos que le quedan. El aturdido se quita al acabar cada turno de su dueño;
   si aún le quedan turnos de sueño, vuelve a dormirse. Si algo le quitó el aturdido (Bendición…), se despierta del todo. */
{const ts0=tickStatus;tickStatus=function(S0,patch,nx){const b=patch.board,sl=new Set();if(b)for(const q of b)if(q.zs&&q.c!==nx){if(q.zz)sl.add(q.id);else delete q.zs}
  ts0.apply(this,arguments);try{if(b&&patch.phase!=='over')for(const q of b)if(q.zs&&q.c!==nx&&sl.has(q.id)){q.zs--;if(q.zs>0)q.zz=1;else delete q.zs}}catch(e){}}}
// ---- Cambia pieles: forma de lobo (habilidad 2, sobre sí mismo) ----
Object.assign(SELFAB,{Pi:[['piLobo','🐺 Forma de lobo','Se transforma en lobo durante sus próximos 5 turnos: mueve 3 y su daño base es 5. Después vuelve solo a su forma y se cura +3']]});
{const as0=applySelf;applySelf=function(S0,id,k){if(k!=='piLobo')return as0.apply(this,arguments);
  const b=S0.board.map(q=>({...q})),p=b.find(q=>q.id===id);p.t='Pw';p.wl=1;p.wlN=0;p.rv=true;
  const last={from:[p.r,p.x],to:[p.r,p.x],battle:null,selfab:{k,txt:`🐺 ${N('Pi',p.sk||FV(p.c))} se transforma en lobo: mueve 3 y golpea 5`},area:[{r:p.r,x:p.x,txt:'🐺',col:'#ffb05a'}]};
  const patch=endTurn(S0,b,last,[],null,!isFinal(S0,2));return spend(S0,patch,id,2,'h2')}}
// ---- Chamán elfo: resucita (1 vez por partida) y la carta vuelve con Vínculo ----
{const c0=canRez;canRez=function(S0,h){if(h&&h.t==='Ce')return c0(S0,{...h,t:'H'});return c0(S0,h)}}
{const a0=applyRez;applyRez=function(S0,hid,t){const h=S0.board.find(q=>q.id===hid),P=a0.apply(this,arguments);
  try{if(h&&h.t==='Ce'&&P&&P.board){const ids=new Set(S0.board.map(q=>q.id)),np=P.board.find(q=>!ids.has(q.id)&&q.c===h.c);if(np){addVk(np);if(P.last)(P.last.area=P.last.area||[]).push({r:np.r,x:np.x,txt:'🔗',col:'#5ae0c0'})}}}catch(e){console.warn(e)}return P}}
// ---- efectos de los golpes (después del combate; va detrás de los de Sombra Carmesí) ----
function bosCombat(S0,p,d,B,b,losers,AF){const live=z=>z&&!losers.includes(z)&&HP(z)>0,ab=B.ab,die=B.die||0,add=t=>{B.lbl=(B.lbl?B.lbl+' · ':'')+t};
  // Runa del Bosque: al destruirse da Vínculo a los aliados a 2 casillas (el desactivador lo anula)
  if(d.t==='B'&&d.sk==='bos'&&B.dHp1<=0&&!DSX(p)){let n=0;for(const z of b)if(z!==d&&z.c===d.c&&live(z)&&cheb(z,d)<=2&&addVk(z)){n++;AF.push({r:z.r,x:z.x,txt:'🔗',col:'#5ae0c0'})}add(`LA RUNA DEL BOSQUE VINCULA A ${n}`)}
  if(live(d)&&!T[d.t].fixed){
    if(ab==='rbGolpe'&&die>=4||ab==='rcGolpe'||ab==='ayGolpe'||ab==='rcCarga')bosRoot(d,AF);
    if(ab==='piGolpe'&&die>=4){addBl(d,1);AF.push({r:d.r,x:d.x,txt:'🩸+1',col:'#ff2a4a',dmg:1})}}
  // Carga del Rey: daño base y enraizar a los enemigos pegados al objetivo
  if(ab==='rcCarga'&&B.aHp1>0){const dm=ATK(p.t);let n=0;for(const z of b){if(z===d||z.c!==d.c||T[z.t].fixed||z.air||!live(z)||cheb(z,d)>1)continue;z.hp=Math.max(0,HP(z)-dm);z.rv=true;n++;
      AF.push({r:z.r,x:z.x,txt:'−'+dm,col:'#ff4a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z);else bosRoot(z,AF)}if(n)add(`ARROLLA A ${n} MÁS`)}
  // Fanático del bosque: al explotar enraíza a los enemigos a 2 casillas
  {const fb=p.t==='Fb'?p:d.t==='Fb'&&!DSX(p)?d:null;if(fb){let n=0;for(const z of b)if(z.c!==fb.c&&!T[z.t].fixed&&live(z)&&cheb(z,fb)<=2&&addEn(z)){n++;AF.push({r:z.r,x:z.x,txt:'🌿',col:'#8ad04a'})}if(n)add(`ENRAÍZA A ${n}`)}}
  return b.filter(z=>!losers.includes(z))}
{const cc0=crmCombat;crmCombat=function(S0,p,d,B,b,losers,AF){b=cc0.apply(this,arguments);try{return bosCombat(S0,p,d,B,b,losers,AF)}catch(e){console.warn(e);return b}}}
// ---- al empezar el turno de su dueño: Roble (estados negativos x2), Enraizar, Vínculo y vuelta del lobo ----
{const ts0=tickStatus;tickStatus=function(S0,patch,nx){ts0.apply(this,arguments);try{bosTick(S0,patch,nx)}catch(e){console.warn(e)}}}
function bosTick(S0,patch,nx){const b=patch.board;if(!b||patch.phase==='over')return;const fx=(patch.tickFx&&patch.tickFx.list)||[],dead=[];
  for(const q of b){if(q.t!=='Rb'||q.c!==nx)continue;let extra=0;for(const f of fx)if(f.r===q.r&&f.x===q.x&&f.v<0&&!f.rb)extra+=-f.v;
    if(extra){q.hp=HP(q)-extra;fx.push({r:q.r,x:q.x,v:-extra,t:q.t,c:q.c,dead:q.hp<=0,rb:1});if(q.hp<=0)dead.push(q)}}
  for(const q of b){if(q.c!==nx)continue;
    if(q.en){q.enN=(q.enN||0)+1;if(q.enN>=2){delete q.en;delete q.enN}}
    if(q.vk){q.vkN=(q.vkN||0)+1;if(q.vkN>=3){delete q.vk;delete q.vkN}}
    if(q.wl){q.wlN=(q.wlN||0)+1;if(q.wlN>=6){q.t='Pi';delete q.wl;delete q.wlN;/* v764 (lo pidió David): 5 turnos y +3 al volver solo */if(HP(q)>0)q.hp=Math.min(T.Pi.hp,HP(q)+3)}}}
  if(fx.length&&!patch.tickFx)patch.tickFx={n:patch.n||((S0.n||0)+1),list:fx};
  if(dead.length){patch.board=b.filter(q=>!dead.includes(q));patch.dead=[...(patch.dead||S0.dead||[]),...dead.map(q=>({t:q.t,c:q.ctl?q.ctl.o:q.c,...(q.sk?{sk:q.sk}:{})}))];
    const lo=loses(nx,patch.board);if(lo){patch.phase='over';patch.winner=other(nx);patch.why=`${CN[nx]} ${lo}`}}}
// ---- en cada jugada: Vínculo reparte daño y curación, aura de la Dama del Lago, la bendición quita Enraizar, el lobo muerto vuelve a ser Cambia pieles ----
function bosShare(P){if(!S||!S.board||!P||!P.board||S.phase!=='play')return;const before={};for(const q of S.board)before[q.id]=q;const AR=P.last?(P.last.area=P.last.area||[]):null;
  /* v630: cada golpe o cura a una carta vinculada se reparte SOLO entre ella y las vinculadas de su bando a 2 casillas o menos de ella (en todas direcciones) */
  for(const c of['red','blue']){const mem=P.board.filter(q=>q.c===c&&q.vk&&before[q.id]&&before[q.id].vk&&!T[q.t].fixed&&HP(q)>0);if(mem.length<2)continue;
    const ev=[];for(const q of mem){const d=HP(q)-HP(before[q.id]);if(d)ev.push([q,d])}if(!ev.length)continue;
    const h={};for(const q of mem)h[q.id]=HP(before[q.id]);
    for(const[q,d]of ev){const G=mem.filter(m=>cheb(m,q)<=2),n=G.length,sh=d<0?-Math.max(1,Math.floor(-d/n)):Math.max(1,Math.ceil(d/n));for(const m of G)h[m.id]+=sh}
    for(const q of mem){const v=Math.min(T[q.t].hp,h[q.id]);if(v!==HP(q)&&AR){const dv=v-HP(before[q.id]);AR.push({r:q.r,x:q.x,txt:'🔗 '+(dv>0?'+':'')+dv,col:'#5ae0c0',dmg:dv<0?1:0})}q.hp=v}
    const dead=mem.filter(q=>HP(q)<=0);if(dead.length){P.board=P.board.filter(q=>!dead.includes(q));P.dead=[...(P.dead||S.dead||[]),...dead.map(q=>({t:q.t,c:q.ctl?q.ctl.o:q.c,...(q.sk?{sk:q.sk}:{})}))];
      if(P.phase!=='over'){const lo=loses(c,P.board);if(lo){P.phase='over';P.winner=other(c);P.why=`${CN[c]} ${lo}`}}}}}
function bosPatch(P){if(!P)return;try{bosShare(P)}catch(e){console.warn(e)}
  if(P.board){for(const dl of P.board){if(dl.t!=='Dl'||HP(dl)<=0)continue;for(const z of P.board)if(z!==dl&&z.c===dl.c&&cheb(z,dl)<=2)addVk(z)   /* v630: pasiva de la Dama a 2 casillas (v624 era 1) */}
    for(const q of P.board)if(q.en&&q.st==='bless'){delete q.en;delete q.enN}}
  if(P.dead&&P.dead.some(d=>d.t==='Pw'))P.dead=P.dead.map(d=>d.t==='Pw'?{...d,t:'Pi'}:d)}
{const sv0=save;save=function(patch){bosPatch(patch);return sv0.apply(this,arguments)}}
// ---- IA: qué habilidad usar al golpear ----
function bosAI(p,d){const me=T[p.t].ab,h2=apOf(S)>=2&&!S.h2;
  if(me==='roble')return'rbGolpe';
  if(me==='ciervo')return h2&&S.board.some(z=>z!==d&&z.c===d.c&&!T[z.t].fixed&&cheb(z,d)<=1)?'rcCarga':'rcGolpe';
  if(me==='dama')return'dlGolpe';if(me==='driada')return'ayGolpe';if(me==='hada')return'hvGolpe';if(me==='cazador')return'zeGolpe';
  if(me==='troll')return'tlGolpe';if(me==='cambia'||me==='lobo')return'piGolpe';if(me==='sombranoc')return'sigilo';
  if(me==='chaman'||me==='druida'||me==='fanbosque')return null;return undefined}
// ---- textos ----
const WAB=(h,n,t)=>`<div class="ab"><span class="ak">${h}</span><b>${n}</b><span class="ad">${t}</span></div>`;
Object.assign(ABDESC,{
  chaman:WAB('Habilidad 1 · 1 punto · Rango 4','Cura del Chamán','Dado 1–3: cura +3 · 4–6: cura +5. Si el aliado tiene Vínculo, +2 más.')+WAB('Habilidad 2 · 2 puntos','Resurrección','1 vez por partida: revive a un aliado caído y le da Vínculo.'),
  roble:WAB('Habilidad 1 · 1 punto · Rango 1','Golpe de raíz','Dado 1–3: +1 y golpea 2 casillas en línea recta (también al enemigo de detrás) · 4–6: +2 solo al objetivo y lo enraíza.')+WAB('Habilidad 2 · 2 puntos · Rango 3','Lanzamiento del Roble','Elige un aliado: le da Vínculo, lo coloca junto a un enemigo y le hace 5 de daño (sin réplica).')+WAB('Pasiva','Corteza vieja','Los estados negativos le hacen el doble de daño.'),
  druida:WAB('Habilidad 1 · 1 punto · Rango 4','Bendición / Raíces del Druida','A un aliado: lo bendice y le da Vínculo. A un enemigo: lo enraíza y lo maldice.')+WAB('Habilidad 2 · 2 puntos','Ojos del bosque','Elige al Rey Ciervo Blanco, al Roble Anciano o a la Dama del Lago: descubre a los enemigos a 2 casillas a su alrededor y los enraíza.'),
  ciervo:WAB('Habilidad 1 · 1 punto · Rango 1','Asta del Rey','Dado 1–3: +1 · 4–6: +2. Enraíza al enemigo.')+WAB('Habilidad 2 · 2 puntos · Rango 1','Carga del Rey','Daño base al objetivo y a los enemigos pegados a él; todos los dañados quedan enraizados.'),
  dama:WAB('Habilidad 1 · 1 punto · Rango 3','Agua del lago','Daño base +1 por cada aliado con Vínculo a 3 casillas de ella.')+WAB('Pasiva · Rango 2','Aguas que unen','Los aliados a 2 casillas o menos de ella (en todas direcciones) tienen siempre Vínculo.'),
  driada:WAB('Habilidad 1 · 1 punto · Rango 3','Flecha de raíz','Dado 1–3: daño base · 4–6: +1. Enraíza al enemigo.')+WAB('Habilidad 2 · 2 puntos · Rango 3','Lluvia de espinas','1 de daño al objetivo y a los que tenga a izquierda y derecha, y deja áreas de Espinas (sangrado +1 y veneno +1) en las 3 casillas.'),
  hada:WAB('Habilidad 1 · 1 punto · Rango 3','Polvo de hada','Dado 1–3: +1 · 4–6: +3 si el enemigo está enraizado (si no, +1).')+WAB('Habilidad 2 · 2 puntos · Rango 3','Polvo de Hada','Duerme a un enemigo durante sus 2 próximos turnos: no puede hacer nada (la Bendición lo despierta).')+WAB('Pasiva','Vuelo entre las hojas','Pasa por encima de obstáculos, enemigos y aliados: −3 a los enemigos que cruza y +2 de vida a los aliados.'),
  cazador:WAB('Habilidad 1 · 1 punto · Rango 3','Disparo certero','Dado 1–3: daño base · 4–6: +1.')+WAB('Habilidad 2 · 2 puntos · Rango 3','Disparo cruzado','Dado 1–3: daño base · 4–6: +1. Puede disparar en diagonal.'),
  troll:WAB('Habilidad 1 · 1 punto · Rango 1','Mazazo','Dado 1–2: +1 · 3–4: +2 · 5–6: +3.')+WAB('Pasiva','Rencor de troll','+2 de daño al devolver golpes.'),
  fanbosque:WAB('Habilidad 1 · Rango 1','Ofrenda al bosque','Cuando ataca o lo atacan se destruye y hace su daño base (12). Enraíza a los enemigos a 2 casillas.'),
  sombranoc:WAB('Habilidad 1 · 1 punto · Rango 1','Sigilo','Golpe de 4 sin réplica; se oculta y puede volver a moverse.')+WAB('Habilidad 2 · Pasiva','Salto del Acechador','Si tiene justo delante un aliado o un obstáculo, salta por encima, golpea al enemigo de detrás (daño base +2) y cae detrás de él (si está ocupado, en una casilla pegada a él; si no hay ninguna libre, no puede saltar). Al caer le afectan las áreas. Es un golpe de 1 punto.')+WAB('Pasiva','Solitario','No puede recibir Vínculo.'),
  cambia:WAB('Habilidad 1 · 1 punto · Rango 1','Zarpazo','Dado 1–3: +1 · 4–6: +1 y sangrado.')+WAB('Habilidad 2 · 2 puntos','Forma de lobo','Se transforma en lobo durante sus próximos 5 turnos: mueve 3 y su daño base es 5. Después vuelve solo a su forma y se cura +3.'),
  lobo:WAB('Habilidad 1 · 1 punto · Rango 1','Zarpazo','Dado 1–3: +1 · 4–6: +1 y sangrado.')+WAB('Forma de lobo','Lobo','Mueve 3 y golpea 5. Vuelve a ser el Cambia pieles al acabar sus 5 turnos y se cura +3.')});
Object.assign(ABH,{roble:[['rbGolpe','🌳 Golpe de raíz','Dado 1–3: +1 y golpea también al enemigo de detrás · 4–6: +2 y lo enraíza']],
  ciervo:[['rcGolpe','🦌 Asta del Rey','Dado 1–3: +1 · 4–6: +2. Enraíza al enemigo'],['rcCarga','🦌 Carga del Rey','Daño base al objetivo y a los enemigos pegados a él; todos quedan enraizados']],
  dama:[['dlGolpe','💧 Agua del lago','Daño base +1 por cada aliado con Vínculo a 3 casillas']],driada:[['ayGolpe','🏹 Flecha de raíz','Dado 1–3: daño base · 4–6: +1. Enraíza al enemigo']],
  hada:[['hvGolpe','✨ Polvo de hada','Dado 1–3: +1 · 4–6: +3 si el enemigo está enraizado (si no, +1)']],
  cazador:[['zeGolpe','🏹 Disparo certero','Dado 1–3: daño base · 4–6: +1'],['zeDiag','🏹 Disparo cruzado','Dado 1–3: daño base · 4–6: +1 (en diagonal: tócalo desde su habilidad)']],
  troll:[['tlGolpe','🪓 Mazazo','Dado 1–2: +1 · 3–4: +2 · 5–6: +3']],sombranoc:[['sigilo','👁 Sigilo','Golpe de 4 sin réplica; se oculta y puede volver a moverse']],
  cambia:[['piGolpe','🐾 Zarpazo','Dado 1–3: +1 · 4–6: +1 y sangrado']],lobo:[['piGolpe','🐾 Zarpazo','Dado 1–3: +1 · 4–6: +1 y sangrado']]});
Object.assign(ABILA,{chaman:'Cura a 4 (+2 con Vínculo) · Resucita con Vínculo',roble:'Golpe de raíz · Lanzamiento · Estados x2',druida:'Bendice y vincula · Enraíza · Ojos del bosque',
  ciervo:'Mueve 4 · Asta del Rey · Carga (enraíza)',dama:'Ataca a 3 · Agua del lago · Vínculo a 2',driada:'Ataca a 3 · Flecha de raíz · Espinas',hada:'Ataca a 3 · Vuela 3 · Atraviesa · Duerme',
  cazador:'Ataca a 3 · Disparo cruzado (diagonal)',troll:'Mazazo · +2 al devolver',fanbosque:'Explota: 12 de daño · Enraíza',sombranoc:'Mueve 3 · Sigilo · Salto',cambia:'Zarpazo · Forma de lobo',lobo:'Lobo: mueve 3, golpea 5'});
// ---- rango en el tablero (misma regla que Furia y Carmesí) ----
const BOSAR={Ce:['h',4],Du:['t',4],Dl:['c',2],Rb:['t',3],Ay:['v',3]};
function bosRange(p){const out=[];if(!p||!T[p.t]||!T[p.t].bos)return out;const a=BOSAR[p.t];if(a)out.push({k:a[0],c:squareCells(p,a[1])});
  if(p.t==='Ze'){const c=[];for(const[dr,dc]of[[1,1],[1,-1],[-1,1],[-1,-1]])for(let k=1;k<=3;k++){const r=p.r+dr*k,x=p.x+dc*k;if(r<0||x<0||r>=ROWS||x>=COLS)break;c.push([r,x])}out.push({k:'t',c})}
  return out}
// ---- colores, brillo, marco (el azul teñido de verde musgo) y dibujos (art/bos_<tipo>.webp) ----
THM.bos={grad:['#e4ffd8','#5fbf4a'],stroke:'#000',glow:'#6aff5a',ink:'#d8ecc8',plate:['#0a1606','#040a03'],trim:'#4a8a2e',rune:'rgba(120,230,90,',bar:['#8ae05a','#1e4a10']};
SWIRL.bos={bg:['#041004','#0e3a12','#020a02'],arm:[110,230,90],arm2:[200,255,170],deep:[20,70,20],line:'#6ac04a',dark:'#082006'};
TEAM.bos=['#3a8a2e','#0a2006','#7aff5a'];GLOWC.bos='#5aff6a';
{const st=document.createElement('style');st.textContent='.btn-bos{background:linear-gradient(180deg,#3a7a2a,#0c2406);color:#e4ffd8;border-color:#6ac04a}.gsb.w i{background:#6ac04a;box-shadow:0 0 8px #6ac04a}';document.head.appendChild(st)}
function bosFrame(F,real){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  if(!real){g.globalCompositeOperation='color';g.fillStyle='#4a9a38';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0)}
  FRAME.bos=cv;NORM.bos=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='bos'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{const fb=new Image();fb.onload=()=>{FRAME.bosF=1;bosFrame(cutWhite(fb),1)};fb.onerror=()=>{let tries=0;const w=()=>{if(FRAME.bosF)return;if(FRAME.blue)bosFrame(FRAME.blue);else if(tries++<60)setTimeout(w,500)};w()};fb.src='frame_bos.webp'}
for(const t of[...ORDER_W,'Pw']){const img=new Image();img.onload=()=>{IMGART[t+'_bos']=img;
  for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='bos'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/bos_'+t+'.webp'}

// ===================== FURIA GUERRERA (6.ª→7.ª facción, `fur`, de David) =====================
// Los datos (cartas, nombres, mazo) están en reglas.js; aquí van los estados, las habilidades con objetivo y los adornos.
// Frenesí  q.fr/q.frN : al recibir daño, +1 de daño y −2 de daño recibido 3 turnos (v726; antes −1) (no se acumula; se reinicia al volver a recibir daño). Pasiva de toda la facción salvo orbe y runa.
// Inmortalidad q.im/q.imN : 3 turnos; si un contraataque lo fuera a matar, se queda con 1 de vida (el Duelo la ignora).
const FURI=q=>!!q&&!T[q.t].fixed&&(!!T[q.t].fur||q.sk==='fur');
const addIm=q=>{if(q&&!T[q.t].fixed&&q.t!=='Gt'){q.im=1;q.imN=0}};
// al terminar la jugada: quien haya perdido vida (frente a cómo estaba antes) entra en Frenesí
function furEnd(S,b){for(const q of b){if(!FURI(q))continue;const o=S.board.find(z=>z.id===q.id);if(o&&HP(q)<HP(o)){q.fr=1;q.frN=0}
    // Krognar (pasiva): cada estado negativo que recibe lo cura +2 (contando cargas nuevas de sangrado, quemadura y veneno)
    if(q.t==='Kr'&&o&&HP(q)>0){let n=0;for(const k of['bl','qm','vn'])n+=Math.max(0,(q[k]||0)-(o[k]||0));for(const k of['tx','mk','zz','ctl'])if(q[k]&&!o[k])n++;if(q.st==='curse'&&o.st!=='curse')n++;
      if(n)q.hp=Math.min(T.Kr.hp,HP(q)+2*n)}}}
// al empezar el turno de su dueño cuentan un turno; al tercero se quitan
function furTick(b,nx){for(const q of b){if(q.c!==nx)continue;
  if(q.fr){q.frN=(q.frN||0)+1;if(q.frN>=3){delete q.fr;delete q.frN}}
  if(q.im){q.imN=(q.imN||0)+1;if(q.imN>=3){delete q.im;delete q.imN}}
  if(q.mt){q.mtN=(q.mtN||0)+1;if(q.mtN>=2){delete q.mt;delete q.mtN}}}}
// Runa Guerrera: al destruirse hace 1 de daño a todas las cartas (aliadas y enemigas) a 2 casillas o menos; devuelve el tablero sin las caídas
function furCombat(S,p,d,B,b,losers,AF){const live=z=>z&&!losers.includes(z)&&HP(z)>0;
  if(d.t==='B'&&d.sk==='fur'&&B.dHp1<=0&&!DSX(p)){let n=0;
    for(const z of b){if(z===d||!live(z)||cheb(z,d)>2||T[z.t].fixed&&z.t!=='F')continue;z.hp=Math.max(0,HP(z)-1);z.rv=true;n++;AF.push({r:z.r,x:z.x,txt:'−1',col:'#ff8a2a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z)}
    B.lbl=(B.lbl?B.lbl+' · ':'')+(n?`¡LA RUNA ESTALLA! −1 A ${n}`:'¡LA RUNA ESTALLA!')}
  furCombat2(S,p,d,B,b,losers,AF);
  return b.filter(z=>!losers.includes(z))}
// ---- habilidades con objetivo ----
function furTargets(p,b,out){
  if(p.t==='Zk')for(const q of b){if(q.c!==p.c||T[q.t].fixed||cheb(q,p)>4)continue;out.push({r:q.r,x:q.x,sp:'zkBendice'})}
  if(p.t==='Zk')for(const q of b){if(q.c===p.c||T[q.t].fixed||q.air||cheb(q,p)>4)continue;out.push({r:q.r,x:q.x,sp:'zkMald'})}
  if(p.t==='Bk')for(const q of b){if(q.c===p.c&&!T[q.t].fixed&&HP(q)<T[q.t].hp&&cheb(q,p)<=4)out.push({r:q.r,x:q.x,sp:'bkCura'})}
  furTargets2(p,b,out)}
const SPF={zkBendice:[1,'h1'],zkMald:[2,'h2'],bkCura:[1,'h1']};Object.assign(SPC,SPF);
const SPFT={zkBendice:['✨ Bendición inmortal','Bendice a un aliado (se cura +1 cada turno y se le quitan los estados negativos) y le da Inmortalidad 3 turnos'],
  zkMald:['👁 Maldición reveladora','Dado 2, 4 o 6: descubre al enemigo, le pone maldición y cura +3 al aliado herido más cercano a Skarnia. Con 1, 3 o 5 Skarnia entra en Frenesí'],
  bkCura:['✚ Cura del Sanador','Dado 1–3: +3 · 4–6: +5 de vida']};
function spOptF(k,p,q){const[c,m]=SPF[k];return[k,...SPFT[k],`${c} punto${c>1?'s':''} · habilidad ${[].concat(m).includes('h2')?2:1}`]}
function applySpF(S,id,r,x,k,die){
  if(k==='fnSalto'||k==='fnCharco')return applySpF2(S,id,r,x,k,die);
  if(SPCRM[k])return applySpCrm(S,id,r,x,k,die);
  const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPF[k],nm=z=>N(z.t,z.sk||FV(z.c));let txt='',AR=[];
  if(k==='bkCura'){const n=die<=3?3:5,h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+n);AR=[{r,x,txt:'+'+(q.hp-h0),col:'#5dff8a'}];txt=`✚ ${nm(p)} cura a ${nm(q)} +${q.hp-h0} (dado ${die})`}
  if(k==='zkBendice'){delete q.bl;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}
    if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}addIm(q);AR=[{r,x,txt:'✨ ♾',col:'#ffe08a'}];txt=`✨ ${nm(p)} bendice a ${nm(q)} y le da Inmortalidad`}
  if(k==='zkMald'){
    if(die%2!==0){p.fr=1;p.frN=0;txt=`👁 ${nm(p)} falla (dado ${die}) y entra en Frenesí`;AR=[{r:p.r,x:p.x,txt:'🔥 Frenesí',col:'#ff8a2a'}]}
    else{q.rv=true;if(q.st==='curse')q.stn=(q.stn||1)+1;else{q.st='curse';q.stn=1}AR=[{r,x,txt:'☠',col:'#b060ff'}];
      const ally=b.filter(z=>z!==p&&z.c===p.c&&!T[z.t].fixed&&HP(z)<T[z.t].hp).sort((a,z)=>cheb(a,p)-cheb(z,p)||HP(a)-HP(z))[0];txt=`👁 ${nm(p)} descubre y maldice a ${nm(q)} (dado ${die})`;
      if(ally){const h0=HP(ally);ally.hp=Math.min(T[ally.t].hp,h0+3);AR.push({r:ally.r,x:ally.x,txt:'+'+(ally.hp-h0),col:'#5dff8a'});txt+=` y cura +${ally.hp-h0} a ${nm(ally)}`}}}
  const last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt},area:AR};
  const patch=endTurn(S,b,last,[],null,!isFinal(S,cost));return spend(S,patch,id,cost,mark)}
// ---- habilidades de ataque (listas de puntos y textos) ----
H1AB.push('dkGolpe','krGolpe');H2AB.push('duelo');
const FPAS='<div class="ab"><span class="ak">Pasiva</span><b>Frenesí</b><span class="ad">Al recibir daño de cualquier tipo: +1 de daño y −2 de daño recibido durante 3 turnos. No se acumula.</span></div>',
  FPEN=t=>`<div class="ab"><span class="ak">Por definir</span><b>${t}</b><span class="ad">Todavía sin reglas: de momento solo golpea con su daño base.</span></div>`,
  FDUE='<div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Duelo</b><span class="ad">1 vez cada 10 turnos. Golpea con su daño base, el enemigo devuelve con el suyo, y así hasta que una de las dos muera. Sin Inmortalidad.</span></div>';
Object.assign(ABDESC,{
  krognar:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe Inmortal</b><span class="ad">Dado 1–3: +2 · 4–6: +3 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Cuerpo Inmortal</b><span class="ad">Cada vez que recibe un estado negativo, se cura +2 por cada uno al aplicárselo.</span></div>'+FPAS,bruzkha:FPAS+FPEN('Habilidades de Bruzkha'),
  drakhul:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe del Duelista</b><span class="ad">Dado 1–3: +1 · 4–6: +2 de daño.</span></div>'+FDUE+FPAS,
  zirka:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Bendición inmortal</b><span class="ad">Bendice a un aliado a 4 casillas y le da Inmortalidad (3 turnos: un contraataque no puede matarlo, se queda en 1).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Maldición reveladora</b><span class="ad">A un enemigo a 4 casillas. Dado 2, 4 o 6: lo descubre, le pone maldición y cura +3 al aliado herido más cercano a ella. Con 1, 3 o 5 Skarnia entra en Frenesí.</span></div>'+FPAS,
  baldrok:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Cura del Sanador</b><span class="ad">Cura a un aliado a 4 casillas: dado 1–3 = +3 · 4–6 = +5.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Resurrección</b><span class="ad">1 vez por partida: revive a un aliado caído y le da Inmortalidad.</span></div>'+FPAS,
  thorghul:FPAS+FPEN('Espejo de espinas: todo vuelve'),vrakk:FPAS+FPEN('Se hace daño a sí mismo para +ataque'),skarnia:FPAS+FPEN('Bendiciones y maldiciones'),
  gruznak:FPAS+FPEN('Se sacrifica para mejorar al equipo'),yrzka:FPAS+FPEN('Si queda sola: Inmortal 1 turno'),fenrulk:FPAS+FPEN('A mitad de vida se libera: más ataque'),
  asthria:FPAS+FPEN('Devuelve el daño exacto del turno anterior')});
Object.assign(ABH,{krognar:[['krGolpe','⚔ Golpe Inmortal','Dado 1–3: +2 · 4–6: +3 de daño']],drakhul:[['dkGolpe','⚔ Golpe del Duelista','Dado 1–3: +1 · 4–6: +2 de daño'],['duelo','⚔ DUELO','Se golpean con su daño base por turnos hasta que una de las dos muera (1 vez cada 10 turnos). Sin Inmortalidad']]});
Object.assign(ABILA,{krognar:'Mueve 1 · Golpe Inmortal · Cura con estados',bruzkha:'Rompecadenas',drakhul:'Golpe del Duelista · Duelo',zirka:'Ataca a 4 · Bendición inmortal · Maldición reveladora',baldrok:'Ataca a 4 · Cura · Resucita',
  thorghul:'Espejo de espinas',vrakk:'Se hiere para golpear más',skarnia:'Bendiciones y maldiciones',gruznak:'Martirio',yrzka:'La última en pie',fenrulk:'Se libera a media vida',asthria:'Venganza'});
// ---- colores, brillo y fondo de las cartas ----
THM.fur={grad:['#ffe8d0','#e8742a'],stroke:'#000',glow:'#ff7a1a',ink:'#ecd2bc',plate:['#1c0e06','#0c0603'],trim:'#b8561e',rune:'rgba(255,130,50,',bar:['#ff9a3a','#7a2a08']};
SWIRL.fur={bg:['#1a0a03','#4a1c08','#100602'],arm:[255,150,70],arm2:[255,210,150],deep:[100,35,8],line:'#d87a3a',dark:'#2a1006'};
TEAM.fur=['#b8501a','#2e1004','#ff8a3a'];GLOWC.fur='#ff7a1a';
// marco provisional: el rojo teñido de naranja hierro (si existe frame_fur.webp, se usa ese)
function furFrame(F,real){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  if(!real){g.globalCompositeOperation='color';g.fillStyle='#e0782a';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0)}
  FRAME.fur=cv;NORM.fur=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='fur'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{const ff=new Image();ff.onload=()=>{FRAME.furF=1;furFrame(cutWhite(ff),1)};ff.src='frame_fur.webp'}
if(FRAME.red&&!FRAME.furF)furFrame(FRAME.red);
// dibujos (art/fur_<tipo>.webp; si no hay, «sin dibujo»)
for(const t of ORDER_F){const img=new Image();img.onload=()=>{IMGART[t+'_fur']=img;
  for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='fur'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/fur_'+(t==='D'?'Vu':t)+'.webp'}

// ===================== 2.ª tanda: Bruzkha, Thorghul, Vrakk, Serkiak, Gruznak, Yrzka, Fenrulk, Asthria =====================
// Estados nuevos: q.mt (+2 de daño de Gruznak: este turno y el siguiente, `q.mtN`), q.ad (daño que recibió Asthria en su último combate).
H1AB.push('bzGolpe','thGolpe','vkHacha','skGolpe','gzGolpe','asGolpe');H2AB.push('vkLluvia','skEscudo');
Object.assign(SPF,{fnSalto:[1,['h1','atk']],fnCharco:[2,'h2']});Object.assign(SPC,SPF);
Object.assign(SPFT,{fnSalto:['🐺 Salto del carnicero','Salta sobre el enemigo (a 2 o 3 casillas en línea recta) y lo golpea con +1. Dado 4–6: además sangrado +1'],
  fnCharco:['🩸 Área de sangre','Crea un área de sangre en las 2 casillas seguidas hacia ahí, durante 3 turnos: cada enemigo que entre, lo atraviese o acabe en él recibe sangrado +2 (1 vez por turno)']});
// Bruzkha (pasiva): los aliados a 3 casillas o menos se mueven 1 casilla más
const furMv=(p,b)=>{if(!p||!FURI(p))return 0;for(const z of b)if(z!==p&&z.t==='Bz'&&z.c===p.c&&cheb(z,p)<=3)return(MVN[p.t]||1)+1;return 0};
function furTargets2(p,b,out){
  if(p.t!=='Fn')return;const m=occ(b),foe=q=>q.c!==p.c&&!T[q.t].fixed&&!q.air,
    okc=(r,c)=>{if(r<0||c<0||r>=ROWS||c>=COLS)return false;const tt=terr(r,c);return tt!=='barr'&&tt!=='mount'&&tt!=='lake'&&!castleOf(tt)&&!(typeof chestAt==='function'&&!FIELD&&chestAt(r,c))};
  for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){
    for(let k=2;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;let ok=true;
      for(let j=1;j<k;j++){const rr=p.r+dr*j,cc=p.x+dc*j;if(m[rr+','+cc]||!canEnter(p,rr,cc)){ok=false;break}}
      if(!ok)break;const q=m[r+','+c];if(q){if(foe(q))out.push({r,x:c,sp:'fnSalto'});break}}
    if(okc(p.r+dr,p.x+dc)&&okc(p.r+dr*2,p.x+dc*2))out.push({r:p.r+dr*2,x:p.x+dc*2,sp:'fnCharco'})}}
function applySpF2(S,id,r,x,k,die){
  if(k==='fnSalto'){const p0=S.board.find(q=>q.id===id),dr=Math.sign(r-p0.r),dc=Math.sign(x-p0.x);
    return applyMove({...S,board:S.board.map(q=>q.id===id?{...q,r:r-dr,x:x-dc,mv:true}:q)},id,r,x,'fnSalto',die)}
  POOLW=poolsCopy(S);const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),AR=[];
  for(const[cr,cc]of[[p.r+dr,p.x+dc],[r,x]]){POOLW[cr+','+cc]={k:'blood',c:p.c,n:0,hit:{}};const q=b.find(z=>z.r===cr&&z.x===cc);if(q)poolTouch(POOLW,q,[[cr,cc]],AR);AR.push({r:cr,x:cc,txt:'🩸',col:'#ff2a4a'})}
  p.rv=true;
  const last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt:`🩸 ${N(p.t,p.sk||FV(p.c))} deja un área de sangre`},area:AR};
  const patch=endTurn(S,b,last,[],null,!isFinal(S,2));patch.pools=POOLW;POOLW=null;return spend(S,patch,id,2,'h2')}
// efectos de los golpes de esta tanda (después del combate)
function furCombat2(S,p,d,B,b,losers,AF){const live=z=>z&&!losers.includes(z)&&HP(z)>0,ab=B.ab,die=B.die||0,add=t=>{B.lbl=(B.lbl?B.lbl+' · ':'')+t};
  const bleed=(z,n)=>{if(!live(z)||T[z.t].fixed)return;addBl(z,n);AF.push({r:z.r,x:z.x,txt:'🩸+'+n,col:'#ff2a4a',dmg:1})};
  const pois=(z,n)=>{if(live(z)&&!T[z.t].fixed&&addVn(z,n))AF.push({r:z.r,x:z.x,txt:'☠+'+n,col:'#7dff4a',dmg:1})};
  if(live(d)&&!T[d.t].fixed){
    if(ab==='gzGolpe'&&die<=3){bleed(d,1);add('SANGRADO +1')}
    if(ab==='asGolpe'){const n=die<=3?1:2;bleed(d,n);add('SANGRADO +'+n)}
    if(ab==='fnSalto'&&die>=4){bleed(d,1);add('SANGRADO +1')}}
  // Vrakk, Lluvia de hachas: daño base también a los enemigos de los lados del objetivo
  if(ab==='vkLluvia'){const dr=d.r-p.r,side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]];let n=0;
    for(const[a1,a2]of side){const z=b.find(q=>q.r===d.r+a1&&q.x===d.x+a2);if(!z||z.c===p.c||T[z.t].fixed||!live(z))continue;
      const dm=Math.max(0,ATK(p.t,true)+(p.fr?1:0)+(p.mt||0)-(z.fr?2:0));z.hp=Math.max(0,HP(z)-dm);z.rv=true;n++;
      AF.push({r:z.r,x:z.x,txt:'−'+dm,col:'#ff8a2a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)losers.push(z)}
    if(n)add(`LLUVIA DE HACHAS: ${n} MÁS`)}
  // Thorghul (pasiva): cada vez que recibe daño, el que se lo hizo recibe veneno +1 y sangrado +1
  if(d.t==='Th'&&!B.far&&B.dHp1<B.dHp0&&live(p)&&!T[p.t].fixed){pois(p,1);bleed(p,1);add('ESPINAS: VENENO +1 Y SANGRADO +1')}
  if(p.t==='Th'&&B.aHp1<B.aHp0&&live(d)&&!T[d.t].fixed){pois(d,1);bleed(d,1);add('ESPINAS: VENENO +1 Y SANGRADO +1')}
  // Yrzka: al explotar pone Frenesí a los aliados a 2 casillas
  {const yz=p.t==='Yz'?p:d.t==='Yz'&&!DSX(p)?d:null;
    if(yz){let n=0;for(const z of b)if(z!==yz&&z.c===yz.c&&FURI(z)&&live(z)&&cheb(z,yz)<=2){z.fr=1;z.frN=0;n++;AF.push({r:z.r,x:z.x,txt:'🔥 Frenesí',col:'#ff8a2a'})}
      if(n)add(`FRENESÍ A ${n} ALIADO${n>1?'S':''}`)}}
  // Asthria: recuerda el daño que recibió en este combate (lo devolverá en el siguiente)
  for(const q of[p,d])if(q.t==='As')q.ad=Math.max(0,q===p?B.aHp0-B.aHp1:B.dHp0-B.dHp1)}
// Gruznak, Martirio: pierde 4 de vida y da +2 de daño a los 2 aliados más cercanos (a 2 casillas o menos) este turno y el siguiente
const furMartirioAllies=(b,p)=>b.filter(q=>q!==p&&q.c===p.c&&!T[q.t].fixed&&cheb(q,p)<=2).sort((a,z)=>cheb(a,p)-cheb(z,p)).slice(0,2);
const furMartirioOk=(S,p)=>HP(p)>4&&furMartirioAllies(S.board,p).length>0;
function furMartirio(p,b,fx,AR){const al=furMartirioAllies(b,p);p.hp=HP(p)-4;p.rv=true;fx.push({r:p.r,x:p.x,v:-4,t:p.t,c:p.c,dead:false});
  for(const q of al){q.mt=2;q.mtN=0;AR.push({r:q.r,x:q.x,txt:'⚔ +2',col:'#ffb020'})}
  return `🩸 Martirio: ${N(p.t,p.sk||FV(p.c))} pierde 4 de vida y da +2 de daño a ${al.length} aliado${al.length===1?'':'s'}`}
Object.assign(SELFAB,{Gz:[['martirio','🩸 Martirio','Pierde 4 de vida. Da +2 de daño a los 2 aliados más cercanos (a 2 casillas o menos) este turno y el siguiente']]});
// IA: qué habilidad usar al golpear
function furAI(p,d){const me=T[p.t].ab;
  if(me==='bruzkha')return'bzGolpe';if(me==='thorghul')return'thGolpe';
  if(me==='vrakk'){const dr=d.r-p.r,side=dr?[[0,1],[0,-1]]:[[1,0],[-1,0]];return side.some(([a,c])=>S.board.some(q=>q.r===d.r+a&&q.x===d.x+c&&q.c!==p.c&&!T[q.t].fixed))?'vkLluvia':'vkHacha'}
  if(me==='serkiak')return d.rv&&ATK(d.t)>=3&&d.t!=='F'?'skEscudo':'skGolpe';
  if(me==='gruznak')return'gzGolpe';if(me==='asthria')return'asGolpe';
  if(me==='fenrulk'||me==='yrzka')return null;
  return undefined}
// textos
Object.assign(ABDESC,{
  bruzkha:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe Rompecadenas</b><span class="ad">Dado 1–3: +1 · 4–6: +2 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Cadenas rotas</b><span class="ad">Los aliados a 3 casillas o menos de ella se mueven 1 casilla más.</span></div>'+FPAS,
  thorghul:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe de Espina</b><span class="ad">Dado 1–3: +1 · 4–6: +2 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Espejo de espinas</b><span class="ad">Cada vez que recibe daño de un golpe cuerpo a cuerpo, el que se lo hizo recibe veneno +1 y sangrado +1. Los ataques a distancia no lo activan.</span></div>'+FPAS,
  vrakk:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Hacha voladora</b><span class="ad">Ataca a 3 casillas en línea recta. Dado 1–3: daño base · 4–6: +1 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Lluvia de hachas</b><span class="ad">Daño base al enemigo y a los que tiene a izquierda y derecha.</span></div>'+FPAS,
  serkiak:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe de Serkiak</b><span class="ad">Dado 1–2: +1 · 3–4: +2 · 5–6: +3 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Escudo de guerra</b><span class="ad">Daño base. Resta al daño que le devuelvan: dado 1–3 = −3 · 4–6 = −4.</span></div>'+FPAS,
  gruznak:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe sangrante</b><span class="ad">Dado 1–3: sangrado +1 · 4–6: +1 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Martirio</b><span class="ad">Pierde 4 de vida y da +2 de daño a 2 aliados a 2 casillas o menos, este turno y el siguiente.</span></div>'+FPAS,
  yrzka:'<div class="ab"><span class="ak">Habilidad 1</span><b>Kamikaze</b><span class="ad">Cuando golpea o la golpean, se destruye y hace 10 de daño al enemigo. Pone Frenesí a los aliados a 2 casillas.</span></div>'+FPAS,
  fenrulk:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Salto del carnicero</b><span class="ad">Salta sobre un enemigo a 2 o 3 casillas en línea recta y lo golpea con +1. Dado 4–6: además sangrado +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Área de sangre</b><span class="ad">Crea un área de sangre en 2 casillas seguidas durante 3 turnos: sangrado +2 a los enemigos que lo pisen.</span></div>'+FPAS,
  asthria:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe vengativo</b><span class="ad">Dado 1–3: +1 y sangrado +1 · 4–6: +2 y sangrado +2.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Venganza</b><span class="ad">Cuando la atacan, devuelve su daño base más el daño que recibió en su combate anterior.</span></div>'+FPAS});
Object.assign(ABH,{bruzkha:[['bzGolpe','⚔ Golpe Rompecadenas','Dado 1–3: +1 · 4–6: +2 de daño']],thorghul:[['thGolpe','⚔ Golpe de Espina','Dado 1–3: +1 · 4–6: +2 de daño']],
  vrakk:[['vkHacha','🪓 Hacha voladora','Dado 1–3: daño base · 4–6: +1 de daño'],['vkLluvia','🪓 Lluvia de hachas','Daño base al enemigo y a los de sus lados (izquierda y derecha)']],
  serkiak:[['skGolpe','⚔ Golpe de Serkiak','Dado 1–2: +1 · 3–4: +2 · 5–6: +3 de daño'],['skEscudo','🛡 Escudo de guerra','Daño base. Resta al daño que te devuelvan: 1–3 = −3 · 4–6 = −4']],
  gruznak:[['gzGolpe','⚔ Golpe sangrante','Dado 1–3: sangrado +1 · 4–6: +1 de daño']],asthria:[['asGolpe','⚔ Golpe vengativo','Dado 1–3: +1 y sangrado +1 · 4–6: +2 y sangrado +2']]});
Object.assign(ABILA,{bruzkha:'Golpe · Aliados a 3 se mueven +1',thorghul:'Golpe · Espinas: veneno y sangrado',vrakk:'Ataca a 3 · Hacha voladora · Lluvia de hachas',serkiak:'Golpe · Escudo de guerra',
  gruznak:'Golpe sangrante · Martirio',yrzka:'Explota: 10 de daño · Frenesí a aliados',fenrulk:'Salto a 3 · Área de sangre',asthria:'Golpe vengativo · Venganza'});

// ===================== RANGO EN EL TABLERO (regla de la facción) =====================
// Al seleccionar una carta de Furia Guerrera, el tablero pinta el alcance de sus habilidades (el del ataque normal sale solo, en amarillo, por RANGE en reglas.js).
// Colores: 'h' verde = curar · 'c' cian = apoyo/aura · 't' morado = objetivo o salto · 'v' naranja = zona.
// AL AÑADIR UNA CARTA NUEVA DE LA FACCIÓN con alcance: ponerla en FURAR (cuadrado de n casillas) o, si va en línea recta, en furRange.
const FURAR={Bz:['c',3],Kh:['c',3],Zk:['t',4],Bk:['h',4],Gz:['c',2]};
function furRange(p){const out=[];if(!p||!T[p.t]||!T[p.t].fur)return out;const a=FURAR[p.t];if(a)out.push({k:a[0],c:squareCells(p,a[1])});
  // Fenrulk: salto a 2–3 casillas en línea recta (morado) y área en las 2 casillas seguidas (naranja)
  if(p.t==='Fn'){const j=[],c=[];for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=1;k<=3;k++){const r=p.r+dr*k,x=p.x+dc*k;if(r<0||x<0||r>=ROWS||x>=COLS)break;if(k>=2)j.push([r,x]);if(k<=2)c.push([r,x])}
    out.push({k:'t',c:j},{k:'v',c});}
  return out}

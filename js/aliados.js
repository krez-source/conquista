// ===================== ALIADOS DEL CASTILLO (`cas`, de David; 27-nov-2026) =====================
// Solo existen en el Ascenso al Castillo: se compran en «Comprar unidades» (pestaña propia) y luchan junto a CUALQUIER facción.
// Las 4 son legendarias. Su facción visual es 'cas' (marco dorado). Va en su propio archivo (se carga después de carmesi.js).
// Estado nuevo: Sobrecarga `q.sc` = +3 de daño (al golpear y al devolver el golpe) hasta que empieza el siguiente turno de su dueño.
// Enganches en otros archivos: resolve (Sobrecarga, casRed del Guardián, DSX del Incursor) y applyMove (casPass) en partida.js;
// moves (casMoves), spTargets (casTargets), tickStatus (casTick) e ISLEG en reglas.js; iconos en combate.js; rango en menus.js.
Object.assign(T,{Gc:{r:2,hp:25,c:1,cas:1,ab:'gcastillo'},Ic:{r:4,hp:15,c:1,cas:1,ab:'icastillo'},Cp:{r:2,hp:15,c:1,cas:1,ab:'capellana'},Ad:{r:3,hp:12,c:1,cas:1,ab:'aldric'}});
const LEGK=['Gc','Ic','Cp','Ad'];
Object.assign(RANGE,{Ic:2,Cp:4,Ad:3});Object.assign(MVN,{Ic:4,Cp:2,Ad:3});
Object.assign(AIEQ,{Gc:'G',Ic:'So',Cp:'H',Ad:'Br'});
const CASN={Gc:'Guardián del Castillo',Ic:'Incursor del Castillo',Cp:'Capellana del Ascenso',Ad:'Aldric, Guardián del Umbral'};
NAMES.cas={...SALN,...CASN};for(const c in NAMES)for(const k in CASN)if(!NAMES[c][k])NAMES[c][k]=CASN[k];
FACN.cas='Aliados del Castillo';
Object.assign(ART,{Gc:{sky:['#0c0a08','#2a2418'],glow:'#ffd25a',m:'runes',fl:'Nadie cruza la puerta sin su permiso.'},Ic:{sky:['#06080c','#1a2230'],glow:'#7fd0ff',m:'moon',fl:'Conoce cada pasadizo del castillo.'},
  Cp:{sky:['#0c0a04','#3a2e10'],glow:'#ffe27a',m:'runes',fl:'Su plegaria sube con los que ascienden.'},Ad:{sky:['#04061a','#141a40'],glow:'#7fb0ff',m:'storm',fl:'Guarda el umbral entre dos mundos.'}});
// ---- pasivas del Guardián ----
// −1 de daño recibido en combate por cada enemigo pegado (también en diagonal)
const casRed=q=>{if(!q)return 0;const eqR=(typeof legRed==='function'?legRed(q):0);   /* v793: el Boost (antes Equipamiento) ya no quita daño */if(q.t!=='Gc')return eqR;const b=GMB()||[];return b.filter(z=>z.c!==q.c&&!T[z.t].fixed&&cheb(z,q)===1).length+eqR};
// +1 a cada curación que recibe por cada aliado pegado (se mira al terminar la jugada: si ha ganado vida, se suma)
{const et0=endTurn;endTurn=function(S0,b,last){try{for(const q of b){if(q.t!=='Gc'||HP(q)<=0)continue;const o=(S0.board||[]).find(z=>z.id===q.id);if(!o||HP(q)<=HP(o))continue;
    const n=b.filter(z=>z!==q&&z.c===q.c&&!T[z.t].fixed&&HP(z)>0&&cheb(z,q)===1).length,h0=HP(q);if(!n)continue;q.hp=Math.min(T[q.t].hp,h0+n);
    if(q.hp>h0&&last)(last.area=last.area||[]).push({r:q.r,x:q.x,txt:'🛡 +'+(q.hp-h0),col:'#5dff8a'})}}catch(e){console.warn(e)}
  return et0.apply(this,arguments)}}
// ---- Sobrecarga: se quita al empezar el turno de su dueño ----
function casTick(b,nx){for(const q of b)if(q.c===nx&&q.sc)delete q.sc}
// ---- Incursor del Castillo: atraviesa obstáculos (no puede acabar encima) y, si lo hace, cura +1 a todos sus aliados ----
const casBlk=(r,c)=>{const t=terr(r,c);return t==='barr'||t==='mount'||t==='lake'};
function casMoves(p,b,m){const out=[],L=Math.max(MVN.Ic||4,p.esc||0);
  for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])for(let k=1;k<=L;k++){const r=p.r+dr*k,c=p.x+dc*k;
    if(r<0||c<0||r>=ROWS||c>=COLS||castleOf(terr(r,c)))break;if(casBlk(r,c))continue;const o=m[r+','+c];if(o&&!inSmoke(o))break;if(!o)out.push({r,x:c})}
  return out}
function casPass(p,b,r,x,last){if(!pathCells(p.r,p.x,r,x).slice(0,-1).some(([a,c])=>casBlk(a,c)))return;const AR=last.area=last.area||[];let n=0;
  for(const q of b){if(q===p||q.c!==p.c||T[q.t].fixed||HP(q)<=0)continue;const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+1);if(q.hp>h0){n++;AR.push({r:q.r,x:q.x,txt:'+1',col:'#5dff8a'})}}
  AR.push({r,x,txt:'🏰',col:'#ffd25a'})}
// ---- habilidades con objetivo ----
const casFree=(b,r,c)=>r>=0&&c>=0&&r<ROWS&&c<COLS&&!b.some(z=>z.r===r&&z.x===c)&&!casBlk(r,c)&&!castleOf(terr(r,c));
// casillas junto al Guardián: detrás (s=-1) o delante (s=1), en orden de preferencia
const casPref=(p,s)=>{const f=(p.c==='red'?1:-1)*s;return[[p.r+f,p.x],[p.r+f,p.x-1],[p.r+f,p.x+1],[p.r,p.x-1],[p.r,p.x+1]]};
const SPK={gcA:[1,'h1'],gcE:[2,'h2'],cpCura:[1,'h1'],cpArea:[2,'h2'],adSc:[1,'h1'],adP:[2,'h2']};
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){SPK['gcA_'+i+'_'+j]=[1,'h1'];SPK['gcE_'+i+'_'+j]=[2,'h2'];if(Math.abs(i)<=1&&Math.abs(j)<=1&&(i||j))SPK['adP_'+i+'_'+j]=[2,'h2']}
Object.assign(SPF,SPK);Object.assign(SPC,SPK);
function casTargets(p,b,out){const ally=q=>q!==p&&q.c===p.c&&!T[q.t].fixed,foe=q=>q.c!==p.c&&!T[q.t].fixed&&!q.air&&q.t!=='Bo';
  if(p.t==='Gc')for(const[k,ok]of[['gcA',ally],['gcE',foe]]){const L=b.filter(q=>ok(q)&&cheb(q,p)<=3);
    for(const q of L){out.push({r:q.r,x:q.x,sp:k});for(const z of L)if(z!==q)out.push({r:q.r,x:q.x,sp:k+'_'+(z.r-p.r)+'_'+(z.x-p.x)})}}
  if(p.t==='Cp')for(const q of b)if(q.c===p.c&&!T[q.t].fixed&&cheb(q,p)<=4){out.push({r:q.r,x:q.x,sp:'cpCura'});out.push({r:q.r,x:q.x,sp:'cpArea'})}
  if(p.t==='Ad')for(const q of b){if(cheb(q,p)>3)continue;if(ally(q))out.push({r:q.r,x:q.x,sp:'adSc'});
    if(foe(q))for(const z of b)if(z!==q&&foe(z)&&cheb(z,q)===1)out.push({r:q.r,x:q.x,sp:'adP_'+(z.r-q.r)+'_'+(z.x-q.x)})}}
const casNm=z=>z?(z.rv||z.c===(typeof viewer==='function'?viewer():'blue')?N(z.t,z.sk||FV(z.c)):'una carta oculta'):'';
const casAt=(r,c)=>((typeof S!=='undefined'&&S&&S.board)||[]).find(z=>z.r===r&&z.x===c);
{const o=spOptF;spOptF=function(k,p,q){if(!SPK[k])return o(k,p,q);const[pre,i,j]=k.split('_'),cost=SPK[k][0]===1?'1 punto · habilidad 1':'2 puntos · habilidad 2';
  if(pre==='gcA'){const z=i!=null?casAt(p.r+ +i,p.x+ +j):null;return[k,z?'🛡 Llamada del Guardián (2)':'🛡 Llamada del Guardián',`Trae ${z?`a ${casNm(q)} y a ${casNm(z)}`:`a ${casNm(q)}`} detrás del Guardián: cura +3 y bendición · Rango 3`,cost]}
  if(pre==='gcE'){const z=i!=null?casAt(p.r+ +i,p.x+ +j):null;return[k,z?'⛓ Cadenas del Guardián (2)':'⛓ Cadenas del Guardián',`Trae ${z?`a ${casNm(q)} y a ${casNm(z)}`:`a ${casNm(q)}`} delante del Guardián: 4 de daño y ${z?'aturdidos':'aturdido'} (su próximo turno no se mueve${z?'n':''} ni ataca${z?'n':''}) · Rango 3`,cost]}
  if(k==='cpCura')return[k,'✚ Bendición de la Capellana',`A ${casNm(q)}: dado 1–3 = cura +3 e Inmortalidad · 4–6 = cura +5 y Evasión · Rango 4`,cost];
  if(k==='cpArea')return[k,'✨ Plegaria del Ascenso','Cura a todos los aliados a 4 casillas de la Capellana (ella incluida): dado 1–3 = +2 · 4–6 = +3',cost];
  if(k==='adSc')return[k,'⚡ Sobrecarga',`${casNm(q)} hace +3 de daño durante 1 turno (también al devolver golpes) · Rango 3`,cost];
  const z=casAt(q.r+ +i,q.x+ +j);return[k,'⚔ Discordia',`Obliga a ${casNm(q)} a golpear a ${casNm(z)}, y este le devuelve el golpe · Rango 3`,cost]}}
{const a0=applySpF;applySpF=function(S0,id,r,x,k,die){return SPK[k]?applyCas(S0,id,r,x,k,die):a0.apply(this,arguments)}}
function casBless(q){delete q.bl;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}}
const casHeal=(q,n,AR)=>{const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+n);if(AR)AR.push({r:q.r,x:q.x,txt:'+'+(q.hp-h0),col:'#5dff8a'});return q.hp-h0};
function applyCas(S0,id,r,x,k,die){POOLW=poolsCopy(S0);const b=S0.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPK[k],AR=[],los=[],nm=z=>N(z.t,z.sk||FV(z.c));
  const[pre,i,j]=k.split('_');let txt='';
  if(pre==='gcA'||pre==='gcE'){const front=pre==='gcE',z2=i!=null?b.find(z=>z.r===p.r+ +i&&z.x===p.x+ +j):null,L=[q,...(z2&&z2!==q?[z2]:[])],pref=casPref(p,front?1:-1);
    for(const z of L){if(!pref.some(([a,c])=>a===z.r&&c===z.x)){const cell=pref.find(([a,c])=>casFree(b,a,c));
        if(cell){z.r=cell[0];z.x=cell[1];if(vnStep(z)&&HP(z)<=0){los.push(z);AR.push({r:z.r,x:z.x,txt:'☠',col:'#7dff4a',dmg:1,dead:true,t:z.t,c:z.c});continue}poolTouch(POOLW,z,[[z.r,z.x]],AR);if(HP(z)<=0){los.push(z);continue}}}
      if(front){z.rv=true;z.hp=Math.max(0,HP(z)-4);z.zz=1;AR.push({r:z.r,x:z.x,txt:'−4 Zz',col:'#ff4a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c});if(z.hp<=0)los.push(z)}
      else{casHeal(z,3,AR);casBless(z);AR.push({r:z.r,x:z.x,txt:'✨',col:'#ffe08a'})}}
    txt=front?`⛓ ${nm(p)} arrastra a ${L.length} enemigo${L.length>1?'s':''} delante de él: −4 y aturdido${L.length>1?'s':''}`:`🛡 ${nm(p)} llama a ${L.map(nm).join(' y ')}: +3 y bendición`}
  if(k==='cpCura'){if(die<=3){casHeal(q,3,AR);addIm(q);AR.push({r,x,txt:'♾',col:'#ffe08a'})}else{casHeal(q,5,AR);q.ev=1;q.evN=0;AR.push({r,x,txt:'💨',col:'#9ad8ff'})}
    txt=`✚ ${nm(p)} bendice a ${nm(q)}: ${die<=3?'+3 e Inmortalidad':'+5 y Evasión'} (dado ${die})`}
  if(k==='cpArea'){const n=die<=3?2:3;let c=0;for(const z of b)if(z.c===p.c&&!T[z.t].fixed&&cheb(z,p)<=4&&HP(z)<T[z.t].hp){casHeal(z,n,AR);c++}txt=`✨ Plegaria del Ascenso: +${n} a ${c} aliado${c===1?'':'s'} (dado ${die})`}
  if(k==='adSc'){q.sc=1;AR.push({r,x,txt:'⚡ +3',col:'#ffb020'});txt=`⚡ ${nm(p)} da Sobrecarga a ${nm(q)}: +3 de daño este turno`}
  if(pre==='adP'){const z=b.find(w=>w.r===q.r+ +i&&w.x===q.x+ +j);if(z){const B=resolve(q,z,null,0,false);
      const da=B.dHp0-B.dHp1,db=B.aHp0-B.aHp1;q.hp=B.aHp1;z.hp=B.dHp1;q.rv=true;z.rv=true;
      AR.push({r:z.r,x:z.x,txt:'−'+da,col:'#ff4a3a',dmg:1,dead:z.hp<=0,t:z.t,c:z.c},{r:q.r,x:q.x,txt:'−'+db,col:'#ff4a3a',dmg:1,dead:q.hp<=0,t:q.t,c:q.c});
      if(q.hp<=0)los.push(q);if(z.hp<=0)los.push(z);txt=`⚔ Discordia: ${nm(q)} golpea a ${nm(z)} (−${da}) y recibe −${db}`}}
  const nb=b.filter(z=>!los.includes(z)),last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k:pre,txt},area:AR};
  const patch=endTurn(S0,nb,last,los,null,!isFinal(S0,cost));patch.pools=POOLW;POOLW=null;return spend(S0,patch,id,cost,mark)}
// ---- textos ----
const KPAS=(n,t)=>`<div class="ab"><span class="ak">Pasiva</span><b>${n}</b><span class="ad">${t}</span></div>`;
Object.assign(ABDESC,{
  gcastillo:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 3</span><b>Llamada del Guardián</b><span class="ad">Elige hasta 2 aliados: los trae detrás de él, los cura +3 y los bendice.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 3</span><b>Cadenas del Guardián</b><span class="ad">Elige hasta 2 enemigos: los trae delante de él, les hace 4 de daño y los aturde (su siguiente turno no pueden moverse ni atacar).</span></div>'+KPAS('Muralla viva','Recibe 1 de daño menos por cada enemigo que tenga pegado.')+KPAS('Juramento','Cada curación que recibe le cura +1 más por cada aliado que tenga pegado.'),
  icastillo:KPAS('Pasadizos del castillo','Puede atravesar obstáculos (no acabar encima). Cuando lo hace, cura +1 a todos sus aliados.')+KPAS('Manos expertas','Desactiva trampas y bombas, y rompe runas y artefactos de un solo golpe (como el desactivador).'),
  capellana:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 4</span><b>Bendición de la Capellana</b><span class="ad">A un aliado. Dado 1–3: cura +3 e Inmortalidad · 4–6: cura +5 y Evasión.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 4</span><b>Plegaria del Ascenso</b><span class="ad">Cura a todos los aliados a 4 casillas en todas direcciones: dado 1–3 = +2 · 4–6 = +3.</span></div>',
  aldric:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto · Rango 3</span><b>Sobrecarga</b><span class="ad">A un aliado: +3 de daño durante 1 turno (también al devolver golpes).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos · Rango 3</span><b>Discordia</b><span class="ad">Elige un enemigo y otro enemigo pegado a él: el primero golpea al segundo y el segundo le devuelve el golpe.</span></div>'});
Object.assign(ABILA,{gcastillo:'Trae aliados (cura y bendice) · Trae enemigos (−4 y aturde)',icastillo:'Ataca a 2 · Mueve 4 · Atraviesa obstáculos · Desactiva',capellana:'Ataca a 4 · Cura con Inmortalidad o Evasión · Plegaria',aldric:'Ataca a 3 · Sobrecarga · Discordia'});
// ---- rango en el tablero (misma regla que Furia y Carmesí) ----
const CASAR={Gc:['t',3],Cp:['h',4],Ad:['c',3]};
function casRange(p){const out=[];if(!p||!T[p.t]||!T[p.t].cas)return out;const a=CASAR[p.t];if(a)out.push({k:a[0],c:squareCells(p,a[1])});return out}
// ---- colores, marco (el azul teñido de oro) y dibujos (art/cas_<tipo>.webp) ----
THM.cas={grad:['#fff4d0','#e0a830'],stroke:'#000',glow:'#ffc83a',ink:'#eee0c0',plate:['#1c1606','#0c0a03'],trim:'#b8902e',rune:'rgba(255,200,80,',bar:['#ffd25a','#7a5a08']};
SWIRL.cas={bg:['#1a1403','#4a3a08','#100c02'],arm:[255,210,90],arm2:[255,240,190],deep:[100,80,10],line:'#d8b45a',dark:'#2a2006'};
TEAM.cas=['#b8902e','#2a2006','#ffd25a'];GLOWC.cas='#ffc83a';
function casFrame(F){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  g.globalCompositeOperation='color';g.fillStyle='#d8a838';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0);
  FRAME.cas=cv;NORM.cas=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='cas'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{let tries=0;const w=()=>{if(FRAME.blue)casFrame(FRAME.blue);else if(tries++<60)setTimeout(w,500)};w()}
for(const t of LEGK){const img=new Image();img.onload=()=>{IMGART[t+'_cas']=img;
  for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='cas'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/cas_'+t+'.webp'}

// ===================== MODO RÁPIDO (Partida Rápida) =====================
// Tablero 8×8 (RAPF en reglas.js), cada jugador coloca 8 cartas en sus 2 filas: máximo 4 legendarias y 4 normales,
// sin repetir, sin orbe y sin runa. Gana quien destruya todas las cartas del rival. El resto de reglas, como el modo normal.
// Se carga después de carmesi.js (necesita todas las facciones ya creadas).
let RAP_L=4,RAP_N=4;   // el modo Boss (jefe.js) los baja a 3 y 3
const rapLeg=t=>t!=='B'&&ISLEG(t);
const rapCnt=(pl,leg)=>Object.keys(pl).filter(t=>t!=='F'&&t!=='B'&&rapLeg(t)===leg).reduce((a,t)=>a+pl[t],0);
if(RAPM){
  // 1 de cada carta; orbe y runa fuera
  for(const o of[ORDER,ORDER_P,ORDER_D,ORDER_A,ORDER_T,ORDER_F,ORDER_C,ORDER_W,ORDER_E])for(const t of o)T[t].c=t==='F'||t==='B'?0:1;
  T.Db.c=0;DECK=8;
  const cap0=capLeft;
  capLeft=function(t,pl){if(ADVD)return cap0(t,pl);if(t==='F'||t==='B'||!T[t].c)return 0;
    if(Object.values(pl).reduce((a,b)=>a+b,0)>=DK())return 0;
    const lg=rapLeg(t);if(rapCnt(pl,lg)>=(lg?RAP_L:RAP_N))return 0;return Math.max(0,1-(pl[t]||0))};
  const de0=deckErr;
  deckErr=function(dr){if(ADVD)return de0(dr);const m={};Object.values(dr).forEach(t=>m[t]=(m[t]||0)+1);const n=Object.values(dr).length,V=viewer(),e=[];
    if(n>DK())e.push(`hay ${n} cartas y el máximo es ${DK()}`);
    for(const t in m){if(t==='F'||t==='B')e.push(`${N(t,V)} no se puede jugar en este modo`);else if(m[t]>1)e.push(`${m[t]}× ${N(t,V)} (no se pueden repetir)`)}
    const nl=rapCnt(m,true),nn=rapCnt(m,false);if(nl>RAP_L)e.push(`${nl} legendarias (máximo ${RAP_L})`);if(nn>RAP_N)e.push(`${nn} normales (máximo ${RAP_N})`);
    const bad=Object.keys(dr).filter(k=>{const[r,c]=k.split(',').map(Number);return!inZone(V,r,c)}).length;if(bad)e.push(`${bad} carta${bad>1?'s':''} fuera de tu zona`);
    return e.join(' · ')};
  // al azar: 4 legendarias y 4 normales distintas de la facción (sin el desactivador, que aquí no tiene runas ni cofres)
  randDeck=function(side){let V=side;if(!V)try{V=viewer()}catch(e){V='blue'}const o=ORDF(V).filter(t=>T[t].c>0&&t!=='D'&&facT(t,FV(V))!=='Db');
    return[...shuffle(o.filter(rapLeg)).slice(0,RAP_L),...shuffle(o.filter(t=>!rapLeg(t))).slice(0,RAP_N)]};
  // se pierde al quedarse sin cartas (o si ninguna puede hacer nada)
  const lo0=loses;
  loses=function(col,b){if(ADV)return lo0(col,b);const mine=b.filter(p=>p.c===col&&p.t!=='Bo'&&!(T[p.t]&&T[p.t].tur));
    if(!mine.length)return'perdió todas sus cartas';
    if(!mine.some(p=>p.zz||moves(p,b).length||attacks(p,b).length||healTargets(p,b).length))return'no puede mover ninguna carta';return null};
  // despliegue de la IA (en coordenadas del lado azul): tiradores y sanadores atrás, el resto delante y hacia el centro
  const ais0=aiSetup;
  aiSetup=function(copy){if(ADV)return ais0(copy);let side='blue';try{side=AIC()}catch(e){}
    const deck=randDeck(side),F=FIELD,back=[],front=[];
    for(let c=F.c0;c<=F.c1;c++){back.push([F.r1,c]);front.push([F.r1-1,c])}
    const mid=L=>shuffle(L.slice()).sort((a,b)=>Math.abs(a[1]-5.5)-Math.abs(b[1]-5.5)+(Math.random()-.5)*3);
    const B=mid(back),Fr=mid(front),used=new Set(),out=[];
    const put=(L,t)=>{const z=L.find(z=>!used.has(z+''))||[...B,...Fr].find(z=>!used.has(z+''));used.add(z+'');out.push({id:'b'+out.length,c:'blue',t,r:z[0],x:z[1]})};
    for(const t of deck)put(['R','H','Br','Ma'].includes(AT(EQB[t]||t))||RANGE[t]?B:Fr,t);
    return out};
}
// escenario: se quitan del tablero tumbas, castillos y cofres, se ven solo las casillas del 8×8 y se le pone un borde dorado
function rapStage(){if(!RAPM||!R3)return;const a=W(0,0),z=W(ROWS-1,COLS-1),x0=Math.min(a.x,z.x)-.6,x1=Math.max(a.x,z.x)+.6,z0=Math.min(a.z,z.z)-.6*CZ,z1=Math.max(a.z,z.z)+.6*CZ;
  const Bx=new THREE.Box3(),c=new THREE.Vector3(),sz=new THREE.Vector3(),keep=o=>{for(let q=o;q;q=q.parent)if(q===R3.dyn||q===R3.rapG||q===R3.ascObs)return true;/* obstáculos del Ascenso */return false};
  // caja de cada pieza a partir de la de su geometría (se calcula una vez): setFromObject recorre todos los vértices y daba tirones
  const boxOf=o=>{const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();return Bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld)};
  for(const root of[R3.scene])if(root){root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||!o.visible||keep(o))return;boxOf(o);if(Bx.isEmpty())return;Bx.getCenter(c);Bx.getSize(sz);
    if(c.x>x0&&c.x<x1&&c.z>z0&&c.z<z1&&sz.x<4.5&&sz.z<4.5&&o.material!==GRIDMAT)o.visible=false})}
  R3.scene.traverse(o=>{if(o.userData&&o.userData.old&&o.visible&&o.position.x>x0&&o.position.x<x1&&o.position.z>z0&&o.position.z<z1)o.visible=false});   // castillos y vallas del decorado de repuesto
  if(typeof TOMB_CUBES!=='undefined'&&TOMB_CUBES)TOMB_CUBES.forEach(o=>o.visible=false);
  if(R3.chests)for(const k in R3.chests){const C=R3.chests[k];if(C.g)C.g.visible=false}
  try{advGridMask()}catch(e){}
  try{rapShrink()}catch(e){console.warn(e)}
  try{rapCut()}catch(e){console.warn(e)}
  if(R3.rapG)return;const g=new THREE.Group();R3.rapG=g;R3.scene.add(g);
  const F=RAPF,p=W(F.r0,F.c0),q=W(F.r1,F.c1),w=F.c1-F.c0+1,d=(F.r1-F.r0+1)*CZ,cx=(p.x+q.x)/2,cz=(p.z+q.z)/2;
  const rim=new THREE.MeshStandardMaterial({color:0xc9a24a,emissive:0x6a4a10,emissiveIntensity:.6,metalness:.6,roughness:.4});
  // el filo asoma 6 mm hacia dentro: si su cara coincide con la del marco de hierro, las dos parpadean (z-fighting)
  for(const[sx,sz2,px,pz]of[[w+.24,.12,0,d/2+.054],[w+.24,.12,0,-d/2-.054],[.12,d+.24,w/2+.054,0],[.12,d+.24,-w/2-.054,0]]){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,.1,sz2),rim);m.position.set(cx+px,.05,cz+pz);g.add(m)}
  rapShrink()}
// el tablero grande (bloque, casillas, marco de hierro y oro) se encoge al 8×8: lo de alrededor queda como el suelo de piedra del escenario
const RAP_DX=(COLS-(RAPF.c1-RAPF.c0+1))/2,RAP_DZ=(ROWS-(RAPF.r1-RAPF.r0+1))/2*CZ;   // lo que se quita por cada lado
function rapShrink(){if(!RAPM||!R3)return;const sc=R3.scene,Bx=new THREE.Box3(),c=new THREE.Vector3(),s=new THREE.Vector3();
  for(const o of sc.children){if(!o.isMesh||o.userData.rapS||o.material===GRIDMAT)continue;const gp=o.geometry&&o.geometry.parameters||{};
    const isTop=o.geometry&&o.geometry.type==='PlaneGeometry'&&Math.abs(gp.width-COLS)<.01&&o.material&&o.material.map;
    if(!(o.userData.gframe||Math.abs((gp.width||0)-(COLS+.6))<.01||isTop))continue;o.userData.rapS=1;
    Bx.setFromObject(o);Bx.getCenter(c);Bx.getSize(s);
    if(s.x>3)o.scale.x*=(s.x-2*RAP_DX)/s.x;if(s.z>3){const k=(s.z-2*RAP_DZ)/s.z;if(isTop)o.scale.y*=k;else o.scale.z*=k}
    if(Math.abs(c.x)>3)o.position.x-=Math.sign(c.x)*RAP_DX;if(Math.abs(c.z)>3)o.position.z-=Math.sign(c.z)*RAP_DZ;
    if(isTop){const m=o.material.map,F=RAPF;/* se recorta por el borde de las casillas (con 3 columnas, RAP_DX caía en media casilla) */m.repeat.set((F.c1-F.c0+1)/COLS,(F.r1-F.r0+1)/ROWS);m.offset.set(F.c0/COLS,(ROWS-1-F.r1)/ROWS);m.needsUpdate=true}}
  // muro bajo del escenario de Unreal alrededor del tablero
  if(typeof STAGE_ROOT!=='undefined'&&STAGE_ROOT&&!R3.rapW){let w=null;STAGE_ROOT.traverse(o=>{if(!w&&o.name&&/^Muro_mio_alrededor/.test(o.name))w=o});
    if(w){Bx.setFromObject(w);Bx.getSize(s);const pv=new THREE.Group();(MAP_MEM.Map_Cementerio?MAP_MEM.Map_Cementerio.g:sc).add(pv);pv.updateMatrixWorld(true);pv.attach(w);pv.scale.set((s.x-2*RAP_DX)/s.x,1,(s.z-2*RAP_DZ)/s.z);R3.rapW=pv}}}
// sin cofres tampoco quedan sus losas ni sus piedras: van fundidas en las mallas grandes del cementerio, así que se
// quitan los triángulos que caen dentro del tablero (el suelo, «Landscape», y el muro de alrededor no se tocan)
function rapCut(){if(!RAPM||!R3)return;const roots=[typeof STAGE_ROOT!=='undefined'?STAGE_ROOT:null,typeof CEM!=='undefined'?CEM:null].filter(Boolean);if(!roots.length)return;
  const F=RAPF,p=W(F.r0,F.c0),q=W(F.r1,F.c1),cx=(p.x+q.x)/2,cz=(p.z+q.z)/2,hx=(F.c1-F.c0+1)/2-.02,hz=(F.r1-F.r0+1)*CZ/2-.02;
  const Bx=new THREE.Box3(),v=new THREE.Vector3(),w=new THREE.Vector3();
  for(const root of roots){root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.rapCut)return;
    for(let n=o;n;n=n.parent)if(/Landscape|Muro_mio/.test(n.name||''))return;
    o.userData.rapCut=1;Bx.setFromObject(o);if(Bx.max.x<cx-hx||Bx.min.x>cx+hx||Bx.max.z<cz-hz||Bx.min.z>cz+hz)return;
    const g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,keep=[],groups=g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}],ng=[];let cut=0;
    for(const G of groups){const s0=keep.length;for(let i=G.start;i+2<Math.min(n,G.start+G.count);i+=3){const a=I?I.getX(i):i,b=I?I.getX(i+1):i+1,c=I?I.getX(i+2):i+2;
        w.set(0,0,0);for(const k of[a,b,c])w.add(v.fromBufferAttribute(P,k).applyMatrix4(o.matrixWorld));w.multiplyScalar(1/3);
        if(Math.abs(w.x-cx)<hx&&Math.abs(w.z-cz)<hz&&w.y>-.4&&w.y<3)cut++;else keep.push(a,b,c)}
      ng.push([s0,keep.length-s0,G.materialIndex])}
    if(!cut)return;const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(keep);
    if(g.groups.length)for(const G of ng)h.addGroup(...G);h.computeBoundingBox();h.computeBoundingSphere();o.geometry=h})}}
if(RAPM){let k=0;const iv=setInterval(()=>{if(typeof R3==='undefined'||!R3)return;k++;try{rapStage()}catch(e){console.warn(e)}if(k>=60)clearInterval(iv)},1000)}

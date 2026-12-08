// ---------- mapa nuevo del cementerio (prueba): se carga junto al escenario actual ----------
// el GLB (Draco) va en 4 trozos de menos de 15 MB; se guardan en la caché del navegador para no descargarlos otra vez
const CEM_V='cem2',CEM_PARTS=[0,1,2,3].map(i=>`stage/cementerio/cementerio_${i}.txt`);
let CEM=null,cemOn=(()=>{try{return localStorage.getItem('lgc:cem2')==='1'}catch(e){return false}})(),CEM_SC=null;   /* 8-dic-2026 (lo pidió David): por defecto el cementerio sencillo de ladrillos; el grande solo se baja si se pulsa M */
async function cemFetch(u){let c=null;try{c=await caches.open('lgc-'+CEM_V)}catch(e){}
  if(c){try{const r=await c.match(u);if(r)return await r.arrayBuffer()}catch(e){}}
  const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);const bs=atob((await r.text()).trim()),ua=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)ua[i]=bs.charCodeAt(i);const b=ua.buffer;
  if(c){try{await c.put(u,new Response(b.slice(0)))}catch(e){}}return b}
async function loadCementerio(scene){CEM_SC=scene;if(!cemOn)return;
  try{const t0=performance.now();const parts=await Promise.all(CEM_PARTS.map(cemFetch));
    const n=parts.reduce((a,b)=>a+b.byteLength,0),u8=new Uint8Array(n);let o=0;for(const p of parts){u8.set(new Uint8Array(p),o);o+=p.byteLength}
    const L=new THREE.GLTFLoader(),D=new THREE.DRACOLoader();D.setDecoderPath('lib/draco/');L.setDRACOLoader(D);
    L.parse(u8.buffer,'stage/cementerio/',g=>{if(scene.userData.dead)return;/* ya se ha cambiado de mapa */const m=g.scene;m.name='Cementerio_nuevo';
      m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;const mt=o.material;if(mt){if(mt.map)mt.map.anisotropy=8;if(mt.alphaTest>0)mt.side=THREE.DoubleSide}}});
      const done=new Set();m.traverse(o=>{if(!o.isMesh)return;[].concat(o.material).forEach(mt=>{if(mt&&!done.has(mt)){done.add(mt);cemNight(mt)}})});
      cemGroundToOld(m,scene);if(BOSSM)bossCutPit(m,scene);else{cemCopyPit(m);cemPitRocks(m)}sinkFloor(m);if(FAST)fastStrip(m);
      m.visible=cemOn;scene.add(m);CEM=m;cemFog();
      if(!CEMU.on){CEMU.on=1;(function tk(t){CEMU.uT.value=t/1000;requestAnimationFrame(tk)})(0)}
      console.log('cementerio cargado en',Math.round(performance.now()-t0),'ms');},e=>console.warn('cementerio: error',e))}
  catch(e){console.warn('cementerio no cargado',e)}}
// noche encantada alrededor: el tablero queda igual; lejos se oscurece y hay niebla a ras de suelo que se mueve
const CEMU={uT:{value:0}};
function cemNight(mt){mt.onBeforeCompile=sh=>{sh.uniforms.uT=CEMU.uT;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>'+String.fromCharCode(10)+'varying vec3 vWP;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>'+String.fromCharCode(10)+'vWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWP;uniform float uT;
float nh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*nz(p);p*=2.03;a*=.5;}return v;}`).replace('#include <fog_fragment>',`
  {float d=length(vWP.xz);
   float k=smoothstep(11.,55.,d);
   gl_FragColor.rgb*=mix(1.,.28,k);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(.75,.8,1.15),k);
   float n=fbm(vWP.xz*.08+vec2(uT*.035,uT*.02))*.7+fbm(vWP.xz*.25-vec2(uT*.05,0.))*.3;
   float h=1.-smoothstep(0.,2.8+n*2.5,vWP.y);
   float f=h*smoothstep(8.5,18.,d)*(.4+.6*n);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.17,.17,.26),clamp(f*1.25,0.,.9));
   float far=smoothstep(60.,260.,d);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.035,.035,.07),far);}
#include <fog_fragment>`)};mt.needsUpdate=true}
// el suelo gigante (cuando el mapa nuevo está oculto) usa el material del terreno del cementerio, con su mismo tamaño de textura
function cemGroundToOld(m,scene){let land=null;m.traverse(o=>{if(!land&&o.isMesh&&o.material&&/Ground/i.test(o.material.name||''))land=o});
  const g=R3.scene.getObjectByName('SueloGigante')||scene.getObjectByName('SueloGigante');if(!land||!g)return;
  const geo=land.geometry,uv=geo.attributes.uv,pos=geo.attributes.position;let mpu=4;
  if(uv&&pos){let a=0,b=0;const n=Math.min(uv.count,2000),st=Math.max(1,uv.count/n|0);
    for(let i=0;i+st<uv.count;i+=st){const du=Math.hypot(uv.getX(i+st)-uv.getX(i),uv.getY(i+st)-uv.getY(i)),dp=Math.hypot(pos.getX(i+st)-pos.getX(i),pos.getZ(i+st)-pos.getZ(i));if(du>1e-5&&dp>1e-4){a+=dp;b+=du}}
    if(b>0){const sc=new THREE.Vector3();land.getWorldScale(sc);mpu=a/b*sc.x}}
  const L0=land.material,tile=mpu/((L0.map&&L0.map.repeat.x)||1),rep=120/Math.max(.1,tile);
  // texturas nuevas a partir de la imagen (las del GLB no se pueden compartir con otra repetición)
  const mk=(t,srgb)=>{if(!t||!t.image)return null;const im=t.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;cv.getContext('2d').drawImage(im,0,0);
    const c=new THREE.CanvasTexture(cv);c.flipY=t.flipY;c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(rep,rep);c.anisotropy=8;if(srgb)c.encoding=THREE.sRGBEncoding;return c};
  const mt=new THREE.MeshStandardMaterial({name:'SueloGigante_Ground',map:mk(L0.map,true),normalMap:mk(L0.normalMap),roughnessMap:mk(L0.roughnessMap),roughness:L0.roughness,metalness:0});
  // suelo de tierra dentro de los huecos de los cofres (misma textura, misma escala)
  {const w=2,h=2*CZ,mk2=t=>{const c=mk(t,t===L0.map);if(c)c.repeat.set(w/tile,h/tile);return c};
   CEM_ROCKMAT=new THREE.MeshStandardMaterial({name:'RocasCofre_Tierra',map:mk(L0.map,true),normalMap:mk(L0.normalMap),roughnessMap:mk(L0.roughnessMap),roughness:L0.roughness,metalness:0});
   for(const t of['map','normalMap','roughnessMap'])if(CEM_ROCKMAT[t])CEM_ROCKMAT[t].repeat.set(1,1);
   PIT_SRC={L0,tile,mk};tombFloor();
   const pm=new THREE.MeshStandardMaterial({name:'SueloCofre_Tierra',map:mk2(L0.map),normalMap:mk2(L0.normalMap),roughnessMap:mk2(L0.roughnessMap),roughness:L0.roughness,metalness:0});
   for(const k of['L','R']){const c0=CHEST[k],cr=(c0[0][0]+c0[3][0])/2,cc=(c0[0][1]+c0[3][1])/2,p=W(cr,cc);
     const q=new THREE.Mesh(new THREE.PlaneGeometry(w-.06,h-.06),pm);q.rotation.x=-Math.PI/2;q.position.set(p.x,.009,p.z);q.receiveShadow=true;q.name='SueloCofre_'+k;m.add(q)}}
  cemNight(mt);g.material=mt;console.log('suelo gigante: material',L0.name,'casilla de textura',tile.toFixed(1),'m, repetido',rep.toFixed(1))}
// copia el hueco de piedra del cofre de la izquierda (casillas 6-7 / 3-4) al del otro cofre (6-7 / 7-8)
// rocas blancas de los huecos de los cofres: misma textura de tierra
let CEM_ROCKMAT=null;
function cemPitRocks(root){if(!CEM_ROCKMAT)return;let n=0;root.traverse(o=>{if(!o.isMesh||!o.material||o.material.name!=='_M_Master_Mountains')return;
  const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3());if(Math.abs(Math.abs(c.x)-2)<1.2&&Math.abs(c.z)<1.6&&c.y<1){o.material=CEM_ROCKMAT;n++}});
  console.log('rocas de los cofres con tierra:',n)}
// tablero Boss: el hueco del cofre (con sus piedras y su borde) se quita y se tapa con suelo liso
function bossCutPit(root,scene){root.updateMatrixWorld(true);const a=W(4.5,2.5),b=W(6.5,4.5),x0=Math.min(a.x,b.x)-.2,x1=Math.max(a.x,b.x)+.2,z0=Math.min(a.z,b.z)-.2,z1=Math.max(a.z,b.z)+.2;let cut=0;
  root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;const M=o.matrixWorld,v=new THREE.Vector3(),n=I?I.count:P.count,keep=[];let ch=0;
    for(let t=0;t<n;t+=3){let cx=0,cy=0,cz=0;for(let k=0;k<3;k++){v.fromBufferAttribute(P,I?I.getX(t+k):t+k).applyMatrix4(M);cx+=v.x;cy+=v.y;cz+=v.z}cx/=3;cy/=3;cz/=3;
      if(cx>x0&&cx<x1&&cz>z0&&cz<z1&&cy<1.5&&cy>-1.5&&Math.abs(cy)>.012){ch++;continue}for(let k=0;k<3;k++)keep.push(I?I.getX(t+k):t+k)}
    if(ch){const g2=g.clone();g2.setIndex(keep);o.geometry=g2;cut+=ch}});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0-.4,z1-z0-.4),new THREE.MeshStandardMaterial({color:0x17141c,roughness:1}));fl.rotation.x=-Math.PI/2;fl.position.set((x0+x1)/2,-.004,(z0+z1)/2);fl.receiveShadow=true;
  scene.add(fl);console.log('hueco del cofre quitado (tablero Boss):',cut)}
function cemCopyPit(root){root.updateMatrixWorld(true);
  const o0=FAST?-1:0,a=W(5.5+o0,2.5),b=W(7.5+o0,4.5),x0=Math.min(a.x,b.x)-.15,x1=Math.max(a.x,b.x)+.15,z0=Math.min(a.z,b.z)-.15,z1=Math.max(a.z,b.z)+.15,dx=W(6,7).x-W(6,3).x;
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),grp=new THREE.Group();grp.name='HuecoCofre_copia';let tris=0;
  const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o)});
  for(const o of meshes){const g=o.geometry,P=g.attributes.position,Nn=g.attributes.normal,U=g.attributes.uv,I=g.index,n=I?I.count:P.count;
    const Tg=g.attributes.tangent,U2=g.attributes.uv2,tan=[],uv2=[],tv=new THREE.Vector3();const M=o.matrixWorld,NM=new THREE.Matrix3().getNormalMatrix(M),pos=[],nor=[],uv=[],v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],nv=new THREE.Vector3();
    for(let t=0;t<n;t+=3){let cx=0,cy=0,cz=0;const id=[0,1,2].map(k=>I?I.getX(t+k):t+k);
      for(let k=0;k<3;k++){v[k].fromBufferAttribute(P,id[k]).applyMatrix4(M);cx+=v[k].x;cy+=v[k].y;cz+=v[k].z}cx/=3;cy/=3;cz/=3;
      if(cx<x0||cx>x1||cz<z0||cz>z1||cy>1.5||cy<-1.5)continue;tris++;
      for(let k=0;k<3;k++){const w=v[k].clone();w.x+=dx;w.applyMatrix4(inv);pos.push(w.x,w.y,w.z);
        if(Nn){nv.fromBufferAttribute(Nn,id[k]).applyMatrix3(NM).normalize();nor.push(nv.x,nv.y,nv.z)}if(U)uv.push(U.getX(id[k]),U.getY(id[k]));if(U2)uv2.push(U2.getX(id[k]),U2.getY(id[k]));
        if(Tg){tv.set(Tg.getX(id[k]),Tg.getY(id[k]),Tg.getZ(id[k])).transformDirection(M);tan.push(tv.x,tv.y,tv.z,Tg.getW(id[k]))}}}
    if(!pos.length)continue;const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    if(nor.length)ng.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));else ng.computeVertexNormals();if(uv.length)ng.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(uv2.length)ng.setAttribute('uv2',new THREE.Float32BufferAttribute(uv2,2));if(tan.length)ng.setAttribute('tangent',new THREE.Float32BufferAttribute(tan,4));
    const mm=new THREE.Mesh(ng,o.material);mm.castShadow=mm.receiveShadow=true;grp.add(mm)}
  root.add(grp);console.log('hueco del cofre copiado:',tris,'triángulos')}
// ---------- cofre nuevo (modelo low poly): tapa con bisagra, brillo dorado si se puede abrir, gris si ya se abrió ----------
const CHESTU={uT:{value:0}};
function chestMat(m,C){const mm=m.clone();mm.onBeforeCompile=sh=>{sh.uniforms.uT=CHESTU.uT;sh.uniforms.uGold=C.uGold;sh.uniforms.uGray=C.uGray;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>'+String.fromCharCode(10)+'uniform float uT,uGold,uGray;')
   .replace('#include <map_fragment>',`#include <map_fragment>
   {float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(.95,.96,1.),uGray*.5)*mix(1.,.88,uGray);}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2);float pu=.75+.25*sin(uT*2.4);
    totalEmissiveRadiance+=vec3(1.,.7,.22)*uGold*(fr*.32+.006)*pu;}`)};mm.customProgramCacheKey=()=>'chestfx';return mm}
function loadChestModel(){if(!R3||!THREE.GLTFLoader)return;
  fetch('stage/cofre/cofre.txt').then(r=>r.text()).then(t=>{const bs=atob(t.trim()),u=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u[i]=bs.charCodeAt(i);
    new THREE.GLTFLoader().parse(u.buffer,'stage/cofre/',g=>{
      for(const k in R3.chests){const C=R3.chests[k],m=g.scene.clone(true);C.uGold={value:1};C.uGray={value:0};
        m.traverse(o=>{if(o.isMesh){o.material=chestMat(o.material,C);o.castShadow=o.receiveShadow=true}});
        const lid=m.getObjectByName('Cofre_Tapa');m.scale.setScalar(.73);m.position.y=.0;
        C.body.visible=false;C.g.add(m);m.rotation.y=viewer&&S&&viewer()==='red'?Math.PI:0;C.model=m;C.lidM=lid;C.lidBase=lid.quaternion.clone();C.lidA=C.open?-1.745:0;C.lidTarget=C.lidA;
        C.uGray.value=C.open?1:0;C.uGold.value=C.open?0:1}
      (function tk(t){requestAnimationFrame(tk);CHESTU.uT.value=t/1000;for(const k in R3.chests){const C=R3.chests[k];if(!C.lidM)continue;
        C.lidA+=(C.lidTarget-C.lidA)*.08;const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),C.lidA);C.lidM.quaternion.copy(C.lidBase).multiply(q);
        const go=C.open?0:1,gr=C.open?1:0;C.uGold.value+=(go-C.uGold.value)*.06;C.uGray.value+=(gr-C.uGray.value)*.04}})(0);
      console.log('cofre nuevo cargado')},e=>console.warn('cofre: error',e))}).catch(e=>console.warn('cofre no cargado',e))}
// ---------- arena especial (solo para un combate concreto; nunca en el modo normal) ----------
let ARENA_ON=false;
// mapa de un solo fichero (GLB en base64): castillo y batalla especial
async function loadArena(grupo,u){try{const bs=atob((await(await preFetch(u)).text()).trim()),ua=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)ua[i]=bs.charCodeAt(i);
    const L=new THREE.GLTFLoader(),D=new THREE.DRACOLoader();D.setDecoderPath('lib/draco/');L.setDRACOLoader(D);
    L.parse(ua.buffer,'stage/arena/',g=>{const m=g.scene;m.name='Arena';m.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false;/* el edificio no proyecta sombra: salía una mancha cortada en el suelo; cartas y obstáculos sí */const mt=o.material;if(mt&&mt.map)mt.map.anisotropy=8}});
      mapaVidrios(m);grupo.add(m);grupo.userData.listo=true},e=>console.warn('mapa',u,e))}catch(e){console.warn('mapa no cargado',u,e)}}
function applyArena(){if(!R3)return;if(CEM)CEM.visible=cemOn;cemFog()}
// pide el nivel del castillo; al soltarlo, js/mapas.js decide cuándo volver al cementerio
function setArena(on){ARENA_ON=on;if(on)mapaPon('Map_Castillo')}
function cemFog(){if(!R3)return;const big=!!(CEM&&cemOn)||MAP_ACT!=='Map_Cementerio';R3.scene.traverse(o=>{if(o.userData.oldFloor)o.visible=!big});const f=R3.scene&&R3.scene.fog||R3.dyn.parent.fog;if(f)f.density=(MAP_ACT==='Map_Castillo'?.004:big?.012:.03)*(typeof camFix!=='undefined'&&camFix?.3:1);   /* v653: cámara fija = más lejos, menos niebla */R3.cam.far=big?3000:120;R3.cam.updateProjectionMatrix()}
addEventListener('keydown',e=>{if((e.key==='m'||e.key==='M')&&!/INPUT|TEXTAREA/.test(document.activeElement&&document.activeElement.tagName||'')&&(CEM||CEM_SC)){cemOn=!cemOn;if(CEM)CEM.visible=cemOn;else if(cemOn)loadCementerio(CEM_SC);try{localStorage.setItem('lgc:cem2',cemOn?'1':'0')}catch(_){}cemFog();toast(cemOn?'Mapa nuevo del cementerio: visible (M para ocultarlo)':'Mapa nuevo oculto (M para verlo)')}});
/* ---------- estado ---------- */
let mode=null,db=undefined,ref=null,code='',me=null,S=null,unsub=null;
let draft={},pick=null,sel=null,shownFor=null;
const app=document.getElementById('ui');
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let AIOPT=(()=>{try{return{diff:'normal',style:'neutra',...JSON.parse(localStorage.getItem('lgc:aiopt')||'{}')}}catch(e){return{diff:'normal',style:'neutra'}}})();
let OPT=(()=>{try{return{timer:false,rule:'kills',...JSON.parse(localStorage.getItem('lgc:opt')||'{}')}}catch(e){return{timer:false,rule:'kills'}}})();
const CLOCK0=10*60*1000;
/* v708/v711: en todos los modos (contra la IA, dos jugadores en este PC y online) el temporizador es el del Torneo (torneo.js, tclkTick):
   20 min de partida y 35 s por turno. El reloj viejo de 10 min por jugador (S.clock) ya no se crea; su código sigue para partidas online empezadas antes. */
const optFields=()=>!(FAST&&OPT.timer)?{}:{tclkOn:1,tclkEl:0,tclkId:Math.random().toString(36).slice(2,8)};
const fresh=()=>({...optFields(),dmg:{red:0,blue:0},fast:FAST,rap:RAPM,ap:3,acted:{},h2:false,chests:{},bonus:{},tn:0,extra:null,phase:'setup',turn:'red',board:[],dead:[],red:{ready:false},blue:{ready:false},n:0,last:null,winner:null,seat_red:false,seat_blue:false});

let AISIM=false;// simulador de partidas IA contra IA (pruebas): sin pantalla ni animaciones
// boss: 4 cartas (una por casilla del centro) que comparten la vida; se ve como una sola carta grande
function bossBoomMake(){if(!R3||R3.boomG)return R3&&R3.boomG;const g=new THREE.Group();g.position.set(0,-60,0);R3.scene.add(g);
  const add=m=>{g.add(m);return m},AB=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0});
  const ball=add(new THREE.Mesh(new THREE.SphereGeometry(1,24,16),AB(0xff6a20))),core=add(new THREE.Mesh(new THREE.SphereGeometry(.6,16,12),AB(0xfff0b0)));
  const ring=add(new THREE.Mesh(new THREE.RingGeometry(.8,1,48),Object.assign(AB(0xffd060),{side:THREE.DoubleSide})));ring.rotation.x=-Math.PI/2;ring.position.y=-.55;
  const L=add(new THREE.PointLight(0xff6a20,0,12)),pg=new THREE.SphereGeometry(.07,6,4),parts=[];
  for(let i=0;i<80;i++){const m=add(new THREE.Mesh(pg,AB([0xff3010,0xffd030,0xb060ff][i%3])));parts.push({m})}
  try{R3.renderer.compile(R3.scene,R3.cam)}catch(e){}
  return R3.boomG={g,ball,core,ring,L,parts}}
function bossBoom(){const B=bossBoomMake();if(!B)return;const{g,ball,core,ring,L,parts}=B,a=W(5,5),b=W(6,6);g.position.set((a.x+b.x)/2,.6,(a.z+b.z)/2);
  for(const p of parts){p.m.position.set(0,0,0);p.v=new THREE.Vector3(Math.random()-.5,Math.random()*.9+.25,Math.random()-.5).normalize().multiplyScalar(2+Math.random()*4.5)}
  try{sfx.boom()}catch(e){}const t0=performance.now();let last=t0;
  FX.push(t=>{const e=(t-t0)/1000,dt=Math.min(.05,(t-last)/1000);last=t;
    ball.scale.setScalar(.2+2.4*Math.sqrt(Math.min(1,e/.45)));ball.material.opacity=Math.max(0,1-e/.8);core.scale.setScalar(.3+1.2*Math.min(1,e/.25));core.material.opacity=Math.max(0,1-e/.35);
    ring.scale.setScalar(.5+7*Math.min(1,e/1.2));ring.material.opacity=Math.max(0,1-e/1.2);L.intensity=Math.max(0,8*(1-e/.9));
    for(const p of parts){p.m.position.addScaledVector(p.v,dt);p.v.y-=6*dt;p.m.material.opacity=Math.max(0,1-e/1.5)}
    if(e>1.9){g.position.y=-60;return false}return true})}
/* v651: cada vez que vuelve tiene 10 de vida más (30, 40, 50…) */
const bossHpFix=k=>{if(BOSSM&&!JEFON())T.Bo.hp=30+10*(k||0)};
function bossPatch(P){if(!BOSSM||!S||S.phase!=='play')return;const me=S.turn;bossHpFix(P.bossKills??S.bossKills);
  if(P.turn&&P.turn!==me&&!P.board)P.board=S.board.map(q=>({...q}));if(!P.board)return;
  {const m=occ(P.board);for(const q of P.board){if(q.t==='Bo'||q.air||!terr(q.r,q.x))continue;let best=null;   // nadie acaba en un muro ni en el centro (p. ej. por un empujón)
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(terr(r,c)||m[r+','+c])continue;const d=Math.abs(r-q.r)+Math.abs(c-q.x);if(!best||d<best.d)best={d,r,c}}
    if(best){delete m[q.r+','+q.x];q.r=best.r;q.x=best.c;m[q.r+','+q.x]=q}}}
  if(S.bossNew)P.bossNew=0;
  if(S.bossAt==null&&P.bossAt==null)P.bossAt=6+(Math.random()*7|0);
  const at=S.bossAt??P.bossAt,b0=S.board.filter(q=>q.t==='Bo'),b1=P.board.filter(q=>q.t==='Bo');
  if(b0.length){const hp0=HP(b0[0]),dead=b1.length<b0.length||b1.some(q=>HP(q)<=0),hp1=dead?0:Math.min(...b1.map(HP));
    if(hp1<hp0){const hit=(S.bossHit||[]).slice();for(const a of S.board){if(a.c!==me)continue;const z=P.board.find(q=>q.id===a.id);if((!z||HP(z)<HP(a))&&!hit.includes(a.id))hit.push(a.id)}P.bossHit=hit}
    /* v651: vuelve a salir 10 turnos (20 de S.tn) después de cada muerte. Premio: 1.ª vez +1 y cura a los que le golpearon; 2.ª +2 y cura a todos; 3.ª y siguientes +3 y cura a todos */
    if(dead){P.board=P.board.filter(q=>q.t!=='Bo');P.bossDone=1;const kN=(S.bossKills||0)+1,amt=kN>=3?3:kN;P.bossKills=kN;P.bossNext=(S.tn||0)+20;const hit=P.bossHit||S.bossHit||[];P.bossHit=[];let n=0;
      for(const q of P.board)if(q.c===me&&!T[q.t].fixed){q.bb=6;q.bbA=amt;if((kN>=2||hit.includes(q.id))&&HP(q)<T[q.t].hp){q.hp=T[q.t].hp;n++}}
      if(P.dead){const k0=P.dead.length;P.dead=P.dead.filter(d=>d.t!=='Bo');if(P.last&&P.last.nl)P.last.nl=Math.max(0,P.last.nl-(k0-P.dead.length))}
      P.bossKill={by:me,n,t:Date.now(),k:kN};if(!AISIM)setTimeout(()=>toast(`👑 ¡${CN[me]} derrota al Demonio del Caos${kN>1?` (${kN}.ª vez)`:''}! Sus cartas: +${amt} de ataque durante 5 turnos${n?` · ${n} carta${n>1?'s':''} curada${n>1?'s':''} del todo`:''} · Vuelve dentro de 10 turnos`),3200)}
    else if(hp1<hp0)for(const q of b1)q.hp=hp1}
  else if(!P.bossDone&&(!S.bossDone&&(P.n??S.n??0)>=2*(at-1)||S.bossDone&&S.bossNext!=null&&(P.tn??S.tn??0)>=S.bossNext)){
    [[5,5],[5,6],[6,5],[6,6]].forEach(([r,x],i)=>P.board.push({id:'bo'+i,c:'boss',t:'Bo',r,x,rv:true,sk:'red'}));P.bossOn=1;P.bossNew=1;
    if(S.bossDone){P.bossDone=0;P.bossHit=[];if(!AISIM){const k=(S.bossKills||0)+1,amt=k>=3?3:k;setTimeout(()=>toast(`👑 ¡El Demonio del Caos ha vuelto! Tiene ${30+10*(S.bossKills||0)} de vida. Quien lo derrote: +${amt} de ataque y cura a todas sus cartas`),600)}}}
  // el premio dura 6 turnos de quien lo gana
  if(P.turn&&P.turn!==me)for(const q of P.board)if(q.c===P.turn&&q.bb){q.bb--;if(!q.bb){delete q.bb;delete q.bbA}}}
/* aviso arriba: cuándo vuelve el Demonio del Caos y qué premio da (v651) */
setInterval(()=>{try{if(BOSSM&&!JEFON()&&!AISIM)bossHpFix(S&&S.bossKills);let el=document.getElementById('bossnx');const on=BOSSM&&!JEFON()&&mode&&S&&S.phase==='play'&&S.bossDone&&S.bossNext!=null&&!S.board.some(q=>q.t==='Bo');
  if(!on){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='bossnx';el.style.cssText='position:fixed;top:136px;left:50%;transform:translateX(-50%);z-index:40;padding:6px 14px;border-radius:10px;background:#000b;border:1px solid #ff3a5a;color:#ffd8de;font:600 14px Georgia,serif;pointer-events:none;white-space:nowrap';document.body.appendChild(el)}
  const n=Math.max(0,Math.ceil((S.bossNext-(S.tn||0))/2)),k=(S.bossKills||0)+1,amt=k>=3?3:k,h=`👑 El Demonio del Caos vuelve dentro de <b style="color:#ff8a9a">${n}</b> turno${n===1?'':'s'} con ${30+10*(S.bossKills||0)} de vida · premio: +${amt} de ataque y cura a todas tus cartas`;if(el.innerHTML!==h)el.innerHTML=h;
  /* 8-dic-2026 (lo pidió David): aviso momentáneo (tapaba el tablero): sale 5 s al morir el Boss y otra vez cuando faltan 3 y 1 turnos */
  if(el.dataset.n!==String(n)){const nuevo=!el.dataset.n;el.dataset.n=n;if(nuevo||n===3||n===1)el.dataset.t=Date.now()+5000}el.style.display=Date.now()<+(el.dataset.t||0)?'':'none';if(MOVIL){el.style.whiteSpace='normal';el.style.maxWidth='60vw';el.style.textAlign='center';el.style.fontSize='11px';el.style.top='60px'}}catch(e){}},500);
async function save(patch){
  try{bossPatch(patch)}catch(e){console.warn(e)}
  try{if(typeof jefPatch==='function')jefPatch(patch)}catch(e){console.warn(e)}
  if(AISIM){S={...S,...patch};return}
  try{prepPatch(patch)}catch(e){console.warn(e)}
  if(mode!=='online'){S={...S,...patch};render();
    if(mode==='ai'&&S.phase==='play'&&S.turn===AIC())setTimeout(aiMove,typeof AI_PASO!=='undefined'?AI_PASO:800);return}
  // la base de datos fusiona los objetos por dentro: con 'update', campos como last, acted o bonus conservaban restos
  // del estado anterior (el cofre se repetía, "ya has movido"...). Las jugadas guardan el estado completo.
  try{const deep=('board' in patch)||('last' in patch)||('acted' in patch);
    if(deep&&S){const full=JSON.parse(JSON.stringify({...S,...patch}));await ref.set(full)}else await ref.update(patch)}catch(e){toast('No se pudo guardar la jugada. Comprueba la conexión.')}
}
// daño causado (sin contar curas) y reloj de ajedrez: solo corre el tiempo de quien tiene el turno
function prepPatch(patch){if(!S)return;
  if(patch.board&&S.phase==='play'&&S.board){const aft={};patch.board.forEach(q=>aft[q.id]=q);const d={red:0,blue:0,...(S.dmg||{})},hl={red:0,blue:0,...(S.heal||{})};let ch=0,ch2=0;
    for(const a of S.board){const b=aft[a.id],h0=Math.max(0,HP(a)),h1=b?Math.max(0,HP(b)):0;if(h1<h0&&a.c!=='boss'){const by=other(a.c);d[by]+=h0-h1;ch=1}else if(h1>h0&&a.c!=='boss'&&hl[a.c]!==undefined){hl[a.c]+=h1-h0;ch2=1}}
    if(ch)patch.dmg=d;if(ch2)patch.heal=hl}
  if(S.clock){const now=Date.now();
    if(S.phase!=='play'&&patch.phase==='play')patch.clock={...S.clock,t0:now};
    else if(S.phase==='play'&&(patch.turn&&patch.turn!==S.turn||patch.phase==='over')){const c={...S.clock};c[S.turn]=Math.max(0,c[S.turn]-(now-c.t0));
      // la IA juega al instante: se le cobra lo que tardaría una persona que sabe jugar (18-42 s por turno)
      if(mode==='ai'&&S.turn===AIC()&&patch.phase!=='over'){const used=now-c.t0,sim=Math.min(42000,Math.max(18000,used*8));if(sim>used)c[S.turn]=Math.max(1000,c[S.turn]-(sim-used))}
      c.t0=now;patch.clock=c}}
  /* v711: online, cada jugada guarda el tiempo de partida que lleva esta pantalla (el reloj del Torneo cuenta en cada pantalla) */
  if(S.tclkOn&&mode==='online'&&typeof TCK!=='undefined'&&TCK&&TCK.id===S.tclkId)patch.tclkEl=Math.max(S.tclkEl||0,TCK.el||0)}
const kills=(S,col)=>(S.dead||[]).filter(d=>d.c===other(col)).length;
function clockLeft(S,col){const c=S.clock;if(!c)return 0;const run=S.phase==='play'&&S.turn===col&&c.t0?Date.now()-c.t0:0;
  if(mode==='ai'&&col===AIC()&&run)return Math.max(1000,c[col]-Math.min(42000,run*8));return c[col]-run}
function timeWinner(S){const k=S.rule==='kills',D=S.dmg||{},a=k?kills(S,'red'):D.red||0,b=k?kills(S,'blue'):D.blue||0,a2=k?D.red||0:kills(S,'red'),b2=k?D.blue||0:kills(S,'blue');
  return a>b?'red':b>a?'blue':a2>b2?'red':b2>a2?'blue':null}
let toastMsg='';function toast(m){toastMsg=m;render();setTimeout(()=>{toastMsg='';render()},3500)}
function viewer(){
  if(mode==='online')return me;
  if(mode==='ai')return HUC();
  if(S.phase==='setup')return S.red.ready?'blue':'red';
  return S.turn;
}

/* ---------- pantallas ---------- */
const IC={
  snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
  mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  exit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  ai:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M9 13h.01M15 13h.01"/></svg>',
  net:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  pc:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>'
};
/* v704: guía de estados, áreas y torretas en la pantalla de Reglas (por facción; lo de cada carta ya va en la carta) */
function estadosHTML(){
  const G=(t,li,open)=>`<details class="estg"${open?' open':''}><summary>${t}</summary><ul>${li.map(x=>`<li>${x}</li>`).join('')}</ul></details>`;
  return `<style>#rmod .estg{margin:.35em 0;border:1px solid rgba(255,215,140,.25);border-radius:8px;padding:.2em .7em;background:rgba(0,0,0,.18)}#rmod .estg summary{cursor:pointer;font-weight:700;padding:.3em 0;color:#f3d48a}#rmod .estg ul{margin:.2em 0 .5em}#rmod .estn{opacity:.8;font-size:.92em}</style>
  <h3 style="margin:.9em 0 .3em">Estados, áreas y torretas</h3>
  <p class="estn">Lo que hace cada carta ya sale en la propia carta. Aquí está qué significa cada efecto. Pulsa una facción para abrirla. Salvo que se diga otra cosa, los estados <b>duran 3 turnos de la carta que los tiene</b> y se cuentan al empezar su turno.</p>
  ${G('Para todas las facciones',[
    '<b>✚ Bendición:</b> cura +1 al empezar cada turno suyo (hasta llenar la vida) y <b>quita todos los estados negativos</b>. El sangrado y la bendición se anulan: si sangra, pierde la bendición.',
    '<b>☠ Maldición:</b> pierde 1 de vida (o más, si se acumula) al empezar cada turno suyo.',
    '<b>💫 Aturdido:</b> no puede moverse ni atacar en su próximo turno.',
    '<b>🎯 Marca:</b> la carta queda señalada. Por sí sola no hace nada, pero muchas habilidades hacen más daño o tienen efectos extra contra cartas marcadas (sobre todo Orden del Alba y Sombra Carmesí).',
    '<b>Cartas ocultas:</b> el rival no ve qué carta es hasta que combate o la descubren.',
    '<b>Explosivos y runas:</b> son cartas fijas. Quien las ataca muere (los explosivos además hacen daño alrededor al explotar). Solo el <b>desactivador</b> de cada facción (Incursor, Exorcista, Saqueador, Rastreador…) las rompe sin peligro, y además anula su efecto.',
    '<b>Áreas:</b> casillas de suelo con un efecto. Solo afectan a los <b>enemigos</b> de quien las creó, una vez por carta y turno: al crearse encima, al entrar, al cruzarlas, al acabar dentro o al ser empujado dentro. Duran 3 turnos de su dueño. Un área nueva sustituye a la que hubiera en esa casilla.'
  ],1)}
  ${G('Luz y Oscuridad',[
    '<b>Última luz</b> (Luz): la primera vez que una carta se queda a 5 de vida o menos, recibe una Bendición. Una vez por partida y carta.',
    '<b>Última sombra</b> (Oscuridad): la primera vez que una carta se queda a 5 o menos por un golpe, quien la golpeó recibe una Maldición. Una vez por partida y carta.'
  ])}
  ${G('Pacto de Sangre',[
    '<b>🩸 Sangrado:</b> pierde tantas vidas como cargas de sangrado tenga al empezar cada turno suyo. Las cargas se acumulan. Dura 3 turnos. La Bendición lo quita (y el sangrado quita la Bendición).',
    '<b>Área de sangre:</b> sangrado +2 al enemigo que la pisa.',
    '<b>Vampiros:</b> son las cartas con «Vampiro» en el nombre (Anciano, Noble, Fanático, Incursor). Algunas habilidades del Pacto cuentan cuántos quedan vivos.'
  ])}
  ${G('Dragones del Abismo',[
    '<b>🔥 Quemadura:</b> pierde 1 de vida por cada carga al empezar cada turno suyo. Las cargas se acumulan sin límite. Se apaga sola a los 3 turnos suyos si no la vuelven a quemar. La quitan las bendiciones y limpiezas, salvo que esté <b>🔒 sellada</b>.',
    '<b>Inmunes a la quemadura:</b> los dragones nunca se queman.',
    '<b>♨ Brasas</b> (pasiva de los dragones): al pasar por un área de fuego (suya o rival) gana Brasas durante 3 turnos; quien la golpee, de cerca o a distancia, recibe quemadura +1.',
    '<b>Área de fuego:</b> quemadura +2 al enemigo que la pisa.',
    '<b>🪽 Vuelo:</b> pasa por encima de cartas y obstáculos (no puede acabar encima). <b>En el aire:</b> no se le puede atacar ni dañar con áreas hasta su próximo turno.',
    '<b>Escamas</b> (Wyrm Abisal): cada golpe que recibe hace 1 menos.'
  ])}
  ${G('Orden del Alba',[
    '<b>🎯 Marca:</b> es la mecánica central de la Orden: muchas de sus cartas pegan más fuerte o consiguen efectos extra contra enemigos marcados. Dura 3 turnos.',
    '<b>🧠 Controlada:</b> el Brujo Mentalista puede manejar durante un tiempo a un enemigo marcado; después vuelve con su dueño.'
  ])}
  ${G('Naturaleza Tóxica',[
    '<b>☠ Veneno:</b> cada vez que la carta se mueve o la empujan, pierde tantas vidas como cargas de veneno tenga. Dura 3 turnos. La Bendición lo quita.',
    '<b>Tóxico:</b> quien golpee a esta carta cuerpo a cuerpo recibe veneno +1. Dura 3 turnos.',
    '<b>Inmunes al veneno:</b> a las cartas de la Naturaleza Tóxica no les afecta el veneno.',
    '<b>Área ácida:</b> veneno +2 al enemigo que la pisa. Las cartas tóxicas que pisan un área ácida (suya o rival) reciben Tóxico.'
  ])}
  ${G('Furia Guerrera',[
    '<b>Frenesí</b> (pasiva de la facción): al perder vida, durante 3 turnos hace +1 de daño y recibe 2 menos. No se acumula.',
    '<b>Inmortalidad:</b> durante 3 turnos, si un contraataque fuera a matarla, se queda con 1 de vida.',
    '<b>Runa Guerrera:</b> destruye a quien la golpea y, al romperse, hace 1 de daño a todo lo que esté a 2 casillas.',
    '<b>Grito Guerrero</b> (Karah): los aliados a 3 casillas o menos hacen +1 de daño.','<b>Área de sangre:</b> sangrado +2 al enemigo que la pisa.'
  ])}
  ${G('Sombra Carmesí',[
    '<b>Evasión:</b> durante 3 turnos sus golpes no reciben réplica.',
    '<b>Evasión Carmesí:</b> su golpe no recibe réplica y, hasta que empiece el siguiente turno de su dueño, nadie puede elegirla para atacarla. Las áreas, los estados y el daño en zona sí le afectan.',
    '<b>Área de humo:</b> quien está dentro no puede atacar ni ser atacado. Las cartas de Sombra Carmesí sí pueden atacar desde el humo y a quien esté dentro, con +1 de daño.',
    '<b>Área de viento:</b> el enemigo que la cruza o sale de ella se queda frenado en la casilla de justo detrás. Los aliados pasan sin problema.',
    '<b>Área de magia carmesí:</b> dura 5 turnos; al crearse encima de un enemigo le quita 2 y lo marca; al acabar cada turno del rival, el enemigo que esté dentro pierde 2.'
  ])}
  ${G('Criaturas del Bosque',[
    '<b>🌿 Enraizar:</b> la carta no puede moverse durante su próximo turno. La Bendición lo quita.',
    '<b>💤 Dormido</b> (Polvo de Hada del Hada Verde): durante sus 2 próximos turnos la carta no puede hacer nada. La Bendición la despierta.',
    '<b>🔗 Vínculo:</b> durante 3 turnos, cada golpe o curación que recibe una carta vinculada se reparte entre ella y las vinculadas de su bando que estén a 2 casillas o menos (el daño redondeado a la baja, la cura al alza, mínimo 1).',
    '<b>Área de espinas:</b> sangrado +1 y veneno +1 al enemigo que la pisa.'
  ])}
  ${G('Ingeniería Enana',[
    '<b>🚀 Boost:</b> durante 3 turnos se mueve 1 casilla más. No se acumula.',
    '<b>Torretas:</b> cartas fijas que se colocan con habilidades. Máximo 2 de cada tipo por bando. Funcionan durante 3 turnos y luego desaparecen. No devuelven golpes y no cuentan para ganar o perder.',
    '<b>Torreta Pesada:</b> hace 1 de daño a todos los enemigos a 2 casillas al aparecer y al acabar cada turno del rival. Además hace 1 al enemigo que entre o se mueva dentro de su alcance.',
    '<b>Torreta Reparadora:</b> al acabar tu turno cura +2 a todos los aliados a 2 casillas.',
    '<b>Área de minas:</b> hace 3 de daño al enemigo que esté en la casilla y 2 a los enemigos pegados, al crearse y al acabar cada turno del rival (da tiempo a huir). Funciona 3 veces.'
  ])}
  ${G('Aliados del castillo (solo Ascenso al Castillo)',[
    '<b>⚡ Sobrecarga:</b> +3 de daño al golpear y al devolver golpes. Se quita al empezar el siguiente turno de su dueño.'
  ])}
  ${G('Bosses',[
    'Los Bosses reciben estados, pero acumulan como máximo 3 cargas de cada uno (sangrado, quemadura, veneno, maldición…).',
    'Las casillas rojas que laten avisan de un ataque del Boss que caerá en su siguiente turno: ¡apártate!'
  ])}`;
}
let showRules=false;
function rulesHTML(){
  return `<div class="modal pe" id="rmod"><div class="menu-card glass"><h2>Reglas</h2>
    ${estadosHTML()}
    <div class="row"><button class="btn-gold" id="rclose">Entendido</button></div></div></div>`;
}
function bindRules(){const c=document.getElementById('rclose');if(c)c.onclick=()=>{showRules=false;render()};
  const m=document.getElementById('rmod');if(m)m.onclick=e=>{if(e.target===m){showRules=false;render()}}}
// ---------- galería de cartas: Luz arriba, Oscuridad abajo, deslizador en medio ----------
let showCards=false,cardsAll=false;
const SHORTD=t=>DESC20(t).replace(/<[^>]+>/g,'');
let galSide='blue';
/* 8-dic-2026 (lo pidió David): en el compendio las cartas se montan de una en una después de enseñar la página (antes se montaban todas de golpe y el móvil se quedaba parado al cambiar de facción) */
const GLPIX='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';let GLGEN=0;
function galLazy(){const gen=++GLGEN,L=[...document.querySelectorAll('#gal img[data-gl]')];
  const step=()=>{if(gen!==GLGEN)return;const im=L.shift();if(!im)return;if(im.isConnected&&im.dataset.gl){const fg=im.closest('figure.gc');im.src=bigImg(fg.dataset.t,fg.dataset.c);im.removeAttribute('data-gl')}setTimeout(step,0)};setTimeout(step,30)}
function cardsHTML(){
  const st=t=>t==='B'?'Runa fija':t==='F'?'♥ 30':`⚔ ${T[t].r} · ♥ ${T[t].hp}`;
  const fig=(t,col)=>`<figure class="gc ${col}" data-t="${t}" data-c="${col}" style="cursor:zoom-in"><div class="gci">${(u=>u?`<img src="${u}" alt="${N(t,col)}">`:`<img src="${GLPIX}" data-gl="1" alt="${N(t,col)}">`)(bigImg(t,col,null,false,undefined,1))}</div>
      <figcaption><b>${N(t,col)}</b><span class="gst">${st(t)}</span><div class="gabs">${DESC2(t,col)}</div></figcaption></figure>`;
  const types=[...(galSide==='pac'&&!cardsAll?ORDER_P:galSide==='drg'&&!cardsAll?ORDER_D:galSide==='alb'&&!cardsAll?ORDER_A:galSide==='tox'&&!cardsAll?ORDER_T:galSide==='fur'&&!cardsAll?ORDER_F:galSide==='crm'&&!cardsAll?ORDER_C:galSide==='bos'&&!cardsAll?ORDER_W:galSide==='ena'&&!cardsAll?ORDER_E:cardsAll?ORDER:ORDER_L)].reverse();
  const body=cardsAll
    ?`<div class="gscroll"><div class="grow">${types.map(t=>`<div class="gcol"><div class="gcount">×${T[t].c}</div>${fig(t,'blue')}<div class="gmid"></div>${fig(t,'red')}<div class="gmid"></div>${fig(EQP[t]||t,'pac')}<div class="gmid"></div>${t==='A'?'':fig(EQD[t]||t,'drg')}<div class="gmid"></div>${fig(EQA[t]||t,'alb')}<div class="gmid"></div>${fig(EQT[t]||t,'tox')}<div class="gmid"></div>${fig(EQF[t]||t,'fur')}<div class="gmid"></div>${fig(EQC[t]||t,'crm')}<div class="gmid"></div>${fig(EQW[t]||t,'bos')}<div class="gmid"></div>${fig(EQE[t]||t,'ena')}</div>`).join('')}<div class="gcol"><div class="gcount">×1</div>${['blue','red','pac','drg','alb','tox','fur','crm','bos','ena'].map(f=>fig(LEGN[f],f)).join('<div class="gmid"></div>')}</div></div></div>`
    :`<div class="ggrid ${galSide}" style="--n:${Math.ceil(types.length/2)}">${types.map((t,i)=>{const n=Math.ceil(types.length/2),rest=types.length-n;return`<div class="gcell"${i===n&&rest<n?` style="grid-column:${1+n-rest} / span 2"`:''}><div class="gcount">×${T[t].c}</div>${fig(t,galSide)}</div>`}).join('')}</div>`;
  return `<div class="gal pe ${cardsAll?'all':'gpage '+galSide}" id="gal">
    <header class="ghd"><div><div class="gtag">Compendio</div><h2>Las Cartas${cardsAll?'':` · <span class="gsn">${FACN[galSide]}</span>`}</h2></div>
      <style>#gal .ghd{position:relative}#gal #gX{position:absolute;right:28px;top:20px}@media(min-width:901px){#gal .gtools{flex:1 0 100%;flex-wrap:nowrap;gap:.3vw}#gal .gtools .gsb{flex:1 1 auto;justify-content:center;font-size:clamp(8px,.76vw,17px);padding:.42vw .2vw;letter-spacing:.03em}}</style><div class="gtools">
      <button id="gB" class="gsb b ${!cardsAll&&galSide==='blue'?'on':''}"><i></i>Luz</button><button id="gR" class="gsb r ${!cardsAll&&galSide==='red'?'on':''}"><i></i>Oscuridad</button><button id="gP" class="gsb p ${!cardsAll&&galSide==='pac'?'on':''}"><i></i>Pacto de Sangre</button><button id="gD" class="gsb d ${!cardsAll&&galSide==='drg'?'on':''}"><i></i>Dragones del Abismo</button><button id="gA" class="gsb a ${!cardsAll&&galSide==='alb'?'on':''}"><i></i>Orden del Alba</button><button id="gT" class="gsb t ${!cardsAll&&galSide==='tox'?'on':''}"><i></i>Naturaleza Tóxica</button><button id="gF" class="gsb f ${!cardsAll&&galSide==='fur'?'on':''}"><i></i>Furia Guerrera</button><button id="gC" class="gsb c ${!cardsAll&&galSide==='crm'?'on':''}"><i></i>Sombra Carmesí</button><button id="gW" class="gsb w ${!cardsAll&&galSide==='bos'?'on':''}"><i></i>Criaturas del Bosque</button><button id="gE" class="gsb e ${!cardsAll&&galSide==='ena'?'on':''}"><i></i>Ingeniería Enana</button>
      <button id="gX" aria-label="Cerrar">✕</button></div></header>
    ${body}
  </div>`}
function bindCards(){const g=document.getElementById('gal');if(!g)return;
  const sc=g.querySelector('.gscroll');if(sc)sc.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){sc.scrollLeft+=e.deltaY;e.preventDefault()}};
  document.getElementById('gX').onclick=()=>{showCards=false;render()};
  const side=c=>{galSide=c;cardsAll=false;try{localStorage.setItem('lgc:cardsAll','0')}catch(e){}render()};
  document.getElementById('gB').onclick=()=>side('blue');document.getElementById('gR').onclick=()=>side('red');document.getElementById('gP').onclick=()=>side('pac');document.getElementById('gD').onclick=()=>side('drg');document.getElementById('gA').onclick=()=>side('alb');document.getElementById('gT').onclick=()=>side('tox');document.getElementById('gF').onclick=()=>side('fur');document.getElementById('gC').onclick=()=>side('crm');document.getElementById('gW').onclick=()=>side('bos');document.getElementById('gE').onclick=()=>side('ena');
  
  g.onclick=e=>{if(e.target===g){showCards=false;render()}};
  g.querySelectorAll('figure.gc').forEach(fg=>fg.onclick=e=>{e.stopPropagation();galZoom(fg)});galLazy()}
// compendio: la carta viaja de la colección al centro, en grande y con su ficha; clic fuera = vuelve a su sitio
let GZ=null;
function galZoom(fg){if(GZ)return;{const i0=fg.querySelector('img');if(i0&&i0.dataset.gl){i0.src=bigImg(fg.dataset.t,fg.dataset.c);i0.removeAttribute('data-gl')}}const t=fg.dataset.t,col=fg.dataset.c,im=fg.querySelector('img'),r0=im.getBoundingClientRect();try{sfx.select()}catch(e){}
  const ov=document.createElement('div');ov.className='gzov';ov.innerHTML=`<img class="gzim" src="${im.src}" alt=""><div class="gzp insp ${col}"><div class="ip"><div class="in">${nameHTML(t,col)}</div><div class="is">Ejército ${DELA(ADV?CN[col]:FACN[col]||CN[col])}</div><div class="idiv"></div>
    <div class="ist"><span class="a">⚔ ${t==='B'?'Mortal':T[t].r}</span><span class="h">♥ ${t==='B'?'—':T[t].hp}</span></div>
    <div class="il">Habilidades</div><div class="it">${DESC2(t,col)}</div><div class="il">Movimiento</div><div class="it">${MOVE(t)}.</div></div></div>`;
  document.body.appendChild(ov);const z=ov.querySelector('.gzim'),pn=ov.querySelector('.gzp');
  const side=innerWidth>900||innerWidth>innerHeight,H=side?Math.min(innerHeight*.82,(innerWidth-40)*1.5*.55):Math.min(innerHeight*.8,(innerWidth-30)*CARDPX[1]/CARDPX[0]),W=H*CARDPX[0]/CARDPX[1],   /* vertical (lo pidió David): solo la carta grande, sin ficha (la descripción ya se lee en el compendio) */   /* móvil en horizontal: carta y ficha una al lado de otra (antes, con menos de 900 de ancho, la ficha no salía) */x1=side?innerWidth/2-W-14:(innerWidth-W)/2,y1=(innerHeight-H)/2;
  const place=(x,y,w,h)=>{z.style.left=x+'px';z.style.top=y+'px';z.style.width=w+'px';z.style.height=h+'px'};
  place(r0.left,r0.top,r0.width,r0.height);fg.style.visibility='hidden';
  if(side){pn.style.left=(innerWidth/2+14)+'px';pn.style.top='50%';pn.style.transform='translateY(-50%)'}else{pn.style.display='none'}
  z.getBoundingClientRect();setTimeout(()=>{ov.classList.add('on');place(x1,y1,W,H)},20);
  const close=()=>{if(!GZ)return;GZ=null;const r=im.getBoundingClientRect();ov.classList.remove('on');place(r.left,r.top,r.width,r.height);setTimeout(()=>{fg.style.visibility='';ov.remove()},420)};
  ov.onclick=e=>{if(e.target!==z&&!pn.contains(e.target))close()};GZ={close}}
addEventListener('keydown',e=>{if(e.key==='Alt'&&showCards){e.preventDefault();if(!e.repeat){galSide=galSide==='blue'?'red':galSide==='red'?'pac':galSide==='pac'?'drg':galSide==='drg'?'alb':galSide==='alb'?'tox':galSide==='tox'?'fur':galSide==='fur'?'crm':galSide==='crm'?'bos':galSide==='bos'?'ena':'blue';cardsAll=false;render()}}},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&showCards){if(GZ){GZ.close();return}showCards=false;render()}});

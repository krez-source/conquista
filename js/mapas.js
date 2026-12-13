// ===================== NIVELES (ENTORNOS) =====================
// El tablero (peana, casillas, marco, cartas, cofres) es siempre el mismo y no pertenece a ningún mapa.
// El entorno de alrededor son niveles separados: solo UNO está puesto en la escena (los demás no se dibujan). Cada nivel
// se carga una vez, sin tapar la pantalla, y se queda en memoria para que volver a él sea al momento. Cuando estás en un
// menú se va cargando en segundo plano el que aún falta. Para añadir un mapa: una entrada en MAPAS con cargar(grupo) y listo().
// Se carga después de escenario.js. Aquí está también la precarga del arranque.
let MAP_ACT=null,MAP_G=null,MAP_BASE=null,MAP_OLD=[],MAP_AVISO=null;
const MAP_MEM={};   // niveles ya cargados (o cargándose): {g, ok, t0}
const MAPAS={
  // menú y partidas normales
  Map_Cementerio:{titulo:'Cementerio',
    cargar(g){MAP_OLD.forEach(o=>o.visible=true);g.add(MAP_BASE);loadStage(g,MAP_OLD)},
    listo:()=>!!((CEM||!cemOn)&&STAGE_ROOT)},
  // Ascenso al castillo y batalla especial. 'sala' = interior que marcan las 6 cajas CameraBlocking_invisible
  Map_Castillo:{titulo:'Castillo',cargar(g){if(MOVIL){/* PRUEBA (8-dic-2026): en el móvil, sin el castillo de Unreal: solo suelo de ladrillo (va fluido) */const f=movLadrillo(),k=1/(MAPAS.Map_Castillo.escala||1);f.scale.setScalar(k);f.position.y*=k;g.add(f);g.userData.listo=1;return}loadArena(g,'stage/arena/castillo_v4.txt');mapaCielo(g)},listo(){return!!(MAP_MEM.Map_Castillo&&MAP_MEM.Map_Castillo.g.userData.listo)},
    escala:1/5.433,/* el nivel de Unreal es 5,433 veces más grande que el tamaño bueno para el tablero */sala:[-13.18,-0.11,-17.47,13.18,23.56,17.33]}
};
// la cámara no sale de la sala del nivel puesto: [x0,y0,z0,x1,y1,z1]
const CAMR=.4;
function mapaCamara(){const M=MAPAS[MAP_ACT];if(!M||!M.sala||MOVIL)return;const c=R3.cam.position,B=M.sala;
  const x=Math.max(B[0]+CAMR,Math.min(B[3]-CAMR,c.x)),y=Math.max(B[1]+CAMR,Math.min(B[4]-CAMR,c.y)),z=Math.max(B[2]+CAMR,Math.min(B[5]-CAMR,c.z));
  if(x!==c.x||y!==c.y||z!==c.z){c.set(x,y,z);if(!(R3.fly&&R3.fly.on))R3.cam.lookAt(R3.ctr.target)}}
/* PRUEBA (lo pidió David, 8-dic-2026): en el móvil, en vez del fondo negro, un suelo de tierra dibujado con código (sin archivos que bajar).
   Un solo plano con MeshBasicMaterial (no usa luces ni sombras: no pesa). La textura se repite sin que se note la unión. */
function movSuelo(){const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');
  let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const wrap=(f)=>{for(const dx of[-N,0,N])for(const dy of[-N,0,N])f(dx,dy)};
  x.fillStyle='#3a2c20';x.fillRect(0,0,N,N);
  for(let i=0;i<70;i++){const px=R()*N,py=R()*N,r=30+R()*90,l=R()<.5,col=l?'rgba(92,70,48,':'rgba(22,16,11,';   /* manchas claras y oscuras */
    wrap((dx,dy)=>{const g=x.createRadialGradient(px+dx,py+dy,0,px+dx,py+dy,r);g.addColorStop(0,col+(.25+R()*.2)+')');g.addColorStop(1,col+'0)');x.fillStyle=g;x.fillRect(px+dx-r,py+dy-r,r*2,r*2)})}
  const im=x.getImageData(0,0,N,N),d=im.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*34;d[i]+=n;d[i+1]+=n*.9;d[i+2]+=n*.75}x.putImageData(im,0,0);   /* grano de la tierra */
  for(let i=0;i<26;i++){let px=R()*N,py=R()*N,a=R()*6.28;const pts=[[px,py]];for(let k=0;k<8;k++){a+=(R()-.5)*1.3;px+=Math.cos(a)*(8+R()*14);py+=Math.sin(a)*(8+R()*14);pts.push([px,py])}   /* grietas */
    wrap((dx,dy)=>{x.strokeStyle='rgba(12,8,5,.55)';x.lineWidth=1+R()*1.6;x.beginPath();pts.forEach(([u,v],k)=>k?x.lineTo(u+dx,v+dy):x.moveTo(u+dx,v+dy));x.stroke()})}
  for(let i=0;i<170;i++){const px=R()*N,py=R()*N,r=1.5+R()*R()*7,t=58+R()*40;   /* piedrecitas */
    wrap((dx,dy)=>{x.fillStyle='rgba(10,7,4,.5)';x.beginPath();x.ellipse(px+dx+1,py+dy+1.5,r,r*.75,0,0,6.28);x.fill();
      const g=x.createRadialGradient(px+dx-r*.3,py+dy-r*.3,0,px+dx,py+dy,r);g.addColorStop(0,`rgb(${t+30},${t+22},${t+12})`);g.addColorStop(1,`rgb(${t-25},${t-32},${t-40})`);x.fillStyle=g;x.beginPath();x.ellipse(px+dx,py+dy,r,r*.75,R()*3,0,6.28);x.fill()})}
  for(let i=0;i<40;i++){const px=R()*N,py=R()*N;   /* matojos de hierba seca */
    wrap((dx,dy)=>{for(let k=0;k<7;k++){const a=-1.57+(R()-.5)*1.6,l=5+R()*9;x.strokeStyle=`rgba(${70+R()*40|0},${62+R()*30|0},${30+R()*15|0},.7)`;x.lineWidth=1;x.beginPath();x.moveTo(px+dx,py+dy);x.lineTo(px+dx+Math.cos(a)*l,py+dy+Math.sin(a)*l);x.stroke()}})}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,16);t.anisotropy=4;if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshBasicMaterial({map:t,color:0x8a7f78,fog:true}));
  m.rotation.x=-Math.PI/2;m.position.y=-.56;m.name='SueloMovil';m.renderOrder=-1;return m}
/* PRUEBA (lo pidió David, 8-dic-2026): en el móvil, tablero 8×8 (Ascenso, Rápido, Boss): suelo de ladrillo de castillo hecho con canvas en vez del escenario */
function movLadrillo(){const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');
  let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  x.fillStyle='#1c1814';x.fillRect(0,0,N,N);   /* argamasa */
  const F=8,h=N/F,w=h*2,gap=5;
  for(let f=0;f<F;f++){const off=f%2?w/2:0;for(let k=-1;k<=N/w;k++){const bx=k*w+off,by=f*h,t=62+R()*34,wr=R()*14-7;
    const g=x.createLinearGradient(bx,by,bx+w,by+h);g.addColorStop(0,`rgb(${t+8+wr},${t+2},${t-6-wr})`);g.addColorStop(1,`rgb(${t-14+wr},${t-18},${t-24-wr})`);
    x.fillStyle=g;const r=6,X=bx+gap/2,Y=by+gap/2,Wd=w-gap,Hd=h-gap;x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+Wd,Y,X+Wd,Y+Hd,r);x.arcTo(X+Wd,Y+Hd,X,Y+Hd,r);x.arcTo(X,Y+Hd,X,Y,r);x.arcTo(X,Y,X+Wd,Y,r);x.fill();
    x.fillStyle='rgba(255,240,210,.07)';x.fillRect(X+2,Y+2,Wd-4,3);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(X+2,Y+Hd-4,Wd-4,3);   /* canto de luz y sombra */
    if(R()<.35){x.strokeStyle='rgba(10,8,6,.6)';x.lineWidth=1.2;x.beginPath();let px=X+R()*Wd,py=Y+2;x.moveTo(px,py);for(let i=0;i<4;i++){px+=(R()-.5)*18;py+=Hd/4;x.lineTo(px,Math.min(py,Y+Hd-2))}x.stroke()}   /* grieta */
    if(R()<.18){const mx=X+R()*Wd,my=Y+Hd*(.6+R()*.4),mr=8+R()*16,mg=x.createRadialGradient(mx,my,0,mx,my,mr);mg.addColorStop(0,'rgba(60,82,40,.55)');mg.addColorStop(1,'rgba(60,82,40,0)');x.fillStyle=mg;x.fillRect(mx-mr,my-mr,mr*2,mr*2)}}}   /* musgo */
  const im=x.getImageData(0,0,N,N),d=im.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*26;d[i]+=n;d[i+1]+=n;d[i+2]+=n*.9}x.putImageData(im,0,0);   /* grano de la piedra */
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(36,36);t.anisotropy=4;if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshBasicMaterial({map:t,color:0x9a948e,fog:true}));
  m.rotation.x=-Math.PI/2;m.position.y=-.56;m.name='SueloMovil';m.renderOrder=-1;return m}
// se llama desde init3D: todo lo que no es tablero ni luces pasa a ser parte del nivel del cementerio
function mapaInit(scene,OLD,tablero){
  /* 13-dic-2026 (lo pidió David): al entrar no se ve el tablero viejo detrás del menú; el dibujo 3D sale con un fundido cuando el escenario está listo */
  try{const cv=R3.renderer.domElement;cv.style.transition='opacity .8s';cv.style.opacity='0'}catch(e){}
  const cofres=new Set(Object.values(R3.chests||{}).map(c=>c.g));
  MAP_OLD=OLD;MAP_BASE=new THREE.Group();MAP_BASE.name='Map_Cementerio_decorado';
  for(const o of scene.children.slice())if(!(o.isLight||o===R3.dyn||o.material&&o.material===GRIDMAT||tablero.has(o)||cofres.has(o)))MAP_BASE.add(o);
  /* 8-dic-2026 (lo pidió David): en el móvil, fondo negro y solo tablero, cementerio y cartas (sin suelo, árboles, tumbas, farolas, vallas de fuera, luna ni partículas) para que vaya fluido */
  if(MOVIL){scene.background=new THREE.Color(0);const B=new THREE.Box3(),c=new THREE.Vector3(),z=new THREE.Vector3();
    for(const o of MAP_BASE.children.slice()){if(o.userData.oldFloor)continue;B.setFromObject(o);if(!B.isEmpty()){B.getCenter(c);B.getSize(z)}
      if(o.userData.deco||o.isPoints||o.isSprite||o.name==='SueloGigante'||B.isEmpty()||Math.abs(c.x)>9||Math.abs(c.z)>9||z.x>20||z.z>20)MAP_BASE.remove(o)}
    try{MAP_BASE.add(RAPM?movLadrillo():movSuelo())}catch(e){console.warn('suelo móvil',e)}}
  mapaPon(ENT_SOLO?'Map_Castillo':'Map_Cementerio');
  const t0=Date.now();let otro=0,quieto=0;
  setInterval(()=>{const q=mapaQuiere(Date.now()-t0);otro=q!==MAP_ACT?otro+1:0;if(otro>=2){otro=0;mapaPon(q)}
    mapaMira();
    // en un menú, con el nivel puesto ya listo: se va cargando el que falta
    const enMenu=!mode||!!document.querySelector('.ascov');quieto=enMenu&&MAP_MEM[MAP_ACT]&&MAP_MEM[MAP_ACT].ok?quieto+1:0;
    if(quieto>=14&&!MOVIL){quieto=0;   /* en el móvil no se carga por adelantado el castillo (memoria) */
      const f=Object.keys(MAPAS).find(n=>!MAP_MEM[n]&&!MAPAS[n].aparte);if(f)mapaCrea(f)}},300)}
// qué nivel toca según dónde está el jugador
function mapaQuiere(edad){
  const asc=typeof ASCB!=='undefined'&&!!ASCB;if(asc||edad>45000)ENT_SOLO=false;
  if(ARENA_ON||asc||ENT_SOLO)return'Map_Castillo';
  if(MAP_ACT==='Map_Castillo'&&document.querySelector('.ascov'))return'Map_Castillo';   // entre sala y sala del Ascenso
  return'Map_Cementerio'}
function mapaCrea(n){if(MAP_MEM[n])return MAP_MEM[n];const g=new THREE.Group();g.name=n;g.visible=false;g.scale.setScalar(MAPAS[n].escala||1);
  const m=MAP_MEM[n]={g,ok:false,t0:Date.now()};MAPAS[n].cargar(g);return m}
function mapaPon(n){if(!R3||!MAPAS[n]||n===MAP_ACT)return;
  if(MAP_G)R3.scene.remove(MAP_G);const m=mapaCrea(n);MAP_ACT=n;MAP_G=m.g;R3.scene.add(m.g);R3.ctr.maxDistance=MAPAS[n].lejos||25;m.puesto=false;mapaMira();applyArena()}
// cuando el nivel puesto está listo se enseña y se ajusta al tablero; mientras, un aviso pequeño que no tapa nada
function mapaMira(){const m=MAP_MEM[MAP_ACT];if(!m)return;
  if(!m.ok&&(MAPAS[MAP_ACT].listo()||Date.now()-m.t0>45000))m.ok=true;
  mapaAviso(null);   /* 13-dic-2026 (lo pidió David): ya no sale el aviso «Cargando…» abajo a la derecha */   /* 9-dic-2026 (lo pidió David): en el móvil no sale el aviso «Cargando…» (se quedaba mucho rato) */
  if(!m.ok||m.puesto)return;m.puesto=true;m.g.visible=true;try{R3.renderer.domElement.style.opacity='1'}catch(e){}
  try{if(RAPM)rapStage();if(BOSSM)bossStage()}catch(e){console.warn(e)}
  applyArena();try{gfxApply()}catch(e){}}
function mapaAviso(titulo){if(!titulo){if(MAP_AVISO){MAP_AVISO.remove();MAP_AVISO=null}return}
  if(!MAP_AVISO){MAP_AVISO=document.createElement('div');MAP_AVISO.style.cssText='position:fixed;right:14px;bottom:14px;z-index:8500;pointer-events:none;padding:7px 14px;border-radius:99px;border:1px solid #d8b45a66;background:#07050ad0;color:#f3e2b0;font:600 13px Cinzel,Georgia,serif';document.body.appendChild(MAP_AVISO)}
  MAP_AVISO.textContent='Cargando '+titulo+'…'}

// ===================== PRECARGA AL ENTRAR =====================
// La primera vez baja todo con barra de carga y lo deja guardado en el navegador; las siguientes comprueba que sigue ahí
// y no baja nada. Solo guarda los archivos: en memoria se monta únicamente el nivel que se está usando.
const PRE_CACHE='lgc-todo';
// archivo desde la copia guardada (si no está, se baja y se guarda)
async function preFetch(u){let c=null;try{c=await caches.open(PRE_CACHE);const r=await c.match(u);if(r)return r}catch(e){}
  const r=await fetch(u);if(r.ok&&c)try{await c.put(u,r.clone())}catch(e){}return r}
async function precargaInicio(){
  if(typeof ENT_SOLO!=='undefined'&&ENT_SOLO)return;
  if(window.Capacitor)return;   /* APK: los archivos ya van dentro de la app */
  try{if(sessionStorage.getItem('lgc:preok'))return}catch(e){}
  let c=null;try{c=await caches.open(PRE_CACHE)}catch(e){return}   // sin sitio donde guardar, no se hace esperar
  const lista=PRE_LIST.filter(u=>!u.startsWith('stage/cementerio/'));
  const grandes=cemOn?CEM_PARTS.map(u=>[u,'lgc-'+CEM_V]):[];   /* el cementerio grande solo si está puesto (M) */
  const falta=[];
  let no=[];try{no=JSON.parse(localStorage.getItem('lgc:pre404'))||[]}catch(e){}   // archivos que no existen: no se piden más
  for(const u of lista)if(!no.includes(u)&&!await c.match(u))falta.push([u,PRE_CACHE]);
  for(const[u,n]of grandes)try{if(!await(await caches.open(n)).match(u))falta.push([u,n])}catch(e){}
  const fin=()=>{try{sessionStorage.setItem('lgc:preok','1');localStorage.setItem('lgc:pre','1')}catch(e){}};
  if(!falta.length)return fin();
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  const ov=document.createElement('div');ov.className='pe';ov.style.cssText='position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:8600;width:min(380px,94vw);padding:8px 12px;border-radius:12px;border:1px solid #d8b45a66;background:#07050ae0;color:#f3e2b0;font:12px Inter,sans-serif;display:flex;align-items:center;gap:10px';
  ov.innerHTML='<div style="flex:1;min-width:0"><div>Precargando el juego (solo la primera vez)</div><div class="prbar" style="margin:5px 0 3px"><i></i></div><div id="piN" style="opacity:.7"></div></div><button id="piX" title="Parar la precarga">✕</button>';
  document.body.appendChild(ov);let stop=false,hechos=0,fallos=0;
  ov.querySelector('#piX').onclick=()=>{stop=true;ov.remove()};
  const barra=ov.querySelector('.prbar i'),txt=ov.querySelector('#piN'),N=falta.length;
  const uno=async([u,n])=>{try{
      if(n===PRE_CACHE){const r=await fetch(u);if(r.ok)await c.put(u,r);else if(r.status===404){no.push(u);localStorage.setItem('lgc:pre404',JSON.stringify(no))}else fallos++}
      else await cemFetch(u)}catch(e){fallos++}
    hechos++;const p=Math.round(hechos/N*100);barra.style.width=p+'%';txt.textContent=p+'%  ·  '+hechos+' de '+N+' archivos'};
  const cola=falta.slice();await Promise.all(Array.from({length:4},async()=>{while(cola.length&&!stop)await uno(cola.shift())}));
  if(stop)return;if(!fallos)fin();ov.remove()}
setTimeout(()=>precargaInicio().catch(e=>console.warn('precarga',e)),50);

// ===================== VIDRIERAS ENCANTADAS =====================
// Los materiales 'MI_glass_windows_…' de los mapas se cambian por un cristal opaco que brilla y se mueve despacio:
// una luz que respira, vetas que suben y destellos. Es un dibujo muy barato (solo se calcula donde se ve el cristal).
const VIDRIO_U={value:0};let VIDRIO=null;
// cada campo sus puertas: [fondo, luz, destello]. z<0 es el campo rival (rojo) y z>0 el tuyo (verde esmeralda)
const VIDRIO_COL={rival:[[.07,0,.012],[.62,.045,.04],[1,.5,.3]],tuyo:[[0,.05,.028],[.015,.50,.25],[.55,1,.75]]};
function vidrioMat(map){if(VIDRIO)return VIDRIO;const u={uT:VIDRIO_U,map:{value:map},hay:{value:map?1:0}};
  [['a',VIDRIO_COL.rival],['b',VIDRIO_COL.tuyo]].forEach(([p,c])=>c.forEach((v,i)=>u[p+i]={value:new THREE.Vector3(...v)}));
  return VIDRIO=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:u,
    vertexShader:'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uT,hay;uniform sampler2D map;uniform vec3 a0,a1,a2,b0,b1,b2;varying vec2 vU;varying vec3 vW;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vec2(vW.x+vW.z,vW.y);float m=step(0.,vW.z);vec3 c0=mix(a0,b0,m),c1=mix(a1,b1,m),c2=mix(a2,b2,m);
  float vet=n(p*vec2(.9,.55)+vec2(0.,-uT*.22))*.65+n(p*2.3+vec2(uT*.13,-uT*.35))*.35;      // vetas de luz que suben
  float res=.78+.22*sin(uT*1.1+p.x*.35);                                                    // la luz respira
  float tex=hay>.5?dot(texture2D(map,vU).rgb,vec3(.4,.4,.4)):.35;                           // grano del cristal original
  float g=smoothstep(.28,.85,vet)*res;
  vec3 col=mix(c0,c1,clamp(g*.8+tex*.25,0.,1.));
  vec2 q=p*5.,k=floor(q);float d=1.-smoothstep(.04,.32,length(fract(q)-.5));
  float des=step(.93,h(k))*pow(max(0.,sin(uT*(1.5+h(k+7.)*2.)+h(k+3.)*6.28)),8.);          // destellos sueltos
  gl_FragColor=vec4(col+c2*des*d*.8+c2*pow(g,4.)*.18,1.);}`})}
function mapaVidrios(m){m.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;if(!/glass_windows_/.test(o.material.name||''))return;
  o.material=vidrioMat(o.material.map||null);o.castShadow=o.receiveShadow=false;o.onBeforeRender=()=>{VIDRIO_U.value=performance.now()/1000%1000}})}

// ===================== CIELO =====================
// Una esfera enorme que solo se ve por los huecos del edificio: degradado de noche, luna, estrellas y jirones de nube
// que giran muy despacio. Sin imágenes ni luces; se dibuja al final, así solo cuesta donde de verdad se ve.
function mapaCielo(g){const u={uT:{value:0}},m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uT;varying vec3 vD;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 d=normalize(vD);float a=uT*.0015,c=cos(a),s=sin(a);vec3 r=vec3(c*d.x-s*d.z,d.y,s*d.x+c*d.z);   // el cielo gira
  vec3 col=mix(vec3(.20,.20,.40),vec3(.025,.035,.11),smoothstep(-.1,.7,d.y));
  vec3 q=r*vec3(2.6,6.,2.6);float nu=n(q)*.6+n(q*2.3)*.28+n(q*5.1)*.12;nu=smoothstep(.36,.76,nu);
  vec3 e=r*90.,k=floor(e);float es=step(.985,h(k))*(1.-smoothstep(.05,.42,length(fract(e)-.5)))*(.7+.3*sin(uT*2.+h(k+5.)*6.28));
  col+=vec3(.85,.9,1.)*es*(1.-nu);
  float l=max(0.,dot(r,normalize(vec3(.25,.22,-.94))));col+=vec3(.75,.8,1.)*(smoothstep(.9993,.9996,l)+pow(l,60.)*.25);   // luna y su halo
  col=mix(col,vec3(.40,.39,.64)+vec3(.14,.14,.18)*pow(l,8.),nu*.78);
  gl_FragColor=vec4(col,1.);}`});
  const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),m);o.name='Cielo';o.scale.setScalar(700/(g.scale.x||1));o.renderOrder=5;o.frustumCulled=false;
  o.onBeforeRender=()=>{u.uT.value=performance.now()/1000%10000};g.add(o)}

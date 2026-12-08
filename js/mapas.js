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
  Map_Castillo:{titulo:'Castillo',cargar(g){loadArena(g,'stage/arena/castillo_v4.txt');mapaCielo(g)},listo(){return!!(MAP_MEM.Map_Castillo&&MAP_MEM.Map_Castillo.g.userData.listo)},
    escala:1/5.433,/* el nivel de Unreal es 5,433 veces más grande que el tamaño bueno para el tablero */sala:[-13.18,-0.11,-17.47,13.18,23.56,17.33]}
};
// la cámara no sale de la sala del nivel puesto: [x0,y0,z0,x1,y1,z1]
const CAMR=.4;
function mapaCamara(){const M=MAPAS[MAP_ACT];if(!M||!M.sala)return;const c=R3.cam.position,B=M.sala;
  const x=Math.max(B[0]+CAMR,Math.min(B[3]-CAMR,c.x)),y=Math.max(B[1]+CAMR,Math.min(B[4]-CAMR,c.y)),z=Math.max(B[2]+CAMR,Math.min(B[5]-CAMR,c.z));
  if(x!==c.x||y!==c.y||z!==c.z){c.set(x,y,z);if(!(R3.fly&&R3.fly.on))R3.cam.lookAt(R3.ctr.target)}}
// se llama desde init3D: todo lo que no es tablero ni luces pasa a ser parte del nivel del cementerio
function mapaInit(scene,OLD,tablero){
  const cofres=new Set(Object.values(R3.chests||{}).map(c=>c.g));
  MAP_OLD=OLD;MAP_BASE=new THREE.Group();MAP_BASE.name='Map_Cementerio_decorado';
  for(const o of scene.children.slice())if(!(o.isLight||o===R3.dyn||o.material&&o.material===GRIDMAT||tablero.has(o)||cofres.has(o)))MAP_BASE.add(o);
  /* 8-dic-2026 (lo pidió David): en el móvil, fondo negro y solo tablero, cementerio y cartas (sin suelo, árboles, tumbas, farolas, vallas de fuera, luna ni partículas) para que vaya fluido */
  if(MOVIL){scene.background=new THREE.Color(0);const B=new THREE.Box3(),c=new THREE.Vector3(),z=new THREE.Vector3();
    for(const o of MAP_BASE.children.slice()){if(o.userData.oldFloor)continue;B.setFromObject(o);if(!B.isEmpty()){B.getCenter(c);B.getSize(z)}
      if(o.userData.deco||o.isPoints||o.isSprite||o.name==='SueloGigante'||B.isEmpty()||Math.abs(c.x)>9||Math.abs(c.z)>9||z.x>20||z.z>20)MAP_BASE.remove(o)}}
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
  mapaAviso(m.ok?null:MAPAS[MAP_ACT].titulo);if(!m.ok||m.puesto)return;m.puesto=true;m.g.visible=true;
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

// ---------- efectos sobre el tablero: números flotantes, destellos y cartas que se rompen ----------
const FX=[];
function floatText(r,c,txt,color){if(!R3)return;const cv=document.createElement('canvas');cv.width=256;cv.height=128;const g=cv.getContext('2d');
  g.font='900 92px Cinzel, Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=12;g.strokeStyle='#000';g.strokeText(txt,128,66);g.shadowColor=color;g.shadowBlur=24;g.fillStyle=color;g.fillText(txt,128,66);
  const m=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,transparent:true}),sp=new THREE.Sprite(m);sp.renderOrder=20;sp.scale.set(1.1,.55,1);const w=W(r,c);R3.scene.add(sp);
  let t0=null;FX.push(t=>{if(t0===null)t0=t;const k=(t-t0)/1400;sp.position.set(w.x,.8+k*1.1,w.z);m.opacity=k<.6?1:Math.max(0,1-(k-.6)/.4);sp.scale.setScalar(1);sp.scale.set(1.1*(1+.25*Math.max(0,.15-k)/.15),.55*(1+.25*Math.max(0,.15-k)/.15),1);
    if(k>=1){R3.scene.remove(sp);m.map.dispose();m.dispose();return false}return true})}
// columna de luz que sube desde la casilla y un halo alrededor (al revelar los dragones)
let BEAMTX=null;
// el mismo halo que el orbe de Luz descubierto, apareciendo y desapareciendo suavemente
function haloFlash(r,c,col){if(!R3)return;const h=orbHalo(col),w=W(r,c);h.position.set(w.x,0,w.z);h.userData.fade=0;R3.scene.add(h);let t0=null;
  FX.push(t=>{if(t0===null)t0=t;const k=(t-t0)/2600;h.userData.fade=k<.35?k/.35:Math.max(0,1-(k-.55)/.45);if(k>=1){R3.scene.remove(h);return false}return true})}
function lightRise(r,c,color){if(!R3)return;if(!BEAMTX){const cv=document.createElement('canvas');cv.width=64;cv.height=256;const g=cv.getContext('2d');
    const gr=g.createLinearGradient(0,256,0,0);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,256);
    const gx=g.getImageData(0,0,64,256);for(let y=0;y<256;y++)for(let x=0;x<64;x++){const k=1-Math.abs(x-31.5)/32;gx.data[(y*64+x)*4+3]*=k*k}g.putImageData(gx,0,0);BEAMTX=new THREE.CanvasTexture(cv)}
  const w=W(r,c),grp=new THREE.Group();grp.position.set(w.x,0,w.z);const mats=[];
  for(const a of[0,Math.PI/2]){const m=new THREE.MeshBasicMaterial({map:BEAMTX,color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:0});const q=new THREE.Mesh(new THREE.PlaneGeometry(1.1,3.2),m);q.position.y=1.6;q.rotation.y=a;q.renderOrder=21;grp.add(q);mats.push(m)}
  const rm=new THREE.MeshBasicMaterial({color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}),ring=new THREE.Mesh(new THREE.RingGeometry(.45,.62,40),rm);ring.rotation.x=-Math.PI/2;ring.position.y=.2;grp.add(ring);
  R3.scene.add(grp);let t0=null;
  FX.push(t=>{if(t0===null)t0=t;const k=(t-t0)/1800,a=k<.2?k/.2:Math.max(0,1-(k-.2)/.8);mats.forEach(m=>m.opacity=.9*a);grp.children[0].scale.y=grp.children[1].scale.y=.4+k*.9;
    rm.opacity=.9*a;ring.scale.setScalar(1+k*1.4);if(k>=1){R3.scene.remove(grp);grp.traverse(o=>{if(o.geometry)o.geometry.dispose()});mats.forEach(m=>m.dispose());rm.dispose();return false}return true})}
function cellFlash(r,c,color){if(!R3)return;const m=new THREE.MeshBasicMaterial({color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),q=new THREE.Mesh(new THREE.PlaneGeometry(1,CZ),m);
  q.rotation.x=-Math.PI/2;const w=W(r,c);q.position.set(w.x,.2,w.z);q.renderOrder=19;R3.scene.add(q);let t0=null;
  FX.push(t=>{if(t0===null)t0=t;const k=(t-t0)/600;m.opacity=.8*(1-k);q.scale.setScalar(1+k*.3);if(k>=1){R3.scene.remove(q);q.geometry.dispose();m.dispose();return false}return true})}
// la carta tiembla, estalla en trozos y los trozos vuelan al cementerio
function shatter(t,col,r,c,pre,vk){if(!R3)return;if(!pre)R3.graveHide=(R3.graveHide||0)+1;vk=vk||(ADV?col:advSkin(t,col));const V=viewer(),w=W(r,c),tex=faceTex(t,vk,undefined,advFr(col)),rot=V==='red'?Math.PI:0;
  const card=makePiece(t,col,true,facingOf(V),false,undefined,vk);card.userData.aura.visible=false;card.position.set(w.x,0,w.z);R3.scene.add(card);
  const nC=4,nR=5,sh=[],grp=new THREE.Group();grp.rotation.y=rot;grp.position.set(w.x,.08,w.z);
  for(let i=0;i<nC;i++)for(let j=0;j<nR;j++){const gq=new THREE.PlaneGeometry(CW/nC,CH/nR),uv=gq.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,(i+uv.getX(k))/nC,(j+uv.getY(k))/nR);
    const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}),q=new THREE.Mesh(gq,m);q.rotation.x=-Math.PI/2;
    q.position.set(-CW/2+(i+.5)*CW/nC,0,CH/2-(j+.5)*CH/nR);q.visible=false;grp.add(q);
    sh.push({q,m,v:new THREE.Vector3((q.position.x)*4+(Math.random()-.5)*1.5,2+Math.random()*2.5,(q.position.z)*4+(Math.random()-.5)*1.5),sp:new THREE.Vector3(Math.random()*8,Math.random()*8,Math.random()*8)})}
  R3.scene.add(grp);const dead=(S&&S.dead)||[],idx=Math.max(0,dead.filter(d=>d.c===col).length-1),gp=gravePos(col,idx),gl=grp.worldToLocal(gp.clone());
  let t0=null,boom=false;
  FX.push(t=>{if(t0===null)t0=t;const e=t-t0;
    if(e<450){const a=(1-e/450)*0+.06;card.position.x=w.x+(Math.random()-.5)*a*(e/450+.3);card.position.z=w.z+(Math.random()-.5)*a*(e/450+.3);card.position.y=e/450*.15;return true}
    if(!boom){boom=true;try{sfx.boom()}catch(e){}R3.scene.remove(card);sh.forEach(s=>s.q.visible=true);cellFlash(r,c,col==='red'?0xff5030:0x80b8ff)}
    const k=(e-450)/1000;
    sh.forEach(s=>{if(k<.45){const d=1/60;s.q.position.addScaledVector(s.v,d);s.v.y-=6*d;s.q.rotation.x+=s.sp.x*d;s.q.rotation.y+=s.sp.y*d}
      else{const u=Math.min(1,(k-.45)/.55);s.q.position.lerp(gl,u*.18);s.q.scale.setScalar(Math.max(.05,1-u*.9));s.m.opacity=1-u*.6}});
    if(k>=1){R3.scene.remove(grp);sh.forEach(s=>{s.q.geometry.dispose();s.m.dispose()});R3.graveHide=Math.max(0,(R3.graveHide||1)-1);if(typeof render==='function'&&!animating)render();return false}return true})}
// tras un combate: las cartas que han caído se rompen en el tablero y van al cementerio
function battleDeaths(L){if(!L||!L.battle)return;const b=L.battle;
  if(b.vol){(b.vol.cells||[]).forEach(([r,c,dead,t,col],i)=>setTimeout(()=>{floatText(r,c,'-'+b.bonus,'#ff8a3a');cellFlash(r,c,0xff6020);if(dead)shatter(t,col,r,c,true)},i*120));R3.graveHide=(R3.graveHide||0)+(b.vol.cells||[]).filter(z=>z[2]).length;return}
  if(b.dHp1<=0&&b.dt!=='B')shatter(b.dt,b.dc,L.to[0],L.to[1]);if(b.aHp1<=0)shatter(b.at,b.ac,L.from[0],L.from[1]);
  if(b.second&&b.second.dead&&b.second.r!=null)shatter(b.second.t,b.second.c,b.second.r,b.second.x)}
/* v811: 2 columnas de 9 cartas dentro de la tira (GRAVE_* en cartas.js); a partir de la 19.ª se apilan encima un poco desplazadas */
function gravePos(col,i){if(typeof VERT==='function'&&VERT()){   /* PRUEBA (lo pidió David): móvil en vertical = cementerio en pequeño, arriba (rojo) y abajo (azul) del tablero */
    if(FIELD){const F=FIELD,n=Math.max(4,Math.floor((F.c1-F.c0+1)/.58)),k=i%n,f=Math.floor(i/n),cx=(F.c0+F.c1)/2-5.5,z=col==='red'?W(F.r0,0).z-CZ/2-.75-f*.72:W(F.r1,0).z+CZ/2+.75+f*.72;return new THREE.Vector3(cx+((n-1)/-2+k)*.58,.03,z)}   /* 9-dic-2026 (lo pidió David): tablero 8×8 = cementerio pegado al borde del campo de cada uno */
    const s=col==='red'?-1:1,n=18,k=i%n,f=Math.floor(i/n);return new THREE.Vector3(((n-1)/-2+k)*.58,.03,s*(LR/2*CZ+CZ/2+.75+f*.72))}
  const s=col==='red'?-1:1,cl=Math.floor(i/GRAVE_ROWS)%2,rw=i%GRAVE_ROWS,ly=Math.floor(i/(2*GRAVE_ROWS));
  return new THREE.Vector3(s*(GRAVE_X+(cl-.5)*GRAVE_DX),.03+ly*.03,-(GRAVE_ROWS-1)*GRAVE_DZ/2+rw*GRAVE_DZ+ly*.12)}
function layDown(o){o.rotation.set(-Math.PI/2,0,0)}
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
let animN=null,animating=false;
// ---------- escena de combate: carta contra carta a pantalla completa ----------
// ruido fbm que se repite (128x128), compartido por el shader y por las partículas
let VSN=null;
function vsNoise(){
  if(VSN)return VSN;const N=128,d=new Uint8Array(N*N),f=new Float32Array(N*N);
  const lat=(F)=>{const a=[];for(let i=0;i<F*F;i++)a.push(Math.random());return a};
  const oct=[[4,.5],[8,.25],[16,.15],[32,.1]].map(([F,a])=>({F,a,L:lat(F)}));
  const sm=t=>t*t*(3-2*t);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const o of oct){const fx=x/N*o.F,fy=y/N*o.F,x0=Math.floor(fx),y0=Math.floor(fy),tx=sm(fx-x0),ty=sm(fy-y0),
      g=(i,j)=>o.L[((j%o.F+o.F)%o.F)*o.F+((i%o.F+o.F)%o.F)];
      v+=o.a*((g(x0,y0)*(1-tx)+g(x0+1,y0)*tx)*(1-ty)+(g(x0,y0+1)*(1-tx)+g(x0+1,y0+1)*tx)*ty)}f[y*N+x]=v}
  let mn=1e9,mx=-1e9;for(const v of f){mn=Math.min(mn,v);mx=Math.max(mx,v)}
  for(let k=0;k<f.length;k++){f[k]=(f[k]-mn)/(mx-mn);d[k]=f[k]*255}
  const tx=new THREE.DataTexture(d,N,N,THREE.LuminanceFormat);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.magFilter=tx.minFilter=THREE.LinearFilter;tx.needsUpdate=true;
  return VSN={tx,f,N,at:(u,v)=>f[(((v*N|0)%N+N)%N)*N+(((u*N|0)%N+N)%N)]};
}
const VS_CARD_V=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const VS_CARD_F=`uniform sampler2D map,noiseT,artT,frmT;uniform float burn,time,alpha,zoom,glw,glA;varying vec2 vUv;
void main(){vec4 c=texture2D(map,vUv);
 // zoom rápido solo en el dibujo (el marco no se mueve) + destello que sube de abajo arriba
 vec2 a0=vec2(.05,.16),a1=vec2(.95,.95);
 if(zoom>.001&&vUv.x>a0.x&&vUv.x<a1.x&&vUv.y>a0.y&&vUv.y<a1.y){
  vec2 au=(vUv-a0)/(a1-a0);vec2 zu=(au-vec2(.5,.45))*(1.-.2*zoom)+vec2(.5,.45);
  vec3 art=texture2D(artT,zu).rgb;float fr=texture2D(frmT,vUv).a;
  float band=exp(-pow((au.y-glw)*7.,2.))*glA;
  art+=vec3(1.,.82,.55)*band*1.1+art*band*.8;
  c.rgb=mix(c.rgb,art,(1.-fr)*clamp(zoom*8.,0.,1.));
 }float n=texture2D(noiseT,vUv).r;float v=vUv.y*.62+n*.48;float th=burn*1.3-.12;float d=v-th;
 if(burn>0.&&d<0.)discard;
 float ch=burn>0.?smoothstep(.16,.0,d):0.;
 vec3 col=mix(c.rgb,vec3(.07,.035,.02),ch*.95);
 col*=1.-ch*.25*texture2D(noiseT,vUv*3.+time*.05).r;
 float g=burn>0.?smoothstep(.05,0.,d):0.;
 float fl=.8+.2*sin(time*23.+n*40.);
 vec3 hot=mix(vec3(.9,.18,.02),vec3(1.,.55,.12),smoothstep(.05,.02,d));hot=mix(hot,vec3(1.,.95,.75),smoothstep(.018,0.,d));
 col=mix(col,hot*1.5*fl,g);
 gl_FragColor=vec4(col,c.a*alpha);}`;
const VS_FLAME_F=`uniform sampler2D noiseT;uniform float burn,time,ax;varying vec2 vUv;
void main(){if(burn<=0.)discard;
 vec2 cu=vec2((vUv.x-.5)*ax+.5,vUv.y*1.6-.05);
 if(cu.x<0.||cu.x>1.)discard;
 float n=texture2D(noiseT,clamp(cu,0.,1.)).r;float v=clamp(cu.y,0.,1.)*.62+n*.48;float th=burn*1.3-.12;float d=v-th+max(0.,cu.y-1.)*.6;
 float band=smoothstep(-.05,.0,d)*smoothstep(.34,.0,d);
 vec2 q=vec2(cu.x*2.2,cu.y*1.1-time*.9);
 float t1=texture2D(noiseT,q).r,t2=texture2D(noiseT,q*2.1+vec2(.3,-time*.6)).r;
 float f=band*(t1*.7+t2*.5)-.25*smoothstep(0.,.34,d);
 f=clamp(f*1.8,0.,1.);f=pow(f,1.6);
 float fin=1.-smoothstep(.93,1.,burn);f*=fin;
 vec3 col=vec3(1.,.28,.04)*f*1.6+vec3(1.,.62,.2)*pow(f,2.2)*1.3+vec3(1.,.9,.7)*pow(f,5.)*.35;
 gl_FragColor=vec4(col,clamp(f*1.4,0.,1.));}`;
const VS_PT_V=`attribute float aSize;attribute vec4 aCol;uniform float dpr;varying vec4 vCol;
void main(){vCol=aCol;gl_PointSize=aSize*dpr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const VS_PT_F=`uniform sampler2D map;varying vec4 vCol;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vCol.rgb,vCol.a*t.a);}`;
function vsPool(n,blend,scene,dpr,order){
  const geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*4),size=new Float32Array(n);
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('aCol',new THREE.BufferAttribute(col,4));geo.setAttribute('aSize',new THREE.BufferAttribute(size,1));
  const m=new THREE.ShaderMaterial({uniforms:{map:{value:softDot()},dpr:{value:dpr}},vertexShader:VS_PT_V,fragmentShader:VS_PT_F,transparent:true,depthTest:false,depthWrite:false,blending:blend});
  const pts=new THREE.Points(geo,m);pts.frustumCulled=false;pts.renderOrder=order;scene.add(pts);
  /* 9-dic-2026 (lo pidió David): en el móvil, sin partículas en la escena de combate (va más fluido) */
  const P=[];return{pts,P,add(o){if(!MOVIL&&P.length<n)P.push(o)},
    step(dt){let k=0;for(let i=P.length-1;i>=0;i--){const q=P[i];q.l-=dt/q.L;if(q.l<=0){P.splice(i,1);continue}q.vy+=(q.g||0)*dt;q.vx*=1-(q.drag||0)*dt;q.vy*=1-(q.drag||0)*dt;
        q.x+=q.vx*dt+(q.wob?Math.sin(q.l*12+i)*q.wob*dt:0);q.y+=q.vy*dt}
      for(const q of P){pos[k*3]=q.x;pos[k*3+1]=q.y;pos[k*3+2]=0;const c=q.col(q.l);col.set(c,k*4);size[k]=q.size(q.l);k++}
      geo.setDrawRange(0,k);geo.attributes.position.needsUpdate=geo.attributes.aCol.needsUpdate=geo.attributes.aSize.needsUpdate=true}}
}
// zarpazo: media luna afilada con núcleo incandescente
function clawPath(g,x0,y0,x1,y1,wd,bend){const mx=(x0+x1)/2,my=(y0+y1)/2,nx=-(y1-y0),ny=x1-x0,L=Math.hypot(nx,ny);const ox=nx/L,oy=ny/L;
  g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx+ox*(bend+wd),my+oy*(bend+wd),x1,y1);g.quadraticCurveTo(mx+ox*(bend-wd*.2),my+oy*(bend-wd*.2),x0,y0);g.closePath()}
/* colores del zarpazo por facción (v645): [sombra, halo, degradado 1, degradado 2, núcleo] */
const CLAWP={red:['#ff2a00','rgba(200,20,0,.55)','#ff7a1a','#ffd27a','#fff8e0'],blue:['#ffd860','rgba(255,210,110,.5)','#ffe39a','#fffbe8','#ffffff'],
  pac:['#ff0020','rgba(150,0,12,.65)','#d0001c','#ff5a68','#ffd6da'],drg:['#ff6a00','rgba(230,60,0,.6)','#ffa020','#fff0a0','#ffffff'],
  alb:['#ffcf40','rgba(255,200,80,.55)','#ffd870','#fff6d0','#ffffff'],tox:['#5aff2a','rgba(40,170,10,.55)','#4ade1e','#d0ff8a','#f4fff0'],
  fur:['#ff4a10','rgba(190,40,0,.6)','#ff6a20','#ffc07a','#fff0e0'],crm:['#ff1040','rgba(170,0,30,.6)','#ff2a5a','#ffd0dc','#ffffff'],
  bos:['#9adf4a','rgba(60,140,20,.55)','#6fbf2a','#e4ff9a','#fbfff0'],ena:['#ffa030','rgba(200,110,20,.6)','#ffb050','#fff0b0','#ffffff']};
function drawClaw(g,x0,y0,x1,y1,wd,bend,k,fade,P){P=P||CLAWP.red;
  if(k<=0||fade<=0)return;const ex=x0+(x1-x0)*k,ey=y0+(y1-y0)*k;
  g.save();g.globalAlpha=fade;
  // recorte: solo la parte ya trazada
  g.beginPath();const nx=-(y1-y0),ny=x1-x0,L=Math.hypot(nx,ny)||1,big=4000;
  g.moveTo(x0-(x1-x0)*2+nx/L*big,y0-(y1-y0)*2+ny/L*big);g.lineTo(ex+nx/L*big,ey+ny/L*big);g.lineTo(ex-nx/L*big,ey-ny/L*big);g.lineTo(x0-(x1-x0)*2-nx/L*big,y0-(y1-y0)*2-ny/L*big);g.clip();
  g.globalCompositeOperation='lighter';
  g.shadowColor=P[0];g.shadowBlur=wd*5;clawPath(g,x0,y0,x1,y1,wd*1.5,bend);g.fillStyle=P[1];g.fill();
  g.shadowBlur=wd*2;clawPath(g,x0,y0,x1,y1,wd,bend);const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,P[2]);gr.addColorStop(1,P[3]);g.fillStyle=gr;g.fill();
  g.shadowBlur=0;clawPath(g,x0,y0,x1,y1,wd*.38,bend+wd*.25);g.fillStyle=P[4];g.fill();
  g.restore();
}
// desgarro que queda en la carta
function scarCard(cv,seed){const g=cv.getContext('2d'),[Wd,Ht]=CARDPX,R=rng(seed);
  for(let k=0;k<4;k++){const x0=Wd*.08+k*Wd*.05,y0=Ht*.22+k*Ht*.1,x1=Wd*.92+k*Wd*.02,y1=Ht*.5+k*Ht*.1;
    g.save();clawPath(g,x0,y0,x1,y1,10-k,30);g.fillStyle='#1a0204';g.shadowColor='#000';g.shadowBlur=8;g.fill();g.restore();
    g.save();clawPath(g,x0,y0,x1,y1,5-k*.6,32);const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'#5a0808');gr.addColorStop(.6,'#c2300a');gr.addColorStop(1,'#ff9a3a');g.fillStyle=gr;g.fill();g.restore();
    g.strokeStyle='rgba(255,200,150,.25)';g.lineWidth=1;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+8,(y0+y1)/2-30,x1,y1);g.stroke()}}
// textura de una cara del dado (hueso con puntos oscuros)
const PIPS={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.25],[.73,.25],[.27,.5],[.73,.5],[.27,.75],[.73,.75]]};
// estética de cada bando: Oscuridad (obsidiana, sangre, brasas) · Luz (mármol, oro, halo celestial)
const THM={tox:{grad:['#efffe6','#7ad84a'],stroke:'#000',glow:'#5aff2a',ink:'#d6ecc8',plate:['#0c1a08','#050c04'],trim:'#4a8a2a',rune:'rgba(120,230,80,',bar:['#9dff4a','#2a6a10']},alb:{grad:['#fffbe8','#e8c060'],stroke:'#000',glow:'#ffd25a',ink:'#efe6cf',plate:['#1a1508','#0a0804'],trim:'#c9a24a',rune:'rgba(240,200,110,',bar:['#ffe08a','#9a7420']},drg:{grad:['#efe0ff','#9a5ae0'],stroke:'#000',glow:'#7a2ad0',ink:'#d8c8ea',plate:['#120a1c','#07040c'],trim:'#6a3a9a',rune:'rgba(150,80,230,',bar:['#8a4ad8','#3a1466']},pac:{grad:['#f6d6de','#c0405e'],stroke:'#000',glow:'#a01844',ink:'#e0c2ca',plate:['#1a080d','#0a0406'],trim:'#8a2a44',rune:'rgba(180,40,80,',bar:['#b82850','#5a0c20']},red:{grad:['#f3ddd6','#d86a5c'],stroke:'#000',glow:'#c0281c',ink:'#d9c4bc',plate:['#1a0c0d','#0a0607'],trim:'#8a3a30',rune:'rgba(190,60,45,',bar:['#c63a2c','#6e1410']},
  blue:{grad:['#ffffff','#e6d6a8'],stroke:'#000',glow:'#9cc6ff',ink:'#dfe3ea',plate:['#0e1424','#06080f'],trim:'#a99060',rune:'rgba(170,200,240,',bar:['#c9dcff','#5b7fc4']}};
// texto de lujo: contorno oscuro, degradado del bando, halo y brillo arriba
function fancyText(g,txt,x,y,size,th,o={}){
  g.save();g.translate(x,y);g.textAlign='center';g.textBaseline='middle';g.font=`${o.w||600} ${size}px Cinzel, Georgia, serif`;
  try{g.letterSpacing=(o.ls==null?.08:o.ls)*size+'px'}catch(e){}
  g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=size*.18;g.shadowOffsetY=size*.04;
  const gr=g.createLinearGradient(0,-size*.5,0,size*.5);gr.addColorStop(0,th.grad[0]);gr.addColorStop(1,th.grad[1]);g.fillStyle=gr;g.fillText(txt,0,0);
  g.shadowOffsetY=0;g.globalCompositeOperation='lighter';g.globalAlpha*=.22*(o.glow==null?1:o.glow);g.shadowColor=th.glow;g.shadowBlur=size*.5;g.fillText(txt,0,0);
  g.restore()}
// sello rúnico giratorio
const RUNES='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
function drawSigil(g,x,y,r,rot,th,a){if(a<=0)return;g.save();g.translate(x,y);g.globalCompositeOperation='lighter';g.globalAlpha=a;
  g.strokeStyle=th.rune+'.85)';g.shadowColor=th.glow;g.shadowBlur=r*.12;g.lineWidth=Math.max(1,r*.018);
  for(const k of[1,.84,.36]){g.beginPath();g.arc(0,0,r*k,0,7);g.stroke()}
  g.rotate(rot);g.fillStyle=th.rune+'.9)';g.font=`700 ${r*.12}px serif`;g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<24;i++){g.save();g.rotate(i/24*Math.PI*2);g.fillText(RUNES[i],0,-r*.92);g.restore()}
  g.rotate(-rot*2.3);g.beginPath();for(let i=0;i<=6;i++){const a2=i/6*Math.PI*2;const px=Math.cos(a2)*r*.8,py=Math.sin(a2)*r*.8;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();
  g.beginPath();for(let i=0;i<=5;i++){const a2=i/5*Math.PI*4-Math.PI/2;const px=Math.cos(a2)*r*.36,py=Math.sin(a2)*r*.36;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();
  g.restore()}
// rayos celestiales (Luz) o jirones oscuros (Oscuridad) detrás de una carta
function drawAura2(g,x,y,r,t,col,a){if(a<=0)return;g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
  if(col==='blue'){for(let i=0;i<0;i++){const an=i/14*Math.PI*2+t*.12+Math.sin(t*.7+i)*.05;g.save();g.rotate(an);const gr=g.createLinearGradient(0,0,r,0);gr.addColorStop(0,`rgba(255,240,190,${.22*a})`);gr.addColorStop(1,'rgba(150,200,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.lineTo(r,-r*.06);g.lineTo(r,r*.06);g.closePath();g.fill();g.restore()}}
  else{for(let i=0;i<9;i++){const an=i/9*Math.PI*2-t*.18+Math.sin(t+i*2)*.2;g.save();g.rotate(an);const gr=g.createLinearGradient(0,0,r,0);gr.addColorStop(0,`rgba(220,25,10,${.28*a})`);gr.addColorStop(1,'rgba(40,0,0,0)');g.strokeStyle=gr;g.lineWidth=r*.025;g.beginPath();g.moveTo(r*.15,0);
    for(let k=1;k<=6;k++)g.lineTo(r*.15+k*r*.14,Math.sin(t*3+i+k*1.7)*r*.05);g.stroke();g.restore()}}
  g.restore()}
// resurrección: la carta aparece sobre el círculo de runas de su bando, con estallido de luz y sonido de curación
// Revelación: se oscurece todo, cae el dado rebotando y sale el resultado
function revFx(z){try{if(z.ok&&z.dead&&R3)R3.graveHide=(R3.graveHide||0)+1;
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none';const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%';ov.appendChild(cv);document.body.appendChild(ov);
  const dpr=Math.min(devicePixelRatio,2),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const col=z.bc,faces=[1,2,3,4,5,6].map(n=>dieTex(n,col).image),T0=performance.now(),D=3300,S0=Math.min(W,H)*.2,LAND=1100,gl=col==='red'?'255,60,40':'120,190,255';
  [420,640,800].forEach(t=>setTimeout(()=>{try{sfx.diceBounce()}catch(e){}},t));setTimeout(()=>{try{col==='red'?sfx.diceRed():sfx.diceBlue()}catch(e){}},LAND+80);
  setTimeout(()=>{try{z.ok?sfx.reveal():sfx.lose&&0}catch(e){}},LAND+350);
  const step=t=>{const e=Math.max(0,t-T0),k=e/D;g.clearRect(0,0,W,H);const fade=k<.08?k/.08:k>.85?Math.max(0,(1-k)/.15):1;
    g.fillStyle=`rgba(0,0,0,${.78*fade})`;g.fillRect(0,0,W,H);
    const cx=W/2,floor=H*.5;let y,rot,face;
    if(e<LAND){const u=e/LAND,b=Math.abs(Math.cos(u*Math.PI*2.5))*(1-u);y=floor-b*H*.45-(1-u)*(1-u)*H*.2;rot=u*Math.PI*5;face=faces[(Math.floor(e/70))%6]}else{y=floor;rot=0;face=faces[z.die-1]}
    g.save();g.globalAlpha=fade;g.translate(cx,y);g.rotate(rot);g.shadowColor=`rgb(${gl})`;g.shadowBlur=e>LAND?40:15;g.drawImage(face,-S0/2,-S0/2,S0,S0);g.restore();
    if(e>LAND+150){const a=Math.min(1,(e-LAND-150)/300)*fade,sc=1+.3*Math.max(0,1-(e-LAND-150)/250);g.save();g.globalAlpha=a;g.translate(cx,floor+S0*.95);g.scale(sc,sc);
      g.font=`700 ${Math.round(S0*.42)}px Cinzel, Georgia, serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#000';const txt=z.ok?'¡REVELACIÓN!':'FALLIDA';
      g.strokeText(txt,0,0);g.shadowColor=z.ok?'#ffd25a':'#888';g.shadowBlur=30;g.fillStyle=z.ok?'#ffe9a0':'#bdb6aa';g.fillText(txt,0,0);
      g.font=`600 ${Math.round(S0*.16)}px Georgia, serif`;g.shadowBlur=0;g.fillStyle='#e9e1d2';g.fillText(z.ok?`${N(z.t,z.c)} queda al descubierto${z.nodmg?'':' · −2'}`:'Necesitabas un 2, un 4 o un 6',0,S0*.42);g.restore()}
    if(e<D)requestAnimationFrame(step);else{ov.remove();if(z.ok&&R3&&S&&z.r!=null&&!z.nodmg){floatText(z.r,z.x,'-2','#ffd25a');cellFlash(z.r,z.x,0xffc040);if(z.dead)shatter(z.t,z.c,z.r,z.x,true)}}};
  requestAnimationFrame(step)}catch(e){console.error(e)}}
function rezFx(z){try{
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none';const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%';ov.appendChild(cv);document.body.appendChild(ov);
  const dpr=Math.min(devicePixelRatio,2),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const zf=ADV?z.c:(z.sk||FV(z.c)),th=THM[zf]||THM[z.c],img=new Image();img.src=bigImg(z.t,zf);const red=zf!=='blue',gl=red?'255,60,40':'120,190,255',T0=performance.now(),D=3200;
  const ease=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3);
  const parts=Array.from({length:120},()=>({a:Math.random()*6.3,r:Math.random(),v:.3+Math.random()*.7,s:1+Math.random()*3}));
  setTimeout(()=>{try{sfx.heal()}catch(e){}},600);
  const step=t=>{const e=Math.max(0,t-T0),k=e/D,cx=W/2,cy=H*.48,R0=Math.min(W,H)*.34;g.clearRect(0,0,W,H);
    const fade=k<.12?k/.12:k>.82?Math.max(0,(1-k)/.18):1;
    g.fillStyle=`rgba(0,0,0,${.6*fade})`;g.fillRect(0,0,W,H);
    const sk=ease(e/700);drawAura2(g,cx,cy,R0*1.5,e/1000,z.c,fade*.9);drawSigil(g,cx,cy,R0*(.6+.4*sk),e/1400,th,fade*.95);
    // columna de luz
    const ck=Math.max(0,Math.sin(Math.min(1,(e-500)/1200)*Math.PI));const gr=g.createLinearGradient(cx-R0*.4,0,cx+R0*.4,0);gr.addColorStop(0,`rgba(${gl},0)`);gr.addColorStop(.5,`rgba(${gl},${.55*ck*fade})`);gr.addColorStop(1,`rgba(${gl},0)`);g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(cx-R0*.4,0,R0*.8,H);
    for(const p of parts){const rr=R0*(.2+p.r*1.1),y=cy+Math.sin(p.a)*rr*.4-((e/1000)*p.v*120)%H*.5;g.fillStyle=`rgba(${gl},${.7*fade})`;g.beginPath();g.arc(cx+Math.cos(p.a+e/2000)*rr,y,p.s,0,7);g.fill()}
    g.globalCompositeOperation='source-over';
    // la carta sube y aparece
    const ak=ease((e-600)/900);if(ak>0&&img.complete){const h=R0*1.25*(.7+.3*ak),w=h*CARDPX[0]/CARDPX[1];g.save();g.globalAlpha=ak*fade;g.shadowColor=`rgb(${gl})`;g.shadowBlur=40+30*Math.sin(e/200);
      g.drawImage(img,cx-w/2,cy-h/2+(1-ak)*R0*.4,w,h);g.restore()}
    // destello al aparecer
    const fl=Math.max(0,1-Math.abs(e-650)/250);if(fl>0){g.fillStyle=`rgba(255,255,255,${.5*fl})`;g.fillRect(0,0,W,H)}
    g.font=`700 ${Math.round(R0*.13)}px Cinzel, Georgia, serif`;g.textAlign='center';g.fillStyle=`rgba(255,245,220,${ease((e-1100)/500)*fade})`;g.shadowColor=`rgb(${gl})`;g.shadowBlur=20;g.fillText(z.txt||`¡${N(z.t,z.c).toUpperCase()} RENACE!`,cx,cy+R0*.95);g.shadowBlur=0;
    if(e<D)requestAnimationFrame(step);else ov.remove()};requestAnimationFrame(step)}catch(e){console.error(e)}}
const DIETX={};
// dado del bando: obsidiana con runas rojas (Oscuridad) o mármol con oro (Luz)
function dieTex(n,col){
  const key=col+n;if(DIETX[key])return DIETX[key];const S2=256,cv=document.createElement('canvas');cv.width=cv.height=S2;const g=cv.getContext('2d');
  const em=document.createElement('canvas');em.width=em.height=S2;const ge=em.getContext('2d');ge.fillStyle='#000';ge.fillRect(0,0,S2,S2);
  const R2=rng(n*31+(col==='red'?7:3));
  if(col==='red'){const gr=g.createRadialGradient(S2*.4,S2*.35,10,S2/2,S2/2,S2*.75);gr.addColorStop(0,'#4a3c44');gr.addColorStop(1,'#140e16');g.fillStyle=gr;g.fillRect(0,0,S2,S2);
    g.strokeStyle='rgba(255,40,20,.25)';g.lineWidth=1.5;for(let i=0;i<7;i++){g.beginPath();let x=R2()*S2,y=R2()*S2;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(R2()-.5)*70;y+=(R2()-.5)*70;g.lineTo(x,y)}g.stroke()}
    g.strokeStyle='#5a1a14';g.lineWidth=10;g.strokeRect(5,5,S2-10,S2-10);g.strokeStyle='#c23a1a';g.lineWidth=2;g.strokeRect(14,14,S2-28,S2-28)}
  else{const gr=g.createRadialGradient(S2*.4,S2*.35,10,S2/2,S2/2,S2*.75);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#cfd6e6');g.fillStyle=gr;g.fillRect(0,0,S2,S2);
    g.strokeStyle='rgba(120,140,180,.35)';g.lineWidth=1.2;for(let i=0;i<6;i++){g.beginPath();let x=R2()*S2,y=R2()*S2;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(R2()-.5)*60;y+=(R2()-.5)*40;g.quadraticCurveTo(x+20,y-10,x,y)}g.stroke()}
    g.strokeStyle='#b8902e';g.lineWidth=10;g.strokeRect(5,5,S2-10,S2-10);g.strokeStyle='#fff3c0';g.lineWidth=2;g.strokeRect(14,14,S2-28,S2-28)}
  for(const[x,y]of PIPS[n]){const px=x*S2,py=y*S2,rr2=n===1?34:23;
    if(col==='red'){g.fillStyle='#140204';g.beginPath();g.arc(px,py,rr2,0,7);g.fill();const pg=g.createRadialGradient(px,py,0,px,py,rr2);pg.addColorStop(0,'#ffd0a0');pg.addColorStop(.5,'#ff3010');pg.addColorStop(1,'#600000');g.fillStyle=pg;g.beginPath();g.arc(px,py,rr2*.78,0,7);g.fill();
      const eg=ge.createRadialGradient(px,py,0,px,py,rr2*1.3);eg.addColorStop(0,'#ff8050');eg.addColorStop(.6,'#c01000');eg.addColorStop(1,'#000');ge.fillStyle=eg;ge.beginPath();ge.arc(px,py,rr2*1.3,0,7);ge.fill()}
    else{const pg=g.createRadialGradient(px-rr2*.3,py-rr2*.3,0,px,py,rr2);pg.addColorStop(0,'#fff6c8');pg.addColorStop(.5,'#e0b040');pg.addColorStop(1,'#7a5410');g.fillStyle=pg;g.beginPath();g.arc(px,py,rr2,0,7);g.fill();
      const eg=ge.createRadialGradient(px,py,0,px,py,rr2*1.2);eg.addColorStop(0,'#fff0a0');eg.addColorStop(.6,'#a07010');eg.addColorStop(1,'#000');ge.fillStyle=eg;ge.beginPath();ge.arc(px,py,rr2*1.2,0,7);ge.fill()}}
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;const te=new THREE.CanvasTexture(em);te.encoding=THREE.sRGBEncoding;tx._em=te;
  return DIETX[key]=tx;
}
const DIE_FACES=[3,4,2,5,1,6],DIE_N={1:[0,0,1],6:[0,0,-1],2:[0,1,0],5:[0,-1,0],3:[1,0,0],4:[-1,0,0]};
const ABN={mandato:'MANDATO',embestida:'EMBESTIDA',lluvia:'LLUVIA',furia:'FURIA',escudo:'ESCUDO',orden:'ORDEN REAL',carga:'CARGA',ejecucion:'CRÍTICO'};
const VSC=document.getElementsByClassName('vs');
// dibujos y marcos del combate: se crean una vez por carta y se reutilizan (no se suben otra vez a la tarjeta gráfica)
const VSTX={};
function vsArtTex(t,qa){const k='a'+t+'|'+qa+'|'+Object.keys(IMGART).length;if(VSTX[k])return VSTX[k];const ac=document.createElement('canvas');ac.width=Math.round(CARDPX[0]*.9);ac.height=Math.round(CARDPX[1]*.79);drawArt(ac.getContext('2d'),0,0,ac.width,ac.height,t,qa);const tx=new THREE.CanvasTexture(ac);tx.encoding=THREE.sRGBEncoding;tx.userData={keep:1};return VSTX[k]=tx}
function vsFrmTex(t,qa,qf,vk){const FF=t==='Bo'&&FRAME.boss?FRAME.boss:qf?advFrame(qa,qf):FRAME[vk],k='f'+(t==='Bo'?'boss':(qa+'|'+qf+'|'+vk));if(VSTX[k]&&VSTX[k].userData.src===FF)return VSTX[k];const fc=document.createElement('canvas');[fc.width,fc.height]=CARDPX;if(FF)fc.getContext('2d').drawImage(FF,0,0,fc.width,fc.height);const tx=new THREE.CanvasTexture(fc);tx.userData={keep:1,src:FF};return VSTX[k]=tx}
// ensayo invisible y en silencio de un combate al empezar la partida: así los efectos (cartas, dados, fuego, chispas, luces) ya están preparados y el primer combate no da tirones
function battleWarm(){if(!R3||R3.warmed||animating||!S||S.phase!=='play'||!S.board||ADV)return;const V=viewer(),a=S.board.find(q=>q.c!==V&&!T[q.t].fixed),d=S.board.find(q=>q.c===V&&!T[q.t].fixed);if(!a||!d)return;R3.warmed=1;
  const S0=S,m0=muted;muted=true;S={...S,last:{from:[a.r,a.x],to:[d.r,d.x],battle:{far:false,ac:a.c,at:a.t,dc:d.c,dt:d.t,arv:true,drv:true,ab:'furia',die:4,bonus:2,aHp0:HP(a),aHp1:HP(a)-1,dHp0:HP(d),dHp1:0,ev:[{to:'d',v:5,fx:'claw'},{to:'a',v:1,fx:'claw'}],res:'a'}}};
  try{startBattle(V);const ov=[...VSC].pop();if(ov)ov.style.visibility='hidden';const t0=performance.now();for(const e of[0,400,900,1500,2200,3000])try{R3.cine&&R3.cine(t0+e)}catch(_){}if(ov)ov.remove()}catch(e){console.warn('ensayo de combate',e)}
  // sube ya a la tarjeta gráfica el dibujo y el marco de todas las cartas del tablero
  try{const gl=R3.vsGL,seen=new Set();if(gl)for(const q of S0.board){const qa=q.t==='Bo'?'red':advSkin(q.t,q.c),qf=advFr(q.c),vk=ADV?q.c:qa,k=q.t+qa+qf;if(seen.has(k))continue;seen.add(k);gl.initTexture(vsArtTex(q.t,qa));gl.initTexture(vsFrmTex(q.t,qa,qf,vk))}}catch(e){}
  R3.cine=null;animating=false;S=S0;muted=m0;render()}
setInterval(()=>{try{if(typeof mode!=='undefined'&&mode&&!AISIM)battleWarm()}catch(e){}},1500);
function startBattle(V){
  const L=S.last,heal=L.heal,b=L.battle||heal;
  let DI=1,C,die=b.die||0,dieLbl='',verdict,vcol,sub,banner,ev=[];
  if(heal){
    C=[{t:heal.ht||'H',c:heal.hc,hid:heal.hc!==V&&!heal.hrv,hp0:null,hp1:null,dead:false},{t:heal.tt,c:heal.tc,hid:heal.tc!==V&&!heal.trv,hp0:heal.hp0,hp1:heal.hp1,dead:false}];
    dieLbl=`SANACIÓN +${heal.bonus}`;verdict='¡SANADA!';vcol='#6dff9a';sub=`Recupera ${heal.hp1-heal.hp0} de vida (${heal.hp1}/${T[heal.tt].hp})`;banner=`¡${CN[heal.hc]} usa su sanación!`;
    ev=[{to:1,txt:'+'+(heal.hp1-heal.hp0),fx:'heal'}];
  }else{
    C=[{t:b.at,c:b.ac,lk:b.aLk,hid:b.ac!==V&&!b.arv,hp0:b.aHp0,hp1:b.aHp1,qd:b.aQd||b.aKh||b.aGb||0,dead:b.aHp1<=0},{t:b.dt,c:b.dc,lk:b.dLk,hid:b.dc!==V&&!b.drv,hp0:b.dHp0,hp1:b.dHp1,qd:b.dQd||b.dKh||b.dGb||0,dead:b.dHp1<=0}];
    if(die)dieLbl=b.ab==='escudo'?`ESCUDO −${b.bonus}`:b.ab==='ejecucion'?(die>=5?'CRÍTICO: ¡MUERTE!':b.at==='Ro'?'CRÍTICO FALLIDO +1':'CRÍTICO FALLIDO'):`${ABN[b.ab]||'BONUS'} +${b.bonus}`;
    if(b.ab==='lluvia')dieLbl=`LLUVIA: −${b.bonus} A CADA UNO`;
    if(b.lbl)dieLbl=b.lbl;if(b.fury)dieLbl=(dieLbl?dieLbl+' · ':'')+'FURIA ×2';
    if(b.ab==='sigilo'&&b.aHp1>0)sub='Sigilo: se oculta y puede volver a moverse';
    const meP=b.ac===V?'a':b.dc===V?'d':null;
    if(b.res==='both'){verdict='CAEN LAS DOS';vcol='#f2c14e'}
    else if(b.res==='none'){verdict='¡RESISTE!';vcol='#f2c14e'}
    else{const w=b.res;verdict=meP?(w===meP?'¡GANAS!':'PIERDES'):`GANA ${CN[w==='a'?b.ac:b.dc].toUpperCase()}`;vcol=meP?(w===meP?'#5fd36a':'#ff5a4a'):'#f2c14e'}
    sub=b.res==='none'?'Las dos cartas siguen en pie, heridas':`${N(b.at,advSkin(b.at,b.ac))}  contra  ${N(b.dt,advSkin(b.dt,b.dc))}`;
    banner=ADV?`¡${advTeam(b.ac)} lanzó un ataque!`:`¡Equipo ${CN[b.ac]} lanzó un ataque!`;
    if(b.prop){banner='¡El cofre tenía dientes!';sub=`${N(b.dt,b.dc)} recibe un mordisco de 5`}
    if(b.vol){banner=ADV?`¡${advTeam(b.ac)} lanza una lluvia de flechas!`:`¡${CN[b.ac]} lanza una lluvia de flechas!`;verdict=b.vol.n?`${b.vol.n} ALCANZADA${b.vol.n>1?'S':''}`:'¡FALLA!';vcol='#f2c14e';sub=b.vol.n?`−${b.bonus} de vida a cada rival${b.vol.k?` · ${b.vol.k} cae${b.vol.k>1?'n':''}`:''}`:'No alcanzó a ningún rival'}
    ev=b.ev.map(e=>({...e,to:e.to==='a'?0:1}));
    // tus cartas siempre a la izquierda y las del rival a la derecha
    if(b.dc===V&&b.ac!==V){C.reverse();ev.forEach(e=>e.to=1-e.to);DI=0}
  }
  // capas: fondo 2D, WebGL (cartas, dado, fuego, partículas) y efectos 2D encima
  const ov=document.createElement('div');ov.className='vs';
  const cBg=document.createElement('canvas'),cFx=document.createElement('canvas');
  const dpr=Math.min(devicePixelRatio,2);
  if(!R3.vsGL){R3.vsGL=new THREE.WebGLRenderer({alpha:true,antialias:!!GFX.aa,premultipliedAlpha:false,powerPreference:GFX.gpu?'high-performance':'default'});}
  const gl=R3.vsGL;gl.setPixelRatio(Math.max(.4,Math.min(3,dpr*GFX.res)));gl.setClearColor(0,0);
  ov.append(cBg,gl.domElement,cFx);[cBg,gl.domElement,cFx].forEach(c=>c.style.cssText='position:absolute;inset:0;width:100%;height:100%');
  document.getElementById('app').appendChild(ov);
  const gb=cBg.getContext('2d'),gf=cFx.getContext('2d');let Wd=0,Ht=0;const dprB=Math.min(dpr,1)*.6;
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,-500,500);
  scene.add(new THREE.HemisphereLight(0xffffff,0x443344,.9));const dl=new THREE.DirectionalLight(0xfff0dd,.9);dl.position.set(-1,2,3);scene.add(dl);
  const fit=()=>{Wd=ov.clientWidth;Ht=ov.clientHeight;cBg.width=Math.round(Wd*dprB);cBg.height=Math.round(Ht*dprB);cFx.width=Wd*dpr;cFx.height=Ht*dpr;gl.setSize(Wd,Ht,false);
    cam.left=-Wd/2;cam.right=Wd/2;cam.top=Ht/2;cam.bottom=-Ht/2;cam.updateProjectionMatrix()};fit();
  const NZ=vsNoise();
  const w0=()=>Math.min(Wd*.26,Ht*.56*CARDPX[0]/CARDPX[1]);
  const glowTex=softDot();
  // Modo Aventura: la animación usa el arte real de la carta (Luz u Oscuridad) y el marco verde/rojo
  const advSk=advSkin;
  C.forEach((q,i)=>{const lk=q.lk||q.c,qa=q.t==='Bo'?'red':advSk(q.t,lk),qf=advFr(lk);q.vk=ADV?lk:qa;
    const face=document.createElement('canvas');[face.width,face.height]=CARDPX;face._fr=qf;drawFace(face,q.t,qa,EHQ(q,q.hp0==null?undefined:q.hp0),qf);q.qa=qa;q.qf=qf;q.gh=teamHex(lk);const rim=q.rim=cv=>{if(!q.gh)return;const gg=cv.getContext('2d'),ib=Math.round(cv.height*.022);gg.save();gg.globalCompositeOperation='destination-in';rr(gg,3,3,cv.width-6,cv.height-6-ib,26);gg.fillStyle='#fff';gg.fill();gg.restore();gg.save();gg.strokeStyle=q.gh;gg.lineWidth=5;gg.shadowColor=q.gh;gg.shadowBlur=6;rr(gg,3,3,cv.width-6,cv.height-6-ib,26);gg.stroke();gg.restore()};rim(face);
    const back=document.createElement('canvas');[back.width,back.height]=CARDPX;const bg=back.getContext('2d');bg.drawImage(backTex(q.vk).image,0,0);
    bg.font='700 150px Cinzel, Georgia, serif';bg.textAlign='center';bg.textBaseline='middle';bg.fillStyle='#fff';bg.shadowColor=TEAM[q.vk][2];bg.shadowBlur=40;
    rim(back);q.face=face;q.tFace=new THREE.CanvasTexture(face);q.tBack=new THREE.CanvasTexture(back);
    // en la curación, lo oculto sigue oculto; en combate se revela
    q.flip=!heal&&q.hid;q.showBack=heal&&q.hid;
    q.tArt=vsArtTex(q.t,qa);q.tFrm=vsFrmTex(q.t,qa,qf,q.vk);   // dibujo y marco: se guardan y se reutilizan entre combates
    q.mat=new THREE.ShaderMaterial({uniforms:{map:{value:q.hid?q.tBack:q.tFace},noiseT:{value:NZ.tx},burn:{value:0},time:{value:0},alpha:{value:1},artT:{value:q.tArt},frmT:{value:q.tFrm},zoom:{value:0},glw:{value:0},glA:{value:0}},vertexShader:VS_CARD_V,fragmentShader:VS_CARD_F,transparent:true,depthTest:false});
    q.mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),q.mat);q.mesh.renderOrder=2;scene.add(q.mesh);
    q.glow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowTex,color:new THREE.Color(glowHex(glowKey(q.c))||TEAM[q.vk][2]),transparent:true,blending:THREE.AdditiveBlending,depthTest:false,opacity:.9}));q.glow.renderOrder=1;scene.add(q.glow);
    if(q.gh){const bc=document.createElement('canvas');bc.width=300;bc.height=420;const bg2=bc.getContext('2d');bg2.strokeStyle=q.gh;bg2.shadowColor=q.gh;
      bg2.fillStyle=q.gh;for(const[bl,al]of[[20,.9],[10,.7]]){bg2.globalAlpha=al;bg2.shadowBlur=bl;rr(bg2,30,30,240,360,14);bg2.fill()}bg2.globalCompositeOperation='destination-out';bg2.globalAlpha=1;bg2.shadowBlur=0;rr(bg2,31,31,238,358,13);bg2.fill()
      q.bloom=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bc),transparent:true,blending:THREE.AdditiveBlending,depthTest:false,opacity:1}));q.bloom.renderOrder=3;scene.add(q.bloom)}
    q.fmat=new THREE.ShaderMaterial({uniforms:{noiseT:{value:NZ.tx},burn:{value:0},time:{value:0},ax:{value:1.25}},vertexShader:VS_CARD_V,fragmentShader:VS_FLAME_F,transparent:true,depthTest:false,blending:THREE.AdditiveBlending});
    q.flame=new THREE.Mesh(new THREE.PlaneGeometry(1,1),q.fmat);q.flame.renderOrder=4;scene.add(q.flame);
    q.hpShow=q.hp0;
  });
  // dado
  let dieM=null,dieFinal=null,dieAxis=null;
  const rc0=heal?heal.hc:b.ac,rc=ADV?rc0:(FV(rc0)==='blue'?'blue':'red'),TH=THM[ADV?rc0:FV(rc0)];
  if(die){dieM=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),DIE_FACES.map(n=>{const tx=dieTex(n,rc);return new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx._em,emissiveIntensity:rc==='red'?1.6:1.1,roughness:rc==='red'?.25:.35,metalness:rc==='red'?.4:.1})}));dieM.renderOrder=10;scene.add(dieM);
    const tq=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...DIE_N[die]),new THREE.Vector3(0,1,0));
    // el número que sale queda ARRIBA; el dado se inclina hacia la cámara para verlo
    dieFinal=new THREE.Quaternion().setFromEuler(new THREE.Euler(.62,-.55,0)).multiply(tq);
    dieAxis=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize()}
  const smoke=vsPool(500,THREE.NormalBlending,scene,dpr,3),embers=vsPool(1400,THREE.AdditiveBlending,scene,dpr,5),sparks=vsPool(600,THREE.AdditiveBlending,scene,dpr,6);
  const amb=vsPool(160,THREE.AdditiveBlending,scene,dpr,0);
  const lerp=(a,b,k)=>a+(b-a)*Math.max(0,Math.min(1,k)),cl=k=>Math.max(0,Math.min(1,k)),easeO=k=>1-Math.pow(1-cl(k),3);
  // línea de tiempo
  const FLIP0=700,anyFlip=C.some(q=>q.flip);
  const D0=anyFlip?1350:800,D1=D0+900;            // caída del dado
  const H0=die?D1+800:(anyFlip?1450:950);           // primer golpe
  ev.forEach((e,i)=>e.t=H0+i*620);
  const lastHit=ev.length?ev[ev.length-1].t:H0;
  const R0=lastHit+650,anyDead=C.some(q=>q.dead);
  const BURN0=R0+300,BURN1=BURN0+2600,END=(anyDead?BURN1:R0+1500)+600;
  const cues=[];if(anyFlip)cues.push([FLIP0,()=>sfx.reveal()]);
  if(die){[D0+500,D0+680,D0+800].forEach(t=>cues.push([t,()=>sfx.diceBounce()]));cues.push([D1+80,()=>rc==='red'?sfx.diceRed():sfx.diceBlue()])}
  ev.forEach(e=>{cues.push([e.t-(e.fx==='arrow'||e.fx==='fireball'?380:150),()=>{if(e.fx==='arrow')sfx.arrow();if(e.fx==='fireball')sfx.whoosh()}],[e.t+60,()=>e.fx==='boom'?sfx.boom():e.fx==='heal'?sfx.heal():e.fx==='disarm'?sfx.disarm():(e.v>7||e.to===DI&&b&&b.bonus>=3&&['furia','orden','carga','lluvia','mandato','embestida','desafio','fuego'].includes(b.ab)?sfx.strong():sfx.clash())],[e.t+90,()=>{if(e.fx==='heal')return;C[1-e.to].c==='red'?sfx.hitRed():sfx.hitBlue()}])});
  if(anyDead)cues.push([BURN0+100,()=>sfx.destroyed()]);
  if(C.some(q=>q.flip&&q.t==='B'))cues.push([FLIP0+350,()=>sfx.bombReveal()]);
  cues.sort((a,b)=>a[0]-b[0]);
  const NEUTRAL={grad:['#f6efe0','#cdb37a'],stroke:'#000',glow:'#c9a24a',trim:'#a99060',ink:'#d8cfbd',plate:['#141009','#080604'],rune:'rgba(200,170,110,'};
  const vTH=()=>heal?{grad:['#f2fff6','#9fdcb4'],stroke:'#000',glow:'#4fd98a',trim:'#7fb895',ink:'#d6ecdd'}:b.res==='a'?THM[ADV?b.ac:advSkin(b.at,b.ac)]:b.res==='d'?THM[ADV?b.dc:advSkin(b.dt,b.dc)]:NEUTRAL;
  const BGR=rng(7),BGP=Array.from({length:110},()=>({x:BGR(),y:BGR(),s:.4+BGR()*1.6,v:.3+BGR()*.7,ph:BGR()*6.3,d:BGR()})),BGS=Array.from({length:7},()=>({x:BGR(),y:BGR(),r:.25+BGR()*.3,v:.004+BGR()*.008,ph:BGR()*6.3}));
  // fondo animado: penumbra y brasas (Oscuridad) o luz celestial y motas doradas (Luz)
  const drawBG=(g,ts,a)=>{g.save();
    if(rc==='red'){
      let gr=g.createLinearGradient(0,Ht,0,0);gr.addColorStop(0,'rgba(70,6,8,.55)');gr.addColorStop(.45,'rgba(22,3,6,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=gr;g.fillRect(0,0,Wd,Ht);
      for(const b2 of BGS){const x=((b2.x+ts*b2.v)%1.4-.2)*Wd,y=(b2.y*.7+.3)*Ht+Math.sin(ts*.3+b2.ph)*Ht*.03,r=b2.r*Wd;
        const sg=g.createRadialGradient(x,y,0,x,y,r);sg.addColorStop(0,'rgba(0,0,0,.35)');sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.fillRect(x-r,y-r,r*2,r*2)}
      g.globalCompositeOperation='lighter';
      for(const q of BGP){const y=((q.y-ts*q.v*.05)%1+1)%1,x=q.x+Math.sin(ts*.5+q.ph)*.012,tw=.5+.5*Math.sin(ts*2+q.ph),al=a*(.3+.6*tw)*Math.min(1,y*3)*(1-y*.4);
        const px=x*Wd,py=y*Ht,rr=q.s*(q.d<.15?2.2:1);g.fillStyle=`rgba(255,${90+q.d*80|0},40,${al})`;g.beginPath();g.arc(px,py,rr,0,7);g.fill();
        if(q.d<.15){g.fillStyle=`rgba(255,80,30,${al*.22})`;g.beginPath();g.arc(px,py,rr*4,0,7);g.fill()}}
    }else{
      let gr=g.createLinearGradient(0,0,0,Ht);gr.addColorStop(0,'rgba(120,150,210,.22)');gr.addColorStop(.5,'rgba(40,60,110,.12)');gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=gr;g.fillRect(0,0,Wd,Ht);
      g.globalCompositeOperation='lighter';

      for(const b2 of BGS){const x=((b2.x+ts*b2.v*.6)%1.4-.2)*Wd,y=b2.y*.6*Ht,r=b2.r*Wd*.9;const sg=g.createRadialGradient(x,y,0,x,y,r);sg.addColorStop(0,`rgba(170,195,255,${.035*a})`);sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.fillRect(x-r,y-r,r*2,r*2)}
      for(const q of BGP){const y=((q.y+ts*q.v*.025)%1),x=q.x+Math.sin(ts*.4+q.ph)*.015,tw=.5+.5*Math.sin(ts*1.5+q.ph),al=a*(.12+.4*tw)*(1-y*.6);
        const px=x*Wd,py=y*Ht,rr=q.s*.9;g.fillStyle=q.d<.5?`rgba(255,236,190,${al})`:`rgba(200,220,255,${al})`;g.beginPath();g.arc(px,py,rr,0,7);g.fill();
        if(q.d<.12){g.fillStyle=`rgba(255,236,190,${al*.12})`;g.beginPath();g.arc(px,py,rr*5,0,7);g.fill()}}
    }
    g.restore()};
  let T0=null,last=null,jump=false,flash=0,flashCol='255,230,200';
  const burst=(x,y,n,col)=>{for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=200+Math.random()*700;
    sparks.add({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp+150,g:-900,drag:1.5,l:1,L:.35+Math.random()*.5,col:col||(l=>[1,.6+l*.4,.25*l,l]),size:l=>2+l*4})}};
  const ambColor=C.map(q=>new THREE.Color(glowHex(glowKey(q.c))||TEAM[q.vk][2]));
  /* v645: cada facción golpea a su manera (FK = facción de cada carta del combate) */
  const FK=C.map(q=>{const tt=T[q.t]||{};if(ADV||q.t==='Bo')return q.vk==='blue'?'blue':'red';for(const k of['pac','drg','alb','tox','fur','crm','bos','ena'])if(tt[k])return k;if(tt.cas)return'alb';
    let f=null;try{f=FV(q.c)}catch(_){}return f&&CLAWP[f]&&!['red','blue'].includes(f)&&['B','D','F'].includes(q.t)?f:(q.qa==='blue'?'blue':'red')});
  const RN=Math.random,ang=()=>RN()*Math.PI*2;
  const fxHit=(fk,x,y,big)=>{const n=big?1.5:1,w=w0(),h=w*CARDPX[1]/CARDPX[0],u=Math.max(1,w/130);
    /* el tamaño de las partículas va con el de la carta (en pantallas grandes, más grandes) */
    const A=(pl,o)=>{const sz=o.size;o.size=l=>sz(l)*u;o.vx*=u;o.vy*=u;if(o.g)o.g*=u;pl.add(o)};
    if(fk==='pac'){/* salpicadura de sangre: gotas oscuras que caen y brillo rojo */
      for(let i=0;i<80*n;i++){const a=ang(),sp=150+RN()*650,s=10+RN()*14;A(smoke,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp+220,g:-1300,drag:.7,l:1,L:.6+RN()*.7,col:l=>[.55+.3*l,0,.03,Math.min(1,l*2.5)],size:l=>s*(.6+l*.6)})}
      burst(x,y,45*n,l=>[1,.08+.2*l,.12*l,l]);flashCol='255,30,50';return}
    if(fk==='drg'){/* llamarada: fuego que sube y humo negro */
      for(let i=0;i<110*n;i++)A(embers,{x:x+(RN()-.5)*w*.5,y:y+(RN()-.5)*h*.35,vx:(RN()-.5)*260,vy:80+RN()*320,g:220,drag:.9,wob:60,l:1,L:.45+RN()*.8,col:l=>[1,.25+.65*l*l,.05+.25*l*l*l,Math.min(1,l*2)],size:l=>6+(1-l)*26});
      for(let i=0;i<14;i++)A(smoke,{x:x+(RN()-.5)*w*.4,y,vx:(RN()-.5)*40,vy:60+RN()*80,g:20,wob:40,l:1,L:1.2+RN(),col:l=>[.08,.05,.05,Math.sin(l*Math.PI)*.5],size:l=>30+(1-l)*70});
      burst(x,y,60*n,l=>[1,.5+.4*l,.1,l]);flashCol='255,140,40';return}
    if(fk==='tox'){/* nube tóxica verde y gotas de veneno */
      for(let i=0;i<30*n;i++)A(smoke,{x:x+(RN()-.5)*w*.6,y:y+(RN()-.5)*h*.4,vx:(RN()-.5)*90,vy:30+RN()*70,g:8,wob:50,l:1,L:1.2+RN()*1.1,col:l=>[.3,.85,.15,Math.sin(l*Math.PI)*.7],size:l=>30+(1-l)*95});
      for(let i=0;i<60*n;i++){const a=ang(),sp=120+RN()*500;A(sparks,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp+180,g:-1000,drag:1,l:1,L:.5+RN()*.6,col:l=>[.45*l,1,.2+.3*l,l],size:l=>2+l*5})}
      flashCol='140,255,90';return}
    if(fk==='crm'){/* tajo carmesí: chispas rápidas y jirones de sombra */
      for(let i=0;i<90*n;i++){const a=-.5+(RN()-.5)*.9+(RN()<.5?Math.PI:0),sp=500+RN()*900;A(sparks,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:-200,drag:2.2,l:1,L:.25+RN()*.4,col:l=>[1,.15+.7*l*l,.3+.5*l*l,l],size:l=>1.5+l*4})}
      for(let i=0;i<18*n;i++)A(smoke,{x:x+(RN()-.5)*w*.6,y:y+(RN()-.5)*h*.4,vx:(RN()-.5)*120,vy:(RN()-.5)*60,g:0,wob:60,l:1,L:.9+RN()*.8,col:l=>[.06,0,.03,Math.sin(l*Math.PI)*.6],size:l=>20+(1-l)*60});
      flashCol='255,40,80';return}
    if(fk==='alb'||fk==='blue'){/* luz: chispas doradas que flotan y halos blancos */
      for(let i=0;i<100*n;i++){const a=ang(),sp=150+RN()*550;A(sparks,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:fk==='alb'?150:-300,drag:1.8,l:1,L:.5+RN()*.7,col:l=>[1,.85+.15*l,.45+.5*l*l,l],size:l=>2+l*4})}
      for(let i=0;i<10;i++)A(embers,{x:x+(RN()-.5)*w*.4,y:y+(RN()-.5)*h*.3,vx:(RN()-.5)*40,vy:20+RN()*40,g:0,l:1,L:.6+RN()*.5,col:l=>[1,.95,.75,l*.35],size:l=>40+(1-l)*60});
      flashCol='255,238,180';return}
    if(fk==='fur'){/* golpe brutal: trozos de piedra y polvo */
      for(let i=0;i<55*n;i++){const a=ang(),sp=200+RN()*700,s=12+RN()*12,c=.4+RN()*.2;A(smoke,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp+250,g:-1500,drag:.6,l:1,L:.7+RN()*.6,col:l=>[c+.08,c,c-.05,1],size:()=>s})}
      for(let i=0;i<14;i++)A(smoke,{x:x+(RN()-.5)*w*.6,y:y-h*.2,vx:(RN()-.5)*160,vy:30+RN()*60,g:10,wob:30,l:1,L:1+RN(),col:l=>[.4,.33,.26,Math.sin(l*Math.PI)*.45],size:l=>30+(1-l)*80});
      burst(x,y,90*n,l=>[1,.45+.4*l,.1,l]);flashCol='255,150,80';return}
    if(fk==='bos'){/* hojas que salen volando y polvo de savia */
      for(let i=0;i<50*n;i++){const a=ang(),sp=120+RN()*450,s=13+RN()*10,gg=.6+RN()*.35,rr=.2+RN()*.3;A(smoke,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp+120,g:-260,drag:1.4,wob:140,l:1,L:1.1+RN()*1.1,col:l=>[rr,gg,.1,Math.min(1,l*2.5)],size:()=>s})}
      burst(x,y,40*n,l=>[.7+.3*l,1,.4*l,l]);flashCol='190,255,140';return}
    if(fk==='ena'){/* pólvora y metal: chispas de forja, esquirlas y humo gris */
      for(let i=0;i<110*n;i++){const a=ang(),sp=250+RN()*800;A(sparks,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp+200,g:-1100,drag:1.2,l:1,L:.4+RN()*.6,col:l=>[1,.6+.4*l,.2+.5*l*l,l],size:l=>2+l*4})}
      for(let i=0;i<20*n;i++){const a=ang(),sp=150+RN()*500,s=8+RN()*8,c=.55+RN()*.25;A(smoke,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp+200,g:-1300,drag:.6,l:1,L:.6+RN()*.5,col:l=>[c,c,c+.05,1],size:()=>s})}
      for(let i=0;i<16;i++)A(smoke,{x:x+(RN()-.5)*w*.5,y:y+(RN()-.5)*h*.3,vx:(RN()-.5)*90,vy:40+RN()*70,g:10,wob:40,l:1,L:1.1+RN(),col:l=>[.3,.3,.32,Math.sin(l*Math.PI)*.55],size:l=>26+(1-l)*80});
      flashCol='255,190,110';return}
    /* Oscuridad: chispas de brasa y humo morado */
    burst(x,y,90*n,null);for(let i=0;i<14;i++)A(smoke,{x:x+(RN()-.5)*w*.5,y:y+(RN()-.5)*h*.3,vx:(RN()-.5)*80,vy:40+RN()*60,g:10,wob:40,l:1,L:1+RN()*.8,col:l=>[.2,.03,.18,Math.sin(l*Math.PI)*.5],size:l=>24+(1-l)*70});flashCol='255,170,120'};
  R3.cine=t=>{
    if(T0===null)T0=t;if(jump){T0=Math.min(T0,t-(END-500));jump=false}
    const e=t-T0,dt=last===null?.016:Math.min(.05,(t-last)/1000);last=t;const ts=e/1000;
    while(cues.length&&e>=cues[0][0])cues.shift()[1]();
    if(cFx.width!==Math.round(ov.clientWidth*dpr))fit();
    ov.style.opacity=cl(e<450?e/450:e>END-500?(END-e)/500:1);
    gb.setTransform(dprB,0,0,dprB,0,0);gb.fillStyle='#040306';gb.fillRect(0,0,Wd,Ht);   // fondo borroso: a menos resolución (es lo que más pesaba)
    drawBG(gb,ts,cl(e/700));
    for(const k of[0,1]){const x=k?Wd*.78:Wd*.22,gr=gb.createRadialGradient(x,Ht*.48,10,x,Ht*.48,Wd*.42);gr.addColorStop(0,TEAM[C[k].vk][2]+'28');gr.addColorStop(.5,TEAM[C[k].vk][1]+'18');gr.addColorStop(1,'#0000');gb.fillStyle=gr;gb.fillRect(0,0,Wd,Ht)}
    {const w=w0(),h=w*CARDPX[1]/CARDPX[0];for(const k of[0,1]){const xk=k?Wd*.71:Wd*.29,ya=Ht*.5;drawAura2(gb,xk,ya,h*.95,ts,C[k].vk,.05*cl((e-300)/600));drawSigil(gb,xk,ya,h*.6,ts*.08*(k?-1:1),THM[C[k].vk],.012*cl((e-200)/700))}
      const vg=gb.createRadialGradient(Wd/2,Ht/2,Ht*.3,Wd/2,Ht/2,Wd*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.75)');gb.fillStyle=vg;gb.fillRect(0,0,Wd,Ht)}
    if(Math.random()<.9){const k=Math.random()<.5?0:1,c=ambColor[k];amb.add({x:(k?.05+Math.random()*.45:-.5+Math.random()*.45)*Wd,y:-Ht/2-10,vx:(Math.random()-.5)*20,vy:30+Math.random()*60,wob:30,l:1,L:5+Math.random()*4,
      col:l=>[c.r,c.g,c.b,Math.min(1,l*3)*.7],size:l=>2+2*l})}
    const w=w0(),h=w*CARDPX[1]/CARDPX[0],cy=-Ht*.02;
    const X=[lerp(-Wd/2-w,-Wd*.21,easeO((e-150)/550)),lerp(Wd/2+w,Wd*.21,easeO((e-250)/550))];
    // embestidas: carga quien golpea
    let shake=0;
    for(const v of ev){const who=1-v.to;if(v.fx==='claw'&&!(b&&b.far)&&e>v.t-200&&e<v.t+200)X[who]+=(who?-1:1)*Math.sin((e-v.t+200)/400*Math.PI)*Wd*.15;
      if(e>v.t+60&&e<v.t+400)shake=Math.max(shake,(1-(e-v.t-60)/340)*(v.fx==='boom'?26:v.fx==='heal'?0:16)*(FK[1-v.to]==='fur'&&v.fx!=='heal'?1.7:1));
      if(!v.done&&e>=v.t+60){v.done=true;const q=C[v.to];
        if(v.fx==='heal'){for(let i=0;i<120;i++)embers.add({x:X[v.to]+(Math.random()-.5)*w,y:cy+(Math.random()-.5)*h,vx:(Math.random()-.5)*30,vy:40+Math.random()*120,wob:40,l:1,L:.8+Math.random()*1.2,col:l=>[.4,1,.55,l],size:l=>2+l*5});flash=.6;flashCol='160,255,190'}
        else if(v.fx==='disarm'){burst(X[v.to],cy,80,l=>[.5,.8,1,l]);flash=.6;flashCol='190,220,255'}
        else if(v.fx==='arrow'){burst(X[v.to],cy+h*.05,40,l=>[.8,.9,1,l]);fxHit(FK[1-v.to],X[v.to],cy+h*.05,false);flash=.5}
        else if(v.fx==='fireball'){const bl=v.fc==='blue';burst(X[v.to],cy+h*.05,180,bl?(l=>[.3+l*.5,.6+l*.4,1,l]):(l=>[1,.25+l*.35,.05,l]));fxHit(FK[1-v.to],X[v.to],cy+h*.05,false);flash=.8;flashCol=bl?'120,190,255':'255,110,40'}
        else if(v.fx==='boom'){burst(X[v.to],cy+h*.05,220,l=>[1,.4+l*.4,.1,l]);flash=1;flashCol='255,170,90'}
        else{fxHit(FK[1-v.to],X[v.to],cy+h*.05,v.v>7);flash=1;if(v.fx==='claw')scarCard(q.face,v.to*7+3)}
        if(q.hp1!=null){drawFace(q.face,q.t,q.qa||q.c,EHQ(q,q.hp1),q.qf);if(q.rim)q.rim(q.face);if(v.fx==='claw')scarCard(q.face,v.to*7+3);q.tFace.needsUpdate=true}}}
    ov.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;
    C.forEach((q,i)=>{
      const fk=q.flip?cl((e-FLIP0)/600):1,sc=q.flip?Math.abs(Math.cos(fk*Math.PI)):1;
      q.mat.uniforms.map.value=q.showBack||(q.flip&&fk<.5)?q.tBack:q.tFace;
      const bk=q.dead?cl((e-BURN0)/(BURN1-BURN0)):0;
      q.mat.uniforms.burn.value=bk;q.mat.uniforms.time.value=ts;
      // golpe de esta carta: zoom rápido al dibujo y destello de abajo arriba
      let zk=0,gw=0,ga=0;if(!q.showBack&&!(q.flip&&fk<.5))for(const v of ev){if(v.fx==='heal'?i!==0:(v.to===1?0:1)!==i)continue;const dt=e-v.t;
        if(dt>-420&&dt<0){const k=(dt+420)/420;zk=Math.max(zk,1-Math.pow(1-k,3))}else if(dt>=0&&dt<750){zk=Math.max(zk,1-ease(dt/750))}
        if(dt>-420&&dt<300){const k=(dt+420)/720;gw=-.15+k*1.35;ga=Math.max(ga,Math.sin(k*Math.PI))}}
      q.mat.uniforms.zoom.value=zk;q.mat.uniforms.glw.value=gw;q.mat.uniforms.glA.value=ga;q.fmat.uniforms.burn.value=bk;q.fmat.uniforms.time.value=ts;
      q.mesh.position.set(X[i],cy,0);q.mesh.scale.set(w*Math.max(.02,sc),h,1);
      q.glow.position.set(X[i],cy,0);q.glow.scale.set(w*1.9*Math.max(.05,sc),h*1.6,1);q.glow.material.opacity=.85*(1-cl(bk*4))*(.9+.1*Math.sin(ts*3+i));if(q.bloom){q.bloom.position.set(X[i],cy+h*.011,0);q.bloom.scale.set(w/.8*Math.max(.02,sc),h*.978/.857,1);q.bloom.material.opacity=(1-cl(bk*3))*(.9+.1*Math.sin(ts*2.4+i))*(q.mat.uniforms.alpha?q.mat.uniforms.alpha.value:1)}
      if(heal&&i===1&&e>ev[0].t)q.glow.material.color.setRGB(.4,1,.55);
      q.flame.position.set(X[i],cy+h*.3,0);q.flame.scale.set(w*1.25,h*1.6,1);
      if(bk>0&&bk<.98){const th=bk*1.3-.12;let made=0;
        for(let k=0;k<160&&made<26;k++){const u=Math.random(),v=Math.random(),val=v*.62+NZ.at(u,v)*.48;if(Math.abs(val-th)>.02)continue;made++;
          const px=X[i]+(u-.5)*w,py=cy+(v-.5)*h;
          embers.add({x:px,y:py,vx:(Math.random()-.5)*60,vy:60+Math.random()*160,g:120,drag:.6,wob:90,l:1,L:.6+Math.random()*1.4,col:l=>[1,.25+.65*l*l,.05+.3*l*l*l,Math.min(1,l*2)],size:l=>1.5+l*3.5});
          if(Math.random()<.25)embers.add({x:px,y:py,vx:(Math.random()-.5)*30,vy:90+Math.random()*80,g:40,wob:40,l:1,L:.5+Math.random()*.6,col:l=>[1,.45*l,.08*l,l*.35],size:l=>18+(1-l)*26});
          if(Math.random()<.35)smoke.add({x:px,y:py+10,vx:(Math.random()-.5)*30,vy:50+Math.random()*60,g:15,wob:50,l:1,L:1.6+Math.random()*1.6,col:l=>[.09,.08,.09,Math.sin(l*Math.PI)*.45],size:l=>20+(1-l)*70})}}
    });
    // dado: cae, rebota, gira y se queda mostrando el número
    const ds=Math.min(w*.42,110),dRest=cy+h*.18;
    if(dieM){const k=cl((e-D0)/(D1-D0));dieM.visible=e>=D0;dieM.scale.setScalar(ds);
      let y;if(k<.5)y=lerp(Ht/2+ds,dRest,Math.pow(k/.5,2));else{const bb=(k-.5)/.5;y=dRest+Math.abs(Math.sin(bb*Math.PI*2.5))*Math.pow(1-bb,2)*ds*1.4}
      dieM.position.set(0,y,50);
      const ang=(1-easeO(k))*Math.PI*7;dieM.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(dieAxis,ang).multiply(dieFinal));
      if(e>H0+200)dieM.scale.setScalar(ds*Math.max(.01,1-(e-H0-200)/300))}
    amb.step(dt);smoke.step(dt);embers.step(dt);sparks.step(dt);
    gl.render(scene,cam);
    // efectos 2D
    gf.setTransform(dpr,0,0,dpr,0,0);gf.clearRect(0,0,Wd,Ht);
    const toS=(x,y)=>[Wd/2+x,Ht/2-y];
    if(dieM&&e>D1-60&&e<H0+400){const k=easeO((e-D1+60)/300),fade=cl((H0+400-e)/300);const[dx,dy]=toS(0,dRest);
      gf.save();gf.globalAlpha=fade;gf.textAlign='center';gf.textBaseline='middle';
      gb.save();gb.globalAlpha=fade;drawSigil(gb,dx,dy+ds*.1,ds*1.1,ts*.2,TH,.16*k);gb.restore();
      gf.translate(dx,dy-ds*1.25);gf.globalAlpha=fade*k;fancyText(gf,String(die),0,0,ds*.8,TH,{w:700});
      // etiqueta en placa del bando
      const ly=ds*2.3;const lw=Math.min(ds*2.6,180);const lg=gf.createLinearGradient(-lw,0,lw,0);lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(.5,TH.trim);lg.addColorStop(1,'rgba(0,0,0,0)');
      gf.fillStyle=lg;gf.fillRect(-lw,ly-ds*.22,lw*2,1);gf.fillRect(-lw,ly+ds*.22,lw*2,1);
      fancyText(gf,dieLbl,0,ly,Math.max(12,ds*.17),heal?vTH():TH,{w:600,ls:.22,glow:.5});gf.restore()}
    for(const v of ev){if(e<v.t-220||e>v.t+1100)continue;const[cx2,cy2]=toS(X[v.to],cy);
      // bola de fuego (mago y dragón): azul en la Luz y el dragón, rojo-naranja oscuro en la Oscuridad
      if(v.fx==='fireball'&&e<v.t+80){const[sx,sy]=toS(X[1-v.to],cy),k=cl((e-v.t+380)/440);if(k>0){const ax=sx+(cx2-sx)*k,ay=sy+(cy2-sy)*k-Math.sin(k*Math.PI)*h*.12,R0=h*(.07+.03*Math.sin(e/40)),bl=v.fc==='blue',c0=bl?'230,245,255':'255,220,160',c1=bl?'80,160,255':'230,70,10',c2=bl?'20,60,200':'90,10,0';
        gf.save();gf.globalCompositeOperation='lighter';for(let t2=0;t2<8;t2++){const kk=Math.max(0,k-t2*.035),tx=sx+(cx2-sx)*kk,ty=sy+(cy2-sy)*kk-Math.sin(kk*Math.PI)*h*.12,rr=R0*(1-t2*.1);const g2=gf.createRadialGradient(tx,ty,0,tx,ty,rr*1.6);g2.addColorStop(0,`rgba(${c1},${.35*(1-t2/8)})`);g2.addColorStop(1,`rgba(${c2},0)`);gf.fillStyle=g2;gf.beginPath();gf.arc(tx,ty,rr*1.6,0,7);gf.fill()}
        const g1=gf.createRadialGradient(ax,ay,0,ax,ay,R0*2.2);g1.addColorStop(0,`rgba(${c0},1)`);g1.addColorStop(.35,`rgba(${c1},.9)`);g1.addColorStop(1,`rgba(${c2},0)`);gf.fillStyle=g1;gf.shadowColor=`rgb(${c1})`;gf.shadowBlur=40;gf.beginPath();gf.arc(ax,ay,R0*2.2,0,7);gf.fill();gf.restore()}}
      if(v.fx==='arrow'&&e<v.t+80){const[sx,sy]=toS(X[1-v.to],cy),k=cl((e-v.t+380)/440);const ax=sx+(cx2-sx)*k,ay=sy+(cy2-sy)*k-Math.sin(k*Math.PI)*h*.25,dir=Math.sign(cx2-sx);
        if(k>0){gf.save();gf.translate(ax,ay);gf.rotate(Math.atan2(-Math.cos(k*Math.PI)*h*.25*Math.PI,(cx2-sx)));gf.globalCompositeOperation='lighter';
          const gr=gf.createLinearGradient(-w*.7*dir,0,0,0);gr.addColorStop(0,'rgba(150,190,255,0)');gr.addColorStop(1,'rgba(220,235,255,.9)');gf.strokeStyle=gr;gf.lineWidth=6;gf.shadowColor='#9cc4ff';gf.shadowBlur=20;
          gf.beginPath();gf.moveTo(-w*.7*dir,0);gf.lineTo(0,0);gf.stroke();gf.fillStyle='#fff';gf.beginPath();gf.moveTo(14*dir,0);gf.lineTo(-6*dir,-7);gf.lineTo(-6*dir,7);gf.fill();gf.restore()}}
      if(v.fx==='claw'){const fk=FK[1-v.to],P=CLAWP[fk]||CLAWP.red,nC=fk==='crm'?2:fk==='fur'?3:4;for(let c=0;c<nC;c++){const st=v.t-120+c*(fk==='crm'?90:45),pk=cl((e-st)/(fk==='crm'?90:130)),fd=cl(1-(e-st-200)/500);
        let x0=cx2-w*.62+c*w*.05,y0=cy2-h*.36+c*h*.13,x1=cx2+w*.6+c*w*.03,y1=cy2+h*.02+c*h*.13,wd=w*.055*(1-c*.1),bd=h*.08;
        if(fk==='crm'){x0=cx2-w*.85;y0=cy2-h*.42+c*h*.3;x1=cx2+w*.85;y1=cy2+h*.12+c*h*.18;wd=w*.042;bd=h*.03}
        if(fk==='fur'){wd=w*.08*(1-c*.08);y0+=c*h*.04;y1+=c*h*.04}
        if(v.to===0)drawClaw(gf,2*cx2-x0,y0,2*cx2-x1,y1,wd,bd,pk,fd,P);else drawClaw(gf,x0,y0,x1,y1,wd,-bd,pk,fd,P)}}
      // onda de choque del golpe
      const sk=(e-v.t-60)/450;if(sk>0&&sk<1&&v.fx!=='heal'){const thS=THM[C[1-v.to].vk];gf.save();gf.globalCompositeOperation='lighter';gf.globalAlpha=(1-sk)*.9;gf.strokeStyle=thS.glow;gf.shadowColor=thS.glow;gf.shadowBlur=30;
        gf.globalAlpha=(1-sk)*.35;gf.shadowBlur=14;gf.lineWidth=(1-sk)*2+.5;gf.beginPath();gf.ellipse(cx2,cy2,w*(.3+sk*.7),h*(.2+sk*.45),0,0,7);gf.stroke();gf.restore()}
      const dk=(e-v.t)/1000;if(dk>0&&dk<1.2){const txt=v.txt||('−'+v.v);const thD=v.fx==='heal'?{grad:['#f2fff6','#9fdcb4'],stroke:'#000',glow:'#4fd98a',trim:'#7fb895',ink:'#d6ecdd'}:THM[C[1-v.to].vk];
        const pop=1+.12*Math.max(0,1-dk/.18);gf.save();gf.translate(cx2,cy2-h*.62-dk*h*.06);gf.scale(pop,pop);
        gf.globalAlpha=cl(dk/.06)*cl((1.2-dk)*2.5);fancyText(gf,txt,0,0,w*(txt.length>4?.11:.17),thD,{w:600,ls:.04});
        gf.restore()}}
    // barras de vida bajo cada carta
    C.forEach((q,i)=>{if(q.hp0==null||q.hid&&q.showBack)return;const hit=ev.find(v=>v.to===i);const k=hit?cl((e-hit.t-60)/350):0;
      const hp=Math.round(lerp(q.hp0,q.hp1,k)),mx=T[q.t].hp||1;if(T[q.t].fixed&&q.t==='B')return;
      const[bx,by]=toS(X[i]-w/2,cy-h/2-14),bw=w,bh=4;const burnF=q.dead?1-cl((e-BURN0)/400):1;if(burnF<=0)return;const th=THM[q.vk];
      const kg=hit?cl((e-hit.t-450)/550):0,cur=bw*(q.hp0/mx*(1-k)+q.hp1/mx*k),ghost=bw*(q.hp0/mx*(1-kg)+q.hp1/mx*kg);
      gf.save();gf.globalAlpha=burnF;gf.fillStyle='rgba(255,255,255,.08)';gf.fillRect(bx,by,bw,bh);
      if(ghost>cur){gf.fillStyle='rgba(255,255,255,.55)';gf.fillRect(bx+cur,by,ghost-cur,bh)}
      const fg=gf.createLinearGradient(bx,0,bx+bw,0);fg.addColorStop(0,th.bar[1]);fg.addColorStop(1,th.bar[0]);gf.fillStyle=fg;gf.shadowColor=th.glow;gf.shadowBlur=8;gf.fillRect(bx,by,Math.max(0,cur),bh);gf.shadowBlur=0;
      gf.font='500 12px Inter, Arial, sans-serif';try{gf.letterSpacing='1.5px'}catch(_){}gf.textBaseline='top';gf.textAlign='left';gf.fillStyle='rgba(235,228,214,.9)';gf.fillText(String(hp),bx,by+10);
      gf.textAlign='right';gf.fillStyle='rgba(235,228,214,.45)';gf.fillText('/ '+mx,bx+bw,by+10);gf.restore()});
    if(flash>0){gf.fillStyle=`rgba(${flashCol},${flash*.12})`;gf.fillRect(0,0,Wd,Ht);flash=Math.max(0,flash-dt*6)}
    // cartela y veredicto
    const bw=Math.min(Wd*.6,560),bh=48,bx=Wd/2-bw/2,by=Ht-bh-22;
    {const bk2=easeO((e-200)/700);gf.save();gf.globalAlpha=bk2*.95;const ly2=by+bh/2,lw2=bw*.55*bk2;
      const lg=gf.createLinearGradient(Wd/2-lw2,0,Wd/2+lw2,0);lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(.5,TH.trim);lg.addColorStop(1,'rgba(0,0,0,0)');gf.fillStyle=lg;gf.fillRect(Wd/2-lw2,ly2-16,lw2*2,1);gf.fillRect(Wd/2-lw2,ly2+16,lw2*2,1);
      fancyText(gf,banner.replace(/[¡!]/g,'').toUpperCase(),Wd/2,ly2,Math.min(15,bw/34),TH,{w:600,ls:.28,glow:.4});gf.restore()}
    if(e>R0){const k=easeO((e-R0)/350);gf.save();gf.translate(Wd/2,Ht*.1);gf.scale(.6+.4*k,.6+.4*k);gf.globalAlpha=k;
      const vs=Math.min(40,Wd/20),vth=vTH();
      fancyText(gf,verdict.replace(/[¡!]/g,''),0,0,vs,vth,{w:600,ls:.2,glow:.6});
      gf.font=`${vs*.9}px Cinzel, Georgia, serif`;try{gf.letterSpacing=vs*.18+'px'}catch(_){}const vw=gf.measureText(verdict).width/2+vs*.8;try{gf.letterSpacing='0px'}catch(_){}
      for(const sx of[-1,1]){const lg=gf.createLinearGradient(sx*vw,0,sx*(vw+vs*4),0);lg.addColorStop(0,vth.trim);lg.addColorStop(1,'rgba(0,0,0,0)');gf.fillStyle=lg;gf.fillRect(Math.min(sx*vw,sx*(vw+vs*4)),-.5,vs*4,1)}
      gf.font=`italic ${Math.min(17,Wd/50)}px "IM Fell English", Georgia, serif`;gf.textAlign='center';gf.textBaseline='middle';gf.fillStyle=vth.ink;gf.globalAlpha*=.8;gf.fillText(sub,0,vs*1.15);gf.restore()}
    if(e>=END){R3.cine=null;ov.remove();
      scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{if(m.map&&m.map!==NZ.tx&&!Object.values(DIETX).includes(m.map))m.map.dispose();m.dispose()})}});
      C.forEach(q=>{q.tFace.dispose();q.tBack.dispose()});animating=false;try{battleDeaths(S.last)}catch(e){console.error(e)}render()}
  };
}
/* v800 (lo pidió David): animación de combate EN EL TABLERO, sin la escena de las 2 cartas. Botón ⚔ de la barra de arriba
   (lgc:vson = '0' = en el tablero). El atacante se lanza hacia el defensor (a distancia: retrocede un poco y sale un proyectil),
   el golpeado tiembla, salen los números de daño/cura y el nombre de la habilidad, y las cartas que caen se rompen. */
let VSON=(()=>{try{return localStorage.getItem('lgc:vson')!=='0'}catch(e){return true}})(),BBRUN=false,BBTX=null;
function bbGrp(r,c){if(!R3||!R3.dyn)return null;const w=W(r,c);for(const g of R3.dyn.children)if(g.userData&&g.userData.flip&&Math.abs(g.position.x-w.x)<.05&&Math.abs(g.position.z-w.z)<.05)return g;return null}
function bbLabel(r,c,txt,col){if(!R3||!txt)return;const cv=document.createElement('canvas');cv.width=640;cv.height=96;const g=cv.getContext('2d');
  g.font='800 46px Cinzel, Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#000';g.strokeText(txt,320,50);g.shadowColor=col;g.shadowBlur=18;g.fillStyle=col;g.fillText(txt,320,50);
  const m=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,transparent:true}),sp=new THREE.Sprite(m);sp.renderOrder=20;sp.scale.set(2.6,.39,1);const w=W(r,c);R3.scene.add(sp);
  let t0=null;FX.push(t=>{if(t0===null)t0=t;const k=(t-t0)/1500;sp.position.set(w.x,1.9+k*.35,w.z);m.opacity=Math.min(1,k/.1)*(k<.7?1:Math.max(0,1-(k-.7)/.3));
    if(k>=1){R3.scene.remove(sp);m.map.dispose();m.dispose();return false}return true})}
/* v801 (lo pidió David): según quién ataca, en el tablero sale una flecha (arqueros), una bola de energía (magos y demás
   ataques a distancia) o un corte (cuerpo a cuerpo). BBARW = cartas que disparan flechas (o virotes, balas, hachas). */
const BBARW=['R','Ja','Bp','Iq','Ym','Hs','Ay','Ze','Fs','Vk','Ld'],BBTXS={};
/* v801 (lo pidió David): con las cartas de pie, los iconos de estado salían grandes en medio de la carta: ahora van
   pequeños, en columna, en la esquina de arriba a la derecha (pegados a la carta, mirando a la cámara) */
function stCorner(o){const L=o.children.filter(e=>e.userData&&e.userData.st);if(!L.length)return;
  /* v842 (lo pidió David): con figura de cubitos, los estados van en columna en el lateral derecho, empezando justo debajo de su ⚔/❤ (voxTag, cartas.js) para no taparlo ni tapar la cara */
  if(o.userData.vox){const F=.6,H=.3*F;L.forEach((e,i)=>{const wd=e.scale.x*F;e.scale.set(wd,H,1);e.position.set(CW/2-wd/2+.07,1.1-.0875-.04-H/2-i*(H*1.05),VOX_Z-.5);e.renderOrder=9});return}
  const A=DEPIE_A,sA=Math.sin(A),cA=Math.cos(A),yc=CH/2*sA+.03,F=.6,H=.3*F;
  L.forEach((e,i)=>{const wd=e.scale.x*F;e.scale.set(wd,H,1);const v=.5-.07-i*(H*1.05)/CH;e.position.set(CW/2-wd/2+.07,yc+v*CH*sA+.06*cA,-v*CH*cA+.06*sA);e.renderOrder=9})}
/* v803 (lo pidió David): CADA CARTA tiene su ataque en el tablero. BBFX[tipo] = [cuerpo a cuerpo, a distancia, color, tamaño]
   (color null = el de su facción; tamaño 1 por defecto). Si una carta no está, usa corte / bola del color de su facción.
   Cuerpo a cuerpo: slash (corte), claw (zarpazo), bite (mordisco), katana (tajo largo), dual (dos tajos en X), smash (golpe con onda), pierce (estocada).
   A distancia: arrow (flecha), bolt (virote), bullet (bala), cannon (bala de cañón), ball (bola de energía), fire (bola de fuego),
   poison (escupitajo de veneno), axe (hacha que gira), dagger (shuriken), beam (rayo). Carta nueva → añadir su línea aquí. */
const BBFAC={pac:0xd0102a,alb:0xffd060,drg:0xff7a20,tox:0x7dff4a,fur:0xff6a20,crm:0xff1a40,cas:0xffd060,bos:0x50e070,ena:0xffa040};
const BBFX={
  /* Luz / Oscuridad (color: dorado en Luz, morado en Oscuridad) */
  M:['slash','ball'],G:['slash','ball',null,1.2],Co:['smash','ball'],Ma:['smash','beam'],Ca:['slash','ball'],Te:['pierce','ball'],Sa:['smash','ball',null,1.3],
  So:['slash','ball'],D:['slash','ball'],A:['pierce','dagger'],R:['slash','arrow'],Es:['claw','ball',0x9fd8ff],BE:['bite','fire',0x9fe8ff,1.2],Br:['smash','beam'],
  H:['smash','ball'],Gr:['smash','ball'],Rn:['slash','ball',null,.85],Ec:['smash','ball'],Ln:['pierce','ball'],Cz:['slash','arrow'],Cu:['smash','ball',0x6dff9a],
  Sm:['claw','ball',0x8a50ff],Pf:['pierce','dagger'],Pc:['bite','fire',0xff5a20],Si:['smash','ball'],Al:['slash','arrow'],Lv:['bite','poison',0x9aff5a],Rg:['bite','ball',0xc08a50],
  Sf:['slash','beam',null,1.2],
  /* Pacto de Sangre */
  Dr:['bite','ball',null,1.2],Rq:['claw','ball'],Sc:['claw','beam',0xff4fa0],Va:['bite','ball'],Ax:['claw','ball',null,1.3],Lh:['claw','ball',null,1.1],Vf:['smash','ball'],
  Lc:['claw','ball'],Nf:['bite','ball',0x9a2030],Nx:['claw','ball',0x7a20ff],La:['claw','ball'],Nb:['pierce','ball'],Lp:['slash','ball',null,1.2],
  /* Orden del Alba */
  Bm:['smash','beam',0xb070ff],Gm:['slash','ball',null,1.2],El:['smash','fire'],Ms:['smash','ball',0x7dffb0],Sl:['smash','beam'],Iq:['slash','bolt'],Mg:['smash','ball'],
  Bp:['slash','bolt'],Gt:['pierce','ball'],Aq:['smash','poison',0x60ffb0],Cb:['slash','ball'],Vr:['bite','ball'],Cs:['slash','ball',null,1.3],
  /* Dragones del Abismo */
  Kd:['pierce','fire',null,1.2],Dv:['claw','fire',0xb040ff,1.2],Ds:['claw','fire',0xb040ff],Dc:['claw','fire',0xff9a50],Wy:['bite','fire',null,1.2],Dd:['bite','fire',null,1.2],
  Jl:['pierce','fire'],Ja:['slash','arrow'],Ci:['smash','fire'],De:['bite','fire'],Ed:['slash','fire'],Sx:['bite','fire',null,.85],Db:['claw','fire',null,.85],
  Dh:['bite','ball',0x6dff9a],Dz:['claw','beam',0xb040ff],Rv:['claw','beam',0xb040ff,1.2],
  /* Naturaleza Tóxica */
  Mc:['pierce','poison',null,1.2],Me:['bite','beam'],Qt:['bite','poison',null,1.2],Ns:['bite','ball'],Lm:['claw','poison'],Pv:['claw','poison'],Bs:['bite','poison'],
  Ar:['bite','poison',0xe0ffe0],Wp:['claw','poison'],Op:['claw','poison',null,1.3],Sz:['bite','fire'],Rx:['smash','poison'],Dt:['slash','poison'],
  /* Furia Guerrera */
  Kr:['smash','ball',null,1.3],Bz:['smash','ball',null,1.2],Dk:['dual','ball'],Zk:['smash','ball'],Bk:['smash','ball',0x6dff9a],Th:['smash','ball'],Vk:['slash','axe'],
  Sk:['slash','ball'],Gz:['smash','ball'],Yz:['smash','ball'],Fn:['slash','ball',null,1.25],As:['slash','ball'],Kh:['claw','ball',null,1.2],
  /* Sombra Carmesí */
  Re:['katana','ball'],Ka:['katana','ball'],Ku:['dual','dagger'],Ji:['katana','ball',null,1.1],Kt:['katana','ball',null,1.25],Da:['smash','ball'],Tk:['smash','ball'],
  Ym:['katana','arrow'],Hs:['katana','arrow'],Ro:['katana','ball',null,1.15],Ni:['dual','ball'],Sh:['katana','dagger'],Kz:['katana','dagger',0xb0103a,1.2],Ks:['katana','dagger',0xb0103a],
  /* Aliados del castillo */
  Gc:['smash','ball',null,1.2],Ic:['slash','bolt'],Cp:['smash','ball'],Ad:['slash','beam'],
  /* Criaturas del Bosque */
  Ce:['smash','ball'],Rb:['smash','ball',0x8a6a3a,1.35],Du:['smash','ball'],Rc:['pierce','ball',0xeaffea,1.2],Dl:['smash','ball',0x60c0ff],Ay:['slash','arrow'],
  Hv:['smash','ball',0xb0ff90,.85],Ze:['slash','arrow'],Tl:['smash','ball',null,1.3],Fb:['smash','ball'],An:['claw','ball',0x6a40c0],Pi:['claw','ball'],Pw:['claw','ball',null,1.2],
  Gb:['slash','ball',null,1.2],Gh:['claw','ball'],Gl:['claw','ball',null,1.2],
  /* Ingeniería Enana */
  Ig:['smash','bullet'],Ld:['smash','bullet',null,1.2],Md:['smash','ball',0x6dff9a],Ep:['smash','bullet'],Mq:['smash','cannon',null,1.2],Mz:['smash','bullet'],Py:['smash','fire'],
  Fs:['smash','bullet'],Fj:['smash','ball'],Gn:['slash','ball',null,1.15],Bb:['smash','cannon'],Df:['smash','ball'],Ae:['smash','bullet'],
};
function bbFacOf(t,side){const q=T[t]||{};for(const f of['pac','drg','alb','tox','fur','crm','bos','ena','cas'])if(q[f])return f;let v=side;try{v=FV(side)}catch(e){}return v==='red'||v==='blue'?'lo_'+v:v}
function bbFx(b){const e=BBFX[b.at]||[],f=bbFacOf(b.at,b.ac),fc=f==='lo_red'?0xb050ff:f==='lo_blue'?0xffe08a:BBFAC[f]||(b.ac==='red'?0xff5030:0x80b8ff);
  let d=e[1]||'ball';if((b.ev||[]).some(z=>z.fx==='fireball'))d='fire';return{m:e[0]||'slash',d,col:e[2]==null?fc:e[2],sz:e[3]||1}}
function bbMis(wa,wd,ms,o){if(!R3)return;const sp=bbSpr(o.tex,o.col,o.add!==0),sy=o.sy||o.sx;sp.scale.set(o.sx,sy,1);const core=o.core?bbSpr('ball',0xffffff,1):null;if(core)core.scale.set(o.core,o.core,1);
  let t0=null,n=0,last=null;const arc=o.arc==null?.4:o.arc;
  FX.push(t=>{if(t0===null)t0=t;const k=Math.min(1,(t-t0)/ms),x=wa.x+(wd.x-wa.x)*k,y=.9+Math.sin(k*Math.PI)*arc,z=wa.z+(wd.z-wa.z)*k,cur={x,y,z};
    if(o.orient){if(last&&(Math.abs(x-last.x)+Math.abs(z-last.z)+Math.abs(y-last.y))>1e-4)sp.material.rotation=bbAng(last,cur);else if(!last)sp.material.rotation=bbAng({x:wa.x,y:.9,z:wa.z},{x:wd.x,y:.9,z:wd.z})}
    if(o.spin)sp.material.rotation-=o.spin;
    if(o.pulse){const pl=1+o.pulse*Math.sin(t/40);sp.scale.set(o.sx*pl,sy*pl,1)}
    last=cur;sp.position.set(x,y,z);if(core)core.position.set(x,y,z);
    const tr=o.trail;if(tr&&n++%(tr.every||2)===0){const pt=bbSpr(tr.tex||'ball',tr.col==null?o.col:tr.col,tr.add!==0),j=tr.jit||0,op=tr.op||.7,s0=tr.sc;
      pt.position.set(x+(Math.random()-.5)*j,y+(Math.random()-.5)*j,z+(Math.random()-.5)*j);pt.material.opacity=op;pt.scale.setScalar(s0);let t1=null;
      FX.push(u=>{if(t1===null)t1=u;const q=(u-t1)/(tr.life||360);pt.material.opacity=op*Math.max(0,1-q);pt.scale.setScalar(s0*(tr.grow?1+q*tr.grow:1-q*.6));if(tr.dy)pt.position.y+=tr.dy;
        if(q>=1){R3.scene.remove(pt);pt.material.dispose();return false}return true})}
    if(k>=1){R3.scene.remove(sp);sp.material.dispose();if(core){R3.scene.remove(core);core.material.dispose()}return false}return true})}
function bbBeam(wa,wd,col,ms,sz){if(!R3)return;const dx=wd.x-wa.x,dz=wd.z-wa.z,dl=Math.hypot(dx,dz)||1,px=-dz/dl,pz=dx/dl,N=Math.max(10,Math.round(dl*7)),L=[];
  for(let i=0;i<N;i++){const sp=bbSpr('ball',i%3?col:0xffffff,1);sp.material.opacity=0;L.push(sp)}let t0=null,lt=0;
  FX.push(t=>{if(t0===null)t0=t;const e=t-t0,on=e>ms*.4&&e<ms+220;
    if(on&&t-lt>45){lt=t;L.forEach((sp,i)=>{const k=i/(N-1),j=(i===0||i===N-1)?0:(Math.random()-.5)*.3;sp.position.set(wa.x+dx*k+px*j,.9+(k>0&&k<1?(Math.random()-.5)*.22:0),wa.z+dz*k+pz*j);
      sp.scale.setScalar((i%3?.34:.2)*sz*(.8+Math.random()*.5));sp.material.opacity=.95})}
    if(!on)L.forEach(sp=>sp.material.opacity=0);
    if(e>ms+240){L.forEach(sp=>{R3.scene.remove(sp);sp.material.dispose()});return false}return true})}
function bbProj(k,wa,wd,col,ms,sz){sz=sz||1;const M={
  arrow:()=>bbMis(wa,wd,ms,{tex:'arrow',col:0xffffff,add:0,sx:.95*sz,sy:.24*sz,arc:.35,orient:1,trail:{col,sc:.18,life:220,op:.5}}),
  bolt:()=>bbMis(wa,wd,ms*.8,{tex:'arrow',col:0xffffff,add:0,sx:.7*sz,sy:.2*sz,arc:.15,orient:1,trail:{col,sc:.16,life:200,op:.5}}),
  bullet:()=>bbMis(wa,wd,ms*.6,{tex:'katana',col,sx:.75*sz,sy:.12*sz,arc:.05,orient:1,core:.12,trail:{col:0xb0b0b0,sc:.2,life:320,op:.35,add:0,grow:1.5}}),
  cannon:()=>bbMis(wa,wd,ms,{tex:'ball',col:0x2a2a2a,add:0,sx:.45*sz,arc:.6,trail:{col:0x808080,sc:.35,every:1,life:520,op:.45,add:0,grow:1.8,dy:.004}}),
  ball:()=>bbMis(wa,wd,ms,{tex:'ball',col,sx:.75*sz,pulse:.15,core:.28*sz,arc:.5,trail:{col,sc:.45*sz,life:360}}),
  fire:()=>bbMis(wa,wd,ms,{tex:'ball',col,sx:.8*sz,pulse:.2,core:.3*sz,arc:.45,trail:{col:0xff4a10,sc:.5*sz,every:1,life:440,jit:.15,grow:.6,dy:.006}}),
  poison:()=>bbMis(wa,wd,ms,{tex:'ball',col,sx:.6*sz,pulse:.25,core:.16*sz,arc:.6,trail:{col,sc:.26*sz,every:1,life:460,jit:.08,dy:-.008}}),
  axe:()=>bbMis(wa,wd,ms,{tex:'axe',col:0xffffff,add:0,sx:.62*sz,spin:.35,arc:.55,trail:{col,sc:.25,life:260,op:.4}}),
  dagger:()=>bbMis(wa,wd,ms*.8,{tex:'shur',col:0xffffff,add:0,sx:.4*sz,spin:.5,arc:.2,trail:{col,sc:.18,life:220,op:.5}}),
  beam:()=>bbBeam(wa,wd,col,ms,sz)};(M[k]||M.ball)()}
function bbRing(w,col,sz){const m=new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),q=new THREE.Mesh(new THREE.RingGeometry(.3,.4,40),m);
  q.rotation.x=-Math.PI/2;q.position.set(w.x,.06,w.z);q.renderOrder=19;R3.scene.add(q);let t0=null;
  FX.push(t=>{if(t0===null)t0=t;const k=(t-t0)/560;m.opacity=.95*(1-k);q.scale.setScalar((1+k*2.4)*sz);if(k>=1){R3.scene.remove(q);q.geometry.dispose();m.dispose();return false}return true})}
function bbMelee(k,r,c,col,flip,sz,wa,wd){if(!R3)return;const w=W(r,c),sg=flip?-1:1;sz=sz||1;
  const pop=(tex,cl,o)=>{const sp=bbSpr(tex,cl,o.add!==0),life=o.life||520,sx=o.sx||1,sy=o.sy==null?sx:o.sy,grow=o.grow==null?.45:o.grow;sp.material.rotation=o.rot||0;sp.material.opacity=0;let t0=null;
    FX.push(t=>{if(t0===null)t0=t;const e=t-t0-(o.dl||0);if(e<0)return true;const q=e/life,a=q<.2?q/.2:Math.max(0,1-(q-.2)/.8);sp.material.opacity=a;
      const g=1+q*grow,st=o.stretch?Math.min(1,q/o.stretch):1,m=o.mv?o.mv(q):[0,0];sp.scale.set(sx*sz*g*st,sy*sz*g,1);sp.position.set(w.x+(o.x||0)+m[0],(o.y==null?.75:o.y)+m[1],w.z);
      if(q>=1){R3.scene.remove(sp);sp.material.dispose();return false}return true})};
  const kat=(rot,dl)=>{pop('katana',col,{rot,dl,sx:1.9,sy:.24,stretch:.22,grow:.08,life:470});pop('katana',0xffffff,{rot,dl,sx:1.7,sy:.08,stretch:.22,grow:.08,life:470})};
  const E={
    slash:()=>{pop('slash',col,{rot:sg*.25});pop('slash',0xffffff,{dl:110,rot:sg*.75,sx:.75,y:.8})},
    claw:()=>{pop('claw',col,{rot:sg*.2,sx:1.15,grow:.3});pop('claw',0xffffff,{dl:70,rot:sg*.2,sx:.95,grow:.3})},
    katana:()=>kat(sg*.55,0),
    dual:()=>{kat(.55,0);kat(-.55,140)},
    bite:()=>{const cl=q=>1-Math.min(1,q/.3);pop('fang',col,{sx:.95,sy:.5,grow:0,y:.9,mv:q=>[0,.34*cl(q)]});pop('fang',col,{rot:Math.PI,sx:.95,sy:.5,grow:0,y:.62,mv:q=>[0,-.34*cl(q)]});
      pop('star',0xffffff,{dl:170,sx:.55,grow:.7,life:360})},
    smash:()=>{pop('star',col,{sx:1.1,grow:.7,life:460});pop('star',0xffffff,{sx:.55,grow:.5,life:360});bbRing(w,col,sz)},
    pierce:()=>{const ang=bbAng({x:wa.x,y:.75,z:wa.z},{x:wd.x,y:.75,z:wd.z});pop('katana',col,{rot:ang,sx:1.5,sy:.2,stretch:.18,grow:0,life:430});
      pop('katana',0xffffff,{rot:ang,sx:1.3,sy:.07,stretch:.18,grow:0,life:430});pop('star',0xffffff,{dl:90,sx:.45,grow:.6,life:320})}};
  (E[k]||E.slash)()}
function bbKind(b){if(!b)return'ball';if((b.ev||[]).some(e=>e.fx==='fireball'))return'ball';return BBARW.includes(b.at)?'arrow':'ball'}
function bbTex(k){if(BBTXS[k])return BBTXS[k];const cv=document.createElement('canvas'),g=cv.getContext('2d');
  if(k==='arrow'){cv.width=256;cv.height=64;g.lineCap='round';
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=10;g.shadowColor='#fff';g.shadowBlur=14;g.beginPath();g.moveTo(30,32);g.lineTo(226,32);g.stroke();
    g.shadowBlur=0;g.strokeStyle='#6b4a2a';g.lineWidth=5;g.beginPath();g.moveTo(34,32);g.lineTo(206,32);g.stroke();
    g.fillStyle='#e8eef4';g.beginPath();g.moveTo(246,32);g.lineTo(200,16);g.lineTo(210,32);g.lineTo(200,48);g.closePath();g.fill();
    g.fillStyle='#f4f0e6';for(const sy of[-1,1]){g.beginPath();g.moveTo(34,32);g.lineTo(14,32+sy*16);g.lineTo(58,32+sy*14);g.lineTo(70,32);g.closePath();g.fill()}}
  else if(k==='slash'){cv.width=cv.height=256;g.lineCap='round';
    const arc=(w,col,bl)=>{g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=bl;g.lineWidth=w;g.beginPath();g.ellipse(128,150,118,88,-.55,Math.PI*1.08,Math.PI*1.78);g.stroke()};
    arc(22,'rgba(255,255,255,.35)',30);arc(11,'rgba(255,255,255,.85)',18);arc(4,'#ffffff',6)}
  else if(k==='claw'){cv.width=cv.height=256;g.lineCap='round';
    for(const[w,col,bl]of[[18,'rgba(255,255,255,.3)',24],[8,'rgba(255,255,255,.9)',12],[3,'#fff',4]]){g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=bl;g.lineWidth=w;
      for(const o of[-52,0,52]){g.beginPath();g.moveTo(84+o,28);g.quadraticCurveTo(150+o,118,104+o,228);g.stroke()}}}
  else if(k==='fang'){cv.width=256;cv.height=128;const cx=128,cy=118,rx=110,ry=88;g.strokeStyle='#fff';g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=10;g.lineWidth=9;
    g.beginPath();g.ellipse(cx,cy,rx,ry,0,Math.PI,Math.PI*2);g.stroke();
    for(let i=0;i<7;i++){const a=Math.PI+.35+i*(Math.PI-.7)/6,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a),L=i===1||i===5?40:26;g.beginPath();g.moveTo(x-9,y);g.lineTo(x+9,y);g.lineTo(x,y+L);g.closePath();g.fill()}}
  else if(k==='katana'){cv.width=512;cv.height=64;const gr=g.createLinearGradient(0,0,512,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.35,'rgba(255,255,255,.85)');gr.addColorStop(.75,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.shadowColor='#fff';g.shadowBlur=16;g.beginPath();g.moveTo(6,32);g.quadraticCurveTo(256,10,506,32);g.quadraticCurveTo(256,54,6,32);g.fill();g.fillRect(20,30,472,4)}
  else if(k==='star'){cv.width=cv.height=256;g.translate(128,128);g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=14;g.lineCap='round';
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2+(i%2)*.1,L=i%2?70:118;g.lineWidth=i%2?4:7;g.beginPath();g.moveTo(Math.cos(a)*22,Math.sin(a)*22);g.lineTo(Math.cos(a)*L,Math.sin(a)*L);g.stroke()}
    const gr=g.createRadialGradient(0,0,0,0,0,48);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,48,0,7);g.fill()}
  else if(k==='axe'){cv.width=cv.height=128;g.lineCap='round';g.strokeStyle='#6b4a2a';g.lineWidth=8;g.beginPath();g.moveTo(40,112);g.lineTo(70,18);g.stroke();
    g.fillStyle='#d4dade';g.strokeStyle='#4a4f55';g.lineWidth=3;g.beginPath();g.moveTo(66,24);g.quadraticCurveTo(126,10,116,70);g.quadraticCurveTo(96,52,60,54);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(64,30);g.lineTo(40,22);g.lineTo(58,46);g.closePath();g.fill();g.stroke()}
  else if(k==='shur'){cv.width=cv.height=128;g.translate(64,64);g.fillStyle='#d8dde2';g.strokeStyle='#3a3f45';g.lineWidth=3;g.beginPath();
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=i%2?14:58;i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(r,0)}g.closePath();g.fill();g.stroke();
    g.fillStyle='#22262a';g.beginPath();g.arc(0,0,7,0,7);g.fill()}
  else{cv.width=cv.height=128;const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'rgba(255,255,255,.95)');gr.addColorStop(.55,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
  return BBTXS[k]=new THREE.CanvasTexture(cv)}
function bbSpr(k,col,add){const m=new THREE.SpriteMaterial({map:bbTex(k),color:col,transparent:true,depthTest:false,...(add?{blending:THREE.AdditiveBlending}:{})}),sp=new THREE.Sprite(m);sp.renderOrder=21;R3.scene.add(sp);return sp}
function bbAng(a,b){const cam=R3.cam,A=new THREE.Vector3(a.x,a.y,a.z).project(cam),B=new THREE.Vector3(b.x,b.y,b.z).project(cam);return Math.atan2((B.y-A.y)*innerHeight,(B.x-A.x)*innerWidth)}
function bbShot(wa,wd,col,ms){if(!R3)return;const sp=bbSpr('ball',col,1),core=bbSpr('ball',0xffffff,1);sp.scale.set(.75,.75,1);core.scale.set(.28,.28,1);let t0=null,n=0;
  FX.push(t=>{if(t0===null)t0=t;const k=Math.min(1,(t-t0)/ms),x=wa.x+(wd.x-wa.x)*k,y=.95+Math.sin(k*Math.PI)*.5,z=wa.z+(wd.z-wa.z)*k,pl=1+.15*Math.sin(t/40);
    sp.position.set(x,y,z);core.position.set(x,y,z);sp.scale.set(.75*pl,.75*pl,1);
    if(n++%2===0){const tr=bbSpr('ball',col,1);tr.position.set(x,y,z);let t1=null;FX.push(u=>{if(t1===null)t1=u;const q=(u-t1)/360;tr.material.opacity=.7*(1-q);tr.scale.setScalar(.45*(1-q*.6));if(q>=1){R3.scene.remove(tr);tr.material.dispose();return false}return true})}
    if(k>=1){R3.scene.remove(sp);R3.scene.remove(core);sp.material.dispose();core.material.dispose();return false}return true})}
function bbArrow(wa,wd,col,ms){if(!R3)return;const sp=bbSpr('arrow',0xffffff),gl=bbSpr('ball',col,1);sp.scale.set(.95,.24,1);gl.scale.set(.35,.35,1);let t0=null,last=null;
  FX.push(t=>{if(t0===null)t0=t;const k=Math.min(1,(t-t0)/ms),x=wa.x+(wd.x-wa.x)*k,y=.9+Math.sin(k*Math.PI)*.35,z=wa.z+(wd.z-wa.z)*k,cur={x,y,z};
    if(last&&(Math.abs(cur.x-last.x)+Math.abs(cur.z-last.z)+Math.abs(cur.y-last.y))>1e-4)sp.material.rotation=bbAng(last,cur);else if(!last)sp.material.rotation=bbAng({x:wa.x,y:.9,z:wa.z},{x:wd.x,y:.9,z:wd.z});
    last=cur;sp.position.set(x,y,z);gl.position.set(x,y,z);
    if(k>=1){R3.scene.remove(sp);R3.scene.remove(gl);sp.material.dispose();gl.material.dispose();return false}return true})}
function bbSlash(r,c,col,flip){if(!R3)return;const w=W(r,c);
  [[0,1,0],[110,.75,.5]].forEach(([dl,sz,off],j)=>{const sp=bbSpr('slash',j?0xffffff:col,1),rot=(flip?-1:1)*(.25+j*.5);sp.material.rotation=rot;let t0=null;
    FX.push(t=>{if(t0===null)t0=t;const e=t-t0-dl;if(e<0){sp.material.opacity=0;return true}const q=e/500;
      sp.position.set(w.x,.75+off*.1,w.z);sp.material.opacity=q<.25?q/.25:Math.max(0,1-(q-.25)/.75);const sc=sz*(1.05+q*.45);sp.scale.set(sc,sc,1);
      if(q>=1){R3.scene.remove(sp);sp.material.dispose();return false}return true})})}
/* v818 (lo pidió David): en el tablero, el golpe cuerpo a cuerpo enseña el ARMA dibujada (espada, katana, hacha, martillo, bastón, lanza, daga)
   que coge impulso y golpea a la carta rival, con estela del color de su facción y chispas al impactar. Carta nueva → BBWPN si su arma no es la de su tipo de golpe. */
const BBWPN={Ma:'staff',Br:'staff',H:'staff',Sl:'staff',Bm:'staff',El:'staff',Ms:'staff',Ce:'staff',Du:'staff',Dl:'staff',Hv:'staff',Cp:'staff',Zk:'staff',Bk:'staff',Md:'staff',Mg:'staff',Aq:'staff',
  Kr:'axe',Bz:'axe',Th:'axe',Gz:'axe',Sk:'axe',Vk:'axe',Gn:'axe',
  Tk:'hammer',Gc:'hammer',Tl:'hammer',Ig:'hammer',Ld:'hammer',Mz:'hammer',Fj:'hammer',Df:'hammer',Ep:'hammer',Ae:'hammer',
  A:'dagger',Pf:'dagger',Ku:'dagger',Nb:'sword',Rc:null,Mc:null};
const BBWL={sword:2.2,katana:2.4,axe:2.0,hammer:2.05,staff:2.45,spear:2.8,dagger:1.35},BBWT={};
function bbWpnOf(t,m){if(t in BBWPN)return BBWPN[t];return m==='slash'||m==='dual'?'sword':m==='katana'?'katana':m==='pierce'?'spear':null}
function bbWTex(k){if(BBWT[k])return BBWT[k];const P=22,SZ={sword:[90,420,.2],katana:[70,440,.18],axe:[170,380,.17],hammer:[180,380,.17],staff:[110,460,.26],spear:[70,520,.25],dagger:[60,200,.3]}[k];
  const[w,h,gf]=SZ,cv=document.createElement('canvas');cv.width=w+2*P;cv.height=h+2*P;const g=cv.getContext('2d');g.translate(P,P);g.lineJoin='round';
  const metal=(x0,x1)=>{const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'#59626b');gr.addColorStop(.42,'#e9eef2');gr.addColorStop(.52,'#ffffff');gr.addColorStop(.62,'#c9d0d6');gr.addColorStop(1,'#4f575f');return gr};
  const gold=(y0,y1)=>{const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#fff3b0');gr.addColorStop(.45,'#e2b032');gr.addColorStop(1,'#6e4e06');return gr};
  const wood=(x0,x1)=>{const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'#3a2210');gr.addColorStop(.5,'#94623a');gr.addColorStop(1,'#2e1a0c');return gr};
  const wrap=(x0,x1,y0,y1,c1,c2)=>{g.fillStyle=c1;g.fillRect(x0,y0,x1-x0,y1-y0);g.strokeStyle=c2;g.lineWidth=3;for(let y=y0+2;y<y1-2;y+=9){g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y+6);g.stroke()}};
  const ball=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='rgba(60,40,5,.9)';g.lineWidth=1.5;g.stroke()};
  const line=(x0,y0,x1,y1,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
  const gem=(x,y,r,c)=>{const gr=g.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);gr.addColorStop(0,'#fff');gr.addColorStop(.3,c);gr.addColorStop(1,'#300');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  if(k==='sword'){g.fillStyle=metal(30,60);g.beginPath();g.moveTo(45,2);g.lineTo(60,42);g.lineTo(58,300);g.lineTo(32,300);g.lineTo(30,42);g.closePath();g.fill();g.strokeStyle='rgba(35,40,46,.9)';g.lineWidth=1.6;g.stroke();
    line(45,52,45,286,'rgba(70,80,92,.9)',4);line(47.5,52,47.5,286,'rgba(255,255,255,.75)',1.4);line(31.5,44,33,298,'rgba(255,255,255,.95)',1.2);
    g.fillStyle=gold(296,318);g.beginPath();g.moveTo(6,302);g.quadraticCurveTo(45,290,84,302);g.lineTo(84,313);g.quadraticCurveTo(45,320,6,313);g.closePath();g.fill();g.strokeStyle='#5a3e05';g.lineWidth=1.5;g.stroke();
    ball(6,307,8,gold(299,315));ball(84,307,8,gold(299,315));gem(45,308,5,'#d01c30');
    wrap(37,53,318,382,'#5a3418','#2a170a');ball(45,394,12,gold(382,406));gem(45,394,5.5,'#d01c30')}
  else if(k==='katana'){g.fillStyle=metal(28,50);g.beginPath();g.moveTo(42,2);g.quadraticCurveTo(52,160,45,300);g.lineTo(28,300);g.quadraticCurveTo(34,140,33,34);g.closePath();g.fill();g.strokeStyle='rgba(35,40,46,.9)';g.lineWidth=1.4;g.stroke();
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.beginPath();for(let y=30;y<=294;y+=3){const x=38+(y/300)*3.5+1.8*Math.sin(y/6.5);y===30?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();
    g.fillStyle=gold(296,308);g.fillRect(26,296,21,12);g.fillStyle='#1d1d22';g.beginPath();g.ellipse(36,313,23,7,0,0,7);g.fill();g.strokeStyle='#d9a521';g.lineWidth=2;g.stroke();
    g.fillStyle='#efe6cf';g.fillRect(28,321,16,108);g.strokeStyle='#16161a';g.lineWidth=4;for(let y=321;y<425;y+=14){line(28,y,44,y+14,'#16161a',4);line(44,y,28,y+14,'#16161a',4)}
    g.fillStyle='#2a2a30';g.fillRect(27,427,18,11);g.fillStyle='#d9a521';g.fillRect(27,427,18,2)}
  else if(k==='axe'){g.fillStyle=wood(78,93);g.fillRect(78,24,15,350);wrap(77,94,290,362,'#3b2412','#1d1108');ball(85.5,372,8,'#4a5157');
    g.fillStyle='#9aa3ab';g.beginPath();g.moveTo(79,36);g.lineTo(85.5,4);g.lineTo(92,36);g.closePath();g.fill();
    const gr=g.createLinearGradient(92,0,166,0);gr.addColorStop(0,'#4e565e');gr.addColorStop(.7,'#d7dde2');gr.addColorStop(.93,'#ffffff');gr.addColorStop(1,'#aab2b8');
    g.fillStyle=gr;g.beginPath();g.moveTo(92,44);g.quadraticCurveTo(128,36,162,10);g.quadraticCurveTo(148,76,164,146);g.quadraticCurveTo(128,118,92,114);g.closePath();g.fill();g.strokeStyle='rgba(35,40,46,.95)';g.lineWidth=2;g.stroke();
    g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=3;g.beginPath();g.moveTo(160,14);g.quadraticCurveTo(147,76,161,142);g.stroke();
    g.fillStyle='#6b737b';g.beginPath();g.moveTo(78,58);g.lineTo(34,80);g.lineTo(78,100);g.closePath();g.fill();g.strokeStyle='rgba(35,40,46,.9)';g.lineWidth=1.5;g.stroke();
    g.fillStyle='#3c4248';g.fillRect(74,38,23,84);for(const y of[52,80,108])ball(85.5,y,4,'#e2b032')}
  else if(k==='hammer'){g.fillStyle=wood(82,98);g.fillRect(82,112,16,258);wrap(81,99,296,362,'#3b2412','#1d1108');ball(90,370,9,'#4a5157');
    const gr=g.createLinearGradient(0,34,0,118);gr.addColorStop(0,'#aab2b9');gr.addColorStop(.35,'#eef2f5');gr.addColorStop(1,'#4c545b');g.fillStyle=gr;g.fillRect(22,34,136,84);g.strokeStyle='rgba(30,34,38,.95)';g.lineWidth=2;g.strokeRect(22,34,136,84);
    g.fillStyle='#565e65';g.fillRect(8,42,18,68);g.fillRect(154,42,18,68);g.strokeRect(8,42,18,68);g.strokeRect(154,42,18,68);
    g.fillStyle=gold(34,118);g.fillRect(58,34,11,84);g.fillRect(111,34,11,84);for(const x of[40,90,140])for(const y of[50,102])ball(x,y,4,'#2e3338');
    g.fillStyle='#8a929a';g.beginPath();g.moveTo(80,34);g.lineTo(90,8);g.lineTo(100,34);g.closePath();g.fill()}
  else if(k==='staff'){g.fillStyle=wood(49,63);g.fillRect(49,104,14,352);g.strokeStyle='#d9a521';g.lineWidth=3;g.beginPath();for(let y=110;y<440;y+=4){const x=56+6.5*Math.sin(y/9);y===110?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();ball(56,454,7,gold(447,461));
    const og=g.createRadialGradient(50,52,2,56,58,30);og.addColorStop(0,'#ffffff');og.addColorStop(.35,'#e6f4ff');og.addColorStop(.8,'#8fc4ff');og.addColorStop(1,'#3c6aa8');g.fillStyle=og;g.beginPath();g.arc(56,58,28,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(46,46,8,5,-.6,0,7);g.fill();
    g.strokeStyle=gold(20,110);g.lineWidth=6;g.lineCap='round';for(const sx of[-1,0,1]){g.beginPath();g.moveTo(56,108);g.quadraticCurveTo(56+sx*46,80,56+sx*20,sx?24:20);g.stroke()}
    g.fillStyle=gold(96,114);g.fillRect(44,98,24,14)}
  else if(k==='spear'){g.fillStyle=wood(30,40);g.fillRect(30,124,10,392);ball(35,512,6,'#4a5157');
    g.fillStyle=metal(12,58);g.beginPath();g.moveTo(35,2);g.quadraticCurveTo(62,62,41,120);g.lineTo(29,120);g.quadraticCurveTo(8,62,35,2);g.closePath();g.fill();g.strokeStyle='rgba(35,40,46,.9)';g.lineWidth=1.5;g.stroke();
    line(35,14,35,116,'rgba(70,80,92,.9)',2.5);line(36.6,16,36.6,114,'rgba(255,255,255,.8)',1.2);
    g.fillStyle=gold(118,138);g.fillRect(28,118,14,20);g.strokeStyle='#b01828';g.lineWidth=2.5;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(35,138);g.quadraticCurveTo(35+i*5,160,35+i*7,190);g.stroke()}}
  else if(k==='dagger'){g.fillStyle=metal(19,41);g.beginPath();g.moveTo(30,2);g.lineTo(41,30);g.lineTo(39,118);g.lineTo(21,118);g.lineTo(19,30);g.closePath();g.fill();g.strokeStyle='rgba(35,40,46,.9)';g.lineWidth=1.4;g.stroke();
    line(30,26,30,112,'rgba(70,80,92,.9)',2.5);line(31.5,28,31.5,110,'rgba(255,255,255,.8)',1);
    g.fillStyle=gold(116,128);g.beginPath();g.moveTo(6,118);g.quadraticCurveTo(30,112,54,118);g.lineTo(54,127);g.quadraticCurveTo(30,131,6,127);g.closePath();g.fill();
    wrap(24,36,128,176,'#2a2a30','#0e0e12');ball(30,186,9,gold(177,195));gem(30,186,3.8,'#7a20d0')}
  const cg=document.createElement('canvas');cg.width=cv.width;cg.height=cv.height;const x=cg.getContext('2d');x.filter='blur(7px)';x.drawImage(cv,0,0);x.drawImage(cv,0,0);x.filter='none';x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,cg.width,cg.height);
  const T0=new THREE.CanvasTexture(cv),T1=new THREE.CanvasTexture(cg);if('colorSpace' in T0&&THREE.SRGBColorSpace)T0.colorSpace=THREE.SRGBColorSpace;
  return BBWT[k]={tex:T0,glow:T1,asp:cv.width/cv.height,gf:(P+h*(1-gf))/cv.height,gfr:gf}}
function bbSparks(P,col,sz){if(!R3||MOVIL)return;const cam=R3.cam,rt=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(cam.quaternion);
  for(let i=0;i<20;i++){const sp=bbSpr('ball',i%3?col:0xffffff,1),v=rt.clone().multiplyScalar((Math.random()-.5)*6).add(up.clone().multiplyScalar(1+Math.random()*3.4)),life=320+Math.random()*320,s0=(.09+Math.random()*.15)*(sz||1);
    sp.position.copy(P);sp.scale.setScalar(s0);let t0=null,lt=null;
    FX.push(t=>{if(t0===null){t0=t;lt=t}const dt=Math.min(.05,(t-lt)/1000);lt=t;const q=(t-t0)/life;v.addScaledVector(up,-10*dt);sp.position.addScaledVector(v,dt);sp.material.opacity=Math.max(0,1-q);sp.scale.setScalar(s0*(1-q*.5));
      if(q>=1){R3.scene.remove(sp);sp.material.dispose();return false}return true})}}
/* el arma: 'swing' coge impulso por encima y baja sobre la carta; 'thrust' estocada en línea. delay en ms; flip=-1 la pone al otro lado (golpe doble) */
function bbWeapon(k,wa,wd,col,sz,mode,delay,flip){if(!R3)return;const W0=bbWTex(k),L=(BBWL[k]||1.5)*(sz||1),cam=R3.cam,
    rt=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(cam.quaternion),
    P=new THREE.Vector3(wd.x,.75,wd.z),A=new THREE.Vector3(wa.x,.75,wa.z),pa=A.clone().project(cam),pd=P.clone().project(cam);
  let s=pa.x<pd.x-1e-3?-1:pa.x>pd.x+1e-3?1:(pa.y>pd.y?-1:1);if(flip<0)s=-s;
  const mk=add=>{const m=new THREE.SpriteMaterial({map:add?W0.glow:W0.tex,color:add?col:0xffffff,transparent:true,depthTest:false,opacity:0,...(add?{blending:THREE.AdditiveBlending}:{})}),o=new THREE.Sprite(m);
    o.renderOrder=add?21:22;const mx=mode==='swing'&&s>0?-1:1;o.scale.set(L*W0.asp*(add?1.1:1)*mx,L*(add?1.05:1),1);R3.scene.add(o);return o};
  const sp=mk(0),gl=mk(1),dir=f=>rt.clone().multiplyScalar(Math.cos(f)).add(up.clone().multiplyScalar(Math.sin(f))),M=f=>s<0?f:Math.PI-f,eO=q=>1-(1-q)*(1-q),eI=q=>q*q;
  const T1=130,T2=290,T3=380,T4=680,hs=W0.gf-.5;   /* T2 = impacto */
  const tdir=P.clone().sub(A);tdir.y=0;if(tdir.lengthSq()<1e-6)tdir.set(0,0,-1);tdir.normalize();const tang=bbAng(A,P)-Math.PI/2;
  const ghost=(pos,rot,a)=>{const g2=new THREE.Sprite(new THREE.SpriteMaterial({map:W0.glow,color:col,transparent:true,depthTest:false,blending:THREE.AdditiveBlending,opacity:a}));
    g2.renderOrder=20;g2.scale.copy(sp.scale);g2.position.copy(pos);g2.material.rotation=rot;R3.scene.add(g2);let u0=null;
    FX.push(u=>{if(u0===null)u0=u;const q=(u-u0)/220;g2.material.opacity=a*Math.max(0,1-q);if(q>=1){R3.scene.remove(g2);g2.material.dispose();return false}return true})};
  let t0=null,hit=false,lg=-99;
  FX.push(t=>{if(t0===null)t0=t;const e=t-t0-(delay||0);if(e<0)return true;let a=Math.min(1,e/90),strike=false,pos,rot;if(e>T3)a*=Math.max(0,1-(e-T3)/(T4-T3));
    if(mode==='thrust'){const end=P.clone().addScaledVector(tdir,-(L*(.5-.08))+.3);let o;
      if(e<T1)o=-.9-.25*eO(e/T1);else if(e<T2){o=-1.15*(1-eI((e-T1)/(T2-T1)));strike=true}else o=-.4*eO(Math.min(1,(e-T2)/(T4-T2)));
      pos=end.addScaledVector(tdir,o);rot=tang}
    else{const f0=Math.PI/2+.75,fw=Math.PI/2+1.05,f1=-.5,f2=-.68;let f,lq=0;
      if(e<T1)f=f0+(fw-f0)*eO(e/T1);else if(e<T2){const q=eI((e-T1)/(T2-T1));f=fw+(f1-fw)*q;lq=q;strike=true}else{f=f1+(f2-f1)*eO(Math.min(1,(e-T2)/(T3-T2)));lq=1}
      const R=L*({sword:.45,katana:.5,axe:.62,hammer:.64,staff:.64,dagger:.4}[k]||.5),pv=P.clone().addScaledVector(dir(M(f1)),-R).addScaledVector(rt,s*.22*(1-lq));f=M(f);   /* en el impacto, la parte que golpea cae justo en la carta */
      pos=pv.addScaledVector(dir(f),L*(.5-W0.gfr));rot=f-Math.PI/2}
    for(const o of[sp,gl]){o.position.copy(pos);o.material.rotation=rot}sp.material.opacity=a;gl.material.opacity=a*.6;
    if(strike&&e-lg>14){lg=e;ghost(pos,rot,.5)}
    if(!hit&&e>=T2){hit=true;bbSparks(P,col,sz)}
    if(e>=T4){for(const o of[sp,gl]){R3.scene.remove(o);o.material.dispose()}return false}return true})}
function boardBattle(V){const L=S.last,h=L.heal,b=L.battle;BBRUN=true;
  const fr=L.from,to=L.to,ga=bbGrp(fr[0],fr[1]),gd=bbGrp(to[0],to[1]),wa=W(fr[0],fr[1]),wd=W(to[0],to[1]);
  const vol=!!(b&&b.vol),far=!!h||vol||!!(b&&b.far)||Math.max(Math.abs(fr[0]-to[0]),Math.abs(fr[1]-to[1]))>1;
  const dx=wd.x-wa.x,dz=wd.z-wa.z,dl=Math.hypot(dx,dz)||1,HIT=far?620:420,END=HIT+(h?1200:1100);   /* v802: más lento (antes 420/280 y +900/+800) */
  const a0=ga&&ga.position.clone(),d0=gd&&gd.position.clone();
  /* qué se ve: números sobre quien recibe ('d' = defensor/curado, 'a' = atacante) */
  let hits=[],lbl='';
  if(h){hits=[{w:'d',txt:'+'+(h.hp1-h.hp0),heal:1}];lbl=h.bonus?'SANACIÓN +'+h.bonus:''}
  else if(!vol){(b.ev||[]).forEach(e=>{if(e.fx==='disarm')return;hits.push({w:e.to,txt:e.txt||('−'+e.v),heal:e.fx==='heal'})});
    if(!hits.length){if(b.dHp0>b.dHp1)hits.push({w:'d',txt:'−'+(b.dHp0-b.dHp1)});if(b.aHp0>b.aHp1)hits.push({w:'a',txt:'−'+(b.aHp0-b.aHp1)})}
    if(b.lbl)lbl=b.lbl;else if(b.die)lbl=b.ab==='escudo'?`ESCUDO −${b.bonus}`:b.ab==='ejecucion'?(b.die>=5?'CRÍTICO: ¡MUERTE!':'CRÍTICO FALLIDO'):`${ABN[b.ab]||'BONUS'} +${b.bonus}`;
    if(b.fury)lbl=(lbl?lbl+' · ':'')+'FURIA ×2';if(b.prop)lbl='¡EL COFRE TENÍA DIENTES!'}
  else lbl='LLUVIA −'+b.bonus;
  if(lbl)bbLabel(fr[0],fr[1],lbl,h?'#7dffa8':'#f2c14e');
  try{far?sfx.whoosh():sfx.move()}catch(e){}
  const fx=h?{m:'smash',d:'ball',col:0x5dff8a,sz:1}:bbFx(b),col=fx.col;
  if(!far&&!h){const wk=bbWpnOf(b.at,fx.m);if(wk){const dl=Math.max(0,HIT-290);try{bbWeapon(wk,wa,wd,col,fx.sz,fx.m==='pierce'?'thrust':'swing',dl,1);if(fx.m==='dual')bbWeapon(wk,wa,wd,col,fx.sz,'swing',dl+150,-1)}catch(e){console.error(e)}}}   /* v818: el arma */
  if(vol)(b.vol.cells||[]).forEach(([r,c],i)=>setTimeout(()=>bbProj('arrow',wa,W(r,c),col,HIT),i*60));
  else if(far)bbProj(fx.d,wa,wd,col,HIT,fx.sz);
  if(!h)try{battleDeaths(L)}catch(e){console.error(e)}   /* las que caen tiemblan y se rompen (shatter crea su propia carta) */
  let t0=null,hit=false,dh=false;
  FX.push(t=>{if(t0===null)t0=t;const e=t-t0;
    if(ga&&a0&&ga.parent){let k;if(far){k=-Math.sin(Math.min(1,e/(HIT*1.4))*Math.PI)}else k=e<HIT?Math.pow(e/HIT,2):Math.max(0,1-(e-HIT)/520);
      const amt=far?.22:Math.min(.6,(dl-.45)/dl);ga.position.set(a0.x+(far?dx/dl:dx)*amt*k,a0.y+Math.abs(k)*(far?.05:.25),a0.z+(far?dz/dl:dz)*amt*k)}
    if(!hit&&e>=HIT){hit=true;if(!h){cellFlash(to[0],to[1],0xff2a20);if(hits.some(z=>z.w==='d'&&!z.heal))voxHurt(gd);if(hits.some(z=>z.w==='a'&&!z.heal))setTimeout(()=>voxHurt(ga),360);   /* v845: la figura de cubitos se pone roja */if(!far)bbMelee(fx.m,to[0],to[1],col,dx<0,fx.sz,wa,wd);try{(b.dHp0-b.dHp1>7?sfx.strong:sfx.clash)()}catch(_){}}else{try{lightRise(to[0],to[1],0x5dff8a)}catch(_){}cellFlash(to[0],to[1],0x40ff80)}
      hits.forEach((z,i)=>setTimeout(()=>{const p=z.w==='a'?fr:to;floatText(p[0],p[1],z.txt,z.heal?'#5dff8a':'#ff4a3a');if(z.w==='a')cellFlash(fr[0],fr[1],0xff2a20);
        try{z.heal?sfx.heal():(z.w==='a'?b.ac:b.dc)==='red'?sfx.hitRed():sfx.hitBlue()}catch(_){}},i*360))}
    if(gd&&d0&&gd.parent&&!h&&e>=HIT&&e<HIT+500){const f=(1-(e-HIT)/500)*.12;gd.position.set(d0.x+(Math.random()-.5)*f+dx/dl*f*.6,d0.y,d0.z+(Math.random()-.5)*f+dz/dl*f*.6);dh=true}
    else if(dh&&gd&&d0){gd.position.copy(d0);dh=false}
    if(e>=END){if(ga&&a0)ga.position.copy(a0);if(gd&&d0)gd.position.copy(d0);BBRUN=false;animating=false;try{render()}catch(_){}return false}
    return true})}
let prevPos={};
// seguir con la cámara la carta que acaba de mover el rival y volver después
// cámara fija: encuadra todo el tablero desde tu lado, sin girar, sin zoom y sin seguir al rival
const CFK=MOVIL?'lgc:camfixm':'lgc:camfix',CAMK=MOVIL?'lgc:camom':'lgc:camo',CAMD=MOVIL?{fov:65,zoom:.8,tilt:1.047,view:null}:{fov:32,zoom:1,tilt:.92,view:null};   /* 8-dic-2026 (lo pidió David): en el móvil la cámara se guarda aparte (no va con la cuenta) y por defecto 65°, 80 %, 60° de inclinación (antes 50°; con 60 % de distancia se cortaba el tablero) */
let camFix=(()=>{try{const v=localStorage.getItem(CFK);return v===null?MOVIL:v==='1'}catch(e){return MOVIL}})();   /* en el móvil, cámara fija por defecto */
let CAMO=(()=>{try{return Object.assign({...CAMD},JSON.parse(localStorage.getItem(CAMK)||'{}'))}catch(e){return{...CAMD}}})();
function camoSave(){try{localStorage.setItem(CAMK,JSON.stringify(CAMO))}catch(e){}}
/* v714 (lo pidió David): con la cámara fija, si la última fila (o la primera) queda tapada por la barra de abajo o la de arriba,
   la vista sube/baja y, si no cabe, se aleja un poco, hasta que se vean todas las casillas enteras. Vale también con la vista guardada y el zoom. */
/* v804 (lo pidió David): con el turno y los avisos arriba a la izquierda y los puntos y botones abajo a la izquierda (body.cornui),
   la cámara fija usa casi toda la altura de la pantalla y deja libre solo la columna de la izquierda: el tablero se ve más cerca. */
function uiBox(){const vw=innerWidth,vh=innerHeight,top=document.querySelector('.top,.topbar'),bot=document.querySelector('.bottom'),hn=document.querySelector('.hint'),
    side=document.querySelector('.side'),sr0=side&&side.offsetParent?side.getBoundingClientRect():null,sr=!MOVIL&&sr0&&sr0.width<vw*.5?sr0:null/* móvil: el panel va encima del tablero, pequeño, y no lo mueve *//* pantalla estrecha: el panel va abajo a lo ancho, no quita columna */,x1=sr?sr.left-14:vw-14,hb=hn&&hn.offsetParent?hn.getBoundingClientRect().bottom+8:0;
  if(!document.body.classList.contains('cornui'))return{x0:14,x1,y0:Math.max((top?top.getBoundingClientRect().bottom:60)+30,hb),y1:(bot&&bot.offsetParent?bot.getBoundingClientRect().top:vh-80)-8};
  const hs=document.body.classList.contains('hassb'),y0=VERT()?Math.max(40,...['.turn','.icons','.hint','#sb'].map(q=>{const e=document.querySelector(q);if(!e)return 0;const r=e.getBoundingClientRect();if(!r.height)return 0;return q==='.hint'?r.top+80:r.bottom}))+6/* 9-dic-2026 (lo pidió David): el aviso cuenta siempre con 80 px de alto (antes su alto de verdad: al tocar una carta el texto crecía y el tablero se movía un poco) *//* PRUEBA (8-dic-2026): móvil en vertical, el tablero empieza debajo del turno, el aviso y el marcador */:(hs?5:(top?top.getBoundingClientRect().bottom:60)+6)+CAM_CM;   /* v809: deshecho lo de v808 (la vista queda como en v806) */
  return{x0:14,x1,y0,y1:vh-5-CAM_CM-(VERT()?175:0)}}   /* PRUEBA (8-dic-2026): móvil en vertical, 175 px libres debajo del tablero para la ficha de información */   /* v805: casi al ras de arriba y abajo; v812: ~1 cm más de margen */
const CAM_CM=MOVIL?0:38;   /* en el móvil sin margen extra: la pantalla es pequeña */
   /* v812 (lo pidió David): la cámara fija deja ~1 cm (38 px) más libre arriba y abajo */
/* recuadros de las esquinas (en coordenadas -1..1) que el tablero no debe tapar */
function uiRects(){if(!document.body.classList.contains('cornui'))return[];const vw=innerWidth,vh=innerHeight,L=[];
  for(const e of[document.querySelector('.hint'),document.querySelector('.topbar .turn')])   /* v805: los botones de abajo ya no alejan la vista (el tablero va al ras de abajo) */
    if(e&&e.offsetParent!==null){const r=e.getBoundingClientRect();
    if(r.width&&r.left<vw*.3){const ah=e.classList.contains('hint'),rb=ah?r.top+80:r.bottom,rr=ah?Math.max(r.right,r.left+250):r.right;   /* 13-dic-2026 (lo pidió David): el aviso cuenta siempre con 80 px de alto y 250 de ancho; si no, al elegir una carta cambiaba su texto y el tablero se movía */
      L.push({a:(r.left-6)/vw*2-1,b:(rr+10)/vw*2-1,c:1-(rb+6)/vh*2,d:1-(r.top-6)/vh*2})}}return L}
function uiOver(cam,pts,R){cam.updateMatrixWorld();const q=[pts[0],pts[1],pts[3],pts[2]].map(p=>p.clone().project(cam)),inQ=(x,y)=>{let sg=0;for(let i=0;i<4;i++){const A=q[i],B=q[(i+1)%4],c=(B.x-A.x)*(y-A.y)-(B.y-A.y)*(x-A.x);if(c===0)continue;const g=c>0?1:-1;if(sg&&g!==sg)return false;sg=g}return true};
  for(const r of R){if([[r.b,r.c],[r.b,r.d],[r.a,r.c],[r.a,r.d]].some(([x,y])=>inQ(x,y)))return true;if(q.some(v=>v.x>=r.a&&v.x<=r.b&&v.y>=r.c&&v.y<=r.d))return true}return false}
function camKeep(V){if(MOVIL&&S&&S.phase==='setup')return;   /* móvil al colocar: se enfoca tu mitad, no todo el tablero */const{cam,ctr}=R3;const s=V==='red'?-1:1;
  const fF=RAPM&&FIELD,ra=fF?fF.r0:0,rb=fF?fF.r1:ROWS-1,ca=fF?fF.c0:0,cb=fF?fF.c1:COLS-1;
  const pts=[[ra-.5,ca-.5],[rb+.5,ca-.5],[ra-.5,cb+.5],[rb+.5,cb+.5]].map(([r,c])=>{const w=W(r,c);return new THREE.Vector3(w.x,0,w.z)});
  const vh=innerHeight,{y0,y1}=uiBox(),Tt=1-y0/vh*2,B=1-y1/vh*2,m=.01;
  if(Tt-B<.3)return;
  const fwd=new THREE.Vector3(0,0,-s),box=()=>{cam.updateMatrixWorld();let c=9,d=-9;for(const p of pts){const q=p.clone().project(cam);c=Math.min(c,q.y);d=Math.max(d,q.y)}return{c,d}};
  /* v806 (lo pidió David): durante la partida (cornui) también ACERCA la vista (antes solo alejaba): así, con una vista guardada,
     el tablero llega casi al ras de arriba y abajo. Para si el tablero ya no cabría de ancho. */
  if(document.body.classList.contains('cornui')){const{x0,x1}=uiBox(),vw=innerWidth,wMax=(x1-x0)/vw*2*.98;
    const bx=()=>{cam.updateMatrixWorld();let a=9,b=-9,c=9,d=-9;for(const p of pts){const q=p.clone().project(cam);a=Math.min(a,q.x);b=Math.max(b,q.x);c=Math.min(c,q.y);d=Math.max(d,q.y)}return{a,b,c,d}};
    for(let i=0;i<120;i++){const k=bx();if(k.d-k.c>=(Tt-B)*.95||k.b-k.a>=wMax)break;cam.position.sub(ctr.target).multiplyScalar(.98).add(ctr.target);cam.lookAt(ctr.target)}}
  for(let i=0;i<60;i++){const k=box();
    if(k.d-k.c>Tt-B-2*m){cam.position.sub(ctr.target).multiplyScalar(1.03).add(ctr.target);cam.lookAt(ctr.target);continue}
    const ey=k.c<B+m?B+m-k.c:k.d>Tt-m?Tt-m-k.d:0;if(Math.abs(ey)<.002)break;
    const sh=fwd.clone().multiplyScalar(-ey*cam.position.distanceTo(ctr.target)*.55);cam.position.add(sh);ctr.target.add(sh);cam.lookAt(ctr.target)}}
/* PRUEBA (lo pidió David, 8-dic-2026): móvil en vertical = tablero visto desde arriba, plano, como un rectángulo */
function VERT(){return typeof MOVIL!=='undefined'&&MOVIL&&innerHeight>innerWidth}
function fixCam(V){const{cam,ctr}=R3;const s=V==='red'?-1:1;const VT=VERT();try{GSTRIPS.forEach(o=>o.visible=!VT)}catch(e){}
  if(CAMO.view&&!VT&&!(MOVIL&&S&&S.phase==='setup')){   /* móvil: al colocar no se usa la vista guardada, se acerca a tu mitad */const v=CAMO.view;if(cam.fov!==v.fov){cam.fov=v.fov;cam.updateProjectionMatrix()}cam.position.set(v.p[0]*s,v.p[1],v.p[2]*s);ctr.target.set(v.t[0]*s,v.t[1],v.t[2]*s);cam.lookAt(ctr.target);try{camKeep(V)}catch(e){}ctr.maxDistance=80;ctr.enabled=false;try{cemFog()}catch(e){}return}
  {const fv=VT?30:CAMO.fov;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}}
  const fF=RAPM&&FIELD,ca=fF?fF.c0:0,cb=fF?fF.c1:COLS-1;let ra=fF?fF.r0:0,rb=fF?fF.r1:ROWS-1;
  /* móvil, al colocar: solo la mitad del tablero de tu lado, más cerca (todo el tablero se veía diminuto encima de la bandeja de cartas) */
  if(MOVIL&&S&&S.phase==='setup'){const h=Math.ceil((rb-ra+1)/2);if(W(rb,ca).z*s>W(ra,ca).z*s)ra=rb-h+1;else rb=ra+h-1}
  const pts=[[ra-.5,ca-.5],[rb+.5,ca-.5],[ra-.5,cb+.5],[rb+.5,cb+.5]].map(([r,c])=>{const w=W(r,c);return new THREE.Vector3(w.x,0,w.z)});
  const mid=pts.reduce((a,p)=>a.add(p),new THREE.Vector3()).multiplyScalar(.25),A=VT?1.56:CAMO.tilt,dir=new THREE.Vector3(0,Math.sin(A),Math.cos(A)*s);
  // zona libre de la pantalla (sin la barra de arriba, el panel derecho ni la barra de abajo), en coordenadas -1..1
  const vw=innerWidth,vh=innerHeight,{x0,x1,y0,y1}=uiBox();
  const L=x0/vw*2-1,Rr=x1/vw*2-1,Lf=-1+28/vw*2,Rf=1-28/vw*2,Tt=1-y0/vh*2,B=1-y1/vh*2,cy=(Tt+B)/2,hw=(Rr-L)/2,hh=(Tt-B)/2;
  const box=()=>{cam.updateMatrixWorld();let a=9,b=-9,c=9,d=-9;for(const p of pts){const q=p.clone().project(cam);a=Math.min(a,q.x);b=Math.max(b,q.x);c=Math.min(c,q.y);d=Math.max(d,q.y)}return{a,b,c,d}};
  const right=new THREE.Vector3(s,0,0),fwd=new THREE.Vector3(0,0,-s);
  let d=8,off=new THREE.Vector3();
  for(;d<140;d+=.25){cam.position.copy(mid).addScaledVector(dir,d);cam.lookAt(mid);const k=box();if((k.b-k.a)/2<=hw*.92&&(k.d-k.c)/2<=hh*(document.body.classList.contains('cornui')?.985:.82))break}
  if(!VT)d*=CAMO.zoom;
  // centrado en la pantalla; solo se aparta si el panel lateral taparía el tablero
  const cxOf=k=>Math.min(0,Rr-(k.b-k.a)/2);
  // desplaza el encuadre para que el tablero quede en el centro de la zona libre
  for(let i=0;i<80;i++){const k=box(),ex=cxOf(k)-(k.a+k.b)/2,ey=cy-(k.c+k.d)/2;if(Math.abs(ex)<.002&&Math.abs(ey)<.002)break;
    const sc=d*.3;   /* v804: antes .55 y el encuadre rebotaba de lado a lado sin centrarse */off.addScaledVector(right,-ex*sc).addScaledVector(fwd,-ey*sc);cam.position.copy(mid).add(off).addScaledVector(dir,d);cam.lookAt(mid.clone().add(off))}
  {const R=uiRects();for(let i=0;i<60&&R.length&&uiOver(cam,pts,R);i++){d*=1.02;cam.position.copy(mid).add(off).addScaledVector(dir,d);cam.lookAt(mid.clone().add(off))}}   /* v804: se aleja solo si tapa los recuadros de las esquinas */
  ctr.target.copy(mid).add(off);try{camKeep(V)}catch(e){}ctr.maxDistance=80;ctr.enabled=false;try{cemFog()}catch(e){}
  if(VT){cam.updateMatrixWorld();let mb=0;for(const p of pts){const q=p.clone().project(cam);mb=Math.max(mb,(1-q.y)/2*innerHeight)}document.documentElement.style.setProperty('--tabB',Math.round(mb)+'px')}}   /* PRUEBA (8-dic-2026): borde de abajo del tablero en la pantalla; la ficha de información del móvil en vertical va justo debajo */
function camPanel(){let el=document.getElementById('campan');if(el){el.remove();return}
  el=document.createElement('div');el.id='campan';el.className='glass';document.body.appendChild(el);
  const draw=()=>{el.innerHTML=`<div class="cph">Cámara</div>
    <button id="cpsave" class="btn-gold">Guardar punto de vista</button>
    <div class="cpn">${CAMO.view?'Usando tu vista guardada (cámara fija).':'Mueve la cámara con clic derecho (cámara libre) y pulsa guardar.'}</div>
    ${CAMO.view?'<button id="cpdel">Borrar vista guardada</button>':''}
    <label>Campo de visión <b>${CAMO.fov}°</b><input type="range" id="cpfov" min="20" max="65" step="1" value="${CAMO.fov}"></label>
    <label>Distancia <b>${Math.round(CAMO.zoom*100)}%</b><input type="range" id="cpzoom" min="60" max="160" step="2" value="${Math.round(CAMO.zoom*100)}"></label>
    <label>Inclinación <b>${Math.round(CAMO.tilt*57.3)}°</b><input type="range" id="cptilt" min="35" max="85" step="1" value="${Math.round(CAMO.tilt*57.3)}"></label>
    <div class="cpn">Distancia, visión e inclinación ajustan la cámara fija automática.</div>
    <div class="row"><button id="cpreset">Por defecto</button><button id="cpx">Cerrar</button></div>`;
    const apply=()=>{camoSave();if(camFix&&R3&&curV)fixCam(curV);draw()};
    el.querySelector('#cpsave').onclick=()=>{if(!R3)return;const s=curV==='red'?-1:1,c=R3.cam.position,t=R3.ctr.target;
      CAMO.view={p:[c.x*s,c.y,c.z*s],t:[t.x*s,t.y,t.z*s],fov:R3.cam.fov};if(!camFix){camFix=true;ls.set(CFK,'1');R3.side=null}apply();render();toast('Punto de vista guardado: la cámara se queda ahí.')};
    const d=el.querySelector('#cpdel');if(d)d.onclick=()=>{CAMO.view=null;apply()};
    const live=(id,f)=>{const i=el.querySelector(id);i.oninput=()=>{f(+i.value);CAMO.view=null;camoSave();if(!camFix){camFix=true;ls.set(CFK,'1');if(R3)R3.side=null;render()}if(R3&&curV)fixCam(curV);i.previousElementSibling.textContent=id==='#cpfov'?CAMO.fov+'°':id==='#cpzoom'?Math.round(CAMO.zoom*100)+'%':Math.round(CAMO.tilt*57.3)+'°'};i.onchange=draw};
    live('#cpfov',v=>CAMO.fov=v);live('#cpzoom',v=>CAMO.zoom=v/100);live('#cptilt',v=>CAMO.tilt=v/57.3);
    el.querySelector('#cpreset').onclick=()=>{CAMO={...CAMD};apply()};
    el.querySelector('#cpx').onclick=()=>el.remove()};
  draw()}
let follow=(()=>{try{return localStorage.getItem('lgc:follow')!=='0'}catch(e){return true}})();
function followCard(r,c){
  if(!R3||camFix||R3.fly&&R3.fly.on)return;const{cam,ctr}=R3,w=W(r,c);
  const prev=R3.follow;const p0=prev?prev.p0.clone():cam.position.clone(),t0v=prev?prev.t0v.clone():ctr.target.clone();
  const t1=new THREE.Vector3(w.x,0,w.z),dir=p0.clone().sub(t0v).normalize();
  const p1=t1.clone().addScaledVector(dir,6.5);p1.y=Math.max(p1.y,3.5);
  ctr.enabled=false;R3.follow={p0,t0v,p1,t1};
}
// vida, ataque y habilidades de cada carta
const MOVE=t=>(T[t].fixed?'No se mueve':t==='Sz'?'Hasta 3 casillas en línea recta o diagonal, atravesando cartas, objetos y muros':t==='Wp'?'Vuela hasta 3 casillas en línea recta o diagonal, por encima de cartas y obstáculos':MVN[t]?`Hasta ${MVN[t]} casillas en línea recta o diagonal`:FLY[t]?`Vuela hasta ${FLY[t]} casillas en línea recta o diagonal, por encima de cartas y obstáculos`:['Kd','De','Ed','Sx'].includes(t)?'Hasta 2 casillas en línea recta o diagonal':t==='Db'?'Hasta 4 casillas en línea recta o diagonal':t==='Dr'?'Hasta 3 casillas en línea recta o diagonal':t==='La'?'Hasta 6 casillas en línea recta o diagonal':['Sc','Va','Nb'].includes(t)?'Hasta 2 casillas en línea recta o diagonal':t==='Nx'?'Hasta 3 casillas en línea recta o diagonal, atravesando cartas':t==='G'?'Varias casillas en línea recta o diagonal':t==='A'?'Hasta 6 casillas en línea recta o diagonal':t==='D'?'Hasta 3 casillas en línea recta o diagonal':t==='Es'?'Hasta 3 casillas en línea recta o diagonal, atravesando cartas':t==='BE'?'Vuela hasta 3 casillas en línea recta o diagonal, por encima de las cartas':'1 casilla en cualquier dirección, también en diagonal')+(T[t].fixed?'':'. Ataca solo en línea recta (no en diagonal)');
const ABDESC={
  manticora:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Aguijón</b><span class="ad">Daño base. Veneno +2 y lo empuja 1 casilla.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Cola venenosa</b><span class="ad">Cuando recibe daño, el enemigo que se lo hizo recibe veneno +2.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  medusa:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mirada de Medusa</b><span class="ad">Ataca al enemigo y a los enemigos pegados a su izquierda y derecha. Dado 1–3: +1 · 4–6: +2. Veneno +1 a todos los atacados.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Petrificar</b><span class="ad">Dado 2, 4 o 6: +2 y lo petrifica (no se mueve ni ataca en su próximo turno). Dado 1, 3 o 5: +1 y explota todos sus venenos: pierde tanta vida como cargas tenga.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  quimera:'<div class="ab"><span class="ak">Pasiva</span><b>Tres vidas</b><span class="ad">Tiene que morir 3 veces. Cada vez que pierde una vida vuelve con toda la vida.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Zarpazo de la Quimera</b><span class="ad">Daño base. Dado 1–2: veneno +1 · 3–4: lo empuja 1 casilla · 5–6: golpea también a los enemigos pegados a él.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Desgaste</b><span class="ad">Cada vida perdida reduce su daño base en 2.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  naga:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2, 3 o 4 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Cura tóxica</b><span class="ad">A 4 casillas o menos: cura a un aliado (dado 1–3: +3 · 4–6: +5) y le pone Tóxico.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Resurrección</b><span class="ad">1 vez por partida: revive a un aliado caído con toda su vida y le pone Tóxico.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  lamia:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2, 3 o 4 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Veneno / Toque tóxico</b><span class="ad">A 4 casillas o menos: veneno +1 a un enemigo, o Tóxico y bendición a un aliado.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Estallido de veneno</b><span class="ad">A 4 casillas o menos: explota todos los venenos de un enemigo; pierde tanta vida como cargas tenga.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  pantera:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Garra venenosa</b><span class="ad">Dado 1–3: +1 · 4–6: +2. Veneno +1 y sangrado +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Salto venenoso</b><span class="ad">A 2 o 3 casillas en línea recta, contra un enemigo envenenado: carga sobre él, +2 de daño y lo empuja 1 casilla.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  basilisco:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mordisco</b><span class="ad">Dado 1–3: +1 · 4–6: +2. Veneno +1 y sangrado +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Aliento del Basilisco</b><span class="ad">+2 de daño. Sangrado +1 y veneno +2.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  aracne:'<div class="ab"><span class="ak">Especial</span><b>Alcance</b><span class="ad">Ataca a 1 o 2 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Picadura</b><span class="ad">Dado 1–3: +1 · 4–6: +2. Veneno +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Salto de Aracne</b><span class="ad">A 3 casillas o menos: salta sobre el enemigo, +2 de daño y área ácida bajo el enemigo (veneno +2, dura 3 turnos), sin réplica.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  wyvern:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca hasta 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Plaga</b><span class="ad">Daño base. Dado 1–3: veneno +1 · 4–6: veneno +3.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Áreas venenosas</b><span class="ad">A 3 casillas o menos: crea 2 áreas ácidas, en la casilla elegida y en la de detrás (veneno +2, duran 3 turnos).</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  oso:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Zarpazo pútrido</b><span class="ad">Dado 1–3: +2 · 4–6: +3. Veneno +1 y sangrado +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Rugido pútrido</b><span class="ad">+2 de daño. Sangrado +2 y veneno +2.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  salamandra:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Lengua tóxica</b><span class="ad">Daño base y veneno +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Paso de la Salamandra</b><span class="ad">Se mueve hasta 3 casillas atravesando enemigos, objetos y muros. A cada enemigo que atraviesa le hace su daño base y veneno +1.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  rataX:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Explosiva</b><span class="ad">Cuando ataca o la atacan, explota y se destruye: 10 de daño y veneno +1 al enemigo y a las cartas enemigas pegadas a ella. Sus aliados pegados reciben Tóxico.</span></div><div class="ab"><span class="ak">Especial</span><b>Área de veneno</b><span class="ad">Al morir deja un área de veneno en su casilla durante 3 turnos: los enemigos que lo pisen reciben veneno +2 y tus cartas de la Naturaleza Tóxica, Tóxico.</span></div><div class="ab"><span class="ak">Facción</span><b>Naturaleza Tóxica</b><span class="ad">No le afectan los venenos.</span></div>',
  gmaestre:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Furia del Maestre</b><span class="ad">Dado 1–3: +1 · 4–6: +2. Además marca al enemigo. Se acumula turno a turno (máximo +5) y vale para todos sus golpes y réplicas. Al llegar a +5 se reinicia al empezar tu próximo turno.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Estandarte</b><span class="ad">Los aliados a 3 casillas o menos de él (también en diagonal) hacen +1 de daño, con golpes, habilidades y réplicas. A él no le afecta.</span></div>',
  elemental:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe elemental</b><span class="ad">Dado 1–3: suma el número del dado al daño · 4–6: +2 y congela al enemigo (no se mueve ni atacan en su próximo turno).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Bola de fuego</b><span class="ad">2 de daño al objetivo y a sus lados (izquierda y derecha). Dado 1–3: quemadura +1 · 4–6: deja áreas de fuego en esas casillas (quemadura +2).</span></div>',
  monje:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Salto sanador</b><span class="ad">A 4 casillas o menos: salta detrás de un aliado y lo cura, o se cura a sí mismo sin saltar. Dado 1–2 = +2 · 3–4 = +3 · 5–6 = +4.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Resurrección</b><span class="ad">1 vez por partida: revive a un aliado caído junto a él, con toda su vida.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Aura de sanación</b><span class="ad">Al empezar cada turno tuyo, cura +1 a los aliados a 4 casillas o menos.</span></div>',
  sacerdotisa:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2, 3 o 4 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Marca de luz / Bendición</b><span class="ad">A 4 casillas o menos: marca a un enemigo y quemadura +1 o bendice a un aliado (se cura +1 cada turno y se le quitan los estados negativos).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Juicio de luz</b><span class="ad">A 4 casillas o menos, contra un enemigo marcado: le quita la marca, le hace 3 de daño y cura +3 a tu aliado más cercano a él.</span></div>',
  inquisidor:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca hasta 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Marca del Inquisidor</b><span class="ad">Dado 1–3: +1 · 4–6: +2. Marca al enemigo.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Disparo sagrado</b><span class="ad">+2 de daño. Si estaba marcado, le quita la marca y hace 3 de daño a los enemigos pegados a él.</span></div>',
  mguerrero:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe marcado</b><span class="ad">Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +4. Marca al enemigo.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Cambio marcado</b><span class="ad">A 3 casillas o menos, contra un enemigo marcado: os cambiáis de sitio y le golpeas con +2 de daño, sin réplica.</span></div>',
  ballestero:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca hasta 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Virote marcado</b><span class="ad">Dado 1–3: golpe normal · 4–6: +1. Marca al enemigo.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Remate</b><span class="ad">+1 de daño. Si estaba marcado y se queda con 3 de vida o menos, lo destruye.</span></div>',
  guardian:'<div class="ab"><span class="ak">Especial</span><b>Alcance</b><span class="ad">Ataca a 1 o 2 casillas en línea recta.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Castigo del templo</b><span class="ad">Al terminar cada turno tuyo, golpea a los enemigos a 3 casillas o menos (también en diagonal): 1 de daño, o 2 si están marcados.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Inquebrantable</b><span class="ad">No le afecta ningún efecto negativo (sangrado, quemadura, maldición, marca, aturdimiento ni control).</span></div>',
  alquimista:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Frasco marcador</b><span class="ad">+1 de daño. Marca al enemigo y a los enemigos pegados a él.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Mezcla volátil</b><span class="ad">Dado 1–3: +1 por cada enemigo marcado pegado al objetivo · 4–6: +1 y golpea también a los enemigos pegados al objetivo.</span></div>',
  caballeroA:'<div class="ab"><span class="ak">Especial</span><b>Jinete</b><span class="ad">Se mueve hasta 8 casillas en línea recta o diagonal.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Carga del Alba</b><span class="ad">+1 de daño por cada carta enemiga pegada al enemigo golpeado (sin contarlo a él).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Escolta</b><span class="ad">Úsala antes de mover al Caballero y elige a un aliado pegado que no se haya movido este turno. Después mueve al Caballero: el aliado elegido puede moverse gratis tantas casillas como se haya movido el Caballero.</span></div>',
  redimido:'<div class="ab"><span class="ak">Pasiva</span><b>Sangre limpia</b><span class="ad">No le afecta el sangrado.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe redimido</b><span class="ad">Dado 1–3: +2 de daño y marca al enemigo. Dado 4–6: +1 de daño y, si el enemigo ya estaba marcado, le quita la marca y se cura +3.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Redención</b><span class="ad">Cuando recibe daño, queda bendecido.</span></div>',
  caballeroD:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Furia del Jinete</b><span class="ad">Con 10 de vida o menos, todo su daño se duplica.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mandato Dracónico</b><span class="ad">Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3. Si el objetivo está quemado, +1 más.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Grito del Dragón</b><span class="ad">Los dragones aliados a 3 casillas o menos: su siguiente golpe hace +1 y pone quemadura 1.</span></div>',
  viajero:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Aliento Abisal</b><span class="ad">Línea recta de 2 casillas: 2 de daño a cada enemigo y crea 2 áreas de fuego en esas casillas (quemadura +2 a quien esté dentro, entre o la cruce; duran 3 turnos). Sin réplica.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Vuelta al Abismo</b><span class="ad">1 vez cada 4 turnos tuyos. Golpea con dado +1 / +2 / +3 (con réplica). Si sobrevive, se hunde en el abismo: nadie puede tocarlo. En tu próximo turno eliges dónde aterriza (a 3 casillas o menos, no pegado al orbe rival): 2 de daño a los enemigos a 2 casillas o menos. Ese turno descansa.</span></div>',
  sombria:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Ataque en Picado</b><span class="ad">1 vez cada 2 turnos tuyos. +2 y quemadura 2; después queda en el aire hasta tu próximo turno: no se la puede atacar ni dañar con áreas.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Vuelo Rasante</b><span class="ad">Vuela gratis en línea recta hasta 3 casillas sobre las cartas: cada enemigo cruzado recibe 2 de daño y quemadura 2.</span></div>',
  ceniza:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1 o 2 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Cenizas</b><span class="ad">+1 y quemadura +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Áreas de fuego</b><span class="ad">A 3 casillas o menos: crea 2 áreas de fuego, en la casilla elegida y en la de detrás (quemadura +2, duran 3 turnos).</span></div>',
  sanadorD:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Sanación</b><span class="ad">Cura a un aliado (o a sí mismo) a 4 casillas (también en diagonal): +2 / +4 / +6.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Resurrección</b><span class="ad">1 vez por partida: revive una carta caída con toda su vida.</span></div>',
  benditoD:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Maldición / Bendición</b><span class="ad">A 4 casillas. Enemigo Maldición +1. Aliado Bendición +1</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Revelación</b><span class="ad">Dado 2, 4 o 6: descubre al enemigo que elijas. Salga lo que salga, cura +3 a tu aliado más debilitado.</span></div>',
  wyrm:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Escamas</b><span class="ad">Cada golpe que recibe hace 1 menos (no afecta a quemadura ni sangrado).</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mordisco</b><span class="ad">Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Coletazo</b><span class="ad">3 de daño al objetivo y a los enemigos de sus lados, y los empuja 1 casilla hacia atrás. Sin réplica.</span></div>',
  devora:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Devorar Llamas</b><span class="ad">+1 por cada quemadura del objetivo (máx. +4): se las quita y el Devorallamas se cura lo mismo.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Estallido Abisal</b><span class="ad">Cada enemigo quemado a 2 casillas o menos recibe el doble de daño que quemaduras tenga y después le quita todas las quemaduras.</span></div>',
  jinetel:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Carga en Picado</b><span class="ad">Vuela en línea recta hasta un enemigo a 2–3 casillas y lo golpea con dado +1 / +2 / +3. Si recorre 3 casillas o más, quemadura 1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Ensarte</b><span class="ad">+3 y quemadura 1 al objetivo y al enemigo que tenga justo detrás.</span></div>',
  jinetea:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Flecha Ígnea</b><span class="ad">+1. Dado 4–6: además quemadura 1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Lluvia de Fuego</b><span class="ad">Un enemigo a 3 casillas o menos: su casilla y las 2 de sus lados: daño base y quemadura 1 a cada enemigo.</span></div>',
  cria:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Vuelo</b><span class="ad">Se mueve por encima de cartas y obstáculos si es posible.</span></div><div class="ab"><span class="ak">Especial</span><b>Explosión ígnea</b><span class="ad">Al chocar hace 7 de daño y muere (si le atacan, también explota). Quemadura 1 a los enemigos a 2 casillas o menos.</span></div>',
  draco:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1 o 2 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Escupitajo</b><span class="ad">Dado: 1–3 = +1 · 4–6 = quemadura 1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Llamarada</b><span class="ad">2 de daño y quemadura 1 al objetivo y a los enemigos de sus lados. Sin réplica.</span></div>',
  escuderoD:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe de Escudo</b><span class="ad">Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Muro de Escamas</b><span class="ad">Elige un aliado pegado: el siguiente golpe que reciba lo recibe el Escudero, con −2 de daño.</span></div>',
  sectario:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Disparo Ígneo</b><span class="ad">Daño base y deja un área de fuego en la casilla del enemigo (quemadura +2, dura 3 turnos).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Ofrenda</b><span class="ad">Pierde 3 de vida: un dragón aliado a 3 casillas o menos se cura +5 y su siguiente golpe hace +1.</span></div>',
  brasa:'<div class="ab"><span class="ak">Pasiva</span><b>Brasas</b><span class="ad">No le afecta la quemadura (tampoco las áreas de fuego). Cada vez que pasa por un área de fuego gana Brasas durante 3 turnos: quien la golpee recibe quemadura +1.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Picotazo</b><span class="ad">+1. Dado 4–6: además quemadura 1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Avivar</b><span class="ad">Los enemigos ya quemados a 3 casillas o menos: quemadura +1.</span></div>',
  dracula:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mordisco</b><span class="ad">Sangrado +2.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Banquete de sangre</b><span class="ad">Cada enemigo con sangrado a 3 casillas o menos (también en diagonal) le cura +1; después les quita 1 sangrado.</span></div>',
  reina:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Sanación nocturna</b><span class="ad">Cura a un aliado a 4 casillas (también en diagonal). Cuenta tus aliados vivos con «Vampiro» en el nombre. Dado 1–3: cura 7 menos 1 por cada uno · 4–6: cura 3 más 1 por cada uno vivo (mínimo 1).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Resurrección</b><span class="ad">1 vez por partida: revive a un aliado junto a Drácula (o junto a ella si revive a Drácula).</span></div>',
  sucubo:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Sangrado / Bendición</b><span class="ad">A 4 casillas. Enemigo: sangrado +1. Aliado: bendición +1 y le quita los estados negativos.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Atracción</b><span class="ad">Golpe normal. Dado 2, 4 o 6: atrae al enemigo y lo coloca detrás de ella.</span></div>',
  anciano:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1 o 2 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Sangría</b><span class="ad">+1 de daño. Dado 1–3: sangrado +1 · 4–6: sangrado +3.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Estallido de sangre</b><span class="ad">Los enemigos a 2 casillas o menos reciben el doble de los sangrados que tengan; después se quitan.</span></div>',
  brujo:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca a 1, 2 o 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Golpe mental</b><span class="ad">Dado 1–3: +1 · 4–6: +2. Si el objetivo está marcado, suma además el número del dado.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Control mental</b><span class="ad">A 3 casillas o menos (también en diagonal), solo contra un enemigo marcado. Dado 2, 4 o 6: controlas esa carta durante este turno; puede atacar a sus propios aliados y usar sus 2 habilidades gratis. Si falla, le hace 5 de daño.</span></div>',
  hibrido:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Garra</b><span class="ad">Dado 1–2: sangrado +1 · 3–4: +1 y sangrado +1 · 5–6: +2 y sangrado +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Carga</b><span class="ad">A 3 casillas en línea recta: si el enemigo sangra, salta junto a él y golpea con +3 (le quita 1 sangrado).</span></div>',
  fanatico:'<div class="ab"><span class="ak">Especial</span><b>Explosión de sangre</b><span class="ad">Al chocar hace 8 de daño y muere. Pone sangrado +1 a los enemigos a 2 casillas o menos.</span></div>',
  alfa:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Colmillo del alfa</b><span class="ad">Dado 1–2: sangrado +1 · 3–4: +1 y sangrado +1 · 5–6: +2 y sangrado +2.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Manada</b><span class="ad">Llama hasta 2 licántropos aliados que estén a 3 casillas o menos y los coloca a su izquierda y derecha (si no cabe, detrás).</span></div>',
  licantropo:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mordida</b><span class="ad">Dado 1–3: sangrado +1 · 4–6: +1 y sangrado +1.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Barrido</b><span class="ad">Golpe normal. Dado 1–3: sangrado +1 · 4–6: sangrado +2 al objetivo y a los enemigos pegados a sus lados.</span></div>',
  necrofago:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Hambre</b><span class="ad">Dado al atacar: +1 / +2 / +3.</span></div><div class="ab"><span class="ak">Habilidad 2 · Pasiva</span><b>Devorar</b><span class="ad">Si tras su golpe el enemigo se queda con 3 de vida o menos, lo devora (muere sin devolver el golpe) y el Necrófago se cura por completo.</span></div>',
  noctis:'<div class="ab"><span class="ak">Pasiva</span><b>Paso nocturno</b><span class="ad">Mueve hasta 3 casillas atravesando cartas: −3 a cada enemigo y +2 a cada aliado.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Noche de sangre</b><span class="ad">Este turno, los rivales que atraviese también reciben sangrado +1.</span></div>',
  acechador:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Zarpazo</b><span class="ad">Dado 1–3: +1 y empuja 1 casilla · 4–6: +2 y empuja 2 casillas.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Acecho</b><span class="ad">Si ataca por la espalda: dado 5–6 lo mata de un golpe (no al orbe); si no, +2 y sangrado +1.</span></div>',
  noble:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Dominio</b><span class="ad">Dado 1–3: +1 y sangrado +1 · 4–6: +2 y el rival no puede moverse ni atacar su próximo turno.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Sacrificio</b><span class="ad">Pierde la mitad de su vida y da +2 de daño y sangrado +2 este turno a sí mismo o a un aliado. Si esa carta mata, el Noble se cura al máximo.</span></div>',

  recluta:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Embestida</b><span class="ad">Dado al atacar: +1 / +1 / +2 de daño.</span></div>',
  escudero:'<div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Escudo</b><span class="ad">Reduce el golpe que le devuelven: −1 / −2 / −3.</span></div>',
  lancero:'<div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Perforar</b><span class="ad">Golpea también al enemigo que esté justo detrás con 1 de daño.</span></div>',
  cazadora:'<div class="ab"><span class="ak">Especial</span><b>Tiro corto</b><span class="ad">Ataca a 1 o 2 casillas en línea recta.</span></div>',
  curandera:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Sanar</b><span class="ad">Cura a un aliado pegado: +1 / +2 / +3.</span></div>',
  sombra:'<div class="ab"><span class="ak">Especial</span><b>Paso sombrío</b><span class="ad">Mueve hasta 3 casillas en línea recta o diagonal y atraviesa cartas.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Empuje</b><span class="ad">Golpe de 2 sin réplica y empuja al rival hasta 2 casillas.</span></div>',
  picaro:'<div class="ab"><span class="ak">Especial</span><b>Ágil</b><span class="ad">Mueve hasta 4 casillas en línea recta o diagonal.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Crítico</b><span class="ad">Dado 6: mata de un golpe (no al orbe). Si no, golpe normal.</span></div>',
  perro:'<div class="ab"><span class="ak">Pasiva</span><b>Manada</b><span class="ad">+1 de ataque si tiene un aliado pegado.</span></div>',
  subdito:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Arrebato</b><span class="ad">Dado al atacar: +1 / +2 / +3 de daño.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Idiotizado</b><span class="ad">Si saca un 1 en el dado, falla el golpe.</span></div>',
  aldeano:'<div class="ab"><span class="ak">Pasiva</span><b>Asustadizo</b><span class="ad">Con 3 de vida o menos, no se atreve a atacar.</span></div>',
  larva:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mordisco infecto</b><span class="ad">El objetivo pierde 1 de vida al empezar sus turnos durante 2 turnos.</span></div>',
  rata:'<div class="ab"><span class="ak">Especial</span><b>Escurridiza</b><span class="ad">Mueve hasta 2 casillas en línea recta o diagonal.</span></div>',
  dragon:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Furia del dragón</b><span class="ad">Dado: 1–2 = +0 (falla) · 3–4 = +2 · 5–6 = +4 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Fuego del dragón</b><span class="ad">7 de daño a 1 o 2 casillas en línea recta, sin réplica.</span></div><div class="ab"><span class="ak">Especial</span><b>Vuelo</b><span class="ad">Vuela hasta 3 casillas por encima de las cartas. Sobre aliados no les hace nada; sobre rivales les quita 3 y el vuelo cuesta 2 puntos.</span></div>',
  comandante:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Mandato</b><span class="ad">Dado al atacar: +1 / +2 / +3 de daño.</span></div><div class="ab"><span class="ak">Pasiva</span><b>Furia</b><span class="ad">Con 10 de vida o menos, todo su daño se duplica.</span></div>',
  paladin:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Vigor</b><span class="ad">Golpe con su daño base y se cura: dado 1–3 = +3 · 4–6 = +6.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Escolta</b><span class="ad">Úsala antes de mover al Caballero y elige a un aliado pegado que no se haya movido este turno. Después mueve al Caballero: el aliado elegido puede moverse gratis tantas casillas como se haya movido el Caballero.</span></div>',
  capitan:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Furia</b><span class="ad">Dado al atacar: +1 / +2 / +4 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Llamada</b><span class="ad">Trae a un aliado a 3 casillas o menos (también en diagonal) junto a él: delante, si no a los lados, si no detrás.</span></div>',
  soldado:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Embestida</b><span class="ad">Dado al atacar: +1 / +2 / +3 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Escudo</b><span class="ad">Reduce el golpe que le devuelven: −2 / −4 / −6.</span></div>',
  guerrero:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Embestida</b><span class="ad">Dado al atacar: +1 / +2 / +3 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Desafío</b><span class="ad">Dado +1 / +2 y golpea también al enemigo de detrás (hasta 2 en línea).</span></div>',
  mago:'<div class="ab"><span class="ak">Especial</span><b>Ataque a distancia</b><span class="ad">Ataca hasta 3 casillas en línea recta.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Bola de fuego</b><span class="ad">Suma el dado entero al ataque (+1 a +6).</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Teletransporte</b><span class="ad">Cambia su sitio con un aliado o un rival descubierto a 3 casillas o menos.</span></div>',
  orden:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Orden real</b><span class="ad">Dado +1 / +2 / +3 y nadie le devuelve el golpe.</span></div>',
  carga:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Carga</b><span class="ad">Dado al atacar: +1 / +2 / +3 de daño.</span></div>',
  fe:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Furia</b><span class="ad">Dado al atacar: +1 / +2 / +3 de daño.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Escudo</b><span class="ad">Reduce el golpe que le devuelven: −1 / −2 / −3.</span></div>',
  desactiva:'<div class="ab"><span class="ak">Especial</span><b>Desactivador</b><span class="ad">Desactiva runas y explosivos sin recibir daño. Abre los cofres del centro (1 punto).</span></div><div class="ab"><span class="ak">Especial</span><b>Asalto al orbe</b><span class="ad">Su ataque al orbe enemigo hace 15 (2 puntos, 1 vez por turno).</span></div>',
  asesino:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Crítico</b><span class="ad">Dado 5 o 6: mata de un golpe. Si no, golpe normal.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Sigilo</b><span class="ad">Golpe de 3 sin réplica; se oculta y puede volver a moverse.</span></div>',
  espectro:'<div class="ab"><span class="ak">Pasiva</span><b>Paso del alma</b><span class="ad">Atraviesa cartas: −3 a cada enemigo y +2 a cada aliado que cruza.</span></div><div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Empuje</b><span class="ad">Golpe de 3 sin réplica y empuja al rival hasta 2 casillas.</span></div>',
  bruja:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Maldición / Bendición</b><span class="ad">A 4 casillas. Enemigo Maldición +1. Aliado Bendición +1</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Revelación</b><span class="ad">Dado 2, 4 o 6: descubre al enemigo que elijas. Salga lo que salga, cura +3 a tu aliado más debilitado.</span></div>',
  sana:'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Sanación</b><span class="ad">Cura a un aliado (o a sí mismo) a 4 casillas (también en diagonal): +2 / +4 / +6.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Resurrección</b><span class="ad">1 vez por partida: revive una carta caída con toda su vida.</span></div>',
  arco:'<div class="ab"><span class="ak">Especial</span><b>Flecha</b><span class="ad">Su daño base hasta 3 casillas en línea recta. Solo otro arquero la devuelve.</span></div><div class="ab"><span class="ak">Especial</span><b>Daga</b><span class="ad">Pegado al rival: 4 de daño, con réplica.</span></div><div class="ab"><span class="ak">Habilidad 2 · 2 puntos</span><b>Lluvia de flechas</b><span class="ad">A hasta 3 casillas: el rival, sus dos lados y las 3 de detrás (6 casillas). Su daño base a cada uno, sin réplica.</span></div>',
  explota:'<div class="ab"><span class="ak">Especial</span><b>Explosión</b><span class="ad">Al chocar hace 12 de daño y muere. Si le atacan, también explota.</span></div>'
};
const MP=(h,col)=>col?String(h).replace(/(\d+)( puntos?)/g,`<b class="mp ${col}">$1</b>$2`):h;
const DESC2=(t,col)=>typeof legDesc==='function'&&legDesc(t,col)?legDesc(t,col):col==='ena'&&t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa Enana</b><span class="ad">Cuando la atacan se destruye y destruye a quien la golpea (salvo el desactivador). Al destruirse da Boost a los aliados a 2 casillas.</span></div>':col==='bos'&&t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa del Bosque</b><span class="ad">Cuando la atacan se destruye y destruye a quien la golpea (salvo el desactivador). Al destruirse da Vínculo a los aliados a 2 casillas.</span></div>':col==='crm'&&t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa Carmesí</b><span class="ad">Se destruye al recibir daño y destruye a quien la golpee. Marca a los enemigos pegados y da Evasión a los aliados pegados.</span></div>':col==='fur'&&t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa Guerrera</b><span class="ad">Se destruye al recibir daño y destruye a quien la golpee. Al destruirse hace 1 de daño a todas las cartas (aliadas y enemigas) a 2 casillas o menos.</span></div>':col==='tox'&&t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa Tóxica</b><span class="ad">Explota y destruye a quien la ataque, salvo al desactivador rival. Al explotar pone Tóxico a los aliados pegados a ella.</span></div>':col==='alb'&&t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa de Luz</b><span class="ad">Destruye a quien la ataque y se destruye, salvo al desactivador rival. Al destruirse revive a un aliado caído al azar (no legendario) con la mitad de vida, donde estaba la runa.</span></div>':col==='drg'&&t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa del Dragón</b><span class="ad">Huevo de dragón negro. Destruye a quien lo ataque y se rompe, salvo al desactivador rival (que lo apaga sin que explote). Al romperse explota: quemadura 1 a los enemigos a 2 casillas o menos.</span></div>':col==='drg'&&t==='D'?MP(DESC20('D')+'<div class="ab"><span class="ak">Habilidad 1 · 1 punto</span><b>Puñal Ardiente</b><span class="ad">+1. Dado 4–6: además quemadura 1.</span></div>',col):t==='B'&&col==='pac'?'<div class="ab"><span class="ak">Especial</span><b>Runa de sangre</b><span class="ad">Destruye a quien la ataque y se destruye, salvo al desactivador rival. Al destruirse cura +2 a todos los aliados (+3 si son vampiros).</span></div>':MP(DESC20(t)+lopDesc(t,col),col),DESC20=t=>ABDESC[T[t].ab]||(t==='B'?'<div class="ab"><span class="ak">Especial</span><b>Runa</b><span class="ad">Destruye a quien la ataque, salvo al desactivador rival. Vuelve a ocultarse.</span></div>':'<div class="ab"><span class="ak">Especial</span><b>Orbe</b><span class="ad">30 de vida. No se mueve ni devuelve golpes.</span></div><div class="ab"><span class="ak">Especial</span><b>Derrota</b><span class="ad">Si llega a 0, pierdes la partida.</span></div>');
// Alt: ver la versión del bando contrario de cada carta (para aprender sus equivalencias)
let ALTV=false,ALTP=0;
addEventListener('keydown',e=>{if(e.key==='Alt'){e.preventDefault();if(!ALTV&&mode&&S&&!animating){ALTV=true;ALTP=performance.now();altRefresh()}}});
addEventListener('keyup',e=>{if(e.key==='Alt'){e.preventDefault();if(ALTV){ALTV=false;ALTP=performance.now();altRefresh()}}});
addEventListener('blur',()=>{if(ALTV){ALTV=false;altRefresh()}});
function altRefresh(){inspK=null;if(typeof render==='function')render();const el=document.getElementById('insp');if(el&&el.classList.contains('on')&&lastInsp)showInsp(lastInsp[0],lastInsp[1]);
  document.body.classList.toggle('altv',ALTV)}
let lastInsp=null;
// inspector de carta: arriba a la izquierda, carta grande y nítida con su ficha debajo
const BIGIMG={};
function bigImg(t,col,hp,back,fr,peek){fr=advFr(col,fr);const k=back?'b'+col:t+col+(hp==null?'':'h'+hp)+fr;if(BIGIMG[k])return BIGIMG[k];if(peek)return'';   /* peek: solo si ya está hecha (compendio, que las va haciendo poco a poco) */
  try{const src=back?backTex(col).image:faceTex(t,col,hp,fr).image;return BIGIMG[k]=src.toDataURL('image/webp',.92)}catch(e){return''}}
let inspK=null;
// área bajo una carta: la carta grande de la izquierda se ve envuelta en una nube del color del área
const poolOf=p=>{if(!p||typeof S==='undefined'||!S||!S.pools)return null;const pl=S.pools[p.r+','+p.x];return pl&&POOLK[pl.k]?pl.k:null};
function poolCloudHTML(p){const k=poolOf(p);if(!k)return'';const rgb=POOLK[k].col.map(v=>Math.round(Math.min(1,v)*255)).join(',');
  if(!document.getElementById('poolcss')){const st=document.createElement('style');st.id='poolcss';st.textContent='@keyframes pcl{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.045) rotate(2deg)}}.icl{position:absolute;inset:-34px -30px;border-radius:50px;pointer-events:none;z-index:0;filter:blur(15px);animation:pcl 4.5s ease-in-out infinite}.ic>img.icm{position:relative;z-index:1}';document.head.appendChild(st)}
  const c=a=>`rgba(${rgb},${a})`;
  return `<div class="icl" title="Sobre un ${POOLK[k].n.toLowerCase()}" style="background:radial-gradient(circle at 15% 10%,${c(1)},transparent 42%),radial-gradient(circle at 90% 25%,${c(1)},transparent 42%),radial-gradient(circle at 10% 90%,${c(1)},transparent 42%),radial-gradient(circle at 88% 95%,${c(1)},transparent 42%),${c(.85)}"></div>`}
let AREAN=-1,STHOLD=null;
// espera a que acabe la animación del combate (y un respiro) antes de lanzar fn
const afterBattle=(fn,extra=350)=>{const w=()=>animating?setTimeout(w,120):setTimeout(fn,extra);w()};
function showInsp(r,c){
  let el=document.getElementById('insp');if(!el){el=document.createElement('div');el.id='insp';el.className='insp';document.getElementById('slot3d').appendChild(el)}
  if(r==null||!S){el.classList.remove('on');inspK=null;lastInsp=null;return}
  lastInsp=[r,c];
  const V=viewer();let t=null,col=null,p=null,hidden=false,gd=null;
  /* v814 (lo pidió David): showInsp('grave',d) = ficha de una carta del cementerio */
  if(r==='grave'){gd=c;t=gd.t;col=!ADV&&gd.sk||gd.c}else if(S.phase==='setup'){t=draft[r+','+c];col=V}else{p=S.board.find(q=>q.r===r&&q.x===c);if(!p){el.classList.remove('on');return}col=p.ctl?p.ctl.o:p.c;t=p.t;hidden=p.c!==V&&!p.rv&&S.phase!=='over'}
  if(!t){el.classList.remove('on');return}
  if(ALTV&&!hidden)col=other(col);
  let afr;if(gd)afr=advFr(gd.c);else if(p&&p.sk&&!hidden){afr=advFr(p.ctl?p.ctl.o:p.c);col=p.sk}else if(!ADV&&(p||S.phase==='setup')){afr=advFr(p?p.ctl?p.ctl.o:p.c:V);col=FV(col)}
  const hp=p?HP(p):T[t].hp,used=usedOf(p),key=[t,col,hp,hidden,used,p&&p.st,p&&p.stn,p&&p.bl,p&&p.mk,p&&p.zz,p&&p.bf,p&&p.ctl&&p.ctl.n,p&&p.c,p&&p.qm,p&&p.qmN,p&&p.bb,p&&p.mt,p&&p.mtN,poolOf(p),p&&p.blN,p&&p.mkN,p&&p.sgN,p&&p.qd,p&&p.kh,p&&p.gb,p&&p.df,p&&p.dfN,p&&p.air,p&&p.gd,p&&p.gr,p&&p.ob,p&&p.slT,teamHex(p?p.c:V),gd?'grave'+gd.c:''].join();
  if(key!==inspK){inspK=key;
    const img=bigImg(t,col,p?FHP(p):hp<T[t].hp?hp:undefined,hidden,afr);
    el.className='insp '+col;el.style.setProperty('--tc',col==='red'?'#ff2a1a55':'#8fc8ff55');
    const seen=p&&p.c===V&&p.rv&&S.phase!=='over';
    const os=gd?gd.c:p?p.ctl?p.ctl.o:p.c:V,gh=teamHex(os);el.style.setProperty('--gc',gh||'transparent');
    el.innerHTML=`<div class="iown">${ownerName(os)}${p&&p.ctl?' · 🧠 controlada':''}</div><div class="ic">${poolCloudHTML(p)}<img class="icm" src="${img}" alt=""${gh?` style="box-shadow:0 0 0 3px ${gh},0 0 26px ${gh};border-radius:14px"`:''}>${seen?`<img class="ieye" src="${eyeMat().map.image.toDataURL()}" alt="El rival conoce esta carta" title="El rival ya conoce esta carta">`:''}${used.map((k,i)=>`<img class="ibdg ${k}" src="${badgeMat(k).map.image.toDataURL()}" alt="${BADGE_TXT[k]}" title="${BADGE_TXT[k]}">`).join('')}${p&&!hidden?`<div class="ihpst">${[['bleed',p.bl,`Sangrado ${p.bl}: pierde ${p.bl} de vida al empezar cada turno suyo`],['bossb',p.bb?(p.bbA||1):0,`Premio del Demonio del Caos: +${p.bbA||1} de ataque`],['mtb',p.mt?2:0,'Martirio de Gruznak: +2 de ataque'],['burn',p.qm,`Quemadura ${p.qm}: pierde ${p.qm} de vida al empezar cada turno suyo`],['air',p.air?1:0,'En el aire: no se la puede atacar'],['guard',p.gd?1:0,'Protegida por el Muro de Escamas'],['seal',SEALED(p)?1:0,'Sellada: su quemadura no se puede quitar'],[p.st,p.st?p.stn||1:0,p.st==='curse'?`Maldita: pierde ${p.stn||1} cada turno`:`Bendecida: se cura ${p.stn||1} cada turno`],['mark',p.mk,'Marcada por el Brujo mentalista'],['stun',p.zz,'Aturdida: no puede moverse ni atacar'],['ctl',p.ctl?1:0,'Controlada por el Brujo mentalista'],['vn',p.vn,`Veneno ${p.vn}: al moverse o ser empujada pierde ${p.vn} de vida (dura 3 turnos)`],['tx',p.tx?1:0,'Tóxico: quien le pegue cuerpo a cuerpo recibe veneno +1 (dura 3 turnos)'],['br',p.br?1:0,'Brasas: quien le golpee recibe quemadura +1 (dura 3 turnos)'],['qlv',p.t==='Qt'?(p.lv??2)+1:0,`Le quedan ${(p.lv??2)+1} de 3 vidas`],['fr',p.fr?1:0,'Frenesí: +1 de daño y −2 de daño recibido (dura 3 turnos)'],['im',p.im?1:0,'Inmortalidad: un contraataque no lo puede matar, se queda con 1 de vida (dura 3 turnos)'],['ev',p.ev?1:0,'Evasión: su golpe no recibe réplica (dura 3 turnos)'],['ec',p.ec?1:0,'Evasión Carmesí: sin réplica y no se le puede atacar hasta que acabe el próximo turno enemigo'],['sc',p.sc?1:0,'Sobrecarga: +3 de daño hasta que empiece su próximo turno'],['en',p.en?1:0,'Enraizado: no puede moverse durante su próximo turno'],['vk',p.vk?1:0,'Vínculo: el daño y la curación que recibe se reparten con los aliados con Vínculo a 2 casillas o menos'],['ctr',(legCtr(p)||[0])[0],(legCtr(p)||['',''])[1]],['dfm',p.df?1:0,'Muralla de escudo: su daño lo recibe el Defensor Enano (dura 3 turnos)'],['eq',p.eq?1:0,'Boost: se mueve 1 casilla más (dura 3 turnos, no se acumula)']].filter(z=>z[0]&&z[1]).map(([k,n,tt])=>{const t=(k==='bossb'||k==='mtb')?0:stT(p,k);return `<span style="position:relative;display:block"><img src="${stMat(k,n,(k==='bossb'||k==='mtb')?stT(p,k):0).map.image.toDataURL()}" alt="" title="${tt}">${t?`<b style="position:absolute;left:46px;top:50%;transform:translateY(-50%);color:#fff;font:700 18px Georgia,serif;text-shadow:0 0 3px #000,0 0 3px #000,0 0 3px #000;white-space:nowrap">${t}t.</b>`:""}</span>`}).join('')}</div>`:''}</div><div class="ip">`+(hidden?
      `<div class="in">Carta oculta</div><div class="is">Ejército ${DELA(ADV?CN[col]:FACN[col]||CN[col])}</div><div class="idiv"></div><div class="it">No sabes qué carta es. Atácala para descubrirla.</div>`:
      `<div class="in">${nameHTML(t,col)}</div><div class="is">Ejército ${DELA(ADV?CN[col]:FACN[col]||CN[col])}${TANK(t)?' · Tanque':''}</div><div class="idiv"></div>
      <div class="ist"><span class="a">⚔ ${t==='B'?'Mortal':ATKP(t,p)}</span><span class="h">♥ ${t==='B'?'—':(gd?0:hp)+' / '+T[t].hp}</span></div>${gd?'<div class="inote">💀 Destruida: está en el cementerio.</div>':''}
      <div class="il">Habilidades</div><div class="it">${DESC2(t,col)}</div>
      <div class="il">Movimiento</div><div class="it">${MOVE(t)}.</div>${p&&p.c===V&&p.rv?'<div class="inote">👁 El rival ya conoce esta carta.</div>':''}${used.map(k=>`<div class="inote">${k==='mv'?'🚫 Ya se movió este turno.':'🚫 Ya atacó este turno.'}</div>`).join('')}${p&&!hidden&&p.bl?`<div class="inote">🩸 Sangrado ${p.bl}: pierde ${p.bl} de vida al empezar cada turno suyo.</div>`:''}${p&&!hidden&&p.mk?'<div class="inote">🎯 Marcado por el Brujo mentalista.</div>':''}${p&&!hidden&&p.qm?`<div class="inote">🔥 Quemadura ${p.qm}: pierde ${p.qm} de vida al empezar cada turno suyo. Se apaga en ${p.qmN||3} turno${(p.qmN||3)>1?'s':''} suyo${(p.qmN||3)>1?'s':''} si no la vuelven a quemar.${SEALED(p)?' 🔒 Sellada: no se puede quitar.':''}</div>`:''}${p&&!hidden&&p.air?'<div class="inote">🪽 En el aire: no se la puede atacar ni dañar con áreas hasta su próximo turno.</div>':''}${p&&!hidden&&p.gd?'<div class="inote">🛡 Muro de Escamas: el siguiente golpe que reciba lo recibe el Escudero.</div>':''}${p&&!hidden&&p.gr?'<div class="inote">🐉 Grito del Dragón: su siguiente golpe hace +1 y quema.</div>':''}${p&&!hidden&&p.ob?'<div class="inote">🩸 Ofrenda: su siguiente golpe hace +1.</div>':''}${p&&!hidden&&p.rs?'<div class="inote">🪽 Vuelo Rasante preparado: su próximo vuelo daña a quien cruce.</div>':''}${p&&p.ctl?`<div class="inote">🧠 Controlada por el Brujo mentalista: vuelve con su dueño ${p.ctl.n>1?'al acabar el próximo turno del que la controla':'al acabar este turno'}.</div>`:''}${p&&!hidden&&p.zz?'<div class="inote">💫 Aturdido: no puede moverse ni atacar en su próximo turno.</div>':''}${p&&!hidden&&p.bf?'<div class="inote">🩸 +5 de daño este turno (Sacrificio).</div>':''}${p&&p.st?`<div class="inote">${p.st==='curse'?`☠ Maldita: pierde ${p.stn||1} de vida al empezar cada turno suyo.`:`✚ Bendecida: se cura ${p.stn||1} al empezar cada turno suyo.`}</div>`:''}${p&&p.sh?'<div class="inote">Guardia activa: el próximo golpe que reciba hace 0.</div>':''}${p&&p.inC?`<div class="inote">En su castillo: ${p.k||0} de 3 turnos.</div>`:''}`)+`</div>`}
  el.classList.add('on');
}
function tipHTML(r,c){
  if(!S)return null;const V=viewer();let t=null,col=null,hidden=false,p=null;
  if(S.phase==='setup'){t=draft[r+','+c];col=V}
  else{p=S.board.find(q=>q.r===r&&q.x===c);if(!p)return null;col=p.c;t=p.t;hidden=p.c!==V&&!p.rv&&S.phase!=='over'}
  if(!t)return null;
  const head=`<div class="ct-h ${col}"><b>${hidden?'Carta oculta':N(t,col)}</b><small>Ejército ${DELA(ADV?CN[col]:FACN[col]||CN[col])}</small></div>`;
  if(hidden)return head+`<p class="ct-p">No sabes qué carta es. Atácala para descubrirla.</p>`;
  const hp=p?HP(p):T[t].hp;
  return head+`<div class="ct-s"><span><i class="a">⚔</i>Ataque <b>${t==='B'?'Mortal':ATKP(t,p)}</b></span><span><i class="h">♥</i>Vida <b>${t==='B'?'—':hp+' / '+T[t].hp}</b></span></div>
    <div class="ct-l">Habilidades</div><div class="ct-p">${DESC2(t,col)}</div>
    <div class="ct-l">Movimiento</div><p class="ct-p">${MOVE(t)}.</p>${TANK(t)?'<p class="ct-n">Tipo tanque: mucha vida.</p>':''}`;
}
// icono del ojo (carta tuya que el rival ya conoce)
let EYEMAT=null;
const HALOTX={};
function orbHalo(col){const red=col==='red';
  if(!HALOTX.t){const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
    const gr=g.createRadialGradient(128,128,40,128,128,128);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.42,'rgba(255,255,255,.95)');gr.addColorStop(.62,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.fillRect(0,0,256,256);HALOTX.t=new THREE.CanvasTexture(cv)}
  const grp=new THREE.Group(),c=red?0xff2a1a:0x4aa8ff;
  const mk=(sz,y,op)=>{const m=new THREE.MeshBasicMaterial({map:HALOTX.t,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
    const q=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),m);q.rotation.x=-Math.PI/2;q.position.y=y;q.renderOrder=5;return q};
  const a=mk(2.1,.03,.9),b=new THREE.Sprite(new THREE.SpriteMaterial({map:HALOTX.t,color:c,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));
  b.scale.set(1.9,2.3,1);b.position.y=.55;grp.add(a,b);
  // sin luz real: añadir/quitar luces obliga a recompilar todos los materiales y daba un tirón
  const L={intensity:0};
  // el halo no debe interceptar los clics (antes agrandaba la zona de clic del orbe y tapaba las casillas de alrededor)
  a.raycast=b.raycast=()=>{};grp.userData.noPick=1;
  a.onBeforeRender=()=>{const t=performance.now()/1000,k=.5+.5*Math.sin(t*3.2),f=grp.userData.fade==null?1:grp.userData.fade;a.material.opacity=(.55+.45*k)*f;b.material.opacity=(.3+.35*k)*f;L.intensity=(.8+1.2*k)*f;a.scale.setScalar(1+.08*k)};
  return grp}
/* v795 (lo pidió David): la Magia carmesí (Jin y Kaede) se ve como el orbe del dibujo de Jin: bola de cristal con un remolino
   oscuro dentro que gira, borde rojo brillante, reflejo y halo; flota y late sobre su casilla (la mancha del suelo sigue) */
function mgOrbTex(){if(R3.mgTx)return R3.mgTx;const S2=256,C=S2/2,mk=()=>{const cv=document.createElement('canvas');cv.width=cv.height=S2;return[cv,cv.getContext('2d')]};
  /* 1) cuerpo con remolino (gira) */
  const[c1,g]=mk();g.save();g.beginPath();g.arc(C,C,C-6,0,7);g.clip();
  let gr=g.createRadialGradient(C,C,4,C,C,C-6);gr.addColorStop(0,'#16000a');gr.addColorStop(.45,'#4a0010');gr.addColorStop(.8,'#9a0a1c');gr.addColorStop(1,'#ff3040');g.fillStyle=gr;g.fillRect(0,0,S2,S2);
  const spiral=(a0,w,col,blur,arms)=>{g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=blur;g.lineCap='round';
    for(let k=0;k<arms;k++){g.beginPath();for(let t=0;t<=1;t+=.02){const a=a0+k*Math.PI*2/arms+t*4.2,r=8+t*(C-14),x=C+Math.cos(a)*r,y=C+Math.sin(a)*r*.92;if(t===0)g.moveTo(x,y);else g.lineTo(x,y)}g.lineWidth=w;g.stroke()}};
  spiral(0,16,'rgba(8,0,4,.75)',14,3);spiral(.35,7,'rgba(30,0,12,.8)',6,3);
  g.globalCompositeOperation='lighter';spiral(.9,3,'rgba(255,60,80,.55)',10,3);spiral(1.4,1.5,'rgba(255,170,180,.45)',6,3);
  gr=g.createRadialGradient(C,C,0,C,C,40);gr.addColorStop(0,'rgba(255,60,90,.55)');gr.addColorStop(1,'rgba(255,0,40,0)');g.fillStyle=gr;g.fillRect(0,0,S2,S2);
  for(let n=0;n<40;n++){const a=Math.random()*7,r=Math.random()*(C-20);g.fillStyle=`rgba(255,${120+Math.random()*100|0},140,${.3+Math.random()*.5})`;g.beginPath();g.arc(C+Math.cos(a)*r,C+Math.sin(a)*r,Math.random()*1.8+.4,0,7);g.fill()}
  g.restore();
  /* 2) cristal: borde que brilla, reflejo arriba a la izquierda y brillo abajo (no gira) */
  const[c2,h]=mk();gr=h.createRadialGradient(C,C,C*.7,C,C,C);gr.addColorStop(0,'rgba(255,40,60,0)');gr.addColorStop(.72,'rgba(255,40,60,.35)');gr.addColorStop(.9,'rgba(255,120,130,.95)');gr.addColorStop(.97,'rgba(255,60,80,.5)');gr.addColorStop(1,'rgba(255,0,40,0)');
  h.fillStyle=gr;h.fillRect(0,0,S2,S2);
  h.save();h.translate(C-38,C-46);h.rotate(-.6);gr=h.createRadialGradient(0,0,2,0,0,34);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.5,'rgba(255,220,225,.35)');gr.addColorStop(1,'rgba(255,200,210,0)');h.fillStyle=gr;h.scale(1.6,.75);h.beginPath();h.arc(0,0,34,0,7);h.fill();h.restore();
  h.strokeStyle='rgba(255,190,200,.55)';h.lineWidth=3;h.lineCap='round';h.beginPath();h.arc(C,C,C-20,2.1,2.9);h.stroke();
  R3.mgTx=[new THREE.CanvasTexture(c1),new THREE.CanvasTexture(c2)];return R3.mgTx}
function magiaOrb(r,c){orbHalo('red');const grp=new THREE.Group(),w=W(r,c);grp.position.set(w.x,0,w.z);grp.userData.noPick=1;
  const[t1,t2]=mgOrbTex(),SM=(map,o,add)=>new THREE.SpriteMaterial({map,transparent:true,opacity:o,depthWrite:false,...(add?{blending:THREE.AdditiveBlending}:{})});
  const body=new THREE.Sprite(SM(t1,1)),glass=new THREE.Sprite(SM(t2,1,1)),halo=new THREE.Sprite(SM(HALOTX.t,.6,1));halo.material.color.set(0xe0001e);
  body.scale.set(.7,.7,1);glass.scale.set(.72,.72,1);halo.scale.set(1.5,1.5,1);
  const ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:HALOTX.t,color:0xff1a40,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.02;
  const top=new THREE.Group();top.add(halo,body,glass);grp.add(top,ring);
  halo.renderOrder=7;body.renderOrder=8;glass.renderOrder=9;ring.renderOrder=7;for(const o of[body,glass,halo,ring])o.raycast=()=>{};
  const ph=(r*7+c*3)%6;
  body.onBeforeRender=()=>{const t=performance.now()/1000+ph,k=.5+.5*Math.sin(t*3);top.position.y=1.05+.07*Math.sin(t*1.6);body.material.rotation=-t*.9;
    const sc=.55*(1+.05*k);body.scale.set(sc,sc,1);glass.scale.set(sc*1.03,sc*1.03,1);halo.material.opacity=.3+.3*k;halo.scale.setScalar(1.05+.3*k);ring.material.opacity=.35+.35*k;ring.scale.setScalar(.8+.15*k)};
  return grp}
// insignias "ya se movió" / "ya atacó" (esquina de la calavera izquierda)
const BADGE={};
function usedOf(p){if(!p||!S||S.phase!=='play'||S.turn!==p.c||p.c!==curV)return[];const a=actedOf(S,p.id),o=[];if(a.mv&&S.freeMv!==p.id)o.push('mv');if(a.atk)o.push('atk');return o}
function badgeMat(k){if(BADGE[k])return BADGE[k];const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
  let gr=g.createRadialGradient(64,64,20,64,64,62);gr.addColorStop(0,'#1a1420');gr.addColorStop(1,'#08060c');g.fillStyle=gr;g.beginPath();g.arc(64,64,58,0,7);g.fill();
  g.strokeStyle='#d8b45a';g.lineWidth=5;g.beginPath();g.arc(64,64,56,0,7);g.stroke();
  const ivory='#f3ead6';g.fillStyle=ivory;g.strokeStyle=ivory;g.lineCap='round';
  if(k==='mv'){const foot=(x,y,rot)=>{g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.ellipse(0,4,7,12,0,0,7);g.fill();g.beginPath();g.ellipse(0,-14,5.5,6,0,0,7);g.fill();
      for(const[tx,ty,tr]of[[-6,-24,2.4],[-1.5,-26.5,2.6],[3.5,-25.5,2.3],[7.5,-22,2]]){g.beginPath();g.arc(tx,ty,tr,0,7);g.fill()}g.restore()};
    foot(50,72,-.25);foot(78,56,.25)}
  else{const sw=(ang)=>{g.save();g.translate(64,64);g.rotate(ang);g.lineWidth=7;g.beginPath();g.moveTo(0,-36);g.lineTo(0,18);g.stroke();
      g.beginPath();g.moveTo(0,-42);g.lineTo(-4,-34);g.lineTo(4,-34);g.closePath();g.fill();g.fillStyle='#d8b45a';g.fillRect(-13,16,26,6);g.fillRect(-3,22,6,12);g.beginPath();g.arc(0,37,4.5,0,7);g.fill();g.restore()};
    sw(.72);sw(-.72)}
  g.strokeStyle='#d8261c';g.lineWidth=9;g.shadowColor='#000';g.shadowBlur=6;g.beginPath();g.arc(64,64,40,0,7);g.stroke();g.beginPath();g.moveTo(36,36);g.lineTo(92,92);g.stroke();
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;return BADGE[k]=new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true})}
// símbolo de maldición (calavera morada) o bendición (sol dorado) sobre la carta
const STMAT={};const stT=(p,k)=>{if(!p)return 0;if(k==='bleed')return p.bl?Math.max(1,3-(p.blN||0)):0;if(k==='burn')return p.qm?Math.max(1,p.qmN||3):0;if(k==='mark')return p.mk?Math.max(1,3-(p.mkN||0)):0;if(k==='stun')return p.zz?1:0;if(k==='vn')return p.vn?Math.max(1,3-(p.vnN||0)):0;if(k==='tx')return p.tx?Math.max(1,3-(p.txN||0)):0;if(k==='br')return p.br?Math.max(1,3-(p.brN||0)):0;if(k==='fr')return p.fr?Math.max(1,3-(p.frN||0)):0;if(k==='im')return p.im?Math.max(1,3-(p.imN||0)):0;if(k==='ev')return p.ev?Math.max(1,3-(p.evN||0)):0;if(k==='ec')return p.ec?1:0;if(k==='sc')return p.sc?1:0;if(k==='en')return p.en?Math.max(1,2-(p.enN||0)):0;if(k==='vk')return p.vk?Math.max(1,3-(p.vkN||0)):0;if(k==='ctr')return legT(p);if(k==='dfm')return p.df?Math.max(1,3-(p.dfN||0)):0;if(k==='eq')return p.eq?Math.max(1,3-(p.eqN||0)):0;if(k==='ctl')return p.ctl?p.ctl.n:0;if(k==='mtb')return p.mt?Math.max(1,2-(p.mtN||0)):0;if(k==='bossb')return p.bb?Math.max(1,p.bb-1):0;if(k==='curse'||k==='bless')return p.st===k?Math.max(1,p.sg===p.st+(p.stn||1)?3-(p.sgN||0):3):0;return 0};function stMat(k,n=1,t=0){const key=k+n+'_'+t;if(STMAT[key])return STMAT[key];const cv=document.createElement('canvas');cv.width=t>0&&k!=='bossb'&&k!=='mtb'?192:128;cv.height=128;const g=cv.getContext('2d');
  if(k==='bossb'||k==='mtb'){const c1='#ffb02a';let gr=g.createRadialGradient(64,64,10,64,64,62);gr.addColorStop(0,'#5a1006');gr.addColorStop(1,'#120406');g.fillStyle=gr;g.beginPath();g.arc(64,64,58,0,7);g.fill();
    g.strokeStyle=c1;g.lineWidth=5;g.shadowColor='#ff5a1a';g.shadowBlur=14;g.beginPath();g.arc(64,64,55,0,7);g.stroke();g.shadowBlur=0;
    g.save();g.translate(54,62);g.rotate(-.6);g.fillStyle='#f3e2b0';g.beginPath();g.moveTo(0,-40);g.lineTo(-6,-30);g.lineTo(-6,14);g.lineTo(6,14);g.lineTo(6,-30);g.closePath();g.fill();g.fillStyle=c1;g.fillRect(-15,14,30,6);g.fillRect(-3,20,6,13);g.beginPath();g.arc(0,36,5,0,7);g.fill();g.restore();
    g.font='900 40px Arial, Helvetica, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#000';g.strokeText('+'+n,90,94);g.fillStyle='#fff';g.fillText('+'+n,90,94);
    if(t>0){g.font='900 30px Arial, Helvetica, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#000';g.strokeText(t+'T',86,30);g.fillStyle='#ffe08a';g.fillText(t+'T',86,30)}
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;return STMAT[key]=new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true})}
  if(k==='bleed'||k==='mark'||k==='stun'||k==='ctl'||k==='burn'||k==='air'||k==='guard'||k==='seal'||k==='vn'||k==='tx'||k==='br'||k==='qlv'||k==='fr'||k==='im'||k==='ev'||k==='ec'||k==='sc'||k==='en'||k==='vk'||k==='ctr'||k==='eq'||k==='dfm'){const c1=k==='ctr'?'#ffd25a':k==='eq'||k==='dfm'?'#c8d0e0':k==='en'?'#8ad04a':k==='vk'?'#5ae0c0':k==='sc'?'#ffb020':k==='ev'?'#9ad8ff':k==='ec'?'#ff4a6a':k==='fr'?'#ff7a2a':k==='im'?'#ffe08a':k==='vn'||k==='tx'||k==='qlv'?'#7dff4a':k==='bleed'?'#ff2a4a':k==='burn'||k==='br'?'#ff8a2a':k==='air'?'#9ad8ff':k==='guard'?'#ffd25a':k==='seal'?'#c060ff':k==='mark'||k==='ctl'?'#c060ff':'#ffd25a';let gr=g.createRadialGradient(64,64,10,64,64,62);gr.addColorStop(0,'#2a060e');gr.addColorStop(1,'#08060c');
    g.fillStyle=gr;g.beginPath();g.arc(64,64,58,0,7);g.fill();g.strokeStyle=c1;g.lineWidth=5;g.shadowColor=c1;g.shadowBlur=14;g.beginPath();g.arc(64,64,55,0,7);g.stroke();g.shadowBlur=0;g.fillStyle=c1;g.strokeStyle=c1;
    if(k==='bleed'){g.beginPath();g.moveTo(54,30);g.bezierCurveTo(54,30,30,62,30,76);g.arc(54,76,24,Math.PI,0,true);g.bezierCurveTo(78,62,54,30,54,30);g.fill()}
    if(k==='mark'){g.lineWidth=6;g.beginPath();g.arc(64,64,30,0,7);g.stroke();g.beginPath();g.arc(64,64,12,0,7);g.fill();for(const[a,b2,c2,d2]of[[64,20,64,40],[64,88,64,108],[20,64,40,64],[88,64,108,64]]){g.beginPath();g.moveTo(a,b2);g.lineTo(c2,d2);g.stroke()}}
    if(k==='ctl'){g.font='64px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('🧠',64,68)}
    if(k==='burn'){g.beginPath();g.moveTo(62,20);g.bezierCurveTo(92,48,96,72,88,88);g.bezierCurveTo(80,104,46,106,38,90);g.bezierCurveTo(30,74,40,58,48,62);g.bezierCurveTo(46,46,56,36,62,20);g.fill()}
    if(k==='air'||k==='guard'||k==='seal'){g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='air'?'🪽':k==='guard'?'🛡':'🔒',64,68)}
    if(k==='vn'){g.beginPath();g.moveTo(64,24);g.bezierCurveTo(64,24,36,60,36,76);g.arc(64,76,28,Math.PI,0,true);g.bezierCurveTo(92,60,64,24,64,24);g.fill();g.fillStyle='#0a1a06';g.font='700 30px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('☠',64,80)}
    if(k==='tx'||k==='qlv'){g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='tx'?'☣':'♻',64,68)}
    if(k==='fr'||k==='im'){g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='fr'?'💢':'♾',64,68)}
    if(k==='sc'){g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('⚡',64,68)}
    if(k==='br'){g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('♨',64,68)}
    if(k==='eq'||k==='dfm'||k==='ctr'&&n===99){g.font='58px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='eq'?'🚀':k==='dfm'?'🛡':'⏳',64,68)}else if(k==='ctr'){g.font='900 64px Arial, Helvetica, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#000';g.strokeText(n,64,68);g.fillText(n,64,68)}
    if(k==='en'||k==='vk'){g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='en'?'🌿':'🔗',64,68)}
    if(k==='ev'||k==='ec'){g.font='60px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='ev'?'💨':'🌫',64,68)}
    if(k==='stun'){g.font='700 54px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Zz',64,66)}
    if(k==='bleed'||k==='burn'||k==='vn'||k==='qlv'){g.font='700 46px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#000';g.strokeText(String(n),90,94);g.fillStyle='#fff';g.fillText(String(n),90,94)}if(t>0){g.shadowBlur=0;g.font='700 54px Georgia, serif';g.textAlign='left';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#000';g.strokeText(t+'t.',132,66);g.fillStyle='#fff';g.fillText(t+'t.',132,66)}
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;return STMAT[key]=new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true})}
  const cu=k==='curse',c1=cu?'#b04cff':'#ffd25a';let gr=g.createRadialGradient(64,64,10,64,64,62);gr.addColorStop(0,cu?'#2a0a3a':'#3a2a06');gr.addColorStop(1,'#08060c');
  g.fillStyle=gr;g.beginPath();g.arc(64,64,58,0,7);g.fill();g.strokeStyle=c1;g.lineWidth=5;g.shadowColor=c1;g.shadowBlur=14;g.beginPath();g.arc(64,64,55,0,7);g.stroke();
  g.fillStyle=c1;if(cu){g.beginPath();g.ellipse(64,58,24,22,0,0,7);g.fill();g.fillRect(50,70,28,16);g.fillStyle='#120418';g.beginPath();g.arc(55,58,7,0,7);g.arc(73,58,7,0,7);g.fill();g.fillRect(56,78,4,8);g.fillRect(68,78,4,8)}
  else{g.beginPath();g.arc(64,64,17,0,7);g.fill();g.lineWidth=5;g.strokeStyle=c1;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(64+Math.cos(a)*25,64+Math.sin(a)*25);g.lineTo(64+Math.cos(a)*38,64+Math.sin(a)*38);g.stroke()}}
  if(n>1){g.shadowBlur=0;g.font='900 44px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#000';g.strokeText((cu?'−':'+')+n,92,98);g.fillStyle='#fff';g.fillText((cu?'−':'+')+n,92,98)}if(t>0){g.shadowBlur=0;g.font='700 54px Georgia, serif';g.textAlign='left';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#000';g.strokeText(t+'t.',132,66);g.fillStyle='#fff';g.fillText(t+'t.',132,66)}
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;return STMAT[key]=new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true})}
const BADGE_TXT={mv:'Esta carta ya se movió este turno',atk:'Esta carta ya atacó este turno'};
function eyeMat(){if(EYEMAT)return EYEMAT;const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
  let gr=g.createRadialGradient(64,64,20,64,64,62);gr.addColorStop(0,'#1a1420');gr.addColorStop(1,'#08060c');g.fillStyle=gr;g.beginPath();g.arc(64,64,58,0,7);g.fill();
  g.strokeStyle='#d8b45a';g.lineWidth=5;g.beginPath();g.arc(64,64,56,0,7);g.stroke();
  g.save();g.beginPath();g.moveTo(22,64);g.quadraticCurveTo(64,26,106,64);g.quadraticCurveTo(64,102,22,64);g.closePath();g.fillStyle='#f3ead6';g.fill();g.clip();
  gr=g.createRadialGradient(64,64,2,64,64,20);gr.addColorStop(0,'#ffe9a0');gr.addColorStop(.55,'#d8902a');gr.addColorStop(1,'#5a2a08');g.fillStyle=gr;g.beginPath();g.arc(64,64,19,0,7);g.fill();
  g.fillStyle='#120804';g.beginPath();g.ellipse(64,64,5,13,0,0,7);g.fill();g.restore();
  g.strokeStyle='#2a1a10';g.lineWidth=3;g.beginPath();g.moveTo(22,64);g.quadraticCurveTo(64,26,106,64);g.quadraticCurveTo(64,102,22,64);g.stroke();
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;return EYEMAT=new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true})}
function sync3D(V,setup,tgt,selId){
  if(!R3)return;const{dyn,cam,ctr}=R3;
  if(camFix){R3.side=V+'#fix';fixCam(V);requestAnimationFrame(()=>{if(camFix&&R3)fixCam(V)})}
  else if(R3.side!==V){R3.side=V;const s=V==='red'?-1:1;ctr.maxDistance=25;ctr.enabled=true;if(cam.fov!==42){cam.fov=42;cam.updateProjectionMatrix()}cam.position.set(0,19,17.5*s);ctr.target.set(0,0,s*1.2);if(FIELD&&FIELD.fila){/* campo muy pequeño de la historia: cámara más cerca y centrada en él */const p=W(FIELD.r0,FIELD.c0),q=W(FIELD.r1,FIELD.c1),cx=(p.x+q.x)/2,cz=(p.z+q.z)/2,k=.56;cam.position.set(cx,19*k,cz+17.5*s*k);ctr.target.set(cx,0,cz+s*.9)}ctr.update()}
  while(dyn.children.length)dyn.remove(dyn.children[0]);
  R3.selObj=null;
  const add=(geo,mat,r,c,y)=>{const m=new THREE.Mesh(geo,mat),w=W(r,c);m.rotation.x=-Math.PI/2;m.position.set(w.x,y,w.z);dyn.add(m);return m};
  const facingOf=col=>col==='red'?'-z':'+z';
  const newPos={};
  if(setup){
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inZone(V,r,c))add(TILE,MAT.zone,r,c,.01);
    for(const k in draft){const[r,c]=k.split(',').map(Number),p=cardStand(makePiece(draft[k],V,true,facingOf(V),false,undefined,FV(V))),w=W(r,c);p.position.set(w.x,0,w.z);p.userData.cell=[r,c];
      if(FIELD&&!inZone(V,r,c)){p.traverse(o=>{if(o.material){o.material=(Array.isArray(o.material)?o.material[0]:o.material).clone();o.material.transparent=true;o.material.opacity=.42;if(o.material.color)o.material.color.setRGB(1,.15,.12);if(o.material.emissive)o.material.emissive.setRGB(.6,0,0);o.material.depthWrite=false}})}
      dyn.add(p)}
  }else{
    if(S.last){add(TILE,MAT.last,S.last.from[0],S.last.from[1],.01);add(TILE,MAT.last,S.last.to[0],S.last.to[1],.01)}
    if(JEFON()&&(S.jefB||'dem')!==JEFB)jefSetBoss(S.jefB||'dem');   // partida recuperada: el Boss elegido
    if(JEFON()&&S.jefWarn&&S.jefWarn.cells&&S.phase==='play')for(const[r,x]of S.jefWarn.cells)add(TILE,jefWarnMat(),r,x,.02);   // modo Boss: casillas del Golpe demoledor avisado
    // cementerio
    const dead=S.dead||[],hide=(animating&&S.last?(S.last.nl||0):0)+(R3.graveHide||0),cnt={red:0,blue:0};
    dead.slice(0,dead.length-hide).forEach(d=>{const o=makePiece(d.t,d.c,true,facingOf(V),false,undefined,!ADV&&d.sk||d.c);o.userData.aura.visible=false;o.userData.grave=d;o.position.copy(gravePos(d.c,cnt[d.c]++));if(VERT())o.scale.setScalar(.6);dyn.add(o)});   /* v814: grave = carta del cementerio (su ficha al pasar el ratón o hacer clic) */
    for(const p of S.board){
      if(p.t==='Bo'&&p.id!=='bo0')continue;
      if(animating&&!BBRUN&&S.last&&p.r===S.last.to[0]&&p.x===S.last.to[1]&&p.t!=='Bo')continue;
      const show=p.c===V||p.rv||S.phase==='over',hp=HP(p);
      const lc=p.ctl?p.ctl.o:p.c;   /* v685: la carta controlada se sigue viendo como la de su dueño */
      const o=makePiece(p.t,lc,show,show?facingOf(V):facingOf(p.c),false,FHP(p),!ADV&&p.sk||lc),w=W(p.r,p.x);cardStand(o);
      if(ALTV&&show){const top=o.userData.flip.children[1];if(top)top.material=cardMat(faceTex(p.t,FV(other(lc)),FHP(p),advFr(lc)))}
      else if(p.sk&&p.sk!==lc&&show){const top=o.userData.flip.children[1];if(top)top.material=cardMat(faceTex(p.t,p.sk,FHP(p),advFr(lc)))}
      if(show&&!ALTV&&p.t!=='Bo'){const vk=voxKey(p.t,!ADV&&p.sk||lc);if(VOXK.has(vk))voxFig(o,vk,p)}   /* v822/v827: figura de cubitos si la carta la tiene (cartas.js) */
      o.position.set(w.x,0,w.z);o.userData.cell=[p.r,p.x];
      if(p.t==='Bo'){const w2=W(p.r+1,p.x+1);o.position.set((w.x+w2.x)/2,0,(w.z+w2.z)/2);o.scale.setScalar(1.9);
        const by=o.position.y,nw=S.bossNew&&!R3.bossUp,t0=performance.now();if(nw){R3.bossUp=1;BOSSBUSY=performance.now()+3700;rezFx({t:'Bo',c:'red',sk:'red',txt:'¡EL DEMONIO DEL CAOS DESPIERTA!'})}
        FX.push(t=>{if(!o.parent)return false;const e=t-t0,k=nw?Math.min(1,Math.max(0,(e-700)/1800)):1,ez=1-Math.pow(1-k,3);o.position.y=by+(-3.2*(1-ez))+.28+Math.sin(t/650)*.09;o.rotation.z=Math.sin(t/1300)*.025;return true})}o.userData.pt=p.t;o.userData.pc=p.c;o.children.forEach(ch=>ch.userData.cell=[p.r,p.x]);
      const wc=p.t==='Bo'?{x:o.position.x,z:o.position.z}:w;   // el boss (2×2) se coloca en el centro de sus 4 casillas
      const pv=prevPos[p.id];if(pv&&(pv.x!==wc.x||pv.z!==wc.z))R3.anim.push({o,a:new THREE.Vector3(pv.x,0,pv.z),b:new THREE.Vector3(wc.x,0,wc.z)});
      newPos[p.id]=wc;
      // ojo: el rival ya ha visto esta carta tuya
      if(p.c===V&&p.rv&&S.phase!=='over'&&!T[p.t].fixed||p.c===V&&p.rv&&p.t==='F'&&S.phase!=='over'){const e=new THREE.Sprite(eyeMat());e.scale.set(.34,.34,1);e.position.set(.3,.42,.46);e.renderOrder=6;e.userData.eye=1;o.add(e)}
      if((p.bl||p.mk||p.zz||p.qm||p.air||p.gd||p.bb||p.mt||p.vn||p.tx||p.sc||p.en||p.vk||legCtr(p)||p.eq||p.df||p.t==='Qt'||SEALED(p))&&(p.c===V||p.rv)&&!(STHOLD&&STHOLD.has(p.r+','+p.x))){let i=0,xx=-.32;for(const[k,n]of[['bossb',p.bb?(p.bbA||1):0],['mtb',p.mt?2:0],['bleed',p.bl],['burn',p.qm],['air',p.air?1:0],['guard',p.gd?1:0],['seal',SEALED(p)?1:0],['mark',p.mk],['stun',p.zz],['ctl',p.ctl?1:0],['vn',p.vn],['tx',p.tx?1:0],['br',p.br?1:0],['qlv',p.t==='Qt'?(p.lv??2)+1:0],['fr',p.fr?1:0],['im',p.im?1:0],['ev',p.ev?1:0],['ec',p.ec?1:0],['sc',p.sc?1:0],['en',p.en?1:0],['vk',p.vk?1:0],['ctr',(legCtr(p)||[0])[0]],['eq',p.eq?1:0],['dfm',p.df?1:0]]){if(!n)continue;const tt=(k==='bossb'||k==='mtb')?0:stT(p,k),e=new THREE.Sprite(stMat(k,n,(k==='bossb'||k==='mtb')?stT(p,k):tt));e.scale.set(tt?.45:.3,.3,1);e.position.set(xx+(tt?.075:0),.42,.02);xx+=tt?.46:.32;e.renderOrder=6;e.userData.st=1;o.add(e);i++}}
      if(p.st&&(p.c===V||p.rv)){const tt=stT(p,p.st),e=new THREE.Sprite(stMat(p.st,p.stn||1,tt));e.scale.set(tt?.51:.34,.34,1);e.position.set(tt?.085:0,.42,-.42);e.renderOrder=6;e.userData.st=1;o.add(e)}
      if(o.userData.stand)stCorner(o);
      usedOf(p).forEach((k,i)=>{const e=new THREE.Sprite(badgeMat(k));e.scale.set(.3,.3,1);e.position.set(-.3+i*.29,.42,.46);e.renderOrder=6;o.add(e)});
      // orbe descubierto: halo que late (rojo en Oscuridad, azulado en Luz)
      if(p.t==='F'&&p.rv&&S.phase!=='over')o.add(orbHalo(p.c));
      if(p.id===selId){R3.selObj=o;add(RING,MAT.sel,p.r,p.x,.02)}
      dyn.add(o);
    }
    if(VPREV){if(!R3.rngGeo)R3.rngGeo=new THREE.PlaneGeometry(.96,.96*CZ);const mt=rngMat('v');for(const[r,c]of VPREV)add(R3.rngGeo,mt,r,c,.014)}
    if(RNG){if(!R3.rngGeo)R3.rngGeo=new THREE.PlaneGeometry(.96,.96*CZ);RNG.forEach((g,i)=>{const mt=rngMat(g.k);for(const[r,c]of g.c)add(R3.rngGeo,mt,r,c,.012+i*.001)})}
    if(S.pools){if(!R3.poolGeo)R3.poolGeo=new THREE.PlaneGeometry(.98,.98*CZ);for(const k in S.pools){const[r,c]=k.split(',').map(Number);const m=add(R3.poolGeo,poolMat(S.pools[k].k),r,c,.008);m.renderOrder=2;if(S.pools[k].k==='magia')dyn.add(magiaOrb(r,c))}}
    for(const k in tgt){const[r,c]=k.split(',').map(Number);if(tgt[k]==='atk')add(RING,MAT.atk,r,c,.03);else if(tgt[k]==='heal')add(RING,MAT.heal,r,c,.03);else if(tgt[k]==='tele')add(RING,MAT.tele,r,c,.035);else if(tgt[k]==='call'||tgt[k]==='rev')add(RING,MAT.call,r,c,.035);else if(tgt[k]==='hex')add(RING,MAT.tele,r,c,.035);else if(tgt[k]==='chest')add(RING,MAT.chest,r,c,.035);else add(DOT,MAT.dot,r,c,.03)}
  }
  prevPos=newPos;
  if(BOSSM&&S&&S.bossKill&&S.bossKill.t&&!animating&&R3.boomK!==S.bossKill.t){R3.boomK=S.bossKill.t;if(Date.now()-S.bossKill.t<60000)bossBoom()}   // el boss explota al terminar el combate
  if(R3.chests)for(const k in R3.chests){const C=R3.chests[k],o=S&&chestOpen(S,k);C.open=!!o;if(C.model)C.model.rotation.y=V==='red'?Math.PI:0;if(C.lidM){C.lidTarget=o?-1.745:0}else C.lidP.rotation.x=o?-1.55:0;C.glow.intensity=o?0:(C.lidM?.3:1.1)}
  if(hiT)hilite(hiT);
}
// panel derecho: resaltar en dorado las cartas de un tipo y saltar a ellas
let hiT=null;const jumpI={};
function hilite(t){hiT=t;if(!R3)return;const col=curV;
  R3.dyn.children.forEach(o=>{const a=o.userData.aura;if(!a||o.userData.pt===undefined)return;
    const on=t&&o.userData.pt===t&&o.userData.pc===col;a.material=auraMat(on?'gold':o.userData.pc);a.scale.setScalar(on?1.35:1)})}
function jumpTo(t,dir){
  const L=S.board.filter(q=>q.c===curV&&q.t===t).sort((a,b)=>a.r-b.r||a.x-b.x);if(!L.length){toast('No te queda ninguna de esas cartas.');return}
  jumpI[t]=((jumpI[t]??-1)+dir+L.length)%L.length;const q=L[jumpI[t]];followCard(q.r,q.x);sfx.select()}

// escenario de Unreal: se encaja usando sus propios grids como referencia y luego se ocultan
function loadStage(scene,OLD){
  if(!THREE.GLTFLoader)return;if(MOVIL&&RAPM){try{loadCementerio(scene)}catch(e){}return}   /* PRUEBA (8-dic-2026): en el móvil, el 8×8 sin escenario de Unreal (suelo de ladrillo, movLadrillo) */const L=new THREE.GLTFLoader();
  // el modelo viene en un .json (geometría en base64); aquí se monta el GLB en memoria
  const onLoad=g=>{if(scene.userData.dead)return;
    const st=g.scene,find=n=>{let r=null;st.traverse(o=>{if(!r&&o.name&&o.name.indexOf(n)===0)r=o});return r};
    const grid=find(FAST?'Grids_Rapido_Grid_Tablero':'Grids_Conquista_Grid_Tablero'),gR=find('Grids_Conquista_Cementerio_Oscuridad');if(!grid)return;
    const box=o=>new THREE.Box3().setFromObject(o);
    let b=box(grid),sz=b.getSize(new THREE.Vector3());
    if(sz.x>sz.z){st.rotation.y=Math.PI/2;st.updateMatrixWorld(true);b=box(grid);sz=b.getSize(new THREE.Vector3())}
    const k=((FAST?12:14)*CZ-.04)/sz.z;st.scale.setScalar(k);st.updateMatrixWorld(true);
    b=box(grid);const c=b.getCenter(new THREE.Vector3());st.position.set(-c.x,-b.max.y,-c.z);st.updateMatrixWorld(true);
    // las losas rojas van del lado de la Oscuridad (z negativa); si no hay, se usa su cementerio (x negativa)
    let red=null;st.traverse(o=>{if(!red&&o.isMesh&&o.material&&/losaroja/i.test(o.material.name))red=o});
    const flip=red?box(red).getCenter(new THREE.Vector3()).z>0:gR&&box(gR).getCenter(new THREE.Vector3()).x>0;
    if(flip){const piv=new THREE.Group();piv.rotation.y=Math.PI;piv.add(st);scene.add(piv);piv.updateMatrixWorld(true)}else scene.add(st);
    st.traverse(o=>{if(o.name&&(FAST?/^(Grids_Conquista|Grids_Rapido|Combined_596696BD)/:/^(Grids_Conquista|Combined_596696BD|Combined$|Cube)/).test(o.name))o.visible=false;
      if(FAST&&o.name&&/^Cube\d/.test(o.name)&&!o.userData.up){o.userData.up=1;o.position.y+=.012/Math.max(1e-6,st.scale.y)}/* suelo de las 4 tumbas por encima del tablero */
      if(o.isMesh){o.castShadow=o.receiveShadow=true;
      const m=o.material;if(m&&m.isMeshStandardMaterial){m.envMapIntensity=1}}});
    sinkFloor(st);OLD.forEach(o=>o.visible=false);
    STAGE_ROOT=st;if(FAST){TOMB_CUBES=[];st.traverse(o=>{if(o.isMesh){let p=o;while(p&&!/^Cube\d/.test(p.name||''))p=p.parent;if(p)TOMB_CUBES.push(o)}});tombFloor()}// el modo rápido trae su propio tablero de Unreal (stage/rapido)
    // modo rápido: en cada lado se ve bien un tipo de castillo distinto; se copian los buenos girados 180° al otro lado
    if(FAST){const get=n=>{let r=null;st.traverse(o=>{if(!r&&o.name===n)r=o});return r},rot=new THREE.Matrix4().makeRotationY(Math.PI);
      [['SM_chapel_2','SM_chapel_01'],['SM_spire_2','SM_spire_4'],['SM_spire_3','SM_spire_5']].forEach(([good,bad])=>{const g=get(good),b=get(bad);if(!g||!b)return;
        g.updateMatrixWorld(true);const c=g.clone(true);c.matrixAutoUpdate=false;c.matrix.copy(rot).multiply(g.matrixWorld);c.matrixWorldNeedsUpdate=true;scene.add(c);b.visible=false})}
    fixStageMats(scene);
  };
  const fail=e=>console.warn('escenario UE no cargado',e);
  preFetch(FAST?'stage/rapido/escenario.json':'stage/escenario.json').then(r=>r.json()).then(o=>{
    const bin=Uint8Array.from(atob(o.bin),ch=>ch.charCodeAt(0));
    let js=new TextEncoder().encode(JSON.stringify(o.gltf));const jl=Math.ceil(js.length/4)*4,bl=Math.ceil(bin.length/4)*4;
    const buf=new ArrayBuffer(12+8+jl+8+bl),dv=new DataView(buf),u8=new Uint8Array(buf);
    dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,buf.byteLength,true);
    dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);u8.fill(32,20,20+jl);u8.set(js,20);
    dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);u8.set(bin,28+jl);
    L.parse(buf,FAST?'stage/rapido/':'stage/',onLoad,fail)}).catch(fail);
  loadCementerio(scene);
}
// modo rápido: el escenario es el mismo, pero se quitan sus castillos y vallas (están puestos para 14 filas) y se dejan los nuestros
function fastStrip(root){root.updateMatrixWorld(true);const B=new THREE.Box3(),c=new THREE.Vector3(),z=new THREE.Vector3(),hz=7*CZ+2.2;
  root.traverse(o=>{if(!o.isMesh||!o.visible)return;B.setFromObject(o);if(B.isEmpty())return;B.getCenter(c);B.getSize(z);
    if(B.max.y>.35&&Math.abs(c.x)<6.6&&Math.abs(c.z)<hz&&Math.abs(c.z)>4.4&&z.x<5&&z.z<5)o.visible=false})}
function fixStageMats(scene){const good={},base=n=>(n||'').replace(/_SM_.*$/,'').replace(/\.\d+$/,'');
  scene.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m&&m.map&&m.name){good[m.name]=good[m.name]||m;good[base(m.name)]=good[base(m.name)]||m}})});
  let n=0;scene.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const m=o.material;if(!m||m.map||!m.name)return;
    const h=m.color&&m.color.getHexString();if(h!=='ff00ff'&&h!=='000000')return;const d=good[m.name]||good[base(m.name)];if(d){o.material=d;n++}});
  if(n)console.log('materiales del escenario arreglados:',n)}
/* v845 (lo pidió David): si la carta que cae tiene figura de cubitos (y se ven las figuras), en vez de romperse la carta, la figura tiembla, estalla en cubitos de sus colores
   que saltan, caen y se van encogiendo hacia el cementerio (mismos tiempos que shatter). voxBurst usa los datos de la figura (VOXD) y un InstancedMesh de hasta 220 cubos. */
const shatter0=shatter;
shatter=function(t,col,r,c,pre,vk){let k=null;try{const sk=vk||(ADV?col:advSkin(t,col));k=voxKey(t,sk)}catch(e){}
  if(window.VOX_OFF||!DEPIE||!k||!VOXK.has(k)||!VOXD[k]||t==='Bo'||!R3)return shatter0(t,col,r,c,pre,vk);
  try{voxBurst(k,col,r,c,pre)}catch(e){console.error(e);return shatter0(t,col,r,c,pre,vk)}};
function voxBurst(k,col,r,c,pre){if(!pre)R3.graveHide=(R3.graveHide||0)+1;const V=VOXD[k],F=voxGet(k);if(!F)throw 0;const w=W(r,c);
  /* misma colocación que voxFig: grupo que mira a la cámara > inclinación > figura */
  const g=new THREE.Group(),tl=new THREE.Group(),f=new THREE.Group(),cp=R3.cam.position;g.position.set(w.x,0,w.z);g.rotation.y=Math.atan2(cp.x-w.x,cp.z-w.z);
  tl.position.set(0,.03,VOX_Z);tl.rotation.x=-VOX_INC;f.rotation.y=-.35;const sc=VOX_ESC*(VOXS[k]||1);f.scale.setScalar(sc);tl.add(f);g.add(tl);R3.scene.add(g);g.updateMatrixWorld(true);
  const s=1.3/V.h,pal=V.pal.split(',').map(h=>new THREE.Color('#'+h).convertSRGBToLinear()),cells=[];
  for(let i=0;i<V.w*V.h;i++){const a=V.c[i*2];if(a!=='.')cells.push(i)}
  const N=Math.min(220,cells.length),st=cells.length/N,cs=s*Math.max(1.6,Math.sqrt(st))*1.15;   /* trozos algo más gordos que un cubito para que se vean */
  const geo=new THREE.BoxGeometry(1,1,1),mat=new THREE.MeshStandardMaterial({roughness:.6,metalness:.05,emissive:new THREE.Color(VOX_BRI,VOX_BRI,VOX_BRI),transparent:true});
  mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;')};
  const im=new THREE.InstancedMesh(geo,mat,N);im.castShadow=true;R3.scene.add(im);
  const P=[],cen=new THREE.Vector3(),tmp=new THREE.Vector3();
  for(let n=0;n<N;n++){const i=cells[Math.floor(n*st)],x=i%V.w,rr=Math.floor(i/V.w),a=V.c[i*2];
    tmp.set((x-V.w/2+.5)*s,(V.h-rr-.5)*s,0);f.localToWorld(tmp);const p0=tmp.clone();cen.add(p0);
    im.setColorAt(n,pal[VOXA.indexOf(a)]||new THREE.Color(1,1,1));P.push({p:p0.clone(),p0,v:new THREE.Vector3(),r:new THREE.Euler(),sp:new THREE.Vector3(Math.random()*9-4.5,Math.random()*9-4.5,Math.random()*9-4.5)})}
  cen.divideScalar(N);R3.scene.remove(g);
  P.forEach(q=>{const d=q.p0.clone().sub(cen);d.y=0;q.v.set(d.x*3.5+(Math.random()-.5)*1.6,1.6+Math.random()*2.6+(q.p0.y-cen.y)*1.5,d.z*3.5+(Math.random()-.5)*1.6)});
  if(im.instanceColor)im.instanceColor.needsUpdate=true;
  const dead=(S&&S.dead)||[],idx=Math.max(0,dead.filter(d=>d.c===col).length-1),gp=gravePos(col,idx),M=new THREE.Matrix4(),Qt=new THREE.Quaternion(),Sv=new THREE.Vector3();
  const put=(n,pos,rot,sz)=>{Qt.setFromEuler(rot);Sv.setScalar(sz);M.compose(pos,Qt,Sv);im.setMatrixAt(n,M)};
  let t0=null,boom=false;
  FX.push(tt=>{if(t0===null)t0=tt;const e=tt-t0;
    if(e<450){const a=.05*(e/450+.3);P.forEach((q,n)=>{tmp.set(q.p0.x+(Math.random()-.5)*a,q.p0.y+e/450*.06,q.p0.z+(Math.random()-.5)*a);put(n,tmp,q.r,cs)});im.instanceMatrix.needsUpdate=true;return true}   /* tiembla */
    if(!boom){boom=true;try{sfx.boom()}catch(_){}cellFlash(r,c,col==='red'?0xff5030:0x80b8ff)}
    const kk=(e-450)/1000,d=1/60;
    P.forEach((q,n)=>{if(kk<.45){q.p.addScaledVector(q.v,d);q.v.y-=7*d;if(q.p.y<cs/2){q.p.y=cs/2;q.v.y*=-.35;q.v.x*=.7;q.v.z*=.7}q.r.x+=q.sp.x*d;q.r.y+=q.sp.y*d;q.r.z+=q.sp.z*d;put(n,q.p,q.r,cs)}
      else{const u=Math.min(1,(kk-.45)/.55);q.p.lerp(gp,u*.18);put(n,q.p,q.r,cs*Math.max(.05,1-u*.9))}});
    im.instanceMatrix.needsUpdate=true;if(kk>.45)mat.opacity=1-Math.min(1,(kk-.45)/.55)*.6;
    if(kk>=1){R3.scene.remove(im);geo.dispose();mat.dispose();im.dispose&&im.dispose();R3.graveHide=Math.max(0,(R3.graveHide||1)-1);if(typeof render==='function'&&!animating)render();return false}return true})}

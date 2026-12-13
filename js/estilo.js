/* ===================== ESTILO «MAZMORRA» (12-dic-2026, lo pidió David; solo PC) =====================
   Campo de losas de piedra irregulares con luz fría, rocas y cristales alrededor, zonas marcadas con un contorno que brilla
   y figuras «esculpidas» (relieve con volumen hecho de los dibujos de las cartas) sobre una peana de piedra.
   Va aparte: no cambia reglas ni el estilo de siempre. Se enciende y apaga con el botón 🗿 de la barra (lgc:estilo = '1' / '0').
   Figuras: art/fig/<clave>.webp (color | volumen | relieve fino), hechas con tools/relieve/relieve.py. Se carga el último, antes de inicio.js. */
let ESTILO=!MOVIL&&(()=>{try{return localStorage.getItem('lgc:estilo')!=='0'}catch(e){return true}})();
const EST={on:false,built:false,g:null,hid:[],save:null};
const estRnd=s=>()=>{s=(s*16807)%2147483647;return(s&0xffffff)/0x1000000};

/* ---------- texturas de piedra (hechas con código) ---------- */
function estNoise(N,seed,f0=4,f1=128,caida=.56){const R=estRnd(seed),out=new Float32Array(N*N);let amp=1,tot=0;
  for(let f=f0;f<=f1;f*=2){const G=new Float32Array(f*f).map(()=>R()),st=f/N;tot+=amp;
    for(let y=0;y<N;y++){const v=y*st,y0=v|0,fy=v-y0,sy=fy*fy*(3-2*fy),a=y0%f*f,b=(y0+1)%f*f;
      for(let x=0;x<N;x++){const u=x*st,x0=u|0,fx=u-x0,sx=fx*fx*(3-2*fx),c=x0%f,d=(x0+1)%f;
        const p=G[a+c]+(G[a+d]-G[a+c])*sx,q=G[b+c]+(G[b+d]-G[b+c])*sx;out[y*N+x]+=(p+(q-p)*sy)*amp}}amp*=caida}
  for(let i=0;i<out.length;i++)out[i]/=tot;return out}
function estStone(){if(EST.tx)return EST.tx;const N=512,h=estNoise(N,77,10,160,.6),h2=estNoise(N,991,8,128,.6),R=estRnd(5);
  /* grietas */
  const cr=document.createElement('canvas');cr.width=cr.height=N;const k=cr.getContext('2d');k.fillStyle='#000';k.fillRect(0,0,N,N);k.strokeStyle='#fff';k.lineCap='round';
  for(let i=0;i<26;i++){let x=R()*N,y=R()*N,a=R()*6.28;const p=[[x,y]];for(let j=0;j<9;j++){a+=(R()-.5)*1.1;x+=Math.cos(a)*(8+R()*16);y+=Math.sin(a)*(8+R()*16);p.push([x,y])}
    for(const dx of[-N,0,N])for(const dy of[-N,0,N]){k.lineWidth=.8+R()*1.2;k.globalAlpha=.8;k.beginPath();p.forEach(([u,v],j)=>j?k.lineTo(u+dx,v+dy):k.moveTo(u+dx,v+dy));k.stroke()}}
  const C=k.getImageData(0,0,N,N).data,H=new Float32Array(N*N);for(let i=0;i<H.length;i++)H[i]=h[i]*1.1+Math.abs(h2[i]-.5)*.9-C[i*4]/255*.16;
  const mk=f=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),I=g.createImageData(N,N);f(I.data);g.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
  const map=mk(d=>{for(let i=0;i<H.length;i++){const v=Math.max(30,Math.min(255,255*(.46+(H[i]-.68)*.5)));d[i*4]=v;d[i*4+1]=v;d[i*4+2]=v;d[i*4+3]=255}});map.encoding=THREE.sRGBEncoding;
  const nrm=mk(d=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],b=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x],S=7;let X=-a*S,Y=b*S;const L=Math.hypot(X,Y,1),i=(y*N+x)*4;
    d[i]=(X/L*.5+.5)*255;d[i+1]=(Y/L*.5+.5)*255;d[i+2]=(1/L*.5+.5)*255;d[i+3]=255}});
  return EST.tx={map,nrm}}

/* ---------- losas: una piedra irregular por casilla, con canto y junta honda ---------- */
function estSlabs(r0,c0,r1,c1){const P=[],N=[],U=[],C=[],J={},jit=(r,c)=>J[r+','+c]||(J[r+','+c]=(()=>{const R=estRnd(r*131+c*977+41);R();R();return[(R()-.5)*.15,(R()-.5)*.17]})());
  const node=(r,c)=>{const w=W(r,c),j=jit(r,c),eR=r<=r0||r>r1,eC=c<=c0||c>c1;return[w.x-.5+(eC?0:j[0]),w.z-CZ/2+(eR?0:j[1])]};
  /* lado entre dos esquinas: los dos vecinos usan los mismos puntos */
  const E={},side=(a,b,s)=>{const k=a+'|'+b;if(E[k])return E[k];const A=node(...a),B=node(...b),R=estRnd(a[0]*7919+a[1]*613+s*97+3);R();R();const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),o=[];
    for(let i=1;i<5;i++){const u=i/5,n=(R()-.5)*.05;o.push([A[0]+dx*u-dz/L*n,A[1]+dz*u+dx/L*n])}return E[k]=o};
  const tri=(a,b,c,nA,nB,nC,col)=>{for(const[p,n]of[[a,nA],[b,nB],[c,nC]]){P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);U.push(p[0]*.23+col[3],p[2]*.23+p[1]*.3+col[4]);C.push(col[0]*(p[3]||1),col[1]*(p[3]||1),col[2]*(p[3]||1))}};
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const R=estRnd(r*331+c*71+9);R();R();const t=terr(r,c),w=W(r,c);
    let poly=[node(r,c),...side([r,c],[r,c+1],0),node(r,c+1),...side([r,c+1],[r+1,c+1],1),node(r+1,c+1),...side([r+1,c],[r+1,c+1],0).slice().reverse(),node(r+1,c),...side([r,c],[r+1,c],1).slice().reverse()];
    /* esquinas redondeadas a golpes */
    const n=poly.length,q=[];for(let i=0;i<n;i++){if(i%5)q.push(poly[i]);else{const a=poly[(i+n-1)%n],b=poly[(i+1)%n],p=poly[i],k=.42+R()*.25;q.push([p[0]+(a[0]-p[0])*k,p[1]+(a[1]-p[1])*k],[p[0]+(b[0]-p[0])*k,p[1]+(b[1]-p[1])*k])}}
    const ins=(d)=>q.map(([x,z])=>{const ax=x-w.x,az=z-w.z,L=Math.hypot(ax,az);return[x-ax/L*d,z-az/L*d]});
    const y=-R()*.014,v=.78+R()*.42,tx=R()*3,tz=R()*3,cas=castleOf(t),red=r<=r0+2,blu=r>=r1-2;
    const u=(r-r0)/Math.max(1,r1-r0)*2-1,ca=Math.max(0,-u),fr=Math.max(0,u),ma=R()<.2?.12:0;   /* del lado rojo, piedra caldeada; del azul, fría; alguna con musgo */
    let col=[v*(1+.5*ca-.26*fr-ma),v*(1-.14*ca+.0*fr+ma*.4),v*(1-.34*ca+.42*fr-ma)];if(cas==='red')col=[v*1.7,v*.5,v*.42];else if(cas==='blue')col=[v*.45,v*.85,v*1.7];
    col.push(tx,tz);const A=ins(.07),B=ins(.028),D=ins(.014);const up=[0,1,0],m=q.length,ce=[w.x,y,w.z,1];
    for(let i=0;i<m;i++){const j=(i+1)%m,o=k=>{const ax=q[k][0]-w.x,az=q[k][1]-w.z,L=Math.hypot(ax,az);return[ax/L*.72,.69,az/L*.72]},f=k=>{const z=o(k);return[z[0]*1.3,.25,z[2]*1.3]};
      const a1=[A[i][0],y,A[i][1],.86],a2=[A[j][0],y,A[j][1],.86],b1=[B[i][0],y-.03,B[i][1],1.5],b2=[B[j][0],y-.03,B[j][1],1.5],d1=[D[i][0],y-.14,D[i][1],.25],d2=[D[j][0],y-.14,D[j][1],.25];
      tri(ce,a2,a1,up,up,up,col);tri(a1,a2,b2,up,up,o(j),col);tri(a1,b2,b1,up,o(j),o(i),col);tri(b1,b2,d2,o(i),o(j),f(j),col);tri(b1,d2,d1,o(i),f(j),f(i),col)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}

/* ---------- rocas y cristales ---------- */
/* ruido para los shaders de cristales y braseros (13-dic-2026) */
const EST_NZ='float eh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat evn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(eh(i),eh(i+vec3(1,0,0)),f.x),mix(eh(i+vec3(0,1,0)),eh(i+vec3(1,1,0)),f.x),f.y),mix(mix(eh(i+vec3(0,0,1)),eh(i+vec3(1,0,1)),f.x),mix(eh(i+vec3(0,1,1)),eh(i+vec3(1,1,1)),f.x),f.y),f.z);}\nfloat efb(vec3 p){return evn(p)*.5+evn(p*2.1)*.27+evn(p*4.3)*.15;}\n';
const estWP=sh=>{sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 vWP;\nvoid main() {vWP=(modelMatrix*vec4(position,1.)).xyz;');sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying vec3 vWP;\n'+EST_NZ+'void main() {')};
function estRock(seed){const R=estRnd(seed),g=new THREE.IcosahedronGeometry(1,5),p=g.attributes.position,cut=[];for(let i=0;i<15;i++){const v=new THREE.Vector3(R()-.5,R()*.9-.3,R()-.5).normalize();cut.push([v,.5+R()*.26])}
  const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(const[n,d]of cut){const k=v.dot(n)-d;if(k>0)v.addScaledVector(n,-k)}v.x*=1.05;v.y*=.95;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
function estCrystal(){const g=new THREE.CylinderGeometry(.16,.22,1,6,3);const t=new THREE.ConeGeometry(.16,.36,6,2);t.translate(0,.68,0);
  /* 13-dic-2026 (lo pidió David): caras desiguales, como piedra tallada, y no un prisma liso */
  {const R=estRnd(77),m=new Map();for(const G of[g,t]){const P=G.attributes.position;for(let i=0;i<P.count;i++){const k=P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3);if(!m.has(k))m.set(k,[.8+R()*.38,(R()-.5)*.07]);const[f,dy]=m.get(k),y=P.getY(i);if(Math.abs(P.getX(i))+Math.abs(P.getZ(i))>.01)P.setXYZ(i,P.getX(i)*f,y+(Math.abs(y)<.49?dy:0),P.getZ(i)*f)}}}
  const a=g.toNonIndexed(),b=t.toNonIndexed(),o=new THREE.BufferGeometry();
  for(const[k,n]of[['position',3],['normal',3],['uv',2]]){const A=a.attributes[k].array,B=b.attributes[k].array,F=new Float32Array(A.length+B.length);F.set(A);F.set(B,A.length);o.setAttribute(k,new THREE.BufferAttribute(F,n))}o.translate(0,.5,0);o.computeVertexNormals();return o}

function estBuild(){const{scene}=R3,T0=estStone(),g=new THREE.Group();g.name='Estilo_Mazmorra';EST.g=g;EST.built=true;
  const F=FIELD&&!FIELD.fila?[FIELD.r0,FIELD.c0,FIELD.r1,FIELD.c1]:[0,0,ROWS-1,COLS-1],a=W(F[0],F[1]),b=W(F[2],F[3]),X0=a.x-.5,X1=b.x+.5,Z0=a.z-CZ/2,Z1=b.z+CZ/2;EST.box=[X0,Z0,X1,Z1];
  const stone=EST.stone=new THREE.MeshStandardMaterial({map:T0.map,normalMap:T0.nrm,normalScale:new THREE.Vector2(.85,.85),vertexColors:true,roughness:.78,metalness:.08,color:0x56616d});
  const sl=new THREE.Mesh(estSlabs(...F),stone);sl.receiveShadow=true;const me=EST.mesa=new THREE.Group();me.name='Estilo_Losas';me.add(sl);scene.add(me);   /* las losas van aparte: también se usan en el castillo del Ascenso */
  /* fondo de las juntas: casi negro con un resplandor frío */
  const un=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),new THREE.MeshBasicMaterial({color:0x04090c}));un.rotation.x=-Math.PI/2;un.position.set((X0+X1)/2,-.055,(Z0+Z1)/2);me.add(un);EST.un=un;
  /* suelo de alrededor */
  const gm=new THREE.MeshStandardMaterial({map:T0.map.clone(),normalMap:T0.nrm.clone(),normalScale:new THREE.Vector2(1.5,1.5),roughness:.92,color:0x1d262c});for(const t of[gm.map,gm.normalMap]){t.repeat.set(16,16);t.needsUpdate=true}
  const pg=new THREE.PlaneGeometry(90,90,150,150),pp=pg.attributes.position,R=estRnd(321),nz=estNoise(128,55);
  for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=-pp.getY(i),d=Math.max(Math.abs(x)-X1-.2,Math.abs(z)-Z1-.2),gr=Math.abs(x)<GRAVE_X+GRAVE_W/2+.5&&Math.abs(z)<Z1+.4;
    const n=nz[(((z*2.2|0)+640)%128)*128+((x*2.2|0)+640)%128];pp.setZ(i,d<.3?-.35:gr?0:(n-.5)*.35+Math.max(0,d-5)*.1*(n+.4))}
  pg.computeVertexNormals();const gd=new THREE.Mesh(pg,gm);gd.rotation.x=-Math.PI/2;gd.position.y=-.2;gd.receiveShadow=true;g.add(gd);
  /* rocas: lejos de las tiras del cementerio */
  const rm=new THREE.MeshStandardMaterial({map:T0.map,normalMap:T0.nrm,normalScale:new THREE.Vector2(1.2,1.2),roughness:.85,color:0x46535b,flatShading:true}),rg=[1,2,3,4].map(i=>estRock(i*137+5)),GX=GRAVE_X+GRAVE_W/2+1;
  const put=(x,z,s,y)=>{const m=new THREE.Mesh(rg[R()*4|0],rm);m.position.set(x,y??(-.2+s*.15),z);m.scale.set(s*(.8+R()*.5),s*(.75+R()*.6),s*(.8+R()*.5));m.rotation.set(R()*.5,R()*6.28,R()*.5);m.castShadow=m.receiveShadow=true;g.add(m)};
  for(let i=0;i<46;i++){const s=i%2?1:-1;put(s*(GX+.6+R()*R()*7),(R()-.5)*(Z1*2+9),.4+R()*1.25)}
  for(let i=0;i<26;i++){const s=i%2?1:-1;put((R()-.5)*(GX*2+2),s*(Z1+1.7+R()*4.5)*(1),.3+R()*(s<0?1.2:.55))}
  for(let i=0;i<26;i++){const s=R()<.5?1:-1,t=R();t<.5?put(s*(X1+.35+R()*.35),(R()-.5)*Z1*2,.1+R()*.14,-.12):put((R()-.5)*X1*2,s*(Z1+.35+R()*.4),.1+R()*.14,-.12)}
  /* cristales que dan luz fría y brasas que dan luz cálida */
  const cg=estCrystal(),cm=EST.cm=new THREE.MeshStandardMaterial({color:0x1a6f96,emissive:0x0a5c98,emissiveIntensity:.5,roughness:.3,metalness:.1,flatShading:true});
  /* cristal: oscuro abajo, claro en la punta y en los cantos */
  cm.onBeforeCompile=sh=>{estWP(sh);sh.vertexShader=sh.vertexShader.replace('void main() {','varying float vAl;\nvoid main() {vAl=position.y;');
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying float vAl;\nvoid main() {')
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat cn=efb(vWP*vec3(7.,1.6,7.));diffuseColor.rgb*=.45+.9*cn;')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.55*efb(vWP*9.+3.),0.,1.);')
      .replace('#include <emissivemap_fragment>','{float t=clamp(vAl/1.4,0.,1.);float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);float ve=smoothstep(.022,.0,abs(evn(vWP*vec3(11.,1.3,11.))-.5))*smoothstep(.3,.7,evn(vWP*3.+5.));\ntotalEmissiveRadiance=mix(vec3(.0,.04,.11),vec3(.08,.55,.9),t*t)*(.35+1.1*cn)+vec3(.35,.8,1.)*ve*(.15+.45*t)+vec3(.25,.7,.9)*f*.45;\ntotalEmissiveRadiance*=mix(.35,1.,smoothstep(.0,.25,vAl));}')};   /* nubes y vetas por dentro; la base, sucia y apagada */
  const cl=(x,z,k)=>{for(let i=0;i<7;i++){const m=new THREE.Mesh(cg,cm),an=R()*6.28,h=k*(.5+R()*.9);m.position.set(x+Math.cos(an)*k*.35*R(),-.25,z+Math.sin(an)*k*.35*R());m.scale.set(k*(.6+R()*.5),h,k*(.6+R()*.5));m.rotation.set((R()-.5)*1.1,R()*6,(R()-.5)*1.1);m.castShadow=true;g.add(m)}};
  for(const[x,z,k]of[[-GX-.4,-Z1*.75,1.3],[GX+.5,-Z1*.35,1.2],[-GX-.7,Z1*.35,1],[GX+.4,Z1*.8,1.1],[-3.4,-Z1-2.1,1.1],[4.6,-Z1-2.4,1.35],[-GX-1.6,Z1*.95,1.3]])cl(x,z,k);
  for(const[x,z,c,i,d]of[[-GX+.2,-Z1*.75,0x38b8ff,2.2,11],[GX-.2,-Z1*.3,0x38b8ff,2,11],[0,-Z1-1.6,0x38b8ff,1.5,9],[-GX+.2,Z1*.4,0x38b8ff,1.5,9]]){const l=new THREE.PointLight(c,i,d,2);l.position.set(x,1.5,z);g.add(l)}
  const bz=new THREE.MeshStandardMaterial({map:T0.map,normalMap:T0.nrm,normalScale:new THREE.Vector2(1.6,1.6),color:0x6a5a4c,roughness:.82,metalness:.35,flatShading:true}),as=EST.as=new THREE.MeshStandardMaterial({color:0x1a0c08,emissive:0xff5a14,emissiveIntensity:1.9,roughness:.95,flatShading:true});
  /* 13-dic-2026 (lo pidió David): el hierro, gastado y con óxido; las brasas, carbón oscuro con grietas que brillan */
  bz.onBeforeCompile=sh=>{estWP(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float n=efb(vWP*7.),o=smoothstep(.45,.75,efb(vWP*2.3+7.));diffuseColor.rgb*=.55+.6*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.14,.06),o*.7);}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-.35*(1.-efb(vWP*6.)),.3,1.);')};
  as.onBeforeCompile=sh=>{estWP(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float g=efb(vWP*9.);totalEmissiveRadiance*=smoothstep(.42,.68,g)*1.5+.04;totalEmissiveRadiance+=vec3(1.,.75,.3)*smoothstep(.66,.8,g)*.8;}')};
  for(const[x,z]of[[X0-.2,Z0-1],[X1+.2,Z0-1],[(X0+X1)/2,Z0-1.5]]){const b=new THREE.Group(),a=(ge,m,y,k)=>{const o=new THREE.Mesh(ge,m);o.position.y=y;if(k)o.scale.set(k,k*.5,k);o.castShadow=m!==as;b.add(o)};a(new THREE.CylinderGeometry(.12,.3,.6,6),bz,.1);a(new THREE.CylinderGeometry(.46,.22,.3,8,1,true),bz,.5);{const o=new THREE.Mesh(new THREE.TorusGeometry(.46,.035,5,8),bz);o.rotation.x=Math.PI/2;o.position.y=.65;o.castShadow=true;b.add(o)}bz.side=THREE.DoubleSide;a(rg[1],as,.52,.38);b.position.set(x,-.1,z);g.add(b);
    const l=new THREE.PointLight(0xff5a1e,2.4,9,2);l.position.set(x,1.3,z+.3);l.userData.base=2.4;g.add(l);R3.flick.push(l)}
  /* luz de contra: marca el borde de rocas y figuras */
  const rim=new THREE.DirectionalLight(0x4fc3ff,.75);rim.position.set(5,6,-14);g.add(rim);
  const warm=new THREE.SpotLight(0xffcf9a,.85,60,.5,.85,1);warm.position.set(-3,22,9);warm.target.position.set(0,0,0);g.add(warm,warm.target);
  EST.hemi=[0x5aa4c4,0x0a1418,.72];EST.sun=[0xffe9cf,1.35];scene.add(g)}

/* ---------- encender / apagar ---------- */
const estFigs=()=>ESTILO&&!MOVIL&&!ADV;
/* se oculta con las capas de la cámara y no con .visible: otras partes del juego vuelven a poner .visible=true */
const estOut=o=>{if(!o.layers.mask)return false;o.userData.estL=o.layers.mask;o.layers.mask=0;return true},estIn=o=>{o.layers.mask=o.userData.estL||1};
function estApply(){if(!R3||!R3.dyn)return;const want=ESTILO&&!MOVIL&&(MAP_ACT==='Map_Cementerio')&&!ADV;
  if(want){if(!EST.built){estBuild()}
    if(!EST.on){EST.on=true;EST.hid=[];EST.save=null;document.body.classList.add('estm');
      const sc=R3.scene,L={fog:[sc.fog&&sc.fog.color.getHex(),sc.fog&&sc.fog.density],bg:sc.background,l:[]};
      sc.children.forEach(o=>{if(o.isHemisphereLight){L.l.push([o,o.color.getHex(),o.groundColor.getHex(),o.intensity]);o.color.setHex(EST.hemi[0]);o.groundColor.setHex(EST.hemi[1]);o.intensity=EST.hemi[2]}
        else if(o.isDirectionalLight){L.l.push([o,o.color.getHex(),0,o.intensity]);o.color.setHex(EST.sun[0]);o.intensity=EST.sun[1]}});
      sc.background=new THREE.Color(0x03080b);if(sc.fog)sc.fog.color.setHex(0x041016);EST.save=L}
    EST.g.visible=EST.mesa.visible=true;
    GSTRIPS.forEach((o,i)=>{if(!o.userData.estM){o.userData.estM=o.material;const rim=!!(o.material.emissive&&o.material.emissive.getHex());if(rim){const red=o.position.x<0;o.userData.estN=new THREE.MeshStandardMaterial({color:0x101417,emissive:red?0xff3a22:0x2f9dff,emissiveIntensity:.75})}
        else{const T0=estStone(),a=T0.map.clone(),b=T0.nrm.clone();for(const t of[a,b]){t.repeat.set(.6,3.4);t.needsUpdate=true}o.userData.estN=new THREE.MeshStandardMaterial({map:a,normalMap:b,normalScale:new THREE.Vector2(1.1,1.1),roughness:.85,color:0x343d44})}}
      o.material=o.userData.estN});
    /* lo que sustituye el estilo: tablero viejo, rejilla y decorado (sigue cargado, solo no se dibuja) */
    const hide=o=>{if(estOut(o))EST.hid.push(o)};
    for(const o of R3.scene.children){if(o===EST.g||o===EST.mesa||o===R3.dyn||o.isLight||o.isCamera)continue;if(o.isMesh&&(o.material===GRIDMAT||!o.userData.est&&o.geometry&&o.geometry.parameters&&(o.geometry.parameters.width>=11||o.userData.gframe)))hide(o)}
    for(const k in R3.chests||{})R3.chests[k].g.children.forEach(o=>{if(o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width>1.9&&o.geometry.parameters.height<.1)hide(o)});
    if(MAP_G)MAP_G.traverse(o=>{if(GSTRIPS.includes(o)||!(o.isMesh||o.isPoints||o.isSprite||o.isLight))return;if(o.isLight){hide(o);return}
      if(o.userData.estK===undefined){const B=new THREE.Box3().setFromObject(o),c=B.getCenter(new THREE.Vector3()),z=B.getSize(new THREE.Vector3()),q=EST.box;o.userData.estK=c.x>q[0]&&c.x<q[2]&&c.z>q[1]&&c.z<q[3]&&z.x<4&&z.z<4&&z.y>.03?1:0}
      if(!o.userData.estK)hide(o)});
  }else if(EST.on){EST.on=false;document.body.classList.remove('estm');EST.g.visible=EST.mesa.visible=false;EST.hid.forEach(estIn);EST.hid=[];GSTRIPS.forEach(o=>{if(o.userData.estM)o.material=o.userData.estM});const L=EST.save,sc=R3.scene;
    L.l.forEach(([o,c,g2,i])=>{o.color.setHex(c);if(o.groundColor)o.groundColor.setHex(g2);o.intensity=i});sc.background=L.bg;if(sc.fog&&L.fog[0]!=null)sc.fog.color.setHex(L.fog[0])}
  /* castillo del Ascenso: su sala y su luz se quedan; solo cambia el suelo del tablero por las losas */
  const cas=estFigs()&&MAP_ACT==='Map_Castillo';
  if(cas){if(!EST.built){estBuild();EST.g.visible=false}EST.mesa.visible=true;
    if(!EST.cas){EST.cas=[];EST.baja=R3.scene.children.filter(o=>o.isMesh&&o.geometry.type==='BoxGeometry'&&o.geometry.parameters.width===12.6&&o.geometry.parameters.height===.5);EST.baja.forEach(o=>o.position.y-=.12);EST.stone.color.setRGB(1.1,1.1,1.15);EST.un.position.y=-.031}   /* la base vieja asomaba por las juntas */
    for(const o of R3.scene.children)if(o.isMesh&&o.layers.mask&&(o.material===GRIDMAT||o.material.map&&o.material.emissiveMap===o.material.map&&o.geometry.type==='PlaneGeometry')){estOut(o);EST.cas.push(o)}}
  else if(EST.cas){EST.baja.forEach(o=>o.position.y+=.12);EST.un.position.y=-.055;EST.stone.color.setHex(0x56616d);EST.cas.forEach(o=>{if(!(want&&EST.on))estIn(o);else EST.hid.push(o)});EST.cas=null;if(!want)EST.mesa.visible=false}}
setInterval(()=>{try{if(ESTILO||EST.on)estApply()}catch(e){console.warn('estilo',e)}},700);

/* ---------- figuras esculpidas ---------- */
const ESF={};   /* clave -> {geo,mat,asp} | 1 (bajando) | 0 (no hay) */
function estFig(k){const f=ESF[k];if(f!==undefined)return f&&f.geo?f:null;ESF[k]=1;const im=new Image();
  im.onload=()=>{try{const Wd=im.width/3,H=im.height,cut=(x)=>{const c=document.createElement('canvas');c.width=Wd;c.height=H;c.getContext('2d').drawImage(im,-x,0);return c},A=cut(0),B=cut(Wd),C3=cut(Wd*2),da=A.getContext('2d').getImageData(0,0,Wd,H).data,db=B.getContext('2d').getImageData(0,0,Wd,H).data;
      const map=new THREE.CanvasTexture(A);map.encoding=THREE.sRGBEncoding;map.anisotropy=8;const nrm=new THREE.CanvasTexture(C3);nrm.anisotropy=8;
      const st=8,nx=Math.ceil(Wd/st),ny=Math.ceil(H/st),s=1.3/H,DE=.07,hh=(x,y)=>{x=Math.max(0,Math.min(Wd-1,x|0));y=Math.max(0,Math.min(H-1,y|0));return db[(y*Wd+x)*4]/255},P=[],U=[],I=[];
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(Wd,i*st),y=Math.min(H,j*st);let h=0;for(const[a,b]of[[0,0],[-2,0],[2,0],[0,-2],[0,2]])h+=hh(x+a,y+b);P.push((x-Wd/2)*s,(H-y)*s,h/5*DE);U.push(x/Wd,1-y/H)}
      const al=(i,j)=>{for(let b=0;b<=st;b+=1)for(let a=0;a<=st;a+=1){const x=i*st+a,y=j*st+b;if(x<Wd&&y<H&&da[(y*Wd+x)*4+3]>60)return true}return false},q=nx+1;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(al(i,j)){const a=j*q+i,b=a+1,c=a+q,d=c+1;I.push(a,c,b,b,c,d)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
      /* luz propia de estudio, siempre igual para todas: foco cálido arriba a la izquierda, relleno frío, brillo en lo metálico,
         borde del color del bando y los pies más oscuros (pegados al suelo). La luz del campo solo cuenta en parte. */
      const mk=(col,red)=>{const m=new THREE.MeshStandardMaterial({map,normalMap:nrm,normalScale:new THREE.Vector2(1,1),alphaTest:.5,side:THREE.DoubleSide,roughness:.62,metalness:.05});
        m.onBeforeCompile=sh=>{sh.uniforms.rimC={value:new THREE.Color(col)};sh.uniforms.hurtK={value:red?1:0};
          sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec3 rimC;uniform float hurtK;\nvoid main() {')
            .replace('#include <emissivemap_fragment>',`vec3 fN=normal,fB=diffuseColor.rgb;float pie=mix(.34,1.,smoothstep(.0,.42,vUv.y));
              {float lu=dot(fB,vec3(.299,.587,.114));vec3 V=normalize(vViewPosition),K=normalize(vec3(-.55,.75,.62)),F=normalize(vec3(.8,.1,.5));
              float k=max(dot(fN,K),0.),f=max(dot(fN,F),0.),sp=pow(max(dot(fN,normalize(K+V)),0.),26.);
              totalEmissiveRadiance+=fB*(vec3(.3,.32,.37)+vec3(.92,.8,.64)*k*k+vec3(.06,.12,.2)*f)+vec3(1.,.9,.74)*sp*(.04+lu*.4);
              float rf=pow(1.-clamp(dot(fN,V),0.,1.),2.2);totalEmissiveRadiance+=rimC*rf*.3*clamp(.35+fN.y*.8+abs(fN.x)*.4,0.,1.);}
              diffuseColor.rgb*=.34;`)
            .replace('#include <tonemapping_fragment>',`{vec3 c=gl_FragColor.rgb*pie;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.16);c=max(c,0.);c=c*(1.+c*.12)/(1.+c*.5);
              c=mix(c,vec3(1.,.1,.05)*(.12+l*2.2),hurtK*.7);gl_FragColor.rgb=c;}`)};m.customProgramCacheKey=()=>'estfig2';return m};
      ESF[k]={geo:g,mat:{red:mk(0xff5a3c),blue:mk(0x4fc8ff),hurt:mk(0,1)}};if(typeof S!=='undefined'&&S&&S.phase==='play'&&!animating)render()}catch(e){console.warn('figura',k,e);ESF[k]=0}};
  im.onerror=()=>{ESF[k]=0};im.src='art/fig/'+k+'.webp?v=2'   /* subir el número al rehacer las figuras: así no sale la copia guardada */;return null}
function estBase(c){const k='base'+c;if(EST[k])return EST[k];const T0=estStone(),col=c==='red'?0xff3a22:0x2f9dff,g=new THREE.CylinderGeometry(.36,.43,.11,8,1),e=new THREE.TorusGeometry(.405,.014,6,8);
  return EST[k]={g,e,m:new THREE.MeshStandardMaterial({map:T0.map,normalMap:T0.nrm,color:0x3c4347,roughness:.6,metalness:.3,flatShading:true}),em:new THREE.MeshBasicMaterial({color:col})}}
function estTag(atk,hp,mx,c){const k='e'+atk+'/'+hp+'/'+mx+c;if(VOXC[k])return VOXC[k];const cv=document.createElement('canvas');cv.width=256;cv.height=88;const x=cv.getContext('2d'),B=c==='red'?'#ff6a4a':'#62c4ff';
  const sh=(i)=>{x.beginPath();x.moveTo(26+i,6+i);x.lineTo(230-i,6+i);x.lineTo(250-i*1.3,44);x.lineTo(230-i,82-i);x.lineTo(26+i,82-i);x.lineTo(6+i*1.3,44);x.closePath()};
  sh(0);x.fillStyle='rgba(8,11,15,.92)';x.fill();x.lineWidth=4;x.strokeStyle=B;x.stroke();sh(7);x.lineWidth=1.5;x.strokeStyle='rgba(255,255,255,.18)';x.stroke();
  x.font='bold 46px Segoe UI,Arial,sans-serif';x.textBaseline='middle';x.fillStyle='#ffd27a';x.fillText('⚔'+atk,26,46);x.fillStyle=hp<mx?'#ff8f7c':'#fff';x.fillText('♥',136,46);x.fillStyle=hp<mx?'#ffb4a6':'#fff';x.fillText(hp,172,46);
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return VOXC[k]=new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true})}
const voxFig0=voxFig;
voxFig=function(o,k,p){if(!estFigs()||window.VOX_OFF||!DEPIE||!o||!o.userData.stand)return voxFig0(o,k,p);
  const F=estFig(k);if(!F)return voxFig0(o,k,p);if(!VOXD[k])voxLoad(k);   /* los cubitos hacen falta para el estallido al morir */
  const lado=p?p.c:'blue',s=1.08*(VOXS[k]||1),t=new THREE.Group(),m=new THREE.Mesh(F.geo,F.mat[lado]),b=estBase(lado);
  m.castShadow=true;m.receiveShadow=false;m.scale.setScalar(s);m.userData.vox=1;m.userData.s=s;m.userData.k=k;
  m.rotation.y=-.1;   /* quietas, sin respirar ni balancearse (12-dic-2026, lo pidió David) */
  m.onBeforeRender=()=>{m.material=m.userData.hurt>performance.now()?F.mat.hurt:F.mat[lado]};
  t.position.set(0,.1,VOX_Z*.75);t.rotation.x=-VOX_INC*.9;t.add(m);o.add(t);
  const bs=new THREE.Mesh(b.g,b.m),be=new THREE.Mesh(b.e,b.em);bs.position.set(0,.055,VOX_Z*.75);be.position.set(0,.07,VOX_Z*.75);be.rotation.x=Math.PI/2;be.rotation.z=Math.PI/8;bs.castShadow=bs.receiveShadow=true;o.add(bs,be);
  o.userData.flip.visible=false;o.userData.vox=m;if(o.userData.aura)o.userData.aura.visible=false;
  if(p){const e=new THREE.Sprite(estTag(ATKP(p.t,p),HP(p),Math.max(HP(p),T[p.t].hp),lado));e.scale.set(.62,.213,1);e.position.set(0,1.28,VOX_Z-.55);e.renderOrder=7;o.add(e)}
  return true};

/* ---------- rivales ocultos: la misma figura negra para todos (12-dic-2026, lo pidió David) ----------
   Un encapuchado en 3D. Cuando la carta se descubre (recibe daño, combate…) se rompe y sale la figura de verdad. */
const SOMB={vis:new Set(),rev:{}};
function estJunta(L){let n=0;L=L.map(g=>g.index?g.toNonIndexed():g);L.forEach(g=>n+=g.attributes.position.count);const o=new THREE.BufferGeometry();
  for(const[k,m]of[['position',3],['normal',3]]){const F=new Float32Array(n*m);let i=0;for(const g of L){F.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(F,m))}return o}
function sombGeo(){if(SOMB.g)return SOMB.g;
  /* tela: alrededor (a) y hacia arriba (v), con pliegues que se abren abajo */
  const tela=(nv,fn)=>{const na=72,P=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=na;i++)P.push(...fn(i/na*Math.PI*2,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+na+1;I.push(a,b,a+1,a+1,b,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
  const mez=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][0]){const a=T[i-1],b=T[i],u=(v-a[0])/(b[0]-a[0]),q=u*u*(3-2*u);return a[1]+(b[1]-a[1])*q}return T[T.length-1][1]};
  const tunica=tela(26,(a,v)=>{const R=mez([[0,.33],[.45,.2],[.72,.2],[.88,.225],[1,.07]],v)*(1+(.13*(1-v)**1.3+.015)*Math.sin(a*9+Math.sin(v*4)*1.2)+.05*(1-v)*Math.sin(a*4+1));return[Math.sin(a)*R*1.08,v*.86+(v<.01?.02*Math.sin(a*13):0),Math.cos(a)*R*.82]});
  const capa=tela(14,(a,v)=>{const R=mez([[0,.285],[.6,.25],[1,.085]],v)*(1+.055*(1-v)*Math.sin(a*11));return[Math.sin(a)*R*1.16,.56+v*.33-(1-v)**2*.05*(1+Math.sin(a*7)+.6*Math.sin(a*17)),Math.cos(a)*R*.86]});
  const cap=new THREE.SphereGeometry(.155,40,28,0,Math.PI*2,.82,Math.PI-.82);cap.rotateX(Math.PI/2+.12);{const p=cap.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=Math.max(0,y/.155),b=Math.max(0,-z/.155);y*=1.2;y+=k*k*.05;z-=k*.05+b*.03;x*=1-.22*k*k;p.setXYZ(i,x,y+.99,z)}cap.computeVertexNormals()}
  const borde=new THREE.TorusGeometry(.117,.017,8,36);borde.scale(.96,1.22,1);borde.rotateX(.12);borde.translate(0,.985,.1);
  const tubo=(A,B,r0,r1)=>{const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),g=new THREE.CylinderGeometry(r1,r0,a.distanceTo(b),14,1);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize())));g.translate((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2);return g};
  const mangas=[-1,1].flatMap(q=>[tubo([q*.22,.74,.03],[q*.2,.58,.16],.075,.07),tubo([q*.2,.6,.15],[q*.035,.6,.27],.06,.078)]);
  const hoja=new THREE.CylinderGeometry(.034,.004,.52,4,1);hoja.scale(1,1,.35);hoja.translate(0,.28,.29);
  const guarda=new THREE.BoxGeometry(.2,.026,.04);guarda.translate(0,.545,.29);const pomo=new THREE.SphereGeometry(.026,10,8);pomo.translate(0,.69,.29);
  const ojos=[-1,1].map(q=>{const e=new THREE.SphereGeometry(.0165,10,8);e.scale(1.5,.6,.6);e.rotateZ(q*.25);e.translate(q*.043,.995,.118);return e}),cara=new THREE.SphereGeometry(.128,20,16);cara.scale(.9,1.1,.8);cara.translate(0,.985,.005);
  return SOMB.g={tela:estJunta([tunica,capa,cap,borde,...mangas]),arma:estJunta([hoja,guarda,tubo([0,.55,.29],[0,.68,.29],.015,.015),pomo]),ojos:estJunta(ojos),cara}}
function sombMat(c){const k='m'+c;if(SOMB[k])return SOMB[k];const col=c==='red'?0xff4a30:0x3fa8ff;
  const mk=(o,f)=>{const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,...o});m.onBeforeCompile=sh=>{sh.uniforms.rimC={value:new THREE.Color(col)};sh.uniforms.rimF={value:f};
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec3 rimC;uniform float rimF;\nvoid main() {').replace('#include <emissivemap_fragment>',`{vec3 V=normalize(vViewPosition);float f=1.-clamp(dot(normal,V),0.,1.),k=max(dot(normal,normalize(vec3(-.55,.75,.5))),0.);
      totalEmissiveRadiance+=diffuseColor.rgb*(.1+1.6*k*k);sombR=rimC*pow(f,2.6)*rimF;}`).replace('#include <tonemapping_fragment>','gl_FragColor.rgb=gl_FragColor.rgb*.12+sombR;').replace('uniform float rimF;','uniform float rimF;vec3 sombR=vec3(0.);')};m.customProgramCacheKey=()=>'estsomb';return m};
  return SOMB[k]={tela:mk({color:0x1a1c24,roughness:.8,metalness:0},.42),arma:mk({color:0x8a909c,roughness:.35,metalness:.5},.3),ojos:new THREE.MeshBasicMaterial({color:col}),cara:new THREE.MeshBasicMaterial({color:0x010102})}}
function sombFig(c){const g=sombGeo(),m=sombMat(c),t=new THREE.Group();for(const k of['tela','arma','ojos','cara']){const q=new THREE.Mesh(g[k],m[k]);q.castShadow=k==='tela';t.add(q)}
  t.scale.setScalar(1.02);t.position.set(0,.1,VOX_Z*.75);t.rotation.x=-.3;return t}
function sombPon(o,c,quita){const t=sombFig(c);o.add(t);if(quita)return t;const b=estBase(c),bs=new THREE.Mesh(b.g,b.m),be=new THREE.Mesh(b.e,b.em);bs.position.set(0,.055,VOX_Z*.75);be.position.set(0,.07,VOX_Z*.75);be.rotation.x=Math.PI/2;be.rotation.z=Math.PI/8;bs.castShadow=bs.receiveShadow=true;o.add(bs,be);
  o.userData.flip.visible=false;if(o.userData.aura)o.userData.aura.visible=false;t.children.concat(bs,be).forEach(q=>q.userData.cell=o.userData.cell);return t}
/* trozos negros que saltan al descubrirse */
function sombRompe(x,z,c){const n=34,g=SOMB.tr||(SOMB.tr=new THREE.TetrahedronGeometry(.07)),m=new THREE.InstancedMesh(g,sombMat(c).tela,n),D=[],O=new THREE.Object3D();for(let i=0;i<n;i++){const a=Math.random()*6.28,v=.5+Math.random()*1.5;D.push([Math.cos(a)*v,1.2+Math.random()*2.2,Math.sin(a)*v,.25+Math.random()*.8,Math.random()*9,.5+Math.random()])}
  m.frustumCulled=false;m.raycast=()=>{};R3.scene.add(m);const t0=performance.now();FX.push(()=>{const t=(performance.now()-t0)/1000;if(t>.95){R3.scene.remove(m);m.dispose&&m.dispose();return false}
    D.forEach((d,i)=>{O.position.set(x+d[0]*t,Math.max(.03,d[3]+d[1]*t-4.6*t*t),z+VOX_Z*.6+d[2]*t);O.rotation.set(d[4]+t*9,d[4]*2+t*7,0);O.scale.setScalar(d[5]*(1-t/.95));O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.instanceMatrix.needsUpdate=true;return true})}
function sombSync(V){if(!S||!S.board||S.phase==='setup'){SOMB.vis.clear();SOMB.rev={};return}if(window.VOX_OFF||!DEPIE)return;const now=performance.now();
  for(const o of R3.dyn.children.slice()){const c=o.userData.cell;if(!c||!o.userData.flip||!o.userData.stand)continue;const p=S.board.find(q=>q.r===c[0]&&q.x===c[1]);if(!p||p.c===V||p.t==='Bo')continue;
    if(!p.rv&&S.phase!=='over'){sombPon(o,p.c);SOMB.vis.add(p.id);continue}
    if(S.phase==='over'){SOMB.vis.delete(p.id);continue}
    if(SOMB.vis.has(p.id)){   /* se acaba de descubrir: en el tablero, justo con el golpe; tras la escena de combate, al volver */
      if(animating&&!BBRUN){sombEsp(o,p,1e9);continue}
      SOMB.vis.delete(p.id);const L=S.last||{},es=q=>q&&q[0]===p.r&&q[1]===p.x,far=L.from&&L.to&&Math.max(Math.abs(L.from[0]-L.to[0]),Math.abs(L.from[1]-L.to[1]))>1;
      SOMB.rev[p.id]=now+(BBRUN&&es(L.to)?(far?620:420):es(L.from)&&BBRUN?60:250)}
    if(SOMB.rev[p.id]>now)sombEsp(o,p,SOMB.rev[p.id]);else delete SOMB.rev[p.id]}}
/* mientras llega el momento se ve la figura negra encima de la de verdad, que está escondida */
function sombEsp(o,p,cuando){const ver=o.children.filter(q=>q.visible&&q!==o.userData.flip&&!(q.isMesh&&(q.geometry===estBase(p.c).g||q.geometry===estBase(p.c).e))),flip=o.userData.flip.visible;ver.forEach(q=>q.visible=false);o.userData.flip.visible=false;
  const t=sombPon(o,p.c,1);if(cuando>=1e9)return;FX.push(()=>{if(!o.parent)return false;const now=performance.now();if(now<cuando)return true;
    if(t.parent){o.remove(t);ver.forEach(q=>q.visible=true);o.userData.flip.visible=flip;if(SOMB.rev[p.id]){delete SOMB.rev[p.id];sombRompe(o.position.x,o.position.z,p.c);try{cellFlash(p.r,p.x,p.c==='red'?0xff5a30:0x40a0ff)}catch(e){}}}
    const k=Math.min(1,(now-cuando)/320),e=1-Math.pow(1-k,3),f=o.userData.vox&&o.userData.vox.parent;if(f)f.scale.setScalar(.55+.45*e+.12*Math.sin(k*Math.PI));return k<1})}

/* ---------- zonas marcadas: un solo contorno brillante alrededor de todas las casillas juntas ---------- */
const ESTZ={};
function estZMat(col,fill){const k=col+'/'+fill;if(ESTZ[k])return ESTZ[k];return ESTZ[k]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cT:CARD_T,col:{value:new THREE.Color(col)},fl:{value:fill}},
  vertexShader:'attribute vec4 ed;attribute vec4 co;varying vec2 vU;varying vec4 vE;varying vec4 vC;void main(){vU=uv;vE=ed;vC=co;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float cT,fl;uniform vec3 col;varying vec2 vU;varying vec4 vE;varying vec4 vC;
    void main(){vec2 p=vec2(vU.x,vU.y*${CZ.toFixed(3)});float H=${CZ.toFixed(3)},d=9.;
      if(vE.x>.5)d=min(d,p.y);if(vE.y>.5)d=min(d,1.-p.x);if(vE.z>.5)d=min(d,H-p.y);if(vE.w>.5)d=min(d,p.x);
      if(vC.x>.5)d=min(d,length(p));if(vC.y>.5)d=min(d,length(p-vec2(1.,0.)));if(vC.z>.5)d=min(d,length(p-vec2(1.,H)));if(vC.w>.5)d=min(d,length(p-vec2(0.,H)));
      float pul=.88+.12*sin(cT*2.6);float line=smoothstep(.065,.035,d)*smoothstep(.0,.015,d);float gl=exp(-d*5.5);
      vec3 c=mix(col,vec3(1.),line*.55);float a=clamp(fl*pul+gl*.75*pul+line,0.,1.);gl_FragColor=vec4(c,a);}`})}
function estZone(cells,col,fill,y){const has=new Set(cells.map(([r,c])=>r+','+c)),H=(r,c)=>has.has(r+','+c),P=[],U=[],E=[],C=[],I=[];let n=0;
  for(const q of has){const[r,c]=q.split(',').map(Number),w=W(r,c),u=!H(r-1,c),d=!H(r+1,c),l=!H(r,c-1),R=!H(r,c+1),e=[u,R,d,l].map(Number),k=[!H(r-1,c-1),!H(r-1,c+1),!H(r+1,c+1),!H(r+1,c-1)].map(Number);
    for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){P.push(w.x-.5+a,0,w.z+(b-.5)*CZ);U.push(a,b);E.push(...e);C.push(...k)}I.push(n,n+2,n+1,n,n+3,n+2);n+=4}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('ed',new THREE.Float32BufferAttribute(E,4));g.setAttribute('co',new THREE.Float32BufferAttribute(C,4));g.setIndex(I);
  const m=new THREE.Mesh(g,estZMat(col,fill));m.position.y=y;m.renderOrder=3;m.raycast=()=>{};R3.dyn.add(m);return m}
const ESTCOL={a:0xffc24a,v:0xff4a2a,h:0x3dff8a,t:0xb060ff,c:0x38e0e0};
const sync3D0=sync3D;
sync3D=function(V,setup,tgt,selId){if(!estFigs()||!R3)return sync3D0(V,setup,tgt,selId);
  const r0=RNG,old=R3.dyn.children.filter(o=>o.raycast&&o.isMesh&&o.geometry.attributes.ed);RNG=null;let r;try{r=sync3D0(V,setup,tgt,selId)}finally{RNG=r0}old.forEach(o=>o.geometry.dispose());
  try{sombSync(V)}catch(e){console.warn('estilo sombra',e)}
  if(EST.on&&R3.chests)for(const k in R3.chests)if(R3.chests[k].g.visible&&CHEST[k])estZone(CHEST[k],0xc88a22,.07,.011);
  if(setup){const z=[];for(const o of R3.dyn.children)if(o.isMesh&&o.material===MAT.zone){z.push([Math.round((o.position.z-W(0,0).z)/(W(1,0).z-W(0,0).z)),Math.round(o.position.x-W(0,0).x)]);o.visible=false}
    if(z.length)estZone(z,V==='red'?0xff6a4a:0x58b4ff,.13,.012);return r}
  /* aros y puntos viejos → zonas: se agrupan por color y la marca vieja se queda invisible (para los clics) */
  const G=new Map(),add=(k,c)=>{if(!G.has(k))G.set(k,[]);G.get(k).push(c)},ms=[[MAT.atk,'atk'],[MAT.heal,'heal'],[MAT.tele,'tele'],[MAT.call,'call'],[MAT.chest,'chest'],[MAT.sel,'sel'],[MAT.dot,'dot'],[MAT.last,'last']];
  for(const o of R3.dyn.children){if(!o.isMesh)continue;const f=ms.find(q=>q[0]===o.material);if(!f)continue;const c=Math.round(o.position.x-W(0,0).x),rr=Math.round((o.position.z-W(0,0).z)/(W(1,0).z-W(0,0).z));add(f[1],[rr,c]);o.visible=false}
  if(r0)r0.forEach((g,i)=>{if(g.c.length)estZone(g.c,ESTCOL[g.k]||0xffc24a,.13,.012+i*.002)});
  const Z={dot:[0x58b4ff,.2,.02],last:[0xd8c08a,.06,.009],atk:[0xff3b3b,.34,.032],heal:[0x3dff8a,.28,.032],tele:[0xb060ff,.28,.034],call:[0x38e0e0,.26,.034],chest:[0xffc83a,.3,.034],sel:[0xffc400,.42,.03]};
  for(const[k,c]of G){const z=Z[k];if(k==='sel'||k==='atk'||k==='heal')c.forEach(q=>estZone([q],...z));else estZone(c,...z)}
  return r};

/* ---------- botón 🗿 en la barra y oscurecido de los bordes de la pantalla ---------- */
function estToggle(){ESTILO=!ESTILO;try{localStorage.setItem('lgc:estilo',ESTILO?'1':'0')}catch(e){}estApply();if(typeof S!=='undefined'&&S&&!animating)render()}
if(!MOVIL){const st=document.createElement('style');st.textContent='#estvin{display:none;position:fixed;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at 50% 48%,transparent 52%,rgba(0,6,10,.55) 82%,rgba(0,3,6,.88) 100%)}body.estm #estvin{display:block}';document.head.appendChild(st);
  const btn=()=>{const d=document.getElementById('depie');if(!d||document.getElementById('estbt'))return;const b=d.cloneNode(false);b.id='estbt';b.title='Estilo del tablero: mazmorra / de siempre';b.setAttribute('aria-label',b.title);b.textContent='🗿';b.classList.toggle('on',ESTILO);b.onclick=estToggle;d.after(b)};
  const r1=render;render=function(){const x=r1.apply(this,arguments);try{btn()}catch(e){}return x};
  addEventListener('DOMContentLoaded',()=>{const v=document.createElement('div');v.id='estvin';const c=document.querySelector('canvas');if(c&&c.parentNode)c.after(v);else document.body.prepend(v)})}

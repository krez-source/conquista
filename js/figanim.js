/* (12-dic-2026, lo pidió David): figuras 3D con esqueleto que corren, atacan, encajan golpes y caen. Guerrero de Luz (So_blue), Arquero de Luz (R_blue) y Mago Blanco (Ma_blue: el rayo sale del orbe de su bastón; «orbe»:1).
   dis = ms que tarda en tensar el arco: de lejos, el golpe del juego (flecha y números) espera a que suelte; de cerca golpea con el arco (clip «tajo»).
   Los .glb se hacen con tools/figuras_anim (cuerpo de ComfyUI + rig_so.py + mov.py). Al rehacerlos: pasar por tools/figuras_anim/ligero.py a art/anim/ y subir v. Solo con el estilo Mazmorra en PC. */
const FA={K:{Sf_blue:{url:'art/anim/Sf_blue.glb',esc:1.3,v:3},crm_Ku:{url:'art/anim/crm_Ku.glb',esc:1.45,v:2},crm_Kt:{url:'art/anim/crm_Kt.glb',esc:1.45,v:3},M_blue:{url:'art/anim/M_blue.glb',esc:1.45,v:4},G_blue:{url:'art/anim/G_blue.glb',esc:1.72,v:4,giro:.85},So_blue:{url:'art/anim/So_blue.glb',esc:1.36,v:2},Te_blue:{url:'art/anim/Te_blue.glb',esc:1.36,v:6},R_blue:{url:'art/anim/R_blue.glb',esc:1.36,v:2,dis:620},Ma_blue:{url:'art/anim/Ma_blue.glb',esc:1.33,v:2,dis:700,orbe:1}},I:new Map(),muertos:[]};
/* 13-dic-2026: las figuras van comprimidas con Draco (como los escenarios); el descompresor está en lib/draco */
function faLoader(){if(!FA.L){FA.L=new THREE.GLTFLoader();if(THREE.DRACOLoader){const D=new THREE.DRACOLoader();D.setDecoderPath('lib/draco/');FA.L.setDRACOLoader(D)}}return FA.L}
function faTpl(k){const K=FA.K[k];if(!K)return null;if(K.buf)return K;if(!K.req){K.req=1;fetch(K.url+'?v='+(K.v||1)).then(r=>{if(!r.ok)throw Error('no está '+K.url);return r.arrayBuffer()}).then(b=>{K.buf=b;if(S&&S.phase==='play'&&!animating)render()}).catch(e=>console.warn('figanim',e))}return null}
function faNew(k,id,lado){const K=FA.K[k],I={k,id,lado,root:new THREE.Group(),yaw:null,yt:null,run:null,act:null};FA.I.set(id,I);
  faLoader().parse(K.buf.slice(0),'',g=>{const sc=g.scene;sc.position.y=.46;const w=new THREE.Group();w.add(sc);w.scale.setScalar(K.esc);I.w=w;I.root.add(w);I.mats=[];
    sc.traverse(o=>{if(!o.isSkinnedMesh)return;o.frustumCulled=false;o.castShadow=true;o.raycast=()=>{};const m=o.material;m.emissive=new THREE.Color(.5,.5,.5);m.emissiveMap=m.map;if(m.map)m.map.anisotropy=8;I.mats.push(m)});
    I.mx=new THREE.AnimationMixer(sc);I.ac={};g.animations.forEach(a=>{const c=I.ac[a.name]=I.mx.clipAction(a);if(!/espera|correr/.test(a.name)){c.setLoop(THREE.LoopOnce);c.clampWhenFinished=true}});
    I.mx.addEventListener('finished',e=>{if(I.muere)return;if(I.act===e.action){faPlay(I,'espera',.22);I.yt=null}});I.ac.espera.time=Math.random()*2;faPlay(I,'espera',0);if(I.cola){I.cola();I.cola=null}},e=>console.warn('figanim',e));return I}
function faPlay(I,n,f){const c=I.ac&&I.ac[n];if(!c||I.act===c&&/espera|correr/.test(n))return;const a=I.act;c.reset();c.setEffectiveWeight(1);c.play();if(a&&a!==c&&f)c.crossFadeFrom(a,f,false);else if(a&&a!==c)a.stop();I.act=c}
const faRest=(o,I)=>o.rotation.y+(I&&FA.K[I.k].giro||.45);   /* en reposo mira hacia la cámara, un poco de lado */
const FAY=.03;let faT=0;
function faPaso(){const n=performance.now(),dt=Math.min(.06,(n-(faT||n))/1000);faT=n;if(!R3||!R3.dyn)return true;
  for(const I of FA.I.values()){if(!I.mx)continue;const o=I.o,fu=I.muere||I.ata;if(!fu&&(!o||!o.parent))continue;
    if(I.run&&o&&!fu){const R=I.run,k=Math.min(1,(n-R.t0)/R.T);o.position.set(R.a.x+(R.b.x-R.a.x)*k,0,R.a.z+(R.b.z-R.a.z)*k);I.arc=R.salto?Math.sin(Math.PI*k)*R.salto:0;
      if(k>=1){I.run=null;I.arc=0;if(R.salto){I.yt=Math.atan2(R.tg.x-R.b.x,R.tg.z-R.b.z);faPlay(I,'atacar',.12)}else{I.yt=null;faPlay(I,'espera',.18)}}}
    const gy=fu?0:o.rotation.y,ob=I.yt!==null?I.yt:I.muere?I.yaw:faRest(o,I);if(I.yaw===null)I.yaw=ob;let d=ob-I.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));I.yaw+=d*Math.min(1,dt*(I.yt!==null?16:7));I.w.rotation.y=I.yaw-gy;
    if(!fu)I.root.position.set(0,FAY-o.position.y+(I.arc||0),VOX_Z*.75);   /* el juego da un saltito al atacar: aquí va por el suelo */
    const v=!fu&&o.userData.vox,h=v&&v.userData.hurt||0;if(h>n&&I.h!==h){I.h=h;if(!(I.noG>n)){faPlay(I,'golpe',.06)}}
    const r=h>n?Math.min(1,(h-n)/200):I.rojo>n?(I.rojo-n)/300:0;I.mats.forEach(m=>m.emissive.setRGB(.5+r*1.1,.5-r*.35,.5-r*.35));
    I.mx.update(dt)}
  return true}
const voxFigA=voxFig;
voxFig=function(o,k,p){const r=voxFigA(o,k,p);try{if(p&&FA.K[k]&&estFigs()&&DEPIE&&!window.VOX_OFF&&!window.FA_OFF&&o.userData.vox&&o.userData.stand&&faTpl(k)){let I=FA.I.get(p.id);if(!I||I.k!==k||I.muere)I=faNew(k,p.id,p.c);
    if(!FA.on){FA.on=1;FX.push(faPaso)}o.userData.vox.visible=false;I.o=o;I.root.position.set(0,FAY,VOX_Z*.75);o.add(I.root);o.userData.fa=I;{const B=estBase(p.c);o.children.forEach(q=>{if(q.geometry===B.g)q.visible=false;if(q.geometry===B.e)q.position.y=.03})}   /* sin peana: solo el aro del color del bando */if(I.w&&I.yaw!==null)I.w.rotation.y=I.yaw-Math.atan2(R3.cam.position.x-o.position.x,R3.cam.position.z-o.position.z)}}catch(e){console.warn('figanim',e)}return r};
const sync3DA=sync3D;
sync3D=function(){
  /* Carga que mata: el enemigo sigue en su casilla hasta que llega el golpe (FA.ghost); después se rompe como siempre */
  let b0=null;try{const L=S&&S.last,n=S&&(S.n||0);
    if(L&&L.sp&&/Carga$/.test(L.sp.k)&&L.to&&FA.ghN!==n){FA.ghN=n;FA.ghost=null;const dz=(L.area||[]).find(z=>z.dead&&z.r===L.to[0]&&z.x===L.to[1]),q=dz&&(FA.prevB||[]).find(p=>p.r===dz.r&&p.x===dz.x);
      if(q&&!S.board.some(p=>p.id===q.id)){FA.ghost={p:q,n};FA.cargaHit=performance.now()+450}}
    if(FA.ghost&&FA.ghost.n===n&&performance.now()<(FA.cargaHit||0)-15){b0=S.board;S.board=b0.concat([FA.ghost.p])}}catch(e){}
  let r;try{r=sync3DA.apply(this,arguments)}finally{if(b0){FA.prevB=b0;S.board=b0}else if(S)FA.prevB=S.board}try{
    for(const[id,I]of FA.I)if(!I.muere&&!(S&&S.board&&S.board.some(p=>p.id===id)))I.fuera=1;else I.fuera=0;
    if(!animating&&!BBRUN)for(const[id,I]of FA.I)if(I.fuera&&!I.muere)FA.I.delete(id);
    /* 13-dic-2026 (lo pidió David): en una Carga la figura salta hasta la casilla, al caer ataca, y el daño sale con el golpe (FA.cargaHit, lo espera menus.js) */
    const L=S&&S.last,cg=L&&L.sp&&/Carga$/.test(L.sp.k)&&L.from&&L.to&&FA.cgN!==(S.n||0)?W(L.from[0],L.from[1]):null;
    R3.anim=R3.anim.filter(a=>{const I=a.o.userData.fa;if(!I||!I.mx)return true;const D=a.a.distanceTo(a.b);if(D<.1)return true;
      const sal=cg&&Math.hypot(a.a.x-cg.x,a.a.z-cg.z)<.3;
      if(sal){FA.cgN=S.n||0;FA.cargaHit=performance.now()+560+430;I.run={a:a.a.clone(),b:a.b.clone(),t0:performance.now(),T:560,salto:.55+D*.06,tg:W(L.to[0],L.to[1])}}else
      I.run={a:a.a.clone(),b:a.b.clone(),t0:performance.now(),T:260+D*400};I.yt=Math.atan2(a.b.x-a.a.x,a.b.z-a.a.z);a.o.position.copy(a.a);faPlay(I,'correr',.1);return false});
  }catch(e){console.warn('figanim',e)}return r};
/* la flecha que vuela es la suya (la misma pieza 3D que lleva en el arco) */
const bbProjA=bbProj;
bbProj=function(k,wa,wd,col,ms,sz){const I=k==='arrow'&&FA.tira;if(!I||!I.mx)return bbProjA(k,wa,wd,col,ms,sz);const g=new THREE.Group(),c=new THREE.Vector3(.197,.008,.15),e=FA.K[I.k].esc;
  I.w.traverse(o=>{if(!o.isSkinnedMesh||o.material.name!=='flecha')return;const m=new THREE.Mesh(o.geometry,new THREE.MeshBasicMaterial({map:o.material.map,alphaTest:.5,side:THREE.DoubleSide,color:0xd8ffff}));m.position.copy(c).multiplyScalar(-1);g.add(m)});g.scale.setScalar(e);
  const gl=bbSpr('ball',0x66e8ff,1);gl.scale.set(.5,.5,1);R3.scene.add(g);const zo=VOX_Z*.75,A0=new THREE.Vector3(wa.x,1.05,wa.z+zo),B0=new THREE.Vector3(wd.x,.62,wd.z+zo),P=k=>new THREE.Vector3().lerpVectors(A0,B0,k).setY(A0.y+(B0.y-A0.y)*k+Math.sin(k*Math.PI)*.16);let t0=null,n=0;
  FX.push(t=>{if(t0===null)t0=t;const q=Math.min(1,(t-t0)/ms),a=P(q*.94+.04),b=P(q*.94+.06);g.position.copy(a);g.lookAt(b);gl.position.copy(b);
    if(n++%2===0){const s=bbSpr('ball',0x9af4ff,1);s.position.copy(a);s.scale.setScalar(.16);let t1=null;FX.push(u=>{if(t1===null)t1=u;const z=(u-t1)/320;s.material.opacity=.6*Math.max(0,1-z);s.scale.setScalar(.16*(1-z*.6));if(z>=1){R3.scene.remove(s);s.material.dispose();return false}return true})}
    if(q>=1){R3.scene.remove(g);R3.scene.remove(gl);gl.material.dispose();g.children.forEach(m=>m.material.dispose());return false}return true})};
/* el rayo del mago, de fuego (lo pidió David: su habilidad es de fuego): el orbe se carga mientras lo levanta y el rayo sale de él */
const faOrbe=I=>{let b=null;I.w.traverse(o=>{if(o.name==='orbe')b=o});return b};
function faCarga(I,ms){const b=faOrbe(I);if(!b)return;const g=bbSpr('ball',0xff5a14,1),h=bbSpr('ball',0xffc060,1);g.material.opacity=h.material.opacity=0;let t0=null;FX.push(t=>{if(t0===null)t0=t;const e=t-t0,k=Math.min(1,e/ms),z=e<ms?1:Math.max(0,1-(e-ms)/420);b.getWorldPosition(g.position);h.position.copy(g.position);const l=1+.12*Math.sin(t*.05);g.scale.setScalar(Math.max(.01,(.3+1.1*k*k)*l*z));h.scale.setScalar(Math.max(.01,.5*k*k*l*z));g.material.opacity=.75*z;h.material.opacity=.9*z;
    if(z<=0){for(const s of[g,h]){R3.scene.remove(s);s.material.dispose()}return false}return true})}
const bbProjB=bbProj;
bbProj=function(k,wa,wd,col,ms,sz){const I=FA.tira,b=I&&I.mx&&FA.K[I.k].orbe&&faOrbe(I);if(!b)return bbProjB(k,wa,wd,col,ms,sz);
  const A=new THREE.Vector3(),B=new THREE.Vector3(wd.x,.62,wd.z+VOX_Z*.75),D=new THREE.Vector3(),U=new THREE.Vector3(),L=[];b.getWorldPosition(A);const N=Math.max(18,Math.round(A.distanceTo(B)*11));for(let j=0;j<3;j++)for(let i=0;i<N;i++){const s=bbSpr('ball',j?0xff3c08:0xff8a24,1);s.material.opacity=0;L.push([s,j,i/(N-1)])}
  const im=bbSpr('ball',0xff6a1a,1);im.material.opacity=0;let t0=null,lt=0,Z=[];
  FX.push(t=>{if(t0===null)t0=t;const e=t-t0,fr=Math.min(1,e/(ms*.75)),ap=e>ms+120?Math.max(0,1-(e-ms-120)/200):1;b.getWorldPosition(A);D.subVectors(B,A);U.set(-D.z,0,D.x).normalize();
    if(t-lt>55||!Z.length){lt=t;Z=[0,1,2].map(j=>Array.from({length:9},(_,i)=>i===0||i===8?[0,0]:[(Math.random()-.5)*(j?.5:.14),(Math.random()-.5)*(j?.42:.12)]))}
    for(const[s,j,k]of L){const q=k*8,i=Math.min(7,Math.floor(q)),w=q-i,x=Z[j][i][0]*(1-w)+Z[j][i+1][0]*w,y=Z[j][i][1]*(1-w)+Z[j][i+1][1]*w;s.position.copy(A).addScaledVector(D,k).addScaledVector(U,x);s.position.y+=y;s.scale.setScalar(j?.10:.19);s.material.opacity=k<=fr?(j?.6:.7)*ap:0}
    if(ap===1&&fr>.2){const k=Math.random()*fr,s=bbSpr('ball',Math.random()<.4?0xffb030:0xff4a10,1),v=.5+Math.random()*.7,z0=.1+Math.random()*.16;s.position.copy(A).addScaledVector(D,k).addScaledVector(U,(Math.random()-.5)*.3);let t1=null;FX.push(u=>{if(t1===null)t1=u;const q=(u-t1)/420;s.position.y+=v*.012;s.scale.setScalar(z0*Math.max(.05,1-q));s.material.opacity=.85*Math.max(0,1-q);if(q>=1){R3.scene.remove(s);s.material.dispose();return false}return true})}   /* llamas que suben */
    im.position.copy(B);im.scale.setScalar(.9+.25*Math.sin(t*.06));im.material.opacity=fr>=1?.8*ap:0;
    if(ap<=0){for(const[s]of L){R3.scene.remove(s);s.material.dispose()}R3.scene.remove(im);im.material.dispose();return false}return true})};
/* golpes en el tablero */
const boardBattleA=boardBattle,bbWeaponA=bbWeapon;let faSinArma=0;
bbWeapon=function(){if(faSinArma)return;return bbWeaponA.apply(this,arguments)};   /* ya lleva su espada */
boardBattle=function(V){try{for(const q of FA.I.values())if(q.run&&q.o){q.o.position.set(q.run.b.x,0,q.run.b.z);q.run=null}   /* si aún iba corriendo, llega ya: si no, no se le encontraba en su casilla y no atacaba */
    const L=S.last,b=L.battle,ga=bbGrp(L.from[0],L.from[1]),gd=bbGrp(L.to[0],L.to[1]),A0=ga&&ga.userData.fa,D=gd&&gd.userData.fa,wa=W(...L.from),wd=W(...L.to),y=Math.atan2(wd.x-wa.x,wd.z-wa.z);let A=A0;
    if(!A&&b&&!L.heal&&b.aHp1<=0)for(const q of FA.I.values())if(q.mx&&!q.muere&&q.o&&q.lado===b.ac&&!S.board.some(p=>p.id===q.id)&&Math.hypot(q.o.position.x-wa.x,q.o.position.z-wa.z)<.3){A=q;q.ata=1;q.run=null;if(q.yaw===null)q.yaw=y;R3.scene.add(q.root);q.root.position.set(wa.x,FAY,wa.z+VOX_Z*.75)}   /* el que ataca y muere por la respuesta ya no está en el tablero: primero da su golpe y luego cae */
    if(b&&!L.heal){const far=!!(b.vol||b.far)||Math.max(Math.abs(L.from[0]-L.to[0]),Math.abs(L.from[1]-L.to[1]))>1,H=far?620:420;
      for(const q of[A,D])if(q&&q.run){q.o.position.set(q.run.b.x,0,q.run.b.z);q.run=null}
      FA.gol={y,H,t:performance.now()};
      const cerca=I=>I.ac.tajo?'tajo':'atacar',dis=far&&A&&A.mx&&FA.K[A.k].dis||0;
      if(A&&A.mx){A.yt=y;faPlay(A,far?'atacar':cerca(A),.07);A.act.timeScale=far&&!dis?420/H:1;if(!far)faSinArma=1}
      if(D&&D.mx){D.yt=y+Math.PI;if(b.aHp0>b.aHp1&&b.dHp1>0&&!far){D.noG=performance.now()+H+700;setTimeout(()=>{if(!D.muere)faPlay(D,cerca(D),.07)},H-60)}}
      if(dis){BBRUN=true;if(FA.K[A.k].orbe)faCarga(A,dis);setTimeout(()=>{const o=S.last;FA.gol.t=performance.now();S.last=L;FA.tira=A;try{boardBattleA(V);if(L.battle.vol)setTimeout(()=>{FA.tira=null},500);else FA.tira=null}catch(e){console.error(e);BBRUN=false;animating=false;render()}finally{S.last=o}},dis);return}}
  }catch(e){console.warn('figanim',e)}try{return boardBattleA.apply(this,arguments)}finally{faSinArma=0}};
/* al morir: cae al suelo y se hunde, en vez de romperse en cubitos */
const shatterA=shatter;
shatter=function(t,col,r,c,pre,vk){let I=null;try{const k=voxKey(t,vk||(ADV?col:advSkin(t,col)));if(FA.K[k]&&estFigs()&&!window.FA_OFF){const w=W(r,c);for(const q of FA.I.values())if(q.k===k&&q.mx&&!q.muere&&q.o&&(q.run?Math.hypot(q.run.b.x-w.x,q.run.b.z-w.z)<.3:Math.hypot(q.cx-w.x,q.cz-w.z)<.3||Math.hypot(q.o.position.x-w.x,q.o.position.z-w.z)<.3)&&!(S.board||[]).some(p=>p.id===q.id))I=q}}catch(e){}
  if(!I)return shatterA(t,col,r,c,pre,vk);
  const w=W(r,c),g=FA.gol&&performance.now()-FA.gol.t<250?FA.gol:null,t0=performance.now()+(g?g.H+(I.ata?480:0):I.ata?480:0);let cay=false;if(!pre)R3.graveHide=(R3.graveHide||0)+1;I.muere=1;I.run=null;if(g)I.yt=g.y+(I.ata?0:Math.PI);
  if(I.yaw===null)I.yaw=0;R3.scene.add(I.root);I.root.position.set(w.x,FAY,w.z+VOX_Z*.75);
  FX.push(()=>{const e=performance.now()-t0;if(e<0)return true;if(!cay){cay=true;faPlay(I,'caer',.08);I.rojo=performance.now()+300;try{sfx.boom()}catch(_){}cellFlash(r,c,col==='red'?0xff5030:0x80b8ff)}
    if(e>2300)I.root.position.y=FAY-(e-2300)/900*.5;if(e>3100){R3.scene.remove(I.root);FA.I.delete(I.id);I.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const q of['map','normalMap'])if(o.material[q])o.material[q].dispose();o.material.dispose()}});R3.graveHide=Math.max(0,(R3.graveHide||1)-1);if(!animating)render();return false}return true})};

// ---------- personajes (espacio de 300x400, suelo abajo) ----------
const CHAR={
  M:{helm:'crown',beard:'long',hair:'#d9d4cc',wpn:'scepter',armor:'gold',skin:'#c9a089'},
  G:{helm:'horns',beard:'full',hair:'#2a1d16',wpn:'sword',armor:'dark',skin:'#b98a72'},
  Co:{helm:'plume',beard:'stache',hair:'#5a3a24',wpn:'sabre',armor:'steel',skin:'#c69a80',medal:1},
  Ma:{helm:'tricorn',beard:'goatee',hair:'#3a2a20',wpn:'sabre',armor:'leather',skin:'#a87c64'},
  Ca:{helm:'visor',wpn:'sword',armor:'steel',shield:1},
  Te:{helm:'hood',wpn:'dagger',armor:'leather',skin:'#9a7a6a'},
  Sa:{helm:'kettle',beard:'full',hair:'#6a4428',wpn:'spear',armor:'steel',skin:'#b48a70'},
  So:{helm:'cap',beard:null,wpn:'spear',armor:'leather',skin:'#a88068',scar:1},
  D:{helm:'plague',wpn:'lantern',armor:'leather'},
  Gr:{helm:'hood',wpn:'flask',armor:'leather',skin:'#8f7466'},
  A:{helm:'hood',wpn:'dagger',armor:'dark',skin:'#7a6458'},
  H:{helm:'hood',wpn:'scepter',armor:'leather',skin:'#a88a7a'},
  R:{helm:'hood',wpn:'bow',armor:'leather',skin:'#9a7a66'}
};
const ARM={gold:['#f2d58a','#a8792a','#4a3210'],steel:['#a9adbb','#555a68','#15161c'],dark:['#6a6472','#2a2630','#08070a'],leather:['#8a6a4c','#4a3424','#160e09']};
function metalG(g,x0,y0,x1,y1,c){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,c[0]);gr.addColorStop(.45,c[1]);gr.addColorStop(1,c[2]);return gr}
function drawChar(g,t,col,glow){
  const[c1,c2,c3]=TEAM[col];
  if(t==='B')return drawBomb(g,glow);if(t==='F')return drawOrb(g,col);
  const C=CHAR[t];if(!C)return;const A=ARM[C.armor],cx=150;
  g.lineJoin='round';g.lineCap='round';
  // halo de luz detrás
  let gr=g.createRadialGradient(cx,170,10,cx,170,150);gr.addColorStop(0,glow+'55');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,300,400);
  // arma detrás del cuerpo
  const W=C.wpn;
  if(W==='spear'){g.strokeStyle='#3a2414';g.lineWidth=7;g.beginPath();g.moveTo(238,400);g.lineTo(238,58);g.stroke();
    g.fillStyle=metalG(g,226,20,252,70,ARM.steel);g.beginPath();g.moveTo(238,14);g.lineTo(252,62);g.lineTo(238,72);g.lineTo(224,62);g.closePath();g.fill();
    g.fillStyle=c1;g.beginPath();g.moveTo(238,76);g.quadraticCurveTo(262,92,250,120);g.quadraticCurveTo(244,98,238,96);g.fill()}
  if(W==='sword'){g.save();g.translate(236,250);g.rotate(.12);g.shadowColor=glow;g.shadowBlur=18;
    g.fillStyle=metalG(g,-8,-230,8,-230,['#f4f6ff','#9aa0b4','#3a3e4c']);g.beginPath();g.moveTo(-9,0);g.lineTo(-9,-200);g.lineTo(0,-232);g.lineTo(9,-200);g.lineTo(9,0);g.fill();g.shadowBlur=0;
    g.strokeStyle='#0006';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-5);g.lineTo(0,-210);g.stroke();
    g.fillStyle=metalG(g,-34,0,34,10,ARM.gold);g.fillRect(-34,0,68,11);g.fillStyle='#2a1a10';g.fillRect(-6,11,12,40);g.fillStyle=ARM.gold[1];g.beginPath();g.arc(0,56,9,0,7);g.fill();g.restore()}
  if(W==='scepter'){g.strokeStyle=metalG(g,236,60,250,400,ARM.gold);g.lineWidth=9;g.beginPath();g.moveTo(240,400);g.lineTo(240,92);g.stroke();
    g.shadowColor=glow;g.shadowBlur=40;gr=g.createRadialGradient(236,62,2,240,70,28);gr.addColorStop(0,'#fff');gr.addColorStop(.4,glow);gr.addColorStop(1,c2);g.fillStyle=gr;g.beginPath();g.arc(240,70,25,0,7);g.fill();g.shadowBlur=0;
    g.strokeStyle=ARM.gold[1];g.lineWidth=4;g.beginPath();g.moveTo(222,88);g.quadraticCurveTo(216,60,232,44);g.moveTo(258,88);g.quadraticCurveTo(264,60,248,44);g.stroke();
    for(let i=0;i<10;i++){const a=i*.63;g.strokeStyle=glow+'88';g.lineWidth=1.5;g.beginPath();g.moveTo(240+Math.cos(a)*30,70+Math.sin(a)*30);g.lineTo(240+Math.cos(a)*(44+i%3*8),70+Math.sin(a)*(44+i%3*8));g.stroke()}}
  // capa
  gr=g.createLinearGradient(0,260,0,400);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;
  g.beginPath();g.moveTo(28,400);g.quadraticCurveTo(40,300,78,262);g.lineTo(222,262);g.quadraticCurveTo(260,300,272,400);g.fill();
  g.strokeStyle='#0005';g.lineWidth=3;for(const x of[55,95,205,245]){g.beginPath();g.moveTo(x,400);g.quadraticCurveTo(x+(x<150?8:-8),340,x+(x<150?18:-18),290);g.stroke()}
  if(t==='M'){g.fillStyle='#e8e2d6';for(let i=0;i<14;i++){g.beginPath();g.arc(70+i*12.3,262+Math.sin(i)*3,11,0,7);g.fill()}g.fillStyle='#111';for(let i=0;i<5;i++)g.fillRect(84+i*30,258,3,8)}
  // torso
  g.fillStyle=metalG(g,90,270,210,400,A);g.beginPath();g.moveTo(88,400);g.lineTo(96,282);g.quadraticCurveTo(150,262,204,282);g.lineTo(212,400);g.fill();
  g.strokeStyle=A[0]+'aa';g.lineWidth=2;g.beginPath();g.moveTo(150,280);g.lineTo(150,400);g.stroke();
  for(const y of[318,350,382]){g.strokeStyle='#0006';g.lineWidth=2;g.beginPath();g.moveTo(100,y);g.quadraticCurveTo(150,y-10,200,y);g.stroke()}
  // tabardo con emblema
  g.fillStyle=c1;g.beginPath();g.moveTo(124,300);g.lineTo(176,300);g.lineTo(180,400);g.lineTo(120,400);g.fill();
  g.strokeStyle='#d8b26a';g.lineWidth=2;g.stroke();
  g.fillStyle='#e9c46a';g.beginPath();for(let i=0;i<=10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?7:16;g.lineTo(150+Math.cos(a)*r,345+Math.sin(a)*r)}g.fill();
  if(C.medal){g.fillStyle=c3;g.fillRect(170,292,10,16);g.fillStyle='#e9c46a';g.beginPath();g.arc(175,314,7,0,7);g.fill()}
  // hombreras
  for(const sx of[-1,1]){g.fillStyle=metalG(g,cx+sx*40,262,cx+sx*100,312,A);g.beginPath();g.ellipse(cx+sx*68,288,46,28,sx*.25,0,7);g.fill();
    g.strokeStyle=C.armor==='gold'?'#fff2c0':'#d8b26a';g.lineWidth=2.5;g.beginPath();g.ellipse(cx+sx*68,288,46,28,sx*.25,Math.PI*1.05,Math.PI*1.95);g.stroke();
    if(t==='G'){g.fillStyle='#d9cfba';g.beginPath();g.moveTo(cx+sx*80,268);g.lineTo(cx+sx*96,236);g.lineTo(cx+sx*96,272);g.fill()}}
  // cuello y cabeza
  const hd=C.helm,full=hd==='visor'||hd==='plague';
  g.fillStyle='#3a2a24';g.fillRect(132,214,36,52);
  if(!full){
    if(C.hair&&hd!=='hood'){g.fillStyle=C.hair;g.beginPath();g.ellipse(cx,160,48,58,0,0,7);g.fill();if(C.beard==='long'){g.fillRect(104,160,92,90)}}
    gr=g.createRadialGradient(cx-14,150,8,cx,172,62);gr.addColorStop(0,C.skin);gr.addColorStop(.7,shade(C.skin,-.35));gr.addColorStop(1,shade(C.skin,-.65));
    g.fillStyle=gr;g.beginPath();g.moveTo(cx-40,150);g.quadraticCurveTo(cx-42,206,cx,226);g.quadraticCurveTo(cx+42,206,cx+40,150);g.quadraticCurveTo(cx+38,110,cx,108);g.quadraticCurveTo(cx-38,110,cx-40,150);g.fill();
    // rasgos
    g.strokeStyle='#2a1810';g.lineWidth=3.5;g.beginPath();g.moveTo(cx-30,152);g.lineTo(cx-9,158);g.moveTo(cx+30,152);g.lineTo(cx+9,158);g.stroke();
    g.fillStyle='#120a08';g.beginPath();g.ellipse(cx-18,167,9,5,0,0,7);g.ellipse(cx+18,167,9,5,0,0,7);g.fill();
    g.shadowColor=glow;g.shadowBlur=14;g.fillStyle=glow;g.beginPath();g.arc(cx-18,167,3.4,0,7);g.arc(cx+18,167,3.4,0,7);g.fill();g.shadowBlur=0;
    g.strokeStyle=shade(C.skin,-.5);g.lineWidth=2.5;g.beginPath();g.moveTo(cx,168);g.lineTo(cx-4,190);g.lineTo(cx+4,192);g.stroke();
    g.strokeStyle='#3a1a14';g.beginPath();g.moveTo(cx-12,206);g.quadraticCurveTo(cx,203,cx+12,206);g.stroke();
    if(C.scar){g.strokeStyle='#7a2a24';g.lineWidth=2;g.beginPath();g.moveTo(cx+10,140);g.lineTo(cx+30,190);g.stroke()}
    // barba
    if(C.beard){g.fillStyle=C.hair;g.beginPath();
      if(C.beard==='stache'){g.moveTo(cx-24,202);g.quadraticCurveTo(cx,188,cx+24,202);g.quadraticCurveTo(cx,196,cx-24,202)}
      else if(C.beard==='goatee'){g.moveTo(cx-10,208);g.lineTo(cx+10,208);g.lineTo(cx,240)}
      else{const L=C.beard==='long'?285:240;g.moveTo(cx-40,170);g.quadraticCurveTo(cx-38,L-30,cx,L);g.quadraticCurveTo(cx+38,L-30,cx+40,170);g.quadraticCurveTo(cx+30,212,cx+14,204);g.quadraticCurveTo(cx,198,cx-14,204);g.quadraticCurveTo(cx-30,212,cx-40,170)}
      g.fill();g.strokeStyle='#0003';g.lineWidth=1.5;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(cx+i*9,212);g.lineTo(cx+i*10,(C.beard==='long'?270:232));g.stroke()}}
  }
  // cascos y capuchas
  const hm=metalG(g,cx-50,90,cx+50,170,A===ARM.gold?ARM.gold:ARM.steel);
  if(hd==='crown'){g.fillStyle=metalG(g,cx-44,80,cx+44,130,ARM.gold);g.beginPath();g.moveTo(cx-44,128);for(let i=0;i<=6;i++){const x=cx-44+i*14.6;g.lineTo(x,i%2?104:76)}g.lineTo(cx+44,128);g.closePath();g.fill();
    g.shadowColor=glow;g.shadowBlur=12;for(const[x,c]of[[cx,c3],[cx-29,glow],[cx+29,glow]]){g.fillStyle=c;g.beginPath();g.arc(x,116,5,0,7);g.fill()}g.shadowBlur=0}
  if(hd==='horns'){g.fillStyle=hm;g.beginPath();g.ellipse(cx,138,48,40,0,Math.PI,0);g.lineTo(cx+46,160);g.lineTo(cx-46,160);g.fill();
    g.fillStyle='#d9cfba';for(const sx of[-1,1]){g.beginPath();g.moveTo(cx+sx*40,126);g.bezierCurveTo(cx+sx*90,120,cx+sx*96,70,cx+sx*76,40);g.bezierCurveTo(cx+sx*80,80,cx+sx*60,106,cx+sx*34,112);g.fill()}
    g.fillStyle=ARM.steel[2];g.fillRect(cx-4,128,8,46)}
  if(hd==='plume'){g.fillStyle=c1;g.beginPath();g.moveTo(cx,96);g.bezierCurveTo(cx+30,40,cx+90,40,cx+110,70);g.bezierCurveTo(cx+70,60,cx+40,80,cx+12,112);g.fill();
    g.fillStyle=hm;g.beginPath();g.ellipse(cx,136,46,36,0,Math.PI,0);g.lineTo(cx+50,144);g.lineTo(cx-50,144);g.fill();g.fillStyle='#e9c46a';g.fillRect(cx-50,138,100,6)}
  if(hd==='tricorn'){g.fillStyle='#16110e';g.beginPath();g.moveTo(cx-70,134);g.quadraticCurveTo(cx,96,cx+70,134);g.quadraticCurveTo(cx+40,70,cx,64);g.quadraticCurveTo(cx-40,70,cx-70,134);g.fill();
    g.strokeStyle='#d8b26a';g.lineWidth=3;g.beginPath();g.moveTo(cx-70,134);g.quadraticCurveTo(cx,96,cx+70,134);g.stroke();g.fillStyle=c1;g.beginPath();g.arc(cx+30,108,8,0,7);g.fill()}
  if(hd==='kettle'||hd==='cap'){g.fillStyle=hm;g.beginPath();g.ellipse(cx,134,44,40,0,Math.PI,0);g.fill();
    if(hd==='kettle'){g.beginPath();g.ellipse(cx,134,72,12,0,0,7);g.fill();g.strokeStyle='#0006';g.lineWidth=2;g.stroke()}else{g.fillRect(cx-46,128,92,10)}}
  if(hd==='hood'||hd==='plague'){gr=g.createLinearGradient(0,70,0,260);gr.addColorStop(0,'#2a2430');gr.addColorStop(1,'#0c0a0e');g.fillStyle=gr;
    g.beginPath();g.moveTo(cx-78,262);g.quadraticCurveTo(cx-74,120,cx,70);g.quadraticCurveTo(cx+74,120,cx+78,262);g.lineTo(cx+46,262);g.quadraticCurveTo(cx+50,140,cx,116);g.quadraticCurveTo(cx-50,140,cx-46,262);g.fill();
    if(hd==='hood'){gr=g.createLinearGradient(0,110,0,200);gr.addColorStop(0,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cx-46,108,92,100);
      g.shadowColor=glow;g.shadowBlur=18;g.fillStyle=glow;g.beginPath();g.arc(cx-18,167,4,0,7);g.arc(cx+18,167,4,0,7);g.fill();g.shadowBlur=0}}
  if(hd==='plague'){g.fillStyle='#1a1416';g.beginPath();g.ellipse(cx,160,40,48,0,0,7);g.fill();
    g.fillStyle=metalG(g,cx-10,170,cx+10,260,['#d8c8a8','#8a7858','#3a2e20']);g.beginPath();g.moveTo(cx-20,176);g.quadraticCurveTo(cx+2,200,cx+8,268);g.quadraticCurveTo(cx+12,210,cx+20,176);g.fill();
    g.strokeStyle='#2a2018';g.lineWidth=2;g.beginPath();g.moveTo(cx,182);g.lineTo(cx+7,262);g.stroke();
    for(const sx of[-1,1]){g.fillStyle='#2a2018';g.beginPath();g.arc(cx+sx*18,160,13,0,7);g.fill();g.shadowColor=glow;g.shadowBlur=20;
      gr=g.createRadialGradient(cx+sx*18-3,157,1,cx+sx*18,160,10);gr.addColorStop(0,'#fff');gr.addColorStop(1,glow);g.fillStyle=gr;g.beginPath();g.arc(cx+sx*18,160,9,0,7);g.fill();g.shadowBlur=0}
    g.fillStyle='#120e10';g.beginPath();g.ellipse(cx,112,64,12,0,0,7);g.fill();g.fillRect(cx-36,70,72,42)}
  if(hd==='visor'){g.fillStyle=hm;g.beginPath();g.moveTo(cx-44,220);g.lineTo(cx-48,140);g.quadraticCurveTo(cx-44,92,cx,88);g.quadraticCurveTo(cx+44,92,cx+48,140);g.lineTo(cx+44,220);g.quadraticCurveTo(cx,236,cx-44,220);g.fill();
    g.fillStyle=c1;g.beginPath();g.moveTo(cx-8,90);g.quadraticCurveTo(cx,40,cx+50,30);g.quadraticCurveTo(cx+20,60,cx+8,90);g.fill();
    g.fillStyle='#050406';g.fillRect(cx-36,158,72,10);g.shadowColor=glow;g.shadowBlur=16;g.fillStyle=glow;g.fillRect(cx-28,161,18,4);g.fillRect(cx+10,161,18,4);g.shadowBlur=0;
    g.fillStyle='#0007';for(let i=0;i<6;i++){g.fillRect(cx-22+i*9,184,4,22)}g.strokeStyle='#ffffff40';g.lineWidth=2;g.beginPath();g.moveTo(cx,94);g.lineTo(cx,228);g.stroke()}
  // armas delante y escudo
  if(W==='sabre'){g.save();g.translate(226,330);g.rotate(-.25);g.strokeStyle=metalG(g,0,-200,10,0,['#f4f6ff','#9aa0b4','#3a3e4c']);g.lineWidth=7;g.shadowColor=glow;g.shadowBlur=14;
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(30,-110,4,-220);g.stroke();g.shadowBlur=0;g.fillStyle=ARM.gold[1];g.fillRect(-18,-4,36,8);g.strokeStyle=ARM.gold[0];g.lineWidth=3;g.beginPath();g.arc(0,16,16,-Math.PI/2,Math.PI/2);g.stroke();g.restore()}
  if(W==='dagger'){g.save();g.translate(214,330);g.rotate(.5);g.shadowColor=glow;g.shadowBlur=16;g.fillStyle=metalG(g,-5,-90,5,0,['#f4f6ff','#9aa0b4','#3a3e4c']);
    g.beginPath();g.moveTo(-6,0);g.lineTo(0,-92);g.lineTo(6,0);g.fill();g.shadowBlur=0;g.fillStyle='#3a2414';g.fillRect(-4,0,8,26);g.fillStyle=ARM.gold[1];g.fillRect(-14,-4,28,6);g.restore();
    g.fillStyle=shade(C.skin,-.4);g.beginPath();g.arc(214,334,13,0,7);g.fill()}
  if(W==='flask'){g.shadowColor=glow;g.shadowBlur=40;gr=g.createRadialGradient(214,300,2,218,306,30);gr.addColorStop(0,'#fff6d0');gr.addColorStop(.4,glow);gr.addColorStop(1,'#401000');
    g.fillStyle=gr;g.beginPath();g.arc(218,308,28,0,7);g.fill();g.shadowBlur=0;g.fillStyle='#6a5a48';g.fillRect(210,268,16,16);
    g.strokeStyle='#ffe2a0';g.lineWidth=2;g.beginPath();g.moveTo(218,268);g.quadraticCurveTo(230,250,222,236);g.stroke();
    g.fillStyle='#fff';g.shadowColor='#ffcc66';g.shadowBlur=14;g.beginPath();g.arc(222,234,4,0,7);g.fill();g.shadowBlur=0;
    g.fillStyle=shade(C.skin,-.4);g.beginPath();g.ellipse(218,338,22,12,0,0,7);g.fill()}
  if(W==='lantern'){g.strokeStyle='#2a2018';g.lineWidth=3;g.beginPath();g.moveTo(222,262);g.lineTo(222,282);g.stroke();
    g.shadowColor=glow;g.shadowBlur=36;g.fillStyle=glow;g.fillRect(208,284,28,36);g.shadowBlur=0;g.strokeStyle='#1a1410';g.lineWidth=4;g.strokeRect(208,284,28,36);
    g.beginPath();g.moveTo(222,284);g.lineTo(222,320);g.stroke();g.fillStyle='#1a1410';g.beginPath();g.moveTo(204,284);g.lineTo(222,272);g.lineTo(240,284);g.fill()}
  if(W==='bow'){g.save();g.translate(236,250);g.strokeStyle='#5a3a1c';g.lineWidth=8;g.beginPath();g.moveTo(0,-170);g.quadraticCurveTo(70,0,0,170);g.stroke();
    g.strokeStyle='#d8c8a0';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-170);g.lineTo(-18,0);g.lineTo(0,170);g.stroke();
    g.strokeStyle='#cdb38a';g.lineWidth=3;g.beginPath();g.moveTo(-18,0);g.lineTo(-150,0);g.stroke();
    g.fillStyle=metalG(g,-170,-8,-150,8,ARM.steel);g.shadowColor=glow;g.shadowBlur=14;g.beginPath();g.moveTo(-172,0);g.lineTo(-150,-8);g.lineTo(-150,8);g.fill();g.shadowBlur=0;
    g.fillStyle=TEAM[col][0];for(const dy of[-6,6]){g.beginPath();g.moveTo(-18,0);g.lineTo(-2,dy*1.6);g.lineTo(-30,dy*.4);g.fill()}g.restore()}
  if(C.shield){g.save();g.translate(78,330);gr=g.createLinearGradient(-40,-50,40,60);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;
    g.beginPath();g.moveTo(-40,-50);g.lineTo(40,-50);g.lineTo(40,0);g.quadraticCurveTo(36,46,0,70);g.quadraticCurveTo(-36,46,-40,0);g.closePath();g.fill();
    g.strokeStyle='#d8b26a';g.lineWidth=5;g.stroke();g.fillStyle='#e9c46a';g.fillRect(-4,-40,8,90);g.fillRect(-30,-10,60,8);g.restore()}
  // luz de borde (contraluz mágica)
  g.globalCompositeOperation='source-atop';gr=g.createLinearGradient(0,0,300,0);gr.addColorStop(0,glow+'30');gr.addColorStop(.3,'#0000');gr.addColorStop(.7,'#0000');gr.addColorStop(1,glow+'30');
  g.fillStyle=gr;g.fillRect(0,0,300,400);g.globalCompositeOperation='source-over';
}
function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v+(k<0?v*k:(255-v)*k))));
  return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function drawBomb(g,glow){const cx=150,cy=262;
  let gr=g.createRadialGradient(cx,cy,10,cx,cy,170);gr.addColorStop(0,glow+'66');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,300,400);
  gr=g.createRadialGradient(cx-30,cy-34,8,cx,cy,96);gr.addColorStop(0,'#5a5460');gr.addColorStop(.6,'#1c1820');gr.addColorStop(1,'#050407');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,92,0,7);g.fill();
  g.strokeStyle=glow;g.shadowColor=glow;g.shadowBlur=18;g.lineWidth=3;
  for(const pts of[[[cx-70,cy-40],[cx-40,cy-10],[cx-50,cy+30],[cx-20,cy+60]],[[cx+60,cy-50],[cx+40,cy-10],[cx+66,cy+20]],[[cx-10,cy+90],[cx+10,cy+60],[cx+40,cy+70]]]){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  // calavera grabada
  g.fillStyle=glow;g.beginPath();g.arc(cx,cy-6,34,Math.PI*.85,Math.PI*2.15);g.lineTo(cx+20,cy+34);g.lineTo(cx-20,cy+34);g.closePath();g.fill();g.shadowBlur=0;
  g.fillStyle='#120406';g.beginPath();g.ellipse(cx-13,cy-2,9,11,0,0,7);g.ellipse(cx+13,cy-2,9,11,0,0,7);g.fill();g.beginPath();g.moveTo(cx,cy+10);g.lineTo(cx-5,cy+20);g.lineTo(cx+5,cy+20);g.fill();
  for(let i=-2;i<=2;i++)g.fillRect(cx+i*7-1.5,cy+24,3,10);
  g.fillStyle='#3a3440';g.fillRect(cx-16,cy-108,32,22);g.strokeStyle='#8a6a40';g.lineWidth=5;g.beginPath();g.moveTo(cx,cy-108);g.bezierCurveTo(cx+10,cy-140,cx+50,cy-130,cx+46,cy-166);g.stroke();
  g.shadowColor='#ffcc66';g.shadowBlur=30;g.fillStyle='#fff3c0';g.beginPath();g.arc(cx+46,cy-168,7,0,7);g.fill();
  for(let i=0;i<12;i++){const a=i*.52;g.strokeStyle='#ffc36a';g.lineWidth=2;g.beginPath();g.moveTo(cx+46+Math.cos(a)*10,cy-168+Math.sin(a)*10);g.lineTo(cx+46+Math.cos(a)*(18+i%3*8),cy-168+Math.sin(a)*(18+i%3*8));g.stroke()}g.shadowBlur=0}
// orbe: esfera de energía sobre un pedestal de piedra
function drawOrb(g,col){const red=col==='red',cx=150,cy=175,R0=78;
  // pedestal
  let gr=g.createLinearGradient(0,280,0,400);gr.addColorStop(0,'#5a5462');gr.addColorStop(1,'#1a171e');g.fillStyle=gr;
  g.beginPath();g.moveTo(cx-46,262);g.lineTo(cx+46,262);g.lineTo(cx+30,300);g.lineTo(cx+62,400);g.lineTo(cx-62,400);g.lineTo(cx-30,300);g.closePath();g.fill();
  g.fillStyle=red?'#3a0a0c':'#0c1a3a';g.fillRect(cx-56,254,112,12);
  // halo
  gr=g.createRadialGradient(cx,cy,10,cx,cy,R0*2.1);gr.addColorStop(0,red?'#ff402e88':'#9fd0ff88');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,300,400);
  // esfera
  gr=g.createRadialGradient(cx-R0*.35,cy-R0*.4,R0*.1,cx,cy,R0);
  if(red){gr.addColorStop(0,'#ffb08a');gr.addColorStop(.35,'#d0201a');gr.addColorStop(.8,'#3a0306');gr.addColorStop(1,'#120102')}
  else{gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,'#9cc8ff');gr.addColorStop(.8,'#1c3c8a');gr.addColorStop(1,'#060e2a')}
  g.fillStyle=gr;g.shadowColor=red?'#ff2a1a':'#8fc8ff';g.shadowBlur=40;g.beginPath();g.arc(cx,cy,R0,0,7);g.fill();g.shadowBlur=0;
  // remolino interior
  g.save();g.beginPath();g.arc(cx,cy,R0-2,0,7);g.clip();g.globalCompositeOperation='lighter';
  for(let k=0;k<5;k++){g.strokeStyle=red?`rgba(255,${90+k*25},60,.35)`:`rgba(${200+k*10},230,255,.35)`;g.lineWidth=3-k*.4;g.beginPath();
    for(let i=0;i<=60;i++){const u=i/60,a=k*1.25+u*5.5,r=8+u*(R0-12);const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.75;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  g.restore();
  // brillo
  gr=g.createRadialGradient(cx-R0*.4,cy-R0*.45,0,cx-R0*.4,cy-R0*.45,R0*.45);gr.addColorStop(0,'#ffffffcc');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R0,0,7);g.fill();
  // garras del pedestal
  g.strokeStyle=red?'#8a6a5a':'#d8b45a';g.lineWidth=5;for(const sx of[-1,1]){g.beginPath();g.moveTo(cx+sx*40,262);g.quadraticCurveTo(cx+sx*R0*1.05,cy+40,cx+sx*R0*.72,cy+R0*.2);g.stroke()}
}
function drawBanner(g,col){const[c1,c2,c3]=TEAM[col];
  g.strokeStyle=metalG(g,90,40,100,400,ARM.gold);g.lineWidth=9;g.beginPath();g.moveTo(96,400);g.lineTo(96,48);g.stroke();
  g.fillStyle='#e9c46a';g.beginPath();g.moveTo(96,22);g.lineTo(108,50);g.lineTo(84,50);g.fill();
  const gr=g.createLinearGradient(100,70,270,250);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.shadowColor=c3;g.shadowBlur=24;
  g.beginPath();g.moveTo(100,64);g.bezierCurveTo(160,48,200,90,262,70);g.lineTo(248,120);g.lineTo(270,160);g.lineTo(240,190);g.lineTo(256,236);g.bezierCurveTo(200,250,160,214,100,236);g.closePath();g.fill();g.shadowBlur=0;
  g.strokeStyle='#e9c46a';g.lineWidth=3;g.stroke();
  // castillo bordado
  g.fillStyle='#e9c46a';const x=168,y=150;g.fillRect(x-30,y-6,60,40);for(const dx of[-30,-8,14])g.fillRect(x+dx,y-20,16,14);g.fillRect(x-4,y-36,8,16);
  g.fillStyle=c2;g.beginPath();g.moveTo(x-9,y+34);g.lineTo(x-9,y+18);g.arc(x,y+18,9,Math.PI,0);g.lineTo(x+9,y+34);g.fill();
  // cuervos
  g.fillStyle='#050308';for(const[bx,by,sc]of[[230,40,1],[60,90,.7],[250,290,.8]]){g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx-14*sc,by-12*sc,bx-26*sc,by-4*sc);g.quadraticCurveTo(bx-12*sc,by-4*sc,bx,by+4*sc);g.quadraticCurveTo(bx+12*sc,by-4*sc,bx+26*sc,by-4*sc);g.quadraticCurveTo(bx+14*sc,by-12*sc,bx,by);g.fill()}}
// ---------- cara de la carta: arte a sangre, marco adornado y nombre abajo ----------
// marcos de carta (diseño del usuario): se quita el blanco del centro al cargar
const FRAME={};
function cutWhite(img){
  const w=img.naturalWidth,h=img.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.drawImage(img,0,0);
  const id=g.getImageData(0,0,w,h),d=id.data,seen=new Uint8Array(w*h),st=[((h*.45)|0)*w+(w>>1)];seen[st[0]]=1;
  while(st.length){const k=st.pop(),a=k*4,mn=Math.min(d[a],d[a+1],d[a+2]);d[a+3]=Math.max(0,Math.min(255,(255-mn)*255/110|0));
    const x=k%w,y=(k/w)|0;for(const n of[x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1]){if(n<0||seen[n])continue;const b=n*4;if(Math.min(d[b],d[b+1],d[b+2])>145){seen[n]=1;st.push(n)}}}
  g.putImageData(id,0,0);return cv;
}
function loadFrames(){
  for(const n of ART_FILES){const img=new Image();img.onload=()=>{IMGART[n]=img;const[t,col]=n.split('_');
      for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c===col){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};
    img.src='art/'+n+'.webp'}
  // dibujos del Pacto de Sangre (orbe, runa e incursor incluidos)
  for(const t of ORDER_P){const img=new Image();img.onload=()=>{IMGART[t+'_pac']=img;
      for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='pac'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/pac_'+t+'.webp'}
  // Demonio del Caos (boss): su dibujo y su marco propio
  {const redo=()=>{for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2==='Bo'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};
    const ia=new Image();ia.onload=()=>{IMGART.Bo_boss=ia;redo()};ia.src='art/Bo_boss.webp';
    const fb=new Image();fb.onload=()=>{FRAME.boss=cutWhite(fb);redo()};fb.src='frame_boss.webp'}
  // dibujos de los Dragones del Abismo (art/drg_<tipo>.webp; si no hay, «sin dibujo»)
  for(const t of ORDER_D){const img=new Image();img.onload=()=>{IMGART[t+'_drg']=img;
      for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='drg'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/drg_'+t+'.webp'}
  // dibujos de la Orden del Alba (art/alb_<tipo>.webp; el Brujo Mentalista usa su dibujo de siempre)
  for(const t of ORDER_A){const img=new Image();img.onload=()=>{IMGART[t+'_alb']=img;
      for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='alb'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/alb_'+t+'.webp'}
  // dibujos de la Naturaleza Tóxica (art/tox_<tipo>.webp; si no hay, «sin dibujo»)
  for(const t of ORDER_T){const img=new Image();img.onload=()=>{IMGART[t+'_tox']=img;
      for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t&&c==='tox'){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/tox_'+t+'.webp'}
  // dibujos de las Cartas Salvajes (Modo Aventura)
  for(const t of Object.keys(T).filter(isSal)){const img=new Image();img.onload=()=>{IMGART[t+'_sal']=img;
      for(const k in FACE){const[t2,c,hp]=FACEK[k]||[];if(t2===t){drawFace(FACE[k].image,t2,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};img.src='art/sal_'+t+'.webp'}
  for(const col of['red','blue']){const img=new Image();img.onload=()=>{FRAME[col]=cutWhite(img);NORM[col]=null;frameNormal(col);if(col==='red'&&!FRAME.drgF)drgFrame(FRAME.red);if(col==='blue'&&!FRAME.albF)albFrame(FRAME.blue);if(col==='red'&&!FRAME.toxF)toxFrame(FRAME.red);if(col==='red'&&!FRAME.furF&&typeof furFrame==='function')furFrame(FRAME.red);if(col==='red'&&!FRAME.crmF&&typeof crmFrame==='function')crmFrame(FRAME.red);
      for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c===col){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};
    img.src='frame_'+col+'.webp'}
  // marco granate provisional del Pacto de Sangre (frame_pac.webp: el rojo teñido; se cambiará por el definitivo)
  const fr=new Image();fr.onload=()=>{const F=cutWhite(fr),cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
    FRAME.pac=cv;NORM.pac=null;
    for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='pac'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()};fr.src='frame_pac.webp'
}
// marco morado provisional de los Dragones del Abismo: el rojo teñido (si existe frame_drg.webp, se usa ese)
function drgFrame(F,real){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  if(!real){g.globalCompositeOperation='color';g.fillStyle='#7a2ad0';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0)}
  FRAME.drg=cv;NORM.drg=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='drg'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{const fd=new Image();fd.onload=()=>{FRAME.drgF=1;drgFrame(cutWhite(fd),1)};fd.src='frame_drg.webp'}
// marco dorado provisional de la Orden del Alba: el azul teñido de oro (si existe frame_alb.webp, se usa ese)
function albFrame(F,real){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  if(!real){g.globalCompositeOperation='color';g.fillStyle='#d8a830';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0)}
  FRAME.alb=cv;NORM.alb=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='alb'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{const fa=new Image();fa.onload=()=>{FRAME.albF=1;albFrame(cutWhite(fa),1)};fa.src='frame_alb.webp'}
// marco verde provisional de la Naturaleza Tóxica: el rojo teñido de verde (si existe frame_tox.webp, se usa ese)
function toxFrame(F,real){const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  if(!real){g.globalCompositeOperation='color';g.fillStyle='#4ab82a';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';g.drawImage(F,0,0)}
  FRAME.tox=cv;NORM.tox=null;for(const k in FACE){const[t,c,hp]=FACEK[k]||[];if(t&&c==='tox'){drawFace(FACE[k].image,t,c,hp);FACE[k].needsUpdate=true}}refreshThumbs()}
{const ft=new Image();ft.onload=()=>{FRAME.toxF=1;toxFrame(cutWhite(ft),1)};ft.src='frame_tox.webp'}
// Modo Aventura: marco teñido de verde (tus cartas) o rojo intenso (rival) solo en los combates; fuera de la aventura fr='' y no cambia nada
const TINTC={g:'#1fe04a',r:'#ff0d06',b:'#2a7bff',m:'#a640ff',o:'#ffb020'},TINTN=[['fac','Su facción'],['g','Verde'],['r','Rojo'],['b','Azul'],['m','Morado'],['o','Dorado']];
let PERSP=(()=>{try{const v=JSON.parse(localStorage.getItem('lgc:tint'));if(v&&v.me&&v.foe)return v}catch(e){}return{me:'g',foe:'r'}})();
let FRAMEP=(()=>{try{const v=JSON.parse(localStorage.getItem('lgc:frame'));if(v&&v.me&&v.foe)return v}catch(e){}return{me:'fac',foe:'fac'}})();
const advFr=(col,fr)=>{if(fr!==undefined)return fr;if(col!=='red'&&col!=='blue')return'';if(ADV)return col===HUC()?'g':'r';
  if(!mode||typeof S==='undefined'||!S)return'';let v;try{v=viewer()}catch(e){return''}const k=col===v?FRAMEP.me:FRAMEP.foe;return k==='fac'?'':k};
// brillo de las cartas en el tablero (el marco no cambia): por defecto, el color de su facción; se puede cambiar o quitar
const GLOWC={red:'#ff1208',blue:'#2a7bff',pac:'#b0002e',drg:'#8a2be2',alb:'#ffc83a',tox:'#5aff2a'};
let GLOWP=(()=>{try{const v=JSON.parse(localStorage.getItem('lgc:glow'));if(v&&v.me&&v.foe)return v}catch(e){}return{me:'fac',foe:'fac'}})();
function glowKey(side){if(ADV||!mode||typeof S==='undefined'||!S||(side!=='red'&&side!=='blue'))return null;let v;try{v=viewer()}catch(e){return null}const k=side===v?GLOWP.me:GLOWP.foe;return k==='none'?'none':k==='fac'?'f_'+FV(side):k}
function ownerName(c){if(ADV)return advTeam(c);if(mode==='ai')return c===HUC()?((typeof accName==='function'&&accName())||'Tú'):(S&&S.ai&&S.ai.name||'IA');
  if(mode==='online')return S&&S['name_'+c]||(c===me?'Tú':'Rival');return S&&S.pn&&S.pn[c]||(c==='blue'?'Jugador 1':'Jugador 2')}
function teamHex(c){if(ADV)return c===HUC()?'#1fe04a':'#ff0d06';return glowHex(glowKey(c))}
const glowHex=k=>!k||k==='none'?null:k.startsWith('f_')?GLOWC[k.slice(2)]||'#ff1208':TINTC[k];
function tintUI(){const TINTN=[['fac','Su facción'],['none','Sin brillo'],['g','Verde'],['r','Rojo'],['b','Azul'],['m','Morado'],['o','Dorado']],PERSP=GLOWP;document.querySelectorAll('.tintov').forEach(e=>e.remove());const ov=document.createElement('div');ov.className='screen pe tintov';ov.style.cssText='position:fixed;inset:0;z-index:60;background:#000a';
  const FRN=[['fac','Original'],['g','Verde'],['r','Rojo'],['b','Azul'],['m','Morado'],['o','Dorado']];
  const frow=(who,lbl)=>`<div class="glab">${lbl}</div><div class="tsw">${FRN.map(([k,n])=>`<button data-fw="${who}" data-k="${k}" class="${FRAMEP[who]===k?'on':''}"><i style="background:${k==='fac'?'conic-gradient(#2a7bff 0 33%,#ff1208 0 66%,#b0002e 0)':TINTC[k]}"></i>${n}</button>`).join('')}</div>`;
  const row=(who,lbl)=>`<div class="glab">${lbl}</div><div class="tsw">${TINTN.map(([k,n])=>`<button data-w="${who}" data-k="${k}" class="${GLOWP[who]===k?'on':''}"><i style="background:${k==='fac'?'conic-gradient(#2a7bff 0 33%,#ff1208 0 66%,#b0002e 0)':k==='none'?'#333':TINTC[k]}"></i>${n}</button>`).join('')}</div>`;
  const draw=()=>{ov.innerHTML=`<div class="menu-card glass" style="width:min(560px,100%)"><div class="tag">Colores</div><h2 style="margin:4px 0 6px">Brillo</h2>${row('me','Tus cartas')}${row('foe','Cartas del rival')}<p class="note" style="margin:6px 0 12px">«Su facción»: Luz azul, Oscuridad rojo y Pacto rojo sangre.</p><h2 style="margin:4px 0 6px">Marcos</h2>${frow('me','Marco de tus cartas')}${frow('foe','Marco de las cartas del rival')}<p class="note" style="margin-top:6px">«Original»: el marco de su facción. Un color tiñe el marco (útil si los dos ejércitos son del mismo color).</p><div class="gbtn"><button class="btn-gold" id="tintOk">Listo</button></div></div>`;
    ov.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{GLOWP={...GLOWP,[b.dataset.w]:b.dataset.k};try{localStorage.setItem('lgc:glow',JSON.stringify(GLOWP))}catch(e){}draw();refreshThumbs();render()});
    ov.querySelectorAll('[data-fw]').forEach(b=>b.onclick=()=>{FRAMEP={...FRAMEP,[b.dataset.fw]:b.dataset.k};try{localStorage.setItem('lgc:frame',JSON.stringify(FRAMEP))}catch(e){}draw();refreshThumbs();render()});
    ov.querySelector('#tintOk').onclick=()=>ov.remove()};
  draw();ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.appendChild(ov)}
if(!document.getElementById('tintcss'))document.head.insertAdjacentHTML('beforeend','<style id="tintcss">.tsw{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:6px}.tsw button{display:flex;align-items:center;gap:8px;justify-content:flex-start}.tsw button.on{outline:2px solid #e8c060;box-shadow:0 0 14px #e8c06066}.tsw i{display:inline-block;width:18px;height:18px;border-radius:50%;box-shadow:0 0 8px #0008;flex:none}.btn-pac{background:linear-gradient(180deg,#7a1030,#3a0614);color:#ffd6de;border-color:#b02048}.btn-drg{background:linear-gradient(180deg,#5a1a9a,#1c0636);color:#ead6ff;border-color:#8a3ad0}.btn-tox{background:linear-gradient(180deg,#4a9a2a,#14300a);color:#e6ffd6;border-color:#7ad84a}.btn-fur{background:linear-gradient(180deg,#b8501a,#3a1004);color:#ffe6d0;border-color:#ff8a3a}.gsb.f i{background:#ff8a3a;box-shadow:0 0 8px #ff8a3a}.btn-crm{background:linear-gradient(180deg,#8a1030,#2a0410);color:#ffd6de;border-color:#e0305a}.gsb.c i{background:#e0305a;box-shadow:0 0 8px #e0305a}.gsb.t i{background:#7dff4a;box-shadow:0 0 8px #7dff4a}.gal.gpage.tox .gsn{color:#c8ffb0}.gal.gpage.tox{background:radial-gradient(ellipse at 50% 0%,#1e4a10 0%,transparent 60%),radial-gradient(ellipse at 50% 100%,#0e2808 0%,transparent 55%),#07060a}.btn-alb{background:linear-gradient(180deg,#e8c860,#8a6a18);color:#1c1404;border-color:#ffe08a}.gsb.a i{background:#ffd25a;box-shadow:0 0 8px #ffd25a}.gal.gpage.alb .gsn{color:#ffe7a8}.gal.gpage.alb{background:radial-gradient(ellipse at 50% 0%,#4a3a10 0%,transparent 60%),radial-gradient(ellipse at 50% 100%,#2a2008 0%,transparent 55%),#07060a}.fpk{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:6px 0 14px}.fpk button.on{outline:3px solid #e8c060;box-shadow:0 0 18px #e8c06088}.fpk button[disabled]{opacity:.45}.insp .ic{position:relative}#insp .ic .ihpst{position:absolute;right:-46px;left:auto;top:auto;bottom:4%;width:40px;height:auto;display:flex;flex-direction:column-reverse;gap:6px;z-index:5}#insp .ic .ihpst img{position:static;width:40px!important;height:40px!important;border-radius:50%;filter:drop-shadow(0 2px 4px #000)}.insp .iown{position:relative;z-index:60;text-align:center;margin:-6px 0 14px;font-family:Cinzel,Georgia,serif;font-weight:700;font-size:26px;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:linear-gradient(180deg,#fbf1dc,#b9a88a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 3px #000) drop-shadow(0 0 8px #000c)}#insp{z-index:35}</style>');
// Modo Aventura: nombres de equipo y aspecto real (Luz/Oscuridad) de una carta que acaba de luchar
function advTeam(c){return c===HUC()?'Equipo de '+((typeof accName==='function'&&accName())||'Tú'):(ADV&&ADV.team?'Equipo de '+ADV.team:'Equipo rival')}
function advSkin(t,c){if(!S||!S.last||!ADV&&!S.fac)return c;for(const z of[S.last.from,S.last.to]){if(!z)continue;const p=S.board.find(q=>q.r===z[0]&&q.x===z[1]&&q.t===t&&q.c===c);if(p)return p.sk||c}
  const d=(S.dead||[]).slice().reverse().find(q=>q.t===t&&q.c===c);return d&&d.sk||FV(c)}
const ADVFRM={};function advFrame(col,fr){const k=col+fr;if(ADVFRM[k])return ADVFRM[k];const F=FRAME[col];if(!F)return null;
  const cv=document.createElement('canvas');cv.width=F.width||F.naturalWidth;cv.height=F.height||F.naturalHeight;const g=cv.getContext('2d');g.drawImage(F,0,0);
  g.globalCompositeOperation='color';g.fillStyle=TINTC[fr]||'#ff0d06';g.fillRect(0,0,cv.width,cv.height);
  g.globalCompositeOperation='destination-in';g.drawImage(F,0,0);return ADVFRM[k]=cv}
function drawFace(cv,t,col,hp,fr){
  if(t==='BE')col='blue';if(fr===undefined)fr=cv._fr||'';let qd=0;if(hp!=null&&hp>=100){qd=Math.floor(hp/100);hp%=100}
  const g=cv.getContext('2d'),[Wd,Ht]=CARDPX,[c1,c2,c3]=TEAM[col],s=Wd/1024;g.clearRect(0,0,Wd,Ht);
  g.fillStyle='#0a080c';rr(g,0,0,Wd,Ht,14);g.fill();
  // personaje dentro de la ventana del marco
  drawArt(g,Wd*.05,Ht*.05,Wd*.9,Ht*.79,t,col);
  const FRM=t==='Bo'&&FRAME.boss?FRAME.boss:fr?advFrame(col,fr):FRAME[col];if(FRM)g.drawImage(FRM,0,0,Wd,Ht);
  else{g.strokeStyle=fr?TINTC[fr]||c1:c1;g.lineWidth=10;rr(g,5,5,Wd-10,Ht-10,14);g.stroke()}
  g.textAlign='center';g.textBaseline='middle';
  // nombre en la placa
  const BO=t==='Bo'&&!!FRAME.boss,AL=col==='alb'||(col==='crm'||col==='bos'||col==='ena')&&!!FRAME[col+'F'],   /* v775: los marcos de Carmesí, Bosque y Enanos tienen la forma del del Alba */mid=(txt,cx,cy,f)=>{g.textBaseline='alphabetic';const m=g.measureText(txt),y=cy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;f(y);g.textBaseline='middle'};
  const nm=N(t,col).toUpperCase();let fs=78*s;g.font=`700 ${fs}px Cinzel, Georgia, serif`;while(g.measureText(nm).width>470*s&&fs>30*s){fs-=2*s;g.font=`700 ${fs}px Cinzel, Georgia, serif`}
  let gr=g.createLinearGradient(0,1305*s,0,1380*s);gr.addColorStop(0,'#fbf1dc');gr.addColorStop(1,'#b9a88a');g.fillStyle=gr;g.shadowColor='#000';g.shadowBlur=10;if(AL)mid(nm,Wd/2,1326*s,y=>g.fillText(nm,Wd/2,y));else g.fillText(nm,Wd/2,(BO?1320:col==='fur'?1336:col==='crm'?1353:1345)*s);g.shadowBlur=0;
  // línea de clase
  const sub=t==='Mi'?'Cofre del centro ◆ Muerde 5':t==='Bo'?(JEFM?'Boss ◆ Ocupa 2×2 · se mueve y ataca':'Boss ◆ Devuelve 3 de daño siempre'):`${isSal(t)?'Salvaje':ADV?CN[col]:FACN[col]||CN[col]} ◆ ${ABIL(t)}`;let z=(AL?38:34)*s;g.font=`600 ${z}px "IM Fell English", Georgia, serif`;while(g.measureText(sub).width>(AL?490:460)*s&&z>16*s){z-=s;g.font=`600 ${z}px "IM Fell English", Georgia, serif`}
  g.fillStyle='#e2d6bc';if(AL)mid(sub,Wd/2,1415*s,y=>g.fillText(sub,Wd/2,y));else g.fillText(sub,Wd/2,(BO?1400:col==='fur'?1426:1438)*s);
  // orbes: vida (izquierda) y ataque (derecha)
  const orb=(cx,cy,icon,val,hurt)=>{g.font=`700 ${(val.length>1?78:92)*s}px Cinzel, Georgia, serif`;g.fillStyle=hurt?'#ffb0a0':'#fff';g.shadowColor='#000';g.shadowBlur=12;g.lineWidth=8*s;g.strokeStyle='#000a';if(AL)mid(val,cx,cy,y=>{g.strokeText(val,cx,y);g.fillText(val,cx,y)});else{g.strokeText(val,cx,cy+14*s);g.fillText(val,cx,cy+14*s)}g.shadowBlur=0};
  // izquierda: ataque · derecha: vida (en rojizo si está herida)
  const cur=hp==null?T[t].hp:hp;
  orb((BO?140:AL?127.5:128)*s,(BO?1326:AL?1361:1368)*s,'⚔',t==='B'?'X':String(t==='Qt'?Math.max(0,T[t].r-qd*2):(t==='Kh'||t==='Gm')?T[t].r+qd:T[t].r));
  orb((BO?884:AL?896:895)*s,(BO?1326:AL?1359:1368)*s,'♥',t==='B'?'-':String(cur),cur<T[t].hp);
  if(cv._em)drawEm(cv._em,t,col,cv);
}
const BACK={};
const SWIRL={tox:{bg:['#081406','#1a3a0e','#040a03'],arm:[120,230,80],arm2:[190,255,160],deep:[20,70,10],line:'#6ab84a',dark:'#0a1806'},alb:{bg:['#1a1406','#4a3a10','#120e04'],arm:[255,220,140],arm2:[255,240,200],deep:[90,70,20],line:'#d8b45a',dark:'#1c1606'},drg:{bg:['#0c0416','#2a0c48','#08030f'],arm:[170,90,255],arm2:[210,170,255],deep:[40,10,90],line:'#8a5ad8',dark:'#12061f'},pac:{bg:['#16030a','#3a0820','#100208'],arm:[230,80,120],arm2:[255,150,170],deep:[80,6,30],line:'#a83a5a',dark:'#22040e'},red:{bg:['#1a0306','#3a0810','#120204'],arm:[255,120,110],arm2:[255,190,150],deep:[90,10,40],line:'#c9605a',dark:'#2a0508'},
  blue:{bg:['#030a1f','#0a1c4a','#020613'],arm:[120,160,255],arm2:[190,215,255],deep:[20,30,110],line:'#6f8fd8',dark:'#050d26'}};
function drawBack(cv,col){
  const g=cv.getContext('2d'),[Wd,Ht]=CARDPX,P=SWIRL[col],R=rng(col==='red'?77:99);g.clearRect(0,0,Wd,Ht);
  g.fillStyle=P.dark;rr(g,0,0,Wd,Ht,22);g.fill();
  const ix=26,iy=26,iw=Wd-52,ih=Ht-52,cx=Wd/2,cy=Ht/2;
  g.save();rr(g,ix,iy,iw,ih,6);g.clip();
  let gr=g.createRadialGradient(cx,cy,5,cx,cy,Ht*.6);gr.addColorStop(0,P.bg[2]);gr.addColorStop(.35,P.bg[1]);gr.addColorStop(1,P.bg[0]);g.fillStyle=gr;g.fillRect(0,0,Wd,Ht);
  // nubes de color
  for(let i=0;i<40;i++){const a=R()*7,d=40+R()*200,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*1.3,r=30+R()*70;
    gr=g.createRadialGradient(x,y,0,x,y,r);const c=R()<.5?P.arm:P.deep;gr.addColorStop(0,`rgba(${c},${.08+R()*.1})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  // brazos de la espiral, trazos finos y luminosos
  g.globalCompositeOperation='lighter';g.lineCap='round';
  for(let k=0;k<5;k++)for(let n=0;n<34;n++){
    const off=k*Math.PI*2/5+(R()-.5)*.5,w0=R();g.beginPath();
    for(let st=0;st<=60;st++){const u=st/60,th=off+u*4.2,rad=(14+u*250)*(1+(w0-.5)*.25),x=cx+Math.cos(th)*rad,y=cy+Math.sin(th)*rad*1.25;st?g.lineTo(x,y):g.moveTo(x,y)}
    const c=R()<.35?P.arm2:P.arm;g.strokeStyle=`rgba(${c},${.035+R()*.09})`;g.lineWidth=1+R()*(n<6?9:3);g.stroke()}
  // ojo oscuro del remolino
  g.globalCompositeOperation='source-over';
  gr=g.createRadialGradient(cx,cy,0,cx,cy,70);gr.addColorStop(0,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cx-70,cy-70,140,140);
  // estrellas
  g.globalCompositeOperation='lighter';
  for(let i=0;i<260;i++){const x=ix+R()*iw,y=iy+R()*ih,r=R()<.9?R()*1.3+.3:R()*2.4+1;g.fillStyle=`rgba(255,255,255,${.3+R()*.7})`;g.beginPath();g.arc(x,y,r,0,7);g.fill();
    if(r>2.2){gr=g.createRadialGradient(x,y,0,x,y,r*5);gr.addColorStop(0,`rgba(${P.arm2},.5)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r*5,y-r*5,r*10,r*10);
      g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.beginPath();g.moveTo(x-r*3,y);g.lineTo(x+r*3,y);g.moveTo(x,y-r*3);g.lineTo(x,y+r*3);g.stroke()}}
  g.restore();g.globalCompositeOperation='source-over';
  // marco con hojas y runas
  g.strokeStyle=P.line;g.lineWidth=3;rr(g,ix,iy,iw,ih,6);g.stroke();g.lineWidth=1.2;rr(g,14,14,Wd-28,Ht-28,14);g.stroke();
  const leaf=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(7,-9,0,-20);g.quadraticCurveTo(-7,-9,0,0);g.fill();g.restore()};
  g.fillStyle=P.line;
  for(const[x,y,sx,sy]of[[ix,iy,1,1],[Wd-ix,iy,-1,1],[ix,Ht-iy,1,-1],[Wd-ix,Ht-iy,-1,-1]]){
    g.beginPath();g.moveTo(x,y-10*sy);g.lineTo(x+10*sx,y);g.lineTo(x,y+10*sy);g.lineTo(x-10*sx,y);g.closePath();g.fill();
    leaf(x+16*sx,y+4*sy,sx>0?(sy>0?2.2:.9):(sy>0?-2.2:-.9));leaf(x+4*sx,y+16*sy,sx>0?(sy>0?2.6:.5):(sy>0?-2.6:-.5));
    g.strokeStyle=P.line;g.lineWidth=1.5;g.beginPath();g.moveTo(x+12*sx,y+2*sy);g.quadraticCurveTo(x+40*sx,y-8*sy,x+70*sx,y+2*sy);g.moveTo(x+2*sx,y+12*sy);g.quadraticCurveTo(x-8*sx,y+40*sy,x+2*sx,y+70*sy);g.stroke()}
  g.font='13px serif';g.textAlign='center';g.textBaseline='middle';const RU='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ';
  for(let i=0;i<5;i++){g.fillText(RU[i],20,130+i*24);g.fillText(RU[i+5],Wd-20,Ht-130-i*24)}
  for(let i=0;i<4;i++){g.fillText(RU[i+2],130+i*40,20);g.fillText(RU[i+6],Wd-130-i*40,Ht-20)}
  g.beginPath();g.moveTo(cx,10);g.lineTo(cx+6,20);g.lineTo(cx,30);g.lineTo(cx-6,20);g.fill();
}
function backTex(col){
  if(BACK[col])return BACK[col];
  const cv=document.createElement('canvas');[cv.width,cv.height]=CARDPX;drawBack(cv,col);
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;return BACK[col]=tx;
}
const FACEK={};
function faceTex(t,col,hp,fr){fr=advFr(col,fr);if(isSal(t)&&!fr)fr='g';
  const k=t+col+(hp==null?'':'h'+hp)+(fr?'f'+fr:'');if(FACE[k])return FACE[k];FACEK[k]=[t,col,hp];
  const cv=document.createElement('canvas');cv._col=t==='BE'?'dragon':col;cv._t=t;cv._fr=fr;[cv.width,cv.height]=CARDPX;drawFace(cv,t,col,hp,fr);
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;
  // máscara de brillo propio: solo el dibujo (el marco la tapa)
  const ec=document.createElement('canvas');[ec.width,ec.height]=CARDPX;cv._em=ec;cv._col=col;drawEm(ec,t,col,cv);
  cv._emTx=new THREE.CanvasTexture(ec);cv._emTx.encoding=THREE.sRGBEncoding;return FACE[k]=tx;
}
function drawEm(ec,t,col,face){const g=ec.getContext('2d'),[Wd,Ht]=CARDPX;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,Wd,Ht);
  const tmp=document.createElement('canvas');tmp.width=Wd;tmp.height=Ht;const gt=tmp.getContext('2d');
  drawArt(g,Wd*.05,Ht*.05,Wd*.9,Ht*.79,t,col);
  const FRc=t==='Bo'&&FRAME.boss?FRAME.boss:FRAME[col];if(FRc){g.globalCompositeOperation='destination-out';for(let i=0;i<5;i++)g.drawImage(FRc,0,0,Wd,Ht);for(const[dx,dy]of[[3,0],[-3,0],[0,3],[0,-3]])g.drawImage(FRc,dx,dy,Wd,Ht)}
  let MK=null;try{MK=g.getImageData(0,0,Wd,Ht).data}catch(e){}   // forma del dibujo (lo que no tapa el marco)
  // debajo: la cara entera (marco y textos) con poco brillo para que se lea
  if(face){g.globalCompositeOperation='destination-over';g.globalAlpha=.55;g.drawImage(face,0,0);g.globalAlpha=1}
  g.globalCompositeOperation='destination-over';g.fillStyle='#000';g.fillRect(0,0,Wd,Ht);
  g.globalCompositeOperation='source-over';
  if(MK){const id=g.getImageData(0,0,Wd,Ht),d=id.data;for(let i=3;i<d.length;i+=4)d[i]=128+(MK[i]>>1);g.putImageData(id,0,0)}   // transparencia: 255 = dibujo, 128 = marco
  if(ec.parentTx)ec.parentTx.needsUpdate=true}
// normal map del marco: relieve calculado a partir del propio dibujo del marco
const NORM={},FACEMATS=[],CARD_T={value:0};
// holograma: solo en la ventana del dibujo (la imagen respira, franja de luz, líneas de escaneo)
function holo(m){m.onBeforeCompile=sh=>{sh.uniforms.cT=CARD_T;sh.uniforms.hRb={value:m.userData.rb?1:0};sh.uniforms.hR={value:m.userData.hR||new THREE.Vector4(.05,.95,.16,.95)};
  sh.fragmentShader='uniform float cT;uniform float hRb;uniform vec4 hR;'+String.fromCharCode(10)+sh.fragmentShader.replace('#include <emissivemap_fragment>',`
  #ifdef USE_EMISSIVEMAP
    vec2 eu=vUv;
    float art=step(hR.x,eu.x)*step(eu.x,hR.y)*step(hR.z,eu.y)*step(eu.y,hR.w)*clamp((texture2D(emissiveMap,eu).a-.5)*2.,0.,1.);
    vec2 wob=vec2(sin(cT*.8+eu.y*5.)*.0022,cos(cT*.6+eu.x*4.)*.0018)*art;
    vec4 eC=emissiveMapTexelToLinear(texture2D(emissiveMap,eu+wob));
    float band=smoothstep(.12,0.,abs(fract(eu.y*.7+eu.x*.25-cT*.11)-.5)-.36)*art;
    float scan=1.-.07*art*(.5+.5*sin(eu.y*1400.-cT*5.));
    float flick=1.+art*.05*sin(cT*11.)*sin(cT*6.7);
    float breathe=1.+art*.05*sin(cT*1.3);
    totalEmissiveRadiance*=eC.rgb*scan*flick*breathe;
    totalEmissiveRadiance+=eC.rgb*emissive*band*.22+vec3(.35,.55,1.)*band*.03;
    totalEmissiveRadiance+=hRb*art*(.10+.28*band)*vec3(.5+.5*sin(eu.x*9.+eu.y*5.+cT*1.7),.5+.5*sin(eu.x*9.+eu.y*5.+cT*1.7+2.1),.5+.5*sin(eu.x*9.+eu.y*5.+cT*1.7+4.2));
  #endif`)}}
function frameNormal(col){
  if(NORM[col]||!FRAME[col])return NORM[col]||null;
  const W2=CARDPX[0],H2=CARDPX[1],cv=document.createElement('canvas');cv.width=W2;cv.height=H2;const g=cv.getContext('2d');
  g.filter='blur(1px)';g.drawImage(FRAME[col],0,0,W2,H2);g.filter='none';
  const d=g.getImageData(0,0,W2,H2).data,h=new Float32Array(W2*H2);
  for(let i=0;i<W2*H2;i++){const a=d[i*4+3]/255,l=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;h[i]=a*(.45+.55*l)}
  const out=g.createImageData(W2,H2),o=out.data,H=(x,y)=>h[Math.min(H2-1,Math.max(0,y))*W2+Math.min(W2-1,Math.max(0,x))],S=8;
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){
    const dx=(H(x+1,y-1)+2*H(x+1,y)+H(x+1,y+1))-(H(x-1,y-1)+2*H(x-1,y)+H(x-1,y+1)),dy=(H(x-1,y+1)+2*H(x,y+1)+H(x+1,y+1))-(H(x-1,y-1)+2*H(x,y-1)+H(x+1,y-1));
    let nx=-dx*S,ny=dy*S,nz=1;const L=Math.hypot(nx,ny,nz);const i=(y*W2+x)*4;o[i]=(nx/L*.5+.5)*255;o[i+1]=(ny/L*.5+.5)*255;o[i+2]=(nz/L*.5+.5)*255;o[i+3]=255}
  g.putImageData(out,0,0);const tx=new THREE.CanvasTexture(cv);tx.anisotropy=8;
  NORM[col]=tx;FACEMATS.forEach(m=>{if(m.userData.col===col){m.normalMap=tx;m.needsUpdate=true}});return tx}
// cuando cargan las fuentes, se repintan las cartas
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{
  for(const k in FACE){const[t,col,hp]=FACEK[k]||[];if(t){drawFace(FACE[k].image,t,col,hp);FACE[k].needsUpdate=true}}
  for(const col in BACK){drawBack(BACK[col].image,col);BACK[col].needsUpdate=true}refreshThumbs()});
function boardTexture(){
  const S=96,cv=document.createElement('canvas');cv.width=COLS*S;cv.height=Math.round(ROWS*S*CZ);const g=cv.getContext('2d');g.scale(1,CZ);
  const R=rng(1234),H=ROWS*S,Wd=COLS*S;
  g.fillStyle='#0b0a0e';g.fillRect(0,0,Wd,H);
  // losas de piedra, una por casilla
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const x=c*S,y=r*S,t=terr(r,c),v=R()*14|0;
    let base=[46+v,40+v,62+v];
    if(r<=3)base=[base[0]+10,base[1]-4,base[2]-6];if(r>=10)base=[base[0]-6,base[1]-2,base[2]+10];
    if(castleOf(t))base=base.map(q=>q-14);
    let gr=g.createLinearGradient(x,y,x+S,y+S);gr.addColorStop(0,`rgb(${base.map(q=>q+14)})`);gr.addColorStop(1,`rgb(${base.map(q=>q-10)})`);
    g.fillStyle=gr;g.fillRect(x+2,y+2,S-4,S-4);
    for(let i=0;i<160;i++){g.fillStyle=`rgba(${R()<.5?'0,0,0':'200,190,220'},${R()*.13})`;g.fillRect(x+2+R()*(S-6),y+2+R()*(S-6),1+R()*2,1+R()*2)}
    // bisel
    g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2;g.beginPath();g.moveTo(x+3,y+S-3);g.lineTo(x+3,y+3);g.lineTo(x+S-3,y+3);g.stroke();
    g.strokeStyle='rgba(0,0,0,.5)';g.beginPath();g.moveTo(x+S-3,y+3);g.lineTo(x+S-3,y+S-3);g.lineTo(x+3,y+S-3);g.stroke();
    // grietas
    if(R()<.45){g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1.2;let px=x+10+R()*(S-20),py=y+4;g.beginPath();g.moveTo(px,py);
      for(let k=0;k<5;k++){px+=(R()-.5)*22;py+=8+R()*14;if(py>y+S-4)break;g.lineTo(px,py)}g.stroke()}
    // musgo
    if(R()<.3)for(let k=0;k<14;k++){g.fillStyle=`rgba(${40+R()*30|0},${70+R()*40|0},${40+R()*20|0},${.15+R()*.25})`;
      const ex=R()<.5?x+3+R()*10:x+S-13+R()*10;g.beginPath();g.arc(ex,y+R()*S,1.5+R()*4,0,7);g.fill()}
    // hueco para la carta, grabado en dorado viejo
    if(t!=='mount'&&t!=='lake'){
      const m=9;g.strokeStyle='rgba(185,145,80,.30)';g.lineWidth=1.6;g.strokeRect(x+m,y+m*.8,S-2*m,S-1.6*m);
      g.strokeStyle='rgba(215,175,100,.55)';g.lineWidth=2.2;const L=10;
      for(const[cx,cy,sx,sy]of[[x+m,y+m*.8,1,1],[x+S-m,y+m*.8,-1,1],[x+m,y+S-m*.8,1,-1],[x+S-m,y+S-m*.8,-1,-1]]){g.beginPath();g.moveTo(cx+sx*L,cy);g.lineTo(cx,cy);g.lineTo(cx,cy+sy*L);g.stroke()}
    }
    // sello del castillo
    if(castleOf(t)){const col=castleOf(t),[c1,,c3]=TEAM[col],cx=x+S/2,cy=y+S/2;
      g.strokeStyle=c3+'aa';g.shadowColor=c3;g.shadowBlur=12;g.lineWidth=2;g.beginPath();g.arc(cx,cy,30,0,7);g.stroke();
      g.beginPath();for(let i=0;i<=5;i++){const a=i*4*Math.PI/5-Math.PI/2;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*26,cy+Math.sin(a)*26)}g.stroke();g.shadowBlur=0}
  }
  // círculo arcano en el centro del campo
  const cx=Wd/2,cy=H/2;g.save();g.translate(cx,cy);g.scale(1,1/CZ);g.translate(-cx,-cy);/* redondo de verdad (las casillas son más largas que anchas) */g.strokeStyle='rgba(170,140,255,.32)';g.shadowColor='#9b6bff';g.shadowBlur=18;g.lineWidth=3;
  for(const r of[4.6*S,4.3*S,2.9*S,2.55*S]){g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()}
  g.lineWidth=2;g.beginPath();for(let i=0;i<=7;i++){const a=i*3*Math.PI*2/7-Math.PI/2;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*2.55*S,cy+Math.sin(a)*2.55*S)}g.stroke();
  g.font=`${S*.28}px serif`;g.fillStyle='rgba(185,150,255,.55)';g.textAlign='center';g.textBaseline='middle';
  const RU='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟᚠᚢᚦᚨᚱᚲᚷᚹ';
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2;g.save();g.translate(cx+Math.cos(a)*2.72*S,cy+Math.sin(a)*2.72*S);g.rotate(a+Math.PI/2);g.fillText(RU[i],0,0);g.restore()}
  g.restore();
  // terreno: escombros y agua oscura
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=terr(r,c),x=c*S,y=r*S;
    if(t==='mount'||t==='lake'){g.fillStyle='#17141a';g.fillRect(x,y,S,S)}
}
  // juntas entre losas
  g.strokeStyle='#050407';g.lineWidth=4;
  for(let c=0;c<=COLS;c++){g.beginPath();g.moveTo(c*S,0);g.lineTo(c*S,H);g.stroke()}
  for(let r=0;r<=ROWS;r++){g.beginPath();g.moveTo(0,r*S);g.lineTo(Wd,r*S);g.stroke()}
  g.strokeStyle='rgba(170,120,255,.55)';g.shadowColor='#a070ff';g.shadowBlur=10;g.lineWidth=1.6;
  for(let c=0;c<=COLS;c++){g.beginPath();g.moveTo(c*S,0);g.lineTo(c*S,H);g.stroke()}
  for(let r=0;r<=ROWS;r++){g.beginPath();g.moveTo(0,r*S);g.lineTo(Wd,r*S);g.stroke()}
  g.shadowBlur=0;
  // grietas grandes que cruzan varias losas
  for(let k=0;k<26;k++){let px=R()*Wd,py=R()*H;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.beginPath();g.moveTo(px,py);
    for(let i=0;i<7;i++){px+=(R()-.5)*60;py+=(R()-.5)*60;g.lineTo(px,py)}g.stroke()}
  // línea divisoria de cada bando
  for(const[r,col]of[[3,'red'],[11,'blue']]){const c3=TEAM[col][2];g.strokeStyle=c3+'66';g.shadowColor=c3;g.shadowBlur=14;g.lineWidth=3;g.beginPath();g.moveTo(0,r*S);g.lineTo(Wd,r*S);g.stroke();g.shadowBlur=0}
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;return tx;
}
const MAT0=c=>new THREE.MeshStandardMaterial({color:c,roughness:.6});
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.7,metalness:0,...o});
function shadowAll(o){o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o}
const IRON=()=>std(0x16141a,{roughness:.45,metalness:.7});
function makeCastle(col,dir){
  const g=new THREE.Group(),stone=std(0x34303a,{flatShading:true,roughness:.85}),dark=std(0x15121a),
    roof=std(col==='red'?0x3d0a0e:0x0a1640,{roughness:.4,metalness:.3}),glow=new THREE.MeshBasicMaterial({color:col==='red'?0xff4a30:0x4a8cff});
  const wall=new THREE.Mesh(new THREE.BoxGeometry(1.7,.5,.22),stone);wall.position.set(0,.25,0);g.add(wall);
  for(let i=-3;i<=3;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,4),stone);m.position.set(i*.25,.6,0);g.add(m)}
  for(const sx of[-.8,.8]){
    const tw=new THREE.Mesh(new THREE.CylinderGeometry(.17,.22,1.3,8),stone);tw.position.set(sx,.65,0);g.add(tw);
    const rf=new THREE.Mesh(new THREE.ConeGeometry(.24,.9,8),roof);rf.position.set(sx,1.75,0);g.add(rf);
    const sp=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.25,4),IRON());sp.position.set(sx,2.3,0);g.add(sp);
    for(const y of[.55,.95]){const win=new THREE.Mesh(new THREE.BoxGeometry(.06,.16,.02),glow);win.position.set(sx,y,.2*dir);g.add(win)}
  }
  const keep=new THREE.Mesh(new THREE.BoxGeometry(.56,1.15,.42),stone);keep.position.set(0,.57,-.15*dir);g.add(keep);
  const kr=new THREE.Mesh(new THREE.ConeGeometry(.42,1.1,4),roof);kr.rotation.y=Math.PI/4;kr.position.set(0,1.7,-.15*dir);g.add(kr);
  const rose=new THREE.Mesh(new THREE.CircleGeometry(.11,16),glow);rose.position.set(0,.85,(.07)*dir);if(dir<0)rose.rotation.y=Math.PI;g.add(rose);
  const gate=new THREE.Mesh(new THREE.BoxGeometry(.3,.36,.03),dark);gate.position.set(0,.18,.12*dir);g.add(gate);
  const arch=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.03,12,1,false,0,Math.PI),dark);arch.rotation.x=Math.PI/2;arch.rotation.z=Math.PI/2;arch.position.set(0,.36,.12*dir);g.add(arch);
  return shadowAll(g);
}
function makeFence(){
  const g=new THREE.Group(),iron=IRON(),gold=std(0xb08a3a,{metalness:.8,roughness:.35});
  for(const y of[.12,.42]){const p=new THREE.Mesh(new THREE.BoxGeometry(1.9,.04,.04),iron);p.position.y=y;g.add(p)}
  for(let i=0;i<11;i++){const x=-.9+i*.18,b=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.55,5),iron);b.position.set(x,.27,0);g.add(b);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.04,.12,4),gold);tip.position.set(x,.6,0);g.add(tip)}
  for(const x of[-.95,.95]){const p=new THREE.Mesh(new THREE.BoxGeometry(.1,.7,.1),iron);p.position.set(x,.35,0);g.add(p);
    const k=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),gold);k.position.set(x,.75,0);g.add(k)}
  return shadowAll(g);
}
function makeTree(s){
  const g=new THREE.Group(),bark=std(0x1c1714,{roughness:.95});
  const branch=(len,rad,d,parent)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rad*.6,rad,len,5),bark);m.position.y=len/2;
    const o=new THREE.Group();o.add(m);parent.add(o);
    if(d>0)for(let i=0;i<2+(Math.random()<.4);i++){const c=new THREE.Group();c.position.y=len*(.6+Math.random()*.4);c.rotation.set((Math.random()-.5)*1.4,Math.random()*6.3,(Math.random()-.5)*1.4);o.add(c);branch(len*.7,rad*.6,d-1,c)}
    return o};
  branch(.9*s,.09*s,3,g);return shadowAll(g);
}
function makeGrave(){
  const g=new THREE.Group(),st=std(0x3a3640,{roughness:.95,flatShading:true});
  if(Math.random()<.35){const a=new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.08),st);a.position.y=.3;g.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(.34,.08,.08),st);b.position.y=.42;g.add(b)}
  else{const b=new THREE.Mesh(new THREE.BoxGeometry(.4,.45,.1),st);b.position.y=.22;g.add(b);const t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.1,12,1,false,0,Math.PI),st);t.rotation.x=Math.PI/2;t.rotation.z=Math.PI/2;t.position.y=.45;g.add(t)}
  g.rotation.set((Math.random()-.5)*.2,Math.random()*6.3,(Math.random()-.5)*.2);return shadowAll(g);
}
// candelabro con llama y luz que parpadea
function makeCandles(flick){
  const g=new THREE.Group(),iron=IRON(),wax=std(0xe8dcc0,{roughness:.6});
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.1,1.6,8),iron);pole.position.y=.8;g.add(pole);
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,.12,8),iron);foot.position.y=.06;g.add(foot);
  const flame=new THREE.MeshBasicMaterial({color:0xffb050});
  for(const[x,z,h]of[[0,0,.35],[.22,0,.25],[-.22,0,.25],[0,.22,.22],[0,-.22,.22]]){
    const c=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,h,8),wax);c.position.set(x,1.6+h/2,z);g.add(c);
    const f=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),flame);f.scale.y=1.8;f.position.set(x,1.6+h+.06,z);g.add(f)}
  const arm=new THREE.Mesh(new THREE.TorusGeometry(.22,.02,6,20),iron);arm.rotation.x=Math.PI/2;arm.position.y=1.6;g.add(arm);
  const L=new THREE.PointLight(0xff8a3a,1.4,11,2);L.position.y=2.1;L.userData.base=1.4;g.add(L);flick.push(L);
  shadowAll(g);return g;
}
function softDot(){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');
  const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)}
/* v811: medidas de las tiras del cementerio: 2 columnas × 9 filas de cartas (gravePos en combate.js las usa) */
const GSTRIPS=[];   /* tiras del cementerio de los lados (en el móvil en vertical se esconden: el cementerio va arriba y abajo) */
const GRAVE_X=7.75,GRAVE_W=2.0,GRAVE_ROWS=9,GRAVE_DZ=1.26,GRAVE_DX=.88,GRAVE_L=(GRAVE_ROWS-1)*GRAVE_DZ+1.7;
function graveBrick(w,l){const cv=document.createElement('canvas');cv.width=256;cv.height=256;const g=cv.getContext('2d');
  g.fillStyle='#17141a';g.fillRect(0,0,256,256);const RH=32,BW=64;
  for(let r=0;r<8;r++){const off=r%2?BW/2:0;for(let c=-1;c<5;c++){const x=c*BW+off,y=r*RH,v=40+Math.random()*16|0,t=Math.random()*6|0;
    g.fillStyle=`rgb(${v+t},${v-3},${v+6})`;g.fillRect(x+2,y+2,BW-4,RH-4);
    g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x+2,y+2,BW-4,3);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x+2,y+RH-5,BW-4,3);
    for(let k=0;k<26;k++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:255},.05)`;g.fillRect(x+2+Math.random()*(BW-6),y+2+Math.random()*(RH-6),2,2)}}}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/2,l/2);if('colorSpace' in t&&THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;else if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t}
let PGEO,FOOT,DISK,RING,DOT,TILE,MAT,CARD;
const CW=.8,CH=1.2,CT=.018;
function frameGeo(w,h,t){const s=new THREE.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.lineTo(-w/2,-h/2);
  const o=new THREE.Path();o.moveTo(-w/2+t,-h/2+t);o.lineTo(-w/2+t,h/2-t);o.lineTo(w/2-t,h/2-t);o.lineTo(w/2-t,-h/2+t);o.lineTo(-w/2+t,-h/2+t);s.holes.push(o);return new THREE.ShapeGeometry(s)}
// ===================== OPCIONES GRÁFICAS =====================
const GFXP={muybajo:{res:.5,sh:0,an:1,fx:0,glow:0,fog:0,fps:30},bajo:{res:.75,sh:1,an:2,fx:0,glow:1,fog:1,fps:60},medio:{res:1,sh:1,an:4,fx:1,glow:1,fog:1,fps:60},alto:{res:1,sh:2,an:8,fx:1,glow:1,fog:1,fps:0},muyalto:{res:1.5,sh:3,an:16,fx:1,glow:1,fog:1,fps:0}};
const GFXN=[['muybajo','Muy bajo'],['bajo','Bajo'],['medio','Medio'],['alto','Alto'],['muyalto','Muy alto'],['custom','Personalizado']];
/* 8-dic-2026 (lo pidió David): en el móvil, gráficos ligeros por defecto (sin sombras, ni niebla, ni partículas, menos resolución, 30 FPS, sin figuras de cubitos)
   y guardados aparte ('lgc:gfxm', no va con la cuenta) para que no le lleguen los del PC */
const MOVIL=(()=>{try{return matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)}catch(e){return false}})(),GFXK=MOVIL?'lgc:gfxm2':'lgc:gfx';   /* 8-dic-2026 (lo pidió David): móvil por defecto Personalizado: resolución 100 %, sin sombras, texturas altas, sin partículas, niebla ni brillo, 30 FPS y suavizado (clave nueva para que llegue también a quien ya tenía la vieja) */
if(MOVIL)window.VOX_OFF=1;
let GFX=(()=>{let v=null;try{v=JSON.parse(localStorage.getItem(GFXK)||'null')}catch(e){}return Object.assign(MOVIL?{pre:'custom',res:1,sh:0,an:8,fx:0,fog:0,glow:0,fps:30,fpsShow:0,gpu:1,aa:1}:{pre:'alto',...GFXP.alto,fpsShow:0,gpu:1,aa:1},v||{})})();delete GFX.rl;
function gfxSave(){try{localStorage.setItem(GFXK,JSON.stringify(GFX))}catch(e){}}
function gfxApply(){if(!R3)return;const r=R3.renderer;
  r.setPixelRatio(Math.max(.4,Math.min(3,Math.min(devicePixelRatio,2)*GFX.res)));try{resize3D()}catch(e){}
  const on=GFX.sh>0;let chg=r.shadowMap.enabled!==on;r.shadowMap.enabled=on;
  R3.scene.traverse(o=>{if(o.isDirectionalLight&&o.castShadow){const z=[0,1024,2048,4096][GFX.sh]||2048;if(o.shadow.mapSize.x!==z&&on){o.shadow.mapSize.set(z,z);if(o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}}}
    if(o.material){const an=Math.min(GFX.an,r.capabilities.getMaxAnisotropy());[].concat(o.material).forEach(m=>{if(m.map&&m.map.anisotropy!==an){m.map.anisotropy=an;m.map.needsUpdate=true}if(chg)m.needsUpdate=true})}});
  if(R3.motes)R3.motes.visible=!!GFX.fx;if(R3.mist)R3.mist.visible=!!GFX.fx;
  if(R3.fog0===undefined)R3.fog0=R3.scene.fog;R3.scene.fog=GFX.fog?R3.fog0:null;
  if(typeof AURA!=='undefined'&&AURA)for(const k in AURA)AURA[k].visible=!!GFX.glow;
  fpsBox()}
// diagnóstico en 3 pruebas: normal, sin dibujar el 3D y a resolución muy baja; así se sabe si el tope lo pone la ventana o el juego
let FPSNO=false;
async function fpsDiag(el){const med=D=>new Promise(res=>{const g=[],c=[];let p=0,fin=false;const t0=performance.now();
    const f=()=>{const now=performance.now();if(p)g.push(now-p);p=now;if(now-t0<D)return requestAnimationFrame(f);if(fin)return;fin=true;
      const s=(now-t0)/1000,o=g.slice().sort((a,b)=>a-b),q=k=>(o[Math.min(o.length-1,o.length*k|0)]||0).toFixed(1);
      // «tandas»: dibujos separados por más de 3 ms (lo que de verdad puede verse en pantalla)
      res(`${Math.round((g.length+1)/s)} pedidos/s · ${Math.round(g.filter(x=>x>3).length/s)} tandas/s · ms ${q(.5)} / ${q(.95)} / ${q(.999)}`)};
    requestAnimationFrame(f)});
  const out=[],say=t=>{out.push(t);el.textContent=out.join('\n')};
  try{say('Midiendo (9 s, no toques nada)…');
    say('A · normal: '+await med(3000));
    FPSNO=true;say('B · sin dibujar el 3D: '+await med(3000));FPSNO=false;
    if(R3){R3.renderer.setPixelRatio(.4);resize3D()}say('C · 3D a resolución mínima: '+await med(3000))}
  finally{FPSNO=false;try{gfxApply()}catch(e){}}
  const gl=R3&&R3.renderer.domElement;
  say(`Límite: ${GFX.fps||'sin límite'} · resolución: ${GFX.res} · lienzo: ${gl?gl.width+'×'+gl.height:'?'} · escala: ${devicePixelRatio}\nDentro de otra página: ${window.top!==window?'sí':'no'} · activa: ${document.hasFocus()?'sí':'no'}\nTarjeta: ${gpuName()}`)}
// contador de FPS (se ve siempre si está activado)
let FPSEL=null,FPSN=0,FPST=0;
function fpsBox(){if(GFX.fpsShow&&!FPSEL){FPSEL=document.createElement('div');FPSEL.id='fpsc';document.body.appendChild(FPSEL)}if(FPSEL)FPSEL.style.display=GFX.fpsShow?'block':'none'}
function fpsTick(t){if(!GFX.fpsShow||!FPSEL)return;FPSN++;if(!FPST)FPST=t;if(t-FPST>=500){const f=Math.round(FPSN*1000/(t-FPST));FPSEL.textContent=f+' FPS';FPSEL.style.color=f>=50?'#7dff9a':f>=30?'#ffd25a':'#ff5a4a';FPSN=0;FPST=t}}
function gpuName(){try{const gl=R3&&R3.renderer.getContext(),ext=gl&&gl.getExtension('WEBGL_debug_renderer_info');let n=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl&&gl.getParameter(gl.RENDERER);n=String(n||'desconocida').replace(/^ANGLE \(|\)$/g,'').replace(/Direct3D.*$/,'').replace(/,\s*$/,'');return n}catch(e){return 'desconocida'}}
// ===================== PRECARGAR TODO =====================
// descarga todos los archivos del juego y los guarda en el navegador (en el lanzador del Escritorio se quedan para siempre)
const PRE_LIST=["music/esperando.ogg","art/A_blue.webp","art/A_red.webp","art/BE_blue.webp","art/B_blue.webp","art/B_red.webp","art/Bo_boss.webp","art/Br_blue.webp","art/Br_red.webp","art/Ca_blue.webp","art/Ca_red.webp","art/Co_blue.webp","art/Co_red.webp","art/D_blue.webp","art/D_red.webp","art/Es_blue.webp","art/Es_red.webp","art/F_blue.webp","art/F_red.webp","art/G_blue.webp","art/G_red.webp","art/Gr_blue.webp","art/Gr_red.webp","art/H_blue.webp","art/H_red.webp","art/M_blue.webp","art/M_red.webp","art/Ma_blue.webp","art/Ma_red.webp","art/Mi_blue.webp","art/Mi_red.webp","art/RP_red.webp","art/R_blue.webp","art/R_red.webp","art/Sa_blue.webp","art/Sa_red.webp","art/So_blue.webp","art/So_red.webp","art/Te_blue.webp","art/Te_red.webp","art/alb_Aq.webp","art/alb_B.webp","art/alb_Bm.webp","art/alb_Bp.webp","art/alb_Cb.webp","art/alb_D.webp","art/alb_El.webp","art/alb_F.webp","art/alb_Gm.webp","art/alb_Gt.webp","art/alb_Iq.webp","art/alb_Mg.webp","art/alb_Ms.webp","art/alb_Sl.webp","art/alb_Vr.webp","art/drg_B.webp","art/drg_Ci.webp","art/drg_D.webp","art/drg_Db.webp","art/drg_Dc.webp","art/drg_Dd.webp","art/drg_De.webp","art/drg_Ds.webp","art/drg_Dv.webp","art/drg_Ed.webp","art/drg_F.webp","art/drg_Ja.webp","art/drg_Jl.webp","art/drg_Kd.webp","art/drg_Sx.webp","art/drg_Wy.webp","art/pac_Ax.webp","art/pac_B.webp","art/pac_Bm.webp","art/pac_D.webp","art/pac_Dr.webp","art/pac_F.webp","art/pac_La.webp","art/pac_Lc.webp","art/pac_Lh.webp","art/pac_Nb.webp","art/pac_Nf.webp","art/pac_Nx.webp","art/pac_Rq.webp","art/pac_Sc.webp","art/pac_Va.webp","art/pac_Vf.webp","art/sal_Al.webp","art/sal_Cu.webp","art/sal_Cz.webp","art/sal_Ec.webp","art/sal_Ln.webp","art/sal_Lv.webp","art/sal_Pc.webp","art/sal_Pf.webp","art/sal_Rg.webp","art/sal_Rn.webp","art/sal_Si.webp","art/sal_Sm.webp","art/tox_Ar.webp","art/tox_B.webp","art/tox_Bs.webp","art/tox_D.webp","art/tox_F.webp","art/tox_Lm.webp","art/tox_Mc.webp","art/tox_Me.webp","art/tox_Ns.webp","art/tox_Op.webp","art/tox_Pv.webp","art/tox_Qt.webp","art/tox_Rx.webp","art/tox_Sz.webp","art/tox_Wp.webp","frame_alb.webp","frame_blue.webp","frame_boss.webp","frame_drg.webp","frame_pac.webp","frame_red.webp","lib/draco/draco_decoder.js","lib/draco/draco_decoder.wasm","lib/draco/draco_wasm_wrapper.js","music/m01.ogg","music/m02.ogg","music/m03.ogg","music/m04.ogg","music/m05.ogg","music/m06.ogg","music/m07.ogg","music/m08.ogg","music/m09.ogg","music/m10.ogg","music/m11.ogg","music/m12.ogg","music/m13.ogg","music/m14.ogg","music/m15.ogg","music/m16.ogg","music/m17.ogg","music/m18.ogg","music/m19.ogg","music/m20.ogg","music/m21.ogg","music/m22.ogg","music/m23.ogg","music/m24.ogg","music/m25.ogg","music/m26.ogg","music/m27.ogg","music/m28.ogg","music/m29.ogg","music/m30.ogg","music/m31.ogg","music/m32.ogg","music/m33.ogg","music/m34.ogg","music/rival.ogg","music/rv_battle.ogg","music/rv_pre.ogg","music/rv_preloop.ogg","music/rv_reveal.ogg","music/rv_setup.ogg","music/titulos.txt","sfx/Aranazo_carta01.mp3","sfx/Ataque_Fuerte01.mp3","sfx/Ataque_basico02.mp3","sfx/Ataquebasico01.mp3","sfx/Bomba_detectada_al_girarse_sonido.mp3","sfx/Boton_click_menu.mp3","sfx/Carta_destruida.mp3","sfx/Click_a_pasar_turno_pudiendo_atacar.mp3","sfx/Combate_empatado.mp3","sfx/Combate_ganado.mp3","sfx/Combate_perdido.mp3","sfx/Curacion01.mp3","sfx/Curacion02.mp3","sfx/Dado_rebote.mp3","sfx/Desactivar_runa.mp3","sfx/Disparo_flecha.mp3","sfx/Explosion.mp3","sfx/Mover_Carta.mp3","sfx/Musica_espera.mp3","sfx/Revelacion_de_carta.mp3","sfx/Seleccionado_para_atacar.mp3","sfx/Seleccionar_carta.mp3","sfx/Tu_turno.mp3","stage/arena/castillo_v4.txt","stage/cofre/cofre.txt","stage/escenario.json","stage/rapido/escenario.json","stage/rapido/t0.webp","stage/rapido/t1.webp","stage/rapido/t10.webp","stage/rapido/t11.webp","stage/rapido/t12.webp","stage/rapido/t13.webp","stage/rapido/t14.webp","stage/rapido/t15.webp","stage/rapido/t16.webp","stage/rapido/t17.webp","stage/rapido/t18.webp","stage/rapido/t19.webp","stage/rapido/t2.webp","stage/rapido/t20.webp","stage/rapido/t21.webp","stage/rapido/t22.webp","stage/rapido/t23.webp","stage/rapido/t24.webp","stage/rapido/t25.webp","stage/rapido/t26.webp","stage/rapido/t27.webp","stage/rapido/t28.webp","stage/rapido/t29.webp","stage/rapido/t3.webp","stage/rapido/t30.webp","stage/rapido/t31.webp","stage/rapido/t32.webp","stage/rapido/t33.webp","stage/rapido/t34.webp","stage/rapido/t35.webp","stage/rapido/t36.webp","stage/rapido/t37.webp","stage/rapido/t38.webp","stage/rapido/t39.webp","stage/rapido/t4.webp","stage/rapido/t40.webp","stage/rapido/t41.webp","stage/rapido/t42.webp","stage/rapido/t43.webp","stage/rapido/t44.webp","stage/rapido/t45.webp","stage/rapido/t46.webp","stage/rapido/t47.webp","stage/rapido/t48.webp","stage/rapido/t49.webp","stage/rapido/t5.webp","stage/rapido/t50.webp","stage/rapido/t51.webp","stage/rapido/t52.webp","stage/rapido/t53.webp","stage/rapido/t54.webp","stage/rapido/t55.webp","stage/rapido/t56.webp","stage/rapido/t57.webp","stage/rapido/t58.webp","stage/rapido/t59.webp","stage/rapido/t6.webp","stage/rapido/t60.webp","stage/rapido/t7.webp","stage/rapido/t8.webp","stage/rapido/t9.webp","stage/t0.webp","stage/t1.webp","stage/t10.webp","stage/t11.webp","stage/t12.webp","stage/t13.webp","stage/t14.webp","stage/t15.webp","stage/t16.webp","stage/t17.webp","stage/t18.webp","stage/t19.webp","stage/t2.webp","stage/t20.webp","stage/t21.webp","stage/t22.webp","stage/t23.webp","stage/t24.webp","stage/t25.webp","stage/t26.webp","stage/t27.webp","stage/t28.webp","stage/t29.webp","stage/t3.webp","stage/t30.webp","stage/t31.webp","stage/t32.webp","stage/t33.webp","stage/t34.webp","stage/t35.webp","stage/t36.webp","stage/t37.webp","stage/t38.webp","stage/t39.webp","stage/t4.webp","stage/t40.webp","stage/t41.webp","stage/t42.webp","stage/t43.webp","stage/t44.webp","stage/t45.webp","stage/t46.webp","stage/t47.webp","stage/t48.webp","stage/t49.webp","stage/t5.webp","stage/t50.webp","stage/t51.webp","stage/t52.webp","stage/t53.webp","stage/t54.webp","stage/t55.webp","stage/t6.webp","stage/t7.webp","stage/t8.webp","stage/t9.webp","ui/aventura/apartado.png","ui/aventura/companero.png","ui/aventura/companero.webp","ui/aventura/aldeano.webp","ui/aventura/aldeana.webp","ui/aventura/menu.png","ui/aventura/menu.webp","ui/aventura/nucleo.png","ui/aventura/orbe.png","ui/aventura/prologo1.png","ui/aventura/prologo1.webp","ui/aventura/prologo2.png","ui/aventura/prologo2.webp","ui/aventura/prologo3.png","ui/aventura/prologo3.webp","ui/aventura/prologo4.png","ui/aventura/prologo4.webp","ui/aventura/prologo5.png","ui/aventura/prologo5.webp","ui/aventura/protagonista.png","ui/aventura/protagonista_espalda.webp","ui/aventura/prologo6.webp","ui/aventura/refugio.png","ui/aventura/refugio.webp","ui/aventura/ruinas.png","ui/aventura/ruinas.webp","ui/aventura/superviviente1.png","ui/aventura/superviviente2.png","ui/fondo_cem.webp","ui/fondo_mundo.webp","ui/fondo_portal.webp","ui/mana_azul_0.webp","ui/mana_azul_1.webp","ui/mana_azul_2.webp","ui/mana_azul_3.webp","ui/mana_roja_0.webp","ui/mana_roja_1.webp","ui/mana_roja_2.webp","ui/mana_roja_3.webp","ui/marco_txt.webp","ui/marco_dialogo2.webp","ui/moneda_luz.webp","ui/moneda_osc.webp","ui/moneda_rival.webp","ui/moneda_tu.webp","ui/portada_alb.webp","ui/portada_blue.webp","ui/portada_drg.webp","ui/portada_pac.webp","ui/portada_red.webp","ui/portada_rnd.webp","ui/portada_tox.webp","ui/rival.webp","art/Bo_gar.webp","art/crm_B.webp","art/crm_D.webp","art/crm_Da.webp","art/crm_F.webp","art/crm_Hs.webp","art/crm_Ji.webp","art/crm_Ka.webp","art/crm_Kt.webp","art/crm_Ku.webp","art/crm_Ni.webp","art/crm_Re.webp","art/crm_Ro.webp","art/crm_Sh.webp","art/crm_Tk.webp","art/crm_Ym.webp","art/drg_Dh.webp","art/drg_Dz.webp","art/Sf_blue.webp","art/Sf_red.webp","art/pac_Lp.webp","art/alb_Cs.webp","art/tox_Dt.webp","art/fur_Kh.webp","art/crm_Kz.webp","art/crm_Ks.webp","art/bos_Gb.webp","art/bos_Gh.webp","art/bos_Gl.webp","art/ena_Ae.webp","art/drg_Rv.webp","art/drg_Dn.webp","art/fur_As.webp","art/fur_B.webp","art/fur_Bk.webp","art/fur_Bz.webp","art/fur_Dk.webp","art/fur_F.webp","art/fur_Fn.webp","art/fur_Gz.webp","art/fur_Kr.webp","art/fur_Sk.webp","art/fur_Th.webp","art/fur_Vk.webp","art/fur_Vu.webp","art/fur_Yz.webp","art/fur_Zk.webp","frame_fur.webp","frame_tox.webp","sfx/Abrir_sobre_sonido.wav","sfx/Pasar_pagina_album.wav","ui/jefe.webp","ui/mideck.webp"],PRE_BYTES=260348016;
async function preloadAll(){if(document.getElementById('preov'))return;const ov=document.createElement('div');ov.id='preov';ov.className='screen pe';ov.style.cssText='position:fixed;inset:0;z-index:95;background:#000d;display:flex;align-items:center;justify-content:center';
  ov.innerHTML=`<div class="menu-card glass" style="width:min(520px,92%);text-align:center"><div class="tag">Opciones</div><h2 style="margin:6px 0 4px">Precargando todo</h2><p class="note" id="prtx" style="margin:4px 0 12px">Preparando…</p><div class="prbar"><i id="prfi"></i></div><p class="note" id="prpc" style="margin:10px 0 0">0%</p><div class="gbtn"><button id="prX">Cancelar</button></div></div>`;
  document.body.appendChild(ov);let stop=false;ov.querySelector('#prX').onclick=()=>{stop=true;ov.remove()};
  try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}
  let cache=null;try{cache=await caches.open('lgc-todo')}catch(e){}
  let done=0,bytes=0,fail=0;const N=PRE_LIST.length,fi=ov.querySelector('#prfi'),pc=ov.querySelector('#prpc'),tx=ov.querySelector('#prtx');
  const one=async u=>{if(stop)return;try{let r=cache&&await cache.match(u);if(!r){r=await fetch(u,{cache:'force-cache'});if(r.ok&&cache)await cache.put(u,r.clone())}if(r&&r.ok){const b=await r.clone().arrayBuffer();bytes+=b.byteLength}else fail++}catch(e){fail++}
    done++;const k=Math.min(1,bytes/PRE_BYTES*.85+done/N*.15);fi.style.width=(k*100).toFixed(1)+'%';pc.textContent=Math.round(k*100)+'%  ·  '+(bytes/1048576).toFixed(0)+' / '+(PRE_BYTES/1048576).toFixed(0)+' MB';tx.textContent=u.split('/').pop()};
  const q=PRE_LIST.filter(u=>!u.startsWith('stage/cementerio/'));;await Promise.all(Array.from({length:6},async()=>{while(q.length&&!stop)await one(q.shift())}));
  tx.textContent='Cementerio…';try{if(typeof cemFetch==='function'&&typeof CEM_PARTS!=='undefined')for(const u of CEM_PARTS){if(stop)break;const b=await cemFetch(u);bytes+=b.byteLength;const k=Math.min(1,bytes/PRE_BYTES);fi.style.width=(k*100).toFixed(1)+'%';pc.textContent=Math.round(k*100)+'%'}}catch(e){}
  if(stop)return;try{localStorage.setItem('lgc:pre','1')}catch(e){}
  tx.textContent=fail?`Listo (${fail} archivo${fail>1?'s':''} no se pudo${fail>1?'ieron':''} bajar)`:'¡Todo precargado y guardado!';fi.style.width='100%';pc.textContent='100%';const b=ov.querySelector('#prX');b.textContent='Cerrar';b.className='btn-gold';b.onclick=()=>ov.remove()}
function gfxUI(){document.querySelectorAll('.gfxov').forEach(e=>e.remove());const ov=document.createElement('div');ov.className='screen pe gfxov';ov.style.cssText='position:fixed;inset:0;z-index:70;background:#000b';
  const row=(lbl,key,opts)=>`<div class="gfr"><span>${lbl}</span><div class="gfo">${opts.map(([v,n])=>`<button data-k="${key}" data-v="${v}" class="${GFX[key]==v?'on':''}">${n}</button>`).join('')}</div></div>`;
  const draw=()=>{ov.innerHTML=`<div class="menu-card glass gfxc"><div class="tag">Opciones</div><h2 style="margin:4px 0 10px">Gráficos</h2>
    <div class="glab">Calidad</div><div class="gfp">${GFXN.map(([k,n])=>`<button data-p="${k}" class="${GFX.pre===k?'on':''}">${n}</button>`).join('')}</div>
    ${GFX.pre==='custom'?'':'<p class="note" style="margin:4px 0 8px">Elige «Personalizado» para ajustar cada opción a tu gusto.</p>'}
    <div class="gfrs ${GFX.pre==='custom'?'':'off'}">
    ${row('Resolución','res',[[.5,'50%'],[.75,'75%'],[1,'100%'],[1.25,'125%'],[1.5,'150%']])}
    ${row('Sombras','sh',[[0,'No'],[1,'Bajas'],[2,'Altas'],[3,'Ultra']])}
    ${row('Nitidez de texturas','an',[[1,'Mínima'],[2,'Baja'],[4,'Media'],[8,'Alta'],[16,'Máxima']])}
    ${row('Partículas y niebla de ambiente','fx',[[0,'No'],[1,'Sí']])}
    ${row('Niebla','fog',[[0,'No'],[1,'Sí']])}
    ${row('Brillo de las cartas','glow',[[0,'No'],[1,'Sí']])}
    ${row('Límite de FPS','fps',[[30,'30'],[60,'60'],[144,'144'],[165,'165'],[240,'240'],[0,'Sin límite']])}
    </div>
    <div class="glab">Rendimiento</div>${row('Contador de FPS en pantalla','fpsShow',[[0,'No'],[1,'Sí']])}
    <div class="gfr"><span>Medir la fluidez (9 s)</span><div class="gfo"><button id="fpDiag">Medir</button></div></div><div id="fpOut" class="note" style="white-space:pre-line;user-select:text;margin:4px 0"></div>
    <div class="gfr"><span>Precargar todo el juego${(()=>{try{return localStorage.getItem('lgc:pre')?' <small style="color:#7dff9a">(ya precargado)</small>':''}catch(e){return''}})()}</span><div class="gfo"><button id="prBtn">⤓ Precargar todo</button></div></div>
    ${row('Usar la tarjeta gráfica potente','gpu',[[0,'No'],[1,'Sí']])}
    ${row('Suavizado de bordes','aa',[[0,'No'],[1,'Sí']])}
    <p class="note" style="margin:6px 0 2px;text-align:left">Gráfica en uso: <b>${gpuName()}</b>${GFX.rl?'<br><span style="color:#e8c060">Recarga la página (Ctrl+F5) para aplicar el cambio de gráfica o de suavizado.</span>':''}</p>
    <div class="gbtn"><button class="btn-gold" id="gfOk">Cerrar</button></div></div>`;
    ov.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const k=b.dataset.p;GFX.pre=k;if(GFXP[k])Object.assign(GFX,GFXP[k]);gfxSave();gfxApply();draw()});
    ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(!['fpsShow','gpu','aa'].includes(k)&&GFX.pre!=='custom')return;if((k==='gpu'||k==='aa')&&GFX[k]!=+b.dataset.v)GFX.rl=1;GFX[k]=+b.dataset.v;gfxSave();gfxApply();draw()});
    ov.querySelector('#prBtn').onclick=()=>preloadAll();
    ov.querySelector('#fpDiag').onclick=()=>fpsDiag(ov.querySelector('#fpOut'));
    ov.querySelector('#gfOk').onclick=()=>ov.remove()};
  draw();ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.appendChild(ov)}
function init3D(){
  if(R3||!window.THREE||!THREE.OrbitControls)return;
  loadIcons();
  const renderer=new THREE.WebGLRenderer({antialias:!!GFX.aa,powerPreference:GFX.gpu?'high-performance':'default'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x120e1e);scene.fog=new THREE.FogExp2(0x120e1c,.03);
  const cam=new THREE.PerspectiveCamera(42,1.4,.3,120);
  const ctr=new THREE.OrbitControls(cam,renderer.domElement);
  ctr.enablePan=false;ctr.mouseButtons.LEFT=-1;ctr.mouseButtons.MIDDLE=-1;ctr.mouseButtons.RIGHT=-1;ctr.enableDamping=true;ctr.maxPolarAngle=1.5;ctr.minPolarAngle=.05;ctr.minDistance=2;ctr.maxDistance=40;
  scene.add(new THREE.HemisphereLight(0x8a78c8,0x0c0812,.42));
  const sun=new THREE.DirectionalLight(0xb0a8ff,.6);sun.position.set(-7,18,-5);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:13,bottom:-13,near:1,far:45});sun.shadow.bias=-.0005;scene.add(sun);
  const flick=[];
  // luna
  const moon=new THREE.Mesh(new THREE.SphereGeometry(3,24,16),new THREE.MeshBasicMaterial({color:0xe8ecff,fog:false}));moon.position.set(-30,26,-48);scene.add(moon);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:softDot(),color:0x8fa0ff,transparent:true,opacity:.5,fog:false,depthWrite:false}));halo.scale.set(26,26,1);halo.position.copy(moon.position);scene.add(halo);
  // suelo y tablero
  const _m0=scene.children.length;
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),std(0x110e10,{roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.55;ground.receiveShadow=true;ground.userData.keep=1;ground.name='SueloGigante';scene.add(ground);
  const BD=ROWS*CZ;
  const MB0=scene.children.length;   // desde aquí hasta TABLERO: piezas del tablero (no son de ningún mapa)
  const base=new THREE.Mesh(new THREE.BoxGeometry(12.6,.5,BD+.6),std(0x1a1720,{roughness:.6,metalness:.3}));base.position.y=-.27;base.receiveShadow=true;base.castShadow=true;scene.add(base);
  const plinth=new THREE.Mesh(new THREE.BoxGeometry(12.6,.3,BD+.6),std(0x24202a,{roughness:.9,flatShading:true}));plinth.position.y=-.45;plinth.receiveShadow=true;scene.add(plinth);
  const btx=boardTexture();
  const top=new THREE.Mesh(new THREE.PlaneGeometry(12,BD),new THREE.MeshStandardMaterial({map:btx,emissive:0xffffff,emissiveMap:btx,emissiveIntensity:.22,roughness:.75,metalness:.1}));
  top.rotation.x=-Math.PI/2;top.position.y=.001;top.receiveShadow=true;scene.add(top);
  // marco de hierro con filo dorado
  const iron=std(0x0a090c,{metalness:.6,roughness:.45}),gold=std(0xe2bd62,{metalness:.85,roughness:.28});
  for(const[sx,sz,px,pz]of[[12.6,.3,0,BD/2+.15],[12.6,.3,0,-BD/2-.15],[.3,BD+.6,6.15,0],[.3,BD+.6,-6.15,0]]){
    const b=new THREE.Mesh(new THREE.BoxGeometry(sx,.16,sz),iron);b.userData.gframe=1;b.position.set(px,.05,pz);b.castShadow=b.receiveShadow=true;scene.add(b);
    const t=new THREE.Mesh(new THREE.BoxGeometry(sx>1?12.3+.075:.075,.02,sz>1?BD+.3+.075:.075),gold);/* el filo dorado va por el centro del marco y se junta en las esquinas sin pasarse */t.userData.gframe=1;t.position.set(px,.14,pz);scene.add(t)}
  const TABLERO=new Set(scene.children.slice(MB0));
  for(const sx of[-1,1])for(const sz of[-1,1]){
    const cd=makeCandles(flick);cd.position.set(sx*10.6,-.55,sz*(BD/2+1.5));scene.add(cd)}
  // terreno
  const castles=FAST?[["red",0,3,1],["red",0,8,1],['red',1,5.5],["blue",11,3,1],["blue",11,8,1],['blue',10,5.5]]:[['red',0,3.5],['red',0,7.5],['red',2,5.5],['blue',13,3.5],['blue',13,7.5],['blue',11,5.5]];
  for(const[col,r,c,one]of castles){const dir=col==='red'?1:-1,k=makeCastle(col,dir),w=W(r,c);k.position.set(w.x,0,w.z-.33*dir);k.scale.setScalar(.95);if(one)k.scale.setScalar(.56);k.userData.old=1;k.userData.fastKeep=1;scene.add(k)}
  const mw=W(LR/2,3.5),rock=std(0x2a2630,{flatShading:true,roughness:.9}),stoneM=std(0x4a4456,{roughness:.9,flatShading:true}),stoneD=std(0x2c2834,{roughness:.9});
  { // cripta
    const k=new THREE.Group();k.position.set(mw.x,0,mw.z);k.userData.keep=1;k.visible=false;scene.add(k);
    const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;k.add(o);return o};
    add(new THREE.BoxGeometry(1.9,.18,2.5),stoneD,0,.09,0);
    add(new THREE.BoxGeometry(1.4,1.05,1.9),stoneM,0,.7,0);
    const roof=new THREE.Shape();roof.moveTo(-.85,0);roof.lineTo(0,.6);roof.lineTo(.85,0);roof.lineTo(-.85,0);
    const rg=new THREE.ExtrudeGeometry(roof,{depth:2.1,bevelEnabled:false});rg.translate(0,0,-1.05);add(rg,stoneD,0,1.22,0);
    for(const sz of[-1,1]){for(const sx of[-.55,.55])add(new THREE.CylinderGeometry(.08,.09,1.05,8),stoneM,sx,.7,sz*1.0);
      add(new THREE.BoxGeometry(.5,.75,.04),new THREE.MeshBasicMaterial({color:0x0a0710}),0,.55,sz*.96);
      const g2=add(new THREE.BoxGeometry(.44,.08,.05),new THREE.MeshBasicMaterial({color:0xb07bff}),0,.98,sz*.97);
      add(new THREE.BoxGeometry(.06,.3,.06),stoneD,0,1.95,sz*1.02);add(new THREE.BoxGeometry(.2,.06,.06),stoneD,0,2.02,sz*1.02)}
  }
  // (la cripta y el portal ya no se usan: en su lugar van los cofres)
  const lw=W(LR/2,7.5);
  { // portal
    const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
    let gr=g.createRadialGradient(128,128,4,128,128,128);gr.addColorStop(0,'#000');gr.addColorStop(.25,'#2a0a4a');gr.addColorStop(.7,'#9a4dff');gr.addColorStop(1,'#d8b8ff');g.fillStyle=gr;g.fillRect(0,0,256,256);
    g.globalCompositeOperation='lighter';for(let k=0;k<4;k++)for(let n=0;n<14;n++){const off=k*Math.PI/2+Math.random()*.4;g.beginPath();
      for(let st=0;st<=40;st++){const u=st/40,th=off+u*3.6,r=8+u*118;st?g.lineTo(128+Math.cos(th)*r,128+Math.sin(th)*r):g.moveTo(128+Math.cos(th)*r,128+Math.sin(th)*r)}
      g.strokeStyle=`rgba(220,180,255,${.05+Math.random()*.12})`;g.lineWidth=1+Math.random()*5;g.stroke()}
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;
    const disc=new THREE.Mesh(new THREE.CircleGeometry(.95,48),new THREE.MeshBasicMaterial({map:tx}));disc.rotation.x=-Math.PI/2;disc.position.set(lw.x,.08,lw.z);disc.scale.y=CZ*.92;scene.add(disc);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.16,10,48),stoneM);ring.rotation.x=Math.PI/2;ring.position.set(lw.x,.1,lw.z);ring.scale.y=CZ*.92;ring.castShadow=ring.receiveShadow=true;scene.add(ring);
    const glowR=new THREE.Mesh(new THREE.TorusGeometry(1,.03,6,48),new THREE.MeshBasicMaterial({color:0xc9a0ff}));glowR.rotation.x=Math.PI/2;glowR.position.set(lw.x,.2,lw.z);glowR.scale.y=CZ*.92;scene.add(glowR);disc.userData.keep=ring.userData.keep=glowR.userData.keep=1;disc.visible=ring.visible=glowR.visible=false;
    var portal=null;
  }
  for(const r of(FAST?[3,8]:[4,9]))for(const c of[3.5,7.5]){const f=makeFence(),w=W(r,c);f.position.set(w.x,0,w.z);f.userData.old=1;scene.add(f)}
  { const walk=document.createElement('canvas');walk.width=walk.height=256;const g=walk.getContext('2d');g.fillStyle='#24202c';g.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=32)for(let x=(y/32%2)*24;x<256+48;x+=48){const v=Math.random()*18|0;g.fillStyle=`rgb(${48+v},${44+v},${58+v})`;g.fillRect(x-46+2,y+2,44,28)}
    const wt=new THREE.CanvasTexture(walk);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set(10,14);wt.encoding=THREE.sRGBEncoding;
    const path=new THREE.Mesh(new THREE.PlaneGeometry(24,BD+8),new THREE.MeshStandardMaterial({map:wt,roughness:.95}));path.rotation.x=-Math.PI/2;path.position.y=-.52;path.receiveShadow=true;scene.add(path);
    const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/1.9);for(let i=0;i<n;i++){const f=makeFence(),u=(i+.5)/n;f.position.set(x0+(x1-x0)*u,-.55,z0+(z1-z0)*u);f.rotation.y=Math.atan2(-(z1-z0),x1-x0);f.userData.old=1;scene.add(f)}};
    const FX=11.8,FZ=BD/2+3.8;fence(-FX,-FZ,-FX,FZ);fence(FX,-FZ,FX,FZ);fence(-FX,FZ,-3,FZ);fence(3,FZ,FX,FZ);fence(-FX,-FZ,-3,-FZ);fence(3,-FZ,FX,-FZ);
  }
  const _m1=scene.children.length;
  for(let i=0;i<22;i++){const side=i%2?1:-1,t=makeTree(.9+Math.random()*.8);t.position.set(side*(12.8+Math.random()*5),-.55,(Math.random()-.5)*30);t.userData.deco=1;scene.add(t)}
  for(let i=0;i<34;i++){const side=i%2?1:-1,gv=makeGrave();gv.position.set(side*(12.6+Math.random()*6),-.55,(Math.random()-.5)*30);gv.userData.deco=1;scene.add(gv)}
  for(let i=0;i<14;i++){const gv=makeGrave(),s2=i%2?1:-1;gv.position.set((Math.random()-.5)*18,-.55,s2*(BD/2+2.2+Math.random()*4));gv.userData.deco=1;scene.add(gv)}
  // niebla baja y luciérnagas
  const mk=(n,col,size,op,spread,yr)=>{const geo=new THREE.BufferGeometry(),a=new Float32Array(n*3);
    for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*spread;a[i*3+1]=yr[0]+Math.random()*(yr[1]-yr[0]);a[i*3+2]=(Math.random()-.5)*spread*1.3}
    geo.setAttribute('position',new THREE.BufferAttribute(a,3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:softDot(),color:col,size,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(pts);return pts};
  const mist=mk(200,0x9a86c8,7,.07,44,[-.4,.8]),motes=mk(70,0xffb070,.18,.9,26,[.3,3.5]);
  // zonas del cementerio a cada lado
  const _m2=scene.children.length;
  for(const s2 of[-1,1]){
    /* v811 (lo pidió David): tiras del cementerio más cortas y estrechas (2 columnas de cartas, GRAVE_*) y de ladrillo como el tablero; el borde de color se queda fino */
    const pad=new THREE.Mesh(new THREE.BoxGeometry(GRAVE_W,.12,GRAVE_L),new THREE.MeshStandardMaterial({map:graveBrick(GRAVE_W,GRAVE_L),roughness:.92,metalness:0}));pad.position.set(s2*GRAVE_X,-.02,0);pad.receiveShadow=true;pad.userData.oldFloor=1;scene.add(pad);GSTRIPS.push(pad);
    const rim=new THREE.Mesh(new THREE.BoxGeometry(GRAVE_W+.12,.08,GRAVE_L+.12),new THREE.MeshStandardMaterial({color:s2<0?0x5a0a0e:0x0a1a5a,emissive:s2<0?0x6a0a0a:0x0a2a8a,emissiveIntensity:.6}));rim.position.set(s2*GRAVE_X,-.07,0);rim.userData.oldFloor=1;scene.add(rim);GSTRIPS.push(rim);
  }
  const _m3=scene.children.length;
  // geometrías compartidas de las piezas
  const w=.38,h=.95,sh=new THREE.Shape();
  sh.moveTo(-w,0);sh.lineTo(w,0);sh.lineTo(w,h-w);sh.absarc(0,h-w,w,0,Math.PI,false);sh.lineTo(-w,0);
  PGEO=new THREE.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:3,curveSegments:20});PGEO.translate(0,0,-.07);
  FOOT=new THREE.BoxGeometry(.84,.09,.5);
  DISK=new THREE.CircleGeometry(.34,40);
  RING=frameGeo(.98,1.3,.08);DOT=new THREE.CircleGeometry(.13,20);TILE=new THREE.PlaneGeometry(.94,.94*CZ);
  CARD={edge:new THREE.BoxGeometry(CW,CT,CH),face:new THREE.PlaneGeometry(CW*.97,CH*.97)};
  MAT={red:std(0x8a1418,{roughness:.38,emissive:0x3a0408}),blue:std(0x173a90,{roughness:.38,emissive:0x061440}),
    zone:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.22,depthWrite:false}),
    last:new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:.25,depthWrite:false}),
    dot:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}),
    atk:new THREE.MeshBasicMaterial({color:0xff4a2a,side:THREE.DoubleSide}),
    heal:new THREE.MeshBasicMaterial({color:0x40ff90,side:THREE.DoubleSide}),
    tele:new THREE.MeshBasicMaterial({color:0xb070ff,side:THREE.DoubleSide}),
    call:new THREE.MeshBasicMaterial({color:0x40e0d0,side:THREE.DoubleSide}),
    chest:new THREE.MeshBasicMaterial({color:0xffc83a,side:THREE.DoubleSide}),
    sel:new THREE.MeshBasicMaterial({color:0xf2c14e,side:THREE.DoubleSide})};
  const dyn=new THREE.Group();scene.add(dyn);
  ctr.minDistance=2.5;ctr.maxDistance=25;
  R3={renderer,scene,cam,ctr,dyn,side:null,anim:[],flick,mist,motes,portal};setTimeout(gfxApply,0);setTimeout(gfxApply,8000);   // opciones gráficas (otra vez cuando ya ha cargado el escenario)
  // cofres: suelo dorado de 2x2 casillas y un cofre en el centro
  R3.chests={};
  {const wood=std(0x4a2a16,{roughness:.8}),band=std(0xc9a24a,{metalness:.85,roughness:.3}),floorM=new THREE.MeshStandardMaterial({color:0x6a5016,emissive:0x2a1c04,metalness:.6,roughness:.45});
    for(const k of['L','R']){const c0=CHEST[k],cr=(c0[0][0]+c0[3][0])/2,cc=(c0[0][1]+c0[3][1])/2,w=W(cr,cc),g=new THREE.Group();g.position.set(w.x,0,w.z);scene.add(g);
      const fl=new THREE.Mesh(new THREE.BoxGeometry(1.96,.04,CZ*2-.04),floorM);fl.position.y=.02;fl.receiveShadow=true;fl.userData.oldFloor=1;g.add(fl);
      const trim=new THREE.Mesh(new THREE.BoxGeometry(2,.03,CZ*2),band);trim.position.y=.005;trim.userData.oldFloor=1;g.add(trim);
      const body=new THREE.Group();body.scale.setScalar(1.15);g.add(body);
      const base=new THREE.Mesh(new THREE.BoxGeometry(.9,.42,.6),wood);base.position.y=.25;base.castShadow=base.receiveShadow=true;body.add(base);
      for(const x of[-.3,.3]){const b2=new THREE.Mesh(new THREE.BoxGeometry(.07,.44,.62),band);b2.position.set(x,.25,0);body.add(b2)}
      const lidP=new THREE.Group();lidP.position.set(0,.46,-.3);body.add(lidP);
      const lid=new THREE.Mesh(new THREE.BoxGeometry(.92,.12,.62),wood);lid.position.set(0,.06,.3);lid.castShadow=true;lidP.add(lid);
      const lidTop=new THREE.Mesh(new THREE.BoxGeometry(.86,.08,.5),wood);lidTop.position.set(0,.15,.3);lidP.add(lidTop);
      for(const x of[-.3,.3]){const b3=new THREE.Mesh(new THREE.BoxGeometry(.07,.2,.64),band);b3.position.set(x,.1,.3);lidP.add(b3)}
      const lock=new THREE.Mesh(new THREE.BoxGeometry(.12,.14,.04),band);lock.position.set(0,.42,.31);body.add(lock);
      const glow=new THREE.PointLight(0xffc860,0,4,2);glow.position.set(0,.9,0);g.add(glow);
      R3.chests[k]={g,lidP,glow,body}}}
  loadChestModel();
  // decorado viejo que sustituye el escenario hecho en Unreal (se quita solo si el escenario carga bien)
  const OLD=scene.children.filter(o=>o.userData.old);
  // rejilla de casillas: líneas finas que brillan suavemente, con el color de cada zona
  {const md=new Uint8Array(12*ROWS*4);for(let r=0;r<ROWS;r++)for(let c=0;c<12;c++){const t=terr(r,c),i=(r*12+c)*4;
      md[i]=t==='barr'||t==='mount'||t==='lake'?255:0;md[i+1]=t==='cR'?255:t==='cB'?128:0;md[i+2]=r<=2?255:r>=ROWS-3?128:0;md[i+3]=255}
    const mt=new THREE.DataTexture(md,12,ROWS,THREE.RGBAFormat);mt.magFilter=mt.minFilter=THREE.NearestFilter;mt.flipY=false;mt.needsUpdate=true;
    const gm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-16,blending:THREE.AdditiveBlending,uniforms:{time:{value:0},mask:{value:mt}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float time;uniform sampler2D mask;varying vec2 vUv;
      void main(){vec2 cell=vec2(vUv.x*12.,(1.-vUv.y)*${ROWS}.);vec2 id=floor(cell),f=fract(cell);
        vec4 m=texture2D(mask,(id+.5)/vec2(12.,${ROWS}.));if(m.r>.5)discard;
        vec2 e=min(f,1.-f)*vec2(1.,1.35);float d=min(e.x,e.y);
        float line=smoothstep(.022,.0,d-.012);float glow=smoothstep(.12,.0,d)*.35;
        vec2 cc=abs(f-.5);float corner=smoothstep(.06,.0,max(abs(cc.x-.45),abs(cc.y-.45)))*step(.4,cc.x)*step(.4,cc.y);
        vec3 col=vec3(.86,.72,.42);
        if(m.b>.9)col=vec3(1.,.32,.22);else if(m.b>.4)col=vec3(.45,.68,1.);
        if(m.g>.9)col=vec3(1.,.4,.25);else if(m.g>.4)col=vec3(.55,.75,1.);
        float wave=.65+.35*sin(time*.8-(id.x+id.y)*.45);
        float a=(line*.55+glow*.25+corner*.5)*wave;
        gl_FragColor=vec4(col*a,a);}`});
    const gp=new THREE.Mesh(new THREE.PlaneGeometry(12,ROWS*CZ),gm);gp.rotation.x=-Math.PI/2;gp.position.y=.016;gp.renderOrder=1;scene.add(gp);GRIDMAT=gm}
  mapaInit(scene,OLD,TABLERO);   // carga solo el nivel que toca (js/mapas.js)
  // clics: arrastrar gira la cámara, tocar selecciona casilla
  let down=null;const el=renderer.domElement,ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  // cámara libre estilo editor: mantener clic derecho, mover ratón para mirar, WASD/QE para volar, Shift = rápido
  const fly={on:false,keys:{},yaw:0,pitch:0};R3.fly=fly;
  el.addEventListener('contextmenu',e=>e.preventDefault());
  const endFly=()=>{if(!fly.on)return;fly.on=false;fly.keys={};
    try{if(document.pointerLockElement===el)document.exitPointerLock()}catch(e){}
    const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);
    // el punto de giro queda justo en la línea de mirada: la cámara no se mueve ni gira al soltar
    let d=8;if(fwd.y<-.05)d=Math.min(20,-cam.position.y/fwd.y);d=Math.max(1,d);
    ctr.target.copy(cam.position).addScaledVector(fwd,d);ctr.enabled=true;ctr.update()};
  /* 8-dic-2026: en pantallas táctiles, tras tocar el tablero el navegador manda un «clic» en ese mismo punto; si ahí acaba de salir el menú de ataque, elegía sola una opción. Se ignora ese clic. */
  addEventListener('click',e=>{if(Date.now()-(window.BOARD_UP||0)<500&&e.target&&e.target.closest&&e.target.closest('.modal')){e.stopPropagation();e.preventDefault()}},true);
  el.addEventListener('pointerdown',e=>{
    if(e.button===2&&!camFix){fly.on=true;ctr.enabled=false;const eu=new THREE.Euler().setFromQuaternion(cam.quaternion,'YXZ');fly.yaw=eu.y;fly.pitch=eu.x;
      try{el.setPointerCapture(e.pointerId)}catch(_){}try{const p=el.requestPointerLock&&el.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(_){}
      e.preventDefault();return}
    if(e.button===0)down={x:e.clientX,y:e.clientY}});
  /* 9-dic-2026 (lo pidió David): LUPA en el móvil. Mantener el dedo quieto ~0,35 s sobre el tablero enseña encima del dedo un círculo con esa zona ampliada (sin mover la cámara); se mueve con el dedo y al soltar desaparece sin seleccionar nada. */
  if(MOVIL){const lp=LUPA;let tm=0,x0=0,y0=0,ctrOn=true;
    const show=(x,y)=>{if(!lp.el){lp.el=document.createElement('canvas');lp.el.id='lupa';document.body.appendChild(lp.el)}
      const L=lp.L=Math.max(200,Math.min(380,innerWidth-12)),d=Math.min(2,devicePixelRatio||1);if(lp.el.width!==Math.round(L*d)){lp.el.width=lp.el.height=Math.round(L*d);lp.el.style.width=lp.el.style.height=L+'px'}
      const sn=lupaSnap(x,y);lp.x=sn.x;lp.y=sn.y;lp.z=sn.z;let lx=x-L/2,ly=y-L-34;if(ly<4)ly=Math.min(innerHeight-L-4,y+34);lx=Math.max(4,Math.min(innerWidth-L-4,lx));
      lp.el.style.left=lx+'px';lp.el.style.top=ly+'px';lp.el.style.display='block'};
    const stop=()=>{clearTimeout(tm);tm=0;lp.bx=null;if(lp.on){lp.on=false;if(lp.el)lp.el.style.display='none';ctr.enabled=ctrOn;down=null}};
    el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;clearTimeout(tm);x0=e.clientX;y0=e.clientY;
      tm=setTimeout(()=>{tm=0;lp.on=true;ctrOn=ctr.enabled;ctr.enabled=false;show(x0,y0);try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}},350)});
    el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')return;if(lp.on){show(e.clientX,e.clientY);e.preventDefault();return}
      if(tm&&Math.hypot(e.clientX-x0,e.clientY-y0)>10){clearTimeout(tm);tm=0}});
    el.addEventListener('pointerup',e=>{if(lp.on){stop();e.stopImmediatePropagation()}else stop()});
    el.addEventListener('pointercancel',stop);el.addEventListener('contextmenu',e=>e.preventDefault());}
  // ficha al pasar el ratón por encima de una carta
  const tip=document.createElement('div');tip.className='ctip glass';tip.hidden=true;document.getElementById('slot3d').appendChild(tip);
  const cellAt=(cx,cy)=>{const rc=el.getBoundingClientRect();ray.setFromCamera({x:(cx-rc.left)/rc.width*2-1,y:-(cy-rc.top)/rc.height*2+1},cam);
    const h=ray.intersectObjects(dyn.children,true).find(h=>{let o=h.object;while(o&&!o.userData.cell)o=o.parent;return o});
    if(!h)return null;let o=h.object;while(!o.userData.cell)o=o.parent;return o.userData.cell};
  /* v814: carta del cementerio bajo el ratón (userData.grave) */
  const graveAt=(cx,cy)=>{const rc=el.getBoundingClientRect();ray.setFromCamera({x:(cx-rc.left)/rc.width*2-1,y:-(cy-rc.top)/rc.height*2+1},cam);
    const h=ray.intersectObjects(dyn.children,true)[0];if(!h)return null;let o=h.object;while(o&&!o.userData.grave&&!o.userData.cell)o=o.parent;return o&&o.userData.grave||null};
  el.addEventListener('pointermove',e=>{if(fly.on||e.buttons){showInsp(null);return}
    {const g=graveAt(e.clientX,e.clientY);if(g){manaPreview(0);showInsp('grave',g);return}}
    const c=cellAt(e.clientX,e.clientY),html=c&&tipHTML(c[0],c[1]);
    {const k=c?c[0]+','+c[1]:null,tg=k&&curTgt[k];manaPreview(tg==='tele'||tg==='call'?2:tg?1:0)}
    if(!html){showInsp(null);return}
    showInsp(c[0],c[1])});
  el.addEventListener('pointerleave',()=>{tip.hidden=true;showInsp(null)});
  el.addEventListener('pointermove',e=>{if(!fly.on)return;
    fly.yaw-=e.movementX*.0028;fly.pitch=Math.max(-1.5,Math.min(1.5,fly.pitch-e.movementY*.0028))});
  el.addEventListener('pointerup',e=>{if(e.button===2)endFly()});
  addEventListener('mouseup',e=>{if(e.button===2)endFly()});
  addEventListener('blur',endFly);
  addEventListener('keydown',e=>{if(fly.on){fly.keys[e.code]=true;e.preventDefault()}});
  addEventListener('keyup',e=>{fly.keys[e.code]=false});
  el.addEventListener('wheel',e=>{if(fly.on){fly.speed=Math.max(1,Math.min(40,(fly.speed||7)*(e.deltaY<0?1.15:.87)));e.preventDefault()}},{passive:false});
  el.addEventListener('pointerup',e=>{
    if(e.button!==0)return;
    if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)return;down=null;window.BOARD_UP=Date.now();
    {const g=graveAt(e.clientX,e.clientY);if(g){try{sfx.select()}catch(_){}showInsp('grave',g);return}}
    const rc=el.getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-rc.left)/rc.width*2-1,y:-(e.clientY-rc.top)/rc.height*2+1},cam);
    // primero piezas (son altas), luego el suelo
    const cellOf=o=>{while(o&&!o.userData.cell)o=o.parent;return o&&o.userData.cell};
    const hit=ray.intersectObjects(dyn.children,true).find(h=>cellOf(h.object));
    if(hit){let cell=cellOf(hit.object);if((BOSSM||JEFM)&&S&&S.board){const q=S.board.find(z=>z.r===cell[0]&&z.x===cell[1]);if(q&&q.t==='Bo'){/* de sus 4 casillas, la que puedes golpear normal y está más cerca de tu carta */const me=typeof sel!=='undefined'&&S.board.find(z=>z.id===sel),dd=z=>me?Math.abs(z.r-me.r)+Math.abs(z.x-me.x):0,t=S.board.filter(z=>z.t==='Bo'&&curTgt[z.r+','+z.x]).sort((a,b)=>(curTgt[a.r+','+a.x]==='atk'?0:1)-(curTgt[b.r+','+b.x]==='atk'?0:1)||dd(a)-dd(b))[0];if(t)cell=[t.r,t.x]}}return cellClick(cell[0],cell[1])}
    const p=new THREE.Vector3();if(!ray.ray.intersectPlane(plane,p))return;
    const c=Math.round(p.x+5.5),r=Math.round(p.z/CZ+LR/2);if(r>=0&&r<ROWS&&c>=0&&c<COLS)cellClick(r,c);
  });
  document.getElementById('slot3d').appendChild(el);
  new ResizeObserver(()=>resize3D()).observe(document.getElementById('slot3d'));
  addEventListener('resize',resize3D);addEventListener('resize',()=>{if(camFix&&R3&&typeof S!=='undefined'&&S){R3.side=null;render()}});
  let lastT=0;
  const tick=t=>{requestAnimationFrame(tick);if(GFX.fps){const iv=1000/GFX.fps;if(t<(R3.nx||0)-1)return;R3.nx=R3.nx&&t-R3.nx<iv?R3.nx+iv:t+iv}fpsTick(t);const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;
    if(fly.on){
      cam.rotation.set(fly.pitch,fly.yaw,0,'YXZ');
      const k=fly.keys,sp=(fly.speed||7)*(k.ShiftLeft||k.ShiftRight?3:1)*dt;
      const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),rt=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion);
      if(k.KeyW)cam.position.addScaledVector(f,sp);if(k.KeyS)cam.position.addScaledVector(f,-sp);
      if(k.KeyD)cam.position.addScaledVector(rt,sp);if(k.KeyA)cam.position.addScaledVector(rt,-sp);
      if(k.KeyE)cam.position.y+=sp;if(k.KeyQ)cam.position.y-=sp;
      cam.position.y=Math.max(.6,cam.position.y);
      // no alejarse demasiado del tablero
      const MAXD=camFix?80:(MAPAS[MAP_ACT]&&MAPAS[MAP_ACT].sala?200:25);if(cam.position.length()>MAXD)cam.position.setLength(MAXD);
    }else if(R3.follow){const F=R3.follow,e=t-(F.t0||(F.t0=t)),IN=420,HOLD=600,OUT=420;
      const sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
      const k=e<IN?sm(e/IN):e<IN+HOLD?1:1-sm((e-IN-HOLD)/OUT);
      cam.position.lerpVectors(F.p0,F.p1,k);ctr.target.lerpVectors(F.t0v,F.t1,k);cam.lookAt(ctr.target);
      if(e>=IN+HOLD+OUT){cam.position.copy(F.p0);ctr.target.copy(F.t0v);R3.follow=null;ctr.enabled=true;ctr.update()}
    }else{if(camFix&&ctr.maxDistance<80)ctr.maxDistance=80;/* cámara fija: que nada (p. ej. el mapa del Ascenso, 25) la acerque a la fuerza */ctr.update()}
    mapaCamara();
    if(GSTRIPS.length&&MOVIL){const vt=innerHeight>innerWidth;for(const o of GSTRIPS)o.visible=!vt}   /* móvil en vertical: sin las tiras del cementerio de los lados */
    R3.flick.forEach((l,i)=>l.intensity=l.userData.base*(.82+.12*Math.sin(t/110+i*5)+.08*Math.sin(t/37+i)));
    R3.motes.rotation.y=t/40000;R3.motes.position.y=Math.sin(t/3000)*.2;R3.mist.rotation.y=-t/90000;if(R3.portal)R3.portal.rotation.z=t/1400;
    if(AURA){for(const k in AURA)AURA[k].uniforms.time.value=t/1000;if(AURA.boss){const C=[[1,.1,.04],[1,.95,.1],[.78,.45,1]],x=(t/2600)%3,i=x|0,f=x-i,e=f*f*(3-2*f),a=C[i],b=C[(i+1)%3];AURA.boss.uniforms.col.value.set(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e);if(typeof ADVBORD!=='undefined'&&ADVBORD&&ADVBORD.boss)ADVBORD.boss.color.setRGB(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e)}}CARD_T.value=t/1000;alignMana();if(GRIDMAT)GRIDMAT.uniforms.time.value=t/1000;if(EYEMAT)EYEMAT.opacity=.82+.18*Math.sin(t/420);
    R3.anim=R3.anim.filter(a=>{const k=Math.min(1,(t-(a.t0||(a.t0=t)))/220);a.o.position.lerpVectors(a.a,a.b,k);a.o.position.y+=Math.sin(k*Math.PI)*.5;return k<1});
    if(FX.length)for(let i=FX.length-1;i>=0;i--)if(!FX[i](t))FX.splice(i,1);
    if(R3.cine)R3.cine(t);
    if(R3.selObj)R3.selObj.position.y=.15+Math.sin(t/250)*.05;
    cardFace();if(!FPSNO&&!(typeof showCards!=='undefined'&&showCards&&document.getElementById('gal'))/* con el compendio abierto (tapa toda la pantalla) el tablero no se dibuja */&&(!VSC.length||!MOVIL&&(R3.vsSkip=(R3.vsSkip||0)+1)%4===0)){if(LUPA.on)lupaRender(renderer,scene,cam);renderer.render(scene,cam)}};   // durante un combate el tablero de detrás casi no se ve: se redibuja 1 de cada 4
  requestAnimationFrame(tick);
}
// el dado de maná queda a la misma altura que la barra de Terminar turno
/* LUPA del móvil: zona del dedo dibujada otra vez con la cámara ampliada (lupaRender) */
const LUPA={on:false,el:null,x:0,y:0,L:250,Z:6.5,z:0,bx:null};
/* 9-dic-2026 (lo pidió David): la lupa se centra en la carta que hay bajo el dedo y la amplía hasta que su alto ≈ el del círculo
   (se ve casi entera, menos las esquinas). Fuera de las cartas sigue al dedo con el último aumento. Las cajas de las cartas en pantalla
   se calculan al abrir la lupa (LUPA.bx=null lo pide otra vez). */
function lupaBoxes(){const out=[];try{const cam=R3.cam,cv=R3.renderer.domElement,rc=cv.getBoundingClientRect(),b=new THREE.Box3(),v=new THREE.Vector3();
  for(const o of R3.dyn.children){const f=o.userData&&o.userData.flip;if(!f||!o.visible)continue;f.updateWorldMatrix(true,true);b.setFromObject(f);if(b.isEmpty())continue;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<8;i++){v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);
      const sx=rc.left+(v.x+1)/2*rc.width,sy=rc.top+(1-v.y)/2*rc.height;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}
    out.push({x0,y0,x1,y1})}}catch(e){}return out}
function lupaSnap(x,y){const lp=LUPA;if(!lp.bx)lp.bx=lupaBoxes();let best=null;
  for(const q of lp.bx)if(x>=q.x0&&x<=q.x1&&y>=q.y0&&y<=q.y1){const d=Math.hypot(x-(q.x0+q.x1)/2,y-(q.y0+q.y1)/2);if(!best||d<best.d)best={d,q}}
  if(!best)return{x,y,z:lp.z||lp.Z};const q=best.q,h=Math.max(q.y1-q.y0,(q.x1-q.x0)*1.3);
  return{x:(q.x0+q.x1)/2,y:(q.y0+q.y1)/2,z:Math.max(3,Math.min(14,lp.L*.8/h))}}   /* 9-dic-2026 (lo pidió David): una carta casi llena la lupa; L se ajusta al ancho de la pantalla en show() (máx. 380) */
/* 9-dic-2026 (lo pidió David: se veía borrosa): la lupa ya no amplía la imagen del tablero, sino que dibuja la escena otra vez con la cámara ampliada (setViewOffset) en un trozo del lienzo, lo copia y después se dibuja el tablero normal encima: nítida. */
function lupaRender(R,sc,cam){const lp=LUPA;if(!lp.el)return;const cv=R.domElement,pr=R.getPixelRatio(),sz=R.getSize(new THREE.Vector2());
  try{const rc=cv.getBoundingClientRect(),k=cv.width/rc.width,W=lp.el.width,Z=lp.z||lp.Z,cw=cv.width,ch=cv.height,S=Math.min(W,cw,ch);
    cam.setViewOffset(cw*Z,ch*Z,(lp.x-rc.left)*k*Z-S/2,(lp.y-rc.top)*k*Z-S/2,S,S);
    R.setScissorTest(true);R.setViewport(0,(ch-S)/pr,S/pr,S/pr);R.setScissor(0,(ch-S)/pr,S/pr,S/pr);R.render(sc,cam);
    const g=lp.el.getContext('2d');g.clearRect(0,0,W,W);g.save();g.beginPath();g.arc(W/2,W/2,W/2,0,Math.PI*2);g.clip();g.fillStyle='#000';g.fillRect(0,0,W,W);g.drawImage(cv,0,0,S,S,0,0,W,W);g.restore()}
  catch(e){}finally{cam.clearViewOffset();R.setScissorTest(false);R.setViewport(0,0,sz.x,sz.y)}}
function alignMana(){const m=document.getElementById('mana'),b=document.querySelector('.bottom');if(!m||!b)return;if(m.parentNode!==b)b.appendChild(m)}
function resize3D(){
  if(!R3)return;const slot=R3.renderer.domElement.parentElement;if(!slot)return;
  const w=slot.clientWidth,h=slot.clientHeight;if(!w||!h)return;
  R3.renderer.setSize(w,h);R3.cam.aspect=w/h;R3.cam.updateProjectionMatrix();
}
const CMAT={};
// aura de fuego alrededor de cada carta del tablero
let AURA=null,AURAGEO=null,EDGE=null;
function auraMat(col){
  if(!AURA){AURA={};const AW=CW*1.16,AH=CH*1.11;AURAGEO=new THREE.PlaneGeometry(AW,AH);
    for(const[k,c]of[['red',[1,.22,.08]],['blue',[.22,.5,1]],['gold',[1,.78,.2]],['advMe',[.2,1,.35]],['advFoe',[1,.03,.02]],['pac',[.8,.06,.3]],['drg',[.55,.2,1]],['alb',[1,.85,.35]],['tox',[.35,1,.2]],['fur',[1,.45,.1]],['crm',[.9,.05,.25]],['bos',[.3,.9,.3]],['ena',[1,.6,.15]],['tg',[.2,1,.35]],['tr',[1,.03,.02]],['tb',[.15,.45,1]],['tm',[.65,.25,1]],['to',[1,.7,.1]]])AURA[k]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{time:{value:0},col:{value:new THREE.Vector3(...c)},nT:{value:vsNoise().tx},size:{value:new THREE.Vector2(AW,AH)},hf:{value:new THREE.Vector2(CW/2,CH/2)},rnd:{value:0}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float time;uniform vec3 col;uniform sampler2D nT;uniform vec2 size,hf;uniform float rnd;varying vec2 vUv;
      void main(){vec2 p=(vUv-.5)*size;
       if(rnd>.5){float rr=length(p),aa=atan(p.y,p.x)/6.2832*4.,nn=texture2D(nT,vec2(aa+time*.05,rr*1.5-time*.4)).r,dd=abs(rr-.4);
        float ff=max(smoothstep(.024,.008,dd),pow(smoothstep(.05+.05*nn,0.,dd),2.)*.6);ff*=.85+.15*sin(time*4.+nn*10.);
        gl_FragColor=vec4(mix(col,vec3(1.,.9,.7),smoothstep(.8,1.,ff)*.3)*ff*1.6,ff);return;}
       float r=.05;vec2 q=abs(p)-hf+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;
       float a=atan(p.y,p.x)/6.2832*4.;
       float n=texture2D(nT,vec2(a+time*.04,d*1.2-time*.35)).r,n2=texture2D(nT,vec2(a*2.-time*.07,d*2.6-time*.7)).r;
       float reach=.03+.1*pow(n*n2*2.,1.5);
       float f=pow(smoothstep(reach,0.,d),1.2)*smoothstep(-.02,.0,d);
       f*=.8+.2*sin(time*5.+n*12.);
       vec3 c=mix(col,vec3(1.,.85,.6),smoothstep(.7,1.,f)*.35);
       gl_FragColor=vec4(c*f*1.5,f);}`})}
  if(!AURA[col]&&col[0]==='h'&&col[1]==='#'){const m=AURA.red.clone(),c=new THREE.Color(col.slice(1));m.uniforms.col.value=new THREE.Vector3(c.r,c.g,c.b);AURA[col]=m}
  if(col==='boss'&&!AURA.boss)AURA.boss=AURA.red.clone();   // boss: su brillo cambia rojo → amarillo → lila en bucle
  return AURA[col]||AURA.red;
}
const cardMat=tx=>{if(CMAT[tx.uuid])return CMAT[tx.uuid];const cv=tx.image;
  if(!cv._emTx)return CMAT[tx.uuid]=new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.45,roughness:.5});
  // cara: brilla solo el dibujo; el marco recibe la luz con relieve
  cv._em.parentTx=cv._emTx;
  const m=new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:cv._emTx,emissiveIntensity:cv._col==='dragon'?1.05:cv._col==='blue'?(cv._t==='B'?.15:.45):1.2,roughness:.3,metalness:.3,normalScale:new THREE.Vector2(2.4,2.4)});
  // Luz: sus dibujos son muy claros y el reflejo especular los quemaba al verlos de lado -> superficie mate
  if(cv._col==='blue'){m.roughness=.85;m.metalness=0;m.envMapIntensity=0;m.color.setScalar(.9)}
  if(cv._col==='dragon'){m.userData.rb=1;m.roughness=.35;m.metalness=.15}holo(m);
  m.userData.col=cv._col;const n=frameNormal(cv._col);if(n)m.normalMap=n;FACEMATS.push(m);return CMAT[tx.uuid]=m}
// up: anverso hacia arriba (si no, se ve el dorso). both: el anverso está debajo, listo para darle la vuelta
let ADVBORD=null;
function makePiece(t,col,up,facing,both,hp,vk){vk=vk||col;const gk=glowKey(col),gh=glowHex(gk);
  const g=new THREE.Group(),f=new THREE.Group();f.position.y=.025;g.add(f);g.userData.flip=f;
  f.add(new THREE.Mesh(CARD.edge,EDGE||(EDGE=std(0x120e16,{roughness:.5,metalness:.4}))));
  // Modo Aventura: brillo y marco VERDE para tus cartas y ROJO INTENSO para el rival (fuera de la aventura no cambia nada)
  const ak=t==='Bo'?'boss':ADV&&(col==='red'||col==='blue')?(col===HUC()?'advMe':'advFoe'):gh?'h'+gh:vk;
  const au=new THREE.Mesh(AURAGEO||(auraMat(ak),AURAGEO),auraMat(ak));au.rotation.x=-Math.PI/2;au.position.y=.012;au.renderOrder=1;g.add(au);g.userData.aura=au;if(gk==='none')au.visible=false;
  const top=new THREE.Mesh(CARD.face,cardMat(up?faceTex(t,ADV?col:vk,hp,ADV?undefined:advFr(col)):backTex(ADV?col:vk)));top.rotation.x=-Math.PI/2;top.position.y=CT/2+.002;f.add(top);
  const bot=new THREE.Mesh(CARD.face,cardMat(both?faceTex(t,ADV?col:vk,undefined,ADV?undefined:advFr(col)):backTex(ADV?col:vk)));bot.rotation.x=Math.PI/2;bot.position.y=-CT/2-.002;f.add(bot);
  if((ADV||gh)&&(col==='red'||col==='blue')||t==='Bo'){if(!ADVBORD){const sh=new THREE.Shape(),hw=CW/2,hh=CH/2,i=.045;sh.moveTo(-hw,-hh);sh.lineTo(hw,-hh);sh.lineTo(hw,hh);sh.lineTo(-hw,hh);sh.lineTo(-hw,-hh);
      const ho=new THREE.Path();ho.moveTo(-hw+i,-hh+i);ho.lineTo(-hw+i,hh-i);ho.lineTo(hw-i,hh-i);ho.lineTo(hw-i,-hh+i);ho.lineTo(-hw+i,-hh+i);sh.holes.push(ho);
      ADVBORD={geo:new THREE.ShapeGeometry(sh),me:new THREE.MeshBasicMaterial({color:0x2dff5a}),foe:new THREE.MeshBasicMaterial({color:0xff1a10})}}
    if(t==='Bo'&&!ADVBORD.bgeo){const sh=new THREE.Shape(),hw=CW/2,hh=CH/2,i=.045/1.9;sh.moveTo(-hw,-hh);sh.lineTo(hw,-hh);sh.lineTo(hw,hh);sh.lineTo(-hw,hh);sh.lineTo(-hw,-hh);   // el boss se ve 1,9 veces más grande: borde igual de fino
      const ho=new THREE.Path();ho.moveTo(-hw+i,-hh+i);ho.lineTo(-hw+i,hh-i);ho.lineTo(hw-i,hh-i);ho.lineTo(hw-i,-hh+i);ho.lineTo(-hw+i,-hh+i);sh.holes.push(ho);ADVBORD.bgeo=new THREE.ShapeGeometry(sh)}
    const bm=new THREE.Mesh(t==='Bo'?ADVBORD.bgeo:ADVBORD.geo,t==='Bo'?(ADVBORD.boss||(ADVBORD.boss=new THREE.MeshBasicMaterial({color:0xff2000}))):ADV?(col===HUC()?ADVBORD.me:ADVBORD.foe):(ADVBORD['h'+gh]||(ADVBORD['h'+gh]=new THREE.MeshBasicMaterial({color:new THREE.Color(gh)}))));bm.rotation.x=-Math.PI/2;bm.position.y=CT/2+.004;f.add(bm)}
  g.rotation.y=facing==='-z'?Math.PI:0;
  return shadowAll(g);
}
/* v797 (lo pidió David): cartas DE PIE en el tablero, como en «¿Quién es quién?»: la carta se levanta (un poco inclinada hacia atrás)
   y siempre mira a la cámara. Botón 🃏 de la barra de arriba para volver a tumbadas (lgc:depie = '0'). El cementerio sigue con las cartas tumbadas.
   Copia de antes en backup/v796_antes_de_pie/. */
let DEPIE=MOVIL?false:(()=>{try{return localStorage.getItem('lgc:depie')!=='0'}catch(e){return true}})();   /* 8-dic-2026 (lo pidió David): en el móvil siempre tumbadas y sin figuras */const DEPIE_A=1.08;
function cardStand(g){if(!DEPIE||!g||!g.userData||!g.userData.flip)return g;const f=g.userData.flip;f.rotation.x=DEPIE_A;f.position.y=CH/2*Math.sin(DEPIE_A)+.03;
  g.userData.stand=1;   /* v799: el giro hacia la cámara se hace en el bucle de dibujo (cardFace), ANTES de dibujar: antes, al recrear las cartas (cada clic) salían 1 fotograma sin girar y parpadeaban */
  return g}
/* v847 (lo pidió David): con las cartas de pie, el brillo de debajo es un aro redondo (mismos colores); tumbadas, el recuadro de siempre */
function auraRnd(){if(!AURA)return;const v=DEPIE?1:0;for(const k in AURA)AURA[k].uniforms.rnd.value=v}
function cardFace(){auraRnd();if(!DEPIE||!R3||!R3.dyn||!R3.cam)return;const c=R3.cam.position;for(const g of R3.dyn.children)if(g.userData.stand){const p=g.position;g.rotation.y=Math.atan2(c.x-p.x,c.z-p.z);
    /* v819 (lo pidió David): lo que está tumbado en el suelo bajo la carta (recuadro de brillo) no gira con ella: se queda recto en su casilla */
    for(const o of g.children)if(o!==g.userData.flip&&o.isMesh&&Math.abs(o.rotation.x+Math.PI/2)<1e-3)o.rotation.z=-g.rotation.y}}
/* v822 (lo pidió David): PRUEBA de figura de cubitos (pixel art en 3D) en el tablero en lugar de la carta; de momento solo el Caballero Blanco (G de Luz).
   Solo con las cartas de pie y boca arriba; la escena de combate, la colocación y el cementerio siguen con la carta. Encima, ⚔ y ❤ (la carta ya no se ve).
   Datos en art/vox_<facción>.json, hechos con tools/voxel/ (recorte.py recorta, voxel.py pasa a cubitos, paquetes.py junta las de cada facción): 2 letras por celda = color de la paleta y grosor.
   Cada figura se baja la primera vez que sale su carta en el tablero (hasta que llega, sale la carta). window.VOX_OFF=1 lo apaga.
   v827: vale para cualquier carta con figura: VOXK = claves con archivo (= nombre del dibujo: G_blue, crm_Kt…); voxKey da la clave de una pieza. Figura nueva: su clave en VOXK. */
const VOXD={},VOXC={},VOXK=new Set(['A_blue','A_red','BE_blue','B_blue','B_red','Br_blue','Br_red','Ca_blue','Ca_red','Co_blue','Co_red','D_blue','D_red','Es_blue','Es_red','F_blue','F_red','G_blue','G_red','Gr_blue','Gr_red','H_blue','H_red','M_blue','M_red','Ma_blue','Ma_red','Mi_blue','Mi_red','RP_red','R_blue','R_red','Sa_blue','Sa_red','Sf_blue','Sf_red','So_blue','So_red','Te_blue','Te_red','alb_Aq','alb_B','alb_Bm','alb_Bp','alb_Cb','alb_Cs','alb_D','alb_El','alb_F','alb_Gm','alb_Gt','alb_Iq','alb_Mg','alb_Ms','alb_Sl','alb_Vr','bos_An','bos_Ay','bos_B','bos_Ce','bos_D','bos_Dl','bos_Du','bos_F','bos_Fb','bos_Gb','bos_Gh','bos_Gl','bos_Hv','bos_Pi','bos_Pw','bos_Rb','bos_Rc','bos_Tl','bos_Ze','cas_Ad','cas_Cp','cas_Gc','cas_Ic','crm_B','crm_D','crm_Da','crm_F','crm_Hs','crm_Ji','crm_Ka','crm_Ks','crm_Kt','crm_Ku','crm_Kz','crm_Ni','crm_Re','crm_Ro','crm_Sh','crm_Tk','crm_Ym','drg_B','drg_Ci','drg_D','drg_Db','drg_Dc','drg_Dd','drg_De','drg_Dh','drg_Dn','drg_Ds','drg_Dv','drg_Dz','drg_Ed','drg_F','drg_Ja','drg_Jl','drg_Kd','drg_Rv','drg_Sx','drg_Wy','ena_Ae','ena_B','ena_Bb','ena_D','ena_Df','ena_Dq','ena_Ep','ena_F','ena_Fj','ena_Fs','ena_Gn','ena_Ig','ena_Ld','ena_Md','ena_Mq','ena_Mz','ena_Py','ena_Tp','ena_Tq','fur_As','fur_B','fur_Bk','fur_Bz','fur_Dk','fur_F','fur_Fn','fur_Gz','fur_Kh','fur_Kr','fur_Sk','fur_Th','fur_Vk','fur_Vu','fur_Yz','fur_Zk','pac_Ax','pac_B','pac_Bm','pac_D','pac_Dr','pac_F','pac_La','pac_Lc','pac_Lh','pac_Lp','pac_Nb','pac_Nf','pac_Nx','pac_Rq','pac_Sc','pac_Va','pac_Vf','tox_Ar','tox_B','tox_Bs','tox_D','tox_Dt','tox_F','tox_Lm','tox_Mc','tox_Me','tox_Ns','tox_Op','tox_Pv','tox_Qt','tox_Rx','tox_Sz','tox_Wp']),voxKey=(t,vk)=>vk==='blue'||vk==='red'?t+'_'+vk:vk==='fur'&&t==='D'?'fur_Vu':vk+'_'+t,   /* el Rastreador de Furia usa el dibujo de Vuldor */
  VOXA='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
/* v832: las figuras van en un archivo por facción ({clave: figura}; el juego publicado admite como mucho 512 archivos y está lleno): 'lo' = Luz y Oscuridad, si no el prefijo (crm, alb…).
   Cada paquete reutiliza el nombre de un archivo viejo de figura suelta (VOXF), porque no se pueden añadir archivos nuevos. Facción nueva: usar otro nombre de crm_* libre (Ku, Kz, Ni, Re, Ro, Sh, Tk, Ym) y ponerlo también en tools/voxel/paquetes.py */
const VOXF={luz:'G_blue',osc:'crm_Ku',crm:'crm_B',alb:'crm_D',bos:'crm_Da',cas:'crm_F',drg:'crm_Hs',ena:'crm_Ji',fur:'crm_Ka',pac:'crm_Ks',tox:'crm_Kt'};
const VOXP={},voxPack=k=>/_blue$/.test(k)?'luz':/_red$/.test(k)?'osc':k.split('_')[0];   /* v846: Luz y Oscuridad en paquetes separados (antes 'lo' juntos) */
function voxLoad(k){const pk=voxPack(k);if(VOXP[pk])return;VOXP[pk]=1;fetch('art/vox_'+(VOXF[pk]||pk)+'.json',{cache:'no-cache'}/* pregunta siempre si hay figura nueva (GitHub deja guardarla 10 min) */).then(r=>r.json()).then(P=>{for(const x in P)VOXD[x]=P[x];try{if(typeof S!=='undefined'&&S&&S.phase==='play'&&!animating)render()}catch(e){}}).catch(()=>{})}
function voxGet(k){if(VOXC[k])return VOXC[k];const V=VOXD[k];if(!V){voxLoad(k);return null}
  const s=1.3/V.h,pal=V.pal.split(',').map(h=>new THREE.Color('#'+h).convertSRGBToLinear()),idx=[],dep=[];
  for(let i=0;i<V.w*V.h;i++){const a=V.c[i*2];idx.push(a==='.'?-1:VOXA.indexOf(a));dep.push(+V.c[i*2+1]||0)}
  const b=new THREE.BoxGeometry(1,1,1).toNonIndexed(),bp=b.attributes.position.array,bn=b.attributes.normal.array,P=[],N=[],C=[];
  const at=(r,c)=>r<0||c<0||r>=V.h||c>=V.w?0:dep[r*V.w+c];
  for(let r=0;r<V.h;r++)for(let x=0;x<V.w;x++){const i=r*V.w+x;if(idx[i]<0)continue;const d=dep[i]*1.15,cl=pal[idx[i]].clone();if(cl.b>cl.r*1.6&&cl.b>.12)cl.multiplyScalar(1.25);
    const cx=(x-V.w/2+.5)*s,cy=(V.h-r-.5)*s;
    for(let j=0;j<bp.length;j+=18){const nx=bn[j],ny=bn[j+1];if(bn[j+2]<0||(nx||ny)&&at(r-ny,x+nx)>=dep[i])continue;   /* cara tapada por un vecino igual de gordo o más, o de atrás (la figura siempre mira a la cámara): no se dibuja */
      for(let v=0;v<18;v+=3){P.push(cx+bp[j+v]*s,cy+bp[j+v+1]*s,bp[j+v+2]*s*d);N.push(bn[j+v]*127,bn[j+v+1]*127,bn[j+v+2]*127);C.push(Math.min(255,cl.r*255),Math.min(255,cl.g*255),Math.min(255,cl.b*255))}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N),3,true));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(C),3,true));   /* v832: normales y colores en 1 byte (la mitad de memoria) */g.computeBoundingSphere();
  /* v830 (lo pidió David: salían blanquecinas): como las cartas, la figura brilla con su propio color (emisivo = color de cada cubito × VOX_BRI), y menos metal */
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05,emissive:new THREE.Color(VOX_BRI,VOX_BRI,VOX_BRI)});
  mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;')};
  return VOXC[k]={geo:g,mat}}
const VOX_BRI=.45,VOX_INC=.5,VOX_ESC=.82,VOX_Z=.3,
  VOXS={alb_F:.6,tox_Sz:.8,tox_Rx:.8,fur_B:.6,fur_F:.6,crm_F:.6,crm_B:.6,crm_D:.8,bos_An:.8,bos_Hv:.8,bos_Rb:1.2,bos_D:.75,B_blue:.6,F_blue:.6,B_red:.6,F_red:.6,pac_B:.6,pac_F:.6,drg_B:.6,drg_F:.6,Mi_blue:.7,Mi_red:.7,drg_Db:.8,drg_Sx:.8};   /* v846: runas y orbes de Luz, Oscuridad, Pacto y Dragones .6, Mímicos .7, Dragoncillo y Cría .8 */   /* v834 (lo pidió David): tamaño propio de algunas figuras (1 = normal) */
   /* v825 (lo pidió David): más pequeña (antes 1,12) y hacia la parte de abajo de la casilla (VOX_Z), para no tapar la de arriba */
/* v845 (lo pidió David): las figuras de cubitos respiran (se estiran un poco arriba y abajo) y se balancean despacio a los lados; cada una con su ritmo (ph).
   Mientras está roja por un golpe (voxHurt) usa el material rojo de su figura. */
function voxIdle(m){const t=performance.now()/1000+m.userData.ph,s=m.userData.s,b=Math.sin(t*2.2);m.scale.set(s*(1-.01*b),s*(1+.022*b),s);m.rotation.y=-.35+.09*Math.sin(t*.6);
  const F=VOXC[m.userData.k];if(F)m.material=m.userData.hurt>performance.now()?voxRed(F):F.mat}
function voxRed(F){if(!F.red){F.red=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05,emissive:new THREE.Color(1,.12,.08)})}return F.red}
function voxHurt(g,ms){if(!g)return;g.traverse(o=>{if(o.userData&&o.userData.vox&&o.isMesh)o.userData.hurt=performance.now()+(ms||380)})}
function voxTag(atk,hp,mx){const k='t'+atk+'/'+hp+'/'+mx;if(VOXC[k])return VOXC[k];const cv=document.createElement('canvas');cv.width=256;cv.height=72;const x=cv.getContext('2d');
  x.fillStyle='rgba(10,12,18,.82)';x.fillRect(0,0,256,72);x.strokeStyle='rgba(231,195,90,.9)';x.lineWidth=4;x.strokeRect(2,2,252,68);
  x.font='bold 40px Segoe UI,Arial,sans-serif';x.textBaseline='middle';x.fillStyle='#ffd27a';x.fillText('⚔'+atk,14,38);x.fillStyle=hp<mx?'#ff9a8a':'#a6ffb0';x.fillText('❤'+hp,126,38);
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return VOXC[k]=new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true})}
function voxFig(o,k,p){if(window.VOX_OFF||!DEPIE||!o||!o.userData.stand)return false;const F=voxGet(k);if(!F)return false;
  /* inclinada hacia atrás como las cartas de pie (la cámara mira desde arriba y, recta, se veía aplastada) y un poco de lado para que se vea el grosor */
  const m=new THREE.Mesh(F.geo,F.mat),t=new THREE.Group();m.castShadow=true;m.rotation.y=-.35;m.scale.setScalar(VOX_ESC*(VOXS[k]||1));m.userData.vox=1;m.userData.s=VOX_ESC*(VOXS[k]||1);m.userData.ph=Math.random()*9;m.userData.k=k;m.onBeforeRender=()=>voxIdle(m);t.position.set(0,.03,VOX_Z);t.rotation.x=-VOX_INC;t.add(m);o.add(t);
  o.userData.flip.visible=false;o.userData.vox=m;if(o.userData.aura)o.userData.aura.position.z=VOX_Z*.8;   /* v847: el aro, debajo de la figura */
     /* la carta sigue ahí (invisible) para hacer clic */
  if(p){const e=new THREE.Sprite(voxTag(ATKP(p.t,p),HP(p),Math.max(HP(p),T[p.t].hp)));e.scale.set(.62,.175,1);e.position.set(0,1.1,VOX_Z-.5);e.renderOrder=7;o.add(e)}
  return true}
const ANG=f=>f==='-z'?Math.PI:0;
const facingOf=col=>col==='red'?'-z':'+z';
// hueco del cementerio: rojo a un lado, azul al otro, piezas tumbadas boca arriba

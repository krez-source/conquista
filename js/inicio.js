(()=>{
/* Guion: cada capítulo es una lista de diapositivas.
   q = quién habla (de la lista P) · lado:'r' pone el retrato a la derecha · fondo:'red'|'blue'|'gold' (opcional) */
const A='ui/aventura/';
// personajes (imágenes provisionales: se cambian sustituyendo el png)
const P={
  comp:{n:'Desconocido',img:A+'companero.webp',c:'gold'},
  sup1:{n:'Aldeano',img:A+'aldeano.webp',c:'gold'},
  sup2:{n:'Aldeana',img:A+'aldeana.webp',c:'blue'},
};
/* Guion del Modo Aventura. Cada paso es una de estas cosas:
   {bg}            cambia el fondo (con fundido)        {x}  texto de narración
   {q,x}           habla un personaje (q de la lista P; con nombre:'X' pasa a llamarse así)  {keep:1} narración sin que se vaya el personaje
   {q,x,op:['A','B']} el personaje se pone a la izquierda y el jugador elige (luego {si:0,...} {si:1,...} según lo elegido)
   {sitio:'iz'|'de'} un solo personaje apartado a un lado (interrupciones breves)
   El protagonista NUNCA habla ni sale de frente: solo de espaldas en el prólogo ({hero}).
   {premio:'png'|'mazo',texto} lo que recibes, solo y en el centro (sin personaje ni caja); se pasa con clic
   {item:'png'}    muestra un objeto junto al personaje  {give:'texto'} aviso de recompensa
   {black:ms}      pantalla en negro                     {wait:ms} pausa sin texto
   {title:'..'}    título grande                         {fight:'entreno'} combate (ver ADV_FIGHTS)
   {only:'win'|'lose'} el paso solo sale si ganaste/perdiste el último combate */
const SC=[
  // ----- 2. PRÓLOGO — El equilibrio perdido -----
  {black:2600,amb:1},
  {bg:A+'prologo1.webp',wait:1800},
  {x:'Hubo un tiempo en el que todo tenía su lugar.'},
  {x:'La luz y la oscuridad coexistían.'},
  {x:'La vida y la muerte seguían su propio curso.'},
  {x:'Cada criatura, cada especie y cada fuerza formaban parte de algo mucho mayor.'},
  {x:'Un equilibrio que había perdurado desde el principio de los tiempos.'},
  {wait:1400},
  {x:'Hasta que alguien decidió destruirlo.'},
  {bg:A+'prologo2.webp',wait:1600},
  {x:'Nadie sabe exactamente cuándo comenzó.'},
  {x:'Primero fueron pequeños cambios.'},
  {x:'Criaturas que perdieron su naturaleza.'},
  {x:'Poderes que dejaron de obedecer a sus dueños.'},
  {x:'Fuerzas que durante siglos habían permanecido separadas comenzaron a mezclarse.'},
  {bg:A+'prologo3.webp',wait:1400},
  {x:'Lo que antes era equilibrio se convirtió en caos.'},
  {x:'Y el mundo comenzó a desaparecer tal y como lo conocíamos.'},
  {bg:A+'prologo4.webp',wait:1600},
  {x:'Algunos lucharon por sobrevivir.'},
  {x:'Otros aprovecharon el caos.'},
  {x:'Y muchos simplemente desaparecieron.'},
  {wait:1400},
  {x:'Pero alguien sigue siendo responsable de todo esto.'},
  {x:'Alguien rompió el equilibrio.'},
  {x:'Y mientras siga existiendo, el mundo nunca volverá a ser el mismo.'},
  // primero solo el paisaje; después aparece el protagonista, el borde se ilumina en verde de abajo arriba y habla el narrador
  {bg:A+'prologo6.webp',wait:3200},
  {hero:A+'protagonista_espalda.webp',wait:4000},
  {hero:1,x:'Y ahora, tú formas parte de este mundo.'},
  {hero:1,x:'Un mundo que necesita recuperar aquello que perdió.'},
  {hero:1,x:'Un mundo que espera respuestas.'},
  {hero:1,x:'Encuentra a quien destruyó el equilibrio.'},
  {hero:1,x:'Y acaba con su corrupción.'},
  {black:2200},
  // ----- 3. CAPÍTULO 1 — Un nuevo comienzo -----
  {title:'Capítulo 1\nUn nuevo comienzo'},
  {bg:A+'ruinas.webp',wait:1600},
  {q:P.comp,x:'¡Eh! ¿Qué haces ahí parado?'},
  {q:P.comp,x:'¿No ves lo peligroso que es este lugar?'},
  {q:P.comp,x:'Espera... ¿Quién eres?'},
  {x:'(No sabes qué responder...)',keep:1},
  {q:P.comp,x:'Bueno, da igual. Si has llegado hasta aquí, imagino que necesitas ayuda.'},
  {q:P.comp,x:'Ven conmigo. No deberías quedarte aquí.'},
  {black:1600},
  {bg:A+'refugio.webp',wait:1400},
  {q:P.comp,x:'Este lugar es uno de los pocos refugios que todavía quedan por aquí.'},
  {q:P.comp,x:'No somos muchos, pero al menos aquí podemos descansar sin estar constantemente pendientes de lo que nos rodea.'},
  {q:P.comp,x:'¿Has visto alguna vez una de estas?'},
  {q:P.comp,x:'Aunque parezcan simples cartas, son mucho más que eso.'},
  {q:P.comp,x:'En su interior se conservan esencias, almas y formas de vida. Criaturas que existieron, que existen... e incluso algunas que quizá ya deberían haber desaparecido.'},
  {q:P.comp,x:'Algunas fueron selladas hace muchísimo tiempo. Otras encontraron refugio en ellas.'},
  {q:P.comp,x:'Mediante estas cartas podemos invocar sus formas y hacer que luchen a nuestro lado.'},
  {q:P.comp,x:'Hay algo más que necesitas.'},
  {premio:A+'orbe.png',texto:'Tu Orbe'},
  {q:P.comp,x:'Este es tu orbe.'},
  {q:P.comp,x:'No lo pierdas. Es mucho más importante de lo que imaginas.'},
  {q:P.comp,x:'Representa tu esencia, tu vínculo con este mundo... tu propio corazón.'},
  {q:P.comp,x:'Mientras permanezca intacto, podrás seguir luchando.'},
  {q:P.comp,x:'Pero si se rompe... tú también desaparecerás.'},
  {q:P.comp,x:'Recuerda esto. Puedes perder muchas batallas, pero nunca debes permitir que destruyan tu orbe.'},
  {q:P.comp,x:'Toma. No es gran cosa, pero debería servirte.'},
  {q:P.comp,x:'He conseguido conservar algunas cartas durante todo este tiempo.'},
  {q:P.comp,x:'No son especialmente poderosas, pero pueden ayudarte a defenderte.'},
  {q:P.comp,x:'Y créeme, vas a necesitar aprender a utilizarlas.'},
  {gain:'basic',premio:'mazo',texto:'Mazo Básico · 6 cartas'},
  {q:P.comp,x:'Antes de seguir adelante, quiero comprobar cómo te desenvuelves en combate.'},
  {q:P.comp,x:'Este mundo no perdona la improvisación. Practicar ahora puede salvarte la vida más adelante.'},
  {q:P.comp,x:'Será un combate de práctica: seis cartas y un orbe para cada uno.'},
  {q:P.comp,x:'Tienes dos formas de vencer: destruir mi orbe o acabar con todas mis criaturas. Para mí valen las mismas reglas.'},
  {q:P.comp,x:'Mi orbe tendrá solo diez puntos de vida, y te mostraré dónde está colocado. Así podrás centrarte en la estrategia.'},
  {q:P.comp,x:'El terreno de práctica es reducido a propósito: con menos espacio, cada movimiento cuenta y aprenderás mucho más rápido.'},
  {q:P.comp,x:'Coloca tus criaturas delante y mantén tu orbe protegido detrás de ellas. ¿Empezamos?'},
  {fight:'entreno'},
  {only:'win',q:P.comp,x:'¡Ja, ja! ¡Nada mal!'},
  {only:'win',q:P.comp,x:'Para ser tu primer combate, has aprendido bastante rápido.'},
  {only:'win',q:P.comp,x:'Aunque todavía te queda mucho por aprender.'},
  {only:'lose',q:P.comp,x:'No está mal para ser tu primer combate.'},
  {only:'lose',q:P.comp,x:'Necesitas practicar, pero tienes potencial.'},
  {q:P.comp,x:'Por cierto, todavía no me he presentado.'},
  {q:P.comp,x:'Me llamo Zack.',nombre:'Zack'},
  {q:P.comp,x:'Ven, quiero enseñarte algo.'},
  {black:1400},
  // ----- 4. EL REFUGIO DE LOS SUPERVIVIENTES -----
  {bg:A+'refugio.webp',wait:1000},
  {q:P.sup1,x:'¡Hombre! ¡Ya pensaba que no volverías!'},
  {q:P.sup1,x:'¿Y quién es tu acompañante?'},
  {q:P.comp,x:'Alguien que acabo de encontrar. Parece que todavía quedan personas capaces de sorprenderme.'},
  {q:P.sup1,x:'¿Ah, sí? ¿Y sabe utilizar las cartas?'},
  {q:P.comp,x:'Está aprendiendo.'},
  {q:P.sup1,x:'¡Entonces tendrá que demostrarlo!'},
  {q:P.sup1,x:'No te preocupes, será un combate amistoso.'},
  {q:P.sup1,x:'¡A ver qué sabes hacer!'},
  {fight:'duelo1'},
  {bg:A+'refugio.webp',wait:700},
  {only:'win',q:P.sup1,x:'Has estado bien... Muy bien, de hecho.'},
  {only:'win',q:P.sup1,x:'Toma, te daré esto como recompensa por ganar. Tú sabrás usarlas mejor que yo.'},
  {only:'lose',q:P.sup1,x:'No ha estado nada mal para alguien que acaba de empezar.'},
  {only:'lose',q:P.sup1,x:'Toma, quédate con esto. Te vendrán mejor a ti que a mí.'},
  {reward:'duelo1'},
  {bg:A+'refugio.webp',wait:900},
  {q:P.sup2,x:'Vaya, parece que tenemos a alguien nuevo por aquí.'},
  {q:P.sup2,x:'He visto cómo utilizas tus cartas.'},
  {q:P.sup2,x:'No está mal, aunque creo que todavía puedo enseñarte un par de cosas.'},
  {q:P.comp,x:'No empieces otra vez...'},
  {q:P.sup2,x:'¡Vamos! ¡Solo un combate!'},
  {q:P.sup1,x:'Ja, ja. No le hagas caso. Siempre está buscando a alguien con quien competir.'},
  {fight:'duelo2'},
  {bg:A+'refugio.webp',wait:700},
  {only:'win',q:P.sup2,x:'Has estado bien... Mejor de lo que esperaba, la verdad.'},
  {only:'win',q:P.sup2,x:'Toma, esto es tuyo por ganarme. Seguro que tú les sacas más partido que yo.'},
  {only:'lose',q:P.sup2,x:'No ha estado nada mal... aunque esta vez gano yo.'},
  {only:'lose',q:P.sup2,x:'Toma, quédate con esto. Así la próxima vez me lo pondrás más difícil.'},
  {reward:'duelo2'},
  {bg:A+'refugio.webp',wait:900},
  {q:P.sup2,x:'¡Ha sido divertido!'},
  {q:P.sup2,x:'No había visto a alguien nuevo aprender tan deprisa desde hacía tiempo.'},
  {q:P.sup1,x:'Bueno, tampoco te emociones. ¡Solo ha sido un combate!'},
  {q:P.sup2,x:'Ya, ya... Pero la próxima vez no pienso ponérselo tan fácil.'},
  {black:1400},
  // ----- 5. EL COMIENZO DEL VIAJE -----
  {bg:A+'apartado.png',wait:1200},
  {q:P.comp,x:'Ven. Tenemos que hablar.'},
  {q:P.comp,x:'He estado pensando en lo que ha ocurrido.'},
  {q:P.comp,x:'Si de verdad quieres descubrir quién destruyó nuestro mundo, hay algo que debes saber.'},
  {wait:1200},
  {q:P.comp,x:'Este lugar no es más que una pequeña parte de lo que queda.'},
  {q:P.comp,x:'Más allá de estas tierras existen otras regiones. Lugares que antes estaban conectados con nosotros y que ahora permanecen prácticamente aislados.'},
  {q:P.comp,x:'No sabemos qué ha sido de quienes viven allí.'},
  {q:P.comp,x:'Ni qué clase de criaturas pueden haberse convertido en algo distinto.'},
  {q:P.comp,x:'Si queremos encontrar al responsable de todo esto, tendremos que salir de aquí.'},
  {q:P.comp,x:'Espera. Antes de que te marches, quiero darte algo.'},
  {premio:A+'nucleo.png',texto:'Núcleo de Viaje'},
  {q:P.comp,x:'Esto es un Núcleo de Viaje.'},
  {q:P.comp,x:'Es una reliquia muy antigua. Permite activar ciertos portales que conectan diferentes regiones del mundo.'},
  {q:P.comp,x:'Pero hay algo que debes saber.'},
  {q:P.comp,x:'Estos núcleos necesitan una fuente de energía para funcionar.'},
  {q:P.comp,x:'Y esa energía... proviene de los orbes.'},
  {q:P.comp,x:'El tuyo debería ser suficiente para activarlo.'},
  {q:P.comp,x:'Por eso debes protegerlo. No solo representa tu vida, también es lo que te permitirá viajar.'},
  {q:P.comp,x:'Si lo pierdes, no podrás utilizar el núcleo.'},
  {q:P.comp,x:'Y si se rompe...'},
  {q:P.comp,x:'Bueno, ya sabes lo que ocurriría.'},
  {q:P.comp,x:'No sé qué encontrarás al otro lado de esos portales.'},
  {q:P.comp,x:'Pero si realmente quieres descubrir quién destruyó nuestro mundo, tendrás que abandonar este lugar.'},
  {q:P.comp,x:'Ten mucho cuidado. Nada es como lo recuerdas.'},
  {q:P.comp,x:'Las criaturas, los lugares, incluso las fuerzas que antes mantenían este mundo en equilibrio.'},
  {q:P.comp,x:'No confíes en que las cosas sigan siendo como las recuerdas.'},
  {q:P.comp,x:'Y, sobre todo, no olvides lo que te he enseñado sobre tu orbe.'},
  {q:P.comp,x:'Si quieres descubrir quién hizo todo esto, tendrás que llegar mucho más lejos de lo que imaginas.'},
  {q:P.comp,x:'Ahora todo depende de ti.'},
  {q:P.comp,x:'Buena suerte.'},
  {q:P.comp,x:'Y una última cosa...'},
  {q:P.comp,x:'No dejes que este mundo te haga perder la esperanza.'},
  {black:1800},
  {title:'COMIENZA TU AVENTURA',ms:5000,end:1},
];
const BGI={};function bgImg(u){if(!u)return null;if(!BGI[u]){const im=new Image();im.src=u;BGI[u]=im}return BGI[u].complete&&BGI[u].naturalWidth?BGI[u]:null}
const fog=Array.from({length:14},()=>({x:Math.random(),y:.45+Math.random()*.55,r:.25+Math.random()*.3,v:(Math.random()-.5)*.012,p:Math.random()*6.3}));
const el=document.getElementById('hx'),cv=el.querySelector('canvas'),g=cv.getContext('2d'),mn=el.querySelector('.mn'),dl=el.querySelector('.dl'),
  pt=el.querySelector('.pt'),pim=pt.querySelector('img'),pnm=pt.querySelector('.nm'),tx=el.querySelector('.tx'),nx=el.querySelector('.nx');
let RSONG=null,AUTO=null,TL=[],cap=null,i=0,shown=0,full='',tm=null,theme='gold',raf=0,glowT=0,zoomT=0,whiteT=0,lookT=0,looking=false;
const TH={red:['#2a0306','#ff3a1a'],blue:['#04102a','#6aa8ff'],gold:['#141006','#e8c060']};
const parts=Array.from({length:90},()=>({x:Math.random(),y:Math.random(),v:.02+Math.random()*.05,s:1+Math.random()*2.5,p:Math.random()*6.3}));
// protagonista dentro del paisaje (se mueve con la cámara): pies en (345,827) y 495 de alto sobre un fondo de 938
let HERO=null;function heroPrep(){if(HERO)return HERO;const im=bgImg(A+'protagonista_espalda.webp');if(!im)return null;
  const w=im.naturalWidth,h=im.naturalHeight,M=90,mk=()=>{const c=document.createElement('canvas');c.width=w+M*2;c.height=h+M*2;return c};
  const body=mk(),b=body.getContext('2d');b.filter='brightness(.86)';b.drawImage(im,M,M);
  const sil=mk(),s=sil.getContext('2d');s.drawImage(im,M,M);s.globalCompositeOperation='source-in';s.fillStyle='#35ff8a';s.fillRect(0,0,sil.width,sil.height);
  // borde: una línea fina por dentro del contorno y un halo corto por fuera (el interior queda sin teñir)
  const dentro=mk(),d=dentro.getContext('2d');d.drawImage(sil,0,0);d.globalCompositeOperation='destination-in';
  for(const[x,y]of[[6,0],[-6,0],[0,6],[0,-6],[4,4],[-4,4],[4,-4],[-4,-4]])d.drawImage(sil,x,y);
  const rim=mk(),r=rim.getContext('2d');r.shadowOffsetX=4000;r.shadowColor='#3dff90';for(const bl of[34,14]){r.shadowBlur=bl;r.drawImage(sil,-4000,0)}
  r.shadowColor='transparent';r.shadowOffsetX=0;r.globalCompositeOperation='destination-out';r.drawImage(sil,0,0);
  const lin=mk(),l=lin.getContext('2d');l.drawImage(sil,0,0);l.globalCompositeOperation='destination-out';l.drawImage(dentro,0,0);
  r.globalCompositeOperation='source-over';r.globalAlpha=.85;r.drawImage(lin,0,0);
  return HERO={body,rim,sube:mk(),w,h,M}}
function hero(t,ox,oy,iw,ih){const H_=heroPrep();if(!H_)return;if(cap.heroT<0)cap.heroT=t;const e=t-cap.heroT,{body,rim,sube,w,h,M}=H_;
  const al=Math.min(1,e/900),sm=al*al*(3-2*al),k=ih*(495/938)/1197,x=ox+iw*(345/1678)-875*k,y=oy+ih*(827/938)-1205*k,box=[x-M*k,y-M*k,(w+M*2)*k,(h+M*2)*k];
  g.save();g.globalAlpha=sm;g.drawImage(body,...box);
  // el brillo sube desde los pies hasta la cabeza (de 0,8 a 3 s) y después se queda respirando muy suave
  const p=Math.min(1,Math.max(0,(e-800)/2200));
  if(p>0){let luz=rim;
    if(p<1){const c=sube.getContext('2d'),H2=sube.height,F=260,yf=H2-p*(H2+F);c.globalCompositeOperation='copy';c.drawImage(rim,0,0);
      const gr=c.createLinearGradient(0,yf,0,yf+F);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000');c.globalCompositeOperation='destination-in';c.fillStyle=gr;c.fillRect(0,0,sube.width,H2);luz=sube}
    g.globalCompositeOperation='lighter';g.globalAlpha=.68+.1*Math.sin(e/700);g.drawImage(luz,...box);g.globalAlpha*=.25;g.drawImage(luz,...box)}
  g.restore()}
function bg(t){const W=cv.width=innerWidth,H=cv.height=innerHeight,[a,b]=TH[theme]||TH.gold;let gr;
  const im=bgImg(cap&&cap.fondo);
  if(im){const P=cap&&cap.portal,nw=im.naturalWidth,nh=im.naturalHeight;
    // con portal: la imagen se acerca lo justo para que el remolino quede en el centro exacto de la pantalla
    let sc=Math.max(W/nw,H/nh)*(1.08+.04*Math.sin(t/9000));if(P)sc=Math.max(sc,W/(2*Math.min(P[0],1-P[0])*nw)*1.03,H*.84/(2*Math.min(P[1],1-P[1])*nh)*1.03,H*1.16/(2*Math.max(.01,1-P[1])*nh)*1.03,H*.84/(2*P[1]*nh)*1.03)*(1+.02*Math.sin(t/9000));
    // al llegar: la mirada recorre el lugar y después se queda centrada
    let lx=0,ly=0;if(cap&&cap.look&&lookT){const lk=Math.min(1,(t-(lookT<0?(lookT=t):lookT))/5000),fall=1-(1-Math.pow(1-lk,3));sc*=1+.25*fall+.12;
      lx=(Math.sin(lk*Math.PI*1.6)*.11+Math.sin(lk*Math.PI*3.1)*.03)*fall;ly=(Math.sin(lk*Math.PI*1.1+.6)*.06)*fall}
    const iw=nw*sc,ih=nh*sc,ox=P?W/2-P[0]*iw:(W-iw)/2+Math.sin(t/11000)*W*.02+lx*W,oy=P?H*.42-P[1]*ih:(H-ih)/2+Math.cos(t/13000)*H*.015+ly*H,px=P?W/2:W/2,py=P?H*.42:H/2;
    const zk=zoomT?Math.min(1,(t-(zoomT<0?(zoomT=t):zoomT))/1900):0,Z=1+Math.pow(zk,2.2)*7;
    g.save();g.translate(px,py);g.scale(Z,Z);g.translate(-px,-py);
    if(P){// el mundo tiembla como un flan: franjas que ondulan y se estiran, más fuerte cuanto más se abre el portal
      const gk0=glowT>0?Math.min(1,(t-glowT)/2200):0,amp=(3+5*gk0+12*zk)*(W/1000),N=48,sh=ih/N,sq=1+.012*Math.sin(t/140)*(1+gk0);
      for(let k=0;k<N;k++){const yy=oy+k*sh,d=(yy+sh/2-py)/H,dx=Math.sin(t/170+k*.55)*amp+Math.sin(t/97-k*.31)*amp*.45,st=1+.006*Math.sin(t/130+k*.4)*(1+gk0*2);
        g.drawImage(im,0,k*nh/N,nw,nh/N+1,ox+dx-(iw*(st-1))/2,py+(yy-py)*sq,iw*st,sh*sq+1.5)}}
    else if(/menu\.webp$/.test(cap.fondo)){const sc2=Math.hypot(W,H)/Math.min(nw,nh)*1.02;g.translate(W/2,H/2);g.rotate(t*2*Math.PI/240000);g.drawImage(im,-nw*sc2/2,-nh*sc2/2,nw*sc2,nh*sc2)}
    else if(/prologo\d\.webp$/.test(cap.fondo)){// prólogo: movimiento lento de cámara y glitch sutil de vez en cuando
      const kb=1+.05*(.5+.5*Math.sin(t/6000)),iw2=iw*kb,ih2=ih*kb,oy2=oy-(ih2-ih)/2+Math.cos(t/5100)*H*.01;let ox2=ox-(iw2-iw)/2+Math.sin(t/4200)*W*.012;
      const hs=/prologo6\.webp$/.test(cap.fondo);if(hs)ox2=Math.max(ox2,-.03*iw2);// en pantallas estrechas no cortar al protagonista
      g.drawImage(im,ox2,oy2,iw2,ih2);if(hs&&cap.heroT)hero(t,ox2,oy2,iw2,ih2);
      const ph=t%3700,on=!/prologo1\.webp$/.test(cap.fondo)&&(ph<170||(ph>1900&&ph<1960));
      if(on){const sd=Math.floor(t/60);let r=sd*9301%233280;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
        g.globalCompositeOperation='screen';g.globalAlpha=.35;g.drawImage(cv,(rnd()*6+2)*(W/1000),0);g.drawImage(cv,-(rnd()*6+2)*(W/1000),0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
        for(let k=0;k<3+rnd()*4;k++){const yy=rnd()*H,hh=(4+rnd()*26)*(H/800),dx=(rnd()-.5)*40*(W/1000);g.drawImage(cv,0,yy,W,hh,dx,yy,W,hh)}
        g.fillStyle='rgba(255,255,255,.035)';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1)}}
    else g.drawImage(im,ox,oy,iw,ih);g.restore();
    // brillo del portal: crece al empezar y se dispara al acercarnos
    if(P&&(glowT||zoomT)){const gk=Math.min(1,(t-(glowT<0?(glowT=t):glowT))/2200),pul=.85+.15*Math.sin(t/180),Rr=Math.min(W,H)*(.10+.22*gk+zk*1.4)*pul*Z**.35;
      g.globalCompositeOperation='lighter';gr=g.createRadialGradient(px,py,0,px,py,Rr);gr.addColorStop(0,`rgba(255,255,255,${.95*gk})`);gr.addColorStop(.25,`rgba(220,200,255,${.6*gk})`);gr.addColorStop(.6,`rgba(150,120,255,${.25*gk})`);gr.addColorStop(1,'rgba(100,80,255,0)');
      g.fillStyle=gr;g.fillRect(0,0,W,H);
      g.save();g.translate(px,py);g.rotate(t/1600);for(let k=0;k<12;k++){g.rotate(Math.PI/6);const L=Rr*(1.6+.3*Math.sin(t/300+k));const lg=g.createLinearGradient(0,0,L,0);lg.addColorStop(0,`rgba(255,250,235,${.35*gk})`);lg.addColorStop(1,'rgba(255,250,235,0)');g.fillStyle=lg;g.beginPath();g.moveTo(0,0);g.lineTo(L,-Rr*.07);g.lineTo(L,Rr*.07);g.fill()}g.restore();
      g.globalCompositeOperation='source-over'}
    if(!P&&!(cap.fondo&&cap.fondo.endsWith('prologo6.webp')))for(const f of fog){f.x+=f.v/60;if(f.x<-.4)f.x=1.4;if(f.x>1.4)f.x=-.4;const x=f.x*W,y=f.y*H,R=f.r*W;gr=g.createRadialGradient(x,y,0,x,y,R);
      gr.addColorStop(0,'rgba(170,200,230,'+(.10+.05*Math.sin(t/3000+f.p))+')');gr.addColorStop(1,'rgba(170,200,230,0)');g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2)}}
  else{gr=g.createRadialGradient(W*(.5+.08*Math.sin(t/7000)),H*.35,0,W*.5,H*.4,Math.max(W,H)*.8);gr.addColorStop(0,a);gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let k=0;k<3;k++){const x=W*(.5+.4*Math.sin(t/(9000+k*3000)+k*2)),y=H*(.4+.2*Math.cos(t/(11000+k*2000)+k));gr=g.createRadialGradient(x,y,0,x,y,W*.35);gr.addColorStop(0,b+'18');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,W,H)}}
  g.globalCompositeOperation='lighter';for(const q of parts){q.y-=q.v/60;if(q.y<-.05){q.y=1.05;q.x=Math.random()}
    const x=(q.x+.02*Math.sin(t/1500+q.p))*W,y=q.y*H,al=.35+.35*Math.sin(t/700+q.p);g.fillStyle=b;g.globalAlpha=Math.max(0,al)*.6;g.beginPath();g.arc(x,y,q.s,0,7);g.fill()}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000c');g.fillStyle=gr;g.fillRect(0,0,W,H);
  // fundido a blanco al cruzar el portal, y vuelta desde blanco en la escena siguiente
  let wa=0;if(zoomT>0)wa=Math.min(1,Math.max(0,(t-zoomT-700)/1100));if(whiteT){const k=(t-(whiteT<0?(whiteT=t):whiteT))/1100;wa=Math.max(wa,1-k);if(k>=1)whiteT=0}
  if(wa>0){g.fillStyle=`rgba(255,255,255,${wa})`;g.fillRect(0,0,W,H)}}
function loop(t){if(!el.classList.contains('on'))return;bg(t);raf=requestAnimationFrame(loop)}
// piezas de la pantalla: nombre de quien habla, cortinilla negra, título grande y aviso de recompensa
const spk=document.createElement('div');spk.className='spk';el.querySelector('.st').appendChild(spk);
const cur=document.createElement('div');cur.className='cur';el.insertBefore(cur,mn);
const ttl=document.createElement('div');ttl.className='ttl';el.appendChild(ttl);
const gv=document.createElement('div');gv.className='gv';el.appendChild(gv);
const fadeTo=v=>{cur.style.opacity=v};
let SI=0,LAST=null,AMB=null,TW=0;const TVEL=14;// milisegundos por letra
// ambiente sonoro muy tenue (ruido grave filtrado)
function ambOn(){if(AMB)return;try{const C=new (window.AudioContext||window.webkitAudioContext)(),n=C.sampleRate*2,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);let l=0;
  for(let k=0;k<n;k++){l=(l+.02*(Math.random()*2-1))/1.02;d[k]=l*3.5}const src=C.createBufferSource();src.buffer=b;src.loop=true;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=380;
  const g=C.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.08,C.currentTime+4);src.connect(f);f.connect(g);g.connect(C.destination);src.start();AMB={C,g}}catch(_){}}
function ambOff(){if(!AMB)return;const a=AMB;AMB=null;try{a.g.gain.linearRampToValueAtTime(0,a.C.currentTime+1);setTimeout(()=>a.C.close(),1200)}catch(_){}}
function menu(){prmOff();opOff();clearTimeout(AUTO);clearTimeout(TW);clearInterval(tm);ambOff();cap={fondo:A+'menu.webp',s:[]};theme='gold';dl.style.display='none';ttl.classList.remove('on');gv.classList.remove('on');mn.style.display='flex';fadeTo(0);
  const nmU=(typeof accName==='function'&&accName())||'Duelista',cn=ALBUM.coins(),pk=ALBUM.cost,pn=ALBUM.pending();
  mn.innerHTML=`<div class="abar"><span>👤 <b>${nmU.replace(/[<>&"]/g,'')}</b></span><span>🪙 <b>${cn.toLocaleString('es-ES')}</b> monedas <button data-a="test" title="Solo para probar">+10.000 (prueba)</button></span></div><h1>Modo Aventura</h1><button data-a="new">Nueva aventura</button><button data-a="cont" disabled title="Todavía no se guarda la partida">Continuar</button><button data-a="deck">Editar mazo</button><button data-a="fr">Amigos</button><button data-a="alb">📖 Álbum${pn?' · '+pn+' cartas nuevas':''} (${ALBUM.owned()}/${ALBUM.total()})</button><button data-a="pack">🎴 Comprar sobre · ${pk.toLocaleString('es-ES')} 🪙</button><button data-a="x">Volver al juego</button><p class="msg"></p>`;
  mn.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();try{sfx.ui()}catch(_){}const k=b.dataset.a;
    if(k==='x')return back();if(k==='new')return newGame();
    if(k==='fr')return FRI.open();
    if(k==='alb')return ALBUM.open(menu);
    if(k==='test'){ALBUM.addCoins(10000);return menu()}
    if(k==='pack'){const pc=ALBUM.buy();if(!pc){mn.querySelector('.msg').textContent='Te faltan '+(ALBUM.cost-ALBUM.coins()).toLocaleString('es-ES')+' monedas para un sobre.';return}return ALBUM.pack(pc,()=>ALBUM.open(menu))}
    if(k==='deck'){if(!ADVAPI.hasCards()){mn.querySelector('.msg').textContent='Todavía no tienes cartas. Empieza una nueva aventura.';return}ADVAPI.deckUI({title:'Editar mazo',btn:'Guardar mazo'})}})}
// Nueva aventura: fundido a negro, se va la música y empieza el prólogo
function newGame(){P.comp.n='Desconocido';SEEN.clear();fgOff();mn.style.display='none';try{bgmStop()}catch(_){}fadeTo(1);ADVAPI.newRun();SI=0;LAST=null;setTimeout(run,1600)}
function run(){clearTimeout(AUTO);clearTimeout(TW);clearInterval(tm);const s=SC[SI];if(!s)return menu();
  if(s.only&&s.only!==(LAST?'win':'lose')){SI++;return run()}
  if(s.si!==undefined&&s.si!==ELEGIDO){SI++;return run()}
  opOff();
  if(s.black||s.title||s.bg)fgOff();
  if(s.amb)ambOn();if(s.gain==='basic')ADVAPI.giveBasic();
  if(s.bg&&cap.fondo!==s.bg){fadeTo(1);const bgx=s.bg;setTimeout(()=>{cap.fondo=bgx;cap.heroT=0;fadeTo(0)},750)}else if(!s.black)fadeTo(0);
  if(s.hero&&!cap.heroT){cap.heroT=-1;try{sfx.reveal()}catch(_){}}
  if(s.premio)return premio(s);
  if(s.give){gv.textContent=s.give;gv.classList.add('on');try{sfx.reveal()}catch(_){}setTimeout(()=>gv.classList.remove('on'),Math.max(1800,(s.wait||2400)-300))}
  if(s.black){dl.style.display='none';fadeTo(1);AUTO=setTimeout(()=>{SI++;run()},s.black);return}
  if(s.title){dl.style.display='none';ttl.textContent=s.title;ttl.classList.add('on');AUTO=setTimeout(()=>{ttl.classList.remove('on');SI++;if(s.end)return setTimeout(menu,1200);run()},s.ms||3600);return}
  if(s.fight)return fight(s.fight);
  if(s.reward){dl.style.display='none';return ADVAPI.reward(s.reward,()=>{SI++;run()})}
  if(s.wait&&!s.x){dl.style.display='block';dl.classList.add('notext');figShow(s);AUTO=setTimeout(()=>{SI++;run()},s.wait);return}
  dl.style.display='block';cap.s=[s];i=0;show()}
// personajes: entran por un lado y se quedan delante de la caja. Uno solo va en el centro; si habla otro en la misma
// escena se ponen los dos (izquierda y derecha) y el que habla queda iluminado. La primera vez llegan en negro y se revelan
const fg=el.querySelector('.fg'),fg2=fg.cloneNode(),FIGS=[fg,fg2],itm=document.createElement('img'),SEEN=new Set();let TURNO=0;
itm.className='itm';itm.alt='';fg.after(fg2,itm);
function fgOff(){for(const f of FIGS){if(f.getAnimations)f.getAnimations().forEach(a=>a.cancel());f.classList.remove('on','dim','top','iz','de');f.dataset.src='';f.dataset.t=0}}
// devuelve cuánto debe esperar el texto mientras el personaje entra
function figShow(s){const q=s.q||{},src=s.fig||q.img||'';let espera=0;
  if(src){let f=FIGS.find(x=>x.classList.contains('on')&&x.dataset.src===src);
    if(!f){// sitio libre o, si ya hay dos, el del que lleva más tiempo callado
      f=FIGS.find(x=>!x.classList.contains('on'))||FIGS.slice().sort((a,b)=>a.dataset.t-b.dataset.t)[0];
      const otro=FIGS.find(x=>x!==f),sitio=f.classList.contains('on')?(f.classList.contains('iz')?'iz':'de'):'';
      if(f.getAnimations)f.getAnimations().forEach(a=>a.cancel());f.classList.remove('on','dim','top','iz','de');
      let pos=sitio;if(!pos&&otro.classList.contains('on')){pos=q.lado==='l'?'iz':'de';otro.classList.remove('iz','de');otro.classList.add(pos==='de'?'iz':'de')}
      f.src=src;f.dataset.src=src;f.style.transition='none';if(pos)f.classList.add(pos);f.classList.add('on');void f.offsetWidth;f.style.transition='';
      const nuevo=!SEEN.has(src);SEEN.add(src);
      const lado=pos?(pos==='de'?1:-1):(q.lado==='r'?1:-1),fuera=`translateX(calc(-50% + ${lado*90}vw))`,dentro='translateX(-50%)',sombra=' drop-shadow(0 20px 30px #000)',
        negro='brightness(0) drop-shadow(0 0 16px rgba(220,225,255,.55))'+sombra,color='brightness(1) drop-shadow(0 0 16px rgba(220,225,255,0))'+sombra;
      if(f.animate)f.animate(nuevo?[{transform:fuera,filter:negro,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:dentro,filter:negro,offset:.36},{transform:dentro,filter:negro,offset:.52,easing:'ease-in-out'},{transform:dentro,filter:color}]
        :[{transform:fuera,filter:color,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:dentro,filter:color}],{duration:nuevo?2000:500});
      espera=nuevo?1500:300}
    f.dataset.t=++TURNO;for(const x of FIGS){x.classList.toggle('top',x===f);x.classList.toggle('dim',x!==f&&x.classList.contains('on'))}}
  else if(!s.item&&!s.keep)fgOff();
  const solos=FIGS.filter(x=>x.classList.contains('on'));// uno solo: al centro, o apartado si hay que elegir o lo pide el paso
  if((src||s.keep)&&solos.length===1){const p=s.op?'iz':s.sitio||'';solos[0].classList.toggle('iz',p==='iz');solos[0].classList.toggle('de',p==='de')}
  if(s.item){if(!itm.src.endsWith(s.item))itm.src=s.item;itm.classList.toggle('lado',FIGS.some(x=>x.classList.contains('on')));itm.classList.add('on')}else itm.classList.remove('on');
  return espera}
// lo que te dan: en el centro de la pantalla, con su nombre justo debajo
const prm=document.createElement('div');prm.className='prm';el.appendChild(prm);let PRM=0;
function prmOff(){PRM=0;prm.classList.remove('on')}
function premio(s){dl.style.display='none';fgOff();itm.classList.remove('on');opOff();const m=s.premio==='mazo';
  prm.innerHTML=`<div class="${m?'cartas':'obj'}">${m?ADVAPI.basicHTML():`<img src="${s.premio}" alt="">`}</div><b></b><i>▼</i>`;prm.querySelector('b').textContent=s.texto||'';
  prm.classList.remove('on');void prm.offsetWidth;prm.classList.add('on');PRM=performance.now();try{sfx.reveal()}catch(_){}}
// el nombre va centrado en el hueco de arriba: si no cabe, se hace más pequeño
function nameFit(){const b=spk.firstChild;if(!b||spk.style.display==='none')return;b.style.fontSize='';
  const max=spk.clientWidth*.92;if(max>0&&b.offsetWidth>max)b.style.fontSize=(parseFloat(getComputedStyle(b).fontSize)*max/b.offsetWidth)+'px'}
addEventListener('resize',nameFit);
// opciones para elegir: salen a la derecha cuando termina la frase
const ops=document.createElement('div');ops.className='ops';dl.appendChild(ops);let ELEGIDO=null;
function opOff(){ops.classList.remove('on');ops.innerHTML=''}
function opOn(s){if(!s.op||ops.classList.contains('on'))return;nx.classList.remove('on');ops.innerHTML='';
  s.op.forEach((t,k)=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{e.stopPropagation();try{sfx.ui()}catch(_){}ELEGIDO=k;opOff();SI++;run()};ops.appendChild(b)});ops.classList.add('on')}
// combate: primero el mazo, luego al campo; al acabar se vuelve a la historia
function fight(k){const F=ADVAPI.fights[k];dl.style.display='none';
  ADVAPI.deckUI({title:'Prepara tu mazo',sub:F.sub,btn:'¡Al combate!',cancel:false,onDone:()=>{ambOff();el.classList.remove('on');cancelAnimationFrame(raf);
    ADVAPI.fight(k,won=>{LAST=won;cur.style.transition='none';fadeTo(1);requestAnimationFrame(()=>cur.style.transition='');el.classList.add('on');cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);try{bgmStop()}catch(_){}SI++;run()})}})}
// texto: se coloca entero desde el principio (lo no escrito va invisible) para que quede centrado y no baile
function pinta(){tx.innerHTML='<p><span></span><span></span></p>';const[a,b]=tx.firstChild.children;a.textContent=full.slice(0,shown);b.textContent=full.slice(shown)}
function show(){dl.classList.remove('notext');const s=cap.s[i],q=s.q||{};if(s.nombre)q.n=s.nombre;theme=q.c||'gold';const espera=figShow(s);
  spk.innerHTML='<b></b>';spk.firstChild.textContent=q.n||'';spk.style.display=q.n?'flex':'none';pt.style.display='none';nameFit();
  full=(s.x||'').replace('{alias}',(typeof accName==='function'&&accName())||'duelista');clearTimeout(AUTO);clearTimeout(TW);clearInterval(tm);shown=0;pinta();nx.classList.remove('on');
  TW=setTimeout(()=>{let k=0;tm=setInterval(()=>{shown=Math.min(full.length,shown+1);pinta();if(++k%5===0)try{sfx.select()}catch(_){}if(shown>=full.length){clearInterval(tm);nx.classList.add('on');opOn(s)}},TVEL)},espera)}
function next(){if(PRM&&mn.style.display==='none'){if(performance.now()-PRM>700){prmOff();SI++;run()}return}if(!cap||mn.style.display!=='none'||dl.style.display==='none'||dl.classList.contains('notext')||document.querySelector('.advdk,.advrw'))return;advance()}
function advance(){if(shown<full.length){clearTimeout(TW);clearInterval(tm);shown=full.length;pinta();nx.classList.add('on');opOn(cap.s[i]);return}if(cap.s[i].op)return opOn(cap.s[i]);SI++;run()}
// precarga: todas las imágenes de la aventura antes de enseñar nada (así no se ve negro ni aparecen a trozos)
let PRE=null;function preload(done){if(PRE===true)return done();
  const urls=new Set([A+'menu.webp','ui/marco_dialogo2.webp']);(function walk(o){if(typeof o==='string'){if(o.startsWith(A))urls.add(o)}else if(o&&typeof o==='object')for(const k in o)walk(o[k])})([SC,P]);
  const L=[...urls],ov=document.createElement('div');ov.style.cssText='position:absolute;inset:0;z-index:50;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#e8c060;font-family:var(--display,Cinzel,serif);letter-spacing:.2em;transition:opacity .8s';
  ov.innerHTML='<div style="font-size:15px">CARGANDO</div><div style="width:min(320px,70vw);height:3px;background:#ffffff18;border-radius:3px;overflow:hidden"><i style="display:block;height:100%;width:0;background:linear-gradient(90deg,#8a6a20,#ffe9a8);box-shadow:0 0 12px #e8c060;transition:width .25s"></i></div>';
  el.appendChild(ov);const bar=ov.querySelector('i');let n=0,fin=false;
  const end=()=>{if(fin)return;fin=true;PRE=true;done();setTimeout(()=>{ov.style.opacity=0;setTimeout(()=>ov.remove(),800)},150)};
  const one=()=>{n++;bar.style.width=(n/L.length*100)+'%';if(n>=L.length)setTimeout(end,250)};
  for(const u of L){const im=/\.(webp|png|jpe?g)$/i.test(u)?(BGI[u]||(BGI[u]=new Image())):new Image();if(im.complete&&im.naturalWidth){one();continue}
    im.onload=()=>{(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(one)};im.onerror=one;if(!im.src)im.src=u}
  setTimeout(end,20000)}
function open(){el.classList.add('on');cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);preload(()=>menu())}
window.openStory=()=>open();
function back(){close();try{if(localStorage.getItem('lgc:hxback')){localStorage.removeItem('lgc:hxback');localStorage.removeItem('lgc:board');location.reload()}}catch(_){}}
function close(){prmOff();clearTimeout(TW);clearInterval(tm);clearTimeout(AUTO);TL.forEach(clearTimeout);TL=[];zoomT=0;glowT=0;looking=false;el.classList.remove('on')}
el.addEventListener('click',()=>next());
const down=new Set();
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();down.add(k);
  if(el.classList.contains('on')){if(/^(INPUT|TEXTAREA)$/.test((e.target&&e.target.tagName)||''))return;e.stopPropagation();if(e.key==='Escape'){if(document.querySelector('.advdk'))return;mn.style.display!=='none'?back():menu()}else if(e.key===' '||e.key==='Enter'){e.preventDefault();next()}return}
  if(e.ctrlKey&&k==='o'){e.preventDefault();down.clear();if(!mode)open();return}
  if(e.ctrlKey&&down.has('n')&&down.has('m')){e.preventDefault();down.clear();open()}
  else if(e.ctrlKey&&(k==='n'||k==='m'))e.preventDefault()},true);
addEventListener('keyup',e=>down.delete((e.key||'').toLowerCase()),true);
try{if(sessionStorage.getItem('hxopen')){sessionStorage.removeItem('hxopen');setTimeout(open,1800)}}catch(_){}addEventListener('blur',()=>down.clear());
})();

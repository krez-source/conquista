// ===================== ÁLBUM DE CARTAS (solo Modo Aventura) =====================
// Un libro con una página por facción y, al final, «Salvaje» (las cartas sin facción del Modo Aventura).
// Empieza vacío. Las cartas nuevas (de sobres) se guardan en 'pendientes' y, al abrir el álbum, aparecen
// apiladas abajo y van volando a su hueco, pasando las hojas hasta la página que toca.
// Datos: localStorage 'lgc:album' = {coins, cards:{'tipo|facción':n}, pend:[{t,sk}]} (y en tu cuenta).
// Se carga después de mideck.js y antes de inicio.js.
const ALB_PACK=7500,ALB_PACKN=5,ALB_DUP=3500;   // ALB_DUP = monedas por destruir una carta repetida
try{PREFK.push('lgc:album')}catch(e){}
const ALBUM=(()=>{
  let D=null;
  let RAW=null;
  // sonidos propios (sfx/<nombre>.wav) con el tono un poco distinto cada vez (0,98–1,01); si aún no han cargado, suena el de siempre
  const WAVB={},WAVL={};
  function wavSnd(nm,fb){try{const a=ac();if(!a||muted)return;
    if(!WAVB[nm]){if(!WAVL[nm]){WAVL[nm]=1;fetch('sfx/'+nm+'.wav').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&a.decodeAudioData(b)).then(x=>{if(x)WAVB[nm]=x;else WAVL[nm]=0}).catch(()=>{WAVL[nm]=0})}sfx[fb]();return}
    const s2=a.createBufferSource();s2.buffer=WAVB[nm];s2.playbackRate.value=.98+Math.random()*.03;s2.connect(dest(a));s2.start()}catch(e){}}
  const pageSnd=()=>wavSnd('Pasar_pagina_album','select');
  const load=()=>{let raw=null;try{raw=localStorage.getItem('lgc:album')}catch(e){}if(D&&raw===RAW)return D;RAW=raw;let a=null;try{a=JSON.parse(raw)}catch(e){}
    D=a&&typeof a==='object'?a:{};D.coins=Math.max(0,+D.coins||0);D.cards=D.cards&&typeof D.cards==='object'?D.cards:{};D.pend=Array.isArray(D.pend)?D.pend.filter(z=>z&&z.t&&z.sk):[];return D};
  const save=()=>{try{const x=JSON.stringify(load());RAW=x;localStorage.setItem('lgc:album',x)}catch(e){}};
  const esc=s=>String(s).replace(/[<>&"]/g,'');
  const key=(t,f)=>t+'|'+f;
  const fn=f=>f==='sal'?'Salvaje':((FACS.find(x=>x[0]===f)||[])[1]||f);
  const colOf=f=>f==='sal'?'#c9a24a':(GLOWC[f]||'#d8b45a');
  // páginas del libro: una por facción + Salvaje
  const pages=()=>{const P=[];try{for(const f of mydFacs())P.push({f,list:mydCards(f)})}catch(e){}
    P.push({f:'sal',list:Object.keys(SALN)});return P};
  const nameOf=(t,f)=>{try{return f==='sal'?SALN[t]:N(t,f)}catch(e){return t}};
  const img=(t,f)=>{try{return imgHi(t,f,320)}catch(e){try{return thumb(t,f==='sal'?'blue':f)||''}catch(_){return''}}};
  const total=()=>pages().reduce((a,p)=>a+p.list.length,0);
  const owned=()=>Object.keys(load().cards).filter(k=>load().cards[k]>0).length;
  const coins=()=>load().coins;
  const addCoins=n=>{load().coins=Math.max(0,load().coins+n);save()};
  const addCards=a=>{load().pend.push(...a.map(z=>({t:z.t,sk:z.sk})));save()};
  // sobre: 5 cartas al azar (las legendarias, el orbe y la runa salen menos que las normales)
  const pool=()=>{const L=[];for(const p of pages())for(const t of p.list){let w=3;if(p.f==='sal')w=3;else if(t==='F'||t==='B'||ISLEG(t))w=1;L.push({t,sk:p.f,w})}return L};
  function draw5(){const L=pool(),out=[];for(let i=0;i<ALB_PACKN;i++){let s=L.reduce((a,z)=>a+z.w,0)*Math.random();for(const z of L){s-=z.w;if(s<=0){out.push({t:z.t,sk:z.sk});break}}}return out}
  function buy(){const d=load();if(d.coins<ALB_PACK)return null;d.coins-=ALB_PACK;const c=draw5();d.pend.push(...c);save();return c}

  // ---------- estilos ----------
  {const st=document.createElement('style');st.textContent=`
.albm{position:fixed;inset:0;z-index:9500;background:radial-gradient(ellipse at 50% 45%,#3a2814e8,#050303f5 75%);display:flex;align-items:center;justify-content:center;animation:albin .45s ease both;user-select:none;font-family:var(--display,Cinzel,Georgia,serif);color:#3a2a14}
@keyframes albin{from{opacity:0}to{opacity:1}}
.albm .wr{--h:min(80vh,calc(93vw/1.7),780px);width:calc(var(--h)*1.7);height:var(--h);position:relative}
.albm .bkw{position:absolute;inset:0;animation:albfall 1.5s cubic-bezier(.25,.8,.3,1) both;filter:drop-shadow(0 30px 40px #000c)}
@keyframes albfall{0%{transform:translateY(-130vh) rotate(-16deg) scale(.9)}50%{transform:translateY(2vh) rotate(3deg)}64%{transform:translateY(-4vh) rotate(-1.4deg)}78%{transform:translateY(0) rotate(.6deg)}100%{transform:none}}
.albm .bk{position:absolute;inset:0;perspective:2600px;transition:transform 1.2s cubic-bezier(.45,.05,.2,1)}.albm .bk.cl{transform:translateX(-25%)}
.albm .bdR{position:absolute;left:50%;top:-1.6%;width:51.4%;height:103.2%;border-radius:4px 14px 14px 4px;background:linear-gradient(90deg,#2a1608,#4a2a12 3%,#5a3418 60%,#3a200c);box-shadow:inset 0 0 0 2px #c9a24a55,inset 0 0 30px #000a}
.albm .lv{position:absolute;left:50%;top:0;width:50%;height:100%;transform-origin:left center;transform-style:preserve-3d;transition:transform 1.05s cubic-bezier(.5,.05,.25,1)}
.albm .lv.f{transform:rotateY(-180deg)}
.albm .fa,.albm .ba{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.albm .ba{transform:rotateY(180deg)}
.albm .pg{position:absolute;inset:0;padding:4.5% 5% 4%;display:flex;flex-direction:column;--fc:#8a6a3a;background:repeating-linear-gradient(97deg,#0000 0 3px,#6a4a1a0a 3px 4px),repeating-linear-gradient(0deg,#0000 0 5px,#5a3a1208 5px 6px),radial-gradient(ellipse at 50% 38%,color-mix(in srgb,var(--fc) 7%,#f6ead0),color-mix(in srgb,var(--fc) 15%,#e6d2a2) 78%,color-mix(in srgb,var(--fc) 26%,#c9ad72))}
.albm .fa .pg{border-radius:0 6px 6px 0;box-shadow:inset 22px 0 26px -18px #3a200c99,inset -3px 0 6px #0003}
.albm .ba .pg{border-radius:6px 0 0 6px;box-shadow:inset -22px 0 26px -18px #3a200c99,inset 3px 0 6px #0003}
.albm .pg h3{margin:0;text-align:center;font:700 clamp(15px,2.9vh,26px) Cinzel,serif;letter-spacing:.12em;color:color-mix(in srgb,var(--fc) 62%,#24140a);mix-blend-mode:multiply;opacity:.88;text-shadow:0 1px 0 #fff6,0 -1px 0 #2a160a55,0 0 2px #2a160a44;filter:blur(.25px)}
.albm .pg .sb{text-align:center;font-size:clamp(10px,1.7vh,14px);letter-spacing:.1em;color:color-mix(in srgb,var(--fc) 40%,#2a160a);mix-blend-mode:multiply;opacity:.72;margin:.3em 0 .8em;border-bottom:1px solid color-mix(in srgb,var(--fc) 45%,#5a3a12);padding-bottom:.5em;text-shadow:0 1px 0 #fff5;filter:blur(.2px)}
.albm .gr{display:grid;grid-template-columns:repeat(5,1fr);gap:2.6%;align-content:start;flex:1}
.albm .sl{position:relative;aspect-ratio:2/3;border-radius:5px;background:radial-gradient(#00000022,#0000004a);border:1.5px dashed color-mix(in srgb,var(--fc) 50%,#6a4a1a);box-shadow:inset 0 2px 8px #0005;display:flex;align-items:center;justify-content:center;font-size:clamp(9px,1.5vh,13px);color:color-mix(in srgb,var(--fc) 45%,#3a2410);letter-spacing:.04em;text-shadow:0 1px 0 #fff5}
.albm .sl:not(.on){mix-blend-mode:multiply}
.albm .sl.on{border:1.5px solid var(--fc);background:#000;box-shadow:0 3px 8px #0007,0 0 10px color-mix(in srgb,var(--fc) 35%,transparent);color:transparent}
.albm .sl img{position:absolute;inset:0;width:100%;height:100%;border-radius:4px;object-fit:cover}
.albm .sl .ct{cursor:pointer;transition:transform .15s,background .2s;z-index:3;position:absolute;right:-5%;top:-5%;min-width:1.7em;text-align:center;font:700 clamp(10px,1.6vh,14px) Inter,sans-serif;padding:.1em .45em;border-radius:99px;background:#d8b45a;color:#1a1004;box-shadow:0 1px 4px #0008}
.albm .sl .ct:hover{transform:scale(1.12);background:#fff1a8}.albm .sl .ct.arm{background:#d83a2a;color:#fff;white-space:nowrap;transform:scale(1.05)}
.albm .cn{position:absolute;left:2vw;top:2vh;z-index:6;padding:.45em 1em;font:600 clamp(12px,2vh,16px) Cinzel,serif;color:#e8c868;background:#1a1008dd;border:1px solid #c9a24a;border-radius:8px;letter-spacing:.06em}.albm .cn small{display:block;font-size:.7em;opacity:.7;letter-spacing:.04em}
.albm .sl.tg{box-shadow:0 0 0 3px #fff,0 0 26px 8px #ffd25a;border-color:#ffd25a}
.albm .sl.pop{animation:albpop .7s ease}
@keyframes albpop{0%{transform:scale(1.18);filter:brightness(2.2)}100%{transform:none;filter:none}}
.albm .ft{margin-top:auto;text-align:center;font-size:clamp(9px,1.4vh,12px);opacity:.5;letter-spacing:.2em;padding-top:.6em}
.albm .cov{position:absolute;inset:0;border-radius:4px 14px 14px 4px;background:radial-gradient(ellipse at 40% 35%,#7a4a22,#4a2810 60%,#2a1406);box-shadow:inset 0 0 0 3px #c9a24acc,inset 0 0 0 8px #2a1406,inset 0 0 0 10px #c9a24a88,inset 0 0 50px #000b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;text-align:center;color:#e8c868;text-shadow:0 2px 3px #000}
.albm .cov b{font:700 clamp(20px,4.6vh,42px) Cinzel,serif;letter-spacing:.16em;line-height:1.25}.albm .cov small{font-size:clamp(10px,1.8vh,15px);letter-spacing:.3em;opacity:.8}
.albm .cov i{font-style:normal;font-size:clamp(34px,8vh,72px);filter:drop-shadow(0 0 14px #ffc83a88)}
.albm .cin{position:absolute;inset:0;border-radius:14px 4px 4px 14px;background:radial-gradient(ellipse at 60% 40%,#6a3e1c,#3a200c 70%);box-shadow:inset 0 0 0 3px #c9a24a99,inset 0 0 40px #000a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;text-align:center;color:#e8c868;text-shadow:0 2px 3px #000;padding:8%}
.albm .cin b{font:700 clamp(16px,3.4vh,30px) Cinzel,serif;letter-spacing:.1em}.albm .cin span{font-size:clamp(11px,2vh,17px);opacity:.85}
.albm .nv{position:absolute;top:50%;transform:translateY(-50%);width:clamp(34px,6vh,54px);height:clamp(34px,6vh,54px);border-radius:50%;border:2px solid #c9a24a;background:#1a1008dd;color:#e8c868;font-size:clamp(18px,3.4vh,30px);cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:5;transition:opacity .3s,transform .15s}
.albm .nv:hover{transform:translateY(-50%) scale(1.1);background:#3a2410}.albm .nv.l{left:-3%}.albm .nv.r{right:-3%}.albm .nv[hidden]{display:none}
.albm .xx{position:absolute;right:2vw;top:2vh;z-index:6;padding:.5em 1.1em;font:600 clamp(12px,2vh,16px) Cinzel,serif;letter-spacing:.08em;color:#e8c868;background:#1a1008dd;border:1px solid #c9a24a;border-radius:8px;cursor:pointer}
.albm .xx:hover{background:#3a2410}
.albm .tabs{position:absolute;left:0;right:0;bottom:-7.5vh;display:flex;gap:.5vw;justify-content:center;flex-wrap:wrap;z-index:4;opacity:0;transition:opacity .6s;pointer-events:none}
.albm .tabs.on{opacity:1;pointer-events:auto}
.albm .tabs button{padding:.3em .8em;font:600 clamp(10px,1.7vh,13px) Cinzel,serif;color:#e8c868;background:#1a1008cc;border:1px solid var(--fc,#c9a24a);border-radius:99px;cursor:pointer}
.albm .tabs button:hover,.albm .tabs button.cur{background:color-mix(in srgb,var(--fc,#c9a24a) 35%,#1a1008)}
.albm .pile{position:fixed;left:50%;bottom:2.5vh;width:0;height:0;z-index:7;pointer-events:none}
.albm .apc{position:fixed;width:calc(var(--h,80vh)*.2);height:calc(var(--h,80vh)*.3);border-radius:7px;border:2px solid #e8c868;box-shadow:0 8px 20px #000c,0 0 18px #ffc83a77;background:#000;overflow:hidden}
.albm .apc img{width:100%;height:100%;object-fit:cover;display:block}
.albm .pn{position:fixed;left:calc(50% + 14vh);bottom:4vh;z-index:8;font:600 clamp(11px,1.9vh,15px) Cinzel,serif;color:#ffe9a8;letter-spacing:.1em;text-shadow:0 2px 4px #000;pointer-events:none}
@media(max-width:700px){.albm .gr{grid-template-columns:repeat(4,1fr)}}
.pkv{position:fixed;inset:0;z-index:9600;background:radial-gradient(ellipse at 50% 55%,#2a1c0cf2,#030202fa 78%);display:flex;align-items:center;justify-content:center;flex-direction:column;animation:albin .4s both;user-select:none;touch-action:none;font-family:var(--display,Cinzel,Georgia,serif);color:#f3e2b0;overflow:hidden}
.pkv .pk{position:relative;width:min(38vh,60vw);aspect-ratio:2/3;animation:pkin 1.1s cubic-bezier(.2,.9,.3,1.15) both,pkfl 3.4s 1.1s ease-in-out infinite;filter:drop-shadow(0 22px 30px #000d) drop-shadow(0 0 26px var(--pc,#d8a830)55)}
@keyframes pkin{from{transform:translateY(90vh) rotate(16deg) scale(.7)}to{transform:none}}
@keyframes pkfl{50%{transform:translateY(-1.3vh) rotate(-.8deg)}}
.pkv .pk.gone{animation:none;transition:transform .9s cubic-bezier(.5,0,.8,.4),opacity .8s;transform:translateY(75vh) rotate(8deg) scale(.8);opacity:0}
.pkv .pb,.pkv .pt{position:absolute;left:0;right:0;background-image:var(--pi);background-repeat:no-repeat}
.pkv .pb{top:8%;bottom:0;background-size:100% 108.7%;background-position:0 100%;border-radius:0 0 8px 8px;overflow:hidden;
  clip-path:polygon(0 0,100% 0,100% 98.6%,97% 100%,94% 98.6%,91% 100%,88% 98.6%,85% 100%,82% 98.6%,79% 100%,76% 98.6%,73% 100%,70% 98.6%,67% 100%,64% 98.6%,61% 100%,58% 98.6%,55% 100%,52% 98.6%,49% 100%,46% 98.6%,43% 100%,40% 98.6%,37% 100%,34% 98.6%,31% 100%,28% 98.6%,25% 100%,22% 98.6%,19% 100%,16% 98.6%,13% 100%,10% 98.6%,7% 100%,4% 98.6%,1% 100%,0 98.6%)}
.pkv .pt{top:0;height:8.6%;background-size:100% 1163%;background-position:0 0;border-radius:8px 8px 0 0;transform-origin:20% 100%;transition:transform 1s cubic-bezier(.4,.1,.6,1),opacity 1s;
  clip-path:polygon(0 0,100% 0,100% 86%,98.5% 100%,97% 86%,95.5% 100%,94% 86%,92.5% 100%,91% 86%,89.5% 100%,88% 86%,86.5% 100%,85% 86%,83.5% 100%,82% 86%,80.5% 100%,79% 86%,77.5% 100%,76% 86%,74.5% 100%,73% 86%,71.5% 100%,70% 86%,68.5% 100%,67% 86%,65.5% 100%,64% 86%,62.5% 100%,61% 86%,59.5% 100%,58% 86%,56.5% 100%,55% 86%,53.5% 100%,52% 86%,50.5% 100%,49% 86%,47.5% 100%,46% 86%,44.5% 100%,43% 86%,41.5% 100%,40% 86%,38.5% 100%,37% 86%,35.5% 100%,34% 86%,32.5% 100%,31% 86%,29.5% 100%,28% 86%,26.5% 100%,25% 86%,23.5% 100%,22% 86%,20.5% 100%,19% 86%,17.5% 100%,16% 86%,14.5% 100%,13% 86%,11.5% 100%,10% 86%,8.5% 100%,7% 86%,5.5% 100%,4% 86%,2.5% 100%,1% 86%,0 100%)}
.pkv .pb::after,.pkv .pt::after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,#fff6 50%,transparent 62%);transform:translateX(-130%);animation:pkshn 3.6s 1.2s infinite}
@keyframes pkshn{to{transform:translateX(130%)}}
.pkv .pk.op .pt{transform:translate(9vh,-30vh) rotate(52deg);opacity:0}
.pkv .cz{position:absolute;left:-3%;right:-3%;top:2%;height:13%;cursor:crosshair;touch-action:none;z-index:5}
.pkv .cz::before{content:'';position:absolute;left:3%;right:3%;top:50%;border-top:2px dashed #fff9;filter:drop-shadow(0 0 4px #000)}
.pkv .sli{position:absolute;top:calc(50% - 2px);height:4px;border-radius:3px;background:#fff;box-shadow:0 0 10px 3px #ffe9a0,0 0 22px 6px #ffc83a;width:0;pointer-events:none}
.pkv .fl{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff,#ffe8a0 28%,transparent 62%);opacity:0;pointer-events:none;z-index:30}.pkv .fl.on{animation:pkflash .9s ease-out}
@keyframes pkflash{0%{opacity:0}16%{opacity:1}100%{opacity:0}}
.pkv .pkh{position:absolute;left:0;right:0;bottom:4vh;margin-top:0;font-size:clamp(13px,2.2vh,19px);letter-spacing:.12em;text-shadow:0 2px 4px #000;min-height:1.4em;text-align:center;animation:pkbl 1.8s ease-in-out infinite}@keyframes pkbl{50%{opacity:.5}}
.pkv .dk{position:absolute;left:50%;top:53%;width:0;height:0;perspective:1700px;z-index:10}
.pkv .cd{--i:0;position:absolute;width:min(33vh,56vw);aspect-ratio:2/3;left:calc(min(33vh,56vw)/-2);top:calc(min(49.5vh,84vw)/-2);cursor:pointer;
  transform:translateY(calc(var(--i)*-2.6vh)) scale(calc(1 - var(--i)*.04));z-index:calc(20 - var(--i));transition:transform .7s cubic-bezier(.3,.8,.3,1),opacity .5s;
  animation:cdout 1.3s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i)*.1s)}
@keyframes cdout{from{opacity:0;transform:translateY(34vh) scale(.42)}30%{opacity:1}}
.pkv .cd:not(.cur){pointer-events:none}
.pkv .cd.cur:not(.fp):hover .ci{transform:scale(1.02)}
.pkv .cd.out{transform:translate(-62vw,-8vh) rotate(-18deg) scale(.9)!important;opacity:0}
.pkv .ci{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .85s cubic-bezier(.4,.05,.2,1)}
.pkv .cd.fp .ci{transform:rotateY(180deg)}
.pkv .cf,.pkv .cb{position:absolute;inset:0;border-radius:12px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 14px 34px #000c}
.pkv .cf{transform:rotateY(180deg);background:#000}.pkv .cf img,.pkv .cb img{width:100%;height:100%;object-fit:cover;display:block}
.pkv .cb{border:3px solid #c9a24a;background:linear-gradient(135deg,#3a2410,#7a4a22,#3a2410)}
.pkv .cd.rare .cb{border-color:#fff1a8;box-shadow:0 0 22px 6px #ffd25a,0 0 70px 16px #ffb81a88,0 14px 34px #000c;animation:rgl 1.8s ease-in-out infinite}
.pkv .cd.rare .cb img{filter:sepia(1) saturate(3.4) hue-rotate(-12deg) brightness(1.25) contrast(1.05)}
.pkv .cd.rare .cb::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#fff8 50%,transparent 65%);transform:translateX(-130%);animation:pkshn 2.2s infinite}
@keyframes rgl{50%{box-shadow:0 0 34px 10px #ffe27a,0 0 100px 26px #ffb81acc,0 14px 34px #000c}}
.pkv .cd.rare .cf{box-shadow:0 0 34px 8px #ffd25acc,0 14px 34px #000c}
.pkv .cd .nw{position:absolute;left:50%;top:-1.5vh;transform:translate(-50%,-100%) scale(.6);opacity:0;padding:.2em .8em;border-radius:99px;background:#d8b45a;color:#1a1004;font:700 clamp(11px,1.9vh,16px) Inter,sans-serif;letter-spacing:.06em;transition:.5s .6s;white-space:nowrap}
.pkv .cd.fp .nw{opacity:1;transform:translate(-50%,-100%) scale(1)}
.pkv .cd .nm{position:absolute;left:0;right:0;bottom:-4.4vh;text-align:center;font:600 clamp(12px,2vh,17px) Cinzel,serif;color:#f3e2b0;opacity:0;transition:opacity .5s .6s;text-shadow:0 2px 3px #000;white-space:nowrap}.pkv .cd.fp .nm{opacity:1}
.pkv .fin{position:absolute;left:0;right:0;top:50%;transform:translateY(-54%);display:flex;gap:min(1.4vw,2vh);justify-content:center;align-items:flex-start;padding:0 2vw;z-index:12}
.pkv .fc{position:relative;width:min(17vw,29vh);aspect-ratio:2/3;border-radius:9px;box-shadow:0 12px 28px #000c;animation:fcin .8s cubic-bezier(.2,.9,.3,1.15) both}
@keyframes fcin{from{opacity:0;transform:translateY(8vh) scale(.6)}}
.pkv .fc img{width:100%;height:100%;object-fit:cover;border-radius:9px;display:block}
.pkv .fc span{position:absolute;left:0;right:0;bottom:-3.4vh;text-align:center;font:600 clamp(10px,1.7vh,14px) Cinzel,serif;text-shadow:0 2px 3px #000;white-space:nowrap}
.pkv .fc.rare{box-shadow:0 0 28px 6px #ffd25acc,0 12px 28px #000c}
.pkv .go{position:absolute;left:50%;bottom:6vh;translate:-50% 0;z-index:13;padding:.6em 1.6em;font:600 clamp(13px,2.2vh,18px) Cinzel,serif;letter-spacing:.08em;color:#f3e2b0;background:#6a4210;border:1px solid #ffd25a;border-radius:9px;cursor:pointer;animation:fcin .8s .9s both}.pkv .go:hover{background:#8a5a18}
.pkv .sk{position:absolute;right:2vw;top:2vh;padding:.4em 1em;font:600 clamp(12px,2vh,17px) Cinzel,serif;letter-spacing:.08em;color:#f3e2b0;background:#1a1008dd;border:1px solid #c9a24a;border-radius:9px;cursor:pointer;z-index:40}.pkv .sk:hover{background:#3a2410}
.apd{position:fixed;inset:0;z-index:30;background:#000c;display:flex;align-items:center;justify-content:center;padding:12px}
.apd .apb{display:flex;flex-direction:column;align-items:center;gap:12px;max-height:100%}
.apd img{height:min(62vh,560px);aspect-ratio:2/3;border-radius:10px;box-shadow:0 0 40px #000,0 0 30px #d8b45a55;display:block;animation:apin .3s ease-out}
@keyframes apin{from{transform:scale(.8);opacity:0}}
.apd .apq{text-align:center;font:600 17px Inter,sans-serif;color:#f3e2b0;line-height:1.5;max-width:min(520px,92vw)}.apd .apq small{display:block;opacity:.7;font-weight:400;font-size:13px}
.apd .apr{display:flex;gap:12px}.apd button{font:700 15px Inter,sans-serif;padding:9px 22px;border-radius:9px;cursor:pointer;color:#f3e2b0;background:#2a1c10;border:1px solid #c9a24a}.apd button.si{background:#8a2218;border-color:#ff9a8a;color:#fff}.apd button:hover{filter:brightness(1.25)}
.apx{position:fixed;z-index:40;pointer-events:none}.apx .apf{position:absolute;inset:-30%;border-radius:50%;background:radial-gradient(circle closest-side,#fff 0,#ffd27a 28%,#ff6a1a 58%,#0000 100%)}
.apd.az img{height:min(46vh,500px)}.apd.az .apb{gap:8px}.apd .apn{width:min(560px,94vw);max-height:36vh;overflow:auto;padding:10px 16px;border-radius:12px;background:#120c08e8;border:1px solid #c9a24a88;color:#efe6d2;font:14px/1.45 Inter,sans-serif;text-align:left}
.apd .apn h4{margin:0 0 2px;font:700 18px Cinzel,serif;letter-spacing:.06em;color:#e8c868}.apd .apn .ast{font-weight:700;color:#f3e2b0;margin-bottom:4px}.apd .apn .al{font:700 11px Cinzel,serif;letter-spacing:.14em;color:#c9a24a;margin:8px 0 2px}.apd .apn .at{opacity:.92}
`;document.head.appendChild(st)}

  // ---------- el libro ----------
  let ov=null;
  function open(onClose,opts){
    if(ov)return;opts=opts||null;const ro=!!(opts&&opts.data),P=pages(),d=ro?opts.data:load(),key2p={};P.forEach((p,i)=>p.list.forEach(t=>key2p[key(t,p.f)]=i));
    const nm=(opts&&opts.title)||(typeof accName==='function'&&accName())||'Duelista';
    const pg=(p)=>{if(!p)return'<div class="pg"></div>';const have=p.list.filter(t=>d.cards[key(t,p.f)]>0).length;
      return`<div class="pg" style="--fc:${colOf(p.f)}"><h3>${esc(fn(p.f))}</h3><div class="sb">${have} / ${p.list.length}</div><div class="gr">${p.list.map((t,i)=>{const c=d.cards[key(t,p.f)]|0;
        return`<div class="sl${c>0?' on':''}" data-k="${key(t,p.f)}" data-t="${t}" data-f="${p.f}" title="${c>0?esc(nameOf(t,p.f)):'Carta sin descubrir'}">${c>0?`<img src="${img(t,p.f)}" alt="">${c>1?`<span class="ct">×${c}</span>`:''}`:(i+1)}</div>`}).join('')}</div><div class="ft">✦ ✦ ✦</div></div>`};
    const nLv=1+Math.ceil(P.length/2);let lv='';
    for(let j=0;j<nLv;j++){let fr,bk;
      if(j===0){fr=`<div class="cov"><i>⚔</i><b>ÁLBUM<br>DE CARTAS</b><small>CONQUISTA DE CASTILLOS</small></div>`;
        bk=`<div class="cin"><b>${esc(nm)}</b><span>Cartas descubiertas</span><span id="albTot">${ro?Object.keys(d.cards).filter(k=>d.cards[k]>0).length:owned()} / ${total()}</span><span style="opacity:.55;margin-top:2vh">Pasa las hojas con ‹ › o las flechas del teclado</span></div>`}
      else{fr=pg(P[2*j-2]);bk=P[2*j-1]?pg(P[2*j-1]):`<div class="cin" style="border-radius:14px 4px 4px 14px"><b>Fin</b><span>Más cartas llegarán…</span></div>`}
      lv+=`<div class="lv" data-j="${j}"><div class="fa">${fr}</div><div class="ba">${bk}</div></div>`}
    ov=document.createElement('div');ov.className='albm';
    ov.innerHTML=`<div class="cn">${ro?`📖 ${esc((opts&&opts.hint)||'Solo lectura')}`:`🪙 <b id="albCoins">${d.coins.toLocaleString('es-ES')}</b><small>Pulsa ×2, ×3… de una repetida para destruirla (+${ALB_DUP.toLocaleString('es-ES')} 🪙)</small>`}</div><button class="xx">Cerrar ✕</button><div class="wr"><div class="bkw"><div class="bk cl"><div class="bdR"></div>${lv}</div></div>
      <button class="nv l" hidden>‹</button><button class="nv r" hidden>›</button><div class="tabs">${P.map((p,i)=>`<button data-p="${i}" style="--fc:${colOf(p.f)}">${esc(fn(p.f))}</button>`).join('')}</div></div>`;
    document.body.appendChild(ov);
    const bk=ov.querySelector('.bk'),LV=[...ov.querySelectorAll('.lv')],bL=ov.querySelector('.nv.l'),bR=ov.querySelector('.nv.r'),tabs=ov.querySelector('.tabs'),xx=ov.querySelector('.xx');
    let n=0,alive=true,busy=false,pend=ro?[]:d.pend.slice();
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const wait=async ms=>{await sleep(ms);return alive};
    const sfxp=f=>{try{sfx[f]&&sfx[f]()}catch(e){}};
    // z-index: las hojas ya giradas se apilan a la izquierda, las que faltan a la derecha
    const zfix=()=>LV.forEach((l,j)=>{l.style.zIndex=j<n?(j+1):(nLv-j+1)});
    const setN=m=>{n=Math.max(0,Math.min(nLv,m));LV.forEach((l,j)=>l.classList.toggle('f',j<n));bk.classList.toggle('cl',n===0);
      bL.hidden=n<=1;bR.hidden=n>=nLv;tabs.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',Math.floor((i+1)/2)+1===n||(i%2===0&&Math.floor(i/2)+1===n&&false)));setTimeout(zfix,500);pageSnd()};
    zfix();
    const flip=async dir=>{if(busy)return;busy=true;const m=n+dir;if(m<0||m>nLv){busy=false;return}if(dir>0)LV[n].style.zIndex=nLv+5;else LV[n-1].style.zIndex=nLv+5;setN(m);await wait(1000);busy=false};
    const toN=async(target,fast)=>{while(alive&&n!==target&&!(n===nLv&&target>nLv)){const dir=target>n?1:-1;const m=n+dir;if(m<0||m>nLv)break;
      if(dir>0)LV[n].style.zIndex=nLv+5;else LV[n-1].style.zIndex=nLv+5;setN(m);if(!await wait(fast?450:900))return}};
    const pageN=p=>Math.floor((p+1)/2)+1;
    bR.onclick=()=>{if(!pend.length)flip(1)};bL.onclick=()=>{if(!pend.length)flip(-1)};
    tabs.querySelectorAll('button').forEach(b=>b.onclick=async()=>{if(pend.length||busy)return;busy=true;await toN(pageN(+b.dataset.p),true);busy=false});
    const refreshHdr=()=>{LV.forEach(l=>l.querySelectorAll('.pg').forEach(pgEl=>{const sl=pgEl.querySelectorAll('.sl');if(!sl.length)return;const h=[...sl].filter(s=>s.classList.contains('on')).length;pgEl.querySelector('.sb').textContent=h+' / '+sl.length}));const t=ov.querySelector('#albTot');if(t)t.textContent=owned()+' / '+total()};
    const kd=e=>{if(!ov)return;if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close()}else if(e.key==='ArrowRight'){e.stopPropagation();if(!pend.length)flip(1)}else if(e.key==='ArrowLeft'){e.stopPropagation();if(!pend.length)flip(-1)}};
    addEventListener('keydown',kd,true);
    function close(){if(!ov)return;alive=false;
      if(!ro){for(const z of pend){d.cards[key(z.t,z.sk)]=(d.cards[key(z.t,z.sk)]||0)+1}d.pend=[];save()}   // si cierras a mitad, el resto se guarda igual
      removeEventListener('keydown',kd,true);ov.remove();ov=null;if(typeof onClose==='function')onClose()}
    xx.onclick=close;
    if(ro&&opts.pick)ov.addEventListener('click',e=>{const sl=e.target.closest&&e.target.closest('.sl.on');if(!sl||pend.length)return;opts.pick(sl.dataset.t,sl.dataset.f,sl);sl.classList.add('pop');setTimeout(()=>sl.classList.remove('pop'),500)});
    // destruir repetidas: se pulsa la etiqueta ×N → sale la carta en grande y pregunta; si dices que sí, estalla en pedazos
    {let dlg=null;
      const boom=(im,done)=>{const r=im.getBoundingClientRect(),W=r.width,H=r.height,nC=4,nR=5,wrap=document.createElement('div');wrap.className='apx';
        wrap.style.cssText=`left:${r.left}px;top:${r.top}px;width:${W}px;height:${H}px`;
        const fl=document.createElement('div');fl.className='apf';wrap.appendChild(fl);
        for(let a=0;a<nC;a++)for(let b=0;b<nR;b++){const q=document.createElement('div'),dx=(a+.5-nC/2)/nC,dy=(b+.5-nR/2)/nR;
          q.style.cssText=`position:absolute;left:${a*W/nC}px;top:${b*H/nR}px;width:${W/nC+.5}px;height:${H/nR+.5}px;background:url(${im.src}) -${a*W/nC}px -${b*H/nR}px/${W}px ${H}px`;wrap.appendChild(q);
          q.animate([{transform:'none',opacity:1},{transform:`translate(${dx*W*2.6+(Math.random()-.5)*90}px,${dy*H*2.6-60+Math.random()*80}px) rotate(${(Math.random()-.5)*540}deg) scale(.25)`,opacity:0}],{duration:850+Math.random()*450,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'})}
        fl.animate([{opacity:.95,transform:'scale(.4)'},{opacity:0,transform:'scale(2.4)'}],{duration:650,easing:'ease-out',fill:'forwards'});
        ov.appendChild(wrap);im.style.visibility='hidden';sfxp('boom');setTimeout(()=>{wrap.remove();done()},1350)};
      ov.addEventListener('click',e=>{const ct=e.target.closest&&e.target.closest('.ct');if(ro||!ct||pend.length||dlg)return;const sl=ct.closest('.sl'),k=sl.dataset.k,c=d.cards[k]|0;if(c<2)return;
        const tt=sl.dataset.t,ff=sl.dataset.f;dlg=document.createElement('div');dlg.className='apd';
        dlg.innerHTML=`<div class="apb"><img src="${imgHi(tt,ff,640)}" alt=""><div class="apq"><b>${esc(nameOf(tt,ff))}</b> (×${c})<br>¿Realmente quieres destruir esta carta por <b>${ALB_DUP.toLocaleString('es-ES')} 🪙</b>?<small>Te quedarás con ${c-1}</small></div><div class="apr"><button class="no">No</button><button class="si">Sí, destruir</button></div></div>`;
        ov.appendChild(dlg);sfxp('select');
        const off=()=>{dlg.remove();dlg=null};
        dlg.querySelector('.no').onclick=off;dlg.addEventListener('click',e2=>{if(e2.target===dlg)off()});
        dlg.querySelector('.si').onclick=()=>{const im=dlg.querySelector('img');dlg.querySelector('.apq').style.visibility='hidden';dlg.querySelector('.apr').style.visibility='hidden';
          boom(im,()=>{off();if((d.cards[k]|0)<2)return;d.cards[k]--;d.coins+=ALB_DUP;save();const nc=d.cards[k];
            if(nc>1)ct.textContent='×'+nc;else ct.remove();
            sl.classList.add('pop');setTimeout(()=>sl.classList.remove('pop'),700);ov.querySelector('#albCoins').textContent=d.coins.toLocaleString('es-ES');sfxp('reveal')})}})}
    // clic en una carta: se abre en grande con su ficha debajo (ataque, vida, habilidades, movimiento)
    {let zd=null;ov.addEventListener('click',e=>{const sl=e.target.closest&&e.target.closest('.sl.on');if(!sl||e.target.closest('.ct')||pend.length||zd||(ro&&opts&&opts.pick))return;
      const t=sl.dataset.t,f=sl.dataset.f,col=f==='sal'?'blue':f;let st='',ab='',mv='';
      try{st=t==='B'?'Runa fija':t==='F'?'♥ 30':`⚔ ${T[t].r} &nbsp;·&nbsp; ♥ ${T[t].hp}`}catch(_){}
      try{ab=DESC2(t,col)}catch(_){}try{mv=MOVE(t)}catch(_){}
      zd=document.createElement('div');zd.className='apd az';
      zd.innerHTML=`<div class="apb"><img src="${imgHi(t,f,640)}" alt=""><div class="apn"><h4>${esc(nameOf(t,f))}</h4>${st?`<div class="ast">${st}</div>`:''}${ab?`<div class="al">Habilidades</div><div class="at">${ab}</div>`:''}${mv?`<div class="al">Movimiento</div><div class="at">${mv}.</div>`:''}</div></div>`;
      ov.appendChild(zd);sfxp('select');const off=()=>{zd.remove();zd=null};zd.addEventListener('click',e2=>{if(!e2.target.closest('.apn'))off()});
      const kk=e3=>{if(e3.key==='Escape'&&zd){e3.stopPropagation();e3.preventDefault();off()}};window.addEventListener('keydown',kk,true);const mo=new MutationObserver(()=>{if(!zd){window.removeEventListener('keydown',kk,true);mo.disconnect()}});mo.observe(ov,{childList:true})})}
    // ---- secuencia: cae el libro, se abre, y si hay cartas nuevas se colocan ----
    (async()=>{
      if(!await wait(1500))return;
      setN(1);if(!await wait(1300))return;
      if(!pend.length){if(ro&&opts&&opts.mine){const fp=P.findIndex(q=>q.list.some(t=>(d.cards[key(t,q.f)]|0)>0));if(fp>0){busy=true;await toN(pageN(fp),true);busy=false}}
        tabs.classList.add('on');bL.hidden=n<=1;bR.hidden=false;return}
      pend.sort((a,b)=>(key2p[key(a.t,a.sk)]??99)-(key2p[key(b.t,b.sk)]??99));   // se colocan por orden de página
      // pila de cartas nuevas abajo
      const pile=document.createElement('div');pile.className='pile';ov.appendChild(pile);
      const lbl=document.createElement('div');lbl.className='pn';ov.appendChild(lbl);
      const cardsEl=pend.map((z,i)=>{const e=document.createElement('div');e.className='apc';const w=innerHeight*.8*.2;
        e.style.left=(innerWidth/2-w/2+(i-(pend.length-1)/2)*4)+'px';e.style.bottom=(2.5+(pend.length-i)*.25)+'vh';e.style.transform=`rotate(${(i%5-2)*2.2}deg)`;e.innerHTML=`<img src="${img(z.t,z.sk)}" alt="">`;
        e.style.zIndex=10+pend.length-i;e.style.opacity='0';e.style.transition='opacity .4s '+(i*.07)+'s';ov.appendChild(e);requestAnimationFrame(()=>e.style.opacity='1');return e});
      lbl.textContent=`${pend.length} carta${pend.length>1?'s':''} nueva${pend.length>1?'s':''}`;sfxp('reveal');
      if(!await wait(1300))return;
      bL.hidden=true;bR.hidden=true;
      for(let i=0;i<cardsEl.length;i++){const z=pend[0],k=key(z.t,z.sk),el=cardsEl[i],p=key2p[k];
        if(p==null){pend.shift();el.remove();continue}
        await toN(pageN(p));if(!alive)return;
        const slot=ov.querySelector(`.sl[data-k="${k}"]`);if(!slot)continue;
        if(!await wait(250))return;slot.classList.add('tg');
        // vuelo de la carta hasta su hueco
        const r0=el.getBoundingClientRect(),r1=slot.getBoundingClientRect();
        el.style.transition='none';el.style.bottom='auto';el.style.left=r0.left+'px';el.style.top=r0.top+'px';el.style.width=r0.width+'px';el.style.height=r0.height+'px';el.style.transform=`rotate(${(i%5-2)*2.2}deg)`;el.style.zIndex=20;void el.offsetWidth;
        el.style.transition='left .95s cubic-bezier(.3,.7,.2,1),top .95s cubic-bezier(.3,.7,.2,1),width .95s cubic-bezier(.3,.7,.2,1),height .95s cubic-bezier(.3,.7,.2,1),transform .95s,box-shadow .6s';
        el.style.left=r1.left+'px';el.style.top=r1.top+'px';el.style.width=r1.width+'px';el.style.height=r1.height+'px';el.style.transform='rotate(0deg)';
        if(!await wait(1000))return;
        // se coloca
        const c=(d.cards[k]||0)+1;d.cards[k]=c;pend.shift();d.pend=pend.slice();save();
        slot.classList.remove('tg');slot.classList.add('on','pop');slot.style.setProperty('--fc',colOf(z.sk));
        slot.innerHTML=`<img src="${img(z.t,z.sk)}" alt="">${c>1?`<span class="ct">×${c}</span>`:''}`;slot.title=nameOf(z.t,z.sk);
        el.remove();refreshHdr();sfxp('reveal');
        lbl.textContent=pend.length?`${pend.length} carta${pend.length>1?'s':''} nueva${pend.length>1?'s':''}`:'';
        if(!await wait(450))return}
      lbl.remove();pile.remove();tabs.classList.add('on');bL.hidden=n<=1;bR.hidden=n>=nLv;
    })();
  }

  // ---------- apertura del sobre: portada de una facción, se corta la parte de arriba, las cartas salen de espaldas y se miran de una en una ----------
  const hi={};const imgHi=(t,f,mw)=>{mw=mw||640;const k=t+'|'+f+'|'+mw;if(hi[k])return hi[k];try{const col=f==='sal'?'blue':f,cv=document.createElement('canvas');const im=faceTex(t,col,undefined,advFr(col)).image,W=Math.min(im.width||512,mw),H=Math.round(W*1.5);cv.width=W;cv.height=H;cv.getContext('2d').drawImage(im,0,0,W,H);return hi[k]=cv.toDataURL('image/webp',.95)}catch(e){return img(t,f)}};
  const bk_={};const backImg=f=>{const col=f==='sal'?'blue':f;if(bk_[col])return bk_[col];try{const im=backTex(col).image,W=Math.min(im.width||512,640),H=Math.round(W*1.5),cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(im,0,0,W,H);return bk_[col]=cv.toDataURL('image/webp',.95)}catch(e){return''}};
  const PCOV=['blue','red','pac','drg','alb','tox'],PCOL={blue:'#2a7bff',red:'#ff3a2a',pac:'#b0002e',drg:'#8a2be2',alb:'#ffc83a',tox:'#5aff2a'};
  function pack(cards,done){const d=load(),v=document.createElement('div');v.className='pkv';try{const a2=ac();if(a2&&!WAVB.Abrir_sobre_sonido&&!WAVL.Abrir_sobre_sonido){WAVL.Abrir_sobre_sonido=1;fetch('sfx/Abrir_sobre_sonido.wav').then(r=>r.arrayBuffer()).then(b=>a2.decodeAudioData(b)).then(x=>{WAVB.Abrir_sobre_sonido=x}).catch(()=>{WAVL.Abrir_sobre_sonido=0})}}catch(e){}
    const cov=PCOV[Math.floor(Math.random()*PCOV.length)];
    v.innerHTML=`<button class="sk" hidden>Saltar ›</button><div class="fl"></div><div class="pk" style="--pi:url(ui/portada_${cov}.webp);--pc:${PCOL[cov]}"><div class="pb"></div><div class="pt"></div><div class="cz"><div class="sli"></div></div></div><div class="pkh">Desliza el ratón por la línea de arriba para cortar el sobre ✂</div><div class="dk"></div>`;
    document.body.appendChild(v);const pk=v.querySelector('.pk'),cz=v.querySelector('.cz'),sli=v.querySelector('.sli'),hint=v.querySelector('.pkh'),dk=v.querySelector('.dk'),fl=v.querySelector('.fl');
    let alive=true,opened=false,cur=0;const sfxp=f=>{try{sfx[f]&&sfx[f]()}catch(e){}};
    const end=()=>{if(!alive)return;alive=false;removeEventListener('keydown',kd,true);v.remove();done&&done()};
    const kd=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();end()}else if(e.key==='Enter'||e.key===' '){e.stopPropagation();e.preventDefault();if(!opened)tear();else if(cur===99)end();else step()}};addEventListener('keydown',kd,true);
    const isRare=t=>{try{return t==='F'||t==='B'||ISLEG(t)}catch(e){return false}};
    // deck: 5 cartas apiladas, solo se ve la de delante (de las otras, el relieve)
    const els=cards.map((z,i)=>{const isNew=!(d.cards[key(z.t,z.sk)]>0)&&!cards.slice(0,i).some(q=>q.t===z.t&&q.sk===z.sk);
      const c=document.createElement('div');c.className='cd'+(isRare(z.t)?' rare':'');c.style.setProperty('--i',i);
      c.innerHTML=`<div class="ci"><div class="cb"><img src="${backImg(z.sk)}" alt=""></div><div class="cf"><img src="${imgHi(z.t,z.sk)}" alt=""></div></div>${isNew?'<span class="nw">¡NUEVA!</span>':''}<span class="nm">${esc(nameOf(z.t,z.sk))}</span>`;
      c.onclick=()=>{if(c.classList.contains('cur'))step()};return c});
    function tear(){if(opened)return;opened=true;sli.style.transition='width .25s';sli.style.left='3%';sli.style.width='94%';wavSnd('Abrir_sobre_sonido','ui');
      setTimeout(()=>{if(!alive)return;pk.style.animation='none';pk.classList.add('op');fl.classList.add('on');sfxp('reveal');cz.style.display='none';hint.textContent='';
        setTimeout(()=>{if(!alive)return;els.forEach(e=>dk.appendChild(e));els[0].classList.add('cur');hint.style.animation='none';pk.classList.add('gone');
          setTimeout(()=>{if(alive){hint.textContent=`Pulsa la carta para girarla · 1 de ${cards.length}`;v.querySelector('.sk').hidden=false}},1400)},650)},320)}
    function step(){const c=els[cur];if(!c)return;
      if(!c.classList.contains('fp')){c.classList.add('fp');sfxp(c.classList.contains('rare')?'reveal':'select');hint.textContent=cur<cards.length-1?'Pulsa otra vez para ver la siguiente':'Pulsa otra vez para guardarlas en el álbum 📖';return}
      c.style.animation='none';void c.offsetWidth;c.classList.add('out');sfxp('select');cur++;
      els.forEach((e,i)=>{if(i>=cur){e.style.setProperty('--i',i-cur);e.style.animation='none'}});
      if(cur>=cards.length){hint.textContent='';setTimeout(summary,600);return}
      els[cur].classList.add('cur');hint.textContent=`Pulsa la carta para girarla · ${cur+1} de ${cards.length}`}
    // al terminar: las 5 cartas juntas, y luego se guardan en el álbum
    function summary(){if(!alive)return;dk.remove();const row=document.createElement('div');row.className='fin';
      row.innerHTML=cards.map((z,i)=>`<div class="fc${isRare(z.t)?' rare':''}" style="animation-delay:${i*.14}s"><img src="${imgHi(z.t,z.sk)}" alt=""><span>${esc(nameOf(z.t,z.sk))}</span></div>`).join('');
      v.appendChild(row);sfxp('reveal');hint.style.animation='none';hint.style.bottom='auto';hint.style.top='7vh';hint.style.fontSize='clamp(16px,3.2vh,26px)';hint.textContent='¡Estas son tus cartas!';
      const b=document.createElement('button');b.className='go';b.textContent='Guardar en el álbum 📖';b.onclick=end;v.appendChild(b);v.querySelector('.sk').hidden=true;
      opened=true;els.length=0;cur=99;const ks=kd;}
    // cortar: se desliza el ratón de un lado a otro por la línea de arriba (un clic también vale)
    {let down=false,x0=0,mn=0,mx=0,moved=0;const R=()=>pk.getBoundingClientRect();
      cz.onpointerdown=e=>{if(opened)return;down=true;x0=mn=mx=e.clientX;moved=0;try{cz.setPointerCapture(e.pointerId)}catch(_){}sli.style.transition='none';e.preventDefault()};
      cz.onpointermove=e=>{if(!down||opened)return;mn=Math.min(mn,e.clientX);mx=Math.max(mx,e.clientX);moved=Math.max(moved,mx-mn);const r=R();sli.style.left=Math.max(0,(mn-r.left)/r.width*100*1.06)+'%';sli.style.width=Math.min(100,(mx-mn)/r.width*100*1.06)+'%';
        if((mx-mn)/r.width>.82)tear()};
      cz.onpointerup=cz.onpointercancel=()=>{if(!down)return;down=false;if(opened)return;if(moved<6)return tear();sli.style.transition='width .3s';sli.style.width='0%'}}
    v.querySelector('.sk').onclick=end}
  const count=(t,sk)=>{const d=load(),k=key(t,sk);return(d.cards[k]|0)+d.pend.filter(z=>z.t===t&&z.sk===sk).length};
  // lo que tienes de verdad para tradear: el álbum + las cartas nuevas que aún no has colocado
  const avail=()=>{const d=load(),c={...d.cards};d.pend.forEach(z=>{const k=key(z.t,z.sk);c[k]=(c[k]||0)+1});return{cards:c,coins:d.coins,pend:[]}};
  function take(a){const d=load();for(const z of a){const k=key(z.t,z.sk);if((d.cards[k]||0)>0)d.cards[k]--;else{const i=d.pend.findIndex(x=>x.t===z.t&&x.sk===z.sk);if(i>=0)d.pend.splice(i,1)}}save()}
  return{open,pack,buy,count,avail,take,img,nameOf,coins,addCoins,addCards,owned,total,load,pending:()=>load().pend.length,cost:ALB_PACK};
})();

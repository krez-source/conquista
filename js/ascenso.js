// ===================== MODO «ASCENSO AL CASTILLO» =====================
// Botón del menú de inicio (entre «Dos jugadores en este PC» y «Derrotar al Boss») → ascOpen().
// 1) Eliges facción (o uno de tus mazos de Mi Deck Legacy). 2) Eliges 6 unidades: 1 legendaria y 5 normales (sin orbe ni runa).
// 3) Mapa de la torre: salas por pisos con caminos que se ramifican; desde una sala solo puedes ir a las que están unidas por arriba.
// Salas (siempre tablero 8×8): Combate (solo normales), Élite (legendarias y normales; al ganar, un beneficio), Hoguera (cura a todas),
// Cofre (eliges 1 beneficio: +1 daño, +1 vida máxima o +1 movimiento, para todo el grupo y para siempre), Mercader (una unidad más, máx. 8)
// y arriba el Gran Boss: la Gárgola Ancestral del modo «Derrotar al Boss» (JEFM).
// La vida de cada unidad se guarda entre salas; la que cae en combate se pierde. Si pierdes un combate se acaba el ascenso.
// Los combates usan el tablero del modo Rápido ('rapid') y el Boss el de «Derrotar al Boss» ('jefe'): si el que está cargado no es
// el que toca, se guarda lgc:board, se apunta la sala en sessionStorage 'lgc:ascgo' y se recarga (el anterior se guarda en 'lgc:ascprev').
// Beneficios en combate: se suben T[t].hp y T[t].r de los tipos de tus unidades mientras dura (los enemigos nunca usan esos mismos
// códigos) y el movimiento con 'moves' envuelto (p.esc). Partida guardada en localStorage 'lgc:asc' (PREFK). Se carga después de jefe.js.
const ASC_PISOS=12,ASC_COLS=7,ASC_CAMINOS=6,ASC_LEG=1,ASC_NOR=5,ASC_MAX=8,ASC_KEY='lgc:asc';
PREFK.push(ASC_KEY);
// tipos de sala: nombre, icono, color y qué es
const ASC_SALA={
  cmb:{n:'Combate',i:'⚔️',c:'#c9b48a',d:'Enemigos normales de la torre. Gánales para seguir subiendo.'},
  eli:{n:'Élite',i:'💀',c:'#ff6a4a',d:'Legendarias y normales enemigas. Si ganas, eliges un beneficio.'},
  fue:{n:'Hoguera',i:'🔥',c:'#ffb040',d:'Descansa: todas tus unidades recuperan la vida.'},
  cof:{n:'Cofre',i:'🧰',c:'#f3d27e',d:'Elige un beneficio para el resto del ascenso.'},
  mer:{n:'Mercader',i:'⚖️',c:'#7fd0ff',d:`Añade una unidad a tu grupo (máximo ${ASC_MAX}).`},
  bos:{n:'Gran Boss',i:'👑',c:'#ff3a2a',d:'La Gárgola Ancestral te espera en la cima.'}};
const ASC_LEYENDA=['cmb','eli','fue','cof','mer','bos'];
const ASC_BEN={atk:{n:'+1 de daño',i:'⚔️',d:'Todas tus unidades hacen 1 más de daño.'},hp:{n:'+1 de vida',i:'❤️',d:'Todas tus unidades tienen 1 más de vida máxima (y se curan 1).'},mv:{n:'+1 de movimiento',i:'👣',d:'Todas tus unidades se mueven 1 casilla más por turno.'}};
const ascEsc=s=>String(s==null?'':s).replace(/[<>&"`]/g,'');
function ascLoad(){try{const a=JSON.parse(localStorage.getItem(ASC_KEY));if(!(a&&a.v===1&&a.map&&Array.isArray(a.units)))return null;
  for(const k in a.map.nodes)if(a.map.nodes[k].k==='mis')a.map.nodes[k].k='cmb';   // el Misterio ya no existe
  a.ben=a.ben||{atk:0,hp:0,mv:0};a.foes=a.foes||{};return a}catch(e){return null}}
function ascSave(a){try{if(a)localStorage.setItem(ASC_KEY,JSON.stringify(a));else localStorage.removeItem(ASC_KEY)}catch(e){}}
function ascSfx(){try{sfxp('select')}catch(e){}}
function ascOv(cls){document.querySelectorAll('.ascov').forEach(o=>o.remove());ascCss();const ov=document.createElement('div');ov.className='ascov pe '+(cls||'');document.body.appendChild(ov);return ov}
const ascFacN=f=>f==='cas'?'Aliados del castillo':(FACS.find(z=>z[0]===f)||[])[1]||f;
// vida máxima de una unidad (con el beneficio) y vida actual (null = llena)
const ascMax=(a,u)=>T[u.t].hp+ascB(a,'hp')-(ASCB&&ASCB.boost?ascB(a,'hp'):0);
const ascHp=(a,u)=>u.hp==null?ascMax(a,u):Math.min(u.hp,ascMax(a,u));
// tablero de vuelta a como estaba antes del ascenso (para los otros modos)
function ascDentro(k){try{if(k==null)localStorage.removeItem('lgc:ascin');else localStorage.setItem('lgc:ascin',k)}catch(e){}}
function ascRestoreBoard(){ascDentro(null);ENT_SOLO=false;try{const p=localStorage.getItem('lgc:ascprev');if(p!=null){localStorage.setItem('lgc:board',p);localStorage.removeItem('lgc:ascprev')}}catch(e){}}
// ---------- estilos (van aquí para que el modo esté en un solo archivo) ----------
function ascCss(){if(document.getElementById('ascCss'))return;const s=document.createElement('style');s.id='ascCss';s.textContent=`
.ascov{position:fixed;inset:0;z-index:50;background:radial-gradient(ellipse at 50% 0%,#2a2016 0%,#0d0b0a 70%);color:var(--ink);display:flex;flex-direction:column;align-items:center;overflow:auto}
.ascov.dim{background:#000c;justify-content:center}
.ascposter{position:fixed;left:2vw;top:50%;transform:translateY(-50%);height:88vh;aspect-ratio:640/1138;object-fit:cover;border-radius:14px;border:2px solid #b8902e;box-shadow:0 0 40px #000,0 0 24px #4a8cff55;pointer-events:none;z-index:1}
.ascov.hasposter{padding-left:calc(2vw + 49.5vh + 18px)}
@media (max-width:1250px){.ascposter{display:none}.ascov.hasposter{padding-left:0}}
.asch{font-family:var(--display);letter-spacing:.06em;margin:18px 0 2px;font-size:clamp(22px,3vw,34px);color:#f3d27e;text-shadow:0 2px 12px #000}
.ascs{opacity:.75;font-size:14px;margin-bottom:14px;text-align:center;padding:0 16px}
.ascfg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;width:min(1000px,94vw)}
.ascf{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px;border-radius:12px;background:#140f18cc;border:2px solid #b8902e44;color:var(--ink);cursor:pointer}
.ascf img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:8px;background:#000}
.ascf b{font-size:13px;text-align:center}.ascf small{font-size:11px;opacity:.7;font-weight:500;text-align:center}
.ascf.on{border-color:var(--fc,#f3d27e);box-shadow:0 0 18px var(--fc,#f3d27e)}
.ascf:disabled{opacity:.35;cursor:not-allowed}
.ascbar{display:flex;gap:10px;justify-content:center;margin:16px 0 22px;flex-wrap:wrap}
.ascslots{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:4px 0 6px}
.ascslot{width:92px;height:128px;border-radius:9px;border:2px dashed #b8902e66;display:flex;align-items:center;justify-content:center;position:relative;background:#0006;font-size:11px;opacity:.9;text-align:center;padding:4px;box-sizing:border-box;cursor:pointer}
.ascslot.leg{border-color:#ffc83a}.ascslot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:7px}
.ascslot i{position:absolute;top:-8px;right:-8px;width:22px;height:22px;border-radius:50%;background:#a01818;color:#fff;font-style:normal;font-weight:700;display:flex;align-items:center;justify-content:center;z-index:2;font-size:13px}
.asclab{font-family:var(--display);color:#f3d27e;margin:14px 0 6px;font-size:16px;letter-spacing:.08em;width:min(1000px,94vw)}
.asccg{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;width:min(1000px,94vw)}
.ascc{position:relative;padding:5px;border-radius:10px;background:#140f18cc;border:2px solid #ffffff14;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:4px;align-items:center}
.ascc img{width:100%;aspect-ratio:640/843;object-fit:cover;border-radius:6px;background:#000}
.ascc b{font-size:11.5px;line-height:1.2;text-align:center}.ascc small{font-size:11px;opacity:.75;font-weight:600}
.ascc em{position:absolute;top:8px;left:8px;background:#000c;border-radius:6px;padding:1px 6px;font-style:normal;font-size:12px;color:#f3d27e}
.ascc:disabled{opacity:.35;cursor:not-allowed}.ascc.leg{border-color:#ffc83a88}
.ascmsg{min-height:20px;color:#ff8a6a;font-size:13px;text-align:center;margin-top:6px}
.asctop{position:sticky;top:0;z-index:3;width:100%;display:flex;align-items:center;gap:14px;padding:10px 18px;box-sizing:border-box;background:linear-gradient(180deg,#0d0b0af2,#0d0b0ab0);border-bottom:1px solid #b8902e44;flex-wrap:wrap}
.asctop h2{font-family:var(--display);color:#f3d27e;margin:0;font-size:20px;letter-spacing:.06em}
.asctop .u{display:flex;gap:6px;flex:1;justify-content:center;flex-wrap:wrap}
.ascu{position:relative;width:42px}.ascu img{width:42px;height:55px;object-fit:cover;border-radius:5px;border:1px solid #b8902e88;display:block}
.ascu.leg img{border-color:#ffc83a;box-shadow:0 0 8px #ffc83a88}
.ascu .hb{height:4px;border-radius:2px;background:#400;margin-top:2px;overflow:hidden}.ascu .hb i{display:block;height:100%;background:#4fd06a}
.ascu small{position:absolute;top:1px;right:2px;font-size:10px;font-weight:800;text-shadow:0 1px 2px #000,0 0 3px #000}
.asctop .p{font-size:13px;opacity:.85;display:flex;flex-direction:column;gap:2px}
.ascmap{position:relative;margin:10px auto 40px;flex:none}
.ascmap svg{display:block}
.ascleg{position:fixed;right:16px;top:50%;transform:translateY(-50%);z-index:4;background:#140f18e6;border:1px solid #b8902e66;border-radius:12px;padding:10px 14px;font-size:13px;display:flex;flex-direction:column;gap:6px}
.ascleg b{font-family:var(--display);color:#f3d27e;text-align:center;margin-bottom:2px}.ascleg span{display:flex;gap:8px;align-items:center}
@media (max-width:1000px){.ascleg{display:none}}
.ascnode{cursor:default}.ascnode.av{cursor:pointer}
.ascnode.av .ring{animation:ascpulse 1.3s ease-in-out infinite}
.ascnode.av:hover{filter:brightness(1.3)}.ascnode .aura{animation:ascaura 2.4s ease-in-out infinite}@keyframes ascaura{50%{opacity:.55}}
@keyframes ascpulse{0%,100%{stroke-opacity:.95;stroke-width:3}50%{stroke-opacity:.25;stroke-width:7}}
.ascroom{width:min(560px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box;border-radius:18px;padding:24px 22px;text-align:center;display:flex;flex-direction:column;gap:12px}
.ascroom .ic{font-size:60px;line-height:1}.ascroom h2{font-family:var(--display);margin:0;color:#f3d27e}
.ascfoes{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.ascfoes .ascu{width:58px}.ascfoes .ascu img{width:58px;height:76px}
.ascfoes .ascu b{display:block;font-size:9.5px;line-height:1.1;margin-top:2px;opacity:.85}
.ascben{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.ascben button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:12px;background:#140f18cc;border:2px solid #b8902e66}
.ascben button:hover{border-color:#f3d27e;box-shadow:0 0 14px #f3d27e66}.ascben i{font-style:normal;font-size:34px}.ascben small{font-weight:500;opacity:.8;font-size:11.5px}
.ascmer{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
body.ascfight #again{display:none!important}
.ascwal{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;font-size:15px;margin:2px 0 6px}.ascwal span{background:#140f18cc;border:1px solid #b8902e66;border-radius:20px;padding:5px 14px}.ascwal b{color:#f3d27e}
.ascrow{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.ascrow button{flex:1;min-width:150px}
.ascups{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;width:min(1000px,94vw)}
.ascup{display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px;border-radius:12px;background:#140f18cc;border:2px solid #b8902e55;text-align:center}
.ascup i{font-style:normal;font-size:30px}.ascup b{font-family:var(--display);color:#f3d27e;font-size:16px}.ascup .lv{font-size:18px;font-weight:800}.ascup small{opacity:.75;font-size:11.5px;min-height:28px}
.ascup .pips{display:flex;gap:4px}.ascup .pips em{width:16px;height:8px;border-radius:3px;background:#2a2218;border:1px solid #b8902e66}.ascup .pips em.on{background:#f3d27e;box-shadow:0 0 6px #f3d27e}
.ascup button:disabled{opacity:.45;cursor:not-allowed}
.ascgan{color:#9fe0ff;font-size:14px}.ascgan b{color:#f3d27e}
.ascfacs{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:10px;width:min(1000px,94vw);margin:6px 0}
.ascfac{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border-radius:12px;background:#140f18cc;border:2px solid #b8902e44;color:var(--ink);cursor:pointer}
.ascfac img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:8px;background:#000}.ascfac b{font-size:12px;text-align:center}.ascfac small{font-size:11px;opacity:.85}
.ascfac.on{border-color:var(--fc,#f3d27e);box-shadow:0 0 16px var(--fc,#f3d27e)}
.ascfac.lock img{filter:grayscale(1) brightness(.45)}.ascfac.cas small{color:#ffc83a}
.asccas{display:flex;gap:14px;align-items:center;width:min(760px,94vw);padding:12px;border-radius:14px;background:#140f18e6;border:2px solid #ffc83a88;margin:6px 0;text-align:left}.asccas img{width:110px;border-radius:10px;border:2px solid #b8902e;flex:none}.asccas b{display:block;font-family:var(--display);color:#f3d27e;font-size:18px;margin-bottom:4px}.asccas span{font-size:13px;opacity:.9}.asccas span b{display:inline;font-size:inherit;font-family:inherit}.ascfac.lock b{opacity:.6}
.asclock{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 18px;margin:8px 0;border-radius:14px;background:#140f18e6;border:2px solid #b8902e88;text-align:center;width:min(640px,92vw)}.asclock b{font-family:var(--display);color:#f3d27e;font-size:18px}.asclock span{opacity:.8;font-size:13px}.asclock small{color:#ff9a7a}
.ascsure{position:fixed;inset:0;z-index:9600;display:flex;align-items:center;justify-content:center;background:#000a}.ascsure .box{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 22px;border-radius:16px;background:#140f18f5;border:2px solid #b8902e;box-shadow:0 10px 40px #000;max-width:min(420px,92vw);text-align:center;color:var(--ink,#efe6d2)}.ascsure img{height:min(34vh,260px);border-radius:10px}.ascsure b{font-family:var(--display);color:#f3d27e;font-size:19px}.ascsure span{font-size:13.5px;opacity:.9}.ascsure .cost b{font-size:17px}.ascsure .bt{display:flex;gap:10px;margin-top:6px}
.ascoff{filter:grayscale(1) brightness(.55)}.ascc[data-off]{opacity:.38;cursor:not-allowed}
#asctip{position:fixed;z-index:9500;display:none;gap:12px;padding:12px;border-radius:14px;background:#120d10f2;border:2px solid #b8902e;box-shadow:0 10px 40px #000,0 0 20px #b8902e44;pointer-events:none;max-width:min(560px,94vw);color:var(--ink,#efe6d2)}
#asctip.on{display:flex}#asctip img{width:210px;aspect-ratio:640/843;object-fit:cover;border-radius:10px;flex:none;background:#000}
#asctip .tx{display:flex;flex-direction:column;gap:4px;min-width:0;max-height:min(420px,80vh);overflow:hidden}#asctip h3{margin:0;font-family:var(--display);color:#f3d27e;font-size:18px}#asctip .st{font-size:13px;opacity:.85}
#asctip .ab{display:block;margin:4px 0}#asctip .ak{display:block;font-size:10px;letter-spacing:.1em;color:#d8b45a;text-transform:uppercase}#asctip .ab b{display:block;color:#f3d27e;font-size:13.5px}#asctip .ak b,#asctip .ab b.mp{display:inline;font-size:inherit;color:#7fd0ff}#asctip .ad{display:block;font-size:12.5px;opacity:.9;line-height:1.35}
`;document.head.appendChild(s)}
// ---------- progreso que se guarda entre ascensos: tu equipo, monedas de ascensión y mejoras ----------
// localStorage 'lgc:ascmeta' (PREFK) = {v:1, side:facción del equipo, facs:[facciones compradas], rosters:{lo|facción:[tipos]}, mon, lv:{atk,hp,mv,ap}}
// Luz y Oscuridad vienen de serie y comparten unidades (rosters.lo: mismas cartas, versión clara u oscura). Las demás facciones se compran
// en «Comprar unidades» (ASC_FACP monedas de ascensión) y traen sus 6 unidades de inicio (las equivalentes de ASC_START con facT).
// El Oro es la moneda general del juego (la del Álbum: ALBUM.coins / ALBUM.addCoins).
const ASC_MKEY='lgc:ascmeta';PREFK.push(ASC_MKEY);
const ASC_START=['G','G','R','D','Te','So'];   /* 2 Paladín, Arquero, Exorcista, Lancero y Guerrero de Luz (o sus versiones oscuras) */
const ASC_FACP=150;   /* precio de una facción nueva en monedas de ascensión (unos 3 o 4 ascensos) */
/* mejoras de «Tu equipo» (los precios son provisionales) */
const ASC_UP={atk:{n:'Fuerza',i:'⚔️',max:3,per:1,d:'+1 de daño a todas tus unidades por nivel',cost:l=>15},
  hp:{n:'Vida',i:'❤️',max:5,per:1,d:'+1 de vida máxima a todas tus unidades por nivel',cost:l=>10*(l+1)},
  mv:{n:'Movimiento',i:'👣',max:3,per:1,d:'+1 casilla de movimiento por nivel',cost:l=>15},
  ap:{n:'Acciones por turno',i:'⚡',max:2,per:1,d:'+1 punto de acción en cada turno tuyo por nivel',cost:l=>40*(l+1)}};
const ascPrice=t=>ISLEG(t)?40:15;   /* precio de una unidad en monedas de ascensión (provisional) */
const ASC_GAN={cmb:{m:2,o:250},eli:{m:5,o:600},bos:{m:20,o:2500}};   /* lo que se gana al superar una sala (provisional) */
const ascRK=f=>f==='blue'||f==='red'?'lo':f;   /* Luz y Oscuridad comparten unidades */
const ascStart=f=>ASC_START.map(t=>facT(t,f));
function ascMeta(){let m=null;try{m=JSON.parse(localStorage.getItem(ASC_MKEY))}catch(e){}
  if(!m||m.v!==1)m={v:1,side:'blue',mon:0,lv:{}};
  if(!Array.isArray(m.facs))m.facs=['blue','red'];for(const f of['blue','red'])if(!m.facs.includes(f))m.facs.push(f);
  m.rosters=m.rosters&&typeof m.rosters==='object'?m.rosters:{};
  m.ali=Array.isArray(m.ali)?m.ali.filter(t=>T[t]&&T[t].cas):[];   /* Aliados del castillo comprados (van con cualquier facción) */
  if(Array.isArray(m.roster)&&m.roster.length&&!m.rosters.lo)m.rosters.lo=m.roster;delete m.roster;   /* lo de la versión anterior */
  for(const f of m.facs){const k=ascRK(f);if(!Array.isArray(m.rosters[k])||!m.rosters[k].length)m.rosters[k]=ascStart(f)}
  if(!m.facs.includes(m.side))m.side='blue';m.mon=Math.max(0,+m.mon||0);
  /* mejoras separadas por facción: m.lvs[facción]={atk,hp,mv,ap}; las de antes (m.lv, para todas) pasan a la facción del equipo */
  m.lvs=m.lvs&&typeof m.lvs==='object'?m.lvs:{};if(m.lv&&!m.lvs[m.side])m.lvs[m.side]=m.lv;delete m.lv;
  for(const f in m.lvs){const L=m.lvs[f]||{};for(const k in ASC_UP)L[k]=Math.max(0,Math.min(ASC_UP[k].max,+L[k]||0));m.lvs[f]=L}return m}
const ascLv=(m,f)=>{f=f||m.side;if(!m.lvs[f])m.lvs[f]={atk:0,hp:0,mv:0,ap:0};return m.lvs[f]};
function ascMetaSave(m){try{localStorage.setItem(ASC_MKEY,JSON.stringify(m))}catch(e){}}
const ascRos=(m,f)=>m.rosters[ascRK(f||m.side)]||[];
const ascOro=()=>{try{return ALBUM.coins()}catch(e){return 0}};
function ascGana(sala,piso,ronda){const g=ASC_GAN[sala]||ASC_GAN.cmb,m=ascMeta(),x=1+.5*((ronda||1)-1),mon=Math.round((g.m+(sala==='cmb'?Math.floor((piso||0)/4):0))*x),oro=Math.round((g.o+(sala==='cmb'?(piso||0)*25:0))*x);
  m.mon+=mon;ascMetaSave(m);try{ALBUM.addCoins(oro)}catch(e){}return{mon,oro}}
/* bonificación total de un ascenso: la de los cofres de este ascenso + las mejoras de «Tu equipo» */
function ascB(a,k){const m=ascMeta(),L=ascLv(m,a&&a.fac);return((a&&a.ben&&a.ben[k])||0)+(L[k]||0)*(ASC_UP[k]?ASC_UP[k].per:1)}
const ascWallet=()=>{const m=ascMeta();return`<div class="ascwal"><span title="Oro: la moneda de todo el juego">🪙 <b>${ascOro().toLocaleString('es-ES')}</b> oro</span><span title="Monedas de ascensión: solo se gastan en el Ascenso al Castillo">🔷 <b>${m.mon}</b> monedas de ascensión</span></div>`};
const ascSideN=s=>ascFacN(s);
const ascFacImg=f=>typeof PORTADA!=='undefined'&&PORTADA[f]&&PORTADA[f].ok?'ui/portada_'+f+'.webp':thumb(facT('M',f),f,false);
// ---------- ficha grande al pasar el ratón por cualquier carta del modo (dibujo más grande y lo que hace) ----------
{let tip=null,cur='';
  const hide=()=>{if(tip)tip.classList.remove('on');cur=''};
  document.addEventListener('mousemove',e=>{const el=document.elementFromPoint(e.clientX,e.clientY),box=el&&el.closest&&el.closest('.ascov')&&el.closest('.ascc,.ascu,.ascslot'),im=box&&box.querySelector('img[data-lz]');
    if(!im){hide();return}const[t,f]=im.dataset.lz.split('|');if(!T[t]){hide();return}
    if(!tip){tip=document.createElement('div');tip.id='asctip';document.body.appendChild(tip)}
    if(cur!==t+'|'+f){cur=t+'|'+f;let src='',d='';try{src=bigImg(t,f)}catch(_){}if(!src)src=im.src;try{d=DESC2(t,f)}catch(_){}
      tip.innerHTML=`<img src="${src}" alt=""><div class="tx"><h3>${ascEsc(N(t,f))}</h3><div class="st">${ascEsc(ascFacN(f))}${ISLEG(t)?' · <b style="color:#ffc83a">Legendaria</b>':''} · ⚔ ${T[t].r} · ❤ ${T[t].hp}</div>${d||''}</div>`}
    tip.classList.add('on');const w=tip.offsetWidth,h=tip.offsetHeight;let x=e.clientX+18,y=e.clientY-h/2;
    if(x+w>innerWidth-8)x=e.clientX-w-18;x=Math.max(8,x);y=Math.max(8,Math.min(innerHeight-h-8,y));tip.style.left=x+'px';tip.style.top=y+'px'},{passive:true});
  document.addEventListener('mousedown',hide,true)}
/* atajo de PRUEBA (oculto): con una pantalla del Ascenso abierta, Ctrl+Mayús+M suma 20 monedas de ascensión */
addEventListener('keydown',e=>{if(!(e.ctrlKey&&e.shiftKey&&(e.key==='M'||e.key==='m')))return;const ov=document.querySelector('.ascov');if(!ov)return;e.preventDefault();
  const m=ascMeta();m.mon+=20;ascMetaSave(m);try{toast('🔷 +20 monedas de ascensión (prueba). Tienes '+m.mon+'.')}catch(_){}
  const h=(ov.querySelector('.asch')||{}).textContent||'';if(h==='Tu equipo')ascTeam();else if(h==='Comprar unidades'){const on=ov.querySelector('.ascfac.on');ascShop(on?on.dataset.fv:undefined)}
  else document.querySelectorAll('.ascwal').forEach(w=>w.outerHTML=ascWallet())});
// ---------- empezar: menú del modo ----------
function ascOpen(){const a=ascLoad(),ov=ascOv('dim');
  ov.innerHTML=`<div class="menu-card glass ascroom"><img src="ui/ascenso.webp" alt="Modo Ascenso al Castillo" style="height:min(36vh,320px);align-self:center;border-radius:10px;border:2px solid #b8902e;box-shadow:0 0 20px #4a8cff44">
    ${ascWallet()}
    ${a?`<div style="opacity:.8">Tienes un ascenso a medias · ${ascRondaTxt(a)}piso ${ascPiso(a)} de ${ASC_PISOS+1} · ${a.units.length} unidades.</div><button class="btn-gold" id="acC">Continuar ascenso</button><button id="acN">Empezar uno nuevo</button>`
      :`<button class="btn-gold" id="acN">Empezar ascenso</button>`}
    <div class="ascrow"><button id="acT">🛡️ Tu equipo</button><button id="acS">🛒 Comprar unidades</button></div>
    <button id="acTm">⏱️ Tu tiempo de ascenso</button>
    <button id="acX">Volver</button></div>`;
  ov.querySelector('#acTm').onclick=()=>{ascSfx();ascTiempo()};
  const c=ov.querySelector('#acC');if(c)c.onclick=()=>{ascSfx();ascMap()};
  {const nb=ov.querySelector('#acN');let arm=0;nb.onclick=()=>{if(a&&!arm){arm=1;nb.textContent='Se pierde el ascenso a medias · pulsa otra vez';nb.style.background='#a8281a';return}ascSfx();ascPickTeam()}}
  ov.querySelector('#acT').onclick=()=>{ascSfx();ascTeam()};
  ov.querySelector('#acS').onclick=()=>{ascSfx();ascShop()};
  ov.querySelector('#acX').onclick=()=>{ov.remove();ascRestoreBoard()}}
const ascRonda=a=>a.ronda||1,ascRondaTxt=a=>ascRonda(a)>1?`Ascenso ${ascRonda(a)} · `:'';
/* 3 ascensos: en los 2 primeros el Boss es la Gárgola; en el 3.º (el último) es Vorax, devora castillos */
const ASC_RONDAS=3,ascBossK=a=>ascRonda(a)>=ASC_RONDAS?'vor':'gar',ascBossB=a=>JEF_BOSS[ascBossK(a)];
const ascPiso=a=>a.at==null?1:a.at==='B'?ASC_PISOS+1:a.map.nodes[a.at].f+2;
// cartas que se pueden usar de una facción (sin orbe, runa ni desactivador, que aquí no tiene runas ni cofres)
const ascPool=f=>mydCards(f).filter(t=>T[t]&&!T[t].fixed&&!['F','B','D','Db','Bo'].includes(t));
// ficha pequeña de una unidad (con las mejoras sumadas)
const ascCardHTML=(t,sk,extra,attr)=>{attr=String(attr||'').replace(/\bdisabled\b/,'data-off="1"');const m=ascMeta(),L=m.facs.includes(sk)?ascLv(m,sk):{},atk=T[t].r+(L.atk||0)*ASC_UP.atk.per,hp=T[t].hp+(L.hp||0)*ASC_UP.hp.per;
  return`<button class="ascc ${ISLEG(t)?'leg':''}" ${attr||''} title="${ascEsc(N(t,sk))}">${mydImg(t,sk)}<b>${ascEsc(N(t,sk))}</b><small>⚔ ${atk} · ❤ ${hp}${ISLEG(t)?' · Legendaria':''}</small>${extra||''}</button>`};
// pestañas de facciones (las que no tienes salen apagadas con candado)
const ascFacTabs=(m,cur,w)=>`<div class="ascfacs">${FACOK().map(f=>{const own=m.facs.includes(f);return`<button class="ascfac ${f===cur?'on':''} ${own?'':'lock'}" data-fv="${f}" style="--fc:${(typeof GLOWC!=='undefined'&&GLOWC[f])||'#d8b45a'}"><img src="${ascFacImg(f)}" alt=""><b>${ascFacN(f)}</b><small>${own?(f===m.side?'⭐ En tu equipo':'Tuya'):'🔒 '+ASC_FACP+' 🔷'}</small></button>`}).join('')}${w?`<button class="ascfac cas ${cur==='cas'?'on':''}" data-fv="cas" style="--fc:#ffc83a"><img src="ui/portada_cas.webp" alt=""><b>Aliados del castillo</b><small>🏰 Con cualquier facción</small></button>`:''}</div>`;
// ---------- confirmación antes de cualquier compra (no se compra nada con un solo clic) ----------
function ascSure(img,tit,txt,cost,yes){document.querySelectorAll('.ascsure').forEach(e=>e.remove());const d=document.createElement('div');d.className='ascsure';
  d.innerHTML=`<div class="box">${img?`<img src="${img}" alt="">`:''}<b>${tit}</b><span>${txt}</span><div class="cost">Precio: <b>${cost}</b></div><div class="bt"><button id="sqN">Cancelar</button><button class="btn-gold" id="sqY">Sí, comprar</button></div></div>`;
  document.body.appendChild(d);const close=()=>d.remove();d.onclick=e=>{if(e.target===d)close()};d.querySelector('#sqN').onclick=()=>{ascSfx();close()};d.querySelector('#sqY').onclick=()=>{close();yes()}}
// ---------- Tu equipo: con qué facción subes, tus unidades y las 4 mejoras ----------
function ascTeam(){const ov=ascOv('hasposter');
  const draw=()=>{const m=ascMeta(),sk=m.side,R=ascRos(m);
    ov.innerHTML=`<img class="ascposter" src="ui/ascenso.webp" alt=""><div class="asch">Tu equipo</div>${ascWallet()}
      <div class="ascs">Elige con qué facción sube tu equipo. Las que tienen candado se compran en «Comprar unidades». Luz y Oscuridad comparten las mismas unidades (versión clara u oscura).</div>
      ${ascFacTabs(m,sk)}
      <div class="asclab">Mejoras de ${ascEsc(ascFacN(sk))} (solo para esta facción, en todos sus ascensos)</div>
      <div class="ascups">${Object.entries(ASC_UP).map(([k,U])=>{const l=ascLv(m)[k]||0,full=l>=U.max,c=full?0:U.cost(l);
        return`<div class="ascup"><i>${U.i}</i><b>${U.n}</b><span class="lv">${l} / ${U.max}</span><div class="pips">${Array.from({length:U.max},(_,j)=>`<em class="${j<l?'on':''}"></em>`).join('')}</div>
          <small>${U.d}</small><button data-up="${k}" ${full||m.mon<c?'disabled':''}>${full?'Al máximo':`Mejorar · ${c} 🔷`}</button></div>`}).join('')}</div>
      <div class="asclab">Tus unidades de ${ascEsc(ascFacN(sk))} (${R.length})</div>
      <div class="asccg">${R.map(t=>ascCardHTML(t,sk)).join('')}</div>
      <div class="asclab">🏰 Aliados del castillo (${m.ali.length}) · luchan junto a cualquier facción</div>
      <div class="asccg">${m.ali.length?m.ali.map(t=>ascCardHTML(t,'cas')).join(''):'<div class="ascs">Todavía no tienes aliados. Se compran en «Comprar unidades» → Aliados del castillo.</div>'}</div>
      <div class="ascbar"><button id="atX">Volver</button><button class="btn-gold" id="atS">🛒 Comprar unidades</button></div>`;
    ov.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>{const m2=ascMeta(),f=b.dataset.fv;ascSfx();if(!m2.facs.includes(f)){ascShop(f);return}m2.side=f;ascMetaSave(m2);draw()});
    ov.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k0=b.dataset.up,U0=ASC_UP[k0],l0=ascLv(ascMeta())[k0]||0;ascSfx();ascSure('',`${U0.i} ¿Mejorar ${U0.n}?`,`Pasa del nivel ${l0} al ${l0+1} para ${ascEsc(ascFacN(ascMeta().side))}: ${U0.d}.`,U0.cost(l0)+' 🔷',()=>{const m2=ascMeta(),k=b.dataset.up,U=ASC_UP[k],L=ascLv(m2),l=L[k]||0;if(l>=U.max||m2.mon<U.cost(l))return;
      m2.mon-=U.cost(l);L[k]=l+1;ascMetaSave(m2);try{sfx.heal()}catch(e){ascSfx()}draw()})});
    ov.querySelector('#atX').onclick=()=>{ascSfx();ascOpen()};ov.querySelector('#atS').onclick=()=>{ascSfx();ascShop()};
    mydLazy(ov)};
  draw()}
// ---------- Comprar unidades: todas las facciones; las que no tienes, apagadas hasta que compres la facción ----------
function ascShop(fv0){const ov=ascOv('hasposter');let msg='',fv=fv0||ascMeta().side;
  /* pestaña «Aliados del castillo»: 4 legendarias que van con cualquier facción (se guardan en m.ali) */
  const drawCas=()=>{const m=ascMeta();
    ov.innerHTML=`<img class="ascposter" src="ui/ascenso.webp" alt=""><div class="asch">Comprar unidades</div>${ascWallet()}
      ${ascFacTabs(m,'cas',1)}
      <div class="asccas"><img src="ui/portada_cas.webp" alt="Aliados del castillo"><div><b>Aliados del castillo</b><span>Héroes del propio castillo que se unen a tu ascenso. Solo existen en este modo y luchan junto a <b>cualquier facción</b>: cuando compres uno, podrás elegirlo al empezar cada ascenso junto a tus unidades (cuenta como una de tus 6). Son legendarias: cada una se compra 1 vez.</span></div></div>
      <div class="ascmsg">${msg}</div>
      <div class="asclab">Legendarias</div><div class="asccg">${LEGK.map(t=>{const own=m.ali.includes(t),p=ascPrice(t);return ascCardHTML(t,'cas',`<em>${own?'✔ Tuyo':p+' 🔷'}</em>`,`data-buyk="${t}" ${own||m.mon<p?'disabled':''}`)}).join('')}</div>
      <div class="ascbar"><button id="asX">Volver</button><button class="btn-gold" id="asT">🛡️ Tu equipo</button></div>`;
    ov.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>{fv=b.dataset.fv;msg='';ascSfx();draw()});
    ov.querySelectorAll('[data-buyk]').forEach(b=>b.onclick=()=>{const t0=b.dataset.buyk;if(b.dataset.off)return;ascSfx();ascSure(bigImg(t0,'cas'),`¿Comprar ${ascEsc(N(t0,'cas'))}?`,'Aliado del castillo (legendaria). Se queda para siempre y lo puedes llevar con cualquier facción.',ascPrice(t0)+' 🔷',()=>{const m2=ascMeta(),t=b.dataset.buyk,p=ascPrice(t);if(m2.mon<p||m2.ali.includes(t))return;
      m2.mon-=p;m2.ali.push(t);ascMetaSave(m2);msg=`<span style="color:#7dff8a">¡${ascEsc(N(t,'cas'))} se une a tu equipo! Lo podrás llevar con cualquier facción.</span>`;try{sfx.reveal()}catch(e){ascSfx()}draw()})});
    ov.querySelector('#asX').onclick=()=>{ascSfx();ascOpen()};ov.querySelector('#asT').onclick=()=>{ascSfx();ascTeam()};
    mydLazy(ov)};
  const draw=()=>{if(fv==='cas')return drawCas();const m=ascMeta(),own=m.facs.includes(fv),R=ascRos(m,fv),cnt=t=>R.filter(x=>x===t).length,lim=t=>ISLEG(t)?1:2,P=ascPool(fv);
    const card=t=>{const o=cnt(t),full=o>=lim(t),p=ascPrice(t);
      return own?ascCardHTML(t,fv,`<em>${full?'✔ Tienes '+o:p+' 🔷'}</em>`,`data-buy="${t}" ${full||m.mon<p?'disabled':''}`):ascCardHTML(t,fv,'<em>🔒</em>','disabled')};
    ov.innerHTML=`<img class="ascposter" src="ui/ascenso.webp" alt=""><div class="asch">Comprar unidades</div>${ascWallet()}
      ${ascFacTabs(m,fv,1)}
      ${own?`<div class="ascs">Las unidades que compres de ${ascEsc(ascFacN(fv))} se quedan para siempre${fv==='blue'||fv==='red'?' (las comparten Luz y Oscuridad)':''}. Puedes llevar todas las legendarias que quieras en tu equipo (cada una se compra 1 vez); normales, hasta 2 de cada una.${fv!==m.side?` <button id="asU" class="btn-gold" style="margin-left:8px">Usar ${ascEsc(ascFacN(fv))} en mi equipo</button>`:' <b>⭐ Es la facción de tu equipo.</b>'}</div>`
        :`<div class="asclock"><b>🔒 ${ascEsc(ascFacN(fv))} está bloqueada</b><span>Cómprala para poder usarla en tu equipo. Empiezas con sus 6 unidades de inicio y después puedes comprar las demás.</span>
          <button class="btn-gold" id="asF" ${m.mon<ASC_FACP?'disabled':''}>Comprar ${ascEsc(ascFacN(fv))} · ${ASC_FACP} 🔷</button>${m.mon<ASC_FACP?`<small>Te faltan ${ASC_FACP-m.mon} 🔷: sigue subiendo a la torre.</small>`:''}</div>`}
      <div class="ascmsg">${msg}</div>
      <div class="${own?'':'ascoff'}"><div class="asclab">Normales</div><div class="asccg">${P.filter(t=>!ISLEG(t)).map(card).join('')}</div>
      <div class="asclab">Legendarias</div><div class="asccg">${P.filter(t=>ISLEG(t)).map(card).join('')}</div></div>
      <div class="ascbar"><button id="asX">Volver</button><button class="btn-gold" id="asT">🛡️ Tu equipo</button></div>`;
    ov.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>{fv=b.dataset.fv;msg='';ascSfx();draw()});
    ov.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const t0=b.dataset.buy;if(b.dataset.off)return;ascSfx();ascSure(bigImg(t0,fv),`¿Comprar ${ascEsc(N(t0,fv))}?`,`Unidad ${ISLEG(t0)?'legendaria':'normal'} de ${ascEsc(ascFacN(fv))}. Se queda en tu equipo para siempre.`,ascPrice(t0)+' 🔷',()=>{const m2=ascMeta(),t=b.dataset.buy,p=ascPrice(t),R2=ascRos(m2,fv);if(m2.mon<p||R2.filter(x=>x===t).length>=lim(t))return;
      m2.mon-=p;R2.push(t);ascMetaSave(m2);msg=`<span style="color:#7dff8a">¡${ascEsc(N(t,fv))} se une a tu equipo!</span>`;try{sfx.reveal()}catch(e){ascSfx()}draw()})});
    {const fb=ov.querySelector('#asF');if(fb)fb.onclick=()=>{ascSfx();ascSure(ascFacImg(fv),`¿Comprar ${ascEsc(ascFacN(fv))}?`,'Desbloqueas la facción para siempre y recibes sus 6 unidades de inicio.',ASC_FACP+' 🔷',()=>{const m2=ascMeta();if(m2.mon<ASC_FACP||m2.facs.includes(fv))return;m2.mon-=ASC_FACP;m2.facs.push(fv);m2.rosters[ascRK(fv)]=ascStart(fv);ascMetaSave(m2);
      msg=`<span style="color:#7dff8a">¡Has desbloqueado ${ascEsc(ascFacN(fv))}! Ya tienes sus 6 unidades de inicio.</span>`;try{sfx.reveal()}catch(e){ascSfx()}draw()})}}
    {const ub=ov.querySelector('#asU');if(ub)ub.onclick=()=>{const m2=ascMeta();m2.side=fv;ascMetaSave(m2);msg=`<span style="color:#7dff8a">Tu equipo ahora lucha con ${ascEsc(ascFacN(fv))}.</span>`;ascSfx();draw()}}
    ov.querySelector('#asX').onclick=()=>{ascSfx();ascOpen()};ov.querySelector('#asT').onclick=()=>{ascSfx();ascTeam()};
    mydLazy(ov)};
  draw()}
// ---------- empezar un ascenso: eliges 6 unidades de tu equipo (si tienes justo 6, van todas) ----------
function ascPickTeam(){const m=ascMeta(),sk=m.side,R=[...ascRos(m).map(t=>({t,sk})),...m.ali.map(t=>({t,sk:'cas'}))];   /* tus unidades y tus Aliados del castillo */
  const start=idx=>{const units=idx.map(i=>({t:R[i].t,sk:R[i].sk,hp:null}));
    const a={v:1,fac:sk,deck:null,pool:ascPool(sk).map(t=>({t,sk})),units,ben:{atk:0,hp:0,mv:0},foes:{},map:ascGen(),at:null,done:[],t:Date.now()};ascSave(a);ascMap()};
  if(R.length<=6)return start(R.map((_,i)=>i));
  const ov=ascOv();let pick=[];
  const draw=()=>{const ok=pick.length===6;
    ov.innerHTML=`<div class="asch">Elige 6 unidades</div><div class="ascs">Empiezas el ascenso con 6 unidades de tu equipo (${ascEsc(ascFacN(sk))}${m.ali.length?' y tus Aliados del castillo':''}). Pulsa para elegir o quitar.</div>
      <div class="ascs"><b>${pick.length} / 6</b></div>
      <div class="asccg">${R.map((u,i)=>ascCardHTML(u.t,u.sk,pick.includes(i)?'<em>✔</em>':'',`data-i="${i}" ${!pick.includes(i)&&pick.length>=6?'disabled':''} style="${pick.includes(i)?'border-color:#f3d27e;box-shadow:0 0 14px #f3d27e88':''}"`)).join('')}</div>
      <div class="ascbar"><button id="apB">Atrás</button><button id="apR">Al azar</button><button class="btn-gold" id="apY" ${ok?'':'disabled'}>Empezar ascenso</button></div>`;
    ov.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,j=pick.indexOf(i);if(j>=0)pick.splice(j,1);else if(pick.length<6)pick.push(i);ascSfx();draw()});
    ov.querySelector('#apB').onclick=()=>ascOpen();
    ov.querySelector('#apR').onclick=()=>{pick=shuffle(R.map((_,i)=>i)).slice(0,6);draw()};
    ov.querySelector('#apY').onclick=()=>{if(pick.length!==6)return;ascSfx();start(pick.slice())};
    mydLazy(ov)};
  draw()}
// ---------- mapa: pisos y caminos que se ramifican (sin cruzarse) ----------
function ascGen(){const R=n=>Math.random()*n|0,nodes={},edges=new Set();
  const key=(f,c)=>f+':'+c;
  const cruza=(f,a,b)=>[...edges].some(e=>{const[ff,x,y]=e.split(/[:>]/).map(Number);return ff===f&&(x<a&&y>b||x>a&&y<b)});
  let first=-1;
  for(let p=0;p<ASC_CAMINOS;p++){let c=R(ASC_COLS);if(p===1)while(c===first)c=R(ASC_COLS);if(p===0)first=c;
    for(let f=0;f<ASC_PISOS;f++){nodes[key(f,c)]=nodes[key(f,c)]||{f,c,to:[]};if(f===ASC_PISOS-1)break;
      const cand=[-1,0,1].map(d=>c+d).filter(x=>x>=0&&x<ASC_COLS).sort(()=>Math.random()-.5);
      let nx=cand.find(x=>!cruza(f,c,x));if(nx==null)nx=c;
      edges.add(f+':'+c+'>'+nx);const n=nodes[key(f,c)];if(!n.to.includes(key(f+1,nx)))n.to.push(key(f+1,nx));c=nx}}
  // tipo de cada sala
  const W=[['cmb',56],['eli',15],['fue',12],['mer',12],['cof',5]],ESP=['eli','fue','mer','cof'];
  const padres=k=>Object.keys(nodes).filter(p=>nodes[p].to.includes(k));
  const tira=f=>{const w=W.filter(([k])=>!(k==='eli'&&f<4)&&!(k==='fue'&&(f<4||f===ASC_PISOS-2))&&!(k==='mer'&&f<2)),tot=w.reduce((s,z)=>s+z[1],0);let r=Math.random()*tot;for(const[k,v]of w){r-=v;if(r<0)return k}return'cmb'};
  for(let f=0;f<ASC_PISOS;f++)for(const k of Object.keys(nodes).filter(k=>nodes[k].f===f).sort()){const n=nodes[k];
    if(f===0)n.k='cmb';else if(f===Math.floor(ASC_PISOS/2))n.k='cof';else if(f===ASC_PISOS-1)n.k='fue';
    else{let t,i=0;do{t=tira(f)}while(i++<12&&ESP.includes(t)&&padres(k).some(p=>nodes[p].k===t));n.k=t}}
  // posición en el dibujo (un poco movida para que no parezca una cuadrícula)
  for(const k in nodes){const n=nodes[k];n.x=Math.round((n.c+.5)/ASC_COLS*1000+(Math.random()-.5)*46);n.y=Math.round((Math.random()-.5)*26)}
  for(const k in nodes)if(nodes[k].f===ASC_PISOS-1)nodes[k].to=['B'];
  nodes.B={f:ASC_PISOS,c:3,k:'bos',x:500,y:0,to:[]};
  return{nodes}}
const ascNext=a=>a.at==null?Object.keys(a.map.nodes).filter(k=>a.map.nodes[k].f===0):a.at==='B'?[]:a.map.nodes[a.at].to;
// miniatura de una unidad con su barra de vida
const ascUnitHTML=(a,u)=>{const mx=ascMax(a,u),hp=ascHp(a,u);return`<div class="ascu ${ISLEG(u.t)?'leg':''}" title="${ascEsc(N(u.t,u.sk))} · ❤ ${hp}/${mx}">${mydImg(u.t,u.sk)}<small>${hp}</small><div class="hb"><i style="width:${Math.round(hp/mx*100)}%"></i></div></div>`};
const ascBenTxt=a=>[a.ben.atk?`⚔️+${a.ben.atk}`:'',a.ben.hp?`❤️+${a.ben.hp}`:'',a.ben.mv?`👣+${a.ben.mv}`:'',a.rez?`✝️ ${a.rez} resurrección${a.rez>1?'es':''}`:''].filter(Boolean).join(' · ');
/* Resurrección (premio del cofre, v609): se guarda en a.rez y se usa en una hoguera para traer de vuelta una carta caída en este ascenso (a.caidas) */
const ASC_REZ={n:'Resurrección',i:'✝️',d:'Guárdala y úsala en una hoguera: devuelve al grupo una carta caída en este ascenso.'};
// ---------- 3) pantalla del mapa ----------
function ascMap(){const a=ascLoad();if(!a)return ascOpen();if(a.win)return ascWin(a);ascDentro('map');const ov=ascOv(),M=a.map.nodes;
  const RW=118,TOP=300,H=TOP+ASC_PISOS*RW+80,X=n=>n.x,Y=n=>n.k==='bos'?170:H-80-n.f*RW+n.y;
  const nx=new Set(ascNext(a)),done=new Set(a.done),camino=new Set();for(let i=0;i<a.done.length-1;i++)camino.add(a.done[i]+'>'+a.done[i+1]);
  let lines='';for(const k in M)for(const t of M[k].to){const p=M[k],q=M[t],hecho=camino.has(k+'>'+t),sig=k===a.at&&nx.has(t);
    lines+=`<line x1="${X(p)}" y1="${Y(p)}" x2="${X(q)}" y2="${Y(q)}" stroke="${hecho?'#f3d27e':sig?'#f3d27ecc':'#c9a24a'}" stroke-width="${hecho?5:sig?3.5:2.5}" stroke-dasharray="${hecho?'none':'2 9'}" stroke-linecap="round" opacity="${hecho||sig?1:.55}"/>`}
  /* medallones: aro dorado, disco oscuro, aro de color según la sala e icono encima (todo es código: siguen siendo botones) */
  const RC={eli:'#e0342a',mer:'#4a9cff',bos:'#ff2a1a',cof:'#e0b040',fue:'#ff8a2a',cmb:'#8a6420'};
  let dots='';for(const k in M){const n=M[k],S0=ASC_SALA[n.k],av=nx.has(k),dn=done.has(k),here=a.at===k,big=n.k==='bos',r=big?58:30;
    dots+=`<g class="ascnode ${av?'av':''} ${big?'boss':''}" data-k="${k}" transform="translate(${X(n)},${Y(n)})" opacity="${av||dn||here||big?1:.6}">
      ${big?`<circle class="aura" r="${r+34}" fill="url(#ascRedG)"/>`:''}
      ${av?`<circle class="ring" r="${r+9}" fill="none" stroke="${big?'#ff5a3a':'#f3d27e'}"/>`:''}
      <circle r="${r}" fill="url(#ascGold)" filter="url(#ascSh)"/>
      <circle r="${r-3.5}" fill="none" stroke="#4a3008" stroke-width="1.6"/>
      <circle r="${r-6}" fill="url(#ascDisc)" stroke="${RC[n.k]||'#8a6420'}" stroke-width="${n.k==='cmb'||n.k==='fue'?2:3.2}"/>
      <ellipse cy="${-r*.5}" rx="${r*.62}" ry="${r*.24}" fill="#fff" opacity=".09"/>
      <text text-anchor="middle" dominant-baseline="central" font-size="${big?56:27}" y="${big?3:1}">${S0.i}</text>
      ${here?`<circle r="${r+4}" fill="none" stroke="#fff" stroke-width="3"/>`:''}
      ${dn&&!here?`<circle cx="${r*.74}" cy="${-r*.7}" r="10" fill="#123a16" stroke="#7dff8a" stroke-width="2"/><text text-anchor="middle" dominant-baseline="central" x="${r*.74}" y="${-r*.7+1}" font-size="13" fill="#7dff8a" font-weight="800">✓</text>`:''}
      <title>${S0.n}${av?' · pulsa para entrar':''}</title></g>`}
  // fondo: el castillo de la cima, el muro de piedra de la torre y brasas que suben (dibujado con código)
  const WY=228,emb=Array.from({length:34},()=>{const x=30+Math.random()*940,y=WY+Math.random()*(H-WY),d=(5+Math.random()*7).toFixed(1),b=(-Math.random()*10).toFixed(1),rr=(1+Math.random()*1.8).toFixed(1);
    return`<circle cx="${x|0}" cy="${y|0}" r="${rr}" fill="#ff8a3a"><animate attributeName="cy" values="${y|0};${(y-260)|0}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`}).join('');
  const mer=(x0,x1,y,w,g)=>{let o='';for(let x=x0;x+w<=x1+.1;x+=w+g)o+=`<rect x="${x}" y="${y}" width="${w}" height="16"/>`;return o};
  const tower=(x,w,y)=>`<rect x="${x}" y="${y}" width="${w}" height="${WY-y+4}"/>${mer(x-4,x+w+4,y-15,14,8)}<rect x="${x-6}" y="${y-3}" width="${w+12}" height="8"/>`;
  const win=(x,y,w,h)=>`<path d="M${x} ${y+h}V${y+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y+h}Z" fill="url(#ascWin)"/>`;
  const torch=(x,y)=>`<rect x="${x-3}" y="${y}" width="6" height="26" fill="#2a1c10"/><circle cx="${x}" cy="${y-6}" r="26" fill="url(#ascFire)"><animate attributeName="opacity" values=".55;.95;.7;1;.6" dur="1.7s" repeatCount="indefinite"/></circle>
    <path d="M${x} ${y-22}c7 9 9 14 0 22c-9-8-7-13 0-22Z" fill="#ffb03a"><animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.08 .92;.95 1.06;1 1" dur=".9s" repeatCount="indefinite"/></path><path d="M${x} ${y-14}c3 5 4 8 0 12c-4-4-3-7 0-12Z" fill="#fff3b0"/>`;
  const torre=`<defs>
    <linearGradient id="ascGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".32" stop-color="#e9c35a"/><stop offset=".68" stop-color="#a8761f"/><stop offset="1" stop-color="#57390a"/></linearGradient>
    <radialGradient id="ascDisc" cy=".38"><stop offset="0" stop-color="#3d2c1e"/><stop offset=".75" stop-color="#17110c"/><stop offset="1" stop-color="#080605"/></radialGradient>
    <radialGradient id="ascRedG"><stop offset="0" stop-color="#ff3a1a" stop-opacity=".75"/><stop offset=".55" stop-color="#ff1a0a" stop-opacity=".28"/><stop offset="1" stop-color="#ff1a0a" stop-opacity="0"/></radialGradient>
    <radialGradient id="ascFire"><stop offset="0" stop-color="#ffb040" stop-opacity=".9"/><stop offset=".4" stop-color="#ff6a1a" stop-opacity=".35"/><stop offset="1" stop-color="#ff4a0a" stop-opacity="0"/></radialGradient>
    <radialGradient id="ascWin"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#a8400a"/></radialGradient>
    <radialGradient id="ascSmoke" cy=".6"><stop offset="0" stop-color="#4a3e36" stop-opacity=".55"/><stop offset="1" stop-color="#0d0b0a" stop-opacity="0"/></radialGradient>
    <radialGradient id="ascVig"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
    <linearGradient id="ascCs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5550"/><stop offset=".5" stop-color="#3a3632"/><stop offset="1" stop-color="#1c1a18"/></linearGradient>
    <pattern id="ascBr" width="120" height="40" patternUnits="userSpaceOnUse"><rect width="120" height="40" fill="#121010"/>
      <rect x="1.5" y="1.5" width="57" height="17" rx="1.5" fill="#2c2824"/><rect x="61.5" y="1.5" width="57" height="17" rx="1.5" fill="#26221f"/>
      <rect x="-28.5" y="21.5" width="57" height="17" rx="1.5" fill="#28241f"/><rect x="31.5" y="21.5" width="57" height="17" rx="1.5" fill="#2f2a25"/><rect x="91.5" y="21.5" width="57" height="17" rx="1.5" fill="#28241f"/></pattern>
    <pattern id="ascBrS" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5H40M0 10.5H40M20 0V10M0 10V20M40 10V20" stroke="#000" stroke-opacity=".55" stroke-width="1.2" fill="none"/></pattern>
    <filter id="ascNz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.18"/></filter>
    <filter id="ascSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="#000" flood-opacity=".85"/></filter>
    <g id="ascCst">
      ${tower(60,96,98)}${tower(844,96,98)}
      <rect x="150" y="140" width="700" height="${WY-136}"/>${mer(146,854,125,16,10)}
      ${tower(262,76,78)}${tower(662,76,78)}
      <rect x="380" y="56" width="240" height="${WY-52}"/>${mer(376,624,41,16,9)}
      ${tower(462,76,8)}
    </g></defs>
    <pattern id="ascMuro" x="24" y="${WY}" width="952" height="602" patternUnits="userSpaceOnUse"><image href="ui/asc_muro.webp" width="952" height="602" preserveAspectRatio="none"/></pattern>
    <image href="ui/asc_suelo.webp" x="-268" y="${H-38}" width="1537" height="150" preserveAspectRatio="none"/>
    <image href="ui/asc_castillo.webp" x="-6" y="${WY-171}" width="1012" height="184" preserveAspectRatio="none"/>
    <rect x="24" y="${WY}" width="952" height="${H-WY-10}" fill="url(#ascMuro)"/>
    <rect x="24" y="${WY}" width="952" height="${H-WY-10}" fill="url(#ascVig)" opacity=".55"/>
    <rect x="24" y="${WY}" width="952" height="${H-WY-10}" rx="4" fill="none" stroke="#b8902e" stroke-opacity=".45" stroke-width="2"/>
    ${emb}`;
  const bt=ascBenTxt(a);
  ov.innerHTML=`<div class="asctop"><h2>🏰 Ascenso al Castillo</h2><span class="p pi"><span>${ascEsc(a.deck||ascFacN(a.fac))} · ${ascRondaTxt(a)}piso ${ascPiso(a)} de ${ASC_PISOS+1}</span>${bt?`<span>Beneficios: ${bt}</span>`:''}<span>⏱️ ${ascHMS(ascTTot(ascTGet(a)))} en total</span></span>
    <div class="u">${a.units.map(u=>ascUnitHTML(a,u)).join('')}</div>
    <span class="p pm" title="Monedas de ascensión">🔷 ${ascMeta().mon}</span><button id="amX">Salir (se guarda)</button><button id="amA" style="background:#5a1a12">Abandonar</button></div>
    <div class="ascleg"><b>Salas</b>${ASC_LEYENDA.map(k=>`<span><i style="font-style:normal;width:22px;text-align:center">${ASC_SALA[k].i}</i>${ASC_SALA[k].n}</span>`).join('')}</div>
    <div class="ascmap" style="width:min(1000px,96vw)"><svg viewBox="0 0 1000 ${H+110}" width="100%">${torre}${lines}${dots}</svg></div>`;
  ov.querySelectorAll('.ascnode.av').forEach(g=>g.onclick=()=>{ascSfx();ascRoom(g.dataset.k)});
  ov.querySelector('#amX').onclick=()=>{ov.remove();ascRestoreBoard()};
  {const ab=ov.querySelector('#amA');let arm=0,tm=null;   /* sin confirm(): en la página publicada las ventanas del navegador están bloqueadas; se confirma pulsando otra vez */
    ab.onclick=()=>{if(!arm){arm=1;ab.textContent='¿Seguro? Se pierde todo · pulsa otra vez';ab.style.background='#a8281a';clearTimeout(tm);tm=setTimeout(()=>{arm=0;ab.textContent='Abandonar';ab.style.background='#5a1a12'},4000);return}
      clearTimeout(tm);ascSave(null);ov.remove();ascRestoreBoard();try{toast('Has abandonado el ascenso.')}catch(e){}}}
  mydLazy(ov);
  // empieza mirando a las salas a las que puedes ir
  requestAnimationFrame(()=>{const g=ov.querySelector('.ascnode.av')||ov.querySelector('.ascnode');if(g){const r=g.getBoundingClientRect();ov.scrollTop+=r.top-ov.clientHeight*.6}})}
// sala superada: se apunta en el camino y vuelve al mapa
function ascPass(a,k){a.at=k;if(!a.done.includes(k))a.done.push(k);delete a.foes[k];ascSave(a);ascMap()}
// ---------- enemigos de cada sala (más y mejores según el piso) ----------
function ascFoes(a,n){const f=n.f,R=ascRonda(a),fe=f+(R-1)*6,mine=new Set(a.units.map(u=>u.t)),facs=shuffle(FACOK().slice());
  const two=Math.random()<.5,fs=two?facs.slice(0,2):facs.slice(0,1);
  const pool=[];for(const fc of fs)for(const t of ascPool(fc))if(!mine.has(t))pool.push({t,sk:fc});
  // pocas cartas libres (p. ej. Luz contra Oscuridad comparten códigos): se añaden más facciones
  for(const fc of facs.slice(fs.length))if(pool.filter(z=>!ISLEG(z.t)).length<6)for(const t of ascPool(fc))if(!mine.has(t)&&!pool.some(z=>z.t===t))pool.push({t,sk:fc});
  /* ascenso 2 y siguientes: también los combates normales llevan legendarias (como una élite) y se cuenta como si estuvieras 6 pisos más arriba por cada ascenso */
  const elite=n.k==='eli'||R>=2,nl=elite?Math.min(R>=3?4:3,(fe>=8?2:1)+(R>=2&&n.k==='eli'?1:0)+(R>=3&&f>=6?1:0)+(R>=3?1:0)):0,nn=elite?Math.min(R>=3?7:6,2+Math.floor(fe*.35)+(R>=3?1:0)):Math.min(7,3+Math.floor(fe*.4));   /* ascenso 3: +1 legendaria y +1 normal */
  const out=[],cnt={},take=(L,k)=>{for(const z of shuffle(L.slice())){if(k<=0)break;const c=cnt[z.t]||0;if(c>=(ISLEG(z.t)?1:2))continue;if(out.some(o=>o.t===z.t&&o.sk!==z.sk))continue;cnt[z.t]=c+1;out.push(z);k--;
    if(k>0&&!ISLEG(z.t)&&Math.random()<.25&&c+1<2){cnt[z.t]++;out.push({...z});k--}}};
  take(pool.filter(z=>ISLEG(z.t)),nl);take(pool.filter(z=>!ISLEG(z.t)),nn);
  const diff=R>=3?(f<4?'dificil':'imposible'):R===2?(f<4?'normal':'dificil'):elite?(f<7?'normal':'dificil'):(f<3?'estupida':f<7?'normal':'dificil');
  return{list:out.slice(0,ASC_MAX),diff,style:f<4&&R<2?'neutra':'tactica',fac:out.length?out[0].sk:'red'}}
// ---------- sala ----------
function ascRoom(k){const a=ascLoad();if(!a)return;const n=a.map.nodes[k],S0=ASC_SALA[n.k];
  const ov=document.createElement('div');ov.className='ascov dim pe';ov.dataset.sala=k;/* dentro de una sala: corre «Tu tiempo de ascenso» */ov.style.zIndex=51;ascCss();document.body.appendChild(ov);
  const piso=n.k==='bos'?ASC_PISOS+1:n.f+1,head=`<div class="ic">${S0.i}</div><h2>${S0.n}</h2><div style="opacity:.6;font-size:13px">Piso ${piso}</div><div style="opacity:.85">${n.k==='bos'&&ascBossK(a)==='vor'?'Vorax, devora castillos, te espera en la cima.':S0.d}</div>`;
  const close=()=>ov.remove();
  if(n.k==='cmb'||n.k==='eli'){if(!a.foes[k]){a.foes[k]=ascFoes(a,n);ascSave(a)}const F=a.foes[k];
    ov.innerHTML=`<div class="menu-card glass ascroom">${head}<div class="glab" style="margin-top:4px">Enemigos (${F.list.length})</div>
      <div class="ascfoes">${F.list.map(z=>`<div class="ascu ${ISLEG(z.t)?'leg':''}" title="${ascEsc(N(z.t,z.sk))} · ${ascEsc(ascFacN(z.sk))}">${mydImg(z.t,z.sk)}<b>${ascEsc(N(z.t,z.sk))}</b></div>`).join('')}</div>
      <div style="opacity:.65;font-size:12.5px">Colocarás tus ${a.units.length} unidades en tus 2 filas. Las que caigan se pierden. Si ganas: monedas de ascensión 🔷 y oro 🪙.</div>
      <button class="btn-gold" id="arY">¡Al combate!</button><button id="arX">Volver al mapa</button></div>`;
    mydLazy(ov);ov.querySelector('#arY').onclick=()=>{ascSfx();close();ascBattle(k)}}
  else if(n.k==='bos'){
    const BB=ascBossB(a),vor=ascBossK(a)==='vor';
    ov.innerHTML=`<div class="menu-card glass ascroom">${head}<img src="${BB.img}" alt="" style="width:150px;height:197px;object-fit:cover;border-radius:10px;margin:0 auto;box-shadow:0 0 30px #ff3a2a66">
      <div style="font-family:var(--display);color:#f3d27e;font-size:18px">${BB.n}</div>
      <div style="opacity:.7;font-size:13px">${BB.d} · ${vor?`${VOR_ATK} de ataque y ${VOR_HP} de vida. Ataca a 3 casillas y se mueve sin límite.`:`${JEF_ATK+ascRonda(a)-1} de ataque y ${Math.round(JEF_HP*(1+.5*(ascRonda(a)-1)))} de vida.`}</div>
      ${vor?'<div style="color:#ff9a5a;font-size:13px">El último guardián del castillo. Si lo derrotas, el castillo es tuyo para siempre.</div>':''}
      <button class="btn-gold" id="arY">${vor?'¡A por él!':'¡A por ella!'}</button><button id="arX">Volver al mapa</button></div>`;
    ov.querySelector('#arY').onclick=()=>{ascSfx();close();ascBattle(k)}}
  else if(n.k==='fue'){
    const rzL=(a.caidas||[]).map((z,i)=>({...z,i})).filter(z=>!(ISLEG(z.t)&&a.units.some(u=>u.t===z.t))),full=a.units.length>=ASC_MAX,canRz=(a.rez||0)>0&&rzL.length&&!full;
    ov.innerHTML=`<div class="menu-card glass ascroom">${head}<div class="ascfoes">${a.units.map(u=>ascUnitHTML(a,u)).join('')}</div>
      ${(a.rez||0)>0?`<div class="glab">✝️ Resurrección (tienes ${a.rez})</div>${!rzL.length?'<div class="ascs">No ha caído ninguna carta en este ascenso: guárdala para más adelante.</div>':full?`<div class="ascs">Tu grupo está lleno (${ASC_MAX}): no cabe nadie más.</div>`:`<div class="ascs">Elige una carta caída para que vuelva al grupo con toda su vida.</div><div class="ascmer">${rzL.map(z=>`<button class="ascc ${ISLEG(z.t)?'leg':''}" data-rz="${z.i}">${mydImg(z.t,z.sk)}<b>${ascEsc(N(z.t,z.sk))}</b><small>✝️ Resucitar</small></button>`).join('')}</div>`}`:''}
      <button class="btn-gold" id="arY">Descansar junto al fuego</button><button id="arX">Volver al mapa</button></div>`;
    mydLazy(ov);ov.querySelector('#arY').onclick=()=>{try{sfx.heal()}catch(e){ascSfx()}for(const u of a.units)u.hp=null;close();ascPass(a,k)};
    if(canRz)ov.querySelectorAll('[data-rz]').forEach(b=>b.onclick=()=>{const z=a.caidas[+b.dataset.rz];if(!z||!(a.rez>0)||a.units.length>=ASC_MAX)return;a.caidas.splice(+b.dataset.rz,1);a.rez--;a.units.push({t:z.t,sk:z.sk,hp:null});ascSave(a);
      try{sfx.reveal()}catch(e){ascSfx()}try{toast(`✝️ ¡${N(z.t,z.sk)} vuelve a tu grupo!`)}catch(e){}close();ascRoom(k)})}
  else if(n.k==='cof'){
    ov.innerHTML=`<div class="menu-card glass ascroom">${head}<div class="ascben">${[...Object.entries(ASC_BEN),['rez',ASC_REZ]].map(([b,B])=>`<button data-b="${b}"><i>${B.i}</i><b>${B.n}</b><small>${B.d}</small></button>`).join('')}</div>
      <button id="arX">Volver al mapa</button></div>`;
    ov.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{ascSfx();if(b.dataset.b==='rez'){a.rez=(a.rez||0)+1;try{toast('✝️ Guardas una Resurrección: úsala en una hoguera.')}catch(e){}}else ascBenefit(a,b.dataset.b);close();ascPass(a,k)})}
  else if(n.k==='mer'){const full=a.units.length>=ASC_MAX;
    if(!a.foes[k]){const nl=a.units.filter(u=>ISLEG(u.t)).length,pool=shuffle((a.pool||ascPool(a.fac).map(t=>({t,sk:a.fac}))).slice());
      const cnt=t=>a.units.filter(u=>u.t===t).length,ok=z=>cnt(z.t)<(ISLEG(z.t)?1:2);
      const L=pool.filter(z=>ISLEG(z.t)&&ok(z)),Nn=pool.filter(z=>!ISLEG(z.t)&&ok(z));let offer=[...L.slice(0,2),...Nn.slice(0,3-Math.min(2,L.length))];
      /* v614: en el ascenso 3 siempre 1 Aliado del castillo + 1 legendaria de tu facción que no lleves + 1 normal cualquiera.
         Si falta alguna de ellas, se rellena con otra carta de las que queden (aliado, legendaria o normal) */
      if(ascRonda(a)>=ASC_RONDAS){const K=shuffle(LEGK.filter(t=>!a.units.some(u=>u.t===t))).map(t=>({t,sk:'cas'})),Na=Nn.length?Nn:shuffle(pool.filter(z=>!ISLEG(z.t)));
        offer=[K[0],L[0],Na[0]].filter(Boolean);const rest=[...K.slice(1),...L.slice(1),...Na.slice(1)];while(offer.length<3&&rest.length)offer.push(rest.shift());
        const ord=z=>z.sk==='cas'?0:ISLEG(z.t)?1:2;offer.sort((x,y)=>ord(x)-ord(y))}   /* orden: aliado, legendarias, normales (con los 4 aliados ya en el grupo: 2 legendarias + 1 normal) *//* siempre 2 legendarias y 1 normal (si no quedan legendarias que ofrecer, se rellena con normales); nl ya no se usa */void nl;
      a.foes[k]={offer:offer.slice(0,3)};ascSave(a)}
    const of=a.foes[k].offer;
    /* v611/v612: con el grupo lleno (8) puedes coger cualquiera de las 3 cartas del Mercader (legendaria o normal) a cambio de una unidad de tu grupo */
    let pickM=null;const draw=()=>{const ofI=of.map((z,i)=>({z,i})).filter(({z})=>!full||!(ISLEG(z.t)&&a.units.some(u=>u.t===z.t)));
    const swOk=(z,j)=>a.units.filter((u,i)=>i!==j&&u.t===z.t).length<(ISLEG(z.t)?1:2);   /* sin pasarse de 1 legendaria / 2 normales iguales */
    ov.innerHTML=`<div class="menu-card glass ascroom">${head}<div style="opacity:.7;font-size:13px">${full?(pickM==null?`Tu grupo está completo (${ASC_MAX} unidades). Puedes cambiar una de tus unidades (por ejemplo, una a punto de morir) por una de estas cartas, que llega con toda su vida: elige cuál quieres.`:'Ahora elige qué unidad de tu grupo se va a cambio:'):`Tienes ${a.units.length} de ${ASC_MAX}. Elige una:`}</div>
      <div class="ascmer">${ofI.map(({z,i})=>`<button class="ascc ${ISLEG(z.t)?'leg':''}" data-m="${i}" style="${pickM===i?'border-color:#f3d27e;box-shadow:0 0 16px #f3d27e':''}">${mydImg(z.t,z.sk)}<b>${ascEsc(N(z.t,z.sk))}</b><small>⚔ ${T[z.t].r} · ❤ ${T[z.t].hp}${ISLEG(z.t)?' · Legendaria':''}${pickM===i?' · ✔':''}</small></button>`).join('')||`<div class="ascs">No le queda nada que venderte.</div>`}</div>
      ${full&&pickM!=null?`<div class="glab">Tu grupo · pulsa la unidad que cambias por ${ascEsc(N(of[pickM].t,of[pickM].sk))}</div><div class="ascmer">${a.units.map((u,j)=>`<button class="ascc ${ISLEG(u.t)?'leg':''}" data-sw="${j}" ${swOk(of[pickM],j)?'':'data-off="1" title="Tendrías demasiadas cartas iguales"'}>${mydImg(u.t,u.sk)}<b>${ascEsc(N(u.t,u.sk))}</b><small>❤ ${ascHp(a,u)}/${ascMax(a,u)} · 🔁 Cambiar</small></button>`).join('')}</div>`:''}
      <button class="${(full&&pickM==null)||!ofI.length?'btn-gold':''}" id="arN">Seguir sin coger nada</button><button id="arX">Volver al mapa</button></div>`;
    mydLazy(ov);ov.querySelector('#arX').onclick=close;
    ov.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const i=+b.dataset.m,z=of[i];ascSfx();if(full){pickM=pickM===i?null:i;draw();return}a.units.push({t:z.t,sk:z.sk,hp:null});close();ascPass(a,k)});
    ov.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{const j=+b.dataset.sw,z=of[pickM],old=a.units[j];if(!z||!old)return;if(!swOk(z,j)){try{toast(`No puedes tener más de ${ISLEG(z.t)?1:2} ${N(z.t,z.sk)}: cambia otra carta (por ejemplo, una igual).`)}catch(e){}return}a.units[j]={t:z.t,sk:z.sk,hp:null};
      try{sfx.reveal()}catch(e){ascSfx()}try{toast(`🔁 ${N(z.t,z.sk)} entra en tu grupo y ${N(old.t,old.sk)} se queda con el Mercader.`)}catch(e){}close();ascPass(a,k)});
    ov.querySelector('#arN').onclick=()=>{close();ascPass(a,k)}};draw();return}
  ov.querySelector('#arX').onclick=close}
function ascBenefit(a,b){a.ben[b]=(a.ben[b]||0)+1;if(b==='hp')for(const u of a.units)if(u.hp!=null)u.hp++}
// ---------- combate ----------
let ASCB=null;
const ascMvBase=t=>({G:99,A:6,D:3,Pf:4,Rg:2,Dr:3,Ax:2,La:6,Sc:2,Va:2,Nb:2,Kd:2,De:2,Ed:2,Sx:2,Db:4})[t]||MVN[t]||1;
{const mv0=moves;
  moves=function(p,b,o){if(ASCB&&ASCB.mv&&p&&p.c==='blue'&&p.asc&&!p.rs&&!FLY[p.t]&&!['Sz','Es','BE','Sm','Nx','G'].includes(p.t)&&!T[p.t].fixed&&!p.zz){
      const L=ascMvBase(p.t)+ASCB.mv;return mv0({...p,esc:Math.max(p.esc||0,L)},b,o)}
    return mv0(p,b,o)}}
// sube daño y vida de tus tipos de carta mientras dura el combate
function ascBoost(a){const o={};for(const u of a.units){if(o[u.t])continue;o[u.t]={hp:T[u.t].hp,r:T[u.t].r};T[u.t].hp+=ascB(a,'hp');T[u.t].r+=ascB(a,'atk')}return o}
function ascUnboost(){if(!ASCB||!ASCB.boost)return;for(const t in ASCB.boost){T[t].hp=ASCB.boost[t].hp;T[t].r=ASCB.boost[t].r}ASCB.boost=null;
  try{for(const k in THUMB)delete THUMB[k];if(typeof BIGIMG!=='undefined')for(const k in BIGIMG)delete BIGIMG[k]}catch(e){}}
// coloca un grupo en sus 2 filas: tiradores y sanadores atrás, el resto delante y hacia el centro
function ascPlace(list,back,front,col,pre){const F=RAPF,B=[],Fr=[];for(let c=F.c0;c<=F.c1;c++){B.push([back,c]);Fr.push([front,c])}
  const mid=L=>shuffle(L.slice()).sort((x,y)=>Math.abs(x[1]-5.5)-Math.abs(y[1]-5.5)+(Math.random()-.5)*2),Bm=mid(B),Fm=mid(Fr),used=new Set();
  return list.map((z,i)=>{const far=['R','H','Br','Ma'].includes(AT(EQB[z.t]||z.t))||RANGE[z.t],L=far?Bm:Fm,c=L.find(q=>!used.has(q+''))||[...Bm,...Fm].find(q=>!used.has(q+''));used.add(c+'');
    return{id:pre+i,c:col,t:z.t,r:c[0],x:c[1],sk:z.sk,my:1,rv:true}})}
/* obstáculos al azar en las 4 filas del centro: ruinas de castillo (muro caído, escombros, columna rota, torreón derruido). Todas son muro (`barr`). 3-6 según el piso, sin dejar casillas aisladas. Cada una: [fila, columna, tipo] */
const ASC_OBK=['muro','escombros','columna','torreon'];
function ascObsGen(f){const F=RAPF,n=3+Math.min(3,Math.floor(Math.random()*2+f/4)),cells=[];
  for(let r=F.r0+2;r<=F.r1-2;r++)for(let c=F.c0;c<=F.c1;c++)cells.push([r,c]);
  for(let tr=0;tr<60;tr++){const pick=shuffle(cells.slice()).slice(0,n),bl=new Set(pick.map(z=>z[0]+','+z[1]));
    const free=[];for(let r=F.r0;r<=F.r1;r++)for(let c=F.c0;c<=F.c1;c++)if(!bl.has(r+','+c))free.push(r+','+c);
    const seen=new Set([free[0]]),q=[free[0]];while(q.length){const[r,c]=q.pop().split(',').map(Number);
      for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(r+dr)+','+(c+dc);if(free.includes(k)&&!seen.has(k)){seen.add(k);q.push(k)}}}
    if(seen.size===free.length)return pick.map(z=>[z[0],z[1],ASC_OBK[Math.random()*ASC_OBK.length|0]])}
  return[]}
/* materiales de piedra (se hacen una vez): textura de sillares con juntas, manchas y grietas */
let ASCMAT=null;
function ascMats(){if(ASCMAT)return ASCMAT;
  const tex=(draw,rep)=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');draw(x);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep,rep);return t};
  const noise=(x,a,b,n)=>{for(let i=0;i<n;i++){const v=a+Math.random()*(b-a)|0;x.fillStyle=`rgba(${v},${v},${v+4},${.15+Math.random()*.35})`;x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*5,1+Math.random()*4)}};
  const cracks=(x,n)=>{x.strokeStyle='rgba(20,18,22,.55)';x.lineWidth=1;for(let i=0;i<n;i++){let px=Math.random()*256,py=Math.random()*256;x.beginPath();x.moveTo(px,py);for(let k=0;k<5;k++){px+=(Math.random()-.5)*28;py+=(Math.random()-.5)*28;x.lineTo(px,py)}x.stroke()}};
  const stone=tex(x=>{x.fillStyle='#77727a';x.fillRect(0,0,256,256);noise(x,60,150,2600);
    for(let i=0;i<14;i++){const g=x.createRadialGradient(Math.random()*256,Math.random()*256,4,0,0,0);x.fillStyle=`rgba(${40+Math.random()*30|0},${50+Math.random()*30|0},${35},${.12})`;x.beginPath();x.arc(Math.random()*256,Math.random()*256,10+Math.random()*30,0,7);x.fill()}cracks(x,7)});
  const brick=tex(x=>{x.fillStyle='#2e2b31';x.fillRect(0,0,256,256);const h=32,w=64;
    for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const ox=c*w+(r%2?w/2:0),v=95+Math.random()*45|0;x.fillStyle=`rgb(${v},${v-4},${v+2})`;x.fillRect(ox+2,r*h+2,w-4,h-4);
      for(let k=0;k<40;k++){const u=v-30+Math.random()*60|0;x.fillStyle=`rgba(${u},${u},${u},.4)`;x.fillRect(ox+2+Math.random()*(w-6),r*h+2+Math.random()*(h-6),2,2)}
      if(Math.random()<.25){x.fillStyle='rgba(60,80,40,.35)';x.fillRect(ox+2,r*h+h-10,w-4,8)}}cracks(x,5)});
  const M=(map,col,rough)=>new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.025,color:col,roughness:rough||.95,metalness:.02});
  const soil=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');const gr=x.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(48,40,32,.95)');gr.addColorStop(.6,'rgba(42,36,30,.7)');gr.addColorStop(1,'rgba(30,26,24,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);for(let i=0;i<500;i++){const v=40+Math.random()*50|0;x.fillStyle=`rgba(${v},${v-6},${v-12},${Math.random()*.5})`;const a=Math.random()*6.3,r=Math.random()*52;x.fillRect(64+Math.cos(a)*r,64+Math.sin(a)*r,2,2)}return new THREE.CanvasTexture(cv)})();
  ASCMAT={stone:[M(stone,0x46434a),M(stone,0x403b37),M(stone,0x37353b)],brick:M(brick,0x55504e),
    moss:new THREE.MeshStandardMaterial({color:0x2e4026,roughness:1,flatShading:true}),ivy:new THREE.MeshStandardMaterial({color:0x2a3d1f,roughness:.9,flatShading:true,side:THREE.DoubleSide}),
    dirt:new THREE.MeshStandardMaterial({map:soil,roughness:1,transparent:true,depthWrite:false})};return ASCMAT}
/* deforma un poco una figura para que parezca piedra tallada a mano / rota (mismo desplazamiento en vértices repetidos) */
function ascJit(geo,a){const p=geo.attributes.position,m={};for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(3)+','+p.getY(i).toFixed(3)+','+p.getZ(i).toFixed(3);
  const d=m[k]||(m[k]=[(Math.random()-.5)*a,(Math.random()-.5)*a,(Math.random()-.5)*a]);p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2])}geo.computeVertexNormals();return geo}
const ascRnd=(a,b)=>a+Math.random()*(b-a),ascPk=L=>L[Math.random()*L.length|0];
function ascBox(g,w,h,d,x,y,z,mat,jit){const ge=new THREE.BoxGeometry(w,h,d,2,2,2);if(jit)ascJit(ge,jit);const m=new THREE.Mesh(ge,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
function ascChunk(g,s,x,y,z,mat){const ge=ascJit(new THREE.DodecahedronGeometry(s,0),s*.5),m=new THREE.Mesh(ge,mat);m.scale.y=ascRnd(.5,.85);m.rotation.set(ascRnd(0,6),ascRnd(0,6),ascRnd(0,6));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
function ascMoss(g,x,y,z,s){const M=ascMats(),m=new THREE.Mesh(ascJit(new THREE.IcosahedronGeometry(s,0),s*.4),M.moss);m.scale.y=.35;m.position.set(x,y,z);g.add(m)}
function ascIvy(g,x,y0,y1,z,face){const M=ascMats();for(let y=y0;y<y1;y+=.05){if(Math.random()<.3)continue;const l=new THREE.Mesh(new THREE.CircleGeometry(ascRnd(.025,.045),5),M.ivy);l.position.set(x+ascRnd(-.06,.06),y,z+face*.005);l.rotation.y=face>0?0:Math.PI;l.rotation.z=ascRnd(0,6);g.add(l)}}
/* los cuatro tipos (centrados en la casilla, 1 × 1) */
function ascBuild(kind){const M=ascMats(),g=new THREE.Group(),S0=M.stone;
  const dirt=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),M.dirt);dirt.rotation.x=-Math.PI/2;dirt.position.y=.006;dirt.receiveShadow=true;g.add(dirt);
  const pebbles=n=>{for(let i=0;i<n;i++){const a=ascRnd(0,6.3),r=ascRnd(.2,.44);ascChunk(g,ascRnd(.025,.06),Math.cos(a)*r,.02,Math.sin(a)*r,ascPk(S0))}};
  if(kind==='muro'){/* tramo de muralla de sillares, roto por arriba, con sillares caídos delante */
    const bw=.2,bh=.11,bd=.2,cols=5,top=[];let h=ascRnd(4,7)|0;for(let c=0;c<cols;c++){h=Math.max(1,Math.min(7,h+(Math.random()<.5?-1:1)*(Math.random()<.6?1:2)));top.push(h)}
    for(let r=0;r<7;r++){const off=r%2?bw/2:0;for(let c=0;c<cols+(r%2?-1:0);c++){const ci=Math.min(cols-1,c+(r%2?1:0));if(r>=top[ci])continue;
      const x=-.45+bw/2+c*bw+off,last=r===top[ci]-1;ascBox(g,bw-.012,bh-.01,bd*(last?ascRnd(.75,1):1),x+ascRnd(-.006,.006),.01+bh/2+r*bh,ascRnd(-.01,.01),ascPk(S0),last?.035:.012)}}
    for(let c=0;c<cols;c++)if(Math.random()<.5)ascMoss(g,-.45+bw/2+c*bw,top[c]*bh+.01,0,.07);
    for(let i=0;i<3+Math.random()*3;i++){const x=ascRnd(-.38,.38),z=ascRnd(.18,.4)*(Math.random()<.75?1:-1),m=ascBox(g,bw*.9,bh,bd*.9,x,bh/2+.005,z,ascPk(S0),.03);m.rotation.set(ascRnd(-.3,.3),ascRnd(0,3),ascRnd(-.4,.4))}
    ascIvy(g,ascRnd(-.3,.3),.03,top[2]*bh*.8,bd/2+.002,1);pebbles(8)}
  else if(kind==='escombros'){/* montón de sillares y cascotes */
    for(let i=0;i<14;i++){const a=ascRnd(0,6.3),r=Math.sqrt(Math.random())*.36,s=ascRnd(.09,.2),y=(1-r/.4)*.26+s*.3,m=ascBox(g,s*ascRnd(1,1.6),s*.7,s,Math.cos(a)*r,y,Math.sin(a)*r,ascPk(S0),.03);m.rotation.set(ascRnd(-.5,.5),ascRnd(0,6),ascRnd(-.5,.5))}
    for(let i=0;i<10;i++){const a=ascRnd(0,6.3),r=Math.sqrt(Math.random())*.4;ascChunk(g,ascRnd(.04,.09),Math.cos(a)*r,(1-r/.42)*.18+.03,Math.sin(a)*r,ascPk(S0))}
    const beam=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,.07),new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:.9}));beam.position.set(0,.2,ascRnd(-.1,.1));beam.rotation.set(0,ascRnd(0,3),ascRnd(.2,.4));beam.castShadow=true;g.add(beam);
    ascMoss(g,ascRnd(-.1,.1),.3,ascRnd(-.1,.1),.08);pebbles(10)}
  else if(kind==='columna'){/* columna rota sobre su basa, con un tambor caído */
    ascBox(g,.56,.08,.56,0,.04,0,S0[1],.01);ascBox(g,.46,.07,.46,0,.115,0,S0[0],.01);
    const H=ascRnd(.45,.8),ph=ascRnd(0,6.3),ph2=ascRnd(0,6.3),sh=new THREE.CylinderGeometry(.16,.18,H,16,4),p=sh.attributes.position;
    for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),fl=1-.06*Math.max(0,Math.cos(a*8));p.setX(i,p.getX(i)*fl);p.setZ(i,p.getZ(i)*fl);if(y>H/2-.001){const cx=p.getX(i),cz=p.getZ(i),rr=Math.hypot(cx,cz);p.setY(i,y-(.05+.09*(.5+.5*Math.cos(a+ph))+.03*Math.sin(5*a+ph2))*(rr>.01?1:.6))}}sh.computeVertexNormals();
    const col=new THREE.Mesh(sh,S0[0]);col.position.y=.15+H/2;col.castShadow=col.receiveShadow=true;g.add(col);
    const dr=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.26,16),S0[2]);dr.rotation.set(0,ascRnd(0,6),Math.PI/2);dr.position.set(ascRnd(-.15,.15),.15,.3*(Math.random()<.5?1:-1));dr.castShadow=dr.receiveShadow=true;g.add(dr);
    ascMoss(g,0,.15+H-.05,0,.06);ascIvy(g,0,.16,.15+H*.7,.17,1);pebbles(9)}
  else{/* torreón derruido: base de ladrillo con almenas, alguna caída */
    const H=ascRnd(.32,.5),b=ascBox(g,.66,H,.66,0,H/2,0,M.brick,.012);b.material=M.brick;
    ascBox(g,.72,.05,.72,0,H+.02,0,S0[1],.01);
    for(const[x,z]of[[-.27,-.27],[.27,-.27],[-.27,.27],[.27,.27],[0,-.27],[0,.27],[-.27,0],[.27,0]]){if(Math.random()<.3)continue;ascBox(g,.15,ascRnd(.12,.18),.15,x,H+.04+.07,z,ascPk(S0),.02)}
    const m=ascBox(g,.15,.15,.15,ascRnd(-.3,.3),.075,.42,S0[2],.03);m.rotation.set(ascRnd(-.4,.4),ascRnd(0,3),ascRnd(-.4,.4));
    ascIvy(g,ascRnd(-.2,.2),.03,H*.9,.335,1);ascIvy(g,ascRnd(-.2,.2),.03,H*.7,-.335,-1);ascMoss(g,ascRnd(-.15,.15),H+.05,ascRnd(-.15,.15),.09);pebbles(8)}
  return g}
function ascObsSet(list){for(const k in RAPF.bl)delete RAPF.bl[k];for(const z of list||[])RAPF.bl[z[0]+','+z[1]]='barr';
  try{advGridMask()}catch(e){}
  if(!R3)return;if(R3.ascObs){R3.ascObs.parent&&R3.ascObs.parent.remove(R3.ascObs);R3.ascObs=null}
  if(!list||!list.length)return;const g=new THREE.Group();R3.ascObs=g;(R3.rapG||R3.scene).add(g);
  for(const z of list){const w=W(z[0],z[1]),kind=z[2]||ASC_OBK[(z[0]*7+z[1]*3)%ASC_OBK.length],o=new THREE.Group(),inner=ascBuild(kind);
    inner.rotation.y=(Math.random()*4|0)*Math.PI/2+ascRnd(-.15,.15);o.add(inner);o.scale.z=CZ;o.position.set(w.x,0,w.z);g.add(o)}}
function ascBattle(k){const a=ascLoad();if(!a)return;const n=a.map.nodes[k],boss=n.k==='bos';
  const want=boss?'jefe':'rapid',cur=JEFM?'jefe':RAPM?'rapid':'otro';
  if(want!==cur){try{if(localStorage.getItem('lgc:ascprev')==null)localStorage.setItem('lgc:ascprev',localStorage.getItem('lgc:board')||'fast');localStorage.setItem('lgc:board',want);sessionStorage.setItem('lgc:ascgo',k)}catch(e){}
    /* que la cuenta guarde ya el tablero nuevo (si no, al recargar podría volver el de antes) */try{if(typeof ACC!=='undefined'&&ACC){clearTimeout(prefT);accPatch({prefs:prefsGet()})}}catch(e){}setTimeout(()=>location.reload(),700);return}
  document.querySelectorAll('.ascov').forEach(o=>o.remove());
  if(!boss&&!a.foes[k]){a.foes[k]=ascFoes(a,n);ascSave(a)}
  if(!boss&&!a.foes[k].obs){a.foes[k].obs=ascObsGen(n.f);ascSave(a)}
  const F=RAPF,Fz=boss?null:a.foes[k];
  ascDentro(k);
  ASCB={k,end:0,mv:ascB(a,'mv'),ap:ascLv(ascMeta(),a.fac).ap||0,boost:null,cn:{...CN}};ASCB.boost=ascBoost(a);
  if(boss&&T.Bo&&ascBossK(a)==='vor'){ASCB.boost.Bo={hp:T.Bo.hp,r:T.Bo.r};T.Bo.hp=VOR_HP;T.Bo.r=VOR_ATK}   /* Vorax: 8 de daño y 200 de vida */
  else if(boss&&ascRonda(a)>1&&T.Bo){const R=ascRonda(a);ASCB.boost.Bo={hp:T.Bo.hp,r:T.Bo.r};T.Bo.hp=Math.round(T.Bo.hp*(1+.5*(R-1)));T.Bo.r+=R-1}   /* Gárgola del ascenso 2: 150 de vida (+50 %) y +1 de ataque */
  /* ascenso 3: los enemigos de las salas tienen +1 de vida (v608: antes +3 de vida y +1 de ataque); ascUnboost lo deshace */
  if(!boss&&ascRonda(a)>=ASC_RONDAS)for(const z of Fz.list)if(T[z.t]&&!ASCB.boost[z.t]){ASCB.boost[z.t]={hp:T[z.t].hp,r:T[z.t].r};T[z.t].hp+=1}   /* Gárgola: +30 % de vida y +1 de ataque por cada ascenso */
  try{for(const kk in THUMB)delete THUMB[kk];if(typeof BIGIMG!=='undefined')for(const kk in BIGIMG)delete BIGIMG[kk]}catch(e){}
  const mine=ascPlace(a.units,F.r1,F.r1-1,'blue','a');
  mine.forEach((p,i)=>{p.asc=1;const u=a.units[i],h=ascHp(a,u);if(h<T[u.t].hp)p.hp=h});
  const foes=boss?jefSetup():ascPlace(Fz.list,F.r0,F.r0+1,'red','r');
  STORY=false;RIVAL=null;mode='ai';AISIDE='red';S=fresh();
  S.fac={blue:a.fac,red:boss?'red':Fz.fac};S.ai=aiResolve({diff:boss?'normal':Fz.diff,style:boss?'neutra':Fz.style});
  if(boss){const bk=ascBossK(a);S.ap=null;S.jefB=bk;jefSetBoss(bk)}
  AISAY={n:-1,t:0};GST={tn:-1,adv:0,n:0};draft={};sel=null;pick=null;prevPos={};
  CN.blue=(typeof accName==='function'&&accName())||'Tú';CN.red=boss?ascBossB(a).n:'La torre';
  document.body.classList.add('ascfight');if(R3)R3.side=null;ascObsSet(boss?[]:Fz.obs);
  /* colocación: el jugador pone sus unidades en sus 2 filas (como en el Modo Aventura: ADVD = cuántas de cada tipo) */
  ASCB.setup=1;ASCB.mine=mine;ASCB.foes=foes;ASCB.start=boss?`👑 ${ascBossB(a).n}: ${T.Bo.r} de ataque y ${T.Bo.hp} de vida. ¡${ascBossK(a)==='vor'?'Derrótalo':'Derrótala'} para conquistar el castillo!`:`${ASC_SALA[n.k].i} ${ASC_SALA[n.k].n} · ${ascRondaTxt(a)}piso ${n.f+1}: acaba con todos los enemigos.`;
  ASCB.dk0=DECK;ADVD={};for(const u of a.units)ADVD[u.t]=(ADVD[u.t]||0)+1;DECK=a.units.length;
  S.myd={blue:a.units.map(u=>({t:u.t,sk:u.sk}))};
  if(typeof curV!=='undefined')try{curV='blue'}catch(e){}
  render();ascArena();
  ASCB.iv=setInterval(ascTick,400);
  setTimeout(()=>{try{toast('Coloca tus unidades en tus 2 filas (o pulsa «Al azar») y dale a «¡Listo!».')}catch(e){}},600)}
/* resucitar (Sacerdote y demás) en el ascenso: la carta que vuelve es la unidad que había caído, y si sobrevive sigue en el grupo */
{const rz0=applyRez;applyRez=function(S0,hid,t){const patch=rz0(S0,hid,t);try{const h=S0.board.find(q=>q.id===hid);
  if(ASCB&&h&&h.c==='blue'&&patch&&patch.board){const a=ascLoad(),used=new Set(patch.board.filter(q=>q.c==='blue'&&q.asc).map(q=>q.ai!=null?q.ai:+q.id.slice(1))),
    np=patch.board.find(q=>q.c==='blue'&&q.t===t&&!q.asc),idx=a?a.units.findIndex((u,i)=>u.t===t&&!used.has(i)):-1;if(np&&idx>=0){np.asc=1;np.ai=idx}}}catch(e){console.warn(e)}return patch}}
/* al colocar en el ascenso no hay límite de legendarias (las has comprado o ganado): solo cuenta que coloques todas tus unidades en tus filas */
{const de0=deckErr;deckErr=function(dr){if(!(ASCB&&ASCB.setup))return de0(dr);const m={},e=[],V='blue';Object.values(dr).forEach(t=>m[t]=(m[t]||0)+1);const n=Object.values(dr).length;
  if(n>DK())e.push(`hay ${n} cartas y el máximo es ${DK()}`);for(const t in m)if(m[t]>((ADVD&&ADVD[t])||0))e.push(`${m[t]}× ${N(t,V)} (máximo ${(ADVD&&ADVD[t])||0})`);
  if(FIELD){const bad=Object.keys(dr).filter(k=>{const[r,c]=k.split(',').map(Number);return!inZone(V,r,c)}).length;if(bad)e.push(`${bad} carta${bad>1?'s':''} fuera de tus filas`)}
  return e.join(' · ')}}
/* «¡Listo!» en el ascenso: cada carta colocada se convierte en una de tus unidades (con su vida) y empieza el combate */
{const ru0=readyUp;readyUp=function(){if(!ASCB||!ASCB.setup)return ru0();if(deckErr(draft))return;
  const pool=ASCB.mine.slice(),pieces=[];
  for(const[k,t]of Object.entries(draft)){const[r,x]=k.split(',').map(Number),i=pool.findIndex(z=>z&&z.t===t);if(i<0)continue;const p={...pool[i],r,x};pool[i]=null;pieces.push(p)}
  for(const z of pool)if(z)pieces.push(z);
  ADVD=null;DECK=ASCB.dk0||DECK0;ASCB.setup=0;draft={};pick=null;sel=null;
  const foes=ASCB.foes;
  save({blue:{ready:true,pieces},red:{ready:true,pieces:foes},phase:'play',turn:'blue',coin:'blue',cid:Math.random().toString(36).slice(2,8),board:[...pieces,...foes],...(ASCB.ap?{ap:AP_MAX+(S.jefB?1:0)+ASCB.ap}:{})});
  const msg=ASCB.start;setTimeout(()=>{try{toast(msg)}catch(e){}},600)}}
/* «Acciones por turno» de Tu equipo: puntos de acción de más en cada turno tuyo */
{const to0=turnOver;turnOver=function(S0,patch){const nx=patch.turn||other(S0.turn),p=to0(S0,patch);if(ASCB&&ASCB.ap&&!ASCB.setup&&nx==='blue'&&p&&p.ap!=null)p.ap+=ASCB.ap;return p}}
// fin del combate (o si se sale con «Salir»)
// entorno: el nivel del castillo (js/mapas.js); el tablero no cambia
function ascArena(){if(ASCB)mapaPon('Map_Castillo')}
function ascTick(){if(!ASCB)return;
  ascArena();
  if(!S||mode!=='ai'){clearInterval(ASCB.iv);setArena(false);ascDentro(null);ENT_SOLO=false;ascUnboost();ascObsSet([]);if(ASCB.setup){ADVD=null;DECK=ASCB.dk0||DECK0}Object.assign(CN,ASCB.cn);ASCB=null;document.body.classList.remove('ascfight');return}   // se ha salido de la partida: la sala sigue sin hacer
  if(S.phase==='over'&&!animating&&!ASCB.end){ASCB.end=1;const won=S.winner==='blue';setTimeout(()=>ascAfter(won),4500)}}
function ascAfter(won){if(!ASCB)return;const a=ascLoad(),k=ASCB.k;clearInterval(ASCB.iv);ascDentro('map');
  const alive={};if(S&&S.board)for(const p of S.board)if(p.c==='blue'&&p.asc&&HP(p)>0)alive[p.ai!=null?p.ai:+p.id.slice(1)]=HP(p);
  ascObsSet([]);ascUnboost();Object.assign(CN,ASCB.cn);ASCB=null;document.body.classList.remove('ascfight');
  try{stopEndMusic()}catch(e){}
  mode=null;S=null;draft={};sel=null;pick=null;AISIDE='blue';if(R3)R3.side=null;render();
  if(!a)return;const n=a.map.nodes[k];
  if(!won){ascSave(null);ascRestoreBoard();const ov=ascOv('dim');
    ov.innerHTML=`<div class="menu-card glass ascroom"><div class="ic">💀</div><h2>Has caído en la torre</h2><div style="opacity:.85">Tu grupo no ha podido superar ${n.k==='bos'?ascBossB(a).al+' '+ascBossB(a).n:'la sala del piso '+(n.f+1)}. Llegaste hasta el piso ${ascPiso(a)}.</div><button class="btn-gold" id="awY">Volver al menú</button></div>`;
    ov.querySelector('#awY').onclick=()=>ov.remove();return}
  const lost=[];a.units=a.units.filter((u,i)=>{if(alive[i]==null){lost.push(u);return false}const mx=ascMax(a,u);u.hp=alive[i]>=mx?null:alive[i];return true});
  a.caidas=(a.caidas||[]).concat(lost.map(u=>({t:u.t,sk:u.sk})));   /* cartas caídas en este ascenso: vuelven al vencer a la Gárgola */
  const gan=ascGana(n.k,n.f,a.ronda),ganH=`<div class="ascgan">Ganas <b>+${gan.mon} 🔷</b> monedas de ascensión y <b>+${gan.oro.toLocaleString('es-ES')} 🪙</b> de oro</div>`;
  if(n.k==='bos'){const own=new Set(a.units.map(u=>u.t)),L=shuffle((a.pool||ascPool(a.fac).map(t=>({t,sk:a.fac}))).filter(z=>ISLEG(z.t)&&!own.has(z.t)));
    a.win={ganH,lost:lost.map(u=>u.t+'|'+u.sk),offer:L.slice(0,3)};a.at='B';if(!a.done.includes('B'))a.done.push('B');ascSave(a);ascWin(a);return}
  const ov=ascOv('dim');
  ov.innerHTML=`<div class="menu-card glass ascroom"><div class="ic">🏆</div><h2>¡Sala superada!</h2>${ganH}
    <div class="ascfoes">${a.units.map(u=>ascUnitHTML(a,u)).join('')}</div>
    ${lost.length?`<div style="color:#ff8a6a;font-size:13px">Has perdido: ${lost.map(u=>ascEsc(N(u.t,u.sk))).join(', ')}</div>`:'<div style="opacity:.7;font-size:13px">¡No has perdido ninguna unidad!</div>'}
    ${n.k==='eli'?`<div class="glab">Premio de la Élite: elige un beneficio</div><div class="ascben">${Object.entries(ASC_BEN).map(([b,B])=>`<button data-b="${b}"><i>${B.i}</i><b>${B.n}</b><small>${B.d}</small></button>`).join('')}</div>`:'<button class="btn-gold" id="awY">Seguir subiendo</button>'}</div>`;
  mydLazy(ov);
  ov.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{ascSfx();ascBenefit(a,b.dataset.b);ascPass(a,k)});
  const y=ov.querySelector('#awY');if(y)y.onclick=()=>{ascSfx();ascPass(a,k)}}
/* Gárgola derrotada: eliges 2 legendarias de 3 (gratis, para este ascenso) y empieza el siguiente ascenso desde abajo, más difícil */
function ascWin(a){const W=a.win||{offer:[]},R=ascRonda(a),need=Math.min(2,W.offer.length);let pick=[];const ov=ascOv('dim');
  /* 3.er ascenso: Vorax derrotado = fin. El castillo es tuyo y el ascenso termina */
  if(R>=ASC_RONDAS){ov.innerHTML=`<div class="menu-card glass ascroom" style="width:min(680px,94vw)"><img src="${JEF_BOSS.vor.img}" alt="" style="width:170px;height:224px;object-fit:cover;border-radius:12px;margin:0 auto;box-shadow:0 0 40px #ff6a1a88;filter:grayscale(.6) brightness(.7)">
      <h2>👑 ¡El castillo es tuyo!</h2>${W.ganH||''}<div style="opacity:.9">Has derrotado a Vorax, devora castillos, y has completado los ${ASC_RONDAS} ascensos con ${a.units.length} unidad${a.units.length===1?'':'es'} en pie.</div>
      <div class="ascfoes">${a.units.map(u=>ascUnitHTML(a,u)).join('')}</div><div style="opacity:.7;font-size:12.5px">Tu tiempo queda apuntado en «Tu tiempo de ascenso». Lo que has comprado (unidades, facciones, aliados y mejoras) se queda para el próximo ascenso.</div>
      <button class="btn-gold" id="awF">Volver al menú</button></div>`;mydLazy(ov);
    ov.querySelector('#awF').onclick=()=>{ascSave(null);ov.remove();ascRestoreBoard();ascOpen()};return}
  const draw=()=>{ov.innerHTML=`<div class="menu-card glass ascroom" style="width:min(680px,94vw)"><div class="ic">👑</div><h2>¡Has conquistado el castillo!</h2>${W.ganH||''}
    <div style="opacity:.85">${R>1?`Ascenso ${R} completado (de ${ASC_RONDAS}). `:''}Has derrotado a la Gárgola Ancestral con ${a.units.length} unidad${a.units.length===1?'':'es'} en pie.</div>
    <div class="ascfoes">${a.units.map(u=>ascUnitHTML(a,u)).join('')}</div>
    <div class="glab">¡La torre se alza de nuevo! Elige ${need} legendaria${need===1?'':'s'} gratis para el Ascenso ${R+1}</div>
    <div class="ascmer">${W.offer.map((z,i)=>`<button class="ascc leg" data-l="${i}" style="${pick.includes(i)?'border-color:#f3d27e;box-shadow:0 0 16px #f3d27e':''}">${mydImg(z.t,z.sk)}<b>${ascEsc(N(z.t,z.sk))}</b><small>⚔ ${T[z.t].r} · ❤ ${T[z.t].hp}${pick.includes(i)?' · ✔':''}</small></button>`).join('')||'<div class="ascs">Ya tienes todas las legendarias de tu facción.</div>'}</div>
    <div style="opacity:.7;font-size:12.5px">El Ascenso ${R+1} empieza desde abajo con todo el grupo curado ${(a.caidas||[]).length?`y <b>recuperas las ${(a.caidas||[]).length} carta${(a.caidas||[]).length===1?'':'s'} que cayeron</b> (hasta ${ASC_MAX} en el grupo)`:''}, pero es más difícil: ya en los primeros pisos hay legendarias enemigas y ${R+1>=ASC_RONDAS?'arriba espera el último Boss: <b>Vorax, devora castillos</b>':'la Gárgola es más fuerte'}. Se ganan más monedas.</div>
    <button class="btn-gold" id="awN" ${pick.length===need?'':'disabled'}>Empezar el Ascenso ${R+1}</button><button id="awX">Volver al menú (se guarda)</button></div>`;
    ov.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const i=+b.dataset.l,j=pick.indexOf(i);if(j>=0)pick.splice(j,1);else if(pick.length<need)pick.push(i);ascSfx();draw()});
    ov.querySelector('#awN').onclick=()=>{if(pick.length!==need)return;try{sfx.reveal()}catch(e){ascSfx()}
      for(const i of pick){const z=W.offer[i];a.units.push({t:z.t,sk:z.sk,hp:null})}
      /* v608: también vuelven las cartas que cayeron en este ascenso (hasta el máximo del grupo; una legendaria no se repite) */
      for(const z of a.caidas||[]){if(a.units.length>=ASC_MAX)break;if(ISLEG(z.t)&&a.units.some(u=>u.t===z.t))continue;a.units.push({t:z.t,sk:z.sk,hp:null})}a.caidas=[];
      for(const u of a.units)u.hp=null;
      a.ronda=R+1;a.map=ascGen();a.at=null;a.done=[];a.foes={};delete a.win;ascSave(a);ascMap()};
    ov.querySelector('#awX').onclick=()=>{ov.remove();ascRestoreBoard()};
    mydLazy(ov)};
  draw()}
// después de recargar para cambiar de tablero: entra en la sala que se había elegido
// al arrancar: vuelve a donde estabas (combate recién pedido, o Ascenso en marcha al reiniciar el navegador)
try{const k=sessionStorage.getItem('lgc:ascgo')||(ascLoad()?localStorage.getItem('lgc:ascin'):null);if(k){sessionStorage.removeItem('lgc:ascgo');let n=0;
  const go=()=>{if((typeof R3==='undefined'||!R3)&&n++<40){setTimeout(go,300);return}if(k==='map')ascMap();else if(ascLoad()&&ascLoad().map.nodes[k])ascBattle(k);else{ascDentro(null);ENT_SOLO=false}};setTimeout(go,900)}}catch(e){}

// ---------- «Tu tiempo de ascenso»: cronómetro que SOLO corre dentro de las salas ----------
// Corre desde que abres una sala del mapa hasta que la terminas (combate y colocación incluidos). Parado en el mapa, los menús,
// la pantalla de «¡Sala superada!» y con la ventana en segundo plano. Se guarda aparte del ascenso ('lgc:asctime', ligado a a.t)
// para que nada lo pise; los récords van en la meta (m.tiempos = {best1, best2, hist:[{d,a1,a2,tot}]}).
const ASC_TKEY='lgc:asctime';
function ascTGet(a){let st=null;try{st=JSON.parse(localStorage.getItem(ASC_TKEY))}catch(e){}
  if(!st||!a||st.t!==a.t)st={t:a?a.t:null,ms:[],rec:{}};if(!Array.isArray(st.ms))st.ms=[];st.rec=st.rec||{};
  if(!Array.isArray(st.salas))st.salas=[];   /* una entrada por sala terminada: {r: ascenso, k: sala, kd: tipo, p: piso, ms, ok} */
  return st}
function ascTSet(st){try{localStorage.setItem(ASC_TKEY,JSON.stringify(st))}catch(e){}}
const ascTTot=st=>(st&&st.ms||[]).reduce((s,v)=>s+(v||0),0);
const ascHMS=ms=>{const s=Math.floor((ms||0)/1000),h=Math.floor(s/3600),m=Math.floor(s/60)%60,ss=s%60,p=n=>String(n).padStart(2,'0');return(h?h+':'+p(m):m)+':'+p(ss)};
// relojito en pantalla durante el combate: tiempo de esta sala y total (en la colocación sale parado)
function ascClk(st,on){let el=document.getElementById('ascclk');
  if(!ASCB||!st){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='ascclk';el.style.cssText='position:fixed;left:14px;top:72px;z-index:40;padding:7px 12px;border-radius:10px;background:#0d0b0acc;border:1px solid #b8902e88;color:#efe6d2;font:600 13px Inter,sans-serif;box-shadow:0 4px 14px #000a;pointer-events:none;font-variant-numeric:tabular-nums';document.body.appendChild(el)}
  const cur=st.cur&&st.cur.k===ASCB.k?st.cur.ms:0;
  const vt=typeof VERT==='function'&&VERT();   /* 9-dic-2026 (lo pidió David): móvil en vertical = reloj corto arriba a la derecha; jugando, debajo del marcador a la izquierda de ⚙ */
  el.innerHTML=vt?`⏱️ <b style="color:#f3d27e">${ascHMS(cur)}</b> · Total <b style="color:#f3d27e">${ascHMS(ascTTot(st))}</b>${on?'':' ⏸'}`:`⏱️ Esta sala <b style="color:#f3d27e">${ascHMS(cur)}</b> · Total <b style="color:#f3d27e">${ascHMS(ascTTot(st))}</b>${on?'':' <span style="opacity:.6">⏸</span>'}`;
  if(vt){const sb=document.body.classList.contains('cornui')&&document.getElementById('sb'),r0=sb?sb.getBoundingClientRect():null,r=r0&&r0.height?r0:null;
    if(r){el.style.setProperty('top',Math.round(r.bottom+8)+'px','important');el.style.setProperty('right','84px','important')}else{el.style.removeProperty('top');el.style.removeProperty('right')}}}
let ASCT_L=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(2000,now-ASCT_L);ASCT_L=now;
  if(!ASCB){ascClk(null);return}
  const a=ascLoad();if(!a){ascClk(null);return}const st=ascTGet(a);
  const on=!document.hidden&&!ASCB.setup&&typeof S!=='undefined'&&S&&S.phase==='play';   /* solo cuenta el combate: desde «¡Listo!» (tras colocar) hasta que acaba */
  if(on){const r=ascRonda(a)-1;st.ms[r]=(st.ms[r]||0)+dt;
    if(!st.cur||st.cur.k!==ASCB.k||st.cur.r!==r+1)st.cur={k:ASCB.k,r:r+1,ms:0};st.cur.ms+=dt;ascTSet(st)}
  ascClk(st,on)},1000);
// al acabar un combate: se apunta el tiempo de esa sala y se enseña en la pantalla de después
{const af0=ascAfter;ascAfter=function(won){let info=null;
  try{if(ASCB){const a=ascLoad(),k=ASCB.k;if(a&&a.map.nodes[k]){const n=a.map.nodes[k],st=ascTGet(a),ms=st.cur&&st.cur.k===k?st.cur.ms:0;
    st.salas.push({r:ascRonda(a),k,kd:n.k,p:n.k==='bos'?ASC_PISOS+1:n.f+1,ms,ok:won?1:0});st.cur=null;ascTSet(st);info={ms,tot:ascTTot(st)}}}}catch(e){console.warn(e)}
  const res=af0.apply(this,arguments);ascClk(null);
  if(info)setTimeout(()=>{const box=document.querySelector('.ascov .ascroom');if(!box||box.querySelector('.asctime'))return;const d=document.createElement('div');d.className='asctime';
    d.style.cssText='padding:8px 12px;border-radius:10px;background:#ffffff0d;border:1px solid #b8902e55;font-variant-numeric:tabular-nums';
    d.innerHTML=`⏱️ Tiempo en esta sala: <b style="color:#f3d27e">${ascHMS(info.ms)}</b> · Total: <b style="color:#f3d27e">${ascHMS(info.tot)}</b>`;
    (box.querySelector('.ascgan')||box.querySelector('h2')).after(d)},60);
  return res}}
// al conquistar el castillo se apunta el tiempo (una sola vez por ascenso) y los récords
{const aw0=ascWin;ascWin=function(a){try{const R=ascRonda(a),st=ascTGet(a);if(!st.rec[R]){st.rec[R]=1;ascTSet(st);
    const m=ascMeta(),T0=m.tiempos=m.tiempos||{hist:[]};if(!Array.isArray(T0.hist))T0.hist=[];
    if(R===1&&st.ms[0]&&(!T0.best1||st.ms[0]<T0.best1))T0.best1=st.ms[0];
    if(R===2){const tot=(st.ms[0]||0)+(st.ms[1]||0);if(!T0.best2||tot<T0.best2)T0.best2=tot;T0.hist.push({d:Date.now(),a1:st.ms[0]||0,a2:st.ms[1]||0,tot});T0.hist=T0.hist.slice(-5)}
    ascMetaSave(m)}}catch(e){console.warn(e)}return aw0.apply(this,arguments)}}
// pantalla del botón «Tu tiempo de ascenso»
function ascTiempo(){const a=ascLoad(),m=ascMeta(),T0=m.tiempos||{},ov=ascOv('dim');
  const st=a?ascTGet(a):null,R=a?ascRonda(a):0,fila=(lbl,v,est)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 14px;border-radius:10px;background:#ffffff0d;border:1px solid #b8902e44"><span>${lbl}</span><span style="opacity:.7;font-size:12.5px;margin-left:auto">${est||''}</span><b style="font-variant-numeric:tabular-nums;font-size:17px;color:#f3d27e;min-width:58px;text-align:right">${v}</b></div>`;
  let cur='';
  if(a){const n=Math.max(2,R),rows=[];
    for(let i=1;i<=n;i++){const done=i<R||(i===R&&a.win),est=done?'✔ completado':i===R?'⏳ en curso':'— sin empezar',ss=st.salas.filter(s=>s.r===i);
      rows.push(fila(`<b>Ascenso ${i}</b>`,ascHMS(st.ms[i-1]),est));
      if(ss.length)rows.push(`<div style="display:flex;flex-direction:column;gap:4px;margin:0 0 4px 18px">${ss.map(s=>{const Z=ASC_SALA[s.kd]||{i:'⚔️',n:'Sala'};return fila(`${Z.i} Piso ${s.p} · ${Z.n}`,ascHMS(s.ms),s.ok?'':'💀 perdida')}).join('')}</div>`)}
    cur=`<div class="glab">Tu ascenso de ahora</div>${fila('<b>⏱️ Tiempo total</b>',ascHMS(ascTTot(st)))}${rows.join('')}${fila('<b>Total de los 2 primeros ascensos</b>',ascHMS((st.ms[0]||0)+(st.ms[1]||0)),R>2||(R===2&&a.win)?'✔':'')}`}
  else cur=`<div style="opacity:.75">No tienes ningún ascenso en marcha. Empieza uno y el reloj contará lo que tardas en cada combate.</div>`;
  const hist=(T0.hist||[]).slice().reverse();
  ov.innerHTML=`<div class="menu-card glass ascroom" style="text-align:left;width:min(620px,94vw)"><div class="ic" style="text-align:center">⏱️</div><h2 style="text-align:center">Tu tiempo de ascenso</h2>
    <div style="opacity:.7;font-size:13px;text-align:center">El reloj solo corre durante los combates: empieza al darle a «¡Listo!» después de colocar y se para al acabar. En el mapa, los menús y la colocación está parado.</div>
    ${cur}
    <div class="glab">Tus récords</div>
    ${fila('🏆 Mejor tiempo en 2 ascensos',T0.best2?ascHMS(T0.best2):'—')}${fila('Mejor tiempo en el Ascenso 1',T0.best1?ascHMS(T0.best1):'—')}
    ${hist.length?`<div class="glab">Últimas veces que completaste los 2 ascensos</div>${hist.map(h=>fila(new Date(h.d).toLocaleDateString('es-ES'),ascHMS(h.tot),`${ascHMS(h.a1)} + ${ascHMS(h.a2)}`)).join('')}`:''}
    <button class="btn-gold" id="atX">Volver</button></div>`;
  ov.querySelector('#atX').onclick=()=>{ascSfx();ascOpen()}}

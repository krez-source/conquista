// ---------- cuentas: usuario + PIN numérico (se guarda solo su huella PBKDF2 con sal) ----------
let ACC=null,accMsg='',accBusy=false,accEdit=false;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function pinHash(pin,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:150000,hash:'SHA-256'},k,256))}
const accKey=u=>u.trim().toLowerCase().replace(/[^a-z0-9_ñ-]/g,'');
const accRef=u=>db.doc('accounts/'+accKey(u));
function accSave(){const d={u:ACC.u,h:ACC.h};try{(ACC.rem?localStorage:sessionStorage).setItem('lgc:acc',JSON.stringify(d));(ACC.rem?sessionStorage:localStorage).removeItem('lgc:acc')}catch(e){}}
function accForget(){try{localStorage.removeItem('lgc:acc');sessionStorage.removeItem('lgc:acc')}catch(e){}}
async function accLogin(u,pin,rem,create){
  if(!db){accMsg='Las cuentas necesitan abrir el juego desde su enlace de Claude.';return render()}
  const k=accKey(u);if(k.length<3){accMsg='El usuario necesita al menos 3 letras o números.';return render()}
  if(!/^\d{4,8}$/.test(pin)){accMsg='El PIN son de 4 a 8 números.';return render()}
  accBusy=true;accMsg='';render();
  try{const snap=await accRef(k).get();
    if(create){if(snap.exists){accMsg='Ese usuario ya existe. Inicia sesión.';accBusy=false;return render()}
      const salt=hex(crypto.getRandomValues(new Uint8Array(16))),h=await pinHash(pin,salt);
      const d={u:k,alias:u.trim().slice(0,18),salt,h,stats:{w:0,l:0,t:0},presets:[],created:Date.now()};await accRef(k).set(d);ACC={...d,rem};prefsLoad()}
    else{if(!snap.exists){accMsg='No existe ese usuario. Puedes crear la cuenta.';accBusy=false;return render()}
      const d=snap.data(),h=await pinHash(pin,d.salt);if(h!==d.h){accMsg='PIN incorrecto.';accBusy=false;return render()}ACC={...d,rem};prefsLoad()}
    accSave();accMsg=''}catch(e){accMsg='No se pudo conectar. Inténtalo otra vez.'}
  accBusy=false;render()}
async function accRestore(){let d=null;try{d=JSON.parse(localStorage.getItem('lgc:acc')||sessionStorage.getItem('lgc:acc')||'null')}catch(e){}
  if(!d||!db)return;try{const snap=await accRef(d.u).get();if(snap.exists&&snap.data().h===d.h){ACC={...snap.data(),rem:!!localStorage.getItem('lgc:acc')};prefsLoad();render()}else accForget()}catch(e){}}
// opciones del jugador (colores, marcos, cámara, reglas, IA...) guardadas también en su cuenta
const PREFK=['lgc:gfx','lgc:icomp','lgc:sb','lgc:board','lgc:glow','lgc:frame','lgc:camo','lgc:camfix','lgc:cem2','lgc:opt','lgc:aiopt','lgc:facs','lgc:cards'];let prefT=null,prefOff=false;
function prefsGet(){const o={};for(const k of PREFK){try{const v=localStorage.getItem(k);if(v!=null)o[k]=v}catch(e){}}return o}
try{const _set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){_set.call(this,k,v);if(!prefOff&&this===localStorage&&PREFK.includes(k)&&ACC){clearTimeout(prefT);prefT=setTimeout(()=>accPatch({prefs:prefsGet()}),800)}}}catch(e){}
function prefsLoad(){if(!ACC)return;if(!ACC.prefs){const o=prefsGet();if(Object.keys(o).length)accPatch({prefs:o});return}
  prefOff=true;try{for(const k in ACC.prefs)if(PREFK.includes(k))localStorage.setItem(k,ACC.prefs[k])}catch(e){}prefOff=false;
  try{const v=JSON.parse(localStorage.getItem('lgc:glow'));if(v&&v.me&&v.foe)GLOWP=v}catch(e){}
  try{const v=JSON.parse(localStorage.getItem('lgc:frame'));if(v&&v.me&&v.foe)FRAMEP=v}catch(e){}
  if(!MOVIL){try{CAMO=Object.assign({...CAMD},JSON.parse(localStorage.getItem(CAMK)||'{}'))}catch(e){}
  try{const v=localStorage.getItem(CFK);camFix=v===null?MOVIL:v==='1';if(R3)R3.side=null}catch(e){}}
  if(!MOVIL)try{const v=JSON.parse(localStorage.getItem('lgc:gfx')||'null');if(v){Object.assign(GFX,v);gfxApply()}}catch(e){}
  if(!MOVIL)try{SBON=localStorage.getItem('lgc:sb')==='1';ICOMP=localStorage.getItem('lgc:icomp')==='1'}catch(e){}
  try{const v=JSON.parse(localStorage.getItem('lgc:opt')||'null');if(v)OPT=v}catch(e){}
  try{const v=JSON.parse(localStorage.getItem('lgc:aiopt')||'null');if(v)AIOPT=v}catch(e){}
  try{refreshThumbs()}catch(e){}}
async function accPatch(patch){if(!ACC)return;Object.assign(ACC,patch);try{await accRef(ACC.u).update(patch)}catch(e){toast('No se pudo guardar en tu cuenta.')}}
const accName=()=>ACC?ACC.alias||ACC.u:null;
function accHTML(){
  if(ACC)return `<div class="acc"><div class="acc-who"><div class="acc-av">${(accName()[0]||'?').toUpperCase()}</div><div>
      ${accEdit?`<input id="aliasIn" maxlength="18" value="${accName().replace(/"/g,'')}" aria-label="Alias">`:`<b>${accName()}</b>`}
      <small>@${ACC.u} · ${ACC.stats.w} V · ${ACC.stats.l} D · ${ACC.stats.t} E</small></div></div>
    <div class="acc-act">${accEdit?'<button id="aliasOk">Guardar</button>':'<button id="aliasEd" title="Cambiar alias">Alias</button>'}<button id="accOut">Salir</button></div></div>`;
  return `<div class="acc acc-in"><div class="acc-row"><input id="accU" placeholder="Usuario" autocomplete="username" maxlength="18">
      <input id="accP" placeholder="PIN" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="current-password"></div>
    <div class="acc-row"><label class="acc-rem"><input type="checkbox" id="accR" checked> Recordar sesión</label>
      <button id="accL" ${accBusy?'disabled':''}>Entrar</button><button id="accC" ${accBusy?'disabled':''}>Crear cuenta</button></div>
    ${accMsg?`<div class="acc-msg">${accMsg}</div>`:''}</div>`}
function bindAcc(){
  const L=document.getElementById('accL');if(L){const go=c=>accLogin(document.getElementById('accU').value,document.getElementById('accP').value,document.getElementById('accR').checked,c);
    L.onclick=()=>go(false);document.getElementById('accC').onclick=()=>go(true);document.getElementById('accP').onkeydown=e=>{if(e.key==='Enter')go(false)}}
  const o=document.getElementById('accOut');if(o)o.onclick=()=>{ACC=null;accForget();render()};
  const ed=document.getElementById('aliasEd');if(ed)ed.onclick=()=>{accEdit=true;render();const i=document.getElementById('aliasIn');i&&i.focus()};
  const ok=document.getElementById('aliasOk');if(ok){const sv=()=>{const v=document.getElementById('aliasIn').value.trim().slice(0,18);accEdit=false;if(v)accPatch({alias:v});render()};ok.onclick=sv;document.getElementById('aliasIn').onkeydown=e=>{if(e.key==='Enter')sv()}}}
// estadísticas: una vez por partida terminada
function accResult(res){if(!ACC||mode==='local'||ADV)return;const k='lgc:res:'+(mode==='online'?code:'ai')+':'+(S.n||0)+':'+ACC.u;
  try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1')}catch(e){}
  const st={...ACC.stats};st[res==='win'?'w':res==='lose'?'l':'t']++;accPatch({stats:st})}
// presets de despliegue (se guardan como si fueras la Oscuridad y se giran para la Luz)
const pFlip=(k,col)=>{const[r,c]=k.split(',').map(Number);return(col==='blue'?LR-r:r)+','+c};
let presetUI=null;
const GAME_PRESETS=[
  {n:'Fortaleza',d:'Orbe atrás en el centro, runa y sanador a su lado',c:[[0,5,'F'],[0,6,'B'],[0,4,'H'],[0,1,'R'],[0,10,'R'],[0,7,'G'],[1,4,'G'],[1,7,'So'],[1,3,'M'],[1,8,'Ma'],[1,2,'Br'],[2,5,'Ca'],[2,4,'Te'],[2,7,'Te'],[2,6,'So'],[2,0,'D'],[2,11,'D']]},
  {n:'Flanco',d:'Orbe escondido en una esquina con guardia; ataque por el otro lado',c:[[0,0,'F'],[0,2,'B'],[0,1,'G'],[0,4,'H'],[0,10,'R'],[0,11,'Ma'],[1,0,'G'],[1,1,'So'],[1,3,'M'],[1,8,'Br'],[1,9,'R'],[2,5,'Ca'],[2,4,'Te'],[2,6,'Te'],[2,9,'D'],[2,10,'D'],[2,1,'Es']]},
  {n:'Ofensiva',d:'Frente fuerte con explosivos en las bandas; orbe atrás',c:[[0,6,'F'],[0,5,'B'],[0,7,'H'],[0,4,'Ma'],[0,2,'R'],[0,9,'R'],[1,7,'G'],[1,4,'So'],[1,3,'Br'],[1,8,'Ca'],[2,5,'M'],[2,6,'G'],[2,4,'Te'],[2,7,'Te'],[2,1,'Gr'],[2,10,'Gr'],[2,0,'D']]}];
function gamePreset(i,V,mir){const f=FV(V),P=GAME_PRESETS[i];draft={};const rest=[];
  for(const[r,c0,t]of P.c){const c=mir?COLS-1-c0:c0;const ty=facT(t,f);const k=pFlip(r+','+c,V),[rr,cc]=k.split(',').map(Number);if(inZone(V,rr,cc)&&!draft[k])draft[k]=ty;else rest.push(ty)}
  /* v719: los presets son de 17 cartas; en el modo Normal (18) se añade la legendaria nueva de la facción */
  if(typeof LEGN!=='undefined'&&LEGN[f]&&T[LEGN[f]].c&&!RAPM&&rest.length+Object.keys(draft).length<DK())rest.push(LEGN[f]);
  for(const ty of rest)for(let r=0;r<ROWS;r++){let done=false;for(let c=0;c<COLS;c++){const k=r+','+c;if(inZone(V,r,c)&&!draft[k]){draft[k]=ty;done=true;break}}if(done)break}
  /* v723: cartas que no valen en el mazo de la facción (p. ej. el Dragoncillo o el Draco de Dragones) se cambian por otras (deckFix, legendarias.js) */
  try{if(typeof deckFix==='function'){const L=Object.keys(draft).map(k=>({k,t:draft[k]}));deckFix(L,f);for(const z of L)draft[z.k]=z.t}}catch(e){console.warn(e)}}
function presetHTML(){if(!presetUI)return'';const ps=ACC?ACC.presets||[]:[];const full=Object.keys(draft).length===DK();
  return `<div class="modal pe" id="pmod"><div class="menu-card glass" style="width:min(460px,100%)"><h2>Presets</h2>
    ${!ACC?'<p class="note">Inicia sesión en el menú para guardar y usar presets.</p>':''}
    ${ACC&&ps.length?ps.map((q,i)=>`<div class="prow"><button class="mbtn" data-pu="${i}"><span>${q.name}<small>${new Date(q.at).toLocaleDateString()}</small></span></button><button class="pdel" data-pd="${i}" title="Borrar">✕</button></div>`).join(''):ACC?'<p class="note">Aún no tienes presets guardados.</p>':''}
    ${ACC?`<div class="sep">Guardar el despliegue actual</div><div class="row" style="flex-wrap:nowrap"><input id="pname" maxlength="24" placeholder="${full?'Nombre del preset':`Coloca las ${DK()} cartas primero`}" ${full?'':'disabled'} style="flex:1"><button id="psave" ${full?'':'disabled'}>Guardar</button></div>`:''}
    <button id="pX">Cerrar</button></div></div>`}
function bindPreset(V){const m=document.getElementById('pmod');if(!m)return;
  document.getElementById('pX').onclick=()=>{presetUI=null;render()};m.onclick=e=>{if(e.target===m){presetUI=null;render()}};
  document.querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>{const q=ACC.presets[+b.dataset.pu];draft={};for(const k in q.cells)draft[pFlip(k,V)]=q.cells[k];presetUI=null;sfx.move();render()});
  document.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{const idx=+b.dataset.pd,nm=(ACC.presets[idx]||{}).name||'';
    const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:60;background:#000c;display:flex;align-items:center;justify-content:center';
    ov.innerHTML='<div class="menu-card glass" style="text-align:center;max-width:420px"><h2 style="margin:0 0 8px">¿Estás seguro de querer eliminar este preset?</h2><p class="note" style="margin:0 0 16px"></p><div style="display:flex;gap:12px;justify-content:center"><button id="pdC">Cancelar</button><button class="btn-red" id="pdOk" disabled>Eliminar (3)</button></div></div>';
    ov.querySelector('.note').textContent='«'+nm+'» se borrará para siempre.';document.body.appendChild(ov);
    const ok=ov.querySelector('#pdOk');let n=3;const iv=setInterval(()=>{n--;if(n>0)ok.textContent='Eliminar ('+n+')';else{clearInterval(iv);ok.disabled=false;ok.textContent='Eliminar'}},1000);
    ov.querySelector('#pdC').onclick=()=>{clearInterval(iv);ov.remove()};
    ok.onclick=()=>{if(ok.disabled)return;clearInterval(iv);ov.remove();const ps=[...ACC.presets];ps.splice(idx,1);accPatch({presets:ps});render()}});
  const sv=document.getElementById('psave');if(sv)sv.onclick=()=>{const n=document.getElementById('pname').value.trim()||('Preset '+((ACC.presets||[]).length+1));
    const cells={};for(const k in draft)cells[pFlip(k,V)]=draft[k];accPatch({presets:[...(ACC.presets||[]),{name:n.slice(0,24),cells,at:Date.now()}].slice(-20)});presetUI=null;toast('Preset guardado.')}}
function lobby(){
  if(R3){while(R3.dyn.children.length)R3.dyn.remove(R3.dyn.children[0]);R3.follow=null;R3.ctr.enabled=true;R3.ctr.maxDistance=40;if(R3.cam.fov!==42){R3.cam.fov=42;R3.cam.updateProjectionMatrix()}R3.ctr.autoRotate=false;if(R3.side!=='menu'){R3.side='menu';R3.cam.position.set(17,13,18);R3.ctr.target.set(0,0,0)}}
  /* 9-dic-2026 (lo pidió David): si el menú ya estaba (p. ej. al llegar la cuenta guardada se vuelve a dibujar), sin la animación de entrada y en el mismo sitio */
  const lbOld=app.querySelector('.screen.pe>.menu-card>h1.title'),lbSc=lbOld?lbOld.closest('.screen').scrollTop:0;
  app.innerHTML=`<div class="screen pe"><div class="menu-card glass${lbOld?' norise':''}">
    <h1 class="title">Conquista de Castillos</h1>
    <div class="tag">Estrategia y táctica</div>
    ${accHTML()}
    <button class="mbtn btn-gold" id="vai">${IC.ai}<span>Jugar contra la IA<small>Eliges bando: Luz u Oscuridad</small></span></button>
    <button class="mbtn" id="torneo"><span style="font-size:26px;line-height:1;margin:-4px 2px;flex:none">🏆</span><span>Torneo vs IA<small>8 facciones · eliminatoria · el campeón gana 1000 🪙</small></span></button>
    <button class="mbtn" id="asc"><img src="ui/ascenso.webp" alt="" style="width:30px;height:50px;margin:-9px 2px;object-fit:cover;object-position:50% 40%;flex:none;border-radius:3px;border:1px solid #b8902e;box-shadow:0 2px 6px #000,0 0 8px #4a8cff55"><span>Ascenso al Castillo<small>6 unidades · sube sala a sala hasta el gran Boss · 8×8</small></span></button>
    <button class="mbtn" id="jefe"><img src="ui/jefe.webp" alt="" style="width:42px;height:42px;margin:-8px -4px;object-fit:contain;flex:none;filter:drop-shadow(0 2px 6px #ff2a0a88)"><span>Derrotar al Boss<small>6 cartas contra un Boss gigante · tablero 8×8</small></span></button>
    <button class="mbtn" id="mydk"><img src="ui/mideck.webp" alt="" style="width:34px;height:42px;margin:-8px 0;object-fit:contain;flex:none;filter:drop-shadow(0 2px 4px #000)"><span>Mi Deck Legacy<small>Crea tu mazo con cartas de todas las facciones</small></span></button>
    <div class="sep">Online</div>
    <button class="mbtn" id="mk">${IC.net}<span>Crear partida online<small>Te dará un código para tu rival</small></span></button>
    <div class="row" style="justify-content:center"><input id="cin" maxlength="5" aria-label="Código de partida" placeholder="CÓDIGO" value="${ls.get('lgc:last')||''}"><button id="jn">Unirse</button></div>
    <div class="note" id="onl">Conectando…</div>
    <div class="row" style="justify-content:center"><button id="cards">Cartas</button><button id="recb" title="Partidas grabadas">🎥 Mis partidas</button><button id="rules">${IC.book.replace('<svg','<svg width="18" height="18"')} Reglas</button><button id="gfxbtn" title="Opciones"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg> Opciones</button><button class="fsbtn" title="Pantalla completa"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg> Pantalla completa</button><button class="quitbtn" title="Cerrar juego"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v8M7 6.5a7 7 0 1 0 10 0"/></svg> Cerrar juego</button></div>
  
    <div class="sep">Modo Aventura</div>
    ${typeof MOVIL!=='undefined'&&MOVIL?'<button class="mbtn" id="advb" disabled style="opacity:.5;cursor:not-allowed"><span>🔒 Modo Aventura<small>Próximamente</small></span></button>':'<button class="mbtn" id="advb"><span>📖 Modo Aventura<small>Historia, álbum de cartas, sobres y duelos</small></span></button>'}
  </div></div>${showRules?MP(rulesHTML(),curV||'blue'):''}${showCards?cardsHTML():''}`;
  document.getElementById('cards').onclick=()=>{showCards=true;render()};bindCards();bindAcc();
  bindRules();
  document.getElementById('rules').onclick=()=>{showRules=true;render()};
  document.getElementById('advb').onclick=()=>{if(typeof MOVIL!=='undefined'&&MOVIL)return;/* PRUEBA (8-dic-2026): en el móvil, Modo Aventura bloqueado («Próximamente») */if(window.openStory)window.openStory()};
  document.getElementById('vai').onclick=()=>gameOpts('ai');
  document.getElementById('torneo').onclick=()=>torOpen();document.getElementById('mydk').onclick=()=>mydOpen();{const rb=document.getElementById('recb');if(rb)rb.onclick=()=>recOpen()}
  document.getElementById('asc').onclick=()=>ascOpen();
  document.getElementById('jefe').onclick=()=>{if(JEFM)return startKind('boss');try{localStorage.setItem('lgc:board','jefe');sessionStorage.setItem('lgc:pend','boss')}catch(e){}location.reload()};
  document.getElementById('mk').onclick=()=>gameOpts('mk');
  const ready=!!db;
  document.getElementById('onl').textContent=db===undefined?'Conectando…':ready?'Comparte el código con tu rival para que se una.':'El modo online no está disponible en esta vista. Usa la partida local o contra la IA.';
  document.getElementById('mk').disabled=!ready;document.getElementById('jn').disabled=!ready;
  document.getElementById('jn').onclick=()=>{const c=document.getElementById('cin').value.trim().toUpperCase();if(c)join(c)};
  if(lbSc){const sc=app.querySelector('.screen.pe');if(sc)sc.scrollTop=lbSc}
}
// opciones antes de empezar: modo rápido/normal, reloj de 10 minutos y cómo se gana si se acaba el tiempo
function gameOpts(kind){const ov=document.createElement('div');ov.className='screen pe';ov.style.cssText='position:fixed;inset:0;z-index:50;background:#000c';
  // empieza con lo último que elegiste (se guarda en tu cuenta); cada apartado se abre al pulsarlo
  let lb='fast';try{lb=localStorage.getItem('lgc:board')||'fast'}catch(e){}
  let f=lb!=='normal',bm=lb==='boss'&&kind!=='onl',rp=lb==='rapid'&&kind!=='onl',tm=!!(OPT&&OPT.timer),ru=OPT&&OPT.rule||'kills',ad=AIOPT.diff||'normal',as=AIOPT.style||'neutra',open=null;
  const DIF=[['muyfacil','Muy fácil','para aprender'],['estupida','Fácil','despistada y torpe'],['normal','Normal','equilibrada'],['dificil','Difícil','piensa sus jugadas'],['imposible','Imposible','te estudia y se adapta'],['random','Aleatoria','sorpresa']];
  const STY=[['defensiva','Defensiva','protege su orbe'],['neutra','Neutra','ni fu ni fa'],['tactica','Táctica','remata y combina'],['ataque','Ataque','va a por ti'],['ultra','Ultra atacante','todo o nada'],['random','Aleatorio','cambia cada partida']];
  const nm=(L,k)=>(L.find(z=>z[0]===k)||[,k])[1];
  const sec=(key,lbl,val,inner)=>open===key?`<div class="glab">${lbl}</div>${inner}`:`<button class="gsum" data-op="${key}"><span>${lbl}</span><b>${val}</b><i>▾</i></button>`;
  const draw=()=>{ov.innerHTML=`<div class="menu-card glass gopt"><div class="tag">${kind==='ai'?'Contra la IA':kind==='loc'?'Dos jugadores':'Partida online'}</div><h2>Reglas de la partida</h2>
    ${sec('f','Modo',rp?'Rápido':f?'Normal':'Lenta',`<div class="bsel2"${kind!=='onl'?' style="grid-template-columns:repeat(3,1fr)"':''}>${kind!=='onl'?`<button data-f="r" class="${rp?'on':''}">Rápido<small>8×8 · 8 cartas · sin orbe</small></button>`:''}<button data-f="1" class="${f&&!rp?'on':''}">Normal<small>oficial · 12 filas · 18 cartas</small></button><button data-f="0" class="${f?'':'on'}">Lenta<small>14 filas · 26 cartas</small></button></div>`)}
    ${rp?sec('bm','Tablero','Rápido',`<div class="bsel2"><button class="on">Rápido<small>8×8 · sin castillos ni obstáculos · gana quien destruya todas las cartas del rival</small></button></div>`):f&&kind!=='onl'?sec('bm','Tablero',bm?'Boss':'Normal',`<div class="bsel2"><button data-bm="0" class="${bm?'':'on'}">Normal<small>castillos, montaña y lago</small></button><button data-bm="1" class="${bm?'on':''}">Boss<small>muros · boss en el centro (turno 6–12)</small></button></div>`):''}
    ${f?sec('t','Temporizador',tm?'20 min · 35 s por turno':'Sin límite',`<div class="bsel2"><button data-t="0" class="${tm?'':'on'}">No<small>sin límite</small></button><button data-t="1" class="${tm?'on':''}">Sí<small>20 min de partida · 35 s por turno</small></button></div>`):''}
    ${f&&tm?`<div style="opacity:.8;font-size:13px;padding:4px 2px 8px">Como en el Torneo: si un turno pasa de 35 s, se pasa solo. Si se acaban los 20 min, gana quien destruyó más cartas; si empatan, más daño causado; si empatan, más curación.</div>`:''}
    ${kind==='ai'?sec('ad','Dificultad de la IA',nm(DIF,ad),`<div class="bsel5" style="grid-template-columns:repeat(5,1fr)">${DIF.map(([k,n,d])=>`<button data-ad="${k}" class="${ad===k?'on':''}">${n}<small>${d}</small></button>`).join('')}</div>`)
      +(ad==='imposible'?`<div style="opacity:.8;font-size:13px;padding:4px 2px 8px">El Imposible elige su preset y su estilo según cómo juegas tú.</div>`:sec('as','Estilo de la IA',nm(STY,as),`<div class="bsel5" style="grid-template-columns:repeat(3,1fr)">${STY.map(([k,n,d])=>`<button data-as="${k}" class="${as===k?'on':''}">${n}<small>${d}</small></button>`).join('')}</div>`)):''}
    <div class="gbtn"><button id="goX">Cancelar</button><button class="btn-gold" id="goY">Empezar</button></div></div>`;
    ov.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{open=b.dataset.op;draw()});
    const pick=fn=>b=>{fn(b);open=null;draw()};
    ov.querySelectorAll('[data-f]').forEach(b=>b.onclick=pick(b2=>{f=b.dataset.f!=='0';rp=b.dataset.f==='r';if(!f||rp)bm=false}));ov.querySelectorAll('[data-bm]').forEach(b=>b.onclick=pick(()=>{bm=b.dataset.bm==='1'}));
    ov.querySelectorAll('[data-t]').forEach(b=>b.onclick=pick(()=>{tm=b.dataset.t==='1'}));
    ov.querySelectorAll('[data-r]').forEach(b=>b.onclick=pick(()=>{ru=b.dataset.r}));
    ov.querySelectorAll('[data-ad]').forEach(b=>b.onclick=pick(()=>{ad=b.dataset.ad}));ov.querySelectorAll('[data-as]').forEach(b=>b.onclick=pick(()=>{as=b.dataset.as}));
    ov.querySelector('#goX').onclick=()=>ov.remove();
    ov.querySelector('#goY').onclick=()=>{ov.remove();OPT={timer:tm,rule:ru};if(kind==='ai'){AIOPT={diff:ad,style:as};try{localStorage.setItem('lgc:aiopt',JSON.stringify(AIOPT))}catch(e){}}try{localStorage.setItem('lgc:opt',JSON.stringify(OPT))}catch(e){}
      const want=rp?'rapid':bm?'boss':f?'fast':'normal',cur=JEFM?'jefe':RAPM?'rapid':BOSSM?'boss':FAST?'fast':'normal';if(want!==cur){try{localStorage.setItem('lgc:board',want);sessionStorage.setItem('lgc:pend',kind)}catch(e){}location.reload();return}
      startKind(kind)}};
  draw();document.body.appendChild(ov)}
// pantalla de elección de facción: filas = [{k,lbl,rnd}]; devuelve {k: facción}
// portadas de facción (ui/portada_<facción>.webp, 600×900): si existe, se usa en el menú de facciones en lugar de la carta del líder
const PORTADA={};for(const k of['blue','red','pac','drg','alb','tox','fur','crm','bos','ena','rnd']){const i=new Image();PORTADA[k]=i;i.onload=()=>i.ok=1;i.src='ui/portada_'+k+'.webp'}
// extra (opcional): {html:()=>texto, bind:(ov,draw)=>{}} se pone debajo, antes de los botones
function facPick(tag,rows,go,extra){const ov=document.createElement('div');ov.className='screen pe';ov.style.cssText='position:fixed;inset:0;z-index:50;background:#000c';
  let last={};try{last=JSON.parse(localStorage.getItem('lgc:facs'))||{}}catch(e){}
  const val={};rows.forEach(r=>val[r.k]=FACOK().includes(last[r.k])||last[r.k]==='rnd'&&r.rnd||last[r.k]==='my'&&r.my&&mydOk()?last[r.k]:r.def);
  // tarjetas con el líder de cada facción; arriba, cara a cara las dos elegidas con un «VS»
  const PI=k=>PORTADA[k]&&PORTADA[k].ok?'ui/portada_'+k+'.webp':null;
  const LEAD=k=>facT('M',k),FDES={blue:'Paladines y luz sagrada',red:'Oscuridad, furia y explosivos',pac:'Vampiros y licántropos que hacen sangrar',drg:'Dragones que vuelan y queman',alb:'Caballeros y magos del amanecer',tox:'Venenos, plagas y áreas tóxicas',fur:'Frenesí, duelos e inmortales',crm:'Marcas, evasión y áreas de humo y magia carmesí',bos:'Raíces, vínculos y bestias del bosque',ena:'Torretas, minas y droides'};
  const big=(k,who,rk)=>k==='my'?mydBig(who,rk):k==='rnd'?`<div class="fpb rnd"><div class="fpi">${PI('rnd')?`<img src="${PI('rnd')}" alt="">`:'<span>🎲</span>'}</div><b>Aleatoria</b><small>${who}</small></div>`:`<div class="fpb" style="--fc:${GLOWC[k]||'#d8b45a'}"><div class="fpi"><img src="${PI(k)||bigImg(LEAD(k),k)}" alt=""></div><b>${(FACS.find(z=>z[0]===k)||[])[1]||k}</b><small>${FDES[k]||''}</small><em>${who}</em></div>`;
  const draw=()=>{const L=rows[0],Rr=rows[1];ov.innerHTML=`<div class="menu-card glass fpkv"><div class="tag">${tag}</div><h2 style="margin:6px 0 10px">Elige las facciones</h2>
    <div class="fpvs">${big(val[L.k],L.lbl,L.k)}<div class="fvs">VS</div>${Rr?big(val[Rr.k],Rr.lbl,Rr.k):''}</div>
    ${rows.map(r=>`<div class="glab">${r.lbl}</div><div class="fpt">${r.my?mydBtn(r.k,val[r.k]):''}${FACS.map(([k,n,c,soon])=>`<button class="ft ${val[r.k]===k?'on':''}" style="--fc:${GLOWC[k]||'#d8b45a'}" data-r="${r.k}" data-f="${k}" ${soon?'disabled':''} title="${n}"><img src="${PI(k)||thumb(LEAD(k),k,false)}" alt=""><span>${n}</span></button>`).join('')}${r.rnd?`<button class="ft rnd ${val[r.k]==='rnd'?'on':''}" data-r="${r.k}" data-f="rnd" title="Aleatoria">${PI('rnd')?`<img src="${PI('rnd')}" alt="">`:'<i>🎲</i>'}<span>Aleatoria</span></button>`:''}</div>${r.my&&val[r.k]==='my'?mydChips(r.k):''}`).join('')}
    ${extra?extra.html():''}<div class="gbtn"><button id="fpX">Cancelar</button><button class="btn-gold" id="fpY">Empezar</button></div></div>`;
    ov.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{val[b.dataset.r]=b.dataset.f;draw()});ov.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{MYDROW[b.dataset.md]=+b.dataset.i;draw()});
    if(extra)extra.bind(ov,draw);ov.querySelector('#fpX').onclick=()=>ov.remove();
    ov.querySelector('#fpY').onclick=()=>{ov.remove();try{localStorage.setItem('lgc:facs',JSON.stringify({...last,...val}))}catch(e){}
      const out={};for(const r of rows){const v=val[r.k];out[r.k]=v==='rnd'?FACOK()[Math.random()*FACOK().length|0]:v}go(out)}};
  draw();document.body.appendChild(ov)}
// lados de la mesa según las facciones: tu facción decide tu lado (Oscuridad abajo-rojo como siempre); si coinciden, el otro lado
function facSides(mine,foe){const my=mine==='red'?'red':'blue',fac={[my]:mine,[other(my)]:foe};return{my,fac:fac.red==='red'&&fac.blue==='blue'?null:fac}}
function startKind(kind){
  if(kind==='boss')return jefStart();
  if(kind==='loc'){facPick('Dos jugadores',[{k:'p1',lbl:'Jugador 1',def:'blue',my:1},{k:'p2',lbl:'Jugador 2',def:'red',my:1}],o=>{const mm=mydPre(o,['p1','p2']);const sd=facSides(o.p1,o.p2);mode='local';S=fresh();if(sd.fac)S.fac=sd.fac;mydPost(sd,mm.p1,mm.p2);S.pn={[sd.my]:'Jugador 1',[other(sd.my)]:'Jugador 2'};draft={};shownFor=null;render()});return}
  if(kind==='mk'){(async()=>{const c=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
    try{await db.doc('games/'+c).set(fresh());join(c)}catch(e){toast('No se pudo crear la partida.')}})();return}
  {const ov=document.createElement('div');ov.className='screen pe';ov.style.cssText='position:fixed;inset:0;z-index:50;background:#000c';
    facPick('Contra la IA',[{k:'me',lbl:'Tu facción',def:'blue',my:1},{k:'ia',lbl:'Facción de la IA',def:'red',rnd:1}],o=>{const mm=mydPre(o,['me']);const sd=facSides(o.me,o.ia);AISIDE=other(sd.my);mode='ai';S=fresh();if(sd.fac)S.fac=sd.fac;mydPost(sd,mm.me,false);S.ai=aiResolve(AIOPT);AISAY={n:-1,t:0};GST={tn:-1,adv:0,n:0};draft={};prevPos={};if(R3)R3.side=null;render()})}
}
function join(c){
  code=c;mode='online';ref=db.doc('games/'+c);me=ls.get('lgc:'+c);ls.set('lgc:last',c);S=null;render();
  if(unsub)unsub();
  const tm=setTimeout(()=>{if(!S)toast('No se puede conectar con la partida todavía.')},10000);
  unsub=ref.onSnapshot(s=>{clearTimeout(tm);if(!s.exists){S=null;app.innerHTML=`<div class="screen pe"><div class="menu-card glass" style="text-align:center">No existe ninguna partida con el código ${c}.<button id="back">Volver al menú</button></div></div>`;document.getElementById('back').onclick=()=>{if(unsub)unsub();unsub=null;mode=null;render()};return}S=s.data();
    // la partida online se juega en el tablero con el que se creó: si no coincide, se cambia y se recarga
    if(S&&S.phase!=='setup'||S){if(S&&!!S.fast!==FAST){try{localStorage.setItem('lgc:board',S.fast?'fast':'normal')}catch(e){}location.reload();return}}render()},()=>{clearTimeout(tm);toast('Se perdió la conexión con la partida.')});
}
let UID=null;
function seatPick(){
  // ya tenías bando en esta partida (otro navegador u otro PC): se reconoce por tu cuenta
  for(const c of['red','blue'])if(S['seat_'+c]&&((UID&&S['uid_'+c]===UID)||(accName()&&S['name_'+c]===accName()))){me=c;ls.set('lgc:'+code,c);render();return}
  const full=S.seat_red&&S.seat_blue;
  app.innerHTML=`<div class="screen pe"><div class="menu-card glass" style="text-align:center">
    <div class="tag">Código de la partida</div><div class="code">${code}</div>
    <div class="note">Pásale este código a tu rival para que se una.</div>
    <div class="sep">${full?'¿Quién eras en esta partida?':'Elige tu facción'}</div>
    ${full?'<div class="note">Los dos bandos ya están cogidos. Si vienes de otro navegador, vuelve a entrar con el tuyo.</div>':''}
    ${full?`<div class="row" style="justify-content:center"><button class="btn-red" id="seatR">Volver como ${S.name_red||'jugador 1'}</button><button class="btn-blue" id="seatB">Volver como ${S.name_blue||'jugador 2'}</button></div>`
      :`<div class="fpk">${mydSeatBtns()}${FACS.map(([k,n,c,soon])=>`<button class="${c}" data-of="${k}" ${soon?'disabled title="Muy pronto"':''}>${n}${soon?'<small style="display:block;font-size:10px;opacity:.8">muy pronto</small>':''}</button>`).join('')}</div>${S.seat_red||S.seat_blue?`<div class="note">Tu rival ya ha elegido. Puedes coger la misma facción si quieres.</div>`:''}`}</div></div>`;
  const take=c=>{me=c;ls.set('lgc:'+code,c);if(full&&S['seat_'+c]){if(UID)save({['uid_'+c]:UID});else render();return}save({['seat_'+c]:true,['name_'+c]:accName()||CN[c],['uid_'+c]:UID||null})};
  if(full){document.getElementById('seatR').onclick=()=>take('red');document.getElementById('seatB').onclick=()=>take('blue');return}
  app.querySelectorAll('[data-of]').forEach(b=>b.onclick=()=>{const f=b.dataset.of,pref=f==='red'?'red':'blue',c=!S['seat_'+pref]?pref:other(pref);if(S['seat_'+c])return;
    me=c;ls.set('lgc:'+code,c);save({['seat_'+c]:true,['name_'+c]:accName()||FACN[f],['uid_'+c]:UID||null,['fac_'+c]:f,['myd_'+c]:null})});
  app.querySelectorAll('[data-om]').forEach(b=>b.onclick=()=>{const dk=mydLoad(+b.dataset.om).slice(),f=mydFac(dk),pref=f==='red'?'red':'blue',c=!S['seat_'+pref]?pref:other(pref);if(S['seat_'+c])return;
    me=c;ls.set('lgc:'+code,c);save({['seat_'+c]:true,['name_'+c]:accName()||'Mi Deck',['uid_'+c]:UID||null,['fac_'+c]:f,['myd_'+c]:dk})});
}
function battleText(L){
  let s='';
  if(L.chest){const c=L.chest;s=c.res==='mana'?`✦ Cofre: +1 punto de maná para el siguiente turno de ${CN[c.c]}`:c.res==='heal'?(c.v?`✚ Cofre: ${N(c.t,c.c)} se cura +${c.v}`:'✚ Cofre: curación, pero nadie estaba herido'):`☠ ¡Era un cofre con dientes! Muerde a ${N(c.t,c.c)}: −${c.v}`}
  if(L.battle&&!L.chest){const b=L.battle,a=N(b.at,advSkin(b.at,b.ac)),d=N(b.dt,advSkin(b.dt,b.dc));
    s=b.res==='a'?`⚔ ${a} derrota a ${d}`:b.res==='d'?`⚔ ${d} resiste y derrota a ${a}`:b.res==='both'?`⚔ ${a} y ${d} caen los dos`:`⚔ ${a} hiere a ${d} (${b.dHp1} de vida); ${a} queda con ${b.aHp1}`}
  if(L.battle&&L.battle.vol){const v=L.battle.vol;s=`☄ Lluvia de flechas de ${CN[L.battle.ac]}: −${L.battle.bonus} a ${v.n} carta${v.n===1?'':'s'}${v.k?`, caen ${v.k}`:''}`}
  if(L.hex)s=L.hex.k==='curse'?`☠ ${N('Br',L.hex.bc)} maldice a ${N(L.hex.t,L.hex.c)}${L.hex.prev==='bless'?' y sustituye su bendición':''} (−${L.hex.n||1} por turno)`:`✚ ${N('Br',L.hex.bc)} bendice a ${N(L.hex.t,L.hex.c)}${L.hex.prev==='curse'?' y sustituye su maldición':''} (+${L.hex.n||1} por turno)`;
  if(L.rev)s=L.rev.ok?`👁 Revelación (dado ${L.rev.die}): descubre a ${N(L.rev.t,L.rev.c)} · cura +3 a un aliado`:`👁 Revelación fallida (dado ${L.rev.die}) · cura +3 a un aliado`;
  if(L.pass)s=`${L.passT?'🪽 '+N(L.passT,FV(L.by))+' vuela rasante':'👻 '+N('Es',L.by)+' atraviesa'}: `+L.pass.map(z=>`${N(z.t,FV(z.c))} ${z.v<0?z.v:'+'+z.v}`).join(', ');
  if(L.heal)s=`✚ ${CN[L.heal.hc]} cura +${L.heal.hp1-L.heal.hp0} (dado ${L.heal.die})`;
  if(L.sp)s=L.sp.txt;if(L.selfab)s=L.selfab.txt;
  if(L.castleLost&&L.castleLost.length)s+=(s?' · ':'')+`${CN[L.by]} pierde ${L.castleLost.map(t=>N(t,L.by)).join(', ')} por pasar 4 turnos en el castillo`;
  return s;
}
/* ---------- sonidos (sintetizados, sin archivos) ---------- */
let AC=null,muted=ls.get('lgc:mute')==='1',VOL=(()=>{const v=parseInt(ls.get('lgc:vol'));return isNaN(v)?20:Math.max(0,Math.min(100,v))})(),MASTER=null,volOpen=false;
// la barra va de 0 a 100; el oído percibe mejor una curva al cuadrado
// canales de sonido: General -> Efectos y Música (cada uno con su volumen)
const lsVol=(k,d)=>{const v=parseInt(ls.get(k));return isNaN(v)?d:Math.max(0,Math.min(100,v))};
let VOLS=lsVol('lgc:vfx',20),VOLM=lsVol('lgc:vmu',20),SFXB=null,MUSB=null;
const vcurve=v=>Math.pow(v/100,2);
function busInit(a){if(!MASTER||MASTER.context!==a){MASTER=a.createGain();MASTER.connect(a.destination);SFXB=a.createGain();SFXB.connect(MASTER);MUSB=a.createGain();MUSB.connect(MASTER)}
  MASTER.gain.value=muted?0:1;SFXB.gain.value=vcurve(VOLS);MUSB.gain.value=vcurve(VOLM)}
function dest(a){busInit(a);return SFXB}
function mdest(a){busInit(a);return MUSB}
function applyVol(){if(AC&&MASTER){const t=AC.currentTime;MASTER.gain.setTargetAtTime(muted?0:1,t,.03);SFXB.gain.setTargetAtTime(vcurve(VOLS),t,.03);MUSB.gain.setTargetAtTime(vcurve(VOLM),t,.03)}if(typeof music==='function')music()}
function ac(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,dur,type='sine',vol=.2,slide=0,delay=0){
  const a=ac();if(!a||muted)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(dest(a));o.start(t);o.stop(t+dur+.02);
}
function noise(dur,vol,freq,delay=0,type='lowpass'){
  const a=ac();if(!a||muted)return;const t=a.currentTime+delay,n=a.sampleRate*dur|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;f.type=type;f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(dest(a));s.start(t);
}
const sfx={reveal:()=>sfx.flip(),
  select(){tone(720,.07,'triangle',.12)},
  move(){noise(.06,.35,1600);tone(170,.09,'sine',.3,-60)},
  whoosh(){noise(.35,.18,900,0,'bandpass')},
  flip(){tone(380,.12,'triangle',.14,400)},
  clash(){noise(.18,.45,3500);tone(1200,.3,'square',.05,-500);tone(1700,.25,'square',.04,-700,.06)},
  boom(){noise(.8,.7,350);tone(90,.6,'sine',.5,-60)},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.16,0,i*.09))},
  lose(){[392,330,262].forEach((f,i)=>tone(f,.25,'sawtooth',.06,0,i*.14))},
  tie(){tone(440,.2,'triangle',.12);tone(440,.2,'triangle',.12,0,.22)},
  fanfare(){[523,659,784,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.16,0,i*.12))},
  diceBounce(){noise(.05,.3,2400);tone(240,.06,'square',.06)},
  diceRed(){tone(98,.9,'sawtooth',.13,-30);tone(147,.8,'sawtooth',.07,-20);noise(.5,.18,300)},
  diceBlue(){[784,988,1175,1568].forEach((f,i)=>tone(f,1.1,'sine',.09,0,i*.05))},
  arrow(){noise(.25,.25,2600,0,'highpass');tone(900,.2,'triangle',.06,-500)},
  heal(){[523,784,1047].forEach((f,i)=>tone(f,.3,'sine',.12,0,i*.08))},
  disarm(){tone(300,.5,'sine',.2,-200)},
  hitRed(){tone(55,.7,'sawtooth',.16,-25);noise(.6,.22,500);tone(41,.9,'square',.07,-10)},
  hitBlue(){[1046,1318,1568].forEach((f,i)=>tone(f,.9,'sine',.07,0,i*.04));noise(.35,.12,6000,0,'highpass')},
  strong(){sfx.clash()},scratch(){},bombReveal(){},ui(){},passTurn(){},atkSel(){},yourTurn(){tone(660,.12,'triangle',.1);tone(990,.18,'triangle',.08,0,.1)},destroyed(){sfx.boom()}
};
// nombre de archivo de cada sonido: si existe sfx/<Nombre>.mp3 (en SFX_FILES), se usa en vez del sintetizado
// archivos de sonido del usuario (sfx/<nombre>.mp3); si hay varios, se elige uno al azar. Los que no están usan el sintetizado
const SFX_NAME={reveal:'Revelacion_de_carta',select:'Seleccionar_carta',move:'Mover_Carta',whoosh:'Seleccionar_carta',flip:'Voltear_carta',clash:['Ataquebasico01','Ataque_basico02'],strong:'Ataque_Fuerte01',scratch:'Aranazo_carta01',
  boom:'Explosion',destroyed:'Carta_destruida',win:'Combate_ganado',lose:'Combate_perdido',tie:'Combate_empatado',fanfare:'Fin_de_partida',diceBounce:'Dado_rebote',diceRed:'Dado_cae_Oscuridad',diceBlue:'Dado_cae_Luz',
  arrow:'Disparo_flecha',heal:['Curacion01','Curacion02'],disarm:'Desactivar_runa',hitRed:'Golpe_Oscuridad',hitBlue:'Golpe_Luz',bombReveal:'Bomba_detectada_al_girarse_sonido',ui:'Seleccionar_carta',
  passTurn:'Click_a_pasar_turno_pudiendo_atacar',atkSel:'Seleccionado_para_atacar',yourTurn:'Tu_turno'};
const SFX_FILES=['Revelacion_de_carta','Seleccionar_carta','Mover_Carta','Ataquebasico01','Ataque_basico02','Ataque_Fuerte01','Aranazo_carta01','Explosion','Carta_destruida','Combate_ganado','Combate_perdido','Combate_empatado','Dado_rebote',
  'Disparo_flecha','Curacion01','Curacion02','Desactivar_runa','Bomba_detectada_al_girarse_sonido','Boton_click_menu','Click_a_pasar_turno_pudiendo_atacar','Seleccionado_para_atacar','Tu_turno','Musica_espera'],SFXBUF={};
function loadSfx(){const a=ac();if(!a)return;for(const n of SFX_FILES)fetch('sfx/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&a.decodeAudioData(b)).then(buf=>{if(buf){SFXBUF[n]=buf;if(n==='Musica_espera')music()}}).catch(()=>{})}
// tono algo distinto cada vez en golpes y al mover (de 0,98 a 1,03)
const SFXPITCH={clash:1,strong:1,scratch:1,move:1};
let SFXR=0;   // si no es 0, fuerza la velocidad/tono (sangrado = 1.5)
const bleedSfx=(f)=>{SFXR=1.5;try{f()}finally{SFXR=0}};
const SFXVOL={win:.8,lose:.8,tie:.8,ui:.6,destroyed:.9};
const SFXLAST={};for(const k in sfx){const synth=sfx[k];sfx[k]=(...x)=>{{const t=performance.now();if(t-(SFXLAST[k]||0)<90)return;SFXLAST[k]=t}   // el mismo sonido no suena dos veces a la vez
  const nm=[].concat(SFX_NAME[k]||[]).filter(n=>SFXBUF[n]),a=nm.length&&ac();
  if(a){if(muted)return;const s2=a.createBufferSource(),g=a.createGain();s2.buffer=SFXBUF[nm[Math.random()*nm.length|0]];g.gain.value=SFXVOL[k]||1;if(k==='strong')s2.playbackRate.value=.95+Math.random()*.05;else if(k==='select')s2.playbackRate.value=.95+Math.random()*.1;else if(k==='ui')s2.playbackRate.value=.99+Math.random()*.02;else if(k==='whoosh')s2.playbackRate.value=.90+Math.random()*.05;else if(SFXPITCH[k])s2.playbackRate.value=.98+Math.random()*.05;if(SFXR)s2.playbackRate.value=SFXR;s2.connect(g).connect(dest(a));s2.start();return}
  // con golpes propios cargados, las capas sintéticas de golpe sobran
  if((k==='hitRed'||k==='hitBlue')&&SFXBUF.Ataquebasico01)return;synth(...x)}}
// música de espera: colocando cartas o esperando al rival
let MUS=null;
function music(){const want=!!(S&&mode&&(S.phase==='setup'))&&!muted,a=SFXBUF.Musica_espera&&ac();
  if(want&&a&&!MUS){const s2=a.createBufferSource(),g=a.createGain();s2.buffer=SFXBUF.Musica_espera;s2.loop=true;g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(.35,a.currentTime+1.5);s2.connect(g).connect(mdest(a));s2.start();MUS={s2,g}}
  else if(!want&&MUS){const a2=ac(),m=MUS;MUS=null;try{m.g.gain.linearRampToValueAtTime(0,a2.currentTime+.8);m.s2.stop(a2.currentTime+.85)}catch(e){}}}
addEventListener('pointerdown',()=>{if(!loadSfx.done){loadSfx.done=1;loadSfx();bgmCtx=null;setTimeout(bgmTick,0)}});
// ---------- lista de reproducción (menú y partida) ----------
// aleatoria, sin repetir ninguna de las 4 últimas canciones; cambia de canción al entrar en el menú o empezar partida
const BGM_N=34,BGM_VOL=.42;let BGM=null,bgmCtx=null;
function bgmPick(){let h=[];try{h=JSON.parse(localStorage.getItem('lgc:mh')||'[]')}catch(e){}
  const all=Array.from({length:BGM_N},(_,i)=>'m'+String(i+1).padStart(2,'0')),free=all.filter(x=>!h.includes(x));
  const n=free[Math.random()*free.length|0];h=[...h,n].slice(-4);try{localStorage.setItem('lgc:mh',JSON.stringify(h))}catch(e){}return n}
const BGM_ALL=new Set(),BGM_FADE=new Set();
function bgmKill(m,secs){const a=ac();BGM_ALL.delete(m);m.el.onended=null;m.dead=true;
  try{m.g.gain.cancelScheduledValues(a.currentTime);m.g.gain.setValueAtTime(m.g.gain.value,a.currentTime);m.g.gain.linearRampToValueAtTime(0,a.currentTime+secs)}catch(e){}
  setTimeout(()=>{try{m.el.pause();m.el.removeAttribute('src');m.el.load()}catch(e){}},secs*1000+150)}
function bgmStop(){for(const m of[...BGM_FADE]){BGM_FADE.delete(m);bgmKill(m,.8)}for(const m of[...BGM_ALL])bgmKill(m,1.6);if(!BGM)return;const m=BGM,a=ac();BGM=null;m.el.onended=null;
  try{m.g.gain.cancelScheduledValues(a.currentTime);m.g.gain.setValueAtTime(m.g.gain.value,a.currentTime);m.g.gain.linearRampToValueAtTime(0,a.currentTime+1.6)}catch(e){}
  setTimeout(()=>{try{m.el.pause();m.el.src=''}catch(e){}},1700)}
// empieza una canción en 'from' (fracción) y sube en 'fin' segundos (o en el % indicado si fin<1)
function bgmStart(from,fin){const a=ac();if(!a||!loadSfx.done)return null;
  const el=new Audio('music/'+(bgmCtx==='setup'?'esperando':bgmPick())+'.ogg');el.preload='auto';const src=a.createMediaElementSource(el),g=a.createGain();g.gain.value=0;src.connect(g).connect(mdest(a));
  const m={el,g,xf:false};BGM_ALL.add(m);
  el.addEventListener('loadedmetadata',()=>{const d=isFinite(el.duration)?el.duration:0;try{if(from&&d)el.currentTime=d*from}catch(e){}
    if(m.dead)return;el.play().then(()=>{if(m.dead){el.pause();return}const t=fin<1?Math.max(2,d*fin):fin;g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(BGM_VOL,a.currentTime+t)}).catch(()=>{if(BGM===m)BGM=null})},{once:true});
  // crossfade: en el último 5 % baja esta y entra la siguiente
  el.addEventListener('timeupdate',()=>{const d=el.duration;if(m.xf||!isFinite(d)||el.currentTime<d*.95||BGM!==m)return;m.xf=true;
    const left=Math.max(1,d-el.currentTime);try{g.gain.cancelScheduledValues(a.currentTime);g.gain.setValueAtTime(g.gain.value,a.currentTime);g.gain.linearRampToValueAtTime(0,a.currentTime+left)}catch(e){}
    BGM_ALL.delete(m);BGM_FADE.add(m);setTimeout(()=>{BGM_FADE.delete(m);try{el.pause();el.src=''}catch(e){}},left*1000+300);BGM=bgmStart(0,.05)});
  el.onended=()=>{if(BGM===m)BGM=bgmStart(0,2)};
  return m}
function bgmPlay(from){bgmStop();for(const m of[...BGM_ALL])bgmKill(m,.8);BGM=bgmStart(from,from===.25?3:2)}
function bgmTick(){
  // durante el combate especial suena la canción del rival en vez de la música normal
  if(window.__rsong){if(mode&&ARENA_ON){if(BGM)bgmStop();return}try{window.__rsong.pause()}catch(e){}window.__rsong=null}const ctx=!mode?'menu':S&&S.phase==='play'?'game':null;
  if(ctx===bgmCtx&&(!ctx||BGM))return;const was=bgmCtx;bgmCtx=ctx;
  if(!ctx){bgmStop();return}if(ctx!==was||!BGM)bgmPlay(ctx==='menu'?.25:ctx==='setup'?0:.1)}
// clic en botones de la interfaz
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&b.id!=='pass')sfx.ui()},true);
let lastTurnV=null;
document.addEventListener('click',e=>{if(volOpen&&!(e.target.closest&&e.target.closest('.volw'))){volOpen=false;render()}});

/* ---------- panel de información ---------- */
let insp=null;
/* PRUEBA (lo pidió David, 8-dic-2026): en el móvil las cartas se ven pequeñas y no se leen los números de los estados: la ficha de información los enseña (icono, nombre, cargas y turnos que le quedan). Mismas claves que los iconos del tablero (sync3D). */
const STINF={bossb:['👑','Premio del Boss'],mtb:['🩸','Martirio'],bleed:['🩸','Sangrado'],burn:['🔥','Quemadura'],air:['🪽','En el aire'],guard:['🛡','Muro de Escamas'],seal:['🔒','Sellada'],mark:['🎯','Marca'],stun:['💫','Aturdido'],ctl:['🧠','Controlada'],vn:['🧪','Veneno'],tx:['☣','Tóxico'],br:['♨','Brasas'],qlv:['❤','Vidas'],fr:['💢','Frenesí'],im:['✨','Inmortalidad'],ev:['💨','Evasión'],ec:['🌑','Evasión Carmesí'],sc:['⚡','Sobrecarga'],en:['🌿','Enraizado'],vk:['🔗','Vínculo'],ctr:['🔢','Contador'],eq:['🚀','Boost'],dfm:['🛡','Protegido por el Defensor'],curse:['☠','Maldición'],bless:['✚','Bendición']};
function stInfoHTML(p,V){if(!p||!(typeof MOVIL!=='undefined'&&MOVIL)||!(p.c===V||p.rv))return'';let L=[];
  try{const ctr=typeof legCtr==='function'?(legCtr(p)||[0])[0]:0;
    for(const[k,n]of[['bossb',p.bb?(p.bbA||1):0],['mtb',p.mt?2:0],['bleed',p.bl],['burn',p.qm],['air',p.air?1:0],['guard',p.gd?1:0],['seal',typeof SEALED==='function'&&SEALED(p)?1:0],['mark',p.mk],['stun',p.zz],['ctl',p.ctl?1:0],['vn',p.vn],['tx',p.tx?1:0],['br',p.br?1:0],['qlv',p.t==='Qt'?(p.lv??2)+1:0],['fr',p.fr?1:0],['im',p.im?1:0],['ev',p.ev?1:0],['ec',p.ec?1:0],['sc',p.sc?1:0],['en',p.en?1:0],['vk',p.vk?1:0],['ctr',ctr],['eq',p.eq?1:0],['dfm',p.df?1:0],[p.st==='curse'?'curse':'bless',p.st?(p.stn||1):0]]){
      if(!n)continue;const d=STINF[k];if(!d)continue;let tt=0;try{tt=k==='curse'||k==='bless'?stT(p,p.st):stT(p,k)}catch(e){}
      const num=['bleed','burn','vn','qlv','ctr','curse','bless','bossb','mtb'].includes(k)||n>1?` <b>${k==='bossb'||k==='mtb'?'+':''}${n}</b>`:'';
      L.push(`<span>${d[0]} ${d[1]}${num}${tt?`<small>${tt} t.</small>`:''}</span>`)}}catch(e){}
  return L.length?`<div class="stl">${L.join('')}</div>`:''}
function infoHTML(V,setup){
  let t=null,col=V,p=null,hidden=null;
  if(setup&&pick)t=pick;
  else if(!setup&&sel){p=S.board.find(q=>q.id===sel);if(p)t=p.t}
  else if(!setup&&insp){const e=occ(S.board)[insp];if(e){if(e.c===V||e.rv||S.phase==='over'){t=e.t;col=e.c;p=e}else hidden=e}}
  if(hidden)return `<div class="info"><div class="big"><img class="pci" src="${thumb(null,hidden.c,1)}" alt="Carta oculta"><div><h3>Carta enemiga</h3><span class="lbl">Oculta</span></div></div>
    <p>No sabes qué es hasta que combatas con ella.</p>
    </div>`;
  if(t){
    const hp=p?HP(p):T[t].hp,fk=ADV?col:(p&&p.sk)||FV(col);   // facción de la carta (Kage, runa y orbe comparten tipo con otras facciones)
    return `<div class="info"><div class="big">${pieceHTML(t,fk)}<div><h3>${N(t,fk)}</h3><span class="lbl">${CN[col]}${TANK(t)?' · Tanque':''}</span></div></div>
      <div class="ct-s"><span><i class="a">⚔</i>Ataque <b>${t==='B'?'Mortal':ATKP(t,p)}</b></span><span><i class="h">♥</i>Vida <b>${t==='B'?'—':hp+' / '+T[t].hp}</b></span></div>${stInfoHTML(p,V)}
      <div>${DESC2(t,fk)}</div>
      <div><div class="lbl">Movimiento</div>${MOVE(t)}</div>
      ${p&&p.c===V&&p.rv?'<p><b>El rival ya conoce esta carta.</b></p>':''}
      ${p&&p.inC?`<p><b>En su castillo:</b> lleva ${p.k||0} de 3 turnos. Al cuarto se pierde.</p>`:''}
      <div class="lbl">${ADV?`Hay ${(col===HUC()?ADV.mine:ADV.foe).filter(z=>z.t===t).length} en este mazo`:typeof MYD==='function'&&MYD(col)?`Llevas ${mydCount(col,t)} en tu mazo`:`Hay ${T[t].c} en cada ejército`}</div></div>`;
  }
  const alive={};if(!setup)S.board.filter(q=>q.c===V).forEach(q=>alive[q.t]=(alive[q.t]||0)+1);
  const lk=!setup&&S.phase!=='setup';
  // con mazo propio (Ascenso, Mi Deck) la lista son LAS CARTAS QUE LLEVAS, cada una de su facción, no las de una baraja
  const PV=ALTV?other(V):V,AL=ADV?(PV===HUC()?ADV.mine:ADV.foe):null,MZ=AL?advTipos(AL):typeof MYD==='function'&&MYD(PV)?mydTypes(PV):null,fkD=x=>AL?advSk(AL,x):MZ?mydSk(PV,x):FV(PV),nD=x=>AL?AL.filter(z=>z.t===x).length:MZ?mydCount(PV,x):T[x].c;
  return `<div class="info"><h3>${ADV?advEjercito(PV):MZ?(document.body.classList.contains('ascfight')?'Tu grupo':'Tu mazo'):'Ejército '+DELA(FACN[FV(PV)])}${ALTV?' <small style="font-size:12px;color:var(--gold)">(vista Alt)</small>':''}</h3>${lk?'<p class="note" style="margin:0">Pasa el ratón por una carta para verla en dorado en el tablero. <b>Clic izq</b> / <b>clic dcho</b>: ir a la siguiente / anterior.</p>':''}
    <p><b>Orbe izquierdo:</b> ataque. <b>Orbe derecho:</b> vida. Al atacar quitas tu ataque a la vida del rival; si sobrevive, te devuelve el golpe.</p>
    <p>Toca cualquier carta para ver qué hace.</p>
    <div class="legend">${(MZ||[...ORD(0,PV)].reverse().filter(t=>!RAPM||T[t].c>0)).map(x=>`<div${lk&&alive[x]?` class="lk" data-lt="${x}"`:''}>${cardImg(x,fkD(x),'',advFr(PV))}<span class="nm"><b>${N(x,fkD(x))}</b><small>${x==='B'?'Runa fija':x==='F'?`Orbe · ♥ ${AL&&AL.find(z=>z.t==='F').hp||30}`:`⚔ ${T[x].r} · ♥ ${T[x].hp}`}</small></span><span class="n">${setup?'×'+nD(x):(alive[x]||0)+'/'+nD(x)}</span></div>`).join('')}</div></div>`;
}
function hintText(V,setup){
  if(S.phase==='over')return'Partida terminada. Ahora se ven todas las piezas.';
  if(setup){
    if(!Object.keys(draft).length)return'<b>Paso 1:</b> elige una pieza en la lista de abajo y toca una casilla brillante. O pulsa <b>Colocar al azar</b>.';
    {const er=deckErr(draft);if(er)return`<b style="color:#ff7a6b">Este despliegue no vale:</b> ${er}.`}
    if(Object.keys(draft).length<DK()){const vs=Object.values(draft),nl=vs.filter(t=>LEG.includes(t)).length,nn=vs.filter(t=>t!=='F'&&!LEG.includes(t)).length;
      if(ADV)return`<b>Colocando:</b> ${vs.length} de ${DK()}. Consejo: tus cartas delante y el orbe detrás.`;
      return RAPM?`<b>Colocando:</b> ${vs.length} de ${DK()} · Legendarias ${rapCnt(Object.fromEntries(vs.map(t=>[t,1])),true)}/${RAP_L} · Normales ${rapCnt(Object.fromEntries(vs.map(t=>[t,1])),false)}/${RAP_N} · sin orbe ni runa`:FASTD?`<b>Colocando:</b> ${vs.length} de ${DK()} · Mítica ${vs.includes('F')?1:0}/1 · Legendarias ${nl}/${NLEG} · Normales ${nn}`:`<b>Colocando:</b> ${vs.length} de ${DK()}. Consejo: orbe atrás y runas a su lado.`}
    return'<b>¡Todo colocado!</b> Pulsa <b>¡Listo!</b> para empezar.';
  }
  if(S.phase==='setup')return'Esperando al rival…';
  if(S.turn!==V)return mode==='ai'?'La IA está pensando…':'Espera tu turno. Puedes tocar piezas para ver información.';
  if(COID(V))return'<b>🧠 Control mental:</b> usa la carta controlada (muévela, ataca o usa una habilidad); después se acaba el turno.';
  if(S.extra)return S.extra.stage==='move'?'<b>Sigilo:</b> tu asesino se ha ocultado. Muévelo otra vez (sin atacar) o pulsa <b>Terminar turno</b>.':'<b>Aros rojos</b> = atacar con esta carta · o pulsa <b>Terminar turno</b>.';
  if(!sel)return`<b>Tu turno · ${apOf(S)} punto${apOf(S)===1?'':'s'}:</b> mover 1 · golpe básico gratis · habilidad 1 = 1 · habilidad 2 = 2. Cada carta se mueve 1 vez.`;
  if(pend)return'<b>Elige habilidad</b> para este ataque.';
  return`<b>${apOf(S)} punto${apOf(S)===1?'':'s'}</b> · `+'<b>Puntos blancos</b> = mover · <b>Aros rojos</b> = atacar ya'+(S.board.find(q=>q.id===sel)?.t==='H'||S.board.find(q=>q.id===sel)?.t==='Dh'?' · <b>Aros verdes</b> = curar (gasta el turno)':'')+(S.board.find(q=>q.id===sel)?.t==='Ma'?' · <b>Aros morados</b> = teletransporte (2 puntos)':'')+(S.board.find(q=>q.id===sel)?.t==='Ca'?' · <b>Aros turquesa</b> = Llamada: trae a ese aliado junto al Capitán (2 puntos)':'')+'.';
}
let curTgt={},curV=null,curSetup=false,sideOpen=(()=>{try{const v=localStorage.getItem('lgc:side');return MOVIL?v==='1':v!=='0'}catch(e){return !MOVIL}})();   /* en el móvil el panel empieza cerrado (tapaba el tablero) */
// partida en curso guardada en este navegador: si la página se recarga (p. ej. al actualizar el juego) se recupera sola
let RESUME0=null,resumeReady=false;try{RESUME0=JSON.parse(localStorage.getItem('lgc:resume')||'null')}catch(e){}
function keepResume(){if(!resumeReady||ADV)return;try{
  if(mode==='online'&&code)localStorage.setItem('lgc:resume',JSON.stringify({mode,code}));
  else if((mode==='ai'||mode==='local')&&S&&S.phase!=='over'&&!STORY){const k=mode+(S.n||0)+S.phase;if(keepResume.k!==k){keepResume.k=k;localStorage.setItem('lgc:resume',JSON.stringify({mode,S,AISIDE}))}}
  else localStorage.removeItem('lgc:resume')}catch(e){}}
function tryResume(){const r=RESUME0;RESUME0=null;resumeReady=true;if(!r||mode)return;
  /* 9-dic-2026: si se ha recargado para EMPEZAR otra partida (cambio de tablero), no se recupera la vieja */
  if(window.PENDGO&&r.mode!=='online')return;
  try{if(r.mode==='online'&&r.code&&db){join(r.code);toast('Partida recuperada tras actualizar el juego.');return}
    if((r.mode==='ai'||r.mode==='local')&&r.S&&!!r.S.fast===FAST&&!!r.S.rap===RAPM){mode=r.mode;S=r.S;AISIDE=r.AISIDE||'blue';draft={};render();toast('Partida recuperada tras actualizar el juego.');
      if(mode==='ai'&&S.phase==='play'&&S.turn===AIC())setTimeout(aiMove,1200)}}catch(e){console.error(e)}}
function render(){
  applyFac();keepResume();
  if(!mode&&STORY)storyOn(false);
  if(!mode&&ARENA_ON)setArena(false);
  if(!mode&&RIVAL){RIVAL=null;rvPlay(null)}
  bgmTick();
  if(!mode){ORBK={};return lobby()}
  coinCheck();orbAlert();
  if(R3)R3.ctr.autoRotate=false;
  if(mode==='online'&&!S){app.innerHTML='<div class="screen"><div class="menu-card glass"><div class="tag" style="margin:0">Cargando partida…</div></div></div>';return}
  if(mode==='online'&&!me)return seatPick();
  // combate nuevo: se anima antes de seguir (en la partida de dos en un PC, lo ve quien atacó)
  let newBattle=false;
  if(animN===null)animN=S.n||0;
  if((S.n||0)!==animN){animN=S.n||0;
    if(R3&&S.last&&(S.last.battle||S.last.heal)&&!animating){animating=true;newBattle=true}
    else if(S.last&&S.last.chest){chestFx(S.last.chest)}
    else if(S.last&&S.last.rez){rezFx(S.last.rez)}
    else if(S.last&&S.last.rev){revFx(S.last.rev)}
    if(S.last&&S.last.area&&S.last.area.length&&R3&&AREAN!==(S.n||0)){AREAN=S.n||0;const L=S.last.area;R3.graveHide=(R3.graveHide||0)+L.filter(z=>z.dead).length;if(animating)STHOLD=new Set(L.map(z=>z.r+','+z.x));
      const CG=S.last.sp&&/Carga$/.test(S.last.sp.k);   /* Carga: el daño espera a que la figura 3D caiga y golpee (FA.cargaHit, figanim.js) */
      afterBattle(()=>{const go=()=>{STHOLD=null;try{render()}catch(e){}L.forEach((z,i)=>setTimeout(()=>{floatText(z.r,z.x,z.txt,z.col);cellFlash(z.r,z.x,z.dmg?0xff2030:0x40ff80);try{z.dmg?(String(z.txt).includes('🩸')?bleedSfx(()=>{sfx.clash();sfx.hitRed()}):(sfx.clash(),sfx.hitRed())):sfx.heal()}catch(e){}if(z.dead)shatter(z.t,z.c,z.r,z.x,true)},i*200))};
        const d=CG&&typeof FA!=='undefined'&&FA.cargaHit?FA.cargaHit-performance.now():0;d>0?setTimeout(go,d):go()},animating?350:S.last.rev?3400:300)}
    if(S.tickFx&&S.tickFx.n===(S.n||0)&&R3){const L=S.tickFx.list;R3.graveHide=(R3.graveHide||0)+L.filter(z=>z.dead).length;
      setTimeout(()=>L.forEach((z,i)=>setTimeout(()=>{floatText(z.r,z.x,z.txt||(z.v<0?String(z.v)+(z.qm?' 🔥':''):'+'+z.v),z.txt||z.qm?'#ff8a2a':z.v<0?'#c06aff':'#5dff8a');cellFlash(z.r,z.x,z.txt||z.qm?0xff7a20:z.v<0?0x9030ff:0x40ff80);try{z.v<0?(z.bl?bleedSfx(()=>sfx.hitRed()):sfx.hitRed()):sfx.heal()}catch(e){}if(z.dead)shatter(z.t,z.c,z.r,z.x,true)},i*180)),animating?4500:400)}
    if(newBattle||animating||(S.last&&(S.last.chest||S.last.rez||S.last.rev))){}
    else if(S.last&&S.last.pass&&R3){(sfx.move(),sfx.whoosh());S.last.pass.forEach((z,i)=>setTimeout(()=>{if(z.r==null)return;floatText(z.r,z.x,z.v<0?String(z.v):'+'+z.v,z.v<0?'#ff4a3a':'#5dff8a');cellFlash(z.r,z.x,z.v<0?0xff3020:0x40ff80);try{if(!z.dead)z.v<0?sfx.clash():sfx.heal()}catch(e){}
        if(z.dead)shatter(z.t,z.c,z.r,z.x,true)},120+i*160));R3.graveHide=(R3.graveHide||0)+S.last.pass.filter(z=>z.dead).length}
    else if(S.last&&!S.last.battle){(sfx.move(),sfx.whoosh());if(follow&&mode!=='local'&&S.phase!=='setup'&&S.last.by&&S.last.by!==viewer()){const[fr,fc]=S.last.to;setTimeout(()=>followCard(fr,fc),60)}}
}
  const V=animating&&mode==='local'?S.last.by:viewer();
  if(mode==='local'&&S.phase!=='over'&&shownFor!==V&&!animating){
    if(R3)while(R3.dyn.children.length)R3.dyn.remove(R3.dyn.children[0]);
    app.innerHTML=`<div class="screen pe" style="background:#000e"><div class="menu-card glass" style="text-align:center"><div class="tag">Cambio de turno</div><h1 class="title" style="color:var(--${V})">Turno de ${CN[V]}</h1><p class="note">El otro jugador no debe mirar la pantalla.</p>${S.last&&S.last.battle?`<p>${battleText(S.last)}</p>`:''}<button class="${V==='red'?'btn-red':'btn-blue'}" id="sh">Mostrar mis fichas</button></div></div>`;
    document.getElementById('sh').onclick=()=>{shownFor=V;render()};return;
  }
  const setup=S.phase==='setup'&&!S[V].ready;curV=V;curSetup=setup;music();if(S.phase!=='over'){stopEndMusic();endShown=null}
  {const mine=S.phase==='play'&&S.turn===V&&!animating&&(mode!=='local'||shownFor===V);if(mine&&lastTurnV!==V+S.n&&!S.extra){/* aviso de turno desactivado */}lastTurnV=mine?V+S.n:(S.phase==='play'?'x':null)}
  let status='',cls='';
  if(S.phase==='setup'){status=setup?`Despliegue · ${CN[V]}`:`Esperando al rival…`;cls=V}
  else if(S.phase==='play'){status=S.turn===V?`Tu turno · ${CN[V]}`:mode==='ai'?'Turno de la IA':`Turno de ${CN[S.turn]}`;cls=S.turn}
  else{status=`Victoria de ${S['name_'+S.winner]||CN[S.winner]}`;cls=S.winner}
  if(mode==='online'&&(S.name_red||S.name_blue))status=`${S.name_red||'Oscuridad'} <span style="opacity:.5">vs</span> ${S.name_blue||'Luz'} · `+status;
  const placed={};Object.values(draft).forEach(t=>placed[t]=(placed[t]||0)+1);
  const selP=sel&&S.board.find(p=>p.id===sel);
  const exV=S.extra&&S.turn===V&&S.phase==='play'?S.extra.id:null;if(exV&&sel!==exV)sel=exV;{const co=COID(V);if(co&&sel!==co)sel=co}
  const selP2=sel&&S.board.find(p=>p.id===sel);
  const stg=exV?S.extra.stage:null;
  const tgt={};if(selP2&&S.turn===V&&S.phase==='play'){const ap=apOf(S),ac=actedOf(S,selP2.id);
    if(S.freeMv===selP2.id)moves(selP2,S.board).forEach(t=>tgt[t.r+','+t.x]='mv');else if(ap>=1&&!ac.mv)moves(selP2,S.board).forEach(t=>tgt[t.r+','+t.x]='mv');
    if((ap>=2&&!S.h2||CF(selP2)&&!ac.h2)&&!ac.mv)teleTargets(selP2,S.board).forEach(t=>tgt[t.r+','+t.x]='tele');
    if(ap>=2&&!S.h2||CF(selP2)&&!ac.h2)callTargets(selP2,S.board).forEach(t=>tgt[t.r+','+t.x]='call');
    if(ap>=1)chestTargets(selP2,S.board).forEach(t=>tgt[t.r+','+t.x]='chest');
    if(ap>=1){(ac.atk?[]:attacks(selP2,S.board)).forEach(t=>tgt[t.r+','+t.x]='atk');if(!ac.h1)healTargets(selP2,S.board).forEach(t=>tgt[t.r+','+t.x]='heal')}
    if(ap>=2&&!S.h2||CF(selP2)&&!ac.h2)revTargets(selP2,S.board).forEach(t=>{const k=t.r+','+t.x;if(!tgt[k])tgt[k]='rev'});
    if(ap>=1&&!ac.h1)hexTargets(selP2,S.board).forEach(t=>{const k=t.r+','+t.x;if(!tgt[k]||tgt[k]==='rev')tgt[k]='hex'});spTargets(selP2,S.board).forEach(t=>{if(!spOk(S,selP2,t.sp))return;const k=t.r+','+t.x;if(!tgt[k]||tgt[k]==='rev')tgt[k]='hex'})}
  // alcance completo de la carta elegida (aunque no haya objetivos): amarillo ataque, verde curación, morado teletransporte, turquesa llamada
  RNG=null;if(selP2&&selP2.c===V&&S.phase==='play'&&!T[selP2.t].fixed){const L=[];
    if(selP2.t==='Ma')L.push({k:'t',c:squareCells(selP2,3)});
    if(selP2.t==='Ca')L.push({k:'c',c:squareCells(selP2,3)});
    if(selP2.t==='Br'||selP2.t==='Dz')L.push({k:'t',c:squareCells(selP2,4)});
    // arquero: en cuanto se selecciona, se ve en naranja dónde caería la Lluvia de flechas sobre cada rival a tiro
    if(selP2.t==='R'&&S.turn===V&&(apOf(S)>=2&&!S.h2||CF(selP2)&&!actedOf(S,selP2.id).h2)&&!actedOf(S,selP2.id).atk){const seen={},vc=[];for(const t of attacks(selP2,S.board))for(const z of volleyCells(selP2,t.r,t.x)){const k=z.r+','+z.x;if(!seen[k]){seen[k]=1;vc.push([z.r,z.x])}}if(vc.length)L.push({k:'v',c:vc})}
    if(selP2.t==='H'||selP2.t==='Dh'||selP2.t==='Rq')L.push({k:'h',c:rangeCells(selP2,S.board)});
    // habilidades de área del Pacto: se ve hasta dónde llegan
    {const AR={Dr:['v',3],Va:['v',2],Ax:['c',3],Sc:['t',4],Ms:['h',4],Sl:['t',4],Mg:['t',3],Cb:['c',1],Bm:['t',3],Gt:['v',3],Gm:['c',3],Ns:['h',4],Lm:['t',4],Ar:['t',3],Wp:['v',3],Vf:['v',2],Nb:['h',3],Kd:['c',3],Dc:['v',3],Dh:['h',4],Dz:['h',4],Dd:['v',2],Db:['v',3],Sx:['t',3],Ja:['v',3],Ci:['v',2]}[selP2.t];if(AR)L.push({k:AR[0],c:squareCells(selP2,AR[1])})}
    // Pantera Venenosa: su salto va en línea recta, a 2 o 3 casillas
    if(selP2.t==='Pv'){const pc=[];for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=2;k<=3;k++){const r=selP2.r+dr*k,c=selP2.x+dc*k;if(r>=0&&c>=0&&r<ROWS&&c<COLS)pc.push([r,c])}L.push({k:'t',c:pc})}
    if(typeof furRange==='function')for(const g of furRange(selP2))L.push(g);
    if(typeof crmRange==='function')for(const g of crmRange(selP2))L.push(g);if(typeof bosRange==='function')for(const g of bosRange(selP2))L.push(g);if(typeof enaRange==='function')for(const g of enaRange(selP2))L.push(g);if(typeof legRange==='function')for(const g of legRange(selP2))L.push(g);
    if(typeof casRange==='function')for(const g of casRange(selP2))L.push(g);
    {const bb=S.board.slice();bb.atkOnly=1;L.push({k:'a',c:rangeCells(selP2,bb)})}
    /* v632: con tablero pequeño (Rápido, Boss, Ascenso) solo se pinta lo que cae dentro del campo */
    RNG=FIELD?L.map(g=>({...g,c:g.c.filter(([r,c])=>r>=FIELD.r0&&r<=FIELD.r1&&c>=FIELD.c0&&c<=FIELD.c1)})):L}
  if(S.land===V&&S.turn===V&&S.phase==='play')for(const[r,c]of landCells(S,V))tgt[r+','+c]='call';
  curTgt=tgt;
    let bottom='';
  if(setup){
    const n=Object.keys(draft).length;
    bottom=`<div class="bottom glass pe"><div class="tray">${(ADV?advTipos(ADV.mine):MYD(V)?mydTypes(V):[...ORD(1)].reverse()).filter(t=>ADV||!RAPM||T[t].c>0).map(t=>{const fk=ADV?advSk(ADV.mine,t):MYD(V)?mydSk(V,t):FV(V),left=capLeft(t,placed),rem=Math.max(0,(ADVD?(ADVD[t]||0):MYD(V)?mydCount(V,t):T[t].c)-(placed[t]||0));return `<button data-t="${t}" class="tcard ${pick===t?'on':''}${FASTD&&ISLEG(t)?' leg':FASTD&&t==='F'?' myth':''}" ${left?'':'disabled'} title="${N(t,fk)}${ADV?'':RAPM?(rapLeg(t)?' · Legendaria (hasta 4, sin repetir)':' · Normal (hasta 4, sin repetir)'):FASTD?(ISLEG(t)?' · Legendaria (1 de cada, hasta 7)':t==='F'?' · Mítica':' · Normal (hasta 2 de cada)'):''}">${cardImg(t,fk,'',advFr(V))}<span class="tn">${N(t,fk)}</span><span class="cnt">×${rem}</span></button>`}).join('')}</div>
    <div class="actions"><button class="btn-gold" id="rdy" ${n===DK()&&!deckErr(draft)?'':'disabled'}>¡Listo! ${n}/${DK()}</button><div class="row" style="flex-wrap:nowrap"><button id="rnd" style="flex:1">Al azar</button><button id="pre"${ADV||RAPM||MYD(V)?' style="display:none"':''}>Presets</button><button id="clr">Vaciar</button></div></div></div>`;
  }else if(S.phase==='over'){
    bottom=`<div class="bottom glass pe"><div style="font-family:var(--display);font-size:18px">${S.why||''}</div>${ADV?'':'<button class="btn-gold" id="again">Jugar otra vez</button><button id="quit2">Menú</button>'}</div>`;
  }else{
    bottom=exV?`<div class="bottom glass pe"><div style="font-family:var(--display);font-size:16px">${stg==='move'?`👁 Sigilo: puedes mover otra vez a tu ${N('A',V)}`:`⚔ ${N(selP2.t,V)}: ataca a una carta pegada${selP2.t==='H'||selP2.t==='Dh'?' o cura':''}, o termina el turno`}</div><button class="btn-gold" id="pass">Terminar turno</button></div>`:`<div class="bottom glass pe">${S.turn===V&&S.phase==='play'?`<button class="btn-gold" id="pass">Terminar turno</button>`:''}${selP2&&S.turn===V&&canRez(S,selP2)?`<button class="btn-gold" id="rezB">✚ Resucitar (1 vez por partida)</button>`:''}${selP2&&S.turn===V&&S.phase==='play'&&selP2.c===V?selfAbs(S,selP2).map(([k,n])=>`<button class="btn-gold" data-self="${k}">${n}</button>`).join(''):''}${mode==='online'?`<div class="keys"><span>Código <b style="color:var(--gold)">${code}</b></span></div>`:''}</div>`;
  }
  app.innerHTML=`<div class="brand2">Conquista de Castillos</div><div class="topbar"><div class="brand">Conquista de Castillos</div>
      <div class="turn glass ${cls}"><span class="dot" style="color:var(--${cls});background:var(--${cls})"></span>${status}</div>
      <div class="icons pe"><button class="ib" id="icol" title="Recoger los botones" aria-label="Recoger"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><button class="ib" id="gfxbtn2" title="Opciones gráficas" aria-label="Opciones"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg></button><button class="ib gear${document.body.classList.contains('gopen')?' on':''}" id="gear" title="Opciones" aria-label="Opciones"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>${S&&mode&&!STORY&&!RIVAL&&(S.phase==='play'||S.phase==='over')?`<button class="ib${SBON?' on':''}" id="sbtg" title="${SBON?'Ocultar marcador':'Mostrar marcador'}" aria-label="Marcador"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M7 9h2M15 9h2M7 14h2M15 14h2"/></svg></button>`:''}<span class="volw"><button class="ib${volOpen?' on':''}" id="snd" title="Sonido" aria-label="Sonido" aria-expanded="${volOpen}">${muted||(!VOLS&&!VOLM)?IC.mute:IC.snd}</button>${volOpen?`<div class="volp glass" id="volp">
      <div class="vrow"><span>Sonido</span><button id="volOn" class="vsw${muted?'':' on'}" role="switch" aria-checked="${!muted}"><i></i></button></div>
      ${[['volRS','Efectos',VOLS],['volRM','Música',VOLM]].map(([id,l,v])=>`<div class="vrow"><span>${l}</span><b id="${id}N">${v}</b></div>
      <input type="range" class="vsl" id="${id}" min="0" max="100" step="1" value="${v}" style="--p:${v}%" ${muted?'disabled':''} aria-label="Volumen ${l}">`).join('')}</div>`:''}</span><button class="ib${follow?' on':''}" id="fol" title="${follow?'Seguir al rival: activado':'Seguir al rival: desactivado'}" aria-label="Seguir con la cámara al rival" aria-pressed="${follow}">${follow?IC.eye:IC.eyeOff}</button><button class="ib" id="rcam" title="Centrar cámara" aria-label="Centrar cámara">${IC.cam}</button><button class="ib${camFix?' on':''}" id="cfix" title="${camFix?'Cámara fija: activada (todo el tablero a la vista)':'Cámara fija: desactivada'}" aria-label="Cámara fija" aria-pressed="${camFix}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg></button><button class="ib${DEPIE?' on':''}" id="depie"${MOVIL?' hidden':''} title="${DEPIE?'Cartas de pie: activado':'Cartas de pie: desactivado (tumbadas)'}" aria-label="Cartas de pie" aria-pressed="${DEPIE}" style="font-size:16px">🃏</button><button class="ib${VSON?' on':''}" id="vson" title="${VSON?'Escena de combate: activada (las 2 cartas)':'Escena de combate: desactivada (se anima en el tablero)'}" aria-label="Escena de combate" aria-pressed="${VSON}" style="font-size:16px">⚔</button><button class="ib fsbtn" title="Pantalla completa" aria-label="Pantalla completa"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button class="ib" id="camset" title="Ajustes de cámara" aria-label="Ajustes de cámara"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button><button class="ib" id="tintB" title="Colores: brillo y marcos" aria-label="Colores: brillo y marcos">🎨</button><button class="ib" id="rules" title="Reglas" aria-label="Reglas">${IC.book}</button>${S.phase==='play'&&!(mode==='ai'&&S.turn!==viewer())?`<button class="ib" id="surr" title="Rendirse" aria-label="Rendirse">🏳</button>`:''}<button class="ib" id="quit" title="Salir al menú" aria-label="Salir">${IC.exit}</button></div></div>
    <div class="hint glass">${S.phase==='play'&&S.land===V&&S.turn===V?'🌀 <b>Vuelta al Abismo:</b> elige dónde aterriza tu dragón (casillas iluminadas, a 3 o menos de donde se hundió)':hintText(V,setup)}</div>
    <div class="log">${toastMsg||(S.last?battleText(S.last):'')}</div>
    ${sideOpen?`<div class="side glass pe"><div class="shd"><button id="sideX" title="Ocultar panel">Ocultar ⟩</button></div>${infoHTML(V,setup)}</div>`:`<button class="sidetab pe" id="sideO" title="Mostrar panel" aria-label="Información"><span class="stx">⟨ Info</span><span class="sti">i</span></button>`}
    ${bottom}
    ${S.phase==='over'&&!animating?endHTML(V):''}
    ${S.phase==='play'&&S.turn===V?`<div class="mana ${FV(S.turn)==='blue'?'blue':'red'}${apOf(S)>3?' gold':''}" id="mana" title="Puntos de acción de ${CN[S.turn]}"><img src="ui/mana_${FV(S.turn)==='blue'?'azul':'roja'}_${Math.min(3,apOf(S))}.webp" alt=""><img class="mprev" id="mprev" alt="">${[1,2,3].filter(i=>i<=apOf(S)).map(i=>`<i class="mg g${i}"></i>`).join('')}<b id="manaN">${apOf(S)}</b></div>`:''}
    ${R3?'':'<div class="screen"><div class="menu-card glass">No se pudo cargar el motor 3D. Revisa tu conexión y recarga la página.</div></div>'}
    ${showRules?MP(rulesHTML(),curV||'blue'):''}${setup?presetHTML():''}
    ${pend?`<div class="modal pe" id="abm"><div class="menu-card glass" style="width:min(520px,100%)"><h2>${pend.kind==='rez'?'Resucitar':pend.title||'Elige el ataque'}</h2>
      ${pend.kind==='rez'?(rh=>rezList(S,curV,rh).map(t=>`<button class="mbtn" data-rez="${t}" style="display:flex;align-items:center;gap:12px;text-align:left">${cardImg(t,curV)}<span>${N(t,curV)}<small>Vuelve con ${rh&&rh.t==='Dc'?'la mitad de su vida':'toda su vida'} · 2 puntos</small></span></button>`).join(''))(S.board.find(z=>z.id===pend.id)):
        `<p class="note" style="text-align:left">Te quedan <b>${apOf(S)}</b> punto${apOf(S)===1?'':'s'}.</p>`+atkOptions(pend).map((o,i)=>`<button class="mbtn ${i===0?'':o[3]&&o[3].startsWith('2')?'btn-blue':'btn-red'}" data-ab="${o[0]}"><span>${o[1]}<small>${o[2]} · ${MP(o[3],S.turn)}</small></span></button>`).join('')}
      <button id="abX">Cancelar</button></div></div>`:''}`;
  bindRules();
  if(pend){document.querySelectorAll('[data-ab]').forEach(b2=>{b2.onclick=()=>doAttack(b2.dataset.ab);const c=b2.dataset.ab==='tele'||b2.dataset.ab==='call'?2:b2.dataset.ab==='heal'?1:b2.dataset.ab==='normal'?0:b2.dataset.ab==='sigilo'&&(S.board.find(z=>z.id===pend.id)||{}).t==='An'?1:abCost(b2.dataset.ab);
      b2.onmouseenter=b2.onfocus=()=>{manaPreview(c);if(b2.dataset.ab==='lluvia'&&pend&&R3){const q=S.board.find(z=>z.id===pend.id);if(q){VPREV=volleyCells(q,pend.r,pend.c).map(z=>[z.r,z.x]);sync3D(curV,curSetup,curTgt,sel)}}};
      b2.onmouseleave=b2.onblur=()=>{manaPreview(0);if(VPREV&&!(pend&&pend.conf)){VPREV=null;if(R3)sync3D(curV,curSetup,curTgt,sel)}}});
    document.querySelectorAll('[data-rez]').forEach(b2=>{b2.addEventListener('mouseenter',()=>manaPreview(2));b2.addEventListener('mouseleave',()=>manaPreview(0))});
    document.querySelectorAll('[data-rez]').forEach(b2=>b2.onclick=()=>{const P=pend;pend=null;sel=null;save(applyRez(S,P.id,b2.dataset.rez))});
    const fF=document.getElementById('abF'),fE=document.getElementById('abE');if(fF){const as=pend.kind==='asesino';fF.onclick=()=>doAttack(as?'ejecucion':pend.kind==='arco'?'normal':'furia');document.getElementById('abE').onclick=()=>doAttack(as?'sigilo':pend.kind==='arco'?'lluvia':'escudo')}document.getElementById('abX').onclick=()=>{pend=null;VPREV=null;render()}}
  document.getElementById('rules').onclick=()=>{showRules=true;render()};{const tb=document.getElementById('tintB');if(tb)tb.onclick=tintUI}
  const sx=document.getElementById('sideX'),so=document.getElementById('sideO');
  if(sx)sx.onclick=()=>{sideOpen=false;ls.set('lgc:side','0');render()};if(so)so.onclick=()=>{sideOpen=true;ls.set('lgc:side','1');render()};
  document.getElementById('snd').onclick=e=>{e.stopPropagation();volOpen=!volOpen;render()};
  const vp=document.getElementById('volp');if(vp){vp.onclick=e=>e.stopPropagation();
    document.getElementById('volOn').onclick=()=>{muted=!muted;ls.set('lgc:mute',muted?'1':'0');applyVol();render()};
    for(const[id,key]of[['volRS','lgc:vfx'],['volRM','lgc:vmu']]){const vr=document.getElementById(id);
      vr.oninput=()=>{const v=+vr.value;if(id==='volRS')VOLS=v;else VOLM=v;ls.set(key,String(v));document.getElementById(id+'N').textContent=v;vr.style.setProperty('--p',v+'%');applyVol()};
      vr.onchange=()=>{if(!muted&&id!=='volRM')sfx.select()}}}
  document.getElementById('rcam').onclick=()=>{if(R3){R3.follow=null;R3.ctr.enabled=!camFix;R3.side=null;render()}};
  document.getElementById('camset').onclick=e=>{e.stopPropagation();camPanel()};
  {const vs=document.getElementById('vson');if(vs)vs.onclick=()=>{VSON=!VSON;try{localStorage.setItem('lgc:vson',VSON?'1':'0')}catch(e){}render()}}
  {const dp=document.getElementById('depie');if(dp)dp.onclick=()=>{DEPIE=!DEPIE;try{localStorage.setItem('lgc:depie',DEPIE?'1':'0')}catch(e){}render()}}
  document.getElementById('cfix').onclick=()=>{camFix=!camFix;ls.set(CFK,camFix?'1':'0');if(R3){R3.follow=null;R3.ctr.enabled=!camFix;
    // al soltar la cámara fija se sigue desde donde estaba, sin volver a la posición inicial
    if(camFix)R3.side=null;else{R3.side=curV;R3.ctr.maxDistance=Math.max(25,R3.cam.position.distanceTo(R3.ctr.target)+.01);R3.ctr.update()}try{cemFog()}catch(e){}}render();toast(camFix?'Cámara fija: ves todo el tablero sin mover nada.':'Cámara libre otra vez.')};
  document.getElementById('fol').onclick=()=>{follow=!follow;ls.set('lgc:follow',follow?'1':'0');toast(follow?'La cámara seguirá los movimientos del rival.':'La cámara ya no seguirá al rival.')};
  const q2=document.getElementById('quit2');if(q2)q2.onclick=()=>document.getElementById('quit').click();
  document.querySelectorAll('[data-self]').forEach(b2=>{b2.onclick=()=>{const q=S.board.find(z=>z.id===sel);if(!q)return;const o=SELFAB[q.t].find(z=>z[0]===b2.dataset.self);pend={id:sel,r:q.r,c:q.x,kind:'conf',title:'¿Usar '+o[1].replace(/^\S+\s/,'')+'?',opts:[[o[0],'✔ '+o[1],o[2],(typeof enaCost==='function'&&enaCost(S,q,o[0])===1?'1 punto':'2 puntos')+' · habilidad 2']]};render()};b2.onmouseenter=()=>manaPreview(2);b2.onmouseleave=()=>manaPreview(0)});const rzb=document.getElementById('rezB');if(rzb){rzb.onclick=()=>{pend={id:sel,kind:'rez'};render()};rzb.onmouseenter=()=>manaPreview(2);rzb.onmouseleave=()=>manaPreview(0)}
  const ps=document.getElementById('pass');if(ps)ps.onclick=()=>{const canAtk=S.board.some(q=>q.c===S.turn&&attacks(q,S.board).length);canAtk?sfx.passTurn():sfx.ui();sel=null;save(passTurn(S))};
  document.body.classList.toggle('cornui',!!(S&&S.phase==='play'&&mode));if(MOVIL){const su=!!(S&&S.phase==='setup'&&mode);document.body.classList.toggle('msetup',su);if(su)document.documentElement.style.setProperty('--suz',Math.max(.5,Math.min(1,innerWidth/1400)).toFixed(3))}   /* 8-dic-2026 (lo pidió David): en el móvil, al colocar la interfaz pequeña (el tablero se ve más cerca); al jugar, normal */{const tp=document.querySelector('.topbar .turn');if(tp)document.body.style.setProperty('--turnR',Math.round(tp.getBoundingClientRect().right+12)+'px')}   /* v808: Terminar turno y el dado a la derecha del turno */   /* v804: turno/avisos arriba a la izquierda, puntos/botones abajo a la izquierda */
  if(R3){resize3D();if(newBattle&&!VSON)BBRUN=true;sync3D(V,setup,tgt,sel);if(newBattle)(VSON?startBattle(V):boardBattle(V))}
  try{rivalTick()}catch(e){console.error(e)}
  bind(V,setup);
  document.querySelectorAll('[data-lt]').forEach(el=>{const t=el.dataset.lt;
    el.onmouseenter=()=>hilite(t);el.onmouseleave=()=>hilite(null);
    el.onclick=()=>jumpTo(t,1);el.oncontextmenu=e=>{e.preventDefault();jumpTo(t,-1)}});
  const su=document.getElementById('surr');if(su)su.onclick=()=>{const who=mode==='online'?me:mode==='ai'?HUC():S.turn;
    // aviso propio (las ventanas confirm() del navegador están bloqueadas dentro de la página publicada)
    const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:60;background:#000c;display:flex;align-items:center;justify-content:center';
    ov.innerHTML='<div class="menu-card glass" style="text-align:center;max-width:420px"><h2 style="margin:0 0 8px">¿Seguro que quieres rendirte?</h2><p class="note" style="margin:0 0 16px"></p><div style="display:flex;gap:12px;justify-content:center"><button id="srC">Cancelar</button><button class="btn-red" id="srOk">Rendirse</button></div></div>';
    ov.querySelector('.note').textContent='Ganará '+CN[other(who)]+'.';document.body.appendChild(ov);
    ov.querySelector('#srC').onclick=()=>ov.remove();
    ov.querySelector('#srOk').onclick=()=>{ov.remove();hiT=null;sel=null;pend=null;save({phase:'over',winner:other(who),why:`${CN[who]} se ha rendido`,extra:null})}};
}
// pantalla final: la escena se oscurece (sin llegar a negro) y aparece el resultado
let endShown=null,ENDM=null;
// música del final (pista completa); se para con un fundido al salir de la pantalla final
function endMusic(n){stopEndMusic();const a=ac(),buf=SFXBUF[n];if(!a||!buf){({Combate_ganado:sfx.win,Combate_perdido:sfx.lose,Combate_empatado:sfx.tie})[n]();return}
  const s2=a.createBufferSource(),g=a.createGain();s2.buffer=buf;g.gain.value=.8;s2.connect(g).connect(mdest(a));s2.start();ENDM={s2,g}}
function stopEndMusic(){if(!ENDM)return;const a=ac(),m=ENDM;ENDM=null;try{m.g.gain.setTargetAtTime(0,a.currentTime,.25);m.s2.stop(a.currentTime+1.2)}catch(e){}}
function endHTML(V){
  const two=mode==='local',res=!S.winner?'tie':two?'win':S.winner===V?'win':'lose';
  const key=(S.n||0)+res;if(endShown!==key){endShown=key;accResult(res);setTimeout(()=>endMusic(res==='tie'?'Combate_empatado':res==='win'?'Combate_ganado':'Combate_perdido'),250)}
  const title=res==='tie'?'EMPATASTE':two?'VICTORIA':res==='win'?'GANASTE':'PERDISTE';
  const sub=two&&S.winner?`Gana la ${CN[S.winner]}`:mode==='online'&&S.winner&&S['name_'+S.winner]?`Gana ${S['name_'+S.winner]}`:'';
  const col=res==='tie'?'neutral':two?S.winner:res==='win'?V:other(V);
  return `<div class="endov ${col}"><div class="endc"><div class="endl"></div><h1>${title}</h1>${sub?`<div class="ends">${sub}</div>`:''}<div class="endw">${S.why||''}</div><div class="endl"></div></div></div>`}
// opciones de habilidad al atacar con cada carta
// vista previa del maná: las gemas que se gastarían respiran y el número muestra lo que quedaría (en amarillo)
function manaPreview(cost){const w=document.getElementById('mana');if(!w||!S||S.phase!=='play')return;const ap=apOf(S),n=document.getElementById('manaN'),im=document.getElementById('mprev');
  if(!cost||cost>ap){w.classList.remove('pv');n.textContent=ap;return}
  const left=ap-cost;im.src=`ui/mana_${FV(S.turn)==='blue'?'azul':'roja'}_${Math.min(3,left)}.webp`;w.classList.add('pv');n.textContent=left}
// opciones al atacar: golpe normal (1 punto), habilidad 1 (1 punto, 1 vez por carta y turno), habilidad 2 (2 puntos, 1 vez por turno)
const ABH={manticora:[['mcAguijon','🦂 Aguijón','Daño base. Veneno +2 y lo empuja 1 casilla']],
  medusa:[['meMirada','🐍 Mirada de Medusa','Al enemigo y a los pegados a sus lados. Dado 1–3: +1 · 4–6: +2. Veneno +1 a todos'],['mePetrif','🗿 Petrificar','Dado 2/4/6: +2 y lo petrifica · 1/3/5: +1 y explota sus venenos']],
  quimera:[['qtZarpa','🐉 Zarpazo de la Quimera','Daño base. Dado 1–2: veneno +1 · 3–4: empuja 1 · 5–6: golpea también a los pegados']],
  pantera:[['pvGarra','🐆 Garra venenosa','Dado 1–3: +1 · 4–6: +2. Veneno +1 y sangrado +1']],
  basilisco:[['bsMordisco','🦎 Mordisco','Dado 1–3: +1 · 4–6: +2. Veneno +1 y sangrado +1'],['bsAliento','☠ Aliento del Basilisco','+2 de daño. Sangrado +1 y veneno +2']],
  oso:[['opZarpa','🐻 Zarpazo pútrido','Dado 1–3: +2 · 4–6: +3. Veneno +1 y sangrado +1'],['opRugido','☠ Rugido pútrido','+2 de daño. Sangrado +2 y veneno +2']],
  aracne:[['arPicadura','🕷 Picadura','Dado 1–3: +1 · 4–6: +2. Veneno +1']],
  wyvern:[['wpPlaga','☠ Plaga','Daño base. Dado 1–3: veneno +1 · 4–6: veneno +3']],
  salamandra:[['szLengua','🦎 Lengua tóxica','Daño base y veneno +1']],
  gmaestre:[['gmFuria','⚔ Furia del Maestre','Dado: 1–3 = +1 · 4–6 = +2. Además marca al enemigo. Se acumula (máx. +5) para todos sus golpes y réplicas']],
  elemental:[['elem','❄ Golpe elemental','Dado 1–3: suma el número del dado · 4–6: +2 y congela al enemigo']],
  inquisidor:[['inq','🎯 Marca del Inquisidor','Dado 1–3: +1 · 4–6: +2. Lo marca'],['inqDisp','✝ Disparo sagrado','+2. Si está marcado, le quita la marca y hace 3 a los enemigos pegados a él']],
  mguerrero:[['mgMarca','👊 Golpe marcado','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +4. Lo marca']],
  ballestero:[['bpMarca','🏹 Virote marcado','Dado 1–3: golpe normal · 4–6: +1. Lo marca'],['bpRemate','🏹 Remate','+1. Si está marcado y se queda con 3 de vida o menos, lo destruye']],
  alquimista:[['aqMarca','⚗ Frasco marcador','+1. Marca al enemigo y a los enemigos pegados a él'],['aqMezcla','⚗ Mezcla volátil','Dado 1–3: +1 por cada enemigo marcado pegado a él · 4–6: +1 y golpea también a los pegados']],
  caballeroA:[['cbCarga','🐎 Carga del Alba','+1 por cada carta enemiga pegada al enemigo golpeado']],
  redimido:[['vrGolpe','✚ Golpe redimido','Dado 1–3: +2 y marca · 4–6: +1 y, si ya estaba marcado, le quita la marca y te curas +3']],
  caballeroD:[['mandatoD','⚜ Mandato Dracónico','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3; +1 más si está quemado']],
  viajero:[null,['abismo','🌀 Vuelta al Abismo','Dado: +1 / +2 / +3, con réplica. Si sobrevive, se hunde en el abismo y aterriza en tu próximo turno (1 vez cada 4 turnos tuyos)']],
  sectario:[['sxFuego','🔥 Disparo Ígneo','Daño base y deja un área de fuego en su casilla (quemadura +2, 3 turnos)']],
  ceniza:[['cenizaG','🔥 Cenizas','+1 y quemadura +1']],
  sombria:[['picado','🪽 Ataque en Picado','+2 y quemadura 2. Después queda en el aire hasta tu próximo turno (1 vez cada 2 turnos tuyos)']],
  wyrm:[['furia','🐲 Mordisco','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3']],devora:[['devora','🔥 Devorar Llamas','+1 por cada quemadura del objetivo (máx. +4): se las quita y se cura lo mismo']],
  jinetel:[null,['ensarte','🗡 Ensarte','+3 y quemadura 1 al objetivo y al enemigo que tenga justo detrás']],
  jinetea:[['flecha','🏹 Flecha Ígnea','+1. Dado 4–6: además quemadura 1']],
  draco:[['escupe','🔥 Escupitajo','Dado: 1–3 = +1 · 4–6 = quemadura 1']],
  escuderoD:[['furia','🛡 Golpe de Escudo','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3']],brasa:[['picotazo','🔥 Picotazo','+1. Dado 4–6: además quemadura 1']],
  dracula:[['mordisco','🩸 Mordisco','Sangrado +2']],sucubo:[null,['atraer','💋 Atracción','Golpe normal. Dado 2, 4 o 6: lo atrae y lo coloca detrás de ella']],
  anciano:[['sangria','🩸 Sangría','+1 de daño. Dado 1–3: sangrado +1 · 4–6: sangrado +3']],brujo:[['mente','🧠 Golpe mental','Dado 1–3: +1 · 4–6: +2. Si está marcado, suma además el número del dado']],
  hibrido:[['garra','🐺 Garra','Dado 1–2: sangrado +1 · 3–4: +1 y sangrado +1 · 5–6: +2 y sangrado +1']],alfa:[['colmillo','🐺 Colmillo del alfa','Dado 1–2: sangrado +1 · 3–4: +1 y sangrado +1 · 5–6: +2 y sangrado +2']],licantropo:[['mordida','🐺 Mordida','Dado 1–3: sangrado +1 · 4–6: +1 y sangrado +1'],['barrido','🌀 Barrido','Golpe normal. Dado 1–3: sangrado +1 · 4–6: sangrado +2 al objetivo y a los enemigos pegados a sus lados']],
  necrofago:[['furia','⚔ Hambre','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3']],   /* v820 (lo pidió David): Devorar es pasiva (partida.js) */
  acechador:[['zarpazo','🐾 Zarpazo','Dado 1–3: +1 y lo empuja 1 casilla · 4–6: +2 y lo empuja 2 casillas'],['acecho','🌘 Acecho','Por la espalda. Dado 5–6: lo mata de un golpe · si no, +2 y sangrado +1']],
  noble:[['dominio','🦇 Dominio','Dado 1–3: +1 y sangrado +1 · 4–6: +2 y no podrá moverse ni atacar su próximo turno']],recluta:[['embestida','⚔ Embestida','Dado: 1–2 = +1 · 3–4 = +1 · 5–6 = +2 al ataque']],escudero:[null,['escudo','🛡 Escudo','Resta al daño que te devuelvan: 1–2 = −1 · 3–4 = −2 · 5–6 = −3']],
  lancero:[null,['desafio','🗡 Perforar','Golpea también al enemigo de detrás con 1 de daño']],sombra:[['empuje','💨 Empuje','2 de daño sin réplica y lo empuja hasta 2 casillas hacia atrás']],
  picaro:[['ejecucion','☠ Crítico','Dado: con un 6 mata de un golpe (no al orbe)']],subdito:[['furia','⚔ Arrebato','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3. Con un 1 falla el golpe']],
  larva:[['veneno','☣ Mordisco infecto','El objetivo pierde 1 de vida al empezar sus turnos durante 2 turnos']],dragon:[['furiadragon','🐉 Furia del dragón','Dado: 1–2 = +0 · 3–4 = +2 · 5–6 = +4'],['fuegodragon','🔥 Fuego del dragón','7 de daño a 1 o 2 casillas, sin réplica']],espectro:[['empuje','💨 Empuje','3 de daño sin réplica y lo empuja hasta 2 casillas hacia atrás']],fe:[['furia','⚔ Furia','Suma el dado al ataque: 1–2 = +1 · 3–4 = +2 · 5–6 = +3'],['escudo','🛡 Escudo','Resta el dado al daño que te devuelvan']],
  asesino:[['ejecucion','☠ Crítico','Dado: con 5 o 6 mata de un golpe (no al orbe ni a las runas)'],['sigilo','👁 Sigilo','Golpe sin réplica y vuelve a ocultarse']],
  arco:[null,['lluvia','☄ Lluvia de flechas','Su daño base en 6 casillas: el rival, sus dos lados y las 3 de detrás. Sin réplica']],
  capitan:[['furia','⚔ Furia','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +4 al ataque']],
  soldado:[['embestida','⚔ Embestida','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3 al ataque'],['escudo','🛡 Escudo','Resta al daño que te devuelvan: 1–2 = −2 · 3–4 = −4 · 5–6 = −6']],
  guerrero:[['embestida','⚔ Embestida','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3 al ataque'],['desafio','🗡 Desafío','Dado 1–3 = +1 · 4–6 = +2 y golpea también al enemigo de detrás']],
  comandante:[['mandato','⚜ Mandato','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3 al ataque']],
  mago:[['fuego','🔥 Bola de fuego','Suma al ataque lo que salga en el dado (1 a 6)']]};
function atkOptions(P){if(P.opts)return P.opts;const q=S.board.find(z=>z.id===P.id);if(!q)return[['normal']];if(P.teleOnly)return[['tele','✦ Teletransporte','Intercambias tu posición con este enemigo (está fuera de tu alcance de ataque)','2 puntos · habilidad 2']];const kind=T[q.t].ab,ap=apOf(S),ac=actedOf(S,q.id),far=Math.abs(q.r-P.r)+Math.abs(q.x-P.c)>1;
  if(q.t==='BE'&&far)return[['fuegodragon','🔥 Fuego del dragón','7 de daño a distancia, sin réplica','2 puntos · habilidad 2']];
  {const dq=occ(S.board)[P.r+','+P.c];if(dq&&DSX(q)&&dq.t==='Bo')return[['normal','⚔ Asalto al Boss','15 de daño','2 puntos · 1 vez por turno']]}
  const base=q.t==='R'?(far?`🏹 Flecha · ${ATK(q.t,true)} de daño (su daño base)`:'🗡 Daga · 4 de daño, con réplica'):`⚔ Golpe normal · ${q.t==='Qt'||q.t==='Kh'?ATKP(q.t,q):ATK(q.t,far)} de daño`;
  const out=[['normal',base,'Sin dado','Gratis · 0 puntos']];
  let h=ABH[kind];if(q.t==='D'&&q.sk==='drg')h=[['punal','🗡 Puñal Ardiente','+1. Dado 4–6: además quemadura 1']];if(kind==='paladin')h=[['vigor','✚ Vigor','Golpe con tu daño base y te curas: dado 1–3 = +3 · 4–6 = +6']];
  if(h){const cf=CF(q);if(h[0]&&!ac.h1)out.push([...h[0],cf?'gratis · habilidad 1':'1 punto · habilidad 1']);if(h[1]&&(ap>=2&&!S.h2||cf&&!ac.h2))out.push([...h[1],cf?'gratis · habilidad 2':'2 puntos · habilidad 2'])}
  if((ap>=2&&!S.h2||CF(q)&&!ac.h2)&&!ac.mv&&teleTargets(q,S.board).some(t=>t.r===P.r&&t.x===P.c))out.push(['tele','✦ Teletransporte','Intercambias tu posición con este enemigo','2 puntos · habilidad 2'])
  {const dd=occ(S.board)[P.r+','+P.c];for(let i=out.length-1;i>=0;i--){const k=out[i][0];if(k==='devorar'&&!(dd&&dd.rv&&HP(dd)<=4)||k==='acecho'&&!(dd&&BEHIND(q,dd))||k==='picado'&&q.cdP!=null&&(S.tn||0)-q.cdP<4||k==='abismo'&&q.cdA!=null&&(S.tn||0)-q.cdA<8||k==='duelo'&&(!dd||T[dd.t].fixed||q.cdD!=null&&(S.tn||0)-q.cdD<20))out.splice(i,1)}}
  return out}
const ABOPT={
  guerrero:()=>[['embestida','⚔ Embestida','Dado: 1–2 = +1 · 3–4 = +2 · 5–6 = +3 al ataque'],['desafio','🗡 Desafío','Dado 1–3 = +1 · 4–6 = +2 y golpea también al enemigo que esté justo detrás']],
  paladin:P=>{const c=(S.board.find(q=>q.id===P.id)||{}).c;return[['vigor','✚ Vigor','Golpe con tu daño base y te curas: dado 1–3 = +3 · 4–6 = +6 de vida']]}};
// efecto al abrir un cofre: texto que sale de la carta afectada (curación, mordisco o maná)
// aviso cuando un orbe queda al descubierto (el tuyo o el del rival)
let ORBK={};
function orbAlert(){if(!S||!S.board||S.phase!=='play'||animating)return;
  for(const col of['red','blue']){const f=S.board.find(q=>q.t==='F'&&q.c===col);if(!f)continue;const was=ORBK[col];ORBK[col]=!!f.rv;
    if(was===false&&f.rv){const me=col===viewer();
      document.querySelectorAll('.cban').forEach(e=>e.remove());const el=document.createElement('div');el.className='cban cb-orb'+(me?' mine':' foe');
      el.innerHTML=me?`<small>⚠ Alerta</small><b>¡Tu orbe ha sido descubierto!</b><span>El rival ya sabe dónde está. Protégelo: si llega a 0, pierdes.</span>`
        :`<small>✦ Orbe enemigo</small><b>¡Has descubierto el orbe rival!</b><span>Ya sabes dónde está. Si lo bajas a 0, ganas la partida.</span>`;
      document.body.appendChild(el);setTimeout(()=>el.remove(),5200);
      try{if(R3&&!camFix)followCard(f.r,f.x)}catch(e){}}}}
// aviso grande del resultado del cofre (arriba, centrado, sin tapar el tablero)
function chestBanner(c){if(c.res==='bite')return;const me=c.c===viewer(),who=me?'Tu':'El rival:';
  const t=c.res==='mana'?['✦ Cofre de maná','+1 punto de maná',me?'Tu próximo turno empieza con 4 puntos':'Su próximo turno empezará con 4 puntos']
    :['✚ Cofre de curación',c.v?`+${c.v} de vida`:'Sin efecto',c.v?`${N(c.t,c.c)}${me?'':' (rival)'} recupera ${c.v} de vida`:'No había ninguna carta herida'];
  document.querySelectorAll('.cban').forEach(e=>e.remove());const el=document.createElement('div');el.className='cban cb-'+c.res;
  el.innerHTML=`<small>${t[0]}</small><b>${t[1]}</b><span>${t[2]}</span>`;document.body.appendChild(el);setTimeout(()=>el.remove(),3400)}
function chestFx(c){const id=c.who;chestBanner(c);setTimeout(()=>{if(!R3)return;
  let pos=null;const q=S&&S.board.find(z=>z.id===id);const cell=q?[q.r,q.x]:c.at||null;
  if(cell){const w=W(cell[0],cell[1]);pos=new THREE.Vector3(w.x,.4,w.z)}else{const k=CHEST[c.k],w=W((k[0][0]+k[3][0])/2,(k[0][1]+k[3][1])/2);pos=new THREE.Vector3(w.x,.6,w.z)}
  if(c.res==='mana'){const k=CHEST[c.k],w=W((k[0][0]+k[3][0])/2,(k[0][1]+k[3][1])/2);pos=new THREE.Vector3(w.x,.9,w.z)}
  const p=pos.clone().project(R3.cam),rc=R3.renderer.domElement.getBoundingClientRect();
  const el=document.createElement('div');el.className='cfx '+c.res;el.textContent=c.res==='mana'?'+1 maná':c.res==='heal'?(c.v?'+'+c.v:'—'):'−'+c.v;
  el.style.left=(rc.left+(p.x+1)/2*rc.width)+'px';el.style.top=(rc.top+(1-p.y)/2*rc.height)+'px';document.body.appendChild(el);
  if(c.res==='heal'){for(let i=0;i<14;i++){const s=document.createElement('i');s.className='cfx-sp';s.style.left=el.style.left;s.style.top=el.style.top;s.style.setProperty('--dx',(Math.random()*90-45)+'px');s.style.setProperty('--dl',(Math.random()*.4)+'s');document.body.appendChild(s);setTimeout(()=>s.remove(),1800)}sfx.heal()}
  else if(c.res==='bite'){sfx.clash();sfx.hitRed()}else sfx.diceBlue();
  setTimeout(()=>el.remove(),2000)},150)}
// ---------- moneda inicial: decide quién empieza ----------
let coinBusy=false;const coinSeen=new Set();
const COIN_SVG={blue:`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="15" fill="#fff6d0"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,l=i%2?27:33;return`<line x1="${50+Math.cos(a)*21}" y1="${50+Math.sin(a)*21}" x2="${50+Math.cos(a)*l}" y2="${50+Math.sin(a)*l}" stroke="#fff6d0" stroke-width="${i%2?2:3.2}" stroke-linecap="round"/>`}).join('')}</svg>`,
  red:`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="31" fill="none" stroke="#ffb0a0" stroke-width="2.5"/><path d="${Array.from({length:5},(_,i)=>{const a=-Math.PI/2+Math.PI+i*4*Math.PI/5;return(i?'L':'M')+(50+Math.cos(a)*29).toFixed(1)+' '+(50+Math.sin(a)*29).toFixed(1)}).join(' ')}Z" fill="none" stroke="#ffd0c0" stroke-width="2.6" stroke-linejoin="round"/></svg>`};
function coinCheck(){if(!S||S.phase!=='play'||!S.coin||!S.cid)return;if(RIVAL&&(!RIVAL.intro||RVBUSY))return;const k=(code||mode)+S.cid;if(coinSeen.has(k))return;coinSeen.add(k);if((S.n||0)>0)return;showCoin(S.coin)}
function showCoin(res){coinBusy=true;const el=document.createElement('div');el.className='coinov';
  const turns=6+(Math.random()*2|0),deg=turns*360+(res==='red'?180:0);
  let V0=null;try{if(mode!=='local')V0=viewer()}catch(e){}   // contra la IA u online: la moneda dice TÚ o RIVAL
  const fc=c=>V0?` style="background-image:url(ui/moneda_${c===V0?'tu':'rival'}.webp)"`:'';
  el.innerHTML=`<div class="coinlbl0">¿Quién empieza?</div><div class="coinw"><div class="coin"><div class="cf blue"${fc('blue')}>${COIN_SVG.blue}</div><div class="cf red"${fc('red')}>${COIN_SVG.red}</div></div></div><div class="coinlbl ${V0?(res===V0?'tu':'rival'):res}">${V0?(res===V0?'Empiezas tú':'Empieza el rival'):`Empieza ${res==='red'?'la Oscuridad':'la Luz'}`}</div>`;
  document.body.appendChild(el);
  // volteo: la moneda se aplasta y se estira; cada media vuelta cambia de cara y termina en la que ha salido
  const coin=el.querySelector('.coin'),fb=el.querySelector('.cf.blue'),fr=el.querySelector('.cf.red'),T0=performance.now(),DUR=1450,total=deg*Math.PI/180;
  const step=now=>{const k=Math.min(1,(now-T0)/DUR),e=1-Math.pow(1-k,3),a=total*e,c=Math.cos(a);
    coin.style.transform=`scaleY(${Math.max(.04,Math.abs(c)).toFixed(3)})`;const front=c>=0;fb.style.display=front?'grid':'none';fr.style.display=front?'none':'grid';
    if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step);sfx.whoosh();setTimeout(()=>sfx.diceBounce(),1250);setTimeout(()=>sfx.diceBounce(),1420);
  setTimeout(()=>el.classList.add('done'),1500);setTimeout(()=>el.classList.add('out'),2900);
  setTimeout(()=>{el.remove();coinBusy=false;render()},3400)}
let pend=null;
function doAttack(ab){
  // Lluvia de flechas: primer clic = ver en naranja dónde caen; segundo clic = lanzarla
  if(ab==='lluvia'&&pend&&!pend.conf){const q=S.board.find(z=>z.id===pend.id);pend={...pend,conf:1,opts:[['lluvia','✔ Lanzar la Lluvia de flechas',`Las casillas en naranja reciben ${q?ATK(q.t,true):3} de daño cada una (su daño base)`,'2 puntos · habilidad 2']]};if(q)VPREV=volleyCells(q,pend.r,pend.c).map(z=>[z.r,z.x]);render();return}
  const P=pend;pend=null;VPREV=null;if(!P)return;
  if(ab==='call'){sfx.whoosh();const patch=applyCall(S,P.id,P.r,P.c);sel=null;insp=null;save(patch);return}
  if(ab==='heal'){const patch=applyHeal(S,P.id,P.r,P.c,DIE());sel=null;insp=null;save(patch);return}
  if(ab==='tele'){sfx.whoosh();const patch=applyTele(S,P.id,P.r,P.c);sel=null;insp=null;save(patch);return}
  if(ab==='lluvia'){const patch=applyVolley(S,P.id,P.r,P.c,DIE());sel=null;insp=null;save(patch);return}
  if(ab==='mvHere'){const patch=applyMove(S,P.id,P.r,P.c);sel=null;insp=null;save(patch);return}
  if(ab==='hex'){sfx.heal();const patch=applyHex(S,P.id,P.r,P.c);sel=null;insp=null;save(patch);return}
  if(SPC[ab]){try{ab==='sucu'?sfx.heal():sfx.whoosh()}catch(_){}const patch=applySp(S,P.id,P.r,P.c,ab,DIE());sel=null;insp=null;save(patch);return}
  if(SELFAB[(S.board.find(z=>z.id===P.id)||{}).t]&&SELFAB[S.board.find(z=>z.id===P.id).t].some(z=>z[0]===ab)){try{sfx.heal()}catch(_){}const patch=applySelf(S,P.id,ab);sel=null;insp=null;save(patch);return}
  if(ab==='rev'){const patch=applyRev(S,P.id,P.r,P.c,DIE());sel=null;insp=null;save(patch);return}
  if(ab==='normal')ab=null;const d=ab&&ab!=='sigilo'&&ab!=='devorar'?DIE():0;if(ab==='lluvia')return;
  const patch=applyMove(S,P.id,P.r,P.c,ab,d);sel=null;insp=null;save(patch);
}
function cellClick(r,c){
  if(!mode||!S||animating||pend||coinBusy)return;const V=curV,setup=curSetup,k=r+','+c;
  if(mode==='local'&&shownFor!==V&&S.phase!=='over')return;
  if(setup){
    if(draft[k]){pick=draft[k];delete draft[k];sfx.select();render();return}
    if(pick&&inZone(V,r,c)){const pl={};Object.values(draft).forEach(t=>pl[t]=(pl[t]||0)+1);if(capLeft(pick,pl)>0){draft[k]=pick;pl[pick]++;(sfx.move(),sfx.whoosh());if(capLeft(pick,pl)<=0)pick=null;render()}}
    return;
  }
  if(S.phase==='setup')return;
  if(S.land&&S.land===V&&S.turn===V&&S.phase==='play'){if(landCells(S,V).some(([a,b2])=>a===r&&b2===c)){sfx.whoosh();sel=null;insp=null;save(applyLand(S,r,c))}else toast('Elige una casilla iluminada para que aterrice tu dragón');return}
  const p=occ(S.board)[k],myTurn=S.phase==='play'&&S.turn===V;
  const EX=S.extra&&S.turn===V?S.extra:null,ex=EX&&EX.id||COID(V);
  if(ex&&sel!==ex)sel=ex;
  if(RIVAL&&myTurn&&sel&&p&&p.t==='F'&&p.c!==V&&dragonsAlive(S.board,p.c)){toast('No se puede atacar el orbe hasta destruir los 3 dragones');return}
  if(myTurn&&sel){const sp=S.board.find(q=>q.id===sel);
    const AP=apOf(S),AC=sp?actedOf(S,sp.id):{},canMove=(AP>=1&&!AC.mv)||(sp&&S.freeMv===sp.id),canAct=AP>=1;
    {const ct=sp&&AP>=1?chestTargets(sp,S.board).find(t=>t.r===r&&t.x===c):null;if(ct){sfx.flip();const patch=applyChest(S,sel,ct.chest);sel=null;insp=null;save(patch);return}}
    if(sp&&(AP>=2&&!S.h2||CF(sp)&&!AC.h2)&&callTargets(sp,S.board).some(t=>t.r===r&&t.x===c)){sfx.atkSel();pend={id:sel,r,c,kind:'conf',title:'¿Quieres llamar a este aliado?',opts:[['call','✔ Sí, llamar a '+N(p.t,p.c),'Lo traes a una casilla junto a tu '+N(sp.t,sp.c),'2 puntos · habilidad 2']]};render();return}
    if(sp&&(AP>=2&&!S.h2||CF(sp)&&!AC.h2)&&!AC.mv&&teleTargets(sp,S.board).some(t=>t.r===r&&t.x===c)&&p&&p.c!==sp.c&&!(canAct&&!AC.atk&&attacks(sp,S.board).some(t=>t.r===r&&t.x===c))){sfx.atkSel();pend={id:sel,r,c,kind:'mago',teleOnly:1};render();return}
    if(sp&&(AP>=2&&!S.h2||CF(sp)&&!AC.h2)&&!AC.mv&&!(p&&p.c!==sp.c&&canAct&&!AC.atk&&attacks(sp,S.board).some(t=>t.r===r&&t.x===c))&&teleTargets(sp,S.board).some(t=>t.r===r&&t.x===c)){sfx.atkSel();pend={id:sel,r,c,kind:'conf',title:'¿Quieres teletransportarte?',opts:[['tele','✔ Sí, intercambiar el sitio'+(p?' con '+(p.c===sp.c||p.rv?N(p.t,p.c):'esta carta'):''),'Tu '+N(sp.t,sp.c)+' y la otra carta se cambian de casilla','2 puntos · habilidad 2']]};render();return}
    if(sp&&canAct&&(p||spTargets(sp,S.board).some(t=>t.r===r&&t.x===c&&SPEMPTY.includes(t.sp)&&spOk(S,sp,t.sp)))){const at=t=>t.r===r&&t.x===c,spt=spTargets(sp,S.board).filter(at).filter(t=>spOk(S,sp,t.sp));
      if(spt.length){const P={id:sel,r,c,kind:T[sp.t].ab},o=[];if(!AC.atk&&attacks(sp,S.board).some(at))o.push(...atkOptions(P));for(const t of spt)o.push(spOpt(t.sp,sp,p));if(!p&&canMove&&moves(sp,S.board).some(at))o.unshift(['mvHere','🚶 Moverse aquí','Mueve tu carta a esta casilla','1 punto']);
        sfx.atkSel();pend={...P,opts:o,title:o.length>1?'¿Qué quieres hacer?':'¿Seguro que quieres usar esta habilidad?'};render();return}}
    if(sp&&(sp.t==='Br'||sp.t==='Dz')){const at=(t=>t.r===r&&t.x===c),atkOk=canAct&&!AC.atk&&attacks(sp,S.board).some(at),hexOk=canAct&&!AC.h1&&hexTargets(sp,S.board).some(at),revOk=(AP>=2&&!S.h2||CF(sp)&&!AC.h2)&&revTargets(sp,S.board).some(at);
      if(hexOk||revOk){const P={id:sel,r,c,kind:'bruja'},o=[];if(atkOk)o.push(...atkOptions(P));
        if(hexOk)o.push(p.c===sp.c?['hex','✚ Bendición','Se cura 1 al empezar cada turno tuyo, hasta tener la vida llena','1 punto · habilidad 1']:['hex','☠ Maldición','Pierde 1 de vida al empezar cada turno suyo, hasta morir','1 punto · habilidad 1']);
        if(revOk)o.push(['rev','👁 Revelación','Dado: con 2, 4 o 6 descubre esta carta. Salga lo que salga, cura +3 a tu aliado más debilitado','2 puntos · habilidad 2']);
        P.opts=o;if(p.c===sp.c)P.title='¿Quieres bendecir a este aliado?';sfx.atkSel();pend=P;render();return}}
    if(sp&&canAct&&!AC.h1&&healTargets(sp,S.board).some(t=>t.r===r&&t.x===c)){sfx.atkSel();pend={id:sel,r,c,kind:'conf',title:'¿Quieres sanar a este aliado?',opts:[['heal','✔ Sí, sanar a '+N(p.t,p.c),'Recupera vida según el dado','1 punto · habilidad 1']]};render();return}
    const mv=sp&&((canAct&&!AC.atk?attacks(sp,S.board):[]).find(t=>t.r===r&&t.x===c)||(canMove?moves(sp,S.board):[]).find(t=>t.r===r&&t.x===c));
    if(mv){
      if(mv.atk){sfx.atkSel();pend={id:sel,r,c,kind:T[sp.t].ab};const op=atkOptions(pend);
        // arquero: al elegir rival se ve en naranja dónde caería la lluvia de flechas

        if(op.length>1||op[0][0]!=='normal'){if(op.length===1)pend.title='¿Seguro que quieres usar esta habilidad?';render();return}return doAttack(op[0][0])}
      const patch=applyMove(S,sel,r,c);if(!(patch.turn===S.turn&&apOf(patch)>0||patch.freeMv))sel=null;insp=null;save(patch);return}}
  if(p&&p.c===V){sel=ex||(myTurn&&sel!==p.id?p.id:null);insp=k;sfx.select();render();return}
  if(p){sel=null;insp=k;sfx.select();render();return}
  sel=null;insp=null;render();
}
function bind(V,setup){
  if(setup){
    document.querySelectorAll('.tray button').forEach(b=>b.onclick=()=>{pick=b.dataset.t;sfx.select();render()});
    document.getElementById('clr').onclick=()=>{draft={};render()};
    document.getElementById('rnd').onclick=()=>{
      if(FASTD&&!ADV&&!RAPM&&!MYD(V)){gamePreset(Math.random()*GAME_PRESETS.length|0,V,Math.random()<.5);render();return}   // «Al azar» = uno de los presets del juego (a veces en espejo)
      if(ADV&&FIELD&&FIELD.fila){advAzar(V);render();return}
      draft={};const cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inZone(V,r,c))cells.push(r+','+c);
      shuffle(cells);const bag=shuffle(ADV?ADV.mine.map(z=>z.t):MYD(V)?MYD(V).map(z=>z.t):randDeck());
      bag.forEach((t,i)=>draft[cells[i]]=t);render()};
    document.getElementById('rdy').onclick=readyUp;
    document.getElementById('pre').onclick=()=>{presetUI=1;render()};bindPreset(V);
  }
  const q=document.getElementById('quit');if(q)q.onclick=()=>{if(ADV){if(ADV.end)return;/* sin confirm() (bloqueado en la página publicada): hay que pulsar 2 veces en 4 segundos */if(!(window.QUITARM&&Date.now()-QUITARM<4000)){window.QUITARM=Date.now();q.style.boxShadow='0 0 0 2px #ff3a2a,0 0 16px #ff3a2a';toast('🏳 ¿Rendirte? El combate contará como perdido y la historia seguirá. Pulsa otra vez la bandera para confirmar.');return}window.QUITARM=0;ADV.end=1;stopEndMusic();endShown=null;pend=null;animN=null;insp=null;advEnd(false);return}stopEndMusic();endShown=null;pend=null;animN=null;insp=null;if(unsub)unsub();unsub=null;mode=null;S=null;sel=null;draft={};prevPos={};if(R3)R3.side=null;render()};
  const a=document.getElementById('again');if(a)a.onclick=()=>{draft={};sel=null;shownFor=null;prevPos={};
    OPT={timer:!!(S.clock||S.tclkOn),rule:S.rule||OPT.rule};if(mode!=='online'){const a0=S.ai,md0=S.myd;S=fresh();if(md0)S.myd=md0;if(mode==='ai'&&a0)S.ai=a0.rd||a0.rs?aiResolve({diff:a0.rd?'random':a0.diff,style:a0.rs?'random':a0.style}):(a0.diff==='imposible'?aiResolve({diff:'imposible'}):a0);AISAY={n:-1,t:0};GST={tn:-1,adv:0,n:0};render()}else save({...fresh(),seat_red:true,seat_blue:true})};
}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function readyUp(){
  if(deckErr(draft))return;const V=viewer();
  const pieces=Object.entries(draft).map(([k,t],i)=>{const[r,x]=k.split(',').map(Number);return{id:V[0]+i,c:V,t,r,x}});if(MYD(V))for(const p of pieces){p.sk=mydSk(V,p.t);p.my=1}
  draft={};pick=null;
  const mine={ready:true,pieces};
  const coin=Math.random()<.5?'red':'blue',cid=Math.random().toString(36).slice(2,8);
  if(mode==='ai'&&ADV){const pool=ADV.mine.slice();for(const p of pieces){const i=pool.findIndex(z=>z.t===p.t);if(i>=0){p.sk=pool[i].sk;pool.splice(i,1)}}
    const ai=advSetup(ADV.foe);save({[HUC()]:mine,[AIC()]:{ready:true,pieces:ai},phase:'play',turn:coin,coin,cid,board:[...pieces,...ai]});return}
  if(mode==='ai'){const ai=RIVAL?rivalSetup(pieces):STORY?storySetup():JEFM?jefSetup():AIC()==='red'?aiSetup(pieces).map(p=>({...p,id:'r'+p.id,c:'red',r:LR-p.r})):aiSetup(pieces);save({[HUC()]:mine,[AIC()]:{ready:true,pieces:ai},phase:'play',turn:coin,coin,cid,board:[...pieces,...ai]});return}
  const o=S[other(V)];
  if(o&&o.ready)save({[V]:mine,phase:'play',turn:coin,coin,cid,board:[...o.pieces,...pieces]});
  else save({[V]:mine});
}

/* ---------- IA (no mira tus fichas ocultas) ---------- */
// despliegue con sentido: orbe atrás en el centro con runas, tanques y sanador alrededor; tropas delante
// ejército del Rey de los Pícaros: la mitad son pícaros (asesinos)
// ---------- combate especial contra el rival (solo desde la campaña secreta) ----------
let RIVAL=null,RVA=null,RVBUSY=false;
// canciones del rival: pasan por el canal de Música (volumen y silencio del juego), a la mitad de volumen
function rvAudio(u){const el=new Audio(u);try{const a=ac();if(a){const src=a.createMediaElementSource(el),g=a.createGain();g.gain.value=.425;src.connect(g).connect(mdest(a));return el}}catch(e){}el.volume=muted?0:.255;return el}
// música del combate especial (sustituye a la normal mientras dura)
function rvPlay(name,loop,onend){try{const o=window.__rsong;if(o){o.onended=null;o.pause()}}catch(e){}
  if(!name){RVA=null;window.__rsong=null;return}const a=rvAudio('music/'+name+'.ogg');a.loop=!!loop;a.onended=onend||null;a.play().catch(()=>{});RVA=a;window.__rsong=a}
// el rival habla: barras de cine arriba y abajo, él de cuerpo entero y su texto; no se puede saltar
function kaibaSay(lines,total,onDone){RVBUSY=true;const ov=document.createElement('div');ov.className='kov';
  ov.innerHTML='<div class="kb t"></div><div class="kb b"></div><img class="kfg" src="ui/rival.webp" alt=""><div class="kst"><div class="kfr"></div><div class="ktx"></div></div>';
  document.body.appendChild(ov);const tx=ov.querySelector('.ktx');document.body.classList.add('kcine');
  requestAnimationFrame(()=>ov.classList.add('on'));const tms=[];
  lines.forEach(L=>tms.push(setTimeout(()=>{let n=0;const full=L.x.replace('{alias}',accName()||'duelista');const iv=setInterval(()=>{n++;tx.textContent=full.slice(0,n);if(n%3===0)try{sfx.select()}catch(e){}if(n>=full.length)clearInterval(iv)},26);tms.push(iv)},(L.at||0)*1000)));
  setTimeout(()=>{ov.classList.remove('on');document.body.classList.remove('kcine');setTimeout(()=>{ov.remove();tms.forEach(t=>{clearTimeout(t);clearInterval(t)})},600);RVBUSY=false;if(onDone)onDone()},total)}
function revealDragons(){const ds=S.board.filter(q=>q.t==='BE'&&q.c===AIC()&&!q.rv);let k=0;RVBUSY=true;
  const step=()=>{if(k>=ds.length){RVBUSY=false;setTimeout(()=>{if(R3&&R3.follow)R3.follow=null},1200);render();return}const d=ds[k++];
    S={...S,board:S.board.map(q=>q.id===d.id?{...q,rv:true}:q)};try{followCard(d.r,d.x)}catch(e){}render();try{sfx.reveal()}catch(e){}
    setTimeout(()=>haloFlash(d.r,d.x,'blue'),150);setTimeout(step,1100)};step()}
function rivalTick(){if(!RIVAL)return;if(!mode){RIVAL=null;rvPlay(null);return}if(animating||!S)return;
  if(S.phase==='play'&&!RIVAL.intro){RIVAL.intro=true;rvPlay('rv_pre',false,()=>rvPlay('rv_preloop',true));kaibaSay([{x:'Buena suerte... ¡LA VAS A NECESITAR!',at:.3}],4000,()=>render());return}
  if(S.phase==='play'&&!RIVAL.revealed&&(S.tn||0)>=4&&S.turn===HUC()&&!RVBUSY){RIVAL.revealed=true;rvPlay('rv_reveal',false,()=>rvPlay('rv_battle',true));
    kaibaSay([{x:'Ohh, claro... espera. Olvidé comentarte las reglas...',at:.3},{x:'En este modo, si quieres destruir mi ORBE, tendrás que destruir primero a mis 3 amiguitos...',at:4.3},{x:'Es más... te los mostraré, para ponértelo un poco más fácil... ¡JAJAJA!',at:9.4}],14000,revealDragons);return}
  const n=(S.dead||[]).filter(d=>d.t==='BE').length;
  if(n>(RIVAL.dead||0)&&!RVBUSY){RIVAL.dead=n;const L=['¡Agghhhhh! ¿Cómo te atreves...?','¡¡Maldito seas!!','¡NO PUEDE SER... NO ES POSIBLE!'][Math.min(2,n-1)];
    kaibaSay([{x:L,at:.2}],3000,()=>{if(n>=3)toast('¡Los 3 dragones han caído! Ya puedes atacar su orbe.')});return}
  if(S.phase==='over'&&!RIVAL.over){RIVAL.over=true;rvPlay(null);if(S.winner===HUC())setTimeout(()=>kaibaSay([{x:'Ahhhh... parece que, después de todo, no eres tan estúpido y malo como creía.',at:.3},{x:'Pero solo me ganaste porque te mostré dónde estaban mis 3 dragones.',at:5}],10000),1500)}}
// el rival lleva la Luz (tú la Oscuridad): sus 3 dragones sustituyen al Comandante, al Sacerdote y a un Paladín
function rivalSetup(copy){
  // orbe atrás en el centro rodeado de explosivos; los 3 dragones en la 2.ª fila (detrás de todo, ocultos); tropas delante, todo al ataque
  const put={},take=(r,c,t)=>{const k=r+','+c;if(put[k]||!inZone('blue',r,c))return false;put[k]=t;return true};
  const oc=Math.random()<.5?5:6,o2=oc===5?6:5;take(13,oc,'F');take(13,o2,'B');take(12,oc,'B');take(12,o2,'Gr');take(12,oc+(oc>o2?1:-1),'Gr');
  const drag=[oc-2,oc+2,o2+(o2>oc?2:-2)].filter((c,i,a)=>a.indexOf(c)===i);for(const c of drag)take(12,c,'BE');
  const left=['BE','BE','BE'].slice(Object.values(put).filter(t=>t==='BE').length);
  const front=shuffle([0,1,2,3,4,5,6,7,8,9,10,11]).map(c=>[11,c]),mid=shuffle([0,1,2,3,4,5,6,7,8,9,10,11]).map(c=>[12,c]),back=shuffle([0,1,2,3,4,7,8,9,10,11]).map(c=>[13,c]);
  const miss=[],place=(L,ts)=>{for(const t of ts){let ok=false;while(L.length){const[r,c]=L.shift();if(take(r,c,t)){ok=true;break}}if(!ok)miss.push(t)}};
  place(mid,left);place(front,shuffle(['D','D','D','D','A','A','So','So','Te','Te','Es','Ca']));place(mid,['Ma','Ma','R','R']);
  const need=['Br','G'];place([...mid,...back,...front],need);
  const all=[];for(let r=11;r<=13;r++)for(let c=0;c<12;c++)all.push([r,c]);place(shuffle(all),miss.splice(0));
  return fastFix(Object.entries(put).map(([k,t],i)=>{const[r,x]=k.split(',').map(Number);return{id:'b'+i,c:'blue',t,r,x}}))}
function storySetup(){const put={},used=new Set(),take=(r,c,t)=>{const k=r+','+c;if(used.has(k)||!inZone('red',r,c))return false;used.add(k);put[k]=t;return true};
  const oc=Math.random()<.5?5:6,oc2=oc===5?6:5;take(0,oc,'F');take(0,oc2,'B');take(1,oc,'B');take(1,oc2,'M');
  const cells=[];for(let r=0;r<=2;r++)for(let c=0;c<12;c++)cells.push([r,c]);
  const front=shuffle(cells.filter(([r])=>r===2)),rest=shuffle(cells.filter(([r])=>r<2));
  const miss=[],place=(list,ts)=>{for(const t of ts){let ok=false;while(list.length){const[r,c]=list.shift();if(take(r,c,t)){ok=true;break}}if(!ok)miss.push(t)}};
  place(front,Array(9).fill('A').concat(['Gr','So']));place(rest,['A','A','A','D','D','H','R','Ma','G']);place(shuffle(cells.slice()),miss.splice(0));
  return fastFix(Object.entries(put).map(([k,t],i)=>{const[r,x]=k.split(',').map(Number);return{id:'s'+i,c:'red',t,r,x}}))}
function storyOn(on){STORY=on;if(!on&&ARENA_ON)setArena(false);for(const D of[FACE,THUMB,BIGIMG])for(const k in D)if(k.startsWith('Mred'))delete D[k];inspK=null;
  if(on&&!IMGART.RP_red){const im=new Image();im.onload=()=>{IMGART.RP_red=im;storyOn(STORY)};im.src='art/RP_red.webp'}}


// cerrar juego: intenta cerrar la ventana; si el navegador no lo deja, avisa de Alt+F4
function quitGame(){try{window.close()}catch(_){}try{window.top.close()}catch(_){}setTimeout(()=>{let m=document.getElementById('quitmsg');if(!m){m=document.createElement('div');m.id='quitmsg';m.style.cssText='position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:99999;padding:18px 28px;background:#140f18f2;border:1px solid #d8b45a;border-radius:10px;color:#f3e2b0;font:600 18px Inter,sans-serif;text-align:center;box-shadow:0 0 40px #000';document.body.appendChild(m)}
  m.innerHTML='Para cerrar el juego pulsa <b>Alt + F4</b>';clearTimeout(m._t);m._t=setTimeout(()=>m.remove(),3500)},300)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.quitbtn'))quitGame()});

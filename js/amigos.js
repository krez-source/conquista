// ===================== AMIGOS, CHAT, RETOS Y TRADEOS =====================
// Todo va en la base de datos compartida del juego (la misma de las cuentas y las partidas online).
//   fr/<a>__<b>        relación de amistad {a,b,from,st:'req'|'ok'}   (a < b por orden alfabético)
//   chat/<a>__<b>/m/*  mensajes {f,x,t}
//   chal/<usuario>     reto a duelo recibido {from,code,t}
//   pres/<usuario>     {t} «conectado» (se refresca cada 40 s)
//   trade/<a>__<b>     tradeo abierto entre dos amigos (ver TR_NEW)
// El álbum de cada uno se lee de su cuenta (accounts/<u>.prefs['lgc:album']), que ya se guarda sola.
// Se carga después de album.js y antes de inicio.js. Hay que haber entrado con la cuenta (usuario + PIN).
const FRI=(()=>{
  const esc=s=>String(s==null?'':s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
  const pairId=(a,b)=>a<b?a+'__'+b:b+'__'+a;
  const meK=()=>(typeof ACC!=='undefined'&&ACC)?ACC.u:null;
  const dbOk=()=>typeof db!=='undefined'&&db;
  const R={rel:{},pres:{},trades:{},chat:{},chal:null,seen:{},tseen:{}};
  let started=null,subs=[],csubs={},pt=null,selK=null,panel=null,trd=null,trdPid=null,alias={},pendingChal=null,lastChalT=0;
  try{R.seen=JSON.parse(localStorage.getItem('lgc:chatseen')||'{}')}catch(e){}
  const saveSeen=()=>{try{localStorage.setItem('lgc:chatseen',JSON.stringify(R.seen))}catch(e){}};
  const APL=(()=>{try{return JSON.parse(localStorage.getItem('lgc:tr:applied')||'[]')}catch(e){return[]}})();
  const saveApl=()=>{try{localStorage.setItem('lgc:tr:applied',JSON.stringify(APL.slice(-60)))}catch(e){}};
  const sfxp=f=>{try{sfx[f]&&sfx[f]()}catch(e){}};

  // ---------- avisos (esquina de arriba a la derecha) ----------
  {const st=document.createElement('style');st.textContent=`
.frn{position:fixed;right:14px;top:14px;z-index:9700;display:flex;flex-direction:column;gap:8px;max-width:min(360px,92vw);pointer-events:none}
.frn .n{pointer-events:auto;padding:10px 14px;border-radius:10px;background:#140f18f2;border:1px solid #c9a24a;color:#f3e2b0;font:600 14px Inter,sans-serif;box-shadow:0 8px 24px #000a;animation:frnin .35s ease both}
@keyframes frnin{from{opacity:0;transform:translateX(30px)}}
.frn .n small{display:block;font-weight:400;opacity:.8;margin-top:2px}.frn .n div{display:flex;gap:6px;margin-top:8px}
.frn .n button{padding:4px 12px;font:600 12px Inter,sans-serif;color:#f3e2b0;background:#3a2410;border:1px solid #c9a24a;border-radius:7px;cursor:pointer}.frn .n button:hover{background:#6a4210}
.frd,.trd{position:fixed;inset:0;z-index:9400;background:#000d;display:flex;align-items:center;justify-content:center;padding:12px;font-family:Inter,sans-serif;color:#efe6d2}
.trd{z-index:9450}
.frd .bx,.trd .bx{width:min(1000px,100%);height:min(680px,100%);background:linear-gradient(#1a1410,#0e0a08);border:1px solid #c9a24a;border-radius:14px;box-shadow:0 20px 60px #000;display:flex;flex-direction:column;overflow:hidden}
.frd .hd,.trd .hd{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #c9a24a44}.frd .hd h2,.trd .hd h2{margin:0;flex:1;font:700 20px Cinzel,serif;letter-spacing:.08em;color:#e8c868}
.frd button,.trd button{font:600 13px Inter,sans-serif;color:#f3e2b0;background:#2a1c10;border:1px solid #c9a24a88;border-radius:8px;padding:6px 12px;cursor:pointer}.frd button:hover,.trd button:hover{background:#4a2c12}.frd button:disabled,.trd button:disabled{opacity:.4;cursor:default}
.frd .bd{flex:1;min-height:0;display:flex}
.frd .lf{width:290px;flex:none;border-right:1px solid #c9a24a33;display:flex;flex-direction:column;min-height:0}
.frd .add{display:flex;gap:6px;padding:10px}.frd .add input{flex:1;min-width:0;padding:6px 8px;border-radius:7px;border:1px solid #c9a24a66;background:#0008;color:#fff;font:13px Inter,sans-serif}
.frd .ls{flex:1;overflow:auto;padding:0 8px 8px}.frd .sec{font:700 11px Cinzel,serif;letter-spacing:.12em;color:#c9a24a;margin:10px 4px 4px}
.frd .fi{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;cursor:pointer;border:1px solid transparent}.frd .fi:hover{background:#ffffff0a}.frd .fi.on{background:#c9a24a22;border-color:#c9a24a66}
.frd .dot{width:9px;height:9px;border-radius:50%;background:#555;flex:none}.frd .dot.on{background:#4ade80;box-shadow:0 0 8px #4ade80}
.frd .fi b{flex:1;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.frd .bg{font-size:11px;padding:1px 6px;border-radius:99px;background:#d83a2a;color:#fff}.frd .bg.t{background:#c9a24a;color:#1a1004}
.frd .rq{display:flex;align-items:center;gap:6px;padding:6px 8px;font-size:13px}.frd .rq b{flex:1}
.frd .rt{flex:1;min-width:0;display:flex;flex-direction:column}
.frd .ac{display:flex;gap:8px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid #c9a24a33}
.frd .ms{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.frd .m{max-width:75%;padding:6px 11px;border-radius:12px;background:#ffffff12;font-size:14px;line-height:1.35;word-break:break-word;align-self:flex-start}.frd .m.me{align-self:flex-end;background:#c9a24a33}
.frd .cin{display:flex;gap:8px;padding:10px 14px;border-top:1px solid #c9a24a33}.frd input{text-transform:none;letter-spacing:normal;text-align:left;width:auto}.frd .cin input{flex:1;padding:8px 10px;border-radius:8px;border:1px solid #c9a24a66;background:#0008;color:#fff;font:14px Inter,sans-serif}
.frd{inset:0 0 0 auto;width:min(380px,100vw);padding:0;background:none;pointer-events:none;justify-content:flex-end;animation:frslide .25s ease-out}
@keyframes frslide{from{transform:translateX(100%)}}
.frd .bx{pointer-events:auto;width:100%;height:100%;border-radius:14px 0 0 14px;border-right:0}
.frd .bd{flex-direction:column}.frd .lf{width:100%;border-right:0}.frd.chat .lf{display:none}.frd:not(.chat) .rt{display:none}
.frd .ac button{padding:5px 9px;font-size:12px}
.frd .bx{max-height:100%;min-height:0}.frd .bd,.frd .rt,.frd .lf,.frd .ms{min-height:0}.frd .ms{overflow-y:auto;overflow-x:hidden}.frd .m{overflow-wrap:anywhere;min-width:0}.frd .hd,.frd .ac,.frd .cin{flex:none}.frd .cin input{min-width:0}
.frt{position:fixed;right:0;top:46%;z-index:9390;display:none;padding:12px 8px;font:700 13px Cinzel,serif;letter-spacing:.1em;color:#f3e2b0;background:linear-gradient(#2a1c10,#1a1208);border:1px solid #c9a24a;border-right:0;border-radius:12px 0 0 12px;cursor:pointer;writing-mode:vertical-rl;box-shadow:-4px 4px 16px #000a}
.frt:hover{background:#4a2c12}.frt.sh{display:block}.frt .bg{position:absolute;left:-6px;top:-6px;writing-mode:horizontal-tb;font:700 11px Inter,sans-serif;padding:1px 6px;border-radius:99px;background:#d83a2a;color:#fff}
.frd .em{margin:auto;opacity:.6;text-align:center;padding:20px;font-size:14px;line-height:1.5}
.trd .cols{flex:1;min-height:0;display:flex;gap:12px;padding:12px 16px;overflow:auto}
.trd .col{flex:1;min-width:0;border:1px solid #c9a24a44;border-radius:12px;padding:10px;background:#0006;display:flex;flex-direction:column;gap:8px}.trd .col h3{margin:0;font:700 13px Cinzel,serif;letter-spacing:.1em;color:#e8c868}
.trd .tl{display:flex;flex-wrap:wrap;gap:8px;min-height:90px;align-content:flex-start}
.trd .tc{width:64px;aspect-ratio:2/3;border-radius:6px;overflow:hidden;border:1.5px solid #c9a24a;position:relative;cursor:default;background:#000}.trd .tc img{width:100%;height:100%;object-fit:cover;display:block}.trd .tc.rm{cursor:pointer}.trd .tc.rm:hover::after{content:'✕';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#000a;font-size:22px;color:#fff}
.trd .tc.ask{border-color:#4ade80}
.trd .mon{display:flex;align-items:center;gap:8px;font-size:14px}.trd .mon input{width:110px;padding:5px 8px;border-radius:7px;border:1px solid #c9a24a66;background:#0008;color:#fff;font:14px Inter,sans-serif}
.trd .st{padding:8px 16px;display:flex;gap:14px;align-items:center;font-size:14px;border-top:1px solid #c9a24a33;flex-wrap:wrap}.trd .st b.ok{color:#4ade80}.trd .st b.no{color:#f87171}.trd .st .sp{flex:1}
.trd .msg{padding:0 16px 8px;font-size:13px;color:#fca5a5;min-height:1.3em}
.trd .tip{font-size:12px;opacity:.7}`;document.head.appendChild(st)}
  let noteBox=null;
  function note(title,sub,btns,ms){if(!noteBox){noteBox=document.createElement('div');noteBox.className='frn';document.body.appendChild(noteBox)}
    const n=document.createElement('div');n.className='n';n.innerHTML=`${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}`;
    if(btns&&btns.length){const d=document.createElement('div');for(const b of btns){const x=document.createElement('button');x.textContent=b[0];x.onclick=()=>{n.remove();b[1]()};d.appendChild(x)}n.appendChild(d)}
    noteBox.appendChild(n);sfxp('reveal');setTimeout(()=>n.remove(),ms||(btns&&btns.length?14000:5000))}
  const nameOfU=k=>alias[k]||k;
  async function loadAlias(k){if(alias[k]||!dbOk())return;try{const s=await accRef(k).get();if(s.exists)alias[k]=s.data().alias||k;else alias[k]=k}catch(e){}if(panel)drawPanel();if(trd)drawTrade()}

  // ---------- conexión: se arranca sola al entrar con la cuenta ----------
  function stop(){subs.forEach(u=>{try{u()}catch(e){}});subs=[];Object.values(csubs).forEach(u=>{try{u()}catch(e){}});csubs={};clearInterval(pt);pt=null;started=null;R.rel={};R.pres={};R.trades={};R.chat={};R.chal=null}
  function start(){const me=meK();if(!me||!dbOk())return;if(started===me)return;stop();started=me;
    const relSnap=s=>{s.docs.forEach(d=>{R.rel[d.id]=d.data()});drawIf();syncChat()};
    const fr=(f)=>db.collection('fr').where(f,'==',me).onSnapshot(s=>{
      const ids=new Set(s.docs.map(d=>d.id));for(const id in R.rel){if((R.rel[id].a===me&&f==='a'||R.rel[id].b===me&&f==='b')&&!ids.has(id))delete R.rel[id]}
      s.docs.forEach(d=>{const x=d.data(),old=R.rel[d.id];R.rel[d.id]=x;const o=x.a===me?x.b:x.a;loadAlias(o);
        if(x.st==='req'&&x.from!==me&&!(old&&old.st==='req'))note(''+nameOfU(o)+' quiere ser tu amigo',null,[['Aceptar',()=>accept(o)],['Ver',()=>open()]]);
        if(x.st==='ok'&&old&&old.st==='req'&&x.from===me)note('✅ '+nameOfU(o)+' aceptó tu amistad')});drawIf();syncChat()},()=>{});
    subs.push(fr('a'),fr('b'));
    // retos
    subs.push(db.doc('chal/'+me).onSnapshot(s=>{if(!s.exists)return;const c=s.data();if(!c||!c.code||c.t===lastChalT||Date.now()-c.t>10*60*1000)return;lastChalT=c.t;R.chal=c;loadAlias(c.from);
      note('⚔ '+nameOfU(c.from)+' te reta a un duelo','Partida online · código '+c.code,[['Aceptar',()=>{closeAll();try{db.doc('chal/'+me).delete()}catch(e){}join(c.code)}],['Ahora no',()=>{try{db.doc('chal/'+me).delete()}catch(e){}}]],30000)},()=>{}));
    // tradeos
    const tr=f=>db.collection('trade').where(f,'==',me).onSnapshot(s=>{s.docs.forEach(d=>{const t=JSON.parse(JSON.stringify(d.data())),old=R.trades[d.id];R.trades[d.id]=t;onTrade(d.id,t,old)});drawIf()},()=>{});
    subs.push(tr('a'),tr('b'));
    // conectados
    subs.push(db.collection('pres').onSnapshot(s=>{s.docs.forEach(d=>{R.pres[d.id]=d.data().t||0});drawIf()},()=>{}));
    const beat=()=>{try{db.doc('pres/'+me).set({t:Date.now()})}catch(e){}};beat();pt=setInterval(beat,40000)}
  // chat: una suscripción por amigo (los 40 últimos)
  const friends=()=>{const me=meK(),o=[];for(const id in R.rel){const x=R.rel[id];if(x.st==='ok')o.push(x.a===me?x.b:x.a)}return o.sort((p,q)=>nameOfU(p).localeCompare(nameOfU(q)))};
  const reqIn=()=>{const me=meK(),o=[];for(const id in R.rel){const x=R.rel[id];if(x.st==='req'&&x.from!==me)o.push(x.a===me?x.b:x.a)}return o};
  const reqOut=()=>{const me=meK(),o=[];for(const id in R.rel){const x=R.rel[id];if(x.st==='req'&&x.from===me)o.push(x.a===me?x.b:x.a)}return o};
  function syncChat(){const me=meK();if(!me)return;const want=new Set(friends());
    for(const k of want)if(!csubs[k]){const pid=pairId(me,k);let first=true;
      csubs[k]=db.collection('chat/'+pid+'/m').orderBy('t','desc').limit(40).onSnapshot(s=>{R.chat[k]=s.docs.map(d=>d.data()).sort((p,q)=>p.t-q.t);const last=R.chat[k][R.chat[k].length-1];
        if(last&&last.f!==me&&!first&&!(panel&&selK===k)&&last.t>(R.seen[k]||0))note('💬 '+nameOfU(k),last.x);
        if(panel&&selK===k&&last)R.seen[k]=last.t,saveSeen();first=false;drawIf()},()=>{})}
    for(const k in csubs)if(!want.has(k)){try{csubs[k]()}catch(e){}delete csubs[k]}}
  const unread=k=>{const c=R.chat[k]||[],l=c[c.length-1];return l&&l.f!==meK()&&l.t>(R.seen[k]||0)?1:0};
  const online=k=>Date.now()-(R.pres[k]||0)<100000;
  const tradeOf=k=>{const t=R.trades[pairId(meK(),k)];return t&&t.st==='open'?t:null};
  let wasMenu=false;const tab=document.createElement('button');tab.className='frt';tab.title='Amigos';document.body.appendChild(tab);tab.onclick=toggle;
  setInterval(()=>{const inMenu=!!(document.querySelector('.menu-card .title')||document.querySelector('#hx.on'));tab.classList.toggle('sh',inMenu);/* v791 (lo pidió David): el panel de amigos ya no se abre solo al volver al menú; solo con el botón AMIGOS */wasMenu=inMenu;if(!inMenu&&panel&&!trd)close();
    let n=0;try{if(meK()){n=reqIn().length;friends().forEach(k=>{if(unread(k)||tradeOf(k))n++})}}catch(e){}
    tab.innerHTML='AMIGOS'+(n?`<span class="bg">${n}</span>`:'')},700);
  setInterval(()=>{if(typeof ACC!=='undefined'){if(ACC&&dbOk())start();else if(!ACC&&started)stop()}},1500);

  // ---------- amistad ----------
  async function addFriend(raw){const me=meK(),k=accKey(raw||'');if(!me)return'Entra con tu cuenta primero.';if(k.length<3)return'Escribe el usuario de tu amigo.';if(k===me)return'Ese eres tú 😄';
    const id=pairId(me,k);if(R.rel[id]&&R.rel[id].st==='ok')return'Ya sois amigos.';if(R.rel[id]&&R.rel[id].st==='req')return R.rel[id].from===me?'Ya le enviaste una solicitud.':'Esa persona ya te la envió: acéptala abajo.';
    try{const s=await accRef(k).get();if(!s.exists)return'No existe el usuario «'+k+'».';alias[k]=s.data().alias||k;
      await db.doc('fr/'+id).set({a:me<k?me:k,b:me<k?k:me,from:me,st:'req',t:Date.now()});return'Solicitud enviada a '+nameOfU(k)+'.'}catch(e){return'No se pudo enviar. Inténtalo otra vez.'}}
  async function accept(k){try{await db.doc('fr/'+pairId(meK(),k)).update({st:'ok'})}catch(e){}}
  async function removeF(k){try{await db.doc('fr/'+pairId(meK(),k)).delete()}catch(e){}if(selK===k)selK=null}

  // ---------- panel de amigos ----------
  const drawIf=()=>{if(panel)drawPanel();if(trd)drawTrade()};
  function closeAll(){if(panel){panel.remove();panel=null}if(trd){trd.remove();trd=null}}
  function open(){if(panel)return;const me=meK();
    panel=document.createElement('div');panel.className='frd';document.body.appendChild(panel);
    if(!me||!dbOk()){panel.innerHTML=`<div class="bx"><div class="hd"><h2>Amigos</h2><button id="fx">Cerrar</button></div><div class="em">Para tener amigos tienes que <b>entrar con tu cuenta</b> (usuario + PIN) en el menú principal.<br>${dbOk()?'':'Y abrir el juego desde su enlace de Claude.'}</div></div>`;panel.querySelector('#fx').onclick=close;return}
    start();drawPanel()}
  function toggle(){if(panel)close();else open()}
  function close(){if(panel){panel.remove();panel=null}}
  let addMsg='',chatDraft='';
  function ai0(){return panel&&panel.querySelector('#adu')}
  function drawPanel(){if(!panel)return;const me=meK();if(!me)return close();const fl=friends(),ri=reqIn(),ro=reqOut();
    if(selK&&!fl.includes(selK))selK=null;const keepIn=panel.querySelector('#cmsg'),hadFocus=keepIn&&document.activeElement===keepIn;let cs=0,ce=0;if(keepIn){chatDraft=keepIn.value;try{cs=keepIn.selectionStart;ce=keepIn.selectionEnd}catch(e){}}const keepAdd=panel.querySelector('#adu'),addV=keepAdd?keepAdd.value:'',addFocus=keepAdd&&document.activeElement===keepAdd;let as=0,ae=0;if(keepAdd){try{as=keepAdd.selectionStart;ae=keepAdd.selectionEnd}catch(e){}}
    const msgs=selK?(R.chat[selK]||[]):[],t=selK?tradeOf(selK):null;panel.classList.toggle('chat',!!selK);
    panel.innerHTML=`<div class="bx"><div class="hd"><h2>Amigos</h2><span style="opacity:.7;font-size:13px">@${esc(me)}</span><button id="fx">Cerrar</button></div>
      <div class="bd"><div class="lf"><div class="add"><input id="adu" placeholder="Usuario de tu amigo" maxlength="18" value="${esc(addV)}"><button id="adb">Añadir</button></div>${addMsg?`<div class="tip" style="padding:0 12px 6px">${esc(addMsg)}</div>`:''}
        <div class="ls">${ri.length?`<div class="sec">SOLICITUDES</div>${ri.map(k=>`<div class="rq"><b>${esc(nameOfU(k))}</b><button data-ac="${esc(k)}">Aceptar</button><button data-rj="${esc(k)}">✕</button></div>`).join('')}`:''}
        <div class="sec">AMIGOS (${fl.length})</div>${fl.length?fl.map(k=>`<div class="fi${k===selK?' on':''}" data-f="${esc(k)}"><span class="dot${online(k)?' on':''}"></span><b>${esc(nameOfU(k))}</b>${tradeOf(k)?'<span class="bg t">🔁</span>':''}${unread(k)?'<span class="bg">●</span>':''}</div>`).join(''):'<div class="tip" style="padding:6px 8px">Aún no tienes amigos. Escribe su usuario arriba.</div>'}
        ${ro.length?`<div class="sec">ENVIADAS</div>${ro.map(k=>`<div class="rq"><b style="opacity:.7">${esc(nameOfU(k))}</b><button data-rj="${esc(k)}">Cancelar</button></div>`).join('')}`:''}</div></div>
      <div class="rt">${selK?`<div class="ac"><button id="bbk">←</button><b style="align-self:center;margin-right:6px">${esc(nameOfU(selK))} ${online(selK)?'<span style="color:#4ade80;font-weight:400;font-size:12px">· conectado</span>':'<span style="opacity:.5;font-weight:400;font-size:12px">· desconectado</span>'}</b>
          <button id="bch">⚔ Retar a duelo</button><button id="btr">🔁 ${t?'Seguir el tradeo':'Tradear'}</button><button id="bal">📖 Ver su álbum</button><button id="bdl">Eliminar amigo</button></div>
        <div class="ms" id="msgs">${msgs.length?msgs.map(m=>`<div class="m${m.f===me?' me':''}">${esc(m.x)}</div>`).join(''):'<div class="em">Aún no hay mensajes. ¡Saluda!</div>'}</div>
        <div class="cin"><input id="cmsg" maxlength="300" placeholder="Escribe un mensaje…" value="${esc(chatDraft)}"><button id="csd">Enviar</button></div>`
        :'<div class="em">Elige un amigo de la lista para chatear, retarle a un duelo o hacer un tradeo.<br><span class="tip">En modo normal también puedes retar: se crea una partida online y le llega el aviso.</span></div>'}</div></div></div>`;
    panel.querySelector('#fx').onclick=close;
    if(addFocus&&ai0()){const x=ai0();x.focus();try{x.setSelectionRange(as,ae)}catch(e){}}
    const bk=panel.querySelector('#bbk');if(bk)bk.onclick=()=>{selK=null;chatDraft='';drawPanel()};
    const ab=panel.querySelector('#adb'),ai=panel.querySelector('#adu');const go=async()=>{addMsg='…';const v=ai.value;ai.value='';addMsg=await addFriend(v);drawPanel()};ab.onclick=go;ai.onkeydown=e=>{if(e.key==='Enter')go()};
    panel.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>accept(b.dataset.ac));panel.querySelectorAll('[data-rj]').forEach(b=>b.onclick=()=>removeF(b.dataset.rj));
    panel.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{selK=b.dataset.f;const c=R.chat[selK]||[];if(c.length){R.seen[selK]=c[c.length-1].t;saveSeen()}chatDraft='';drawPanel()});
    if(selK){const ms=panel.querySelector('#msgs');ms.scrollTop=ms.scrollHeight;const ci=panel.querySelector('#cmsg');if(hadFocus){ci.focus();try{ci.setSelectionRange(cs,ce)}catch(e){}}
      const send=async()=>{const x=ci.value.trim();if(!x)return;ci.value='';chatDraft='';try{await db.collection('chat/'+pairId(me,selK)+'/m').add({f:me,x:x.slice(0,300),t:Date.now()})}catch(e){note('No se pudo enviar el mensaje')}};
      panel.querySelector('#csd').onclick=send;ci.onkeydown=e=>{if(e.key==='Enter')send()};
      panel.querySelector('#bch').onclick=()=>challenge(selK);panel.querySelector('#btr').onclick=()=>openTrade(selK);panel.querySelector('#bal').onclick=()=>viewAlbum(selK);
      const bd=panel.querySelector('#bdl');let arm=0;bd.onclick=()=>{if(!arm){arm=1;bd.textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{arm=0;if(bd.isConnected)bd.textContent='Eliminar amigo'},3000);return}removeF(selK);drawPanel()}}}
  // ---------- retar a duelo (partida online normal: se crea y le llega el código) ----------
  function challenge(k){pendingChal=k;close();toast&&toast('Elige las reglas: al crear la partida, '+nameOfU(k)+' recibe el aviso del reto.');gameOpts('mk')}
  {const sk0=startKind;startKind=function(kind){if(kind==='mk'&&pendingChal){const to=pendingChal;pendingChal=null;(async()=>{const c=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
      try{await db.doc('games/'+c).set(fresh());await db.doc('chal/'+to).set({from:meK(),code:c,t:Date.now()});toast('Reto enviado a '+nameOfU(to)+'. Código '+c);join(c)}catch(e){toast('No se pudo crear el reto.')}})();return}
    return sk0(kind)}}
  // ---------- álbum del amigo ----------
  async function albumOf(k){try{const s=await accRef(k).get();if(!s.exists)return null;const p=s.data().prefs||{};let a={};try{a=JSON.parse(p['lgc:album']||'{}')}catch(e){}return{cards:a.cards||{},coins:a.coins||0,pend:[]}}catch(e){return null}}
  async function viewAlbum(k,pick,hint){const d=await albumOf(k);if(!d){note('No se pudo leer el álbum de '+nameOfU(k));return}
    ALBUM.open(null,{data:d,title:'Álbum de '+nameOfU(k),hint:hint||'Álbum de '+nameOfU(k)+' (solo lectura)',pick})}

  // ---------- tradeos ----------
  const TR_NEW=(a,b,rev)=>({a,b,rev,st:'open',ca:[],cb:[],ma:0,mb:0,wa:[],wb:[],oka:false,okb:false,apa:false,apb:false,by:meK(),t:Date.now()});
  const side=t=>t.a===meK()?'a':'b';
  const cnt=(arr,t,sk)=>arr.filter(z=>z.t===t&&z.sk===sk).length;
  async function openTrade(k){const me=meK(),pid=pairId(me,k);let t=R.trades[pid];
    try{const s=await db.doc('trade/'+pid).get();t=s.exists?JSON.parse(JSON.stringify(s.data())):null}catch(e){}
    if(!t||t.st!=='open'){const a=me<k?me:k,b=me<k?k:me;t=TR_NEW(a,b,((t&&t.rev)||0)+1);try{await db.doc('trade/'+pid).set(t)}catch(e){note('No se pudo abrir el tradeo');return}
      try{await db.doc('trade/'+pid).update({})}catch(e){}}
    R.trades[pid]=t;trdPid=pid;if(trd)trd.remove();trd=document.createElement('div');trd.className='trd';document.body.appendChild(trd);trd.onmousedown=e=>{};trdMsg='';drawTrade();
    // si la otra persona no está, se queda esperando en la lista de amigos (🔁)
  }
  let trdMsg='';
  async function upd(patch){if(!trdPid)return;const t0=R.trades[trdPid];if(!t0||t0.st!=='open')return;R.trades[trdPid]={...t0,...patch};drawTrade();try{await db.doc('trade/'+trdPid).update(patch)}catch(e){trdMsg='No se pudo guardar el cambio.';drawTrade()}}
  const edit=patch=>upd({...patch,oka:false,okb:false});
  const tile=(z,cls,fn)=>`<div class="tc ${cls||''}" title="${esc(ALBUM.nameOf(z.t,z.sk))}" data-t="${esc(z.t)}" data-s="${esc(z.sk)}"><img src="${ALBUM.img(z.t,z.sk)}" alt=""></div>`;
  function drawTrade(){if(!trd)return;const t=R.trades[trdPid];if(!t){trd.remove();trd=null;return}
    // tradeo terminado (hecho o cancelado por cualquiera de los dos): la ventana se cierra sola
    if(t.st!=='open'){trd.remove();trd=null;if(t.st==='cancel'){const who=t.a===meK()?t.b:t.a;note('Tradeo con '+nameOfU(who)+' cancelado',t.why||null)}return}const me=meK(),s=side(t),o=s==='a'?'b':'a',other=t.a===me?t.b:t.a;loadAlias(other);
    // si no ha cambiado nada, no se redibuja (así no se pierden los clics a medias)
    const sig=JSON.stringify([t,online(other),nameOfU(other),trdMsg,ALBUM.load().coins,ALBUM.load().cards,ALBUM.load().pend.length]);if(trd._sig===sig)return;trd._sig=sig;
    const mine=t['c'+s],his=t['c'+o],mm=t['m'+s],hm=t['m'+o],hisWants=t['w'+o],myWants=t['w'+s],closed=t.st!=='open';
    const myOk=t['ok'+s],hisOk=t['ok'+o],a=ALBUM.load();
    const valid=()=>{if(mm>ALBUM.coins())return'No tienes tantas monedas.';for(const z of mine)if(cnt(mine,z.t,z.sk)>ALBUM.count(z.t,z.sk))return'Ofreces una carta que no tienes.';if(!mine.length&&!mm&&!his.length&&!hm)return'La oferta está vacía.';return''};
    const kv=valid();
    trd.innerHTML=`<div class="bx"><div class="hd"><h2>🔁 Tradeo con ${esc(nameOfU(other))}</h2><span class="tip">${online(other)?'🟢 conectado':'⚪ desconectado (le llegará cuando entre)'}</span><button id="tx">${closed?'Cerrar':'Salir (queda pendiente)'}</button></div>
      <div class="cols"><div class="col"><h3>TU OFERTA</h3><div class="tl">${mine.map(z=>tile(z,'rm')).join('')||'<span class="tip">Pulsa «Añadir cartas» y elige del álbum</span>'}</div>
          <div class="mon">🪙 <input id="mym" type="number" min="0" step="100" value="${mm||0}" ${closed?'disabled':''}> monedas</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap"><button id="tadd" ${closed?'disabled':''}>＋ Añadir cartas</button></div>
          ${myWants.length?`<div class="tip">Cartas que le pides a ${esc(nameOfU(other))}:</div><div class="tl">${myWants.map(z=>tile(z,'rm ask')).join('')}</div>`:''}</div>
        <div class="col"><h3>OFERTA DE ${esc(nameOfU(other).toUpperCase())}</h3><div class="tl">${his.map(z=>tile(z,'')).join('')||'<span class="tip">Todavía no ofrece cartas</span>'}</div>
          <div class="mon">🪙 <b>${hm||0}</b> monedas</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap"><button id="tfa" ${closed?'disabled':''}>📖 Ver su álbum y pedir cartas</button></div>
          ${hisWants.length?`<div class="tip">${esc(nameOfU(other))} te pide estas cartas:</div><div class="tl">${hisWants.map(z=>tile(z,'ask')).join('')}</div>`:''}</div></div>
      <div class="msg">${esc(trdMsg||(closed?(t.st==='done'?'✅ ¡Tradeo completado! Las cartas nuevas aparecerán en tu álbum.':t.st==='cancel'?'❌ Tradeo cancelado'+(t.why?': '+t.why:''):''):kv))}</div>
      <div class="st"><span>Tú: <b class="${myOk?'ok':'no'}">${myOk?'✓ aceptado':'sin aceptar'}</b></span><span>${esc(nameOfU(other))}: <b class="${hisOk?'ok':'no'}">${hisOk?'✓ aceptado':'sin aceptar'}</b></span><span class="sp"></span>
        ${closed?'':`<button id="tcn">Cancelar tradeo</button><button id="tok" style="background:#6a4210;border-color:#ffd25a" ${kv?'disabled':''}>${myOk?'Quitar mi aceptación':'✓ Aceptar'}</button>`}</div></div>`;
    trd.querySelector('#tx').onclick=()=>{trd.remove();trd=null;if(closed&&t.st!=='open'){try{db.doc('trade/'+trdPid).delete()}catch(e){}delete R.trades[trdPid]}};
    if(closed)return;
    const mi=trd.querySelector('#mym');mi.onchange=()=>{let v=Math.max(0,Math.floor(+mi.value||0));if(v>ALBUM.coins()){v=ALBUM.coins();trdMsg='No tienes tantas monedas.'}else trdMsg='';edit({['m'+s]:v})};
    trd.querySelectorAll('.col:first-child .tc.rm:not(.ask)').forEach((e,i)=>e.onclick=()=>{const arr=mine.slice();arr.splice(i,1);edit({['c'+s]:arr})});
    trd.querySelectorAll('.col:first-child .tc.ask').forEach((e,i)=>e.onclick=()=>{const arr=myWants.slice();arr.splice(i,1);upd({['w'+s]:arr})});
    trd.querySelector('#tadd').onclick=()=>{ALBUM.open(()=>drawTrade(),{data:ALBUM.avail(),title:'Elige cartas de tu álbum',hint:'Pulsa las cartas para añadirlas a tu oferta',mine:true,
      pick:(tt,sk,el)=>{const cur=R.trades[trdPid];if(!cur||cur.st!=='open')return;const arr=cur['c'+s].slice();if(cnt(arr,tt,sk)>=ALBUM.count(tt,sk)){note('Ya ofreces todas tus copias de esa carta');return}arr.push({t:tt,sk});edit({['c'+s]:arr});note('Añadida: '+ALBUM.nameOf(tt,sk),null,null,1800)}})};
    trd.querySelector('#tfa').onclick=()=>viewAlbum(other,(tt,sk)=>{const cur=R.trades[trdPid];if(!cur||cur.st!=='open')return;const arr=cur['w'+s].slice();if(arr.some(z=>z.t===tt&&z.sk===sk)){note('Ya la pediste');return}arr.push({t:tt,sk});upd({['w'+s]:arr});note('Pedida: '+ALBUM.nameOf(tt,sk),'Se la mostramos a '+nameOfU(other),null,2200)},'Pulsa una carta suya para PEDÍRSELA en el tradeo. Cierra el álbum al terminar.');
    trd.querySelector('#tcn').onclick=()=>upd({st:'cancel',why:'lo canceló '+nameOfU(me)});
    trd.querySelector('#tok').onclick=()=>{if(kv)return;upd({['ok'+s]:!myOk})}}
  // cuando cambia un tradeo: avisos y, si los dos aceptaron, cada uno aplica su parte
  function onTrade(pid,t,old){const me=meK();if(!me||!t)return;const s=side(t),o=s==='a'?'b':'a',other=t.a===me?t.b:t.a;loadAlias(other);
    if(t.st==='open'&&t.by!==me&&(!old||old.st!=='open')&&!(trd&&trdPid===pid)&&Date.now()-(t.t||0)<86400000&&t.t>(R.tseen[pid]||0)){R.tseen[pid]=t.t;note('🔁 '+nameOfU(other)+' quiere hacer un tradeo contigo',null,[['Ver',()=>{openTrade(other)}]],20000)}
    if(old&&old.st==='open'&&t.st==='cancel'&&trd&&trdPid===pid)sfxp('select');
    // los dos ya han entregado sus cartas: se da por terminado (lo puede escribir cualquiera, así no depende de quién fue el último)
    if(t.st==='open'&&t.apa&&t.apb){try{db.doc('trade/'+pid).update({st:'done'})}catch(e){}}
    if(t.st==='open'&&t.oka&&t.okb&&!t['ap'+s]){const key=pid+'#'+t.rev;if(APL.includes(key))return;
      // comprobación: de verdad tengo lo que ofrezco
      let bad='';const mine=t['c'+s];for(const z of mine)if(cnt(mine,z.t,z.sk)>ALBUM.count(z.t,z.sk))bad='falta una carta del álbum de '+nameOfU(me);if(t['m'+s]>ALBUM.coins())bad='faltan monedas de '+nameOfU(me);
      if(bad){try{db.doc('trade/'+pid).update({st:'cancel',why:bad})}catch(e){}return}
      APL.push(key);saveApl();ALBUM.take(mine);ALBUM.addCards(t['c'+o]);ALBUM.addCoins(t['m'+o]-t['m'+s]);
      const done=t['ap'+o];try{db.doc('trade/'+pid).update(done?{['ap'+s]:true,st:'done'}:{['ap'+s]:true})}catch(e){}
      note('✅ Tradeo con '+nameOfU(other)+' hecho','Las cartas nuevas te esperan en el álbum')}
  }
  // si al entrar quedó un tradeo a medias (los dos aceptaron mientras estabas fuera), se aplica solo en onTrade

  return{open,close,start,stop,openTrade,viewAlbum,challenge,pending:()=>{let n=reqIn().length;for(const k of friends())n+=unread(k);return n}}
})();

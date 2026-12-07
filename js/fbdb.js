/* fbdb.js — base de datos con Firebase cuando el juego NO está dentro de Claude (GitHub Pages, local).
   Dentro de Claude no hace nada: el juego sigue usando la base de datos de Claude.
   Imita lo que el juego usa de window.claude.use('db') y window.claude.use('user'):
   doc().get/set/update/delete/onSnapshot, collection().where/orderBy/limit/onSnapshot/add.
   Firestore no admite listas dentro de listas: se guardan como {__a:[...]} y se deshacen al leer. */
/* proyecto «conquista» (conquista-ebc1e) en la cuenta de Google de David; estos datos no son secretos */
const FB_CONFIG={apiKey:"AIzaSyAUzzJMmz8ZE7TdrQJ-FdEBBleI0q6ojGc",authDomain:"conquista-ebc1e.firebaseapp.com",projectId:"conquista-ebc1e",
  storageBucket:"conquista-ebc1e.firebasestorage.app",messagingSenderId:"890183881481",appId:"1:890183881481:web:687f98f3d2ece517d439d8"};
(function(){
  if(window.claude||!FB_CONFIG)return;
  const V='10.12.2',SRC=n=>`https://www.gstatic.com/firebasejs/${V}/firebase-${n}-compat.js`;
  const load=s=>new Promise((ok,ko)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=ko;document.head.appendChild(e)});
  const enc=(v,inArr)=>{if(Array.isArray(v)){const a=v.map(x=>enc(x,true));return inArr?{__a:a}:a}
    if(v&&typeof v==='object'){const o={};for(const k in v)if(v[k]!==undefined)o[k]=enc(v[k],false);return o}return v};
  const dec=v=>{if(Array.isArray(v))return v.map(dec);if(v&&typeof v==='object'){if(Array.isArray(v.__a)&&Object.keys(v).length===1)return v.__a.map(dec);const o={};for(const k in v)o[k]=dec(v[k]);return o}return v};
  const snapD=s=>({id:s.id,exists:s.exists,data:()=>s.exists?dec(s.data()):undefined});
  const snapQ=s=>({docs:s.docs.map(snapD),size:s.size,empty:s.empty});
  let FS=null;
  const ready=(async()=>{
    await load(SRC('app'));await load(SRC('auth'));await load(SRC('firestore'));
    /* ?solo en la dirección: jugador distinto en esta pestaña (para probar el online con dos pestañas del mismo PC) */
    const solo=/[?&]solo\b/.test(location.search),app=firebase.initializeApp(FB_CONFIG,solo?'solo'+Date.now():undefined);
    const au=app.auth();if(solo)await au.setPersistence(firebase.auth.Auth.Persistence.NONE);
    await new Promise(r=>{const u=au.onAuthStateChanged(()=>{u();r()})});
    if(!au.currentUser)await au.signInAnonymously();
    FS=app.firestore();return au.currentUser.uid})();
  const docW=p=>({
    get:async()=>{await ready;return snapD(await FS.doc(p).get())},
    set:async(d,o)=>{await ready;return FS.doc(p).set(enc(d||{},false),o||{})},
    update:async d=>{await ready;const e=enc(d||{},false);return Object.keys(e).length?FS.doc(p).update(e):FS.doc(p).set({},{merge:true})},
    delete:async()=>{await ready;return FS.doc(p).delete()},
    onSnapshot:(f,err)=>{let u=null,off=false;ready.then(()=>{if(!off)u=FS.doc(p).onSnapshot(s=>f(snapD(s)),err||(()=>{}))}).catch(e=>err&&err(e));return()=>{off=true;if(u)u()}}});
  const colW=(p,ops)=>{const q=()=>{let r=FS.collection(p);for(const[o,a]of ops)r=r[o](...a);return r};
    return{
      where:(...a)=>colW(p,[...ops,['where',a]]),orderBy:(...a)=>colW(p,[...ops,['orderBy',a]]),limit:(...a)=>colW(p,[...ops,['limit',a]]),
      doc:id=>docW(p+'/'+id),
      add:async d=>{await ready;const r=await FS.collection(p).add(enc(d||{},false));return{id:r.id}},
      get:async()=>{await ready;return snapQ(await q().get())},
      onSnapshot:(f,err)=>{let u=null,off=false;ready.then(()=>{if(!off)u=q().onSnapshot(s=>f(snapQ(s)),err||(()=>{}))}).catch(e=>err&&err(e));return()=>{off=true;if(u)u()}}}};
  const DB={doc:docW,collection:p=>colW(p,[])};
  const USER={id:()=>ready};
  window.FBON=true;
  window.claude={use:async k=>{if(k==='db'){await ready;return DB}if(k==='user'){await ready;return USER}return null}};
})();

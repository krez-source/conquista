// el suelo del escenario siempre por debajo del tablero (evita el parpadeo de z-fighting)
let PIT_SRC=null,TOMB_CUBES=null,STAGE_ROOT=null;
// trozo de la textura de tierra elegido a mano para cada tumba (sin piedras grandes ni piedras bajo la valla)
let TOMB_OFS={NO:[.32,.70,1],NE:[.40,.82,0],SO:[.38,.80,0],SE:[.34,.70,1]};
// modo rápido: el suelo de las 4 tumbas con la misma tierra que los huecos de los cofres
function tombFloor(){if(!PIT_SRC||!TOMB_CUBES)return;const{L0,tile,mk}=PIT_SRC;
  for(const o of TOMB_CUBES){if(o.userData.tomb)continue;o.userData.tomb=1;const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3());
    // UV planas desde la posición en el mundo (sin estirar) + un desplazamiento distinto en cada tumba
    o.updateMatrixWorld(true);const ctr=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()),key=(ctr.z<0?'N':'S')+(ctr.x<0?'O':'E');
    const[ox,oy,sw]=TOMB_OFS[key]||[0,0,0];o.userData.tombKey=key;o.userData.geo0=o.userData.geo0||o.geometry;const g=o.userData.geo0.clone(),P=g.attributes.position,v=new THREE.Vector3(),uv=[];
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const a=(v.x-ctr.x)/tile+ox,b=(v.z-ctr.z)/tile+oy;uv.push(sw?b:a,sw?a:b)}
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));o.geometry=g;
    const rp=t=>{const c=mk(t,t===L0.map);if(c)c.repeat.set(1,1);return c};
    o.material=new THREE.MeshStandardMaterial({name:'SueloTumba_Tierra',map:rp(L0.map),normalMap:rp(L0.normalMap),roughnessMap:rp(L0.roughnessMap),roughness:L0.roughness,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});o.receiveShadow=true}}
function sinkFloor(root){root.traverse(o=>{if(!o.isMesh)return;
  (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m)return;const pit=m.name==='SueloCofre_Tierra'||/mudy_path/i.test(m.name||'');m.polygonOffset=true;m.polygonOffsetFactor=pit?-2:2;m.polygonOffsetUnits=pit?-8:8})})}// el suelo de los huecos de los cofres va por encima del tablero
// r = ataque, hp = vida máxima, c = cantidad por ejército, ab = habilidad
const T={
  M:{r:6,hp:25,c:1,ab:'comandante'},G:{r:3,hp:20,c:2,ab:'paladin'},
  Co:{r:5,hp:25,c:0,ab:'fe'},     Ma:{r:4,hp:12,c:2,ab:'mago'},
  Ca:{r:5,hp:18,c:1,ab:'capitan'},     Te:{r:4,hp:15,c:2,ab:'guerrero'},
  Sa:{r:4,hp:22,c:0,ab:'fe'},     So:{r:4,hp:15,c:2,ab:'soldado'},
  D:{r:3,hp:12,c:4,ab:'desactiva'},A:{r:3,hp:12,c:2,ab:'asesino'},
  R:{r:3,hp:12,c:2,ab:'arco'},
  Es:{r:3,hp:12,c:1,ab:'espectro'},
  BE:{r:10,hp:20,c:0,ab:'dragon'},/* exclusiva del combate especial: no está en ORDER, no sale en ningún menú */Br:{r:3,hp:12,c:1,ab:'bruja'},
  H:{r:2,hp:12,c:1,ab:'sana'},    Gr:{r:12,hp:1,c:2,ab:'explota'},
  B:{r:0,hp:1,c:2,fixed:1},       F:{r:0,hp:30,c:1,fixed:1},
  Bo:{r:3,hp:30,c:0,fixed:1},/* boss del tablero Boss: neutral, no se mueve ni ataca, siempre devuelve 3 */
  Mi:{r:5,hp:0,c:0,fixed:1,ab:'mimic'},
  // Cartas Salvajes (solo Modo Aventura): criaturas del mundo, sin bando
  Rn:{r:3,hp:8,c:0,sal:1,ab:'recluta'},Ec:{r:1,hp:14,c:0,sal:1,ab:'escudero'},Ln:{r:3,hp:7,c:0,sal:1,ab:'lancero'},Cz:{r:2,hp:6,c:0,sal:1,ab:'cazadora'},
  Cu:{r:1,hp:7,c:0,sal:1,ab:'curandera'},Sm:{r:2,hp:6,c:0,sal:1,ab:'sombra'},Pf:{r:3,hp:5,c:0,sal:1,ab:'picaro'},Pc:{r:3,hp:6,c:0,sal:1,ab:'perro'},
  Si:{r:3,hp:3,c:0,sal:1,ab:'subdito'},Al:{r:2,hp:5,c:0,sal:1,ab:'aldeano'},Lv:{r:2,hp:4,c:0,sal:1,ab:'larva'},Rg:{r:2,hp:3,c:0,sal:1,ab:'rata'},
  // Pacto de Sangre (orbe, runa e incursor son los mismos tipos F, B y D con otro nombre)
  Dr:{r:5,hp:25,c:1,pac:1,ab:'dracula'},Rq:{r:2,hp:12,c:1,pac:1,ab:'reina'},Sc:{r:2,hp:15,c:1,pac:1,ab:'sucubo'},Va:{r:3,hp:20,c:1,pac:1,ab:'anciano'},Bm:{r:2,hp:12,c:1,alb:1,ab:'brujo'},Ax:{r:4,hp:25,c:1,pac:1,ab:'alfa'},
  Lh:{r:3,hp:15,c:2,pac:1,ab:'hibrido'},Vf:{r:8,hp:1,c:2,pac:1,ab:'fanatico'},Lc:{r:4,hp:15,c:2,pac:1,ab:'licantropo'},Nf:{r:3,hp:13,c:2,pac:1,ab:'necrofago'},
  Nx:{r:3,hp:12,c:2,pac:1,ab:'noctis'},La:{r:3,hp:14,c:2,pac:1,ab:'acechador'},Nb:{r:3,hp:15,c:2,pac:1,ab:'noble'},
  // Dragones del Abismo (orbe, runa y saqueador son los mismos tipos F, B y D con otro nombre)
  Kd:{r:5,hp:25,c:1,drg:1,ab:'caballeroD'},Dv:{r:5,hp:22,c:1,drg:1,ab:'viajero'},Ds:{r:3,hp:14,c:1,drg:1,ab:'sombria'},Dc:{r:3,hp:14,c:2,drg:1,ab:'ceniza'},Wy:{r:4,hp:26,c:0,drg:1,ab:'wyrm'},Dd:{r:3,hp:15,c:2,drg:1,ab:'devora'},
  Jl:{r:3,hp:15,c:2,drg:1,ab:'jinetel'},Ja:{r:3,hp:13,c:2,drg:1,ab:'jinetea'},Ci:{r:12,hp:1,c:2,drg:1,ab:'explota'},De:{r:3,hp:15,c:0,drg:1,ab:'draco'},Ed:{r:3,hp:17,c:2,drg:1,ab:'escuderoD'},Sx:{r:3,hp:14,c:2,drg:1,ab:'sectario'},Db:{r:2,hp:12,c:2,drg:1,ab:'brasa'},Dh:{r:2,hp:14,c:1,drg:1,ab:'sanadorD'},Dz:{r:3,hp:14,c:1,drg:1,ab:'benditoD'},
  // Orden del Alba (orbe, runa y rastreador son los mismos tipos F, B y D con otro nombre)
  Gm:{r:4,hp:22,c:1,alb:1,ab:'gmaestre'},El:{r:4,hp:12,c:1,alb:1,ab:'elemental'},Ms:{r:2,hp:15,c:1,alb:1,ab:'monje'},Sl:{r:2,hp:12,c:1,alb:1,ab:'sacerdotisa'},
  Iq:{r:3,hp:15,c:2,alb:1,ab:'inquisidor'},Mg:{r:3,hp:15,c:2,alb:1,ab:'mguerrero'},Bp:{r:3,hp:12,c:2,alb:1,ab:'ballestero'},Gt:{r:2,hp:20,c:2,alb:1,ab:'guardian'},
  Aq:{r:2,hp:14,c:2,alb:1,ab:'alquimista'},Cb:{r:3,hp:18,c:2,alb:1,ab:'caballeroA'},Vr:{r:3,hp:14,c:2,alb:1,ab:'redimido'},
  // Naturaleza Tóxica (orbe, runa y Vexx son los mismos tipos F, B y D con otro nombre)
  Mc:{r:5,hp:25,c:1,tox:1,ab:'manticora'},Me:{r:3,hp:25,c:1,tox:1,ab:'medusa'},Qt:{r:7,hp:10,c:1,tox:1,ab:'quimera'},Ns:{r:2,hp:12,c:1,tox:1,ab:'naga'},Lm:{r:2,hp:12,c:1,tox:1,ab:'lamia'},
  Pv:{r:3,hp:15,c:2,tox:1,ab:'pantera'},Bs:{r:3,hp:15,c:2,tox:1,ab:'basilisco'},Ar:{r:3,hp:13,c:2,tox:1,ab:'aracne'},Wp:{r:4,hp:12,c:2,tox:1,ab:'wyvern'},
  Op:{r:3,hp:15,c:2,tox:1,ab:'oso'},Sz:{r:3,hp:12,c:2,tox:1,ab:'salamandra'},Rx:{r:10,hp:1,c:2,tox:1,ab:'rataX'}, // cofre con dientes: solo aparece en el combate de atrezzo del cofre
  // Furia Guerrera (orbe y runa son los mismos tipos F y B con otro nombre). Las normales llevan valores PROVISIONALES (3/15) hasta que David los defina
  Kr:{r:4,hp:25,c:1,fur:1,ab:'krognar'},Bz:{r:4,hp:20,c:1,fur:1,ab:'bruzkha'},Dk:{r:5,hp:25,c:1,fur:1,ab:'drakhul'},Zk:{r:2,hp:12,c:1,fur:1,ab:'zirka'},Bk:{r:3,hp:12,c:1,fur:1,ab:'baldrok'},
  Th:{r:3,hp:14,c:2,fur:1,ab:'thorghul'},Vk:{r:3,hp:14,c:2,fur:1,ab:'vrakk'},Sk:{r:4,hp:14,c:2,fur:1,ab:'serkiak'},Gz:{r:3,hp:14,c:2,fur:1,ab:'gruznak'},
  Yz:{r:10,hp:1,c:2,fur:1,ab:'yrzka'},Fn:{r:3,hp:14,c:2,fur:1,ab:'fenrulk'},As:{r:2,hp:14,c:2,fur:1,ab:'asthria'}
};
// nombres de cada bando: rojo = Oscuridad, azul = Luz
const NAMES={
  red:{BE:'Dragón Blanco de Ojos Azules',Es:'Espectro',Br:'Bruja',M:'General Oscuro',G:'Caballero Negro',Co:'Gólem de Hueso',Ma:'Mago Negro',Ca:'Capitán Oscuro',Te:'Lancero Oscuro',Sa:'Coloso de Sombra',So:'Guerrero de Oscuridad',D:'Incursor',A:'Asesino',R:'Arquero Oscuro',H:'Chamán',Gr:'Fanático',B:'Runa Maldita',F:'Orbe de Oscuridad'},
  blue:{BE:'Dragón Blanco de Ojos Azules',Es:'Alma',Br:'Oráculo',M:'Comandante',G:'Caballero Blanco',Co:'Guardián',Ma:'Mago Blanco',Ca:'Capitán',Te:'Lancero',Sa:'Coloso de Luz',So:'Guerrero de Luz',D:'Exorcista',A:'Pícaro Redimido',R:'Arquero',H:'Sacerdote',Gr:'Mártir',B:'Runa Sagrada',F:'Orbe de Luz'}
};
const SALN={Rn:'Recluta Novato',Ec:'Escudero Curtido',Ln:'Lancero Errante',Cz:'Cazadora Novata del Caos',Cu:'Curandera del Caos',Sm:'Sombra Errante',Pf:'Pícaro Famélico',Pc:'Perro del Inframundo',Si:'Súbdito Idiotizado',Al:'Elfo Asustadizo',Lv:'Larva de la Grieta',Rg:'Rata Gigante de la Grieta'};
for(const c of['red','blue'])Object.assign(NAMES[c],SALN);
const PACN={F:'Orbe de Sangre',B:'Runa de Sangre',D:'Vampiro Incursor',Dr:'Drácula',Rq:'Reina de la Noche',Sc:'Súcubo',Va:'Vampiro Anciano',Bm:'Brujo Mentalista',Ax:'Licántropo Alfa',Lh:'Licántropo Híbrido',Vf:'Vampiro Fanático',Lc:'Licántropo',Nf:'Necrófago',Nx:'Noctis',La:'Licántropo Acechador',Nb:'Vampiro Noble'};
NAMES.pac={...SALN,...PACN};for(const c of['red','blue'])for(const k in PACN)if(!NAMES[c][k])NAMES[c][k]=PACN[k];
const DRGN={F:'Orbe del Abismo',B:'Runa del Dragón',D:'Saqueador del Tesoro',Kd:'Caballero del Dragón',Dv:'Dragón Viajero Abismal',Ds:'Dragona Sombría',Dc:'Dragón de Ceniza',Wy:'Wyrm Abisal',Dd:'Dragón Devorallamas',Dh:'Dragón de Sanación',Dz:'Dragón Embrujado',Jl:'Jinete Lancero del Abismo',Ja:'Jinete Arquero del Abismo',Ci:'Sectario del Abismo',De:'Draco Escupefuego',Ed:'Escudero Dracónido',Sx:'Cría Ígnea',Db:'Dragoncillo de Brasa'};
NAMES.drg={...SALN,...DRGN};for(const c in NAMES)NAMES[c].Bo='Demonio del Caos';for(const c of['red','blue','pac'])for(const k in DRGN)if(!NAMES[c][k])NAMES[c][k]=DRGN[k];
const ALBN={F:'Orbe del Alba',B:'Runa de Luz',D:'Cazademonios Rastreador',Gm:'Gran Maestre',Bm:'Brujo Mentalista',El:'Brujo Elementalista',Ms:'Monje Sanador',Sl:'Sacerdotisa de la Luz',Iq:'Cazademonios Inquisidor',Mg:'Monje Guerrero',Bp:'Ballestero de Plata',Gt:'Guardián del Templo',Aq:'Alquimista',Cb:'Caballero del Alba',Vr:'Vampiro Redimido'};
NAMES.alb={...SALN,...ALBN};for(const c of['red','blue','pac','drg'])for(const k in ALBN)if(!NAMES[c][k])NAMES[c][k]=ALBN[k];
const TOXN={F:'Orbe Tóxico',B:'Runa Tóxica',D:'Vexx Saqueador',Mc:'Mantícora',Me:'Medusa',Qt:'Quimera Tóxica',Ns:'Naga Sanadora',Lm:'Lamia',Pv:'Pantera Venenosa',Bs:'Basilisco',Ar:'Aracne',Wp:'Wyvern de la Plaga',Op:'Oso Pútrido',Sz:'Salamandra',Rx:'Rata Explosiva'};
NAMES.tox={...SALN,...TOXN};for(const c of['red','blue','pac','drg','alb'])for(const k in TOXN)if(!NAMES[c][k])NAMES[c][k]=TOXN[k];
const FURN={F:'Orbe de Frenesí',B:'Runa Guerrera',Kr:'Krognar el Inmortal',Bz:'Bruzkha Rompecadenas',Dk:'Drakhul el Duelista',Zk:'Skarnia la Sabia',Bk:'Baldrok el Sanador',Th:'Thorghul Espina',Vk:'Vrakk el Salvaje',Sk:'Serkiak Guerrero',Gz:'Gruznak Martirio',Yz:'Yrzka la Suicida',Fn:'Fenrulk el Carnicero',As:'Asthria Venganza',D:'Vuldor el Incursor'};
NAMES.fur={...SALN,...FURN};for(const c of['red','blue','pac','drg','alb','tox'])for(const k in FURN)if(!NAMES[c][k])NAMES[c][k]=FURN[k];
// lista de tipos en juego: en la aventura se añaden las Cartas Salvajes que haya en los mazos (fuera de ella es ORDER tal cual)
const ORD=(onlyMine,side)=>{if(!ADV)return ORDF(side||viewer());const x=new Set(['F']);for(const z of[...(ADV.mine||[]),...(onlyMine?[]:ADV.foe||[])])x.add(z.t);const sal=[...x].filter(isSal);return[...sal.reverse(),...ORDER.filter(t=>x.has(t))]};
// facciones: cada lado de la mesa (rojo/azul) puede llevar cualquier facción. Sin S.fac todo funciona como siempre (rojo=Oscuridad, azul=Luz)
const FACN={red:'Oscuridad',blue:'Luz',pac:'Pacto de Sangre',drg:'Dragones del Abismo',alb:'Orden del Alba',tox:'Naturaleza Tóxica',fur:'Furia Guerrera'};
const DELA=n=>n==='Pacto de Sangre'?'del Pacto de Sangre':n==='Dragones del Abismo'?'de los Dragones del Abismo':'de la '+n;
const FACS=[['blue','Luz','btn-blue'],['red','Oscuridad','btn-red'],['pac','Pacto de Sangre','btn-pac'],['drg','Dragones del Abismo','btn-drg'],['alb','Orden del Alba','btn-alb'],['tox','Naturaleza Tóxica','btn-tox'],['fur','Furia Guerrera','btn-fur']];   // 1 = todavía no disponible
const FACOK=()=>FACS.filter(f=>!f[3]).map(f=>f[0]);
const facOf=G=>G?(G.fac||(G.fac_red||G.fac_blue?{red:G.fac_red||'red',blue:G.fac_blue||'blue'}:null)):null;
const FV=c=>{if(ADV||typeof S==='undefined'||!S)return c;const f=facOf(S);return f&&f[c]||c};   // facción visual del lado c
function applyFac(){if(ADV||typeof S==='undefined'||!S)return;const f=facOf(S);CN.red=FACN[f&&f.red||'red'];CN.blue=FACN[f&&f.blue||'blue'];
  if(!f)return;for(const p of S.board||[]){const oc=p.ctl?p.ctl.o:p.c;/* v685: la controlada sigue siendo de la facción de su dueño */if(!p.sk)p.sk=f[oc];if(!p.my)p.t=facT(p.t,f[oc])}if(S.board&&S.board.some(p=>p.t==='Db'))S.board=S.board.filter(p=>p.t!=='Db');
  if(S.phase==='setup'&&typeof draft!=='undefined'&&draft){let v;try{v=viewer()}catch(e){}if(v&&!(typeof MYD==='function'&&MYD(v)))for(const k in draft){draft[k]=facT(draft[k],f[v]);if(draft[k]==='Db')delete draft[k]}}for(const d of S.dead||[])if(!d.sk)d.sk=f[d.c]}
const isSal=t=>!!(T[t]&&T[t].sal);
const nameHTML=(t,c)=>t==='BE'?'Dragón Blanco de <span style="color:#5fb4ff;text-shadow:0 0 12px #2a7bff">Ojos Azules</span>':N(t,c);
const N=(t,c)=>t==='Mi'?'Cofre con dientes':STORY&&t==='M'&&c==='red'?'Rey de los Pícaros':(NAMES[c]&&NAMES[c][t])||NAMES.red[t]||t;
const HP=p=>p.hp==null?T[p.t].hp:p.hp;
// ataque según distancia: el arquero dispara (3) o, pegado al rival, usa la daga (5)
const rngOf=t=>RANGE[t]||(t==='R'?3:t==='Bm'||t==='Sc'||t==='Ja'||t==='Sx'?3:t==='Ma'||t==='Cz'||t==='Va'||t==='Dc'||t==='De'?2:1);
const ATK=(t,far)=>t==='R'&&!far?4:T[t].r;
// ataque que se ve en la carta: la Quimera pierde 2 por cada vida perdida
/* v685: carta controlada por el Control mental en el turno de quien la controla: sus habilidades 1 y 2 son gratis (CFREE durante la jugada) */
/* v686: tras un Control mental con los últimos puntos, solo se puede usar la carta controlada y su jugada acaba el turno (S.ctlOnly) */
const COID=V=>typeof S!=='undefined'&&S&&S.ctlOnly&&S.turn===V&&S.phase==='play'&&S.board.some(q=>q.id===S.ctlOnly)?S.ctlOnly:null;
const CF=p=>!!(p&&p.ctl&&typeof S!=='undefined'&&S&&p.c===S.turn);let CFREE=0;
const ATKP=(t,p)=>t==='Kh'&&p?T[t].r+(p.kh||0):t==='Gm'&&p?T[t].r+(p.gb||0):t==='Qt'&&p?Math.max(0,T[t].r-(p.qd||0)*2):T[t].r;
// vida que se pasa a la textura de la carta: a la Quimera se le suma qd*100 para que la carta se redibuje al perder una vida
const EHQ=(q,h)=>(q.t==='Qt'||q.t==='Kh'||q.t==='Gm')&&q.qd?(h==null?T[q.t].hp:h)+q.qd*100:h;
const FHP=p=>{const hp=HP(p),h=hp<T[p.t].hp?hp:undefined;/* Karah: lo mismo con el daño base ganado (kh) */const n=p.t==='Qt'?p.qd:p.t==='Kh'?p.kh:p.t==='Gm'?p.gb:0;   /* v684: Gran Maestre, Furia acumulada (gb) */return n?(h==null?T[p.t].hp:h)+n*100:h};
const BON=d=>d<=2?1:d<=4?2:3;
const DIE=()=>1+(Math.random()*6|0);
const TANK=t=>T[t].hp>=22&&t!=='M';
// Guardián/Gólem y Coloso están desactivados de momento (no entran en el mazo)
const LEG=['M','Ma','Ca','Br','H','B'],NLEG=7,NNOR=10;   /* v719 (lo pidió David): modo Normal = 18 cartas: 1 mítica (orbe), hasta 7 legendarias (antes 6) y el resto normales */
const ORDER=['B','Gr','H','R','Es','Br','A','D','So','Te','Ca','Ma','G','M','F'];
// Pacto de Sangre: mismo esquema (6 legendarias, 8 normales y el orbe)
const ORDER_P=['B','Vf','Rq','Nf','Nx','Sc','La','D','Lc','Lh','Ax','Va','Nb','Dr','F'],LEGP=['Dr','Rq','Sc','Va','Ax','B'];
// Dragones del Abismo: 6 legendarias, 8 normales, runa y orbe
const ORDER_D=['B','Ci','Sx','Ed','Ja','D','Jl','Dh','Dz','Dd','Dc','Ds','Dv','Kd','F'],LEGD=['Kd','Dv','Ds','Dh','Dz','B'];
// Orden del Alba: 5 legendarias + runa, 8 normales (el Rastreador es el desactivador D) y el orbe
const ORDER_A=['B','Vr','Aq','Gt','Bp','D','Mg','Cb','Iq','Sl','Ms','El','Bm','Gm','F'],LEGA=['Gm','Bm','El','Ms','Sl','B'];
// Naturaleza Tóxica: 5 legendarias + runa, 8 normales (Vexx es el desactivador D) y el orbe
const ORDER_T=['B','Rx','Sz','Op','Wp','D','Ar','Bs','Pv','Lm','Ns','Qt','Me','Mc','F'],LEGT=['Mc','Me','Qt','Ns','Lm','B'];
// Furia Guerrera: 5 legendarias + runa, 8 normales (Vuldor es el desactivador D) y el orbe
const ORDER_F=['B','Th','Sk','Vk','Gz','D','Fn','Yz','As','Bk','Zk','Bz','Dk','Kr','F'],LEGF=['Kr','Bz','Dk','Zk','Bk','B'];
// orden de todas las barajas (el compendio las muestra al revés): orbe, runa, legendarias y por último las normales ×2
[[ORDER,LEG],[ORDER_P,LEGP],[ORDER_D,LEGD],[ORDER_A,LEGA],[ORDER_T,LEGT],[ORDER_F,LEGF]].forEach(([o,l])=>{const k=t=>t==='F'?3:t==='B'?2:l.includes(t)?1:0;const s=o.map((t,i)=>[t,i]).sort((a,b)=>k(a[0])-k(b[0])||a[1]-b[1]).map(z=>z[0]);o.splice(0,o.length,...s)});
// alcance de ataque en línea recta y movimiento de las cartas de la Orden del Alba
/* v815 (lo pidió David): todo alcance de 4 o más pasa a 3, salvo las legendarias que curan o bendicen */
const RANGE={Ma:3,El:3,Bm:3,Sl:4,Iq:3,Bp:3,Gt:2,Aq:3,Me:3,Ns:4,Lm:4,Ar:2,Wp:3,Sz:3,Zk:4,Bk:4,Vk:3},MVN={Ms:2,Cb:8,Vr:3,Mc:3,Me:2,Qt:2,Ns:2,Lm:2,Pv:2,Bs:2,Ar:2,Wp:3,Rx:2};
const ISLEG=t=>LEG.includes(t)||LEGP.includes(t)||LEGD.includes(t)||LEGA.includes(t)||LEGT.includes(t)||LEGF.includes(t)||LEGC.includes(t)||!!(T[t]&&(T[t].cas||T[t].legW));   /* legW: legendarias de Criaturas del Bosque (bosque.js) */
// equivalencias carta a carta (para presets, mazos al azar y la IA)
const EQP={M:'Dr',H:'Rq',Br:'Sc',Ma:'Va',Ca:'Ax',Gr:'Vf',Es:'Nx',A:'La',So:'Lc',Te:'Lh',G:'Nb',R:'Nf'},EQD={M:'Kd',Ca:'Dv',Ma:'Ds',H:'Dc',Br:'Dd',G:'Ed',Gr:'Ci',R:'Ja',Es:'Sx',A:'Db',So:'De',Te:'Jl'},EQA={M:'Gm',Ca:'Bm',Ma:'El',H:'Ms',Br:'Sl',R:'Bp',Es:'Iq',So:'Mg',G:'Gt',Gr:'Aq',A:'Cb',Te:'Vr'},EQT={M:'Mc',Ma:'Me',Ca:'Qt',H:'Ns',Br:'Lm',A:'Pv',So:'Bs',Te:'Ar',R:'Wp',G:'Op',Es:'Sz',Gr:'Rx'},EQF={M:'Kr',Ca:'Bz',Ma:'Dk',H:'Zk',Br:'Bk',Gr:'Th',R:'Vk',Es:'Sk',A:'Gz',So:'Yz',Te:'Fn',G:'As'},EQX={pac:EQP,drg:EQD,alb:EQA,tox:EQT,fur:EQF},EQB={};for(const f in EQX)for(const k in EQX[f])EQB[EQX[f][k]]=k;
// para la IA: cada carta del Pacto juega el papel de su equivalente (sanadora, tanque, asesino, explosivo…)
const AIEQ={Rq:'H',Vf:'Gr',La:'A',Lc:'So',Lh:'Te',Nf:'So',Dr:'M',Nb:'G',Nx:'Es',Sc:'Ma',Va:'Ma',Bm:'Ma',Ax:'So',Kd:'M',Dv:'Ca',Ds:'A',Dc:'H',Wy:'G',Dd:'Ma',Jl:'Te',Ja:'R',Ci:'Gr',De:'So',Ed:'G',Sx:'Br',Db:'A',Dh:'H',Dz:'H',Gm:'M',El:'Ma',Ms:'H',Sl:'Br',Bp:'R',Iq:'R',Mg:'So',Gt:'G',Aq:'Ma',Cb:'A',Vr:'So',Mc:'M',Me:'Ma',Qt:'So',Ns:'H',Lm:'Br',Pv:'A',Bs:'So',Ar:'Te',Wp:'R',Op:'G',Sz:'Es',Rx:'Gr',Kr:'M',Bz:'Ca',Dk:'So',Zk:'H',Bk:'H',Th:'G',Vk:'R',Sk:'So',Gz:'So',Yz:'Gr',Fn:'So',As:'Te'},AT=t=>AIEQ[t]||t;
const facT=(t,f)=>{const b=EQB[t]||t;return EQX[f]&&EQX[f][b]||b};
const ORDF=side=>{const f=typeof FV==='function'?FV(side):side;return f==='pac'?ORDER_P:f==='drg'?ORDER_D:f==='alb'?ORDER_A:f==='tox'?ORDER_T:f==='fur'?ORDER_F:f==='crm'?ORDER_C:f==='bos'?ORDER_W:f==='ena'?ORDER_E:typeof ORDER_L!=='undefined'&&!ADV?ORDER_L:ORDER};
// sangrado y bendición se anulan: el sangrado quita la bendición (y su contador) y la bendición quita el sangrado
const addBl=(q,n)=>{if(q.t==='Vr'||q.t==='Gt')return;q.bl=(q.bl||0)+n;q.blN=0;if(q.st==='bless'){delete q.st;delete q.stn}};
// vampiro = lleva «Vampiro» en el nombre (Anciano, Noble, Fanático e Incursor del Pacto)
const VAMPT=['Va','Nb','Vf'],VAMP=q=>VAMPT.includes(q.t)||q.t==='D'&&q.sk==='pac';
// Dragones del Abismo: «dragón» = toda carta del mazo menos Caballero, Saqueador, Escudero y Sectario
const DRGT=['Dv','Ds','Dc','Wy','Dd','Jl','Ja','Sx','De','Db','Dh','Dz'],DRG=q=>DRGT.includes(q.t);
// vuelo: casillas que recorren pasando por encima de cartas y obstáculos (no pueden acabar encima de uno)
const FLY={Dh:3,Dz:3,Dv:3,Ds:5,Dc:3,Dd:3,Jl:3,Ja:3,Sx:3,Wp:3};/* v715 (lo pidió David): el Wyvern de la Plaga también vuela 3 */
// quemadura (Fuego Abisal): q.qm cargas. Sello Abisal: q.slT = hasta qué turno no se puede quitar
const SEALED=q=>q.slT!=null&&typeof S!=='undefined'&&S&&(S.tn||0)<=q.slT;
const addQm=(q,n)=>{if(!n||T[q.t].fixed||q.t==='Gt'||BRS(q))return;q.qm=(q.qm||0)+n;q.qmN=3};
const clrQm=q=>{if(!SEALED(q)){delete q.qm;delete q.qmN}};
const EXT=['Gr','Vf','Ci','Rx','Yz'];
// Naturaleza Tóxica: Veneno (q.vn cargas: al moverse o ser empujado pierde tanta vida como cargas) y Tóxico (q.tx: quien le pegue cuerpo a cuerpo recibe veneno +1). A la facción no le afectan los venenos.
const TOXI=q=>!!(T[q.t]&&T[q.t].tox)||q.sk==='tox';
const addVn=(q,n)=>{if(!n||!q||T[q.t].fixed||TOXI(q)||q.t==='Gt')return 0;q.vn=(q.vn||0)+n;q.vnN=0;return n};
const addTx=q=>{if(q&&!T[q.t].fixed&&q.t!=='Gt'){q.tx=1;q.txN=0}};
/* Brasas (pasiva de Dragones del Abismo): al pasar por un área de fuego, 3 turnos; quien la golpee recibe quemadura +1 */
const BRS=q=>!!q&&!!T[q.t]&&!T[q.t].fixed&&(!!T[q.t].drg||q.t==='D'&&q.sk==='drg');
const addBr=q=>{if(BRS(q)){q.br=1;q.brN=0}};
const vnStep=q=>{if(!q||!(q.vn>0)||TOXI(q))return 0;q.hp=Math.max(0,HP(q)-q.vn);q.rv=true;return q.vn};
const BEHIND=(p,d)=>p.x===d.x&&p.r===d.r-(d.c==='red'?1:-1);
// modo rápido: mazo de 17 cartas
if((()=>{try{return localStorage.getItem('lgc:board')!=='normal'}catch(e){return false}})()){ORDER.forEach(t=>T[t].c=t==='F'||t==='B'?1:LEG.includes(t)?1:2);ORDER_P.forEach(t=>T[t].c=t==='F'||t==='B'?1:LEGP.includes(t)?1:2);ORDER_D.forEach(t=>T[t].c=t==='F'||t==='B'?1:LEGD.includes(t)?1:2);ORDER_A.forEach(t=>T[t].c=t==='F'||t==='B'?1:LEGA.includes(t)?1:2);ORDER_T.forEach(t=>T[t].c=t==='F'||t==='B'?1:LEGT.includes(t)?1:2);ORDER_F.forEach(t=>T[t].c=t==='F'||t==='B'?1:LEGF.includes(t)?1:2)}
// rareza: legendarias (1 de cada, hasta 7) y normales (hasta 2 de cada); 18 cartas (v719; antes 17)
const FASTD=(()=>{try{return localStorage.getItem('lgc:board')!=='normal'}catch(e){return false}})();
T.Db.c=0;   // Dragoncillo de Brasa: fuera del mazo
let DECK=FASTD?18:ORDER.reduce((n,t)=>n+T[t].c,0);const DECK0=DECK;const DK=()=>{let v;try{v=FV(viewer())}catch(e){}return DECK-(!ADVD&&!FASTD&&v==='drg'?2:0)};
function capLeft(t,pl){const u=pl[t]||0;if(ADVD){if(Object.values(pl).reduce((a,b)=>a+b,0)>=DK())return 0;return Math.max(0,(ADVD[t]||0)-u)}if(!FASTD)return T[t].c-u;if(Object.values(pl).reduce((a,b)=>a+b,0)>=DK())return 0;
{const cnt=f=>ORDF(viewer()).filter(f).reduce((a,x)=>a+(pl[x]||0),0);if(ISLEG(t)&&cnt(ISLEG)>=NLEG)return 0;}if(t!=='F'&&!pl.F&&Object.values(pl).reduce((a,b)=>a+b,0)>=DK()-1)return 0;return Math.max(0,T[t].c-u)}
function deckErr(dr){const m={};Object.values(dr).forEach(t=>m[t]=(m[t]||0)+1);const n=Object.values(dr).length,V=viewer(),e=[];
  if(n>DK())e.push(`hay ${n} cartas y el máximo es ${DK()}`);
  ORDF(V).forEach(t=>{const lim=ADVD?(ADVD[t]||0):T[t].c;if((m[t]||0)>lim)e.push(`${m[t]}× ${N(t,V)} (máximo ${lim})`)});
  if(FIELD){const bad=Object.keys(dr).filter(k=>{const[r,c]=k.split(',').map(Number);return!inZone(V,r,c)}).length;if(bad)e.push(`${bad} carta${bad>1?'s':''} en rojo no cabe${bad>1?'n':''} en este campo: muévela${bad>1?'s':''}`)}
  if(FASTD){const nl=ORDF(V).filter(ISLEG).reduce((a,t)=>a+(m[t]||0),0),nn=ORDF(V).filter(t=>t!=='F'&&!ISLEG(t)).reduce((a,t)=>a+(m[t]||0),0);
    if(nl>NLEG)e.push(`${nl} legendarias (máximo ${NLEG})`);}
  return e.join(' · ')}
function randDeck(){if(!FASTD)return ORDER.flatMap(t=>Array(T[t].c).fill(t));
  const k=4+(Math.random()*3|0);return['F',...shuffle(LEG.slice()).slice(0,k),...shuffle(ORDER.filter(t=>t!=='F'&&!LEG.includes(t)).flatMap(t=>Array(T[t].c).fill(t))).slice(0,DECK-1-k)]}
// modo rápido: tablero de 12 filas (se elige en el menú y la página arranca ya con ese tablero)
const FAST=(()=>{try{return localStorage.getItem('lgc:board')!=='normal'}catch(e){return false}})();
const ROWS=FAST?12:14,LR=ROWS-1,COLS=12,CN={red:'Oscuridad',blue:'Luz'};
const other=c=>c==='red'?'blue':'red';
// partida especial: la IA lleva la Oscuridad y el jugador la Luz
let STORY=false,AISIDE='blue';
// Modo Aventura: ADV = combate de la historia en curso; FIELD = campo pequeño (fuera de él todo es muro). Fuera de la aventura ambos son null.
let ADV=null,FIELD=null,ADVD=null;
const BOSSM=(()=>{try{return localStorage.getItem('lgc:board')==='boss'}catch(e){return false}})();
const BOSSF={r0:0,r1:11,c0:0,c1:11,z:3,boss:1,bl:{}};
for(const k of['0,3','0,8','1,5','1,6','2,3','2,8','9,3','9,8','10,5','10,6','11,3','11,8','4,0','4,5','4,6','4,11','5,0','5,2','5,9','5,11','6,0','6,2','6,9','6,11','7,0','7,5','7,6','7,11'])BOSSF.bl[k]='barr';
for(const k of['5,5','5,6','6,5','6,6'])BOSSF.bl[k]='lake';   // centro: nunca se pisa; ahí aparece el boss
// modo Rápido: campo de 8×8 en el centro del tablero de 12 filas (lo de fuera es muro), sin castillos ni obstáculos
// modo «Derrotar al Boss» (jefe.js): usa el mismo tablero 8×8 del modo Rápido
// página recargada para un combate del Ascenso: solo se carga el escenario del castillo (ni cementerio ni mapa de repuesto)
// (o se reinició estando dentro del Ascenso: 'lgc:ascin' recuerda la sala o el mapa de la torre)
let ENT_SOLO=(()=>{try{return sessionStorage.getItem('lgc:ascgo')!=null||localStorage.getItem('lgc:ascin')!=null&&localStorage.getItem('lgc:asc')!=null}catch(e){return false}})();
const JEFM=(()=>{try{return localStorage.getItem('lgc:board')==='jefe'}catch(e){return false}})();
/* JEFON: hay de verdad un Boss en la partida (las reglas del Boss solo valen entonces, aunque el tablero cargado sea el del Boss) */
const JEFON=()=>{try{return JEFM&&!ADV&&!!S&&(!!S.jefB||(S.board||[]).some(p=>p.t==='Bo'))}catch(e){return false}};
const RAPM=JEFM||(()=>{try{return localStorage.getItem('lgc:board')==='rapid'}catch(e){return false}})();
const RAPF={r0:2,r1:9,c0:2,c1:9,z:2,rap:1,bl:{}};
if(BOSSM)FIELD=BOSSF;if(RAPM)FIELD=RAPF;const AIC=()=>STORY?'red':AISIDE,HUC=()=>other(AIC());
function terr(r,c){
  if(FIELD){if(r<FIELD.r0||r>FIELD.r1||c<FIELD.c0||c>FIELD.c1)return'barr';return(FIELD.bl&&FIELD.bl[r+','+c])||''}
  if(FAST){// castillos de 1 casilla al fondo y el del centro en la 2.ª fila; en medio, lo mismo que el normal sin sus 2 filas vacías
    if(r===0&&(c===3||c===8))return'cR';if(r===1&&(c===5||c===6))return'cR';
    if(r===11&&(c===3||c===8))return'cB';if(r===10&&(c===5||c===6))return'cB';
    if(r<=2||r>=9)return'';return terr14(r+1,c)}
  return terr14(r,c)}
function terr14(r,c){
  if((r===6||r===7)&&(c===3||c===4))return'mount';
  if((r===6||r===7)&&(c===7||c===8))return'lake';
  if((r===4||r===9)&&[3,4,7,8].includes(c))return'barr';
  if((r===0&&[3,4,7,8].includes(c))||(r===2&&(c===5||c===6)))return'cR';
  if((r===13&&[3,4,7,8].includes(c))||(r===11&&(c===5||c===6)))return'cB';
  return'';
}
const castleOf=t=>t==='cR'?'red':t==='cB'?'blue':null;
const inZone=(col,r,c)=>FIELD?!terr(r,c)&&(col==='red'?r<=FIELD.r0+(FIELD.z||2)-1:r>=FIELD.r1-(FIELD.z||2)+1):!terr(r,c)&&(col==='red'?r<=2:r>=ROWS-3);
// los despliegues de la IA están hechos para 14 filas: en el modo rápido se suben 2 filas y se recolocan las que caen en un castillo
function fastFix(arr){if(!FAST)return arr;const out=arr.map(p=>({...p,r:p.r>=11?p.r-2:p.r})),used=new Set();const bad=[];
  for(const p of out){const k=p.r+','+p.x;if(!inZone(p.c,p.r,p.x)||used.has(k))bad.push(p);else used.add(k)}
  for(const p of bad){let done=false;for(let r=0;r<ROWS&&!done;r++)for(let c=0;c<COLS&&!done;c++){const k=r+','+c;if(inZone(p.c,r,c)&&!used.has(k)){p.r=r;p.x=c;used.add(k);done=true}}}return out}

/* ---------- dibujos de las piezas ---------- */
const SWORD=`<path d="M46 8h8v58h-8z"/><path d="M46 8l4-6 4 6z"/><rect x="32" y="64" width="36" height="8" rx="3"/><rect x="45" y="72" width="10" height="16" rx="2"/><circle cx="50" cy="92" r="6"/>`;
const STAR=(x,y,s,f='')=>`<path ${f} transform="translate(${x} ${y}) scale(${s})" d="M0-10l2.9 6 6.6.9-4.8 4.6 1.2 6.5L0 4.9-5.9 8l1.2-6.5L-9.5-3.1l6.6-.9z"/>`;
const ICON={
  F:`<path d="M24 92V8" stroke="currentColor" stroke-width="8" fill="none"/><path d="M28 10h56l-14 18 14 18H28z"/>`,
  B:`<circle cx="44" cy="60" r="30"/><rect x="54" y="22" width="16" height="16" rx="3" transform="rotate(40 62 30)"/><path d="M68 22q8-14 20-8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M88 2l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><circle cx="34" cy="50" r="7" fill="#fff8"/>`,
  Gr:`<rect x="16" y="26" width="26" height="64" rx="7"/><rect x="58" y="26" width="26" height="64" rx="7"/><path d="M16 46h26M58 46h26M16 70h26M58 70h26" stroke="#fff9" stroke-width="5"/><path d="M29 26q0-16 10-20M71 26q0-16 10-20" fill="none" stroke="currentColor" stroke-width="5"/>`,
  D:`<path d="M30 10a22 22 0 0 0 10 36l40 40a8 8 0 0 0 12-12L52 34A22 22 0 0 0 16 24l12 12 10-2 2-10z"/>`,
  So:`<path d="M12 64q0-46 38-46t38 46z"/><rect x="6" y="62" width="88" height="14" rx="6"/><path d="M30 76v10h40V76" fill="none" stroke="currentColor" stroke-width="6"/>`,
  Sa:`<path d="M14 8l36 22 36-22v14L50 44 14 22z"/><path d="M14 30l36 22 36-22v14L50 66 14 44z"/><path d="M14 52l36 22 36-22v14L50 88 14 66z"/>`,
  Te:`<path d="M50 6l38 12v28c0 26-16 40-38 50C28 86 12 72 12 46V18z"/><path d="M50 20v62M26 44h48" stroke="#fff" stroke-width="7"/>`,
  Ca:SWORD,
  Ma:`<g transform="rotate(35 50 50)">${SWORD}</g><g transform="rotate(-35 50 50)">${SWORD}</g>`,
  Co:`<path d="M30 4h16l4 22 4-22h16L58 40H42z"/><circle cx="50" cy="66" r="28"/>${STAR(50,67,1.9,'fill="#fff"')}`,
  G:STAR(50,52,4.6),
  Es:`<path d="M50 8c-20 0-32 16-32 36v46l10-8 8 8 7-8 7 8 7-8 7 8 8-8 10 8V44C82 24 70 8 50 8z"/><circle cx="38" cy="42" r="7" fill="#000"/><circle cx="62" cy="42" r="7" fill="#000"/>`,
  Br:`<path d="M50 4L26 56h48z"/><rect x="14" y="54" width="72" height="10" rx="5"/><circle cx="50" cy="80" r="14"/>`,
  A:`<path d="M20 86L70 10l8 6-46 76z"/><path d="M52 72l30-50 6 4-30 50z" opacity=".6"/><circle cx="22" cy="88" r="7"/>`,
  H:`<path d="M42 8h16v28h28v16H58v40H42V52H14V36h28z"/>`,
  R:`<path d="M30 6q44 44 0 88" fill="none" stroke="currentColor" stroke-width="8"/><path d="M30 6v88" stroke="currentColor" stroke-width="3"/><path d="M18 50h66l-12-10v20z"/>`,
  M:`<path d="M10 80V28l20 22 20-34 20 34 20-22v52z"/><rect x="10" y="80" width="80" height="12" rx="3"/><circle cx="50" cy="60" r="8" fill="#fff"/><circle cx="26" cy="64" r="5" fill="#fff"/><circle cx="74" cy="64" r="5" fill="#fff"/>`
};
const icon=t=>`<svg viewBox="0 0 100 100" fill="currentColor">${ICON[t]}</svg>`;
const THUMB={};
function thumb(t,col,back,fr){fr=fr===undefined?advFr(col):fr;
  const k=(back?'b':t)+col+(back?'':fr||(isSal(t)?'g':''));if(THUMB[k])return THUMB[k];
  try{const src=back?backTex(col).image:faceTex(t,col,undefined,fr).image,cv=document.createElement('canvas');cv.width=128;cv.height=192;cv.getContext('2d').drawImage(src,0,0,128,192);return THUMB[k]=cv.toDataURL('image/webp',.85)}catch(e){return''}
}
let ADVFRURL=null;function advFrURL(){if(ADVFRURL)return ADVFRURL;try{const f=advFrame('blue','g');if(!f)return'';const cv=document.createElement('canvas');cv.width=256;cv.height=384;cv.getContext('2d').drawImage(f,0,0,256,384);return ADVFRURL=cv.toDataURL('image/png')}catch(e){return''}}
function thumbFr(t,col,fr){const k='F'+t+col+fr;if(THUMB[k])return THUMB[k];try{const cv=document.createElement('canvas');cv.width=256;cv.height=384;cv.getContext('2d').drawImage(faceTex(t,col,undefined,fr).image,0,0,256,384);return THUMB[k]=cv.toDataURL('image/webp',.9)}catch(e){return''}}
function refreshThumbs(){for(const k in THUMB)delete THUMB[k];if(typeof BIGIMG!=="undefined"){for(const k in BIGIMG)delete BIGIMG[k];inspK=null}if(typeof render==='function'&&mode&&!animating)render()}
function cardImg(t,col,cls='',fr){return `<img class="pci ${cls}" src="${thumb(t,col,false,fr)}" alt="${N(t,col)}" draggable="false">`}
function pieceHTML(t,col){return cardImg(t,col)}
function pieceHTML_old(t,col){
  const ink=col==='red'?'var(--red-d)':'var(--blue-d)';
  return `<div class="pc ${col}" title="${N(t,col)}"><div class="face" style="color:${ink}">${icon(t)}</div>${T[t].fixed?'':`<span class="num">${T[t].r}</span>`}</div>`;
}

/* ---------- reglas ---------- */
const occ=b=>{const m={};b.forEach(p=>m[p.r+','+p.x]=p);return m};
function canEnter(p,r,c){
  if(r<0||c<0||r>=ROWS||c>=COLS)return false;
  const t=terr(r,c);if(t==='mount'||t==='lake'||t==='barr')return false;
  const cc=castleOf(t);if(cc)return false;
  if(cc===p.c&&p.used&&!p.inC)return false;
  return true;
}
function moves(p,b,onlyMove){
  if(T[p.t].fixed||p.zz)return[];
  const m=occ(b),out=[];
  // vuelo (Dragones del Abismo) y Vuelo Rasante: en línea recta por encima de cartas y obstáculos; no puede acabar encima de uno
  if(p.t==='Sz'){for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])for(let k=1;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;if(r<0||c<0||r>=ROWS||c>=COLS)break;const tt=terr(r,c);if(castleOf(tt))break;if(tt==='mount'||tt==='lake'||tt==='barr'||m[r+','+c])continue;out.push({r,x:c})}return out}
  if(p.rs||FLY[p.t]){const L=p.rs?3:FLY[p.t];for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])for(let k=1;k<=L;k++){const r=p.r+dr*k,c=p.x+dc*k;if(r<0||c<0||r>=ROWS||c>=COLS)break;const tt=terr(r,c);if(castleOf(tt))break;if(tt==='mount'||tt==='lake'||tt==='barr'||m[r+','+c])continue;out.push({r,x:c})}return out}
  // Espectro: hasta 3 casillas en línea recta y atraviesa cartas
  if(p.t==='Es'||p.t==='BE'||p.t==='Sm'||p.t==='Nx'){for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])for(let k=1;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;if(!canEnter(p,r,c))break;if(!m[r+','+c])out.push({r,x:c})}return out}
  if(p.t==='Ic')return casMoves(p,b,m);   /* Incursor del Castillo: atraviesa obstáculos (aliados.js) */
  for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    let r=p.r,c=p.x,st=0;
    while(true){
      r+=dr;c+=dc;st++;
      if(!canEnter(p,r,c))break;
      const o=m[r+','+c];
      if(o&&!inSmoke(o))break;   // una carta dentro de un área de humo no bloquea: se puede pasar por encima (no acabar en su casilla)
      if(!o)out.push({r,x:c});
      if(castleOf(terr(r,c))||!(p.t==='G'||p.t==='A'&&st<6||p.t==='D'&&st<3||p.t==='Pf'&&st<4||p.t==='Rg'&&st<2||p.t==='Dr'&&st<3||p.t==='Ax'&&st<2||p.t==='La'&&st<6||(p.t==='Sc'||p.t==='Va'||p.t==='Nb'||p.t==='Kd'||p.t==='De'||p.t==='Ed'||p.t==='Sx')&&st<2||p.t==='Db'&&st<4||MVN[p.t]&&st<MVN[p.t]||p.esc&&st<p.esc||furMv(p,b)>st||p.eq&&st<Math.max(mvBase(p),furMv(p,b))+1))break;
    }
  }
  return out;
}
/* v793 (lo pidió David): Boost (q.eq, Ingeniería Enana) = +1 de movimiento. Casillas que anda una carta sin Boost */
const mvBase=p=>Math.max(p.t==='G'?99:p.t==='A'||p.t==='La'?6:p.t==='Pf'||p.t==='Db'?4:p.t==='D'||p.t==='Dr'?3:['Rg','Ax','Sc','Va','Nb','Kd','De','Ed','Sx'].includes(p.t)?2:MVN[p.t]||1,p.esc||0);
const isEx=t=>t==='B'||EXT.includes(t);
/* desactivador: el D de cada facción y el Incursor del Castillo (Aliados del castillo, aliados.js) */
const DSX=p=>!!p&&(p.t==='D'||p.t==='Ic');
// combate especial: el orbe del rival no se puede atacar mientras viva alguno de sus dragones
const dragonsAlive=(b,col)=>b.some(q=>q.t==='BE'&&q.c===col);
// rivales pegados (delante, detrás o a los lados) a los que puede atacar
function attacks(p,b){
  if(T[p.t].fixed||p.zz||crmNoAtk(p))return[];if(p.t==='Al'&&HP(p)<=3)return[];const m=occ(b),out=[];
  const fire=p.t==='BE'&&typeof S!=='undefined'&&S&&(apOf(S)>=2&&!S.h2||CF(p));
  for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=1;k<=(RANGE[p.t]||(p.t==='R'?3:p.t==='Bm'||p.t==='Sc'||p.t==='Ja'||p.t==='Sx'?3:p.t==='Ma'||p.t==='Cz'||p.t==='Va'||p.t==='Dc'||p.t==='De'||fire?2:1));k++){const r=p.r+dr*k,c=p.x+dc*k;
    if(r<0||c<0||r>=ROWS||c>=COLS)break;const tt=terr(r,c);if(tt==='barr'||tt==='mount'||castleOf(tt))break;
    const o=m[r+','+c];if(o){if(o.c!==p.c){if(o.air||crmUntargetable(p,o,k))break;if((p.t==='D'&&o.t==='F'||DSX(p)&&o.t==='Bo')&&typeof S!=='undefined'&&S&&(S.orb||apOf(S)<2))break;if(o.t==='F'&&dragonsAlive(b,o.c))break;out.push({r:o.r,x:o.x,atk:1,far:k>1});break}}}
  return out;
}
// alcance completo para iluminarlo: sanador (verde, 6 casillas) y arquero / mago (amarillo, en línea recta)
function areaCells(p,n){const out=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const d=Math.abs(r-p.r)+Math.abs(c-p.x),tt=terr(r,c);if(d&&d<=n&&tt!=='barr'&&tt!=='mount'&&!castleOf(tt))out.push([r,c])}return out}
function rangeCells(p,b){const out=[],bad=(r,c)=>{const tt=terr(r,c);return tt==='barr'||tt==='mount'||!!castleOf(tt)};
  if((p.t==='H'||p.t==='Dh'||p.t==='Cu'||p.t==='Rq')&&!b.atkOnly){return squareCells(p,p.t==='Cu'?1:4)}
  if(T[p.t].fixed)return out;const L=RANGE[p.t]||(p.t==='R'?3:p.t==='Bm'||p.t==='Sc'||p.t==='Ja'||p.t==='Sx'?3:p.t==='Ma'||p.t==='Cz'||p.t==='Va'||p.t==='Dc'||p.t==='De'?2:1),m=occ(b);
  for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=1;k<=L;k++){const r=p.r+dr*k,c=p.x+dc*k;if(r<0||c<0||r>=ROWS||c>=COLS||bad(r,c))break;out.push([r,c])}
  return out}
let RNG=null,VPREV=null;
const RNGMAT={};function rngMat(k){if(RNGMAT[k])return RNGMAT[k];const col=k==='v'?new THREE.Color(1,.35,.15):k==='h'?new THREE.Color(.25,1,.45):k==='t'?new THREE.Color(.7,.35,1):k==='c'?new THREE.Color(.2,.9,.9):new THREE.Color(1,.8,.3);
  return RNGMAT[k]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{cT:CARD_T,col:{value:col}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float cT;uniform vec3 col;varying vec2 vU;void main(){vec2 q=min(vU,1.-vU);float d=min(q.x,q.y);float edge=smoothstep(.16,0.,d);float pul=.75+.25*sin(cT*2.4+(vU.x+vU.y)*2.);float a=(edge*.8+.5)*pul;gl_FragColor=vec4(col*a,a);}'})}
// a quién puede curar el sanador: cartas propias heridas hasta 4 casillas (cuadrado, también en diagonal)
function healTargets(p,b){
  if(p.t!=='H'&&p.t!=='Dh'&&p.t!=='Cu'&&p.t!=='Rq')return[];const out=[],hr=p.t==='Cu'?1:4;
  for(const o of b)if(o.c===p.c&&!T[o.t].fixed&&HP(o)<T[o.t].hp&&cheb(o,p)<=hr)out.push({r:o.r,x:o.x,heal:1});
  return out;
}
// Teletransporte del Mago: cambia su sitio con un aliado o un rival a la vista (no el orbe), hasta 4 casillas
function teleTargets(p,b){
  if(p.t!=='Ma')return[];const out=[];if(castleOf(terr(p.r,p.x)))return out;
  for(const q of b){if(q===p||q.t==='F'||cheb(q,p)>3)continue;if(q.c!==p.c&&!q.rv)continue;if(castleOf(terr(q.r,q.x)))continue;out.push({r:q.r,x:q.x,tele:1})}
  return out}
function applyTele(S,id,r,x){
  const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x);
  const last={from:[p.r,p.x],to:[r,x],battle:null,tele:{a:p.t,ac:p.c,b:q.t,bc:q.c}};
  [p.r,p.x,q.r,q.x]=[q.r,q.x,p.r,p.x];p.mv=true;
  const patch=endTurn(S,b,last,[],null,!isFinal(S,2));return spend(S,patch,id,2,['h2','mv'])}
// Resurrección: una vez por partida, devuelve una carta caída junto al Sacerdote/Chamán
function rezCell(h,b){const m=occ(b);let best=null,bd=99;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(m[r+','+c])continue;const t=terr(r,c);if(t==='barr'||t==='mount'||t==='lake')continue;const cs=castleOf(t);if(cs)continue;
    // la más cercana; a igual distancia: delante (hacia el rival) primero, luego a los lados y por último detrás
    const f=h.c==='red'?1:-1,dr=(r-h.r)*f,d=(Math.abs(r-h.r)+Math.abs(c-h.x))*10+(dr>0?0:dr===0?1:2);if(d<bd){bd=d;best=[r,c]}}return best}
function rezList(S,col,h){const seen={},out=[],dc=h&&h.t==='Dc';(S.dead||[]).forEach(d=>{if(d.c===col&&d.t!=='F'&&!seen[d.t]&&(!dc||DRGT.includes(d.t)&&d.t!=='Dc')){seen[d.t]=1;out.push(d.t)}});return out}
function canRez(S,h){return h&&(h.t==='H'||h.t==='Dh'||h.t==='Rq'||h.t==='Ms'||h.t==='Ns'||h.t==='Bk'||h.t==='Re')&&!h.zz&&(apOf(S)>=2&&!S.h2||CF(h)&&!actedOf(S,h.id).h2)&&!(S.rez&&S.rez[h.c])&&rezList(S,h.c,h).length&&rezCell(h,S.board)}
function applyRez(S,hid,t){
  const b=S.board.map(q=>({...q})),h=b.find(q=>q.id===hid),cell=rezCell(h.t==='Rq'&&t!=='Dr'&&b.find(q=>q.c===h.c&&q.t==='Dr')||h,b);
  const dead=[...(S.dead||[])];const i=dead.findIndex(d=>d.c===h.c&&d.t===t);const dsk=i>=0?dead[i].sk:null;if(i>=0)dead.splice(i,1);
  const np={id:h.c[0]+'z'+(S.n||0),c:h.c,t,r:cell[0],x:cell[1],rv:true,mv:true,...(h.t==='Dc'?{hp:Math.floor(T[t].hp/2)}:{}),...(h.t==='Ns'?{tx:1}:{}),...(h.t==='Bk'?{im:1,imN:0}:{}),...(h.t==='Re'?{ev:1,evN:0}:{}),...(dsk||h.sk?{sk:dsk||h.sk}:{}),...(h.my||typeof MYD==='function'&&MYD(h.c)?{my:1}:{})};b.push(np);
  const last={from:[h.r,h.x],to:cell,battle:null,rez:{t,c:h.c,sk:dsk||h.sk||null}};
  const patch=endTurn({...S,dead},b,last,[],null,!isFinal(S,2));patch.rez={...(S.rez||{}),[h.c]:true};return spend(S,patch,hid,2,'h2')}
// Vuelta al Abismo: casillas donde puede aterrizar (libres, a 4 o menos de donde se hundió y no pegadas al orbe rival)
function landCells(S,col){const e=(S.abyss||[]).find(z=>z.p.c===col);if(!e)return[];const m=occ(S.board),orb=S.board.find(q=>q.t==='F'&&q.c!==col),
    ok=(r,c)=>!m[r+','+c]&&!terr(r,c)&&!(orb&&Math.abs(orb.r-r)+Math.abs(orb.x-c)===1),dd=(r,c)=>Math.max(Math.abs(r-e.r),Math.abs(c-e.x)),out=[];
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(ok(r,c)&&dd(r,c)<=3)out.push([r,c]);
  if(!out.length){let best=null,bd=1e9;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(ok(r,c)&&dd(r,c)<bd){bd=dd(r,c);best=[r,c]}if(best)out.push(best)}
  return out}
// aterriza: 2 de daño a los enemigos a 2 casillas o menos; ese turno descansa (no puede moverse, atacar ni usar habilidades)
function applyLand(S,r,x){const ab=(S.abyss||[]).slice(),i=ab.findIndex(z=>z.p.c===S.turn);if(i<0)return{land:null};const e=ab.splice(i,1)[0],b=S.board.map(q=>({...q})),np={...e.p,r,x,zz:1,mv:true,rv:true};delete np.air;b.push(np);
  const AR=[{r,x,txt:'🌀',col:'#b060ff'}],los=[];
  for(const q of b){if(q.c===np.c||T[q.t].fixed||q.air||cheb(q,np)>2)continue;q.hp=Math.max(0,HP(q)-2);q.rv=true;AR.push({r:q.r,x:q.x,txt:'−2',col:'#ff4a3a',dmg:1,dead:q.hp<=0,t:q.t,c:q.c});if(q.hp<=0)los.push(q)}
  const nb=b.filter(q=>!los.includes(q)),dead=[...(S.dead||[]),...los.map(q=>({t:q.t,c:q.ctl?q.ctl.o:q.c,...(q.sk?{sk:q.sk}:{})}))];
  const patch={board:nb,dead,abyss:ab,land:ab.some(z=>z.p.c===S.turn)?S.turn:null,n:(S.n||0)+1,extra:null,last:{from:[r,x],to:[r,x],battle:null,by:S.turn,nl:los.length,castleLost:[],sp:{k:'land',txt:`🌀 ${N(np.t,np.sk||np.c)} sale del abismo: −2 a ${AR.length-1} enemigo${AR.length===2?'':'s'}`},area:AR}};
  const opp=other(S.turn),lo=loses(opp,nb);if(lo){patch.phase='over';patch.winner=S.turn;patch.why=`${CN[opp]} ${lo}`}return patch}
// Llamada del Capitán: trae a un aliado (que se pueda mover) a la casilla libre más cercana
function callTargets(p,b){if(p.t!=='Ca'||!rezCell(p,b))return[];return b.filter(q=>q!==p&&q.c===p.c&&!T[q.t].fixed&&cheb(q,p)>1&&cheb(q,p)<=3).map(q=>({r:q.r,x:q.x,call:1}))}
// ---------- Bruja / Oráculo ----------
// Maldición (enemigo) o Bendición (aliado herido) a 4 casillas o menos; no se acumula
// Bendecir a un aliado maldito le quita la maldición; maldecir a un enemigo bendecido le quita la bendición
// distancia «en cuadrado»: cuenta igual en recto y en diagonal, sin importar lo que haya en medio
const cheb=(a,b)=>Math.max(Math.abs(a.r-b.r),Math.abs(a.x-b.x));
function squareCells(p,n){const out=[];for(let r=Math.max(0,p.r-n);r<=Math.min(ROWS-1,p.r+n);r++)for(let c=Math.max(0,p.x-n);c<=Math.min(COLS-1,p.x+n);c++)if(r!==p.r||c!==p.x)out.push([r,c]);return out}
function hexTargets(p,b){if(p.t!=='Br'&&p.t!=='Dz')return[];return b.filter(q=>q!==p&&!T[q.t].fixed&&cheb(q,p)<=4&&!(q.ec&&q.c!==p.c)&&(q.c!==p.c||q.st==='curse'||q.bl||q.zz||q.mk||q.qm>0&&!SEALED(q)||HP(q)<T[q.t].hp)).map(q=>({r:q.r,x:q.x,hex:1}))}
function applyHex(S,id,r,x){const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x);
  // se acumulan: dos maldiciones = −2 por turno; dos bendiciones = +2. Una contraria la sustituye y empieza en 1
  const prev=q.st,k=q.c===p.c?'bless':'curse';if(k==='bless'){delete q.bl;delete q.zz;delete q.mk;delete q.vn;delete q.pz;clrQm(q)}if(q.st===k)q.stn=(q.stn||1)+1;else{q.st=k;q.stn=1}if(q.st==='bless'&&HP(q)>=T[q.t].hp){delete q.st;delete q.stn}const last={from:[p.r,p.x],to:[r,x],battle:null,hex:{k,t:q.t,c:q.c,bc:p.c,prev,n:q.stn||1}};
  const patch=endTurn(S,b,last,[],null,!isFinal(S,1));return spend(S,patch,id,1,'h1')}
// Revelación: dado 2, 4 o 6 = descubre al enemigo elegido. Salga lo que salga, cura +3 al aliado más debilitado
function revTargets(p,b){if(p.t!=='Br'&&p.t!=='Dz')return[];return b.filter(q=>q.c!==p.c).map(q=>({r:q.r,x:q.x,rev:1}))}
function applyRev(S,id,r,x,die){const b0=S.board.map(q=>({...q})),p=b0.find(q=>q.id===id),q=b0.find(z=>z.r===r&&z.x===x),ok=die%2===0,losers=[];
  if(ok)q.rv=true;
  const hurt=b0.filter(z=>z.c===p.c&&!T[z.t].fixed&&HP(z)<T[z.t].hp).sort((a,z)=>HP(a)-HP(z))[0],area=[];
  if(hurt){const h0=HP(hurt);hurt.hp=Math.min(T[hurt.t].hp,h0+3);area.push({r:hurt.r,x:hurt.x,txt:'+'+(hurt.hp-h0),col:'#5dff8a'})}
  const b=b0.filter(z=>!losers.includes(z));
  const last={from:[p.r,p.x],to:[r,x],battle:null,rev:{ok,die,t:q.t,c:q.c,dead:false,bc:p.c,r,x,nodmg:true},area};
  const patch=endTurn(S,b,last,losers,null,!isFinal(S,2));return spend(S,patch,id,2,'h2')}
// al empezar el turno de 'nx': la maldición quita 1 y la bendición cura 1
function tickStatus(S,patch,nx){const b=patch.board;if(!b||patch.phase==='over')return;const dead=[],fx=[];
  for(const q of b){if(q.ctl&&q.c!==nx){q.ctl={...q.ctl,n:q.ctl.n-1};if(q.ctl.n<=0){q.c=q.ctl.o;delete q.ctl;continue}}
    if(q.c!==nx){delete q.zz;delete q.bf;delete q.bfBl;delete q.bfBy;delete q.bfHp;delete q.nt;delete q.mvd;delete q.esc;delete q.esAl}
    else if(q.st==='bless'&&q.bl){delete q.bl}else if(q.bl>0&&!T[q.t].fixed){q.hp=HP(q)-q.bl;fx.push({r:q.r,x:q.x,v:-q.bl,t:q.t,c:q.c,dead:q.hp<=0,bl:1});if(q.hp<=0)dead.push(q);q.blN=(q.blN||0)+1;if(q.blN>=3){delete q.bl;delete q.blN}}}
  // Fuego Abisal: 1 de daño por carga al empezar el turno de su dueño (sin contagio; solo se quita bendiciendo o limpiando estados)
  for(const q of b){if(q.c!==nx)continue;delete q.air;if(!(q.qm>0)||T[q.t].fixed||dead.includes(q))continue;if(q.st==='bless'){clrQm(q);if(!q.qm)continue}
    q.hp=HP(q)-q.qm;fx.push({r:q.r,x:q.x,v:-q.qm,t:q.t,c:q.c,dead:q.hp<=0,qm:1});if(q.hp<=0)dead.push(q);if(!SEALED(q)){q.qmN=(q.qmN||3)-1;if(q.qmN<=0){delete q.qm;delete q.qmN}}}
  for(const q of b){if(q.mk&&q.c===nx){q.mkN=(q.mkN||0)+1;if(q.mkN>=3){delete q.mk;delete q.mkN}}}
  for(const q of b){if(q.c!==nx)continue;if(q.vn){q.vnN=(q.vnN||0)+1;if(q.vnN>=3){delete q.vn;delete q.vnN}}if(q.tx){q.txN=(q.txN||0)+1;if(q.txN>=3){delete q.tx;delete q.txN}}if(q.br){q.brN=(q.brN||0)+1;if(q.brN>=3){delete q.br;delete q.brN}}}
  for(const q of b){if(!q.st){delete q.sg;delete q.sgN;continue}if(q.c!==nx)continue;
    const n=q.stn||1;const sg=q.st+n;if(q.sg!==sg){q.sg=sg;q.sgN=0}q.sgN++;const ex=q.sgN>=3;if(q.st==='curse'){q.hp=HP(q)-n;fx.push({r:q.r,x:q.x,v:-n,t:q.t,c:q.c,dead:q.hp<=0});if(q.hp<=0&&!dead.includes(q))dead.push(q);if(q.pz){q.pz--;if(!q.pz){delete q.st;delete q.stn;delete q.pz}}}
    else{const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+n);if(q.hp>h0)fx.push({r:q.r,x:q.x,v:q.hp-h0});if(q.hp>=T[q.t].hp){delete q.st;delete q.stn}}
    if(ex&&q.st){delete q.st;delete q.stn;delete q.pz;delete q.sg;delete q.sgN}}
  lopEnd(S,b);albTick(b,nx,fx,dead);furTick(b,nx);crmTick(b,nx,patch.pools||S.pools,fx,dead);casTick(b,nx);
  toxReviveT(b,dead,fx);
  patch.tickFx=fx.length?{n:patch.n||((S.n||0)+1),list:fx}:null;
  {const rx=dead.filter(q=>q.t==='Rx');if(rx.length){const PL={...(patch.pools||S.pools||{})};for(const q of rx)PL[q.r+','+q.x]={k:'acid',c:q.ctl?q.ctl.o:q.c,n:0,hit:{}};patch.pools=PL}}
  if(dead.length){patch.board=b.filter(q=>!dead.includes(q));patch.dead=[...(patch.dead||S.dead||[]),...dead.map(q=>({t:q.t,c:q.ctl?q.ctl.o:q.c,...(q.sk?{sk:q.sk}:{})}))];
    const lo=loses(nx,patch.board);if(lo){patch.phase='over';patch.winner=other(nx);patch.why=`${CN[nx]} ${lo}`}}}
// ---- Pacto de Sangre: habilidades con objetivo (Súcubo, Brujo, Noble, Licántropo híbrido) ----
function spTargets(p,b){if(!p||p.zz)return[];const out=[];
  if(p.t==='Sc')for(const q of b){if(q===p||T[q.t].fixed||cheb(q,p)>4)continue;if(q.c!==p.c||HP(q)<T[q.t].hp||q.st==='curse'||q.bl||q.zz||q.qm>0&&!SEALED(q))out.push({r:q.r,x:q.x,sp:'sucu'})}
  if(p.t==='Bm')for(const q of b){if(q.c!==p.c&&q.mk&&!T[q.t].fixed&&!q.ctl&&cheb(q,p)<=3)out.push({r:q.r,x:q.x,sp:'control'})}
  if(T[p.t].alb||p.t==='G')albTargets(p,b,out);   /* v689: Escolta también del Caballero Blanco/Negro */
  if(T[p.t].tox)toxTargets(p,b,out);
  if(T[p.t].fur)furTargets(p,b,out);
  if(T[p.t].crm)crmTargets(p,b,out);
  if(T[p.t].cas)casTargets(p,b,out);
  if(p.t==='Nb'&&HP(p)>1)for(const q of b){if(q.c===p.c&&!T[q.t].fixed&&cheb(q,p)<=3&&!q.bf)out.push({r:q.r,x:q.x,sp:'sacri'})}
  if(p.t==='Lh'){const m=occ(b);for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){for(let k=2;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;let ok=true;
    for(let j=1;j<k;j++){const rr=p.r+dr*j,cc=p.x+dc*j;if(m[rr+','+cc]||!canEnter(p,rr,cc)){ok=false;break}}if(!ok)break;const q=m[r+','+c];if(q){if(q.c!==p.c&&q.bl>0)out.push({r,x:c,sp:'embiste'});break}}}}
  if(T[p.t].drg||p.t==='D'&&p.sk==='drg'){const m=occ(b),foe=q=>q.c!==p.c&&!q.air,O4=[[1,0],[-1,0],[0,1],[0,-1]],inB=(r,c)=>r>=0&&c>=0&&r<ROWS&&c<COLS;
    // Aliento Abisal: el primer enemigo en una línea recta de 3 casillas marca la dirección
    if(p.t==='Dv')for(const[dr,dc]of O4)for(let k=1;k<=2;k++)/* v821: Aliento a 2 casillas */{const r=p.r+dr*k,c=p.x+dc*k;if(!inB(r,c)||castleOf(terr(r,c)))break;const q=m[r+','+c];if(q&&foe(q)&&!(q.rv&&T[q.t].fixed)){out.push({r,x:c,sp:'aliento'});break}}
      if(p.t==='Dc'){const m2=occ(b);for(const[r,c]of squareCells(p,3)){if(!enaOk(r,c))continue;const o=m2[r+','+c];if(!o||o.c!==p.c&&!T[o.t].fixed&&!o.air)out.push({r,x:c,sp:'dcFuego'})}}   /* v691: Áreas de fuego */
    if(p.t==='Wy'||p.t==='De')for(const t of attacks(p,b)){const q=m[t.r+','+t.x];if(q&&!(q.rv&&T[q.t].fixed))out.push({r:t.r,x:t.x,sp:p.t==='Wy'?'coletazo':'llamarada'})}
    if(p.t==='Ja')for(const q of b)if(foe(q)&&cheb(q,p)<=3&&!(q.rv&&T[q.t].fixed))out.push({r:q.r,x:q.x,sp:'lluviaF'});
    // Carga en Picado: vuela en línea recta (por encima de cartas) hasta quedar pegado a un enemigo a 2-4 casillas
    if(p.t==='Jl')for(const[dr,dc]of O4)for(let k=2;k<=3;k++){const r=p.r+dr*k,c=p.x+dc*k;if(!inB(r,c)||castleOf(terr(r,c)))break;const q=m[r+','+c],lr=r-dr,lc=c-dc;
      if(q&&foe(q)&&!m[lr+','+lc]&&canEnter(p,lr,lc))out.push({r,x:c,sp:'cargaP'})}
    if(p.t==='Ed')for(const q of b)if(q!==p&&q.c===p.c&&!T[q.t].fixed&&!q.gd&&Math.abs(q.r-p.r)+Math.abs(q.x-p.x)===1)out.push({r:q.r,x:q.x,sp:'muro'});
    if(p.t==='Sx'){if(HP(p)>3)for(const q of b)if(q.c===p.c&&DRG(q)&&cheb(q,p)<=3)out.push({r:q.r,x:q.x,sp:'ofrenda'});}}
  return crmFilter(p,b,out)}
const SPC={sucu:[1,'h1'],marca:[2,'h2'],sacri:[2,'h2'],embiste:[2,['h2','atk']]};
const SPD={aliento:[1,'h1'],cenizas:[1,'h1'],dcFuego:[2,'h2'],coletazo:[2,['h2','atk']],llamarada:[2,['h2','atk']],lluviaF:[2,['h2','atk']],cargaP:[1,['h1','atk']],muro:[2,'h2'],ofrenda:[2,'h2'],sello:[2,'h2'],sanarD:[1,'h1'],bendD:[1,'h1']};Object.assign(SPC,SPD);
const SPDT={dcFuego:['🔥 Áreas de fuego','Crea 2 áreas de fuego durante 3 turnos: en esta casilla y en la de detrás (quemadura +2 a cada enemigo que esté dentro, entre o la cruce) · Rango 3'],aliento:['🔥 Aliento Abisal','Línea recta de 2 casillas: 2 de daño a cada enemigo y crea 2 áreas de fuego (quemadura +2, 3 turnos). Sin réplica'],
  coletazo:['🐲 Coletazo','3 de daño al objetivo y a los enemigos de sus lados, y los empuja 1 casilla hacia atrás. Sin réplica'],
  llamarada:['🔥 Llamarada','2 de daño y quemadura 1 al objetivo y a los enemigos de sus lados. Sin réplica'],
  lluviaF:['☄ Lluvia de Fuego','Esta casilla y las 2 de sus lados: daño base y quemadura 1 a cada enemigo'],
  cargaP:['🪽 Carga en Picado','Vuela hasta él y golpea: dado +1 / +2 / +3. Si recorre 3 casillas o más, quemadura 1'],
  muro:['🛡 Muro de Escamas','El siguiente golpe que reciba este aliado lo recibe tu Escudero, con −2 de daño'],
  ofrenda:['🩸 Ofrenda','Tu Cría pierde 3 de vida: este dragón se cura +5 y su siguiente golpe hace +1'],
  sanarD:['✚ Aliento Sanador','Cura +4 de vida a un aliado herido a 4 casillas'],
  bendD:['✨ Bendición Dracónica','Quita TODOS los estados negativos (sangrado, veneno, quemadura…) a un aliado a 4 casillas; si está herido se cura +1 cada turno'],
  sello:['🔒 Sello Abisal','Hasta el final de su próximo turno, su quemadura no se puede quitar (ni con bendición)']};
function spOptD(k,p,q){const[c,m]=SPD[k],cost=`${c} punto${c>1?'s':''} · habilidad ${[].concat(m).includes('h2')?2:1}`;
  if(k==='cenizas')return q.c===p.c?['cenizas','✚ Cenizas','Se cura +4 y se le quita la quemadura',cost]:['cenizas','🔥 Cenizas','Quemadura +1',cost];return[k,...SPDT[k],cost]}
// daño de área de los Dragones: dmg de daño y qn de quemadura a cada enemigo de esas casillas (push = empujarlos)
function drgArea(b,p,cells,dmg,qn,push){const AR=[],los=[];for(const[r,x]of cells){const q=b.find(z=>z.r===r&&z.x===x);if(!q||q.c===p.c||T[q.t].fixed||q.air)continue;q.rv=true;
    const dm=q.t==='Wy'&&dmg?Math.max(0,dmg-1):dmg;if(dm)q.hp=Math.max(0,HP(q)-dm);if(qn&&HP(q)>0)addQm(q,qn);
    if(HP(q)<=0)los.push(q);else if(push){const nr=q.r+push[0],nc=q.x+push[1];if(canEnter(q,nr,nc)&&!b.some(z=>z!==q&&!los.includes(z)&&z.r===nr&&z.x===nc)){q.r=nr;q.x=nc;if(vnStep(q)&&HP(q)<=0)los.push(q);else poolTouch(POOLW,q,[[nr,nc]],AR)}}
    AR.push({r:q.r,x:q.x,txt:(dm?'−'+dm:'')+(qn&&HP(q)>0?' 🔥+'+qn:''),col:'#ff8a2a',dmg:1,dead:HP(q)<=0,t:q.t,c:q.c})}return{AR,los}}
function applySpD(S,id,r,x,k,die){POOLW=poolsCopy(S);
  if(k==='cargaP'){const p0=S.board.find(q=>q.id===id),dr=Math.sign(r-p0.r),dc=Math.sign(x-p0.x),trv=Math.max(Math.abs(r-p0.r),Math.abs(x-p0.x))-1;
    return applyMove({...S,board:S.board.map(q=>q.id===id?{...q,r:r-dr,x:x-dc,mv:true,trv}:q)},id,r,x,'cargaP',die)}
  const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPD[k],nm=z=>N(z.t,z.sk||FV(z.c));let txt='',AR=[],los=[];
  const dir=[Math.sign(r-p.r),Math.sign(x-p.x)],side=dir[0]?[[0,1],[0,-1]]:[[1,0],[-1,0]],tri=()=>[[q.r,q.x],...side.map(([a,c])=>[q.r+a,q.x+c])];
  if(k==='aliento'){const LC=[1,2].map(i=>[p.r+dir[0]*i,p.x+dir[1]*i]);({AR,los}=drgArea(b,p,LC,2,0));const n0=AR.length;POOLW=POOLW||poolsCopy(S);
    for(const[a,c]of LC){if(!enaOk(a,c))continue;const z=b.find(w=>w.r===a&&w.x===c&&!los.includes(w));if(z&&T[z.t].fixed)continue;POOLW[a+','+c]={k:'fire',c:p.c,n:0,hit:{}};AR.push({r:a,x:c,txt:'🔥',col:'#ff8a2a'});if(z&&!z.air&&HP(z)>0)poolTouch(POOLW,z,[[a,c]],AR)}
    txt=`🔥 ${nm(p)}: Aliento Abisal sobre ${n0} enemigo${n0===1?'':'s'} y áreas de fuego`}
  if(k==='coletazo'){({AR,los}=drgArea(b,p,tri(),3,0,dir));txt=`🐲 ${nm(p)}: Coletazo a ${AR.length} enemigo${AR.length===1?'':'s'}`}
  if(k==='llamarada'){({AR,los}=drgArea(b,p,tri(),2,1));txt=`🔥 ${nm(p)}: Llamarada sobre ${AR.length} enemigo${AR.length===1?'':'s'}`}
  if(k==='lluviaF'){({AR,los}=drgArea(b,p,[[q.r,q.x],[q.r,q.x+1],[q.r,q.x-1]],ATK(p.t),1));txt=`☄ ${nm(p)}: Lluvia de Fuego sobre ${AR.length} enemigo${AR.length===1?'':'s'}`}
  if(k==='dcFuego'){POOLW=POOLW||poolsCopy(S);p.rv=true;const dr=Math.sign(r-p.r),dc=Math.sign(x-p.x),okC=([a,c])=>enaOk(a,c)&&!(a===p.r&&c===p.x);
      const sec=[[r+dr,x+dc],[r-dr,x-dc],[r+dc,x-dr],[r-dc,x+dr]].find(okC);AR=[];
      for(const[a,c]of[[r,x],...(sec?[sec]:[])]){POOLW[a+','+c]={k:'fire',c:p.c,n:0,hit:{}};AR.push({r:a,x:c,txt:'🔥',col:'#ff8a2a'});const z=b.find(w=>w.r===a&&w.x===c);if(z&&!z.air)poolTouch(POOLW,z,[[a,c]],AR)}
      txt=`🔥 ${nm(p)} crea 2 áreas de fuego`}
  if(k==='cenizas'){if(q.c===p.c){const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+4);clrQm(q);AR=[{r,x,txt:'+'+(q.hp-h0),col:'#5dff8a'}];txt=`✚ ${nm(p)}: Cenizas curan a ${nm(q)}`}
    else{addQm(q,1);AR=[{r,x,txt:'🔥+1',col:'#ff8a2a',dmg:1}];txt=`🔥 ${nm(p)}: Cenizas abrasan a ${q.rv?nm(q):'una carta oculta'}`}}
  if(k==='sanarD'){const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+4);AR=[{r,x,txt:'+'+(q.hp-h0),col:'#5dff8a'}];txt=`✚ ${nm(p)} sana a ${nm(q)}`}
  if(k==='bendD'){delete q.bl;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}AR=[{r,x,txt:'✨',col:'#ffe27a'}];txt=`✨ ${nm(p)} bendice y limpia a ${nm(q)}`}
  if(k==='muro'){q.gd=p.id;AR=[{r,x,txt:'🛡',col:'#ffd25a'}];txt=`🛡 ${nm(p)} protege a ${nm(q)} con su Muro de Escamas`}
  if(k==='ofrenda'){p.hp=HP(p)-3;const h0=HP(q);q.hp=Math.min(T[q.t].hp,h0+5);q.ob=1;AR=[{r:p.r,x:p.x,txt:'−3',col:'#ff4a3a',dmg:1},{r,x,txt:'+'+(q.hp-h0)+' ⚔+1',col:'#5dff8a'}];txt=`🩸 ${nm(p)} ofrenda su sangre a ${nm(q)}`}
  if(k==='sello'){q.slT=(S.tn||0)+1;AR=[{r,x,txt:'🔒',col:'#c060ff'}];txt=`🔒 ${nm(p)} sella la quemadura de ${q.rv?nm(q):'una carta oculta'}`}
  const nb=b.filter(z=>!los.includes(z)),last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt},area:AR};
  const patch=endTurn(S,nb,last,los,null,!isFinal(S,cost));if(POOLW){patch.pools=POOLW;POOLW=null}return spend(S,patch,id,cost,mark)}
function spOk(S,p,k){if(k==='cbEscolta'&&(p.mvd||p.esAl))return false;const ac=actedOf(S,p.id),ap=apOf(S),[c,m]=SPC[k],ms=[].concat(m),cf=CF(p);if(ap<c&&!cf)return false;if(ms.includes('h1')&&ac.h1)return false;if(ms.includes('h2')&&(cf?ac.h2:S.h2))return false;if(ms.includes('atk')&&ac.atk)return false;return true}
function spOpt(k,p,q){if(SPF[k])return spOptF(k,p,q);if(SPD[k])return spOptD(k,p,q);if(SPA[k])return spOptA(k,p,q);if(SPT[k])return spOptT(k,p,q);if(k==='sucu')return q.c!==p.c?['sucu','🩸 Sangrado','El objetivo pierde 1 de vida al empezar cada turno suyo (se acumula)','1 punto · habilidad 1']:['sucu','✚ Bendición','Se cura +1 cada turno y se le quitan los estados negativos','1 punto · habilidad 1'];
  if(k==='marca')return['marca','🧠 Marca y control mental',T[q.t].fixed?'Lo marca (no se puede controlar)':'Lo marca y tira el dado: con 1, 3 o 6 controlas esta carta este turno y el siguiente (puede atacar a sus aliados)','2 puntos · habilidad 2'];
  if(k==='sacri')return['sacri','🩸 Sacrificio',`Tu Noble pierde ${Math.floor(HP(p)/2)} de vida y ${q===p?'él':'este aliado'} hace +2 de daño y sangrado +2 este turno. Si mata, el Noble se cura al máximo`,'2 puntos · habilidad 2'];
  return['embiste','🐺 Carga','Salta junto a él, golpea con +3 y le quita el sangrado','2 puntos · habilidad 2']}
function applySp(S,id,r,x,k,die){
  if(SPF[k])return applySpF(S,id,r,x,k,die);
  if(SPD[k])return applySpD(S,id,r,x,k,die);
  if(SPA[k])return applySpA(S,id,r,x,k,die);
  if(SPT[k])return applySpT(S,id,r,x,k,die);
  if(k==='embiste'){const p0=S.board.find(q=>q.id===id),dr=Math.sign(r-p0.r),dc=Math.sign(x-p0.x);return applyMove({...S,board:S.board.map(q=>q.id===id?{...q,r:r-dr,x:x-dc,mv:true}:q)},id,r,x,'embiste',0)}
  const b=S.board.map(q=>({...q})),p=b.find(q=>q.id===id),q=b.find(z=>z.r===r&&z.x===x),[cost,mark]=SPC[k],nm=z=>N(z.t,z.sk||FV(z.c));let txt='';
  if(k==='sucu'){if(q.c!==p.c){addBl(q,1);txt=`🩸 ${nm(p)} hace sangrar a ${q.rv||q.c===viewer()?nm(q):'una carta oculta'}`}
    else{delete q.bl;delete q.zz;delete q.mk;delete q.vn;clrQm(q);if(q.st==='curse'){delete q.st;delete q.stn;delete q.pz}if(HP(q)<T[q.t].hp){q.stn=q.st==='bless'?(q.stn||1)+1:1;q.st='bless'}txt=`✚ ${nm(p)} bendice y limpia a ${nm(q)}`}}
  if(k==='marca'){q.mk=1;q.mkN=0;const who=q.rv||q.c===viewer()?nm(q):'una carta oculta';if(!T[q.t].fixed&&[1,3,6].includes(die)){const qn=nm(q);q.ctl={o:q.c,n:2};q.c=p.c;q.rv=true;txt=`🧠 ${nm(p)} marca a ${qn} y (dado ${die}) ¡TOMA SU CONTROL este turno y el siguiente!`}else txt=`🎯 ${nm(p)} marca a ${who} (dado ${die}: no consigue controlarla)`}
  if(k==='sacri'){const lost=Math.floor(HP(p)/2);p.hp=HP(p)-lost;q.bf=2;q.bfBl=2;q.bfBy=p.id;q.bfHp=lost;txt=`🩸 ${nm(p)} se sacrifica (−${lost}): ${q===p?'él':nm(q)} hace +2 y sangrado +2 este turno`}
  const last={from:[p.r,p.x],to:[r,x],battle:null,sp:{k,txt},area:k==='sucu'?[q.c!==p.c?{r,x,txt:'🩸+1',col:'#ff2a4a',dmg:1}:{r,x,txt:'✚',col:'#5dff8a'}]:k==='marca'?[{r,x,txt:q.ctl?'🧠':'🎯',col:'#c060ff'}]:k==='sacri'?[{r:p.r,x:p.x,txt:'−'+(q.bfHp||0),col:'#ff4a3a',dmg:1},{r,x,txt:'+2 ⚔🩸',col:'#ffb020'}]:[]};const patch=endTurn(S,b,last,[],null,!isFinal(S,cost));return spend(S,patch,id,cost,mark)}


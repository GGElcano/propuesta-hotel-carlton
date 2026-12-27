import {Vuelta} from './vuelta.js';
import {HAY,PISOS,FRANJAS,CAJA,TEJADO,PATIO} from './datos.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],B=document.body;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),u=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,RAD=Math.PI/180;
const lig=k=>k*k*(3-2*k),sal=k=>1-(1-k)**4,vaiven=k=>k<.5?4*k**3:1-(-2*k+2)**3/2,giro=d=>(d+Math.PI*5)%(Math.PI*2)-Math.PI;
let quieto=document.documentElement.classList.contains('quieto');const espera=ms=>new Promise(r=>setTimeout(r,quieto?0:ms));                 // solo si lo pide con el boton: la preferencia del sistema no frena nada
const mqChico=matchMedia('(max-aspect-ratio:1/1),(max-width:900px) and (min-height:501px)'),chico=()=>mqChico.matches,enPie=()=>innerWidth<innerHeight;
const MOVIL=Math.min(screen.width,screen.height)<700,ruta=n=>`img/${n}${MOVIL?'_m':''}.webp`,W0=1920,H0=1080,cabe=()=>$('#cab').offsetHeight;

// ---------- el hotel ----------
const NB='\u00a0',PLANTAS={6:'Suite Imperial',5:'Dobles',4:'Dobles y superiores',3:'Dobles y superiores',2:'Dobles y superiores',1:'Dobles',0:'Vestíbulo'};
const SALAS={
  vestibulo:{ruta:'vestibulo',nombre:'El vestíbulo'},
  doble:{ruta:'doble',nombre:'Habitación doble',corto:'Doble',la:'la habitación doble',precio:294},
  superior:{ruta:'superior',nombre:'Doble superior',corto:'Doble superior',la:'la doble superior',precio:344},
  junior:{ruta:'junior',nombre:'Júnior suite',corto:'Júnior suite',la:'la júnior suite'},
  imperial:{ruta:'suite',nombre:'Suite Imperial',corto:'Suite Imperial',la:'la Suite Imperial'}
};
const FECHA='Precio en hotelcarlton.es para el 14 de mayo de 2027, visto el 22 de diciembre de 2026.';
const DONDE={izq:'a la calle Elcano',der:'a la calle',plaza:'a la plaza',patio:'al patio'};
// cada vuelta de 360: lo mas bajo y lo mas alto que trae la imagen, de donde a donde gira sola al entrar ([ordenador],[movil]) y a que altura mira
const VISTA={
  vestibulo:{lat:[-55,80],giro:[[0,-.62],[0,-.5]],c:.07},
  hall:{lat:[-55,80],giro:[[-2.3,-1.5],[-2.1,-1.62]],c:.03},
  doble:{giro:[[-.22,.3],[-.46,.62]]},
  interior:{giro:[[-.3,.3],[-.5,.62]]},
  superior:{giro:[[-.3,.26],[-.36,.66]]},
  junior:{giro:[[-.34,.3],[-.42,.66]]},
  dormitorio:{giro:[[.3,-.12],[.4,-.36]]},
  imperial:{giro:[[.34,-.14],[.46,-.36]]},
  bano_doble:{giro:[[-.2,.3],[-.1,.4]],c:-.1},
  bano_superior:{giro:[[-.2,.3],[-.1,.4]],c:-.1},
  bano_interior:{giro:[[-.2,.3],[-.1,.4]],c:-.1},
  ventana:{giro:[[-.03,-.03],[0,0]],c:-.03}
};
const VIDRIERA=.892,COMPARA=[.32,.62];                                               // a que altura queda la vidriera desde la rotonda
// lo que se puede pulsar dentro de cada vuelta. va: a que otra vuelta lleva; llega: [mirada,altura] al llegar y sigue: hacia donde gira despues ([ordenador,movil] si no es lo mismo); ms: cuanto tarda ese giro
const SITIOS={
  vestibulo:[{g:Math.PI,c:-.05,txt:'Recepción',va:'hall',llega:[Math.PI,0],sigue:[-1.55,-1.67],ms:5000},{g:0,c:VIDRIERA,txt:'Subir a las habitaciones',ir:'plantas'}],
  hall:[{g:0,c:-.02,txt:'La vidriera',va:'vestibulo',llega:[0,.1],sigue:-.6}],
  imperial:[{g:-19*RAD,c:-3*RAD,txt:'Asomarse a la plaza',va:'ventana',llega:[-.03,-.03]}],
  junior:[{g:-103.6*RAD,c:-4*RAD,txt:'El dormitorio',va:'dormitorio',llega:[-.52,-.05],sigue:-.04}],
  dormitorio:[{g:94.1*RAD,c:-4*RAD,txt:'El salón',va:'junior',llega:[.35,-.05],sigue:-.2}],
  doble:[{g:144.7*RAD,c:-4*RAD,txt:'El baño',va:'bano_doble',llega:[.04,-.05],sigue:.34}],
  interior:[{g:144.7*RAD,c:-4*RAD,txt:'El baño',va:'bano_interior',llega:[.04,-.05],sigue:.34}],
  superior:[{g:171*RAD,c:-4*RAD,txt:'El baño',va:'bano_superior',llega:[.35,-.05],sigue:-.05}],
  bano_doble:[{g:-163.2*RAD,c:-5*RAD,txt:'La habitación',va:'doble',llega:[-.45,-.05],sigue:.3}],
  bano_interior:[{g:-163.2*RAD,c:-5*RAD,txt:'La habitación',va:'interior',llega:[-.45,-.05],sigue:.3}],
  bano_superior:[{g:-163.2*RAD,c:-5*RAD,txt:'La habitación',va:'superior',llega:[-.2,-.05],sigue:.3}],
  ventana:[]
};
const VUELTA={hall:'vestibulo',vestibulo:'hall',junior:'dormitorio',dormitorio:'junior',imperial:'ventana',ventana:'imperial'};
const est={etapa:'portada',f:null,sala:null,punto:null,lado:null,luz:'dia',compara:false},euros=n=>n+NB+'€',cifra=n=>`<i class="y">${n}</i>`;
const tipoEn=(f,z)=>z.t==='superior'&&(+f===1||+f===5)?'doble':z.t;                 // las superiores estan en la 2, la 3 y la 4
const cuarto_=()=>est.sala==='doble'&&est.lado==='patio'?'interior':est.sala,cual=()=>est.punto||cuarto_();
const hay360=(n,l=est.luz)=>HAY.has(`pano_${n}_${l}`),trae360=(n,l=est.luz)=>hay360(n,l)?vu.carga(ruta(`pano_${n}_${l}`),VISTA[n].lat):Promise.reject(new Error('no está '+n+' '+l));
let turno=0;

// ---------- imagenes ----------
const imgs=new Map(),calla=p=>p.catch(()=>{});
function traeUrl(k){if(!imgs.has(k)){const i=new Image();i.src=k;const p=i.decode().then(()=>i);p.catch(()=>imgs.delete(k));imgs.set(k,p)}return imgs.get(k)}
const aer=n=>est.luz==='noche'&&HAY.has(n+'_noche')?n+'_noche':n,trae=n=>traeUrl(ruta(aer(n))),plaza=l=>`img/portada_${l}${enPie()?'_m':''}.webp`,deVuelo=()=>`vid/entrada_${est.luz}${enPie()?'_m':''}.mp4`;
let avisoT=0;function aviso(t,ms=2600){const a=$('#aviso');clearTimeout(avisoT);if(!t){a.classList.remove('si');return}a.textContent=t;a.classList.add('si');avisoT=setTimeout(()=>a.classList.remove('si'),ms)}
const velo=(si,ms=320)=>{const e=$('#velo');e.style.transitionDuration=ms+'ms';e.classList.toggle('si',si);return espera(ms)};

// ---------- portada: dibujo a pluma y despues color ----------
const lp=$('#pluma'),cx=lp.getContext('2d');let pie=null,dibujada=false;
const azar=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function trazosListos(j){                                                            // primero lo de alrededor de la puerta y despues hacia fuera
  const R=azar(7),[a,b]=j.c;return{k:j.k,t:j.t.map(o=>{const g=o[0],l=o[1],p=o.slice(2),n=p.length/2;let x=0,y=0;for(let i=0;i<n;i++){x+=p[2*i];y+=p[2*i+1]}const d=Math.hypot((x/n-a)*.9,(y/n-b)*1.05)/1150;return{g,l,p,h:0,t0:.12+.62*cl(d)**.85+R()*.1+[.03,-.03,-.09,.05][g],du:cl(l/900,.035,.16),a:.62+R()*.38}})};
}
const TINTA=['88,73,56','52,42,32','34,27,20','70,58,45'],PESO=[.72,.9,1,.62],GRUESO=[1.05,1.5,2.3,.8];
function tramo(o,a,b){                                                              // de un trazo, solo lo que va de la medida a hasta la b
  const p=o.p;let L=0,on=false;cx.strokeStyle=`rgba(${TINTA[o.g]},${PESO[o.g]*o.a})`;cx.lineWidth=GRUESO[o.g];cx.beginPath();
  for(let i=2;i<p.length;i+=2){const l=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])||1e-6,q0=(a-L)/l,q1=(b-L)/l;if(q1<=0)break;if(q0<1){if(!on){const k=cl(q0);cx.moveTo(mix(p[i-2],p[i],k),mix(p[i-1],p[i+1],k));on=true}const k=cl(q1);cx.lineTo(mix(p[i-2],p[i],k),mix(p[i-1],p[i+1],k))}L+=l}
  if(on)cx.stroke();
}
function papel(){pie=enPie();lp.width=pie?1080:1920;lp.height=pie?1440:1080}         // tumbado, 16:9; de pie, 3:4
async function portadaColor(){const p=enPie(),im=await traeUrl(plaza('dia'));if(p!==enPie())return;if(p!==pie)papel();cx.drawImage(im,0,0,lp.width,lp.height);B.classList.add('color');dibujada=true;if(HAY.has('portada_noche')){const n=$('#noche'),r=plaza('noche');if(!n.src.endsWith(r))n.src=r}}
async function portadaEmpieza(rapida){
  papel();if(rapida||quieto)return portadaColor();
  const c=new AbortController();let salta=false;for(const e of['pointerdown','keydown'])addEventListener(e,()=>salta=true,{once:true,signal:c.signal});
  try{
    const s=pie?'_m':'',W=lp.width,H=lp.height,[im,j,m]=await Promise.all([traeUrl(plaza('dia')),fetch(`trazos${s}.json`).then(r=>r.json()),fetch(`mapa${s}.png`).then(r=>r.blob()).then(createImageBitmap)]);
    const T=trazosListos(j),aux=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e.getContext('2d',{willReadFrequently:w<900})},mx=aux(m.width,m.height),ox=aux(W,H);mx.drawImage(m,0,0);
    const d=mx.getImageData(0,0,m.width,m.height).data,N=m.width*m.height,M=new Float32Array(N);for(let i=0;i<N;i++)M[i]=(d[4*i]*256+d[4*i+1])/65535;
    const sello=mx.createImageData(m.width,m.height);cx.fillStyle='#efe8db';cx.fillRect(0,0,W,H);cx.lineCap='butt';cx.lineJoin='round';let kv=0;const t0=performance.now();
    await new Promise(r=>{const paso=()=>{
      if(salta||lp.width!==W||location.hash.length>1&&location.hash!=='#inicio')return r();const t=(performance.now()-t0)/1e3,k=mix(.13,1.02,u(t,0,2.5));
      T.k.forEach((s,i)=>{const a=lig(u(kv,i*.022,.2+i*.03)),b=lig(u(k,i*.022,.2+i*.03));if(b>a){cx.strokeStyle='rgba(160,122,53,.34)';cx.lineWidth=1;cx.beginPath();cx.moveTo(mix(s[0],s[2],a),mix(s[1],s[3],a));cx.lineTo(mix(s[0],s[2],b),mix(s[1],s[3],b));cx.stroke()}});
      for(const o of T.t){if(o.h>=1)continue;const q=cl((k-o.t0)/o.du);if(q>o.h){tramo(o,o.h*o.l,q>=1?1e9:q*o.l);o.h=q}}kv=k;
      const v=u(t,2.0,3.5);if(v>0){const w=v*v*(3-2*v),s=.055,a=sello.data;for(let i=0;i<N;i++){const z=(w*(1+s)-M[i])/s;a[4*i+3]=z<=0?0:z>=1?255:255*z*z*(3-2*z)}mx.putImageData(sello,0,0);ox.globalCompositeOperation='source-over';ox.clearRect(0,0,W,H);ox.drawImage(im,0,0,W,H);ox.globalCompositeOperation='destination-in';ox.imageSmoothingQuality='high';ox.drawImage(mx.canvas,0,0,W,H);cx.drawImage(ox.canvas,0,0)}
      if(t>2.7)B.classList.add('color');if(t>=3.55)return r();requestAnimationFrame(paso)};requestAnimationFrame(paso)});
  }catch(e){console.warn('sin dibujo',e)}
  c.abort();await portadaColor();
}

// ---------- la mesa: el hotel visto desde arriba, que se abre por plantas ----------
const mesa=$('#mesa'),base=$('#base'),tapa=$('#tapa'),entero=$('#entero'),zonas=$('#zonas'),nota=$('#nota');
const mt={x:0,y:0,s:1};let abierta=null,cerca=null,cartas=[],punteria=null;
const caja=p=>{const x=p.map(q=>q[0]),y=p.map(q=>q[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]},centro=p=>[p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length];
const BLOQUE=Object.fromEntries(Object.entries(PISOS).map(([f,L])=>[f,caja(L.flatMap(z=>z.p))]));
const alto=()=>est.etapa==='planta'?$('#tipos').offsetHeight+$('#plantas').offsetHeight:$('#plantas').offsetHeight;
function coloca(){                                                                  // agranda el hotel todo lo que cabe en el hueco libre, sin enseñar el borde de la imagen
  const W=innerWidth,H=innerHeight,ch=chico(),cab=cabe();
  if(est.etapa==='plantas'||est.etapa==='planta'||est.etapa==='portada'||est.etapa==='vuelo'){
    const una=est.etapa==='planta'&&est.f,c=una?BLOQUE[est.f]:CAJA,pie=ch?H-alto()+20:H,x1=ch?W:$(una?'#tipos':'#plantas').offsetLeft-16;
    const s=Math.max(W/W0,(pie-cab)/H0,Math.min(ch?2:1.7,Math.min(x1/(c[2]-c[0]),(pie-cab)/(c[3]-c[1]))*(una?.93:.97)));
    Object.assign(mt,{s,x:cl(x1/2-(c[0]+c[2])/2*s,W-W0*s,0),y:cl((cab+pie)/2-(c[1]+c[3])/2*s,pie-H0*s,cab)});
  }
  mesa.style.width=W0+'px';mesa.style.height=H0+'px';mueve(cerca);
  const p=ch&&est.etapa==='portada'?$('#portada').offsetHeight:0;$('#plaza').style.height=$('#vuelo').style.height=p?`${H-p+24}px`:'';
}
function mueve(q,k=3.6){                                                            // q=[x,y] del plano: acercarse a ese punto
  cerca=q||null;const s=mt.s*(q?k:1),W=innerWidth,H=innerHeight,x=q?cl(W/2-q[0]*s,W-W0*s,0):mt.x,y=q?cl(H*.48-q[1]*s,H-H0*s,cabe()):mt.y;mesa.style.transform=`translate(${x}px,${y}px) scale(${s})`;
}
const viaja=(ms,curva='cubic-bezier(.45,.03,.2,1)',op=450)=>{mesa.style.transition=`opacity ${op}ms,transform ${ms}ms ${curva}`};
const NSV='http://www.w3.org/2000/svg';
function poligono(p,etiqueta,clase=''){const e=document.createElementNS(NSV,'polygon');e.setAttribute('points',p.map(q=>q.join()).join(' '));if(clase)e.setAttribute('class',clase);e.setAttribute('vector-effect','non-scaling-stroke');if(etiqueta){e.setAttribute('role','button');e.setAttribute('tabindex','0');e.setAttribute('aria-label',etiqueta)}zonas.append(e);return e}
const tecla=fn=>k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();fn()}};
function rotulo(html,p){if(!html){nota.classList.remove('si');return}nota.innerHTML=html;const x=mt.x+p[0]*mt.s,y=mt.y+p[1]*mt.s,w=nota.offsetWidth,b=$('#volver').getBoundingClientRect(),ny=Math.max(cabe()+10,y-58),nx=cl(x-w/2,12,innerWidth-w-12);nota.style.transform=`translate(${est.etapa==='planta'&&ny<b.bottom+6?Math.max(nx,b.right+10):nx}px,${ny}px)`;nota.classList.add('si')}
function pintaFranjas(){
  zonas.replaceChildren();zonas.setAttribute('class','');zonas.onclick=null;rotulo();
  for(const f of Object.keys(PLANTAS)){const e=poligono(FRANJAS[f],+f?`Planta ${f}, ${PLANTAS[f].toLowerCase()}`:'Vestíbulo'),b=$(`#ascensor [data-f="${f}"]`),on=()=>{e.classList.add('si');b.classList.add('si')},off=()=>{e.classList.remove('si');b.classList.remove('si')};
    e.onpointerenter=e.onfocus=b.onpointerenter=b.onfocus=on;e.onpointerleave=e.onblur=b.onpointerleave=b.onblur=off;e.onclick=()=>irPlanta(f);e.onkeydown=tecla(()=>irPlanta(f))}
}
const clase=(f,z)=>{const t=tipoEn(f,z);return t==='doble'&&z.l==='patio'?'patio':t},NOMBRE={doble:'Doble, a la calle',patio:'Doble, al patio',superior:'Doble superior',junior:'Júnior suite, a la plaza'},cuesta=t=>SALAS[t].precio?` <b>${euros(SALAS[t].precio)}</b>`:'';
function pintaCuartos(f){
  zonas.replaceChildren();zonas.setAttribute('class','cuartos');rotulo();cartas=[];
  for(const z of PISOS[f]){const t=tipoEn(f,z),txt=`${SALAS[t].corto}, ${DONDE[z.l]}`,c=centro(z.p),e=poligono(z.p,txt+(SALAS[t].precio?`. ${euros(SALAS[t].precio)} la noche`:''),z.l),q=[c[0],Math.min(...z.p.map(v=>v[1]))];
    const on=()=>{e.classList.add('si');zonas.append(e);rotulo(txt+cuesta(t),q)},off=()=>{e.classList.remove('si');rotulo()},ve=()=>{punteria=c;location.hash=`${t}-${f}-${z.l}`};
    e.onpointerenter=v=>{if(v.pointerType==='mouse'&&!e.classList.contains('si'))on()};e.onpointerleave=off;e.onfocus=()=>{if(!e.classList.contains('si')){e.classList.add('si');rotulo(txt+cuesta(t),q)}};e.onblur=off;e.onclick=v=>{v.stopPropagation();ve()};e.onkeydown=tecla(ve);cartas.push({t,k:clase(f,z),e,c,ve})}
  zonas.onclick=v=>{const r=zonas.getBoundingClientRect(),x=(v.clientX-r.left)/r.width*W0,y=(v.clientY-r.top)/r.height*H0,m=cartas.map(l=>[Math.hypot(l.c[0]-x,l.c[1]-y)*mt.s,l]).sort((a,b)=>a[0]-b[0])[0];if(m&&m[0]<36)m[1].ve()};
}
function fichaPlanta(f){                                                            // lo que hay en esta planta
  const tt=$('#tipos'),orden=Object.keys(NOMBRE),hay=[...new Set(PISOS[f].map(z=>clase(f,z)))].sort((a,b)=>orden.indexOf(a)-orden.indexOf(b));$('h2',tt).innerHTML='Planta '+cifra(f);$('p',tt).textContent=(matchMedia('(hover:none)').matches?'Toca':'Pulsa')+' una habitación del plano para entrar.';
  $('ul',tt).replaceChildren(...hay.map(k=>{const li=document.createElement('li'),b=document.createElement('button');b.innerHTML=NOMBRE[k]+cuesta(k==='patio'?'doble':k);const mias=()=>cartas.filter(l=>l.k===k),marca=si=>()=>mias().forEach(l=>l.e.classList.toggle('si',si));b.onpointerenter=marca(true);b.onpointerleave=marca(false);b.type='button';b.onfocus=b.onpointerenter;b.onblur=b.onpointerleave;b.onclick=()=>{const m=mias();b.onpointerleave();(m[Math.min(2,m.length-1)])?.ve()};li.append(b);return li}));
}
const irPlanta=f=>{if(+f===6){punteria=centro(FRANJAS[6].slice(1,-1));location.hash='suite-6'}else location.hash=+f?'planta-'+f:'vestibulo'};
async function cierra(t){                                                          // baja la tapa y deja el hotel entero
  if(abierta===null)return;zonas.replaceChildren();rotulo();tapa.style.transition='transform .55s cubic-bezier(.3,.6,.3,1),opacity .16s';tapa.style.opacity=1;tapa.style.transform='';await espera(550);if(t!==turno)return;entero.classList.remove('no');abierta=null;await espera(120);
}
async function viste(t){                                                            // pone el hotel de dia o de noche; si se esta viendo, funde de uno a otro sin moverlo
  const tarda=setTimeout(()=>aviso(est.luz==='noche'?'Encendiendo las luces…':'Se hace de día…',9e3),500);let L;
  try{L=await Promise.all(['hotel',...(abierta===null?[]:['base'+abierta,'tapa'+abierta])].map(trae))}finally{clearTimeout(tarda);if(/^(Encendiendo|Se hace)/.test($('#aviso').textContent))aviso()}
  if(t!==turno)return false;if(entero.src===L[0].src)return true;const T=[entero,base,tapa].slice(0,L.length);let de=null;
  if(entero.src&&mesa.classList.contains('si')&&!quieto){de=(abierta===null?entero:base).cloneNode();de.removeAttribute('id');de.alt='';de.className='antes';zonas.before(de);await calla(de.decode())}
  T.forEach((e,i)=>e.src=L[i].src);await Promise.all(T.map(e=>calla(e.decode())));if(de){const a=de.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease'}),f=()=>de.remove();a.finished.then(f,f);setTimeout(f,1100)}
  return t===turno;
}
async function abre(f,t){
  const[b,p]=await Promise.all([trae('base'+f),trae('tapa'+f)]);if(t!==turno)return false;if(abierta===f)return true;await cierra(t);if(t!==turno)return false;
  base.src=b.src;tapa.src=p.src;tapa.style.transition='none';tapa.style.transform='';tapa.style.opacity=1;await Promise.all([base.decode(),tapa.decode()].map(calla));if(t!==turno)return false;
  tapa.offsetWidth;entero.classList.add('no');abierta=f;await espera(110);if(t!==turno)return false;
  tapa.style.transition='transform 1.05s cubic-bezier(.62,.02,.35,1),opacity .34s .66s';tapa.style.transform='translateY(-820px) scale(1.04)';tapa.style.transformOrigin='36% 60%';tapa.style.opacity=0;await espera(900);return t===turno;
}

// ---------- dentro: mirar alrededor ----------
const lienzo=$('#cuarto');let vu=null;try{vu=new Vuelta(lienzo)}catch(e){console.warn(e)}
const cam={g:0,c:-.05,vg:0,vc:0,z:1,fz:1},v={A:null,B:null,mezcla:0,corte:-1,fija:null};let sucio=true,cen=null,clavada=false,agarre=null,paseo=0,antes=0,vistas=0;
const movs=new Map();function anima(k,a,b,ms,fn,cv=lig){movs.get(k)?.r();return new Promise(r=>movs.set(k,{a,b,t:performance.now(),d:quieto?1:ms,fn,cv,r}))}
const apertura0=()=>{const a=innerWidth/innerHeight,h=(a>1.1?84:62)*RAD;return cl(2*Math.atan(Math.tan(h/2)/a),.7,1.4)},apertura=()=>apertura0()*cam.z*cam.fz;
const apVuelo=()=>{const p=enPie(),k=Math.max(innerWidth/(p?900:1600),innerHeight/(p?1200:900));return 2*Math.atan(innerHeight/2/(800*k))};   // la lente con la que acaba el video de la entrada
const punto0=()=>est.compara||est.sube?[.5,.5]:chico()?[.5,(cabe()+(innerHeight-$('#ficha').offsetHeight-52))/2/innerHeight]:[.5+($('#ficha').offsetWidth+32)/innerWidth*.3,.52];
// el centro de la vista va detras de su sitio con suavidad (cambia al abrir o cerrar la comparacion y con el tamano de la ficha)
const cenv=[0,0];function centra(dt){
  if(clavada){cen=[.5,.5];cenv[0]=cenv[1]=0;return}const q=punto0();if(!cen){cen=q;cenv[0]=cenv[1]=0;sucio=true;return}
  const a=q[0]-cen[0],b=q[1]-cen[1];if(!a&&!b)return;sucio=true;
  if(quieto||Math.abs(a)+Math.abs(b)<4e-4&&Math.abs(cenv[0])+Math.abs(cenv[1])<2e-6){cen=q;cenv[0]=cenv[1]=0;return}
  const w=.0065,x=w*dt,e=1/(1+x+.48*x*x+.235*x**3);cen=cen.map((c,i)=>{const d=c-q[i],k=(cenv[i]+w*d)*dt;cenv[i]=(cenv[i]-w*k)*e;return q[i]+(d+k)*e});   // muelle sin rebote: coge velocidad poco a poco, sin golpe al soltar el vuelo
}
// al cambiar de sitio, lo que se va se queda mirando a donde miraba mientras entra lo nuevo
function sujeta(){if(v.B&&v.corte<0&&v.mezcla>.5){v.A=v.B;v.B=null;v.fija=null}if(!v.fija)v.fija={g:cam.g,c:cam.c,ap:apertura(),vg:cam.vg||ritmo()}}
const ritmo=()=>{if(!paseo||agarre)return 0;const p=(performance.now()-paseo.t)/paseo.d;return p>0&&p<1?(paseo.b-paseo.a)*6*p*(1-p)/paseo.d:0};              // a que velocidad gira ahora el paseo (radianes por milesima)
function limita(){                                                                  // no se puede mirar mas alla de lo que trae la imagen
  const L=v.B&&v.mezcla>.02||!v.A?v.B||v.A:v.A,lat=L?L.lat:[-1.04,1.04],q=2*Math.tan(apertura()/2),hi=lat[1]-.01-Math.atan(q*cen[1]),lo=lat[0]+.01+Math.atan(q*(1-cen[1]));
  cam.c=lo>hi?(lo+hi)/2:cl(cam.c,lo,hi);cam.g=giro(cam.g);
}
function puntos(){
  const L=est.etapa==='dentro'&&!est.compara?(SITIOS[cual()]||[]).filter(s=>s.ir||hay360(s.va)):[];
  $('#puntos').replaceChildren(...L.map(s=>{const b=document.createElement('button');b.type='button';b.textContent=s.txt;b.onclick=()=>{if(s.ir)location.hash=s.ir;else cambiaPunto(s.va)};b.s=s;return b}));sucio=true;
}
function proyecta(gh,ch){const X=Math.sin(gh)*Math.cos(ch),Y=Math.sin(ch),Z=Math.cos(gh)*Math.cos(ch),x=X*Math.cos(cam.g)-Z*Math.sin(cam.g),z1=X*Math.sin(cam.g)+Z*Math.cos(cam.g),y=Y*Math.cos(cam.c)-z1*Math.sin(cam.c),z=Y*Math.sin(cam.c)+z1*Math.cos(cam.c);if(z<.15)return null;const t=Math.tan(apertura()/2),[a,b]=cen;return[(a+x/z/(2*t*innerWidth/innerHeight))*innerWidth,(b-y/z/(2*t))*innerHeight]}
function cuadro(t){
  const dt=Math.min(50,t-antes);antes=t;for(const[k,m]of[...movs]){const p=cl((t-m.t)/m.d);m.fn(m.a+(m.b-m.a)*m.cv(p));sucio=true;if(p>=1&&movs.get(k)===m){movs.delete(k);m.r()}}
  if(est.etapa==='dentro'&&vu){
    if(paseo&&!agarre){const p=(t-paseo.t)/paseo.d;if(p>=1)paseo=0;else if(p>0){const e=p*p*(3-2*p);cam.g=mix(paseo.a,paseo.b,e);if(paseo.c1!=null)cam.c=mix(paseo.c0,paseo.c1,e);sucio=true}}
    if(!agarre&&(Math.abs(cam.vg)>1e-5||Math.abs(cam.vc)>1e-5)){cam.g+=cam.vg*dt;cam.c+=cam.vc*dt;const f=Math.exp(-dt/190);cam.vg*=f;cam.vc*=f;sucio=true}
    if(v.fija?.vg){v.fija.g+=v.fija.vg*dt;v.fija.vg*=Math.exp(-dt/240);if(Math.abs(v.fija.vg)<2e-6)v.fija.vg=0;sucio=true}
    if(vu.medida())sucio=true;centra(dt);
    if(sucio&&v.A){sucio=false;limita();vu.pinta({...v,g:cam.g,c:cam.c,ap:apertura(),centro:cen});const tope=cabe()+10;for(const b of $('#puntos').children){const q=proyecta(b.s.g,b.s.c),ok=q&&q[0]>-80&&q[0]<innerWidth+80&&q[1]>tope;b.style.visibility=ok?'visible':'hidden';if(ok)b.style.transform=`translate(${q[0]-14}px,${q[1]-22}px)`}}
  }
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
function pasea(a,b,{ms=chico()?8000:7000,tras=900,c=null}={}){paseo=quieto||a===b?0:{t:performance.now()+tras,d:ms,a,b:a+giro(b-a),c0:cam.c,c1:c}}
async function pon(n,t,{ms=600}={}){                                                 // enseña otra imagen fundiendo con la de ahora
  let tarda=setTimeout(()=>aviso('Abriendo la puerta…',9e3),400),x;try{x=await trae360(n)}finally{clearTimeout(tarda);if($('#aviso').textContent.startsWith('Abriendo'))aviso()}
  if(t!==turno)return false;const fin=()=>{vu.suelta([v.A?.url,v.B?.url],MOVIL?4:6);return t===turno};
  if(!v.A||est.antes!=='dentro'){v.A=x;v.B=v.fija=null;v.mezcla=0;v.corte=-1;sucio=true;return fin()}
  if(v.A===x&&!v.B){v.fija=null;sucio=true;return true}v.B=x;v.corte=-1;await anima('mezcla',0,1,ms,k=>{v.mezcla=k});if(v.B===x){v.A=x;v.B=v.fija=null;v.mezcla=0;sucio=true}return fin();
}
let copia=null,talla=null;
function ficha(){                                                                    // al cambiar de sitio la ficha no da saltos: una copia de lo de antes se disuelve encima mientras las dos cambian de tamano a la vez
  const e=$('#ficha');if(B.dataset.etapa!=='dentro'||quieto||est.compara){rellena(e);return}
  const h0=e.offsetHeight,t0=e.innerText,c=e.cloneNode(true);talla?.cancel();talla=null;rellena(e);const h1=e.offsetHeight;if(h1===h0&&e.innerText===t0)return;
  copia?.remove();copia=c;c.inert=true;c.setAttribute('aria-hidden','true');c.removeAttribute('aria-live');c.style.pointerEvents='none';e.after(c);
  if(h1!==h0){const k=[{height:h0+'px',clipPath:'inset(0)'},{height:h1+'px',clipPath:'inset(0)'}],o={duration:340,easing:'cubic-bezier(.35,.1,.2,1)'};talla=e.animate(k,o);c.animate(k,{...o,fill:'forwards'})}
  const v=c.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease',fill:'forwards'}),f=()=>c.remove();v.finished.then(f,f);setTimeout(f,900);
}                                                                                   // (no animar los hijos de la ficha: Chrome les guarda el "escondido" de cuando no se veia y los botones no vuelven)
function rellena(e){
  const s=SALAS[est.sala],n=cual(),o=$('#f-otro'),r=$('#f-reservar'),l=$('#lado');$('h2',e).textContent=s.nombre;$('.precio',e).classList.toggle('no',!s.precio);if(s.precio)$('.precio b',e).textContent=euros(s.precio);$('small',e).textContent=s.precio?FECHA:'';o.hidden=false;l.hidden=true;r.textContent='Reservar';r.onclick=reservar;
  if(est.sala==='vestibulo'){
    $('.donde',e).textContent=n==='hall'?'Recepción, a pie de plaza':'Bajo la vidriera, en el centro del hotel';r.textContent='Subir a las habitaciones';r.onclick=()=>{location.hash='plantas'};
    o.hidden=!hay360(VUELTA[n]);o.textContent=n==='hall'?'Ver la vidriera':'Ir a recepción';o.onclick=()=>cambiaPunto(VUELTA[n]);
  }else if(est.sala==='imperial'){$('.donde',e).textContent='250 m² sobre la plaza';o.hidden=!hay360(VUELTA[n]);o.textContent=n==='imperial'?'Asomarse a la plaza':'Volver al salón';o.onclick=()=>cambiaPunto(VUELTA[n])}
  else if(est.sala==='junior'){$('.donde',e).textContent=n==='dormitorio'?'El dormitorio':est.f?`Planta ${est.f}, ${DONDE.plaza}`:'Salón y dormitorio sobre la plaza';o.hidden=!hay360(VUELTA[n]);o.textContent=n==='junior'?'Pasar al dormitorio':'Volver al salón';o.onclick=()=>cambiaPunto(VUELTA[n])}
  else{
    $('.donde',e).textContent=est.f?`Planta ${est.f}, ${DONDE[est.lado||'plaza']}`:est.sala==='superior'?'Más amplia, con zona de estar':'Cama grande y mesa de trabajo';o.textContent=est.sala==='doble'?'Comparar con la superior':'Comparar con la doble';o.onclick=()=>compara(true);if(n.startsWith('bano_')){$('.donde',e).textContent='El baño';o.textContent='Volver a la habitación';o.onclick=()=>cambiaPunto(cuarto_())}
    if(est.sala==='doble'&&hay360('interior')&&hay360('doble')){l.hidden=false;$$('button',l).forEach(b=>{const p=b.dataset.l==='patio',si=p===(est.lado==='patio');b.setAttribute('aria-pressed',si);b.onclick=()=>{if(!si)location.hash=`doble-${est.f||3}-${p?'patio':'izq'}`}})}
  }
}
async function cambiaPunto(p){                                                       // de una vuelta a la de al lado: la vista se gira hacia alli, se acerca y sigue desde el otro sitio
  const de=cual(),s=(SITIOS[de]||[]).find(q=>q.va===p),t=++turno,m=chico()?1:0;if(!hay360(p))return;recoge();est.punto=p;est.antes='dentro';ficha();cabecera();$('#puntos').replaceChildren();const v0=cam.vg||ritmo(),t0=performance.now();cam.vg=cam.vc=0;paseo=0;movs.delete('zoom');const lista=trae360(p);calla(lista);
  if(s&&!quieto){
    const a=cam.g,c=cam.c,z=cam.z,d=giro(s.g-a);await anima('gira',0,1,560+Math.abs(d)*400,k=>{cam.g=a+d*k+v0*240*(1-Math.exp((t0-performance.now())/240))*(1-k);cam.c=mix(c,s.c,k);cam.z=mix(z,.7,k)},vaiven);if(t!==turno)return;
    try{await lista}catch{aviso('No ha llegado la imagen. Vuelve a probar.',4e3);est.punto=de;ficha();cabecera();puntos();cam.z=1;sucio=true;return}if(t!==turno)return;
  }
  sujeta();movs.delete('zoom');const V=VISTA[p],g=s?s.llega[0]:V.giro[m][0],c=s?s.llega[1]:V.c??-.05;cam.g=g;cam.c=m&&!s?c-.05:c;anima('zoom',1.14,1,1400,k=>{cam.z=k},sal);
  if(await pon(p,t,{ms:750})){puntos();pasea(cam.g,s?(Array.isArray(s.sigue)?s.sigue[m]:s.sigue??cam.g):V.giro[m][1],{ms:s?.ms,tras:300,c:s?V.c??-.05:null})}
}
function cabecera(){
  const h=$('#ir'),jr=est.sala==='junior',otro=jr?'dormitorio':'bano_'+cuarto_(),tiene=est.etapa==='dentro'&&(jr||est.sala==='doble'||est.sala==='superior')&&!est.compara&&hay360(otro);h.hidden=!tiene;if(tiene){const en=est.punto===otro;$('span',h).textContent=en?(jr?'Ver el salón':'Ver la habitación'):jr?'Ver el dormitorio':'Ver el baño';h.onclick=()=>cambiaPunto(en?cuarto_():otro)}
  const d=est.etapa==='dentro',aqui=d?SALAS[est.sala].ruta:est.etapa==='plantas'||est.etapa==='planta'?'plantas':'';
  $$('#cab nav a').forEach(a=>a.classList.toggle('aqui',a.hash.slice(1)===aqui));$$('#pest a').forEach(a=>{const si=a.hash.slice(1)===aqui;a.classList.toggle('aqui',si);a.setAttribute('aria-selected',si)});
  $$('#ascensor button').forEach(b=>b.classList.toggle('aqui',est.etapa==='planta'&&b.dataset.f===String(est.f)));
  const otra=est.luz==='dia'?'noche':'dia',l=$('#luz');l.hidden=d?!hay360(cual(),otra)||est.compara&&!hay360('superior',otra):est.etapa==='portada'?!HAY.has('portada_'+otra):est.etapa==='vuelo'||!HAY.has('hotel_noche');$('span',l).textContent=est.luz==='dia'?'Ver de noche':'Ver de día';l.setAttribute('aria-label',$('span',l).textContent);l.setAttribute('aria-pressed',est.luz==='noche');
  $('#volver span').textContent=est.etapa==='planta'?'Todas las plantas':d&&est.sala==='vestibulo'?'La plaza':est.f&&est.f<6?'Planta '+est.f:'Plantas';
}
function etapa(e){est.antes=est.etapa;est.etapa=e;B.dataset.etapa=e;B.dataset.sala=e==='dentro'?est.sala:'';B.classList.remove('paso');if(e==='planta')estrecha(true);else if(e==='plantas')estrecha(false);if(e!=='dentro'){lienzo.classList.remove('si');paseo=0;cen=null;clavada=false;est.sube=false;$('#pista').classList.remove('si')}if(e!=='vuelo')setTimeout(()=>{if(est.etapa!=='vuelo'){const vd=$('#vuelo');vd.classList.remove('si');vd.pause()}},650);cabecera();puntos()}
function estrecha(si){                                                              // la lista de plantas y la botonera: una se va mientras entra la otra
  const p=$('#plantas');if(p.classList.contains('estrecha')===si)return;
  if(!quieto&&/^plantas?$/.test(est.antes)&&/^plantas?$/.test(est.etapa)){
    const c=p.cloneNode(true);c.inert=true;c.setAttribute('aria-hidden','true');c.style.pointerEvents='none';p.after(c);const a=c.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease',fill:'forwards'}),f=()=>c.remove();a.finished.then(f,f);setTimeout(f,700);
    p.animate([{opacity:0},{opacity:1}],{duration:380,delay:140,easing:'ease',fill:'backwards'});
  }
  p.classList.toggle('estrecha',si);
}
function pista(ms=0){if(vistas++)return;setTimeout(()=>{if(est.etapa!=='dentro')return;$('#pista').textContent=matchMedia('(hover:none)').matches?'Arrastra con el dedo para mirar':'Arrastra para mirar';$('#pista').classList.add('si');setTimeout(()=>$('#pista').classList.remove('si'),4200)},ms)}

// ---------- a donde se va ----------
const deGolpe=si=>{lienzo.style.transition='none';lienzo.classList.toggle('si',si);lienzo.offsetWidth;lienzo.style.transition=''};            // con el velo cerrado, la vuelta se quita o se pone de golpe: si no, se transparenta lo de antes al abrirlo
function recoge(){                                                                  // si se pulsa otra cosa a mitad de una subida o una bajada, se deshace lo que quedo a medias: el velo, el giro y el acercamiento
  const g=movs.get('gira');if(g){movs.delete('gira');g.r()}est.sube=false;if($('#velo').classList.contains('si')){if(est.etapa==='dentro')deGolpe(true);velo(false,320)}
}
async function sube(t){                                                             // del vestibulo a las plantas: se mira a la vidriera y se sale por el patio
  const im=trae('hotel');calla(im);B.classList.add('paso');$('#puntos').replaceChildren();paseo=0;cam.vg=cam.vc=0;est.sube=true;const r=est.punto==='vestibulo',a=cam.g,c=cam.c,z=cam.z,d=r?giro(-a):0,ms=r?1150:700;
  const p=anima('gira',0,1,ms,k=>{cam.g=a+d*k;cam.c=mix(c,r?VIDRIERA+.05:.5,k);cam.z=mix(z,r?.42:.7,k*k)},vaiven);await espera(ms-330);if(t!==turno)return false;await velo(true,330);await p;est.sube=false;if(t!==turno)return false;deGolpe(false);await im;return t===turno;
}
async function aPlantas(t){
  const de=est.etapa,vest=de==='dentro'&&est.sala==='vestibulo'&&v.A&&!quieto;if(vest&&!await sube(t))return;
  if(!await viste(t))return;etapa('plantas');est.f=null;coloca();
  if(vest||de==='portada'||de==='vuelo'){entero.classList.remove('no');abierta=null;mesa.style.transition='none';mueve(TEJADO,vest?3.4:1.25);mesa.classList.add('si');mesa.offsetWidth;await calla(entero.decode());if(t!==turno)return}
  mesa.classList.add('si');viaja(vest?1700:900,vest?'cubic-bezier(.22,.7,.2,1)':undefined,vest?0:450);mueve(null);if(vest)velo(false,520);await cierra(t);if(t!==turno)return;if(vest)await espera(700);if(t!==turno)return;pintaFranjas();
  for(const f of[3,2,4,5,1])if(HAY.has('base'+f)){calla(trae('base'+f));calla(trae('tapa'+f))}if(vu&&hay360('doble'))calla(trae360('doble'));
}
async function aPlanta(f,t){
  const de=est.etapa;if(!HAY.has('base'+f)){aviso('Esta planta se está terminando');return}
  if(de==='dentro'&&est.sala==='vestibulo'&&v.A&&!quieto){if(!await sube(t))return}
  if(!await viste(t))return;est.f=f;fichaPlanta(f);const sale=est.sube===false&&$('#velo').classList.contains('si');etapa('planta');coloca();if(sale){mesa.style.transition='none';mueve(TEJADO,3);mesa.offsetWidth;velo(false,520)}
  mesa.classList.add('si');viaja(de==='dentro'&&!sale?850:1150,undefined,de==='dentro'?300:450);mueve(null);
  if(abierta!==f){zonas.replaceChildren();zonas.onclick=null;if(!await abre(f,t))return}else if(de==='dentro')await espera(500);if(t!==turno)return;pintaCuartos(f);
  if(vu)for(const[i,n]of['doble','interior','superior'].entries())if(hay360(n))setTimeout(()=>calla(trae360(n)),i*800);
}
async function aDentro(s,f,lado,t,vuelo=false){
  if(!vu){aviso('Este navegador no puede enseñar la habitación. Prueba con otro más nuevo.',5e3);return}
  const de=est.etapa,eraN=de==='dentro'?cual():null,eraVest=est.sala==='vestibulo';if(s==='imperial'&&est.sala!=='imperial')est.punto='imperial';if(s==='vestibulo'&&est.sala!=='vestibulo')est.punto='vestibulo';if(s==='junior'&&est.sala!=='junior')est.punto='junior';if(s==='doble'||s==='superior')est.punto=null;
  est.sala=s;est.f=s==='vestibulo'?null:f?+f:de==='dentro'&&!eraVest?est.f:null;est.lado=lado||(de==='dentro'&&!f?est.lado:null);if(s!=='imperial'&&est.f===6)est.f=null;if(s==='superior'&&est.lado==='patio'||s==='doble'&&est.lado==='plaza')est.lado='izq';
  const n=cual();if(!hay360(n)){const o=est.luz==='dia'?'noche':'dia';if(!hay360(n,o)){aviso('Esta habitación se está terminando');return}est.luz=o;B.dataset.luz=o}
  const lista=trae360(n);calla(lista);const m=chico()?1:0,V=VISTA[n],c0=(V.c??-.05)-(m&&s!=='vestibulo'?.05:0),p=punteria;punteria=null;
  const deMesa=de==='planta'||de==='plantas',baja=deMesa&&s==='vestibulo'&&!quieto;
  if(baja){zonas.replaceChildren();rotulo();B.classList.add('paso');viaja(950,'cubic-bezier(.5,.02,.6,1)');mueve(de==='planta'?PATIO[abierta]||TEJADO:TEJADO,4.4);await espera(560);if(t!==turno)return;await velo(true,360);if(t!==turno)return;try{await lista}catch(e){velo(false);throw e}if(t!==turno)return}
  else if(p&&deMesa){zonas.replaceChildren();rotulo();viaja(900,'cubic-bezier(.5,.02,.3,1)');mueve(p,de==='planta'?4.2:3);await espera(470);if(t!==turno)return}
  const igual=eraN&&['doble','interior','superior'].includes(eraN)&&['doble','interior','superior'].includes(n);
  ficha();if(vuelo){clavada=true;cen=[.5,.5]}etapa('dentro');if(vuelo)clavada=true;
  if(!igual){if(de==='dentro')sujeta();else{v.fija=null;cam.z=1}cam.g=V.giro[m][0];cam.c=c0}
  if(cam.z!==1&&de==='dentro')anima('zoom',cam.z,1,600,k=>{cam.z=k});if(!igual){cam.vg=cam.vc=0;paseo=0}                 // de la calle al patio la vista es la misma: el giro sigue sin pararse
  if(vuelo){cam.g=0;cam.c=7.99*RAD;cam.fz=apVuelo()/apertura0()}else if(baja){cam.g=0;cam.c=VIDRIERA;cam.z=.45}else if(de!=='dentro')cam.fz=1.3;
  if(!await pon(n,t))return;
  if(vuelo){lienzo.classList.add('si');await espera(430);if(t!==turno)return;clavada=false;const a=cam.fz;anima('fz',a,1,1500,k=>{cam.fz=k});pasea(0,V.giro[m][1],{ms:9000,tras:500,c:c0});pista(1500)}
  else if(baja){deGolpe(true);velo(false,520);anima('gira',0,1,1900,k=>{cam.c=mix(VIDRIERA,c0,k);cam.z=mix(.45,1,k)},vaiven);pasea(0,V.giro[m][1],{ms:9000,tras:1950});pista(2000)}
  else{if(!igual)pasea(cam.g,V.giro[m][1],{tras:de==='dentro'?200:900});if(de!=='dentro'){lienzo.classList.add('si');anima('fz',1.3,1,1200,k=>{cam.fz=k},sal);pista()}}
  if(s==='vestibulo'){calla(trae('hotel'));if(hay360('hall'))setTimeout(()=>calla(trae360('hall')),1500);return}
  if(s==='junior'&&hay360('dormitorio'))setTimeout(()=>calla(trae360('dormitorio')),1100);if(hay360('bano_'+n))setTimeout(()=>calla(trae360('bano_'+n)),1100);for(const q of['superior','doble','interior'])if(q!==n&&hay360(q))setTimeout(()=>calla(trae360(q)),700);
}
function aPortada(){etapa('portada');est.f=null;mesa.classList.remove('si');zonas.replaceChildren();rotulo();$('#vuelo').classList.remove('si');velo(false,1);coloca()}
async function ve(quieta){
  let t=++turno;if(est.compara){await compara(false);if(turno!==t+1)return;t=turno}const[q,...r]=(location.hash.slice(1)||'inicio').split('-');if(quieta!==true)document.activeElement?.blur?.();recoge();
  try{
    if(q==='plantas')await aPlantas(t);else if(q==='planta'&&PISOS[r[0]]&&+r[0]<6)await aPlanta(+r[0],t);else if(q==='vestibulo')await aDentro('vestibulo',null,null,t);
    else if(q==='doble'||q==='superior')await aDentro(q,r[0],r[1],t);else if(q==='junior')await aDentro('junior',r[0],'plaza',t);else if(q==='suite')await aDentro('imperial',6,'plaza',t);else aPortada();
  }catch(e){console.warn(e);if(t===turno){velo(false);B.classList.remove('paso');aviso(navigator.onLine===false?'Sin conexión. Vuelve a probar en un momento.':'No ha llegado la imagen. Vuelve a probar.',4e3)}}
}
addEventListener('hashchange',ve);
async function entrar(){                                                            // el vuelo desde la plaza hasta la rotonda, que sigue en la vuelta de 360 sin corte
  const vd=$('#vuelo'),t=++turno;est.antes='portada';est.etapa='vuelo';B.dataset.etapa='vuelo';coloca();cabecera();let ok=false,salta=false;const con=vu&&(hay360('vestibulo')||hay360('vestibulo','dia'));if(con)calla(trae360('vestibulo',hay360('vestibulo')?est.luz:'dia'));
  if(!quieto&&HAY.has('vid_entrada_'+est.luz))try{const src=deVuelo();if(!vd.src.endsWith(src))vd.src=src;vd.currentTime=0;await Promise.race([vd.play(),new Promise((_,n)=>setTimeout(()=>n(new Error('tarda')),2600))]);ok=true}catch(e){vd.pause()}
  if(t!==turno)return;
  if(ok){vd.classList.add('si');const c=new AbortController(),o={signal:c.signal};addEventListener('pointerdown',()=>salta=vd.currentTime>.5,o);addEventListener('keydown',e=>{if(['Escape','Enter',' '].includes(e.key)){salta=vd.currentTime>.5;e.stopPropagation()}},{...o,capture:true});
    await new Promise(r=>{const q=()=>{if(t!==turno||salta||vd.ended||vd.currentTime>vd.duration-.03)r();else requestAnimationFrame(q)};q()});c.abort()}
  if(t!==turno)return;history.pushState(null,'',con?'#vestibulo':'#plantas');
  try{if(con)await aDentro('vestibulo',null,null,t,ok&&!salta);else await aPlantas(t)}catch(e){console.warn(e);if(t===turno){aviso('No ha llegado la imagen. Vuelve a probar.',4e3);location.hash='inicio'}}
}

// ---------- comparar ----------
const pareja=()=>[est.lado==='patio'&&hay360('interior')?'interior':'doble','superior'];
async function compara(si){
  if(si===est.compara)return;const t=++turno;
  if(si){const P=pareja();if(!P.every(n=>hay360(n)))return aviso('Esta habitación se está terminando');let a,b;try{[a,b]=await Promise.all(P.map(n=>trae360(n)))}catch{aviso('No ha llegado la otra habitación. Vuelve a probar.');return}if(t!==turno)return;
    est.compara=true;B.classList.remove('cierra');B.classList.add('compara');puntos();cabecera();const desde=est.sala==='doble'?1:0;v.A=a;v.B=b;v.fija=null;v.mezcla=0;paseo=0;cam.vg=cam.vc=0;{const a0=cam.g,c0=cam.c,b0=COMPARA[chico()?1:0];anima('gira',0,1,1100,k=>{cam.g=mix(a0,b0,k);cam.c=mix(c0,-.06,k)})}await anima('corte',desde,.5,950,raya,sal);if(!est.compara)return;B.classList.add('cartel');setTimeout(()=>B.classList.remove('cartel'),3200)}
  else{const hasta=est.sala==='doble'?1:0;est.compara=false;B.classList.add('cierra');B.classList.remove('compara','cartel');const s=est.sala;await anima('corte',v.corte,hasta,560,raya,vaiven);B.classList.remove('cierra');if(!est.compara){v.A=s==='doble'?v.A:v.B||v.A;v.B=null;v.corte=-1;sucio=true}ficha();cabecera()}
}
function raya(k){v.corte=k;const r=$('#raya');r.style.left=k*100+'%';r.setAttribute('aria-valuenow',Math.round(k*100));sucio=true}
{const r=$('#raya');let on=false;r.onpointerdown=e=>{on=true;r.setPointerCapture(e.pointerId);B.classList.remove('cartel');movs.delete('corte');e.preventDefault()};r.onpointermove=e=>{if(on)raya(cl(e.clientX/innerWidth,.04,.96))};r.onpointerup=r.onpointercancel=()=>on=false;r.onkeydown=e=>{const d={ArrowLeft:-.04,ArrowRight:.04}[e.key];if(d){raya(cl(v.corte+d,.04,.96));B.classList.remove('cartel');e.stopPropagation()}}}

// ---------- manos ----------
const dedos=new Map();let pinza=0;
const rastro=[];                                                                    // los ultimos movimientos del dedo: de ahi sale con que impulso se suelta
lienzo.onpointerdown=e=>{rastro.length=0;movs.delete('gira');lienzo.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);paseo=0;$('#pista').classList.remove('si');B.classList.remove('cartel');if(dedos.size===1){agarre={x:e.clientX,y:e.clientY};cam.vg=cam.vc=0;lienzo.classList.add('agarra')}else{const[a,b]=[...dedos.values()];pinza=Math.hypot(a[0]-b[0],a[1]-b[1])*cam.z}};
lienzo.onpointermove=e=>{if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size>1){const[a,b]=[...dedos.values()];cam.z=cl(pinza/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])),.55,1.2);sucio=true;return}
  if(!agarre)return;const k=2*Math.tan(apertura()/2)/innerHeight,dx=-(e.clientX-agarre.x)*k/Math.max(.35,Math.cos(cam.c)),dy=(e.clientY-agarre.y)*k;cam.g+=dx;cam.c+=dy;rastro.push([e.timeStamp,dx,dy]);if(rastro.length>40)rastro.shift();agarre={x:e.clientX,y:e.clientY};sucio=true};
lienzo.onpointerup=lienzo.onpointercancel=e=>{if(!dedos.delete(e.pointerId))return;if(!dedos.size){
    const R=e.type==='pointerup'&&agarre?rastro.filter(q=>e.timeStamp-q[0]<90):[];if(R.length){const T=Math.max(34,e.timeStamp-R[0][0]+16),s=i=>R.reduce((a,q)=>a+q[i],0)/T;cam.vg=cl(s(1),-.0045,.0045);cam.vc=cl(s(2),-.0025,.0025)}
    agarre=null;lienzo.classList.remove('agarra')}else{const[a]=[...dedos.values()];agarre={x:a[0],y:a[1]};rastro.length=0}};
lienzo.addEventListener('wheel',e=>{e.preventDefault();cam.z=cl(cam.z*Math.exp(e.deltaY*.0011),.55,1.2);paseo=0;sucio=true},{passive:false});
addEventListener('keydown',e=>{
  if($('#reserva').open)return;if(e.key==='Escape'){if(est.compara)compara(false);else if(est.etapa==='plantas')location.hash='vestibulo';else if(est.etapa==='planta'||est.etapa==='dentro')$('#volver').click();return}
  if(est.etapa==='dentro'&&!e.metaKey&&!e.ctrlKey){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){cam.vg=d[0]*.0011;cam.vc=d[1]*.0008;paseo=0;sucio=true;e.preventDefault()}}
});
$('#entrar').onclick=entrar;$('#volver').onclick=()=>{location.hash=est.etapa==='dentro'?est.sala==='vestibulo'?'inicio':est.f&&est.f<6?'planta-'+est.f:'plantas':'plantas'};$('#salir').onclick=()=>compara(false);
$('#luz').onclick=async()=>{est.luz=est.luz==='dia'?'noche':'dia';B.dataset.luz=est.luz;cabecera();if(est.etapa==='plantas'||est.etapa==='planta')return ve(true);if(est.etapa!=='dentro')return;const t=++turno;est.antes='dentro';ficha();puntos();
  if(est.compara){try{const[a,b]=await Promise.all(pareja().map(n=>trae360(n)));if(t===turno){v.A=a;v.B=b;sucio=true}}catch{}return}
  calla(pon(cual(),t,{ms:900}))};
function reservar(){const d=$('#reserva'),s=est.etapa==='dentro'&&SALAS[est.sala].la;$('p',d).textContent=s?`En vuestra web, este botón abre el motor de reservas del hotel con ${s} ya elegida.`:'En vuestra web, este botón abre el motor de reservas del hotel.';d.showModal()}
$('#calma').onclick=()=>{quieto=!quieto;document.documentElement.classList.toggle('quieto',quieto);try{localStorage.setItem('quieto',quieto?'1':'')}catch{}calmaTexto()};function calmaTexto(){$('#calma').textContent=quieto?'Activar animaciones':'Reducir animaciones'}calmaTexto();
$('#reservar').onclick=reservar;$('#reserva .bot').onclick=()=>$('#reserva').close();$('#reserva').onclick=e=>{if(e.target===e.currentTarget)e.currentTarget.close()};
$('#ascensor').append(...[6,5,4,3,2,1,0].map(f=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.f=f;b.innerHTML=`<b>${f}</b><span>${PLANTAS[f]}</span>`;b.setAttribute('aria-label',f?`Planta ${f}, ${PLANTAS[f].toLowerCase()}`:'Vestíbulo');b.onclick=()=>irPlanta(f);li.append(b);return li}));
let rz=0;addEventListener('resize',()=>{sucio=true;cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{mesa.style.transition='none';coloca();if(est.etapa!=='planta')rotulo();if(dibujada&&enPie()!==pie)calla(portadaColor())})});
window.__carlton={est,cam,v,mt,proyecta,apertura,cual};

// ---------- arranque ----------
cabecera();coloca();
{const directo=location.hash.length>1&&location.hash!=='#inicio',p=portadaEmpieza(directo);if(directo)ve();
  calla(p.then(()=>{if(directo)return;if(!quieto&&HAY.has('vid_entrada_'+est.luz)&&!navigator.connection?.saveData){const vd=$('#vuelo');vd.preload='auto';vd.src=deVuelo()}if(vu&&hay360('vestibulo'))calla(trae360('vestibulo'));calla(trae('hotel'));if(HAY.has('base3')){calla(trae('base3'));calla(trae('tapa3'))}}))}
document.fonts?.ready.then(coloca);

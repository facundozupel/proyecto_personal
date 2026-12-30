// @ts-nocheck
// Oficina 3D en primera persona. Usa el HTML que ya trae la página: no crea textos propios de los servicios.
import { PROBLEMAS as P, PREGUNTAS as RQ, PARA_TI, NO_PARA_TI } from '../../data/oficina.js';
const SIZES={noche:186220,crepusculo:195304,manana:189922,dia:190576,atardecer:191018};
export async function iniciar(T,falla){
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Zonas. La posición usa las coordenadas de la escena de Blender: x derecha, y fondo, z arriba.
// h: muestra la sección del mismo id en el panel.
const Z=[
{id:'entrada',n:'Entrada',at:innerWidth/innerHeight>1.1?[-.62,3.2,1.42]:[.3,3.2,1.6],f:90},
{id:'servicios',n:'¿Te identificas?',k:1,at:[.72,.88,1.0],pin:[.72,.88,1.35],f:27},
{id:'enfoque',n:'Enfoque',h:1,at:[-2.2,2.9,1.15],pin:[-2.75,2.6,1.25],f:52},
{id:'metodo',n:'Cómo trabajo',h:1,at:[4.15,2.38,1.55],pin:[4.1,2.38,2.2],f:28},
{id:'para-quien',n:'Para quién',nb:1,at:[-.5,.63,.76],pin:[-.42,.63,.9],f:22},
{id:'preguntas',n:'Preguntas',bot:1,at:innerWidth/innerHeight>1.1?[-.9,.8,.955]:[-1.2,.8,.99],pin:[-.98,.8,1.2],f:innerWidth/innerHeight>1.1?36:28},
{id:'quien-soy',n:'Quién soy',h:1,at:[4.15,.92,1.5],pin:[4.05,.92,2.3],f:38},
{id:'casos',n:'Casos',at:[-1.36,.5,.85],pin:[-1.5,.62,.93],f:innerWidth<600?17:29,lib:'casos',t:'Abre una carpeta para leer el caso.'},
{id:'blog',n:'Blog',at:[2.74,3.25,1.2],pin:[2.74,3.25,1.5],f:innerWidth<600?9:17,lib:'blog',t:'Elige un libro y pasa las hojas.'},
{id:'juegos',n:'Juegos',at:[3.95,-.62,.9],pin:[3.95,-1.1,1.35],f:innerWidth<600?13:30,g:1,t:'Salta las rocas y mira cuántos metros subes: toca la pantalla o usa la barra espaciadora.'},
{id:'contacto',n:'Conversemos',h:1,k:1,at:[-2.3,-.1,1.15],pin:[-1.95,-.15,1.3],f:66}];
const irA=id=>go(Z.findIndex(z=>z.id===id)),its=()=>$('side').querySelectorAll('.act .it'),prs=()=>$('side').querySelectorAll('#servicios .pr');
// En pantallas angostas el monitor no se alcanza a leer: la ficha va en el panel.
const nar=()=>innerWidth<900||innerWidth/innerHeight<1.1;
const IM=['noche','crepusculo','manana','dia','atardecer'],NM={noche:'Noche',crepusculo:'Crepúsculo',manana:'Mañana',dia:'Día',atardecer:'Atardecer'};
// ---------- posición real del sol en Santiago ----------
const rad=Math.PI/180;
function sun(ms){const d=ms/864e5-10957.5,g=(357.529+.98560028*d)*rad,L=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,e=23.439*rad,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L)),ha=((280.46062+360.98564737*d-70.66)*rad-ra),la=-33.45*rad,H=Math.atan2(Math.sin(ha),Math.cos(ha));return{e:Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H))/rad,pm:H>0,max:90-Math.abs(-33.45-dec/rad)}}
const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function pick(ms){const{e,pm,max}=sun(ms),E=max*.75;
 if(e<-5)return['noche','crepusculo',st(-14,-5,e)];
 if(pm)return e<2?['crepusculo','atardecer',st(-5,2,e)]:['atardecer','dia',st(10,E,e)];
 return e<6?['crepusculo','manana',st(-5,6,e)]:['manana','dia',st(E*.4,E,e)]}
const wall=ms=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Santiago',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(ms).split(':');return+p[0]+p[1]/60+p[2]/3600};
let test=null;const nowMs=()=>test===null?Date.now():Date.now()+(test-wall(Date.now()))*36e5;

let R;try{R=new T.WebGLRenderer({canvas:$('c'),antialias:true})}catch(e){return falla(e)}
T.ColorManagement.enabled=false;R.outputColorSpace=T.LinearSRGBColorSpace;
const S=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.05,100),V=a=>new T.Vector3(a[0],a[2],-a[1]);cam.rotation.order='YXZ';const eye=V([.05,-1.75,1.5]);cam.position.copy(eye);
const bk=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);bk.needsUpdate=true;
// Mirada: longitud y latitud en grados, la misma proyección con que se renderizó la escena.
const LL=p=>{const d=V(p).sub(eye);return[Math.atan2(d.x,-d.z)/rad,Math.atan2(d.y,Math.hypot(d.x,d.z))/rad]};
const G0={m:{value:bk},k:{value:0},w:{value:-1},g:{value:0},f:{value:new T.Vector4(0,0,9,9)},fs:{value:0},a:{value:bk},b:{value:bk}},U=G0;
const VS='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`varying vec3 d;uniform sampler2D a,b,m,ta,tb;uniform float k,w,g,fs,al;uniform vec4 f,r;
vec3 mx(vec3 A,vec3 B){return pow(mix(pow(A,vec3(2.2)),pow(B,vec3(2.2)),k),vec3(1./2.2));}
void main(){vec3 n=normalize(d);vec2 l=vec2(atan(n.x,-n.z),asin(n.y))*57.2957795,q=l/vec2(200.,100.)+.5;
vec3 c=mx(texture2D(a,q).rgb,texture2D(b,q).rgb);
#ifdef TILE
vec2 u=(l-r.xy)/r.zw;c=mix(c,mx(texture2D(ta,u).rgb,texture2D(tb,u).rgb),al);
#endif
float h=distance(q*vec2(2.,1.),vec2(.89,.57));float p=w<0.?0.:exp(-pow((h-w)*9.,2.))+step(h,w)*.35*g;
float s=texture2D(m,q).r,o=texture2D(m,q,3.).r+texture2D(m,q,5.).r;c+=p*(vec3(1.,.99,.97)*s*.85+vec3(.86,.93,1.)*o*.6);
vec2 e=pow(abs((l-f.xy)/f.zw),vec2(4.));float z=pow(e.x+e.y,.25);c*=1.+fs*(mix(.08,-.55,smoothstep(.96,1.3,z)));
gl_FragColor=vec4(c,1.);}`;
const sph=new T.Mesh(new T.SphereGeometry(40,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:G0,vertexShader:VS,fragmentShader:FS}));
sph.position.copy(eye);sph.renderOrder=-9;S.add(sph);
// Mosaicos en alta: solo se bajan los que la cámara mira de cerca. d: píxeles por grado.
const TL=[...[0,1].flatMap(i=>[0,1].map(j=>({n:`w${i}${j}`,r:[-100+27*i,-30+25*j,27,25],d:36}))),...[0,1,2,3,4].flatMap(i=>[0,1].map(j=>({n:`h${i}${j}`,r:[-46+28*i,-28+22.5*j,28,22.5],d:56}))),{n:'p',r:[39,-5,12,11.5],d:110},{n:'c',r:[51.5,-2,11.5,11],d:100},{n:'l',r:[-18.5,-19,12,4.5],d:120}];
TL.forEach(t=>{const[x,y,w,h]=t.r,N=12,v=[],ix=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const a=(x+w*i/N)*rad,b=(y+h*j/N)*rad;v.push(Math.sin(a)*Math.cos(b)*39,Math.sin(b)*39,-Math.cos(a)*Math.cos(b)*39)}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*(N+1)+i;ix.push(o,o+1,o+N+2,o,o+N+2,o+N+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);t.u={ta:{value:bk},tb:{value:bk},al:{value:0},r:{value:new T.Vector4(x,y,w,h)}};
 t.o=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,depthTest:false,defines:{TILE:1},uniforms:Object.assign(t.u,Object.fromEntries(Object.entries(G0).filter(([k])=>k!=='al'))),vertexShader:VS,fragmentShader:FS}));t.o.position.copy(eye);t.o.renderOrder=-8+t.d/100;t.o.visible=false;t.o.frustumCulled=false;t.x={};t.use=0;S.add(t.o)});
// ---------- monitor ----------
const cv=document.createElement('canvas');cv.width=1680;cv.height=730;const g=cv.getContext('2d'),mt=new T.CanvasTexture(cv);mt.anisotropy=8;
let sel=nar()?-1:0,step=3,hov=-1;
const F=(s,w=500)=>g.font=`${w} ${s}px Figtree,sans-serif`;
// Escribe un texto en varias líneas dentro del ancho w; devuelve la línea siguiente.
const parr=(t,x,y,w,lh)=>{let l='';for(const p of t.split(' ')){if(l&&g.measureText(l+' '+p).width>w){g.fillText(l,x,y);y+=lh;l=p}else l=l?l+' '+p:p}g.fillText(l,x,y);return y+lh};
const lineas=(t,w)=>{let l='',n=1;for(const p of t.split(' ')){if(l&&g.measureText(l+' '+p).width>w){n++;l=p}else l=l?l+' '+p:p}return n};
// Pantalla ancha: índice fijo a la izquierda y la ficha completa del problema a la derecha.
function ficha(){const i=Math.max(0,sel),p=P[i];g.fillStyle='#141416';g.fillRect(0,0,521,730);F(42,600);g.fillStyle='#f4f4f6';g.fillText('¿Te identificas?',44,66);
 P.forEach((q,j)=>{const y=114+j*148,on=j===i;if(on||j===hov){g.fillStyle=on?'#f3f2ef':'#2c2c2e';g.beginPath();g.roundRect(24,y,473,136,12);g.fill()}F(34);g.fillStyle=on?'#161718':'#f4f4f6';const n=lineas(q.q,425);parr(q.q,44,y+68-(n-1)*20,425,40)});
 F(50,600);g.fillStyle='#f4f4f6';g.fillText(p.q,569,66);
 p.s.forEach((t,j)=>{const x=569+(j%2)*552,y=148+(j>>1)*160,on=sel<0||j<=step;g.fillStyle=on?'#f3f2ef':'#49494b';g.beginPath();g.arc(x+19,y,19,0,7);g.fill();if(on){g.strokeStyle='#161718';g.lineWidth=5;g.beginPath();g.moveTo(x+10,y);g.lineTo(x+17,y+8);g.lineTo(x+29,y-7);g.stroke()}F(32,600);g.fillStyle='#b9babd';g.fillText('Paso '+(j+1),x+54,y);F(35);g.fillStyle='#f4f4f6';parr(t,x+54,y+43,450,41)});
 g.fillStyle='#535355';g.fillRect(569,456,1063,2);[p.c,p.d].forEach((c,j)=>{const x=569+j*552;F(31,600);g.fillStyle='#b9babd';const y=parr(c[0],x,494,511,38);F(31);g.fillStyle='#f4f4f6';parr(c[1],x,y+2,511,39)})}
function draw(){const N=nar(),k=N?1:2;if(cv.width!==1680*k){cv.width=1680*k;cv.height=730*k;mt.dispose()}g.setTransform(k,0,0,k,0,0);const l=g.createLinearGradient(0,0,1680,730);l.addColorStop(0,'#1b1b1d');l.addColorStop(1,'#2b2b2d');g.fillStyle=l;g.fillRect(0,0,1680,730);g.textBaseline='middle';g.textAlign='left';
 if(!N){ficha();mt.needsUpdate=true;dirty=true;return}
 const h=wall(nowMs());F(38);g.fillStyle='#bababc';g.textAlign='right';g.fillText(String(h|0).padStart(2,'0')+':'+String((h%1*60)|0).padStart(2,'0'),1600,86);g.textAlign='left';
 if(sel<0){F(82,600);g.fillStyle='#f4f4f6';g.fillText('¿Te identificas?',80,112);P.forEach((p,i)=>{g.fillStyle=i===hov?'#f3f2ef':'#3a3a3c';g.beginPath();g.roundRect(80,196+i*124,1520,106,16);g.fill();g.fillStyle=i===hov?'#161718':'#f4f4f6';F(52);g.fillText(p.q,124,250+i*124)});}
 else{F(66,600);g.fillStyle='#f4f4f6';g.fillText(P[sel].q,80,110);g.strokeStyle='#49494b';g.lineWidth=6;g.beginPath();g.moveTo(104,250);g.lineTo(104,250+3*126);g.stroke();P[sel].s.forEach((t,i)=>{const on=i<=step,y=250+i*126;g.fillStyle=on?'#f3f2ef':'#49494b';g.beginPath();g.arc(104,y,24,0,7);g.fill();if(on){g.strokeStyle='#161718';g.lineWidth=6;g.beginPath();g.moveTo(93,y);g.lineTo(101,y+9);g.lineTo(116,y-9);g.stroke()}g.fillStyle=on?'#f4f4f6':'#8e8e90';F(54);g.fillText(t,166,y)})}
 mt.needsUpdate=true;dirty=true}
const scr=new T.Mesh(new T.PlaneGeometry(.852,.377),new T.MeshBasicMaterial({map:mt}));scr.position.copy(V([.72,.88,1.075]));scr.rotation.y=-9*rad;scr.translateZ(.002);S.add(scr);
// ---------- reloj de pared con hora real ----------
const ck=new T.Group();ck.position.set(4.14,1.85,.35);ck.rotation.y=-Math.PI/2;S.add(ck);
const hand=(w,l,c,z)=>{const p=new T.Group(),o=new T.Mesh(new T.PlaneGeometry(w,l),new T.MeshBasicMaterial({color:c}));o.position.set(0,l*.42,z);p.add(o);ck.add(p);return p};
const hH=hand(.017,.21,'#b8b8ba',.004),hM=hand(.011,.31,'#b8b8ba',.006),hS=hand(.004,.33,'#c2552f',.008);{const c=new T.Mesh(new T.CircleGeometry(.014,24),new T.MeshBasicMaterial({color:'#b8b8ba'}));c.position.z=.01;ck.add(c)}
// ---------- minijuego en el PC ----------
const gc=document.createElement('canvas');gc.width=320;gc.height=180;const G=gc.getContext('2d'),gt=new T.CanvasTexture(gc);gt.magFilter=T.NearestFilter;gt.generateMipmaps=false;gt.minFilter=T.LinearFilter;
const pc=new T.Mesh(new T.PlaneGeometry(.606,.344),new T.MeshBasicMaterial({map:gt}));pc.position.copy(V([3.986,-.62,.97]));pc.rotation.y=-Math.PI/2;S.add(pc);
let J=null,best=0;const reset=()=>J={y:0,v:0,d:0,r:[260,400],on:0,over:0};reset();
const jump=()=>{if(J.over){reset();J.on=1}else if(!J.on)J.on=1;else if(J.y<=0)J.v=175;gdraw()};
function gdraw(){G.fillStyle='#c9cacd';G.fillRect(0,0,320,180);G.fillStyle='#f3f2ef';G.fillRect(236,26,26,26);const m=(c,b,a,k,w)=>{G.fillStyle=c;for(let x=0;x<320;x+=4){const u=x+J.d*k,h=a*Math.abs(((u/w)%2+2)%2-1)+a*.35*Math.abs(((u/w*2.7)%2+2)%2-1);G.fillRect(x,(b-h)|0,4,180)}};m('#9a9b9f',118,62,.08,74);m('#6c6d71',136,46,.2,52);m('#45464a',146,18,.5,30);G.fillStyle='#e4e3e0';G.fillRect(0,146,320,34);
 G.fillStyle='#2b2c2f';J.r.forEach(x=>{G.fillRect(x,134,16,12);G.fillRect(x+4,128,8,6)});const y=(146-J.y)|0,l=J.on&&!J.over&&J.y<=0?(J.d/9|0)%2*4:0;G.fillStyle='#2b2c2f';G.fillRect(52+l,y-6,4,6);G.fillRect(60-l,y-6,4,6);G.fillStyle='#b5492f';G.fillRect(51,y-20,13,14);G.fillStyle='#45464a';G.fillRect(45,y-20,6,12);G.fillStyle='#e3b08d';G.fillRect(53,y-28,9,8);G.fillStyle='#23262a';G.fillRect(52,y-30,11,4);
 G.fillStyle='#23262a';G.font='600 13px Figtree,sans-serif';G.textAlign='left';G.fillText((J.d/10|0)+' m',10,20);G.textAlign='right';if(best)G.fillText('Mejor: '+best+' m',310,20);G.textAlign='center';if(!J.on||J.over)G.fillText(J.over?'Otra vez':'Toca para subir',160,72);gt.needsUpdate=true;dirty=true}
function gstep(dt){if(!J.on||J.over)return;const s=95+J.d*.02;J.d+=s*dt;J.v-=430*dt;J.y=Math.max(0,J.y+J.v*dt);J.r=J.r.map(x=>x-s*dt);if(J.r[0]<-20){J.r.shift();J.r.push(Math.max(J.r[0]+120,330)+Math.random()*110)}if(J.r.some(x=>x<61&&x>39&&J.y<16)){J.over=1;best=Math.max(best,J.d/10|0)}gdraw()}
// ---------- datos que viajan: bandeja > logo > monitor ----------
const crv=[new T.QuadraticBezierCurve3(V([-1.42,.68,.84]),V([-1.3,1.6,1.9]),V([-.9,3.12,2.2])),new T.QuadraticBezierCurve3(V([1.4,3.12,2.2]),V([1.2,1.9,2.0]),V([.72,.9,1.27]))];
const dt_=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#d6d6d8');r.addColorStop(1,'rgba(172,172,172,0)');x.fillStyle=r;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const dots=[0,1].flatMap(c=>[...Array(14)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:dt_,blending:T.AdditiveBlending,depthTest:false,transparent:true}));s.scale.setScalar(.055-.002*i);s.visible=false;S.add(s);return{s,c,i}}));
// ---------- robot ----------
const bot=crearRobot(T,still);bot.root.position.copy(V([-.98,.8,.7605]));bot.root.rotation.y=Math.atan2(1.03,2.55);S.add(bot.root);
const hemi=new T.HemisphereLight('#fff','#3a3b3e',.55),key=new T.DirectionalLight('#fff1e4',1.5),win=new T.DirectionalLight('#fff',.6);key.position.set(1.2,3,1.6);win.position.set(-3,1.4,.6);for(const l of[key,win]){l.target=bot.root;S.add(l)}key.position.add(bot.root.position);win.position.add(bot.root.position);S.add(hemi);
const LZ={noche:['#fff1e4',1.25,'#5a6ea8',.12,.9],crepusculo:['#fbeeea',1.3,'#a884b8',.45,.95],manana:['#fff6ec',1.3,'#fff0dc',1.5,1.1],dia:['#fff4e6',1.4,'#dcebfa',1.6,1.15],atardecer:['#ffeadb',1.35,'#ffc3a8',1.1,1]};
// El robot recibe la luz y los reflejos de la misma foto que lo rodea.
let ek='',pm=null;function envi(a,b,k){const n=k<.5?a:b,q=LZ[a],w=LZ[b],L=(x,y)=>x+(y-x)*k;key.color.set(q[0]).lerp(new T.Color(w[0]),k).convertSRGBToLinear();key.intensity=L(q[1],w[1]);win.color.set(q[2]).lerp(new T.Color(w[2]),k).convertSRGBToLinear();win.intensity=L(q[3],w[3]);bot.mats.forEach(m=>m.envMapIntensity=1.5*L(q[4],w[4]));if(n===ek)return;ek=n;
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),im=got[n].image;x.translate(0,512);x.scale(1,-1);x.filter='blur(10px)';x.drawImage(im,-40,-20,1104,552);x.filter='none';x.drawImage(im,512-284,114,569,284);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;pm=pm||new T.PMREMGenerator(R);const e=pm.fromEquirectangular(t).texture;t.dispose();bot.mats.forEach(m=>{m.envMap=e;m.needsUpdate=true})}
const LB_=crearLibros({T,S,V,still,cam,vf:()=>vf(),ensucia:()=>{dirty=true}});LB_.alIr=()=>irA('contacto');
// Caja de luz del muro: el titular de la página, el mismo del HTML.
const lc=document.createElement('canvas');lc.width=1790;lc.height=1270;const lt=new T.CanvasTexture(lc);lt.anisotropy=8;
{const m=new T.Mesh(new T.PlaneGeometry(1.79,1.27),new T.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false}));m.position.copy(V([-2.33,3.112,2.07]));m.renderOrder=-1;S.add(m)}
function cartel(){const x=lc.getContext('2d'),h=document.querySelector('#entrada h1'),k=h.querySelector('span').textContent.trim(),t=h.textContent.replace(k,'').trim();x.clearRect(0,0,1790,1270);x.textBaseline='alphabetic';x.fillStyle='#55565a';x.font='500 74px Figtree,sans-serif';x.fillText(k,120,190);x.fillStyle='#161718';x.font='600 142px Figtree,sans-serif';let l='',y=370;for(const p of t.split(' ')){if(l&&(l.endsWith('.')||x.measureText(l+' '+p).width>1570)){x.fillText(l,120,y);y+=170;l=p}else l=l?l+' '+p:p}x.fillText(l,120,y);lt.needsUpdate=true}
// Libreta: se levanta del escritorio y queda abierta de frente, con las dos listas completas.
const NB=new T.Group(),nc=document.createElement('canvas'),nt=new T.CanvasTexture(nc),NQ=[new T.Quaternion(),new T.Quaternion()],NP=[V([-.5,.63,.79]),new T.Vector3()],NS=[.256,1];nt.anisotropy=8;NQ[0].setFromEuler(new T.Euler(-Math.PI/2,-.14,0,'YXZ'));
const nh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:nt})),nk=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#1c1d1f'}));nk.position.z=-.01;NB.add(nh,nk);NB.visible=false;S.add(NB);
let na_=0,nv=-1,nw=null;const tapa=()=>NB.visible&&ray.intersectObject(NB,true).length>0;
function libreta(n){const alto=nar()&&innerWidth<innerHeight,W=alto?1100:1800,H=alto?1500:1040;if(n===nv&&nw===alto)return;nv=n;if(nw!==alto){nw=alto;nc.width=W;nc.height=H;nt.dispose();nh.scale.set(W/H,1,1);nk.scale.set(W/H+.03,1.03,1)}
 const x=nc.getContext('2d');x.fillStyle='#f6f5f2';x.fillRect(0,0,W,H);
 const gr=alto?x.createLinearGradient(0,790,0,910):x.createLinearGradient(W/2-90,0,W/2+90,0);gr.addColorStop(0,'rgba(60,61,64,0)');gr.addColorStop(.5,'rgba(60,61,64,.3)');gr.addColorStop(1,'rgba(60,61,64,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);
 x.textBaseline='alphabetic';x.lineCap=x.lineJoin='round';let k=0;
 const hoja=(t,L,X,Y,an,si)=>{x.font='700 104px Caveat,cursive';x.fillStyle=si?'#1d2c4d':'#9c2d1c';x.fillText(t,X,Y);let y=Y+(alto?100:135);for(const{t:f}of L){const on=k++<n;x.strokeStyle=si?'#2c6b3f':'#b23a26';x.lineWidth=11;if(on){x.beginPath();if(si){x.moveTo(X+4,y-24);x.lineTo(X+24,y);x.lineTo(X+62,y-52)}else{x.moveTo(X+8,y-46);x.lineTo(X+54,y);x.moveTo(X+54,y-46);x.lineTo(X+8,y)}x.stroke()}
   x.font='700 74px Caveat,cursive';x.fillStyle='#26221f';let l='';for(const w of f.split(' ')){if(l&&x.measureText(l+' '+w).width>an-92){x.fillText(l,X+92,y);y+=70;l=w}else l=l?l+' '+w:w}x.fillText(l,X+92,y);y+=alto?92:116}};
 hoja('Es para ti si',PARA_TI,alto?70:90,alto?120:150,alto?960:740,true);hoja('Quizás no es para ti si',NO_PARA_TI,alto?70:965,alto?970:150,alto?960:775,false);nt.needsUpdate=true;dirty=true}
// Tamaño y lugar para que entre completa entre la hora y el menú.
function mide(){const f0=fov;fov=Z.find(z=>z.nb).f;const v=vf();fov=f0;const D=1.9,u=innerHeight/2/Math.tan(v*rad/2)/D,A=nc.width/nc.height,sup=nar()?108:84,inf=136,h=Math.min(innerHeight-sup-inf,(innerWidth-(innerWidth>600?80:28))/A,900),[y,q_]=dir(Z.find(z=>z.nb).at),e=q_-Math.atan((sup-inf)/2/u/D);NP[1].set(-Math.sin(y)*Math.cos(e),Math.sin(e),-Math.cos(y)*Math.cos(e)).multiplyScalar(D).add(eye);NS[1]=h/u;const m=new T.Object3D();m.position.copy(NP[1]);m.lookAt(eye);NQ[1].copy(m.quaternion)}
function alza(dt){const on=!!(Z[cur]&&Z[cur].nb);if(!on&&!na_)return;const a=na_;na_=still?+on:Math.max(0,Math.min(1,na_+(on?dt/1.1:-dt/.5)));if(on)libreta(still?9:na_<1?0:Math.min(5,nv+(((nx_+=dt)>.28)?(nx_=0,1):0)));if(a===na_&&!on)return;mide();const e=st(0,1,na_);NB.visible=na_>0;NB.position.lerpVectors(NP[0],NP[1],e);NB.quaternion.slerpQuaternions(NQ[0],NQ[1],e);NB.scale.setScalar(NS[0]+(NS[1]-NS[0])*e);if(a!==na_)dirty=true}
let nx_=0;
// Sistemas del rack: se encienden uno a uno y mandan su dato al robot.
const rk=[0,1,2,3].map(i=>{const c=document.createElement('canvas');c.width=880;c.height=180;const x=c.getContext('2d');x.strokeStyle='#c1c1c3';x.shadowColor='#aeaeb0';x.shadowBlur=26;x.lineWidth=7;x.beginPath();x.roundRect(24,24,832,132,10);x.stroke();x.stroke();x.shadowBlur=0;x.fillStyle='rgba(179,179,179,.2)';x.fill();const m=new T.Mesh(new T.PlaneGeometry(.94,.192),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,transparent:true,depthTest:false,opacity:0}));m.position.copy(V([-2.52,2.55,.98-i*.2]));m.visible=false;S.add(m);return m}).slice(0,3);
const rc=rk.map((_,i)=>new T.QuadraticBezierCurve3(V([-2.08,2.55,.98-i*.2]),V([-1.7,1.7,1.5-i*.1]),V([-.96,.76,.9])));
let rq=-1,ty=0,tyN=0;
function ask(i){rq=i;const q=RQ[i];bot.hacer(q?q.a:'saluda');[...$('ops').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));say(q?q.r+(q.robot||''):'Hola. Elige una pregunta y te muestro la respuesta.');
 const X=$('bx');X.replaceChildren();const B=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;X.append(b)};
 if(q&&q.a==='cambiar'){B('Cámbiame el color',()=>bot.color());B('Cámbiame la antena',()=>bot.antena())}
 if(q&&q.a==='costo'){const l=document.createElement('label'),r=document.createElement('input');l.textContent='Mueve el alcance del proyecto';r.type='range';r.min=0;r.max=1;r.step=.01;r.value=.35;bot.alcance(.35);r.oninput=()=>bot.alcance(+r.value);l.append(r);X.append(l)}
 if(q&&q.a==='nomatch')B('Conversemos',()=>irA('contacto'))}
function say(t){$('live').textContent=t;$('bt').setAttribute('aria-hidden','true');$('bt').replaceChildren(...[...t].map(c=>{const s=document.createElement('span');s.textContent=c;return s}));tyN=t.length;ty=still?tyN:0;if(still)[...$('bt').children].forEach(s=>s.className='v');dirty=true}
function bubble(){const on=!!(Z[cur]&&Z[cur].bot&&(!tg||tg.t>.55)),B=$('bub');if(B.hidden===on)B.hidden=!on;if(!on)return;const v=bot.root.position.clone();v.y+=.23;v.project(cam);const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight,w=B.offsetWidth,h=B.offsetHeight,F=innerHeight/2/Math.tan(cam.fov*rad/2)/2.84,cb=$('cap').getBoundingClientRect().top;
 if(innerWidth>760){B.className='';B.style.transform=`translate(${Math.min(innerWidth-w-16,x+F*.2)}px,${Math.max(100,Math.min(cb-h-16,y-h/2))}px)`}
 else{const l=Math.max(12,Math.min(innerWidth-w-12,x-w/2));B.className='up';B.style.setProperty('--tx',Math.max(26,Math.min(w-26,x-l))+'px');B.style.transform=`translate(${l}px,${Math.max(86,y-F*.19-h)}px)`}}
// ---------- imágenes ----------
const tx={},SZ=SIZES;let shown='';
const load=async(n,cb,mip)=>{if(tx[n])return tx[n];return tx[n]=(async()=>{const r=await fetch('/oficina/'+n+'.webp');if(!r.ok)throw Error(n);const rd=r.body.getReader(),ch=[];let k=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);k+=value.length;cb&&cb(k)}const im=await createImageBitmap(new Blob(ch,{type:'image/webp'}),{imageOrientation:'flipY'});const t=new T.Texture(im);t.flipY=false;mip=mip||n==='vetas';t.generateMipmaps=!!mip;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;if(mip)t.anisotropy=4;t.needsUpdate=true;R.initTexture(t);return t})().catch(e=>{delete tx[n];throw e})};
// ---------- mosaicos visibles ----------
let LA='',LBn='',LK=0,cl=0;
const seen=(Yw,Pt,v,ax,ay)=>{const F=innerHeight/2/Math.tan(v*rad/2),hit=new Set();for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const x=(i/6*2.04-1.02)*innerWidth/2+ax,y=-(j/6*2.04-1.02)*innerHeight/2-ay;const y1=y*Math.cos(Pt)+F*Math.sin(Pt),z1=-(F*Math.cos(Pt)-y*Math.sin(Pt)),x2=x*Math.cos(Yw)+z1*Math.sin(Yw),z2=-x*Math.sin(Yw)+z1*Math.cos(Yw),l=Math.atan2(x2,-z2)/rad,b=Math.atan2(y1,Math.hypot(x2,z2))/rad,den=F*R.getPixelRatio()*rad;TL.forEach(t=>{const[a,c,w,h]=t.r;if(l>=a&&l<=a+w&&b>=c&&b<=c+h&&den>(t.d>90?62:19))hit.add(t)})}return hit};
const nl=()=>LK<.02?[LA,LA]:LK>.98?[LBn,LBn]:[LA,LBn];
function tiles(dt){if(!LA)return;let y=yaw,p=pit,v=vf(),ax=ox,ay=oy;const now=seen(y,p,v,ax,ay);let want=now;if(tg){const f0=fov;fov=tg.f;v=vf();fov=f0;want=new Set([...seen(tg.y,tg.p,v,tx_,ty_),...(tg.t>.5?now:[])])}
 const[a,b]=nl();cl++;TL.forEach(t=>{if(want.has(t)){t.use=cl;for(const n of new Set([a,b]))if(!t.x[n]){t.x[n]=1;load(n+'-'+t.n,null,1).then(q=>{t.x[n]=q;dirty=true}).catch(()=>setTimeout(()=>{t.x[n]=0},6000))}}
  const A=t.x[a],B=t.x[b],ok=A&&A.isTexture&&B&&B.isTexture;if(ok){t.u.ta.value=A;t.u.tb.value=B}const go=ok&&(now.has(t)||want.has(t))?1:0;if(!ok)t.u.al.value=0;else if(t.u.al.value!==go){const n=t.u.al.value+Math.sign(go-t.u.al.value)*(still?1:dt*4);t.u.al.value=Math.max(0,Math.min(1,n));dirty=true}t.o.visible=t.u.al.value>0});
 const all=TL.flatMap(t=>Object.keys(t.x).filter(n=>t.x[n].isTexture).map(n=>({t,n})));if(all.length>(innerWidth<700?14:30))all.filter(({t,n})=>t.use<cl-90||(n!==a&&n!==b)).sort((x,y)=>x.t.use-y.t.use).slice(0,all.length-(innerWidth<700?14:30)).forEach(({t,n})=>{const q=t.x[n];if(t.u.ta.value===q||t.u.tb.value===q){t.u.ta.value=t.u.tb.value=bk;t.u.al.value=0;t.o.visible=false}q.dispose();q.image.close&&q.image.close();delete t.x[n];delete tx[n+'-'+t.n]})}
const got={};async function light(){const[a,b,k]=pick(nowMs()),key=a+b;const h=wall(nowMs());$('hh').textContent=String(h|0).padStart(2,'0')+':'+String((h%1*60)|0).padStart(2,'0');$('mm').textContent='Santiago, '+NM[k<.5?a:b].toLowerCase();
 if(!got[a]||!got[b]){await Promise.all([a,b].map(async n=>got[n]=await load(n)));if(pick(nowMs()).slice(0,2).join('')!==key)return light()}
 U.a.value=got[a];U.b.value=got[b];U.k.value=k;LA=a;LBn=b;LK=k;envi(a,b,k);LB_.luz(a,b,k);dirty=true}
// ---------- cámara ----------
let dirty=true,yaw=0,pit=0,fov=78,tg=null,cur=-1;
const dir=p=>{const d=V(p).sub(eye);return[Math.atan2(-d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z))]};
const vf=()=>{const a=innerWidth/innerHeight,h=Math.max(fov,.1);return a>=1.1?Math.min(74,2*Math.atan(Math.tan(h*rad/2)/a)/rad):Math.min(cur===0?84:74,2*Math.atan(Math.tan(Math.min(h,64)*rad/2)/Math.max(a,.62))/rad)};
const lim=()=>{const v=vf(),hh=Math.atan(Math.tan(v*rad/2)*innerWidth/innerHeight)/rad,Y=Math.max(0,99-hh-3)*rad;const c=Math.max(0,49.5-v/2-(hh>30?3:0))*rad;const sx=Math.atan(Math.abs(ox)/innerHeight*2*Math.tan(v*rad/2)),sy=Math.atan(Math.abs(oy)/innerHeight*2*Math.tan(v*rad/2));yaw=Math.max(-Y,Math.min(Math.max(0,Y-sx),yaw));pit=Math.max(Math.min(0,-c+sy),Math.min(c,pit))};
// Zoom que llena la vista con el monitor sin que lo tapen el menú ni la hora.
const fmon=()=>{const w=Math.min(innerWidth*.88,(innerHeight-250)*.852/.377);return 2*Math.atan(.852/2.76/2*innerWidth/w)/rad};
let listo_=false;
function go(i){if(i<0)return;quieta();if(cur!==i&&Z[i].nb)nv=-1;cur=i;const z=Z[i],[y,p]=dir(i===1&&!nar()?[.72,.88,1.075]:z.at);tg={y0:yaw,p0:pit,f0:fov,y,p,f:i===1&&!nar()?fmon():z.f,t:still?1:0};dirty=true;sel_=-1;fsT=0;[...$('menu').children].forEach((b,j)=>{const es=b.hash==='#'+z.id;b.setAttribute('aria-current',es);if(es)$('menu').scrollTo({left:b.offsetLeft-innerWidth/2+b.offsetWidth/2,behavior:still?'auto':'smooth'})});
 if(z.nb){U.f.value.set(999,999,1,1);fsT=.75;$('live').textContent='Es para ti si: '+PARA_TI.map(q=>q.t).join(' ')+' Quizás no es para ti si: '+NO_PARA_TI.map(q=>q.t).join(' ')}
 document.documentElement.classList.toggle('en0',i===0);const ver=i===0?innerWidth/innerHeight<=1.1:i===1?nar():!!z.h;if(i===0&&!ver)$('live').textContent=document.querySelector('#entrada h1').textContent;$('side').hidden=!ver;$('side').querySelectorAll('section').forEach(q=>q.classList.toggle('act',q.id===z.id));$('side').scrollTop=0;its().forEach(b=>b.setAttribute('aria-pressed',false));if(i===1&&ver)prs().forEach((d,j)=>{d.open=j===sel});if(listo_)history.replaceState(null,'',i?'#'+z.id:location.pathname);offs();$('cap').hidden=i===1?nar():!z.t&&!z.bot;$('cap').classList.toggle('kb',i===1);$('cap').classList.toggle('w',!!(z.bot||z.lib));$('cap').classList.toggle('l',!!z.lib);$('ct').hidden=!z.t;$('ct').textContent=z.t||'';if(!z.bot){bot.hacer('nada');rq=-1}LB_.zona(z.lib);$('ops').replaceChildren(...(z.lib?LB_.de(z.lib).map(o=>{const b=document.createElement('button');b.textContent=o.n;b.onclick=()=>LB_.abrir(o);b.onpointerenter=b.onfocus=()=>LB_.sobre(o);b.onpointerleave=b.onblur=()=>LB_.sobre(null);return b}):z.bot?RQ.map((q,j)=>{const b=document.createElement('button');b.textContent=q.q;b.setAttribute('aria-pressed',false);b.onclick=()=>ask(j);return b}):i===1?P.map((p,j)=>{const b=document.createElement('button');b.textContent=p.q;b.setAttribute('aria-pressed',sel===j);b.onclick=()=>run(j);return b}):[]));if(z.bot)ask(-1);sigue_(z,ver);offs()}
// Recorrido: un solo botón lleva a la sección siguiente, y se ubica donde se está leyendo.
const RUTA=['entrada','servicios','enfoque','metodo','para-quien','preguntas','quien-soy','casos','blog','contacto'];
function sigue_(z,panel){const k=RUTA.indexOf(z.id),n=RUTA[k<0?RUTA.length-1:(k+1)%RUTA.length],s=$('sig'),fin=k===RUTA.length-1;s.setAttribute('href','#'+n);s.firstChild.textContent=k===0?'Empezar el recorrido':fin?'Volver a la entrada':'Siguiente: '+Z.find(q=>q.id===n).n;s.dataset.p=k>0&&!fin?k+' de '+(RUTA.length-1):'';(panel?$('side').querySelector('#'+z.id):$('cap').hidden||$('cap').classList.contains('kb')?$('tresd'):$('cap')).append(s);document.documentElement.classList.toggle('hoja',panel&&k!==0)}
// Entrada: la puerta se abre, se cruza el umbral y la vista se amplía.
// La puerta es otra escena, en metros, que se dibuja sobre la oficina con su propia cámara: así se camina de verdad.
const S2=new T.Scene(),ojo=new T.PerspectiveCamera(30,1,.02,20),PU={};let pu=-1;
async function puerta(){const L=new T.TextureLoader(),[muro,luz,hoja]=await Promise.all(['muro','luz','hoja'].map(n=>L.loadAsync('/oficina/puerta-'+n+'.webp')));
 const pl=(map,z)=>{const m=new T.Mesh(new T.PlaneGeometry(6.71,3.05),new T.MeshBasicMaterial({map,transparent:true}));m.position.set(0,1.075,z);S2.add(m);return m};pl(muro,0).renderOrder=2;PU.luz=pl(luz,.001);PU.luz.renderOrder=3;
 const gr=new T.MeshBasicMaterial({color:'#1b1c1e'}),h=new T.Mesh(new T.BoxGeometry(1.12,2.36,.045),[gr,gr,gr,gr,new T.MeshBasicMaterial({map:hoja}),gr]);h.position.set(.56,1.18,-.0225);PU.h=new T.Group();PU.h.position.set(-.56,0,-.1);PU.h.add(h);S2.add(PU.h)}
function paso(dt){pu+=dt;const s1=(a,b)=>{const x=Math.max(0,Math.min(1,(pu-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)};PU.h.rotation.y=s1(.25,1.75)*84*rad;PU.luz.material.opacity=s1(.35,1.3);
 const w=innerWidth,h=innerHeight,H=Math.max(h,w*.455);ojo.position.set(0,1.5,5-6.6*s1(.9,3.2));ojo.aspect=w/h;ojo.fov=2*Math.atan(3.05*h/H/10)/rad;ojo.setViewOffset(w,h,0,.1393*H,w,h);ojo.updateProjectionMatrix();
 R.autoClear=false;R.clearDepth();R.render(S2,ojo);R.autoClear=true;if(pu>2.75)llega()}
function llega(){pu=-1;document.documentElement.classList.add('dentro');S2.traverse(o=>{o.geometry&&o.geometry.dispose()});dirty=true}
function entra(){if(still||cur!==0||!PU.h){$('load').style.display='none';return llega()}
 pu=0;fov=104;tg={y0:yaw,p0:pit,f0:104,y:dir(Z[0].at)[0],p:dir(Z[0].at)[1],f:Z[0].f,t:0,d:3.2};dirty=true;requestAnimationFrame(()=>requestAnimationFrame(()=>$('load').style.display='none'));$('c').addEventListener('pointerdown',()=>{if(pu>=0){if(tg)tg.t=1;llega()}},{once:true})}
// texto <-> objeto
let sel_=-1,fsT=0;const itf=j=>{const b=its()[j];return b&&b.dataset.f.split(',').map(Number)};
function item(j){const B=[...its()];if(j===sel_)return go(cur);quieta();sel_=j;B.forEach((b,i)=>b.setAttribute('aria-pressed',i===j));B[j].scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'});const[x,y,z,rx,ry,f]=itf(j),[Y,Q]=dir([x,y,z]),l=LL([x,y,z]);U.f.value.set(l[0],l[1],rx,ry);fsT=1;tg={y0:yaw,p0:pit,f0:fov,y:Y,p:Q,f,t:still?1:0};dirty=true}
const under=()=>{const d=ray.ray.direction,l=Math.atan2(d.x,-d.z)/rad,b=Math.asin(d.y)/rad;let r=-1;$('side').hidden||its().forEach((_,j)=>{const f=itf(j),q=LL(f);if(Math.abs(l-q[0])<f[3]&&Math.abs(b-q[1])<f[4]&&(r<0||f[3]<itf(r)[3]))r=j});return r};
const onBot=()=>!tapa()&&ray.intersectObject(bot.root,true).length>0;
let ox=0,oy=0,tx_=0,ty_=0;const offs=()=>{const b=$('side').getBoundingClientRect(),on=!$('side').hidden;tx_=on&&innerWidth>600?-b.right/2:0;ty_=on&&innerWidth<=600?(innerHeight-b.top)/2-24:0;if(still){ox=tx_;oy=ty_}dirty=true};
let rt=-1;function run(i){sel=i;step=still?3:-1;rt=still?-1:0;[...$('ops').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));if(nar()){const d=prs()[i];if(d){d.open=true;d.scrollIntoView({block:'start',behavior:still?'auto':'smooth'})}}else{const p=P[i];$('live').textContent=[p.q,...p.s,...p.c,...p.d].join('. ')}draw()}
// El menú ya viene en el HTML como enlaces a cada sección; solo se suma el juego, que existe en 3D.
{const b=document.createElement('a');b.className='g';b.href='#juegos';b.textContent='Juegos';$('menu').insertBefore(b,$('menu').lastElementChild)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;const i=Z.findIndex(z=>'#'+z.id===a.getAttribute('href'));if(i>=0){e.preventDefault();go(i)}});
addEventListener('hashchange',()=>{const i=Z.findIndex(z=>'#'+z.id===location.hash);if(i>=0&&i!==cur)go(i)});
$('side').querySelectorAll('section').forEach(s=>s.querySelectorAll('.it').forEach((b,j)=>{b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-pressed',false);b.onclick=()=>item(j);b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();item(j)}}}));
prs().forEach((d,j)=>{d.name='pr';d.open=false;d.addEventListener('toggle',()=>{if(cur!==1||!nar())return;if(d.open&&sel!==j)run(j);else if(!d.open&&sel===j){sel=-1;rt=-1;U.w.value=-1;dots.forEach(o=>o.s.visible=false);draw()}offs()})});
const pins=Z.map((z,i)=>{if(!z.pin)return;const b=document.createElement('button'),s=document.createElement('span');b.append(document.createElement('i'),s);s.className='g';s.textContent=z.n;b.className=z.k?'k':'';b.setAttribute('aria-label','Ver '+z.n);b.onclick=()=>go(i);b.style.setProperty('--n',$('pins').childElementCount);$('pins').append(b);return{b,v:V(z.pin),i}}).filter(Boolean);
let mo=null;const C=$('c'),ray=new T.Raycaster();let dn=null;
const hit=e=>{ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=ray.intersectObject(scr)[0];if(!h)return null;const y=(1-h.uv.y)*730;if(!nar())return h.uv.x<521/1680&&y>=114?Math.min(3,Math.floor((y-114)/148)):-1;return sel<0?Math.floor((y-196)/124):-2};
C.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY,m:0};try{C.setPointerCapture(e.pointerId)}catch(_){}};
C.onpointermove=e=>{if(!dn){const h=hit(e);if(tapa()){mo=[e.clientX,e.clientY];C.className='';return}mo=[e.clientX,e.clientY];const lo=LB_.toca(ray);LB_.sobre(Z[cur].lib&&lo&&lo.zona===Z[cur].lib?lo:null);C.className=h!==null&&(cur!==1||h>=0||h===-2)||lo||onBot()||under()>=0?'on':'';const n=h!==null&&h>=0&&h<4?h:-1;if(n!==hov){hov=n;draw()}return}const x=e.clientX-dn.x,y=e.clientY-dn.y;dn.m+=Math.abs(x)+Math.abs(y);dn.x=e.clientX;dn.y=e.clientY;if(dn.m>6){tg=null;const k=vf()*rad/innerHeight;yaw+=x*k;pit+=y*k;lim();dirty=true}};
C.onpointercancel=()=>dn=null;C.onpointerup=e=>{const d=dn;dn=null;if(!d||d.m>6)return;const gi=Z.findIndex(z=>z.g);ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);if(tapa())return;if(onBot()){bot.toque();if(!Z[cur].bot)go(Z.findIndex(z=>z.bot));return}const lo=LB_.toca(ray);if(lo)return Z[cur].lib===lo.zona?LB_.abrir(lo):go(Z.findIndex(z=>z.lib===lo.zona));const uj=under();if(uj>=0)return item(uj);if(ray.intersectObject(pc)[0])return cur===gi?jump():go(gi);const h=hit(e);if(h===null)return;if(cur!==1)return go(1);if(h>=0&&h<4)run(h);else if(h===-2&&rt<0){sel=-1;draw();go(1)}};
C.addEventListener('wheel',e=>{e.preventDefault();tg=null;fov=Math.max(24,Math.min(96,fov+e.deltaY*.03));lim();dirty=true},{passive:false});
addEventListener('keydown',e=>{if(e.target.matches('input')||LB_.activo)return;if(e.key==='Escape')return go(0);if(e.key===' '&&Z[cur].g){e.preventDefault();return e.repeat||jump()}const k={ArrowLeft:[.08,0],ArrowRight:[-.08,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];if(k&&e.target===C){tg=null;yaw+=k[0];pit+=k[1];lim();dirty=true}});
$('s').oninput=e=>{test=+e.target.value;light().catch(()=>{});draw()};$('rev').ontoggle=()=>{if($('rev').open)$('s').value=wall(Date.now());else{test=null;light().catch(()=>{});draw()}};
const size=()=>{R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;lim();dirty=true};let na=nar();addEventListener('resize',()=>{size();const n=nar();if(n!==na){na=n;if(!n&&sel<0){sel=0;step=3}draw();if(cur===1)go(1)}else if(cur===1&&!n)go(1);offs()});
// El robot se anima siempre que está a la vista; de lejos, a menos cuadros.
let bd=0,hi=0;function live(dt){const B=Z[cur]&&Z[cur].bot;bd+=dt;if(ty<tyN&&B&&!$('bub').hidden){const a=ty|0;ty=Math.min(tyN,ty+dt*46);const c=$('bt').children;for(let i=a;i<ty;i++)c[i]&&(c[i].className='v')}
 if(B&&!$('bub').hidden&&rq>=0&&tyN&&ty>=tyN)$('bt').removeAttribute('aria-hidden');
 if(still?bd<.5:!B&&bd<.05)return;q.copy(bot.root.position).project(cam);if(q.z<1&&Math.abs(q.x)<1.2&&Math.abs(q.y)<1.4){bot.hablar(B&&ty<tyN&&!$('bub').hidden);if(mo)bot.mirar(Math.max(-1,Math.min(1,(mo[0]/innerWidth*2-1-q.x)*1.2)),Math.max(-1,Math.min(1,(mo[1]/innerHeight*2-1+q.y+.25)*.9)));if(!B&&!still&&(hi+=bd)>9){hi=0;bot.hacer('saluda')}bot.tick(Math.min(.06,bd));dirty=true}bd=0;
 const s=bot.act==='sistemas'?bot.t:-1;rk.forEach((m,i)=>{const o=s<0?0:still?1:st(0,1,(s-.4-i*.7)/.35)*(s>5?.75:.8+.2*Math.sin(s*6-i));m.visible=o>0;m.material.opacity=o});
 if(rt<0)dots.forEach(({s:p,i})=>{if(s<0||still||i>11){p.visible=false;return}const j=i%3,t=(s-.8-j*.7-(i/3|0)*.16)/1.15;p.visible=t>0&&t<1;if(p.visible)rc[j].getPoint(st(0,1,t),p.position)})}
// La vista sigue al ratón: un desvío suave sobre la posición de la zona. En pantallas táctiles se arrastra.
let vx=0,vy=0,lx=0,ly=0;const curva=v=>Math.sign(v)*Math.pow(Math.min(1,Math.abs(v)),1.35);
const sigue=e=>{if(still||dn||e.pointerType!=='mouse')return;vx=curva(e.clientX/innerWidth*2-1);vy=curva(e.clientY/innerHeight*2-1)};
C.addEventListener('pointermove',sigue);$('pins').addEventListener('pointermove',sigue);document.documentElement.addEventListener('pointerleave',()=>{vx=vy=0});
const quieta=()=>{vx=vy=0};
let last=0,ls=-1;const q=new T.Vector3();
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 const sec=Math.floor(nowMs()/1000);if(sec!==ls){const h=wall(nowMs());hH.rotation.z=-h/6*Math.PI;hM.rotation.z=-(h%1)*2*Math.PI;hS.rotation.z=-(h*60%1)*2*Math.PI;if(sec%30===0){light().catch(()=>{});draw()}ls=sec;dirty=true}
 if(tg){tg.t=Math.min(1,tg.t+dt/(tg.d||1.3));const e=st(0,1,tg.t);yaw=tg.y0+(tg.y-tg.y0)*e;pit=tg.p0+(tg.p-tg.p0)*e;fov=tg.f0+(tg.f-tg.f0)*e;lim();if(tg.t===1)tg=null;dirty=true}
 if(U.fs.value!==fsT){const d=fsT-U.fs.value;U.fs.value=Math.abs(d)<.01||still?fsT:U.fs.value+d*Math.min(1,dt*6);const c=1-.55*U.fs.value;scr.material.color.setScalar(c);pc.material.color.setScalar(c);bot.dim.value=c;LB_.dim(c);dirty=true}
 const A=(cur===0?(nar()?10:22):cur===1||Z[cur]&&Z[cur].g?fov*.07:Z[cur]&&Z[cur].nb?fov*.025:Z[cur]&&Z[cur].bot?fov*(vx<0?.05:.16):Math.min(15,fov*.3))*rad,e1=1-Math.exp(-dt*3.2),nx=-vx*A,ny=-vy*A*.42;if(Math.abs(nx-lx)+Math.abs(ny-ly)>1e-4){lx+=(nx-lx)*e1;ly+=(ny-ly)*e1;dirty=true}
 const y_=yaw,p_=pit;yaw+=lx;pit+=ly;lim(); // desde aquí y hasta dibujar, la mirada incluye el desvío
 if(LB_.tick(dt))dirty=true;alza(dt);live(dt);tiles(dt);
 if(rt>=0){rt+=dt;const n=Math.min(3,Math.floor((rt-.8)/1.15));if(n!==step&&n>=0){step=n;draw()}
  dots.forEach(({s,c,i})=>{const t=(rt-(c?3.0:.25)-i*.11)/1.1;s.visible=t>0&&t<1;if(s.visible){crv[c].getPoint(st(0,1,t),s.position)}});U.w.value=Math.max(-1,(rt-1.1)*.3);U.g.value=1-st(5,6.4,rt);if(rt>6.5){rt=-1;U.w.value=-1;dots.forEach(d=>d.s.visible=false)}dirty=true}
 if(Z[cur]&&Z[cur].g)gstep(dt);if(Math.abs(tx_-ox)+Math.abs(ty_-oy)>.5){ox+=(tx_-ox)*Math.min(1,dt*5);oy+=(ty_-oy)*Math.min(1,dt*5);dirty=true}const cy=yaw,cp=pit;yaw=y_;pit=p_;if(!dirty&&pu<0)return;dirty=false;cam.fov=vf();cam.setViewOffset(innerWidth,innerHeight,ox,oy,innerWidth,innerHeight);cam.rotation.set(cp,cy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();R.render(S,cam);if(pu>=0)paso(dt);bubble();
 pins.forEach(({b,v,i})=>{q.copy(v).project(cam);const x=(q.x+1)/2*innerWidth,y=(1-q.y)/2*innerHeight,on=q.z<1&&x>(innerWidth>600&&!$('side').hidden?$('side').getBoundingClientRect().right+20:innerWidth>600?64:30)&&x<innerWidth-30&&y>70&&y<innerHeight-(innerWidth<=600&&!$('side').hidden?innerHeight-$('side').getBoundingClientRect().top+16:$('cap').hidden?80:190)&&cur!==i&&rt<0&&cur!==1&&!Z[cur].bot&&!Z[cur].nb&&!Z[cur].lib&&sel_<0;b.style.visibility=on?'visible':'hidden';if(on)b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`})}
// Dibuja todo una vez tras la pantalla de carga: así ningún material se compila ni se sube recién al tocar un botón.
function calienta(){const v=[];S.traverse(o=>{v.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});R.render(S,cam);v.forEach(([o,a,b])=>{o.visible=a;o.frustumCulled=b});dirty=true}
size();
return(async()=>{const[a,b]=pick(nowMs()),pr={},tot=SZ[a]+SZ[b];const pg=n=>k=>{pr[n]=k;const s=Object.values(pr).reduce((x,y)=>x+y,0);$('bar').firstChild.style.width=Math.min(100,s/tot*100)+'%'};
 await Promise.all([a,b].map(async n=>got[n]=await load(n,pg(n))));await light();try{await document.fonts.load('600 60px Figtree');await document.fonts.load('500 60px Figtree')}catch(e){}try{await document.fonts.load('700 60px Caveat');await document.fonts.load('600 60px Caveat')}catch(e){}if(!still&&(!location.hash||location.hash==='#entrada'))await puerta().catch(()=>{});LB_.letras();cartel();bot.hacer('saluda');draw();gdraw();libreta(0);go(Math.max(0,Z.findIndex(z=>'#'+z.id===location.hash)));if(tg)tg.t=1;bot.tick(.01);calienta();listo_=true;requestAnimationFrame(frame);entra();
 load('vetas').then(t=>{U.m.value=t;dirty=true}).catch(()=>{})})()}

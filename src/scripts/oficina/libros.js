// @ts-nocheck
// Libros del blog y carpetas de casos. En la repisa y en el escritorio son objetos 3D; al elegir uno,
// vuela hasta quedar frente a la cámara y ahí lo reemplaza un libro de la página, con texto real y hojas que se pasan.
window.crearLibros=function({blog,T,S,V,still,cam,vf,ensucia}){
const A=.68; // ancho/alto de una hoja
const D={blog:[
 ['automatizacion-ia-empresas','Automatización con IA para empresas','#eceae7','#1c1c1e',.27,.074],
 ['ia-para-vender-mas','IA para vender más','#2f3033','#f3f2ef',.245,.066],
 ['agentes-ia-guia','Agentes de IA','#8d8f92','#121314',.262,.07],
 ['como-crear-agentes-ia','Cómo crear agentes de IA','#b8472a','#ffffff',.235,.064],
 ['n8n-seo-automatizacion','n8n para automatizar','#3f4144','#f3f2ef',.255,.06],
 ['claude-code-routines','IA que trabaja mientras duermes','#d3d2cf','#1c1c1e',.24,.06],
 ['karpathy-obsidian-claude-code-wiki','Tu segundo cerebro con IA','#55575a','#ffffff',.268,.068],
 ['claude-code-skills-seo','Skills de Claude Code','#eceae7','#1c1c1e',.27,.074],
 ['claude-code-ollama','Claude Code con Ollama','#2f3033','#f3f2ef',.245,.066],
 ['claude-code-security','Claude Code seguro','#8d8f92','#121314',.262,.07],
 ['regulacion-digital-chile-seo','Ley de datos personales','#f3f2ef','#1c1c1e',.246,.062]],
casos:[
 ['nutricion','App con asistente para una consulta de nutrición','#e4e3e0','#1c1c1e',.25,.007,'IA aplicada'],
 ['recambios','+560.000 € para un ecommerce de recambios','#d6d5d2','#1c1c1e',.25,.007,'Ecommerce'],
 ['moda','Tráfico x5 para una marca de moda','#c8c7c4','#1c1c1e',.25,.007,'Ecommerce']]};
// Solo los artículos publicados, en su orden. Uno nuevo necesita su título y color en la lista de arriba.
D.blog=blog.map(s=>D.blog.find(b=>b[0]===s)).filter(Boolean);
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=c=>{const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
const lineas=(x,t,w)=>{const r=[''];t.split(' ').forEach(p=>{const n=(r[r.length-1]+' '+p).trim();if(x.measureText(n).width>w&&r[r.length-1])r.push(p);else r[r.length-1]=n});return r};
const F=(x,s,w=600)=>x.font=`${w} ${s}px Figtree,sans-serif`;
const tapa=(o)=>cvs(680,1000,(x,w,h)=>{x.fillStyle=o.c;x.fillRect(0,0,w,h);x.fillStyle=o.i;x.textBaseline='alphabetic';
 if(o.caso){x.globalAlpha=.1;x.fillRect(0,0,w,14);x.globalAlpha=1;x.fillStyle='#f0f0f2';x.fillRect(56,90,w-112,640);x.fillStyle='#1f1f21';F(x,74);lineas(x,o.n,w-190).forEach((l,i)=>x.fillText(l,94,196+i*84));F(x,50,500);x.fillStyle='#58585a';x.fillText(o.e,94,680)}
 else{const g=x.createLinearGradient(0,0,70,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.5,'rgba(0,0,0,.02)');g.addColorStop(.75,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');F(x,82);lineas(x,o.n,w-170).forEach((l,i)=>x.fillText(l,100,220+i*92));x.fillRect(100,850,90,6);F(x,36,500);x.fillText('Facundo Zupel',100,920);x.fillStyle=g;x.fillRect(0,0,70,h)}});
const lomo=o=>{const H=1000,W=Math.round(H*o.t/o.h);return cvs(W,H,(x)=>{x.fillStyle=o.c;x.fillRect(0,0,W,H);x.fillStyle=o.i;x.fillRect(0,64,W,7);x.fillRect(0,H-78,W,7);x.save();x.translate(W/2,H/2);x.rotate(Math.PI/2);x.textAlign='center';x.textBaseline='middle';let s=W*.36,l;for(;;s-=2){F(x,s);l=lineas(x,o.n,H-210);if(l.length<=2&&l.every(q=>x.measureText(q).width<=H-200)&&l.length*s*1.12<W*.86)break}l.forEach((q,i)=>x.fillText(q,0,(i-(l.length-1)/2)*s*1.12));x.restore();
 const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(.2,'rgba(0,0,0,.08)');g.addColorStop(.42,'rgba(242,242,242,.14)');g.addColorStop(.8,'rgba(0,0,0,.14)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,0,W,H)})};
const canto=tex(cvs(64,64,x=>{x.fillStyle='#e0e0e2';x.fillRect(0,0,64,64);x.fillStyle='rgba(66,66,66,.22)';for(let i=0;i<64;i+=4)x.fillRect(i,0,1,64)}));
const sombra=tex(cvs(128,128,x=>{const g=x.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
const Q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
let bx=2.475;const eyeXY=[.05,-1.75];
const todos=Object.entries(D).flatMap(([zona,l])=>l.map((a,j)=>{const o={zona,j,s:a[0],n:a[1],c:a[2],i:a[3],h:a[4],t:a[5],e:a[6],caso:zona==='casos',v:0,p:0,k:0};
 o.d=o.caso?o.h*A:.17;o.tapa=tapa(o);const m=(map,b,col)=>{const q=new T.MeshBasicMaterial({map:map||null,color:col||'#fff'});q.userData={b,base:new T.Color(col||'#fff')};return q};
 const liso=b=>m(null,b,o.c);o.m=[m(tex(o.tapa),o.caso?1:.62),liso(.45),o.caso?liso(.95):m(canto,.8),liso(.35),o.caso?liso(1):m(tex(lomo(o)),1),o.caso?liso(.6):m(canto,.6)];
 o.g=new T.Mesh(new T.BoxGeometry(o.t,o.h,o.d),o.m);S.add(o.g);
 if(!o.caso){const x=bx+o.t/2;bx+=o.t+.003;o.A={p:V([x,3.3+o.d/2-.06,1.138+o.h/2]),q:Q(0,0,0)};o.B={p:o.A.p.clone().add(new T.Vector3(0,0,.045)),q:o.A.q}}
 else{const r=[-.05,.06,-.02][j],cx=-1.36+(j-1)*.178,cy=.5+(j-1)*.118,yaw=Math.atan2(eyeXY[0]-cx,cy-eyeXY[1]);
  o.A={p:V([-1.42+[.015,-.02,.0][j],.68,.821+(2-j)*.0075]),q:Q(0,.12+r,0).multiply(Q(-Math.PI/2,0,0)).multiply(Q(0,-Math.PI/2,0))};
  o.B={p:V([cx,cy,.762+o.h/2]),q:Q(0,yaw,0).multiply(Q(-.1,0,0)).multiply(Q(0,-Math.PI/2,0))};
  o.f=new T.Mesh(new T.PlaneGeometry(.24,.12),new T.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false,opacity:0}));o.f.position.copy(V([cx,cy+.02,.7615]));o.f.rotation.set(-Math.PI/2,0,yaw);S.add(o.f)}
 return o}));
if(D.blog.length){const w=bx-2.475+.1,m=new T.Mesh(new T.PlaneGeometry(w,.36),new T.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false,opacity:.75}));m.position.copy(V([2.475+(w-.1)/2,3.46,1.27]));m.renderOrder=-1;S.add(m)}
// Luz: la misma de cada hora; al acercarse a la cámara, el libro queda a plena luz para leerse.
const LZ={noche:[.66,.655,.65],crepusculo:[.7,.7,.72],manana:[.88,.88,.88],dia:[.88,.91,.94],atardecer:[.8,.77,.75]};let tono=new T.Color(1,1,1),dim=1;
const pinta=o=>o.m.forEach(m=>{const k=o.v,b=m.userData.b+(1-m.userData.b)*k;m.color.copy(m.userData.base);const f=(1-(1-dim)*(1-k))*b;m.color.r*=f*(tono.r+(1-tono.r)*k);m.color.g*=f*(tono.g+(1-tono.g)*k);m.color.b*=f*(tono.b+(1-tono.b)*k)});
let zona='',sobre=null,act=null,dir=0,fin=null;
const st=x=>x*x*(3-2*x),tmp=new T.Vector3(),tq=new T.Quaternion(),giro=Q(0,-Math.PI/2,0);
const medidas=()=>{const w=innerWidth,h=innerHeight;let H=Math.min(h-(w<860?150:122),840),W=H*A;const uno=w<Math.max(860,h*.9);const mx=uno?w-28:(w-150)/2;if(W>mx){W=mx;H=W/A}return{W:Math.round(W),H:Math.round(H),uno,cy:uno?-18:-14}};
function pose(o){const e=st(o.k),p=tmp.lerpVectors(o.A.p,o.B.p,e);tq.slerpQuaternions(o.A.q,o.B.q,e);o.g.scale.set(1,1,1);
 if(o.v>0){const{H,cy}=medidas(),d=o.h/(2*Math.tan(vf()*Math.PI/360))*innerHeight/H,u=st(o.v),px=2*d*Math.tan(vf()*Math.PI/360)/innerHeight;const f=new T.Vector3(0,-cy*px,-(d+o.t/2)).applyQuaternion(cam.quaternion).add(cam.position),c=p.clone();c.z+=o.caso?.1:.5;c.y+=o.caso?.2:0;
  const a=p.clone().lerp(c,u),b=c.lerp(f,u);o.g.position.copy(a.lerp(b,u));const r=st(Math.max(0,Math.min(1,(o.v-(o.caso?0:.22))/(o.caso?1:.78))));o.g.quaternion.copy(tq).slerp(cam.quaternion.clone().multiply(giro),r);o.g.scale.z=1+(o.h*A/o.d-1)*r}
 else{o.g.position.copy(p);o.g.quaternion.copy(tq)}
 if(o.f)o.f.material.opacity=.55*e*(1-Math.min(1,o.v*4))}
function tick(dt){let mov=false;todos.forEach(o=>{const m=o.caso?(zona==='casos'?1:0):(o===sobre&&!act?1:0),ve=o.caso?1.7:7;let ch=o.p;
  if(o.k!==m){o.k=still?m:Math.max(0,Math.min(1,o.k+Math.sign(m-o.k)*dt*ve));ch=1}
  if(o===act&&dir){o.v=still?(dir>0?1:0):Math.max(0,Math.min(1,o.v+dir*dt/.95));ch=1;if(o.v===(dir>0?1:0)){dir=0;const f=fin;fin=null;if(o.v===0)act=null;f&&f()}}
  if(ch||o.v>0){pose(o);pinta(o);mov=true}o.p=0});return mov}
todos.forEach(o=>o.p=1);
// Los títulos se dibujan de nuevo cuando ya cargó la tipografía.
function letras(){todos.forEach(o=>{o.tapa=tapa(o);const c=(m,k)=>{m.map.dispose();m.map=tex(k)};c(o.m[0],o.tapa);if(!o.caso)c(o.m[4],lomo(o));o.p=1});ensucia()}
// ---------- lector ----------
const css=document.createElement('style');css.textContent=`
#lector{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:none;color:#202022;overflow:hidden;outline:0}#lector::backdrop{background:rgba(10,10,10,.78);opacity:0;transition:opacity .45s}#lector.on::backdrop{opacity:1}
#lector .mesa{position:absolute;inset:0;perspective:2400px;perspective-origin:50% 45%}
#lector .lib{position:absolute;left:50%;top:50%;transform-style:preserve-3d}
#lector .hj{position:absolute;top:0;width:var(--w);height:var(--h);overflow:hidden;background:#f5f5f7;border-radius:0 5px 5px 0}#lector .iz{left:0;border-radius:5px 0 0 5px}#lector .de{right:0}
#lector .hoja{position:absolute;right:0;top:0;width:var(--w);height:var(--h);transform-origin:0 50%;transform-style:preserve-3d}#lector .hoja .hj{backface-visibility:hidden;-webkit-backface-visibility:hidden;left:0}#lector .hoja .at{transform:rotateY(180deg);border-radius:5px 0 0 5px}
#lector .hj::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(55,55,55,.24),rgba(55,55,55,.05) 5%,transparent 14%)}#lector .iz::after,#lector .at::after{background:linear-gradient(270deg,rgba(55,55,55,.24),rgba(55,55,55,.05) 5%,transparent 14%)}
#lector .som{position:absolute;inset:0;background:#1b1b1d;opacity:0;pointer-events:none;z-index:2}
#lector .bs{position:absolute;inset:0;border-radius:6px;box-shadow:0 26px 70px rgba(0,0,0,.55)}#lector .uno .bs{left:auto;width:var(--w)}
#lector .v{position:absolute;left:var(--mx);top:var(--my);width:var(--cw);height:var(--ch);column-width:var(--cw);column-gap:var(--gap);column-fill:auto;font-size:var(--fs);line-height:1.5;overflow-wrap:break-word}
#lector .num{position:absolute;bottom:calc(var(--my)*.38);left:0;right:0;text-align:center;font-size:13px;color:#69696b;font-variant-numeric:tabular-nums}
#lector .tp .v,#lector .tp .num,#lector .gu .v,#lector .gu .num,#lector .bl .v,#lector .bl .num,#lector .no{display:none}#lector .hj>canvas{display:none;width:100%;height:100%}#lector .tp>canvas{display:block}#lector .tp::after{background:none}#lector .gu{background:var(--c)}#lector .gu::before{content:'Facundo Zupel';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-2deg);background:#f0f0f2;color:#3a3a3c;font:700 30px/1 Caveat,cursive;padding:18px 26px;border-radius:3px;white-space:nowrap}
#lector .v>*:first-child{margin-top:0}#lector h1{font-size:1.85em;line-height:1.12;font-weight:600;margin:0 0 .5em;text-wrap:balance;hyphens:manual}#lector h2{font-size:1.36em;line-height:1.2;font-weight:600;margin:1.3em 0 .45em;break-after:avoid;hyphens:manual;text-wrap:balance}#lector h3{font-size:1.08em;line-height:1.3;font-weight:600;margin:1.1em 0 .3em;break-after:avoid;hyphens:manual}
#lector p{margin:0 0 .8em;orphans:2;widows:2}#lector ul,#lector ol{margin:0 0 .9em;padding-left:1.2em}#lector li{margin:.3em 0}#lector a{color:#a8481f;text-underline-offset:2px}
#lector blockquote{margin:0 0 .9em;padding:.7em 1em;background:#e5e5e7;border-radius:8px}#lector blockquote p:last-child{margin:0}
#lector img{display:block;width:100%;height:auto;max-height:calc(var(--ch)*.6);object-fit:contain;border-radius:6px;margin:0 0 .9em;break-inside:avoid}
#lector table{width:100%;border-collapse:collapse;font-size:.86em;line-height:1.35;margin:0 0 1em;hyphens:manual;break-inside:avoid}#lector tr{break-inside:avoid}#lector th,#lector td{text-align:left;vertical-align:top;padding:.45em .5em .45em 0;border-bottom:1px solid #cbcbcd}#lector th{font-weight:600}
#lector pre{background:#202022;color:#eaeaec;padding:.8em;border-radius:6px;font-size:.76em;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 1em;hyphens:none}#lector code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.92em;hyphens:none}#lector :not(pre)>code{background:#e5e5e7;padding:.05em .3em;border-radius:4px}
#lector .fe{color:#69696b;font-size:.9em}#lector .ba{font-size:1.1em}#lector .caps{list-style:none;padding:0;margin:0}#lector .caps li{margin:0}#lector .caps button{display:flex;justify-content:space-between;gap:12px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #cbcbcd;padding:.55em 0;line-height:1.3;color:inherit;hyphens:manual}#lector .caps button:hover{color:#a8481f}#lector .caps span{flex:none;color:#69696b;font-variant-numeric:tabular-nums}
#lector .fin{break-inside:avoid;margin-top:1.6em;padding-top:1em;border-top:1px solid #cbcbcd}#lector .fin button,#lector .fin a{display:inline-flex;align-items:center;min-height:44px;padding:0 1em;border-radius:8px;margin:0 6px 8px 0;font-weight:500;text-decoration:none}#lector .fin button{background:#a8481f;color:#fff;border:0}#lector .fin a{border:1px solid #6a6b6f;color:inherit}
#lector :focus-visible{outline:2px solid #a8481f}#lector .ctl :focus-visible{outline-color:#ffffff}
#lector .ctl{opacity:0;transition:opacity .3s}#lector.li .ctl{opacity:1}#lector .ctl button{position:absolute;border:0;border-radius:10px;background:#272729;color:#f0f0f2;height:48px;min-width:48px;padding:0 16px;font-weight:500}#lector .ctl button:hover{background:#3a3a3c}#lector .ctl button:disabled{opacity:.35;cursor:default}
#lector .ce{right:16px;top:16px}#lector .an,#lector .si{top:50%;margin-top:-24px}#lector .an{left:16px}#lector .si{right:16px}#lector .ctl p{position:absolute;margin:0;left:50%;transform:translateX(-50%);bottom:14px;padding:7px 14px;border-radius:10px;background:#272729;white-space:nowrap;color:#dedee0;font-size:15px;font-variant-numeric:tabular-nums;pointer-events:none}
#lector .ctl p:empty{display:none}#lector svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media(max-width:859px){#lector .an,#lector .si{top:auto;bottom:12px;margin:0}#lector .ctl p{bottom:18px}#lector .ce{top:10px;right:10px}}`;document.head.append(css);
const L=document.createElement('dialog');L.id='lector';const hj=c=>`<div class="hj ${c}"><canvas></canvas><div class="v" lang="es"></div><div class="num"></div><div class="som"></div></div>`,fl=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
L.innerHTML=`<div class="mesa"><div class="lib"><div class="bs"></div>${hj('iz')}${hj('de')}<div class="hoja no">${hj('ad')}${hj('at')}</div></div></div><div class="ctl"><button class="an" aria-label="Hoja anterior">${fl('M15 5l-7 7 7 7')}</button><button class="si" aria-label="Hoja siguiente">${fl('M9 5l7 7-7 7')}</button><p aria-live="polite"></p><button class="ce">Cerrar</button></div>`;document.body.append(L);
const $=s=>L.querySelector(s),lib=$('.lib'),hoja=$('.hoja'),IZ=$('.iz'),DE=$('.de'),AD=$('.ad'),AT=$('.at');[IZ,AD,AT].forEach(e=>e.setAttribute('aria-hidden','true'));
let M=null,N=1,pg=-2,giroN=false,pend=null,caps=[],listo=false,alIr=null;
// Hojas: -2 tapa, -1 guarda, 0..N-1 texto, N en blanco. En pantallas anchas pg es la hoja de la derecha.
function cara(el,n){el.classList.remove('tp','gu','bl','no');if(n===-2)el.classList.add('tp');else if(n===-1)el.classList.add('gu');else if(n<-2)el.classList.add('no');else if(n>=N)el.classList.add('bl');else{el.querySelector('.v').style.transform=`translateX(${-n*(M.cw+M.gap)}px)`;el.querySelector('.num').textContent=n+1}}
const lado=n=>M.uno?-3:n-1,ult=()=>M.uno?N-1:2*Math.ceil((N-1)/2);
function pinto(){cara(DE,pg);cara(IZ,lado(pg));hoja.classList.add('no');$('.an').disabled=pg<=0;$('.si').disabled=pg>=ult();const a=M.uno?pg+1:Math.max(1,pg),b=M.uno?a:Math.min(N,pg+1);$('.ctl p').textContent=pg<0?'':(a===b?`Hoja ${a}`:`Hojas ${a} y ${b}`)+` de ${N}`;IZ.querySelectorAll('a,button').forEach(e=>e.tabIndex=-1)}
const corre=()=>M.uno?0:pg<0?-M.W/2:0;
async function ir(n){n=Math.max(-2,Math.min(ult(),n));if(n===pg)return;if(giroN){pend=n;return}const de=pg,av=n>de;if(still){pg=n;pinto();lib.style.translate=corre()+'px';return}
 giroN=true;hoja.classList.remove('no');const ms=de<0||n<0?950:680,ez='cubic-bezier(.45,.05,.3,1)';
 if(av){cara(AD,de);cara(AT,M.uno?N:n-1);cara(DE,n);cara(IZ,lado(de))}else{cara(AD,n);cara(AT,M.uno?N:de-1);cara(IZ,lado(n));cara(DE,de)}
 const o={duration:ms,easing:ez,fill:'both'},g=['rotateY(0deg)','rotateY(-180deg)'],k=av?g:g.slice().reverse();pg=n;const an=[hoja.animate(k.map(t=>({transform:t})),o)];
 const s=(e,f)=>an.push(e.querySelector('.som').animate(f.map(x=>({opacity:x})),o));s(AD,av?[0,.35]:[.35,0]);s(AT,av?[.35,0]:[0,.35]);s(av?DE:IZ,[.3,0]);
 if(M.uno)an.push(hoja.animate(av?[{opacity:1},{opacity:1,offset:.6},{opacity:0}]:[{opacity:0},{opacity:1,offset:.4},{opacity:1}],o));
 lib.style.transition=`translate ${ms}ms ${ez}`;lib.style.translate=corre()+'px';
 await Promise.all(an.map(a=>a.finished)).catch(()=>{});pinto();an.forEach(a=>a.cancel());giroN=false;if(pend!==null){const q=pend;pend=null;ir(q)}}
function mide(){M=medidas();const fs=Math.max(15,Math.min(18,M.W*.0345)),mx=Math.round(M.W*(M.uno?.075:.095)),my=Math.round(M.H*.075);M.cw=M.W-2*mx;M.ch=M.H-2*my-8;M.gap=2*mx+24;const s=L.style;for(const[k,v]of Object.entries({w:M.W,h:M.H,mx,my,cw:M.cw,ch:M.ch,gap:M.gap,fs}))s.setProperty('--'+k,v+'px');
 const w=M.uno?M.W:M.W*2;lib.classList.toggle('uno',M.uno);lib.style.width=w+'px';lib.style.height=M.H+'px';lib.style.margin=`${-M.H/2+M.cy}px 0 0 ${-w/2}px`}
function pagina(){const v=DE.querySelector('.v');DE.classList.remove('tp','gu','bl','no');v.style.transform='none';N=Math.max(1,Math.round((v.scrollWidth+M.gap)/(M.cw+M.gap)));const x0=v.getBoundingClientRect().left;caps=[...v.querySelectorAll('h2')].map(h=>Math.max(0,Math.round((h.getBoundingClientRect().left-x0)/(M.cw+M.gap))));L.querySelectorAll('.v').forEach(q=>q.querySelectorAll('.caps span').forEach((s,i)=>s.textContent=(caps[i]??0)+1))}
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function llena(b){let h;if(!b)h=`<h1>No se pudo abrir</h1><p>Revisa tu conexión, cierra y vuelve a intentarlo.</p>`;else{const t=[...b.h.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(m=>m[1]);h=`<h1>${esc(b.t)}</h1><p class="fe">${esc(b.k)}</p><p class="ba">${esc(b.d)}</p>${b.e||''}${t.length>3&&!b.caso&&!b.e?`<h3>Capítulos</h3><ol class="caps">${t.map((x,i)=>`<li><button data-cap="${i}">${x}<span></span></button></li>`).join('')}</ol><div style="break-after:column"></div>`:''}${b.h}<div class="fin"><p>¿Te pasa algo parecido en tu operación?</p><button data-ir>Conversemos</button>${b.u?`<a href="${b.u}" target="_blank" rel="noopener">${b.caso?'Leer el caso completo':'Ver en el blog'}</a>`:''}</div>`}
 L.querySelectorAll('.v').forEach(v=>v.innerHTML=h)}
const cache={};const trae=s=>cache[s]=cache[s]||fetch(`/oficina/libros/${s}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete cache[s];return null});
let foco=null;
function abrir(o){if(act)return;foco=document.activeElement;act=o;dir=1;listo=false;const datos=trae(o.s);ensucia();
 fin=async()=>{L.style.setProperty('--c',o.c);L.setAttribute('aria-label',o.n);L.querySelectorAll('.hj>canvas').forEach(c=>{c.width=680;c.height=1000;c.getContext('2d').drawImage(o.tapa,0,0)});pg=-2;N=1;mide();lib.style.transition='none';lib.style.translate=corre()+'px';L.classList.remove('li');pinto();L.showModal();$('.ce').focus({preventScroll:true});L.classList.add('on');
  const b=await datos;if(act!==o||!L.open)return;llena(b);try{await document.fonts.load('600 20px Figtree');await document.fonts.load('400 16px Figtree')}catch(e){}pagina();cara(DE,-2);o.g.visible=false;ensucia();void lib.offsetWidth;listo=true;L.classList.add('li');ir(0)}}
async function cerrar(luego){if(!L.open||!act)return;const o=act;listo=false;L.classList.remove('li');pend=null;for(let i=0;giroN&&i<60;i++)await new Promise(r=>setTimeout(r,30));if(act!==o)return;await ir(-2);o.g.visible=true;o.v=1;pose(o);ensucia();L.classList.remove('on');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));L.close();dir=-1;fin=()=>{foco&&foco.isConnected&&foco.focus({preventScroll:true});typeof luego==='function'&&luego()};ensucia()}
const pasa=d=>{if(listo)ir((giroN&&pend!==null?pend:pg)+d*(M.uno?1:2))};
$('.an').onclick=()=>pasa(-1);$('.si').onclick=()=>pasa(1);$('.ce').onclick=()=>cerrar();L.addEventListener('cancel',e=>{e.preventDefault();cerrar()});
L.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();cerrar()}const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();pasa(d)}if(listo&&e.key==='Home'){e.preventDefault();ir(0)}if(listo&&e.key==='End'){e.preventDefault();ir(ult())}});
const aHoja=n=>ir(M.uno?n:2*Math.ceil(n/2));
L.addEventListener('click',e=>{const b=e.target.closest('[data-cap]'),l=e.target.closest('[data-libro]');if(b)aHoja(caps[+b.dataset.cap]);else if(l){e.preventDefault();const o=todos.find(q=>q.s===l.dataset.libro);if(o&&o!==act)cerrar(()=>abrir(o))}else if(e.target.closest('[data-ir]'))cerrar(()=>alIr&&alIr());else if(e.target===$('.mesa'))cerrar()});
// Si el foco del teclado cae en otra hoja, el libro va a esa hoja.
DE.addEventListener('focusin',e=>{DE.scrollLeft=DE.scrollTop=0;if(!listo||giroN||!e.target.closest('.v'))return;const x=Math.floor((e.target.getBoundingClientRect().left-DE.querySelector('.v').getBoundingClientRect().left)/(M.cw+M.gap));if(x!==pg&&x!==pg-1)aHoja(x)});
let tx=null;L.addEventListener('pointerdown',e=>{tx=e.pointerType==='mouse'?null:[e.clientX,e.clientY]});L.addEventListener('pointerup',e=>{if(!tx)return;const x=e.clientX-tx[0],y=e.clientY-tx[1];tx=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)pasa(x<0?1:-1)});L.style.touchAction='none';
addEventListener('resize',()=>{todos.forEach(o=>o.p=1);if(!L.open||!listo||!M)return;const r=pg/Math.max(1,N-1);mide();pagina();pg=pg<0?pg:Math.min(ult(),M.uno?Math.round(r*(N-1)):2*Math.round(r*(N-1)/2));lib.style.transition='none';lib.style.translate=corre()+'px';pinto()});
return{tick,abrir,letras,de:z=>todos.filter(o=>o.zona===z),get activo(){return!!act},get estado(){return{pg,N,uno:M&&M.uno,giroN,listo}},
 zona(z){zona=z||'';sobre=null},sobre(o){if(sobre===o)return;sobre=o;ensucia()},toca:ray=>{const h=ray.intersectObjects(todos.map(o=>o.g))[0];return h?todos.find(o=>o.g===h.object):null},
 luz(a,b,k){const q=LZ[a],w=LZ[b];tono.setRGB(...q.map((x,i)=>x+(w[i]-x)*k));todos.forEach(o=>o.p=1)},dim(c){dim=c;todos.forEach(o=>o.p=1)},set alIr(f){alIr=f}}};

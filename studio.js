// 큐빅 스튜디오: 기기, 스톤, 밑그림, 도구. 길이 단위 1 = 10mm
const Q=window.Q={};
{
const $=i=>document.getElementById(i),T=window.THREE,PI=Math.PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=(x,y,z)=>new T.Vector3(x,y,z);
Object.assign(Q,{$,calm});

// ---------- 몰에 있는 기기와 색. nic: 니코틴 1% 제품
const DEV=[
{n:'X-POD',kind:'box',nic:0,c:[
 {n:'에쉬핑크',a:'#f4bfd4',tip:'#f2f5fb',st:'#cf5f86'},{n:'라일락퍼플',a:'#a19fd6',tip:'#f2f5fb',st:'#6f6cc0'},{n:'아보카도그린',a:'#c3e3b4',tip:'#f2f5fb',st:'#5f9f62'},{n:'쉐도우그레이',a:'#77777d',tip:'#6d6f76',st:'#7f8794'},{n:'건블랙',a:'#2c2c31',tip:'#55565c',st:'#454049'}]},
{n:'네오핏',kind:'neo',nic:1,c:[
 {n:'블그레',a:'#b6ecb4',pod:'#4a1590',btn:'#9b35ee',st:'#5fa57c'},{n:'스라체',a:'#a4def1',pod:'#a80f18',btn:'#e8191c',st:'#4f9dba'},{n:'자허블',a:'#f3dc6c',pod:'#0f5c26',btn:'#3aa24a',st:'#bd9c35'},{n:'아샷추',a:'#f7b069',pod:'#0f3688',btn:'#2a63dc',st:'#cb8248'}]},
{n:'더화이트',kind:'box',nic:1,c:[
 {n:'그레이프',a:'#f4f4f6',tip:'#7a55d8',st:'#7e67bd'},{n:'파인애플',a:'#f4f4f6',tip:'#f0bd22',st:'#c99a2c'},{n:'망고',a:'#f4f4f6',tip:'#e2901a',st:'#c77f36'}]},
{n:'XP-18000',kind:'box',nic:1,dots:1,c:[
 {n:'멘솔',a:'#b5304c',b:'#37c4b9',tip:'#d2506e',d:'#7ff6ee',st:'#3f9a9a'},{n:'그린그레이프',a:'#8b2676',b:'#3f80ea',tip:'#9c2f7c',d:'#f0a6e6',st:'#6a55b5'},{n:'퍼킹팹',a:'#5c1b2c',b:'#d9a240',tip:'#7a2436',d:'#f0c674',st:'#a56a3c'},{n:'파인애플',a:'#d6503f',b:'#f3cb4b',tip:'#d8604f',d:'#ffe27a',st:'#cf7c3e'}]}];
const COL=[['크리스털','#f3f7ff'],['샴페인','#f2c179'],['로즈','#ff6f9f'],['루비','#d01038'],['사파이어','#2450f0'],['아쿠아','#62dcf0'],['에메랄드','#0c9a63'],['제트','#1b1b22']];
const SHAPE=['라운드','프린세스','물방울','마퀴즈','바게트','하트','별','진주'];
Object.assign(Q,{DEV,COL,SHAPE});

// ---------- 상태
const S=Q.S={on:0,dev:0,col:0,tab:0,tool:0,h:0,c:['#f3f7ff'],mix:0,s:4,a:0,mir:1,fol:1,guide:1,say:'',dir:0,big:1,snd:1,space:0,fresh:1,st:[],done:0};
let slots=[],hist=[],redo=[],born=new Map(),uid=1;Q.born=born;
const save=()=>{try{const {on,done,...o}=S;localStorage.setItem('cubic2',JSON.stringify(o))}catch(e){}};
const cur=Q.cur=()=>DEV[S.dev].c[S.col];

// ---------- 소리
let ac;const actx=Q.actx=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume();return ac};
const ping=Q.ping=(n,v=.045,w=0)=>{if(!S.snd)return;try{const A=actx(),t=A.currentTime+w;[1,2.76].forEach((k,i)=>{const o=A.createOscillator(),g=A.createGain();o.frequency.value=1180*Math.pow(2,n/12)*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(1+i*1.6),t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+(i?.11:.24));o.connect(g).connect(A.destination);o.start(t);o.stop(t+.3)})}catch(e){}};
const PENTA=[0,2,4,7,9,12,14,16,19,21];

// ---------- 스톤 모양(반지름 .5 기준)
const ring=(n,f)=>[...Array(n)].map((_,i)=>f(i/n*2*PI,i));
const OUT=[ring(16,t=>[.5*Math.cos(t),.5*Math.sin(t)]),
 [[.46,-.34],[.46,0],[.46,.34],[.34,.46],[0,.46],[-.34,.46],[-.46,.34],[-.46,0],[-.46,-.34],[-.34,-.46],[0,-.46],[.34,-.46]],
 ring(16,t=>{const u=PI/2+t,s=Math.sin(u),c=Math.cos(u),k=Math.pow((1-s)/2,.62);return [c*.515*k,s*.62-.04]}),
 ring(16,t=>{const s=Math.sin(t),c=Math.cos(t);return [Math.sign(c)*.3*Math.pow(Math.abs(c),1.35),s*.68]}),
 [[.24,-.46],[.24,0],[.24,.46],[.16,.56],[-.16,.56],[-.24,.46],[-.24,0],[-.24,-.46],[-.16,-.56],[.16,-.56]],
 ring(22,t=>{const u=PI/2-t,s=Math.sin(-t);return [-16*s*s*s/33,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/33+.06]}),
 ring(10,(t,i)=>{const r=i%2?.27:.58,u=t+PI/2;return [r*Math.cos(u),r*Math.sin(u)]}),
 ring(16,t=>[.5*Math.cos(t),.5*Math.sin(t)])];
const RAD=[.5,.5,.5,.42,.42,.48,.46,.5];
const svgGem=(h,c)=>{const o=OUT[h],n=o.length;if(h==7)return `<svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="15" fill="${c}" stroke="#1d1418" stroke-opacity=".35" stroke-width=".8"/><circle cx="-5" cy="-6" r="5" fill="#fff" opacity=".85"/><path d="M-13 5A14 14 0 0 0 11 9" stroke="#000" stroke-opacity=".12" stroke-width="4" fill="none"/></svg>`;
 const p=k=>o.map(q=>(q[0]*k*30).toFixed(1)+','+(-q[1]*k*30).toFixed(1)),a=p(1),m=p(.56);
 return `<svg viewBox="-20 -20 40 40" aria-hidden="true"><polygon points="${a.join(' ')}" fill="${c}" stroke="#1d1418" stroke-opacity=".45" stroke-width=".8"/>${o.map((_,i)=>`<polygon points="${a[i]} ${a[(i+1)%n]} ${m[(i+1)%n]} ${m[i]}" fill="${i%3==0?'#000':'#fff'}" opacity="${[.2,.5,.12,.3][i%4]}"/>`).join('')}<polygon points="${m.join(' ')}" fill="#fff" opacity=".32"/></svg>`};

if(!T)$('wait').textContent='3D를 불러오지 못했어요. 새로고침해 주세요.';
else{
// ---------- 장면과 조명
const cv=$('cv'),gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});gl.toneMapping=T.LinearToneMapping;gl.toneMappingExposure=.92;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,200),dev=new T.Group(),shell=new T.Group();dev.add(shell);sc.add(dev);
const pm=new T.PMREMGenerator(gl);
const envOf=(L,base)=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:base,side:T.BackSide})));L.forEach(([x,y,z,w,h,c,k])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)});return pm.fromScene(s,0,.1,60).texture};
const envBody=envOf([[-9,6,7,6,13,'#fff',4.2],[10,3,5,3,14,'#fff',3.2],[0,13,2,14,8,'#fff',2.4],[0,-12,4,16,8,'#ffe9ee',.7],[0,2,14,5,3,'#fff',.7],[8,5,-9,6,10,'#fff',2.6],[-9,2,-8,3,12,'#fff',2]],'#a8a2a7');
const seedR=s=>()=>(s=(s*16807)%2147483647)/2147483647,rr=seedR(5),dirs=(R,u)=>{const t=rr()*PI*2,q=Math.sqrt(1-u*u);return [R*q*Math.cos(t),R*q*Math.sin(t),R*u]},one=a=>a[rr()*a.length|0];
const envGem=envOf([...[...Array(210)].map(()=>{const p=dirs(17,rr()*2-1),k=rr();return [...p,3+rr()*4,3+rr()*4,one(['#fff','#dfe8ff','#fff3e6','#cfd8f2']),k<.3?.05+k*.5:k<.8?.35+k*.6:1.2+k]}),...[...Array(90)].map(()=>[...dirs(15,rr()*1.7-.75),1.6+rr()*2.6,1.6+rr()*2.6,one(['#fff','#fff','#fff','#ffd9a0','#a8dcff','#ffb0dc']),1.4+rr()*3.6]),[-7,8,10,7,9,'#fff',5],[9,-5,9,6,6,'#fff',2.6]],'#7f889e');
sc.environment=envBody;const key=new T.DirectionalLight('#fff',1);key.position.set(-4,7,9);sc.add(key,new T.AmbientLight('#fff',.25));

// ---------- 도형. r: [오른위, 왼위, 왼아래, 오른아래] 모서리
const outline=(w,h,r,n=12)=>{const R=Array.isArray(r)?r:[r,r,r,r],o=[];[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([a,b],q)=>{for(let i=0;i<=n;i++){const t=(q+i/n)*PI/2;o.push([a*(w/2-R[q]),b*(h/2-R[q]),Math.cos(t),Math.sin(t),R[q]])}});return o};
const geo=(p,nn,ix)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(nn)g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setIndex(ix);if(!nn)g.computeVertexNormals();return g};
const slab=(w,h,d,r,b)=>{const o=outline(w,h,r),N=o.length,p=[],nn=[],ix=[],M=20;for(let j=0;j<=M;j++){const t=j/M*PI,up=j<=M/2?1:-1,s=Math.sin(t),c=Math.cos(t);o.forEach(([cx,cy,x,y,R])=>{const f=R-b+b*s;p.push(cx+x*f,cy+y*f,up*(d/2-b)+b*c);nn.push(x*s,y*s,c)})}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,e=j*N+(i+1)%N;ix.push(a,a+N,e,e,a+N,e+N)}
 [[0,1],[M,-1]].forEach(([j,s])=>{const k=p.length/3;p.push(0,0,s*d/2);nn.push(0,0,s);for(let i=0;i<N;i++){p.push(p[(j*N+i)*3],p[(j*N+i)*3+1],s*d/2);nn.push(0,0,s)}for(let i=0;i<N;i++){const a=k+1+i,e=k+1+(i+1)%N;s>0?ix.push(k,a,e):ix.push(k,e,a)}});return geo(p,nn,ix)};
const loft=L=>{const p=[],ix=[];let N;L.forEach(([w,d,r,y])=>{const o=outline(w,d,r,8);N=o.length;o.forEach(([cx,cz,x,z])=>p.push(cx+x*r,y,cz+z*r))});for(let j=0;j<L.length-1;j++)for(let i=0;i<N;i++){const a=j*N+i,e=j*N+(i+1)%N;ix.push(a,a+N,e,e,a+N,e+N)}const t=(L.length-1)*N,k=p.length/3;p.push(0,L[L.length-1][3],0);for(let i=0;i<N;i++)ix.push(k,t+(i+1)%N,t+i);return geo(p,null,ix)};
const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return {x,t}};

// ---------- 기기 조립. solid: 스톤을 박을 수 있는 면, block: 막는 부품
let solid=[],block=[],zone,tipY=5.6,tipX=0,glow=[];const scr=canvasTex(512,336);
const mk=(g,m,x=0,y=0,z=0,par=shell)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o};
const phys=o=>new T.MeshPhysicalMaterial(o),dark=()=>new T.MeshStandardMaterial({color:'#121216',roughness:.45});
const build=()=>{shell.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map&&o.material.map!==scr.t&&o.material.map.dispose();o.material.dispose()}});shell.clear();solid=[];block=[];glow=[];const k=DEV[S.dev],c=cur();
 if(k.kind=='box'){const W=4.7,H=8.3,D=2.5,SC=-2.45,m=phys({color:c.b?'#fff':c.a,roughness:.46,clearcoat:.5,clearcoatRoughness:.22,envMapIntensity:c.a=='#f4f4f6'?.8:1.02,vertexColors:!!c.b}),g=slab(W,H,D,.72,.3);
  if(c.b){const A=new T.Color(c.a),B=new T.Color(c.b),P=g.attributes.position,q=[];for(let i=0;i<P.count;i++){let t=(2.2-P.getY(i))/4.6;t=t<0?0:t>1?1:t;t=t*t*(3-2*t);const e=A.clone().lerp(B,t);q.push(e.r,e.g,e.b)}g.setAttribute('color',new T.Float32BufferAttribute(q,3));
   // 세로로 촘촘한 면이 없어 색이 끊기지 않도록 옆면에 띠를 나눠 넣는다
  }
  if(c.b){g.dispose();const g2=slabFine(W,H,D,.72,.3,c);solid.push(mk(g2,m))}else solid.push(mk(g,m));
  if(k.dots){const t=canvasTex(470,560),x=t.x;x.fillStyle=c.d;for(let j=0;j<27;j++)for(let i=0;i<23;i++){const X=12+i*20.4+(j%2?10.2:0),Y=14+j*20,r=Math.hypot((X-235)/250,(Y-215)/330);const s=6.4*(1-r)*1.25;if(s<.9)continue;x.beginPath();x.moveTo(X,Y-s);x.lineTo(X+s,Y);x.lineTo(X,Y+s);x.lineTo(X-s,Y);x.fill()}
   mk(new T.PlaneGeometry(4.0,4.77),new T.MeshBasicMaterial({map:t.t,transparent:true,depthWrite:false,toneMapped:false,opacity:.92}),0,1.45,D/2+.003);block.push(mk(slab(.75,1.5,1.5,.3,.12),dark(),W/2-.28,H/2-.75,-.35))}
  block.push(mk(slab(3.5,2.3,.16,.42,.07),phys({color:'#08080b',roughness:.09,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.4}),0,SC,D/2));
  mk(new T.PlaneGeometry(3.15,3.15*336/512),new T.MeshBasicMaterial({map:scr.t,transparent:true,toneMapped:false,blending:T.AdditiveBlending,depthWrite:false}),0,SC,D/2+.086);
  const b=mk(slab(.42,1,.16,.2,.07),m.vertexColors?phys({color:c.b,roughness:.5}):m,-W/2,SC+.3,0);b.rotation.y=PI/2;block.push(b);const u=mk(slab(1,.36,.06,.17,.025),dark(),0,-H/2);u.rotation.x=PI/2;
  tip(c.tip,0,H/2,2.15,1.5);tipY=H/2+1.5;tipX=0;zone={x:1.93,t:3.78,b:-1.18,cx:0,scr:[3.5,2.3,SC],z:D/2};
 }else{const D=2.6,m=phys({color:c.a,roughness:.36,clearcoat:.6,clearcoatRoughness:.2});
  // 배터리: 오른쪽 모서리만 크게 둥글다. 팟: 색이 비치는 유리질
  solid.push(mk(slab(2.72,8.4,D,[.95,.3,.3,.95],.28),m,1.02,0,0));
  mk(slab(1.5,7.3,1.7,.4,.3),phys({color:new T.Color(c.pod).lerp(new T.Color('#fff'),.28),roughness:.35,emissive:c.pod,emissiveIntensity:.35}),-1.36,-.1,0);
  const pod=phys({color:c.pod,transparent:true,opacity:.9,roughness:.04,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.9});solid.push(mk(slab(2.02,8.0,D-.12,[.3,.62,.62,.3],.28),pod,-1.36,-.2,0));
  const t2=phys({color:c.pod,transparent:true,opacity:.92,roughness:.04,clearcoat:1,envMapIntensity:1.9});block.push(mk(loft([[1.6,1.5,.5,3.6],[1.52,1.42,.5,4.1],[1.46,1.2,.46,4.9],[1.34,.86,.36,5.55],[1.2,.72,.3,5.66]]),t2,-1.3));
  const s=mk(slab(1.12,7.3,.16,.5,.07),phys({color:'#08080b',roughness:.12,clearcoat:1,envMapIntensity:.6}),2.38,0,.12);s.rotation.y=PI/2;block.push(s);
  const L=(w,h,y,col,r)=>{const q=mk(slab(w,h,.04,r,.015),new T.MeshBasicMaterial({color:col,toneMapped:false}),2.475,y,.12);q.rotation.y=PI/2;return q};
  const pw=mk(slab(.78,.78,.08,.39,.035),phys({color:c.btn,roughness:.25,clearcoat:1,emissive:c.btn,emissiveIntensity:.35}),2.47,2.95,.12);pw.rotation.y=PI/2;
  glow.push(L(.09,1.7,1.35,'#ffffff',.044),L(.09,1.7,-.75,'#ffffff',.044));L(.42,.1,-2.0,'#6df0a0',.045);L(.42,.1,-2.35,'#ff4d5e',.045);L(.16,.42,-2.95,'#f3e85a',.07);
  const u=mk(slab(1,.36,.06,.17,.025),dark(),1.02,-4.2);u.rotation.x=PI/2;tipY=5.75;tipX=-1.3;zone={x:2.1,t:3.75,b:-3.75,cx:.02,z:D/2};
 }
 disp();shell.updateMatrixWorld(true)};
// 그라데이션 몸체: 옆면을 위아래로 잘게 나눈다
const slabFine=(w,h,d,r,b,c)=>{const g=slab(w,h,d,r,b).toNonIndexed(),P=g.attributes.position,N=g.attributes.normal,p=[],n=[],q=[],A=new T.Color(c.a),B=new T.Color(c.b);
 const put=(a,x)=>{p.push(a[0],a[1],a[2]);n.push(a[3],a[4],a[5]);let t=(2.2-a[1])/4.6;t=t<0?0:t>1?1:t;t=t*t*(3-2*t);const e=A.clone().lerp(B,t);q.push(e.r,e.g,e.b)},mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
 const cut=(t,k)=>{const e=[[0,1],[1,2],[2,0]].map(([i,j])=>[Math.abs(t[i][1]-t[j][1]),i,j]).sort((x,y)=>y[0]-x[0])[0];if(k&&e[0]>.55){const m=mid(t[e[1]],t[e[2]]),o=3-e[1]-e[2],u=[...t],v=[...t];u[e[2]]=m;v[e[1]]=m;cut(u,k-1);cut(v,k-1)}else t.forEach(put)};
 for(let i=0;i<P.count;i+=3)cut([0,1,2].map(j=>[P.getX(i+j),P.getY(i+j),P.getZ(i+j),N.getX(i+j),N.getY(i+j),N.getZ(i+j)]),7);
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(q,3));return o};
const tip=(col,x,y,w,d)=>{const clear=col=='#f2f5fb';block.push(mk(loft([[w,d,.6,y-.08],[w,d,.6,y+.1],[w-.15,d-.1,.55,y+.16]]),clear?dark():phys({color:col,roughness:.3,clearcoat:.6}),x));
 if(clear)mk(loft([[.78,.6,.29,y+.1],[.78,.6,.29,y+.95],[1.05,.55,.26,y+1.25]]),new T.MeshStandardMaterial({color:'#f6f7fb',roughness:.35}),x);else mk(loft([[.9,.66,.32,y+.1],[.9,.66,.32,y+.95],[1.1,.55,.26,y+1.3]]),phys({color:new T.Color(col).multiplyScalar(.5),roughness:.4}),x);
 const o=mk(loft([[1.95,1.32,.5,y+.14],[1.84,1.22,.46,y+.7],[1.66,.98,.4,y+1.36],[1.52,.84,.34,y+1.45]]),phys({color:col,transparent:true,opacity:clear?.34:.62,roughness:.06,clearcoat:1,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}),x);o.renderOrder=2;block.push(o)};
// 화면 숫자: 꾸밀 때는 스톤 수, 베이핑할 때는 초
const SEG=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
const disp=Q.disp=(txt,f)=>{const n=txt??String(Math.min(999,S.st.length)).padStart(2,'0'),x=scr.x;f=f??Math.min(1,S.st.length/120);x.clearRect(0,0,512,336);const w=78,h=150,gap=34,ds=[...n],W=ds.reduce((a,c)=>a+(c=='.'?20:w+gap),-gap);let X=256-W/2,Y=64;const seg=(a,on)=>{x.strokeStyle=on?'#fff':'#ffffff12';x.lineWidth=17;x.lineCap='round';x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(a[2],a[3]);x.stroke()};
 ds.forEach(ch=>{if(ch=='.'){x.fillStyle='#fff';x.beginPath();x.arc(X-gap/2+8,Y+h,11,0,7);x.fill();X+=20;return}const s=SEG[+ch],p=[[X+12,Y,X+w-12,Y],[X,Y+12,X,Y+h/2-12],[X+w,Y+12,X+w,Y+h/2-12],[X+12,Y+h/2,X+w-12,Y+h/2],[X,Y+h/2+12,X,Y+h-12],[X+w,Y+h/2+12,X+w,Y+h-12],[X+12,Y+h,X+w-12,Y+h]];[0,1].forEach(k=>p.forEach((q,i)=>{if((s[i]=='1')==!!k)seg(q,!!k)}));X+=w+gap});
 for(let i=0;i<27;i++){const t=(i/26-.5)*1.5;x.fillStyle=f>0&&i/26<=f?'#6df0c0':'#ffffff2e';x.beginPath();x.arc(256+Math.sin(t)*300,Math.cos(t)*74+214,6,0,7);x.fill()}scr.t.needsUpdate=true};
Q.led=k=>glow.forEach(m=>m.material.color.setRGB(.55+k*1.9,.55+k*1.9,.6+k*2.2));

// 그림자
const sh=canvasTex(128,128);{const g=sh.x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(.45,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');sh.x.fillStyle=g;sh.x.fillRect(0,0,128,128)}
const shade=mk(new T.PlaneGeometry(8.4,2.1),new T.MeshBasicMaterial({map:sh.t,transparent:true,depthWrite:false,toneMapped:false}),0,-4.95,-1,sc);

// ---------- 스톤 메시
const gemGeo=o=>{const n=o.length,p=[],nn=[],F=(a,b,c,k)=>{const m=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(c,a)).normalize();if(k)m.add(k).normalize();[a,b,c].forEach(q=>{p.push(q.x,q.y,q.z);nn.push(m.x,m.y,m.z)})},P=(q,s,z)=>V(q[0]*s,q[1]*s,z);
 const g0=o.map(q=>P(q,1,-.04)),g=o.map(q=>P(q,1,.07)),m=o.map((q,i)=>{const e=o[(i+1)%n];return P([(q[0]+e[0])/2,(q[1]+e[1])/2],.78,.165)}),t=o.map(q=>P(q,.5,.235)),c=V(0,0,.235);
 for(let i=0;i<n;i++){const e=(i+1)%n,l=(i+n-1)%n,j=(x,y)=>V(Math.sin(i*2.4)*x,Math.cos(i*3.1)*x,y);F(g0[i],g0[e],g[e]);F(g0[i],g[e],g[i]);F(g[i],g[e],m[i],j(.18,0));F(m[l],g[i],m[i],j(.22,.1));F(m[l],m[i],t[i],j(.2,.15));F(m[i],t[e],t[i],j(.24,.1));const a=Math.atan2(t[i].y+t[e].y,t[i].x+t[e].x),k=i%2?.62:-.5;F(c,t[i],t[e],V(Math.cos(a)*k,Math.sin(a)*k,0))}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(nn,3));return G};
const MAX=900,mGem=new T.MeshStandardMaterial({metalness:1,roughness:.035,envMap:envGem,envMapIntensity:1.25}),mPearl=phys({roughness:.24,clearcoat:1,clearcoatRoughness:.12,sheen:1,sheenColor:new T.Color('#ffd9ec'),sheenRoughness:.3,envMapIntensity:1.05});
const pearl=new T.SphereGeometry(.5,20,12,0,PI*2,0,PI/2);pearl.rotateX(PI/2);pearl.scale(1,1,.82);
const inst=OUT.map((o,i)=>{const m=new T.InstancedMesh(i==7?pearl:gemGeo(o),i==7?mPearl:mGem,MAX);m.count=0;m.frustumCulled=false;m.setColorAt(0,new T.Color('#fff'));dev.add(m);return m});
const slotM=new T.InstancedMesh(new T.RingGeometry(.36,.46,20),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthWrite:false}),MAX),slotD=new T.InstancedMesh(new T.CircleGeometry(.46,20),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.17,depthWrite:false}),MAX);[slotD,slotM].forEach(m=>{m.count=0;m.frustumCulled=false;dev.add(m)});
const pg=new T.BufferGeometry(),pP=new Float32Array(MAX*3),pN=new Float32Array(MAX*3),pF=new Float32Array(MAX*3),pS=new Float32Array(MAX);[['position',pP,3],['dir',pN,3],['fac',pF,3],['sz',pS,1]].forEach(([n,a,k])=>pg.setAttribute(n,new T.BufferAttribute(a,k)));
const pMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:{value:1},boost:{value:0}},
 vertexShader:`attribute vec3 dir,fac;attribute float sz;uniform float px,boost;varying float g;void main(){vec4 w=modelMatrix*vec4(position,1.);mat3 r=mat3(modelMatrix);vec3 n=normalize(r*dir),v=normalize(cameraPosition-w.xyz),l=normalize(vec3(-.35,.6,.8));float a=pow(max(dot(n,normalize(v+l)),0.),mix(1500.,260.,boost));g=a*smoothstep(.1,.5,dot(normalize(r*fac),v));vec4 p=viewMatrix*w;gl_Position=projectionMatrix*p;gl_PointSize=px*sz*length(r[0])*(.35+g*1.5)/-p.z;}`,
 fragmentShader:`varying float g;void main(){vec2 p=abs(gl_PointCoord*2.-1.);float s=exp(-p.x*22.)*exp(-p.y*3.4)+exp(-p.y*22.)*exp(-p.x*3.4)+.8*exp(-dot(p,p)*26.);s*=1.-smoothstep(.75,1.,max(p.x,p.y));gl_FragColor=vec4(vec3(1.),s*min(g*1.5,1.));if(gl_FragColor.a<.01)discard;}`});
const pts=new T.Points(pg,pMat);pts.frustumCulled=false;pts.renderOrder=4;dev.add(pts);
const O=new T.Object3D(),ZZ=V(0,0,1),n3=V(0,0,1),q1=new T.Quaternion(),q2=new T.Quaternion(),tc=new T.Color(),hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const seat=(p,n,a,s,up)=>{n3.fromArray(n);q1.setFromUnitVectors(ZZ,n3);if(n[2]<-.9){q1.setFromAxisAngle(V(0,1,0),PI)}q2.setFromAxisAngle(ZZ,a);O.quaternion.copy(q1).multiply(q2);O.position.set(p[0]+n[0]*up,p[1]+n[1]*up,p[2]+n[2]*up);O.scale.setScalar(s);O.updateMatrix();return O.matrix};
const lay=Q.lay=now=>{let live=false;const k=OUT.map(()=>0);S.st.forEach((g,i)=>{if(i>=MAX)return;const b=born.get(g.i);let e=1,z=0;if(b!=null){const t=(now-b)/300;if(t>=1)born.delete(g.i);else{live=true;if(t<0)e=.0001;else{const q=t-1;e=1+2.7*q*q*q+1.7*q*q;z=(1-t)*(1-t)*.9}}}
  const m=inst[g.h];m.setMatrixAt(k[g.h],seat(g.p,g.n,g.a,g.s*e,z));m.setColorAt(k[g.h],tc.set(g.c));k[g.h]++;const a=hash(g.i)*6.283,r=hash(g.i+.5)*.42,d=V(Math.cos(a)*r,Math.sin(a)*r,1).applyQuaternion(q1);
  pP.set([g.p[0]+g.n[0]*g.s*.4,g.p[1]+g.n[1]*g.s*.4,g.p[2]+g.n[2]*g.s*.4],i*3);pN.set([d.x,d.y,d.z],i*3);pF.set(g.n,i*3);pS[i]=e>.9&&g.h!=7?.6+g.s*1.5:0});
 inst.forEach((m,i)=>{m.count=k[i];m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true});pg.setDrawRange(0,Math.min(MAX,S.st.length));['position','dir','fac','sz'].forEach(n=>pg.attributes[n].needsUpdate=true);return live};
const near=(p,s)=>S.st.some(g=>(g.p[0]-p[0])**2+(g.p[1]-p[1])**2+(g.p[2]-p[2])**2<s*s);
const open=()=>slots.filter(q=>!near(q.p,q.s*.45));
const laySlots=()=>{let n=0;if(S.on&&!S.done)open().forEach(q=>{slotD.setMatrixAt(n,seat(q.p,q.n,0,q.s,.008));slotM.setMatrixAt(n++,seat(q.p,q.n,0,q.s,.014))});slotM.count=slotD.count=n;slotM.instanceMatrix.needsUpdate=slotD.instanceMatrix.needsUpdate=true};

// ---------- 표면 찾기
const ray=new T.Raycaster(),inv=new T.Matrix4(),lr=new T.Ray(),r3=v=>Math.round(v*1e3)/1e3;
const cast=(o,d)=>{ // 기기 좌표에서 쏜다. 막는 부품에 먼저 닿으면 null
 ray.ray.origin.copy(o);ray.ray.direction.copy(d);const keep=dev.matrixWorld.clone();dev.matrixWorld.identity();shell.children.forEach(m=>{m.matrixWorld.copy(m.matrix)});const h=ray.intersectObjects([...solid,...block],false)[0];dev.matrixWorld.copy(keep);shell.children.forEach(m=>m.matrixWorld.multiplyMatrices(dev.matrixWorld,m.matrix));if(!h||!solid.includes(h.object))return null;
 const g=h.object.geometry,N=g.attributes.normal,P=g.attributes.position,f=h.face,L=h.point.clone().applyMatrix4(h.object.matrix.clone().invert()),a=V(0,0,0).fromBufferAttribute(P,f.a),b=V(0,0,0).fromBufferAttribute(P,f.b),c=V(0,0,0).fromBufferAttribute(P,f.c),w=T.Triangle.getBarycoord(L,a,b,c,V(0,0,0));if(!w)return null;
 const n=V(0,0,0).addScaledVector(V(0,0,0).fromBufferAttribute(N,f.a),w.x).addScaledVector(V(0,0,0).fromBufferAttribute(N,f.b),w.y).addScaledVector(V(0,0,0).fromBufferAttribute(N,f.c),w.z).normalize();return {p:h.point.toArray().map(r3),n:n.toArray().map(r3)}};
const front=(x,y)=>cast(V(x,y,6),V(0,0,-1));
const hitAt=(cx,cy)=>{const r=cv.getBoundingClientRect();dev.updateMatrixWorld();ray.setFromCamera(new T.Vector2((cx-r.left)/r.width*2-1,1-(cy-r.top)/r.height*2),cam);inv.copy(dev.matrixWorld).invert();lr.copy(ray.ray).applyMatrix4(inv);return cast(lr.origin.clone(),lr.direction.clone())};
const mirror=h=>{const n=V(-h.n[0],h.n[1],h.n[2]),p=V(2*zone.cx-h.p[0],h.p[1],h.p[2]);return cast(p.clone().addScaledVector(n,1.2),n.negate())};

// ---------- 밑그림: 앞면에 그린 뒤 표면으로 내려붙인다
const arc=(f,x0,x1,step)=>{const o=[];let px=x0,py=f(x0),acc=step;for(let x=x0;x<=x1+1e-6;x+=.004){const y=f(x);acc+=Math.hypot(x-px,y-py);px=x;py=y;if(acc>=step){o.push([x,y]);acc=0}}const d=(x1-o[o.length-1][0])/2;return o.map(([x])=>[x+d,f(x+d)])};
const frame=(w,h,r,cx,cy,st)=>{const L=[w-2*r,PI*r/2,h-2*r,PI*r/2],P=2*(L[0]+L[1]+L[2]+L[3]),n=Math.round(P/st),x=cx-w/2,y=cy-h/2,S2=[...L,...L];return [...Array(n)].map((_,i)=>{let d=i*P/n,k=0;while(d>S2[k]){d-=S2[k];k++}const a=d/r,s=Math.sin(a),c=Math.cos(a);return [[x+r+d,y],[x+w-r+r*s,y+r-r*c],[x+w,y+r+d],[x+w-r+r*c,y+h-r+r*s],[x+w-r-d,y+h],[x+r-r*s,y+h-r+r*c],[x,y+h-r-d],[x+r-r*c,y+r-r*s]][k]})};
const GUIDE=[['없음',()=>[]],
['목걸이',z=>{const o=[],k=Math.min(1.25,(z.t-z.b)/4.96),Y=v=>z.t-v*k,X=z.x-.08;[[.16,.83,.3],[.76,1.83,.4],[1.48,3.28,.3]].forEach(([t,c,s])=>arc(x=>Y(c)+(Y(t)-Y(c))*Math.pow(Math.abs(x-z.cx)/X,2.1),z.cx-X,z.cx+X,s*1.12).forEach(([x,y])=>{if(s!=.3||c<1||Math.abs(x-z.cx)>.22)o.push([x,y,s])}));return [...o,[z.cx,Y(3.36),.4],[z.cx,Y(4),.85,2],[z.cx,Y(1.28),.44,2],[z.cx,Y(2.42),.52,2]]}],
['테두리',z=>(z.scr?frame(z.scr[0]+.42,z.scr[1]+.42,.62,0,z.scr[2],.31):[...frame(3.95,7.6,.7,0,0,.31)]).map(q=>[...q,.29])],
['물결',z=>{const o=[];for(let j=0;j<5;j++)arc(x=>z.t-.55-j*(z.t-z.b-.9)/4.4+Math.sin(x*1.7+j*.5)*.38,z.cx-z.x,z.cx+z.x,.33).forEach(q=>o.push([...q,j%2?.22:.31]));return o}],
['흩뿌리기',z=>{const r=seedR(11),o=[],H=z.t-z.b;for(let i=0;i<6000&&o.length<86*H/4.9;i++){const s=[.2,.3,.3,.4,.6][r()*5|0],x=z.cx+(r()-.5)*2*z.x,t=r(),y=z.t-t*H;if(r()<Math.pow(t,.75))continue;if(o.every(q=>Math.hypot(q[0]-x,q[1]-y)>(q[2]+s)/2+.03))o.push([x,y,s])}return o}],
['가득',z=>{const o=[];for(let y=z.t-.05,j=0;y>z.b;y-=.273,j++)for(let x=z.cx-z.x+(j%2?.157:0);x<=z.cx+z.x+.01;x+=.315)o.push([x,y,.305]);return o}]];
const setSlots=()=>{slots=GUIDE[S.guide][1](zone).map(([x,y,s,h])=>{const f=front(x,y);return f&&{...f,s,h}}).filter(Boolean)};

// ---------- 문구: 글자를 크게 그린 뒤 스톤 간격으로 읽는다
const wordSlots=()=>{const L=S.say.trim().split(/\s+/).filter(Boolean);if(!L.length)return [];const zw=2*zone.x,zh=zone.t-zone.b,[bw,bh]=S.dir?[zh,zw]:[zw,zh],F='800 100px "Pretendard Variable",Pretendard,"Noto Sans KR",sans-serif',c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});x.font=F;
 const w=Math.max(...L.map(t=>x.measureText(t).width)),ko=/[가-힣]/.test(S.say),lh=ko?104:88,k=Math.min(bw/w,bh/(lh*L.length))*(S.big?1:.62),em=100*k; // em: 글자 크기(cm)
 const s=Math.max(.15,Math.min(.4,em/(ko?13.5:9.2))),px=14,W=Math.ceil(bw/s),H=Math.ceil(em*lh/100*L.length/s)+1;c.width=W*px;c.height=H*px;x.font=F.replace('100px',(em/s*px).toFixed(1)+'px');x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';L.forEach((t,i)=>x.fillText(t,c.width/2,(i+.5)*em*lh/100/s*px+(ko?0:em/s*px*.02)));
 const d=x.getImageData(0,0,c.width,c.height).data,o=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){let a=0;for(let v=1;v<px;v+=2)for(let u=1;u<px;u+=2)a+=d[((j*px+v)*c.width+i*px+u)*4+3];if(a/(49*255)>.5)o.push([(i+.5-W/2)*s,(H/2-j-.5)*s])}
 const my=(zone.t+zone.b)/2;return o.map(([u,v])=>S.dir?[zone.cx+v,my-u]:[zone.cx+u,my+v]).map(([a,b])=>{const f=front(a,b);return f&&{...f,s:s*.97}}).filter(Boolean)};

// ---------- 박기, 옮기기, 지우기
const color=()=>S.c[S.mix?Math.random()*S.c.length|0:0];
const add=(h,o,wait=0)=>{const g={p:h.p,n:h.n,a:0,s:.4,h:0,c:color(),...o,i:uid++};S.st.push(g);born.set(g.i,performance.now()+wait);return g};
const snap=()=>{S.fresh=0;hist.push(JSON.stringify(S.st));if(hist.length>60)hist.shift();redo=[]};
let made=0,mvg=null;const tick=()=>{ping(PENTA[made++%10]);try{navigator.vibrate&&navigator.vibrate(7)}catch(e){}};
const fits=(p,r)=>S.st.every(g=>Math.hypot(g.p[0]-p[0],g.p[1]-p[1],g.p[2]-p[2])>(r+g.s*RAD[g.h])*1.02);
const put=(h,dirA)=>{let ch=false;const s=S.s/10,a=S.a*PI/180+(S.fol&&dirA!=null&&S.h>0&&S.h!=7?dirA:0);
 if(S.tool==3){const n=S.st.filter(g=>Math.hypot(g.p[0]-h.p[0],g.p[1]-h.p[1],g.p[2]-h.p[2])>g.s/2+.12);if(n.length<S.st.length){S.st=n;ch=true;ping(-14,.03)}}
 else{const q=slots.length?slots.filter(q=>Math.hypot(q.p[0]-h.p[0],q.p[1]-h.p[1],q.p[2]-h.p[2])<Math.max(.25,q.s*.62)):[];
  if(q.length)q.forEach(q=>{const old=S.st.find(g=>Math.hypot(g.p[0]-q.p[0],g.p[1]-q.p[1],g.p[2]-q.p[2])<q.s*.45),sh=q.h??S.h;if(old){if(!S.mix&&(old.c!=S.c[0]||old.h!=sh)){old.c=S.c[0];old.h=sh;born.set(old.i,performance.now());ch=true;tick()}}else if(S.st.length<MAX){add(q,{s:q.s,h:sh,a:sh==2?0:S.a*PI/180});ch=true;tick()}});
  else{const one=(h,a)=>{if(h&&S.st.length<MAX&&fits(h.p,s*RAD[S.h])){add(h,{s,h:S.h,a});ch=true;tick()}};one(h,a);if(S.mir&&Math.abs(h.p[0]-zone.cx)>.03)one(mirror(h),-a)}}
 if(ch){touch();after()}return ch};
const after=()=>{laySlots();disp();save();const n=S.st.length,o=open().length;$('tip').textContent=S.done||!S.on?'':S.tool==1?'어디든 끌면 돌아가요':S.tool==2?'스톤을 끌어서 옮기세요':S.tool==3?'지울 곳을 문지르세요':slots.length?(o?`밑그림 ${slots.length}칸 중 ${slots.length-o}칸 채웠어요`:`밑그림을 다 채웠어요`):n>=MAX?`스톤은 ${MAX}개까지예요`:`스톤 ${n}개`;const b=$('a-4'),r=$('a-5');if(b)b.disabled=!hist.length;if(r)r.disabled=!redo.length};

// ---------- 보기
const rot=Q.rot={x:.05,y:-.3,vx:0,vy:0,gx:null,gy:null};let drag=0,hold=0,spin=0,dirty=1,last=0,lv=true;Q.dirty=()=>{dirty=1};const touch=Q.touch=()=>{lv=true;dirty=1};
const aim=Q.aim=a=>{cam.aspect=a;const t=Math.tan(cam.fov*PI/360),y=a<1.1?.92:.5;cam.position.set(0,y,Math.max((a<1.1?7:6.2)/t,3.9/(t*a)));cam.lookAt(0,y,0);cam.updateProjectionMatrix()};
const fit=Q.fit=()=>{const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.setSize(r.width,r.height,false);Q.space?.fit(r.width,r.height);if(Q.meet)Q.meet.fit(r);else aim(r.width/r.height);pMat.uniforms.px.value=r.height*gl.getPixelRatio()*1.05;dirty=1};
const render=Q.render=()=>gl.render(sc,cam);let sway=1;
const pose=t=>{sway+=((calm||hold||drag||S.on&&!S.done?0:1)-sway)*.06;dev.rotation.set(rot.x+Math.sin(t*.0011)*.05*sway,rot.y+Math.sin(t*.0008)*.2*sway,0);dev.position.set(0,calm?0:Math.sin(t*.0012)*.05*sway,0);dev.scale.setScalar(1);shade.scale.x=.72+.28*Math.abs(Math.cos(dev.rotation.y))};
const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(50,t-last);last=t;const live=lv;lv=lv||born.size?lay(t):false;Q.space?.draw(t,dirty);if(Q.meet){Q.meet.frame(t,dt);return}
 if(!drag){rot.x+=rot.vx;rot.y+=rot.vy;rot.vx*=.92;rot.vy*=.92;if(spin>0){spin-=dt;const q=Math.max(0,spin/2200);rot.y=rot.end-PI*2*q*q*q}else if(rot.gy!=null){rot.y+=(rot.gy-rot.y)*(calm?1:.14);rot.x+=(rot.gx-rot.x)*(calm?1:.14);if(Math.abs(rot.gy-rot.y)<.002)rot.gy=null;dirty=1}}
 const b=pMat.uniforms.boost;b.value+=((spin>0?1:0)-b.value)*.05;const idle=calm;if(idle&&!dirty&&!drag&&!live&&!lv&&spin<=0&&Math.abs(rot.vy)<.0005)return;dirty=0;pose(t);render()};
const view=(y,x=.04)=>{const n=Math.round((rot.y-y)/(2*PI))*2*PI+y;rot.gy=n;rot.gx=x;rot.vx=rot.vy=0;spin=0;dirty=1};

// ---------- 손가락
let px=0,py=0,pa=null;
cv.addEventListener('pointerdown',e=>{if(Q.meet){Q.meet.down(e);return}if(!e.isPrimary)return;try{cv.setPointerCapture(e.pointerId)}catch(_){ }rot.gy=null;px=e.clientX;py=e.clientY;pa=null;const h=S.on&&!S.done&&S.tool!=1?hitAt(px,py):null;
 if(h&&S.tool==2){let b=1e9;mvg=null;S.st.forEach(g=>{const d=Math.hypot(g.p[0]-h.p[0],g.p[1]-h.p[1],g.p[2]-h.p[2])-g.s/2;if(d<b){b=d;mvg=g}});if(b>.3)mvg=null;if(mvg){snap();hold=1;return}drag=1;return}
 if(h){hold=1;snap();put(h,null)}else{drag=1;spin=0;rot.vx=rot.vy=0}dirty=1});
cv.addEventListener('pointermove',e=>{if(Q.meet){Q.meet.move(e);return}if(!e.isPrimary)return;if(drag){const dx=e.clientX-px,dy=e.clientY-py;rot.vy=dx*.009;rot.vx=dy*.006;rot.y+=rot.vy;rot.x=Math.max(-1.35,Math.min(1.35,rot.x+rot.vx));px=e.clientX;py=e.clientY;dirty=1}
 else if(hold){if(mvg){const h=hitAt(e.clientX,e.clientY);if(h){mvg.p=h.p;mvg.n=h.n;touch();laySlots()}return}const dx=e.clientX-px,dy=e.clientY-py,L=Math.hypot(dx,dy),n=Math.min(40,Math.ceil(L/5));if(L<2)return;const a=Math.atan2(-dy,dx)-PI/2;for(let i=1;i<=n;i++){const h=hitAt(px+dx*i/n,py+dy*i/n);if(h)put(h,a)}px=e.clientX;py=e.clientY}});
const up=e=>{if(Q.meet){Q.meet.up(e);return}if(hold){if(hist.length&&hist[hist.length-1]==JSON.stringify(S.st))hist.pop();mvg=null;after()}hold=drag=0};['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,up));

// ---------- 완성과 주문서
const cname=c=>(COL.find(q=>q[1]==c)||['색 '+c])[0];
const summary=()=>{const m=new Map();S.st.forEach(g=>{const k=`${SHAPE[g.h]} ${(Math.round(g.s*20)/2)}mm ${cname(g.c)}`;m.set(k,(m.get(k)||0)+1)});return [...m].sort((a,b)=>b[1]-a[1])};
const finish=()=>{if(S.done||!S.on)return;if(!S.st.length){$('tip').textContent='스톤을 하나 이상 박아주세요';return}S.done=1;rot.gy=null;rot.x=.05;rot.end=Math.round(rot.y/(2*PI))*2*PI-.25+2*PI;if(calm)rot.y=-.25;else spin=2200;[0,4,7,12,16,19].forEach((n,i)=>ping(n,.06,i*.09));const k=DEV[S.dev];
 $('dsum').textContent=`${k.n} ${cur().n}, 스톤 ${S.st.length}개. `+(k.nic?'니코틴 제품이라 온라인 주문은 안 되고, 매장에서 보여줄 수 있게 저장해 두세요.':'공식몰에서 이대로 주문할 수 있는 기기예요.');$('dlist').innerHTML=summary().map(([k,n])=>`<li><span>${k}</span><b>${n}개</b></li>`).join('');$('copy').textContent=k.nic?'꾸미기 목록 복사':'주문서 복사';show();after();touch()};Q.finish=finish;
const show=Q.show=()=>{$('gate').hidden=!!S.on;$('tools').hidden=!S.on||!!S.done;$('done').hidden=!S.done;$('views').hidden=!S.on||!!S.done;$('sub').textContent=S.done?'끌어서 돌려보세요':S.on?'기기 밖을 끌면 돌아가요':'어디든 그으면 스톤이 박혀요';if(calm&&!S.done){rot.x=.05;rot.y=S.on?0:-.3}fit()};
Q.shot=(w=1080,h=1350,bare)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');Q.space.fit(w,h);Q.space.draw(performance.now(),1);
 gl.setPixelRatio(1);gl.setSize(w,h,false);aim(w/h);const o=pMat.uniforms.px.value,q=dev.rotation.clone();pMat.uniforms.px.value=h*1.05;pMat.uniforms.boost.value=1;dev.rotation.set(.04,-.26,0);dev.position.y=.05;lay(performance.now()+9e4);render();x.drawImage(cv,0,0,w,h);dev.rotation.copy(q);pMat.uniforms.px.value=o;fit();Q.space.draw(performance.now(),1);render();if(bare)return c;
 const f='"Pretendard Variable",Pretendard,sans-serif';x.fillStyle='#fff';x.shadowColor='#0008';x.shadowBlur=12;x.font='700 46px '+f;x.fillText('내가 만든 '+DEV[S.dev].n,64,104);x.font='500 30px '+f;x.fillText(`${cur().n}, 스톤 ${S.st.length}개`,64,152);x.textAlign='right';x.font='600 30px '+f;x.fillText('@teslacigskr.official',w-64,h-64);return c};

// ---------- 도구판
const TABS=['기기','스톤','밑그림','글자','공간'],ACTS=['박기','돌리기','옮기기','지우개','되돌리기','다시','모두 지우기'],press=(id,v)=>$(id).setAttribute('aria-pressed',!!v);
const btns=(a,p,on)=>a.map((q,i)=>`<button id="${p}-${i}" aria-pressed="${!!on(i)}">${q}</button>`).join('');
const ui=()=>{document.documentElement.style.setProperty('--st',cur().st);const k=DEV[S.dev];
 $('tabs').innerHTML=btns(TABS,'tb',i=>i==S.tab);TABS.forEach((_,i)=>$('t-'+i).hidden=i!=S.tab);$('devs').innerHTML=btns(DEV.map(d=>d.n),'d',i=>i==S.dev);
 $('dots').innerHTML=k.c.map((q,i)=>`<button id="b-${i}" aria-label="${q.n}" title="${q.n}" aria-pressed="${i==S.col}"><i style="background:${q.pod?`linear-gradient(90deg,${q.pod} 43%,${q.a} 43%)`:q.b?`linear-gradient(${q.a} 25%,${q.b} 85%)`:q.a=='#f4f4f6'?`linear-gradient(${q.tip} 34%,${q.a} 34%)`:q.a}"></i></button>`).join('');
 $('dname').textContent=`${k.n} ${cur().n}`+(k.nic?'. 니코틴 1% 제품이라 온라인 판매는 안 되고 미리보기만 돼요.':'. 액상 없이 기기만 파는 제품이에요.');
 $('shapes').innerHTML=SHAPE.map((q,i)=>`<button id="s-${i}" aria-label="${q}" title="${q}" aria-pressed="${i==S.h}">${svgGem(i,S.c[0])}</button>`).join('');
 $('cols').innerHTML=COL.map((q,i)=>`<button id="k-${i}" aria-label="${q[0]}" title="${q[0]}" aria-pressed="${S.c.includes(q[1])}">${svgGem(0,q[1])}</button>`).join('')+`<input type="color" id="pick" aria-label="색 직접 고르기" title="색 직접 고르기" value="${S.c.find(c=>!COL.some(q=>q[1]==c))||'#ff9ad5'}">`;
 $('size').value=S.s;$('sizeo').textContent=S.s+'mm';$('ang').value=S.a;$('ango').textContent=S.a+'도';press('mix',S.mix);press('mir',S.mir);press('fol',S.fol);
 $('guides').innerHTML=btns(GUIDE.map(g=>g[0]),'g',i=>i==S.guide);$('auto').disabled=!GUIDE[S.guide][1](zone).length;
 $('dir').textContent=S.dir?'세로로 눕히기':'가로로 쓰기';$('big').textContent=S.big?'크게':'작게';if($('say').value!=S.say)$('say').value=S.say;$('put').disabled=!S.say.trim();
 $('spaces').innerHTML=btns(Q.SPACE||[],'sp',i=>i==S.space);
 $('acts').innerHTML=btns(ACTS,'a',i=>i==S.tool);$('snd').textContent=S.snd?'소리 켜짐':'소리 꺼짐';dirty=1};
const pick=(box,f)=>$(box).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f(+b.id.split('-')[1]);ui();after();const n=$(b.id);if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest',inline:'nearest'})}});
// 기기를 바꾸면 스톤을 새 표면에 다시 앉힌다
const reseat=()=>{const old=S.st;S.st=[];old.forEach(g=>{const n=V(...g.n),h=cast(V(...g.p).addScaledVector(n,2),n.clone().negate());if(h)S.st.push({...g,...h})})};
const seed=n=>{S.st=[];slots.slice(0,n).forEach(q=>add(q,{s:q.s,h:q.h??0},-1e5))};
const change=()=>{build();if(S.fresh){setSlots();seed(24);born.clear()}else{reseat();S.guide=0;slots=S.tab==3?wordSlots():[]}touch()};
pick('tabs',i=>{S.tab=i;slots=[];if(i==3)slots=wordSlots();else if(i!=1||GUIDE[S.guide][0]!='없음')setSlots()});pick('devs',i=>{if(i!=S.dev){S.dev=i;S.col=0;change()}});pick('dots',i=>{S.col=i;build();touch()});pick('shapes',i=>{S.h=i;S.tool=0});
pick('cols',i=>{const c=COL[i][1];S.tool=0;if(!S.mix)S.c=[c];else if(S.c.includes(c)){if(S.c.length>1)S.c=S.c.filter(q=>q!=c)}else S.c.push(c)});
$('cols').addEventListener('input',e=>{const c=e.target.value;S.tool=0;if(S.mix){S.c=[...S.c.filter(q=>COL.some(k=>k[1]==q)),c]}else S.c=[c];save()});$('cols').addEventListener('change',()=>ui());
$('size').oninput=e=>{S.s=+e.target.value;$('sizeo').textContent=S.s+'mm';save()};$('ang').oninput=e=>{S.a=+e.target.value;$('ango').textContent=S.a+'도';save()};
[['mix',()=>{S.mix^=1;S.c=S.mix?[...new Set([...S.c,'#f3f7ff','#ff6f9f','#62dcf0'])]:[S.c[0]]}],['mir',()=>S.mir^=1],['fol',()=>S.fol^=1],['snd',()=>S.snd^=1],['dir',()=>{S.dir^=1;slots=wordSlots()}],['big',()=>{S.big^=1;slots=wordSlots()}]].forEach(([id,f])=>$(id).onclick=()=>{f();ui();after();touch()});
pick('spaces',i=>S.space=i);pick('guides',i=>{S.guide=i;setSlots();S.tool=0});
const fill=(fast)=>{const o=open();if(!o.length)return 0;snap();o.forEach((q,j)=>{if(S.st.length>=MAX)return;const h=q.h??S.h;add(q,{s:q.s,h,a:h==2?0:S.a*PI/180},fast?-1e5:j*12);if(!fast&&j%3==0&&j<90)ping(PENTA[(j/3|0)%10],.028,j*.012)});touch();after();return o.length};
$('auto').onclick=()=>fill();$('say').oninput=e=>{S.say=e.target.value;slots=wordSlots();$('put').disabled=!S.say.trim();after();touch()};$('put').onclick=()=>{if(!slots.length)slots=wordSlots();const gone=slots.map(q=>q);snap();S.st=S.st.filter(g=>!gone.some(q=>Math.hypot(q.p[0]-g.p[0],q.p[1]-g.p[1],q.p[2]-g.p[2])<(q.s+g.s)*.5));hist.pop();fill()};
$('acts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.id.slice(2);if(i<4)S.tool=i;else if(i==4){const h=hist.pop();if(h){redo.push(JSON.stringify(S.st));S.st=JSON.parse(h)}}else if(i==5){const h=redo.pop();if(h){hist.push(JSON.stringify(S.st));S.st=JSON.parse(h)}}else if(S.st.length){snap();S.st=[];made=0}born.clear();ui();touch();after();$(b.id).focus({preventScroll:true})});
[0,-PI/2,PI].forEach((y,i)=>$('v-'+i).onclick=()=>view(y));$('fin').onclick=finish;$('back').onclick=()=>{S.done=0;spin=0;show();ui();view(0);after();touch()};
$('yes').onclick=()=>{S.on=1;if(!start.kept){S.st=[];hist=[];S.c=['#f3f7ff'];setSlots();seed(24);made=0}ping(4);show();ui();view(0);after();touch()};
$('no').onclick=()=>{$('gmsg').textContent='19세 미만은 이용할 수 없어요.';$('yes').hidden=$('no').hidden=true};
$('copy').onclick=async()=>{const w=$('copy').textContent,t=[`${DEV[S.dev].n} ${cur().n} 큐빅 ${DEV[S.dev].nic?'꾸미기 목록':'주문서'}`,`스톤 ${S.st.length}개`,...summary().map(([k,n])=>`- ${k} ${n}개`)].join('\n');try{await navigator.clipboard.writeText(t);$('copy').textContent='복사했어요'}catch(e){$('copy').textContent='복사하지 못했어요'}setTimeout(()=>$('copy').textContent=w,1800)};
Q.dl=null;const saver=send=>{Q.dl=(b,c,name)=>c.toBlob(async f=>{const w=b.textContent;try{await send(f,name);b.textContent='저장했어요'}catch(e){b.textContent='저장을 취소했어요'}setTimeout(()=>b.textContent=w,1800)},'image/png');$('save').hidden=false;$('save').onclick=()=>Q.dl($('save'),Q.shot(),'my-tesla.png')};
if(window.claude)(async()=>{const d=await window.claude.use?.('downloads').catch(()=>null);if(d)saver((f,n)=>d.save({filename:n,data:f}))})();
else saver(async(f,n)=>{const F=new File([f],n,{type:'image/png'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[F]})){await navigator.share({files:[F]});return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)});

// ---------- 링크 공유: 꾸민 내용을 주소 안에 담는다. 스톤 하나에 글자 11개
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',q6=(v,a,b,n)=>{const m=64**n-1;let x=Math.max(0,Math.min(m,Math.round((v-a)/(b-a)*m))),s='';for(let i=0;i<n;i++){s=B64[x&63]+s;x=Math.floor(x/64)}return s},u6=(s,a,b)=>{let x=0;for(const c of s)x=x*64+B64.indexOf(c);return a+x/(64**s.length-1)*(b-a)};
Q.pack64=()=>{const P=[...new Set(S.st.map(g=>g.c))].slice(0,60);return ['1',S.dev,S.col,S.space,P.map(c=>c.slice(1)).join('')].join('.')+'.'+S.st.map(g=>q6(g.p[0],-3.2,3.2,2)+q6(g.p[1],-4.8,4.8,2)+q6(g.p[2],-1.8,1.8,2)+B64[Math.max(0,P.indexOf(g.c))]+B64[g.h]+q6(g.s,.1,1,1)+q6(((g.a%(2*PI))+2*PI)%(2*PI),0,2*PI,1)+B64[[0,1,2].reduce((b,i)=>Math.abs(g.n[i])>Math.abs(g.n[b])?i:b,0)*2+(g.n[[0,1,2].reduce((b,i)=>Math.abs(g.n[i])>Math.abs(g.n[b])?i:b,0)]<0?1:0)]).join('')};
const unpack=t=>{const [v,d,c,sp,pal,body='']=t.split('.');if(v!='1')return null;const P=(pal.match(/.{6}/g)||[]).filter(x=>/^[0-9a-f]{6}$/i.test(x)).map(x=>'#'+x),st=[];for(let i=0;i+11<=body.length&&st.length<MAX;i+=11){const s=body.substr(i,11);if([...s].some(x=>!B64.includes(x)))continue;const ax=B64.indexOf(s[10]),n=[0,0,0];n[ax>>1]=ax&1?-1:1;st.push({p:[u6(s.slice(0,2),-3.2,3.2),u6(s.slice(2,4),-4.8,4.8),u6(s.slice(4,6),-1.8,1.8)],n,c:P[B64.indexOf(s[6])]||'#f3f7ff',h:B64.indexOf(s[7])%OUT.length,s:u6(s[8],.1,1),a:u6(s[9],0,2*PI)})}return {dev:+d||0,col:+c||0,space:+sp||0,st}};
if(!window.claude){$('link').hidden=false;$('link').onclick=async()=>{const u=location.origin+location.pathname+'#d='+Q.pack64(),t='내가 꾸민 '+DEV[S.dev].n;if(u.length>7000){$('link').textContent='스톤이 많아서 이미지로 공유해 주세요';setTimeout(()=>$('link').textContent='링크로 공유',2400);return}try{if(matchMedia('(pointer:coarse)').matches&&navigator.share)await navigator.share({title:t,url:u});else{await navigator.clipboard.writeText(u);$('link').textContent='링크를 복사했어요'}}catch(e){}setTimeout(()=>$('link').textContent='링크로 공유',2000)}}

const start=d=>{let q=d&&d.st?d:null;const lk=!window.claude&&location.hash.startsWith('#d=')?unpack(location.hash.slice(3)):null;if(lk&&lk.st.length){q={...lk,guide:0,fresh:0};Q.gift=1;history.replaceState(null,'',location.pathname)}try{q=q||JSON.parse(localStorage.getItem('cubic2'))}catch(e){}
 if(q&&Array.isArray(q.st)){for(const k in S)if(q[k]!=null&&k!='st'&&k!='done')S[k]=q[k];S.dev%=DEV.length;S.col%=DEV[S.dev].c.length;S.guide%=GUIDE.length;S.tab=0;S.tool=0;S.on=q.on|0;S.st=q.st.filter(g=>OUT[g.h]&&g.p&&g.n).map(g=>({...g,i:uid++}));start.kept=S.st.length>0}
 build();if(Q.gift){const o=S.st;S.st=[];o.forEach(g=>{const n=V(...g.n),k=[0,1,2].find(i=>g.n[i]!=0),p=V(...g.p),h=cast(p.clone().addScaledVector(n,3),n.clone().negate());let b=h;if(h){const d=V(...h.p).sub(p).length();if(d>.35)b=null}if(!b){const e=V(...g.p).setY(0).normalize();b=cast(p.clone().addScaledVector(e,2),e.negate())}if(b)S.st.push({...g,...b})});$('gate').querySelector('h2').textContent='친구가 꾸민 '+DEV[S.dev].n+'예요'}setSlots();if(!start.kept){slots.forEach(q=>add(q,{s:q.s,h:q.h??0,c:q.s>.46&&q.h==2?'#ff6f9f':'#f3f7ff'},-1e5))}$('wait').remove();ui();show();after();touch();const ro=new ResizeObserver(fit);ro.observe($('stage'));requestAnimationFrame(loop);
 document.fonts?.load('800 20px "Pretendard Variable"','가A').catch(()=>{})};
Object.assign(Q,{unpack,T,sc,cam,dev,gl,cv,shade,pMat,view,setSlots,fill,wordSlots,build,change,ui,after,pose,hitAt,tipAt:()=>V(tipX,tipY,0),setS:s=>{slots=s},start});
}
}

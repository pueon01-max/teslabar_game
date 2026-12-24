// 바탕: 상태, 소리, 스톤 모양, 렌더러와 조명. 길이 단위 1 = 10mm
// SHOW_NICOTINE: 니코틴 1% 기기(네오핏 킷, 더화이트, XP-18000)를 보여줄지. 바깥에 홍보로 내보낼 때는 0으로 바꾸세요
const SHOW_NICOTINE=1;
const Q=window.Q={};
{
const $=i=>document.getElementById(i),T=window.THREE,PI=Math.PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
Object.assign(Q,{$,T,V,calm});

// ---------- 몰에 있는 기기와 색. 색은 제품 사진에서 잰 값. nic: 니코틴 1% 제품
const DEV=[
{n:'X-POD',kind:'box',nic:0,sub:'팟을 갈아 끼우는 기기',ui:['#ff9a2e','#35dcc6'],c:[
 {n:'에쉬핑크',a:'#fbcfe3',pod:'clear',st:'#cf5f86'},{n:'라일락퍼플',a:'#a7a9dc',pod:'clear',st:'#6f6cc0'},{n:'아보카도그린',a:'#ccfac8',pod:'clear',st:'#5f9f62'},{n:'쉐도우그레이',a:'#606166',pod:'smoke',st:'#7f8794'},{n:'건블랙',a:'#2b2b2d',pod:'smoke',st:'#454049'}]},
{n:'네오핏',kind:'neo',nic:1,sub:'투명 팟과 배터리가 나뉘는 킷',c:[
 {n:'스라체',a:'#95d5e1',pod:'#c40a10',st:'#4f9dba'},{n:'블그레',a:'#c4f0c0',pod:'#7a16b4',st:'#5fa57c'},{n:'아샷추',a:'#ffae55',pod:'#1c50c8',st:'#cb8248'},{n:'자허블',a:'#f7e15a',pod:'#12852f',st:'#bd9c35'}]},
{n:'더화이트',kind:'box',nic:1,sub:'하얀 몸체에 색 팟',ui:['#f0952a','#e9e9ec'],c:[
 {n:'그레이프',a:'#f1f1f3',pod:'#8d6ad6',mark:'#6c4fae',st:'#7e67bd'},{n:'파인애플',a:'#f1f1f3',pod:'#f2cb1e',mark:'#c99a10',st:'#c99a2c'},{n:'망고',a:'#f1f1f3',pod:'#e79a22',mark:'#c9801a',st:'#c77f36'}]},
{n:'XP-18000',kind:'box',nic:1,sub:'그라데이션 몸체',ui:['#e8343a','#58c83e'],xp:1,c:[
 {n:'퍼킹팹',a:'#7d4240',b:'#f3ab42',pod:'black',tip:'#8a4448',d:'#f3e04e',st:'#a56a3c'},{n:'멘솔',a:'#d2555c',b:'#3cbccb',pod:'black',tip:'#cf5a62',d:'#74d8e6',st:'#3f9a9a'},{n:'그린그레이프',a:'#7a3d70',b:'#4478c8',pod:'black',tip:'#9a3f8c',d:'#62b4f4',st:'#6a55b5'},{n:'파인애플',a:'#4a4c96',b:'#d8464c',pod:'black',tip:'#5a5cae',d:'#ff9a66',st:'#cf7c3e'}]}].filter(d=>SHOW_NICOTINE||!d.nic);
const COL=[['크리스털','#f3f7ff'],['샴페인','#f2c179'],['로즈','#ff6f9f'],['루비','#d01038'],['사파이어','#2450f0'],['아쿠아','#62dcf0'],['에메랄드','#0c9a63'],['제트','#1b1b22']];
const SHAPE=['라운드','프린세스','물방울','마퀴즈','바게트','하트','별','진주'];

// 팔레트: 한 번에 고르는 스톤 색 묶음
const PAL=[['크리스털',['#f3f7ff']],['핑크 믹스',['#f3f7ff','#ff6f9f','#ffc2d6']],['샴페인',['#f2c179','#fff3dc']],['오로라',['#f3f7ff','#62dcf0','#b48cff','#ff8fc8']],['루비',['#d01038','#ff6f9f']],['오션',['#2450f0','#62dcf0','#f3f7ff']],['블랙',['#1b1b22','#8d93a6']],['캔디',['#ff6f9f','#f2c179','#62dcf0','#7fe0a2','#b48cff']]];
Object.assign(Q,{DEV,COL,SHAPE,PAL});

// ---------- 상태
const S=Q.S={on:0,dev:0,col:0,tab:0,tool:0,h:0,c:['#f3f7ff'],mix:0,s:4,a:0,mir:1,fol:1,guide:4,pal:1,say:'',dir:0,big:1,snd:1,space:1,st:[],best:0};
Q.cur=()=>DEV[S.dev].c[S.col];
Q.save=()=>{try{const {on,tab,tool,...o}=S;localStorage.setItem('cubic3',JSON.stringify(o))}catch(e){}};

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
// 윤곽은 모두 시계 반대 방향이어야 앞면이 보인다
OUT.forEach(o=>{let k=0;o.forEach((p,i)=>{const q=o[(i+1)%o.length];k+=p[0]*q[1]-q[0]*p[1]});if(k<0)o.reverse()});
Object.assign(Q,{PENTA,OUT,RAD,svgGem});

// ---------- 제품 사진에서 딴 로고. T: 로고, W: TESLA BAR
const MARK=Q.MARK={"T":["M0.4 21.2L0 22.5L29.9 95L31.3 93.5L42 69L55.8 68.6L67.2 69.2L67.3 154.8L67.7 158.4L68.8 161.3L71.4 164.8L93.4 186.9L94.1 186.2L93.9 54.2L93.1 53.7L58.4 53.4L58.3 52.4L71.6 21.8L72.6 21.1L127.7 21.2L129.3 23.8L141.7 52.7L141.4 53.5L107.1 53.6L106 54.3L105.8 186.4L106.3 186.9L107.2 186.6L130.3 162.7L132.2 158.6L132.6 155.1L132.7 69.1L133.8 68.6L157.8 69L168.8 94L170 95L200 22.4L199.1 21.1L155.7 21.1L153.4 17.4L146.6 0.9L144.9 0L54.9 0L53.5 0.7L46.5 17.4L44.2 21.1Z",200,186.9],"W":["M106.7 27L106.5 38L108.5 39.5L178.9 39.5L180.4 39L181.4 37.4L181.2 27.4L179.3 25.6L108.7 25.6ZM1.2 0.8L0 2.6L0 11.7L1.6 13.7L24.8 13.5L29.2 13.7L30.6 14.5L31.2 63.8L32.4 65L43.5 64.6L44.5 63L44.9 14.5L46.3 13.5L74.3 13.7L75.9 12.3L75.9 1.8L74.7 0.6ZM422.7 63L423.5 64.8L432.8 65L435.4 63.8L441.4 53.1L458.3 18.5L460.7 15.5L463.4 13.9L513.3 13.5L517.5 15.9L526.2 32L526.4 33.4L525.4 34.6L456.7 34.6L454.5 36.6L449.9 45.9L450.1 47.5L451.1 48.1L532.4 47.9L535.4 50.5L540.7 62L543.1 64.6L553.7 64.8L555 63.6L554.5 61.4L526 6L519.3 1.4L512.3 0.4L463 0.4L458.1 1.4L451.7 6L448.3 11.3ZM348.6 1.6L348.2 62.8L349.2 64.6L414.3 65L415.7 64.4L416.3 52.7L414.9 51.5L362.9 51.1L361.9 50.1L361.9 2.4L360.1 0.4L350.4 0.4ZM222.4 12.1L221 18.1L222.4 28L228.9 35.6L235.9 39L322.5 39.5L326.3 42.1L327.1 45.3L326.5 48.1L323.3 50.9L320.9 51.5L222.8 51.5L221 52.9L220.8 61L221 63.4L222.8 65L324.1 64.8L329.1 63.4L333.7 60.6L338.6 54.8L340.8 49.5L340.8 41.3L337.2 33.6L332.5 29.2L324.7 25.8L239.5 25.6L237.3 24.8L234.5 20.7L235.5 16.9L240.7 13.5L332.5 13.5L334.5 11.7L334.5 2.4L332.7 0.6L238.1 0.6L233.5 1.4L227.7 5ZM210.3 2L208.7 0.4L102.3 0.6L97.2 1.6L89.2 8.1L85.5 14.7L85.1 46.5L85.7 51.1L88.6 56.4L92.8 60.8L97 63.4L103.5 65L209.3 64.8L210.3 63.2L210.3 52.7L209.1 51.5L103.1 51.1L100.2 48.9L99.2 46.3L99 20.5L100.2 16.3L104.9 13.5L208.1 13.7L210.3 12.1ZM737.7 62.6L738.7 64.8L748.6 64.8L751.4 63.4L774 17.7L778.6 13.7L827.7 13.3L830.3 14.1L833.9 17.3L841.6 32.2L840.8 34.2L772.7 34.4L770.1 36L765.7 44.3L765.1 47.1L768.1 48.1L847.8 47.9L849.8 49.1L857.9 64L859.3 64.8L868.8 64.8L870.4 63.2L843.8 9.5L840.8 5.4L835.7 1.6L827.7 0.2L779.6 0.2L773.1 1.4L766.5 6.6L762.3 13.7ZM610.5 2L610.5 62.6L611.9 64.8L717.2 64.8L723.4 63.4L728.3 60.6L732.7 55.8L735.3 50.5L735.7 38L732.9 32L735.7 27L735.5 15.1L730.9 6.8L723.6 1.4L718.6 0.4L612.3 0.2ZM624 49.3L624 40.9L626.4 39.3L718.2 39.3L720.4 39.7L721.8 42.3L720.8 48.5L716.4 51.3L626.8 51.5L625.2 51.1ZM624 15.7L625.2 13.7L626.6 13.3L715.6 13.3L720.8 16.3L721.8 22.1L720.8 24.8L717.2 25.6L626.8 25.6L624 23.8ZM880.8 1L880.4 62.4L881.6 64.6L892.3 64.6L893.5 63.8L893.9 41.1L895.7 39.3L950.9 39.5L979.5 64.4L998 64.4L996.6 61.4L973.6 40.7L974.4 39.3L984.1 39L989.9 36.8L997.2 30.4L998.8 27L1000 20.1L998.8 12.3L995 6.2L988.7 1.6L981.5 0.2L882.2 0ZM893.9 23.8L894.1 14.5L895.5 13.3L980.3 13.3L984.5 15.3L986.5 19.3L985.1 23.1L981.7 25.4L895.5 25.4Z",1000,65.0]};
if(T){
const cv=$('cv'),gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});gl.toneMapping=T.LinearToneMapping;gl.toneMappingExposure=.92;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,200),dev=new T.Group();sc.add(dev);
const pm=new T.PMREMGenerator(gl);
const envOf=(L,base)=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:base,side:T.BackSide})));L.forEach(([x,y,z,w,h,c,k])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)});return pm.fromScene(s,0,.1,60).texture};
const envBody=envOf([[-9,6,7,6,13,'#fff',4.2],[10,3,5,3,14,'#fff',3.2],[0,13,2,14,8,'#fff',2.4],[0,-12,4,16,8,'#ffe9ee',.7],[0,2,14,5,3,'#fff',.7],[8,5,-9,6,10,'#fff',2.6],[-9,2,-8,3,12,'#fff',2],[-5.6,7.6,6.6,1.1,1.5,'#fff',13],[-4.2,8,7.3,1.1,1.5,'#fff',13],[-6.3,6,7.4,1.1,1.1,'#fff',11],[-4.9,6.4,8.1,1.1,1.1,'#fff',11]],'#a8a2a7');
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
const phys=o=>new T.MeshPhysicalMaterial(o);
Object.assign(Q,{envOf,phys,gl,cv,sc,cam,dev,envBody,envGem,key,seedR,geo,slab,outline,loft,canvasTex});

// ---------- 스톤 메시
const gemGeo=o=>{const n=o.length,p=[],nn=[],F=(a,b,c,k)=>{const m=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(c,a)).normalize();if(k)m.add(k).normalize();[a,b,c].forEach(q=>{p.push(q.x,q.y,q.z);nn.push(m.x,m.y,m.z)})},P=(q,s,z)=>V(q[0]*s,q[1]*s,z);
 const g0=o.map(q=>P(q,1,-.04)),g=o.map(q=>P(q,1,.07)),m=o.map((q,i)=>{const e=o[(i+1)%n];return P([(q[0]+e[0])/2,(q[1]+e[1])/2],.78,.165)}),t=o.map(q=>P(q,.5,.235)),c=V(0,0,.235);
 for(let i=0;i<n;i++){const e=(i+1)%n,l=(i+n-1)%n,j=(x,y)=>V(Math.sin(i*2.4)*x,Math.cos(i*3.1)*x,y);F(g0[i],g0[e],g[e]);F(g0[i],g[e],g[i]);F(g[i],g[e],m[i],j(.18,0));F(m[l],g[i],m[i],j(.22,.1));F(m[l],m[i],t[i],j(.2,.15));F(m[i],t[e],t[i],j(.24,.1));const a=Math.atan2(t[i].y+t[e].y,t[i].x+t[e].x),k=i%2?.62:-.5;F(c,t[i],t[e],V(Math.cos(a)*k,Math.sin(a)*k,0))}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(nn,3));return G};
const MAX=900,mGem=new T.MeshStandardMaterial({metalness:1,roughness:.035,envMap:envGem,envMapIntensity:1.25}),mPearl=phys({roughness:.24,clearcoat:1,clearcoatRoughness:.12,sheen:1,sheenColor:new T.Color('#ffd9ec'),sheenRoughness:.3,envMapIntensity:1.05});
const pearl=new T.SphereGeometry(.5,20,12,0,PI*2,0,PI/2);pearl.rotateX(PI/2);pearl.scale(1,1,.82);
Object.assign(Q,{MAX,mGem,mPearl,gems:OUT.map((o,i)=>i==7?pearl:gemGeo(o))});
}
}

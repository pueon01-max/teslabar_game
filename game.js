// 게임: 크롬 구슬을 굴려 스톤을 모으고, 코스 끝에 서 있는 내 기기에 박는다.
// 앞으로는 저절로 굴러가고 플레이어는 좌우만 움직인다. 떨어지면 유리방울이 태워 다음 길에 내려준다
{
const {$,T,V,S,calm,ping,PENTA}=Q,PI=Math.PI;
if(T){
const {gl,sc,cam,dev,slab,outline,phys,rim,mGem,gems,envBody,canvasTex,B64}=Q,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>t*t*(3-2*t);
const RB=.55,G=24,world=new T.Group();world.visible=false;sc.add(world);

// ---------- 코스. z는 0(기기)에서 먼 쪽이 출발
const P=[],J=[],K=[],BAR=[];let cz=0,cx=0,cy=0,L=0;
const plat=(l,w,o={})=>{cz+=o.gap||0;const p={a:cz,b:cz+l,x:cx+(o.dx||0),y:cy,y1:cy+(o.dy||0),w,mv:o.mv||0,ph:o.ph||0,sp:o.sp||.9};P.push(p);cz+=l;cy+=o.dy||0;if(!o.side)cx=p.x;return p};
const gem=(z,x,y=0,h=0,c=0,v=1,on)=>K.push({z,x,y,h,c,v,on});
const line=(p,n,f,o={})=>{for(let i=0;i<n;i++){const t=(i+.5)/n,z=lerp(p.a+(o.in||1.5),p.b-(o.out||1.5),t);gem(z,f(t),o.up?o.up(t):0,o.h||0,o.c??0,o.v||1,p)}};
const pad=(p,to)=>J.push({z:p.b-1.1,p,to});
const course=()=>{let p,q;
 // 1. 넓은 길: 굴리는 감 익히기
 p=plat(30,6.4);line(p,9,()=>0,{in:11});
 p=plat(30,6.4,{gap:.35});line(p,16,t=>Math.sin(t*PI*2)*2.1,{c:1});
 p=plat(16,5.4,{gap:.35,dx:1.4});line(p,7,t=>1.4+(t-.5)*2.4,{c:0});gem(p.b-3.2,3.1,0,5,2,5,p);
 q=plat(18,5.4,{gap:6.5,dx:-1.2,dy:0});pad(p,q);for(let i=0;i<5;i++)gem(p.b+.6+i*1.35,lerp(1.4,.2,i/4),1.35+Math.sin((i+.5)/5*PI)*1.25,0,3);line(q,8,t=>.2+Math.cos(t*PI*2)*1.4,{c:3,in:4});
 // 2. 움직이는 판과 두 갈래
 p=q;for(let i=0;i<4;i++){const r=plat(9,4.9,{gap:4.8,dx:0,mv:1.45,ph:i*1.7,sp:.8});pad(p,r);line(r,4,()=>0,{c:i%2?1:3,in:1.6});if(i%2)gem((r.a+r.b)/2,0,1.75,6,2,3,r);p=r}
 q=plat(12,6.4,{gap:5});pad(p,q);line(q,5,()=>0,{c:0,in:3});
 cx=.2;const z0=cz,y0=cy;const wide=plat(30,2.7,{gap:.35,dx:-2.35,side:1});line(wide,7,()=>-2.15,{c:0});cz=z0;const thin=plat(30,1.5,{gap:.35,dx:2.3,side:1});line(thin,15,()=>2.5,{c:2,h:0});gem(thin.b-1.6,2.5,0,5,2,5,thin);
 p=plat(14,6.6,{gap:.35,dy:0});line(p,6,t=>lerp(-1.5,1.5,t),{c:1});
 // 3. 도는 막대, 하늘길, 마지막 도약
 p=plat(46,7,{gap:.35,dy:-1.2});[9,20,31,41].forEach((d,i)=>BAR.push({z:p.a+d,x:p.x+(i%2?1.5:-1.5),p,r:2.5,sp:(i%2?-1:1)*1.5,ph:i}));line(p,18,t=>.2+Math.sin(t*PI*4+.6)*2.6,{c:3,in:4,out:3});
 for(let i=0;i<3;i++){const r=plat(7,4.2,{gap:7.5,dx:[2.2,-2.6,1.4][i],dy:0});r.y=r.y1=cy=cy+1.1;pad(p,r);for(let k=0;k<5;k++)gem(p.b+1+k*1.45,lerp(p.x,r.x,(k+.5)/5),2.1+Math.sin((k+.5)/5*PI)*1.5,0,i);line(r,3,()=>r.x,{c:0,in:1.5});p=r}
 q=plat(36,6.4,{gap:6.5,dx:-.8,dy:-5.6});q.x=0;cx=0;pad(p,q);line(q,14,t=>Math.sin(t*PI*3)*1.9*(1-t),{c:2,in:4,out:5});gem(q.b-3.4,0,0,5,2,5,q);J.push({z:q.b-1.1,p:q,to:null});
 L=cz+15};
course();P.forEach(p=>{p.A=L-p.a;p.B=L-p.b});const at=z=>L-z; // 화면 z = L - 지나온 거리
const yOf=(p,s)=>lerp(p.y,p.y1,cl((s-p.a)/(p.b-p.a),0,1)),xOf=(p,t)=>p.x+(p.mv?Math.sin(t*p.sp+p.ph)*p.mv:0),VMAX=14.5,vOf=s=>10.5+4*cl(s/L,0,1);
const TOTAL=K.reduce((a,k)=>a+k.v,0);
// 시간 → 거리. 늘 같은 빠르기라 친구 기록과 나란히 달린다
const DT=1/120,PATH=[0];while(PATH[PATH.length-1]<L-15)PATH.push(PATH[PATH.length-1]+vOf(PATH[PATH.length-1])*DT);const T1=PATH.length*DT,sOf=t=>{const f=t/DT,i=Math.min(PATH.length-1,f|0),n=Math.min(PATH.length-1,i+1);return lerp(PATH[i],PATH[n],f-i)+Math.max(0,t-T1)*vOf(L)};
const tAt=s=>{let a=0,b=PATH.length-1;while(b-a>1){const m=a+b>>1;PATH[m]<s?a=m:b=m}return a*DT};
J.forEach(j=>{const s0=j.z,s1=j.to?j.to.a+1.6:L-1;j.t=tAt(s1)-tAt(s0);if(!j.to)j.t=1.15;j.vy=((j.to?j.to.y:4.6)-j.p.y1+.5*G*j.t*j.t)/j.t});

// ---------- 모습
const envG=Q.envOf([[-9,7,5,5,12,'#fff',5],[9,6,-4,4,12,'#ffd9ef',4],[0,13,-3,12,5,'#fff',4.5],[7,3,10,6,7,'#7de8ff',2.2],[-8,1,-9,7,8,'#b48cff',2.6],[2,3,-14,16,3,'#fff',1.4],[0,-10,6,14,5,'#ff8fc8',.8]],'#1b1626');
const glassy=phys({color:'#ffffff',roughness:.08,clearcoat:1,clearcoatRoughness:.03,transparent:true,opacity:.26,envMap:envG,envMapIntensity:1.5,depthWrite:false});
const lineM=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.9,toneMapped:false,depthWrite:false});
// 길 윗면: 비스듬히 볼수록 비누막처럼 색이 돌고, 화면에 있는 마름모 무늬가 깔린다
const filmM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},c:{value:new T.Color('#fff')}},vertexShader:'varying vec2 q;varying vec3 w;void main(){q=position.xy;vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}',
 fragmentShader:'varying vec2 q;varying vec3 w;uniform float t;uniform vec3 c;void main(){vec3 v=normalize(cameraPosition-w);float f=1.-clamp(v.y,0.,1.),d=length(cameraPosition-w);float a=f*1.5+w.x*.075+w.z*.012+sin(w.z*.16+w.x*.5)*.09+t*.02;vec3 s=.5+.5*cos(6.2831*(a+vec3(0.,.33,.67)));vec3 o=mix(s,c,.28)*pow(f,2.4)*.52;vec2 g=q/.72;g.x+=step(1.,mod(floor(g.y),2.))*.5;g=abs(fract(g)-.5);float k=smoothstep(.115,.085,g.x*1.25+g.y*.9);o+=k*.34*smoothstep(34.,8.,d);gl_FragColor=vec4(o,1.);}'});
const ringGeo=(w,l,r,k)=>{const a=outline(w,l,r,10),b=outline(w-k*2,l-k*2,Math.max(.05,r-k),10),p=[],ix=[],N=a.length;[a,b].forEach(o=>o.forEach(([cx,cy,x,y,R])=>p.push(cx+x*R,cy+y*R,0)));for(let i=0;i<N;i++){const j=(i+1)%N;ix.push(i,j,N+i,j,N+j,N+i)}return Q.geo(p,null,ix)};
P.forEach(p=>{const l=p.b-p.a,h=p.y1-p.y,len=Math.hypot(l,h),r=Math.min(.9,p.w*.3),g=new T.Group(),b=new T.Mesh(slab(p.w,len,.55,r,.16),glassy);b.position.z=-.275;b.renderOrder=3;const e=new T.Mesh(ringGeo(p.w-.14,len-.14,r-.07,.06),lineM);e.position.z=.012;e.renderOrder=4;g.add(b,e);
 const s=new T.Shape();outline(p.w-.16,len-.16,Math.max(.1,r-.08),8).forEach(([x,y,a,c,R],i)=>s[i?'lineTo':'moveTo'](x+a*R,y+c*R));const d=new T.Mesh(new T.ShapeGeometry(s),filmM);d.position.z=.008;d.renderOrder=3;g.add(d);
 g.rotation.x=-PI/2+Math.atan2(h,l);p.g=g;world.add(g)});
// 도약대: 화면 아래쪽 호 무늬를 그대로 쓴 빛
const padT=(()=>{const t=canvasTex(512,160);t.x.clearRect(0,0,512,160);Q.arcDots(t.x,256,120,430,'#fff',25);Q.arcDots(t.x,256,70,340,'#ffffffaa',21);return t.t})();
J.forEach(j=>{const m=new T.Mesh(new T.PlaneGeometry(Math.min(3.6,j.p.w-.5),1.5),new T.MeshBasicMaterial({map:padT,color:'#7dfff0',transparent:true,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(0,-(j.p.b-j.p.a)/2+1.25,.03);m.rotation.z=PI;m.renderOrder=5;j.p.g.add(m);j.m=m});
const barM=phys({color:'#ffffff',metalness:1,roughness:.1,envMap:envG,envMapIntensity:1.7});BAR.forEach(b=>{const g=new T.Group(),m=new T.Mesh(new T.CapsuleGeometry(.24,b.r*2-.5,6,20),barM),c=new T.Mesh(new T.CylinderGeometry(.42,.5,1,28),barM);m.rotation.z=PI/2;m.position.y=.62;c.position.y=.5;g.add(m,c);b.g=g;world.add(g)});
// 스톤: 색은 기기 화면 색이 아니라 팔레트에서
const TONE=[['#f3f7ff','#f3f7ff','#f3f7ff'],['#ff6f9f','#ffc2d6','#ff6f9f'],['#f2c179','#fff3dc','#ff8fc8'],['#62dcf0','#b48cff','#62dcf0']],kinds=[0,5,6],mat=new T.MeshStandardMaterial({metalness:1,roughness:.05,envMap:Q.envGem,envMapIntensity:1.5});
K.forEach((k,i)=>{k.s=[.62,1.15,.95][kinds.indexOf(k.h)];k.col=k.h==5?'#ff6f9f':k.h==6?'#f2c179':TONE[k.c%4][i%3];k.i=i});
const IM=kinds.map(h=>{const n=K.filter(k=>k.h==h).length,m=new T.InstancedMesh(gems[h],mat,n*2);m.setColorAt(0,new T.Color());m.frustumCulled=false;world.add(m);return m});
// 구슬. 모은 스톤은 구른 자리 그대로 붙어 같이 돈다
const ball=new T.Group(),core=new T.Mesh(new T.SphereGeometry(RB,56,40),new T.MeshPhysicalMaterial({color:'#f2f4fb',metalness:1,roughness:.03,envMap:envG,envMapIntensity:1.7,iridescence:.5,iridescenceIOR:1.7}));ball.add(core);world.add(ball);const SM=170,stuck=new T.InstancedMesh(gems[0],mat,SM);stuck.count=0;stuck.setColorAt(0,new T.Color());stuck.frustumCulled=false;ball.add(stuck);
// 바닥에 비친 구슬: 같은 구슬을 위아래로 뒤집어 유리 아래에 둔다
const twin=new T.Group(),twB=new T.Group(),stuck2=new T.InstancedMesh(gems[0],mat,SM);stuck2.instanceMatrix=stuck.instanceMatrix;stuck2.instanceColor=stuck.instanceColor;stuck2.frustumCulled=false;twB.add(new T.Mesh(core.geometry,core.material),stuck2);twin.scale.y=-1;twin.add(twB);world.add(twin);
// 옆을 지나는 유리방울과 통과하는 링
const NB=46,bubs=new T.InstancedMesh(new T.SphereGeometry(1,32,22),rim('#d9ecff',.75,{p:2.6,late:1}),NB),BU=[];{const r=Q.seedR(17);for(let i=0;i<NB;i++){const sd=r()<.5?-1:1,z=8+i/NB*(L-20)+r()*5,k=.35+r()*r()*2.6;BU.push({x:sd*(5.2+k+r()*8),y:-4+r()*9,z,k,p:r()*6})}}bubs.frustumCulled=false;bubs.renderOrder=6;world.add(bubs);
const RI=[P[3].b+3.2,P[8].a+2,P[12].a+2.5,P[16].a+10].map((z,i)=>{const p=P.reduce((a,b)=>b.a<=z?b:a),m=new T.Mesh(new T.TorusGeometry(3.3,.11,18,90),new T.MeshPhysicalMaterial({color:'#f4f2ff',metalness:1,roughness:.06,envMap:envG,envMapIntensity:1.8,iridescence:1,iridescenceIOR:1.9}));world.add(m);return {z,p,m}});
const shad=new T.Mesh(new T.PlaneGeometry(2.1,2.1),new T.MeshBasicMaterial({map:Q.blob,transparent:true,depthWrite:false,toneMapped:false}));shad.rotation.x=-PI/2;shad.renderOrder=5;world.add(shad);
const bub=new T.Mesh(new T.SphereGeometry(1.02,40,28),rim('#dff4ff',1.05,{p:2.4,late:1}));bub.renderOrder=7;bub.visible=false;world.add(bub);
const ghost=new T.Group();ghost.add(new T.Mesh(new T.SphereGeometry(RB,40,28),rim('#8ff6ff',1.3,{p:1.7,late:1})));ghost.renderOrder=6;world.add(ghost);const tagT=canvasTex(256,72),tag=new T.Sprite(new T.SpriteMaterial({map:tagT.t,transparent:true,depthTest:false,toneMapped:false}));tag.scale.set(1.9,.53,1);tag.position.y=1.15;tag.renderOrder=8;ghost.add(tag);
const label=t=>{const x=tagT.x;x.clearRect(0,0,256,72);x.font='700 34px "Pretendard Variable",Pretendard,sans-serif';const w=x.measureText(t).width+44;x.fillStyle='#0b1a22b8';x.beginPath();x.roundRect(128-w/2,8,w,56,28);x.fill();x.fillStyle='#bffaff';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,38);tagT.t.needsUpdate=true};
// 반짝이
const NP=220,pg=new T.BufferGeometry(),pp=new Float32Array(NP*3),pc=new Float32Array(NP*4),PT=[...Array(NP)].map(()=>({l:0}));pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('c',new T.BufferAttribute(pc,4));
const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:{value:900}},vertexShader:'attribute vec4 c;varying vec4 v;uniform float px;void main(){v=c;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(px*.3*c.a/-p.z,px*.075);}',fragmentShader:'varying vec4 v;void main(){vec2 p=abs(gl_PointCoord*2.-1.);float s=exp(-p.x*13.)*exp(-p.y*3.)+exp(-p.y*13.)*exp(-p.x*3.)+exp(-dot(p,p)*14.);gl_FragColor=vec4(v.rgb,s*min(1.,v.a*1.6));if(gl_FragColor.a<.01)discard;}'});
const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=9;sc.add(pts);const C0=new T.Color();let pi=0;
const burst=(x,y,z,n,col,k=1)=>{C0.set(col);for(let i=0;i<n;i++){const p=PT[pi=(pi+1)%NP],a=Math.random()*6.28,b=Math.random()*2-1,v=(2+Math.random()*4)*k;Object.assign(p,{l:1,d:.45+Math.random()*.45,x,y,z,vx:Math.cos(a)*v*Math.sqrt(1-b*b),vy:b*v+2.4*k,vz:Math.sin(a)*v*Math.sqrt(1-b*b),r:lerp(C0.r,1,.35),g:lerp(C0.g,1,.35),b:lerp(C0.b,1,.35),s:.5+Math.random()*.9})}};
const spark=dt=>{PT.forEach((p,i)=>{if(p.l>0){p.l-=dt/p.d;p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pp.set([p.x,p.y,p.z],i*3);pc.set([p.r,p.g,p.b,Math.max(0,p.l)*p.s],i*4)}else pc[i*4+3]=0});pg.attributes.position.needsUpdate=pg.attributes.c.needsUpdate=true};

// ---------- 소리
const whoosh=(f0,f1,d,v=.05)=>{if(!S.snd)return;try{const A=Q.actx(),t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(A.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

// ---------- 진행
let st='idle',t=0,s=0,x=0,tx=0,vx=0,y=0,vy=0,air=0,on=null,n=0,falls=0,combo=0,comboT=-9,hop=0,ride=0,rideA=null,shake=0,W=390,H=780,endT=0,cols={},rec=[],rv=null,keys={},jq=0,cnt=0,hit=0;
const qb=new T.Quaternion(),qd=new T.Quaternion(),ax=V(),O=new T.Object3D(),qi=new T.Quaternion(),tc=new T.Color();
// 기록: 0.25초마다 좌우 1글자, 높이 1글자
const enc=(v,a,b)=>B64[Math.round(cl((v-a)/(b-a),0,1)*63)],dec=(c,a,b)=>a+Math.max(0,B64.indexOf(c))/63*(b-a);
const parse=r=>{const m=r&&r.match(/^(\d{1,3})\.([\w-]+)$/);return m&&m[2].length>40?{n:Math.min(+m[1],TOTAL),p:m[2]}:null};
const reset=()=>{t=s=x=tx=vx=vy=air=n=falls=combo=hop=ride=shake=endT=cnt=hit=jq=0;y=RB;on=P[0];cols={};rec=[];qb.identity();stuck.count=0;K.forEach(k=>{k.got=0;k.fly=0});P.forEach(p=>p.sh=0);RI.forEach(r=>r.hit=0);J.forEach(j=>j.used=0);bub.visible=false;ball.visible=true;ball.scale.setScalar(1);hud()};
const hud=()=>{$('gn').textContent=n;$('gb').style.transform=`scaleX(${cl(s/(L-15),0,1)})`};
const pop=()=>{const e=$('gn');if(calm)return;e.animate([{transform:'scale(1.28)'},{transform:'scale(1)'}],{duration:190,easing:'ease-out'})};
const pal=()=>Object.entries(cols).sort((a,b)=>b[1]-a[1]).slice(0,5).map(q=>q[0]);
const stick=(k,bx,by,bz)=>{const kx=xOf(k.on&&k.on.mv?k.on:{x:k.x},t)+(k.on&&k.on.mv?k.x:0);ax.set(kx-bx,(k.wy??0)-by,at(k.z)-bz);if(ax.lengthSq()<.001)ax.set(0,-1,0);ax.normalize().applyQuaternion(qi.copy(qb).invert());const i=stuck.count;if(i<SM){
  // 이미 붙은 자리와 겹치면 구슬 위 빈자리로 조금 민다
  for(let a=0;a<14;a++){let bad=0;for(let j=0;j<i;j++){const d=SP[j];if(d.dot(ax)>.945){bad=d;break}}if(!bad)break;ax.addScaledVector(V(Math.random()-.5,Math.random()-.5,Math.random()-.5),.55).normalize()}
  SP[i]=ax.clone();O.position.copy(ax).multiplyScalar(RB-.01);O.quaternion.setFromUnitVectors(V(0,0,1),ax);O.scale.setScalar(k.h==0?.27:.36);O.updateMatrix();stuck.setMatrixAt(i,O.matrix);stuck.setColorAt(i,tc.set(k.col));stuck.count=i+1;stuck.instanceMatrix.needsUpdate=stuck.instanceColor.needsUpdate=true}};
const SP=[];
const drop=m=>{const k=Math.min(m,n);if(!k)return;n-=k;stuck.count=Math.max(0,stuck.count-k);burst(x,y+.3,at(s),k*3,'#ffd9e6',1.2);hud()};
const jump=v=>{vy=v;on=null;air=1};
const step=dt=>{t+=dt;const ps=s;s=sOf(t);const lim=6.2;
 if(keys.l)tx-=11*dt;if(keys.r)tx+=11*dt;tx=cl(tx,-lim,lim);const ox=x;vx=cl((tx-x)*13,-15,15);x+=vx*dt;if(on&&on.mv){const m=xOf(on,t)-xOf(on,t-dt);x+=m;tx+=m}
 if(ride>0){ride-=dt;const q=1-Math.max(0,ride)/rideA.d,to=rideA.to,yy=(to?yOf(to,Math.max(s,to.a)):0)+RB,gx=to?xOf(to,t):0;y=lerp(rideA.y,yy+1.7,ease(Math.min(1,q*2.2)));if(q>.72)y=lerp(yy+1.7,yy+.25,ease((q-.72)/.28));const f=1-Math.exp(-dt*5);x+=(gx-x)*f;tx=x;vy=0;bub.visible=true;if(ride<=0&&to&&s>to.a+.8){ride=0;bub.visible=false;burst(x,y,at(s),14,'#cfefff');whoosh(900,1500,.09,.05);jump(1)}else if(ride<=0)ride=.02,rideA.d=.02,rideA.y=y}
 else{let top=null,best=null;for(const p of P){if(s<p.a-.25||s>p.b+.25)continue;const px=xOf(p,t),d=Math.abs(x-px)-p.w/2;if(d<.16){const q=yOf(p,s);if(y-RB>=q-.42&&(top==null||q>top)){top=q;best=p}}}
  for(const j of J)if(!j.used&&ps<j.z&&s>=j.z){const px=xOf(j.p,t);if(Math.abs(x-px)<j.p.w/2+.4&&y-RB<yOf(j.p,s)+2.4){j.used=1;y=Math.max(y,yOf(j.p,s)+RB);const d=(j.to?j.to.y:4.6)+RB-y;jump((d+.5*G*j.t*j.t)/j.t);whoosh(260,820,.32,.06);buzz(12);burst(x,y-.4,at(s),12,'#7dfff0');if(!j.to)st='leap'}}
  if(jq>0){jq-=dt;if(on){jump(8.6);jq=0;whoosh(420,760,.16,.045)}}
  if(on&&best&&vy<=0){y=top+RB;on=best;air=0}else{vy-=G*dt;y+=vy*dt;if(vy<=0&&top!=null&&y-RB<=top+.02){y=top+RB;if(vy<-6){ping(-12,.05);shake=.12}vy=0;on=best;air=0;hop=.16}else if(top==null||y-RB>top+.05)on=null}
  if(st=='play'){const ref=P.find(p=>s<p.b)||P[P.length-1];if(y<yOf(ref,s)-4.2){falls++;let to=P.find(p=>p.a>s+9)||P[P.length-1];if(s>P[P.length-1].a)to=P[P.length-1];const d=Math.max(.9,tAt(Math.max(to.a,s)+1.4)-t);rideA={y,to,d};ride=d;drop(3);whoosh(300,900,.5,.05);buzz(30)}}}
 if(st=='play'&&s>L-14.6){ride=0;bub.visible=false;st='leap';jump((4.6+RB-y+.5*G*1.15*1.15)/1.15)}
 // 막대
 if(st=='play'&&ride<=0)for(const b of BAR){const dz=at(s)-at(b.z);if(Math.abs(dz)>b.r+1)continue;const a=t*b.sp+b.ph,c=Math.cos(a),sn=Math.sin(a),dx=x-b.x,u=cl(dx*c-dz*sn,-b.r,b.r),nx=dx-u*c,nz=dz+u*sn,d=Math.hypot(nx,nz);if(d<RB+.24&&y-RB<yOf(b.p,s)+1&&t-hit>.7){hit=t;const k=Math.sign(nx||1);tx=x+k*2.1;tx=cl(tx,b.p.x-b.p.w/2+.5,b.p.x+b.p.w/2-.5);jump(4.2);drop(3);ping(-9,.07);buzz(24);shake=.22}}
 // 스톤 줍기
 for(const k of K){if(k.got||k.z<s-1.2||k.z>s+1.4)continue;const p=k.on,kx=p&&p.mv?xOf(p,t)+k.x:k.x,ky=(p?yOf(p,k.z):yOf(P.reduce((a,b)=>b.a<=k.z?b:a),k.z))+.62+k.y,dx=kx-x,dy=ky-y,dz=k.z-s;if(dx*dx+dy*dy*.55+dz*dz*.6<(RB+k.s*.5+.32)**2){k.got=1;k.wy=ky;stick(k,x,y,at(s));n+=k.v;cols[k.col]=(cols[k.col]||0)+k.v;combo=t-comboT<.55?combo+1:0;comboT=t;ping(PENTA[Math.min(9,combo)]+(k.v>1?7:0),k.v>1?.075:.05);if(k.v>1){[4,9].forEach((q,i)=>ping(q+12,.04,.06*(i+1)));buzz(16)}burst(kx,ky,at(k.z),k.v>1?22:7,k.col,k.v>1?1.3:.8);hud();pop()}}
 // 구르기
 const dz=-(s-ps),dx=x-ox;ax.set(dz,0,-dx);const d=ax.length();if(d>1e-5){qd.setFromAxisAngle(ax.divideScalar(d),d/RB*(air?.75:1));qb.premultiply(qd)}hop=Math.max(0,hop-dt);shake=Math.max(0,shake-dt);
 while(rec.length<t/.25)rec.push(enc(x,-7,7)+enc(y,-6,10));
 if(st=='leap'&&s>=L-1.4)land()};
// 도착: 구슬이 기기에 부딪히며 모은 스톤이 한꺼번에 박힌다
const land=()=>{st='end';endT=0;ball.visible=twin.visible=shad.visible=false;const c=pal();burst(0,y,1.6,70,'#ffffff',2.4);c.forEach(q=>burst(0,y,1.8,26,q,2));[0,4,7,12,16,19,24].forEach((q,i)=>ping(q,.06,i*.07));buzz([20,40,60]);shake=.35;
 S.got=n?{n,cols:c}:null;S.runN=n;S.run=n+'.'+rec.join('').slice(0,400);const nb=n>(S.best||0);if(nb){S.best=n;S.bestRun=S.run}Q.clear();S.on2=S.dev;S.pal=n?-1:1;S.guide=n>110?5:4;if(n)Q.design({quiet:1,n:Math.max(10,n),from:3.4});else S.guide=0;
 $('rn').textContent=n;const o=$('rs'),r=rv&&rv.kind=='friend'?rv.n:null;$('rt').textContent=r!=null?(n>r?'친구를 이겼어요':n==r?'친구와 비겼어요':'친구가 조금 더 모았어요'):n>=TOTAL*.85?'거의 다 모았어요':nb&&n?'최고 기록이에요':'잘 굴렸어요';o.textContent=r!=null?`친구는 ${r}개`:falls?`방울을 ${falls}번 탔어요. 최고 기록은 ${S.best}개`:`한 번도 안 떨어졌어요. 최고 기록은 ${S.best}개`;Q.save()};

// ---------- 그리기
const eye=V(),aimP=V(),camQ=new T.Quaternion(),M4=new T.Matrix4(),camS={x:0,y:2};
const paint=(now,dt)=>{const zb=at(s);
 P.forEach(p=>{const v=p.a-s<78&&p.b-s>-14;p.g.visible=v;if(!v)return;const k=calm?1:ease(cl((78-(p.a-s))/22,0,1));p.sh=k;p.g.position.set(xOf(p,t),(p.y+p.y1)/2-(1-k)*9,at((p.a+p.b)/2))});J.forEach(j=>{if(j.p.g.visible)j.m.material.opacity=.55+.45*Math.sin(now*.008)});
 BAR.forEach(b=>{b.g.visible=b.p.g.visible;b.g.position.set(b.x,yOf(b.p,b.z)-(1-b.p.sh)*9,at(b.z));b.g.rotation.y=t*b.sp+b.ph});
 IM.forEach((m,i)=>{let c=0;for(const k of K){if(k.h!=kinds[i]||k.got||k.z-s>72||k.z-s<-6)continue;const p=k.on,b=p||P.reduce((a,q)=>q.a<=k.z?q:a);O.position.set(p&&p.mv?xOf(p,t)+k.x:k.x,yOf(b,k.z)+.62+k.y+Math.sin(now*.003+k.i)*.06-(1-(b.sh??1))*9,at(k.z));O.rotation.set(-.25,Math.sin(now*.0016+k.i*.6)*.75,0);O.scale.setScalar(k.s*(k.v>1?1+.06*Math.sin(now*.005):1));O.updateMatrix();m.setMatrixAt(c,O.matrix);m.setColorAt(c++,tc.set(k.col))}m.count=c;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});
 filmM.uniforms.t.value=calm?0:now*.001;let bc=0;BU.forEach(b=>{if(b.z-s>95||b.z-s<-12)return;O.position.set(b.x+Math.sin(now*.0004+b.p)*.5,b.y+Math.sin(now*.0006+b.p*2)*.6,at(b.z));O.rotation.set(0,0,0);O.scale.setScalar(b.k*cl((95-(b.z-s))/20,0,1));O.updateMatrix();bubs.setMatrixAt(bc++,O.matrix)});bubs.count=bc;bubs.instanceMatrix.needsUpdate=true;
 RI.forEach(r=>{const v=r.z-s<78&&r.z-s>-9;r.m.visible=v;if(v){const k=ease(cl((78-(r.z-s))/22,0,1));r.m.position.set(xOf(r.p,t),yOf(r.p,r.z)+2.1-(1-k)*9,at(r.z));r.m.rotation.z=now*.0006;r.m.scale.setScalar(1+(r.hit?Math.max(0,.35-(t-r.hit))*.5:0));if(!r.hit&&s>=r.z){r.hit=t||.01;whoosh(500,1400,.4,.05);burst(xOf(r.p,t),yOf(r.p,r.z)+2.1,at(r.z),26,'#d9ecff',1.6)}}});
 const sq=hop>0?1-.22*Math.sin(hop/.16*PI):1+cl(Math.abs(vy)*.006,0,.1);ball.position.set(x,y,zb);ball.quaternion.copy(qb);const gs=1+Math.min(.3,n*.0022);ball.scale.setScalar(gs*(calm?1:lerp(1,sq,.5)));bub.position.copy(ball.position);bub.scale.setScalar(1+.05*Math.sin(now*.01));
 let g=null,gy=-99;for(const p of P)if(s>=p.a&&s<=p.b&&Math.abs(x-xOf(p,t))<p.w/2+.1){const q=yOf(p,s);if(q<y&&q>gy){gy=q;g=p}}if(st!='end'){twin.visible=shad.visible=!!g;if(g){twin.position.set(x,gy*2-y+.01,zb);twB.quaternion.copy(qb);twB.scale.copy(ball.scale);stuck2.count=stuck.count;const h=y-RB-gy;shad.position.set(x,gy+.025,zb);shad.scale.setScalar(1+h*.35);shad.material.opacity=1/(1+h*1.2)}}
 // 친구 구슬
 ghost.visible=!!rv&&st!='end';if(rv){const f=t/.25,i=Math.min(rv.p.length/2-2,f|0),a=cl(f-i,0,1),q=j=>[dec(rv.p[j*2],-7,7),dec(rv.p[j*2+1],-6,10)],u=q(Math.max(0,i)),v=q(Math.max(0,i)+1);ghost.position.set(lerp(u[0],v[0],a),lerp(u[1],v[1],a),zb-(st=='play'||st=='leap'?0:0));if(f>rv.p.length/2)ghost.visible=false;const far=Math.abs(ghost.position.x-x);ghost.children[0].material.uniforms.k.value=1.3*cl(far/1.1,.25,1);tag.material.opacity=cl(far/1.3,.15,1)}
 spark(dt);
 // 카메라
 const port=H>W,cs=1-Math.exp(-dt*7);camS.x+=(x*.84-camS.x)*(calm?1:cs);const base=on?y:lerp(camS.y,y,.5);camS.y+=(base-camS.y)*(calm?1:1-Math.exp(-dt*4.5));const sk=calm?0:shake*.5;eye.set(camS.x+Math.sin(now*.09)*sk,camS.y+(port?3.7:3.1)+Math.cos(now*.11)*sk,zb+(port?9.3:7.6));aimP.set(camS.x*.96,camS.y+(port?.35:.5),zb-(port?7:8));cam.fov=(port?58:46)+(calm?0:cl(vy,0,14)*.35);
 if(st=='leap'){const q=ease(cl((s-(L-16))/15,0,1));aimP.lerp(V(0,2.2,0),q*.8);eye.y+=q*1.2}};
const place=q=>{M4.lookAt(eye,aimP,cam.up);camQ.setFromRotationMatrix(M4);if(q<1){cam.near=.3;cam.far=600;cam.aspect=W/H;cam.clearViewOffset();cam.position.copy(eye);cam.quaternion.copy(camQ);cam.updateProjectionMatrix()}};
const lastEye=V(),lastQ=new T.Quaternion();let lastF=50;
const frame=(now,ms)=>{const dt=Math.min(.034,ms/1000);if(st=='wait'){tx+=0}else if(st=='play'||st=='leap'){let r=dt;while(r>1e-5&&(st=='play'||st=='leap')){const h=Math.min(r,1/90);step(h);r-=h}}
 Q.glass(st=='end'?1:0);Q.space.draw(now,1);if(st!='end')dev.position.set(0,0,0),dev.rotation.set(0,Math.sin(now*.0006)*.12,0);Q.stones.visible=st=='end';
 paint(now,dt);if(st=='end'){endT+=dt;const q=calm?1:ease(cl((endT-.35)/1.25,0,1));
  // 게임 카메라에서 꾸미기 화면 카메라로 이어진다
  if(endT-dt<=0){lastEye.copy(cam.position);lastQ.copy(cam.quaternion);lastF=cam.fov}if(q>0&&$('s-result').hidden){$('hud').hidden=true;document.body.classList.remove('on-game');Q.go('result')}
  Q.eye.set=0;Q.settle(1);const p1=cam.position.clone(),q1=cam.quaternion.clone(),f1=cam.fov,vo=cam.view?{x:cam.view.offsetX,y:cam.view.offsetY}:{x:0,y:0};const d0=lastEye.distanceTo(V(0,1.5,0)),k=q;cam.fov=lerp(lastF,f1,k);const ta=Math.tan(lastF*PI/360),tb=Math.tan(cam.fov*PI/360);const dir=lastEye.clone().sub(V(0,1.5,0)).normalize().lerp(V(0,0,1),k).normalize(),size0=d0*ta,size1=p1.z*Math.tan(f1*PI/360),dist=lerp(size0,size1,k)/tb;cam.position.copy(dir.multiplyScalar(dist)).add(V(0,lerp(1.5,p1.y,k),0));const sk=calm?0:shake*.6;cam.position.x+=Math.sin(now*.09)*sk;cam.quaternion.copy(lastQ).slerp(q1,k);cam.setViewOffset(W,H,vo.x*k,vo.y*k,W,H);cam.updateProjectionMatrix();Q.pMat.uniforms.boost.value=.8;
  world.visible=q<.55;shake=Math.max(0,shake-dt);if(q>=1&&endT>1.7){leave(0)}}
 else place(0);
 Q.render()};
const enter=()=>{Q.shut();Q.on3=S.st;reset();rv=parse(Q.rival);if(rv)rv.kind='friend';else if(rv=parse(S.bestRun))rv.kind='me';if(rv)label(rv.kind=='friend'?'친구':'내 최고 기록');$('gv').textContent=rv?(rv.kind=='friend'?'친구 ':'최고 ')+rv.n:'';world.visible=true;Q.shade.visible=Q.lamp.visible=false;Q.mode=M;st='wait';camS.x=0;camS.y=RB;document.querySelectorAll('.sheet').forEach(e=>e.hidden=true);['arrows','tools','hint','back'].forEach(i=>$(i).hidden=true);$('hud').hidden=false;$('how').hidden=false;document.body.classList.add('on-game');glassy.color.set(Q.cur().st).lerp(tc.set('#fff'),.35);filmM.uniforms.c.value.set(Q.cur().st);dev.scale.setScalar(1);Q.fit();ping(7)};
const leave=home=>{world.visible=false;Q.mode=null;Q.glass(1);Q.shade.visible=Q.lamp.visible=true;$('hud').hidden=true;document.body.classList.remove('on-game');Q.stones.visible=true;PT.forEach(p=>{if(home)p.l=0});spark(9);Q.rot.y=0;Q.rot.x=.04;if(home){st='idle';Q.go('pick')}else{st='idle';Q.twirl()}Q.eye.set=0;Q.fit()};
let gx=0,gy=0,g0=0,gt=0,gm=0;const begin=()=>{if(st=='wait'){st='play';$('how').hidden=true}};
const M={fit(r){W=r.width;H=r.height;pm.uniforms.px.value=H*gl.getPixelRatio()},frame,
 down(e){if(st!='wait'&&st!='play'&&st!='leap')return;if(!e.isPrimary){jq=.14;return}try{Q.cv.setPointerCapture(e.pointerId)}catch(_){ }gx=g0=e.clientX;gy=e.clientY;gt=e.timeStamp;gm=0;begin()},
 move(e){if(!e.isPrimary||!(e.buttons||e.pointerType=='touch'))return;const u=2*8.6*Math.tan(29*PI/180)*Math.min(1,W/H)/Math.min(W,520);tx+=(e.clientX-gx)*u*1.6;gx=e.clientX;gm=Math.max(gm,Math.hypot(e.clientX-g0,e.clientY-gy))},
 up(e){if(e.isPrimary&&gm<10&&e.timeStamp-gt<240&&t>.25)jq=.14}};
addEventListener('keydown',e=>{if(Q.mode!==M)return;const k=e.key;if(k=='ArrowLeft'||k=='a'){keys.l=1;begin()}else if(k=='ArrowRight'||k=='d'){keys.r=1;begin()}else if(k==' '||k=='ArrowUp'||k=='w'){if(!e.repeat){if(st=='wait')begin();else jq=.14}}else return;e.preventDefault()});addEventListener('keyup',e=>{if(['ArrowLeft','a'].includes(e.key))keys.l=0;if(['ArrowRight','d'].includes(e.key))keys.r=0});
$('play').onclick=enter;$('replay').onclick=enter;$('quit').onclick=()=>leave(1);$('tomine').onclick=()=>{Q.go('deco')};
Q.game={enter,leave,M,TOTAL,get T(){return T1},get state(){return {st,t,s,x,y,n,falls,on:!!on,L}},steer:v=>{tx=v},begin,step,K,P,BAR,xOf,hop:()=>{jq=.14},paint,place,frame};
}
}

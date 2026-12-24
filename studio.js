// 꾸미기: 기기 고르기, 스톤, 디자인, 이름, 공유
{
const {$,T,V,S,DEV,COL,SHAPE,PAL,PENTA,OUT,RAD,svgGem,ping,calm,save,cur}=Q,PI=Math.PI;
if(!T)$('wait').textContent='3D를 불러오지 못했어요. 새로고침해 주세요.';
else{
const {gl,cv,sc,cam,dev,mGem,mPearl,gems,MAX,canvasTex,seedR}=Q;
const mk=(g,m,x=0,y=0,z=0,par=sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o};
let hist=[],uid=1,D=null,zone;const born=new Map();Q.born=born;

// ---------- 기기 선반: 한 번 만든 기기는 두고 쓴다
const R=[];S.cols=S.cols||DEV.map(()=>0);
const unit=i=>{const c=S.cols[i]||0;if(R[i]&&R[i].c==c)return R[i];if(R[i]){R[i].g.removeFromParent();R[i].dispose()}const r=R[i]=Q.makeDevice(i,c);r.c=c;return r};
const hold=()=>{const r=unit(S.dev);S.col=S.cols[S.dev];if(D&&D!==r&&D.g.parent===dev)dev.remove(D.g);r.g.position.set(0,0,0);r.g.rotation.set(0,0,0);dev.add(r.g);D=Q.D=r;zone=r.zone;disp()};
const disp=Q.disp=(t,f)=>{const n=S.st.length;D&&D.screen(t??String(Math.min(999,n)).padStart(2,'0'),f??Math.min(1,n/120))};

// ---------- 그림자
const sh=canvasTex(128,128);{const g=sh.x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(.45,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');sh.x.fillStyle=g;sh.x.fillRect(0,0,128,128)}
const shade=mk(new T.PlaneGeometry(8.4,2.1),new T.MeshBasicMaterial({map:sh.t,transparent:true,depthWrite:false,toneMapped:false}),0,-4.85,-1);Q.blob=sh.t;
// 뒤에서 비추는 빛: 투명한 팟이 어두운 배경에서도 맑게 비친다
const gt=canvasTex(256,256);{const g=gt.x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');gt.x.fillStyle='#000';gt.x.fillRect(0,0,256,256);gt.x.fillStyle=g;gt.x.fillRect(0,0,256,256)}
const lamp=mk(new T.PlaneGeometry(15,19),new T.MeshBasicMaterial({map:gt.t,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),0,.8,-7);lamp.renderOrder=-1;Q.lamp=lamp;

// ---------- 스톤 메시
const stones=new T.Group();dev.add(stones);
const inst=gems.map((g,i)=>{const m=new T.InstancedMesh(g,i==7?mPearl:mGem,MAX);m.count=0;m.frustumCulled=false;m.setColorAt(0,new T.Color('#fff'));stones.add(m);return m});
const pg=new T.BufferGeometry(),pP=new Float32Array(MAX*3),pN=new Float32Array(MAX*3),pF=new Float32Array(MAX*3),pS=new Float32Array(MAX);[['position',pP,3],['dir',pN,3],['fac',pF,3],['sz',pS,1]].forEach(([n,a,k])=>pg.setAttribute(n,new T.BufferAttribute(a,k)));
const pMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:{value:1},boost:{value:0}},
 vertexShader:`attribute vec3 dir,fac;attribute float sz;uniform float px,boost;varying float g;void main(){vec4 w=modelMatrix*vec4(position,1.);mat3 r=mat3(modelMatrix);vec3 n=normalize(r*dir),v=normalize(cameraPosition-w.xyz),l=normalize(vec3(-.35,.6,.8));float a=pow(max(dot(n,normalize(v+l)),0.),mix(1500.,260.,boost));g=a*smoothstep(.1,.5,dot(normalize(r*fac),v));vec4 p=viewMatrix*w;gl_Position=projectionMatrix*p;gl_PointSize=px*sz*length(r[0])*(.35+g*1.5)/-p.z;}`,
 fragmentShader:`varying float g;void main(){vec2 p=abs(gl_PointCoord*2.-1.);float s=exp(-p.x*22.)*exp(-p.y*3.4)+exp(-p.y*22.)*exp(-p.x*3.4)+.8*exp(-dot(p,p)*26.);s*=1.-smoothstep(.75,1.,max(p.x,p.y));gl_FragColor=vec4(vec3(1.),s*min(g*1.5,1.));if(gl_FragColor.a<.01)discard;}`});
const pts=new T.Points(pg,pMat);pts.frustumCulled=false;pts.renderOrder=4;stones.add(pts);
const O=new T.Object3D(),ZZ=V(0,0,1),n3=V(0,0,1),q1=new T.Quaternion(),q2=new T.Quaternion(),tc=new T.Color(),hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const seat=(p,n,a,s,up)=>{n3.fromArray(n);q1.setFromUnitVectors(ZZ,n3);if(n[2]<-.9){q1.setFromAxisAngle(V(0,1,0),PI)}q2.setFromAxisAngle(ZZ,a);O.quaternion.copy(q1).multiply(q2);O.position.set(p[0]+n[0]*up,p[1]+n[1]*up,p[2]+n[2]*up);O.scale.setScalar(s);O.updateMatrix();return O.matrix};
const lay=Q.lay=now=>{let live=false;const k=OUT.map(()=>0);S.st.forEach((g,i)=>{if(i>=MAX)return;const b=born.get(g.i);let e=1,z=0;if(b!=null){const t=(now-b)/300;if(t>=1)born.delete(g.i);else{live=true;if(t<0)e=.0001;else{const q=t-1;e=1+2.7*q*q*q+1.7*q*q;z=(1-t)*(1-t)*.9}}}
  const m=inst[g.h];m.setMatrixAt(k[g.h],seat(g.p,g.n,g.a,g.s*e,z));m.setColorAt(k[g.h],tc.set(g.c));k[g.h]++;const a=hash(g.i)*6.283,r=hash(g.i+.5)*.42,d=V(Math.cos(a)*r,Math.sin(a)*r,1).applyQuaternion(q1);
  pP.set([g.p[0]+g.n[0]*g.s*.4,g.p[1]+g.n[1]*g.s*.4,g.p[2]+g.n[2]*g.s*.4],i*3);pN.set([d.x,d.y,d.z],i*3);pF.set(g.n,i*3);pS[i]=e>.9&&g.h!=7?.6+g.s*1.5:0});
 inst.forEach((m,i)=>{m.count=k[i];m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true});pg.setDrawRange(0,Math.min(MAX,S.st.length));['position','dir','fac','sz'].forEach(n=>pg.attributes[n].needsUpdate=true);return live};
const near=(p,s)=>S.st.some(g=>(g.p[0]-p[0])**2+(g.p[1]-p[1])**2+(g.p[2]-p[2])**2<s*s);

// ---------- 표면 찾기: 기기 좌표에서 쏜다. 막는 부품이나 팟 홈에 먼저 닿으면 null
const ray=new T.Raycaster(),inv=new T.Matrix4(),lr=new T.Ray(),r3=v=>Math.round(v*1e3)/1e3,M0=new T.Matrix4(),I0=new T.Matrix4(),N3=new T.Matrix3();
const local=()=>{M0.copy(dev.matrix);dev.matrix.identity();dev.matrixAutoUpdate=false;dev.updateMatrixWorld(true)},world=()=>{dev.matrixAutoUpdate=true;dev.matrix.copy(M0);dev.updateMatrixWorld(true)};
const cast=(o,d,open)=>{if(!open)local();ray.ray.origin.copy(o);ray.ray.direction.copy(d);const h=ray.intersectObjects([...D.solid,...D.block],false).find(h=>!D.skip||!D.skip(h.object,h.point));let r=null;
 if(h&&D.solid.includes(h.object)&&!D.hole(h.point)){const m=h.object.matrixWorld,g=h.object.geometry,N=g.attributes.normal,P=g.attributes.position,f=h.face,L=h.point.clone().applyMatrix4(I0.copy(m).invert()),a=V().fromBufferAttribute(P,f.a),b=V().fromBufferAttribute(P,f.b),c=V().fromBufferAttribute(P,f.c),w=T.Triangle.getBarycoord(L,a,b,c,V());
  if(w){const n=V().addScaledVector(V().fromBufferAttribute(N,f.a),w.x).addScaledVector(V().fromBufferAttribute(N,f.b),w.y).addScaledVector(V().fromBufferAttribute(N,f.c),w.z).applyNormalMatrix(N3.getNormalMatrix(m)).normalize();r={p:h.point.toArray().map(r3),n:n.toArray().map(r3)}}}
 if(!open)world();return r};
const front=(x,y)=>cast(V(x,y,6),V(0,0,-1),1);
const hitAt=(cx,cy)=>{const r=cv.getBoundingClientRect();dev.updateMatrixWorld();ray.setFromCamera(new T.Vector2((cx-r.left)/r.width*2-1,1-(cy-r.top)/r.height*2),cam);inv.copy(dev.matrixWorld).invert();lr.copy(ray.ray).applyMatrix4(inv);return cast(lr.origin.clone(),lr.direction.clone().normalize())};
const mirror=h=>{const n=V(-h.n[0],h.n[1],h.n[2]),p=V(2*zone.cx-h.p[0],h.p[1],h.p[2]);return cast(p.clone().addScaledVector(n,1.2),n.negate())};

// ---------- 디자인: 앞면에 그린 뒤 표면으로 내려붙인다
const arc=(f,x0,x1,step)=>{const o=[];let px=x0,py=f(x0),acc=step;for(let x=x0;x<=x1+1e-6;x+=.004){const y=f(x);acc+=Math.hypot(x-px,y-py);px=x;py=y;if(acc>=step){o.push([x,y]);acc=0}}const d=(x1-o[o.length-1][0])/2;return o.map(([x])=>[x+d,f(x+d)])};
const frame=(w,h,r,cx,cy,st)=>{const L=[w-2*r,PI*r/2,h-2*r,PI*r/2],P=2*(L[0]+L[1]+L[2]+L[3]),n=Math.round(P/st),x=cx-w/2,y=cy-h/2,S2=[...L,...L];return [...Array(n)].map((_,i)=>{let d=i*P/n,k=0;while(d>S2[k]){d-=S2[k];k++}const a=d/r,s=Math.sin(a),c=Math.cos(a);return [[x+r+d,y],[x+w-r+r*s,y+r-r*c],[x+w,y+r+d],[x+w-r+r*c,y+h-r+r*s],[x+w-r-d,y+h],[x+r-r*s,y+h-r+r*c],[x,y+h-r-d],[x+r-r*c,y+r-r*s]][k]})};
const GUIDE=[['비우기',()=>[]],
['목걸이',z=>{const o=[],k=Math.min(1.25,(z.t-z.b)/4.96),Y=v=>z.t-v*k,X=z.x-.08;[[.16,.83,.3],[.76,1.83,.4],[1.48,3.28,.3]].forEach(([t,c,s])=>arc(x=>Y(c)+(Y(t)-Y(c))*Math.pow(Math.abs(x-z.cx)/X,2.1),z.cx-X,z.cx+X,s*1.12).forEach(([x,y])=>{if(s!=.3||c<1||Math.abs(x-z.cx)>.22)o.push([x,y,s])}));return [...o,[z.cx,Y(3.36),.4],[z.cx,Y(4),.85,2],[z.cx,Y(1.28),.44,2],[z.cx,Y(2.42),.52,2]]}],
['테두리',z=>(z.scr?frame(z.scr[0]+.42,z.scr[1]+.42,.62,0,z.scr[2],.31):[...frame(z.x*2-.1,z.t-z.b+.2,.6,z.cx,(z.t+z.b)/2,.31)]).map(q=>[...q,.29])],
['물결',z=>{const o=[];for(let j=0;j<5;j++)arc(x=>z.t-.55-j*(z.t-z.b-.9)/4.4+Math.sin(x*1.7+j*.5)*.38,z.cx-z.x,z.cx+z.x,.33).forEach(q=>o.push([...q,j%2?.22:.31]));return o}],
['흩뿌리기',z=>{const r=seedR(11),o=[],H=z.t-z.b;for(let i=0;i<6000&&o.length<86*H/4.9;i++){const s=[.2,.3,.3,.4,.6][r()*5|0],x=z.cx+(r()-.5)*2*z.x,t=r(),y=z.t-t*H;if(r()<Math.pow(t,.75))continue;if(o.every(q=>Math.hypot(q[0]-x,q[1]-y)>(q[2]+s)/2+.03))o.push([x,y,s])}return o}],
['가득',z=>{const o=[];for(let y=z.t-.05,j=0;y>z.b;y-=.273,j++)for(let x=z.cx-z.x+(j%2?.157:0);x<=z.cx+z.x+.01;x+=.315)o.push([x,y,.305]);return o}]];
const seat3=L=>{local();const o=L.map(([x,y,s,h])=>{const f=front(x,y);return f&&{...f,s,h}}).filter(Boolean);world();return o};

// ---------- 이름: 글자를 크게 그린 뒤 스톤 간격으로 읽는다
// 획의 가운데 선을 찾아(가늘게 깎기) 그 선을 따라 같은 간격으로 스톤을 놓는다
const word=()=>{const L=S.say.trim().split(/\s+/).filter(Boolean);if(!L.length)return [];const zw=2*zone.x-.12,zh=zone.t-zone.b,[bw,bh]=S.dir?[zh,zw]:[zw,zh],E=88,ko=/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(S.say),lh=ko?1.12:.98,sp=ko?.05:.09,c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),F=(ko?'500 ':'600 ')+E+'px "Pretendard Variable",Pretendard,"Noto Sans KR",sans-serif';x.font=F;
 const adv=t=>[...t].map(q=>x.measureText(q).width+E*sp),wide=Math.max(...L.map(t=>adv(t).reduce((a,b)=>a+b,0)-E*sp)),em=Math.min(bw/(wide/E),bh/(lh*L.length),ko?2.3:2.6),s=Math.max(.13,Math.min(.34,em/(ko?8.4:7))),W=Math.ceil(wide)+16,H=Math.ceil(E*lh*L.length)+16;c.width=W;c.height=H;x.font=F;x.textBaseline='middle';x.fillStyle='#000';
 L.forEach((t,i)=>{const a=adv(t);let X=W/2-(a.reduce((p,q)=>p+q,0)-E*sp)/2;[...t].forEach((q,j)=>{x.fillText(q,X,8+E*lh*(i+.5)+(ko?2:4));X+=a[j]})});
 const d=x.getImageData(0,0,W,H).data,B=new Uint8Array(W*H);for(let i=0;i<W*H;i++)B[i]=d[i*4+3]>120?1:0;const N=[-W,-W+1,1,W+1,W,W-1,-1,-W-1];
 for(let go=1,k=0;go&&k<60;k++){go=0;for(let ph=0;ph<2;ph++){const del=[];for(let y=1;y<H-1;y++)for(let u=1;u<W-1;u++){const i=y*W+u;if(!B[i])continue;let n=0,a=0;for(let j=0;j<8;j++){const v=B[i+N[j]];n+=v;if(!v&&B[i+N[(j+1)&7]])a++}if(n<2||n>6||a!=1)continue;const p=B[i-W],r=B[i+1],b=B[i+W],l=B[i-1];if(ph?!(p&&r&&l)&&!(p&&b&&l):!(p&&r&&b)&&!(r&&b&&l))del.push(i)}if(del.length)go=1;del.forEach(i=>B[i]=0)}}
 const P=[],U=em/E,g=s/U,seen=new Uint8Array(W*H),far=(X,Y,m)=>P.every(q=>Math.hypot(q[0]-X,q[1]-Y)>g*m),deg=i=>N.reduce((n,o)=>n+B[i+o],0),walk=i0=>{const st=[[i0,1e9]];while(st.length){const [i,d0]=st.pop();if(seen[i])continue;seen[i]=1;const X=i%W,Y=i/W|0;let e=d0;if(d0>=g*1.03&&far(X,Y,.9)){P.push([X,Y]);e=0}for(const o of N){const j=i+o;if(B[j]&&!seen[j])st.push([j,e+(Math.abs(o)==1||Math.abs(o)==W?1:1.414)])}}};
 for(let i=0;i<W*H;i++)if(B[i]&&!seen[i]&&deg(i)==1)walk(i);for(let i=0;i<W*H;i++)if(B[i]&&!seen[i])walk(i);
 const my=(zone.t+zone.b)/2;local();const o=P.map(([X,Y])=>[(X-W/2)*U,(H/2-Y)*U]).map(([u,v])=>S.dir?[zone.cx+v,my-u]:[zone.cx+u,my+v]).map(([a,b])=>{const f=front(a,b);return f&&{...f,s:s*.98}}).filter(Boolean);world();return o};

// ---------- 박기. auto: 디자인으로 한 번에 박은 스톤(디자인을 바꾸면 갈아 끼운다)
const add=(h,o,wait=0)=>{const g={p:h.p,n:h.n,a:0,s:.4,h:0,c:S.c[0],...o,i:uid++};S.st.push(g);born.set(g.i,performance.now()+wait);return g};
const snap=()=>{hist.push(JSON.stringify(S.st));if(hist.length>60)hist.shift()};
let made=0,mvg=null;const tick=()=>{ping(PENTA[made++%10]);try{navigator.vibrate&&navigator.vibrate(7)}catch(e){}};
const fits=(p,r)=>S.st.every(g=>Math.hypot(g.p[0]-p[0],g.p[1]-p[1],g.p[2]-p[2])>(r+g.s*RAD[g.h])*1.02);
const inks=()=>S.pal<0&&S.got?S.got.cols:(PAL[S.pal]||PAL[0])[1];
const paint=(i,big)=>{const c=inks();if(c.length==1)return c[0];const r=hash(i*3.7+c.length);return big?c[1%c.length]:r<.46?c[0]:c[1+((r-.46)/.54*(c.length-1)|0)]||c[0]};
// 디자인 한 번에 입히기
const wear=Q.wear=(L,o={})=>{if(!o.quiet)snap();S.st=S.st.filter(g=>!g.auto&&!o.all);const mid=(zone.t+zone.b)/2;(o.n?L.slice(0,o.n):L).forEach((q,j)=>{if(S.st.length>=MAX||near(q.p,q.s*.45))return;const h=q.h??0,w=o.fast?-1e5:Math.hypot(q.p[0]-zone.cx,q.p[1]-(o.from??mid))*95+hash(j)*90;add(q,{s:q.s,h,c:o.ink||paint(j,q.s>.5||q.h==2),auto:1},w);if(!o.fast&&j%4==0&&j<72)ping(PENTA[(j/4|0)%10],.026,w/1000)});touch();after()};
// 이름은 한 가지 색으로: 묶음에서 몸체와 가장 대비되는 색을 고른다
const lum=c=>{const q=new T.Color(c);return q.r*.3+q.g*.59+q.b*.11},pen=()=>{const b=lum(cur().b||cur().a);return [...inks()].sort((p,q)=>Math.abs(lum(q)-b)-Math.abs(lum(p)-b))[0]};
const design=Q.design=(o={})=>S.guide<0?wear(word(),{...o,ink:pen()}):wear(seat3(GUIDE[S.guide][1](zone)),o);
const put=(h,dirA)=>{let ch=false;const s=S.s/10,a=S.a*PI/180+(S.fol&&dirA!=null&&S.h>0&&S.h!=7?dirA:0);
 if(S.tool==1){const n=S.st.filter(g=>Math.hypot(g.p[0]-h.p[0],g.p[1]-h.p[1],g.p[2]-h.p[2])>g.s/2+.16);if(n.length<S.st.length){S.st=n;ch=true;ping(-14,.03)}}
 else{const one=(h,a)=>{if(h&&S.st.length<MAX&&fits(h.p,s*RAD[S.h])){add(h,{s,h:S.h,a,c:S.c[S.mix?Math.random()*S.c.length|0:0]});ch=true;tick()}};one(h,a);if(S.mir&&Math.abs(h.p[0]-zone.cx)>.03)one(mirror(h),-a)}
 if(ch){touch();after()}return ch};
const after=Q.after=()=>{disp();save();$('undo').disabled=!hist.length};

// ---------- 보기: 도구판이 가리지 않는 자리의 한가운데에 기기를 둔다
const rot=Q.rot={x:.05,y:-.3,vx:0,vy:0,gx:null,gy:null},eye=Q.eye={k:30,x:0,y:0,c:.74,set:0};let dpr=2,slow=16,frames=0,drag=0,held=0,spin=0,last=0,lv=true,pp=0,pop=0,popT=0,popAt=0,popEnd=0,W=1,H=1;Q.place='gate';
const touch=Q.touch=()=>{lv=true};
const goal=()=>{const s=document.querySelector('.sheet:not([hidden])'),r=s&&s.getBoundingClientRect(),wide=W>=860,top=wide?40:Q.place=='deco'&&S.tab==1?96:74,fw=wide&&r?r.left:W,fh=!wide&&r?r.top:H,h=Math.max(120,fh-top-(wide?40:12)),up=D&&D.lift.y?D.out*pop:0,tall=10.1+up,wd=5.3+(D&&!D.lift.y?D.out*pop:0),k=Math.min(h/tall,fw*(Q.place=='pick'?.62:.76)/wd);return {k,x:W/2-fw/2,y:H/2-(top+h/2),c:.74+up/2}};
const FOV=26,aim=Q.aim=(q,w,h)=>{const t=Math.tan(FOV*PI/360);cam.fov=FOV;cam.near=.5;cam.far=600;cam.aspect=w/h;cam.position.set(0,q.c,h/(2*q.k*t));cam.rotation.set(0,0,0);if(q.x||q.y)cam.setViewOffset(w,h,q.x,q.y,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()};
const settle=Q.settle=f=>{const g=goal();if(!eye.set){Object.assign(eye,g);eye.set=1}else for(const n of 'kxyc')eye[n]+=(g[n]-eye[n])*f;aim(eye,W,H)};
const fit=Q.fit=()=>{const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;gl.setPixelRatio(Math.min(devicePixelRatio||1,dpr));gl.setSize(W,H,false);Q.space?.fit(W,H);pMat.uniforms.px.value=H*gl.getPixelRatio()*1.05;if(Q.mode)Q.mode.fit(r);else settle(1)};
const render=Q.render=()=>gl.render(sc,cam);let sway=1;const GAP=6.6;
const pose=Q.pose=t=>{sway+=((calm||held||drag||Q.place=='deco'?0:1)-sway)*.06;const am=Q.place=='pick'?.5:.24;dev.rotation.set(rot.x+Math.sin(t*.0011)*.04*sway,rot.y+Math.sin(t*.00085)*am*sway,0);dev.position.set(0,calm?0:Math.sin(t*.0012)*.06*sway,0);dev.scale.setScalar(1);shade.scale.x=.72+.28*Math.abs(Math.cos(dev.rotation.y));shade.material.opacity=1};
// 고르기 화면: 옆 기기가 양쪽에 살짝 보이고, 팟이 한 번 올라와 투명한 속을 보여준다
const rack=t=>{const on=Q.place=='pick';if(on&&!drag)pp+=(S.dev-pp)*(calm?1:.16);if(!on)pp=S.dev;const still=on&&Math.abs(pp-S.dev)<.02;stones.visible=S.st.length>0&&(!on||S.dev==S.on2);
 R.forEach((r,i)=>{if(!r||i==S.dev)return;const d=i-pp;if(on&&Math.abs(d)<1.6){if(r.g.parent!==sc)sc.add(r.g);r.g.position.set(d*GAP,dev.position.y,-Math.abs(d)*4);r.g.rotation.set(.05,-.3+d*.55,0)}else if(r.g.parent===sc)sc.remove(r.g)});
 if(on){const d=S.dev-pp;dev.position.x=d*GAP;dev.position.z=-Math.abs(d)*4;shade.material.opacity=Math.max(0,1-Math.abs(d)*2);
  if(still&&popAt&&t>popAt){popT=1;popAt=0;popEnd=t+2400;ping(9,.03)}if(popT&&popEnd&&t>popEnd){popT=0;popEnd=0;setTimeout(()=>ping(-3,.05),330)}}else popT=0;
 const o=pop;pop+=(popT-pop)*(calm?1:.085);if(Math.abs(pop-popT)<.002)pop=popT;if(o!=pop||pop)D.pop(pop)};
const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(50,t-last);last=t;if(Q.hush)return;
 // 휴대폰이 버거워하면 해상도를 조금씩 낮춰 부드러움을 지킨다
 slow+=(dt-slow)*.05;if(++frames>70&&slow>25&&dpr>1.05&&(devicePixelRatio||1)>1){dpr=Math.max(1,Math.min(dpr,devicePixelRatio)-.3);frames=20;fit()}lv=lv||born.size?lay(t):false;
 if(Q.mode){Q.mode.frame(t,dt);return}
 Q.space?.draw(t,1);if(!drag){rot.x+=rot.vx;rot.y+=rot.vy;rot.vx*=.92;rot.vy*=.92;if(spin>0){spin-=dt;const q=Math.max(0,spin/2200);rot.y=rot.end-PI*2*q*q*q}else if(rot.gy!=null){rot.y+=(rot.gy-rot.y)*(calm?1:.14);rot.x+=(rot.gx-rot.x)*(calm?1:.14);if(Math.abs(rot.gy-rot.y)<.002)rot.gy=null}}
 const b=pMat.uniforms.boost;b.value+=((spin>0?1:0)-b.value)*.05;pose(t);rack(t);D.slosh(dev.rotation.y,dev.rotation.x,dt);settle(calm?1:.12);render()};
const view=Q.view=(y,x=.04)=>{rot.gy=Math.round((rot.y-y)/(2*PI))*2*PI+y;rot.gx=x;rot.vx=rot.vy=0;spin=0};
const twirl=Q.twirl=()=>{rot.gy=null;rot.x=.05;rot.end=Math.round(rot.y/(2*PI))*2*PI-.25+2*PI;if(calm)rot.y=-.25;else spin=2200};

// ---------- 손가락
let px=0,py=0,sx0=0,moved=0,t0=0;
cv.addEventListener('pointerdown',e=>{if(Q.mode){Q.mode.down(e);return}if(!e.isPrimary)return;try{cv.setPointerCapture(e.pointerId)}catch(_){ }rot.gy=null;px=sx0=e.clientX;py=e.clientY;moved=0;t0=e.timeStamp;const h=Q.place=='deco'&&S.tab==1?hitAt(px,py):null;
 if(h&&S.tool==2){let b=1e9;mvg=null;S.st.forEach(g=>{const d=Math.hypot(g.p[0]-h.p[0],g.p[1]-h.p[1],g.p[2]-h.p[2])-g.s/2;if(d<b){b=d;mvg=g}});if(b>.3)mvg=null;if(mvg){snap();held=1;return}drag=1;return}
 if(h){held=1;snap();put(h,null)}else{drag=1;spin=0;rot.vx=rot.vy=0}});
cv.addEventListener('pointermove',e=>{if(Q.mode){Q.mode.move(e);return}if(!e.isPrimary)return;if(drag){const dx=e.clientX-px,dy=e.clientY-py;moved=Math.max(moved,Math.hypot(e.clientX-sx0,dy));px=e.clientX;py=e.clientY;
  if(Q.place=='pick'){pp=Math.max(-.35,Math.min(DEV.length-.65,pp-dx/Math.min(W,460)*1.15));return}rot.vy=dx*.009;rot.vx=dy*.006;rot.y+=rot.vy;rot.x=Math.max(-1.35,Math.min(1.35,rot.x+rot.vx))}
 else if(held){if(mvg){const h=hitAt(e.clientX,e.clientY);if(h){mvg.p=h.p;mvg.n=h.n;touch()}return}const dx=e.clientX-px,dy=e.clientY-py,L=Math.hypot(dx,dy),n=Math.min(40,Math.ceil(L/5));if(L<2)return;const a=Math.atan2(-dy,dx)-PI/2;for(let i=1;i<=n;i++){const h=hitAt(px+dx*i/n,py+dy*i/n);if(h)put(h,a)}px=e.clientX;py=e.clientY}});
const up=e=>{if(Q.mode){Q.mode.up(e);return}if(held){if(hist.length&&hist[hist.length-1]==JSON.stringify(S.st))hist.pop();mvg=null;after()}
 if(drag&&Q.place=='pick'){const d=e.clientX-sx0,fast=e.timeStamp-t0<260&&Math.abs(d)>26;if(moved<8){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left-W/2+eye.x)/eye.k;if(Math.abs(x)>3.3)turn(Math.sign(x));else peek()}else choose(Math.max(0,Math.min(DEV.length-1,fast?S.dev-Math.sign(d):Math.round(pp))))}held=drag=0};['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,up));

// ---------- 화면 넘기기
const SHEET=['gate','pick','deco','done','result'];
const go=Q.go=p=>{Q.place=p;SHEET.forEach(n=>$('s-'+n).hidden=n!=p);document.body.dataset.at=p;$('arrows').hidden=p!='pick';$('tools').hidden=p!='deco';$('back').hidden=!(p=='deco'||p=='done'||p=='result');if(p=='pick')popAt=performance.now()+700;if(p=='deco')view(S.tab==1?0:-.16);ui();touch()};
const peek=()=>{if(popT)popEnd=1;else popAt=1};
const turn=Q.turn=d=>choose(Math.max(0,Math.min(DEV.length-1,S.dev+d)));
const choose=Q.choose=n=>{if(n!=S.dev){D.pop(0);const o=S.dev;dev.remove(D.g);S.dev=n;hold();if(R[o])sc.add(R[o].g);pop=popT=popEnd=0;D.pop(0);ping(2+n*2,.04)}popAt=performance.now()+650;save();ui()};
const dye=Q.dye=i=>{S.cols[S.dev]=i;dev.remove(D.g);hold();D.pop(pop);ping(4+i*2,.04);save();ui()};
// 기기를 바꾸면 스톤을 새 표면에 다시 앉힌다
const reseat=()=>{if(S.on2==S.dev)return;S.on2=S.dev;const old=S.st;S.st=[];old.filter(g=>!g.auto).forEach(g=>{const n=V(...g.n),h=cast(V(...g.p).addScaledVector(n,2),n.clone().negate());if(h)S.st.push({...g,...h})});if(old.some(g=>g.auto))design({fast:1,quiet:1});hist=[];touch()};
const shut=()=>{pop=popT=popEnd=0;D.pop(0);R.forEach((r,i)=>{if(r&&i!=S.dev&&r.g.parent===sc)sc.remove(r.g)})};
const deco=Q.deco=()=>{shut();reseat();S.tab=0;if(!S.st.length){if(S.guide==0)S.guide=4;design({quiet:1})}go('deco')};

// ---------- 완성과 주문서
const cname=c=>(COL.find(q=>q[1]==c)||['색 '+c])[0];
const summary=()=>{const m=new Map();S.st.forEach(g=>{const k=`${SHAPE[g.h]} ${(Math.round(g.s*20)/2)}mm ${cname(g.c)}`;m.set(k,(m.get(k)||0)+1)});return [...m].sort((a,b)=>b[1]-a[1])};
const finish=Q.finish=()=>{if(!S.st.length)return;twirl();[0,4,7,12,16,19].forEach((n,i)=>ping(n,.06,i*.09));go('done')};
Q.shot=(w=1080,h=1350,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');Q.space.fit(w,h);Q.space.draw(performance.now(),1);gl.setPixelRatio(1);gl.setSize(w,h,false);aim({k:h*(o.k||.68)/10.1,x:o.x||0,y:o.bare?0:-h*.03,c:.74},w,h);const u=pMat.uniforms,p0=u.px.value,b0=u.boost.value,q=dev.rotation.clone(),v=stones.visible;u.px.value=h*1.05;u.boost.value=1;stones.visible=true;dev.rotation.set(.04,o.ry??-.26,0);dev.position.set(0,.05,0);lay(performance.now()+9e4);render();x.drawImage(cv,0,0,w,h);dev.rotation.copy(q);stones.visible=v;u.px.value=p0;u.boost.value=b0;fit();Q.space.draw(performance.now(),1);render();if(o.bare)return c;
 const f='"Pretendard Variable",Pretendard,sans-serif';x.fillStyle='#fff';x.shadowColor='#0008';x.shadowBlur=12;x.font='700 46px '+f;x.fillText('내가 만든 '+DEV[S.dev].n,64,104);x.font='500 30px '+f;x.fillText(`${cur().n}, 스톤 ${S.st.length}개`,64,152);x.textAlign='right';x.font='600 30px '+f;x.fillText('@teslacigskr.official',w-64,h-64);return c};

// ---------- 도구판
const press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),skin=q=>DEV[S.dev].kind=='neo'?`linear-gradient(90deg,${q.pod} 56%,${q.a} 56%)`:q.b?`linear-gradient(${q.a} 20%,${q.b} 85%)`:q.mark?`linear-gradient(${q.pod} 36%,${q.a} 36%)`:q.a;
let card='';
const cards=()=>{const key=S.dev+'|'+S.col+'|'+inks().join();if(card==key)return;card=key;const c=cur(),nz=DEV[S.dev].kind=='neo',body=nz?`<rect x="-26.3" y="-42" width="31" height="84" rx="6" fill="${c.pod}"/><rect x="4" y="-42" width="22.3" height="84" rx="6" fill="${c.a}"/><rect x="-18" y="-57" width="16" height="17" rx="4" fill="${c.pod}"/>`:`<rect x="-8.5" y="-55" width="17" height="16" rx="4" fill="#ffffff70"/><rect x="-23.5" y="-40.7" width="47" height="81.5" rx="7" fill="${c.b||c.a}"/><rect x="-18.5" y="10.8" width="37" height="24.6" rx="5" fill="#0b0b0d"/>`;
 $('designs').innerHTML=GUIDE.map(([n,f],i)=>`<button id="g-${i}" class="card"><svg viewBox="-34 -60 68 106" aria-hidden="true">${body}${f(zone).map(([x,y,s,h],j)=>`<circle cx="${(x*10).toFixed(1)}" cy="${(-y*10).toFixed(1)}" r="${(s*5).toFixed(1)}" fill="${paint(j,s>.5||h==2)}" stroke="#0004" stroke-width=".5"/>`).join('')}</svg><span>${n}</span></button>`).join('')};
const cluster=c=>c.length==1?svgGem(0,c[0]):`<svg viewBox="-20 -20 40 40" aria-hidden="true">${c.slice(0,4).map((q,i,a)=>{const t=i/a.length*2*PI-PI/2,r=a.length==2?6:7.6;return `<svg x="${(Math.cos(t)*r-11).toFixed(1)}" y="${(Math.sin(t)*r-11).toFixed(1)}" width="22" height="22"${svgGem(0,q).slice(4)}`}).join('')}</svg>`;
const chip=(id,on,label,inner)=>`<button id="${id}" aria-label="${label}" title="${label}" aria-pressed="${!!on}">${inner}</button>`;
const ui=Q.ui=()=>{const k=DEV[S.dev],c=cur();document.documentElement.style.setProperty('--st',c.st);lamp.material.color.set(c.st).multiplyScalar(.62);
 if(Q.place=='pick'){$('pname').textContent=k.n;$('psub').textContent=c.n+(k.nic?', 니코틴 제품이라 미리보기만 돼요':'');$('dots').innerHTML=k.c.map((q,i)=>chip('b-'+i,i==S.cols[S.dev],q.n,`<i style="background:${skin(q)}"></i>`)).join('');$('pages').innerHTML=DEV.map((_,i)=>`<i class="${i==S.dev?'on':''}"></i>`).join('');$('prev').disabled=S.dev==0;$('next').disabled=S.dev==DEV.length-1;$('todeco').textContent=S.st.length?'이어서 꾸미기':'바로 꾸미기'}
 if(Q.place=='deco'){[0,1,2,3].forEach(i=>{press('tb-'+i,i==S.tab);$('t-'+i).hidden=i!=S.tab});cards();GUIDE.forEach((_,i)=>press('g-'+i,i==S.guide));
  $('pals').innerHTML=(S.got?chip('p--1',S.pal<0,'게임에서 모은 스톤',cluster(S.got.cols)+'<b>모은 스톤</b>'):'')+PAL.map((q,i)=>chip('p-'+i,i==S.pal,q[0],cluster(q[1])+`<b>${q[0]}</b>`)).join('');
  $('shapes').innerHTML=SHAPE.map((q,i)=>chip('s-'+i,i==S.h,q,svgGem(i,S.c[0]))).join('');$('cols').innerHTML=COL.map((q,i)=>chip('k-'+i,S.c.includes(q[1]),q[0],svgGem(0,q[1]))).join('')+`<input type="color" id="pick" aria-label="색 직접 고르기" value="${S.c.find(c=>!COL.some(q=>q[1]==c))||'#ff9ad5'}">`;
  [0,1,2].forEach(i=>press('l-'+i,i==S.tool));[3,4,6].forEach((v,i)=>press('z-'+i,v==S.s));press('mir',S.mir);press('mix',S.mix);press('fol',S.fol);$('ang').value=S.a;$('ango').textContent=S.a+'도';if($('say').value!=S.say)$('say').value=S.say;$('dir').textContent=S.dir?'가로로 바꾸기':'세로로 바꾸기';[...$('spaces').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==S.space));$('hint').textContent=['기기를 손가락으로 그으면 박혀요','지울 곳을 문지르세요','스톤을 끌어서 옮기세요'][S.tool]}$('hint').hidden=Q.place!='deco'||S.tab!=1;
 if(Q.place=='done'){$('dsum').textContent=`${k.n} ${c.n}, 스톤 ${S.st.length}개`;$('copy').textContent=k.nic?'꾸미기 목록 복사':'주문서 복사'}
 $('snd').setAttribute('aria-label',S.snd?'소리 끄기':'소리 켜기');$('snd').classList.toggle('off',!S.snd);after()};
const pick=(box,f)=>$(box).addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.id)return;f(+b.id.replace(/^\w+?-/,''));const n=$(b.id);if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})}});
pick('dots',dye);pick('seg',i=>{S.tab=i;view(i==1?0:-.16);ui()});pick('designs',i=>{S.guide=i;design();ui()});
pick('pals',i=>{S.pal=i;if(S.st.some(g=>g.auto)||!S.st.length)design();else{snap();S.st.forEach((g,j)=>{g.c=paint(j,g.s>.5);born.set(g.i,performance.now()+hash(j)*300)});touch()}ui()});
pick('shapes',i=>{S.h=i;S.tool=0;ui()});pick('cols',i=>{const c=COL[i][1];S.tool=0;if(!S.mix)S.c=[c];else if(S.c.includes(c)){if(S.c.length>1)S.c=S.c.filter(q=>q!=c)}else S.c.push(c);ui()});
$('cols').addEventListener('change',e=>{const c=e.target.value;S.tool=0;S.c=S.mix?[...S.c.filter(q=>COL.some(k=>k[1]==q)),c]:[c];ui()});
pick('hand',i=>{S.tool=i;ui()});pick('sizes',i=>{S.s=[3,4,6][i];S.tool=0;ui()});pick('spaces',i=>{S.space=i;ui()});
[['mix',()=>{S.mix^=1;S.c=S.mix?[...new Set([...S.c,'#f3f7ff','#ff6f9f','#62dcf0'])]:[S.c[0]]}],['mir',()=>S.mir^=1],['fol',()=>S.fol^=1],['snd',()=>S.snd^=1]].forEach(([id,f])=>$(id).onclick=()=>{f();ui()});
$('ang').oninput=e=>{S.a=+e.target.value;$('ango').textContent=S.a+'도';save()};// 세부 조절은 모양과 색 줄 자리에 바꿔 끼워서 기기가 작아지지 않게 한다
$('more').onclick=()=>{const o=$('fine').hidden;$('fine').hidden=!o;$('shapes').hidden=$('cols').hidden=o;$('more').textContent=o?'모양과 색':'더 보기';$('more').setAttribute('aria-expanded',o)};
let wt;$('say').oninput=e=>{S.say=e.target.value;clearTimeout(wt);wt=setTimeout(()=>{S.guide=S.say.trim()?-1:4;design();ui()},260)};$('say').onkeydown=e=>{if(e.key=='Enter')e.target.blur()};
// 자판이 올라오면 카드도 같이 올라온다
window.visualViewport?.addEventListener('resize',()=>{const v=visualViewport;document.documentElement.style.setProperty('--kb',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px')});
$('dir').onclick=()=>{S.dir^=1;if(S.say.trim()){S.guide=-1;design()}ui()};
$('undo').onclick=()=>{const h=hist.pop();if(h){S.st=JSON.parse(h);born.clear();touch();after()}};$('wipe').onclick=()=>{if(!S.st.length)return;snap();S.st=[];S.guide=0;born.clear();touch();ui()};$('face').onclick=()=>view(Math.cos(rot.y)>0?PI:0);
$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);addEventListener('keydown',e=>{if(Q.place!='pick'||Q.mode||e.target.tagName=='INPUT')return;if(e.key=='ArrowLeft')turn(-1);if(e.key=='ArrowRight')turn(1)});
$('back').onclick=()=>go(Q.place=='done'?'deco':'pick');$('fin').onclick=finish;$('todeco').onclick=deco;$('again').onclick=()=>go('deco');
$('no').onclick=()=>{$('gmsg').textContent='19세 미만은 이용할 수 없어요.';$('yes').hidden=$('no').hidden=true};
const flash=Q.flash=(b,t,ms=1800)=>{const w=b.dataset.w||(b.dataset.w=b.textContent);b.textContent=t;clearTimeout(b._t);b._t=setTimeout(()=>{b.textContent=w;delete b.dataset.w},ms)};
$('copy').onclick=async()=>{const t=[`${DEV[S.dev].n} ${cur().n} 큐빅 ${DEV[S.dev].nic?'꾸미기 목록':'주문서'}`,`스톤 ${S.st.length}개`,...summary().map(([k,n])=>`- ${k} ${n}개`)].join('\n');try{await navigator.clipboard.writeText(t);flash($('copy'),'복사했어요')}catch(e){flash($('copy'),'복사하지 못했어요')}};
Q.dl=null;const saver=send=>{Q.dl=(b,c,name)=>c.toBlob(async f=>{try{await send(f,name);flash(b,'저장했어요')}catch(e){flash(b,'저장을 취소했어요')}},'image/png');$('save').hidden=false;$('save').onclick=()=>Q.dl($('save'),Q.shot(),'my-tesla.png')};
if(window.claude)(async()=>{const d=await window.claude.use?.('downloads').catch(()=>null);if(d)saver((f,n)=>d.save({filename:n,data:f}))})();
else saver(async(f,n)=>{const F=new File([f],n,{type:'image/png'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[F]})){await navigator.share({files:[F]});return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)});

// ---------- 링크 공유: 꾸민 내용을 주소 안에 담는다. 스톤 하나에 글자 11개
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',q6=(v,a,b,n)=>{const m=64**n-1;let x=Math.max(0,Math.min(m,Math.round((v-a)/(b-a)*m))),s='';for(let i=0;i<n;i++){s=B64[x&63]+s;x=Math.floor(x/64)}return s},u6=(s,a,b)=>{let x=0;for(const c of s)x=x*64+B64.indexOf(c);return a+x/(64**s.length-1)*(b-a)};
Q.pack64=()=>{const P=[...new Set(S.st.map(g=>g.c))].slice(0,60);return ['1',S.dev,S.col,S.space,P.map(c=>c.slice(1)).join('')].join('.')+'.'+S.st.map(g=>q6(g.p[0],-3.2,3.2,2)+q6(g.p[1],-4.8,4.8,2)+q6(g.p[2],-1.8,1.8,2)+B64[Math.max(0,P.indexOf(g.c))]+B64[g.h]+q6(g.s,.1,1,1)+q6(((g.a%(2*PI))+2*PI)%(2*PI),0,2*PI,1)+B64[[0,1,2].reduce((b,i)=>Math.abs(g.n[i])>Math.abs(g.n[b])?i:b,0)*2+(g.n[[0,1,2].reduce((b,i)=>Math.abs(g.n[i])>Math.abs(g.n[b])?i:b,0)]<0?1:0)]).join('')};
const unpack=t=>{const [v,d,c,sp,pal,body='']=t.split('.');if(v!='1')return null;const P=(pal.match(/.{6}/g)||[]).filter(x=>/^[0-9a-f]{6}$/i.test(x)).map(x=>'#'+x),st=[];for(let i=0;i+11<=body.length&&st.length<MAX;i+=11){const s=body.substr(i,11);if([...s].some(x=>!B64.includes(x)))continue;const ax=B64.indexOf(s[10]),n=[0,0,0];n[ax>>1]=ax&1?-1:1;st.push({p:[u6(s.slice(0,2),-3.2,3.2),u6(s.slice(2,4),-4.8,4.8),u6(s.slice(4,6),-1.8,1.8)],n,c:P[B64.indexOf(s[6])]||'#f3f7ff',h:B64.indexOf(s[7])%OUT.length,s:u6(s[8],.1,1),a:u6(s[9],0,2*PI)})}return {dev:+d||0,col:+c||0,space:+sp||0,st}};
Object.assign(Q,{B64,q6,u6});
// 친구에게 보내기: 꾸민 기기와 게임 기록을 주소 안에 담는다
const share=async b=>{const u=location.origin+location.pathname+'#d='+Q.pack64()+(S.run?'&g='+S.run:''),t=S.run?`스톤 ${S.runN}개 모았어요. 이겨볼래요?`:'내가 꾸민 '+DEV[S.dev].n;if(u.length>7600){flash(b,'스톤이 많아 이미지로 보내주세요',2400);return}try{if(matchMedia('(pointer:coarse)').matches&&navigator.share)await navigator.share({title:t,text:t,url:u});else{await navigator.clipboard.writeText(u);flash(b,'링크를 복사했어요')}}catch(e){}};
['link','dare'].forEach(i=>{if(window.claude)$(i).hidden=true;else $(i).onclick=()=>share($(i))});

const start=Q.start=d=>{let q=d&&d.st?d:null,lk=null;const m=!window.claude&&location.hash.match(/^#d=([^&]*)(?:&g=(.*))?/);if(m){lk=unpack(m[1]);if(m[2])Q.rival=m[2]}if(lk&&lk.st.length&&DEV[lk.dev]){Q.gift=1;q={...lk};history.replaceState(null,'',location.pathname)}else{lk=null;try{q=q||JSON.parse(localStorage.getItem('cubic3'))}catch(e){}}
 if(q&&Array.isArray(q.st)){for(const k in S)if(q[k]!=null&&k!='st'&&k!='cols')S[k]=q[k];['got','run','runN','on2'].forEach(k=>{if(q[k]!=null)S[k]=q[k]});if(Array.isArray(q.cols)&&q.cols.length==DEV.length)S.cols=q.cols;S.dev=Math.min(S.dev|0,DEV.length-1);if(lk)S.cols[S.dev]=S.col;S.cols=S.cols.map((c,i)=>(c|0)%DEV[i].c.length);S.tab=S.tool=0;S.on=0;if(S.pal>=PAL.length||S.pal<0&&!S.got)S.pal=1;if(S.guide>=GUIDE.length)S.guide=4;S.st=q.st.filter(g=>OUT[g.h]&&g.p&&g.n).map(g=>({...g,i:uid++}))}
 hold();pp=S.dev;if(S.on2==null||lk)S.on2=S.dev;
 if(Q.gift){const o=S.st;S.st=[];o.forEach(g=>{const n=V(...g.n),p=V(...g.p),h=cast(p.clone().addScaledVector(n,3),n.clone().negate());let b=h;if(h&&V(...h.p).sub(p).length()>.35)b=null;if(!b){const e=V(...g.p).setY(0).normalize();b=cast(p.clone().addScaledVector(e,2),e.negate())}if(b)S.st.push({...g,...b})});$('gttl').textContent='친구가 꾸민 '+DEV[S.dev].n+'예요';if(Q.rival)$('gmsg').textContent=`친구는 게임에서 스톤 ${parseInt(Q.rival)||0}개를 모았어요. 더 많이 모아보세요. 19세 이상만 이용할 수 있어요.`}
 const demo=!S.st.length;if(demo){S.guide=1;S.pal=0;design({fast:1,quiet:1})}
 $('wait').remove();go('gate');fit();new ResizeObserver(fit).observe($('stage'));
 $('yes').onclick=()=>{if(demo){S.st=[];S.guide=4;S.pal=1}S.on=1;ping(4);DEV.forEach((_,i)=>setTimeout(()=>{if(!R[i])unit(i)},120+i*140));go('pick')};
 requestAnimationFrame(loop);document.fonts?.load('800 20px "Pretendard Variable"','가A').then(()=>disp()).catch(()=>{})};
Object.assign(Q,{unpack,shade,pMat,stones,hitAt,reseat,shut,GUIDE,tipAt:()=>D.tip.clone(),clear:()=>{hist=[];S.st=[];born.clear();touch()}});
}
}

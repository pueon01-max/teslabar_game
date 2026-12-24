// 직접 만나보기: 카메라(또는 사진) 위에 기기를 띄우고, 손을 찾으면 쥐어준다
{
const {$,T,S,calm,sc}=Q,PI=Math.PI;
if(T){
const cam=$('cam'),still=$('still'),occ=$('occ'),ox=occ.getContext('2d'),V=(x,y,z)=>new T.Vector3(x,y,z);
let stream=null,face='environment',mir=false,W=1,H=1,src=null,hands=null,loading=null,lastT=-1,seen=0,photoHand=null,puff=0,puffT=0,emit=0,noise=null;
// 화면 속 자세: x,y는 화면 비율, k는 1cm가 몇 px인지, r은 회전
const A={x:.5,y:.46,k:40,q:new T.Quaternion()},B={x:.5,y:.46,k:40,rz:0,ry:-.35,rx:.05};let HL=null;
const say=t=>{$('mmsg').textContent=t},led=k=>(Q.D.glow||[]).forEach(m=>m.material.color.setRGB(1+k*1.2,.65+k*1.3,.11+k*1.6));
// 카메라 화면을 3D 배경으로도 넣어서 투명한 팟에 진짜 내 방이 비치게 한다
let vt=null;const back=()=>{if(vt){vt.dispose();vt=null}if(src){if(src===cam)vt=new T.VideoTexture(cam);else{const c=document.createElement('canvas'),k=Math.min(1,1800/Math.max(src.naturalWidth,src.naturalHeight));c.width=Math.round(src.naturalWidth*k);c.height=Math.round(src.naturalHeight*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);vt=new T.CanvasTexture(c)}vt.colorSpace=T.SRGBColorSpace;vt.minFilter=T.LinearFilter;vt.generateMipmaps=false;vt.needsUpdate=true;cover0()}Q.live=vt;Q.space.on()};
const cover0=()=>{if(!vt||!src)return;const w=src.videoWidth||src.naturalWidth,h=src.videoHeight||src.naturalHeight;if(!w||!h)return;const a=w/h,A=W/H,fx=Math.min(1,A/a),fy=Math.min(1,a/A);vt.repeat.set(mir?-fx:fx,fy);vt.offset.set(mir?(1+fx)/2:(1-fx)/2,(1-fy)/2)};

// ---------- 김
const N=110,sp=[...Array(N)].map(()=>({l:0}));const nz=document.createElement('canvas');nz.width=nz.height=128;{const x=nz.getContext('2d');let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const a=r()*6.283,d=r()*30,q=10+r()*20,X=64+Math.cos(a)*d,Y=64+Math.sin(a)*d,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}}
const vg=new T.BufferGeometry(),vP=new Float32Array(N*3),vA=new Float32Array(N*3);vg.setAttribute('position',new T.BufferAttribute(vP,3));vg.setAttribute('a',new T.BufferAttribute(vA,3));
const vm=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{m:{value:new T.CanvasTexture(nz)},mx:{value:480}},vertexShader:'attribute vec3 a;varying vec3 v;uniform float mx;void main(){v=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_PointSize=min(a.x,mx);}',fragmentShader:'varying vec3 v;uniform sampler2D m;void main(){vec2 p=gl_PointCoord-.5;float c=cos(v.z),s=sin(v.z);p=mat2(c,-s,s,c)*p+.5;float t=texture2D(m,p).a;gl_FragColor=vec4(vec3(.96,.97,1.),t*v.y);}'});
const fog=new T.Points(vg,vm);fog.frustumCulled=false;fog.renderOrder=9;fog.visible=false;sc.add(fog);
const blow=dt=>{const u=unit(),o=Q.tipAt().applyMatrix4(Q.dev.matrixWorld),up=V(0,1,0).applyQuaternion(Q.dev.quaternion);let n=0;if(emit>0){emit-=dt;n=Math.max(1,Math.round(dt/14))}
 sp.forEach((p,i)=>{if(p.l<=0&&n>0){n--;p.l=1;p.d=2100+Math.random()*1900;p.x=o.x;p.y=o.y;p.z=o.z;const f=.0012+Math.random()*.0024,w=(Math.random()-.5);p.vx=up.x*f+w*.0052;p.vy=Math.abs(up.y)*f*(1-Math.abs(w)*.7)+.0004+Math.random()*.0006;p.s=.7+Math.random()*.8;p.g=5+Math.random()*5.5;p.sw=(Math.random()-.5)*.0011;p.ph=Math.random()*6;p.r=Math.random()*6.3;p.w=(Math.random()-.5)*.0012}
  if(p.l>0){p.l-=dt/p.d;const vs=Q.dev.scale.x*Math.max(1,W/15/A.k);p.x+=p.vx*dt*vs;p.y+=p.vy*dt*vs;p.vx=p.vx*.982+Math.sin(p.ph+(1-p.l)*7)*p.sw*.05;p.vy=p.vy*.982+.000012*dt;p.r+=p.w*dt;const e=1-p.l;vP.set([p.x,p.y,p.z],i*3);vA.set([(p.s+p.g*Math.sqrt(e))*Math.max(A.k,W/15)*u.dpr,Math.max(0,Math.min(1,e*9)*Math.pow(Math.max(0,p.l),1.5))*.4,p.r],i*3)}else vA[i*3+1]=0});
 vg.attributes.position.needsUpdate=vg.attributes.a.needsUpdate=true};
const unit=()=>({dpr:Q.gl.getPixelRatio()});

// ---------- 손 찾기. 모델은 이 페이지와 함께 올린 파일이라 밖으로 나가는 영상은 없다
const load=()=>loading=loading||(async()=>{let got=0;const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const n=[],rd=r.body.getReader();let k=0;for(;;){const {done,value}=await rd.read();if(done)break;n.push(value);k+=value.length;got+=value.length;if(src)say(`손 인식을 준비하고 있어요 ${Math.min(99,Math.round(got/17393137*100))}%`)}const o=new Uint8Array(k);let i=0;n.forEach(c=>{o.set(c,i);i+=c.length});return o};
 const P=Q.pack||'hand/',md=await get(P+'hand.task'),ws=await get(P+'vision.wasm');const url=URL.createObjectURL(new Blob([ws],{type:'application/wasm'}));
 const m=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs'),fs={wasmLoaderPath:'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm/vision_wasm_internal.js',wasmBinaryPath:url};
 const mk=d=>m.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:md.slice(),delegate:d},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.45,minTrackingConfidence:.45});try{HL=await mk('GPU')}catch(e){HL=await mk('CPU')}return HL})();

// 그림 좌표(0~1) -> 화면 px. object-fit: cover와 같은 계산
const map=()=>{const w=src.videoWidth||src.naturalWidth,h=src.videoHeight||src.naturalHeight,k=Math.max(W/w,H/h);return {k,w,h,x:v=>{const X=(W-w*k)/2+v*w*k;return mir?W-X:X},y:v=>(H-h*k)/2+v*h*k}};
const FING=[[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
const read=r=>{const L=r.landmarks?.[0],G=r.worldLandmarks?.[0];if(!L||!G)return null;const M=map(),p=L.map(q=>[M.x(q.x),M.y(q.y)]),sx=mir?-1:1,g=G.map(q=>V(q.x*100*sx,-q.y*100,-q.z*100)); // cm, 화면 방향
 let a=0,b=0;[[0,5],[0,17],[5,17],[0,9],[5,9],[9,13],[13,17]].forEach(([i,j])=>{a+=Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);b+=Math.hypot(g[i].x-g[j].x,g[i].y-g[j].y)});const k=a/Math.max(b,.5);
 const curl=FING.map(f=>g[f[3]].distanceTo(g[0])/g[f[1]].distanceTo(g[0])),grip=curl.filter(c=>c<1.12).length>=2;
 // 기기의 위쪽: 새끼 쪽에서 검지 쪽으로. 기기 앞면은 카메라 쪽
 const up=V(0,0,0).subVectors(g[5],g[17]).normalize(),fw=V(0,0,0).subVectors(g[9],g[0]).normalize(),n=V(0,0,0).crossVectors(up,fw).normalize();if(!grip){up.copy(fw);}
 const z=n.clone();if(z.z<0)z.negate();z.addScaledVector(up,-z.dot(up)).normalize();z.lerp(V(0,0,1).addScaledVector(up,-up.z).normalize(),.55).normalize();const x=V(0,0,0).crossVectors(up,z).normalize(),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,up,z));
 const ids=grip?[5,9,13,17,6,10,14,18,7,11]:[0,5,9,13,17,5,9,13,17],c=ids.reduce((s,i)=>[s[0]+p[i][0]/ids.length,s[1]+p[i][1]/ids.length],[0,0]),u2=[up.x,-up.y];const lift=grip?1.1:1.6;
 return {x:(c[0]+u2[0]*lift*k)/W,y:(c[1]+u2[1]*lift*k)/H,k,q,p,grip,uy:up.y}};
const EU=new T.Euler(),lc=document.createElement('canvas');lc.width=lc.height=8;const lx=lc.getContext('2d',{willReadFrequently:true});let lt=0,ex=.92,base=0,mode=0,seenAt=0;
const light=t=>{if(!src){ex=.92}else if(t-lt>400){lt=t;try{lx.drawImage(src,0,0,8,8);const d=lx.getImageData(0,0,8,8).data;let s=0;for(let i=0;i<256;i+=4)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;ex=.55+Math.min(1,s/64/150)*.42}catch(e){}}Q.gl.toneMappingExposure+=(ex-Q.gl.toneMappingExposure)*.06};
const step=t=>{if(!HL||!src)return;let r=null;if(src===cam){if(cam.readyState<2||cam.currentTime===lastT)return;lastT=cam.currentTime;try{r=HL.detectForVideo(cam,base=Math.max(base+1,t))}catch(e){return}hands=read(r)}else{if(photoHand===null){photoHand=0;let k=t;for(const c of [.45,.2,.06]){try{HL.setOptions({minHandDetectionConfidence:c,minHandPresenceConfidence:c,minTrackingConfidence:c});for(let i=0;i<3&&!photoHand;i++)photoHand=read(HL.detectForVideo(still,k+=40))||0}catch(e){}if(photoHand)break}HL.setOptions({minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.4});base=k;if(!photoHand)say('이 사진에서는 손을 못 찾았어요. 끌어서 손 위에 올려보세요')}hands=photoHand||null}
 if(hands){const st=!hands.grip?1:hands.uy<.45?2:3;if(!seen||st!=mode&&t-seenAt>900){mode=st;seenAt=t;say(['','손에 올렸어요. 살짝 쥐면 더 자연스러워요','잡았어요. 엄지를 위로 세우면 똑바로 서요','잡았어요. 손을 움직여 보세요'][st])}seen=t}else if(seen&&t-seen>1200){seen=0;say('손을 화면에 보여주면 쥐어드려요')}};
// 손가락이 기기 앞으로 오게: 쥔 손가락 끝마디와 엄지만 영상에서 다시 그린다
const sk=document.createElement('canvas'),kx=sk.getContext('2d',{willReadFrequently:true}),sm=document.createElement('canvas'),mx=sm.getContext('2d');
const cover=()=>{const d=Q.gl.getPixelRatio();if(occ.width!==Math.round(W*d)){occ.width=Math.round(W*d);occ.height=Math.round(H*d)}ox.setTransform(1,0,0,1,0,0);ox.clearRect(0,0,occ.width,occ.height);if(!hands||!hands.grip||!src)return;const p=hands.p,k=hands.k,M=map(),vw=M.w*M.k,vh=M.h*M.k,vid=(x)=>{x.save();if(mir){x.translate(W,0);x.scale(-1,1)}x.drawImage(src,(W-vw)/2,(H-vh)/2,vw,vh);x.restore()};
 // 손 둘레만 작게 떠서 손가락 색과 비슷한 곳만 남긴다. 벽이나 배경이 묻어 나오지 않게
 const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs)-k*1.4,y0=Math.min(...ys)-k*1.4,w=Math.max(...xs)-x0+k*1.4,h=Math.max(...ys)-y0+k*1.4,z=Math.min(1,220/Math.max(w,h)),sw=Math.max(2,Math.round(w*z)),sh=Math.max(2,Math.round(h*z));
 sk.width=sm.width=sw;sk.height=sm.height=sh;kx.setTransform(z,0,0,z,-x0*z,-y0*z);vid(kx);let I;try{I=kx.getImageData(0,0,sw,sh)}catch(e){return}const D=I.data,at=(a,b,t)=>{const X=Math.round((p[a][0]+(p[b][0]-p[a][0])*t-x0)*z),Y=Math.round((p[a][1]+(p[b][1]-p[a][1])*t-y0)*z),o=(Math.min(sh-1,Math.max(0,Y))*sw+Math.min(sw-1,Math.max(0,X)))*4;return [D[o],D[o+1],D[o+2]]},cc=c=>[c[0]*.3+c[1]*.59+c[2]*.11,(c[2]-c[1])*.6+(c[2]-c[0])*.2,(c[0]-c[1])*.7];
 const smp=FING.flatMap(f=>[at(f[1],f[2],.35),at(f[1],f[2],.75),at(f[2],f[3],.4)]).concat([at(2,3,.5),at(3,4,.4)]).map(cc),md=i=>smp.map(s=>s[i]).sort((a,b)=>a-b)[smp.length>>1],B0=md(1),R0=md(2);
 mx.lineCap=mx.lineJoin='round';mx.setTransform(z,0,0,z,-x0*z,-y0*z);mx.strokeStyle='#000';FING.forEach((f,i)=>{mx.lineWidth=k*[1.85,1.9,1.8,1.6][i];mx.beginPath();mx.moveTo(...p[f[1]]);mx.lineTo(...p[f[2]]);mx.lineTo(...p[f[3]]);mx.stroke()});mx.lineWidth=k*2;mx.beginPath();mx.moveTo(...p[3]);mx.lineTo(...p[4]);mx.stroke();mx.setTransform(1,0,0,1,0,0);
 const A2=mx.getImageData(0,0,sw,sh),a=A2.data;for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const q=cc([D[i],D[i+1],D[i+2]]),dd=Math.hypot(q[1]-B0,q[2]-R0),t=Math.max(0,Math.min(1,(26-dd)/12));a[i+3]*=Math.abs(R0)<5?1:t*t*(3-2*t)}mx.putImageData(A2,0,0);
 ox.setTransform(d,0,0,d,0,0);ox.imageSmoothingQuality='high';ox.filter=`blur(${Math.max(.6,k*.025)*d}px)`;ox.drawImage(sm,x0,y0,w,h);ox.filter='none';ox.globalCompositeOperation='source-in';vid(ox);ox.globalCompositeOperation='source-over'};

// ---------- 켜고 끄기
const stop=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null};
const openCam=async()=>{stop();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:face,width:{ideal:1280},height:{ideal:720}},audio:false});cam.srcObject=stream;await cam.play();mir=face=='user';cam.className=mir?'mir':'';cam.hidden=false;still.hidden=true;src=cam;lastT=-1;back();return true}catch(e){cam.hidden=true;src=still.hidden?null:still;return e.name||'Error'}};
const ready=()=>{if(!src)return;say(HL?'손을 화면에 보여주면 쥐어드려요':'손 인식을 준비하고 있어요');load().then(()=>{if(!seen&&src===cam)say('손을 화면에 보여주면 쥐어드려요')}).catch(e=>{console.error('hand',e);say('손 인식 없이 볼게요. 끌어서 옮기고 두 손가락으로 돌려보세요')})};
const enter=async()=>{document.body.classList.add('on-meet');$('meet').hidden=false;$('s-done').hidden=true;$('back').hidden=true;Q.shade.visible=Q.lamp.visible=false;fog.visible=true;occ.hidden=false;Object.assign(B,{x:.5,y:.45,rz:0,ry:-.35,rx:.05});Q.mode=M;Q.fit();B.k=Math.min(H*.6/9.9,W*.62/4.7);Object.assign(A,{x:B.x,y:B.y,k:B.k});say('카메라를 켜고 있어요');
 const r=await openCam();$('flip').hidden=r!==true;if(r===true)ready();else say(r=='NotFoundError'?'카메라를 찾지 못했어요. 손 사진을 올려도 쥐어볼 수 있어요':'여기서는 카메라를 켤 수 없어요. 손 사진을 올리거나, 휴대폰 브라우저에서 열어보세요')};
const leave=()=>{stop();puffEnd();cam.hidden=still.hidden=true;occ.hidden=true;fog.visible=false;src=null;back();hands=null;seen=0;Q.mode=null;Q.gl.toneMappingExposure=.92;Q.shade.visible=Q.lamp.visible=true;document.body.classList.remove('on-meet');$('meet').hidden=true;Q.dev.quaternion.identity();Q.eye.set=0;Q.rot.y=-.2;Q.go('done');Q.fit()};
$('go').onclick=enter;$('mback').onclick=leave;$('flip').onclick=async()=>{face=face=='user'?'environment':'user';seen=0;const r=await openCam();if(r!==true)say('다른 카메라를 찾지 못했어요')};
$('photo').onclick=()=>$('file').click();$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);still.onload=()=>{stop();cam.hidden=true;mir=false;still.hidden=false;src=still;back();photoHand=null;seen=0;$('flip').hidden=true;ready()};still.onerror=()=>say('이 사진은 열 수 없어요. JPG나 PNG로 올려주세요');still.src=u;e.target.value=''};

// ---------- 베이핑: 누르는 동안 들이마시고, 떼면 김이 나온다
const MAXP=3000,pf=$('puff');const puffStart=e=>{e.preventDefault();if(puff)return;puff=1;puffT=0;if(S.snd)try{const a=Q.actx(),b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=900;f.Q.value=.7;g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(.07,a.currentTime+.25);s.connect(f).connect(g).connect(a.destination);s.start();noise={s,f,g,a}}catch(_){ }try{navigator.vibrate&&navigator.vibrate(18)}catch(_){ }};
const puffEnd=()=>{if(!puff)return;puff=0;if(noise){const {s,g,a}=noise;g.gain.cancelScheduledValues(a.currentTime);g.gain.setTargetAtTime(0,a.currentTime,.12);s.stop(a.currentTime+.7);noise=null}emit=250+puffT*.45;pf.style.setProperty('--p','0%');Q.disp();led(0)};
pf.addEventListener('pointerdown',e=>{try{pf.setPointerCapture(e.pointerId)}catch(_){ }puffStart(e)});['pointerup','pointercancel','lostpointercapture'].forEach(n=>pf.addEventListener(n,puffEnd));pf.addEventListener('keydown',e=>{if((e.key==' '||e.key=='Enter')&&!e.repeat)puffStart(e)});pf.addEventListener('keyup',puffEnd);pf.addEventListener('contextmenu',e=>e.preventDefault());

// ---------- 매 프레임
const place=()=>{const d=Q.dev,c=Q.cam,t=Math.tan(c.fov*PI/360),z=60,per=H/2/(t*z);c.position.set(0,0,z);c.rotation.set(0,0,0);if(c.view&&c.view.enabled)c.clearViewOffset();d.scale.setScalar(A.k/per);d.position.set((A.x-.5)*W/per,(.5-A.y)*H/per,0);d.quaternion.copy(A.q);d.updateMatrixWorld()};
const q0=new T.Quaternion();let vw0=0;
const M={fit(r){W=r.width;H=r.height;Q.cam.aspect=W/H;Q.cam.fov=26;Q.cam.near=.5;Q.cam.far=400;Q.cam.clearViewOffset();Q.cam.updateProjectionMatrix();cover0();const g=Q.gl.getContext(),m=g.getParameter(g.ALIASED_POINT_SIZE_RANGE);vm.uniforms.mx.value=Math.min(m[1],700)},
 frame(t,dt){if(src&&HL)step(t);const h=hands,f=h?Math.min(1,dt/70):Math.min(1,dt/160);if(h){A.x+=(h.x-A.x)*f;A.y+=(h.y-A.y)*f;A.k+=(h.k-A.k)*f*.7;A.q.slerp(h.q,f*.8);B.x=A.x;B.y=A.y;B.k=A.k}else{A.x+=(B.x-A.x)*f;A.y+=(B.y-A.y)*f;A.k+=(B.k-A.k)*f;q0.setFromEuler(EU.set(B.rx+(calm?0:Math.sin(t*.0011)*.04),B.ry+(calm?0:Math.sin(t*.0008)*.12),B.rz,'ZXY'));A.q.slerp(q0,f)}
  if(puff){puffT=Math.min(MAXP,puffT+dt);const p=puffT/MAXP;pf.style.setProperty('--p',p*100+'%');Q.disp((puffT/1000).toFixed(1),p);led(.4+.6*Math.abs(Math.sin(t*.006)));if(noise)noise.f.frequency.value=800+p*700;if(puffT>=MAXP)puffEnd()}
  light(t);place();if(vt&&src===cam&&cam.videoWidth&&cam.videoWidth!=vw0){vw0=cam.videoWidth;cover0()}Q.D.slosh(Q.dev.rotation.y,Q.dev.rotation.x,dt);blow(dt);Q.pMat.uniforms.boost.value=.35;Q.render();cover()},
 down(e){try{Q.cv.setPointerCapture(e.pointerId)}catch(_){ }pt.set(e.pointerId,[e.clientX,e.clientY])},
 move(e){const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];if(pt.size==1){if(e.shiftKey){B.ry+=(n[0]-o[0])*.01;B.rx+=(n[1]-o[1])*.01}else{B.x+=(n[0]-o[0])/W;B.y+=(n[1]-o[1])/H}}else{const k=[...pt].find(q=>q[0]!=e.pointerId)[1],a=[o[0]-k[0],o[1]-k[1]],b=[n[0]-k[0],n[1]-k[1]];B.k=Math.max(10,Math.min(200,B.k*Math.hypot(...b)/Math.max(8,Math.hypot(...a))));B.rz-=Math.atan2(b[1],b[0])-Math.atan2(a[1],a[0]);B.ry+=(n[0]-o[0])*.004}pt.set(e.pointerId,n)},
 up(e){pt.delete(e.pointerId)}};
const pt=new Map();Q.cv.addEventListener('wheel',e=>{if(Q.mode===M){e.preventDefault();if(e.shiftKey)B.ry+=e.deltaY*.004;else B.k=Math.max(10,Math.min(200,B.k*Math.exp(-e.deltaY*.0012)))}},{passive:false});

// 사진에는 김을 넣지 않는다
const snapshot=()=>{const d=Q.gl.getPixelRatio(),c=document.createElement('canvas');c.width=Math.round(W*d);c.height=Math.round(H*d);const x=c.getContext('2d');x.scale(d,d);fog.visible=false;Q.render();x.drawImage(Q.cv,0,0,W,H);fog.visible=true;cover();x.drawImage(occ,0,0,W,H);x.font='600 16px "Pretendard Variable",Pretendard,sans-serif';x.fillStyle='#fff';x.shadowColor='#0009';x.shadowBlur=6;x.fillText('@teslacigskr.official',18,34);return c};
$('shot').onclick=()=>{if(Q.dl)Q.dl($('shot'),snapshot(),'my-tesla-in-hand.png');else say('여기서는 저장할 수 없어요. 화면을 캡처해 주세요')};
Object.assign(Q,{M:{A,B,get hands(){return hands},get HL(){return HL},snapshot,enter,leave,load,setSrc(i){src=i}}});
window.claude?.hot?.snapshot?.(()=>({...S}));
const boot=d=>Q.start(d);window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
}

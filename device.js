// 기기: 실제 제품 사진을 기준으로 만든 3D. 투명한 부분은 속까지 차례로 그린 뒤 겉을 유리로 덮는다
{
const {T,V,MARK,phys,slab,loft,outline,canvasTex}=Q,PI=Math.PI;
if(T){
const C=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k),mul=(a,k)=>new T.Color(a).multiplyScalar(k),hex=c=>'#'+new T.Color(c).getHexString();

// ---------- 재질
// 몸체: 위아래 그라데이션과 팟이 들어가는 U자 홈을 셰이더에서 처리한다
const HOLE='float hq(vec3 p,vec4 h){vec2 q=vec2(abs(p.z)-h.x,h.y-p.y)+h.z;return length(max(q,0.))+min(max(q.x,q.y),0.)-h.z;}';
const body=(o,cut,grad,clipX)=>{const m=phys(o);m.onBeforeCompile=s=>{s.uniforms.uCut={value:cut||new T.Vector4(-9,99,.1,0)};s.uniforms.gA={value:new T.Color(grad?grad[0]:'#fff')};s.uniforms.gB={value:new T.Color(grad?grad[1]:'#fff')};s.uniforms.cx={value:clipX?clipX[0]:-99};s.uniforms.cs={value:clipX?clipX[1]:1};
 s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
 s.fragmentShader='varying vec3 vL;uniform vec4 uCut;uniform vec3 gA,gB;uniform float cx,cs;'+HOLE+'\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(hq(vL,uCut)<0.||(vL.x-cx)*cs<0.)discard;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(gB,gA,smoothstep(-2.3,2.1,vL.y));')};m.customProgramCacheKey=()=>'body';return m};
// 겉 유리: 뒤에 그려진 것을 굴절시켜 보여준다
const glasses=new Set();let full=1;
const mode=m=>{if(full){m.transmission=1;m.transparent=false;m.opacity=1;m.color.set('#fff')}else{m.transmission=0;m.transparent=true;m.opacity=m.userData.o;m.color.set(m.userData.c)}m.needsUpdate=true};
const glass=(col,o={})=>{const m=phys({transmission:1,ior:o.ior||1.46,thickness:o.th??.5,roughness:o.r??.025,attenuationColor:new T.Color(col),attenuationDistance:o.ad||9,envMapIntensity:o.e||.8,specularIntensity:o.s??.8,side:o.side||T.FrontSide});m.userData={o:o.o??.4,c:o.c||col};glasses.add(m);mode(m);return m};
Q.glass=v=>{if(full==v)return;full=v;glasses.forEach(mode)};
// 속 색유리: 뒤에 있는 것에 색을 곱한다. 비스듬히 볼수록 빛이 지나는 길이가 길어 진해진다. lv: 액상 높이
const TV='varying vec3 vN,vV,vP;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
const tint=(col,k,o={})=>new T.ShaderMaterial({blending:T.MultiplyBlending,depthWrite:false,side:o.side||T.DoubleSide,toneMapped:false,uniforms:{c:{value:new T.Color(col)},k:{value:k},lv:{value:o.lv||new T.Vector3(0,99,0)}},vertexShader:TV,
 fragmentShader:'varying vec3 vN,vV,vP;uniform vec3 c,lv;uniform float k;void main(){if(vP.y>lv.y+vP.x*lv.x+vP.z*lv.z)discard;float d=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(pow(max(c,vec3(.002)),vec3(k/max(d,.22))),1.);}'});
// 물방울, 속 벽의 빛 테두리
const rim=(col,k,o={})=>new T.ShaderMaterial({blending:T.AdditiveBlending,depthWrite:false,transparent:!!o.late,side:o.side||T.FrontSide,toneMapped:false,uniforms:{c:{value:new T.Color(col)},k:{value:k},p:{value:o.p||3}},vertexShader:'varying vec3 vN,vV;void main(){\n#ifdef USE_INSTANCING\nmat4 I=instanceMatrix;\n#else\nmat4 I=mat4(1.);\n#endif\nvec4 m=modelViewMatrix*I*vec4(position,1.);vN=normalize(normalMatrix*mat3(I)*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec3 vN,vV;uniform vec3 c;uniform float k,p;void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-abs(dot(n,v)),p),h=pow(max(dot(n,normalize(vec3(-.5,.75,.6))),0.),40.);gl_FragColor=vec4(c*k*(f+h*1.6),1.);}'});
const flat=(t,o={})=>new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,...o});

// ---------- 인쇄: 로고와 글자
const pT=new Path2D(MARK.T[0]),pW=new Path2D(MARK.W[0]);
const inkT=(x,cx,cy,w,col)=>{const k=w/200;x.save();x.translate(cx-w/2,cy-MARK.T[2]*k/2);x.scale(k,k);x.fillStyle=col;x.fill(pT,'evenodd');x.restore()};
const inkW=(x,cx,cy,w,col,R=1)=>{const k=w/1000;x.save();x.translate(cx-w/2,cy-32.5*k);x.scale(k,k);x.fillStyle=col;x.fill(pW,'evenodd');if(R){x.strokeStyle=col;x.lineWidth=6;x.beginPath();x.arc(1034,2,21,0,7);x.stroke();x.font='700 30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('R',1034,4)}x.restore()};
const arcDots=(x,cx,cy,w,col,n=25)=>{x.fillStyle=col;for(let i=0;i<n;i++){const t=i/(n-1)*2-1,X=cx+t*w/2,Y=cy-(t*t)*w*.155,s=w*.0195*(1.25-Math.abs(t)*.85);x.beginPath();x.moveTo(X,Y-s*1.25);x.lineTo(X+s*.8,Y);x.lineTo(X,Y+s*1.25);x.lineTo(X-s*.8,Y);x.fill()}};
const decal=(par,w,h,px,draw,pos,ry=0,o={})=>{const t=canvasTex(Math.round(w*px),Math.round(h*px));t.x.scale(px,px);draw(t.x);const m=new T.Mesh(new T.PlaneGeometry(w,h),flat(t.t,o));m.position.set(...pos);m.rotation.y=ry;m.renderOrder=3;par.add(m);return m};

// ---------- 화면: 제품 UI 그대로. 숫자는 스톤 수나 흡입 시간
const SEG=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
const drawScreen=(x,ui,xp,txt,f)=>{const W=640,H=426;x.clearRect(0,0,W,H);const [o,g]=ui,ab=o,arc=xp?g:'#3fe0cc';inkW(x,W/2,64,236,'#fff',0);
 const seg=(a,on)=>{x.strokeStyle=on?'#fff':'#ffffff12';x.lineWidth=17;x.lineCap='butt';x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(a[2],a[3]);x.stroke()},w=66,h=138,gap=30,ds=[...txt].filter(c=>c!='.'),dot=txt.indexOf('.')>0,TW=ds.length*w+(ds.length-1)*gap;let X=W/2-TW/2,Y=112;
 ds.forEach((c,i)=>{const s=SEG[+c],m=Y+h/2,p=[[X+11,Y,X+w-11,Y],[X,Y+10,X,m-10],[X+w,Y+10,X+w,m-10],[X+11,m,X+w-11,m],[X,m+10,X,Y+h-10],[X+w,m+10,X+w,Y+h-10],[X+11,Y+h,X+w-11,Y+h]];[0,1].forEach(k=>p.forEach((q,j)=>{if((s[j]=='1')==!!k)seg(q,!!k)}));X+=w+gap;if(dot&&i==0){x.fillStyle='#fff';x.beginPath();x.arc(X-gap/2,Y+h+4,9,0,7);x.fill()}});
 const R=W/2+TW/2+24;x.fillStyle='#fff';x.font='800 50px "Pretendard Variable",Pretendard,sans-serif';x.textAlign='left';x.textBaseline='alphabetic';x.fillText('S',R,Y+36);x.font='800 40px "Pretendard Variable",Pretendard,sans-serif';x.fillText('%',R,Y+h+8);
 x.strokeStyle=arc;x.lineWidth=11;x.lineCap='butt';const L=W/2-TW/2-44;x.fillStyle=arc;[0,1].forEach(i=>{const a=L-4+i*15,b=Y+66+i*20;x.beginPath();x.moveTo(a+16,b-14);x.lineTo(a-11,b+13);x.lineTo(a-3,b+13);x.lineTo(a-10,b+26);x.lineTo(a+17,b-1);x.lineTo(a+9,b-1);x.fill()});
 for(let i=0;i<33;i++){const t=i/32*2-1,on=(i+.5)/33<=f,s=8.4*(1.25-Math.abs(t)*.85);x.fillStyle=on?arc:'#ffffff2c';const a=W/2+t*232,b=312-t*t*64;x.beginPath();x.moveTo(a,b-s*1.5);x.lineTo(a+s*.72,b);x.lineTo(a,b+s*1.5);x.lineTo(a-s*.72,b);x.fill()}
 [['A',112],['B',W-112]].forEach(([c,a])=>{x.fillStyle=ab;x.textAlign='center';x.font='800 46px "Pretendard Variable",Pretendard,sans-serif';x.fillText(c,a,356);x.strokeStyle=ab;x.lineWidth=4.5;[366,374,382].forEach(y=>{x.beginPath();x.moveTo(a-20,y);x.lineTo(a+20,y);x.stroke()});x.fillRect(a-10,363,20,22)});
 const pill=(a,b,t,col,l,r)=>{x.fillStyle=col;x.beginPath();x.moveTo(a+(l?9:14),346);x.lineTo(b+(r?-9:0),346);r?x.quadraticCurveTo(b,346,b,361):0;x.lineTo(r?b:b-10,r?361:380);r&&x.quadraticCurveTo(b,380,b-12,380);x.lineTo(a+(l?12:0),380);l?x.quadraticCurveTo(a,380,a,364):0;l?x.quadraticCurveTo(a,346,a+12,346):x.lineTo(a+10,346);x.fill();x.fillStyle='#0b0b0d';x.font='800 24px "Pretendard Variable",Pretendard,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,(a+b)/2,364)};
 pill(156,246,'MAX',xp?g:o,1,0);pill(250,384,'NORMAL',xp?g:g=='#e9e9ec'?o:g,0,0);pill(388,480,'ECO',xp?g:g=='#e9e9ec'?o:g,0,1)};

// ---------- 투명 입구: 겉은 넓고 속은 깔때기처럼 좁아진다
const mouth=(par,col,x,y,k,o={})=>{const {bw=1.76,bd=1.34,tw=1.66,td=1.02,h=1.52,frost=0}=o,add=(g,m,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,0);q.renderOrder=z;par.add(q);return q},dk=mul(col,.32);
 const outer=o.prof||[[bw,bd,.42,-.12],[bw,bd,.42,.02],[bw-.06,bd-.06,.42,.12],[tw-.02,td+.16,.4,h*.5],[tw,td,.36,h-.1],[tw-.05,td-.05,.34,h-.03],[tw-.16,td-.16,.3,h]];
 if(o.solid)return add(loft(outer),o.solid);
 add(loft(outer),tint(o.edge||C(col,'#ffffff',k),o.edge?.42:1),1);
 // 속 깔때기와 가운데 관
 add(loft([[.5,.42,.2,.02],[.62,.44,.2,h*.3],[1.12,.6,.28,h*.86],[1.3,.68,.32,h-.02]]),tint(C(col,'#ffffff',Math.min(.92,k+.32)),.8),2);add(loft([[.5,.42,.2,.02],[.62,.44,.2,h*.3],[1.12,.6,.28,h*.86],[1.3,.68,.32,h-.02]]),rim(o.lite||'#ffffff',.3,{p:2.2,side:T.DoubleSide}),2);
 const c=new T.Mesh(loft([[1.5,1.06,.4,-.1],[1.42,.98,.38,.05],[.66,.5,.22,.2]]),phys({color:dk,roughness:.3,clearcoat:.6}));c.position.set(x,y,0);c.renderOrder=1;par.add(c);
 [-1,1].forEach(s=>{const w=new T.Mesh(slab(.05,h*.92,td*.8,.02,.015),rim(o.lite||'#ffffff',.22,{p:1.5}));w.position.set(x+s*.42,y+h*.5,0);w.rotation.z=-s*.3;w.renderOrder=2;par.add(w)});
 const g=add(loft(outer),glass(hex(C(col,'#ffffff',k*.8)),{th:.34,r:frost?.32:.02,ad:o.ad||7,e:o.e||.75,o:.42}));g.renderOrder=5;return g};

const BW=4.7,BH=8.15,BD=2.5,BR=.72,BB=.66;
// ---------- 박스형 팟 (X-POD, 더화이트, XP-18000). 팟 가운데가 원점
const PW=4.3,PH=4.77,PD=1.94;
const boxPod=(k,c)=>{const g=new T.Group(),mk=(ge,m,x=0,y=0,z=0,ro=0)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);o.renderOrder=ro;g.add(o);return o},top=PH/2;const kind=c.pod,black=kind=='black',clear=kind=='clear',smoke=kind=='smoke',col=clear?'#e9ebf0':smoke?'#3d3e42':black?'#1d1d20':kind;
 const shell=slab(PW,PH,PD,[.62,.62,.2,.2],.2),clips=[],lv=new T.Vector3(0,1.05,0);g.userData.lv=lv;
 clips.push([slab(BW-.05,1.6,1.72,[.7,.7,.14,.14],.1),0,top-.8]);[-1,1].forEach(s=>{for(let i=0;i<4;i++)clips.push([slab(.12,.13,1.62,.055,.05),s*2.34,top-.7-i*.2])});
 if(black){const m=phys({color:'#1c1c1f',roughness:.42,clearcoat:.35,clearcoatRoughness:.3});mk(shell,m);clips.forEach(([a,x,y])=>mk(a,m,x,y));decal(g,3,3.6,150,x=>{inkT(x,1.5,.95,1.05,'#6b6b70');inkW(x,1.46,1.85,1.9,'#5b5b60');arcDots(x,1.5,3.3,2.5,'#55555b')},[0,.35,PD/2+.004]);mk(slab(PW+.02,.1,PD+.02,.05,.04),phys({color:'#8d8e94',metalness:1,roughness:.3}),0,-top+.18);
  mouth(g,c.tip,0,top,.18,{frost:1,ad:3.2});return g}
 // 뒤쪽 벽 → 속 부품 → 액상 → 앞 유리 순서로 쌓는다
 mk(shell,tint(C(col,'#ffffff',clear?.55:.3),clear?.8:.9,{side:T.BackSide}),0,0,0,1);mk(shell,rim('#ffffff',clear?.3:.22,{side:T.BackSide,p:2.4}),0,0,0,1);
 const frost=(t,r=.36)=>phys({color:t,roughness:r,clearcoat:.4,clearcoatRoughness:.3,envMapIntensity:.95}),grey=clear?'#a4a6ab':smoke?'#4a4b4f':hex(C(col,'#5a5a60',.45)),dark=clear?'#34353a':smoke?'#1c1c1f':hex(mul(C(col,'#202024',.45),.55));
 mk(slab(1.56,2.78,1.12,.3,.26),frost(grey),0,top-1.42,-.05,1);mk(slab(.62,2.5,.2,.1,.08),frost(clear?'#d9dade':grey,.2),0,top-1.42,.46,1);
 // 실리콘 두 줄
 const red=phys({color:clear||smoke?'#ea2e38':hex(C('#ea3a20',col,.25)),roughness:.42,emissive:'#8a0a10',emissiveIntensity:.35});[-.35,-.52].forEach(y=>mk(slab(PW-.1,.12,PD-.1,.06,.05),red,0,y,0,1));mk(slab(.5,.34,.7,.12,.1),red,-1.84,.42,0,1);
 // 코일 자리: 금속 통 두 개와 어두운 받침, 가로 홈
 [-1.12,1.12].forEach(s=>{const o=mk(new T.CylinderGeometry(.4,.4,.7,28),phys({color:clear?'#c3c5ca':'#77787d',metalness:.85,roughness:.28}),s,-.95,0,1);o.renderOrder=1});mk(slab(1.3,.72,1.3,.12,.1),frost(grey),0,-.95,0,1);
 mk(slab(PW-.14,1.02,PD-.14,.12,.1),frost(dark,.3),0,-top+.62,0,1);for(let i=0;i<3;i++)mk(slab(PW-.1,.035,PD-.1,.015,.012),frost(clear?'#0f0f11':'#000'),0,-1.42-i*.11,0,1);
 mk(slab(PW-.02,.14,PD-.02,.06,.05),phys({color:'#141416',roughness:.35}),0,-top+.07,0,1);
 const liq=slab(PW-.16,PH-2.2,PD-.16,[.5,.5,.08,.08],.08);if(!smoke){const l=mk(liq,tint(clear?'#ffe9b4':hex(C(col,'#ffffff',.15)),clear?.36:.6,{lv}),0,top-1.13,0,2);l.userData.liq=1;
  const s=mk(new T.PlaneGeometry(PW-.24,PD-.24),new T.MeshBasicMaterial({color:'#ffffff',transparent:false,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}),0,0,0,2);s.material.color.set(clear?'#4a4230':hex(mul(col,.35)));s.rotation.x=-PI/2;g.userData.top=s;g.userData.liqY=top-1.13}
 bubbles(g,16,[-1.9,1.9],[-.1,1.5],.62,3);
 // 앞 유리와 걸쇠
 const gm=glass(clear?'#eef0f4':smoke?'#6a6b70':col,{th:.42,ad:clear?14:smoke?2.2:3.4,r:.03,o:clear?.3:.5});mk(shell,gm,0,0,0,5);const cm=glass(clear?'#b9bbc2':smoke?'#4c4d52':col,{th:.3,ad:clear?2.4:1.4,r:.12,o:.6});clips.forEach(([a,x,y])=>mk(a,cm,x,y,0,4));
 const ink=clear?'#4a4b50':smoke?'#8b8c92':'#ffffff';decal(g,3.4,4.4,150,x=>{inkT(x,1.7,1.02,1.02,ink);inkW(x,1.64,1.86,1.85,ink);arcDots(x,1.7,4.02,2.75,clear?'#0c0c0e':smoke?'#9a9ba0':'#ffffff',25)},[0,.1,PD/2+.006],0,{opacity:.88}).renderOrder=7;
 mouth(g,clear?'#eceef2':smoke?'#4a4b50':col,0,top,clear?.7:.12,{ad:clear?16:smoke?1.8:3,edge:clear?'#b4b8c0':0,e:clear?1:.75});return g};
const bubbles=(g,n,X,Y,Z,seed)=>{const r=Q.seedR(seed+3),m=new T.InstancedMesh(new T.SphereGeometry(1,12,8),rim('#ffffff',.9,{p:2}),n),o=new T.Object3D();for(let i=0;i<n;i++){const s=.025+r()*r()*.075;o.position.set(X[0]+r()*(X[1]-X[0]),Y[0]+r()*(Y[1]-Y[0]),(r()*2-1)*Z);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.renderOrder=3;m.frustumCulled=false;g.add(m);return m};

// ---------- 박스형 몸체
const cut=new T.Vector4(.93,BH/2-1.46,.36,0),SC=-BH/2+.5+1.23;
const box=(k,c)=>{const g=new T.Group(),solid=[],block=[],mk=(ge,m,x=0,y=0,z=0,par=g)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);par.add(o);return o};const white=c.a=='#f1f1f3',base=c.b?'#ffffff':c.a,soft={roughness:white?.4:.5,clearcoat:white?.35:.22,clearcoatRoughness:.42,envMapIntensity:white?.92:1.14};
 const m=body({color:base,...soft},cut,c.b&&[c.a,c.b]);solid.push(mk(slab(BW,BH,BD,BR,BB),m));
 mk(slab(BW-.2,BH-.2,BD-.2,BR-.08,BB-.08),body({color:hex(mul(c.a,.22)),roughness:.7,side:T.BackSide},cut));
 // 홈 테두리: 둥글게 말린 가장자리
 {const zc=cut.x,yc=cut.y,r=cut.z,ins=z=>{const e=Math.abs(z)-(BD/2-BB);return e<=0?0:BB-Math.sqrt(BB*BB-e*e)},P=[],I=ins(zc)+.015,side=(s,a,b,n)=>{for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;let z,y;if(t<1){const q=t*PI/2;z=zc-r+r*Math.cos(q);y=yc+r-r*Math.sin(q)}else if(t<2){z=(zc-r)*(1-2*(t-1));y=yc}else{const q=(t-2)*PI/2;z=-(zc-r)-r*Math.sin(q);y=yc+r-r*Math.cos(q)}P.push(V(s*(BW/2-ins(z)-.015),y,z))}},topp=(s,z)=>{for(let i=0;i<=8;i++){const q=i/8*PI/2;P.push(V(s*(BW/2-BR+(BR-I)*Math.cos(q)),BH/2-BR+(BR-I)*Math.sin(q),z))}};
  side(1,0,3,26);topp(1,-zc);{const n=P.length;topp(-1,-zc);const a=P.splice(n).reverse();P.push(...a)}side(-1,3,0,26);topp(-1,zc);{const n=P.length;topp(1,zc);const a=P.splice(n).reverse();P.push(...a)}
  mk(new T.TubeGeometry(new T.CatmullRomCurve3(P,true,'catmullrom',.2),320,.05,8,true),body({color:base,...soft},null,c.b&&[c.a,c.b]))}
 // 화면
 const sg=slab(3.7,2.46,.16,.52,.06);block.push(mk(sg,phys({color:'#060607',roughness:.07,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.34}),0,SC,BD/2-.015));mk(slab(3.78,2.54,.1,.55,.045),phys({color:hex(mul(c.b||c.a,.6)),roughness:.5}),0,SC,BD/2-.035);
 const scr=canvasTex(640,426);const sm=mk(new T.PlaneGeometry(3.6,3.6*426/640),flat(scr.t,{blending:T.AdditiveBlending}),0,SC-.01,BD/2+.068);sm.renderOrder=3;
 // 옆면: 버튼과 충전 구멍
 const lx=-BW/2,rec=mk(slab(1.06,1.5,.06,.2,.025),phys({color:hex(mul(c.b||c.a,.62)),roughness:.6}),lx-.004,-1.45,.05);rec.rotation.y=PI/2;const bt=mk(slab(.76,.62,.18,.14,.07),phys({color:c.xpb||k.xp?'#e02a30':hex(mul(c.a,white?.9:.74)),roughness:.42,clearcoat:.5}),lx-.06,-1.1,.05);bt.rotation.y=PI/2;const us=mk(slab(.84,.3,.08,.14,.03),phys({color:'#0a0a0b',roughness:.4}),lx-.02,-1.78,.05);us.rotation.y=PI/2;const pcb=mk(slab(.6,.09,.03,.03,.01),new T.MeshStandardMaterial({color:'#1f9a3a',emissive:'#0d5a1c',roughness:.5}),lx-.064,-1.78,.05);pcb.rotation.y=PI/2;block.push(bt,us);
 // 바닥 공기 조절
 const ar=mk(slab(1.3,.56,.06,.27,.025),phys({color:hex(mul(c.b||c.a,.55)),roughness:.6}),0,-BH/2-.002);ar.rotation.x=PI/2;const kn=mk(slab(.62,.34,.12,.16,.05),phys({color:'#1b1b1e',roughness:.35,clearcoat:.6}),.14,-BH/2-.03);kn.rotation.x=PI/2;
 // 인쇄
 const F=BD/2+.004,tone=white?c.mark:hex(mul(c.a,new T.Color(c.a).getHSL({}).l<.3?1.9:.86));
 if(k.xp)decal(g,4.1,4.9,150,x=>{x.fillStyle=c.d;for(let j=0;j<21;j++)for(let i=0;i<(j%2?9:10);i++){const X=.2+(j%2?.205:0)+i*.41,Y=.2+j*.207,r=Math.hypot((X-2.05)/2.15,(Y-1.95)/2.35),s=.03+.105*Math.max(0,1-r*1.02);if(Y>4.4)continue;x.beginPath();x.moveTo(X,Y-s);x.lineTo(X+s,Y);x.lineTo(X,Y+s);x.lineTo(X-s,Y);x.fill()}
   const halo=(f,w)=>{x.save();x.lineJoin='round';f();x.restore()};x.save();const kk=1.6/200;x.translate(2.05-.8,.62);x.scale(kk,kk);x.lineJoin='round';x.strokeStyle=c.d;x.lineWidth=24;x.stroke(pT);x.fillStyle='#fff';x.fill(pT,'evenodd');x.restore();x.save();const kw=2.62/1000;x.translate(2.05-1.31,2.36);x.scale(kw,kw);x.lineJoin='round';x.strokeStyle=c.d;x.lineWidth=46;x.stroke(pW);x.fillStyle='#fff';x.fill(pW,'evenodd');x.restore()},[0,BH/2-2.62,F],0,{opacity:.96});
 else decal(g,3.2,.5,220,x=>inkW(x,1.55,.26,2.62,tone),[.04,BH/2-2.28,F]);
 const bk=white?'#c9c9ce':hex(mul(c.b?C(c.a,c.b,.3):c.a,new T.Color(c.a).getHSL({}).l<.3?2.1:.84));decal(g,3.4,6.6,120,x=>{inkT(x,1.7,.95,1.15,bk);inkW(x,1.64,2.0,2.1,bk);x.fillStyle=bk;for(let j=-11;j<=11;j++)for(let i=-11;i<=11;i++){const d=Math.abs(i)+Math.abs(j);if(d>11)continue;const s=.052*(1-d/14);x.fillRect(1.7+i*.105-s/2,3.7+j*.105-s/2,s,s)}x.font='600 .26px "Pretendard Variable",Pretendard,sans-serif';x.textAlign='center';x.fillText(k.xp?'XP-18000':k.n=='X-POD'?'X POD':'THE WHITE',1.7,5.6)},[0,.35,-F],PI);
 const pod=boxPod(k,c);const home=BH/2-PH/2+.015;pod.position.y=home;g.add(pod);
 return {g,solid,block,pod,home,lift:V(0,1,0),out:4.25,scr,screen:(t,f)=>{drawScreen(scr.x,k.ui,k.xp,t,f);scr.t.needsUpdate=true},hole:p=>{const a=Math.abs(p.z)-cut.x+cut.z,b=cut.y-p.y+cut.z;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-cut.z<.09},zone:{x:1.93,t:3.72,b:SC+1.23+.2,cx:0,scr:[3.7,2.46,SC],z:BD/2},tip:V(0,BH/2+1.5,0),glow:[]}};

// ---------- 네오핏: 투명 팟(넓은 쪽)과 배터리(좁은 쪽). 비율은 정면 사진에서 쟀다
const NH=8.4,ND=2.6,SX=.395,PX=-1.115;
const neo=(k,c)=>{const g=new T.Group(),solid=[],block=[],pod=new T.Group(),mk=(ge,m,x=0,y=0,z=0,par=g,ro=0)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);o.renderOrder=ro;par.add(o);return o};
 const soft={color:c.a,roughness:.46,clearcoat:.3,clearcoatRoughness:.4,envMapIntensity:1.14},off=1.1; // off: 몸체를 이음매 안쪽까지 늘린 뒤 잘라낸다
 solid.push(mk(slab(2.23+.8,NH,ND,.7,.52),body(soft,null,null,[SX-off,1]),off));
 const face=(w,h,r,m,x,ry,par,ro)=>{const s=new T.Shape(),o=outline(w,h,r,10);o.forEach(([a,b,x,y,R],i)=>s[i?'lineTo':'moveTo'](a+x*R,b+y*R));const q=mk(new T.ShapeGeometry(s),m,x,0,0,par,ro);q.rotation.y=ry;return q};
 face(ND,NH,.52,phys({color:hex(mul(c.a,.8)),roughness:.55,side:T.DoubleSide}),SX+.004,-PI/2);
 // 옆 화면: 검은 유리에 버튼, 노란 빛 두 줄
 const st=mk(slab(1.06,7.3,.26,.5,.1),phys({color:'#08080a',roughness:.09,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.6}),2.56,.08,.02);st.rotation.y=PI/2;block.push(st);const L=(w,h,y,col)=>{const q=mk(slab(w,h,.04,Math.min(w,h)/2-.004,.012),new T.MeshBasicMaterial({color:col,toneMapped:false}),2.688,y,.02);q.rotation.y=PI/2;return q};
 const pw=mk(new T.CylinderGeometry(.36,.38,.12,40),phys({color:c.pod,roughness:.28,clearcoat:1,emissive:c.pod,emissiveIntensity:.3}),2.71,3.1,.02);pw.rotation.z=-PI/2;block.push(pw);const glow=[L(.085,1.75,1.55,'#ffd35c'),L(.085,1.75,-.75,'#ffd35c')];
 const scr=canvasTex(150,1050),sp=mk(new T.PlaneGeometry(1,7),flat(scr.t,{blending:T.AdditiveBlending}),2.692,.08,.02);sp.rotation.y=PI/2;sp.renderOrder=3;
 const screen=(t,f)=>{const x=scr.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,150,1050);x.textAlign='center';x.textBaseline='middle';const F='"Pretendard Variable",Pretendard,sans-serif';x.save();x.translate(75,480);x.fillStyle='#fff';x.font='700 27px '+F;x.fillText('neofit',0,0);x.restore();x.fillStyle='#52e06a';x.font='800 24px '+F;x.fillText('ECO',75,822);x.fillStyle='#ff4a50';x.fillText('BOOST',75,856);x.strokeStyle='#ffffff30';x.lineWidth=9;x.beginPath();x.arc(75,945,42,0,7);x.stroke();x.strokeStyle='#ffd35c';x.beginPath();x.arc(75,945,42,-PI/2,-PI/2+PI*2*Math.max(.02,f));x.stroke();x.fillStyle='#ffd35c';x.font='800 30px '+F;x.fillText(t,75,948);scr.t.needsUpdate=true};
 const us=mk(slab(1,.34,.08,.16,.03),phys({color:'#0a0a0b',roughness:.4}),1.6,-NH/2,0);us.rotation.x=PI/2;
 {const q=decal(g,1.1,1.1,200,x=>{x.translate(.55,.55);x.rotate(PI/2);inkT(x,0,0,1.02,hex(mul(c.a,.74)))},[1.46,0,ND/2+.004]);const b=decal(g,1.1,1.1,200,x=>{x.translate(.55,.55);x.rotate(-PI/2);inkT(x,0,0,1.02,hex(mul(c.a,.74)))},[1.46,0,-ND/2-.004],PI)}
 // 투명 팟
 const D=ND-.08,W=3.02,col=c.pod,lite=hex(C(col,'#ffffff',.3)),deep=hex(mul(col,.16)),P=(ge,m,x=0,y=0,z=0,ro=1)=>mk(ge,m,x,y,z,pod,ro),sh=slab(W+.8,NH-.02,D,.6,.5),so=.4;
 const clipB=(m)=>{m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');s.fragmentShader='varying vec3 vL;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vL.x>'+(W/2-so-.012).toFixed(3)+')discard;')};m.customProgramCacheKey=()=>'pod';return m};
 const clipT=m=>{m.fragmentShader=m.fragmentShader.replace('void main(){','void main(){if(vP.x>'+(W/2-so).toFixed(3)+')discard;');return m};
 P(sh,clipT(tint(hex(C(col,'#ffffff',.2)),.8,{side:T.BackSide})),so,0,0,1);
 // 뒤쪽에 세로로 난 결: 빛이 지나는 곳은 밝고 벽은 어둡다
 {const t=canvasTex(256,8),x=t.x,r=Q.seedR(21);x.fillStyle='#fff';x.fillRect(0,0,256,8);[[8,6],[22,3],[52,10],[70,3],[96,4],[158,4],[182,3],[200,12],[226,4],[244,6]].forEach(([a,w])=>{const q=x.createLinearGradient(a,0,a+w,0),d='rgba(40,40,46,'+(.35+r()*.4)+')';q.addColorStop(0,'#fff0');q.addColorStop(.5,d);q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(a-2,0,w+4,8)});
  const m=new T.MeshBasicMaterial({map:t.t,blending:T.MultiplyBlending,depthWrite:false,toneMapped:false});P(new T.PlaneGeometry(2.72,5.35),m,0,1.02,-.86,1);P(new T.PlaneGeometry(2.72,5.35),m,.04,1.02,.72,3)}
 const metal=(q,r=.3)=>phys({color:q,roughness:r,metalness:.15,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:1.3});
 P(slab(1.02,5.5,.92,.4,.36),metal(hex(C(col,'#ffffff',.2)),.22),.13,1.05,-.05,1);P(slab(.5,5.4,.16,.14,.06),metal(hex(C(col,'#ffffff',.42)),.16),.13,1.02,.44,1);
 [-1.02,.98].forEach(x=>P(slab(.06,5.2,1.7,.02,.02),rim(lite,.55,{p:1.4}),x,1.1,0,2));
 P(slab(1.95,.5,1.66,.24,.2),tint(hex(C(col,'#ffffff',.55)),.55),.13,3.62,0,2);
 // 아래쪽 어두운 코일부와 가로 홈
 P(slab(2.74,2.42,D-.34,.4,.3),phys({color:deep,roughness:.32,clearcoat:.7,emissive:col,emissiveIntensity:.05}),0,-2.86,0,1);[-1.5,-1.62,-1.74,-3.2,-3.32].forEach(y=>{const q=P(slab(2.84,D-.22,.05,.46,.02),phys({color:hex(mul(col,.42)),roughness:.25,clearcoat:1}),0,y,0,1);q.rotation.x=PI/2});
 bubbles(pod,34,[-1.25,1.2],[-1.3,3.5],1.02,7);
 const gm=clipB(glass(hex(C(col,'#ffffff',.045)),{th:.5,ad:.5,r:.02,e:.8,ior:1.5,o:.62,c:col,s:.42}));const shellM=P(sh,gm,so,0,0,5);
 // 배터리와 붙는 면: 자석 막대, 방열 홈, 단자
 face(D,NH-.02,.5,glass(hex(C(col,'#ffffff',.05)),{th:.3,ad:.5,r:.05,o:.55}),W/2-.01,PI/2,pod,5);const seam=[],S2=(w,h,d,y,m)=>{const q=P(slab(w,h,d,Math.min(.14,h/2-.004),.03),m,W/2,y,0,6);q.rotation.y=PI/2;q.visible=false;seam.push(q)};const wm=phys({color:'#f6f6f8',roughness:.25,metalness:.3});S2(1.5,.26,.06,3.55,wm);S2(1.5,.26,.06,-3.75,wm);S2(1.7,.5,.1,-1.95,phys({color:'#121214',roughness:.4}));
 decal(pod,.62,5.3,200,x=>{x.translate(.31,2.62);x.rotate(PI/2);inkW(x,-.08,0,4.72,'#efe2ea')},[.1,.12,D/2+.008],0,{opacity:.82}).renderOrder=7;
 mouth(pod,hex(C(col,'#ffffff',.04)),.13,NH/2-.02,.16,{h:1.54,ad:.4,e:.95,lite,prof:[[1.7,1.44,.45,-.12],[1.68,1.42,.45,.1],[1.63,1.34,.45,.7],[1.54,1.18,.44,1.18],[1.4,1.02,.42,1.44],[1.24,.86,.36,1.54]]});
 pod.position.x=PX;g.add(pod);
 // 스톤 붙이기는 팟 겉면에도 된다
 const hit=new T.Mesh(slab(W,NH-.02,D,[.02,.6,.6,.02],.02),new T.MeshBasicMaterial({visible:false}));{const o=new T.Mesh(sh,hit.material);o.position.set(so,0,0);pod.add(o);solid.push(o);hit.geometry.dispose()}
 return {g,solid,block,pod,home:0,lift:V(-1,0,0),out:1.5,scr,screen,hole:()=>false,skip:(o,p)=>o===solid[0]?p.x<SX:p.x>SX,zone:{x:2.42,t:3.72,b:-3.72,cx:-.02,z:ND/2},tip:V(PX+.13,NH/2+1.55,0),glow,seam}};

Object.assign(Q,{rim,tint,arcDots,inkT});
Q.makeDevice=(d,c)=>{const k=Q.DEV[d],q=c??0,r=(k.kind=='neo'?neo:box)(k,k.c[q]);r.kind=k.kind;r.screen('88',1);r.g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
 r.dispose=()=>r.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();glasses.delete(o.material);o.material.dispose()}});
 // 팟을 뺀 정도(0~1)와 액상 출렁임
 let sx=0,sz=0,vx=0,vz=0,px=null,pz=0;r.pop=v=>{const p=r.pod;if(r.lift.y){p.position.y=r.home+r.out*v}else{p.position.x=PX-r.out*v;r.seam.forEach(q=>q.visible=v>.02)}};
 r.slosh=(rx,rz,dt)=>{const u=r.pod.userData;if(!u.lv)return;if(px==null){px=rx;pz=rz}const q=v=>Math.abs(v)>1?0:v*2.4,ax=q(rx-px),az=q(rz-pz);px=rx;pz=rz;vx+=ax-sx*.012*dt;vz+=az-sz*.012*dt;vx*=.955;vz*=.955;sx=Math.max(-.3,Math.min(.3,sx+vx*.06*dt/16));sz=Math.max(-.3,Math.min(.3,sz+vz*.06*dt/16));u.lv.set(sx,.42,sz);if(u.top){u.top.position.set(0,u.liqY+.42,0);u.top.rotation.set(-PI/2+Math.atan(-sz),Math.atan(-sx),0)}};r.slosh(0,0,16);
 return r};
}
}

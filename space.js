// 공간: 기기 뒤에 펼쳐지는 네 가지 배경. 작은 크기로 그려 휴대폰에서도 가볍다
{
const {T,sc,gl,S,calm}=Q;
if(T){
const NAMES=Q.SPACE=['유리방울','오로라','물속','새틴'];
const FS=`precision highp float;varying vec2 u;uniform float t,as;uniform vec3 c;uniform int k;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f4(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 film(float d){return .5+.5*cos(6.2831*(d+vec3(0.,.33,.67)));}
vec3 glow(vec2 p,vec3 a,vec3 b){return mix(a,b,smoothstep(0.,1.35,length(p*vec2(1.05,.8))));}
vec3 glass(vec2 p){vec3 hi=mix(c,vec3(1.),.34),lo=c*.34;vec3 col=glow(p,hi,lo);
 for(int i=0;i<9;i++){float j=float(i),r=.13+.3*h(vec2(j,1.7));vec2 q=vec2((h(vec2(j,3.1))*2.-1.)*max(as,.62)*1.05,mod(h(vec2(j,7.7))*3.+t*(.012+.016*h(vec2(j,9.)))*(1.5-r*2.),3.)-1.5);q.x+=.05*sin(t*.3+j*2.);q.x+=sign(q.x)*.16;vec2 d=(p-q)/r;float l=length(d);if(l>1.02)continue;
  float e=smoothstep(1.02,.98,l),z=sqrt(max(0.,1.-l*l));vec3 inb=glow(q-d*r*(1.5-z*.7),hi,lo)*1.06;float rim=pow(l,7.);float an=atan(d.y,d.x);vec3 ir=film(l*1.5+.18*sin(an*2.+j)+j*.17+t*.02);
  inb+=ir*rim*.62*(.45+.55*sin(an-2.2)*.5+.3);inb+=vec3(1.)*smoothstep(.05,0.,abs(l-.8)-.025)*smoothstep(.55,1.,cos(an-2.25))*.75;inb+=vec3(1.)*smoothstep(.035,0.,abs(l-.84)-.008)*smoothstep(.7,1.,cos(an+.8))*.55;col=mix(col,inb,e*.94);}
 return col;}
vec3 aurora(vec2 p){vec2 q=p*.85;vec2 w=vec2(f4(q+t*.03),f4(q+5.2-t*.026));float f=f4(q*1.1+w*2.3+t*.015);vec3 ir=film(f*2.5+w.x*.7);float b=smoothstep(.26,.74,f)*1.08;vec3 col=mix(vec3(.007,.007,.016),ir*mix(vec3(.75),c*1.5,.32),b*b*.8);float ridge=pow(1.-abs(fract(f*3.2)-.5)*2.,9.);col+=ridge*ir*.34;return col*mix(.55,1.15,smoothstep(.12,.95,length(p*vec2(1.25,.72))));}
float caus(vec2 p){float s=0.;for(int i=0;i<3;i++){float j=float(i);vec2 q=p*(1.5+j*.7)+vec2(t*.05*(j+1.),-t*.04)+j*7.;q+=.55*vec2(n(q*1.3+t*.12),n(q*1.3+9.-t*.1));s+=pow(1.-abs(n(q*1.7)*2.-1.),9.)*(1.-.24*j);}return s;}
vec3 water(vec2 p){vec3 deep=mix(vec3(.0,.055,.11),c*.24,.4),top=mix(vec3(.2,.62,.78),c,.38);float y=smoothstep(-1.15,1.2,p.y);vec3 col=mix(deep,top,y*y*.95);float ray=0.;for(int i=0;i<3;i++){float j=float(i);ray+=smoothstep(.55,1.,n(vec2((p.x+p.y*.3)*(2.1+j*1.7)+j*4.+t*.05,t*.07+j)));}col+=ray*vec3(.5,.75,.8)*.09*y*(1.+y);col+=caus(p*vec2(1.,1.35))*mix(vec3(.55,.9,1.),vec3(1.),.3)*(.1+.36*y*y);
 for(int i=0;i<16;i++){float j=float(i),r=.006+.017*h(vec2(j,2.));vec2 q=vec2((h(vec2(j,4.))*2.-1.)*max(as,.6)+.02*sin(t+j*3.),mod(h(vec2(j,6.))*2.6+t*(.05+.07*h(vec2(j,8.))),2.6)-1.3);float l=length(p-q)/r;col+=(smoothstep(.3,0.,abs(l-.85))*.34+smoothstep(.4,0.,length((p-q)/r-vec2(-.35,.4)))*.6)*step(l,1.6);}return col;}
float fold(vec2 p){vec2 q=p*vec2(1.,.72);q=mat2(.86,.5,-.5,.86)*q;float w=n(q*.8+vec2(t*.012,0.))*.68+n(q*1.55+4.)*.32;return .5+.5*sin(q.x*3.6+w*5.2+sin(q.y*1.3+w*2.4)*.8);}
vec3 satin(vec2 p){float e=.02,a=fold(p),dx=(fold(p+vec2(e,0.))-a)/e,dy=(fold(p+vec2(0.,e))-a)/e;vec3 N=normalize(vec3(-dx*.34,-dy*.34,1.)),L=normalize(vec3(-.5,.75,.62));float d=max(dot(N,L),0.),s=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),22.),s2=pow(1.-N.z,1.5);vec3 b=mix(c,vec3(1.),.08);vec3 col=b*(.13+.78*d*d)+mix(b,vec3(1.),.62)*s*.52+b*s2*.22;return col*mix(.72,1.,smoothstep(.1,1.,length(p*vec2(1.2,.75))));}
void main(){vec2 p=(u*2.-1.)*vec2(as,1.);vec3 o=k==0?glass(p):k==1?aurora(p):k==2?water(p):satin(p);float v=smoothstep(1.9,.5,length(p*vec2(.8/max(as,.5)*.62,.9)));o*=mix(.62,1.,v);o+=(h(gl_FragCoord.xy)-.5)*.006;gl_FragColor=vec4(max(o,0.),1.);}`;
const m=new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FS,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:12},as:{value:1},c:{value:new T.Color('#fff')},k:{value:0}}});
const s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));let rt=null,tick=0;
Q.space={fit(w,h){const q=Math.min(1,520/Math.max(w,h*.62)),W=Math.max(2,Math.round(w*q)),H=Math.max(2,Math.round(h*q));if(rt&&rt.width==W&&rt.height==H)return;rt?.dispose();rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false});m.uniforms.as.value=w/h;tick=0;Q.space.on()},
 on(){sc.background=Q.live||(rt?rt.texture:null)},
 draw(t,now){if(!rt||Q.live)return;if(!now&&tick++%2)return;m.uniforms.t.value=calm?12:12+t*.001;m.uniforms.k.value=S.space|0;m.uniforms.c.value.set(Q.cur().st);const o=gl.getRenderTarget();gl.setRenderTarget(rt);gl.render(s,cam);gl.setRenderTarget(o)}};
}
}

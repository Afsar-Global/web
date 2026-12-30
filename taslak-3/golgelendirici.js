/* WebGL2 gölgelendiricileri */
import { GUNES, GUNES_R, ALB, OLCEK } from './isik.js';
const v3 = (a) => `vec3(${a.map((v) => v.toFixed(5)).join(',')})`;
const ORTAK = `#version 300 es
precision highp float; precision highp int;
const vec3 GUNES=${v3(GUNES)}, GUNES_R=${v3(GUNES_R)}; const float OLCEK=${OLCEK.toFixed(4)};
`;
const DOGUS = `uniform float uAc; float dogus(float d){ float t=clamp((uAc-d/255.*2.1)/.95,0.,1.); return 1.-pow(1.-t,4.); }`;
export const POZ = .372;

export const GOLGE_V = ORTAK + `layout(location=0) in vec3 aP; layout(location=2) in vec4 aK; uniform mat4 uVP,uM; ${DOGUS}
void main(){ vec3 p=aP; float g=dogus(aK.z); p.y*=g; gl_Position=g<.004?vec4(2.,2.,2.,1.):uVP*uM*vec4(p,1.); }`;
export const GOLGE_F = ORTAK + `void main(){}`;

const GOLGE_AL = `
uniform highp sampler2DShadow uG; uniform highp sampler2D uGd; uniform mat4 uGVP; uniform vec3 uGs; // 1/çözünürlük, metre→uv, derinlik aralığı
uniform float uYum;
float gurultu(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float golge(vec3 w, vec3 n, float nl){
  float tex=uGs.x/uGs.y; vec3 q=w+n*(tex*(.45+1.5*(1.-nl))+.012); vec4 c=uGVP*vec4(q,1.); vec3 s=c.xyz*.5+.5;
  if(s.x<.002||s.y<.002||s.x>.998||s.y>.998||s.z>.999) return 1.;
  float a=gurultu(gl_FragCoord.xy)*6.2831853, bias=min(.00016,.35*tex/uGs.z); float r=uGs.x*1.2;
  if(uYum>.5){ float top=0., say=0.; float ara=min(.045*70.*uGs.y, 26.*uGs.x); for(int i=0;i<12;i++){ float f=(float(i)+.5)/12.; float t=a+float(i)*2.399963; float d=texture(uGd,s.xy+vec2(cos(t),sin(t))*sqrt(f)*ara).r; if(d<s.z-bias*1.5){ top+=d; say+=1.; } } if(say<.5) return 1.; float uz=(s.z-top/say)*uGs.z; r=clamp(uz*.021*uGs.y, uGs.x*1.1, 26.*uGs.x); }
  float o=0.; int say2=uYum>.5?20:8; for(int i=0;i<say2;i++){ float f=(float(i)+.5)/float(say2); float t=a+float(i)*2.399963; o+=texture(uG,vec3(s.xy+vec2(cos(t),sin(t))*sqrt(f)*r,s.z-bias)); } return o/float(say2);
}`;
const BITIR = `
const float POZ=${POZ.toFixed(4)}; uniform vec3 uSayfa; uniform vec4 uNet; // odak uzaklığı, bulanıklık, sis başı, sis sonu
vec3 perde(vec3 x){ return mix(x, .72+.28*(1.-exp(-(x-.72)/.28)), step(.72,x)); }
vec3 srgb(vec3 x){ return mix(12.92*x, 1.055*pow(max(x,1e-5),vec3(1./2.4))-.055, step(.0031308,x)); }
float netlik(float d){ float k=(d-uNet.x)/uNet.x, b=clamp((k>0.?k*uNet.y:-k*uNet.y*1.5)-.06,0.,1.); return .5+.5*sign(k)*b; }
float sis(float d){ return smoothstep(uNet.z,uNet.w,d); }`;
const ZEMIN_ISIK = `
uniform sampler2D uZ; uniform vec4 uAlan; uniform vec3 uAcik;
vec3 zeminIsik(vec2 p){ vec2 q=(p-uAlan.xy)/(uAlan.zw-uAlan.xy); vec3 c=texture(uZ,q).rgb; vec2 e=min(q,1.-q)*vec2(uAlan.z-uAlan.x,uAlan.w-uAlan.y); return mix(uAcik,c*c*OLCEK,smoothstep(0.,14.,min(e.x,e.y))); }`;

export const ANA_V = ORTAK + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aK; layout(location=3) in vec2 aU; layout(location=4) in vec4 aI;
uniform mat4 uVP,uM; ${DOGUS}
out vec3 vW,vN,vI,vL,vLN; out vec2 vU; flat out vec2 vK;
void main(){ vec3 p=aP; float g=dogus(aK.z); p.y*=g; vec4 w=uM*vec4(p,1.); vW=w.xyz; vL=aP; vLN=aN.xyz; vN=mat3(uM)*aN.xyz; vI=aI.rgb; vU=aU; vK=vec2(aK.x,aK.y/200.); gl_Position=g<.004?vec4(2.,2.,2.,1.):uVP*w; }`;
export const ANA_F = ORTAK + `
in vec3 vW,vN,vI,vL,vLN; in vec2 vU; flat in vec2 vK; out vec4 cik;
uniform vec3 uGoz; uniform float uBoya; uniform sampler2D uB;
const vec3 ALB[12]=vec3[12](${ALB.map(v3).join(',')});
${GOLGE_AL}${BITIR}${ZEMIN_ISIK}
float serit(float x,float w,float fw){ float g=max(w,fw*.9); return (1.-smoothstep(g-fw*.6,g+fw*.6,abs(x)))*min(1.,w/g+.12); }
void main(){
  int m=int(vK.x+.5); vec3 N=normalize(vN); vec3 V=normalize(uGoz-vW); vec3 alb=ALB[m]*vK.y; vec3 E=vI*vI*OLCEK; float par=0., ek=1.;
  vec3 dx=dFdx(vW), dy=dFdy(vW); vec2 ux=dFdx(vU), uy=dFdy(vU); vec3 T=dx*uy.y-dy*ux.y; T=length(T)>1e-9?normalize(T*sign(ux.x*uy.y-ux.y*uy.x+1e-12)):vec3(1.,0.,0.);
  if(m<=1){ E=zeminIsik(vW.xz); if(N.y<.5) E=vI*vI*OLCEK; }
  else if(m==3){ // beyaz konteyner: oluklu sac, çerçeve, kapı
    float kod=floor(vU.x/100.+.0005), u=vU.x-kod*100., v=vU.y; float W=(kod<.5||(kod>1.5&&kod<2.5))?12.192:(kod>2.5&&kod<3.5)||kod>4.5?6.058:2.438; float H=(kod>1.5&&kod<2.5)||kod>4.5?2.438:2.591;
    float fu=fwidth(u)+1e-5, fv=fwidth(v)+1e-5; vec2 k=vec2(min(u,W-u),min(v,H-v)); float per=.278, q=fract(u/per), sol=1.-smoothstep(.16,.5,fu/per); float ic=step(.17,k.x)*step(.13,k.y);
    float eg=(smoothstep(.2,.26,q)-smoothstep(.44,.5,q))-(smoothstep(.7,.76,q)-smoothstep(.94,1.,q)); bool kapi=kod>.5&&kod<1.5;
    if(!kapi){ N=normalize(N+T*eg*.5*sol*ic); ek*=1.-.11*ic*mix(.42,smoothstep(.3,.5,q)*(1.-smoothstep(.72,.95,q)),sol); }
    else { float b=serit(u-W*.5,.02,fu)+.55*(serit(abs(u-W*.5)-.3,.028,fu)+serit(abs(u-W*.5)-.84,.028,fu))+.35*serit(abs(v-H*.5)-.62,.02,fv); ek*=1.-.42*min(b,1.)*ic; }
    ek*=1.-.5*max(serit(k.x,.035,fu),serit(k.y,.03,fv)); ek*=1.-.12*max(serit(k.x-.17,.018,fu),serit(k.y-.13,.016,fv)); par=.12;
  } else if(m==5){ // cephe: kesilmiş pencereler
    vec2 f=fwidth(vU)+1e-5, q=fract(vU/vec2(2.9,3.1)), a=f/vec2(2.9,3.1); vec2 i=smoothstep(vec2(.2,.3)-a,vec2(.2,.3)+a,q)*(1.-smoothstep(vec2(.8,.76)-a,vec2(.8,.76)+a,q)); float w=i.x*i.y, u=smoothstep(.62,.76,q.y)*i.x*i.y; float s=1.-smoothstep(.35,.8,max(a.x,a.y)); if(abs(N.y)<.5) alb*=mix(1.-.42*.28,1.-.42*w-.2*u,s);
  } else if(m==6){ float f=fwidth(vU.x)+1e-5, q=fract(vU.x), s=1.-smoothstep(.16,.5,f); float e=smoothstep(.0,.08,q)-smoothstep(.1,.18,q); N=normalize(N+T*(smoothstep(0.,.07,q)*(1.-smoothstep(.07,.14,q))-smoothstep(.14,.21,q)*(1.-smoothstep(.21,.28,q)))*.7*s); }
  else if(m==8){ float fu=fwidth(vU.x)+1e-5, fv=fwidth(vU.y)+1e-5, y=vU.y-12.6, a=abs(y); float ds=smoothstep(0.,fu/15.+.004,fract(vU.x/15.))*(1.-smoothstep(.4-fu/15.,.4,fract(vU.x/15.))); float c=serit(a-1.05,.1,fv)+serit(a-12.,.1,fv)+(serit(a-4.9,.08,fv)+serit(a-8.6,.08,fv))*mix(.4,ds,1.-smoothstep(3.,8.,fu)); alb=mix(alb,vec3(.92),min(c,1.)*.9); }
  else if(m==9){ par=.9; }
  else if(m==10){ vec2 f=fwidth(vU)+1e-5; ek*=1.-.16*serit(vU.x-.58,.035,f.x); }
  else if(m==4){ par=.35; if(uBoya>.5){ vec3 n=vLN; vec2 q=vec2(-1.); float ax=vL.x/12.192+.5; if(abs(n.z)>.3) q=vec2(n.z>0.?ax:1.-ax,(1.-vL.y/2.591)*436./1296.); else if(n.y>.4) q=vec2(ax,(440.+(vL.z/2.438+.5)*410.)/1296.); else if(abs(n.x)>.5) q=vec2(((n.x>0.?-vL.z:vL.z)/2.438+.5)*410./2048.+(n.x>0.?0.:.25),(860.+(1.-vL.y/2.591)*436.)/1296.); if(q.x>=0.){ vec4 b=texture(uB,q); alb=mix(alb,b.rgb/max(b.a,1e-3)*.97,b.a); } } else { vec2 f=fwidth(vU)+1e-5; ek*=1.-.14*serit(vU.x-.58,.03,f.x); } }
  float nl=max(dot(N,GUNES),0.), g=nl>0.?golge(vW,normalize(vN),max(dot(normalize(vN),GUNES),0.)):0.;
  vec3 c=alb*(E*ek+GUNES_R*nl*g*mix(1.,ek,.6));
  if(par>0.){ vec3 H=normalize(V+GUNES); float fr=pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); vec3 gk=mix(vec3(.3,.46,.78),vec3(1.05),smoothstep(-.1,.9,R.y)); c+=par*(vec3(1.)*pow(max(dot(N,H),0.),70.)*1.1*g*nl+gk*(.035+.5*fr)*(.4+.6*min(1.,E.g))); }
  c*=POZ; float d=distance(uGoz,vW); c=mix(c,uSayfa,sis(d)); c=srgb(perde(c)); cik=vec4(c+(gurultu(gl_FragCoord.xy+7.)-.5)/255.,netlik(d));
}`;

export const CIZGI_V = ORTAK + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aY; layout(location=2) in vec4 aL; uniform mat4 uVP; uniform vec3 uGoz; uniform float uPik; uniform float uCiz;
out vec3 vW; out vec4 vL; out float vA,vG;
void main(){ float d=distance(uGoz,aP), en=max(aY.z,uPik*d*.78); vW=aP+vec3(aY.x,0.,aY.y)*en; vG=aY.z>0.?min(1.,aY.z/en):1.; vL=aL; float t=clamp(uCiz*1.5-length(aP.xz-vec2(-20.,10.))/900.,0.,1.); vA=aL.y*smoothstep(0.,.2,t); gl_Position=uVP*vec4(vW,1.); gl_Position.z-=.00002*gl_Position.w; }`;
export const CIZGI_F = ORTAK + `in vec3 vW; in vec4 vL; in float vA,vG; out vec4 cik; uniform vec3 uGoz; uniform float uGuc;
${GOLGE_AL}${BITIR}${ZEMIN_ISIK}
void main(){ float a=min(1.,vA*1.25)*mix(vG,sqrt(vG),.85)*uGuc; if(vL.z>0.){ float p=vL.z+vL.w, q=mod(vL.x,p), f=fwidth(vL.x); a*=f>p*.5?vL.z/p:smoothstep(-f,f,min(q,vL.z-q)); } if(a<.004) discard; float g=golge(vW,vec3(0.,1.,0.),GUNES.y); vec3 c=vec3(.8,.86,.92)*(zeminIsik(vW.xz)+GUNES_R*GUNES.y*g)*POZ; float d=distance(uGoz,vW); a*=1.-sis(d); cik=vec4(srgb(perde(c)),a); }`;

export const YAZI_V = ORTAK + `layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; uniform mat4 uVP; out vec3 vW; out vec2 vU; void main(){ vW=aP; vU=aU; gl_Position=uVP*vec4(aP,1.); gl_Position.z-=.00003*gl_Position.w; }`;
export const YAZI_F = ORTAK + `in vec3 vW; in vec2 vU; out vec4 cik; uniform sampler2D uY; uniform vec3 uGoz; uniform float uGuc;
${GOLGE_AL}${BITIR}${ZEMIN_ISIK}
void main(){ float a=texture(uY,vU).a*uGuc; if(a<.004) discard; float g=golge(vW,vec3(0.,1.,0.),GUNES.y); vec3 c=vec3(.86,.9,.95)*(zeminIsik(vW.xz)+GUNES_R*GUNES.y*g)*POZ; float d=distance(uGoz,vW); cik=vec4(srgb(perde(c)),a*(1.-sis(d))); }`;

/* hareketli araçların altındaki yumuşak temas gölgesi */
export const LEKE_V = ORTAK + `layout(location=0) in vec3 aP; uniform mat4 uVP,uM; uniform vec3 uBoy; out vec2 vP; void main(){ vP=(aP.xz*2.)*(uBoy.xy+uBoy.z); gl_Position=uVP*uM*vec4(vP.x,.05,vP.y,1.); gl_Position.z-=.00004*gl_Position.w; }`;
export const LEKE_F = ORTAK + `in vec2 vP; out vec4 cik; uniform vec3 uBoy; uniform float uGuc; void main(){ vec2 q=abs(vP)-uBoy.xy; float d=length(max(q,0.))+min(max(q.x,q.y),0.); float a=1.-smoothstep(-uBoy.z*.6,uBoy.z,d); cik=vec4(.012,.05,.14,a*a*uGuc); }`;

export const EKRAN_V = ORTAK + `out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
export const BULANIK_F = ORTAK + `in vec2 vU; out vec4 cik; uniform sampler2D uR; uniform vec2 uYon; uniform float uIlk; void main(){ vec4 t=vec4(0.); float w=0., mk=0.; for(int i=-6;i<=6;i++){ float f=float(i); vec4 c=texture(uR,vU+uYon*f); float g=exp(-f*f/16.), b=uIlk>.5?abs(c.a*2.-1.):1., k=g*(b+.015); t.rgb+=c.rgb*k; w+=k; mk+=g*(uIlk>.5?max(0.,1.-c.a*2.):c.a); } cik=vec4(t.rgb/w,mk/7.09); }`;
export const SON_F = ORTAK + `in vec2 vU; out vec4 cik; uniform sampler2D uR,uBu; uniform float uDof; void main(){ vec4 c=texture(uR,vU); if(uDof>.5){ vec4 b=texture(uBu,vU); float k=max(smoothstep(.02,.62,abs(c.a*2.-1.)),smoothstep(.06,.6,b.a)); c.rgb=mix(c.rgb,b.rgb,k); } cik=vec4(c.rgb,1.); }`;

export const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
`;

// ---- terrain tile generator: perturbation Mandelbrot with rebasing + distance estimate ----
export const TILE_FS = HEAD + `
uniform sampler2D uOrbit; uniform int uRefLen,uMaxIter,uN; uniform vec2 uOff; uniform float uS; uniform ivec2 uOm; uniform int uSkip; uniform vec4 uAB; uniform vec2 uPr,uOffN;
layout(location=0) out float oH; layout(location=1) out vec2 oM;
const float TAU=6.28318530718;
float G(float a){ return .55*cos(a)+.3*cos(2.*a+1.)+.15*cos(5.*a+2.); }
float hs(int n){ uint h=uint(n)*2654435761u; h^=h>>15; h*=2246822519u; h^=h>>13; return float(h&65535u)/65535.; }
vec2 Z(int m){ return texelFetch(uOrbit, ivec2(m&1023,m>>10),0).xy; }
void main(){
  ivec2 i=(ivec2(gl_FragCoord.xy)-uOm+uN)%uN;
  vec2 dc=uOff+(vec2(i)+.5)*uS;
  vec2 e=vec2(0), D=vec2(0), P=vec2(1,0), z=vec2(0), R=vec2(0); int m=0,n=0; float r2=0.; bool in_=true;
  if(uSkip>0){ // quadratic series for the iterations all texels of this level share
    vec2 q=uOffN+(vec2(i)+.5)/float(uN), A=uAB.xy, B=uAB.zw, Bq=vec2(B.x*q.x-B.y*q.y,B.x*q.y+B.y*q.x), T=A+Bq;
    e=vec2(T.x*q.x-T.y*q.y,T.x*q.y+T.y*q.x); D=(A+2.*Bq)/float(uN); P=uPr; n=m=uSkip; R=Z(m); }
  for(; n<uMaxIter; n++){
    z=R+e; r2=dot(z,z);
    if(r2>162754.79){ in_=false; break; }
    D=2.*vec2(z.x*D.x-z.y*D.y, z.x*D.y+z.y*D.x)+vec2(uS,0);
    if(n>0){ P=2.*vec2(z.x*P.x-z.y*P.y, z.x*P.y+z.y*P.x); if(dot(P,P)<1e-8) break; }
    e=2.*vec2(R.x*e.x-R.y*e.y, R.x*e.y+R.y*e.x)+vec2(e.x*e.x-e.y*e.y, 2.*e.x*e.y)+dc;
    m++; R=Z(m); vec2 w=R+e;
    if(m==uRefLen-1 || dot(w,w)<dot(e,e)){ e=w; m=0; R=vec2(0); }
  }
  if(in_){ oH=0.; oM=vec2(0.,2.); return; }
  float r=sqrt(r2), lr=log(r), f=1.-log2(lr/6.), a=atan(z.y,z.x);
  float d=r*lr/max(length(D),1e-30), g=mix(G(a),G(2.*a),f);
  float q=mix(hs(n),hs(n+1),f), q2=mix(hs(n+7919),hs(n+7920),f); // each rock band gets its own cliffs and gullies
  float mod_=1.+(.03+.11*q2)*sin(TAU*f)+.05*q*sin(2.*TAU*f+1.)+(.008+.085*q*q)*g;
  oH=min(1.5*d*mod_/(1.+d*uS/.6), 1e7); oM=vec2(float(n)+f, g);
}`;

// ---- shared terrain sampling ----
const TERRAIN = `
#define NL 12
uniform sampler2DArray uH,uM; uniform vec4 uLv[NL]; uniform vec2 uLo[NL]; uniform int uNL; uniform float uN,uLim,uFade;
float hAt(int i, vec2 x){ vec4 L=uLv[i]; vec2 t=clamp(x*L.z+L.xy,-uLim,uLim)+uLo[i]; return textureLod(uH,vec3(t/uN,L.w),0.).r/L.z; }
vec2 mAt(int i, vec2 x){ vec4 L=uLv[i]; vec2 t=clamp(x*L.z+L.xy,-uLim,uLim)+uLo[i]; return textureLod(uM,vec3(t/uN,L.w),0.).rg; }
// level index + blend towards the next coarser one
void lod(vec2 x, float bias, out int i, out float b){
  vec2 q=abs(x); float f=max(0.,log2(max(max(q.x,q.y)*uLv[0].z/(uLim-10.),1e-6))+1.+bias);
  f=min(f,float(uNL-1)); i=int(f); b=smoothstep(.7,.98,fract(f));
  if(i==0) b=max(b,1.-uFade); if(i>=uNL-1) b=0.;
}
float H(vec2 x){ int i; float b; lod(x,0.,i,b); float h=hAt(i,x); if(b>0.) h=mix(h,hAt(i+1,x),b); return h; }
`;

const COMMON = `
uniform sampler2D uPal; uniform float uPalRow,uPalRow2,uPalMix,uCycle,uDens;
vec3 pal(float t){ vec3 a=mix(textureLod(uPal,vec2(t,uPalRow),0.).rgb, textureLod(uPal,vec2(t,uPalRow2),0.).rgb, uPalMix); return a*a*(a*.3+.7); }
vec3 palMu(float mu){ return pal(mu*uDens-uCycle); }
`;

// ---- main view: cone-stepped heightfield march ----
export const VIEW_FS = HEAD + TERRAIN + COMMON + `
uniform vec2 uRes,uJit; uniform mat3 uCam; uniform vec2 uFov; uniform float uY,uTime,uFar,uGlow,uPix; uniform int uSteps,uShadow;
uniform sampler2D uSky,uRock,uMdl,uMdlZ; uniform vec3 uSun; uniform vec2 uZ; uniform float uLogS; uniform float uMdlOn;
out vec4 o;
const float LK=2.6;
vec3 sky(vec3 d, float l){
  vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5, acos(clamp(d.y,-1.,1.))/3.14159265);
  vec3 c=textureLod(uSky,uv,l).rgb; c=pow(c,vec3(2.3))*1.15;
  vec3 tint=pal(.55-uCycle*.25)*.5+pal(.2-uCycle*.25)*.5;
  c*=mix(vec3(1),tint*1.7+.25,.55);
  float s=max(dot(d,uSun),0.);
  c+=vec3(1.,.83,.62)*(pow(s,1400.)*18.+pow(s,90.)*.35+pow(s,9.)*.07);
  c+=tint*.05*exp(-max(d.y,0.)*6.);
  return c;
}
float march(vec3 ro, vec3 rd, float t, float tmax, int n, bool refl, out float gl){
  float hl=length(rd.xz), tp=t, den=LK*hl-rd.y; gl=0.;
  if(den<=0.) return -1.;
  for(int i=0;i<n;i++){
    vec3 p=ro+rd*t; float dh=p.y-H(p.xz);
    if(dh<uPix*t*.6){
      float a=tp,b=t; for(int k=0;k<5;k++){ float c=.5*(a+b); vec3 q=ro+rd*c; if(q.y<H(q.xz)) b=c; else a=c; }
      return b;
    }
    float st=max(dh/den, uPix*t*.9); tp=t;
    float w=.05*t+.06; gl+=min(st,1.*t+.2)/(t+.6)*exp(-max(p.y,0.)/w)*exp(-dh/w);
    t+=st; if(t>tmax) return -1.;
  }
  vec3 p=ro+rd*t; float h=H(p.xz); if(refl) return t<tmax*.6&&h>.002*t&&p.y-h<.05*t ? t : -1.;
  return p.y-h<.06*t&&t<tmax ? t : -1.;
}
float shadow(vec3 p){
  float t=.02+.01*length(p), s=1., hl=length(uSun.xz), den=LK*hl-uSun.y;
  for(int i=0;i<uShadow;i++){
    vec3 q=p+uSun*t; float dh=q.y-H(q.xz);
    s=min(s,dh*14./t); if(s<.01) return 0.;
    t+=clamp(dh/den,.04*t+.005,t*1.2); if(t>uFar*.5) break;
  }
  s=clamp(s,0.,1.); return s*s*(3.-2.*s);
}
struct Surf{ float h,mu,g,rock,in_; vec3 n; float ao,av,tx; };
Surf surf(vec2 x, float t){
  int i; float b; lod(x,0.,i,b); Surf s; vec2 m=mAt(i,x); float e=1./uLv[i].z;
  s.h=hAt(i,x);
  vec2 gr=vec2(hAt(i,x+vec2(e,0))-hAt(i,x-vec2(e,0)), hAt(i,x+vec2(0,e))-hAt(i,x-vec2(0,e)))/(2.*e);
  #define RK(j) textureLod(uRock,(x*uLv[j].z+uLv[j].xy+uLo[j])/uN*16., max(0.,log2(uPix*t*uLv[j].z*8.)))
  vec3 rk=RK(i).rgb;
  if(b>0.){ int j=i+1; float E=1./uLv[j].z; vec2 M=mAt(j,x);
    vec2 g2=vec2(hAt(j,x+vec2(E,0))-hAt(j,x-vec2(E,0)), hAt(j,x+vec2(0,E))-hAt(j,x-vec2(0,E)))/(2.*E);
    gr=mix(gr,g2,b); s.h=mix(s.h,hAt(j,x),b); if(M.y<1.5&&m.y<1.5) m=mix(m,M,b); else if(b>.5) m=M; rk=mix(rk,RK(j).rgb,b); }
  s.mu=m.x; s.g=m.y; s.in_=smoothstep(1.2,1.9,m.y); s.rock=rk.b;
  gr+=(rk.rg-.5)*2.2;
  s.n=normalize(vec3(-gr.x,1.,-gr.y));
  int c=min(i+3,uNL-1), c2=min(i+5,uNL-1);
  float k=1./uLv[c].z, q=4.*k, av=.25*(hAt(c,x+vec2(q,0))+hAt(c,x-vec2(q,0))+hAt(c,x+vec2(0,q))+hAt(c,x-vec2(0,q)));
  s.av=av; s.tx=e;
  s.ao=clamp(1.-.9*(av-s.h)/(q*1.6),.12,1.);
  return s;
}
vec3 fogCol(vec3 rd){ vec3 a=pal(.62-uCycle*.5); return a*.055*(.6+.7*pow(max(dot(rd,uSun),0.),3.))+vec3(1.,.8,.6)*.05*pow(max(dot(rd,uSun),0.),8.)+sky(normalize(vec3(rd.x,.12,rd.z)),6.)*.35; }
vec3 shade(vec3 p, vec3 rd, float t, bool sh){
  Surf s=surf(p.xz,t); vec3 V=-rd;
  // where iteration bands are finer than a pixel, fall back to the colour of the neighbourhood
  float res=smoothstep(.6,5.,s.h/(s.tx+uPix*t*1.2)); vec3 cs=palMu(4.-1.6*(log2(max(s.av,1e-9))+uLogS)), c=mix(cs,palMu(s.mu),res);
  float dense=clamp(s.av/(uPix*t*26.+s.tx*10.),.10,1.);
  float lum=dot(c,vec3(.3,.6,.1));
  vec3 al=mix(c,vec3(lum),.10)*(.10+1.25*s.rock*s.rock)*(.8+.3*s.g);
  float nl=max(dot(s.n,uSun),0.), sd=sh&&nl>0.? shadow(p+vec3(0,.004*t+.002,0)):1.;
  vec3 hv=normalize(uSun+V); float ro=.45, nh=max(dot(s.n,hv),0.);
  float sp=pow(nh,42.)*(.25+.75*s.rock)*.9+pow(1.-max(dot(s.n,V),0.),5.)*.25;
  vec3 amb=mix(vec3(.07,.11,.19),pal(.5-uCycle*.5)*.14+.03,.4)*(.5+.5*s.n.y)*s.ao*s.ao*1.5;
  vec3 col=al*(vec3(1.,.84,.64)*1.95*nl*sd+amb)+vec3(1.,.9,.75)*sp*nl*sd*.7;
  // rivers: luminous filaments of constant apparent width, with light running along them
  float w=uPix*t*3.+.004, rv=exp(-s.h/(w*2.2)), hz=exp(-s.h/(w*14.+.05*min(t,1.)));
  vec3 rc=mix(cs,palMu(s.mu*.5+8.),.45*res)*.5+c*.7+.015; rc*=.35+.75*dot(rc,vec3(.33));
  float pulse=.65+.35*res*sin(s.mu*.7-uTime*2.4);
  col+=(1.-s.in_)*uGlow*dense*rc*(rv*1.5*pulse+hz*.26);
  // glowing strata seams on every escape-time band
  float f=fract(s.mu), seam=exp(-min(f,1.-f)/(.012+.25*clamp(uPix*t/(s.h+1e-4),0.,1.)))*smoothstep(.0,.05,s.h/(t*.06+.02))*res;
  col+=c*seam*.30*uGlow*(.4+.6*pulse);
  return col;
}
void main(){
  vec2 uv=((gl_FragCoord.xy+uJit)/uRes)*2.-1.;
  vec3 rd=normalize(uCam*vec3(uv*uFov,-1.)), ro=vec3(0,uY,0); float zc=1./max(dot(rd,-uCam[2]),.01);
  float gl, t=march(ro,rd,.004,uFar,uSteps,false,gl); vec3 col; float T=t<0.?uFar:t;
  if(t<0.){
    col=sky(rd,0.);
    if(rd.y<.02) col=mix(col,fogCol(rd),smoothstep(.02,-.02,rd.y));
  }else{
    vec3 p=ro+rd*t; vec2 m; { int i; float b; lod(p.xz,0.,i,b); m=mAt(b>.5?i+1:i,p.xz); }
    if(m.y>1.6){ // inside the set: liquid mirror
      vec2 q=p.xz*uLv[0].z/uN*6.2831853*8.; int i; float b; lod(p.xz,0.,i,b);
      vec2 rp=(textureLod(uRock,(p.xz*uLv[i].z+uLv[i].xy+uLo[i])/uN*4.+uTime*vec2(.006,.004),2.).rg-.5);
      vec3 n=normalize(vec3(rp.x*.07,1.,rp.y*.07)), r=reflect(rd,n); r.y=abs(r.y)+.002;
      float g2, t2=march(p+vec3(0,.003*t+.001,0),r,.01*t+.002,uFar*.5,uSteps/2,true,g2);
      vec3 rc=t2<0.? sky(r,1.) : mix(shade(p+r*t2,r,t+t2,false),fogCol(r),1.-exp(-t2*.02));
      float fr=.06+.94*pow(1.-max(-rd.y,0.),4.);
      col=mix(pal(.12-uCycle*.3)*.035+.004,rc,fr*.9+.06)+g2*.02*uGlow*palMu(uTime*.2+4.);
    } else col=shade(p,rd,t,true);
    float fg=1.-exp(-pow(t/uFar*3.2,1.35)); col=mix(col,fogCol(rd),fg);
  }
  { int i; float b; vec3 q=ro+rd*min(T,3.); lod(q.xz,0.,i,b); float mm=mAt(min(i+3,uNL-1),q.xz).x;
    col+=gl*.065*uGlow*(palMu(mm*.5+8.)+.04); }
  if(uMdlOn>.5){
    vec2 s=(gl_FragCoord.xy+uJit)/uRes; vec4 md=textureLod(uMdl,s,0.); float zb=texelFetch(uMdlZ,ivec2(gl_FragCoord.xy),0).r*2.-1.;
    float zl=2.*uZ.x*uZ.y/(uZ.y+uZ.x-zb*(uZ.y-uZ.x))*zc;
    if(md.a>0. && zl<T){ col=col*(1.-min(md.a,1.))+md.rgb; if(md.a>.5) T=zl; }
  }
  if(!(dot(col,col)<1e8)) col=vec3(0);
  o=vec4(min(col,vec3(60)),min(T,60000.));
}`;

export const TAA_FS = HEAD + `
uniform sampler2D uCur,uHis; uniform vec2 uRes,uOut,uJit,uFov; uniform mat3 uCam,uPCam; uniform vec3 uMove; uniform float uRatio,uReset; out vec4 o;
void main(){
  vec2 uv=gl_FragCoord.xy/uOut, cu=uv-uJit/uRes, px=1./uRes; vec4 c=textureLod(uCur,cu,0.);
  vec3 mn=c.rgb,mx=c.rgb,av=c.rgb; float t=c.a;
  for(int i=0;i<8;i++){ int k=i<4?i:i+1; vec2 d=vec2(k%3-1,k/3-1); vec4 s=textureLod(uCur,cu+d*px,0.); mn=min(mn,s.rgb); mx=max(mx,s.rgb); av+=s.rgb; t=min(t,s.a); }
  av/=9.; mn=mix(mn,av,.1); mx=mix(mx,av,.1);
  vec3 p=uCam*normalize(vec3((uv*2.-1.)*uFov,-1.))*t; if(t<50000.) p=p*uRatio+uMove;
  vec3 q=transpose(uPCam)*p; vec2 pv=q.xy/(-q.z)/uFov*.5+.5;
  float k=.1; if(uReset>.5||q.z>=0.||any(lessThan(pv,vec2(0)))||any(greaterThan(pv,vec2(1)))) k=1.;
  vec3 h=clamp(textureLod(uHis,pv,0.).rgb,mn,mx);
  float sp=length((pv-uv)*uOut); k=max(k,min(.22,sp*.004));
  float wc=k/(1.+dot(c.rgb,vec3(.33))), wh=(1.-k)/(1.+dot(h,vec3(.33)));
  o=vec4((c.rgb*wc+h*wh)/(wc+wh),1.);
}`;

export const DOWN_FS = HEAD + `uniform sampler2D uT; uniform vec2 uPx; uniform float uTh; out vec4 o; uniform vec2 uOut;
void main(){ vec2 u=gl_FragCoord.xy/uOut; vec3 c=textureLod(uT,u,0.).rgb*4.; c+=textureLod(uT,u+uPx,0.).rgb+textureLod(uT,u-uPx,0.).rgb+textureLod(uT,u+vec2(uPx.x,-uPx.y),0.).rgb+textureLod(uT,u+vec2(-uPx.x,uPx.y),0.).rgb; c/=8.;
 if(uTh>0.){ float l=max(c.r,max(c.g,c.b)); c=min(c,vec3(24))*smoothstep(uTh*.4,uTh*1.8,l); } o=vec4(c,1); }`;
export const UP_FS = HEAD + `uniform sampler2D uT; uniform vec2 uPx,uOut; uniform float uK; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/uOut; vec3 c=vec3(0); c+=textureLod(uT,u+vec2(-2.*uPx.x,0),0.).rgb+textureLod(uT,u+vec2(2.*uPx.x,0),0.).rgb+textureLod(uT,u+vec2(0,2.*uPx.y),0.).rgb+textureLod(uT,u-vec2(0,2.*uPx.y),0.).rgb;
 c+=2.*(textureLod(uT,u+uPx,0.).rgb+textureLod(uT,u-uPx,0.).rgb+textureLod(uT,u+vec2(uPx.x,-uPx.y),0.).rgb+textureLod(uT,u+vec2(-uPx.x,uPx.y),0.).rgb); o=vec4(c/12.*uK,1); }`;

// ---- lens, grade, cockpit, instruments ----
export const COMP_FS = HEAD + TERRAIN + COMMON + `
uniform sampler2D uS,uB,uAmb,uCk,uHud; uniform vec2 uOut; uniform vec4 uCkT; uniform mat3 uQ[3]; uniform float uTime,uCockpit,uSpeed,uFlash,uYaw,uExpo; uniform vec3 uFlashC; uniform vec2 uLean;
out vec4 o;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 topo(vec2 q){ // live top-down chart from the terrain cache
  float c=cos(uYaw),s=sin(uYaw); vec2 x=vec2(-q.x*c+q.y*s, q.x*s+q.y*c)*9.; int i; float b; lod(x,.5,i,b);
  vec2 m=mAt(i,x); float h=hAt(i,x), e=1./uLv[i].z, sl=(hAt(i,x+vec2(e,e))-h)/e;
  vec3 k=m.y>1.6? vec3(.0,.02,.03) : palMu(m.x)*(.55+.35*clamp(sl,-1.,1.))+exp(-h*6.)*.35*palMu(m.x*.5+8.);
  float r=length(q); k*=.85+.15*step(.5,fract(r*4.-uTime*.25)); k+=vec3(.2,.9,1.)*.5*smoothstep(.012,.0,abs(fract(r*2.5+.5)-.5)/2.5);
  return k;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uOut, c=uv-.5; float r2=dot(c,c);
  float ca=(.0012+.006*uSpeed)*r2*4.; vec3 col;
  col.r=textureLod(uS,uv-c*ca,0.).r; col.g=textureLod(uS,uv,0.).g; col.b=textureLod(uS,uv+c*ca,0.).b;
  if(uSpeed>.02){ vec3 a=col; for(int i=1;i<7;i++) a+=textureLod(uS,uv-c*float(i)*.012*uSpeed*smoothstep(.02,.3,r2),0.).rgb; col=a/7.; }
  vec3 bl=textureLod(uB,uv,0.).rgb; col+=bl*.055;
  col+=uFlashC*uFlash*(.15+r2);
  float ck_=0.;
  if(uCockpit>.001){
    vec2 k=vec2(uv.x,1.-uv.y); k=(k-uCkT.xy)/uCkT.zw; vec4 ck=vec4(0);
    if(k.y>0.) { vec2 kk=clamp(k,vec2(0),vec2(1)); ck=textureLod(uCk,kk,0.); }
    ck.a=smoothstep(.02,.93,ck.a)*uCockpit; vec3 al=pow(ck.rgb,vec3(2.2));
    vec3 amb=textureLod(uAmb,vec2(uv.x*.7+.15,.72),0.).rgb, amt=textureLod(uAmb,vec2(uv.x,.5),0.).rgb; amb/=1.+dot(amb,vec3(.5)); amt/=1.+dot(amt,vec3(.5));
    vec3 lit=al*(vec3(.10,.12,.16)+(amb*1.5+amt*.7)*smoothstep(-.15,.55,uv.y))+al*al*3.; // last term keeps indicator lamps alive
    
    for(int i=0;i<3;i++){ vec3 h=uQ[i]*vec3(k,1.); vec2 q=h.xy/h.z;
      if(all(greaterThan(q,vec2(0)))&&all(lessThan(q,vec2(1)))){
        vec2 a=i==0? vec2(q.x,q.y*.45) : vec2(q.x*.5+(i==2?.5:0.),.45+q.y*.3); vec4 t=textureLod(uHud,a,0.); vec3 s=vec3(.004,.010,.014);
        if(i==0){ vec2 z=(q-.5)*vec2(2.2,1.)*vec2(1,-1); if(abs(z.x)<.62) s+=topo(z*vec2(1,1)-vec2(0,-.18)); }
        s=mix(s,t.rgb*t.rgb*1.5,t.a); s*=.9+.1*sin(q.y*700.); s*=smoothstep(0.,.02,q.x)*smoothstep(1.,.98,q.x)*smoothstep(0.,.03,q.y)*smoothstep(1.,.97,q.y);
        s+=amb*.012*(1.-q.y); lit=s*1.15; ck.a=max(ck.a,uCockpit); } }
    col=mix(col,lit,ck.a); ck_=ck.a;
    col+=amb*.012*ck.a;
  }
  vec3 av=textureLod(uAmb,vec2(.5,.62),2.).rgb*.5+textureLod(uAmb,vec2(.25,.6),0.).rgb*.25+textureLod(uAmb,vec2(.75,.6),0.).rgb*.25;
  col*=mix(clamp(.42/(dot(av,vec3(.3,.6,.1))+.16),.5,1.75),1.,ck_*.8);
  col*=uExpo*(1.-r2*.75); col=aces(col); col=pow(col,vec3(1./2.2));
  col+=(hash(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.018; o=vec4(col,1);
}`;

// wide average of the frame, used to light the cockpit
export const AMB_FS = HEAD + `uniform sampler2D uT; uniform vec2 uOut; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/uOut; vec3 c=vec3(0); float w=0.; for(int y=-4;y<=4;y++) for(int x=-4;x<=4;x++){ vec2 d=vec2(x,y)*.055; vec2 q=u+d; if(q.y<.3||q.y>1.||q.x<0.||q.x>1.) continue; float k=exp(-dot(d,d)*14.); c+=min(textureLod(uT,q,0.).rgb,vec3(4))*k; w+=k; } o=vec4(c/max(w,1e-3),1); }`;

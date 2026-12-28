// Shaders and small maths for match day. Metres everywhere: x to the right, y up, z towards us; you always attack away from the camera.
export const VS = {},
  FS = {};
const H = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n';
const TONE = `
uniform vec3 uFog; uniform float uFogD; uniform float uExpo;
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
vec3 tone(vec3 c){c*=uExpo;c=max(vec3(0.),c-.004);return (c*(6.2*c+.5))/(c*(6.2*c+1.7)+.06);}
vec3 fogged(vec3 c,float d){float f=1.-exp(-d*d*uFogD);return mix(c,uFog,f);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const LIGHT = `
uniform vec3 uL[4]; uniform vec4 uLc[4]; uniform vec3 uSky; uniform vec3 uGnd;
vec3 lit(vec3 n){vec3 c=mix(uGnd,uSky,n.y*.5+.5);for(int i=0;i<4;i++)c+=uLc[i].rgb*max(0.,(dot(n,uL[i])+.18)/1.18);return c;}`;
// ---- the grass and every line on it, worked out per pixel so it's sharp from any distance
VS.ground = H + `layout(location=0) in vec3 p; uniform mat4 uVP; out vec3 w; void main(){w=p;gl_Position=uVP*vec4(p,1.);}`;
FS.ground =
  H +
  TONE +
  LIGHT +
  `in vec3 w; out vec4 o; uniform sampler2D uNoise; uniform vec3 uEye; uniform float uWet; uniform vec3 uG1,uG2; uniform float uStripe;
float ln(float d,float f){return (1.-smoothstep(.06-f*.5,.06+f*.5+.004,abs(d)))*min(1.,.13/(f+.02));}
float bx(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.);}
void main(){ vec2 p=w.xz; vec3 v=uEye-w; float D=length(v); v/=D; float f=max(fwidth(p.x),fwidth(p.y))+1e-4; vec2 a=abs(p);
 float n1=texture(uNoise,p*.021).r,n2=texture(uNoise,p*.13+.3).g,n3=texture(uNoise,p*.9).b,n4=texture(uNoise,p*3.7).r;
 float s=(p.y+52.5)/uStripe; float k=abs(fract(s*.5)-.5)*2.; float st=smoothstep(.5-f/uStripe,.5+f/uStripe,k);
 vec3 g=mix(uG1,uG2,st); g*=.80+.24*n1+.20*(n2-.5)+.34*(n3-.5)*exp(-D*.022)+.5*(n4-.5)*exp(-D*.075);
 float wear=exp(-dot(vec2(p.x,(a.y-50.)*.8),vec2(p.x,(a.y-50.)*.8))*.035)*.75+exp(-dot(p,p)*.05)*.18; g=mix(g,vec3(.105,.082,.040)*(.7+.6*n3),clamp(wear*(n2*1.5-.35),0.,.55));
 if(a.x>36.6||a.y>56.2) g=mix(g,vec3(.030,.034,.036)*(.8+.4*n2),smoothstep(0.,.3,max(a.x-37.4,a.y-57.))); 
 g=mix(g,vec3(.006,.007,.009)+uGnd*.10,smoothstep(50.,78.,max(a.x*1.12,a.y-12.))); float L=0.; bool inn=a.x<34.08&&a.y<52.58; if(inn){ L=max(L,ln(a.x-34.,f)); L=max(L,ln(a.y-52.5,f)); L=max(L,ln(p.y,f)); float r=length(p); L=max(L,ln(r-9.15,f)); L=max(L,1.-smoothstep(.10,.13+f,r)); vec2 q=vec2(p.x,a.y); L=max(L,ln(bx(q,vec2(0.,52.5),vec2(20.16,16.5)),f)); L=max(L,ln(bx(q,vec2(0.,52.5),vec2(9.16,5.5)),f)); float ps=length(q-vec2(0.,41.5)); L=max(L,1.-smoothstep(.10,.13+f,ps)); if(q.y<36.) L=max(L,ln(ps-9.15,f)); L=max(L,ln(length(a-vec2(34.,52.5))-1.,f)); }
 g=mix(g,vec3(.62,.66,.62),clamp(L,0.,1.)*(.74+.26*n3)); vec3 N=normalize(vec3((n3-.5)*.35+(n4-.5)*.25,1.,(n2-.5)*.25+(n4-.5)*.2)); vec3 c=g*lit(N);
 float pool=1.-.20*smoothstep(20.,62.,length(p*vec2(1.25,.8))); c*=pool; if(uWet>0.){ float sp=0.; for(int i=0;i<4;i++){ vec3 h=normalize(v+uL[i]); sp+=pow(max(0.,dot(N,h)),70.)*uLc[i].r; } float fr=pow(1.-max(0.,v.y),4.); c+=vec3(.55,.62,.70)*uWet*(sp*.55+fr*.10*(.5+n1)); }
 o=vec4(tone(fogged(c,D)),1.); }`;
// ---- stands, boards, roofs
VS.stad =
  H +
  `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 t; layout(location=3) in float m; uniform mat4 uVP; out vec3 w,N,T; flat out int M; void main(){w=p;N=n;T=t;M=int(m+.5);gl_Position=uVP*vec4(p,1.);}`;
FS.stad =
  H +
  TONE +
  LIGHT +
  `in vec3 w,N,T; flat in int M; out vec4 o; uniform sampler2D uCrowd,uBoard; uniform vec3 uEye,uC1,uC2,uSeat; uniform float uUp,uAway,uT,uFill,uDim,uNight;
void main(){ vec3 e=uEye-w; float D=length(e); e/=D; vec3 n=normalize(N); if(dot(n,e)<0.) n=-n; vec3 c; if(M==0){ float vr=floor(T.z*.5+.25),aw=T.z-2.*vr; vec2 cell=vec2(floor(T.x*16.),floor(w.y*3.7)+vr*11.); float h=h21(cell*.37+aw*3.1),h2=h21(cell*.71+9.); if(h21(cell*.53+2.)>uFill) discard; float up=aw>.5?uAway:uUp; bool on=h2<up; float y=on?.045*sin(uT*(7.+3.*h)+h*40.):.010*sin(uT*1.3+h*30.); float lod=log2(max(1.,length(vec2(dFdx(T.x),dFdy(T.x)))*1024.)); vec2 q=vec2(T.x,(vr+(on?8.:0.)+clamp(1.-T.y+y,.012,.988))/16.); vec4 s=textureGrad(uCrowd,q,vec2(dFdx(T.x),-dFdx(T.y)/16.),vec2(dFdy(T.x),-dFdy(T.y)/16.)); if(s.a<mix(.50,.22,clamp(lod/4.5,0.,1.))) discard; vec3 a=s.rgb/max(s.a,.05); float m=smoothstep(.07,.26,min(a.r,a.b)-a.g); vec3 b=lin(a); vec3 club=aw>.5?uC2:uC1; float h3=h21(cell*.29+5.); club=mix(club,vec3(.016,.018,.024)+dot(club,vec3(.33))*.22,step(.50,h3)); b=mix(b,club*(.35+.95*min(1.2,max(b.r,b.b)/.62))*(.80+.36*h),m); c=b*uDim*(.78+.36*T.y)*clamp(1.-(w.y-9.)*.0085,.60,1.); if(uNight>.5&&h21(cell+floor(uT*4.))>.99988) c+=vec3(2.4)*smoothstep(.35,.0,abs(fract(T.x*16.)-.5))*step(.45,T.y)*step(T.y,.62); }
 else if(M==8){ float r=fract(T.y*8.); c=mix(uSeat*.42,vec3(.045,.047,.052),smoothstep(.42,.5,r))*uDim*(.5+.5*r)*clamp(1.-(w.y-9.)*.0085,.60,1.); }
 else if(M==3){ c=dot(N,uEye-w)<0.?vec3(.035,.037,.042):lin(texture(uBoard,T.xy).rgb)*(uNight>.5?1.35:.95); } else if(M==9){ vec2 q=T.xy/vec2(2.4,2.75),i=floor(q),f=fract(q); float hh=h21(floor(vec2(T.x/7.2,3.))); vec3 a=mix(vec3(.16,.075,.05),vec3(.22,.20,.17),step(.62,hh)); c=a*lit(n)*uDim*(uNight>.5?.35:1.3); if(f.x>.26&&f.x<.72&&f.y>.30&&f.y<.80){ float g=h21(i+vec2(2.,7.)); bool fr=f.x<.30||f.x>.68||abs(f.y-.55)<.02||f.y>.77; c=uNight>.5?(g<.34?vec3(1.5,1.05,.48)*(.35+.9*h21(i+9.)):vec3(.010,.012,.017)):vec3(.05,.065,.085); if(fr) c=mix(c,vec3(.4),uNight>.5?.05:.6); } } else if(M==10){ c=vec3(.060,.055,.056)*lit(n)*uDim*(uNight>.5?.45:1.3); } else { vec3 a=M==1?vec3(.115,.118,.125):M==2?vec3(.020,.022,.026):M==4?uC1*.7:M==5?uSeat*.5:M==6?vec3(.85,.88,.92):M==7?vec3(.06,.065,.072):vec3(.32,.33,.34); c=a*(M==6?vec3(1.15):lit(n)*(M==2?.55:.62)*uDim*1.5); }
 o=vec4(tone(fogged(c,D)),1.); }`;
// ---- people. Bones live in a texture, one row a man.
const SKIN = `uniform highp sampler2D uB; mat4x3 bone(int b,int i){vec4 a=texelFetch(uB,ivec2(b*3,i),0),c=texelFetch(uB,ivec2(b*3+1,i),0),d=texelFetch(uB,ivec2(b*3+2,i),0);return transpose(mat3x4(a,c,d));}`;
VS.man =
  H +
  SKIN +
  `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 b; layout(location=3) in float wt; uniform mat4 uVP; uniform float uT; out vec3 w,N,P,R; flat out vec3 col; flat out ivec2 id;
void main(){ int i=gl_InstanceID,k=int(b.x+.5); vec4 q=texelFetch(uB,ivec2(57+k,i),0); vec3 P0=p; float mv=texelFetch(uB,ivec2(63,i),0).y; if(k==5) P0+=n*texelFetch(uB,ivec2(61,i),0).w; if(k==1) P0+=n*(.006+.012*mv*sin(uT*15.+p.y*26.+p.x*17.+float(i)*2.)); if(k==0) P0+=n*(.004+.007*mv*sin(uT*13.+p.y*21.+p.x*14.+float(i)*3.))*step(p.y,1.25);
 // a clean hem, and the shirt over the shorts, not through them
 if(k==0){ P0+=n*.011*(1.-smoothstep(.95,1.06,p.y)); P0.y=max(P0.y,.928); } if(k==1){ P0-=n*.026*smoothstep(.905,.955,p.y); P0.y=max(P0.y,.588); } if(k==2) P0.y=min(P0.y,.424);
 mat4x3 A=bone(int(b.y+.5),i),B=bone(int(b.z+.5),i); vec3 a=A*vec4(P0,1.),c=B*vec4(P0,1.); w=mix(c,a,wt); N=normalize(mix(mat3(B)*n,mat3(A)*n,wt)); P=p; R=n; col=q.rgb; if(k==4&&(int(b.y+.5)==8||int(b.y+.5)==12)&&texelFetch(uB,ivec2(63,i),0).z>.5) col=vec3(.75,.80,.85); id=ivec2(k,int(texelFetch(uB,ivec2(63,i),0).x+.5)); gl_Position=uVP*vec4(w,1.); }`;
FS.man =
  H +
  TONE +
  LIGHT +
  `in vec3 w,N,P,R; flat in vec3 col; flat in ivec2 id; out vec4 o; uniform sampler2DArray uKit; uniform vec3 uEye;
void main(){ vec3 e=uEye-w; float D=length(e); e/=D; vec3 n=normalize(N),b=col; float rough=1.; if(id.x==0){ float x=clamp(.5+P.x/.62,.003,.997),y=clamp((1.52-P.y)/.66,.003,.997); bool fr=R.z>0.; vec2 u=vec2(fr?x*.5:.5+(1.-x)*.5,y); vec2 dx=vec2(dFdx(P.x)/1.24,-dFdx(P.y)/.66),dy=vec2(dFdy(P.x)/1.24,-dFdy(P.y)/.66); b=lin(textureGrad(uKit,vec3(u,float(id.y)),dx,dy).rgb); } else if(id.x==5) b*=.8+.4*h21(floor(P.xy*90.));
 float nr=clamp(1.-D/34.,0.,1.); if(id.x<2){ vec3 k=vec3(sin(P.y*41.+sin(P.x*23.+P.y*9.)*2.1),sin(P.x*37.+P.y*19.+sin(P.z*31.)),sin(P.y*27.-P.x*33.)); k+=.6*vec3(sin(P.y*83.+P.x*31.),0.,sin(P.x*71.-P.y*52.)); n=normalize(n+k*(id.x==0?.17:.13)*nr); if(id.x==0){ if(P.y<.925) b*=.72; if(P.y>1.462&&abs(P.x)<.09) b*=.62; } else { b*=1.-.38*smoothstep(.90,.97,P.y); if(P.y<.583) b*=.8; } }
 if(id.x==3&&P.y<.022) b=vec3(.03); if(id.x==2&&P.y>.405) b*=.86;
 if(id.x==4&&P.y>1.5&&P.z>.075){ vec2 q=vec2(abs(P.x)-.0312,P.y-1.6192); float s0=1.-smoothstep(.7,1.15,length(q/vec2(.024,.015))); n=normalize(n+vec3(0.,.55,0.)*s0); b=mix(b,b*1.35,s0*.8); float ey=1.-smoothstep(.85,1.1,length(q/vec2(.0122,.0050))); b=mix(b,vec3(.27,.26,.25),ey); b=mix(b,vec3(.020,.014,.010),1.-smoothstep(.8,1.15,length(q/vec2(.0058,.0062)))); b=mix(b,b*.42,(1.-smoothstep(.0009,.0026,abs(q.y-.0062+q.x*q.x*14.)))*step(abs(q.x),.016)); vec2 w2=vec2(abs(P.x)-.034,P.y-1.6432+pow(abs(P.x)-.030,2.)*9.); b=mix(b,vec3(.022,.016,.012),(1.-smoothstep(.0022,.0050,abs(w2.y)))*(1.-smoothstep(.013,.020,abs(w2.x)))*.85); b=mix(b,b*vec3(.55,.36,.34),(1.-smoothstep(.0012,.0052,abs(P.y-1.5385)))*(1.-smoothstep(.014,.024,abs(P.x)))*.8); b=mix(b,b*vec3(.80,.76,.74),smoothstep(1.555,1.515,P.y)*.35*step(.4,h21(vec2(float(id.y),3.)))); }
 vec3 c=b*lit(n); float ao=clamp(.62+w.y*.5,0.,1.); c*=ao; float rim=pow(1.-max(0.,dot(n,e)),3.2); c+=rim*(b*.55+.05)*uLc[0].rgb*.5; if(id.x==4||id.x==3){ float sp=0.; for(int i=0;i<4;i++) sp+=pow(max(0.,dot(n,normalize(e+uL[i]))),id.x==3?38.:22.)*uLc[i].r; c+=sp*(id.x==3?.16:.055); }
 o=vec4(tone(fogged(c,D)),1.); }`;
VS.shade =
  H +
  SKIN +
  `layout(location=0) in vec3 p; layout(location=2) in vec3 b; layout(location=3) in float wt; uniform mat4 uVP; uniform vec3 uS; out float f; void main(){ int i=gl_InstanceID; vec3 a=bone(int(b.y+.5),i)*vec4(p,1.),c=bone(int(b.z+.5),i)*vec4(p,1.); vec3 w=mix(c,a,wt); float y=max(0.,w.y); w-=uS*(y/uS.y); w.y=.012; f=1.-y*.28; gl_Position=uVP*vec4(w,1.); }`;
FS.shade = H + `in float f; out vec4 o; uniform float uA; void main(){o=vec4(0.,.012,.004,uA*clamp(f,.25,1.));}`;
// ---- plain things: posts, ball, flags, dugouts, the manager
VS.solid =
  H +
  `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; uniform mat4 uVP,uM; uniform vec3 uS; uniform int uShade; out vec3 w,N,C,P; void main(){ vec4 q=uM*vec4(p,1.); w=q.xyz; if(uShade==1){ w-=uS*(max(0.,w.y)/uS.y); w.y=.013; } N=mat3(uM)*n; C=c; P=p; gl_Position=uVP*vec4(w,1.); }`;
FS.solid =
  H +
  TONE +
  LIGHT +
  `in vec3 w,N,C,P; out vec4 o; uniform vec3 uEye; uniform int uShade,uBall; uniform float uA; void main(){ if(uShade==1){o=vec4(0.,.012,.004,uA);return;} vec3 e=uEye-w; float D=length(e); e/=D; vec3 n=normalize(N),b=C; if(uBall==1){ vec3 q=normalize(P); float m=-1.; const float g=1.618034; vec3 k[6]=vec3[6](vec3(0.,1.,g),vec3(0.,1.,-g),vec3(1.,g,0.),vec3(-1.,g,0.),vec3(g,0.,1.),vec3(-g,0.,1.)); for(int i=0;i<6;i++) m=max(m,abs(dot(q,k[i]/1.902113))); b=mix(vec3(.86,.87,.88),vec3(.05,.055,.07),smoothstep(.925,.945,m)); } vec3 c=b*lit(n)+pow(1.-max(0.,dot(n,e)),3.)*.10*uLc[0].rgb; float sp=0.; for(int i=0;i<4;i++) sp+=pow(max(0.,dot(n,normalize(e+uL[i]))),40.)*uLc[i].r; c+=sp*(uBall==1?.12:.05); o=vec4(tone(fogged(c,D)),1.); }`;
VS.net =
  H +
  `layout(location=0) in vec3 p; layout(location=1) in vec2 u; uniform mat4 uVP; uniform vec4 uBulge; uniform float uEnd; out vec2 U; out vec3 w; void main(){ vec3 q=p; float d=length((q-vec3(uBulge.x,uBulge.y,q.z)).xy); q.z+=uEnd*uBulge.z*exp(-d*d*.55)*uBulge.w; w=vec3(q.x,q.y,uEnd*(52.5+q.z*uEnd)); w=vec3(q.x,q.y,uEnd*52.5+q.z); U=u; gl_Position=uVP*vec4(w,1.); }`;
FS.net =
  H +
  TONE +
  `in vec2 U; in vec3 w; out vec4 o; uniform vec3 uEye; uniform float uNight; void main(){ vec2 q=U/.115,f=fwidth(q)+1e-4; vec2 g=abs(fract(q)-.5); vec2 l=1.-smoothstep(vec2(.055),vec2(.055)+f*1.1,.5-g); float a=max(l.x,l.y); float far=clamp(max(f.x,f.y)*1.4-.35,0.,1.); a=mix(a*.82,.17,far); o=vec4(tone(vec3(.62,.65,.68)),a); }`;
VS.glow =
  H +
  `layout(location=0) in vec2 q; uniform mat4 uVP; uniform vec3 uP; uniform vec2 uS; out vec2 U; void main(){ vec4 c=uVP*vec4(uP,1.); U=q; gl_Position=c+vec4(q*uS*c.w,0.,0.); }`;
FS.glow =
  H +
  `in vec2 U; out vec4 o; uniform vec3 uCol; uniform float uK; void main(){ float r=length(U*vec2(1.,1.)); float a=exp(-r*r*7.)*.55+exp(-r*3.2)*.30*(1.-smoothstep(.7,1.,r))+exp(-abs(U.y)*46.)*exp(-abs(U.x)*2.6)*.45*(1.-smoothstep(.75,1.,abs(U.x))); o=vec4(uCol*a*uK,1.); }`;
VS.sky = H + `layout(location=0) in vec2 q; out vec2 U; void main(){U=q;gl_Position=vec4(q,.99999,1.);}`;
FS.sky =
  H +
  TONE +
  `in vec2 U; out vec4 o; uniform vec3 uTop,uLow; uniform float uHor; void main(){ float t=clamp((U.y-uHor)*.9,0.,1.); vec3 c=mix(uLow,uTop,sqrt(t)); c+=(h21(gl_FragCoord.xy)-.5)*.004; o=vec4(tone(c),1.); }`;
VS.rain =
  H +
  `uniform mat4 uVP; uniform vec3 uEye; uniform float uT; out float a; float h(float n){return fract(sin(n*91.345)*47453.5);} void main(){ int k=gl_VertexID/2; float e=float(gl_VertexID%2),s=float(k); vec3 b=vec3(26.,16.,34.); vec3 r=vec3(h(s),h(s+31.7),h(s+77.1)); float v=19.+6.*h(s+5.); vec3 p=vec3(r.x*b.x+uT*1.6,r.y*b.y-uT*v,r.z*b.z); p=mod(p-uEye+b*.5,b)-b*.5+uEye; p+=vec3(-.055,.62,0.)*e*(.6+.6*h(s+3.)); a=(.05+.16*h(s+9.))*(1.-e*.7); gl_Position=uVP*vec4(p,1.); }`;
FS.rain = H + `in float a; out vec4 o; void main(){o=vec4(vec3(.78,.84,.92)*a,a*.5);}`;
export function program(gl, k) {
  const mk = (t, s) => {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(k + ': ' + gl.getShaderInfoLog(x));
    return x;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, VS[k]));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS[k]));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + ': ' + gl.getProgramInfoLog(p));
  const u = {},
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const a = gl.getActiveUniform(p, i),
      nm = a.name.replace(/\[0\]$/, '');
    u[nm] = gl.getUniformLocation(p, a.name);
  }
  return { p, u };
}
// ---- matrices, column by column
export const persp = (f, a, n, r) => {
  const t = 1 / Math.tan(f / 2);
  return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0];
};
export function look(e, c, roll = 0) {
  let zx = e[0] - c[0],
    zy = e[1] - c[1],
    zz = e[2] - c[2],
    l = Math.hypot(zx, zy, zz);
  zx /= l;
  zy /= l;
  zz /= l;
  const ux = Math.sin(roll),
    uy = Math.cos(roll);
  let xx = uy * zz,
    xy = -ux * zz,
    xz = ux * zy - uy * zx;
  l = Math.hypot(xx, xy, xz);
  xx /= l;
  xy /= l;
  xz /= l;
  const yx = zy * xz - zz * xy,
    yy = zz * xx - zx * xz,
    yz = zx * xy - zy * xx;
  return [
    xx,
    yx,
    zx,
    0,
    xy,
    yy,
    zy,
    0,
    xz,
    yz,
    zz,
    0,
    -(xx * e[0] + xy * e[1] + xz * e[2]),
    -(yx * e[0] + yy * e[1] + yz * e[2]),
    -(zx * e[0] + zy * e[1] + zz * e[2]),
    1
  ];
}
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3];
  return o;
};

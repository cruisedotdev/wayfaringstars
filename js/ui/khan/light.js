// How the horror's 3D is lit (Agnes Khan; docs/khan/HORROR13.md). gl.js draws, and this has the shadows, the light in the air
// and the dark corners. What a lamp can say about itself is at the top of gl.js.
//
// Every lamp's got up to six pictures of what's around it: how far away the nearest thing is in each direction (seen, in the shader). They're all in one
// big texture, CELL dots each way, and one of them is only drawn again when something in it has moved, so a place where nothing moves costs nothing.
// From those comes what's lit and what isn't (part), and how the light looks in the air (AIR). A lamp has a size, so the edge of a shadow's sharp next to
// whatever throws it, and soft further away. None of it's random and none of it changes from one frame to the next, so it stays calm once it's dots.
//
// A place that had its light painted on while it was being built (bake in stands.js, paint in town.js) keeps that. What's in the shade of one of the five
// lamps loses as much as that lamp had given it. In the town (even) there are shadows painted on, too, roughly, for all of the lamps that aren't one of the five, and each corner knows how light it'd
// be without them, so the five can give that back and throw real ones. How the haze looks around the others comes from glows, a list that such a place has got.
//
// lighting(gl, { build, VS, shape, material }) → { frame, lamps, place, air, dispose }, or it throws, and then gl.js does it the old way.
export const NL = 5; // lights besides the one she carries
const NG = 8; const REACH = 6; const GRID = 6; const CELL = 340; const SIZE = GRID * CELL; const NEAR = 0.1;
// Options: 2 is high, 1 is medium, 0 is the old light.
export const level = () => ({ low: 0, medium: 1 }[document.body.dataset.light] ?? 2);

// ───────────────────────── in the shader ─────────────────────────
export const HEAD = `#extension GL_OES_standard_derivatives:enable
#ifdef GL_EXT_shader_texture_lod
#extension GL_EXT_shader_texture_lod:enable
#define TAP(s,p) texture2DLodEXT(s,p,0.)
#else
#define TAP(s,p) texture2D(s,p)
#endif
precision highp float;precision highp sampler2D;`;
// F: which of the pictures are this lamp's (down, up, +x, -x | +z, -z), with -1 for one that it hasn't got, and then the cosine and the sine of how its place is turned. Z: from where to where.
const SEEN = `uniform sampler2D sm;uniform vec4 F[${2 * (NL + 1)}];uniform vec2 Z[${NL + 1}];
vec3 inside(vec3 v,vec4 b){return vec3(b.z*v.x-b.w*v.z,v.y,b.w*v.x+b.z*v.z);}
// How far it is to the first thing in that direction, as a share of how far away q is.
float seen(vec3 q,vec4 a,vec4 b,vec2 z){vec3 s=abs(q);float m,n;vec2 u;
 if(s.y>=max(s.x,s.z)){m=s.y;n=q.y<0.?a.x:a.y;u=q.xz;}else if(s.x>s.z){m=s.x;n=q.x>0.?a.z:a.w;u=q.zy;}else{m=s.z;n=q.z>0.?b.x:b.y;u=q.xy;}
 if(n<-.5)return 9.;
 float d=TAP(sm,(clamp(u/m*.5+.5,${(0.5 / CELL).toFixed(6)},${(1 - 0.5 / CELL).toFixed(6)})+vec2(mod(n,${GRID}.),floor(n/${GRID}.)))/${GRID}.).r;
 return d>.99999?9.:z.x*z.y/((z.y-d*(z.y-z.x))*m);}
// Does it get from l to p through the opening at o (x, z, and the cosine and sine of its ry)? r: half its width, and from what height to what height. The lamp's on the inside of it.
uniform float leaf; // the leaf of an open door stands in the other place, and that one's lamps are on it, too
float through(vec3 p,vec3 l,vec4 o,vec4 r){vec2 a=l.xz-o.xy,b=p.xz-o.xy;float sa=dot(a,o.wz),sb=dot(b,o.wz);if(sa<=0.)return 0.;if(sb>=0.)return 1.-smoothstep(leaf+.1,leaf+.16,sb);
 float k=sa/(sa-sb);vec2 c=mix(a,b,k);float y=mix(l.y,p.y,k);float e=.03+.05*(1.-k);float x=abs(dot(c,vec2(o.z,-o.w)))-r.x;return (1.-smoothstep(-e,e,x))*(1.-smoothstep(-e,e,y-r.z))*step(r.y-.1,y);}
// A lamp that only shines one way: how much of it gets out in that direction.
// (w less than zero: a tube with its housing over it. That throws down what would have gone up, and a little of it still gets past.)
float beam(vec4 q,float soft,vec3 k){if(q.w<-1.5)return 1.;float s=smoothstep(q.w,q.w+soft,dot(-k,q.xyz));return q.w<0.?.2+1.55*s:s;}`;

// What's lit, for the main shader. Lamps: L where and how bright, C color, K (k, how soft the edge of its cone is, how bright it is when nothing's fading, how high up squared), D the cone, A and B
// half of how long and how wide it is with its radius, U the bright spot on the floor under it. on: 0 it doesn't get here, 1 it's in the same place, 2 and 3 through one opening or two.
export const LIT = `uniform vec4 L[${NL}];uniform vec3 C[${NL}];uniform vec4 K[${NL}];uniform vec4 D[${NL}];uniform vec4 A[${NL}];uniform vec3 B[${NL}];uniform vec4 U[${NL}];uniform float Q[${NL}];
uniform float on[${NL}];uniform vec4 O[${NL}];uniform vec4 R[${NL}];uniform vec4 O2[${NL}];uniform vec4 R2[${NL}];uniform float taps,dusk,held,shaded;
${SEEN}
vec2 spot(float i){return fract(vec2(.7548777,.5698403)*i+.5)*2.-1.;}
// How much of a lamp can be seen from here. q: from the lamp to here, h and g: half of it, r: its radius. Two looks to find out if there's anything in the way, and how close to the lamp, and then a few more, as far apart as
// that says. The four dots that become one on the screen all look at different spots. It's all worked out on the side of the box around the lamp that this is on: x and y across that side, and z away from the lamp.
float part(vec3 q,vec3 n,vec3 h,vec3 g,float r,vec4 a,vec4 b,vec2 z){
 q=inside(q,b);vec3 s=abs(q);bool up=s.y>=max(s.x,s.z),side=!up&&s.x>s.z;float c=up?(q.y<0.?a.x:a.y):side?(q.x>0.?a.z:a.w):q.z>0.?b.x:b.y;if(c<-.5)return 1.;
 n=inside(n,b);h=inside(h,b);g=inside(g,b);if(up){q=q.xzy;n=n.xzy;h=h.xzy;g=g.xzy;}else if(side){q=q.zyx;n=n.zyx;h=h.zyx;g=g.zyx;}if(q.z<0.){q.z=-q.z;n.z=-n.z;h.z=-h.z;g.z=-g.z;}
 float m=q.z,e=m*${(2 / CELL).toFixed(6)},nd=clamp(-dot(n,q)*inversesqrt(dot(q,q)),0.,1.);q+=n*(e*(1.+1.6*(1.-nd))+.004);h.x+=r;g.y+=r;h-=n*dot(h,n);g-=n*dot(g,n);
 float A=z.y/(z.y-z.x),B=A*z.x/(1.-(e*.8+.008)/m),f=0.,d=0.,sub=mod(floor(gl_FragCoord.x),2.)+2.*mod(floor(gl_FragCoord.y),2.);vec2 cell=vec2(mod(c,${GRID}.),floor(c/${GRID}.));e*=1.3;
#define LOOK(k) vec3 t=q+h*k.x+g*k.y;t.xy+=k*e;float w=1./max(t.z,.01),y=TAP(sm,(clamp(t.xy*w*.5+.5,${(0.5 / CELL).toFixed(6)},${(1 - 0.5 / CELL).toFixed(6)})+cell)*${(1 / GRID).toFixed(6)}).r;bool hit=y<min(A-B*w,.99999);
 for(int j=0;j<2;j++){vec2 k=spot(float(j)+sub*2.);LOOK(k) if(hit){f+=1.;d+=y;}}
 if(f<.5)return 1.;float s1=A*z.x/((A-d/f)*m),wide=clamp((1.-s1)/s1,0.,1.4);if(f>1.5&&wide<.9)return 0.;
 h*=wide;g*=wide;f=0.;for(int j=0;j<4;j++){if(float(j)>=taps)break;vec2 k=spot(float(j)+sub*taps+16.);LOOK(k) f+=hit?0.:1.;}return f/taps;}
// What one lamp does here. x: how much of it gets here. y: what bounces off the floor under it. z: what a painted place thinks it got, and in the town it's the same as x with nothing in the way. w: how much of it's in the shade.
vec4 one(vec3 p,vec3 n,vec4 l,vec4 k,vec4 d,vec4 a,vec3 b,vec4 u,float o,vec4 o1,vec4 r1,vec4 o2,vec4 r2,vec4 fa,vec4 fb,vec2 z){
 vec3 q=l.xyz-p,c=q+a.xyz*clamp(-dot(q,a.xyz)/max(dot(a.xyz,a.xyz),1e-5),-1.,1.);c+=b*clamp(-dot(c,b)/max(dot(b,b),1e-5),-1.,1.);
 float e=dot(c,c),fall=1./(1.+k.x*e);if(l.w*fall<.008)return vec4(0.,0.,0.,1.);vec3 kd=c*inversesqrt(max(e,1e-4));vec3 y=a.xyz+b;
 float g=.5*(max(dot(n,normalize(q+y)),0.)+max(dot(n,normalize(q-y)),0.));
 float x=pow(fall,1.35)*g*beam(d,k.y,kd); // it falls off faster than it used to, so there's a pool under it and not much in between
 float x0=x,way=1.,v1=1.;if(o>1.5){way=through(p,l.xyz,o1,r1);if(o>2.5)way*=through(p,l.xyz,o2,r2);}
 if(x*way*l.w>.007){x*=way;if(z.y>0.)v1=part(-q,n,a.xyz,b,a.w,fa,fb,z);x*=v1;}else x=0.;
 float bo=0.;if(u.w>0.){vec3 v=u.xyz-p;float s=dot(v,v)+k.w;float i=inversesqrt(s);bo=u.w*way*(max(dot(n,v)*i,0.)*.75+.25)*max(-v.y*i,0.)/(1.+k.x*s);}
 return vec4(x,bo,shaded>.5?x0:fall*(max(dot(n,kd),0.)*.85+.15),v1);}
// What a lamp looks like in something that's smooth. A tube's a long streak in it, and it's in the shade wherever the lamp is. v: from her to here. rough: 0 is a mirror and 1 is chalk.
float glint(vec3 p,vec3 n,vec3 v,vec4 l,vec4 k,vec4 d,vec4 a,vec3 b,float rough){
 vec3 q=l.xyz-p,r=reflect(v,n);float aa=dot(a.xyz,a.xyz);if(aa>1e-5){float ra=dot(r,a.xyz);q+=a.xyz*clamp((dot(r,q)*ra-dot(q,a.xyz))/max(aa-ra*ra,1e-5),-1.,1.);}
 float bb=dot(b,b);if(bb>1e-5){float rb=dot(r,b);q+=b*clamp((dot(r,q)*rb-dot(q,b))/max(bb-rb*rb,1e-5),-1.,1.);}
 float e=dot(q,q);q*=inversesqrt(max(e,1e-4));vec3 h=normalize(q-v);float nh=max(dot(n,h),0.);float s=rough*rough;s*=s;float t=nh*nh*(s-1.)+1.;
 return min(s/(t*t),40.)*.25*(.35+.65*pow(1.-max(dot(-v,h),0.),5.)*8.)*step(0.,dot(n,q))*beam(d,k.y,q)/(1.+k.x*e);}
#define GLINT(i) glint(P,n,V0,L[i],K[i],D[i],A[i],B[i],skin.z)
#define ONE(i) one(P,n,L[i],K[i],D[i],A[i],B[i],U[i],on[i],O[i],R[i],O2[i],R2[i],F[2*i],F[2*i+1],Z[i])
#define HELD(q) part(q,n,vec3(0.),vec3(0.),.05,F[${2 * NL}],F[${2 * NL + 1}],Z[${NL}])
`;

const DEPTH = 'float far(vec2 q){return .0700377/(1.0005385-texture2D(z,q).r);}';
const PV = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
// The light in the air, and how dark it is in the corners. One of these for every dot on the screen. There's an exact answer for how much light there is along a line past a lamp if nothing's in the way (the atan), so the only
// thing that's looked up in steps is what's in the way, and there's never a stripe where there isn't a shadow.
const AIR = `${HEAD}
varying vec2 u;uniform sampler2D z,nz;uniform vec2 px,wide;uniform vec3 eye,look,rt,up,hand;uniform float t,lamp,fogK,fogC,fogS,dark,steps,ao,tight,high;uniform vec2 gale;
uniform vec4 L[${NL}];uniform vec4 K[${NL}];uniform vec4 D[${NL}];uniform vec4 A[${NL}];uniform vec4 G[${NL}];uniform vec4 O[${NL}];uniform vec4 R[${NL}];uniform vec4 V4[${NL}];uniform vec4 W[${NG}];uniform vec4 H[${NG}];uniform vec4 J[${NG}];uniform vec2 M[${NG}];uniform float held;
${SEEN}${DEPTH}
vec3 at(vec2 q){return look+rt*(wide.x*(q.x*2.-1.))+up*(wide.y*(q.y*2.-1.));}
float scat(vec3 k,vec3 v,float d,float soft){float b=dot(k,v);float h=sqrt(max(dot(k,k)-b*b,0.)+soft);return (atan((d-b)/h)+atan(b/h))/h;}
// How much light there is in the air around a lamp, from t0 to t1. s is 1/k, and it ends at ${REACH} of those (times itself): past that there's nothing at all, so what isn't near a lamp stays black.
float puff(float hh,float b,float d,float s,out float t0,out float t1){float q=s*${REACH}.-hh;t0=t1=0.;if(q<=0.)return 0.;q=sqrt(q);t0=max(0.,b-q);t1=min(d,b+q);if(t1<=t0)return 0.;float h=sqrt(hh+s);return 1.5*max(0.,s*(atan((t1-b)/h)-atan((t0-b)/h))/h-(t1-t0)/${REACH + 1}.);}
float halo(vec3 k,vec3 V,float d,float s){vec3 q=k-V*clamp(dot(k,V),0.,d);float x=max(0.,1.-dot(q,q)/(s*${REACH * 0.3}));return x*x;}
// A street lamp's: it gets wider on its way down, it's as bright all the way across, and it's gone by the time it gets to the ground.
float fall(float rr,float s){float r=sqrt(rr);return (rr+s)*max(0.,1.-r/sqrt(s*${REACH}.))/(r+.1);}
float grid4(vec2 q){q=mod(floor(q),4.);vec2 a=mod(q,2.),b=floor(q*.5);return ((a.x*2.+a.y*3.-a.x*a.y*4.)*4.+(b.x*2.+b.y*3.-b.x*b.y*4.)+.5)/16.;}
vec2 two(float d){float a=floor(d*255.);return vec2(a/255.,d*255.-a);}
void main(){
 float dz=far(u);vec3 ray=at(u);float rl=length(ray);vec3 V=ray/rl;float d=min(dz*rl,129.);float j=grid4(gl_FragCoord.xy);
 // Corners: what's sticking up around it, in front of the way that it's facing.
 // Two sizes: a big one for corners (ao), and a small one for where something's standing on something else, or everything floats (tight).
 float o=1.;if(ao+tight>0.&&dz<34.){vec3 p=ray*dz;vec2 qx=vec2(px.x,0.),qy=vec2(0.,px.y);
  vec3 a=at(u+qx)*far(u+qx)-p,b=p-at(u-qx)*far(u-qx);vec3 hx=dot(a,a)<dot(b,b)?a:b;a=at(u+qy)*far(u+qy)-p;b=p-at(u-qy)*far(u-qy);vec3 hy=dot(a,a)<dot(b,b)?a:b;
  vec3 n=normalize(cross(hx,hy));if(dot(n,V)>0.)n=-n;float s=0.,th=j*6.2832;mat2 m=mat2(cos(th),sin(th),-sin(th),cos(th));
  if(ao>0.){vec2 rs=min(vec2(.75/dz)/wide*.5,vec2(.16,.24));for(int i=0;i<8;i++){float f=(float(i)+.5+j*.4)/8.4;float an=float(i)*2.399963;vec2 q=u+m*vec2(cos(an),sin(an))*f*rs;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 v=at(q)*far(q)-p;float vv=dot(v,v);s+=max(dot(v,n)-.012-.004*dz,0.)*max(0.,1.-vv/.7)/(vv+.012);}
   o=clamp(1.-s*.07,0.,1.);o=mix(1.,o*o,ao*(1.-smoothstep(16.,34.,dz)));}
  if(tight>0.&&dz<11.){s=0.;vec2 rs=max(vec2(.15/dz)/wide*.5,px*1.5);for(int i=0;i<5;i++){float f=(float(i)+.6+j*.4)/5.;float an=float(i)*2.399963+1.;vec2 q=u+m*vec2(cos(an),sin(an))*f*rs;vec3 v=at(q)*far(q)-p;float vv=dot(v,v);s+=max(dot(v,n)-.004-.003*dz,0.)*max(0.,1.-vv/.05)/(vv+.0016);}
   o*=mix(1.,clamp(1.-s*.05,.2,1.),tight*(1.-smoothstep(6.,11.,dz)));}}
 // The haze that's everywhere.
 float f1=texture2D(nz,(eye.xz+V.xz*min(d,5.))*.031+vec2(t*.010,t*.006)-gale*.031).r;
 float f2=texture2D(nz,(eye.xz+V.xz*min(d,15.))*.017-vec2(t*.007,t*.011)-gale*.017+V.y*.2).r;
 float vis=exp(-d*fogK*(.45+.75*f1+.55*f2)*(1.+.9*exp(-max(0.,min(eye.y,eye.y+V.y*d)+.3)*.8)));
 float S=fogC*(1.-vis)*(.35+1.1*f2*f2+.25*f1)*(1.-.93*(1.-high)*smoothstep(-.02,.42,V.y));
 // The lamp that she's carrying.
 {float h=lamp*fogS*.2*(1.-exp(-d*fogK*2.))*scat(hand-eye,V,d,.5)*(.2+1.5*f1*f1);
  if(held>.5&&h>.002){vec3 k=hand-eye;float s=0.,b=dot(k,V),w=sqrt(max(dot(k,k)-b*b,0.)+.5),a0=atan(-b/w),a1=atan((d-b)/w);for(int i=0;i<8;i++){if(float(i)>=steps)break;vec3 x=V*(b+w*tan(mix(a0,a1,(float(i)+j)/steps)))-k;s+=step(1.,seen(inside(x,F[${2 * NL + 1}]),F[${2 * NL}],F[${2 * NL + 1}],Z[${NL}]));}h*=.25+.75*s/steps;}
  S+=h;}
 // How far off the lamp is counts there, and not what's behind it: the sky's a long way off, and there's still light in front of it.
 if(dark>0.)S*=1.-smoothstep(dark*.62,dark,d);
 for(int i=0;i<${NL};i++){if(L[i].w<=0.||G[i].x+G[i].y<=0.)continue;vec3 k=L[i].xyz-eye;float thin=exp(-length(k)*fogK*.55);
  float shown=1.;vec4 c=V4[i];if(c.z>=0.)shown=step(c.x,u.x)*step(c.y,u.y)*step(u.x,c.z)*step(u.y,c.w);
  // Right around it, along all of its length.
  vec3 kn=k;float aa=dot(A[i].xyz,A[i].xyz);if(aa>1e-4){vec3 q=k-V*dot(k,V),g=A[i].xyz-V*dot(A[i].xyz,V);kn=k+A[i].xyz*clamp(-dot(q,g)/max(dot(g,g),1e-4),-1.,1.);}
  float s=1./K[i].x;float glow=G[i].x*fogS*(.35*s)*thin*scat(kn,V,d,.05)*halo(kn,V,d,G[i].w>0.?s*.3:s)*(.75+.3*f1)*(D[i].w<-1.5?1.:beam(vec4(D[i].xyz,-.1),.8,V)*.6);S+=L[i].w*glow*shown;
  // And further out, where it falls through the air, with what's in the way of it.
  float b=dot(kn,V),hh=max(dot(kn,kn)-b*b,0.),t0,t1;float w=L[i].w*G[i].y*puff(hh,b,d,s,t0,t1)*thin*(.82+.25*f1);float h=sqrt(hh+s),a0=atan((t0-b)/h),a1=atan((t1-b)/h);if(G[i].w>0.)w=t1>t0?L[i].w*G[i].y*(a1-a0)/h*thin*(.82+.25*f1):0.;
  if(w<(G[i].w>0.?1e-4:.004))continue;if(G[i].z>.5){float y=0.;for(int n=0;n<8;n++){if(float(n)>=steps)break;vec3 x=eye+V*(b+h*tan(mix(a0,a1,(float(n)+j)/steps)));vec3 q=x-L[i].xyz;float v=beam(vec4(D[i].xyz,D[i].w+G[i].w),G[i].w>0.?.07:K[i].y,-normalize(q));if(G[i].w>0.)v*=fall(dot(q,q),s);
    if(c.z>=0.)v*=dot(x.xz-O[i].xy,O[i].wz)>0.?shown:through(x,L[i].xyz,O[i],R[i]);if(v>0.&&Z[i].y>0.)v*=step(1.,seen(inside(q,F[2*i+1]),F[2*i],F[2*i+1],Z[i]));y+=v;}w*=y/steps;}
  else w*=shown;S+=w;}
 // The ones that aren't in the list any more, or not yet. The same thing, and nothing's in the way.
 for(int i=0;i<${NG};i++){if(W[i].w<=0.)continue;vec3 k=W[i].xyz-eye;float e=length(k);float b=dot(k,V);float hh=max(e*e-b*b,0.),s=1./H[i].x;if(hh>s*${REACH}.)continue;float thin=exp(-e*fogK*.55);
  if(J[i].z>=0.&&step(J[i].x,u.x)*step(J[i].y,u.y)*step(u.x,J[i].z)*step(u.y,J[i].w)<.5)continue;vec4 D1=vec4(0.,-1.,0.,H[i].y);
  S+=W[i].w*M[i].x*fogS*(.35*s)*thin*scat(k,V,d,.05)*halo(k,V,d,H[i].w>0.?s*.3:s)*(.75+.3*f1)*(H[i].y<-1.5?1.:beam(vec4(D1.xyz,-.1),.8,V)*.6);
  float t0,t1;float w=W[i].w*M[i].y*puff(hh,b,d,s,t0,t1)*thin*(.82+.25*f1);float h=sqrt(hh+s),a0=atan((t0-b)/h),a1=atan((t1-b)/h);if(H[i].w>0.)w=t1>t0?W[i].w*M[i].y*(a1-a0)/h*thin*(.82+.25*f1):0.;if(w<(H[i].w>0.?1e-4:.004))continue;
  if(H[i].y>-1.5){float y=0.;for(int n=0;n<6;n++){vec3 q=eye+V*(b+h*tan(mix(a0,a1,(float(n)+j)/6.)))-W[i].xyz;float v=beam(D1,H[i].w>0.?.07:H[i].z,-normalize(q));if(H[i].w>0.)v*=fall(dot(q,q),s);y+=v;}w*=y/6.;}S+=w;}
 gl_FragColor=vec4(sqrt(min(S*.5,1.)),o,two(min(dz/130.,.9999)));}`;
// Four dots each way, which is as far as the pattern goes until it's the same again, and never across an edge.
const BLUR = `precision highp float;varying vec2 u;uniform sampler2D s;uniform vec2 px;
void main(){vec4 c=texture2D(s,u);float d=c.z+c.w/255.;vec2 a=vec2(0.);float n=0.;for(int i=-2;i<3;i++){float f=float(i);vec4 q=texture2D(s,u+px*f);float w=(abs(f)>1.5?.5:1.)*max(0.,1.-abs(q.z+q.w/255.-d)/(d*.05+.0006));a+=q.xy*w;n+=w;}gl_FragColor=vec4(a/max(n,.001),c.zw);}`;
// Only how far away it is, for the pictures and for everything that's drawn after that.
// An item with a gate: only what of it can be seen through that doorway, to the dot. A clip's only ever a rectangle, and that's too much when there's no wall around the door.
export const GATE = (e) => `uniform vec4 gate;uniform vec3 gate2;bool barred(){vec3 r=w-${e};float k=dot(gate.xy-${e}.xz,gate.zw)/dot(r.xz,gate.zw);vec2 h=${e}.xz+r.xz*k-gate.xy;float y=${e}.y+r.y*k;return abs(h.x*gate.w-h.y*gate.z)>gate2.x||y<gate2.y||y>gate2.z;}`;
export const gated = (gl, u, it) => { const g = it.gate; gl.uniform3f(u.gate2, g ? g.w / 2 : -1, g ? g.y : 0, g ? g.y + g.h : 0); if (g) gl.uniform4f(u.gate, g.x, g.z, Math.sin(g.ry), Math.cos(g.ry)); };
const BARE = 'precision highp float;varying vec3 w,N;varying vec2 q;varying float sh;uniform sampler2D tex;uniform float cut,gone,holes;uniform vec3 from;' + GATE('from') + 'void main(){if(w.z<cut||(gate2.x>0.&&barred()))discard;if(gone>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<gone)discard;if(holes>.5&&texture2D(tex,q).a<.4)discard;gl_FragColor=vec4(1.);}';
// The picture with the air in it, for a photograph.
const BOTH = 'precision highp float;varying vec2 u;uniform sampler2D s,ar;uniform vec3 airC;void main(){vec4 c=texture2D(s,u);vec4 a=texture2D(ar,u);float k=step(.012,c.a)*step(c.a,.04);gl_FragColor=vec4(c.rgb*mix(1.,a.y,.85)+airC*a.x*a.x*2.*(1.-k),c.a);}';

// ───────────────────────── out here ─────────────────────────
const FACE = [[[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, -1]]]; // across, up and ahead, the way that seen() has them
const UNIT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; };
// Where something is in its own place, however that place is lying (maze.js puts all of them around hers, and that changes).
const own = (it) => { const s = it.seg; if (!s || !s.T) return it.m || UNIT; const T = s.T; s.T = null; const m = it.m || UNIT; s.T = T; return m; };
const into = (T, x, y, z) => { if (!T) return [x, y, z]; const [a, b, c] = [x - T[12], y - T[13], z - T[14]]; return [T[0] * a + T[2] * c, b, T[8] * a + T[10] * c]; };
const outof = (T, x, y, z) => (T ? [T[0] * x + T[8] * z + T[12], y + T[13], T[2] * x + T[10] * z + T[14]] : [x, y, z]);
const turnedBy = (T, v) => (T ? [T[0] * v[0] + T[8] * v[2], v[1], T[2] * v[0] + T[10] * v[2]] : v);
const back = (T) => new Float32Array([T[0], 0, T[8], 0, 0, 1, 0, 0, T[2], 0, T[10], 0, -(T[0] * T[12] + T[2] * T[14]), -T[13], -(T[8] * T[12] + T[10] * T[14]), 1]);

export const parts = (gl, build, VS) => [build(gl, VS, BARE, ['p', 'n', 'uv', 's']), build(gl, PV, AIR, ['p']), build(gl, PV, BLUR, ['p'])];
export function lighting(gl, { build, VS, shape, material, tri }) {
  const need = (n) => { if (!gl.getExtension(n)) throw new Error(n); }; need('WEBGL_depth_texture'); gl.getExtension('EXT_shader_texture_lod');
  const made = []; const texture = (w, h, f, type, smooth = false) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, f, type, null); const q = smooth ? gl.LINEAR : gl.NEAREST; for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, q], [gl.TEXTURE_MAG_FILTER, q], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
  gl.activeTexture(gl.TEXTURE0);
  // The big one, with room for GRID by GRID.
  const map = texture(SIZE, SIZE, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT); const none = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, none); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGB565, SIZE, SIZE);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, none);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no room for the shadows');
  const [bare, airP, blurP] = parts(gl, build, VS); let bothP = null;

  // ── who's got which cell ──
  const cells = Array.from({ length: GRID * GRID }, () => ({ of: null, face: 0, at: -1 })); let now = 0; const known = new Map(); // a lamp → what's been drawn for it
  const take = (rec, f) => { let best = -1; for (let i = 0; i < cells.length; i++) { const c = cells[i]; if (!c.of) { best = i; break; } if (c.at < now && (best < 0 || c.at < cells[best].at)) best = i; } if (best < 0) return -1; const c = cells[best]; if (c.of) c.of.cell[c.face] = -1; c.of = rec; c.face = f; rec.cell[f] = best; return best; };
  let uid = 0; const eps = 2e-4;
  // Everything in one place that can throw a shadow: where it is in there, and if it's moved since the last time.
  const throwing = (it) => it.on !== false && !it.away && !it.decal && !it.flat && !it.lone && it.cast !== false && it.vb && it.ball && !(it.gone > 0.5);
  // (A door's in two places at once, and it isn't in the same spot in both, so each of them remembers its own.)
  const NOWHERE = {}; const look = (it, m, seg) => { if (!it.uid) { it.uid = ++uid; it.was = new WeakMap(); } let w = it.was.get(seg || NOWHERE); if (!w) it.was.set(seg || NOWHERE, w = { m: null, ver: 0 }); let same = !!w.m; if (same) for (let i = 0; i < 16; i++) if (Math.abs(w.m[i] - m[i]) > eps) { same = false; break; } if (!same) { w.ver += 1; w.m = new Float32Array(m); } const b = it.ball; return { it, m: w.m, ver: w.ver, x: m[0] * b[0] + m[4] * b[1] + m[8] * b[2] + m[12], y: m[1] * b[0] + m[5] * b[1] + m[9] * b[2] + m[13], z: m[2] * b[0] + m[6] * b[1] + m[10] * b[2] + m[14], r: b[3] * Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])) }; };
  let sets = new Map(); const standing = (seg, sc) => {
    let l = sets.get(seg); if (l) return l; l = []; const items = seg ? seg.items : sc.items;
    for (const it of items) if (throwing(it) && !(seg && it.leaf)) l.push(look(it, own(it), seg));
    // Doors: both of the places that one's between have got it, and only one of them's been put where it is now.
    if (seg) { const inv = seg.T ? back(seg.T) : null; for (const it of sc.items) if (it.leaf && throwing(it)) { const m = it.m || UNIT; l.push(look(it, it.seg === seg ? own(it) : inv ? mul(inv, m) : m, seg)); } }
    sets.set(seg, l); return l;
  };
  // Is any of what this one sees in the picture? By its corners, against the four sides of the view.
  const inPicture = (T, p, f, far, ps) => { const [a, b, c] = FACE[f]; const pts = [outof(T, ...p)]; for (const i of [-1, 1]) for (const j of [-1, 1]) pts.push(outof(T, p[0] + (c[0] + a[0] * i + b[0] * j) * far, p[1] + (c[1] + a[1] * i + b[1] * j) * far, p[2] + (c[2] + a[2] * i + b[2] * j) * far)); for (const q of ps) if (pts.every((v) => q[0] * v[0] + q[1] * v[1] + q[2] * v[2] + q[3] < 0)) return false; return true; };
  const reaches = (c, p, f, far) => { const [a, b, d] = FACE[f]; const [x, y, z] = [c.x - p[0], c.y - p[1], c.z - p[2]]; const ahead = d[0] * x + d[1] * y + d[2] * z; if (ahead < -c.r || ahead > far + c.r) return false; const w = c.r * 1.4143; return Math.abs(a[0] * x + a[1] * y + a[2] * z) < ahead + w && Math.abs(b[0] * x + b[1] * y + b[2] * z) < ahead + w; };
  const picture = (n, f, list, p, far) => {
    const [a, b, c] = FACE[f]; const [A, B] = [(far + NEAR) / (far - NEAR), -2 * far * NEAR / (far - NEAR)]; const dt = (v) => -(v[0] * p[0] + v[1] * p[1] + v[2] * p[2]); const vp = new Float32Array(16);
    for (let i = 0; i < 3; i++) { vp[i * 4] = a[i]; vp[i * 4 + 1] = b[i]; vp[i * 4 + 2] = A * c[i]; vp[i * 4 + 3] = c[i]; } vp[12] = dt(a); vp[13] = dt(b); vp[14] = A * dt(c) + B; vp[15] = dt(c);
    const [x, y] = [(n % GRID) * CELL, Math.floor(n / GRID) * CELL]; gl.viewport(x, y, CELL, CELL); gl.scissor(x, y, CELL, CELL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(bare.u.vp, false, vp); for (const q of list) outline(q.it, q.m); L.drawn += 1;
  };
  // Without its materials: all of what's solid goes in one go.
  let tex = null; const runs = (it, all) => { const k = all ? 'runs' : 'solid'; if (it[k] && it[k].n === it.batches.length && it[k].c === it.batches[it.batches.length - 1]?.count) return it[k]; const out = []; for (const b of it.batches) { const M = material(b.mat); if (!all && M.mode && !M.painted) continue; const holes = M.holes ? M.tex : null; const last = out[out.length - 1]; if (last && !holes && !last.holes && last.first + last.count === b.first) last.count += b.count; else out.push({ first: b.first, count: b.count, holes }); } tex = null; out.n = it.batches.length; out.c = it.batches[it.batches.length - 1]?.count; it[k] = out; return out; };
  const outline = (it, m, all = false) => { shape(it, bare.u, bare); gl.uniformMatrix4fv(bare.u.m, false, m); gl.uniform1f(bare.u.gone, it.gone || 0); gl.uniform1f(bare.u.cut, it.cut ?? -1e6); gated(gl, bare.u, all ? it : NOWHERE); for (const r of runs(it, all)) { if (!r.count) continue; if (r.holes && tex !== r.holes) { gl.bindTexture(gl.TEXTURE_2D, r.holes); tex = r.holes; } gl.uniform1f(bare.u.holes, r.holes ? 1 : 0); gl.drawArrays(gl.TRIANGLES, r.first, r.count); } };
  const start = () => { gl.useProgram(bare.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(bare.u.tex, 0); gl.bindTexture(gl.TEXTURE_2D, material('fog').tex); tex = null; gl.colorMask(false, false, false, false); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LESS); };

  // ── the lamps, for this frame ──
  const v4 = (n) => new Float32Array(n * 4); const X = { L: v4(NL), Lb: v4(NL), Ka: v4(NL), C: new Float32Array(NL * 3), K: v4(NL), D: v4(NL), A: v4(NL), B: new Float32Array(NL * 3), U: v4(NL), Q: new Float32Array(NL), F: v4(2 * (NL + 1)), Z: new Float32Array(2 * (NL + 1)), G: v4(NL), O: v4(NL), R: v4(NL), V4: v4(NL), on: new Float32Array(NL), O2: v4(NL), R2: v4(NL), W: v4(NG), H: v4(NG), J: v4(NG), M: new Float32Array(NG * 2) };
  let list = []; let here = null; let held = 0; let airC = [1, 1, 1]; let dark = null; // dark: how much of the dark corners there is. They fade when the card can't keep up
  // The way out of one place into another: straight there, or through one more. Nothing gets through a door that's shut.
  const ways = (from, to) => { if (!from?.links) return null; const wide = (s, p) => { const D = s.ports[p]?.door; return !D || D.k > 0.02; }; for (const p in from.links) if (from.links[p].seg === to) return wide(from, p) ? [[from, p]] : null; for (const p in from.links) { const m = from.links[p].seg; if (!wide(from, p) || !m.links) continue; for (const q in m.links) if (m.links[q].seg === to && wide(m, q)) return [[from, p], [m, q]]; } return null; };
  const opening = ([s, p], o, r, i, flip) => { const a = s.ports[p]; const [x, y, z] = outof(s.T, a.x, a.y || 0, a.z); const c = Math.cos(a.ry); const n = Math.sin(a.ry); const [nx, , nz] = turnedBy(s.T, [n, 0, c]); o.set([x, z, nz, nx], i * 4); r.set([a.w / 2 + 0.02, y, y + a.h + 0.02, 0], i * 4); };
  const L = {
    get list() { return list; }, drawn: 0, fine: 2, map,
    // Works out who's shining, and draws whatever has changed in what they can see.
    frame(sc, view, hand) {
      now += 1; L.drawn = 0; sets = new Map(); list = (sc.lights || []).filter((l) => l.i > 0); here = null;
      // The last one of the five has already faded out when the sixth gets to be nearer than it is, so nothing jumps.
      { const next = list[NL]?.d; list = list.slice(0, NL); if (next != null) list = list.map((l) => ({ ...l, key: l.key || l, i: l.i * Math.min(1, Math.max(0.001, (next - l.d) / 3)) })); }
      for (const it of sc.items) if (it.seg && !it.seg.T && !it.clip) { here = it.seg; break; } let busy = false; const open = () => { if (busy) return; busy = true; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.enable(gl.SCISSOR_TEST); start(); };
      for (const k of ['L', 'Lb', 'A', 'B', 'U', 'Q', 'G', 'Z', 'R', 'O']) X[k].fill(0); X.F.fill(-1); X.D.fill(-2); X.V4.fill(-1); let far0 = 0; const col = [0, 0, 0];
      const cast = (rec, i, seg, p, far) => {
        const T = seg?.T || null; X.F[i * 8 + 6] = T ? T[0] : 1; X.F[i * 8 + 7] = T ? -T[2] : 0; X.Z[i * 2] = NEAR; X.Z[i * 2 + 1] = far; const all = standing(seg, sc).filter((c) => Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]) < far + c.r);
        for (let f = 0; f < 6; f++) {
          if (rec.skip & (1 << f) || !inPicture(T, p, f, far, view.ps)) continue; const mine = all.filter((c) => reaches(c, p, f, far)); if (!mine.length) continue;
          let sig = Math.round(p[0] * 1000) * 31 + Math.round(p[1] * 1000) * 17 + Math.round(p[2] * 1000) * 7 + Math.round(far * 10); for (const c of mine) sig = (Math.imul(sig, 31) + c.it.uid * 1009 + c.ver) | 0;
          let n = rec.cell[f]; if (n < 0) { n = take(rec, f); rec.sig[f] = null; } if (n < 0) continue; cells[n].at = now; if (rec.sig[f] !== sig) { open(); picture(n, f, mine, p, far); rec.sig[f] = sig; } X.F[i * 8 + f] = n;
        }
      };
      const record = (key) => { let r = known.get(key); if (!r) known.set(key, r = { cell: [-1, -1, -1, -1, -1, -1], sig: [], skip: 0 }); r.at = now; return r; };
      list.forEach((l, i) => {
        const key = l.key || l; const seg = l.seg; const T = seg?.T || null; const i0 = Math.max(key.i || 0, l.i); const k = l.k || (l.tube ? 0.3 : 0.5); const spun = seg?.twist && key.x != null; const p = spun ? [key.x, key.y, key.z] : into(T, l.x, l.y, l.z); const w = outof(T, ...p); l.p = p;
        X.L.set([w[0], w[1], w[2], l.i], i * 4); X.Lb.set([l.x, l.y, l.z, l.i], i * 4); const c = l.c || [1, 1, 1]; X.C.set(c, i * 3); for (let q = 0; q < 3; q++) col[q] += c[q] * l.i; far0 += l.i; X.Q[i] = l.on || 0;
        const floor = (T ? T[13] : 0) + (l.floor ?? 0); const high = w[1] - floor;
        if (l.dir) X.D.set([...turnedBy(T, l.dir).slice(0, 3), l.dir[3]], i * 4); else if (l.hood ?? (l.tube && high > 1.2)) X.D.set([0, -1, 0, l.hood > 0 && l.hood !== true ? l.hood : l.tube ? -0.2 : 0.2], i * 4);
        // How big it is. long: a tube, along z, or along x if it's `across`. wide and tall: a window, facing the way that `dir` goes.
        const long = l.long ?? (l.tube ? 1.16 : 0); const half = long ? turnedBy(T, l.axis || (l.across ? [1, 0, 0] : [0, 0, 1])).slice(0, 3).map((v) => v * long / 2) : null; if (half) X.A.set(half, i * 4); X.A[i * 4 + 3] = l.r ?? (half ? 0.03 : 0.07);
        if (l.wide) { const d = turnedBy(T, l.face || l.dir || [0, 0, 1]); const q = Math.hypot(d[0], d[2]) || 1; X.A.set([d[2] / q * l.wide / 2, 0, -d[0] / q * l.wide / 2], i * 4); X.B.set([0, (l.tall || l.wide) / 2, 0], i * 3); X.A[i * 4 + 3] = 0; }
        // Under it there's a bright spot on the floor, and that throws some of the light back up.
        const b = l.bounce ?? (l.fill || l.moon ? 0 : 0.3); X.K.set([k, l.soft ?? (l.dir ? 0.16 : l.tube ? 1.2 : 0.45), i0, Math.max(0.3, high * high * 0.3)], i * 4); X.Ka.set([l.haze ?? k, X.K[i * 4 + 1], 0, 0], i * 4);
        if (b && high > 0.3 && high < 9 && !(l.dir && l.dir[1] > -0.3)) { const go = l.dir ? Math.min(high / -l.dir[1], 9) : 0; const d = X.D; X.U.set([w[0] + (go ? d[i * 4] * go : 0), floor, w[2] + (go ? d[i * 4 + 2] * go : 0), b / (1 + k * high * high * 0.25)], i * 4); }
        X.G.set([l.glow ?? (l.fill || l.moon ? 0 : 1), (l.air ?? (l.fill ? 0 : 1)) * (sc.env.air ?? 1) * (sc.env.fogS ?? 0.05) * 0.4, spun ? 0 : 1, l.dir ? l.tight ?? 0 : 0], i * 4);
        // Somebody else's place: only through the opening, and only inside of what can be seen through it.
        if (seg && here && seg !== here) { const way = ways(seg, here); if (way) { opening(way[0], X.O, X.R, i); const it = sc.items.find((q) => q.seg === seg && q.clip && !q.out); X.V4.set(it ? it.clip : [2, 2, 2, 2], i * 4); } else { const it = sc.items.find((q) => q.seg === seg && q.clip && !q.out); X.V4.set(it ? it.clip : [2, 2, 2, 2], i * 4); X.O.set([w[0] + 1e4, w[2], 0, 1], i * 4); X.R.set([-1, 0, 0, 0], i * 4); X.G.fill(0, i * 4, i * 4 + 2); } }
        const rec = record(key); rec.skip = l.up || w[1] - floor < 1.9 ? 0 : 2; if (l.dir && l.dir[3] > -1.5) { const e = Math.acos(Math.max(-1, Math.min(1, l.dir[3]))) + 0.96; for (let f = 0; f < 6; f++) { const q = FACE[f][2]; if (Math.acos(Math.max(-1, Math.min(1, q[0] * l.dir[0] + q[1] * l.dir[1] + q[2] * l.dir[2]))) > e) rec.skip |= 1 << f; } }
        if (l.cast ?? !l.fill) cast(rec, i, seg, p, Math.min(l.reach || 26, Math.max(2, Math.sqrt(Math.max(0, (i0 / 0.02 - 1) / k)))));
      });
      // The other lamps in the town: only how they look in the air.
      X.W.fill(0); { let s = here?.glows ? here : null; if (!s) for (const it of sc.items) if (it.seg?.glows) { s = it.seg; break; } if (s) { const it = s === here ? null : sc.items.find((q) => q.seg === s && q.clip && !q.out); s.glows.slice(0, NG).forEach((l, i) => { X.W.set([...outof(s.T, l.x, l.y, l.z), l.i], i * 4); X.H.set([l.haze ?? l.k, l.dir ? l.dir[3] + (l.tight ?? 0) : -2, l.soft ?? 0.16, l.tight ?? 0], i * 4); X.J.set(it ? it.clip : [-1, -1, -1, -1], i * 4); const f = (sc.env.air ?? 1) * (sc.env.fogS ?? 0.05) * 0.4; X.M.set([l.glow ?? 1, (l.air ?? 1) * f], i * 2); }); } }
      held = hand && (hand.cast ?? hand.i > 0.7) ? 1 : 0; if (held) { const rec = record('hand'); cast(rec, NL, here, into(here?.T, hand.x, hand.y, hand.z), 18); }
      if (busy) { gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true); }
      if (now % 300 === 0) for (const [k, r] of known) if (r.at < now - 900) { r.cell.forEach((n) => { if (n >= 0) cells[n].of = null; }); known.delete(k); }
      const top = Math.max(...col, 1e-3); airC = far0 > 0 ? col.map((v) => v / top) : [1, 1, 1]; if (hand?.i > far0) airC = [1, 1, 1]; return list;
    },
    // Everything's drawn once without its materials first, so that nothing that's behind something else has to be lit.
    first(items, vp, seen, e) { start(); gl.uniform3fv(bare.u.from, e); gl.uniformMatrix4fv(bare.u.vp, false, vp); for (const it of items) if (seen(it)) outline(it, it.m || UNIT, true); gl.colorMask(true, true, true, true); },
    lamps(u) {
      gl.uniform4fv(u.L, X.L); gl.uniform3fv(u.C, X.C); gl.uniform4fv(u.K, X.K); gl.uniform4fv(u.D, X.D); gl.uniform4fv(u.A, X.A); gl.uniform3fv(u.B, X.B); gl.uniform4fv(u.U, X.U); gl.uniform1fv(u.Q, X.Q); gl.uniform4fv(u.F, X.F); gl.uniform2fv(u.Z, X.Z);
      gl.uniform1f(u.taps, L.fine > 1 ? 4 : 2); gl.uniform1f(u.held, held); gl.uniform1i(u.sm, 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, map); gl.activeTexture(gl.TEXTURE0); L.at = undefined;
    },
    // Which of them get to what's in this place, and how.
    place(u, it) {
      const seg = it.seg || here; const bent = !!it.twist; const door = !!it.leaf; const out = !!it.out; if (L.at === seg && L.bent === bent && L.door === door && L.out === out) return; L.at = seg; L.bent = bent; L.door = door; L.out = out; gl.uniform1f(u.leaf, door ? 1.3 * (seg?.scale || 1) : 0); const { on, O2, R2 } = X; const [O, R] = [v4(NL), v4(NL)];
      list.forEach((l, i) => { const s = l.seg || here; if (l.moon && out) { on[i] = 0; return; } if (s === seg) { on[i] = 1; return; } const way = ways(s, seg); on[i] = way ? 1 + way.length : 0; if (way) { opening(way[0], O, R, i); if (way[1]) opening(way[1], O2, R2, i); } }); for (let i = list.length; i < NL; i++) on[i] = 0;
      gl.uniform1f(u.shaded, seg?.even ? 1 : 0); gl.uniform1fv(u.on, on); gl.uniform4fv(u.O, O); gl.uniform4fv(u.R, R); gl.uniform4fv(u.O2, O2); gl.uniform4fv(u.R2, R2); gl.uniform4fv(u.L, bent ? X.L : X.Lb);
    },
    // The air. It has fewer dots than the picture does when there are a lot of those (AIRW, gl.js). T: what’s been drawn.
    air(T, buf, view, sc, hand, t, noise) {
      const { p, u } = airP; const { env } = sc; const [w, h] = [buf.w, buf.h]; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, buf.a.fb); gl.viewport(0, 0, w, h); gl.useProgram(p);
      gl.uniform2f(u.px, 1 / w, 1 / h); gl.uniform2f(u.wide, view.wide[0], view.wide[1]); gl.uniform3fv(u.eye, view.e); gl.uniform3fv(u.look, view.look); gl.uniform3fv(u.rt, view.r); gl.uniform3fv(u.up, view.up); gl.uniform3f(u.hand, hand.x, hand.y, hand.z); gl.uniform1f(u.lamp, hand.i); gl.uniform1f(u.t, t);
      gl.uniform1f(u.fogK, env.fogK * (hand.flash ? 0.55 : 1)); gl.uniform1f(u.fogC, env.fogC); gl.uniform1f(u.high, env.high || 0); gl.uniform2f(u.gale, env.blow ? env.blow[0] : 0, env.blow ? env.blow[2] : 0); gl.uniform1f(u.fogS, env.fogS ?? 0.05); gl.uniform1f(u.dark, env.dark || 0); gl.uniform1f(u.steps, L.fine > 1 ? 5 : 3); { const to = L.fine > 1 ? 1 : 0; dark = dark == null ? to : Math.abs(to - dark) < 0.02 ? to : dark + Math.sign(to - dark) * 0.015; } gl.uniform1f(u.ao, dark); gl.uniform1f(u.tight, 1); gl.uniform1f(u.held, held);
      for (const [k, f] of [['L', 'uniform4fv'], ['K', 'uniform4fv'], ['D', 'uniform4fv'], ['A', 'uniform4fv'], ['G', 'uniform4fv'], ['O', 'uniform4fv'], ['R', 'uniform4fv'], ['V4', 'uniform4fv'], ['F', 'uniform4fv'], ['Z', 'uniform2fv'], ['W', 'uniform4fv'], ['H', 'uniform4fv'], ['J', 'uniform4fv'], ['M', 'uniform2fv']]) gl[f](u[k], k === 'L' ? X.Lb : k === 'K' ? X.Ka : X[k]);
      gl.uniform1i(u.z, 0); gl.uniform1i(u.nz, 1); gl.uniform1i(u.sm, 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, map); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, noise); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.z);
      gl.enableVertexAttribArray(0); for (let i = 1; i < 5; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(blurP.p); gl.uniform1i(blurP.u.s, 0); for (const [from, to, x, y] of [[buf.a, buf.b, 1 / w, 0], [buf.b, buf.a, 0, 1 / h]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.bindTexture(gl.TEXTURE_2D, from.tex); gl.uniform2f(blurP.u.px, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    },
    get airC() { return airC; },
    // Two pictures of that size, for the air.
    buffers(old, w, h) { if (old && old.w === w && old.h === h) return old; if (old) for (const q of [old.a, old.b]) { gl.deleteTexture(q.tex); gl.deleteFramebuffer(q.fb); } gl.activeTexture(gl.TEXTURE0); const one = () => { const tex2 = texture(w, h, gl.RGBA, gl.UNSIGNED_BYTE); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex2, 0); return { tex: tex2, fb: f }; }; return { w, h, a: one(), b: one() }; },
    // A photograph has to have the air in it, too.
    both(T, buf, to) { bothP ||= build(gl, PV, BOTH, ['p']); gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.viewport(0, 0, to.w, to.h); gl.disable(gl.DEPTH_TEST); gl.useProgram(bothP.p); gl.uniform1i(bothP.u.s, 0); gl.uniform1i(bothP.u.ar, 1); gl.uniform3fv(bothP.u.airC, airC); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, buf.a.tex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
  return L;
}

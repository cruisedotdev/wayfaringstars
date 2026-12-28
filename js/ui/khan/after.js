// What's done with the picture once it's been drawn, and before it's dots (Agnes Khan; gl.js). Only on High (light.js: level).
//
//   parts(gl, build) → the shaders, for gl.js to make ahead of time
//   after(gl, { build, tri }) → { bloom(view, w, h) → texture, wet(view, C, w, h) → texture }, or it throws, and then there's none of it
//
// bloom: lamps, lanterns and screens shine a little on what's around them, if they're brighter than white. What's only lit by them never is (gl.js). It needs a picture that can be brighter than white (gl.js: hdr).
// wet: what a smooth floor shows of the things that are standing on it. Only what's already in the picture can be seen in there, so it fades out toward the edges. gl.js says which floors (a whole number on top of
// what's in alpha: 1 for a little, 3 for a lot). What it shows takes the place of the floor's own color (alpha: how much of it), so something dark can be seen in there, too.
// Neither of them's got anything random in it, or anything from the frame before, so they're as calm as the rest once they're dots.
const PV = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const HEAD = 'precision highp float;precision highp sampler2D;varying vec2 u;uniform sampler2D s;';
// Only what's over white, and four looks at it, so that nothing small blinks when she moves.
const OVER = `${HEAD}uniform vec2 px;vec3 over(vec2 q){vec3 c=min(texture2D(s,q).rgb,vec3(6.));float v=max(c.r,max(c.g,c.b));return c*max(0.,v-1.)/max(v,.001);}
void main(){gl_FragColor=vec4((over(u+px*vec2(.5,.5))+over(u+px*vec2(-.5,.5))+over(u+px*vec2(.5,-.5))+over(u-px*.5))*.25,1.);}`;
const SOFT = `${HEAD}uniform vec2 k;void main(){vec3 a=texture2D(s,u).rgb*.227;for(int i=0;i<2;i++){vec2 o=k*(i==0?1.385:3.231);float w=i==0?.316:.0703;a+=(texture2D(s,u+o).rgb+texture2D(s,u-o).rgb)*w;}gl_FragColor=vec4(a,1.);}`;
const WET = `${HEAD}uniform sampler2D z;uniform vec2 wide;uniform vec3 look,rt,up;
float far(vec2 q){return .0700377/(1.0005385-texture2D(z,q).r);}
void main(){gl_FragColor=vec4(0.);float a=texture2D(s,u).a;if(a<1.)return;float dz=far(u);if(dz>20.)return;
 vec3 V=look+rt*(wide.x*(u.x*2.-1.))+up*(wide.y*(u.y*2.-1.)),p=V*dz;V=normalize(V);vec3 r=vec3(V.x,-V.y,V.z);
 // Along the ray, and farther each time. Then between the last two, to find out where exactly.
 float t=.04+.012*dz,was=0.,on=0.;vec2 q=u;
 for(int i=0;i<22;i++){vec3 x=p+r*t;float d=dot(x,look);if(d<.1)break;q=vec2(dot(x,rt),dot(x,up))/(d*wide)*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;float e=d-far(q);if(e>.01&&e<.12+t*.3){on=1.;break;}was=t;t=t*1.24+.02;}
 if(on<.5)return;float lo=was,hi=t;for(int i=0;i<4;i++){float m=(lo+hi)*.5;vec3 x=p+r*m;float d=dot(x,look);vec2 y=vec2(dot(x,rt),dot(x,up))/(d*wide)*.5+.5;if(d-far(y)>.01){hi=m;q=y;}else lo=m;}
 // The farther off it is, the longer it's drawn out, up and down.
 float l=min(.004+.012*hi,.05);vec3 c=vec3(0.);for(int i=0;i<5;i++)c+=min(texture2D(s,q+vec2(0.,l*(float(i)-2.)*.5)).rgb,vec3(2.));
 vec2 h=min(q,1.-q);float edge=smoothstep(0.,.08,h.x)*smoothstep(0.,.1,h.y);float f=.3+.7*pow(1.-clamp(-V.y,0.,1.),3.);
 float k=edge*f*(1.-smoothstep(12.,20.,dz))*(.25+.25*floor(a));gl_FragColor=vec4(c*.2*k,k);}`;

export const parts = (gl, build) => [build(gl, PV, OVER, ['p']), build(gl, PV, SOFT, ['p']), build(gl, PV, WET, ['p'])];
export function after(gl, { build, tri }) {
  const HALF = gl.getExtension('OES_texture_half_float')?.HALF_FLOAT_OES; if (!HALF || !gl.getExtension('OES_texture_half_float_linear') || !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('nothing’s brighter than white here');
  const [over, soft, wetP] = parts(gl, build);
  const sheet = () => ({ w: 0, h: 0, tex: gl.createTexture(), fb: gl.createFramebuffer() });
  const size = (T, w, h) => {
    if (T.w === w && T.h === h) return; T.w = w; T.h = h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, HALF, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tex, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no room for what’s bright');
  };
  const [a, b, wet] = [sheet(), sheet(), sheet()]; size(a, 4, 4);
  const go = (P, to, from) => { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.viewport(0, 0, to.w, to.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.tex); gl.uniform1i(P.u.s, 0); };
  const draw = () => { gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return {
    HALF,
    bloom(view, w, h) {
      size(a, w, h); size(b, w, h); go(over, a, view); gl.uniform2f(over.u.px, 1 / w, 1 / h); draw();
      for (const k of [1, 2.2]) { go(soft, b, a); gl.uniform2f(soft.u.k, k / w, 0); draw(); go(soft, a, b); gl.uniform2f(soft.u.k, 0, k / h); draw(); }
      return a.tex;
    },
    wet(view, C, w, h) {
      size(wet, w, h); go(wetP, wet, view); const { u } = wetP; gl.uniform1i(u.z, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, view.z); gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(u.wide, C.wide[0], C.wide[1]); gl.uniform3fv(u.look, C.look); gl.uniform3fv(u.rt, C.r); gl.uniform3fv(u.up, C.up); draw(); return wet.tex;
    },
  };
}

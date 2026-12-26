// The end of the last night, when it's gone wrong (Agnes Khan's horror; docs/khan/HORROR16.md): what's left of her room, and the light that it's in.
// She stands at the edge of the floor and she can look anywhere, and she can't leave. They read back to her what she gave them, and what she got wrong.
// What she gave them goes out past her, one thing at a time, and it's the only way to tell how big the rest is.
//
//   goneWidget(io, spec)   spec: { lines, given, room, look, bot, fallback }   lines: [{ who, text, item }], who: 'darley', 'godolphin' or 'byerley'. item: what goes out while it's said (given.js)
//   goneText(io, spec)     the same thing without 3D
//   → null, on a black page
//
// The room's drawn by gl.js, and it's the same room as always with a piece of it missing (rest). The light's a program of its own (LIGHT), in front of which the room
// stands: it's worked out at half the size, and what the room covers is cut out of it (MASK). At first there's hardly anything in it.
// What's in the light is a surface (hull, HULL): part of a ring that's ten kilometers across and two thick, in long folds that lie over each other, with ribs across them every
// nine meters. She's a few hundred meters off of it, so she never gets more than one of its edges. It turns until it's got the side with her on it, and then it stops.
import { h, win, btn, clear, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { still } from './shimmer.js';
import { mat4, Mesh } from './gl.js';
import { mesh, dorm, kitchen } from './places.js';
import { at } from './models.js';
import { block, noise } from './shape.js';
import { things } from './given.js';
import { clamp, ease, gentle, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, loud } from './view.js';

const mix = (a, b, t) => a + (b - a) * t; const span = (t, a, b) => ease((t - a) / (b - a));

// ───────────────────────── what's left of the room ─────────────────────────
// edge: how far the floor goes, in the middle. z: where she stands. drop: what hung over the part that's gone, [x0, x1, y0, y1, z0, z1].
const ROOM = {
  dorm: { make: dorm, W: 2.15, H: 2.5, Z0: -2.7, edge: -0.12, z: -0.56, drop: [[-0.4, 0.4, 0.8, 2.499, -0.5, 0.8]] },
  kitchen: { make: kitchen, W: 2.4, H: 2.4, Z0: -2.5, edge: 0.2, z: -0.24, drop: [[-0.5, 0.5, 0.8, 2.399, -0.3, 0.9]] },
};
// How far it still goes at x, y. The walls reach out a little further than the floor does, and the ceiling's gone from over her head.
const edgeOf = (R) => (x, y) => {
  const side = clamp((Math.abs(x) / R.W - 0.55) / 0.45, 0, 1); const up = clamp((y - R.H + 0.5) / 0.5, 0, 1); const rag = Math.abs(noise(x * 2.6 + 9, y * 2.1 + 4, 3) - 0.5) * 0.5 + (noise(x * 8 + 2, y * 8, 5) - 0.5) * 0.13 + (noise(x * 23, y * 23, 7) - 0.5) * 0.04;
  return R.edge + 0.34 * side * side * (1 - 0.6 * up) - 0.62 * up * (1 - 0.6 * side) + rag - 0.12;
};
// Every triangle of a place, up to that edge. The big ones are cut small first where the edge goes through them.
function rest(kind, look) {
  const R = ROOM[kind]; const E = edgeOf(R); const out = mesh(); const fake = { mesh: (m, o = {}) => ({ on: true, m: null, src: m, batches: [], ...o }), warm() {}, free() {} };
  const place = R.make(fake, look); const S = 9; const lo = R.edge - 1.15; const hi = R.edge + 0.85;
  const put = (l, a, b, c) => { for (const v of [a, b, c]) for (let i = 0; i < S; i++) l.push(v[i]); };
  const half = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t); const over = (v) => v[2] - E(v[0], v[1]);
  const cut = (l, a, b, c, n) => {
    const z0 = Math.min(a[2], b[2], c[2]); const z1 = Math.max(a[2], b[2], c[2]); if (z1 < lo) { put(l, a, b, c); return; } if (z0 > hi) return;
    const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); const d = [len(a, b), len(b, c), len(c, a)]; const k = d.indexOf(Math.max(...d));
    const P = [a, b, c]; const o = P.map(over); const near = d[k] * 0.75 + 0.06; if (o.every((v) => v < -near)) { put(l, a, b, c); return; } if (o.every((v) => v > near)) return;
    if (n < 16 && d[k] > 0.09) { if (k === 0) { const m = half(a, b); cut(l, a, m, c, n + 1); cut(l, m, b, c, n + 1); } else if (k === 1) { const m = half(b, c); cut(l, a, b, m, n + 1); cut(l, a, m, c, n + 1); } else { const m = half(c, a); cut(l, a, b, m, n + 1); cut(l, m, b, c, n + 1); } return; }
    const keep = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; if (o[i] <= 0) keep.push(P[i]); if ((o[i] <= 0) !== (o[j] <= 0)) keep.push(half(P[i], P[j], o[i] / (o[i] - o[j]))); }
    for (let i = 2; i < keep.length; i++) put(l, keep[0], keep[i - 1], keep[i]);
  };
  for (const it of place.items) {
    if (!it.src || it.on === false || it.decal || it.flat) continue; const M = it.m; const turn = (p, o, w) => (M ? [0, 1, 2].map((i) => M[i] * p[o] + M[4 + i] * p[o + 1] + M[8 + i] * p[o + 2] + w * M[12 + i]) : [p[o], p[o + 1], p[o + 2]]);
    for (const [mat, src] of it.src.parts) {
      const l = out.list(mat);
      for (let i = 0; i + S * 3 <= src.length; i += S * 3) { const v = [0, 1, 2].map((j) => { const o = i + j * S; return [...turn(src, o, 1), ...turn(src, o + 3, 0), src[o + 6], src[o + 7], src[o + 8]]; }); const m = [0, 1, 2].map((j) => (v[0][j] + v[1][j] + v[2][j]) / 3); if (R.drop.some((q) => m[0] > q[0] && m[0] < q[1] && m[1] > q[2] && m[1] < q[3] && m[2] > q[4] && m[2] < q[5])) continue; cut(l, v[0], v[1], v[2], 0); }
    }
  }
  // What was under the floor and over the ceiling, and it's broken off, too. And another skin around the outside of it, so there's nothing to see through.
  const b = (mat, x, y, z0, z1, w, t, i) => { const l = z1 - z0; if (l < 0.05) return; block(out, mat, at(x, y, (z0 + z1) / 2, (noise(i, 3, 1) - 0.5) * 0.02, (noise(i, 5, 1) - 0.5) * 0.015), w, t, l, { sh: 0.7 + 0.5 * noise(i, 9, 2) }); };
  const n = Math.round(R.W * 2 / 0.43); for (let i = 0; i <= n; i++) { const x = mix(-R.W + 0.06, R.W - 0.06, i / n); const f = E(x, 0); const c = E(x, R.H); b('wood', x, -0.15, R.Z0, f + 0.03 + 0.42 * noise(i * 1.7, 1, 4) ** 2, 0.055, 0.19, i); b('wood', x, R.H + 0.12, R.Z0, c + 0.05 + 0.6 * noise(i * 1.3, 2, 4) ** 2, 0.055, 0.17, i + 40); }
  const w = 0.115; const planks = Math.floor(R.W * 2 / w); for (let i = 0; i < planks; i++) { const x = -R.W + (i + 0.5) * w; b('floor', x, -0.032, R.Z0, E(x, 0) + 0.015 + 0.2 * noise(i * 0.9, 7, 4) ** 2, w - 0.004, 0.05, i + 90); b('floor', x, R.H + 0.024, R.Z0, E(x, R.H) + 0.02 + 0.14 * noise(i * 1.1, 8, 4) ** 2, w - 0.01, 0.03, i + 190); }
  for (const s of [-1, 1]) { const rows = 21; const hgt = R.H / rows; for (let i = 0; i < rows; i++) { const y = (i + 0.5) * hgt; b('wood', s * (R.W + 0.024), y, R.Z0, E(s * R.W, y) + 0.01 + 0.13 * noise(i * 1.2, 6 + s, 4) ** 2, 0.03, hgt - 0.006, i + 300 + s * 50); } }
  out.box('gray', 0, R.H / 2, R.Z0 - 0.03, R.W * 2, R.H, 0.04, { faces: 's', sh: 0.5 });
  return { mesh: out, place, R };
}

// ───────────────────────── what's in it ─────────────────────────
// A ring: R from its middle to the middle of what it's made of, and rho from there to the outside. Its folds run along it and slowly around it, and each lies over the next one.
const RING = { R: 5200, rho: 900, folds: 15, high: 150, crest: 0.8, rib: 9 };
function spot(th, ph) {
  const { R, rho, folds, high, crest: c, rib } = RING; const pp = ph + 2.4 * th + 0.22 * Math.sin(2.1 * th + 1); let f = folds * pp / 6.283185 + 0.10 * Math.sin(5 * th + 3 * Math.sin(pp)); const n = Math.floor(f); f -= n;
  const am = high * (0.62 + 0.38 * Math.sin(n * 2.4 + 9 * th + 0.7)) * (0.97 + 0.05 * Math.abs(Math.sin(Math.PI * (R * th / rib / 9 + 0.1 * Math.sin(ph * 3 + n * 1.7) + n * 0.041)))); const up = f < c;
  const tall = up ? ease(f / c) ** 0.8 : 1 - ease((f - c) / (1 - c)); const lean = 1.5 * ease((f - 0.35) / (c - 0.35)) * (up ? 1 : 1 - ease((f - c) / (1 - c))); const r = rho * (1 + 0.13 * Math.sin(2 * ph + th * 1.7)) + am * tall; const p2 = ph + lean * am / rho; const x = R + r * Math.cos(p2);
  return [x * Math.cos(th), r * Math.sin(p2), x * Math.sin(th), f + n, tall];
}
// Only the part of it that she could get to see. There are more corners where it's near her.
function hull() {
  const [A, B] = [250, 136]; const S = 10; const v = new Float32Array((A + 1) * (B + 1) * S); const i = new Uint16Array(A * B * 6); let o = 0;
  for (let a = 0; a <= A; a++) { const x = a / A * 2 - 1; const th = 0.12 + x * (0.42 + 1.1 * x * x); for (let b = 0; b <= B; b++) { const ph = -0.35 + 3.5 * b / B; const p = spot(th, ph); const q = spot(th + 2e-3, ph); const w = spot(th, ph + 2e-3); const [s, t] = [q, w].map((z) => [z[0] - p[0], z[1] - p[1], z[2] - p[2]]); const n = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; const l = Math.hypot(...n) || 1; v.set([p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, RING.R * th / RING.rib, ph, p[3], p[4]], o); o += S; } }
  // What never faces her, however it's turned, doesn't have to be drawn.
  const eyes = []; for (let k = 0; k <= 15; k++) for (const more of [0, 260]) { const w = when(k * 4); w.gap += more; const { m, c } = beside(w); const e = [0.1 - c[0], 1.5 - c[1], -0.56 - c[2]]; eyes.push([0, 1, 2].map((j) => m[j * 3] * e[0] + m[j * 3 + 1] * e[1] + m[j * 3 + 2] * e[2])); }
  const seen = new Uint8Array((A + 1) * (B + 1)); for (let k = 0; k < seen.length; k++) { const q = k * S; for (const e of eyes) { const [x, y, z] = [e[0] - v[q], e[1] - v[q + 1], e[2] - v[q + 2]]; if (v[q + 3] * x + v[q + 4] * y + v[q + 5] * z > -0.06 * Math.hypot(x, y, z)) { seen[k] = 1; break; } } }
  o = 0; for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const k = a * (B + 1) + b; if (seen[k] + seen[k + 1] + seen[k + B + 1] + seen[k + B + 2] === 0) continue; i.set([k, k + 1, k + B + 2, k, k + B + 2, k + B + 1], o); o += 6; } return { v, i: i.slice(0, o) };
}
// How it lies, seen from her: gap is how far off it she is, ph and th on which side of it, and az, dip and roll which way she's facing. → m, c: it's turned by m and then moved by c
function beside({ gap, ph, th, az, dip, roll }) {
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }; const sum = (...q) => [0, 1, 2].map((i) => q.reduce((t, [k, v]) => t + k * v[i], 0));
  const [c, s] = [Math.cos(th), Math.sin(th)]; const n = [Math.cos(ph) * c, Math.sin(ph), Math.cos(ph) * s]; const t = [-s, 0, c]; const b = cross(t, n); const r = RING.rho + gap; const x = RING.R + r * Math.cos(ph); const e = [x * c, r * Math.sin(ph), x * s];
  const f = unit(sum([Math.cos(az) * Math.cos(dip), t], [Math.sin(az) * Math.cos(dip), b], [-Math.sin(dip), n])); let rt = unit(cross(f, n)); let up = cross(rt, f); [rt, up] = [sum([Math.cos(roll), rt], [Math.sin(roll), up]), sum([Math.cos(roll), up], [-Math.sin(roll), rt])];
  // She's facing +z here, so what's to her right is -x.
  const M = [rt.map((v) => -v), up, f]; return { m: new Float32Array([0, 1, 2].flatMap((i) => M.map((q) => q[i]))), c: M.map((q, i) => [0.1, 1.5, -0.56][i] - q[0] * e[0] - q[1] * e[1] - q[2] * e[2]) };
}
// Another piece of the dormitory, a long way out: two floors of one end of it, with the roof on, and the rest's gone. It's 26 meters long.
function wreck() {
  const v = []; const i = []; const face = (a, b, c, d, sh) => { const u = [0, 1, 2].map((k) => b[k] - a[k]); const w = [0, 1, 2].map((k) => d[k] - a[k]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; const k = v.length / 10; for (const p of [a, b, c, d]) v.push(...p, n[0] / l, n[1] / l, n[2] / l, sh, 0, 0, 1); i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const box = (x0, x1, y0, y1, z0, z1, sh) => { face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], sh); face([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], sh); face([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], sh); face([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], sh); face([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], sh * 1.2); face([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], sh * 0.4); };
  box(-13, 11.2, -3, 0, -4, 4, 1.15); box(-13, 8.4, 0.2, 3, -4, 4, 1.15); box(-13.1, 11.9, -3.5, -3, -4.1, 4.1, 0.2); box(-13.1, 9.3, 0, 0.2, -4.1, 4.1, 0.25); for (let k = 0; k < 7; k++) { const x = -11.4 + k * 3.2; for (const y of [-2.1, 0.95]) for (const s of [-1, 1]) if (x < (y > 0 ? 7 : 10)) box(x - 0.75, x + 0.75, y, y + 1.35, s * 4.05 - 0.03, s * 4.05 + 0.03, 0.04); }
  for (const s of [-1, 1]) face([-13.6, 3, s * 4.7], [6.6, 3, s * 4.7], [5.2, 5.6, 0], [-13.6, 5.6, 0], 1.4); face([-13, 3, -4], [-13, 3, 4], [-13, 5.5, 0], [-13, 5.5, 0], 0.5); for (let k = 0; k < 6; k++) box(8, 12 + 1.7 * noise(k * 3, 1, 9), -3.4, -3.1, -3.6 + k * 1.4, -3.4 + k * 1.4, 0.15); return { v: new Float32Array(v), i: new Uint16Array(i) };
}

// ───────────────────────── the light ─────────────────────────
const QUAD = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
// What it's made of, by direction: big parts, how they're lit, fine ribs, and a number that shifts them. Worked out once, into six pictures.
const MADE = `precision highp float;varying vec2 u;uniform vec3 X,Y,Z;
float gy(vec3 p){return dot(sin(p),cos(p.yzx));}
float big(vec3 d){vec3 w=d+.07*vec3(gy(d*5.+2.),gy(d*5.+4.),gy(d*5.+6.));return gy(w*6.4+vec3(0.,.3,3.))+.26*gy(w*15.+5.)+.10*gy(d*39.);}
void main(){vec3 d=normalize(Z+X*(u.x*2.-1.)+Y*(u.y*2.-1.));float a=big(d),b=big(normalize(d+vec3(.035,.07,.02)));vec3 w=d+.10*vec3(gy(d*6.+2.),gy(d*6.+4.),gy(d*6.+6.));
 float on=smoothstep(-.1,.7,gy(d*3.7+1.));float c=.5+.30*sin(gy(w*5.)*30.+gy(w*15.)*3.)*on+.12*gy(w*53.);
 gl_FragColor=vec4(.5+.2*a,clamp(.5+.5*(a-b),0.,1.),clamp(c,0.,1.),clamp(.5+.28*gy(w*3.1+7.)+.1*gy(w*11.),0.,1.));}`;
const LIGHT = `precision highp float;varying vec2 u;uniform samplerCube mp;uniform vec3 ahead,right,up,F;uniform mat3 Q;uniform vec2 wide;uniform float tw,hz,deep,veil,go,rib,soft;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ign(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}
float s0;
float near(vec3 p,out float lit){vec3 q=Q*(p-F);float l=length(q)+1.;vec3 d=q/l;float L=log(l/200.);float a=tw*L;d.xz*=R(a);d.xy*=R(a*.6+.2);vec4 m=textureCube(mp,d);float seg=sin(L*4.+m.a*8.),fine=sin(L*47.+m.a*21.+m.b*2.);
 lit=.5+1.7*(m.g-.5)+.7*(m.b-.5)*rib+.15*fine*rib;return smoothstep(.5,.9,(m.r-.5)*5.+.3*seg+.08*fine)*smoothstep(130.,330.,s0);}
float beyond(vec3 p,out float lit){vec3 q=Q*(p-F)+vec3(300.,-900.,400.);float l=length(q)+1.;vec3 d=(q/l).zxy;float L=log(l/200.);d.xz*=R(-tw*.7*L);vec4 m=textureCube(mp,d);float fine=sin(L*31.+m.a*17.);lit=.5+1.6*(m.g-.5)+.5*(m.b-.5)*rib+.12*fine*rib;return smoothstep(.1,.9,(m.r-.5)*5.+.2*fine);}
float sheet(vec3 d,float a,vec3 k,float w){d.xz*=R(a);vec4 m=textureCube(mp,d*k);return smoothstep(.5-w,.5+w,m.r*.7+m.a*.3);}
void main(){vec3 rd=normalize(ahead+right*((u.x*2.-1.)*wide.x)+up*((u.y*2.-1.)*wide.y));float T=1.,V=0.,j=ign(gl_FragCoord.xy),lit;
 if(veil>.01){float a=.5*veil*sheet(rd,go*.030+1.,vec3(1.,.5,1.),.16);V+=T*a*.72;T*=1.-a;a=.45*veil*sheet(rd,-go*.011+2.4,vec3(1.,.7,1.),.12);V+=T*a*.84;T*=1.-a;}
 float s=70.;if(soft>.01)for(int i=0;i<29;i++){float ds=s*.092;vec3 p=rd*(s+ds*j);s0=s;float d=near(p,lit)*soft;if(d>.005){float z=1.-exp(-(s-60.)/hz);float c=mix(.08+.8*clamp(lit,0.,1.2),1.,z);float a=1.-exp(-d*ds*.04);V+=T*a*c;T*=1.-a;}s+=ds;if(T<.03)break;}
 if(T>.02){s=700.;for(int i=0;i<10;i++){float ds=s*.13;vec3 p=rd*(s+ds*j);float d=beyond(p,lit);float z=1.-exp(-(s-300.)/(hz*3.6));float a=1.-exp(-d*ds*.006);V+=T*a*mix(.1+.8*clamp(lit,0.,1.2),1.,z);T*=1.-a;s+=ds;}}
 gl_FragColor=vec4(mix(1.,V+T,deep),0.,0.,1.);}`;
// n: which way it faces. a: how far along it and around it that is, which fold, and how high up on the fold. plain: it's only one shade (what's left of the dormitory).
const HULLV = `attribute vec3 p,n;attribute vec4 a;uniform mat4 vp;uniform mat3 m;uniform vec3 c;varying vec3 P,N;varying vec4 A;uniform vec3 e;void main(){P=m*p+c;N=m*n;A=a;gl_Position=vp*vec4(P+e,1.);}`;
const HULL = `precision highp float;varying vec3 P,N;varying vec4 A;uniform float foc,deep,h0,hz,plain;
float rib(float u,float w){float f=1.-smoothstep(.3,.75,w),d=abs(fract(u)-.5)*2.;return mix(.62,smoothstep(.1-w*.5,.55+w*.5,d),f);}
void main(){float d=length(P);vec3 n=normalize(N);float nd=dot(n,P)/d;float lam=clamp(sign(-nd)*dot(n,vec3(.614,.767,-.205)),0.,1.),c;
 if(plain>.5)c=A.x*(.72+.28*lam);
 else{float k=floor(A.z),f=A.z-k,u=A.x+.9*sin(A.y*3.+k*1.7)+k*.37+f*3.,w=d/foc/${(9).toFixed(1)}/max(.2,abs(nd)),v=u/9.;
  float big=1.-(1.-smoothstep(0.,.16+w/9.,abs(fract(v)-.5)*2.))*(1.-smoothstep(.3,.8,w/9.))*.9;
  float ao=.06+.94*smoothstep(-.02,.7,A.w)*(1.-.75*smoothstep(.8,1.,f));c=(.14+.66*lam)*ao*(.4+.6*rib(u,w*1.3))*(.35+.65*big);}
 c=mix(1.,c,exp(-max(d-h0,0.)/hz));gl_FragColor=vec4(1.-(1.-c)*deep,0.,0.,1.);}`;
const FLAT = 'attribute vec3 p;uniform mat4 vp,m;void main(){gl_Position=vp*m*vec4(p,1.);}';
const BLUR = `precision mediump float;varying vec2 u;uniform sampler2D s;uniform vec2 k;void main(){float a=0.,n=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)*.07);a+=w*texture2D(s,u+k*float(i)).r;n+=w;}gl_FragColor=vec4(a/n,0.,0.,1.);}`;
// eat: how much of the room it goes over at the edges. all: everything's as light as it gets.
const DOTS = `precision highp float;varying vec2 u;uniform sampler2D li,ma,so,hu;uniform vec2 r;uniform float eat,all,dim,show;
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bay(vec2 a){return b2(.25*a)*.0625+b2(.5*a)*.25+b2(a);}
void main(){float v=texture2D(li,u).r;vec4 q=texture2D(hu,u);float m=texture2D(ma,u).r;float th=bay(floor(u*r))+.008;v=q.a>.5?q.r*mix(min(v,1.),1.,show):v;v=mix(v,1.1,all);
 if(m>.5){float o=1.-texture2D(so,u).r;if(o*o*eat+all*all*1.2<=th)discard;v=1.1;}
 gl_FragColor=vec4(vec3(step(th,v)*step(th,dim)),1.);}`;

function light(gl) {
  const make = (vs, fs, names = ['p']) => { const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || 'shader'); return o; }; const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link'); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const A = { made: make(QUAD, MADE), light: make(QUAD, LIGHT), mask: make(FLAT, 'precision mediump float;void main(){gl_FragColor=vec4(1.);}'), blur: make(QUAD, BLUR), dots: make(QUAD, DOTS), hull: make(HULLV, HULL, ['p', 'n', 'a']) };
  const tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const only = () => { for (let i = 1; i < 5; i++) gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(0); }; const full = () => { gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const film = () => ({ w: 0, h: 0, t: gl.createTexture(), f: gl.createFramebuffer() }); const fit = (T, w, hh, how) => { if (T.w === w && T.h === hh) return; Object.assign(T, { w, h: hh }); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, how], [gl.TEXTURE_MAG_FILTER, how], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.t, 0); };
  const on = (T) => { gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.viewport(0, 0, T.w, T.h); }; const tex = (i, t, l, k = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(k, t); gl.uniform1i(l, i); };
  const li = film(); const hu = film(); const deepth = gl.createRenderbuffer(); const things3 = [hull(), wreck()].map(({ v, i }) => { const T = { vb: gl.createBuffer(), ib: gl.createBuffer(), n: i.length }; gl.bindBuffer(gl.ARRAY_BUFFER, T.vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, T.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW); return T; }); const ma = film(); const b1 = film(); const b2 = film(); const cube = gl.createTexture();
  { const N = 256; const C = gl.TEXTURE_CUBE_MAP; const P = gl.TEXTURE_CUBE_MAP_POSITIVE_X; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(C, cube); for (let i = 0; i < 6; i++) gl.texImage2D(P + i, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(C, a, b);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, N, N); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(A.made.p); only(); const D = [[[0, 0, -1], [0, -1, 0], [1, 0, 0]], [[0, 0, 1], [0, -1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[1, 0, 0], [0, -1, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]];
    D.forEach(([x, y, z], i) => { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, P + i, cube, 0); gl.uniform3fv(A.made.u.X, x); gl.uniform3fv(A.made.u.Y, y); gl.uniform3fv(A.made.u.Z, z); full(); }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  const ID = mat4.at();
  // items: what stands in front of it. cam: her eyes. w: where everything is (when).
  return Object.assign((items, cam, size, w) => {
    const [W, H] = [size.w, size.h]; const cp = Math.cos(cam.pitch); const ahead = [Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), -Math.cos(cam.yaw) * cp]; let r = [Math.cos(cam.yaw), 0, Math.sin(cam.yaw)]; const z = ahead.map((v) => -v); let up = [z[1] * r[2] - z[2] * r[1], z[2] * r[0] - z[0] * r[2], z[0] * r[1] - z[1] * r[0]]; if (cam.roll) { const [c, s] = [Math.cos(cam.roll), Math.sin(cam.roll)]; const q = r; r = q.map((v, i) => v * c + up[i] * s); up = up.map((v, i) => v * c - q[i] * s); }
    const f = 1 / Math.tan((cam.fov || 1.12) / 2); const e = [cam.x, cam.y, cam.z]; const dt = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
    const lens = (n, far) => mat4.mul(new Float32Array([f * H / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + n) / (n - far), -1, 0, 0, 2 * far * n / (n - far), 0]), new Float32Array([r[0], up[0], z[0], 0, r[1], up[1], z[1], 0, r[2], up[2], z[2], 0, dt(r), dt(up), dt(z), 1])); const vp = lens(0.07, 130);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.colorMask(true, true, true, true); gl.disable(gl.SCISSOR_TEST); only();
    { const k = Math.min(0.5, (w.soft > 0.01 ? 320 : 208) / W); fit(li, Math.round(W * k), Math.round(H * k), gl.LINEAR); } fit(ma, W, H, gl.LINEAR); fit(b1, W >> 3, H >> 3, gl.LINEAR); fit(b2, W >> 3, H >> 3, gl.LINEAR);
    { const { p, u } = A.light; on(li); gl.useProgram(p); tex(0, cube, u.mp, gl.TEXTURE_CUBE_MAP); gl.uniform3fv(u.ahead, ahead); gl.uniform3fv(u.right, r); gl.uniform3fv(u.up, up); gl.uniform2f(u.wide, W / H / f, 1 / f); gl.uniform3fv(u.F, w.F); gl.uniformMatrix3fv(u.Q, false, turned(w.spin, w.tip)); for (const k of ['tw', 'hz', 'deep', 'veil', 'go', 'rib', 'soft']) gl.uniform1f(u[k], w[k]); full(); }
    if (hu.w !== W || hu.h !== H) { fit(hu, W, H, gl.NEAREST); gl.bindRenderbuffer(gl.RENDERBUFFER, deepth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, deepth); }
    { const { p, u } = A.hull; on(hu); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(p); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.uniformMatrix4fv(u.vp, false, lens(16, 9000)); gl.uniform1f(u.foc, H / 2 * f); gl.uniform1f(u.h0, w.h0); gl.uniform1f(u.hz, w.far); gl.uniform1f(u.deep, w.show); gl.uniform3fv(u.e, e);
      const put = (T, m, c, plain) => { gl.bindBuffer(gl.ARRAY_BUFFER, T.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, T.ib); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24); gl.uniformMatrix3fv(u.m, false, m); gl.uniform3fv(u.c, c.map((v, i) => v - e[i])); gl.uniform1f(u.plain, plain); gl.drawElements(gl.TRIANGLES, T.n, gl.UNSIGNED_SHORT, 0); };
      { const b = beside(w); put(things3[0], b.m, b.c, 0); } for (const q of w.pieces) put(things3[1], q.m, q.c, 1); gl.disable(gl.DEPTH_TEST); only(); }
    { const { p, u } = A.mask; on(ma); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p); gl.uniformMatrix4fv(u.vp, false, vp); for (const it of items) if (it.on !== false && it.vb) { gl.uniformMatrix4fv(u.m, false, it.m || ID); gl.bindBuffer(gl.ARRAY_BUFFER, it.vb); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.drawArrays(gl.TRIANGLES, 0, it.count); } }
    { const { p, u } = A.blur; gl.useProgram(p); on(b1); tex(0, ma.t, u.s); gl.uniform2f(u.k, 1 / b1.w, 0); full(); on(b2); tex(0, b1.t, u.s); gl.uniform2f(u.k, 0, 1 / b1.h); full(); }
    { const { p, u } = A.dots; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(p); tex(0, li.t, u.li); tex(1, ma.t, u.ma); tex(2, b2.t, u.so); tex(3, hu.t, u.hu); gl.uniform2f(u.r, W, H); gl.uniform1f(u.eat, w.eat); gl.uniform1f(u.all, w.all); gl.uniform1f(u.dim, w.dim); gl.uniform1f(u.show, w.show); full(); gl.activeTexture(gl.TEXTURE0); }
  }, { tris: things3.map((T) => T.n / 3) });
}

// Turned around itself by a, and tipped by b.
const turned = (a, b) => { const [c, s, d, e] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; return new Float32Array([c, s * e, -s * d, 0, d, e, s, -c * e, c * d]); };
// Where all of it is. t: seconds, and all: how long the whole thing takes. For the first few seconds there are only thin sheets that go by, and everything behind them's nearly white.
// After that there's an edge, and from about the twenty-fifth second on it's plain that there's only one thing out there. It's turned as far as it's going to when there are still a few seconds left.
export const when = (t, all = 60) => {
  const u = t / all; const k = ease((t - 2) / (all * 0.87 - 2)); const c = ease((t - 5) / 25); const far = 950 * Math.exp(-1.25 * k);
  const s = still() ? 30 : t; const q = s / 60; const piece = (x, y, z, a, b) => ({ m: turned(a, b), c: [-x * z, y * z, z] });
  return {
    F: [0.28 * far, -0.80 * far, -0.53 * far], tw: 1.9 - 0.75 * k, hz: 520, spin: 1 + 0.6 * k, tip: -0.1 * k, deep: 0.2 - 0.15 * span(t, 10, 27), veil: 1 - span(u, 0.1, 0.45), go: t, rib: 0, soft: 1 - span(t, 9, 22), eat: 0.5, all: 0, dim: 2,
    gap: mix(900, 190, k), ph: 2.2 - 1.1 * (1 - k), th: 0.16 * k, az: mix(-0.75, -0.32, k), dip: mix(0.32, 0.24, k), roll: mix(-0.25, -0.62, k), show: mix(0.1, 1, c), h0: mix(100, 350, c), far: mix(1200, 3400, c),
    pieces: [piece(0.70 - 0.20 * q, 0.02 + 0.24 * q, 88 + 78 * q, 2.75 + 0.009 * s, 0.10 + 0.003 * s), piece(-0.60 + 0.06 * q, 0.16 + 0.07 * q, 300 + 130 * q, 0.45 - 0.006 * s, -0.12)], // what's left of the dormitory: one piece in front of it, and one with only the light behind it
  };
};

// ───────────────────────── being there ─────────────────────────
const SHORT = 44; // how long it takes at the least, in seconds
const NAMES = { darley: 'DARLEY', godolphin: 'GODOLPHIN', byerley: 'BYERLEY' };
const said = (l) => [h('b.gone-who', NAMES[l.who] || ''), ' ', l.text];
export function goneWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); root.classList.add('k3-black', 'k3-now'); const V = open3d('What’s left of your room. There isn’t anything in front of it but light.'); if (!V) { resolve(instead()); return; }
    const { G } = V; let L = null; const R = ROOM[spec.room] || ROOM.dorm; const cam = { x: 0.1, y: 1.5, z: R.z, yaw: Math.PI - 0.1, pitch: 0.02, roll: 0, fov: 1.12 };
    let over = false; const lose = () => { if (over) return; over = true; V.close(); clear(io.stage); resolve(instead()); }; V.lost = lose;
    const O = rest(spec.room === 'kitchen' ? 'kitchen' : 'dorm', { ...spec.look, given: spec.given || [], clock: true, tv: false }); const room = G.mesh(O.mesh); try { L = light(G.gl); } catch (e) { console.warn('gone:', e); lose(); return; }
    const S = sayer(); const C = controls(V, cam, { pad: false }); C.walk = false; const keys = keysLine([['', coarse() ? 'Drag to look around' : 'Look around']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V))); setTimeout(() => keys.classList.add('gone'), 7000);
    // What they've got from her. It lies behind her until they come to it, and then it goes past her and out.
    const ids = [...new Set(spec.lines.flatMap((l) => l.item || []))]; const late = []; const own = things(G, spec.room === 'kitchen' ? 'kitchen' : 'dorm', ids.map((id) => ({ id, label: '', person: id === 'name' }))).map((T) => ({ id: T.id, it: Object.assign(T.lain, { gain: 0.45 }) })); const out = [];
    for (const T of own) T.it.on = false; const send = (id) => { const T = own.find((x) => x.id === id); if (!T || out.some((o) => o.T === T)) return; const i = out.length; const s = i % 2 ? -1 : 1; out.push({ T, t: 0, s, x: s * (0.62 + 0.1 * (i % 3)), y: 1.12 + 0.16 * ((i * 2) % 3), turn: [0.24 + 0.07 * (i % 3), 0.31 - 0.05 * (i % 2), 0.17], ry: i * 1.3 }); T.it.on = true; };
    const drift = (dt) => { for (const o of out) { o.t += still() ? 0 : dt; const d = 0.24 * o.t + 0.036 * o.t ** 2; const z = R.z - 1.0 + d; const w = 1 + 0.045 * Math.max(0, d - 1); o.T.it.m = mat4.at(o.x * w, o.y + 0.012 * d + 0.0016 * d * d, z, o.ry + o.turn[0] * o.t, o.turn[1] * o.t, o.turn[2] * o.t); o.T.it.on = !still() && z < 118; } };

    // How long each line's up. When there isn't much on the list, there's more time in between.
    const lines = spec.lines; const FIRST = 6; const LAST = 5; let each = lines.map((l) => 1200 + 44 * l.text.length); { const k = (SHORT - FIRST - LAST) * 1000 - each.reduce((a, b) => a + b, 0); if (k > 0) each = each.map((v) => v + k / each.length); } const all = FIRST + each.reduce((a, b) => a + b, 0) / 1000 + LAST; let t = 0; let n = 0; let next = FIRST; let white = 0;
    const lamps = [{ x: 0, y: 1.5, z: R.edge + 2.6, i: 2.6, k: 0.09, wide: 3.4, tall: 2.6, face: [0, 0, -1], dir: [0, 0, -1, -0.1], soft: 0.9, glow: 0, air: 0, bounce: 0.1 }, { x: 0, y: 1.2, z: 0, i: 0.22, k: 0.05, fill: true }]; const base = lamps[0].i;
    const env = { amb: 0.08, fogK: 0.004, fogC: 0, fogS: 0, snow: 0, dusk: 1 }; const scene = { items: [room, ...own.map((T) => T.it)], lights: lamps, env, cam, hand: null };
    drone.duck(0.1, 2); snd.ready('inside', 'swell'); const bed = snd.loop('inside', { v: 0.0001, rate: 0.42 }); const low = snd.loop('empty', { v: 0.0001, rate: 0.6 }); V.onEnd(() => { bed.stop(1.6); low.stop(1.6); });
    G.warm(scene); G.gl.clearColor(0, 0, 0, 1);
    const end = async () => { if (over) return; over = true; C.look = false; C.release(); S.clear(); root.classList.remove('k3-now'); root.classList.add('k3-black', 'gone-out'); await sleep(2900); document.body.classList.add('kd-black'); V.close(); clear(io.stage); await sleep(900); loud(1); resolve(null); };
    V.loop((dt, now) => {
      t += dt; const u = clamp(t / all, 0, 1); const w = when(t, all); if (gentle()) w.gap += 260;
      const eye = V.body ? V.body.pose() : cam; for (let i = late.length - 1; i >= 0; i--) if (t >= late[i][0]) { send(late[i][1]); late.splice(i, 1); } drift(dt);
      if (n < lines.length && t >= next) { const l = lines[n]; S.say(said(l), { ms: Math.min(each[n] - 500, 2600 + 55 * l.text.length), cls: 'gone-l' }); [l.item].flat().filter(Boolean).forEach((id, i) => { late.push([t + i * 1.6, id]); }); next += each[n] / 1000; n += 1; } else if (n >= lines.length && t >= next) white = Math.min(1, white + dt / (LAST - 0.5));
      w.all = white ** 1.7; w.eat = 0.5 + 0.5 * u + white; w.dim = clamp(t / 3.4, 0, 1) * 1.02; G.fx.dim = clamp(t / 3.4, 0, 1); lamps[0].i = base * (0.86 + 0.14 * Math.sin(t * 0.21) + 0.3 * u); lamps[0].x = 0.7 * Math.sin(t * 0.09); { const quiet = 1 - clamp((u - 0.83) / 0.07, 0, 1); bed.set({ v: (0.05 + 0.4 * u) * quiet }); low.set({ v: 0.06 + 0.19 * quiet }); } // when it's stopped, there's hardly anything left to hear
     
      G.frame(scene, now); L(scene.items, eye, G.size, w); if (white >= 1) end();
    });
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('k3-black')));
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, G, scene, gone: true, end, all, O, go(s) { t = s; next = 1e9; for (const o of out) o.t = Math.max(o.t, 0); }, send, get t() { return t; }, cost(k = 30) { const px = new Uint8Array(4); const one = (f) => { const a = performance.now(); for (let i = 0; i < k; i++) { f(i); G.gl.readPixels(0, 0, 1, 1, G.gl.RGBA, G.gl.UNSIGNED_BYTE, px); } return Math.round((performance.now() - a) / k * 100) / 100; }; const a = performance.now(); return { room: one((i) => G.frame(scene, a + i)), light: one(() => L(scene.items, cam, G.size, when(40, 60))), bare: one(() => L([], cam, G.size, when(40, 60))), hull: L.tris }; } };
  });
}

// ───────────────────────── in words ─────────────────────────
const TEXT = [
  'The wall with the door in it is gone. The floor stops about half a meter in front of your feet, and some of the boards go on a little further than the others. There’s light on the other side of that, above you and below you, and there isn’t anything else.',
  'You can’t feel any wind. Your eyes get used to it after a while, and there’s an edge in it. It goes from one end of what you can see to the other, and it’s moving.',
  'It’s got folds in it, and there are ribs that go across the folds, and they go on until they’re too small to see. A piece of the dormitory’s floating in front of it with the roof still on. It’s about as long as three of the ribs.',
  'It’s stopped now. You don’t know which part of it you’re looking at.',
];
export function goneText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('YOUR ROOM', [say, acts])); const { lines } = spec; const k = Math.ceil(lines.length / (TEXT.length - 1)); let n = -1;
    const next = () => { n += 1; if (n >= TEXT.length) { document.body.classList.add('kd-black'); clear(io.stage); resolve(null); return; } clear(say); clear(acts); say.append(h('p', TEXT[n]), ...lines.slice(n * k, (n + 1) * k).map((l) => h('p', said(l)))); acts.append(btn(n < TEXT.length - 1 ? 'KEEP LOOKING' : 'SHUT YOUR EYES', next, { cls: 'pixel' })); }; next();
  });
}

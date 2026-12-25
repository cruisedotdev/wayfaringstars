// She never ends up on the wrong side of a wall (docs/khan/HORROR14.md). Rooms change while she's in them, and if one of them ever changed around her in the wrong place,
// there'd be nothing around her anymore and no way back. So this looks at whether she could walk out into nothing from where she is, and if she can, she's put back.
//
//   leaks(x, z, walls, ports) → true, if there's a way from there to the outside of all of the walls. Every way out of the room counts as shut. null: nobody can tell
//   net(at) → { enter(s), check(s, now, moved) → [x, z] or null }
//      enter: she's come into s. If it's open to the outside to begin with, there's nothing to check in there
//      check: where she has to go back to. It's the last place that's still inside
//   s.inside(x, z)   a piece that knows this by itself, like the streets (town.js), and then nothing's worked out here
const R = 0.12; // how thick she is in here. She's thicker than that when she walks, so nothing that she fits through is ever too narrow

export function leaks(x, z, walls, ports = []) {
  let [x0, x1, z0, z1] = [x, x, z, z]; for (const w of walls) { const r = Math.abs(w.hw * Math.cos(w.ry)) + Math.abs(w.hd * Math.sin(w.ry)); const q = Math.abs(w.hw * Math.sin(w.ry)) + Math.abs(w.hd * Math.cos(w.ry)); x0 = Math.min(x0, w.x - r); x1 = Math.max(x1, w.x + r); z0 = Math.min(z0, w.z - q); z1 = Math.max(z1, w.z + q); }
  const all = [...walls]; for (const p of ports) { if (p.x < x0 - 2 || p.x > x1 + 2 || p.z < z0 - 2 || p.z > z1 + 2) continue; all.push({ x: p.x - Math.sin(p.ry) * 0.16, z: p.z - Math.cos(p.ry) * 0.16, hw: p.w / 2 + 0.3, hd: 0.1, ry: p.ry }); }
  x0 -= 1; z0 -= 1; x1 += 1; z1 += 1; const c = Math.min(0.4, Math.max(0.11, Math.sqrt((x1 - x0) * (z1 - z0)) / 190)); const nx = Math.ceil((x1 - x0) / c); const nz = Math.ceil((z1 - z0) / c); const g = new Uint8Array(nx * nz);
  for (const w of all) {
    const [co, si] = [Math.cos(w.ry), Math.sin(w.ry)]; const r = Math.abs(w.hw * co) + Math.abs(w.hd * si) + R; const q = Math.abs(w.hw * si) + Math.abs(w.hd * co) + R; const b = Math.max(R, c * 0.55);
    for (let j = Math.max(0, Math.floor((w.z - q - z0) / c)); j <= Math.min(nz - 1, Math.ceil((w.z + q - z0) / c)); j++) for (let i = Math.max(0, Math.floor((w.x - r - x0) / c)); i <= Math.min(nx - 1, Math.ceil((w.x + r - x0) / c)); i++) { const dx = x0 + (i + 0.5) * c - w.x; const dz = z0 + (j + 0.5) * c - w.z; if (Math.abs(dx * co - dz * si) <= w.hw + b && Math.abs(dx * si + dz * co) <= w.hd + b) g[j * nx + i] = 1; }
  }
  // She can be so close to a wall that the middle of her is in it. If there's nothing free right next to her, nobody can tell from there (null).
  let [a, b] = [Math.floor((x - x0) / c), Math.floor((z - z0) / c)]; if (g[b * nx + a]) { let best = null; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const [u, v] = [a + i, b + j]; if (u < 0 || v < 0 || u >= nx || v >= nz || g[v * nx + u]) continue; const d = i * i + j * j; if (!best || d < best[2]) best = [u, v, d]; } if (!best) return null; [a, b] = best; }
  const todo = [b * nx + a]; g[todo[0]] = 1;
  while (todo.length) { const n = todo.pop(); const i = n % nx; const j = (n - i) / nx; if (!i || !j || i === nx - 1 || j === nz - 1) return true; for (const m of [n - 1, n + 1, n - nx, n + nx]) if (!g[m]) { g[m] = 1; todo.push(m); } }
  return false;
}

export function net(at) {
  let safe = []; let open = false; let last = 0; let walls = null; const ways = (s) => Object.values(s.ports);
  const out = (s, p) => leaks(p[0], p[1], s.walls, ways(s));
  return {
    enter(s) { const p = [at.x, at.z]; safe = [p]; last = 0; if (s.inside) { open = !s.inside(...p); return; } open = !!s.bounds || !s.walls.length || out(s, p); walls = s.walls; },
    check(s, now) {
      if (open) return null; const p = [at.x, at.z]; const was = safe[safe.length - 1]; const far = Math.hypot(p[0] - was[0], p[1] - was[1]);
      if (s.inside) { if (!s.inside(...p)) return was; if (far > 0.6) safe = [p]; return null; }
      if (s.walls === walls && !(far > 0.6 && now - last > 0.4)) return null; walls = s.walls; last = now;
      const o = out(s, p); if (o === null) return null; if (!o) { if (far > 0.6) { safe.push(p); if (safe.length > 24) safe.splice(1, 1); } return null; }
      for (let i = safe.length - 1; i >= 0; i--) if (out(s, safe[i]) === false) { safe.length = i + 1; return safe[i]; } open = true; return null;
    },
  };
}

// step 1: read the full model, sculpt it (round edges, hand-pressed lumps), and save dense parts for the next steps
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import {MeshoptDecoder, MeshoptSimplifier} from 'meshoptimizer'; import fs from 'fs'; import * as THREE from 'three'; import {ConvexHull} from 'three/examples/jsm/math/ConvexHull.js';
await MeshoptDecoder.ready; await MeshoptSimplifier.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder});
const doc = await io.read(process.argv[2]);
export const MATS = ['skin', 'hair', 'suit', 'gold', 'blade', 'bead', 'shine', 'slime', 'eyeball', 'pupil', 'grass', 'soil', 'rock', 'tuft', 'leafTop', 'leafLow', 'leafA', 'leafB', 'apple', 'trunk', 'hill', 'cloud', 'dome'];
// group, material, rounding steps, lump size, lump frequency, simplify error
const G = {buns: 0, slime: 1, set: 2, bg: 3, dome: 4, tuft: 5};
const spec = (n, up) => { const T = up.includes('Tussy'), M = up.includes('Monster');
  if (n === 'UV Sphere' && T) return [G.dome, 'dome', 0, 0, 0, .0012];
  if (/^Eye/.test(n)) return [G.buns, 'bead', 0, 0, 0, .0004]; if (/^Shine/.test(n)) return [G.buns, 'shine', 0, 0, 0, .0004];
  if (/^Ear/.test(n) || n === 'Head') return [G.buns, 'skin', 2, .003, 9, .0009];
  if (T && /^Quad Sphere\.00[23]$/.test(n)) return [G.buns, 'gold', 2, .002, 14, .0007];
  if (T && /^Quad Sphere/.test(n)) return [G.buns, 'hair', 2, .0045, 9, .0009];
  if (T && /^(Legs|Body$|Tube\.00[12]|Body\.)/.test(n)) return [G.buns, 'suit', 2, .003, 12, .0007];
  if (T && /^(Tube\.003|Tube 4)$/.test(n)) return [G.buns, 'blade', 0, 0, 0, .0004];
  if (T) return [G.buns, 'gold', 2, .0025, 14, .0007];
  if (M) return n === 'UV Sphere 17' ? [G.slime, 'pupil', 0, 0, 0, .0005] : n === 'UV Sphere.001' ? [G.slime, 'eyeball', 0, 0, 0, .0005] : [G.slime, 'slime', 1, .004, 5, .0005];
  if (/^Cone/.test(n)) return [G.bg, 'hill', 3, .07, 1.3, .012]; if (up.includes('Clouds')) return [G.bg, 'cloud', 1, .05, 2.4, .008];
  if (n === 'Box.001') return [G.set, 'soil', 2, .02, 1.9, .0035]; if (n === 'Box.002') return [G.set, 'grass', 3, .013, 2.6, .0022];
  if (/^Icosa/.test(n)) return [G.set, 'rock', 4, .009, 5, .0022];
  if (up.includes('Platform')) return [G.tuft, 'tuft', 1, .004, 7, .0012];
  const id = +(n.match(/UV Sphere[ .]?(\d+)/) || [])[1];
  if (/^Tube/.test(n)) return [G.set, 'trunk', 2, .008, 5, .002];
  if ([56, 30, 31].includes(id) || n === 'UV Sphere.005') return [G.set, 'apple', 1, .002, 12, .0012];
  const c = doc.getRoot().listNodes().find(x => x.getName() === n).getMesh().listPrimitives()[0].getAttribute('COLOR_0').getElement(0, []);
  const k = Object.entries({leafTop: [48, 143, 96], leafLow: [32, 112, 48], leafA: [48, 191, 128], leafB: [48, 175, 80]}).map(([k, v]) => [Math.hypot(...v.map((x, i) => x / 255 - c[i])), k]).sort((a, b) => a[0] - b[0])[0][1];
  return /Top|Low/.test(k) ? [G.set, k, 2, .013, 4.5, .002] : [G.set, k, 0, .0015, 14, .0012]; };
// smooth 3D noise
const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 * 2 - 1; };
const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = t => t * t * t * (t * (t * 6 - 15) + 10), u = s(x - X), v = s(y - Y), w = s(z - Z), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(hash(X, Y, Z), hash(X + 1, Y, Z), u), l(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), l(l(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), l(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w); };
function weld(pos, idx, nor, eps = 7e-4) { // join points that nearly touch (also across the edges of the search grid)
  const m = new Map(), P = [], NN = [], r = new Uint32Array(pos.length / 3), key = (x, y, z) => x + ',' + y + ',' + z;
  for (let i = 0; i < r.length; i++) { const p = [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], g = p.map(x => Math.floor(x / eps)), n = nor && [nor[3 * i], nor[3 * i + 1], nor[3 * i + 2]]; let best = -1, bd = eps * eps;
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const j of m.get(key(g[0] + x, g[1] + y, g[2] + z)) || []) { const d = (P[3 * j] - p[0]) ** 2 + (P[3 * j + 1] - p[1]) ** 2 + (P[3 * j + 2] - p[2]) ** 2; if (d < bd && (!nor || NN[j][0] * n[0] + NN[j][1] * n[1] + NN[j][2] * n[2] > .9)) { bd = d; best = j; } }
    if (best < 0) { best = P.length / 3; P.push(...p); NN.push(n); const k = key(...g); if (!m.has(k)) m.set(k, []); m.get(k).push(best); } r[i] = best; }
  const I = []; for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [r[idx[t]], r[idx[t + 1]], r[idx[t + 2]]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); } return [P, I, NN]; }
// close every small gap: walk around each open rim and put a lid on it
function seal(P, I, max) { const he = new Map(), S = 1e6; for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) he.set(I[t + e] * S + I[t + (e + 1) % 3], 1);
  const nx = new Map(); for (const k of he.keys()) { const a = Math.floor(k / S), b = k % S; if (!he.has(b * S + a)) { if (!nx.has(b)) nx.set(b, []); nx.get(b).push(a); } } let lids = 0;
  for (const s of [...nx.keys()]) { while (nx.get(s)?.length) { const loop = [s]; let c = nx.get(s).pop(), ok = true; while (c !== s) { loop.push(c); const q = nx.get(c); if (!q || !q.length || loop.length > 400) { ok = false; break; } c = q.pop(); } if (!ok || loop.length < 3) continue;
    let len = 0; loop.forEach((v, i) => { const w = loop[(i + 1) % loop.length]; len += Math.hypot(P[3 * v] - P[3 * w], P[3 * v + 1] - P[3 * w + 1], P[3 * v + 2] - P[3 * w + 2]); }); if (len > max) continue; lids++;
    const m = P.length / 3; for (let k = 0; k < 3; k++) P.push(loop.reduce((a, v) => a + P[3 * v + k], 0) / loop.length); loop.forEach((v, i) => I.push(v, loop[(i + 1) % loop.length], m)); } } return lids; }
function subdivide(P, I, L) { for (let pass = 0; pass < 9; pass++) { const mid = new Map(), out = []; let n = 0; const M = (a, b) => { const l = Math.hypot(P[3 * a] - P[3 * b], P[3 * a + 1] - P[3 * b + 1], P[3 * a + 2] - P[3 * b + 2]); if (l <= L) return -1; const k = a < b ? a + '_' + b : b + '_' + a; let j = mid.get(k); if (j === undefined) { j = P.length / 3; mid.set(k, j); for (let x = 0; x < 3; x++) P.push((P[3 * a + x] + P[3 * b + x]) / 2); n++; } return j; };
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]], ab = M(a, b), bc = M(b, c), ca = M(c, a), k = (ab >= 0) + (bc >= 0) + (ca >= 0);
    if (!k) out.push(a, b, c); else if (k === 3) out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    else { let [A, B, C, x, y] = [a, b, c, ab, bc]; if (k === 1) { if (bc >= 0) [A, B, C] = [b, c, a]; else if (ca >= 0) [A, B, C] = [c, a, b]; const m = Math.max(ab, bc, ca); out.push(A, m, C, m, B, C); }
      else { if (ab < 0) [A, B, C, x, y] = [b, c, a, bc, ca]; else if (bc < 0) [A, B, C, x, y] = [c, a, b, ca, ab]; out.push(x, B, y, A, x, y, A, y, C); } } } I = out; if (!n) break; } return I; }
export function normals(P, I) { const N = new Float32Array(P.length); for (let t = 0; t < I.length; t += 3) { const v = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3]; const e = (i, j) => [P[v[j]] - P[v[i]], P[v[j] + 1] - P[v[i] + 1], P[v[j] + 2] - P[v[i] + 2]]; const a = e(0, 1), b = e(0, 2); let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    for (let i = 0; i < 3; i++) { const p = e(i, (i + 1) % 3), q = e(i, (i + 2) % 3), w = Math.acos(Math.max(-1, Math.min(1, (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / (Math.hypot(...p) * Math.hypot(...q) || 1)))); for (let k = 0; k < 3; k++) N[v[i] + k] += n[k] * w; } }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
function laplace(P, I, steps) { const n = P.length / 3; for (let s = 0; s < steps; s++) { const A = new Float64Array(P.length), c = new Float64Array(n); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; for (let k = 0; k < 3; k++) { A[3 * a + k] += P[3 * b + k]; A[3 * b + k] += P[3 * a + k]; } c[a]++; c[b]++; } for (let i = 0; i < n; i++) if (c[i]) for (let k = 0; k < 3; k++) P[3 * i + k] += .5 * (A[3 * i + k] / c[i] - P[3 * i + k]); } }
const parts = []; let tuftNo = 0, stones = 0, lids = 0; 
const walk = (node, up, shift) => { const n = node.getName(); if (n === 'Monster') shift = [-.3, 0, 0]; if (n === 'Tree') shift = [-.35, 0, -.45];
  const mesh = node.getMesh(); if (mesh) for (const p of mesh.listPrimitives()) { const a = p.getAttribute('POSITION'), W = node.getWorldMatrix(), pos = new Float64Array(a.getCount() * 3), e = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); for (let k = 0; k < 3; k++) pos[3 * i + k] = W[k] * e[0] + W[4 + k] * e[1] + W[8 + k] * e[2] + W[12 + k] + shift[k]; }
    const sp = spec(n, up); let [g, m, sm, amp, fq, err] = sp; let idx = [...p.getIndices().getArray()]; const det = W[0] * (W[5] * W[10] - W[6] * W[9]) - W[4] * (W[1] * W[10] - W[2] * W[9]) + W[8] * (W[1] * W[6] - W[2] * W[5]); if (det < 0) for (let t = 0; t < idx.length; t += 3) [idx[t], idx[t + 1]] = [idx[t + 1], idx[t]];
    let nor = null, posUse = null; if (m === 'blade') { const na = p.getAttribute('NORMAL'); nor = []; for (let i = 0; i < na.getCount(); i++) nor.push(...na.getElement(i, [])); }
    if (nor) { // steel: positions stay put; each flat facet gets one clean direction, so it reflects as one polished face
      const T = [], F = []; let all = 0; for (let t = 0; t < idx.length; t += 3) { const g = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], A = g(idx[t]), e = g(idx[t + 1]).map((x, k) => x - A[k]), f = g(idx[t + 2]).map((x, k) => x - A[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n); T.push([l, l ? n.map(x => x / l) : [0, 0, 1]]); all += l; }
      const D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], left = new Set(T.keys()); while (left.size) { let best = -1; for (const i of left) if (best < 0 || T[i][0] > T[best][0]) best = i; let c = T[best][1], got = []; for (let k = 0; k < 4; k++) { got = [...left].filter(i => D(T[i][1], c) > .9); const s = [0, 0, 0]; got.forEach(i => T[i][1].forEach((x, a) => s[a] += x * T[i][0])); const l = Math.hypot(...s) || 1; if (got.length) c = s.map(x => x / l); } if (!got.length) got = [best]; got.forEach(i => left.delete(i)); F.push([c, got, got.reduce((a, i) => a + T[i][0], 0) / all]); }
      const big = F.filter(f => f[2] > .05); console.log('facets', big.map(f => f[2].toFixed(2)).join(' ')); const to = []; F.forEach(f => f[1].forEach(i => { const b = big.map(g => [D(g[0], T[i][1]), g[0]]).sort((x, y) => y[0] - x[0])[0]; to[i] = f[2] > .05 ? f[0] : b && b[0] > .5 ? b[1] : T[i][1]; }));
      const p2 = [], n2 = []; idx.forEach((v, q) => { p2.push(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]); n2.push(...to[q / 3 | 0]); }); idx = p2.map((_, i) => i).slice(0, p2.length / 3); nor = n2; posUse = p2; }
    let [P, I, own] = weld(posUse || pos, idx, nor, /slime|hair|gold|suit|skin/.test(m) ? 1.6e-3 : 7e-4);
    if (/slime|hair|gold|suit|skin|eyeball|pupil|bead/.test(m)) lids += seal(P, I, .45);
    if (n === 'Box.001') { // the soil only needs to reach the bottom of the tallest page
      I = I.filter((_, t) => { const b = t - t % 3; return Math.max(P[3 * I[b] + 1], P[3 * I[b + 1] + 1], P[3 * I[b + 2] + 1]) > -5.4; }); }
    const cut = {grass: .09, soil: .12, hill: .35, rock: .07}[m]; if (cut) I = subdivide(P, I, cut);
    if (false) { const N = normals(P, I); const s = parts.length * 17.3; for (let i = 0; i < P.length; i += 3) { const q = [P[i] * fq + s, P[i + 1] * fq, P[i + 2] * fq + s]; const d = amp * (noise(...q) + .45 * noise(q[0] * 2.3 + 5, q[1] * 2.3, q[2] * 2.3)); for (let k = 0; k < 3; k++) P[i + k] += N[i + k] * d; } }
    parts.push({own: m === 'blade' ? own.flat() : null, n, g: g === 5 ? 5 + tuftNo++ : g, m: MATS.indexOf(m), err, P: Float32Array.from(P), I: Uint32Array.from(I)}); }
  node.listChildren().forEach(c => walk(c, up.concat(n), shift)); };
doc.getRoot().listScenes()[0].listChildren().forEach(n => walk(n, [], [0, 0, 0]));
console.log('stones', stones, 'gaps closed', lids);
// trim to what a careful eye can see (this dense version is what the soft shading is measured on)
let T = 0; for (const p of parts) { const N = p.own ? Float32Array.from(p.own) : normals(p.P, p.I); delete p.own; const [ix] = MeshoptSimplifier.simplifyWithAttributes(p.I, p.P, 3, N, 3, [.02, .02, .02], null, 0, /soil|grass/.test(MATS[p.m]) ? 0 : p.err * .35, ['ErrorAbsolute', 'Prune']); const map = new Map(), Q = [], M = []; const J = ix.map(i => { let j = map.get(i); if (j === undefined) { j = map.size; map.set(i, j); Q.push(p.P[3 * i], p.P[3 * i + 1], p.P[3 * i + 2]); M.push(N[3 * i], N[3 * i + 1], N[3 * i + 2]); } return j; }); p.P = Float32Array.from(Q); p.N = Float32Array.from(M); p.I = Uint32Array.from(J); T += J.length / 3; }
fs.writeFileSync('dense.json', JSON.stringify(parts.map(p => ({...p, P: [...p.P].map(x => +x.toFixed(5)), N: [...p.N].map(x => +x.toFixed(4)), I: [...p.I]}))));
console.log('parts', parts.length, 'tris', T, 'verts', parts.reduce((a, p) => a + p.P.length / 3, 0)); const by = {}; parts.forEach(p => { const k = MATS[p.m]; by[k] = (by[k] || 0) + p.I.length / 3; }); console.log(by);

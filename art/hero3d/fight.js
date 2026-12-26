// The two fights. Clicking bunsoootchi starts the first, clicking the slime starts the second.
// Everything is counted in frames (twelve a second). A track is a list of "frame, value" pairs, and the pose eases from one to the next.
// bunsoootchi: x, y move him. lean tips him from his feet (plus is backward). turn spins him where he stands. flip rolls him around his middle. squash is plus for short, minus for tall (only his clay body squashes: his head, helmet, and blades never change shape).
//   nod and look move his head. liftL/R raise an arm, swingL/R sweep it around him (L is the arm on the left of the picture). legL/R kick.
// slime: x, y, roll, and squash (plus is tall and thin, minus is flat and long).
// hops: from frame, to frame, height. hits: frame, where, which way the goo flies, how many drops, how hard the jelly wobbles. spits: from frame, to frame, from where, to where.
export const FIGHTS = {
  buns: {len: 60,
    buns: {
      x: [0, 0, 4, -.12, 8, .67, 9, .69, 11, .69, 12, .82, 17, .78, 19, .6, 20, .2, 25, -.24, 30, -.24, 36, 1.2, 39, 1.2, 41, .86, 47, 0],
      y: [0, 0, 30, 0, 33, .74, 34, .78, 36, .44, 39, .34, 47, 0],
      lean: [0, 0, 4, .16, 6, -.2, 8, -.08, 11, -.04, 13, -.1, 17, .04, 18, 0, 20, .5, 24, .2, 27, 0, 30, -.12, 33, .06, 36, 0],
      turn: [0, 0, 4, -.4, 7, -.1, 8, .3, 10, .1, 12, .6, 15, .5, 20, 0, 30, .2, 39, .2, 47, 0],
      flip: [0, 0, 39, 0, 47, 6.28318],
      squash: [0, 0, 4, .12, 6, -.05, 9, 0, 19, .06, 21, -.04, 25, .16, 27, .02, 30, .2, 31, -.1, 34, -.04, 36, .06, 38, .16, 40, -.08, 44, 0, 47, .2, 50, -.04, 53, 0],
      nod: [0, 0, 7, .12, 12, .1, 18, 0, 20, -.3, 24, -.05, 26, 0, 36, -.1, 40, 0],
      look: [0, 0, 25, 0, 26, .4, 27, -.4, 28, .35, 29, -.2, 30, 0],
      swingR: [0, 0, 4, 1, 7, .8, 8, -.3, 10, -.15, 12, .7, 16, .6, 20, .3, 25, 0], liftR: [0, 0, 4, -.15, 8, .02, 10, .02, 13, -.2, 18, 0, 20, .1, 25, 0, 30, -.3, 33, .05, 35, -1.5, 39, -1.5, 42, -.4, 47, 0],
      swingL: [0, 0, 4, -.3, 8, -.5, 10, -.8, 11, .5, 12, 1.6, 13, 2.1, 15, 2, 18, .6, 20, 0], liftL: [0, 0, 8, -.35, 11, -.25, 13, -.12, 16, -.3, 20, 0, 25, 0, 30, -.5, 33, -.1, 35, -1.9, 39, -1.9, 42, -.6, 47, 0],
      legL: [0, 0, 4, .15, 6, -.6, 8, -.35, 12, -.3, 18, 0, 20, .7, 23, .3, 25, 0, 30, 0, 32, -.5, 35, .25, 39, .2, 42, .9, 46, .1, 47, 0], legR: [0, 0, 4, -.1, 6, .6, 8, .45, 12, .35, 18, 0, 20, .9, 23, .4, 25, 0, 30, 0, 32, .4, 35, -.2, 39, -.2, 42, .7, 46, .1, 47, 0],
    },
    hopsB: [[5, 11, .16], [19, 25, .2], [39, 47, .58]],
    slime: {
      x: [0, 0, 4, .06, 7, .06, 8, .05, 9, .16, 11, .16, 12, .2, 13, .28, 15, .3, 17, .34, 19, 0, 20, -.14, 25, 0],
      y: [0, 0, 7, 0, 9, -.1, 12, -.14, 15, -.04, 17, .08, 19, -.04, 25, 0, 35, 0, 36, -.22, 38, -.39, 41, -.36, 44, .24, 48, -.05, 51, 0],
      roll: [0, 0, 7, 0, 9, -.16, 11, -.05, 13, -.28, 15, -.2, 17, -.32, 19, .14, 23, 0, 41, 0, 44, .18, 48, -.06, 51, 0],
      squash: [0, 0, 5, .08, 15, 0, 17, .22, 19, -.28, 21, .16, 24, 0, 33, 0, 35, .06, 36, -.3, 38, -.55, 41, -.48, 44, .32, 47, -.14, 50, .06, 53, 0],
    },
    hits: [[8, [.42, -.45, .05], [.5, .6], 7, .2], [12, [.55, -.5, .25], [.8, .5], 9, .24], [19, [.12, -.3, .1], [-.3, .5], 4, 0], [36, [.62, -.45, .15], [0, 1], 16, 0]],
    spits: [], shake: [8, .5, 12, .6, 19, 1, 36, 1.5, 47, .4]},

  slime: {len: 62,
    buns: {
      x: [0, 0, 4, .03, 8, -.04, 9, -.14, 13, -.36, 22, -.34, 29, -.3, 32, -.36, 35, .1, 37, .52, 44, .68, 47, .62, 55, 0],
      y: [0, 0, 33, 0, 36, .13, 43, .13, 45, 0],
      lean: [0, 0, 4, -.08, 7, .06, 9, .42, 12, .3, 15, 0, 21, .06, 23, -.14, 26, 0, 29, -.12, 32, .06, 34, -.06, 44, 0, 46, .14, 48, -.13, 50, .08, 52, 0],
      turn: [0, 0, 7, .1, 9, -.3, 14, 0, 21, -.3, 23, .45, 26, .1, 29, .75, 32, -.35, 33, 0], spin: [0, 0, 33, 0, 45, 12.56637],
      flip: [0, 0],
      squash: [0, 0, 6, .08, 8, .12, 10, -.05, 13, .18, 16, 0, 31, 0, 32, .14, 34, -.02, 44, 0, 45, .08, 48, .1, 49, -.04, 51, .1, 53, -.03, 55, .12, 58, 0],
      nod: [0, 0, 8, 0, 9, -.3, 13, .1, 16, 0, 45, 0, 47, .16, 49, -.12, 52, 0],
      look: [0, 0, 5, .25, 8, .1, 14, 0, 15, .35, 16, -.35, 17, .2, 18, 0],
      swingR: [0, 0, 6, .9, 9, 1, 13, 0, 20, 1, 22, .9, 23, -.2, 24, -.6, 27, 0, 32, 0], liftR: [0, 0, 9, -.2, 13, -.35, 17, 0, 21, -.3, 23, -.15, 27, 0, 32, -.15, 35, 0, 44, 0, 48, -.5, 53, 0],
      swingL: [0, 0, 9, -.4, 13, 0, 26, -.2, 28, -.6, 29, 1.5, 30, 2.4, 32, -.5, 45, -.5, 50, 0], liftL: [0, 0, 9, -.2, 13, -.5, 17, 0, 28, -.5, 30, -.55, 32, -.4, 35, -.25, 44, -.25, 48, -.8, 53, 0],
      legL: [0, 0, 8, 0, 9, .7, 12, .4, 13, 0, 22, 0, 23, -.3, 27, 0, 29, -.25, 32, 0, 48, 0, 50, .4, 51, 0, 53, .4, 55, 0], legR: [0, 0, 8, 0, 9, .9, 12, .5, 13, 0, 22, 0, 23, .3, 27, 0, 29, .3, 32, 0, 48, 0, 50, -.3, 51, 0, 53, -.3, 55, 0],
    },
    hopsB: [[8, 13, .24], [47, 51, .12], [51, 55, .1]],
    slime: {
      x: [0, 0, 5, .24, 6, .24, 8, -.46, 9, -.44, 14, 0, 18, .1, 19, -.06, 21, 0, 24, .1, 25, -.06, 27, 0, 35, .04, 38, .16, 41, .22, 44, .26, 47, .24, 54, 0],
      y: [0, 0, 5, .1, 8, -.08, 9, 0, 11, .16, 14, 0, 33, 0, 36, -.1, 42, -.12, 45, .2, 49, -.06, 53, 0],
      roll: [0, 0, 5, -.25, 8, .12, 11, -.1, 14, 0, 18, -.2, 19, .12, 21, 0, 24, -.2, 25, .12, 27, 0, 35, 0, 37, -.12, 39, .02, 41, -.2, 43, -.05, 45, -.28, 49, .08, 53, 0],
      squash: [0, 0, 5, .3, 6, .3, 8, -.34, 9, .24, 12, -.1, 14, 0, 18, .24, 19, -.2, 21, .05, 24, .24, 25, -.2, 27, .05, 30, 0],
    },
    hits: [[8, [-.24, -.42, .15], [-.2, .8], 6, 0], [23, [-.42, -.56, .2], [.5, .7], 8, 0], [29, [-.42, -.56, .25], [.4, .8], 8, 0], [37, [.42, -.48, .1], [.6, .6], 6, .16], [40, [.48, -.5, .15], [.7, .5], 7, .2], [43, [.52, -.5, .15], [.6, .8], 12, .3]],
    spits: [[19, 23, [.24, -.36, .22], [-.42, -.56, .2]], [25, 29, [.24, -.36, .22], [-.42, -.56, .25]]], shake: [8, 1.1, 23, .4, 29, .4, 43, .9]},
};

export const track = (k, f, line) => { if (!k) return 0; if (f <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (f <= k[i]) { const u = (f - k[i - 2]) / (k[i] - k[i - 2]); return k[i - 1] + (k[i + 1] - k[i - 1]) * (line ? u : u * u * (3 - 2 * u)); } return k[k.length - 1]; };
export const hop = (list, f) => { let y = 0; for (const [a, b, h] of list || []) if (f > a && f < b) { const u = (f - a) / (b - a); y += 4 * u * (1 - u) * h; } return y; };
// how hard a hit still wobbles the jelly at this frame
export const wobble = (hits, f) => hits.reduce((s, h) => f < h[0] || !h[4] ? s : s + h[4] * Math.exp(-(f - h[0]) / 4) * Math.cos((f - h[0]) * 1.15), 0);
export const shake = (list, f) => { for (let i = 0; i < list.length; i += 2) if (f >= list[i] && f < list[i] + 4) return list[i + 1] * .016 * (1 - (f - list[i]) / 4) * ((f - list[i]) % 2 ? -1 : 1); return 0; };
// goo in the air: every drop flies, falls, lands flat, and dries up. Gives [which drop, x, y, z, size, flatness, angle]
const FLOOR = -.868, rnd = (n, k) => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function goo(fight, f) {
  const out = [];
  fight.hits.forEach(([f0, p, d, n], h) => { const t = f - f0; if (t < 0 || t > 22) return; for (let i = 0; i < n; i++) { const r = k => rnd(h * 40 + i + 1, k), sp = .05 + .085 * r(1), a = Math.atan2(d[1], d[0]) + (r(2) - .5) * 2.1, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp + .035, vz = (r(3) - .35) * .06, g = .0135, size = .32 + .8 * r(4) * r(4), life = 13 + r(5) * 8;
    const c = vy * vy + 2 * g * (p[1] - FLOOR), land = (vy + Math.sqrt(c)) / g, u = Math.min(t, land), x = p[0] + vx * u, y = p[1] + vy * u - g * u * u / 2, z = p[2] + vz * u, onGrass = Math.abs(z) < .47, s = size * Math.min(1, Math.max(0, (life + 2 - t) / 4)) * Math.min(1, .6 + t * .3); if (s <= 0 || (t > land && !onGrass)) continue;
    if (t >= land) out.push([i % 4, x, FLOOR + .012 * size, z, s * 1.25, .28, 0]); else out.push([i % 4, x, Math.max(y, FLOOR + .03), z, s, 1 + Math.min(.5, Math.hypot(vx, vy - g * u) * 4), Math.atan2(vy - g * u, vx)]); } });
  (fight.spits || []).forEach(([a, b, p, q]) => { if (f < a || f >= b) return; const u = (f - a + .4) / (b - a + .4); out.push([0, p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u + .5 * u * (1 - u), p[2] + (q[2] - p[2]) * u, 1.3 + .7 * Math.min(1, u * 3), 1.3, Math.atan2(q[1] - p[1] + .5 * (1 - 2 * u), q[0] - p[0])]); });
  return out;
}

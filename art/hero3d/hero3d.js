// Home hero: bunsoootchi vs the slime, a little stop-motion set drawn live. No libraries: this file and scene.bin are the whole thing.
// The shapes are the original sculpts, untouched. Clay is shaded with two hand-picked colours (lit and shade), so shadows change colour instead of going grey.
// Steel, gold, glass, and slime are real materials: they reflect the studio, bend light, and tint it.
// scene.bin is made from scene.glb by build/ (clean, shade, pack). A still picture (still-*.webp) shows until this is ready.

// The two fights are written out frame by frame in fight.js.
import {FIGHTS, track, hop, wobble, shake, goo} from './fight.js?v=1';

/* ---------- colours: change the look here ---------- */
const CLAY = {               // lit, shade, surface marks, shine, mark size
  skin:    ['#FFE4CB', '#D09C82', .22, .14, 1.5, {glow: '#FF8A6A'}],
  hair:    ['#4A3534', '#170F15', .38, .26, 1.1],
  suit:    ['#9CC6FA', '#4169B8', .45, .18, 1.5],
  bead:    ['#1B1520', '#08060C', 0, 1, 1, {kind: 2}],
  shine:   ['#FFFFFF', '#E6F2FF', 0, .1, 1],
  eyeball: ['#FFFFFF', '#A9C4DC', 0, 1, 1, {kind: 2}],
  pupil:   ['#17141C', '#08060C', 0, 1, 1, {kind: 2}],
  grass:   ['#45EBCB', '#0E9C88', .42, .16, .8],
  soil:    ['#FFC296', '#D06A54', .5, .05, .62],
  rock:    ['#FFD0A6', '#CC6A52', .5, .08, .9],
  tuft:    ['#2FC4AA', '#0A7F72', .45, .14, 1.1, {tip: '#8CF5DF', tipY: [-.96, -.6]}],
  leafTop: ['#7FEAD6', '#159A8B', .6, .1, .8],
  leafLow: ['#40CDB6', '#0B8478', .6, .1, .8],
  leafA:   ['#4EDCC2', '#0F8E7E', .4, .14, 1.4],
  leafB:   ['#37CBB0', '#0A8274', .4, .14, 1.4],
  apple:   ['#FF5A55', '#A31A40', .3, .45, 1.4, {glow: '#FF3A2A'}],
  trunk:   ['#B4604A', '#561F20', .9, .1, .9],
  hill:    ['#5ADDD8', '#17A3AF', 0, 0, 1, {tip: '#9CF3E8', tipY: [-1.2, .9]}],
  cloud:   ['#FFFFFF', '#B4DEF7', 0, 0, 1],
};
const METAL = {blade: ['#F4F8FC', .07, .9, .1], gold: ['#FFDF9C', .2, .6, .55]};   // colour of the reflection, roughness, how grey the reflected room is, how much of its own colour shows
const SKY = ['#35B5F1', '#62D4F7', '#D3F4FC'];                       // top, middle, horizon
const HAZE = '#A4E6EE';                                              // far things fade toward this
const SUN = [-4.2, 8.6, 8];                                          // one big soft light, above, left, and in front
const BLUR = .02;                                                    // how soft the far hills and clouds are
const FPS = 12;                                                      // stop-motion: twelve hand-set poses a second

/* ---------- framing ---------- */
const EDGE = 3.8, TILT = 5.5 * Math.PI / 180, TURN = -.27 * Math.PI / 180, CAM_Z = 16.15;   // the island runs from -3.87 to 3.87
const SHOT = {x: -.14, y: -.5, h: 3, minW: 3.4};                     // a still front view, centred between the two fighters

const MATS = ['skin', 'hair', 'suit', 'gold', 'blade', 'bead', 'shine', 'slime', 'eyeball', 'pupil', 'grass', 'soil', 'rock', 'tuft', 'leafTop', 'leafLow', 'leafA', 'leafB', 'apple', 'trunk', 'hill', 'cloud', 'dome'];
const BUNS = 0, SLIME = 1, SET = 2, FAR = 3, DOME = 4, TUFT = 5;
const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- shaders ---------- */
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
`;
const STUDIO = `
uniform vec3 uSun, uCam, uRight, uUp, uSkyA, uSkyB, uSkyC; uniform vec4 uFrame;
float panel(vec3 d, vec3 c, vec3 r, vec3 u, vec2 s, float e) { float z = dot(d, c); if (z < .05) return 0.; vec2 q = abs(vec2(dot(d, r), dot(d, u)) / z) - s + .09; return 1. - smoothstep(-e, e, length(max(q, 0.)) - .09); }
// what shiny things see around them: the sky, the clay ground, one big softbox, and a thin side light
vec3 studio(vec3 d, float r) {
  float e = .03 + r * .55;
  vec3 sky = mix(uSkyC, mix(uSkyB, uSkyA, smoothstep(.25, .9, d.y)), smoothstep(-.02, .45 + r * .3, d.y));
  vec3 far = mix(vec3(.05, .34, .36), vec3(.16, .62, .60), smoothstep(-.1, .25, d.y));
  vec3 gnd = mix(vec3(.05, .42, .33), vec3(.42, .16, .10), smoothstep(-.2, -.75, d.y));
  vec3 c = mix(gnd, mix(far, sky, smoothstep(.12 - e, .12 + e, d.y)), smoothstep(-.06 - e, -.06 + e, d.y));
  vec3 kc = normalize(vec3(-.74, .66, .16)), kr = normalize(cross(vec3(0, 1, 0), kc)), ku = cross(kc, kr);
  vec3 sc = normalize(vec3(.93, .22, .42)), sr = normalize(cross(vec3(0, 1, 0), sc)), su = cross(sc, sr);
  c += vec3(1., .99, .97) * 11. / (1. + r * 9.) * panel(d, kc, kr, ku, vec2(.34, .26), e);
  c += vec3(.85, .95, 1.) * 2.2 / (1. + r * 4.) * panel(d, sc, sr, su, vec2(.12, .5), e);
  return c;
}
vec3 eye(vec3 p) { return normalize(uCam * 7. + vec3(uFrame.xy, 0.) - p); }     // a near camera, so flat steel shows a sweep of light and not one flat tone
vec3 toLin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
vec3 toScreen(vec3 c) { c = max(c, 0.); c = mix(c, .88 + (1. - exp(-(c - .88) * 4.)) * .12, step(.88, c)); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
`;
const TURNED = `vec3 turned(vec3 n) { vec3 a = uModel[0].xyz, b = uModel[1].xyz, c = uModel[2].xyz; return cross(b, c) * n.x + cross(c, a) * n.y + cross(a, b) * n.z; }`;   // which way a surface faces, even when it is squashed
const VS = `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor;
uniform mat4 uModel, uView; uniform float uBoil;
${TURNED}
out vec3 vRest, vP, vN, vRN; out float vAo;
void main() {
  vec3 p = aPos;
  vRest = aPos; vRN = aNor.xyz; vAo = aNor.w; vec4 q = uModel * vec4(p, 1.); vP = q.xyz; vN = turned(aNor.xyz); gl_Position = uView * q;
}`;
const CLAY_FS = STUDIO + `
in vec3 vRest, vP, vN, vRN; in float vAo; out vec4 o;
uniform mat4 uModel, uShadow; uniform sampler2D uMarks, uDepth; uniform sampler2DShadow uDepthC; uniform vec3 uSpan;
uniform vec3 uLit, uShade, uTip, uGlow, uHazeC; uniform vec2 uTipY; uniform vec4 uSurf; uniform float uBoil, uFar, uGrey, uOwn; uniform int uKind; uniform vec4 uBall[2]; uniform float uGround;
vec2 disc(int i, int n, float a) { float r = sqrt((float(i) + .5) / float(n)), t = float(i) * 2.399963 + a; return r * vec2(cos(t), sin(t)); }
// soft shadows: tight where things touch, wide where they float
float shadow(vec3 p, vec3 n) {
  vec3 c = (uShadow * vec4(p + n * .022, 1.)).xyz * .5 + .5; if (any(lessThan(c, vec3(.01))) || any(greaterThan(c, vec3(.99)))) return 1.;
  float a = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), b = 0., k = 0.; vec2 s = 1. / uSpan.xy;
  for (int i = 0; i < 10; i++) { float d = texture(uDepth, c.xy + disc(i, 10, a) * .2 * s).r; if (d < c.z - .0012) { b += d; k++; } }
  if (k < .5) return 1.; float w = clamp((c.z - b / k) * uSpan.z * .42, .02, .24), r = 0.;
  for (int i = 0; i < 18; i++) r += texture(uDepthC, vec3(c.xy + disc(i, 18, a) * w * s, c.z - .0012)); return r / 18.;
}
void main() {
  vec3 N = normalize(vN), V = eye(vP); if (!gl_FrontFacing) N = -N; vec3 n = N; float ao = clamp(vAo, 0., 1.), marks = 0.;
  if (uSurf.x > 0.) {                             // tool strokes, small dents, and thumbprints pressed into the clay
    vec3 q = vRest * uSurf.z + uBoil * vec3(.013, .021, .017), w = pow(abs(normalize(vRN)), vec3(5.)); w /= w.x + w.y + w.z;
    vec3 x = texture(uMarks, q.zy).xyz - .5, y = texture(uMarks, q.xz + .37).xyz - .5, z = texture(uMarks, q.xy + .71).xyz - .5;
    vec3 g = vec3(0., x.y, x.x) * w.x + vec3(y.x, 0., y.y) * w.y + vec3(z.x, z.y, 0.) * w.z; marks = x.z * w.x + y.z * w.y + z.z * w.z;
    g = mat3(uModel) * g; g -= N * dot(g, N); n = normalize(N - g * uSurf.x * 1.5);
  }
  float nv = max(dot(n, V), 0.), nl = dot(n, uSun), sh = uFar > 0. ? 1. : shadow(vP, N); vec3 c;
  if (uKind == 1) {                               // steel and gold: all reflection, with fine brush lines
    float br = (sin(dot(vRest, vec3(150., 90., 130.))) + sin(dot(vRest, vec3(260., -170., 210.)))) * .5 * step(.7, uGrey); vec3 m = normalize(N + vec3(.7, 1., .3) * br * .012); V = normalize(uCam * 1.3 + vec3(uFrame.x - .5, uFrame.y, 0.) - vP); vec3 r = reflect(-V, m);   // a close-up eye, so light sweeps along the steel
    vec3 f = uLit + (1. - uLit) * pow(1. - max(dot(m, V), 0.), 5.); c = studio(r, uSurf.w) * .75 + studio(normalize(r + vec3(0., .12, 0.)), uSurf.w + .25) * .25; c = mix(c, vec3(dot(c, vec3(.25, .6, .15))) * vec3(.96, 1., 1.05), uGrey);
    float d = clamp((nl + .35) / 1.35, 0., 1.) * mix(.6, 1., sh); c = (c * (1. - uOwn) + vec3(1.35) * d * uOwn) * f * mix(.35, 1., ao) * mix(.7, 1., sh);
  } else {
    if (uGround > 0.) for (int i = 0; i < 2; i++) { vec3 d = uBall[i].xyz - vP; float l = length(d); ao *= 1. - .85 * clamp(dot(N, d / l), 0., 1.) * min(1., uBall[i].w * uBall[i].w / (l * l)); }   // the fighters darken the ground near them
    float tip = smoothstep(uTipY.x, uTipY.y, vRest.y); vec3 lit = mix(uLit, uTip, tip), shade = mix(uShade, uTip * uShade / max(uLit, .02), tip * .6);
    float key = pow(clamp((nl + .28) / 1.28, 0., 1.), 1.15) * sh, sky = mix(n.y, n.z, .4) * .5 + .5, k = .82 * key + .34 * sky * mix(.35, 1., ao);
    c = mix(shade, lit, clamp(k, 0., 1.)); c += lit * max(k - 1., 0.) * .8;
    c *= mix(shade * .75 + .2, vec3(1.), smoothstep(0., .75, ao)); c *= 1. + marks * .22 * uSurf.x;                    // creases go deeper in the same colour, never grey
    c += uGlow * exp(-pow((k - .42) / .2, 2.)) * .10 * ao;                                                             // light bleeding through skin
    vec3 h = normalize(uSun + V); float g = uSurf.w, hl = pow(max(dot(n, h), 0.), mix(9., 60., g));
    c += (hl * g * .5 * sh + pow(1. - nv, 4.) * .10 * sky) * ao * vec3(.92, .98, 1.) * step(.001, uSurf.w);
    if (uKind == 2) { float f = .045 + .955 * pow(1. - nv, 5.); c = c * (1. - f) + studio(reflect(-V, N), .02) * f * mix(.5, 1., ao); }   // glossy eyes
    if (uFar > 0.) c = mix(c, uHazeC, clamp(uFar * smoothstep(.9, -1.5, vP.y) + .12 * uFar, 0., .85));
  }
  o = vec4(toScreen(c), 1.);
}`;
const FLAT_VS = `layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor; uniform mat4 uModel, uView; uniform float uBoil; out vec3 vN; ${TURNED} void main() { vN = turned(aNor.xyz); gl_Position = uView * uModel * vec4(aPos, 1.); }`;
const DEPTH_FS = `in vec3 vN; out vec4 o; void main() { o = vec4(1.); }`;
const BACK_FS = `in vec3 vN; out vec4 o; void main() { o = vec4(normalize(vN) * .5 + .5, 1.); }`;
// slime: light bends through it, the thick parts drink the red and blue, and the wet skin mirrors the studio
const SLIME_FS = STUDIO + `
in vec3 vRest, vP, vN, vRN; in float vAo; out vec4 o; uniform sampler2D uScene, uBack, uBackZ; uniform vec2 uPx; uniform float uRange, uBoil;
void main() {
  vec3 V = eye(vP); vec3 rip = sin(vRest.yzx * vec3(23., 19., 27.) + uBoil) * .5 + sin(vRest.zxy * vec3(41., 37., 33.) - uBoil) * .3; vec3 N = normalize(normalize(vN) + rip * .035);
  vec2 uv = gl_FragCoord.xy * uPx, s = vec2(dot(N, uRight), dot(N, uUp)); float nv = max(dot(N, V), 0.);
  float th = max((texture(uBackZ, uv).r - gl_FragCoord.z) * uRange, 0.); vec3 B = texture(uBack, uv).xyz * 2. - 1.; vec2 sb = vec2(dot(B, uRight), dot(B, uUp));
  vec2 off = -(s * .20 + sb * .13) * min(th, .7) / (2. * uFrame.zw); float thin = smoothstep(0., .1, th);
  float lod = 1. + th * 3.4; vec3 bg = toLin(textureLod(uScene, uv + off, lod).rgb) * .7 + toLin(textureLod(uScene, uv + off * 1.25, lod + 1.2).rgb) * .3;
  float path = th * 1.9; vec3 c = bg * exp(-path * vec3(4.6, .95, 7.2));                                              // green jelly: deeper where it is thicker
  float lit = clamp(dot(N, uSun) * .5 + .5, 0., 1.), exitL = pow(clamp(dot(B, -uSun) * .5 + .62, 0., 1.), 5.);
  c += vec3(.03, .30, .045) * (1. - exp(-path * 3.2)) * (.10 + .30 * lit);                                              // cloudy glow inside
  c += vec3(.38, .92, .14) * exitL * exp(-path * vec3(1.2, .35, 2.)) * .2 * thin;                                       // light gathers on the far side, away from the lamp
  const vec4 Q[9] = vec4[9](vec4(.45,-.05,.034,.3), vec4(.62,-.26,.022,.5), vec4(.72,-.12,.015,.2), vec4(.83,-.34,.028,.4), vec4(.55,-.42,.016,.6), vec4(.93,-.02,.013,.4), vec4(.70,-.46,.012,.2), vec4(.36,-.33,.014,.5), vec4(.79,.02,.02,.3));
  for (int i = 0; i < 9; i++) { vec2 d = (vRest.xy - vec2(.02, 0.) - s * .09 * Q[i].w - Q[i].xy) / Q[i].z; float l = length(d); if (l < 1.) { float e = smoothstep(.55, 1., l) * smoothstep(1., .9, l);
    c *= 1. - .45 * e * step(0., dot(d, vec2(-.5, .8))); c += vec3(.55, 1., .45) * (e * max(dot(d, vec2(.5, -.8)), 0.) * .8 + smoothstep(.3, .0, length(d - vec2(-.38, .42))) * 1.1) * step(.1, th); } }   // air bubbles
  float f = .045 + .955 * pow(1. - nv, 5.); vec3 r = reflect(-V, N); c = c * (1. - f) + studio(r, .015) * f * 1.35;
  o = vec4(toScreen(c), 1.);
}`;
// glass: a thin clear dome. It hardly bends the view (both faces run side by side), tints a little where you look along the glass, and mirrors the softbox
const GLASS_FS = STUDIO + `
in vec3 vRest, vP, vN, vRN; in float vAo; out vec4 o; uniform sampler2D uScene; uniform vec2 uPx;
void main() {
  vec3 N = normalize(vN), V = eye(vP); vec2 uv = gl_FragCoord.xy * uPx, s = vec2(dot(N, uRight), dot(N, uUp)); float nv = clamp(dot(N, V), 0., 1.), rim = 1. - nv;
  vec2 off = -s * .006 * (1. - nv / sqrt(1.1025 + nv * nv)) / (2. * uFrame.zw);   // a thin shell only nudges the view by less than its own thickness
  vec3 c;
  c.r = texture(uScene, uv + off * .96).r; c.g = texture(uScene, uv + off).g; c.b = texture(uScene, uv + off * 1.04).b; c = toLin(c);
  float open = smoothstep(-.75, .1, dot(N, uUp));   // low on the helmet his own body blocks the room, so the glass there is simply clear
  float wall = min(1. / max(nv, .08) - 1., 9.); c *= exp(-wall * open * vec3(.03, .013, .013));                             // the glass itself, seen edge-on
  float f = (.04 + .96 * pow(rim, 5.)) * open; vec3 r = reflect(-V, N);
  c = c * (1. - f) + studio(r, 0.) * f * .8;
  o = vec4(toScreen(c), 1.);
}`;
const QUAD_VS = `out vec2 uv; void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;
const SKY_FS = STUDIO + `in vec2 uv; out vec4 o; void main() { float y = uFrame.y + (uv.y * 2. - 1.) * uFrame.w; vec3 c = mix(uSkyC, uSkyB, smoothstep(-.7, .45, y)); c = mix(c, uSkyA, smoothstep(.2, 1.7, y)); o = vec4(toScreen(c), 1.); }`;
const COPY_FS = `in vec2 uv; out vec4 o; uniform sampler2D uTex; void main() { o = texture(uTex, uv); }`;
const BLUR_FS = `in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uDir; void main() { vec3 c = vec3(0.); float w = 0.; for (int i = -7; i <= 7; i++) { float x = float(i) / 3.2, k = exp(-.5 * x * x); c += texture(uTex, uv + uDir * x).rgb * k; w += k; } o = vec4(c / w, 1.); }`;
const LAST_FS = `in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform float uFlick; void main() { vec3 c = texture(uTex, uv).rgb * uFlick; float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); o = vec4(c + (n - .5) / 255., 1.); }`;
// the clay's surface, worked out once: slope in red and green, height in blue. It tiles.
const MARKS_FS = `in vec2 uv; out vec4 o;
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, per), b = mod(i + 1., per); return mix(mix(h2(a), h2(vec2(b.x, a.y)), f.x), mix(h2(vec2(a.x, b.y)), h2(b), f.x), f.y); }
float height(vec2 u) {
  float d = ns(u * 7., vec2(7.)) * .55 + ns(u * 15. + 3., vec2(15.)) * .25;                                            // dents
  vec2 w = u + (vec2(ns(u * 6., vec2(6.)), ns(u * 6. + 9., vec2(6.))) - .5) * .05;
  float s = ns(w * vec2(130., 9.), vec2(130., 9.)) * .5 + ns(w * vec2(64., 5.) + 7., vec2(64., 5.)) * .5; float m = smoothstep(.35, .75, ns(u * 5. + 2., vec2(5.)));
  float g = ns(u * 190., vec2(190.)) * .025 + ns(u * 90., vec2(90.)) * .035, t = 0.;
  for (int i = 0; i < 4; i++) { float k = float(i); vec2 c = vec2(h2(vec2(k, 3.)), h2(vec2(k, 7.))), q = fract(u - c + .5) - .5; float a = h2(vec2(k, 11.)) * 6.28; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; q.y *= .78; float r = length(q + vec2(0., .03) * sin(q.x * 30.)), e = smoothstep(.085, .05, length(q)); t += e * (sin(r * 560.) * .02 - .12); }   // thumbprints
  return d * .55 + s * m * .16 + g + t * .7;
}
void main() { float e = 1. / 1024., a = height(uv); vec2 g = vec2(height(fract(uv + vec2(e, 0.))) - a, height(fract(uv + vec2(0., e))) - a) / e; o = vec4(clamp(g * .035, -.5, .5) + .5, clamp(a, 0., 1.), 1.); }`;

/* ---------- the model file ---------- */
async function unpack(res) {
  const b = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const h = new Uint32Array(b, 0, 3), [nc, ns, nv] = h, H = new Uint32Array(b, 12, nc * 5), u8 = new Uint8Array(b, 12 + nc * 20); let at = 0;
  const u16 = n => { const lo = u8.subarray(at, at + n), hi = u8.subarray(at + n, at + 2 * n); at += 2 * n; return i => lo[i] | hi[i] << 8; };
  const sym = u16(ns), rx = u16(nv), ry = u16(nv), rz = u16(nv), oc = u8.subarray(at, at + nv); let own = at + nv;
  const Q = new Int32Array(nv * 3), P = new Float32Array(nv * 3), A = new Uint8Array(nv), chunks = []; let s = 0, v = 0, total = 0; for (let i = 0; i < nc; i++) total += H[i * 5 + 2];
  const I = new Uint16Array(total * 3), un = z => z & 1 ? -(z + 1) / 2 : z / 2; let t = 0;
  for (let c = 0; c < nc; c++) {
    const [g, m, nt, n, den] = H.subarray(c * 5, c * 5 + 5), v0 = v, t0 = t, end = t + nt * 3, used = new Set(), key = (a, b) => a * 65536 + b;
    const add = (x, y, z, a) => { Q[3 * v] = x + un(rx(v)); Q[3 * v + 1] = y + un(ry(v)); Q[3 * v + 2] = z + un(rz(v)); A[v] = a + un(oc[v]); return v++; };
    const next = (x, y, z, a) => { const k = sym(s++); return k ? v - 1 - (k - 2) : add(x, y, z, a); };
    let lx = 0, ly = 0, lz = 0, la = 63;
    while (t < end) {                             // walk across the surface: every new point is guessed from its neighbours, the file only holds the small miss
      const x = next(lx, ly, lz, la), y = next(Q[3 * x], Q[3 * x + 1], Q[3 * x + 2], A[x]), z = next(Q[3 * y], Q[3 * y + 1], Q[3 * y + 2], A[y]);
      lx = Q[3 * x]; ly = Q[3 * x + 1]; lz = Q[3 * x + 2]; la = A[x]; I[t++] = x; I[t++] = y; I[t++] = z; used.add(key(x, y)); used.add(key(y, z)); used.add(key(z, x)); const q = [x, y, z, y, z, x, z, x, y];
      for (let i = 0; i < q.length; i += 3) { const a = q[i], b = q[i + 1], o = q[i + 2], k = key(b, a); if (used.has(k)) continue; if (sym(s) === 1) { s++; continue; }
        const w = next(Q[3 * a] + Q[3 * b] - Q[3 * o], Q[3 * a + 1] + Q[3 * b + 1] - Q[3 * o + 1], Q[3 * a + 2] + Q[3 * b + 2] - Q[3 * o + 2], (A[a] + A[b]) >> 1);
        used.add(k); used.add(key(a, w)); used.add(key(w, b)); I[t++] = b; I[t++] = a; I[t++] = w; q.push(a, w, b, w, b, a); }
    }
    for (let i = v0 * 3; i < v * 3; i++) P[i] = Q[i] / den;
    chunks.push({g: g & 255, b: g >> 8, m: MATS[m], at: t0, n: nt * 3, v0, v1: v}); if (c % 6 === 5) await new Promise(r => setTimeout(r));    // let the page breathe
  }
  const N = new Float32Array(nv * 3), nor = new Int8Array(nv * 4);
  for (let i = 0; i < I.length; i += 3) { const p = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], e = (a, b) => [P[p[b]] - P[p[a]], P[p[b] + 1] - P[p[a] + 1], P[p[b] + 2] - P[p[a] + 2]], a = e(0, 1), c = e(0, 2), n = norm([a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]);
    for (let k = 0; k < 3; k++) { const x = norm(e(k, (k + 1) % 3)), y = norm(e(k, (k + 2) % 3)), w = Math.acos(clamp(x[0] * y[0] + x[1] * y[1] + x[2] * y[2], -1, 1)); for (let j = 0; j < 3; j++) N[p[k] + j] += n[j] * w; } }
  for (let i = 0; i < nv; i++) { const l = Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) || 1; for (let j = 0; j < 3; j++) nor[4 * i + j] = Math.round(N[3 * i + j] / l * 127); nor[4 * i + 3] = A[i] * 2; }
  for (const c of chunks) if (c.m === 'blade') for (let i = c.v0; i < c.v1; i++) for (let j = 0; j < 3; j++) nor[4 * i + j] = u8[own++] << 24 >> 24;   // the steel keeps its own sculpted facets
  return {P, nor, I, chunks};
}

/* ---------- small matrix helpers (column by column) ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
// an un-angled (orthographic) view: right, up, back are the camera's own directions
const ortho = (R, U, B, at, hw, hh, near, far) => { const d = v => v[0] * at[0] + v[1] * at[1] + v[2] * at[2], k = 2 / (far - near); return new Float32Array([R[0] / hw, U[0] / hh, -B[0] * k, 0, R[1] / hw, U[1] / hh, -B[1] * k, 0, R[2] / hw, U[2] / hh, -B[2] * k, 0, -d(R) / hw, -d(U) / hh, d(B) * k - (far + near) / (far - near), 1]); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// scale, then turn (y, then z), then move, all around a pivot
const place = (pv, mv, sc, ry, rz) => { const cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz), m = [cy * cz * sc[0], sz * sc[0], -sy * cz * sc[0], 0, -cy * sz * sc[1], cz * sc[1], sy * sz * sc[1], 0, sy * sc[2], 0, cy * sc[2], 0, 0, 0, 0, 1];
  for (let r = 0; r < 3; r++) m[12 + r] = pv[r] + mv[r] - (m[r] * pv[0] + m[4 + r] * pv[1] + m[8 + r] * pv[2]); return new Float32Array(m); };
const ONE = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

export async function startHero(box, {model, view: fixedView} = {}) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'default'});   // the drawing is kept, so a turning page can copy it
  if (!gl || !window.DecompressionStream) return;                      // very old browser: the still picture stays
  const data = await unpack(await (model || fetch(new URL('./scene.bin?v=2', import.meta.url))));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!fixedView;

  // pivots: bunsoootchi stands on his feet, the slime floats around its middle, the grass bends from the ground
  const bounds = f => { const a = [9, 9, 9], b = [-9, -9, -9]; data.chunks.filter(f).forEach(c => { for (let i = c.v0; i < c.v1; i++) for (let k = 0; k < 3; k++) { const x = data.P[3 * i + k]; a[k] = Math.min(a[k], x); b[k] = Math.max(b[k], x); } }); return {a, b, c: a.map((x, k) => (x + b[k]) / 2)}; };
  const bb = bounds(c => c.g === BUNS || c.g === DOME), sb = bounds(c => c.g === SLIME), feet = [bb.c[0], bb.a[1], bb.c[2]];
  const tufts = [...new Set(data.chunks.filter(c => c.g >= TUFT).map(c => c.g))].map(g => { const t = bounds(c => c.g === g); return {g, p: [t.c[0], t.a[1], t.c[2]]}; });
  // joints: shoulders, neck, and hips. An arm lifts along the line of its own blade
  const JOINTS = {1: [-.62, -.64, .02], 2: [-.7, -.67, .07], 3: [-.6, -.68, -.045], 4: [-.68, -.77, .07], 5: [-.575, -.77, -.02]}, MIDDLE = [-.62, -.46, .02];
  const armUp = [2, 3].map(b => { const t = bounds(c => c.g === BUNS && c.b === b && c.m === 'blade').c, d = norm([t[0] - JOINTS[b][0], 0, t[2] - JOINTS[b][2]]); return [-d[2], 0, d[0]]; });
  const eye = bounds(c => c.g === SLIME && c.b === 1).c, drops = [3, 4, 5, 6].map(b => ({b, c: bounds(c => c.g === SLIME && c.b === b).c}));
  const model4 = new Map(), keyOf = c => c.g < 2 || c.g === DOME ? (c.g === SLIME ? 'S' : 'B') + c.b : c.g;     // every joint has its own place
  data.chunks.forEach(c => { c.k = keyOf(c); }); let extra = [];                                             // flying goo: copies of the slime's own drops

  /* ---------- graphics card set-up ---------- */
  const G = {};
  function setup() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, HEAD + src); gl.compileShader(s); return s; };
    const prog = (vs, fs) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); p.why = () => gl.getShaderInfoLog(a) + gl.getShaderInfoLog(b) + gl.getProgramInfoLog(p); return p; };
    G.p = {clay: prog(VS, CLAY_FS), depth: prog(FLAT_VS, DEPTH_FS), back: prog(FLAT_VS, BACK_FS), slime: prog(VS, SLIME_FS), glass: prog(VS, GLASS_FS), sky: prog(QUAD_VS, SKY_FS), copy: prog(QUAD_VS, COPY_FS), blur: prog(QUAD_VS, BLUR_FS), last: prog(QUAD_VS, LAST_FS), marks: prog(QUAD_VS, MARKS_FS)};
    G.vao = gl.createVertexArray(); gl.bindVertexArray(G.vao);
    const buf = (t, d) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, d, gl.STATIC_DRAW); };
    buf(gl.ARRAY_BUFFER, data.P); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    buf(gl.ARRAY_BUFFER, data.nor); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 0, 0);
    buf(gl.ELEMENT_ARRAY_BUFFER, data.I); G.none = gl.createVertexArray();
    const samp = (min, cmp) => { const s = gl.createSampler(); gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, min); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, cmp ? gl.LINEAR : gl.NEAREST); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.samplerParameteri(s, w, gl.CLAMP_TO_EDGE)); if (cmp) { gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.samplerParameteri(s, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); } return s; };
    G.near = samp(gl.NEAREST, false); G.cmp = samp(gl.LINEAR, true); G.shadow = target(1024, 1024, {depthTex: true}); G.size = '';
  }
  function tex(w, h, f, mips) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, f, w, h);
    const d = f === gl.DEPTH_COMPONENT24, e = d ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : e); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, e); if (!(mips === 'tile')) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); } return t; }
  function target(w, h, {depthTex, depth, msaa, mips} = {}) { const o = {w, h, f: gl.createFramebuffer()}; if (!msaa) o.t = tex(w, h, gl.RGBA8, mips); if (depthTex) o.z = tex(w, h, gl.DEPTH_COMPONENT24); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f);
    const rb = (f, at) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, msaa || 0, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); (o.rb ||= []).push(r); };
    if (o.t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); else rb(gl.RGBA8, gl.COLOR_ATTACHMENT0); if (o.z) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, o.z, 0); else if (depth) rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT); return o; }
  const drop = o => { if (!o) return; gl.deleteFramebuffer(o.f); [o.t, o.z].forEach(t => t && gl.deleteTexture(t)); (o.rb || []).forEach(r => gl.deleteRenderbuffer(r)); };
  // compile everything side by side in the background, so the page never freezes
  async function ready() {
    const ext = gl.getExtension('KHR_parallel_shader_compile'), all = Object.values(G.p);
    if (ext) while (!gl.isContextLost() && !all.every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 16));
    for (const p of all) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(p.why()); p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); p.u[a.name.replace('[0]', '')] = {l: gl.getUniformLocation(p, a.name), t: a.type}; } }
    G.marks = target(1024, 1024, {mips: 'tile'}); pass(G.marks, 'marks', {}); gl.bindTexture(gl.TEXTURE_2D, G.marks.t); gl.generateMipmap(gl.TEXTURE_2D);
  }
  const set = (p, o) => { for (const k in o) { const u = p.u[k], v = o[k]; if (!u || v == null) continue; const {l, t} = u;
    if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.INT || t === gl.SAMPLER_2D || t === gl.SAMPLER_2D_SHADOW) gl.uniform1i(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); } };
  const bind = (unit, t, s = null) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.bindSampler(unit, s); };
  const into = o => { gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null); gl.viewport(0, 0, o ? o.w : canvas.width, o ? o.h : canvas.height); };
  function pass(to, name, u, t) { into(to); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(G.none); const p = G.p[name]; gl.useProgram(p); if (t) { bind(0, t); u.uTex = 0; } set(p, u); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  /* ---------- look ---------- */
  const sun = norm(SUN), look = {};
  for (const [k, [lit, shade, bump, gloss, size, x = {}]] of Object.entries(CLAY)) look[k] = {uKind: x.kind || 0, uLit: lin(lit), uShade: lin(shade), uSurf: [bump, 0, size, gloss], uGlow: x.glow ? lin(x.glow) : [0, 0, 0], uTip: lin(x.tip || lit), uTipY: x.tipY || [50, 51], uFar: 0};
  for (const [k, [c, r, grey, own]] of Object.entries(METAL)) look[k] = {uKind: 1, uLit: lin(c), uSurf: [0, 0, 1, r], uFar: 0, uGrey: grey, uOwn: own};
  look.hill.uFar = .55; look.cloud.uFar = .001;
  const sR = norm(cross([0, 1, 0], sun)), sU = cross(sun, sR), sAt = [0, -.75, 0], sW = 4.15, sH = 1.75, sD = 12, sunView = ortho(sR, sU, sun, sAt.map((x, k) => x + sun[k] * 6), sW, sH, 0, sD);
  const base = {uSun: sun, uSkyA: lin(SKY[0]), uSkyB: lin(SKY[1]), uSkyC: lin(SKY[2]), uHazeC: lin(HAZE), uShadow: sunView, uSpan: [2 * sW, 2 * sH, sD]};

  /* ---------- drawing ---------- */
  const act = {fight: null, next: null, look: 0, lookNow: 0, flee: [0, 0], fleeNow: [0, 0]}, pose = {n: -1, boil: 0, flick: 1, shake: 0};
  const NEAR = 4, FAR_Z = 30; let W = 1, H = 1, cam = null, camKey = '', farKey = '';
  const lean = {x: 0, y: 0, nx: 0, ny: 0};                             // mouse or phone tilt, -1..1
  function frame() {
    const a = W / H; let h = fixedView ? fixedView.h : Math.min(Math.max(SHOT.h, SHOT.minW / a), 2 * EDGE / a); const half = h * a / 2, yaw = lean.nx * 4 * Math.PI / 180;
    const x = clamp(SHOT.x + lean.nx * .04 * h, Math.min(0, -EDGE + half), Math.max(0, EDGE - half)), y = SHOT.y - lean.ny * .03 * h + pose.shake, r = yaw + TURN;
    const B = [Math.sin(r) * Math.cos(TILT), Math.sin(TILT), Math.cos(r) * Math.cos(TILT)], R = [Math.cos(r), 0, -Math.sin(r)], U = cross(B, R), at = [x + CAM_Z * Math.sin(yaw), y + CAM_Z * Math.tan(TILT), CAM_Z * Math.cos(yaw)];
    cam = {view: ortho(R, U, B, at, half, h / 2, NEAR, FAR_Z), u: {uCam: B, uRight: R, uUp: U, uFrame: [x, y, half, h / 2]}, x, y, half, hh: h / 2, R, U}; camKey = [x, y, r, h, W, H].map(v => v.toFixed(5)).join();
  }
  function sizes() {
    const pr = fixedView ? 1 : Math.min(devicePixelRatio || 1, 2), w = Math.max(1, Math.round(W * pr)), h = Math.max(1, Math.round(H * pr)), k = w + 'x' + h; if (G.size === k) return; G.size = k;
    canvas.width = w; canvas.height = h; [G.ms, G.scene, G.end, G.back, G.farA, G.farB].forEach(drop); const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), h2 = x => Math.max(1, x >> 1);
    G.ms = target(w, h, {msaa: n, depth: true}); G.scene = target(w, h, {mips: true}); G.end = target(w, h); G.back = target(w, h, {depthTex: true}); G.farA = target(h2(w), h2(h), {depth: true}); G.farB = target(h2(w), h2(h)); farKey = '';
  }
  const draw = (name, u, pick, each) => { const p = G.p[name]; gl.useProgram(p); gl.bindVertexArray(G.vao); set(p, {...base, ...cam.u, uBoil: 0, ...u}); for (const c of data.chunks) if (pick(c)) { if (each) set(p, each(c)); const go = m => { set(p, {uModel: m}); gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_SHORT, c.at * 2); }; go(model4.get(c.k) || ONE); if (c.g === SLIME) for (const x of extra) if (x.k === c.k) go(x.m); } };
  const boilOf = c => c.g === BUNS || c.g === SLIME ? pose.boil : 0;
  const clayOf = c => ({...look[c.m], uBoil: boilOf(c), uGround: c.g === SET || c.g >= TUFT ? 1 : 0});
  function shadows() { into(G.shadow); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.colorMask(false, false, false, false); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); draw('depth', {uView: sunView}, c => c.g !== FAR && c.g !== DOME); gl.colorMask(true, true, true, true); }
  function backdrop() {                                                // sky, hills, and clouds, softly out of focus. Only redrawn when the view moves
    if (farKey === camKey) return; farKey = camKey; pass(G.farA, 'sky', {...base, ...cam.u}); into(G.farA); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); units(); draw('clay', {uView: cam.view, uMarks: 1, uDepth: 2, uDepthC: 3}, c => c.g === FAR, clayOf);
    for (let i = 0; i < 2; i++) { const s = BLUR * (i ? .6 : 1); pass(G.farB, 'blur', {uDir: [s / (2 * cam.half), 0]}, G.farA.t); pass(G.farA, 'blur', {uDir: [0, s / (2 * cam.hh)]}, G.farB.t); }
  }
  const units = () => { bind(1, G.marks.t); bind(2, G.shadow.z, G.near); bind(3, G.shadow.z, G.cmp); };
  const resolve = to => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, G.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to.f); gl.blitFramebuffer(0, 0, to.w, to.h, 0, 0, to.w, to.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
  function render(newPose) {
    if (gl.isContextLost()) return; sizes(); if (newPose) shadows(); backdrop();
    pass(G.ms, 'copy', {}, G.farA.t); into(G.ms); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); units();
    const ball = (m, p) => [0, 1, 2].map(k => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]), m0 = model4.get('B0') || ONE, m1 = model4.get('S0') || ONE;
    gl.disable(gl.CULL_FACE); draw('clay', {uView: cam.view, uMarks: 1, uDepth: 2, uDepthC: 3}, c => c.g !== FAR && c.m !== 'slime' && c.g !== DOME, clayOf2(new Float32Array([...ball(m0, [-.64, -.66, .02]), .2, ...ball(m1, sb.c), .3])));
    // the slime needs to know how thick it is: note where its far side ends
    into(G.back); gl.clearDepth(0); gl.clearColor(.5, .5, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.GREATER); gl.disable(gl.CULL_FACE); draw('back', {uView: cam.view}, c => c.m === 'slime'); gl.depthFunc(gl.LESS); gl.clearDepth(1);
    resolve(G.scene); bind(0, G.scene.t); gl.generateMipmap(gl.TEXTURE_2D);
    into(G.ms); gl.enable(gl.CULL_FACE); bind(1, G.back.t); bind(2, G.back.z, G.near); const px = [1 / G.ms.w, 1 / G.ms.h];
    draw('slime', {uView: cam.view, uScene: 0, uBack: 1, uBackZ: 2, uPx: px, uRange: FAR_Z - NEAR}, c => c.m === 'slime', c => ({uBoil: pose.n * .35}));
    if (act.fight) { resolve(G.scene); into(G.ms); }                    // so the helmet also shows slime that is behind it
    draw('glass', {uView: cam.view, uScene: 0, uPx: px}, c => c.g === DOME);
    resolve(G.end); pass(null, 'last', {uFlick: pose.flick}, G.end.t);
  }
  const clayOf2 = balls => c => ({...clayOf(c), uBall: balls});

  /* ---------- stop-motion: every pose is set by hand, twelve a second ---------- */
  const rnd = (n, k) => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  const about = (pv, axis, ang, mv = [0, 0, 0]) => { const c = Math.cos(ang), s = Math.sin(ang), [x, y, z] = axis, k = 1 - c, m = [x * x * k + c, y * x * k + z * s, z * x * k - y * s, 0, x * y * k - z * s, y * y * k + c, z * y * k + x * s, 0, x * z * k + y * s, y * z * k - x * s, z * z * k + c, 0, 0, 0, 0, 1]; for (let r = 0; r < 3; r++) m[12 + r] = pv[r] + mv[r] - (m[r] * pv[0] + m[4 + r] * pv[1] + m[8 + r] * pv[2]); return new Float32Array(m); };   // turn around an axis through a joint
  const UP = [0, 1, 0], OUT = [0, 0, 1];
  const tell = () => box.dispatchEvent(new CustomEvent('fight', {detail: act.fight ? FIGHTS[act.fight.who].len / FPS : 0}));   // the attack button listens: how many seconds this fight takes, or 0 when it is over
  const attack = who => { if (act.fight) act.next = who; else { act.fight = {who, n: pose.n + 1}; tell(); } };   // during a fight, the next one waits its turn
  function setPose(n) {
    const t = n / FPS, wave = (p, o = 0) => Math.sin(t * Math.PI * 2 / p + o), hand = still ? 0 : 1; pose.n = n; pose.boil = still ? 0 : Math.floor(n / 2) % 5; pose.flick = still ? 1 : 1 + rnd(n, 9) * .004;
    if (act.fight && n - act.fight.n >= FIGHTS[act.fight.who].len) { act.fight = act.next && {who: act.next, n}; act.next = null; tell(); }
    const F = act.fight && FIGHTS[act.fight.who], f = F ? n - act.fight.n : 0, B = F ? F.buns : {}, S = F ? F.slime : {}; pose.shake = F ? shake(F.shake, f) : 0;
    act.lookNow += ((F ? 0 : act.look) - act.lookNow) * .38; for (let k = 0; k < 2; k++) act.fleeNow[k] += ((F ? 0 : act.flee[k]) - act.fleeNow[k]) * .42;
    // bunsoootchi: a slow breath, and whatever the fight asks for. Only his clay body squashes; his head, helmet, arms, and blades ride along unchanged
    const b = wave(3.2), q = track(B.squash, f) * 1.3, by = track(B.y, f) + (F ? hop(F.hopsB, f) : 0), air = about(MIDDLE, OUT, track(B.flip, f), [track(B.x, f) + hand * rnd(n, 1) * .0015, by, 0]);
    const stand = q => mul(air, place(feet, [0, 0, 0], [1 - .008 * b + q * .5, 1 + .018 * b - q, 1 - .008 * b + q * .5], act.lookNow + track(B.turn, f) + track(B.spin, f, true), track(B.lean, f) + hand * rnd(n, 2) * .004)), root = stand(q), firm = stand(0); model4.set('B0', root);
    const spot = (m, p) => [0, 1, 2].map(k => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]);
    const joint = (k, m) => { if (!F) return model4.set('B' + k, root); const o = mul(k > 3 ? root : firm, m), a = spot(root, JOINTS[k]), c = spot(o, JOINTS[k]); for (let i = 0; i < 3; i++) o[12 + i] += a[i] - c[i]; model4.set('B' + k, o); };
    const arm = (k, lift, swing) => joint(k, mul(about(JOINTS[k], UP, swing), about(JOINTS[k], armUp[k - 2], lift)));
    joint(1, mul(about(JOINTS[1], OUT, track(B.nod, f)), about(JOINTS[1], UP, track(B.look, f)))); arm(2, track(B.liftL, f), track(B.swingL, f)); arm(3, track(B.liftR, f), track(B.swingR, f));
    joint(4, about(JOINTS[4], OUT, track(B.legL, f))); joint(5, about(JOINTS[5], OUT, track(B.legR, f)));
    // the slime: floating jelly that bobs, squashes, and stretches. Its loose drops trail a little behind it
    const bob = wave(1.8), w = wave(.9, .6), slimeAt = f => { const s = track(S.squash, f) + (F ? wobble(F.hits, f) : 0); return place(sb.c, [act.fleeNow[0] + track(S.x, f), .06 * bob + act.fleeNow[1] + track(S.y, f), 0], [(1 + .035 * w) * (1 - s), (1 - .04 * w) * (1 + .8 * s), (1 + .035 * w) * (1 - .35 * s)], 0, .05 * wave(2.6) - act.fleeNow[0] * .6 + track(S.roll, f) + hand * rnd(n, 3) * .003); };
    const jelly = slimeAt(f); model4.set('S0', jelly); model4.set('S1', jelly); model4.set('S2', F ? mul(jelly, about(eye, [1, 0, 0], -clamp(by * .7, 0, .5))) : jelly);     // its eye follows him up into the air
    drops.forEach((d, i) => model4.set('S' + d.b, F ? slimeAt(Math.max(0, f - 1 - i * .5)) : jelly));
    extra = F ? goo(F, f).map(([i, x, y, z, size, long, ang]) => { const d = drops[i], c = d.c; return {k: 'S' + d.b, m: place(c, [x - c[0], y - c[1], z - c[2]], long < 1 ? [size, size * long, size] : [size * long, size / Math.sqrt(long), size / Math.sqrt(long)], 0, ang)}; }) : [];
    tufts.forEach((g, i) => model4.set(g.g, place(g.p, [0, 0, 0], [1, 1, 1], 0, .045 * wave(2.4, i * 1.3) + hand * rnd(n, 20 + i) * .006)));
  }

  /* ---------- mouse, touch, and tilt ---------- */
  const at = (cx, cy) => { const r = canvas.getBoundingClientRect(); return [cam.x + ((cx - r.left) / r.width * 2 - 1) * cam.half, cam.y + (1 - (cy - r.top) / r.height * 2) * cam.hh]; };
  const over = (p, c, rx, ry) => ((p[0] - c[0]) / rx) ** 2 + ((p[1] - c[1]) / ry) ** 2 < 1;
  const who = p => over(p, [bb.c[0], -.42], .42, .52) ? 'buns' : over(p, [sb.c[0] + act.fleeNow[0], sb.c[1]], .5, .42) ? 'slime' : null;
  if (!still) {
    box.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { lean.x = e.clientX / innerWidth * 2 - 1; lean.y = e.clientY / innerHeight * 2 - 1; }
      const p = at(e.clientX, e.clientY); box.style.cursor = who(p) ? 'pointer' : ''; act.look = clamp((p[0] - bb.c[0]) / cam.half * .6, -.35, .35);     // bunsoootchi turns a little toward the cursor
      const dx = (p[0] - sb.c[0]) / cam.half, dy = (p[1] - sb.c[1]) / cam.hh, d = Math.hypot(dx, dy), k = d < .35 ? (.35 - d) / .35 : 0; act.flee = [Math.min(0, -Math.sign(dx || 1) * .18 * k), -Math.sign(dy || 1) * .1 * k];   // the slime backs away, never into the tree
    });
    box.addEventListener('pointerleave', () => { act.look = 0; act.flee = [0, 0]; lean.x = lean.y = 0; });
    box.addEventListener('click', e => { const w = who(at(e.clientX, e.clientY)); if (w) attack(w); askTilt(); });
  }
  // phones: tilting the phone leans the view (iPhones ask for permission on the first tap)
  const onTilt = e => { if (e.gamma == null) return; lean.x = clamp(e.gamma / 25, -1, 1); lean.y = clamp(((e.beta || 45) - 45) / 25, -1, 1); };
  let tiltAsked = false; const DO = window.DeviceOrientationEvent, needsAsk = DO && typeof DO.requestPermission === 'function';
  function askTilt() { if (tiltAsked || !needsAsk) return; tiltAsked = true; DO.requestPermission().then(s => { if (s === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {}); }
  if (DO && !needsAsk && !still) addEventListener('deviceorientation', onTilt);

  /* ---------- run ---------- */
  let visible = true, running = false, live = false;
  const measure = () => { W = box.clientWidth || W; H = box.clientHeight || H; };
  function tick(now) {
    running = false; if (!live || !visible || document.hidden) return;
    if (!box.isConnected || !box.clientWidth) { setTimeout(loop, 400); return; }   // moved off the page: wait, don't draw
    lean.nx += (lean.x - lean.nx) * .05; lean.ny += (lean.y - lean.ny) * .05; const old = camKey, n = Math.floor(now / 1000 * FPS), fresh = n !== pose.n; if (fresh) setPose(n); frame(); if (fresh || camKey !== old) render(fresh); loop();   // between poses nothing is drawn unless the view moves
  }
  function loop() { if (!running && !still) { running = true; requestAnimationFrame(tick); } }
  const again = () => { measure(); if (live && box.clientWidth) { frame(); render(true); } };
  async function begin() { setup(); await ready(); measure(); frame(); setPose(0); render(true); live = true; box.classList.add('ready'); loop(); }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); live = false; box.classList.remove('ready'); });      // the still picture takes over until the graphics card is back
  canvas.addEventListener('webglcontextrestored', () => begin().catch(() => {}));
  box.appendChild(canvas); await begin();
  new ResizeObserver(again).observe(box);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  return still ? null : {attack};
}

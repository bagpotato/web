// The potato in "bagpotato", carved in stone.
// P carries two numbers: the whole part says how open the ring of cards is (0 to 200), the rest is the scroll.
export default `
#define OPEN (floor(P) / 200.)
#define ZOOM (mix(1.72, 2.35, OPEN) * max(1., 1.12 * R.y / R.x))
#define STEP .8
// It rolls around its long axis and rocks the rest of the way, so the outline always reads as a potato.
vec3 turn(vec3 p) {
  float s = fract(P);
  p.xy = rot(.28 + .3 * sin(s * 17.) - OPEN * 1.1) * p.xy;
  p.xz = rot(.45 * sin(T * .21 + s * 11.) + OPEN * .5) * p.xz;
  p.yz = rot(T * .12 + s * 16.) * p.yz;
  return p;
}
// Distance to the nearest eye, in eye sizes. An eye is a short slit, wider than it is tall.
float pit(vec3 q, vec3 c, float r) { vec3 v = q - c; v.x *= .55; return length(v) / r; }
float eyes(vec3 q) {
  float e = pit(q, vec3(.46, .46, .16), .042);
  e = min(e, pit(q, vec3(.12, .30, .44), .05));
  e = min(e, pit(q, vec3(-.30, .45, .22), .045));
  e = min(e, pit(q, vec3(-.62, .12, .34), .04));
  e = min(e, pit(q, vec3(.56, -.10, .46), .045));
  e = min(e, pit(q, vec3(-.14, -.20, .48), .05));
  e = min(e, pit(q, vec3(.26, -.48, .22), .042));
  e = min(e, pit(q, vec3(-.46, -.42, .06), .045));
  e = min(e, pit(q, vec3(.64, .20, -.42), .042));
  e = min(e, pit(q, vec3(.02, .44, -.28), .048));
  e = min(e, pit(q, vec3(-.52, .18, -.36), .045));
  e = min(e, pit(q, vec3(.30, -.26, -.46), .05));
  return min(e, pit(q, vec3(-.24, -.30, -.40), .042));
}
float map(vec3 p) {
  float far = length(p) - 1.05;
  if (far > .25) return far;
  vec3 q = turn(p);
  // An oval with a slight bend, blunter at one end, with a few big soft dents.
  vec3 b = q; b.y -= .06 * q.x * q.x - .02;
  float fat = 1. + .12 * q.x;
  float d = ell(b, vec3(.94, .58 * fat, .54 * fat));
  d += .028 * sin(q.x * 4.3 + 1.) * sin(q.y * 4.6 + .4) * sin(q.z * 4.4 + 2.) + .016 * sin(q.x * 6.5 + q.y * 3.) * cos(q.z * 5.5 - 1.) + .004 * sin(q.x * 19.) * sin(q.y * 17. + 2.) * sin(q.z * 21.);
  // Each eye is a shallow dimple under a faint brow, with a bud in the middle.
  float e = eyes(q);
  return d + .022 * smoothstep(1.4, .2, e) - .012 * smoothstep(.7, 0., abs(e - 2.)) - .012 * smoothstep(.5, 0., e);
}
// Round freckles scattered over the skin, one per cell at most, each of its own size.
float freckles(vec3 q, float size) {
  vec3 c = floor(q * size), f = fract(q * size) - .5;
  float h = hash(c);
  vec3 o = vec3(hash(c + 7.), hash(c + 13.), hash(c + 19.)) * .5 - .25;
  return smoothstep(.34 * h, .2 * h, length(f - o)) * step(.35, h);
}
float tone(vec3 p, vec3 n) {
  vec3 q = turn(p);
  float patches = sin(q.x * 7. + 2.5 * sin(q.y * 6.)) * sin(q.z * 6. + 2. * sin(q.x * 5.) + q.y * 4.);
  // More contrast than the shared light gives: bright on top, a soft shadow line, a little bounce below.
  float light = smoothstep(-.1, .32, dot(n, normalize(vec3(-.45, .75, .55))));
  float spots = max(freckles(q, 11.), .8 * freckles(q + 4.3, 19.));
  return mix(1.7, 1.2, light) * (.93 + .07 * patches) * (1. - .5 * spots) * mix(.4, 1., smoothstep(.3, 1.3, eyes(q)));
}
`;

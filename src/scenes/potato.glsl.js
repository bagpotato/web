// The potato in "bagpotato", carved in stone.
// P carries two numbers: the whole part says how open the ring of cards is (0 to 200), the rest is the scroll.
export default `
#define OPEN (floor(P) / 200.)
#define ZOOM (mix(1.72, 2.35, OPEN) * max(1., 1.3 * R.y / R.x))
#define STEP .75
// It rolls around its long axis and rocks the rest of the way, so the outline always reads as a potato.
vec3 turn(vec3 p) {
  float s = fract(P);
  p.xy = rot(.28 + .3 * sin(s * 17.) - OPEN * 1.1) * p.xy;
  p.xz = rot(.45 * sin(T * .21 + s * 11.) + OPEN * .5) * p.xz;
  p.yz = rot(T * .12 + s * 16.) * p.yz;
  return p;
}
// Distance to the nearest eye, in eye sizes. They are flattened, like a real one.
float pit(vec3 q, vec3 c, float r) { vec3 v = q - c; v.x *= .7; return length(v) / r; }
float eyes(vec3 q) {
  float e = pit(q, vec3(.40, .42, .24), .10);
  e = min(e, pit(q, vec3(-.22, .36, .36), .12));
  e = min(e, pit(q, vec3(-.66, .16, .28), .09));
  e = min(e, pit(q, vec3(.12, -.22, .50), .12));
  e = min(e, pit(q, vec3(.66, .02, -.38), .10));
  e = min(e, pit(q, vec3(-.36, -.18, -.44), .12));
  e = min(e, pit(q, vec3(.10, .32, -.42), .10));
  e = min(e, pit(q, vec3(.52, -.28, .28), .09));
  return min(e, pit(q, vec3(-.30, -.46, .16), .10));
}
float map(vec3 p) {
  float far = length(p) - 1.1;
  if (far > .25) return far;
  vec3 q = turn(p);
  // Bent like a kidney, thicker at one end, with a few big dents.
  vec3 b = q; b.y -= .13 * q.x * q.x - .05;
  float fat = 1. + .16 * q.x - .07 * cos(q.x * 4.5 + .6);
  float d = ell(b, vec3(.92, .54 * fat, .52 * fat));
  d += .03 * sin(q.x * 4.6 + 1.) * sin(q.y * 5.2 + .4) * sin(q.z * 4.8 + 2.) + .005 * sin(q.x * 17.) * sin(q.y * 15. + 2.) * sin(q.z * 19.);
  // Each eye is a dimple under a raised brow.
  float e = eyes(q);
  d += .055 * smoothstep(1., 0., e) - .018 * smoothstep(.6, 0., abs(e - 1.5));
  // Three stubby sprouts at the thick end.
  float s = cap(q, vec3(.70, .30, .06), vec3(.84, .50, .10), .06, .04);
  s = min(s, cap(q, vec3(.80, .22, -.10), vec3(1.0, .32, -.17), .055, .035));
  s = min(s, cap(q, vec3(.58, .38, -.12), vec3(.61, .55, -.17), .05, .035));
  return smin(d, s, .1);
}
float tone(vec3 p, vec3 n) {
  vec3 q = turn(p);
  float speck = step(.972, hash(floor(q * 46.)));
  float skin = .9 + .1 * sin(q.x * 9. + 3. * sin(q.y * 7.)) * sin(q.z * 8. + 2. * sin(q.x * 5.));
  // More contrast than the shared light gives: bright on top, a clear shadow line, a little bounce below.
  float light = smoothstep(-.1, .95, dot(n, normalize(vec3(-.45, .75, .55))));
  return mix(1.7, 1.22, smoothstep(0., .4, light)) * skin * (1. - .55 * speck) * mix(.1, 1., smoothstep(.2, 1.05, eyes(q)));
}
`;

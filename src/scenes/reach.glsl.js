// A cat's paw and the browser's link pointer, reaching for each other through a window.
// The view is flat and nothing crosses the middle, so each half of the screen only measures its own arm.
export default `
#define TALL (R.x < R.y * 1.2)
#define ZOOM (TALL ? 1.6 : 1.5)
#define TOP (TALL ? .44 : .4)
#define STEP .85
float ease() { return 1. - (1. - P) * (1. - P); }
float gap() { return mix(.5, .004, ease()); }

vec3 toPaw(vec3 p) {
  p -= vec3(-gap(), .05 + .012 * sin(T * .9) + .02 * M.y, 0.);
  p.xy = rot(.12 - .16 * (1. - ease()) + .015 * sin(T * .7)) * p.xy;
  return p;
}
vec3 toHand(vec3 p) {
  p -= vec3(gap(), .09 - .012 * sin(T * .8 + 1.) + .045 * M.y, 0.);
  p.xy = rot(.1 + .14 * (1. - ease())) * p.xy;
  return p;
}
// Where each toe is, 0 to 3 from the bottom one. They open as the paw arrives, and one leads.
vec2 toeAt(int i) {
  float open = 1. + .1 * smoothstep(.55, 1., P);
  if (i == 0) return vec2(-.205, -.2 * open);
  if (i == 1) return vec2(-.122, -.08 * open);
  if (i == 2) return vec2(-.095, .074 * open);
  return vec2(-.2, .204 * open);
}
float beans(vec3 p) {
  float d = 9.;
  for (int i = 0; i < 4; i++) d = min(d, ell(p - vec3(toeAt(i) - vec2(.004, 0.), .1), vec3(.046, .036, .03)));
  float pad = ell(p - vec3(-.315, 0., .14), vec3(.058, .075, .035));
  pad = smin(pad, ell(p - vec3(-.37, .07, .13), vec3(.048, .046, .035)), .03);
  pad = smin(pad, ell(p - vec3(-.37, -.07, .13), vec3(.048, .046, .035)), .03);
  return min(d, pad);
}
float paw(vec3 p) {
  float d = cap(p, vec3(-.48, 0., 0.), vec3(-1.05, -.08, -.02), .118, .128);
  d = smin(d, cap(p, vec3(-1.05, -.08, -.02), vec3(-2.6, -.86, -.1), .128, .26), .16);
  d = smin(d, ell(p - vec3(-.33, 0., 0.), vec3(.21, .25, .15)), .12);
  float toes = 9.;
  for (int i = 0; i < 4; i++) toes = min(toes, ell(p - vec3(toeAt(i), .02), vec3(.1, .083, .1)));
  return min(smin(d, toes, .015), beans(p));
}
float hand(vec3 p) {
  float d = box(p - vec3(.61, -.2, 0.), vec3(.22, .265, .1), .09);
  d = smin(d, cap(p, vec3(.067, 0., .02), vec3(.52, 0., .01), .067, .072), .02);
  float curled = cap(p, vec3(.345, -.143, .05), vec3(.52, -.143, .03), .068, .066);
  curled = min(curled, cap(p, vec3(.37, -.28, .05), vec3(.54, -.28, .03), .066, .064));
  curled = min(curled, cap(p, vec3(.42, -.405, .04), vec3(.56, -.4, .02), .06, .06));
  d = smin(d, curled, .012);
  d = smin(d, cap(p, vec3(.45, .125, .04), vec3(.66, -.02, .02), .06, .08), .025);
  d = smin(d, cap(p, vec3(.76, -.18, 0.), vec3(.9, -.17, 0.), .18, .16), .1);
  d = min(d, box(p - vec3(.945, -.17, 0.), vec3(.062, .235, .21), .03));
  return min(d, cap(p, vec3(1.12, -.17, 0.), vec3(3.4, -.17, 0.), .185, .3));
}
// The outline of a window, one dot thick, standing behind both. Its lines are moved to the nearest row of dots.
vec2 snap(vec2 v) { float dot1 = ZOOM / R.y; return (floor(v / dot1 + .5 * R) + .5 - .5 * R) * dot1; }
float frame(vec3 p) {
  vec2 a = snap(vec2(-.5, -TOP)), b = snap(vec2(.5, TOP));
  vec2 q = abs(p.xy - .5 * (a + b)) - .5 * (b - a);
  float d = abs(max(q.x, q.y));
  if (q.x < 0.) d = min(d, abs(p.y - snap(vec2(.34)).y));
  return max(d - .5 * ZOOM / R.y + .002, abs(p.z + .1) - .02);
}
float map(vec3 p) { return min(p.x < 0. ? paw(toPaw(p)) : hand(toHand(p)), frame(p)); }

// The short lines that part the fingers of a link pointer, drawn on the palm.
float folds(vec2 q) {
  float d = min(abs(q.y + .072), min(abs(q.y + .212), abs(q.y + .344)));
  return smoothstep(.006, .014, d + .1 * step(q.x, .4) + .1 * step(.62, q.x));
}
// The shared renderer multiplies its own light by this, so dividing by that light leaves ours.
float tone(vec3 p, vec3 n) {
  float shared = .07 + .8 * max(dot(n, normalize(vec3(-.45, .75, .55))), 0.) + .3 * pow(1. - max(n.z, 0.), 3.);
  if (frame(p) < .004) return (1.1 - L * 1.1) / shared;
  float key = max(dot(n, normalize(vec3(-.25, .6, .75))), 0.);
  float crease = clamp(map(p + n * .06) / .06, 0., 1.);
  float ink = 1.;
  if (p.x < 0.) {
    vec3 q = toPaw(p);
    if (beans(q) < .004) { ink = .16 + .4 * smoothstep(.94, 1., key); crease = 1.; }
    else ink = mix(1., .16, smoothstep(.2, .5, sin(q.x * 19. + sin(q.y * 12.) * .9)) * smoothstep(-.5, -.56, q.x));
  } else {
    vec3 q = toHand(p);
    ink = q.x > 1.04 ? .2 + .3 * step(.5, fract((q.x + q.y) * 7.)) : mix(.1, 1., folds(q.xy));
  }
  float side = 1. - max(n.z, 0.);
  float fill = .16 * max(dot(n, normalize(vec3(.2, -.55, .8))), 0.) * (1. - L);
  float want = (.05 + 1.08 * key + fill) * ink * crease * crease;
  // On paper the edges are drawn in ink; on black they catch light from behind.
  want = L > .5 ? min(want * 1.15 + .08, 1.1 * smoothstep(.16, .54, n.z)) : want + .95 * pow(side, 2.2) * crease;
  return want / shared;
}
`;

// A tabby cat with an old CRT monitor for a head. It rises with P, looks at the pointer and blinks,
// and closes its eyes happily when the pointer is on its face.
// The light here is its own, much harder than the shared one: tone() divides the shared light out.
export default `
#define ZOOM 2.4
#define STEP .75
const vec3 SUN = vec3(-.5, .62, .605);
vec3 body(vec3 p) { p.y -= mix(-1.95, 0., P); return p; }
vec3 head(vec3 p) {
  p = body(p) - vec3(.02, .04, .1);
  p.xy = rot(.07 + .02 * sin(T * .8)) * p.xy;
  p.yz = rot(-.06 - M.y * .2) * p.yz;
  p.xz = rot(-.52 - M.x * .42 + .03 * sin(T * .5)) * p.xz;
  return p;
}
float glass(vec3 q) {
  return max(q.z - .17 + dot(q.xy, q.xy) * .3, box(q - vec3(0., .045, .02), vec3(.44, .34, .2), .05));
}
float crt(vec3 q) {
  float frame = box(q - vec3(0., 0., .15), vec3(.55, .44, .085), .03);
  vec3 o = q - vec3(0., .045, .2);
  frame = max(frame, -box(o, vec3(.41 + o.z * .55, .3 + o.z * .55, .2), .07));
  float k = mix(1., .74, smoothstep(-.12, -.72, q.z));
  float back = box(vec3(q.xy / k, q.z + .3), vec3(.515, .405, .4), .05) * .74;
  float knobs = min(length(q.xy - vec2(.43, -.355)), length(q.xy - vec2(.32, -.355))) - .034;
  return min(min(frame, back), max(knobs, abs(q.z - .24) - .035));
}
float ear(vec3 q) {
  vec3 e = vec3(abs(q.x) - .335, q.y - .42, q.z - .03);
  e.x -= e.y * e.y * .5;
  float w = .2 * pow(max(1. - e.y / .4, 0.), .8);
  float d = max(length(e.xz * vec2(1., 1.7)) - w, max(-e.y - .04, e.y - .4)) * .55;
  return max(d, -ell(e - vec3(0., .1, .13), vec3(.115, .25, .1)));
}
float tail(vec3 b) {
  float w = .05 * sin(T * 1.1);
  vec3 u = vec3(-.4, -1.35, -.15), v = vec3(-.64, -1.06, -.12), x = vec3(-.67 - w * .3, -.78, -.08), y = vec3(-.75 - w, -.55, -.04), z = vec3(-.9 - w * 1.3, -.52 + w * .5, 0.);
  float d = smin(cap(b, u, v, .1, .095), cap(b, v, x, .095, .09), .05);
  return smin(smin(d, cap(b, x, y, .09, .085), .05), cap(b, y, z, .085, .06), .05);
}
float paw(vec3 s) { return ell(s - vec3(.25, -.8, .42), vec3(.13, .1, .13)); }
float fur(vec3 b) {
  float c = cap(b, vec3(0., -.3, .02), vec3(0., -.56, .04), .2, .25);
  c = smin(c, ell(b - vec3(0., -.62, .1), vec3(.3, .3, .26)), .14);
  c = smin(c, ell(b - vec3(0., -1.05, -.2), vec3(.5, .56, .36)), .12);
  vec3 s = vec3(abs(b.x), b.yz);
  c = smin(c, cap(s, vec3(.31, -.58, .02), vec3(.26, -.8, .34), .13, .1), .05);
  c = smin(c, paw(s), .04);
  c = min(c, tail(b));
  // Tufts, so the outline is hair and not plastic.
  return c - .011 * sin(b.x * 34. + sin(b.y * 23.) * 2.2) * sin(b.y * 19. + b.x * 14.);
}
float cable(vec3 b) {
  float d = min(cap(b, vec3(.3, -.2, -.35), vec3(.55, -.42, -.28), .022, .022), cap(b, vec3(.55, -.42, -.28), vec3(.67, -.68, -.2), .022, .022));
  return min(d, min(cap(b, vec3(.67, -.68, -.2), vec3(.62, -.96, -.1), .022, .022), cap(b, vec3(.62, -.96, -.1), vec3(.74, -1.4, 0.), .022, .022)));
}
float map(vec3 p) {
  if (abs(p.x) > 1.05) return abs(p.x) - .95;
  vec3 q = head(p), b = body(p);
  return min(min(min(crt(q), glass(q)), ear(q)), min(fur(b), cable(b)));
}
// The face, on a coarse pixel grid like the cat it comes from.
float face(vec2 q) {
  vec2 f = floor((q - vec2(M.x * .05, .05 + M.y * .035)) * 29.) + .5;
  float a = abs(f.x), side = sign(f.x), near = length(M);
  float shut = max(step(.965, fract(T * .21)), step(.985, fract(T * .21 + .5)));
  vec2 e = vec2(a - 5.5, f.y - 1.);
  float eye = step(abs(e.x), 2.1) * step(abs(e.y), 2.6) * (1. - step(1.6, abs(e.x)) * step(2.1, abs(e.y)));
  vec2 look = floor(M * vec2(1.4, 1.4) + .5);
  eye *= 1. - step(abs(e.x * side - look.x), .6) * step(abs(e.y - look.y), 1.6);
  if (shut > .5) eye = step(abs(e.x), 2.1) * step(abs(e.y + .5), .1);
  if (near < .22 && near > .004) eye = step(abs(e.x), 2.1) * step(abs(e.y - 1.5 + abs(e.x)), .6);
  float on = max(eye, step(a, 1.) * step(abs(f.y + 3.5), .1));
  on = max(on, step(a, .6) * step(abs(f.y + 4.5), .1));
  on = max(on, step(abs(a - 2.), .6) * step(abs(f.y + 5.5), .1));
  return max(on, step(abs(a - 10.), 1.6) * step(abs(abs(f.y + 3.) - 1.5), .1));
}
float shade(vec3 p, vec3 n) {
  float s = 1., t = .03;
  if (dot(n, SUN) <= 0.) return 0.;
  for (int i = 0; i < 16; i++) {
    float d = map(p + SUN * t);
    s = min(s, 9. * d / t);
    if (s < .02) return 0.;
    t += clamp(d, .025, .12);
  }
  return s * dot(n, SUN);
}
float tone(vec3 p, vec3 n) {
  vec3 q = head(p), b = body(p);
  float grain = hash(vec3(gl_FragCoord.xy, 1.)) - .5;
  float dg = glass(q), dc = crt(q), de = ear(q), df = fur(b), dw = cable(b);
  float d = min(min(dg, dc), min(min(de, df), dw));
  float l;
  if (d == dg) {
    float r = length(q.xy - vec2(0., .045));
    float shine = smoothstep(.02, .0, abs(q.x + q.y * .55 + .2) - .035) * smoothstep(.1, .3, q.y);
    l = face(q.xy) > .5 ? 1.2 : .09 * smoothstep(.45, .1, r) + .3 * shine + grain * .05;
  } else {
    float ao = clamp(.35 + map(p + n * .09) * 7.2, 0., 1.);
    float back = pow(max(dot(n, vec3(.93, .25, -.27)), 0.), 2.);
    float lit = shade(p, n);
    // Fur gets some light in the shadow of the monitor; the plastic stays hard.
    if (d == df) lit = lit * .75 + .5 * max(dot(n, normalize(vec3(-.35, -.1, .93))), 0.) * (.5 + .5 * lit);
    l = (.05 + 1.15 * lit) * ao + .55 * back;
    if (d == dc) {
      // The inner slope of the frame falls into the dark.
      if (glass(q) < .1 && q.z < .222 && q.z > .1) l *= .3;
      // Vents along the side and the top, a seam behind the frame, slots for the speaker.
      float side = step(.3, abs(q.x)) * step(abs(q.y), .2);
      float vent = side * step(-.56, q.z) * step(q.z, -.1) * step(.5, fract(q.z * 15.));
      float slot = step(.2, q.z) * step(abs(q.x + .3), .16) * step(abs(q.y + .355), .032) * step(.5, fract(q.x * 26.));
      float ring = step(.2, q.z) * step(abs(min(length(q.xy - vec2(.43, -.355)), length(q.xy - vec2(.32, -.355))) - .043), .009);
      float seam = step(abs(q.z - .1), .03) * step(.05, max(abs(q.x) - .49, abs(q.y) - .38));
      l *= 1. - .92 * max(max(vent, ring), max(slot, seam));
      l += .06;
    } else if (d == de) {
      vec3 e = vec3(abs(q.x) - .335, q.y - .42, q.z - .03);
      if (ell(e - vec3(0., .1, .13), vec3(.115, .25, .1)) < .012) l = l * .25 + .5 * step(.72, sin(e.x * 90. + e.y * 20.)) * step(e.y, .16);
    } else if (d == df) {
      // Tabby coat: bands on the flanks, rings on the tail, a plain white chest.
      float hair = hash(vec3(floor(b.x * 90. + sin(b.y * 40.)), floor(b.y * 16.), 2.));
      float chest = smoothstep(.2, .09, abs(b.x) + max(-b.y - .78, 0.) * 1.6);
      float band = sin(b.y * 38. + abs(b.x) * 22. + sin(b.x * 21.) * .8);
      if (tail(b) < .03 && b.x < -.4) band = sin((b.y - b.x * .9) * 27.);
      // White socks with toes.
      vec3 s = vec3(abs(b.x), b.yz);
      float sock = smoothstep(.07, .03, paw(s));
      band = mix(band, -1., sock);
      l *= mix(smoothstep(-.02, .1, paw(s)), 1., sock);
      l *= 1. - .95 * sock * step(.47, b.z) * step(abs(abs(s.x - .25) - .045), .011) * step(b.y, -.765);
      l *= mix(1. - .85 * smoothstep(.25, .55, band), 1.25, chest) * (.75 + .4 * hair);
    } else l = .25 + l;
  }
  l = smoothstep(.08, .74, l) * 1.06;
  // On black the fur needs a light edge.
  if (d == df) l = max(l, (1. - L) * .8 * smoothstep(.42, .12, n.z));
  // On paper the outline has to be drawn, or the lit side would disappear.
  if (d != dg) l = mix(l, l * (d == dc ? smoothstep(.02, .2, n.z) : smoothstep(.12, .42, n.z)), L);
  l = clamp(l + grain * .3 * step(.02, l), 0., 1.06);
  float key = max(dot(n, normalize(vec3(-.45, .75, .55))), 0.);
  return l / (.07 + .8 * key + .3 * pow(1. - max(n.z, 0.), 3.));
}
`;

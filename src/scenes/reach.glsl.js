// A cat's arm and a person's arm come out of two windows and meet in the gap between them.
// Both were modelled and rendered in Blender (see tools/reach). Each atlas holds nine frames, 3 x 3, from relaxed to
// stretched out, three times over: the normal's x, the normal's y and how light the surface is. So the picture
// only knows the shape, and the light is worked out here: it follows the pointer.
import paw from '../assets/reach/paw.webp';
import hand from '../assets/reach/hand.webp';

export const images = { A: paw, B: hand };

export default `
uniform sampler2D A;
uniform sampler2D B;
#define SIZE vec2(420., 252.)
// Same numbers as in hero.css, where the titles of the windows are placed.
#define S (R.x < R.y * 1.2 ? .68 : 1.)
#define MILU vec4(-.7, -.25, -.2, .23)
#define YOU vec4(.2, -.19, .7, .31)
#define BAR .058
vec3 cell(sampler2D s, vec2 q, float f) {
  vec2 at = (vec2(mod(f, 3.), floor(f / 3.)) + clamp(vec2(q.x, 1. - q.y), 1. / SIZE, 1. - 1. / SIZE)) / 3.;
  return vec3(texture2D(s, vec2(at.x, at.y / 3.)).r, texture2D(s, vec2(at.x, (at.y + 1.) / 3.)).r, texture2D(s, vec2(at.x, (at.y + 2.) / 3.)).r);
}
// Normal x, normal y and lightness; the last one is negative where there is nothing.
vec3 arm(sampler2D s, vec2 q, float f) {
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return vec3(0., 0., -1.);
  vec3 v = mix(cell(s, q, floor(f)), cell(s, q, min(floor(f) + 1., 8.)), fract(f));
  return vec3(v.xy * 2. - 1., (v.z - .2) / .8);
}
float light(vec3 v) {
  vec3 n = vec3(v.xy, sqrt(max(0., 1. - dot(v.xy, v.xy))));
  float key = max(dot(n, normalize(vec3(-.25 + .8 * M.x, .6 + .45 * M.y, .75))), 0.);
  float ink = max(v.z, 0.);
  // On black the edges catch light from behind; on paper they are drawn in ink.
  float dark = (.07 + 1.05 * pow(key, 1.3)) * ink + .55 * pow(1. - n.z, 2.2) * ink;
  float paper = 1. - (.08 + 1. * pow(key, 1.7)) * mix(.25, 1., ink) * smoothstep(.12, .5, n.z);
  return mix(dark, paper, L);
}
// The outline of a window, one dot thick, and a loose screen of dots inside it. 0 to 1.
float window(vec2 p, vec4 w, float d) {
  vec4 r = floor(w * S / d) * d;
  if (p.x < r.x || p.y < r.y || p.x > r.z + d || p.y > r.w + d) return 0.;
  if (p.x < r.x + d || p.y < r.y + d || p.x > r.z || p.y > r.w) return 1.;
  float bar = r.w - floor(BAR * S / d) * d;
  return p.y > bar ? 0. : p.y > bar - d ? 1. : .07;
}
float star(vec2 p, float r) { p = abs(p) / r; return step(sqrt(p.x) + sqrt(p.y), 1.); }

void main() {
  float d = 1. / R.y;
  vec2 p = (floor(gl_FragCoord.xy) + .5 - floor(.5 * R)) * d;
  float ease = 1. - (1. - P) * (1. - P);
  float gap = S * mix(.2, .034, ease);
  // The last stretch opens the toes and the finger. While they wait, both breathe a little.
  float f = 8. * smoothstep(.1, 1., P) - .7 * P * (.5 + .5 * sin(T * 1.1));
  float lum = max(window(p, MILU, d), window(p, YOU, d));

  vec2 a = p - vec2(-gap, .012 * sin(T * .9) * S + .015 * M.y);
  a = rot(-.04 + .1 * (1. - ease)) * a;
  vec3 v = p.x > MILU.x * S + d ? arm(A, a / (.84 * S * vec2(1., .6)) + vec2(.965, .6), f) : vec3(-1.);
  if (v.z > -.12) lum = light(v);

  vec2 b = p - vec2(gap, -.012 * sin(T * .8 + 1.) * S + .025 * M.y);
  b = rot(-.13 - .16 * (1. - ease)) * b;
  b.x = -b.x;
  v = p.x < YOU.z * S ? arm(B, b / (.98 * S * vec2(1., .6)) + vec2(.88, .42), f) : vec3(-1.);
  if (v.z > -.12) lum = light(vec3(-v.x, v.yz));

  // They touch, and there is a spark.
  float spark = smoothstep(.84, .98, P) * S * (.058 + .012 * sin(T * 2.3));
  if (spark > 0.) {
    if (star(p, spark * 1.35) > 0.) lum = 0.;
    if (star(p, spark) > 0.) lum = 1.1;
  }
  gl_FragColor = lum > bayer8(gl_FragCoord.xy) + .008 ? vec4(C, 1.) : vec4(0.);
}
`;

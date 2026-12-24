// Three drawings made of dots. The potato and the monitor are signed distance fields, ray-marched here; the two arms
// come lit from a picture of their shape.
// Each pixel of the canvas is one dot on screen: it is either on or off (ordered dithering).
import reach, { images as arms } from './reach.glsl.js';
import potato from './potato.glsl.js';
import monitor from './monitor.glsl.js';

export const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

const HEAD = `
precision highp float;
uniform vec2 R;   // canvas size
uniform float T;  // seconds
uniform float P;  // scroll progress, 0 to 1
uniform vec2 M;   // pointer, -1 to 1
uniform vec3 C;   // dot colour
uniform float L;  // 1 on the light theme: dots stand for shadow instead of light
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float cap(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r1, r2, h); }
float ell(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.) / length(p / (r * r)); }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float bayer4(vec2 a) { return bayer2(.5 * a) * .25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(.5 * a) * .25 + bayer2(a); }
`;

const TAIL = `
#ifndef OFF
#define OFF vec4(0.)
#endif
// Four samples in a loop, with an exit that is never taken. Written out in full, or in a loop the compiler can
// unroll, Windows needs several times longer to prepare the program.
vec3 normal(vec3 p) {
  vec3 n = vec3(0.);
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    if (k > T + 9.) break;
    vec3 e = vec3(k == 0. || k == 3. ? 1. : -1., k > 1. ? 1. : -1., k == 1. || k == 3. ? 1. : -1.);
    n += e * map(p + e * .0015);
  }
  return normalize(n);
}
void main() {
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y;
  vec3 ro = vec3(uv * ZOOM, 3.), rd = vec3(0., 0., -1.);
  float t = 0., d = 0.;
  bool hit = false;
  for (int i = 0; i < 72; i++) {
    d = map(ro + rd * t);
    if (d < .002) { hit = true; break; }
    t += d * STEP;
    if (t > 6.) break;
  }
  if (!hit) { gl_FragColor = vec4(0.); return; }
  vec3 p = ro + rd * t, n = normal(p);
  float key = max(dot(n, normalize(vec3(-.45, .75, .55))), 0.);
  float rim = pow(1. - max(n.z, 0.), 3.);
  float lum = (.07 + .8 * key + .3 * rim) * tone(p, n);
  lum = mix(lum, 1. - lum * .92, L);
  gl_FragColor = lum > bayer8(gl_FragCoord.xy) + .008 ? vec4(C, 1.) : OFF;
}
`;

// The sculptures define ZOOM, STEP, map(p) = distance and tone(p, n) = how light the material is.
export const SCENES = { reach: HEAD + reach, potato: HEAD + potato + TAIL, monitor: HEAD + monitor + TAIL };
// Pictures a scene reads, by the name of its sampler.
export const IMAGES = { reach: arms };

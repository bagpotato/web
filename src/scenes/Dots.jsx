import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';
import { watchRendering } from '../hooks/watchRendering.js';
import { IMAGES, SCENES, VERTEX } from './shaders.js';

const FRAME = 1000 / 30;

const compile = (gl, scene) => {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, SCENES[scene]]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  return program;
};

const load = async (src) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

// The pictures are data, not photos, so the browser must not correct their colours.
const hang = (gl, program, name, image, unit) => {
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, image);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
  gl.uniform1i(gl.getUniformLocation(program, name), unit);
};

const setUp = (gl, program) => {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error([gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program).map((shader) => gl.getShaderInfoLog(shader))].join('\n'));
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return Object.fromEntries(['R', 'T', 'P', 'M', 'C', 'L', 'K'].map((name) => [name, gl.getUniformLocation(program, name)]));
};

// Windows can need seconds to compile one of these, so they go one at a time, in page order: the first is ready
// sooner. Asking anything about a program that is still compiling freezes the page, hence the polling.
const prepared = new WeakMap();
let line = Promise.resolve();
const prepare = (gl, scene) => {
  if (!prepared.has(gl)) {
    line = line.then(async () => {
      const program = compile(gl, scene);
      const pictures = Object.entries(IMAGES[scene] ?? {});
      const loading = Promise.all(pictures.map(([, src]) => load(src)));
      loading.catch(() => {});
      const parallel = gl.getExtension('KHR_parallel_shader_compile');
      while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        await new Promise((resolve) => { setTimeout(resolve, 30); });
      }
      const uniforms = setUp(gl, program);
      (await loading).forEach((image, unit) => hang(gl, program, pictures[unit][0], image, unit));
      return uniforms;
    }).catch((error) => {
      console.warn(`The "${scene}" drawing could not start.`, error);
      return null;
    });
    prepared.set(gl, line);
  }
  return prepared.get(gl);
};

// A sculpture made of dots. `progress` is a ref the parent moves with the scroll; `cell` is the dot size in px.
// `solid` hides what is behind the drawing: a second canvas below holds its silhouette, a little larger, in the page colour.
// Decorative: without WebGL the canvas simply stays empty.
export default function Dots({ scene, progress, cell = 4, light, look = false, solid = false }) {
  const ref = useRef(null);
  const under = useRef(null);
  const { paused } = useMotion();
  const state = useRef({ time: 1.2, x: 0, y: 0 });

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return undefined;
    let uniforms = null;
    const s = state.current;
    const pointer = { x: s.x, y: s.y };
    const rgb = (value) => value.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255);
    const color = rgb(getComputedStyle(canvas).color);
    const back = under.current?.getContext('2d');
    const page = getComputedStyle(under.current ?? canvas).color;
    let raf = 0;
    let last = 0;
    let drawn = '';
    let visible = true;

    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth / cell));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight / cell));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (back) Object.assign(back.canvas, { width: canvas.width, height: canvas.height });
      drawn = '';
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!uniforms || now - last < FRAME - 2) return;
      const step = Math.min(now - last, 100) / 1000;
      last = now;
      if (!paused) {
        s.time += step;
        s.x += (pointer.x - s.x) * 0.12;
        s.y += (pointer.y - s.y) * 0.12;
      }
      const p = progress?.current ?? 1;
      // With the animations paused it only redraws when the scroll moves it.
      const key = paused ? p.toFixed(4) : '';
      if (paused && key === drawn) return;
      drawn = key;
      gl.uniform2f(uniforms.R, canvas.width, canvas.height);
      gl.uniform1f(uniforms.T, s.time);
      gl.uniform1f(uniforms.P, p);
      gl.uniform2f(uniforms.M, s.x, s.y);
      gl.uniform3f(uniforms.C, ...color);
      gl.uniform1f(uniforms.L, light ? 1 : 0);
      gl.uniform3f(uniforms.K, ...rgb(page));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (back) {
        back.globalCompositeOperation = 'copy';
        back.drawImage(canvas, 0, 0);
        back.globalCompositeOperation = 'source-over';
        [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([x, y]) => back.drawImage(canvas, x, y));
        back.globalCompositeOperation = 'source-in';
        back.fillStyle = page;
        back.fillRect(0, 0, canvas.width, canvas.height);
      }
      canvas.dataset.ready = '';
    };
    let gone = false;
    const getReady = async () => {
      uniforms = null;
      const ready = await prepare(gl, scene);
      if (!gone) uniforms = ready;
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (visible && !gl.isContextLost()) raf = requestAnimationFrame(loop);
    };
    const move = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const lost = (e) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
    };
    const restored = () => {
      prepared.delete(gl);
      getReady();
      resize();
      start();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const unwatch = watchRendering(canvas, (rendered) => {
      visible = rendered;
      if (rendered) start();
      else cancelAnimationFrame(raf);
    });
    if (look) window.addEventListener('pointermove', move, { passive: true });
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    getReady();
    start();

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      unwatch();
      window.removeEventListener('pointermove', move);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, [scene, cell, light, paused, look, progress]);

  return (
    <>
      {solid && <canvas ref={under} className="dots-back" aria-hidden="true" />}
      <canvas ref={ref} className="dots" style={{ '--cell': `${cell}px` }} aria-hidden="true" />
    </>
  );
}

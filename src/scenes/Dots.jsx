import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';
import { watchRendering } from '../hooks/watchRendering.js';
import { SCENES, VERTEX } from './shaders.js';

const FRAME = 1000 / 30;

const build = (gl, scene) => {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, SCENES[scene]]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'a');
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return Object.fromEntries(['R', 'T', 'P', 'M', 'C', 'L'].map((name) => [name, gl.getUniformLocation(program, name)]));
};

// A sculpture made of dots. `progress` is a ref the parent moves with the scroll; `cell` is the dot size in px.
// Decorative: without WebGL the canvas simply stays empty.
export default function Dots({ scene, progress, cell = 4, light, look = false, className = '' }) {
  const ref = useRef(null);
  const { paused } = useMotion();
  const state = useRef({ time: 1.2, x: 0, y: 0 });

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return undefined;
    let uniforms;
    try {
      uniforms = build(gl, scene);
    } catch (error) {
      console.warn(`The "${scene}" drawing could not start.`, error);
      return undefined;
    }

    const s = state.current;
    const pointer = { x: s.x, y: s.y };
    const color = getComputedStyle(canvas).color.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255);
    let raf = 0;
    let last = 0;
    let drawn = '';
    let visible = true;

    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth / cell));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight / cell));
      gl.viewport(0, 0, canvas.width, canvas.height);
      drawn = '';
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME - 2) return;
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
      gl.drawArrays(gl.TRIANGLES, 0, 3);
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
      uniforms = build(gl, scene);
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
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unwatch();
      window.removeEventListener('pointermove', move);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, [scene, cell, light, paused, look, progress]);

  return <canvas ref={ref} className={`dots ${className}`} style={{ '--cell': `${cell}px` }} aria-hidden="true" />;
}

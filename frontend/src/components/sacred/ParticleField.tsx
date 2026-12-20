import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * Fine-grain particle layer drawn with raw WebGL (no dependency).
 *
 * - `mandala`: gold dust settled into concentric ornamental rings (beads,
 *   zig-zag teeth, lotus petals) that turn slowly in alternate directions,
 *   with loose dust drifting outward. Particles part around the pointer.
 * - `stars`: a slow, twinkling starfield for dark sections.
 *
 * Cost: one buffer upload at start, then one draw call and a few uniform
 * writes per frame; all motion is computed in the vertex shader. The loop
 * stops when the canvas is off-screen or the tab is hidden, and draws a
 * single still frame when the visitor prefers reduced motion.
 */

export type ParticleVariant = "mandala" | "stars";

interface ParticleFieldProps {
  variant: ParticleVariant;
  className?: string;
  /** Mandala centre as a fraction of the canvas (x, y). */
  center?: [number, number];
  /** Mandala radius as a fraction of the canvas's shorter side. */
  radius?: number;
  /** Two RGB colours (0–1) mixed per particle. */
  colors?: [[number, number, number], [number, number, number]];
}

const VERT = `
attribute vec4 a_p1;
attribute vec4 a_p2;
uniform float u_time;
uniform float u_mode;
uniform float u_dpr;
uniform vec2 u_res;
uniform vec2 u_center;
uniform float u_radius;
uniform vec2 u_pointer;
varying float v_alpha;
varying float v_mix;

void main() {
  vec2 px;
  float alpha = a_p2.z;
  if (u_mode < 0.5) {
    // a_p1 = (radius, angle, angular speed, outward drift)
    float r = a_p1.x;
    if (a_p1.w > 0.0) {
      r = mix(a_p1.x, 1.1, fract(u_time * a_p1.w + a_p2.y));
      alpha *= 1.0 - smoothstep(0.7, 1.1, r);
    }
    float a = a_p1.y + u_time * a_p1.z;
    px = u_center + vec2(cos(a), sin(a)) * r * u_radius;
    vec2 d = px - u_pointer;
    float reach = 110.0 * u_dpr;
    float k = exp(-dot(d, d) / (2.0 * reach * reach));
    px += normalize(d + 0.0001) * k * 22.0 * u_dpr;
  } else {
    // a_p1 = (x, y, vx, vy) with x, y in 0–1 and velocity in px/s
    px = mod(a_p1.xy * u_res + a_p1.zw * u_dpr * u_time, u_res);
  }
  float tw = 0.75 + 0.25 * sin(u_time * (0.6 + a_p2.y * 1.8) + a_p2.y * 6.2831);
  v_alpha = alpha * tw;
  v_mix = a_p2.w;
  gl_Position = vec4((px / u_res * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
  gl_PointSize = a_p2.x * u_dpr;
}
`;

const FRAG = `
precision mediump float;
uniform vec3 u_c1;
uniform vec3 u_c2;
varying float v_alpha;
varying float v_mix;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.32, d) * v_alpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(u_c1, u_c2, v_mix) * a, a);
}
`;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Ring =
  | { r: number; kind: "line" }
  | { r: number; kind: "beads"; n: number }
  | { r: number; kind: "teeth"; n: number; amp: number }
  | { r: number; kind: "petals"; n: number; amp: number };

// Ornament bands, inside to outside, after a carved mandala.
const RINGS: Ring[] = [
  { r: 0.13, kind: "line" },
  { r: 0.18, kind: "beads", n: 20 },
  { r: 0.24, kind: "petals", n: 12, amp: 0.05 },
  { r: 0.32, kind: "beads", n: 40 },
  { r: 0.37, kind: "teeth", n: 36, amp: 0.035 },
  { r: 0.45, kind: "line" },
  { r: 0.5, kind: "petals", n: 24, amp: 0.05 },
  { r: 0.59, kind: "beads", n: 64 },
  { r: 0.65, kind: "teeth", n: 60, amp: 0.035 },
  { r: 0.73, kind: "line" },
  { r: 0.78, kind: "petals", n: 36, amp: 0.045 },
  { r: 0.87, kind: "beads", n: 96 },
  { r: 0.93, kind: "line" },
];

function buildMandala(count: number): Float32Array {
  const rand = rng(108);
  const out = new Float32Array(count * 8);
  const dustCount = Math.floor(count * 0.16);
  const ringCount = count - dustCount;
  const weights = RINGS.map((g) => g.r * (g.kind === "line" ? 0.6 : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  let i = 0;
  const TAU = Math.PI * 2;
  RINGS.forEach((ring, idx) => {
    const n = Math.round((weights[idx] / total) * ringCount);
    const dir = idx % 2 === 0 ? 1 : -1;
    const speed = dir * (0.018 + 0.012 * (1 - ring.r));
    for (let j = 0; j < n && i < ringCount; j++, i++) {
      let theta = rand() * TAU;
      let r = ring.r;
      if (ring.kind === "line") {
        r += (rand() - 0.5) * 0.006;
      } else if (ring.kind === "beads") {
        const step = TAU / ring.n;
        const c = Math.round(theta / step) * step;
        const rr = Math.sqrt(rand()) * 0.011;
        const t = rand() * TAU;
        theta = c + (Math.cos(t) * rr) / ring.r;
        r += Math.sin(t) * rr;
      } else if (ring.kind === "teeth") {
        const f = (theta / TAU) * ring.n;
        r += ring.amp * Math.abs((f % 1) * 2 - 1) + (rand() - 0.5) * 0.004;
      } else {
        r +=
          ring.amp * Math.abs(Math.sin((theta * ring.n) / 2)) +
          (rand() - 0.5) * 0.004;
      }
      const o = i * 8;
      out[o] = r;
      out[o + 1] = theta;
      out[o + 2] = speed;
      out[o + 3] = 0;
      out[o + 4] = 1.8 + rand() * 1.6;
      out[o + 5] = rand();
      out[o + 6] = 0.55 + rand() * 0.4;
      out[o + 7] = idx % 3 === 0 ? 1 : rand() * 0.35;
    }
  });
  for (; i < count; i++) {
    const o = i * 8;
    out[o] = rand() * 0.9;
    out[o + 1] = rand() * TAU;
    out[o + 2] = (rand() - 0.5) * 0.04;
    out[o + 3] = 0.01 + rand() * 0.02;
    out[o + 4] = 1.4 + rand() * 1.4;
    out[o + 5] = rand();
    out[o + 6] = 0.4 + rand() * 0.35;
    out[o + 7] = rand();
  }
  return out;
}

function buildStars(count: number): Float32Array {
  const rand = rng(27);
  const out = new Float32Array(count * 8);
  for (let i = 0; i < count; i++) {
    const o = i * 8;
    const big = rand() < 0.05;
    out[o] = rand();
    out[o + 1] = rand();
    out[o + 2] = -1.5 - rand() * 2.5;
    out[o + 3] = (rand() - 0.5) * 0.6;
    out[o + 4] = big ? 2.8 + rand() * 1.6 : 1.2 + rand() * 1.4;
    out[o + 5] = rand();
    out[o + 6] = big ? 0.9 : 0.25 + rand() * 0.6;
    out[o + 7] = big ? 1 : rand() * 0.3;
  }
  return out;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

const DEFAULT_COLORS: Record<
  ParticleVariant,
  [[number, number, number], [number, number, number]]
> = {
  // saffron-brown and temple gold on parchment
  mandala: [
    [0.58, 0.27, 0.0],
    [0.83, 0.69, 0.22],
  ],
  // ivory and gold on the night sky
  stars: [
    [0.96, 0.93, 0.86],
    [0.83, 0.69, 0.22],
  ],
};

export function ParticleField({
  variant,
  className = "",
  center = [0.5, 0.5],
  radius = 0.48,
  colors,
}: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [cx, cy] = center;
  const [c1, c2] = colors ?? DEFAULT_COLORS[variant];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    if (!gl || gl.isContextLost()) return; // decorative only: no WebGL, no layer

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    // Size the particle budget to the screen, not the (possibly oversized) canvas.
    const cssW = Math.min(canvas.clientWidth || 600, window.innerWidth);
    const cssH = canvas.clientHeight || 400;
    const count =
      variant === "mandala"
        ? cssW < 640
          ? 3200
          : 7000
        : Math.max(350, Math.min(2200, Math.round((cssW * cssH) / 700)));
    const data =
      variant === "mandala" ? buildMandala(count) : buildStars(count);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const a1 = gl.getAttribLocation(prog, "a_p1");
    const a2 = gl.getAttribLocation(prog, "a_p2");
    gl.enableVertexAttribArray(a1);
    gl.vertexAttribPointer(a1, 4, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(a2);
    gl.vertexAttribPointer(a2, 4, gl.FLOAT, false, 32, 16);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uTime = u("u_time");
    const uRes = u("u_res");
    const uCenter = u("u_center");
    const uRadius = u("u_radius");
    const uPointer = u("u_pointer");
    const uDpr = u("u_dpr");
    gl.uniform1f(u("u_mode"), variant === "mandala" ? 0 : 1);
    gl.uniform3fv(u("u_c1"), c1);
    gl.uniform3fv(u("u_c2"), c2);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let dpr = 1;
    const pointer = { x: -1e5, y: -1e5 };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform2f(uCenter, w * cx, h * cy);
      gl.uniform1f(uRadius, Math.min(w, h) * radius);
      gl.uniform1f(uDpr, dpr);
    };

    const start = performance.now();
    const draw = (now: number) => {
      gl.uniform1f(uTime, reduced ? 24 : (now - start) / 1000 + 24);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    let raf = 0;
    let visible = false;
    const loop = (now: number) => {
      draw(now);
      raf =
        visible && !reduced && !document.hidden
          ? requestAnimationFrame(loop)
          : 0;
    };
    const kick = () => {
      if (!raf && visible && !document.hidden)
        raf = requestAnimationFrame(loop);
    };

    resize();
    draw(performance.now());
    setReady(true);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced || !raf) draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(canvas);
    const onVisibility = () => kick();
    document.addEventListener("visibilitychange", onVisibility);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) * dpr;
      pointer.y = (e.clientY - rect.top) * dpr;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e5;
    };
    if (variant === "mandala" && !reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      visible = false;
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      // No loseContext(): a remount (React dev mode runs effects twice) gets
      // the same context back from getContext, so it must stay usable.
    };
    // Colours and geometry are fixed for a mounted field.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  return (
    <motion.canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 1.6, ease: "easeOut" }}
    />
  );
}

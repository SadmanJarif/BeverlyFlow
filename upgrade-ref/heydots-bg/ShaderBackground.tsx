/**
 * HeyDots-faithful site background + Gradient Blinds shader.
 *
 * Copy into the BeverlyFlow app (e.g. src/components/ShaderBackground.tsx).
 * This is a clean reimplementation of https://www.heydots.com/ — not a third-party embed.
 *
 * Variants:
 *  - "void"   (default)  Fixed CSS radial: black centre, electric-blue bloom at the
 *                        bottom/edges of the viewport. This is the site-wide background.
 *  - "blinds"            WebGL2 iridescent slat shader used on the HeyDots final CTA.
 *
 * Performance: DPR capped at 1.5, paused when offscreen or the tab is hidden,
 * WebGL created after first paint, static CSS fallback for prefers-reduced-motion
 * or missing WebGL2. Target: well under 30KB gz.
 */
import {
  useEffect,
  useRef,
  type CSSProperties,
  type JSX,
} from "react";

export const HEYDOTS_TOKENS = {
  bgPrimary: "#0a0d14",
  bgBlack: "#000000",
  bgCard: "#161920",
  bgCardElevated: "#1c1f26",
  voidMid: "#0523cc",
  voidEdge: "#0c38ff",
  textPrimary: "#edf0f5",
  textMuted: "#aeb5c0",
  textDim: "#858b94",
  accentCyan: "#66bcd3",
  lightColor: "#dbeafe",
} as const;

/** Site-wide background used on every HeyDots route. */
export const VOID_GRADIENT =
  "radial-gradient(125% 125% at 50% 10%, #000 40%, #0523cc 90%, #0c38ff 100%)";

/** Default Gradient Blinds stops from the live HeyDots CTA. */
export const DEFAULT_BLINDS_COLORS = [
  "#38bdf8",
  "#6366f1",
  "#8b5cf6",
  "#c084fc",
  "#231955",
  "#090d1a",
] as const;

/** Props used on the HeyDots final-CTA banner. Prefer these for CTA bands. */
export const HEYDOTS_CTA_BLINDS = {
  angle: 20,
  blindCount: 16,
  blindMinWidth: 60,
  spotlightRadius: 0.54,
  shine: 0.44,
  relief: 0.5,
  glow: 0.45,
  sway: 0.35,
  hoverTilt: 0.6,
  clickEffect: "ripple" as const,
  noise: 0.24,
  shineDirection: "left" as const,
  lightColor: "#dbeafe",
  idle: "drift" as const,
  mixBlendMode: "normal" as const,
  lightMode: false,
  intro: true,
  mouseDampening: 0.15,
  spotlightSoftness: 1,
  spotlightOpacity: 1,
};

const MAX_COLORS = 8;
const MAX_WAVES = 4;
const INTRO_SECONDS = 1.8;
const WAVE_LIFE = 1.6;
const MAX_DPR = 1.5;

const VERT_SRC = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uAngle;
uniform float uNoise;
uniform float uBlindCount;
uniform float uSpotlightRadius;
uniform float uSpotlightSoftness;
uniform float uSpotlightOpacity;
uniform float uMirror;
uniform float uDistort;
uniform float uShineFlip;
uniform vec3 uColors[8];
uniform int uColorCount;
uniform float uLightMode;
uniform float uShine;
uniform float uRelief;
uniform float uGlow;
uniform float uSway;
uniform float uSwayTime;
uniform float uHover;
uniform vec4 uWaves[4];
uniform float uIntro;
uniform float uGrainTime;
uniform vec3 uLightColor;
uniform float uPerspective;
uniform float uGradientShift;

out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec2 rotate2D(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c) * p;
}

vec2 blindSpace(vec2 uv0) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = uv0 * 2.0 - 1.0;
  p.x *= aspect;
  vec2 pr = rotate2D(p, uAngle);
  pr.x /= aspect;
  vec2 uv = pr * 0.5 + 0.5;
  if (abs(uPerspective) > 0.001) {
    float k = uPerspective * 2.2;
    uv.x = (exp(k * uv.x) - 1.0) / (exp(k) - 1.0);
  }
  if (uDistort > 0.0) {
    float a = uv.y * 6.0;
    float b = uv.x * 6.0;
    float w = 0.01 * uDistort;
    uv.x += sin(a) * w;
    uv.y += cos(b) * w;
  }
  return uv;
}

vec3 gradientColor(float t) {
  float tt = clamp(t, 0.0, 1.0);
  int count = max(uColorCount, 2);
  float scaled = tt * float(count - 1);
  int seg = min(int(floor(scaled)), count - 2);
  float f = scaled - float(seg);
  if (tt >= 1.0) return uColors[count - 1];
  return mix(uColors[seg], uColors[seg + 1], f);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv0 = frag / uResolution;
  vec2 uvMod = blindSpace(uv0);

  float count = max(uBlindCount, 1.0);
  float stripePhase = uvMod.x * count;
  float pixel = max(fwidth(stripePhase), 1e-5);

  float t = uvMod.x;
  if (uGradientShift != 0.0) {
    t = 1.0 - abs(1.0 - fract((t + uGradientShift) * 0.5) * 2.0);
  }
  if (uMirror > 0.5) {
    t = 1.0 - abs(1.0 - 2.0 * fract(t));
  }
  vec3 base = gradientColor(t);

  vec2 offset = uMouse / uResolution;
  float d = length(uv0 - offset);
  float r = max(uSpotlightRadius, 1e-4);
  float spot = (1.0 - 2.0 * pow(d / r, uSpotlightSoftness)) * uSpotlightOpacity;

  float slat = floor(stripePhase);
  float s = stripePhase - slat;
  float stripeAA = clamp(count * 1.25 / min(uResolution.x, uResolution.y), 0.001, 0.12);
  float edgeBlend = 1.0 - smoothstep(0.0, stripeAA, min(s, 1.0 - s));
  float across = mix(s, 0.5, edgeBlend);
  float ramp = uShineFlip > 0.5 ? 1.0 - across : across;

  float unit = min(uResolution.x, uResolution.y);
  float reach = max(uSpotlightRadius, 0.05) * unit;
  vec2 toLight = uMouse - frag;
  float nearLight = exp(-dot(toLight, toLight) / (reach * reach));

  float tilt = 0.0;
  float pulse = 0.0;
  if (uSway > 0.0) {
    tilt += uSway * 0.5 * sin(uSwayTime * 0.9 + slat * 0.55) * (0.6 + 0.4 * sin(uSwayTime * 0.37 + slat * 0.21));
  }
  tilt += uHover * nearLight * 0.7;
  for (int i = 0; i < 4; i++) {
    vec4 wave = uWaves[i];
    if (wave.w <= 0.0) continue;
    float age = uTime - wave.z;
    if (age < 0.0 || age > 1.60) continue;
    float life = age / 1.60;
    vec2 origin = blindSpace(wave.xy / uResolution);
    float slats = abs(slat + 0.5 - origin.x * count);
    float front = age * max(count, 4.0) * 0.95;
    float k = (slats - front) / (0.8 + life * 1.2);
    float along = (uvMod.y - origin.y) / max(0.42 + life * 0.5, 0.01);
    float fade = (1.0 - life) * (1.0 - life);
    float ring = exp(-k * k) * exp(-along * along) * fade * smoothstep(0.0, 0.2, age);
    tilt += ring * 0.9;
    pulse += ring;
  }
  if (uIntro < 1.0) {
    float settle = smoothstep(0.0, 1.0, clamp(uIntro * 1.5 - uv0.x * 0.5, 0.0, 1.0));
    tilt -= (1.0 - settle) * 1.2;
  }

  float edge = ramp;
  float calm = 1.0 - 0.6 * clamp(spot, 0.0, 1.0);
  ramp = pow(clamp(ramp, 0.0, 1.0), exp(tilt * 0.9));
  ramp *= 1.0 - 0.3 * min(pulse, 1.0) * calm;
  float crease = uRelief * 0.38 * smoothstep(0.62, 1.0, ramp);
  float sheen = uShine * exp(-pow((edge - 0.035) / 0.07, 2.0)) * (0.3 + 0.7 * nearLight) * (1.0 - edgeBlend);

  vec3 lit = spot > 0.0 ? uLightColor * spot : vec3(spot);
  lit += uLightColor * min(pulse, 1.0) * 0.35 * calm;
  vec3 revealSignal = lit + base - vec3(ramp + crease);

  vec3 col;
  if (uLightMode > 0.5) {
    vec3 lumaW = vec3(0.2126, 0.7152, 0.0722);
    float peak = max(base.r, max(base.g, base.b));
    float low = min(base.r, min(base.g, base.b));
    float chroma = (peak - low) / max(peak, 0.0001);
    vec3 hue = base / max(peak, 0.0001);
    hue = clamp(mix(vec3(dot(hue, lumaW)), hue, 1.3), 0.0, 1.0);
    hue *= mix(1.0, 0.82, smoothstep(0.55, 0.9, dot(hue, lumaW)));
    vec3 tint = mix(base, hue, smoothstep(0.06, 0.28, chroma));
    vec3 revealed = clamp(revealSignal, 0.0, 1.0);
    float coverage = max(revealed.r, max(revealed.g, revealed.b));
    float stroke = 1.0 - smoothstep(pixel, pixel * 2.2, edge);
    col = mix(vec3(1.0), tint, 0.72 * smoothstep(0.0, 1.0, coverage));
    col = mix(col, tint * 0.85, stroke * clamp(coverage * 1.5, 0.0, 1.0) * 0.7);
    col = mix(col, vec3(1.0), clamp(sheen, 0.0, 1.0) * 0.5);
    float grain = max(0.5 * (hash(frag + uGrainTime) + hash(frag.yx + uGrainTime * 1.7)) - 0.5, 0.0);
    col = clamp(col - vec3(grain * uNoise * 0.12 * coverage), 0.0, 1.0);
  } else {
    vec3 haze = base * uGlow * 0.4 * smoothstep(0.0, 1.0, spot) * (0.4 + 0.6 * ramp);
    col = revealSignal + haze + mix(base, uLightColor, 0.45) * sheen * 0.7;
    vec3 over = max(col - 0.8, 0.0);
    col = min(col, vec3(0.8)) + 0.2 * (1.0 - exp(-over / 0.2));
    float luma = dot(clamp(col, 0.0, 1.0), vec3(0.2126, 0.7152, 0.0722));
    float grain = 0.5 * (hash(frag + uGrainTime) + hash(frag.yx + uGrainTime * 1.7)) - 0.5;
    col += grain * uNoise * (0.45 + 0.55 * smoothstep(0.0, 0.5, luma));
  }

  float presence = smoothstep(0.0, 0.65, uIntro);
  col = uLightMode > 0.5 ? mix(vec3(1.0), col, presence) : col * presence;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

function hexToRgb(hex: string): [number, number, number] {
  const a = String(hex || "").replace("#", "").padEnd(6, "0");
  return [
    parseInt(a.slice(0, 2), 16) / 255 || 0,
    parseInt(a.slice(2, 4), 16) / 255 || 0,
    parseInt(a.slice(4, 6), 16) / 255 || 0,
  ];
}

function packColors(input?: readonly string[]) {
  const src = (input && input.length ? [...input] : [...DEFAULT_BLINDS_COLORS]).slice(
    0,
    MAX_COLORS,
  );
  if (src.length === 1) src.push(src[0]);
  while (src.length < MAX_COLORS) src.push(src[src.length - 1]);
  const flat = new Float32Array(MAX_COLORS * 3);
  for (let i = 0; i < MAX_COLORS; i++) flat.set(hexToRgb(src[i]), i * 3);
  const count = Math.max(
    2,
    Math.min(MAX_COLORS, (input?.length ?? DEFAULT_BLINDS_COLORS.length)),
  );
  return { flat, count };
}

function compileProgram(gl: WebGL2RenderingContext) {
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, "");
    uniforms[name] = gl.getUniformLocation(prog, info.name);
  }
  return { program: prog, uniforms };
}

function prefersReducedMotion() {
  return typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function blindsFallbackStyle(colors: readonly string[], angle: number): CSSProperties {
  const stops = (colors.length ? colors : DEFAULT_BLINDS_COLORS)
    .map((c, i, arr) => `${c} ${(i / Math.max(arr.length - 1, 1)) * 100}%`)
    .join(", ");
  return {
    backgroundImage: `repeating-linear-gradient(${angle}deg, ${stops})`,
    backgroundSize: "220% 220%",
    backgroundColor: "#090d1a",
  };
}

export type ShaderBackgroundProps = {
  /** "void" = site-wide radial bloom. "blinds" = CTA WebGL slats. */
  variant?: "void" | "blinds";
  /** "fixed" pins to the viewport (site layer). "fill" fills the parent. */
  mode?: "fixed" | "fill";
  /** 1 = full bloom. Use ~0.4 on dashboards so tables stay readable. */
  intensity?: number;
  className?: string;
  style?: CSSProperties;
  paused?: boolean;
  dpr?: number;
  gradientColors?: string[];
  angle?: number;
  noise?: number;
  blindCount?: number;
  blindMinWidth?: number;
  mouseDampening?: number;
  mirrorGradient?: boolean;
  spotlightRadius?: number;
  spotlightSoftness?: number;
  spotlightOpacity?: number;
  distortAmount?: number;
  shineDirection?: "left" | "right";
  lightColor?: string;
  perspective?: number;
  gradientSpeed?: number;
  shine?: number;
  relief?: number;
  glow?: number;
  sway?: number;
  speed?: number;
  hoverTilt?: number;
  clickEffect?: "ripple" | "none";
  idle?: "drift" | "center" | "none";
  intro?: boolean;
  mixBlendMode?: CSSProperties["mixBlendMode"];
  lightMode?: boolean;
};

export default function ShaderBackground({
  variant = "void",
  mode = "fixed",
  intensity = 1,
  className = "",
  style,
  paused = false,
  dpr,
  gradientColors,
  angle = HEYDOTS_CTA_BLINDS.angle,
  noise = HEYDOTS_CTA_BLINDS.noise,
  blindCount = HEYDOTS_CTA_BLINDS.blindCount,
  blindMinWidth = HEYDOTS_CTA_BLINDS.blindMinWidth,
  mouseDampening = HEYDOTS_CTA_BLINDS.mouseDampening,
  mirrorGradient = false,
  spotlightRadius = HEYDOTS_CTA_BLINDS.spotlightRadius,
  spotlightSoftness = HEYDOTS_CTA_BLINDS.spotlightSoftness,
  spotlightOpacity = HEYDOTS_CTA_BLINDS.spotlightOpacity,
  distortAmount = 0,
  shineDirection = HEYDOTS_CTA_BLINDS.shineDirection,
  lightColor = HEYDOTS_CTA_BLINDS.lightColor,
  perspective = 0,
  gradientSpeed = 0,
  shine = HEYDOTS_CTA_BLINDS.shine,
  relief = HEYDOTS_CTA_BLINDS.relief,
  glow = HEYDOTS_CTA_BLINDS.glow,
  sway = HEYDOTS_CTA_BLINDS.sway,
  speed = 1,
  hoverTilt = HEYDOTS_CTA_BLINDS.hoverTilt,
  clickEffect = HEYDOTS_CTA_BLINDS.clickEffect,
  idle = HEYDOTS_CTA_BLINDS.idle,
  intro = HEYDOTS_CTA_BLINDS.intro,
  mixBlendMode = HEYDOTS_CTA_BLINDS.mixBlendMode,
  lightMode = false,
}: ShaderBackgroundProps): JSX.Element {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const kickRef = useRef<(() => void) | null>(null);

  const colors = gradientColors?.length
    ? gradientColors
    : ([...DEFAULT_BLINDS_COLORS] as string[]);
  const colorKey = colors.join(",");

  const layerStyle: CSSProperties = {
    ...(mode === "fixed"
      ? {
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: variant === "blinds" ? "auto" : "none",
          overflow: "hidden",
        }
      : {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          overflow: "hidden",
        }),
    backgroundColor: "#000",
    backgroundImage: VOID_GRADIENT,
    opacity: clamp(intensity, 0, 1),
    ...(!lightMode && variant === "blinds" && mixBlendMode
      ? { mixBlendMode }
      : null),
    ...style,
  };

  useEffect(() => {
    if (variant !== "blinds") return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let cancelled = false;
    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let raf = 0;
    let resizeObs: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let visible = true;
    let inited = false;

    const reduced = prefersReducedMotion();
    if (reduced) return undefined;

    const start = () => {
      if (cancelled || inited) return;
      inited = true;
      gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
      if (!gl || gl.isContextLost()) return;
      const compiled = compileProgram(gl);
      if (!compiled) return;
      program = compiled.program;
      const loc = compiled.uniforms;
      vao = gl.createVertexArray();

      const size = { width: 1, height: 1, ratio: 1 };
      const pointer = { x: 0, y: 0, inside: false };
      const mouse = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, ready: false };
      const waves = new Float32Array(MAX_WAVES * 4);
      let waveIndex = 0;
      let hover = 0;
      let time = 0;
      let swayTime = 0;
      let shift = 0;
      let grainTime = 0;
      let introT = intro && !reduced ? 0 : 1;
      let packed = packColors(colors);
      let lastKey = colorKey;
      let lastTs = 0;
      let running = false;

      const effectiveCount = (cfg: { blindCount: number; blindMinWidth: number }) => {
        if (cfg.blindMinWidth > 0) {
          const fit = Math.max(1, Math.floor(size.width / cfg.blindMinWidth));
          return Math.max(1, cfg.blindCount ? Math.min(cfg.blindCount, fit) : fit);
        }
        return Math.max(1, cfg.blindCount);
      };

      const draw = () => {
        if (!gl || !program) return;
        if (lastKey !== colorKey) {
          packed = packColors(colors);
          lastKey = colorKey;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        if (vao) gl.bindVertexArray(vao);
        gl.uniform2f(loc.uResolution, canvas.width, canvas.height);
        gl.uniform1f(loc.uTime, time);
        gl.uniform2f(loc.uMouse, mouse.x * size.ratio, (size.height - mouse.y) * size.ratio);
        gl.uniform1f(loc.uAngle, (angle * Math.PI) / 180);
        gl.uniform1f(loc.uNoise, clamp(noise, 0, 2));
        gl.uniform1f(loc.uBlindCount, effectiveCount({ blindCount, blindMinWidth }));
        gl.uniform1f(loc.uSpotlightRadius, spotlightRadius);
        gl.uniform1f(loc.uSpotlightSoftness, spotlightSoftness);
        gl.uniform1f(loc.uSpotlightOpacity, spotlightOpacity);
        gl.uniform1f(loc.uMirror, mirrorGradient ? 1 : 0);
        gl.uniform1f(loc.uDistort, distortAmount);
        gl.uniform1f(loc.uShineFlip, shineDirection === "right" ? 1 : 0);
        gl.uniform3fv(loc.uColors, packed.flat);
        gl.uniform1i(loc.uColorCount, packed.count);
        gl.uniform1f(loc.uLightMode, lightMode ? 1 : 0);
        gl.uniform1f(loc.uShine, clamp(shine, 0, 2));
        gl.uniform1f(loc.uRelief, clamp(relief, 0, 1));
        gl.uniform1f(loc.uGlow, clamp(glow, 0, 2));
        gl.uniform1f(loc.uSway, reduced ? 0 : clamp(sway, 0, 1));
        gl.uniform1f(loc.uSwayTime, swayTime);
        gl.uniform1f(loc.uHover, hover * clamp(hoverTilt, 0, 1.5));
        gl.uniform4fv(loc.uWaves, waves);
        gl.uniform1f(loc.uIntro, introT);
        gl.uniform1f(loc.uGrainTime, grainTime);
        gl.uniform3fv(loc.uLightColor, hexToRgb(lightColor || "#ffffff"));
        gl.uniform1f(loc.uPerspective, clamp(perspective, -1, 1));
        gl.uniform1f(loc.uGradientShift, shift);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (vao) gl.bindVertexArray(null);
      };

      const retarget = () => {
        if (pointer.inside) {
          mouse.tx = pointer.x;
          mouse.ty = pointer.y;
        } else if (idle === "center") {
          mouse.tx = size.width / 2;
          mouse.ty = size.height / 2;
        } else if (idle === "drift" && !reduced) {
          mouse.tx =
            size.width *
            (0.5 + 0.22 * Math.sin(swayTime * 0.23) + 0.05 * Math.sin(swayTime * 0.61 + 1.3));
          mouse.ty =
            size.height *
            (0.5 + 0.16 * Math.sin(swayTime * 0.31 + 0.7) + 0.04 * Math.sin(swayTime * 0.83));
        }
      };

      const damp = (dt: number) => {
        const dampening = Math.max(0, mouseDampening);
        if (dampening <= 0) {
          mouse.x = mouse.tx;
          mouse.y = mouse.ty;
          mouse.vx = 0;
          mouse.vy = 0;
          return;
        }
        const omega = 2.4 / dampening;
        const stiffness = omega * omega;
        const drag = 2 * omega;
        const steps = Math.max(1, Math.ceil(dt / 0.008));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          mouse.vx += (stiffness * (mouse.tx - mouse.x) - drag * mouse.vx) * h;
          mouse.vy += (stiffness * (mouse.ty - mouse.y) - drag * mouse.vy) * h;
          mouse.x += mouse.vx * h;
          mouse.y += mouse.vy * h;
        }
      };

      const kick = () => {
        if (!running && visible && !document.hidden) {
          lastTs = 0;
          running = true;
          raf = requestAnimationFrame(tick);
        }
      };
      kickRef.current = kick;

      const resize = () => {
        size.width = Math.max(1, wrap.clientWidth);
        size.height = Math.max(1, wrap.clientHeight);
        size.ratio = Math.min(dpr || window.devicePixelRatio || 1, MAX_DPR);
        canvas.width = Math.max(1, Math.round(size.width * size.ratio));
        canvas.height = Math.max(1, Math.round(size.height * size.ratio));
        if (!mouse.ready) {
          mouse.ready = true;
          mouse.x = mouse.tx = size.width / 2;
          mouse.y = mouse.ty = size.height / 2;
        }
        draw();
        kick();
      };

      const tick = (ts: number) => {
        raf = 0;
        running = false;
        if (cancelled || !visible || document.hidden) return;
        const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.001, 1 / 20) : 1 / 60;
        lastTs = ts;
        if (paused) return;
        time += dt;
        if (!reduced) {
          swayTime += dt * clamp(speed, 0, 4);
          shift = (shift + dt * gradientSpeed * 0.06) % 2;
        }
        grainTime = Math.floor(time * 24) * 17.13;
        if (introT < 1) introT = Math.min(1, introT + dt / INTRO_SECONDS);
        hover += ((pointer.inside ? 1 : 0) - hover) * (1 - Math.exp(-dt / 0.35));
        retarget();
        damp(dt);
        for (let i = 0; i < MAX_WAVES; i++) {
          if (waves[i * 4 + 3] > 0 && time - waves[i * 4 + 2] > WAVE_LIFE) {
            waves[i * 4 + 3] = 0;
          }
        }
        draw();
        const moving =
          Math.abs(mouse.tx - mouse.x) > 0.05 ||
          Math.abs(mouse.ty - mouse.y) > 0.05 ||
          Math.abs(mouse.vx) + Math.abs(mouse.vy) > 0.05 ||
          Math.abs((pointer.inside ? 1 : 0) - hover) > 0.002 ||
          introT < 1 ||
          waves.some((v, i) => i % 4 === 3 && v > 0) ||
          (!reduced &&
            (noise > 0 ||
              gradientSpeed !== 0 ||
              (sway > 0 && speed > 0) ||
              (idle === "drift" && !pointer.inside)));
        if (moving) {
          running = true;
          raf = requestAnimationFrame(tick);
        }
      };

      const localPoint = (ev: PointerEvent) => {
        const box = wrap.getBoundingClientRect();
        const x = ev.clientX - box.left;
        const y = ev.clientY - box.top;
        return {
          x,
          y,
          inside: x >= 0 && y >= 0 && x <= box.width && y <= box.height,
        };
      };

      const onMove = (ev: PointerEvent) => {
        const p = localPoint(ev);
        pointer.x = p.x;
        pointer.y = p.y;
        pointer.inside = p.inside;
        if (p.inside) kick();
      };
      const onDown = (ev: PointerEvent) => {
        const p = localPoint(ev);
        if (!p.inside || reduced || clickEffect !== "ripple") return;
        const i = waveIndex * 4;
        waves[i] = p.x * size.ratio;
        waves[i + 1] = (size.height - p.y) * size.ratio;
        waves[i + 2] = time;
        waves[i + 3] = 1;
        waveIndex = (waveIndex + 1) % MAX_WAVES;
        kick();
      };
      const onLeave = () => {
        pointer.inside = false;
        kick();
      };
      const onVis = () => {
        lastTs = 0;
        kick();
      };

      resizeObs = new ResizeObserver(resize);
      resizeObs.observe(wrap);
      io = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) kick();
      });
      io.observe(wrap);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVis);
      resize();

      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        document.removeEventListener("visibilitychange", onVis);
      };
    };

    // Lazy-init after first paint so LCP is not blocked by shader compile.
    let detach: (() => void) | undefined;
    const idleId =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(() => {
            if (!inited) detach = start();
          }, { timeout: 400 })
        : 0;
    const paintId = requestAnimationFrame(() => {
      if (!inited) detach = start();
    });

    return () => {
      cancelled = true;
      kickRef.current = null;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(paintId);
      if (idleId && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      detach?.();
      resizeObs?.disconnect();
      io?.disconnect();
      if (gl) {
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      }
    };
    // Visual uniforms are read from the latest render; restart only when the
    // canvas must be recreated.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, paused]);

  useEffect(() => {
    kickRef.current?.();
  });

  if (variant === "void") {
    return (
      <div
        ref={wrapRef}
        className={className}
        style={layerStyle}
        aria-hidden="true"
      />
    );
  }

  const reduced = typeof window !== "undefined" && prefersReducedMotion();
  const fallback = reduced || typeof document === "undefined";

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        ...layerStyle,
        ...(fallback ? blindsFallbackStyle(colors, angle) : null),
      }}
      aria-hidden="true"
    >
      {!fallback && (
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            display: "block",
            width: "100%",
            height: "100%",
          }}
        />
      )}
    </div>
  );
}

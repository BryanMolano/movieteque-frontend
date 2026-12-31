// Dither de React Bits (https://reactbits.dev), adaptado al Dashboard.
// Como cada celda del tramado es de un solo color, el lienzo tiene un píxel por celda y el navegador lo amplía sin
// suavizar: se ve igual que a resolución completa y dibuja al menos 9 veces menos píxeles.
import { useMedia } from '../useMedia';
import { BackgroundCanvas, type Kit, type Scene } from './BackgroundCanvas';

const TUNING = {
  // De la sombra a la cresta de la ola: verdes azulados del sitio y, arriba, los bronces de acento.
  palette: ['#06161D', '#0B2833', '#17404F', '#4F4A45', '#6E6258'],
  scale: 1.25,
  frequency: 2.6,
  amplitude: 0.32,
  speed: 0.03,
  contrast: 1,
  brightness: 0,
  /** Cuánto se calman las olas detrás del título, para que siempre se lea bien. */
  calmTop: 0.24,
  pointerRadius: 0.22,
  pointerStrength: 0.35,
};

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uScale;
uniform float uFrequency;
uniform float uAmplitude;
uniform float uContrast;
uniform float uBrightness;
uniform float uCalmTop;
uniform float uIntro;
uniform vec4 uPointer;
uniform vec3 uRipples[4];
uniform vec3 uPalette[8];
uniform float uTones;
out vec4 outColor;

vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }

float noise(vec2 p) {
  vec4 cell = mod289(floor(p.xyxy) + vec4(0.0, 0.0, 1.0, 1.0));
  vec4 local = fract(p.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  vec4 i = permute(permute(cell.xzxz) + cell.yyww);
  vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  gx -= floor(gx + 0.5);
  vec4 scale = 1.79284291400159 - 0.85373472095314 * (gx * gx + gy * gy);
  vec4 n = scale * (gx * local.xzxz + gy * local.yyww);
  vec2 f = local.xy * local.xy * local.xy * (local.xy * (local.xy * 6.0 - 15.0) + 10.0);
  vec2 nx = mix(n.xz, n.yw, f.x);
  return 2.3 * mix(nx.x, nx.y, f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amp * abs(noise(p));
    p *= uFrequency;
    amp *= uAmplitude;
  }
  return value;
}

float bayer2(vec2 a) {
  a = mod(floor(a), 2.0);
  return fract(a.x * 0.5 + a.y * a.y * 0.75);
}

float bayer8(vec2 a) {
  return (bayer2(a * 0.25) * 0.25 + bayer2(a * 0.5)) * 0.25 + bayer2(a);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;

  float ring = 0.0;
  vec2 warp = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    if (uRipples[i].z < 0.0) continue;
    vec2 delta = uv - uRipples[i].xy;
    float d = max(length(delta), 0.0001);
    float life = clamp(uRipples[i].z / 1.6, 0.0, 1.0);
    float front = (d - uRipples[i].z * 0.9) / 0.07;
    float wave = exp(-front * front) * (1.0 - life) * (1.0 - life);
    warp += delta / d * wave * 0.035;
    ring += wave;
  }

  vec2 p = (uv + warp) / uScale;
  float f = fbm(p + fbm(p - uTime));
  f += uPointer.w * (1.0 - smoothstep(0.0, uPointer.z, length(uv - uPointer.xy)));
  f = (f + ring * 0.4 - 0.5) * uContrast + 0.5 + uBrightness - uCalmTop * smoothstep(-0.05, 0.3, uv.y);

  float reach = 0.5 * length(vec2(uResolution.x / uResolution.y, 1.0)) + 0.45;
  f = clamp(f, 0.0, 1.0) * smoothstep(0.0, 1.0, (uIntro * reach - length(uv)) / 0.45);

  float v = f + (bayer8(gl_FragCoord.xy) - 0.25) / (uTones - 1.0);
  v = clamp(v - mix(0.2, 0.0, smoothstep(0.45, 0.8, v)), 0.0, 1.0);
  outColor = vec4(uPalette[int(v * (uTones - 1.0) + 0.5)], 1.0);
}`;

const createScene = (kit: Kit): Scene => {
  const program = kit.program(FRAGMENT);
  const palette = TUNING.palette.flatMap(kit.rgb);

  return {
    resize: () => {},
    draw: ({ width, height }, { time, intro, pointer, clicks }) => {
      const uv = (x: number, y: number) => [(x - width / 2) / height, 0.5 - y / height];
      const ripples = [0, 1, 2, 3].flatMap((i) => (clicks[i] ? [...uv(clicks[i].x, clicks[i].y), clicks[i].age] : [0, 0, -1]));
      kit.pass(program, null, {
        uTime: time * TUNING.speed,
        uScale: TUNING.scale,
        uFrequency: TUNING.frequency,
        uAmplitude: TUNING.amplitude,
        uContrast: TUNING.contrast,
        uBrightness: TUNING.brightness,
        uCalmTop: TUNING.calmTop,
        uIntro: intro * intro * (3 - 2 * intro),
        uPointer: [...uv(pointer.x, pointer.y), TUNING.pointerRadius, TUNING.pointerStrength * pointer.presence],
        uRipples: ripples,
        uPalette: palette,
        uTones: TUNING.palette.length
      });
    }
  };
};

/** Fondo del dashboard: olas en tramado, del petróleo hondo al bronce. */
export function Dither() {
  const desktop = useMedia('(min-width: 900px)');
  return <BackgroundCanvas create={createScene} pixel={desktop ? 4 : 3} />;
}

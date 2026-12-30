// GradientASCII de React Bits (https://reactbits.dev), adaptado a los buscadores de películas y usuarios.
// La luz y la elección de cada carácter se calculan una vez por celda, en dos texturas diminutas. Los caracteres se
// dibujan al tamaño exacto en píxeles de la pantalla, así que cada píxel solo hace tres consultas y salen nítidos.
import { Box } from '@mui/material';
import { BackgroundCanvas, type Kit, type Scene, type View } from './BackgroundCanvas';

const TUNING = {
  background: '#071C25',
  // De la luz más tenue a la más intensa.
  colors: ['#0E3240', '#1D4A59', '#617B85', '#B59F88', '#E4DCD2'],
  characters: ' .:-=+*#%@',
  density: 0.85,
  glyphOpacity: 0.95,
  gradientOpacity: 0.26,
  flicker: 0.2,
  /** Hasta dónde llega la luz, en proporción al radio. */
  reach: 0.5,
  flow: 0.6,
  speed: 1,
  scrambleRadius: 0.1,
};

/** Dónde va el eclipse, en px CSS. */
interface Eclipse {
  x: number;
  y: number;
  radius: number;
  /** Cuánto mide una unidad del dibujo: agranda o achica todo el efecto. */
  unit: number;
  /** Alto de cada carácter. */
  cell: number;
  /** A qué distancia del borde se apaga la luz por completo. */
  glow: number;
}

/** Computador y tablet: abraza la columna de contenido, para que el título y la barra queden dentro de la sombra. */
const aroundContent = ({ width, height }: View): Eclipse => {
  const y = height * 0.36;
  return { x: width / 2, y, radius: Math.hypot(Math.min(width / 2, 480), y - 110), unit: height, cell: 18, glow: Infinity };
};

// Cuánto se sale el lienzo del encabezado en celular. A los lados y arriba son los márgenes de la página: llega hasta los
// bordes de la pantalla y la barra de navegación. Abajo sobra un poco más, para que la luz se apague sin cortes.
const BLEED = 48;
const BLEED_BELOW = 96;

/** Celular: el mismo eclipse en pequeño, rodeando la barra de búsqueda. */
const aroundSearch = ({ width, height }: View): Eclipse => {
  const radius = Math.min(width, height + BLEED - BLEED_BELOW) / 2 - 45;
  return { x: width / 2, y: (height + BLEED - BLEED_BELOW) / 2, radius, unit: radius / 0.575, cell: 9, glow: 120 };
};

// Un píxel por celda: color y cantidad de luz.
const LIGHT_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uArea;
uniform vec3 uEclipse;
uniform float uTime;
uniform vec3 uRamp[8];
uniform float uTones;
uniform float uReach;
uniform float uFade;
uniform float uFlow;
uniform float uIntro;
out vec4 outColor;

vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  vec3 c = vec3(l * l * l, m * m * m, s * s * s);
  c = vec3(
    dot(c, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(c, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(c, vec3(-0.0041960863, -0.7034186147, 1.7076147010))
  );
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec4 tone(float t) {
  float x = smoothstep(0.3, 1.0, t) * (uTones - 1.0);
  float index = floor(x);
  return vec4(mix(uRamp[int(index)], uRamp[int(min(index + 1.0, uTones - 1.0))], x - index), smoothstep(0.0, 0.38, t));
}

void main() {
  vec2 p = gl_FragCoord.xy / uResolution * uArea - uEclipse.xy;
  p += (vec2(noise(p * 1.6 + vec2(0.0, uTime * 0.3)), noise(p * 1.6 + vec2(4.3, -uTime * 0.24))) - 0.5) * uFlow * 0.04;

  // Eclipse: el contenido queda dentro de la sombra y la luz se escapa por el borde en lenguas desiguales.
  float d = length(p) - uEclipse.z * (1.0 + 0.015 * sin(uTime * 0.9));
  float tongues = 0.6 + 0.8 * noise(normalize(p + 1e-5) * 2.2 + uTime * 0.08);
  float reach = uReach * uEclipse.z * tongues;
  float amount = smoothstep(-0.006, 0.02, d) * exp(-max(d, 0.0) / reach);
  amount *= 1.0 - smoothstep(0.0, 1.0, d * uFade);

  float reveal = smoothstep(0.0, 1.0, (uIntro * 1.45 - clamp(d * 2.0, 0.0, 1.0)) / 0.45);
  vec4 light = tone(amount * mix(0.7, 1.0, reveal));
  outColor = vec4(labToRgb(light.rgb), light.a * reveal);
}`;

// Un píxel por celda: qué carácter va y con cuánta fuerza.
const GLYPH_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform vec2 uResolution;
uniform vec2 uArea;
uniform float uTime;
uniform float uCount;
uniform float uDensity;
uniform float uOpacity;
uniform float uFlicker;
uniform float uIntro;
uniform vec4 uPointer;
uniform vec3 uRipples[4];
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec4 light = texelFetch(uLight, ivec2(cell), 0);
  vec2 p = gl_FragCoord.xy / uResolution * uArea;

  // Zonas donde los caracteres se revuelven: el cursor, la onda de cada clic y la entrada.
  vec2 d = p - uPointer.xy;
  float scramble = uPointer.w * exp(-dot(d, d) / (uPointer.z * uPointer.z));
  for (int i = 0; i < 4; i++) {
    float age = uRipples[i].z;
    if (age < 0.0 || age > 1.2) continue;
    float front = (length(p - uRipples[i].xy) - age * 0.75) / 0.06;
    scramble = max(scramble, exp(-front * front) * (1.0 - age / 1.2));
  }
  scramble = max(scramble, 1.0 - smoothstep(0.55, 1.0, uIntro));

  float value = dot(light.rgb * light.a, vec3(0.2126, 0.7152, 0.0722));
  float level = hash(cell * 1.73 + 4.1);
  float tick = floor(uTime * 4.5 + level * 9.0);
  float wobble = (hash(cell * 2.31 + tick * 17.7) - 0.5) * uFlicker * 0.4 + (level - 0.5) * 0.1;
  float tone = clamp(pow(value, 0.75) + wobble, 0.0, 1.0);
  float index = floor(tone * (uCount - 1.0) + 0.5);
  float frame = floor(uTime * 10.0);
  if (hash(cell * 3.7 + frame * 5.3) < scramble * 1.25 && scramble > 0.02) {
    index = 1.0 + floor(hash(cell + frame * 1.37) * (uCount - 1.0));
  }
  float present = step(hash(cell), uDensity * mix(1.0, 0.3 + tone * 1.1, 0.55));
  float alpha = uOpacity * present * smoothstep(0.03, 0.1, value) * mix(1.0, 0.35 + 0.65 * level, 0.55);
  outColor = vec4(index / 255.0, alpha, 0.0, 1.0);
}`;

const SCREEN_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform sampler2D uGlyphs;
uniform sampler2D uAtlas;
uniform vec2 uGrid;
uniform vec2 uCell;
uniform vec3 uBackground;
uniform float uGradient;
out vec4 outColor;

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 local = gl_FragCoord.xy - cell * uCell;
  vec4 glyph = texelFetch(uGlyphs, ivec2(cell), 0);
  float index = floor(glyph.r * 255.0 + 0.5);
  float ink = texelFetch(uAtlas, ivec2(index * uCell.x + local.x, uCell.y - local.y), 0).a * glyph.g;

  vec4 light = texelFetch(uLight, ivec2(cell), 0);
  vec4 wash = texture(uLight, gl_FragCoord.xy / (uGrid * uCell));
  vec3 color = mix(uBackground, wash.rgb, wash.a * uGradient);
  color = mix(color, light.rgb, ink * light.a);
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  outColor = vec4(color + grain / 255.0, 1.0);
}`;

const toLab = (rgb: number[]) => {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
};

const drawAtlas = (characters: string, width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width * characters.length;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  context.font = `bold ${Math.round(height * 0.78)}px monospace`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#fff';
  [...characters].forEach((character, i) => context.fillText(character, (i + 0.5) * width, height / 2));
  return canvas;
};

const createScene = (place: (view: View) => Eclipse) => (kit: Kit): Scene => {
  const lightProgram = kit.program(LIGHT_FRAGMENT);
  const glyphProgram = kit.program(GLYPH_FRAGMENT);
  const screenProgram = kit.program(SCREEN_FRAGMENT);
  const light = kit.surface(true);
  const glyphs = kit.surface();
  const atlas = kit.surface();
  const ramp = TUNING.colors.flatMap((color) => toLab(kit.rgb(color)));
  let cell = [1, 1];

  return {
    resize: (view) => {
      const height = Math.round(place(view).cell * view.ratio);
      cell = [Math.round(height * 0.6), height];
      light.resize(Math.ceil(view.bufferWidth / cell[0]), Math.ceil(view.bufferHeight / cell[1]));
      glyphs.resize(light.width, light.height);
      atlas.image(drawAtlas(TUNING.characters, cell[0], cell[1]));
    },
    draw: (view, { time, intro, pointer, clicks }) => {
      const { x, y, radius, unit, glow } = place(view);
      const at = (left: number, top: number) => [left / unit, (view.height - top) / unit];
      const area = [view.width / unit, view.height / unit];
      kit.pass(lightProgram, light, {
        uArea: area,
        uEclipse: [...at(x, y), radius / unit],
        uTime: time * TUNING.speed * 0.5,
        uRamp: ramp,
        uTones: TUNING.colors.length,
        uReach: TUNING.reach,
        uFade: unit / glow,
        uFlow: TUNING.flow,
        uIntro: intro
      });
      kit.pass(glyphProgram, glyphs, {
        uLight: light,
        uArea: area,
        uTime: time,
        uCount: TUNING.characters.length,
        uDensity: TUNING.density,
        uOpacity: TUNING.glyphOpacity,
        uFlicker: TUNING.flicker,
        uIntro: intro,
        uPointer: [...at(pointer.x, pointer.y), TUNING.scrambleRadius, pointer.presence],
        uRipples: [0, 1, 2, 3].flatMap((i) => (clicks[i] ? [...at(clicks[i].x, clicks[i].y), clicks[i].age] : [0, 0, -1]))
      });
      kit.pass(screenProgram, null, {
        uLight: light,
        uGlyphs: glyphs,
        uAtlas: atlas,
        uGrid: [light.width, light.height],
        uCell: cell,
        uBackground: kit.rgb(TUNING.background),
        uGradient: TUNING.gradientOpacity
      });
    }
  };
};

const contentScene = createScene(aroundContent);
const searchScene = createScene(aroundSearch);

/**
 * Fondo de los buscadores. En computador y tablet ocupa toda la ventana. En celular es un círculo centrado en el elemento
 * que lo contiene (que debe tener `position: relative`): se desplaza con él y se detiene cuando sale de la pantalla.
 */
export function GradientAscii({ phone }: { phone: boolean }) {
  return (
    <>
      <Box sx={{ position: 'fixed', inset: 0, zIndex: -1, backgroundColor: TUNING.background }} />
      <BackgroundCanvas
        key={phone ? 'phone' : 'wide'}
        create={phone ? searchScene : contentScene}
        maxDpr={2}
        maxFps={20}
        introSeconds={2.4}
        style={phone ? { position: 'absolute', inset: `${-BLEED}px ${-BLEED}px ${-BLEED_BELOW}px`, width: 'auto', height: 'auto' } : undefined}
      />
    </>
  );
}

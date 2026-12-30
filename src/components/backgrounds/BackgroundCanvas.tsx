// Motor común de los fondos animados. Cada fondo solo trae sus shaders; aquí vive todo lo que lo hace liviano:
//  - Pocos cuadros por segundo: un fondo ambiental no necesita 60, 120 ni 144.
//  - Resolución interna limitada: una pantalla retina o 4K no multiplica el trabajo.
//  - Se detiene cuando no se ve y queda quieto si el sistema pide menos movimiento.
//  - Si aun así el equipo no da abasto, baja la resolución y, como último recurso, congela el fondo.
import { useEffect, useRef, type CSSProperties } from 'react';
import { Box } from '@mui/material';

const MAX_PIXELS = 2_200_000;
const CLICK_SECONDS = 3;

type UniformValue = number | number[] | Surface;

export interface Program {
  handle: WebGLProgram;
  uniforms: Record<string, { location: WebGLUniformLocation | null; type: number }>;
}

/** Textura sobre la que también se puede dibujar. */
export interface Surface {
  texture: WebGLTexture;
  width: number;
  height: number;
  resize: (width: number, height: number) => void;
  image: (source: HTMLCanvasElement) => void;
}

export interface Kit {
  program: (fragment: string) => Program;
  surface: (smooth?: boolean) => Surface;
  /** Dibuja sobre `target`, o sobre la pantalla si es null. */
  pass: (program: Program, target: Surface | null, uniforms: Record<string, UniformValue>) => void;
  rgb: (hex: string) => number[];
}

export interface View {
  /** Tamaño visible, en px CSS. */
  width: number;
  height: number;
  /** Tamaño interno del lienzo, en píxeles. */
  bufferWidth: number;
  bufferHeight: number;
  /** Píxeles internos por cada px CSS. */
  ratio: number;
}

export interface Clock {
  /** Segundos de animación acumulados. */
  time: number;
  /** De 0 a 1 durante la entrada. */
  intro: number;
  /** Cursor suavizado, en px CSS dentro del lienzo. `presence` va de 0 a 1 mientras está sobre la página. */
  pointer: { x: number; y: number; presence: number };
  clicks: { x: number; y: number; age: number }[];
}

export interface Scene {
  resize: (view: View) => void;
  draw: (view: View, clock: Clock) => void;
}

interface BackgroundCanvasProps {
  /** Debe ser una función estable (fuera del componente): si cambia, el fondo se reinicia. */
  create: (kit: Kit) => Scene;
  /** Modo pixelado: cada píxel del lienzo mide estos px CSS y se amplía sin suavizar. */
  pixel?: number;
  maxDpr?: number;
  maxFps?: number;
  introSeconds?: number;
  /** Para colocarlo en otro sitio: por defecto queda fijo y ocupa toda la ventana. */
  style?: CSSProperties;
}

const FULLSCREEN_VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const isSurface = (value: UniformValue): value is Surface => typeof value === 'object' && 'texture' in value;

const hexToRgb = (hex: string) => {
  const value = parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
};

function createKit(gl: WebGL2RenderingContext) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const programs: Program[] = [];
  const textures: WebGLTexture[] = [];
  const framebuffers = new Map<Surface, WebGLFramebuffer>();

  const program: Kit['program'] = (fragment) => {
    const handle = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, FULLSCREEN_VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(handle, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(handle);
    const item: Program = { handle, uniforms: {} };
    programs.push(item);
    return item;
  };

  const surface: Kit['surface'] = (smooth = false) => {
    const texture = gl.createTexture();
    const filter = smooth ? gl.LINEAR : gl.NEAREST;
    textures.push(texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const item: Surface = {
      texture,
      width: 0,
      height: 0,
      resize: (width, height) => {
        if (item.width === width && item.height === height) return;
        item.width = width;
        item.height = height;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      },
      image: (source) => {
        item.width = source.width;
        item.height = source.height;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
      }
    };
    return item;
  };

  const framebufferOf = (target: Surface) => {
    let framebuffer = framebuffers.get(target);
    if (!framebuffer) {
      framebuffer = gl.createFramebuffer();
      framebuffers.set(target, framebuffer);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
    }
    return framebuffer;
  };

  const pass: Kit['pass'] = ({ handle, uniforms }, target, values) => {
    const width = target ? target.width : gl.drawingBufferWidth;
    const height = target ? target.height : gl.drawingBufferHeight;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? framebufferOf(target) : null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(handle);
    let unit = 0;
    for (const [name, value] of Object.entries({ uResolution: [width, height], ...values })) {
      const uniform = uniforms[name];
      if (!uniform) continue;
      if (isSurface(value)) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value.texture);
        gl.uniform1i(uniform.location, unit++);
        continue;
      }
      const data = typeof value === 'number' ? [value] : value;
      if (uniform.type === gl.FLOAT) gl.uniform1fv(uniform.location, data);
      else if (uniform.type === gl.FLOAT_VEC2) gl.uniform2fv(uniform.location, data);
      else if (uniform.type === gl.FLOAT_VEC3) gl.uniform3fv(uniform.location, data);
      else if (uniform.type === gl.FLOAT_VEC4) gl.uniform4fv(uniform.location, data);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** Lee los uniforms cuando el programa ya enlazó. Devuelve false si el shader no compiló. */
  const inspect = ({ handle, uniforms }: Program) => {
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(handle)?.map((shader) => gl.getShaderInfoLog(shader));
      if (!gl.isContextLost()) console.error('Fondo animado:', gl.getProgramInfoLog(handle), logs);
      return false;
    }
    const count = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(handle, i)!;
      uniforms[info.name.replace('[0]', '')] = { location: gl.getUniformLocation(handle, info.name), type: info.type };
    }
    return true;
  };

  return {
    program,
    surface,
    pass,
    rgb: hexToRgb,
    // Los shaders compilan en segundo plano para no trabar la carga de la página.
    status: () => {
      const pending = parallel && programs.some((item) => !gl.getProgramParameter(item.handle, parallel.COMPLETION_STATUS_KHR));
      if (pending) return 'pending';
      return programs.every(inspect) ? 'ready' : 'failed';
    },
    dispose: () => {
      programs.forEach((item) => gl.deleteProgram(item.handle));
      textures.forEach((texture) => gl.deleteTexture(texture));
      framebuffers.forEach((framebuffer) => gl.deleteFramebuffer(framebuffer));
    }
  };
}

export function BackgroundCanvas({ create, pixel = 0, maxDpr = 1.5, maxFps = 30, introSeconds = 1.8, style }: BackgroundCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const gl = canvas?.getContext('webgl2', {
      alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power'
    });
    // Sin WebGL2 no hay animación: queda el color de base de la página.
    if (!canvas || !host || !gl) return undefined;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const interval = 1000 / maxFps;
    const view: View = { width: 1, height: 1, bufferWidth: 1, bufferHeight: 1, ratio: 1 };
    const pointer = { x: 0, y: 0, inside: false };
    const clock: Clock = {
      time: Math.random() * 100,
      intro: still ? 1 : 0,
      pointer: { x: 0, y: 0, presence: 0 },
      clicks: []
    };
    let kit: ReturnType<typeof createKit> | null = null;
    let scene: Scene | null = null;
    let ready = false;
    let visible = true;
    // Ya no hay más cuadros que dibujar: queda la última imagen.
    let finished = false;
    let raf = 0;
    let lastDraw = 0;
    let beat = interval;
    let watchFrom = 0;
    let quality = 1;

    const draw = () => {
      scene?.draw(view, clock);
      canvas.style.opacity = '1';
    };

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const dpr = window.devicePixelRatio || 1;
      view.width = width;
      view.height = height;
      if (pixel) {
        // Cada celda ocupa un número entero de píxeles reales: así se ve nítida en cualquier pantalla.
        const cell = Math.max(1, Math.round(pixel * dpr)) / dpr;
        view.ratio = 1 / cell;
        view.bufferWidth = Math.ceil(width / cell);
        view.bufferHeight = Math.ceil(height / cell);
        canvas.style.width = `${view.bufferWidth * cell}px`;
        canvas.style.height = `${view.bufferHeight * cell}px`;
      } else {
        view.ratio = Math.min(dpr, maxDpr, Math.sqrt(MAX_PIXELS / (width * height))) * quality;
        view.bufferWidth = Math.max(1, Math.round(width * view.ratio));
        view.bufferHeight = Math.max(1, Math.round(height * view.ratio));
      }
      canvas.width = view.bufferWidth;
      canvas.height = view.bufferHeight;
      scene?.resize(view);
      if (ready) draw();
    };

    const advance = (dt: number) => {
      clock.time += dt;
      clock.intro = Math.min(1, clock.intro + dt / introSeconds);
      const follow = 1 - Math.exp(-dt / 0.09);
      clock.pointer.x += (pointer.x - clock.pointer.x) * follow;
      clock.pointer.y += (pointer.y - clock.pointer.y) * follow;
      clock.pointer.presence += (Number(pointer.inside) - clock.pointer.presence) * (1 - Math.exp(-dt / 0.25));
      clock.clicks.forEach((click) => { click.age += dt; });
      clock.clicks = clock.clicks.filter((click) => click.age < CLICK_SECONDS);
    };

    /** Devuelve true si el equipo no aguanta ni con la calidad mínima. */
    const overwhelmed = (now: number, gap: number) => {
      beat += (Math.min(gap, 250) - beat) * 0.05;
      if (now < watchFrom || beat < interval * 1.5) return false;
      if (quality < 0.5) return true;
      quality *= 0.6;
      watchFrom = now + 2000;
      beat = interval;
      resize();
      return false;
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const start = () => {
      if (raf || finished || !visible || gl.isContextLost()) return;
      lastDraw = 0;
      raf = requestAnimationFrame(frame);
    };
    const finish = () => {
      finished = true;
      stop();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!kit) {
        // Se crea en el primer cuadro y no al montar, para que la página pinte su contenido antes que el fondo.
        kit = createKit(gl);
        scene = create(kit);
        resize();
        return;
      }
      if (!ready) {
        const status = kit.status();
        if (status === 'failed') finish();
        if (status !== 'ready') return;
        ready = true;
        watchFrom = now + 2000;
      }
      const gap = lastDraw ? now - lastDraw : interval;
      if (gap < interval - 3) return;
      lastDraw = now;
      advance(Math.min(gap / 1000, 0.1));
      draw();
      if (still || overwhelmed(now, gap)) finish();
    };

    const events = new AbortController();
    const listen = { passive: true, signal: events.signal };
    const locate = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      if (!pointer.inside && clock.pointer.presence < 0.05) Object.assign(clock.pointer, { x: pointer.x, y: pointer.y });
      pointer.inside = true;
    };
    const leave = () => { pointer.inside = false; };
    if (!still) {
      window.addEventListener('pointermove', locate, listen);
      window.addEventListener('pointerdown', (event) => {
        locate(event);
        clock.clicks = [{ x: pointer.x, y: pointer.y, age: 0 }, ...clock.clicks].slice(0, 4);
      }, listen);
      window.addEventListener('pointerup', (event) => { if (event.pointerType !== 'mouse') leave(); }, listen);
      window.addEventListener('pointercancel', leave, listen);
      document.documentElement.addEventListener('pointerleave', leave, listen);
    }

    // Los celulares sueltan el contexto gráfico al dejar la app en segundo plano: hay que rehacerlo al volver.
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      stop();
      kit = null;
      ready = false;
      canvas.style.opacity = '0';
    }, { signal: events.signal });
    canvas.addEventListener('webglcontextrestored', () => {
      finished = false;
      start();
    }, { signal: events.signal });

    const sizes = new ResizeObserver(() => {
      if (host.clientWidth !== view.width || host.clientHeight !== view.height) resize();
    });
    sizes.observe(host);
    // El margen descuenta la barra de navegación, que tapa lo que pasa por debajo de ella.
    const sight = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) start();
      else stop();
    }, { rootMargin: '-78px 0px 0px' });
    sight.observe(host);
    start();

    return () => {
      stop();
      sizes.disconnect();
      sight.disconnect();
      events.abort();
      kit?.dispose();
      if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [create, pixel, maxDpr, maxFps, introSeconds]);

  return (
    // 100vh y no inset: 0, para que en celular no se redimensione cada vez que se esconde la barra del navegador
    <Box aria-hidden sx={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', zIndex: -1, pointerEvents: 'none' }} style={style}>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block', width: '100%', height: '100%',
          opacity: 0, transition: 'opacity 0.6s linear',
          imageRendering: pixel ? 'pixelated' : undefined
        }}
      />
    </Box>
  );
}

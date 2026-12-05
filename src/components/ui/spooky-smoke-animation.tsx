"use client";

import { useEffect, useRef } from "react";

const fragmentShaderSource = `#version 300 es
precision highp float;
out vec4 O;
uniform float time;
uniform vec2 resolution;
uniform vec3 u_color;

#define FC gl_FragCoord.xy
#define R resolution
#define T (time+660.)

float rnd(vec2 p){p=fract(p*vec2(12.9898,78.233));p+=dot(p,p+34.56);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),u.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),u.x),u.y);}
float fbm(vec2 p){float t=.0,a=1.;for(int i=0;i<4;i++){t+=a*noise(p);p*=mat2(1,-1.2,.2,1.2)*2.;a*=.5;}return t;}

void main(){
  vec2 uv=(FC-.5*R)/R.y;
  vec3 col=vec3(1);
  uv.x+=.25;
  uv*=vec2(2,1);

  float n=fbm(uv*.28-vec2(T*.01,0));
  n=noise(uv*3.+n*2.);

  col.r-=fbm(uv+vec2(0,T*.015)+n);
  col.g-=fbm(uv*1.003+vec2(0,T*.015)+n+.003);
  col.b-=fbm(uv*1.006+vec2(0,T*.015)+n+.006);

  // Tint the brightest parts of the noise with the requested colour.
  col=mix(col, u_color, dot(col,vec3(.21,.71,.07)));

  col=mix(vec3(.08),col,min(time*.1,1.));
  col=clamp(col,.08,1.);
  O=vec4(col,1);
}`;

const vertexShaderSource = `#version 300 es
precision highp float;
in vec4 position;
void main(){gl_Position=position;}`;

/** Static shader time used when animation is disabled: past the 10s fade-in, so colour is fully visible. */
const STATIC_TIME_SECONDS = 24;
/** The smoke drifts slowly; 30 fps is visually identical and halves GPU work. */
const FRAME_INTERVAL_MS = 1000 / 30;

interface Uniforms {
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  color: WebGLUniformLocation | null;
}

class SmokeRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly canvas: HTMLCanvasElement;
  private program: WebGLProgram | null = null;
  private vs: WebGLShader | null = null;
  private fs: WebGLShader | null = null;
  private buffer: WebGLBuffer | null = null;
  private uniforms: Uniforms = { resolution: null, time: null, color: null };
  private color: [number, number, number] = [0.5, 0.5, 0.5];

  constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    this.setup();
  }

  /** True when the shader program compiled and linked. */
  get ready() {
    return this.program !== null;
  }

  setColor(color: [number, number, number]) {
    this.color = color;
  }

  resize() {
    const { innerWidth: width, innerHeight: height } = window;
    // Render below native resolution: the smoke is blurry by nature, so this is invisible
    // and keeps the full-screen shader cheap (especially on phones).
    const isMobile = width < 768;
    const maxDpr = isMobile ? 0.5 : 1.0;
    const dpr = Math.min(
      maxDpr,
      Math.max(isMobile ? 0.35 : 0.75, (window.devicePixelRatio || 1) * (isMobile ? 0.5 : 0.85))
    );
    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  render(timeSeconds: number) {
    const { gl, program } = this;
    if (!program) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.uniforms.time, timeSeconds);
    gl.uniform3fv(this.uniforms.color, this.color);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  dispose() {
    const { gl, program, vs, fs, buffer } = this;
    if (buffer) gl.deleteBuffer(buffer);
    if (program) {
      if (vs) gl.detachShader(program, vs);
      if (fs) gl.detachShader(program, fs);
      gl.deleteProgram(program);
    }
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    this.program = null;
    this.buffer = null;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private compile(type: number, source: string) {
    const { gl } = this;
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(`Smoke shader compilation error: ${gl.getShaderInfoLog(shader)}`);
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  private setup() {
    const { gl } = this;
    this.vs = this.compile(gl.VERTEX_SHADER, vertexShaderSource);
    this.fs = this.compile(gl.FRAGMENT_SHADER, fragmentShaderSource);
    const program = gl.createProgram();
    if (!this.vs || !this.fs || !program) return;

    gl.attachShader(program, this.vs);
    gl.attachShader(program, this.fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(`Smoke program linking error: ${gl.getProgramInfoLog(program)}`);
      gl.deleteProgram(program);
      return;
    }
    this.program = program;

    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 1, -1, -1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    this.uniforms = {
      resolution: gl.getUniformLocation(program, "resolution"),
      time: gl.getUniformLocation(program, "time"),
      color: gl.getUniformLocation(program, "u_color"),
    };
  }
}

function hexToRgb(hex: string): [number, number, number] | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [parseInt(result[1], 16) / 255, parseInt(result[2], 16) / 255, parseInt(result[3], 16) / 255]
    : null;
}

interface SmokeBackgroundProps {
  /** Hex colour such as "#06b6d4". */
  smokeColor?: string;
  /** Render a single still frame instead of animating. */
  still?: boolean;
  /** Called once if WebGL2 or the shader is unavailable, so the parent can keep a fallback. */
  onUnsupported?: () => void;
}

export function SmokeBackground({ smokeColor = "#808080", still = false, onUnsupported }: SmokeBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<SmokeRenderer | null>(null);
  const onUnsupportedRef = useRef(onUnsupported);

  useEffect(() => {
    onUnsupportedRef.current = onUnsupported;
  }, [onUnsupported]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // A fresh canvas per mount: dispose() deliberately loses the context, so a canvas is never reused.
    const canvas = document.createElement("canvas");
    canvas.className = "w-full h-full block";
    host.appendChild(canvas);

    const gl = canvas.getContext("webgl2", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) {
      canvas.remove();
      onUnsupportedRef.current?.();
      return;
    }
    const renderer = new SmokeRenderer(canvas, gl);
    if (!renderer.ready) {
      renderer.dispose();
      canvas.remove();
      onUnsupportedRef.current?.();
      return;
    }
    rendererRef.current = renderer;
    renderer.setColor(hexToRgb(smokeColor) ?? [0.5, 0.5, 0.5]);

    let frameId = 0;
    let lastDraw = -Infinity;
    const start = performance.now();

    const drawStill = () => renderer.render(STATIC_TIME_SECONDS);

    const loop = (now: number) => {
      frameId = requestAnimationFrame(loop);
      if (now - lastDraw < FRAME_INTERVAL_MS) return;
      lastDraw = now;
      renderer.render((now - start) / 1000);
    };

    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };
    const play = () => {
      if (still) {
        drawStill();
      } else if (!frameId) {
        frameId = requestAnimationFrame(loop);
      }
    };

    const handleResize = () => {
      renderer.resize();
      // Resizing clears the canvas; repaint immediately so a still frame never goes blank.
      if (still) drawStill();
    };
    const handleVisibility = () => (document.hidden ? stop() : play());

    renderer.resize();
    play();
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      renderer.dispose();
      canvas.remove();
      rendererRef.current = null;
    };
    // smokeColor is applied by the effect below without rebuilding the GL context.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  useEffect(() => {
    const rgb = hexToRgb(smokeColor);
    if (rgb) rendererRef.current?.setColor(rgb);
  }, [smokeColor]);

  return <div ref={hostRef} aria-hidden="true" className="w-full h-full" />;
}

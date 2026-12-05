/**
 * Imperative three.js engine for the noodle bowl: renderer, render loop, input and lifecycle.
 * React only creates it, forwards config changes and disposes it.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  PCFShadowMap,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
  type Object3D,
} from "three";
import { NOODLE_RECIPES, RECIPE_KEYS, type EdibleNoodlesConfig, type RecipeKey } from "./recipes";
import {
  buildDish,
  buildNoodles,
  createMaterials,
  disposeHierarchy,
  type DishMaterials,
  type DishParts,
  type NoodleParts,
  type Quality,
} from "./scene";

export type CameraView = "top" | "hero" | "lift" | "side";

interface Spherical {
  radius: number;
  theta: number;
  phi: number;
}

const HERO_VIEW: Spherical = { radius: 6.2, theta: 0.4, phi: 0.52 };
const CAMERA_VIEWS: Record<CameraView, Spherical> = {
  top: { radius: 5.5, theta: 0.0, phi: 1.35 },
  hero: HERO_VIEW,
  lift: { radius: 4.8, theta: 0.15, phi: 0.65 },
  side: { radius: 6.0, theta: 0.6, phi: 0.18 },
};
const PHI_MIN = 0.12;
const PHI_MAX = 1.42;
const RADIUS_MIN = 3.8;
const RADIUS_MAX = 9.5;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

type ToppingKey = "egg" | "chashu" | "nori" | "naruto" | "scallions" | "chopsticks";

interface RecipeColors {
  noodle: Color;
  broth: Color;
  bowl: Color;
  rim: Color;
}

export interface NoodleEngineOptions {
  quality: Quality;
  /** Called about once per second with the measured frame rate. */
  onFps?: (fps: number) => void;
}

export class NoodleEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly container: HTMLElement;
  private readonly quality: Quality;
  private readonly castShadows: boolean;
  private readonly onFps?: (fps: number) => void;

  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly dishRoot = new Group();
  private readonly materials: DishMaterials;
  private readonly dish: DishParts;
  private noodles: NoodleParts;
  private noodleThickness: number;

  private readonly steamParticles: Points;
  private readonly steamPositions: Float32Array;
  private readonly steamVelocities: Float32Array;

  /** Colour targets per recipe, allocated once instead of every frame. */
  private readonly recipeColors: Record<RecipeKey, RecipeColors>;

  private config: EdibleNoodlesConfig;
  private playing: boolean;

  private targetSpherical: Spherical = { ...HERO_VIEW };
  private readonly currentSpherical: Spherical = { ...HERO_VIEW };
  private velocityTheta = 0;
  private velocityPhi = 0;
  private isDragging = false;
  private prevPointer = { x: 0, y: 0 };
  private lastTouchDistance = 0;
  /** Wheel zoom is only captured after the user engages the canvas, so page scrolling is never hijacked. */
  private engaged = false;

  private targetLift: number;
  private currentLift: number;
  private readonly toppingScales: Record<ToppingKey, number> = {
    egg: 1,
    chashu: 1,
    nori: 1,
    naruto: 1,
    scallions: 1,
    chopsticks: 1,
  };

  private simTime = 0;
  private lastFrameTime = 0;
  private frameCount = 0;
  private lastFpsTime = 0;
  private frameId = 0;
  private inView = false;
  private disposed = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;

  /**
   * @param canvasHost element the engine appends its own <canvas> to. The engine owns the canvas
   *   so a disposed (context-lost) canvas is never reused by a remount.
   * @param container  element that receives pointer / wheel / touch input and is observed for size.
   */
  constructor(
    canvasHost: HTMLElement,
    container: HTMLElement,
    config: EdibleNoodlesConfig,
    playing: boolean,
    options: NoodleEngineOptions
  ) {
    const canvas = document.createElement("canvas");
    canvas.className = "w-full h-full block cursor-grab active:cursor-grabbing";
    canvasHost.appendChild(canvas);
    this.canvas = canvas;
    this.container = container;
    this.quality = options.quality;
    this.castShadows = options.quality === "high";
    this.onFps = options.onFps;
    this.config = config;
    this.playing = playing;
    this.targetLift = config.liftAmount;
    this.currentLift = config.liftAmount;
    this.noodleThickness = config.noodleThickness;

    this.scene.add(this.dishRoot);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;
    this.camera = new PerspectiveCamera(38, width / height, 0.1, 100);

    const isHigh = this.quality === "high";
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: isHigh,
      alpha: true,
      powerPreference: isHigh ? "high-performance" : "default",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isHigh ? 2 : 1.5));
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = this.castShadows;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    // Warm studio lighting
    this.scene.add(new AmbientLight(0xfff7ed, 0.9));
    const keyLight = new DirectionalLight(0xffedd5, 2.2);
    keyLight.position.set(4.5, 7.5, 5.0);
    keyLight.castShadow = this.castShadows;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 2.5;
    this.scene.add(keyLight);
    const rimLight = new DirectionalLight(0xfef08a, 1.4);
    rimLight.position.set(-5.0, 5.5, -4.0);
    this.scene.add(rimLight);
    const fillLight = new PointLight(0xffffff, 1.1, 12);
    fillLight.position.set(0, 4.5, 3.5);
    this.scene.add(fillLight);

    // Rising steam particles
    const steamCount = isHigh ? 75 : 40;
    const steamGeo = new BufferGeometry();
    this.steamPositions = new Float32Array(steamCount * 3);
    this.steamVelocities = new Float32Array(steamCount * 3);
    for (let i = 0; i < steamCount; i++) {
      this.steamPositions[i * 3] = (Math.random() - 0.5) * 1.7;
      this.steamPositions[i * 3 + 1] = 1.7 + Math.random() * 2.8;
      this.steamPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.7;
      this.steamVelocities[i * 3] = (Math.random() - 0.5) * 0.08;
      this.steamVelocities[i * 3 + 1] = 0.45 + Math.random() * 0.55;
      this.steamVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
    }
    steamGeo.setAttribute("position", new BufferAttribute(this.steamPositions, 3));
    this.steamParticles = new Points(
      steamGeo,
      new PointsMaterial({
        color: 0xffffff,
        size: 0.18,
        transparent: true,
        opacity: 0.28,
        blending: AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.steamParticles);

    this.recipeColors = Object.fromEntries(
      RECIPE_KEYS.map((key) => {
        const r = NOODLE_RECIPES[key];
        return [
          key,
          {
            noodle: new Color(r.noodleColor),
            broth: new Color(r.brothColor),
            bowl: new Color(r.bowlColor),
            rim: new Color(r.bowlRimColor),
          },
        ];
      })
    ) as Record<RecipeKey, RecipeColors>;

    // Build the dish
    this.materials = createMaterials(config.recipe);
    this.dish = buildDish(this.dishRoot, this.materials, this.quality, this.castShadows);
    this.noodles = buildNoodles(this.materials.noodle, config.noodleThickness, this.quality, this.castShadows);
    this.dishRoot.add(this.noodles.mound, this.noodles.lifted);

    // Observers & input
    this.resizeObserver = new ResizeObserver(this.handleResize);
    this.resizeObserver.observe(container);

    // Only render while the canvas is on screen.
    this.intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        this.inView = entry.isIntersecting;
        this.updateLoop();
      },
      { rootMargin: "100px" }
    );
    this.intersectionObserver.observe(container);

    container.addEventListener("mousedown", this.onMouseDown);
    container.addEventListener("mouseleave", this.onMouseLeave);
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("mouseup", this.onMouseUp);
    container.addEventListener("wheel", this.onWheel, { passive: false });
    container.addEventListener("touchstart", this.onTouchStart, { passive: true });
    container.addEventListener("touchmove", this.onTouchMove, { passive: true });
    container.addEventListener("touchend", this.onTouchEnd, { passive: true });
    document.addEventListener("visibilitychange", this.updateLoop);

    // Draw one frame right away so the bowl is visible even before the first observer callback.
    this.renderFrame(0);
  }

  // ---------------------------------------------------------------- public API

  setConfig(config: EdibleNoodlesConfig) {
    this.config = config;
    this.targetLift = config.liftAmount;
    if (config.noodleThickness !== this.noodleThickness) {
      this.noodleThickness = config.noodleThickness;
      this.rebuildNoodles();
    }
  }

  setPlaying(playing: boolean) {
    this.playing = playing;
  }

  setView(view: CameraView) {
    this.targetSpherical = { ...CAMERA_VIEWS[view] };
    this.velocityTheta = 0;
    this.velocityPhi = 0;
  }

  resetCamera() {
    this.setView("hero");
  }

  /** Keyboard orbit / zoom. */
  nudge(dTheta: number, dPhi: number, dRadius: number) {
    this.velocityTheta = 0;
    this.velocityPhi = 0;
    this.targetSpherical.theta += dTheta;
    this.targetSpherical.phi = clamp(this.targetSpherical.phi + dPhi, PHI_MIN, PHI_MAX);
    this.targetSpherical.radius = clamp(this.targetSpherical.radius + dRadius, RADIUS_MIN, RADIUS_MAX);
  }

  /** Allow wheel zoom (e.g. while the canvas has keyboard focus or is fullscreen). */
  setEngaged(engaged: boolean) {
    this.engaged = engaged;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stopLoop();
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();

    const c = this.container;
    c.removeEventListener("mousedown", this.onMouseDown);
    c.removeEventListener("mouseleave", this.onMouseLeave);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("mouseup", this.onMouseUp);
    c.removeEventListener("wheel", this.onWheel);
    c.removeEventListener("touchstart", this.onTouchStart);
    c.removeEventListener("touchmove", this.onTouchMove);
    c.removeEventListener("touchend", this.onTouchEnd);
    document.removeEventListener("visibilitychange", this.updateLoop);

    disposeHierarchy(this.dishRoot);
    this.steamParticles.geometry.dispose();
    (this.steamParticles.material as PointsMaterial).dispose();
    Object.values(this.materials).forEach((m) => m.dispose());
    this.scene.clear();
    this.renderer.dispose();
    // Release the WebGL context now rather than waiting for GC (browsers cap live contexts).
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }

  // ---------------------------------------------------------------- loop control

  private readonly updateLoop = () => {
    if (this.inView && !document.hidden && !this.disposed) this.startLoop();
    else this.stopLoop();
  };

  private startLoop() {
    if (this.frameId) return;
    const now = performance.now();
    this.lastFrameTime = now;
    this.lastFpsTime = now;
    this.frameCount = 0;
    this.frameId = requestAnimationFrame(this.animate);
  }

  private stopLoop() {
    if (this.frameId) cancelAnimationFrame(this.frameId);
    this.frameId = 0;
  }

  private rebuildNoodles() {
    const keep = new Set([this.materials.noodle]);
    this.dishRoot.remove(this.noodles.mound, this.noodles.lifted);
    disposeHierarchy(this.noodles.mound, keep);
    disposeHierarchy(this.noodles.lifted, keep);
    this.noodles = buildNoodles(this.materials.noodle, this.noodleThickness, this.quality, this.castShadows);
    this.dishRoot.add(this.noodles.mound, this.noodles.lifted);
  }

  // ---------------------------------------------------------------- input

  private readonly handleResize = () => {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w === 0 || h === 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (!this.frameId) this.renderFrame(0);
  };

  private readonly onMouseDown = (e: MouseEvent) => {
    // Ignore clicks on the overlay controls.
    if (e.target !== this.canvas) return;
    this.engaged = true;
    this.isDragging = true;
    this.velocityTheta = 0;
    this.velocityPhi = 0;
    this.prevPointer = { x: e.clientX, y: e.clientY };
  };

  private readonly onMouseLeave = () => {
    if (!document.fullscreenElement && document.activeElement !== this.container) this.engaged = false;
  };

  private readonly onMouseMove = (e: MouseEvent) => {
    if (!this.isDragging) return;
    const moveSpeed = 0.0055;
    const dTheta = -(e.clientX - this.prevPointer.x) * moveSpeed;
    const dPhi = (e.clientY - this.prevPointer.y) * moveSpeed;
    this.targetSpherical.theta += dTheta;
    this.targetSpherical.phi = clamp(this.targetSpherical.phi + dPhi, PHI_MIN, PHI_MAX);
    // Track drag velocity for inertial coasting
    this.velocityTheta = dTheta * 0.7;
    this.velocityPhi = dPhi * 0.7;
    this.prevPointer = { x: e.clientX, y: e.clientY };
  };

  private readonly onMouseUp = () => {
    this.isDragging = false;
  };

  private readonly onWheel = (e: WheelEvent) => {
    if (!this.engaged) return; // let the page scroll
    e.preventDefault();
    this.targetSpherical.radius = clamp(this.targetSpherical.radius + e.deltaY * 0.0035, RADIUS_MIN, RADIUS_MAX);
  };

  /*
   * Touch: the container uses `touch-action: pan-y`, so vertical swipes scroll the page.
   * One finger therefore only orbits horizontally; two fingers pinch-zoom.
   */
  private readonly onTouchStart = (e: TouchEvent) => {
    if (e.target !== this.canvas) return;
    if (e.touches.length === 1) {
      this.isDragging = true;
      this.velocityTheta = 0;
      this.velocityPhi = 0;
      this.prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      this.isDragging = false;
      this.lastTouchDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  };

  private readonly onTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 1 && this.isDragging) {
      const dTheta = -(e.touches[0].clientX - this.prevPointer.x) * 0.0065;
      this.targetSpherical.theta += dTheta;
      this.velocityTheta = dTheta * 0.65;
      this.prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = (this.lastTouchDistance - dist) * 0.015;
      this.targetSpherical.radius = clamp(this.targetSpherical.radius + delta, RADIUS_MIN, RADIUS_MAX);
      this.lastTouchDistance = dist;
    }
  };

  private readonly onTouchEnd = () => {
    this.isDragging = false;
  };

  // ---------------------------------------------------------------- frame

  private readonly animate = () => {
    this.frameId = requestAnimationFrame(this.animate);
    const now = performance.now();
    const delta = Math.min((now - this.lastFrameTime) / 1000, 0.05); // cap to avoid spikes
    this.lastFrameTime = now;

    this.frameCount++;
    if (now - this.lastFpsTime >= 1000) {
      this.onFps?.(Math.round((this.frameCount * 1000) / (now - this.lastFpsTime)));
      this.frameCount = 0;
      this.lastFpsTime = now;
    }

    this.renderFrame(delta);
  };

  private updateTopping(obj: Object3D, isShown: boolean, key: ToppingKey, damp: number) {
    const target = isShown ? 1.0 : 0.0;
    this.toppingScales[key] += (target - this.toppingScales[key]) * damp;
    obj.scale.setScalar(this.toppingScales[key]);
    obj.visible = this.toppingScales[key] > 0.01;
  }

  private renderFrame(delta: number) {
    const cfg = this.config;
    if (this.playing) this.simTime += delta;
    const simTime = this.simTime;

    // 1. Inertia & idle table spin
    if (!this.isDragging) {
      this.targetSpherical.theta += this.velocityTheta;
      this.targetSpherical.phi = clamp(this.targetSpherical.phi + this.velocityPhi, PHI_MIN, PHI_MAX);
      const friction = Math.exp(-6.5 * delta);
      this.velocityTheta *= friction;
      this.velocityPhi *= friction;
      if (cfg.autoRotate && this.playing && Math.abs(this.velocityTheta) < 0.002) {
        this.targetSpherical.theta += delta * 0.22;
      }
    }

    // Frame-rate independent smoothing for the camera orbit
    const orbitDamp = delta === 0 ? 1 : 1.0 - Math.exp(-12.0 * delta);
    const cur = this.currentSpherical;
    cur.theta += (this.targetSpherical.theta - cur.theta) * orbitDamp;
    cur.phi += (this.targetSpherical.phi - cur.phi) * orbitDamp;
    cur.radius += (this.targetSpherical.radius - cur.radius) * orbitDamp;

    this.camera.position.set(
      cur.radius * Math.cos(cur.phi) * Math.sin(cur.theta),
      1.3 + cur.radius * Math.sin(cur.phi),
      cur.radius * Math.cos(cur.phi) * Math.cos(cur.theta)
    );
    this.camera.lookAt(0, 1.3, 0);

    // 2. Lift interpolation & chopstick poise
    const liftDamp = delta === 0 ? 1 : 1.0 - Math.exp(-9.5 * delta);
    this.currentLift += (this.targetLift - this.currentLift) * liftDamp;
    const curLift = clamp(this.currentLift, 0, 1);

    const jiggleSpeed = cfg.jiggleSpeed;
    const wave1 = Math.sin(simTime * 2.4 * jiggleSpeed);
    const wave2 = Math.sin(simTime * 4.2 * jiggleSpeed + 0.8);
    const wave3 = Math.cos(simTime * 1.6 * jiggleSpeed);
    const noodleJiggle = wave1 * 0.012 + wave2 * 0.005 + wave3 * 0.004;

    const swayX = Math.sin(simTime * 1.8) * 0.015 * curLift;
    const swayZ = Math.cos(simTime * 1.5) * 0.015 * curLift;

    const scaleDamp = delta === 0 ? 1 : 1.0 - Math.exp(-12.0 * delta);

    const { chopsticksGroup } = this.dish;
    this.updateTopping(chopsticksGroup, cfg.showChopsticks, "chopsticks", scaleDamp);
    {
      const restY = 2.48;
      const fullApexY = 3.5;
      const liftedApexY = 1.48 + curLift * (fullApexY - 1.48);
      const liftTransition = Math.min(1.0, curLift * 4.0); // 0 at rest, 1 when lifted
      const chopY = (1.0 - liftTransition) * restY + liftTransition * liftedApexY + noodleJiggle;
      chopsticksGroup.position.set(swayX * 0.3, chopY, swayZ * 0.3);
      chopsticksGroup.rotation.set(
        (1.0 - liftTransition) * 0.05,
        (1.0 - liftTransition) * 0.2,
        Math.sin(simTime * 1.5) * 0.008 * curLift // gentle hand tremor
      );
    }

    const lifted = this.noodles.lifted;
    const liftedVisible = cfg.showChopsticks && curLift > 0.01;
    lifted.visible = liftedVisible;
    if (liftedVisible) {
      lifted.position.set(swayX, 1.48 + noodleJiggle, swayZ);
      lifted.scale.set(1.0, curLift, 1.0);
    }

    this.noodles.mound.position.y = Math.sin(simTime * 2.2 * jiggleSpeed) * 0.008;
    this.dish.brothMesh.position.y = 1.62 + Math.sin(simTime * 1.8) * 0.004 + Math.cos(simTime * 2.8) * 0.002;

    // 3. Toppings pop in / out
    this.updateTopping(this.dish.eggGroup, cfg.showEgg, "egg", scaleDamp);
    this.updateTopping(this.dish.chashuMesh, cfg.showChashu, "chashu", scaleDamp);
    this.updateTopping(this.dish.noriMesh, cfg.showNori, "nori", scaleDamp);
    this.updateTopping(this.dish.narutoGroup, cfg.showNaruto, "naruto", scaleDamp);
    this.updateTopping(this.dish.scallionsGroup, cfg.showScallions, "scallions", scaleDamp);

    // 4. Recipe colour cross-fade (no per-frame allocations)
    const target = this.recipeColors[cfg.recipe];
    const recipe = NOODLE_RECIPES[cfg.recipe];
    const colorLerp = delta === 0 ? 1 : 1.0 - Math.exp(-6.0 * delta);
    const m = this.materials;
    m.noodle.color.lerp(target.noodle, colorLerp);
    m.noodle.roughness += (recipe.noodleRoughness - m.noodle.roughness) * colorLerp;
    m.noodle.metalness += (recipe.noodleMetalness - m.noodle.metalness) * colorLerp;
    m.broth.color.lerp(target.broth, colorLerp);
    m.broth.opacity += (recipe.brothOpacity - m.broth.opacity) * colorLerp;
    m.bowl.color.lerp(target.bowl, colorLerp);
    m.rim.color.lerp(target.rim, colorLerp);

    // 5. Steam
    const intensity = cfg.steamIntensity;
    (this.steamParticles.material as PointsMaterial).opacity = 0.28 * intensity;
    this.steamParticles.visible = intensity > 0.01;
    if (intensity > 0.01 && this.playing) {
      const pos = this.steamPositions;
      const vel = this.steamVelocities;
      const count = pos.length / 3;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] += vel[i * 3 + 1] * delta * intensity;
        pos[i * 3] += Math.sin(simTime * 2.0 + i) * 0.005;
        pos[i * 3 + 2] += Math.cos(simTime * 1.8 + i) * 0.005;
        if (pos[i * 3 + 1] > 4.8) {
          pos[i * 3 + 1] = 1.7 + Math.random() * 0.2;
          pos[i * 3] = (Math.random() - 0.5) * 1.6;
          pos[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
        }
      }
      this.steamParticles.geometry.attributes.position.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

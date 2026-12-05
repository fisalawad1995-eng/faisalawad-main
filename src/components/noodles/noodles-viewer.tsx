"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Activity, Info, Maximize2, Minimize2, Pause, Play, RotateCcw, Sliders } from "lucide-react";
import { NoodleEngine } from "./engine";
import { ControlPanel, type PanelTab } from "./control-panel";
import { NOODLE_RECIPES, type EdibleNoodlesConfig } from "./recipes";
import type { Quality } from "./scene";
import { prefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const DEFAULT_CONFIG: EdibleNoodlesConfig = {
  recipe: "tokyoRamen",
  liftAmount: 0.65,
  noodleThickness: 0.052,
  jiggleSpeed: 1.0,
  steamIntensity: 1.0,
  autoRotate: true,
  showChopsticks: true,
  showEgg: true,
  showChashu: true,
  showNori: true,
  showNaruto: true,
  showScallions: true,
};

/** Phones, tablets and low-core machines get the lighter scene (no shadows, fewer segments, lower DPR). */
function detectQuality(): Quality {
  const smallOrTouch = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  return smallOrTouch || fewCores ? "low" : "high";
}

/** Rendered client-only (see lazy-noodles.tsx), so reading `window` in initialisers is safe. */
export default function NoodlesViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const fpsRef = useRef<HTMLSpanElement>(null);
  const engineRef = useRef<NoodleEngine | null>(null);

  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion());
  const [config, setConfig] = useState<EdibleNoodlesConfig>(() => ({
    ...DEFAULT_CONFIG,
    autoRotate: !prefersReducedMotion(),
  }));
  const [showControls, setShowControls] = useState(() => window.matchMedia("(min-width: 640px)").matches);
  const [activeTab, setActiveTab] = useState<PanelTab>("dish");
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [cssFullscreen, setCssFullscreen] = useState(false);
  const isFullscreen = nativeFullscreen || cssFullscreen;

  const hintId = useId();
  const panelId = useId();

  // Values the engine starts with; later changes are pushed through the effects below.
  const initialRef = useRef({ config, isPlaying });

  useEffect(() => {
    const canvasHost = canvasHostRef.current;
    const container = containerRef.current;
    if (!canvasHost || !container) return;

    const engine = new NoodleEngine(canvasHost, container, initialRef.current.config, initialRef.current.isPlaying, {
      quality: detectQuality(),
      // Write straight to the DOM: a React state update here re-rendered the whole viewer every second.
      onFps: (fps) => {
        if (fpsRef.current) fpsRef.current.textContent = `${fps} FPS`;
      },
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setConfig(config);
  }, [config]);

  useEffect(() => {
    engineRef.current?.setPlaying(isPlaying);
  }, [isPlaying]);

  useEffect(() => {
    const onChange = () => {
      const active = document.fullscreenElement === containerRef.current;
      setNativeFullscreen(active);
      engineRef.current?.setEngaged(active);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (cssFullscreen) {
      setCssFullscreen(false);
      return;
    }
    if (el.requestFullscreen) {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fall through to the CSS overlay (e.g. iPhone Safari has no element fullscreen).
      }
    }
    setCssFullscreen(true);
  };

  // Keyboard orbit / zoom while the viewer itself has focus.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && cssFullscreen) {
      setCssFullscreen(false);
      return;
    }
    if (e.target !== containerRef.current) return;
    const engine = engineRef.current;
    if (!engine) return;
    const step = 0.15;
    switch (e.key) {
      case "ArrowLeft":
        engine.nudge(-step, 0, 0);
        break;
      case "ArrowRight":
        engine.nudge(step, 0, 0);
        break;
      case "ArrowUp":
        engine.nudge(0, step * 0.6, 0);
        break;
      case "ArrowDown":
        engine.nudge(0, -step * 0.6, 0);
        break;
      case "+":
      case "=":
        engine.nudge(0, 0, -0.4);
        break;
      case "-":
      case "_":
        engine.nudge(0, 0, 0.4);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const activeRecipe = NOODLE_RECIPES[config.recipe];

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="group"
      aria-roledescription="3D viewer"
      aria-label={`Interactive 3D noodle bowl: ${activeRecipe.name}`}
      aria-describedby={hintId}
      onKeyDown={onKeyDown}
      onFocus={(e) => e.target === containerRef.current && engineRef.current?.setEngaged(true)}
      onBlur={(e) => e.target === containerRef.current && !isFullscreen && engineRef.current?.setEngaged(false)}
      className={`relative w-full rounded-3xl overflow-hidden transition-all duration-500 border border-white/10 select-none touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
        isFullscreen
          ? `${cssFullscreen ? "fixed inset-0 z-[60] rounded-none" : ""} bg-stone-950/98 backdrop-blur-2xl h-screen`
          : "h-[540px] md:h-[650px] bg-gradient-to-b from-stone-950/95 via-stone-900/90 to-stone-950/95 shadow-2xl shadow-amber-950/40"
      }`}
      style={{ boxShadow: `0 0 90px -20px ${activeRecipe.bgGlow}` }}
    >
      {/* The engine appends its own <canvas> here. */}
      <div
        ref={canvasHostRef}
        role="img"
        aria-label={`${activeRecipe.name} — ${activeRecipe.description}`}
        className="absolute inset-0"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_45%,rgba(12,10,9,0.85)_100%)]"
      />

      {/* Top: recipe badge, live FPS and quick actions */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none z-10">
        <div className="pointer-events-auto min-w-0 flex items-center gap-2 sm:gap-2.5 px-3.5 py-1.5 rounded-full bg-stone-900/85 backdrop-blur-md border border-amber-500/20 text-xs font-medium text-stone-200 shadow-xl">
          <span className="text-base" aria-hidden="true">
            {activeRecipe.emoji}
          </span>
          <span className="font-semibold tracking-wide uppercase text-[11px] text-amber-300 truncate">
            {activeRecipe.name}
          </span>
          <span className="text-stone-600 hidden sm:inline" aria-hidden="true">
            |
          </span>
          <span className="text-[10px] text-stone-400 font-mono hidden sm:inline">{activeRecipe.subtitle}</span>
          <span className="text-stone-600 hidden sm:inline" aria-hidden="true">
            |
          </span>
          <span className="text-[10px] text-emerald-400 font-mono items-center gap-1 hidden sm:flex" aria-hidden="true">
            <Activity size={10} />
            <span ref={fpsRef}>-- FPS</span>
          </span>
        </div>

        <div className="pointer-events-auto shrink-0 flex items-center gap-1.5 bg-stone-900/85 backdrop-blur-md border border-white/10 p-1 rounded-full shadow-xl">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className={`p-2 rounded-full transition-all ${
              isPlaying ? "text-amber-400 hover:bg-amber-500/20" : "text-stone-300 bg-stone-800 hover:bg-stone-700"
            }`}
            aria-label={isPlaying ? "Pause animation" : "Play animation"}
            title={isPlaying ? "Pause Simulation" : "Resume Simulation"}
          >
            {isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.resetCamera()}
            className="p-2 rounded-full text-stone-300 hover:text-white hover:bg-white/10 transition-all"
            aria-label="Reset camera view"
            title="Reset Camera View"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setShowControls((v) => !v)}
            aria-expanded={showControls}
            aria-controls={panelId}
            className={`p-2 rounded-full transition-all ${
              showControls
                ? "bg-amber-500 text-stone-950 font-bold shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                : "text-stone-300 hover:text-white hover:bg-white/10"
            }`}
            aria-label="Noodle controls"
            title="Toggle Noodle Controls"
          >
            <Sliders size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-full text-stone-300 hover:text-white hover:bg-white/10 transition-all"
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
          >
            {isFullscreen ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div
        id={hintId}
        className="absolute bottom-4 left-4 pointer-events-none z-10 hidden sm:flex items-center gap-2 text-[11px] text-stone-300 bg-stone-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-amber-500/20 shadow-lg"
      >
        <Info size={12} aria-hidden="true" className="text-amber-400" />
        <span>Drag to orbit • Click then scroll to zoom • Arrow keys and + / − when focused</span>
      </div>

      {showControls && (
        <ControlPanel
          id={panelId}
          config={config}
          setConfig={setConfig}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onHide={() => setShowControls(false)}
          onView={(view) => engineRef.current?.setView(view)}
          onReset={() => engineRef.current?.resetCamera()}
        />
      )}
    </div>
  );
}

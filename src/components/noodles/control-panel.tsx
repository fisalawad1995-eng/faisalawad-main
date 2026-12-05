"use client";

import { useId, useRef, type Dispatch, type KeyboardEvent, type SetStateAction } from "react";
import { Camera, Eye, Flame, Layers, RotateCcw, Utensils, type LucideIcon } from "lucide-react";
import { NOODLE_RECIPES, RECIPE_KEYS, type EdibleNoodlesConfig } from "./recipes";
import type { CameraView } from "./engine";

export type PanelTab = "dish" | "toppings" | "physics" | "camera";

const TABS: { id: PanelTab; label: string; icon: LucideIcon }[] = [
  { id: "dish", label: "Recipe", icon: Utensils },
  { id: "toppings", label: "Toppings", icon: Layers },
  { id: "physics", label: "Steam", icon: Flame },
  { id: "camera", label: "View", icon: Eye },
];

type BooleanConfigKey = {
  [K in keyof EdibleNoodlesConfig]: EdibleNoodlesConfig[K] extends boolean ? K : never;
}[keyof EdibleNoodlesConfig];

const TOPPINGS: { key: BooleanConfigKey; emoji: string; label: string }[] = [
  { key: "showChopsticks", emoji: "🥢", label: "Wooden Chopsticks" },
  { key: "showEgg", emoji: "🥚", label: "Ajitsuke Soft Egg" },
  { key: "showChashu", emoji: "🥩", label: "Braised Chashu Pork" },
  { key: "showNori", emoji: "🍙", label: "Crispy Nori Sheet" },
  { key: "showNaruto", emoji: "🍥", label: "Narutomaki Swirl" },
  { key: "showScallions", emoji: "🌿", label: "Chopped Negi (Scallions)" },
];

const VIEWS: { id: CameraView; label: string }[] = [
  { id: "top", label: "🍜 Top-Down Bowl" },
  { id: "hero", label: "⭐ Hero Angle 45°" },
  { id: "lift", label: "🥢 Chopstick Zoom" },
  { id: "side", label: "🔍 Ceramic Profile" },
];

function Switch({
  checked,
  onChange,
  label,
  size = "sm",
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  size?: "sm" | "md";
}) {
  const track = size === "md" ? "w-10 h-5" : "w-9 h-4.5";
  const knob = size === "md" ? "w-4 h-4" : "w-3.5 h-3.5";
  const on = size === "md" ? "translate-x-5" : "translate-x-4.5";
  const off = size === "md" ? "translate-x-1" : "translate-x-0.5";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`${track} shrink-0 rounded-full transition-colors relative cursor-pointer ${checked ? "bg-amber-500" : "bg-stone-700"}`}
    >
      <span aria-hidden="true" className={`block ${knob} rounded-full bg-white transition-transform ${checked ? on : off}`} />
    </button>
  );
}

interface ControlPanelProps {
  config: EdibleNoodlesConfig;
  setConfig: Dispatch<SetStateAction<EdibleNoodlesConfig>>;
  activeTab: PanelTab;
  setActiveTab: (tab: PanelTab) => void;
  onHide: () => void;
  onView: (view: CameraView) => void;
  onReset: () => void;
  id: string;
}

export function ControlPanel({ config, setConfig, activeTab, setActiveTab, onHide, onView, onReset, id }: ControlPanelProps) {
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const update = <K extends keyof EdibleNoodlesConfig>(key: K, value: EdibleNoodlesConfig[K]) =>
    setConfig((c) => ({ ...c, [key]: value }));

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else return;
    e.preventDefault();
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  const panelId = `${baseId}-panel`;

  return (
    <div
      id={id}
      className="absolute right-4 bottom-4 left-4 sm:left-auto sm:w-88 max-h-[calc(100%-5.5rem)] overflow-y-auto overflow-x-hidden p-4 rounded-2xl bg-stone-900/95 backdrop-blur-2xl border border-amber-500/20 shadow-2xl shadow-black/90 z-20 text-stone-200 text-xs transition-all animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
        <div role="tablist" aria-label="Noodle controls" className="flex items-center gap-0.5 bg-stone-800/80 p-1 rounded-xl">
          {TABS.map(({ id: tabId, label, icon: Icon }, i) => {
            const selected = activeTab === tabId;
            return (
              <button
                key={tabId}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tabId}`}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tabId)}
                onKeyDown={(e) => onTabKeyDown(e, i)}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg font-medium whitespace-nowrap transition-all text-[11px] ${
                  selected ? "bg-amber-500 text-stone-950 font-semibold shadow-sm" : "text-stone-300 hover:text-white"
                }`}
              >
                <Icon size={11} aria-hidden="true" className="hidden sm:block" /> {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onHide}
          className="shrink-0 text-[10px] text-stone-300 hover:text-white uppercase tracking-wider font-semibold cursor-pointer"
        >
          Hide
        </button>
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={`${baseId}-tab-${activeTab}`}>
        {activeTab === "dish" && (
          <div className="space-y-3">
            <fieldset>
              <legend className="block text-stone-300 font-medium mb-1.5 text-[11px]">Choose Noodle Dish</legend>
              <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto pr-1">
                {RECIPE_KEYS.map((key) => {
                  const r = NOODLE_RECIPES[key];
                  const selected = config.recipe === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => update("recipe", key)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? "bg-amber-500/15 border-amber-400 text-amber-200 shadow-sm"
                          : "bg-stone-800/60 border-white/5 text-stone-300 hover:text-stone-100 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">
                          {r.emoji}
                        </span>
                        <div>
                          <div className="text-[11px] font-semibold text-stone-100">{r.name}</div>
                          <div className="text-[9px] text-stone-400 leading-tight line-clamp-1">{r.description}</div>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full border border-black/40 shrink-0 ml-1.5 transition-colors duration-500"
                        style={{ backgroundColor: r.noodleColor }}
                      />
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="p-2.5 rounded-xl bg-stone-800/60 border border-amber-500/20">
              <div className="flex justify-between items-center mb-1">
                <label htmlFor={`${baseId}-lift`} className="font-semibold text-amber-300 text-[11px] flex items-center gap-1.5">
                  <Utensils size={12} aria-hidden="true" /> Chopsticks Lift
                </label>
                <span className="text-amber-400 font-mono text-[11px]" aria-hidden="true">
                  {Math.round(config.liftAmount * 100)}%
                </span>
              </div>
              <input
                id={`${baseId}-lift`}
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={config.liftAmount}
                aria-valuetext={`${Math.round(config.liftAmount * 100)}%`}
                onChange={(e) => update("liftAmount", parseFloat(e.target.value))}
                className="w-full accent-amber-400 h-6 bg-transparent cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-stone-400 mt-0.5">
                {[
                  { value: 0, label: "Rest on Rim" },
                  { value: 0.65, label: "Slurp Bite" },
                  { value: 1, label: "High Lift" },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => update("liftAmount", preset.value)}
                    className="min-h-6 px-1.5 -mx-1.5 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1 text-[11px]">
                <label htmlFor={`${baseId}-gauge`} className="text-stone-300 font-medium">
                  Noodle Gauge (Thickness)
                </label>
                <span className="text-amber-400 font-mono text-[10px]">
                  {config.noodleThickness < 0.05 ? "Thin Ramen" : config.noodleThickness > 0.065 ? "Thick Udon" : "Standard"}
                </span>
              </div>
              <input
                id={`${baseId}-gauge`}
                type="range"
                min="0.038"
                max="0.078"
                step="0.004"
                value={config.noodleThickness}
                onChange={(e) => update("noodleThickness", parseFloat(e.target.value))}
                className="w-full accent-amber-400 h-6 bg-transparent cursor-pointer"
              />
            </div>
          </div>
        )}

        {activeTab === "toppings" && (
          <div className="space-y-2">
            <div className="text-[10px] text-stone-400 mb-1">Smoothly toggle ingredients in your bowl:</div>
            {TOPPINGS.map(({ key, emoji, label }) => (
              <div key={key} className="flex items-center justify-between p-2 rounded-xl bg-stone-800/60 border border-white/5">
                <span className="text-[11px] font-medium text-stone-200">
                  <span aria-hidden="true">{emoji}</span> {label}
                </span>
                <Switch checked={config[key]} onChange={() => update(key, !config[key])} label={label} />
              </div>
            ))}
          </div>
        )}

        {activeTab === "physics" && (
          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between items-center mb-1 text-[11px]">
                <label htmlFor={`${baseId}-steam`} className="text-stone-300 font-medium">
                  Hot Broth Steam
                </label>
                <span className="text-amber-400 font-mono text-[10px]">
                  {config.steamIntensity === 0 ? "Off" : config.steamIntensity < 0.6 ? "Gentle" : "Hot & Steamy"}
                </span>
              </div>
              <input
                id={`${baseId}-steam`}
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={config.steamIntensity}
                onChange={(e) => update("steamIntensity", parseFloat(e.target.value))}
                className="w-full accent-amber-400 h-6 bg-transparent cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1 text-[11px]">
                <label htmlFor={`${baseId}-jiggle`} className="text-stone-300 font-medium">
                  Noodle Springiness / Jiggle
                </label>
                <span className="text-amber-400 font-mono text-[10px]">{config.jiggleSpeed.toFixed(1)}x</span>
              </div>
              <input
                id={`${baseId}-jiggle`}
                type="range"
                min="0.2"
                max="2.5"
                step="0.1"
                value={config.jiggleSpeed}
                onChange={(e) => update("jiggleSpeed", parseFloat(e.target.value))}
                className="w-full accent-amber-400 h-6 bg-transparent cursor-pointer"
              />
            </div>
          </div>
        )}

        {activeTab === "camera" && (
          <div className="space-y-3">
            <div>
              <div className="text-stone-300 font-medium mb-1.5 text-[11px] flex items-center gap-1.5">
                <Camera size={12} aria-hidden="true" className="text-amber-400" />
                <span>Cinematic Camera Views</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {VIEWS.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => onView(view.id)}
                    className="py-1.5 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[10px] font-medium border border-white/5 text-center transition-all cursor-pointer"
                  >
                    {view.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-800/60 border border-white/5">
              <div>
                <div className="font-medium text-stone-200">Table Spin Rotation</div>
                <div className="text-[10px] text-stone-400">Smooth 360° showcase orbit</div>
              </div>
              <Switch
                size="md"
                checked={config.autoRotate}
                onChange={() => update("autoRotate", !config.autoRotate)}
                label="Table spin rotation"
              />
            </div>

            <button
              type="button"
              onClick={onReset}
              className="w-full py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white font-medium flex items-center justify-center gap-2 transition-all border border-white/5 text-[11px] cursor-pointer"
            >
              <RotateCcw size={12} aria-hidden="true" className="text-amber-400" />
              <span>Reset Camera View</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

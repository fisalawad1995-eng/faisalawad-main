"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

function Placeholder({ label }: { label: string }) {
  return (
    <div className="relative w-full h-[540px] md:h-[650px] rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-b from-stone-950/95 via-stone-900/90 to-stone-950/95 shadow-2xl shadow-amber-950/40 flex items-center justify-center">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.12),transparent_60%)]" />
      <div className="relative flex flex-col items-center gap-3 text-stone-300 text-xs">
        <span className="text-5xl motion-safe:animate-pulse" aria-hidden="true">
          🍜
        </span>
        <span role="status">{label}</span>
      </div>
    </div>
  );
}

// three.js (~150 KB gzipped) lives only in this chunk and is never part of the initial page load.
const NoodlesViewer = dynamic(() => import("./noodles-viewer"), {
  ssr: false,
  loading: () => <Placeholder label="Loading 3D scene…" />,
});

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Downloads and starts the 3D viewer only when its section approaches the viewport. */
export function LazyNoodles() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "load" | "unsupported">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let idleId: number | undefined;
    const schedule = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // Wait for an idle moment so the 3D chunk never competes with hydration on first load.
        idleId = schedule(() => setState(supportsWebGL() ? "load" : "unsupported"), { timeout: 1500 });
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (idleId !== undefined) cancel(idleId);
    };
  }, []);

  return (
    <div ref={ref} className="w-full">
      {state === "load" ? (
        <NoodlesViewer />
      ) : (
        <Placeholder label={state === "unsupported" ? "3D preview needs WebGL, which this browser doesn't support." : "3D scene loads as you scroll"} />
      )}
    </div>
  );
}

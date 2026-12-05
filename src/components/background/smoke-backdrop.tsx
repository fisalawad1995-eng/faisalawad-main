"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const SmokeBackground = dynamic(
  () => import("@/components/ui/spooky-smoke-animation").then((mod) => mod.SmokeBackground),
  { ssr: false }
);

/**
 * Full-viewport smoke behind the page.
 *
 * - A CSS gradient paints immediately (and stays as the fallback without WebGL2).
 * - The WebGL shader is code-split and only mounted once the browser is idle,
 *   so it never competes with the first paint / LCP.
 * - With "reduce motion" enabled the shader renders a single still frame.
 */
export function SmokeBackdrop({ color = "#06b6d4" }: { color?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const [mountShader, setMountShader] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const schedule = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = schedule(() => setMountShader(true), { timeout: 2500 });
    return () => cancel(id);
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_30%_20%,rgba(6,182,212,0.18),transparent_70%),radial-gradient(ellipse_70%_50%_at_80%_70%,rgba(14,116,144,0.16),transparent_70%)] bg-[#141414]" />
      {mountShader && !unsupported && (
        <div className="absolute inset-0 opacity-85 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000">
          <SmokeBackground smokeColor={color} still={reducedMotion} onUnsupported={() => setUnsupported(true)} />
        </div>
      )}
    </div>
  );
}

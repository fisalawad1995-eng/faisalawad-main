"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

/**
 * - `LazyMotion` + the lightweight `m` components keep Framer Motion's animation engine out of
 *   the initial bundle; features load asynchronously after hydration. `strict` makes any
 *   accidental use of the full `motion` component throw in development.
 * - `reducedMotion="user"` honours the OS "reduce motion" setting: transform/layout animations
 *   are skipped, opacity fades still run.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

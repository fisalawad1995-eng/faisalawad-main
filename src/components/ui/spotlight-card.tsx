"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type GlowColor = "blue" | "purple" | "green" | "red" | "orange";

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: GlowColor;
}

const glowColorMap: Record<GlowColor, { base: number; spread: number }> = {
  blue: { base: 220, spread: 200 },
  purple: { base: 280, spread: 300 },
  green: { base: 120, spread: 200 },
  red: { base: 0, spread: 200 },
  orange: { base: 30, spread: 200 },
};

/*
 * One document-level pointer listener drives every mounted card, batched into a single
 * animation frame. Previously each card registered its own listener.
 */
const cards = new Set<HTMLElement>();
let frame = 0;
let lastX = 0;
let lastY = 0;

function flush() {
  frame = 0;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    // Skip cards that are far off screen: the glow cannot be seen there.
    if (rect.bottom < -300 || rect.top > window.innerHeight + 300) continue;
    const x = lastX - rect.left;
    const y = lastY - rect.top;
    card.style.setProperty("--x", x.toFixed(2));
    card.style.setProperty("--xp", (x / rect.width).toFixed(2));
    card.style.setProperty("--y", y.toFixed(2));
    card.style.setProperty("--yp", (y / rect.height).toFixed(2));
  }
}

function onPointerMove(e: PointerEvent) {
  lastX = e.clientX;
  lastY = e.clientY;
  if (!frame) frame = requestAnimationFrame(flush);
}

function register(card: HTMLElement) {
  if (cards.size === 0) document.addEventListener("pointermove", onPointerMove, { passive: true });
  cards.add(card);
  return () => {
    cards.delete(card);
    if (cards.size === 0) {
      document.removeEventListener("pointermove", onPointerMove);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

export function GlowCard({ children, className = "", glowColor = "blue" }: GlowCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    // Touch-only devices have no hover pointer to follow.
    if (!card || !window.matchMedia("(hover: hover)").matches) return;
    return register(card);
  }, []);

  const { base, spread } = glowColorMap[glowColor];
  const style = { "--base": base, "--spread": spread } as CSSProperties;

  return (
    <div
      ref={cardRef}
      data-glow
      style={style}
      className={`glow-card rounded-3xl relative grid grid-rows-[1fr_auto] shadow-[0_1rem_2rem_-1rem_black] p-4 gap-4 backdrop-blur-[5px] ${className}`}
    >
      <div data-glow aria-hidden="true" />
      {children}
    </div>
  );
}

"use client";

/**
 * Brand hero text with a vapor-style blur cycle (Framer Motion).
 * For a full canvas particle implementation, extend with the original
 * VaporizeTextCycle sampling logic; this version stays lightweight for SSR/perf.
 */
import React, { createElement, memo, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export enum Tag {
  H1 = "h1",
  H2 = "h2",
  H3 = "h3",
  P = "p",
}

export type VaporizeTextCycleProps = {
  texts: string[];
  font?: {
    fontFamily?: string;
    fontSize?: string;
    fontWeight?: number;
  };
  color?: string;
  className?: string;
  tag?: Tag;
};

const SeoElement = memo(function SeoElement({
  tag = Tag.P,
  texts,
}: {
  tag: Tag;
  texts: string[];
}) {
  const style = useMemo(
    () => ({
      position: "absolute" as const,
      width: "0",
      height: "0",
      overflow: "hidden" as const,
      userSelect: "none" as const,
      pointerEvents: "none" as const,
    }),
    []
  );
  const safeTag = Object.values(Tag).includes(tag) ? tag : Tag.P;
  return createElement(safeTag, { style }, texts?.join(" ") ?? "");
});

export function VaporizeTextCycle({
  texts = ["GPS AI", "Learn", "Safely"],
  font = {
    fontFamily: "inherit",
    fontSize: "clamp(2rem, 5vw, 3.5rem)",
    fontWeight: 600,
  },
  color = "rgb(255,255,255)",
  className,
  tag = Tag.H1,
}: VaporizeTextCycleProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setIndex((i) => (i + 1) % texts.length);
    }, 3200);
    return () => window.clearInterval(t);
  }, [texts.length]);

  const current = texts[index] ?? texts[0] ?? "";

  return (
    <div className={cn("relative w-full", className)}>
      <div
        className="flex min-h-[4.5rem] items-center justify-center md:min-h-[5.5rem]"
        style={{
          fontFamily: font.fontFamily,
          fontSize: font.fontSize,
          fontWeight: font.fontWeight,
          color,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={current}
            initial={{ opacity: 0, filter: "blur(14px)", y: 8 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            exit={{ opacity: 0, filter: "blur(16px)", y: -6 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="block text-center tracking-tight"
          >
            {current}
          </motion.span>
        </AnimatePresence>
      </div>
      <SeoElement tag={tag} texts={texts} />
    </div>
  );
}

/** Demo wrapper from the prompt (optional). */
export function VapourTextDemo() {
  return (
    <div className="flex h-48 w-full items-center justify-center bg-black">
      <VaporizeTextCycle
        texts={["GPS AI", "Greenwich", "Together"]}
        font={{
          fontFamily: "var(--font-inter), system-ui, sans-serif",
          fontSize: "48px",
          fontWeight: 600,
        }}
        color="rgb(255,255,255)"
        tag={Tag.H1}
      />
    </div>
  );
}

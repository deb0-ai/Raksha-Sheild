/**
 * AnimatedCounter.tsx — Raksha Shield Showcase
 * Spring-animated number counter triggered when it enters the viewport.
 */
import React, { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useSpring, useTransform } from "framer-motion";

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
}

export default function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 60, damping: 20, mass: 1 });
  const rounded = useTransform(spring, (v) =>
    Math.round(v).toLocaleString("en-IN")
  );
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (isInView) mv.set(target);
  }, [isInView, target, mv]);

  useEffect(() => rounded.on("change", (v) => setDisplay(v)), [rounded]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

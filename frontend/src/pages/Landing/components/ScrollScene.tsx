/**
 * ScrollScene.tsx — Raksha Shield Showcase
 * Sticky-pinned scroll wrapper. Exposes a progressRef (0→1) to children
 * so Three.js scenes can read scroll progress inside useFrame.
 * Lazy-mounts children when section enters the viewport (perf optimisation).
 */
import React, { useRef, useState, useEffect } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";

interface ScrollSceneProps {
  id: string;
  height?: string;
  children: (progressRef: React.MutableRefObject<number>) => React.ReactNode;
}

export default function ScrollScene({
  id,
  height = "300vh",
  children,
}: ScrollSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [mounted, setMounted] = useState(false);

  // Lazy-mount: only create canvas when within 400px of viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true);
          obs.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progressRef.current = v;
  });

  return (
    <div ref={containerRef} id={id} style={{ height }} className="relative">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {mounted && children(progressRef)}
      </div>
    </div>
  );
}

/**
 * AnalyticsSection.tsx — Raksha Shield Showcase
 * 3D bar chart with BoxGeometry bars extruding from a glass floor.
 * Camera cranes upward while bars grow with scroll progress.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import ScrollScene from "../components/ScrollScene";
import AnimatedCounter from "../components/AnimatedCounter";
import GlowCard from "../components/GlowCard";

/* ─── Chart data ──────────────────────────────────────────────────────────── */
const BARS = [
  { month: "Jan", value: 0.45, color: "#3B82F6" },
  { month: "Feb", value: 0.62, color: "#3B82F6" },
  { month: "Mar", value: 0.55, color: "#818cf8" },
  { month: "Apr", value: 0.78, color: "#818cf8" },
  { month: "May", value: 0.91, color: "#06B6D4" },
  { month: "Jun", value: 0.85, color: "#06B6D4" },
  { month: "Jul", value: 1.0, color: "#10B981" },
  { month: "Aug", value: 0.94, color: "#10B981" },
];

const BAR_MAX_HEIGHT = 4;
const SPACING = 1.3;

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function ChartScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const barRefs = useRef<THREE.Mesh[]>([]);

  const barMaterials = useMemo(
    () => BARS.map((b) =>
      new THREE.MeshStandardMaterial({
        color: b.color, emissive: b.color, emissiveIntensity: 0.6,
        roughness: 0.3, metalness: 0.5,
      })
    ),
    []
  );

  /* Glass floor */
  const floorGeo = useMemo(() => new THREE.PlaneGeometry(14, 6, 14, 6), []);
  const floorMat = useMemo(() =>
    new THREE.MeshStandardMaterial({
      color: "#0f172a", emissive: "#1e3a8a", emissiveIntensity: 0.1,
      wireframe: true, transparent: true, opacity: 0.5,
    }), []);

  const totalW = (BARS.length - 1) * SPACING;

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    /* Camera cranes upward */
    const targetY = 1 + t * 5;
    const targetZ = 10 - t * 2;
    camera.position.lerp(new THREE.Vector3(0, targetY, targetZ), 0.04);
    camera.lookAt(0, t * 1.5, 0);

    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(time * 0.1) * 0.08;
    }

    /* Grow bars with scroll */
    barRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const target = BARS[i].value * BAR_MAX_HEIGHT * t;
      mesh.scale.y += (Math.max(target, 0.01) - mesh.scale.y) * 0.09;
      mesh.position.y = mesh.scale.y / 2;

      /* Pulse */
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.5 + Math.sin(time * 1.2 + i * 0.5) * 0.2;
    });
  });

  return (
    <>
      <ambientLight intensity={0.12} />
      <pointLight position={[0, 8, 5]} intensity={3} color="#ffffff" />
      <pointLight position={[-6, 4, 3]} intensity={2} color="#3B82F6" />
      <pointLight position={[6, 4, 3]} intensity={2} color="#10B981" />

      <group ref={groupRef}>
        {/* Floor */}
        <mesh geometry={floorGeo} material={floorMat} rotation={[-Math.PI / 2, 0, 0]} />

        {/* Bars */}
        {BARS.map((bar, i) => (
          <mesh
            key={bar.month}
            ref={(el) => { if (el) barRefs.current[i] = el; }}
            material={barMaterials[i]}
            position={[-totalW / 2 + i * SPACING, 0, 0]}
            scale={[0.8, 0.01, 0.8]}
          >
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        ))}

        {/* Connecting line along bar tops (visual) */}
        {/* X-axis base line */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[totalW + 2, 0.02, 0.02]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
const METRICS = [
  { value: 94, suffix: "%", label: "Detection Accuracy" },
  { value: 2.3, suffix: "s", label: "Avg Response Time" },
  { value: 3800, suffix: "+", label: "Cases This Month" },
  { value: 99.7, suffix: "%", label: "Platform Uptime" },
];

export default function AnalyticsSection() {
  return (
    <ScrollScene id="analytics" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 2, 10], fov: 50 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <ChartScene pr={progressRef} />
          </Canvas>

          <div className="relative z-10 h-full flex flex-col justify-center items-end px-8 md:px-20 pointer-events-none">
            <div className="max-w-md space-y-5">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-teal-400 text-sm font-semibold uppercase tracking-widest"
              >
                Module 08 — Analytics
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
              >
                Intelligence That{" "}
                <span className="text-teal-400">Compounds</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed"
              >
                Live dashboards track resolution rates, hotspot velocity, and AI
                accuracy — letting command centers deploy officers with surgical
                precision.
              </motion.p>

              {/* Metric grid */}
              <div className="grid grid-cols-2 gap-3 pointer-events-auto">
                {METRICS.map((m, i) => (
                  <motion.div
                    key={m.label}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 * i }}
                    className="p-4 rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-xl"
                  >
                    <div className="text-2xl font-bold text-teal-400 tabular-nums">
                      <AnimatedCounter
                        target={m.value}
                        suffix={m.suffix}
                      />
                    </div>
                    <div className="text-slate-500 text-xs mt-1">{m.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

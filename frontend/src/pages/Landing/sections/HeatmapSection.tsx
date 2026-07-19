/**
 * HeatmapSection.tsx — Raksha Shield Showcase
 * 3D city-risk bar chart: BoxGeometry bars growing by scroll,
 * colored green → orange → red by danger level. Grid floor plane.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import ScrollScene from "../components/ScrollScene";
import GlowCard from "../components/GlowCard";

const CITIES = [
  { name: "Mumbai", risk: 0.92, color: "#EF4444" },
  { name: "Delhi", risk: 0.85, color: "#EF4444" },
  { name: "Hyderabad", risk: 0.71, color: "#f97316" },
  { name: "Bengaluru", risk: 0.65, color: "#f97316" },
  { name: "Kolkata", risk: 0.55, color: "#eab308" },
  { name: "Pune", risk: 0.48, color: "#eab308" },
  { name: "Chennai", risk: 0.38, color: "#22c55e" },
  { name: "Ahmedabad", risk: 0.28, color: "#22c55e" },
  { name: "Jaipur", risk: 0.20, color: "#10b981" },
];

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function HeatmapScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const barRefs = useRef<THREE.Mesh[]>([]);
  const groupRef = useRef<THREE.Group>(null);

  const BAR_MAX_H = 3.5;
  const SPACING = 1.4;
  const startX = -(CITIES.length / 2) * SPACING;

  const materials = useMemo(
    () => CITIES.map((c) => new THREE.MeshStandardMaterial({
      color: c.color, emissive: c.color, emissiveIntensity: 0.6,
    })),
    []
  );

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(time * 0.12) * 0.25;
    }

    barRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const targetH = CITIES[i].risk * BAR_MAX_H * t;
      mesh.scale.y += (targetH - mesh.scale.y) * 0.08;
      mesh.position.y = mesh.scale.y / 2 - 0.5;
      /* Pulse emissive */
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.4 + Math.sin(time * 1.5 + i * 0.6) * 0.25;
    });
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 8, 4]} intensity={3} color="#ffffff" />
      <pointLight position={[-6, 4, 2]} intensity={2} color="#EF4444" />
      <pointLight position={[6, 4, 2]} intensity={1.5} color="#10B981" />

      <group ref={groupRef}>
        {/* Grid floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
          <planeGeometry args={[18, 10, 18, 10]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive="#1e3a8a"
            emissiveIntensity={0.08}
            wireframe
            transparent
            opacity={0.6}
          />
        </mesh>

        {/* City bars */}
        {CITIES.map((city, i) => (
          <mesh
            key={city.name}
            ref={(el) => { if (el) barRefs.current[i] = el; }}
            material={materials[i]}
            position={[startX + i * SPACING, 0, 0]}
            scale={[0.7, 0.01, 0.7]}
          >
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        ))}

        {/* Base plate */}
        <mesh position={[0, -0.52, 0]}>
          <boxGeometry args={[CITIES.length * SPACING + 1, 0.04, 2]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.8} />
        </mesh>
      </group>
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
export default function HeatmapSection() {
  return (
    <ScrollScene id="heatmap" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 5, 10], fov: 52 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <HeatmapScene pr={progressRef} />
          </Canvas>

          <div className="relative z-10 h-full flex flex-col justify-center items-end px-8 md:px-20 pointer-events-none">
            <div className="max-w-md space-y-5">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-red-400 text-sm font-semibold uppercase tracking-widest"
              >
                Module 04 — Geo-Risk Heatmap
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
              >
                Know Your Risk,{" "}
                <span className="text-red-400">Protect Your City</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed"
              >
                City-level fraud risk scoring updated hourly. Officers see live
                hotspots, complaint density, and predicted escalation zones —
                all overlaid on the national grid.
              </motion.p>

              {/* City risk list */}
              <GlowCard glowColor="239,68,68" className="pointer-events-auto">
                <p className="text-slate-500 text-xs uppercase tracking-wider mb-3">
                  Live Risk Ranking
                </p>
                <div className="space-y-2">
                  {CITIES.slice(0, 5).map((c) => (
                    <div key={c.name} className="flex items-center gap-3">
                      <span className="text-slate-300 text-sm w-24">{c.name}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/5">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${c.risk * 100}%` }}
                          transition={{ duration: 1.2, delay: 0.1 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                      </div>
                      <span className="text-xs font-bold" style={{ color: c.color }}>
                        {Math.round(c.risk * 100)}
                      </span>
                    </div>
                  ))}
                </div>
              </GlowCard>
            </div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

/**
 * InvestigationSection.tsx — Raksha Shield Showcase
 * Neural-network 3D brain: pulsing nodes + animated connection lines.
 * Scroll reveals a glowing case report card sliding from depth.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import ScrollScene from "../components/ScrollScene";
import GlowCard from "../components/GlowCard";

/* ─── Node positions (brain-cluster layout) ──────────────────────────────── */
const NODE_POSITIONS: [number, number, number][] = [
  [0, 0, 0], [1.8, 0.8, 0.3], [-1.6, 1, 0.2], [0.5, -1.5, 0.5],
  [-1, -1.2, -0.3], [2.2, -0.5, -0.4], [-2.1, -0.3, 0.5], [0.8, 2, -0.5],
  [-0.6, 1.8, 0.8], [1.2, 0, -1.8], [-1.4, 0.2, -1.5], [0, -0.5, 2.2],
];

const EDGES = [
  [0,1],[0,2],[0,3],[0,4],[1,5],[1,7],[2,6],[2,8],[3,4],[3,11],
  [4,6],[5,9],[6,10],[7,8],[8,11],[9,10],[10,11],[1,2],[3,5],
];

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function BrainScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const nodeRefs = useRef<THREE.Mesh[]>([]);
  const pulseRef = useRef(0);

  const { lineGeo } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    EDGES.forEach(([a, b]) => {
      pts.push(new THREE.Vector3(...NODE_POSITIONS[a]));
      pts.push(new THREE.Vector3(...NODE_POSITIONS[b]));
    });
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    return { lineGeo: geo };
  }, []);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;
    pulseRef.current = time;

    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.1 + t * 0.5;
      groupRef.current.rotation.x = Math.sin(time * 0.08) * 0.15;
    }

    /* Animate node brightness */
    nodeRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const phase = (time * 1.5 + i * 0.55) % (Math.PI * 2);
      mat.emissiveIntensity = 0.4 + Math.abs(Math.sin(phase)) * 1.2;
      const scale = 0.9 + Math.sin(phase) * 0.12;
      mesh.scale.setScalar(scale);
    });
  });

  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 4, 4]} intensity={3} color="#818cf8" />
      <pointLight position={[4, -4, 2]} intensity={2} color="#3B82F6" />

      <group ref={groupRef}>
        {/* Connection lines */}
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color="#6366f1" transparent opacity={0.5} />
        </lineSegments>

        {/* Nodes */}
        {NODE_POSITIONS.map((pos, i) => (
          <mesh
            key={i}
            ref={(el) => { if (el) nodeRefs.current[i] = el; }}
            position={pos}
          >
            <sphereGeometry args={[i === 0 ? 0.28 : 0.18, 16, 16]} />
            <meshStandardMaterial
              color={i === 0 ? "#818cf8" : "#3B82F6"}
              emissive={i === 0 ? "#818cf8" : "#6366f1"}
              emissiveIntensity={0.8}
            />
          </mesh>
        ))}

        {/* Central glow sphere */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.55, 32, 32]} />
          <meshStandardMaterial
            color="#1e1b4b"
            emissive="#818cf8"
            emissiveIntensity={0.4}
            transparent
            opacity={0.5}
          />
        </mesh>
      </group>
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
export default function InvestigationSection() {
  return (
    <ScrollScene id="investigation" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 0, 7], fov: 55 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <BrainScene pr={progressRef} />
          </Canvas>

          {/* Right-side overlay */}
          <div className="relative z-10 h-full flex items-center justify-end px-8 md:px-20 pointer-events-none">
            <div className="max-w-md space-y-6">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-indigo-400 text-sm font-semibold uppercase tracking-widest"
              >
                Module 02 — AI Investigation
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
              >
                Gemini-Powered{" "}
                <span className="text-indigo-400">Case Analysis</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed"
              >
                Google Gemini reads all case data — victim statements, call
                logs, transaction trails — and generates a structured
                investigation report in seconds.
              </motion.p>

              {/* Sliding case card */}
              <motion.div
                initial={{ opacity: 0, z: -100, y: 30 }}
                whileInView={{ opacity: 1, z: 0, y: 0 }}
                transition={{ duration: 0.9, delay: 0.3 }}
                className="pointer-events-auto"
              >
                <GlowCard glowColor="129,140,248">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-indigo-400 font-bold text-xs uppercase tracking-wider">
                      Case Report · RS-2024-098234
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">
                      High Priority
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    {[
                      { k: "Fraud Type", v: "Vishing + UPI Redirect" },
                      { k: "Suspect Nodes", v: "7 linked accounts" },
                      { k: "Amount at Risk", v: "₹14,82,000" },
                      { k: "AI Confidence", v: "96.4%" },
                    ].map((row) => (
                      <div key={row.k} className="flex justify-between">
                        <span className="text-slate-500">{row.k}</span>
                        <span className="text-white font-medium">{row.v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-slate-400 text-xs leading-relaxed">
                      <span className="text-indigo-300">Gemini Summary:</span>{" "}
                      Coordinated vishing operation targeting retired government
                      employees. Recommend immediate account freeze.
                    </p>
                  </div>
                </GlowCard>
              </motion.div>
            </div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

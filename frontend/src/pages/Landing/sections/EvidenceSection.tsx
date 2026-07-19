/**
 * EvidenceSection.tsx — Raksha Shield Showcase
 * Stack of 3D document cards that fan out like a deck as scroll progresses.
 * Each card flips slightly to reveal a report preview.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import ScrollScene from "../components/ScrollScene";
import GlowCard from "../components/GlowCard";

/* ─── Card data ───────────────────────────────────────────────────────────── */
const CARDS = [
  { color: "#1e3a8a", emissive: "#3B82F6", label: "Case RS-2024-098234" },
  { color: "#1e1b4b", emissive: "#818cf8", label: "Case RS-2024-112901" },
  { color: "#14532d", emissive: "#22c55e", label: "Case RS-2024-077432" },
  { color: "#450a0a", emissive: "#EF4444", label: "Case RS-2024-134765" },
  { color: "#1c1917", emissive: "#f97316", label: "Case RS-2024-156088" },
];

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function EvidenceScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const cardRefs = useRef<THREE.Mesh[]>([]);
  const groupRef = useRef<THREE.Group>(null);

  const cardGeo = useMemo(() => new THREE.BoxGeometry(3.2, 2.2, 0.04), []);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(time * 0.15) * 0.2 + t * 0.3;
      groupRef.current.position.y = Math.sin(time * 0.25) * 0.1;
    }

    cardRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const offset = i - (CARDS.length - 1) / 2;

      /* Fan out on scroll */
      const fanAngle = t * offset * 0.38;
      const spreadX = t * offset * 1.8;
      const spreadZ = -Math.abs(offset) * t * 0.3;

      mesh.rotation.y = fanAngle;
      mesh.position.x = spreadX;
      mesh.position.z = spreadZ + i * 0.04; // slight z-stacking at rest
      mesh.position.y = Math.sin(time * 0.4 + i * 0.8) * 0.08;

      /* Emissive pulse */
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.3 + Math.sin(time * 0.8 + i * 0.6) * 0.15;
    });
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 4, 5]} intensity={3} color="#60a5fa" />
      <pointLight position={[-4, -2, 3]} intensity={2} color="#818cf8" />
      <pointLight position={[4, 2, -2]} intensity={1.5} color="#34d399" />

      <group ref={groupRef}>
        {CARDS.map((card, i) => (
          <mesh
            key={i}
            ref={(el) => { if (el) cardRefs.current[i] = el; }}
            geometry={cardGeo}
          >
            <meshStandardMaterial
              color={card.color}
              emissive={card.emissive}
              emissiveIntensity={0.35}
              roughness={0.4}
              metalness={0.3}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
const REPORT_FEATURES = [
  "Full case timeline with timestamps",
  "AI-generated suspect analysis",
  "Court-admissible evidence hash (SHA-256)",
  "Gemini investigation summary",
  "Officer digital signature + QR seal",
];

export default function EvidenceSection() {
  return (
    <ScrollScene id="evidence" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 0, 7], fov: 50 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <EvidenceScene pr={progressRef} />
          </Canvas>

          <div className="relative z-10 h-full flex items-center px-8 md:px-20 pointer-events-none">
            <div className="max-w-md space-y-5">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-amber-400 text-sm font-semibold uppercase tracking-widest"
              >
                Module 07 — Evidence Reports
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
              >
                Court-Ready{" "}
                <span className="text-amber-400">AI Reports</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed"
              >
                One click generates a tamper-proof PDF with full case
                documentation, Gemini analysis, blockchain hash, and officer
                digital signature — ready for court submission.
              </motion.p>

              <GlowCard glowColor="251,191,36" className="pointer-events-auto">
                <p className="text-amber-400 font-semibold text-sm mb-3">
                  Report Contents
                </p>
                <ul className="space-y-2">
                  {REPORT_FEATURES.map((f, i) => (
                    <motion.li
                      key={f}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * i }}
                      className="flex items-center gap-2 text-sm text-slate-400"
                    >
                      <span className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-[10px] flex-shrink-0">
                        ✓
                      </span>
                      {f}
                    </motion.li>
                  ))}
                </ul>
              </GlowCard>
            </div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

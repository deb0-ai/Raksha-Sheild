/**
 * CounterfeitSection.tsx — Raksha Shield Showcase
 * 3D currency note (PlaneGeometry) rotating gently.
 * A red laser scan line sweeps across controlled by scroll.
 * Wireframe overlay animates on detected sections.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import ScrollScene from "../components/ScrollScene";
import GlowCard from "../components/GlowCard";

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function CounterfeitScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const noteRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.LineSegments>(null);
  const laserRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  const { noteGeo, noteEdges, laserGeo } = useMemo(() => {
    const nGeo = new THREE.PlaneGeometry(5, 2.8, 12, 8);
    const eGeo = new THREE.EdgesGeometry(nGeo);
    const lGeo = new THREE.PlaneGeometry(5.2, 0.06, 1, 1);
    return { noteGeo: nGeo, noteEdges: eGeo, laserGeo: lGeo };
  }, []);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    if (noteRef.current) {
      noteRef.current.rotation.y = Math.sin(time * 0.3) * 0.25;
      noteRef.current.rotation.x = Math.sin(time * 0.2) * 0.08;
    }

    /* Laser sweeps from bottom to top via scroll */
    if (laserRef.current) {
      const sweepY = -1.4 + t * 2.8; // -1.4 → 1.4
      laserRef.current.position.y = sweepY;
      laserRef.current.position.z = 0.06;
      const mat = laserRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.2 + Math.sin(time * 10) * 0.3;
    }

    if (wireRef.current) {
      (wireRef.current.material as THREE.LineBasicMaterial).opacity = 0.2 + t * 0.7;
    }

    /* Glow halo under laser */
    if (glowRef.current) {
      glowRef.current.position.y = laserRef.current?.position.y ?? 0;
      glowRef.current.position.z = 0.04;
      (glowRef.current.material as THREE.MeshStandardMaterial).opacity =
        0.15 + Math.sin(time * 10) * 0.05;
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 4, 4]} intensity={3} color="#22d3ee" />
      <pointLight position={[0, 0, 3]} intensity={2} color="#34d399" />
      <pointLight position={[3, -2, 2]} intensity={1.5} color="#EF4444" />

      {/* Currency note body */}
      <mesh ref={noteRef} geometry={noteGeo}>
        <meshStandardMaterial
          color="#14532d"
          emissive="#052e16"
          emissiveIntensity={0.3}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {/* Wireframe overlay */}
      <lineSegments ref={wireRef} geometry={noteEdges}>
        <lineBasicMaterial color="#22d3ee" transparent opacity={0.3} />
      </lineSegments>

      {/* Laser scan line */}
      <mesh ref={laserRef} geometry={laserGeo}>
        <meshStandardMaterial
          color="#EF4444"
          emissive="#EF4444"
          emissiveIntensity={1.5}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Laser glow halo */}
      <mesh ref={glowRef}>
        <planeGeometry args={[5.5, 0.35]} />
        <meshStandardMaterial
          color="#EF4444"
          emissive="#EF4444"
          emissiveIntensity={1}
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* Corner security marks */}
      {[[-2.3, 1.2], [2.3, 1.2], [-2.3, -1.2], [2.3, -1.2]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.08]}>
          <boxGeometry args={[0.12, 0.12, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
const SCAN_RESULTS = [
  { label: "Security Thread", status: "✓ Verified", ok: true },
  { label: "Hologram Strip", status: "✓ Authentic", ok: true },
  { label: "Microprint Pattern", status: "⚠ Anomaly", ok: false },
  { label: "UV Ink Response", status: "✓ Genuine", ok: true },
];

export default function CounterfeitSection() {
  return (
    <ScrollScene id="counterfeit" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 0, 7], fov: 48 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <CounterfeitScene pr={progressRef} />
          </Canvas>

          <div className="relative z-10 h-full flex items-center justify-end px-8 md:px-20 pointer-events-none">
            <div className="max-w-md space-y-5">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-cyan-400 text-sm font-semibold uppercase tracking-widest"
              >
                Module 05 — Counterfeit Scanner
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
              >
                See Through{" "}
                <span className="text-cyan-400">the Fake</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed"
              >
                Upload a photo of any currency note. Our CV model checks 14
                security features — UV ink, holograms, microprinting, thread —
                in under 2 seconds.
              </motion.p>

              <GlowCard glowColor="34,211,238" className="pointer-events-auto">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-cyan-400 font-semibold text-sm">
                    Scan Results — ₹500 Note
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold">
                    SUSPICIOUS
                  </span>
                </div>
                <div className="space-y-2">
                  {SCAN_RESULTS.map((r) => (
                    <div key={r.label} className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">{r.label}</span>
                      <span className={r.ok ? "text-emerald-400" : "text-red-400 font-semibold"}>
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-500">
                  Confidence: <span className="text-white font-bold">91.3%</span> — Recommend physical verification
                </div>
              </GlowCard>
            </div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

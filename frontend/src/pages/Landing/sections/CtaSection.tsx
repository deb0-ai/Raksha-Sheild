/**
 * CtaSection.tsx — Raksha Shield Showcase
 * Command-center finale: central IcosahedronGeometry shield + 8 orbiting objects.
 * Strong full-bleed CTA with magnetic button.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ScrollScene from "../components/ScrollScene";

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
const ORBITERS = [
  { r: 3.5, speed: 0.4, offset: 0, color: "#3B82F6", size: 0.2, yOsc: 0.4 },
  { r: 4.2, speed: 0.25, offset: 1.2, color: "#EF4444", size: 0.15, yOsc: -0.3 },
  { r: 3.0, speed: 0.6, offset: 2.1, color: "#10B981", size: 0.18, yOsc: 0.6 },
  { r: 4.8, speed: 0.18, offset: 3.4, color: "#F59E0B", size: 0.12, yOsc: -0.5 },
  { r: 2.8, speed: 0.75, offset: 0.8, color: "#818cf8", size: 0.14, yOsc: 0.2 },
  { r: 5.0, speed: 0.15, offset: 1.7, color: "#06B6D4", size: 0.16, yOsc: -0.4 },
  { r: 3.8, speed: 0.45, offset: 4.2, color: "#ec4899", size: 0.13, yOsc: 0.35 },
  { r: 4.5, speed: 0.3, offset: 2.8, color: "#f97316", size: 0.17, yOsc: -0.25 },
];

function CtaScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const shieldRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.LineSegments>(null);
  const orbiterRefs = useRef<THREE.Mesh[]>([]);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const { edgesGeo } = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(1.8, 2);
    const eGeo = new THREE.EdgesGeometry(ico);
    ico.dispose();
    return { edgesGeo: eGeo };
  }, []);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.08;
    }

    if (shieldRef.current) {
      shieldRef.current.rotation.y = time * 0.2;
      shieldRef.current.rotation.x = Math.sin(time * 0.12) * 0.1;
      shieldRef.current.scale.setScalar(1 + Math.sin(time * 0.7) * 0.04);
      const mat = shieldRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.7 + Math.sin(time * 1.5) * 0.25;
    }

    if (wireRef.current) {
      wireRef.current.rotation.y = -time * 0.15;
      wireRef.current.rotation.z = time * 0.08;
    }

    /* Rings */
    if (ring1Ref.current) ring1Ref.current.rotation.z = time * 0.3;
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = time * 0.2;
      ring2Ref.current.rotation.z = -time * 0.15;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y = time * 0.25;
      ring3Ref.current.rotation.x = Math.sin(time * 0.1) * 0.3;
    }

    /* Orbiters */
    orbiterRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const orb = ORBITERS[i];
      const angle = time * orb.speed + orb.offset;
      mesh.position.set(
        Math.cos(angle) * orb.r,
        Math.sin(time * 0.4 + i) * orb.yOsc,
        Math.sin(angle) * orb.r
      );
      mesh.scale.setScalar(1 + Math.sin(time * 1.2 + i) * 0.1);
    });
  });

  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 5]} intensity={5} color="#3B82F6" />
      <pointLight position={[5, 5, 0]} intensity={2} color="#818cf8" />
      <pointLight position={[-5, -5, 0]} intensity={2} color="#06B6D4" />
      <pointLight position={[0, -5, 5]} intensity={1.5} color="#EF4444" />

      <group ref={groupRef}>
        {/* Central shield */}
        <mesh ref={shieldRef}>
          <icosahedronGeometry args={[1.8, 1]} />
          <meshStandardMaterial
            color="#1e3a8a"
            emissive="#3B82F6"
            emissiveIntensity={0.7}
            transparent
            opacity={0.5}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        <lineSegments ref={wireRef} geometry={edgesGeo}>
          <lineBasicMaterial color="#93c5fd" transparent opacity={0.7} />
        </lineSegments>

        {/* Orbit rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[4, 0.015, 8, 100]} />
          <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={1.2} />
        </mesh>
        <mesh ref={ring2Ref}>
          <torusGeometry args={[4.5, 0.012, 8, 100]} />
          <meshStandardMaterial color="#818cf8" emissive="#818cf8" emissiveIntensity={1} transparent opacity={0.7} />
        </mesh>
        <mesh ref={ring3Ref}>
          <torusGeometry args={[5.2, 0.01, 8, 100]} />
          <meshStandardMaterial color="#06B6D4" emissive="#06B6D4" emissiveIntensity={0.9} transparent opacity={0.5} />
        </mesh>

        {/* Orbiting spheres */}
        {ORBITERS.map((orb, i) => (
          <mesh key={i} ref={(el) => { if (el) orbiterRefs.current[i] = el; }}>
            <sphereGeometry args={[orb.size, 12, 12]} />
            <meshStandardMaterial
              color={orb.color}
              emissive={orb.color}
              emissiveIntensity={0.9}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
export default function CtaSection() {
  const navigate = useNavigate();

  return (
    <ScrollScene id="cta" height="200vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 0, 10], fov: 55 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <CtaScene pr={progressRef} />
          </Canvas>

          {/* Center CTA */}
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl space-y-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                Join 127 cities already protected
              </div>

              <h2 className="text-5xl md:text-7xl font-extrabold text-white leading-tight">
                Protect Your City.{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg,#60a5fa,#818cf8,#06B6D4)",
                  }}
                >
                  Start Today.
                </span>
              </h2>

              <p className="text-xl text-slate-400 max-w-xl mx-auto">
                Every second, a new scam call rings in India.
                Raksha Shield makes sure it never reaches your citizens undetected.
              </p>

              <div className="flex gap-4 justify-center pointer-events-auto">
                <motion.button
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/register")}
                  className="px-10 py-4 font-bold text-white rounded-xl text-base transition-all"
                  style={{
                    background: "linear-gradient(135deg, #3B82F6, #6366f1)",
                    boxShadow: "0 0 40px rgba(59,130,246,0.6), 0 0 80px rgba(99,102,241,0.3)",
                  }}
                >
                  Get Started Free →
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate("/login")}
                  className="px-8 py-4 border border-white/15 text-white/80 rounded-xl text-base hover:bg-white/5 transition-all backdrop-blur-xl"
                >
                  Sign In to Dashboard
                </motion.button>
              </div>

              {/* Trust badges */}
              <div className="flex items-center justify-center gap-6 pt-4">
                {["MHA Certified", "CERT-In Compliant", "ISO 27001"].map((b) => (
                  <div key={b} className="flex items-center gap-1.5 text-slate-500 text-xs">
                    <span className="text-emerald-500">✓</span>
                    {b}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

/**
 * HeroSection.tsx — Raksha Shield Showcase
 * Fibonacci-sphere particle cloud + glowing IcosahedronGeometry wireframe.
 * Stat counters animate in on load. CTA buttons route to /register and /login.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ScrollScene from "../components/ScrollScene";
import AnimatedCounter from "../components/AnimatedCounter";

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function ShieldScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.LineSegments>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const { particleGeo, edgesGeo } = useMemo(() => {
    /* Fibonacci sphere – uniform particle distribution */
    const count = 2800;
    const pos = new Float32Array(count * 3);
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      pos[i * 3] = Math.cos(theta) * r * 3.2;
      pos[i * 3 + 1] = y * 3.2;
      pos[i * 3 + 2] = Math.sin(theta) * r * 3.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

    const ico = new THREE.IcosahedronGeometry(2.1, 2);
    const eGeo = new THREE.EdgesGeometry(ico);
    ico.dispose();
    return { particleGeo: pGeo, edgesGeo: eGeo };
  }, []);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.13;
      groupRef.current.rotation.x = Math.sin(time * 0.07) * 0.12;
    }
    if (innerRef.current) {
      innerRef.current.scale.setScalar(0.85 + Math.sin(time * 0.6) * 0.06 + t * 0.25);
      (innerRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        0.6 + Math.sin(time * 1.2) * 0.25;
    }
    if (wireRef.current) {
      (wireRef.current.material as THREE.LineBasicMaterial).opacity = 0.35 + t * 0.5;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = time * 0.2;
      ringRef.current.rotation.x = time * 0.07;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -time * 0.18;
      ring2Ref.current.rotation.z = time * 0.05;
    }
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[6, 6, 8]} intensity={4} color="#3B82F6" />
      <pointLight position={[-6, -4, -6]} intensity={2} color="#EF4444" />
      <pointLight position={[0, 0, 6]} intensity={1.5} color="#06B6D4" />

      <group ref={groupRef}>
        {/* Particle sphere */}
        <points geometry={particleGeo}>
          <pointsMaterial
            color="#60a5fa"
            size={0.028}
            sizeAttenuation
            transparent
            opacity={0.7}
          />
        </points>

        {/* Core glowing icosahedron */}
        <mesh ref={innerRef}>
          <icosahedronGeometry args={[1.6, 1]} />
          <meshStandardMaterial
            color="#1e3a8a"
            emissive="#3B82F6"
            emissiveIntensity={0.6}
            transparent
            opacity={0.45}
          />
        </mesh>

        {/* Wireframe overlay */}
        <lineSegments ref={wireRef} geometry={edgesGeo}>
          <lineBasicMaterial color="#93c5fd" transparent opacity={0.4} />
        </lineSegments>

        {/* Orbital ring 1 */}
        <mesh ref={ringRef}>
          <torusGeometry args={[3.6, 0.018, 8, 100]} />
          <meshStandardMaterial
            color="#3B82F6"
            emissive="#3B82F6"
            emissiveIntensity={1.5}
          />
        </mesh>

        {/* Orbital ring 2 */}
        <mesh ref={ring2Ref}>
          <torusGeometry args={[3.8, 0.012, 8, 100]} />
          <meshStandardMaterial
            color="#06B6D4"
            emissive="#06B6D4"
            emissiveIntensity={1.2}
            transparent
            opacity={0.6}
          />
        </mesh>
      </group>
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
export default function HeroSection() {
  const navigate = useNavigate();

  const stats = [
    { value: 94720, suffix: "+", label: "Cases Resolved" },
    { value: 2400000, suffix: "+", label: "Scam Calls Detected" },
    { value: 127, label: "Cities Covered" },
  ];

  return (
    <ScrollScene id="hero" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          {/* 3D Canvas – transparent so page bg shows */}
          <Canvas
            camera={{ position: [0, 0, 9], fov: 48 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <ShieldScene pr={progressRef} />
          </Canvas>

          {/* HTML Overlay */}
          <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-5xl space-y-6"
            >
              {/* Eyebrow badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm font-medium pointer-events-auto"
              >
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                India's #1 AI Cyber-Fraud Intelligence Platform
              </motion.div>

              {/* Headline */}
              <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.05] tracking-tight">
                <span className="text-white">Raksha Shield —</span>
                <br />
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg,#60a5fa 0%,#06B6D4 50%,#818cf8 100%)",
                  }}
                >
                  AI That Sees the Scam
                </span>
                <br />
                <span className="text-white">Before You Do.</span>
              </h1>

              <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
                Real-time detection, AI-powered investigation, and citizen
                protection — all in one unified command center.
              </p>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-4 mt-10 pointer-events-auto max-w-3xl mx-auto">
                {stats.map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.12 }}
                    className="p-5 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl"
                    style={{
                      boxShadow: "0 0 28px rgba(59,130,246,0.12)",
                    }}
                  >
                    <div className="text-3xl font-bold text-blue-400">
                      <AnimatedCounter target={s.value} suffix={s.suffix ?? ""} />
                    </div>
                    <div className="text-xs text-slate-500 mt-1.5 uppercase tracking-widest">
                      {s.label}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* CTA */}
              <div className="flex gap-4 justify-center pt-4 pointer-events-auto">
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate("/register")}
                  className="px-8 py-3.5 bg-blue-500 text-white font-semibold rounded-xl text-sm transition-all"
                  style={{ boxShadow: "0 0 36px rgba(59,130,246,0.55)" }}
                >
                  Get Started Free →
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate("/login")}
                  className="px-8 py-3.5 border border-white/15 text-white/80 rounded-xl text-sm hover:bg-white/5 transition-all backdrop-blur-xl"
                >
                  Sign In
                </motion.button>
              </div>
            </motion.div>

            {/* Scroll hint */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="absolute bottom-8 flex flex-col items-center gap-2 text-slate-600 text-xs"
            >
              <span className="uppercase tracking-widest text-[10px]">
                Scroll to explore
              </span>
              <div className="w-px h-8 bg-gradient-to-b from-slate-600 to-transparent" />
            </motion.div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

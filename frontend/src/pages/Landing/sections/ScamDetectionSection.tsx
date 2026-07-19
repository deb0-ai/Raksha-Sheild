/**
 * ScamDetectionSection.tsx — Raksha Shield Showcase
 * 3D animated waveform (audio/text scam signal) + pulsing warning sphere.
 * HTML overlay: live risk dial driven by scroll, floating keyword chips.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion, useMotionValue, useTransform } from "framer-motion";
import ScrollScene from "../components/ScrollScene";
import GlowCard from "../components/GlowCard";

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function ScamScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const waveRef = useRef<THREE.Line | null>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const chip1Ref = useRef<THREE.Mesh>(null);
  const chip2Ref = useRef<THREE.Mesh>(null);
  const chip3Ref = useRef<THREE.Mesh>(null);
  const chip4Ref = useRef<THREE.Mesh>(null);

  /* Waveform line geometry – recomputed every frame for animation */
  const waveGeo = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const segments = 120;
    for (let i = 0; i <= segments; i++) {
      const x = (i / segments) * 8 - 4;
      points.push(new THREE.Vector3(x, 0, 0));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    /* Animate waveform sinusoid */
    const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    for (let i = 0; i <= count - 1; i++) {
      const x = posAttr.getX(i);
      const amp = 0.5 + t * 0.8;
      const freq = 2.5 + t * 2;
      const y = Math.sin(x * freq + time * 3) * amp * Math.exp(-Math.abs(x) * 0.2);
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
    if (waveRef.current) waveRef.current.geometry.computeBoundingSphere();

    /* Core sphere pulses red with risk */
    if (sphereRef.current) {
      const mat = sphereRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.3 + t * 0.9 + Math.sin(time * 2) * 0.15;
      mat.color.setHSL(0.62 - t * 0.62, 1, 0.35); // blue → red
      mat.emissive.setHSL(0.62 - t * 0.62, 1, 0.5);
      sphereRef.current.scale.setScalar(1 + Math.sin(time * 1.5) * 0.06);
    }

    /* Orbit keyword chips */
    const chips = [chip1Ref, chip2Ref, chip3Ref, chip4Ref];
    chips.forEach((ref, i) => {
      if (!ref.current) return;
      const angle = time * 0.6 + (i * Math.PI) / 2;
      const r = 2.4;
      ref.current.position.set(Math.cos(angle) * r, Math.sin(angle * 0.7) * 0.6, Math.sin(angle) * r);
      ref.current.lookAt(0, 0, 0);
      ref.current.visible = t > i * 0.18;
    });
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 4]} intensity={3} color="#3B82F6" />
      <pointLight position={[0, 0, 3]} intensity={2} color="#EF4444" />

      {/* Waveform line */}
      <primitive
        ref={waveRef}
        object={
          new THREE.Line(
            waveGeo,
            new THREE.LineBasicMaterial({ color: "#3B82F6", linewidth: 1 })
          )
        }
        position={[0, 0, 0]}
      />

      {/* Central danger sphere */}
      <mesh ref={sphereRef} position={[0, 0, 0]}>
        <sphereGeometry args={[0.9, 32, 32]} />
        <meshStandardMaterial
          color="#1e3a8a"
          emissive="#3B82F6"
          emissiveIntensity={0.5}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Keyword chip boxes */}
      {[chip1Ref, chip2Ref, chip3Ref, chip4Ref].map((ref, i) => (
        <mesh key={i} ref={ref}>
          <boxGeometry args={[0.8, 0.25, 0.08]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#EF4444" : "#f97316"}
            emissive={i % 2 === 0 ? "#EF4444" : "#f97316"}
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}

      {/* Concentric pulse rings */}
      {[2, 2.8, 3.6].map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.015, 6, 80]} />
          <meshStandardMaterial
            color="#EF4444"
            emissive="#EF4444"
            emissiveIntensity={0.5 - i * 0.12}
            transparent
            opacity={0.5 - i * 0.12}
          />
        </mesh>
      ))}
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
const KEYWORDS = ["OTP Fraud", "Digital Arrest", "Urgent Action", "KYC Update"];

export default function ScamDetectionSection() {
  return (
    <ScrollScene id="scam-detection" height="300vh">
      {(progressRef) => {
        /* Risk score derived from scroll – can't use hooks here, use direct read in JSX */
        return (
          <div className="relative w-full h-full">
            <Canvas
              camera={{ position: [0, 1, 7], fov: 52 }}
              dpr={[1, 1.5]}
              gl={{ antialias: true, alpha: true }}
              style={{ position: "absolute", inset: 0, background: "transparent" }}
            >
              <ScamScene pr={progressRef} />
            </Canvas>

            {/* Content */}
            <div className="relative z-10 h-full flex items-center px-8 md:px-20 pointer-events-none">
              <div className="max-w-xl space-y-6">
                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  className="text-blue-400 text-sm font-semibold uppercase tracking-widest"
                >
                  Module 01 — Scam Detection
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
                >
                  Real-Time{" "}
                  <span className="text-red-400">Scam Intelligence</span>
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-slate-400 text-lg leading-relaxed"
                >
                  Analyzes audio calls and chat messages in milliseconds. NLP
                  models detect fraud patterns — OTP requests, fake digital
                  arrests, phishing links — before victims can respond.
                </motion.p>

                {/* Keyword chips */}
                <div className="flex flex-wrap gap-2 pointer-events-auto">
                  {KEYWORDS.map((kw, i) => (
                    <motion.span
                      key={kw}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 * i }}
                      className="px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 text-sm font-medium"
                    >
                      ⚠ {kw}
                    </motion.span>
                  ))}
                </div>

                {/* Risk bar */}
                <GlowCard className="pointer-events-auto" glowColor="239,68,68">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-slate-400 text-sm">Fraud Risk Score</span>
                    <span className="text-red-400 font-bold text-lg">87 / 100</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "87%" }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{
                        background:
                          "linear-gradient(90deg,#f97316,#ef4444,#dc2626)",
                        boxShadow: "0 0 12px rgba(239,68,68,0.7)",
                      }}
                    />
                  </div>
                  <p className="text-red-400/70 text-xs mt-2">
                    🔴 HIGH RISK — Suspected vishing attack pattern detected
                  </p>
                </GlowCard>
              </div>
            </div>
          </div>
        );
      }}
    </ScrollScene>
  );
}

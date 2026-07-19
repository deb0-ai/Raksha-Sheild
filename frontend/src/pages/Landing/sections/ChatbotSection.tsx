/**
 * ChatbotSection.tsx — Raksha Shield Showcase
 * Floating AI assistant orb (distorted sphere + glow) with chat bubbles
 * materializing in 3D space as section scrolls into view.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import ScrollScene from "../components/ScrollScene";

/* ─── 3D Orb ──────────────────────────────────────────────────────────────── */
function OrbScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const orbRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const particleRef = useRef<THREE.Points>(null);

  /* Orbiting chat bubble planes */
  const bubble1Ref = useRef<THREE.Mesh>(null);
  const bubble2Ref = useRef<THREE.Mesh>(null);
  const bubble3Ref = useRef<THREE.Mesh>(null);

  const particleGeo = useMemo(() => {
    const count = 600;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - 2 * (i / count));
      const theta = Math.PI * 2 * i * 1.618;
      const r = 2.5 + Math.random() * 1.2;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    /* Orb idle animation */
    if (orbRef.current) {
      orbRef.current.position.y = Math.sin(time * 0.7) * 0.25;
      orbRef.current.rotation.y = time * 0.2;
      const mat = orbRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.6 + Math.sin(time * 1.2) * 0.25;
    }
    if (haloRef.current) {
      haloRef.current.position.y = Math.sin(time * 0.7) * 0.25;
      haloRef.current.rotation.y = -time * 0.15;
      (haloRef.current.material as THREE.MeshStandardMaterial).opacity =
        0.08 + Math.sin(time * 0.8) * 0.04;
    }
    if (particleRef.current) {
      particleRef.current.rotation.y = time * 0.04;
      particleRef.current.rotation.x = time * 0.02;
    }

    /* Bubble orbiting */
    const bubbles = [bubble1Ref, bubble2Ref, bubble3Ref];
    bubbles.forEach((ref, i) => {
      if (!ref.current) return;
      const visible = t > i * 0.25;
      ref.current.visible = visible;
      if (!visible) return;
      const angle = time * 0.5 + (i * Math.PI * 2) / 3;
      const r = 2.2;
      ref.current.position.set(
        Math.cos(angle) * r,
        Math.sin(time * 0.7) * 0.25 + i * 0.5 - 0.5,
        Math.sin(angle) * r
      );
      ref.current.lookAt(0, ref.current.position.y, 0);
    });
  });

  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 3, 3]} intensity={4} color="#818cf8" />
      <pointLight position={[-4, -4, 4]} intensity={2} color="#3B82F6" />
      <pointLight position={[4, 4, -2]} intensity={1.5} color="#06B6D4" />

      {/* Particle aura */}
      <points ref={particleRef} geometry={particleGeo}>
        <pointsMaterial color="#818cf8" size={0.025} sizeAttenuation transparent opacity={0.5} />
      </points>

      {/* Halo sphere */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshStandardMaterial
          color="#818cf8"
          emissive="#818cf8"
          emissiveIntensity={0.2}
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Core orb */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[1.1, 48, 48]} />
        <meshStandardMaterial
          color="#1e1b4b"
          emissive="#818cf8"
          emissiveIntensity={0.7}
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>

      {/* Chat bubble planes */}
      {[bubble1Ref, bubble2Ref, bubble3Ref].map((ref, i) => (
        <mesh key={i} ref={ref}>
          <planeGeometry args={[1.2, 0.4]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#1e3a8a" : "#1e1b4b"}
            emissive={i % 2 === 0 ? "#3B82F6" : "#818cf8"}
            emissiveIntensity={0.6}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
const CHAT = [
  { role: "user", text: "I got a call saying my Aadhar is suspended…" },
  { role: "ai", text: "⚠️ This is a known vishing scam. Do NOT share OTP. Hang up immediately." },
  { role: "user", text: "They asked me to install an app…" },
  { role: "ai", text: "🛡 Case filed: RS-2024-119283. Officer has been alerted. You're safe." },
];

export default function ChatbotSection() {
  return (
    <ScrollScene id="chatbot" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 0, 7], fov: 55 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <OrbScene pr={progressRef} />
          </Canvas>

          <div className="relative z-10 h-full flex items-center px-8 md:px-20 pointer-events-none">
            <div className="max-w-md space-y-5">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-violet-400 text-sm font-semibold uppercase tracking-widest"
              >
                Module 06 — AI Citizen Chatbot
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
              >
                Your Safety{" "}
                <span className="text-violet-400">Companion, 24/7</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed"
              >
                Gemini-powered assistant guides citizens through scam scenarios,
                helps file complaints instantly, and alerts the nearest
                cybercrime cell — in Hindi, English, or regional languages.
              </motion.p>

              {/* Chat preview */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-4 space-y-3 pointer-events-auto">
                {CHAT.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className={`flex ${msg.role === "ai" ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${
                        msg.role === "ai"
                          ? "bg-violet-500/15 border border-violet-500/25 text-slate-300"
                          : "bg-blue-500/15 border border-blue-500/25 text-slate-300"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.8,
                          delay: i * 0.15,
                        }}
                        className="w-1.5 h-1.5 rounded-full bg-violet-400"
                      />
                    ))}
                  </div>
                  <span className="text-slate-600 text-xs">Raksha AI is typing…</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

/**
 * FraudGraphSection.tsx — Raksha Shield Showcase
 * True 3D force-graph: instanced sphere nodes + LineSegments edges.
 * Camera flies through the graph as scroll progresses.
 */
import React, { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import ScrollScene from "../components/ScrollScene";

/* ─── Graph generation ────────────────────────────────────────────────────── */
const NODE_COUNT = 48;
const EDGE_COUNT = 60;

function genGraph() {
  const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
    x: (Math.random() - 0.5) * 12,
    y: (Math.random() - 0.5) * 8,
    z: (Math.random() - 0.5) * 10,
    type: i % 4, // 0=phone,1=bank,2=UPI,3=officer
  }));
  const edges: [number, number][] = [];
  for (let i = 0; i < EDGE_COUNT; i++) {
    const a = Math.floor(Math.random() * NODE_COUNT);
    const b = Math.floor(Math.random() * NODE_COUNT);
    if (a !== b) edges.push([a, b]);
  }
  return { nodes, edges };
}

const NODE_COLORS = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B"];

/* ─── 3D Scene ────────────────────────────────────────────────────────────── */
function GraphScene({ pr }: { pr: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  const { nodes, edges } = useMemo(() => genGraph(), []);

  /* Per-type instanced meshes */
  const instancedRefs = useRef<(THREE.InstancedMesh | null)[]>([null, null, null, null]);

  const { lineGeo, colorArrays } = useMemo(() => {
    /* Edge lines */
    const pts: THREE.Vector3[] = [];
    edges.forEach(([a, b]) => {
      pts.push(new THREE.Vector3(nodes[a].x, nodes[a].y, nodes[a].z));
      pts.push(new THREE.Vector3(nodes[b].x, nodes[b].y, nodes[b].z));
    });
    const lGeo = new THREE.BufferGeometry().setFromPoints(pts);

    /* Count per type */
    const counts = [0, 0, 0, 0];
    nodes.forEach((n) => counts[n.type]++);

    /* Build color arrays per type */
    const colorArrays = NODE_COLORS.map((c) => new THREE.Color(c));

    return { lineGeo: lGeo, colorArrays };
  }, [nodes, edges]);

  /* Set instanced mesh transforms once */
  useMemo(() => {
    const dummy = new THREE.Object3D();
    const perType: [number, number, number][][] = [[], [], [], []];
    nodes.forEach((n) => perType[n.type].push([n.x, n.y, n.z]));

    /* Slight delay to let refs exist */
    setTimeout(() => {
      perType.forEach((positions, typeIdx) => {
        const im = instancedRefs.current[typeIdx];
        if (!im) return;
        positions.forEach(([x, y, z], i) => {
          dummy.position.set(x, y, z);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        });
        im.instanceMatrix.needsUpdate = true;
      });
    }, 100);
  }, [nodes]);

  /* Node counts per type */
  const typeCounts = useMemo(() => {
    const c = [0, 0, 0, 0];
    nodes.forEach((n) => c[n.type]++);
    return c;
  }, [nodes]);

  useFrame(({ clock }) => {
    const t = pr.current;
    const time = clock.elapsedTime;

    /* Slowly rotate the whole graph */
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.06 + t * 0.8;
      groupRef.current.rotation.x = Math.sin(time * 0.04) * 0.1;
    }

    /* Fly camera through the graph based on scroll */
    camera.position.lerp(
      new THREE.Vector3(
        Math.sin(t * Math.PI) * 5,
        Math.cos(t * Math.PI * 0.5) * 3,
        10 - t * 14
      ),
      0.04
    );
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 5]} intensity={4} color="#3B82F6" />
      <pointLight position={[-5, 5, -5]} intensity={2} color="#10B981" />
      <pointLight position={[5, -5, 5]} intensity={2} color="#EF4444" />

      <group ref={groupRef}>
        {/* Edge lines */}
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color="#334155" transparent opacity={0.4} />
        </lineSegments>

        {/* Instanced nodes per type */}
        {[0, 1, 2, 3].map((typeIdx) => (
          <instancedMesh
            key={typeIdx}
            ref={(el) => { instancedRefs.current[typeIdx] = el; }}
            args={[undefined, undefined, typeCounts[typeIdx]]}
          >
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial
              color={NODE_COLORS[typeIdx]}
              emissive={NODE_COLORS[typeIdx]}
              emissiveIntensity={0.8}
            />
          </instancedMesh>
        ))}
      </group>
    </>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────────── */
const LEGEND = [
  { color: "#3B82F6", label: "Phone Numbers" },
  { color: "#EF4444", label: "Bank Accounts" },
  { color: "#10B981", label: "UPI IDs" },
  { color: "#F59E0B", label: "Field Officers" },
];

export default function FraudGraphSection() {
  return (
    <ScrollScene id="fraud-graph" height="300vh">
      {(progressRef) => (
        <div className="relative w-full h-full">
          <Canvas
            camera={{ position: [0, 0, 10], fov: 60 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
          >
            <GraphScene pr={progressRef} />
          </Canvas>

          {/* Overlay */}
          <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-20 pointer-events-none">
            <div className="max-w-lg space-y-5">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="text-emerald-400 text-sm font-semibold uppercase tracking-widest"
              >
                Module 03 — Fraud Graph
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl md:text-5xl font-extrabold text-white leading-tight"
              >
                Map the Network,{" "}
                <span className="text-emerald-400">Break the Chain</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg leading-relaxed"
              >
                Neo4j-powered graph engine maps every phone number, UPI ID,
                bank account, and SIM to its connected fraud network. One tap
                reveals the full syndicate.
              </motion.p>

              {/* Legend */}
              <div className="flex flex-wrap gap-3 pt-2 pointer-events-auto">
                {LEGEND.map((l) => (
                  <div
                    key={l.label}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: l.color, boxShadow: `0 0 8px ${l.color}` }}
                    />
                    <span className="text-slate-400">{l.label}</span>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 pointer-events-auto">
                {[
                  { v: "48", l: "Suspects Mapped" },
                  { v: "60", l: "Edges / Connections" },
                  { v: "₹2.4Cr", l: "Fraud Network Value" },
                  { v: "3", l: "Syndicates Identified" },
                ].map((s) => (
                  <div
                    key={s.l}
                    className="p-3 rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-xl"
                  >
                    <div className="text-emerald-400 font-bold text-xl">{s.v}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </ScrollScene>
  );
}

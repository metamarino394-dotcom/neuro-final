import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Brain, Cpu, Network, Zap } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const MODELS = [
  'NEURO-V7', 'ALPHA-LSTM', 'GAMMA-XGB', 'DELTA-CNN', 'EPSILON-RL',
  'ZETA-GAN', 'OMEGA-BERT', 'SIGMA-RF', 'THETA-LGBM', 'KAPPA-RNN',
  'LAMBDA-MLP', 'PI-TRF', 'PHI-VAE', 'PSI-DDPG'
];

interface Node {
  pos: THREE.Vector3;
  layer: number;
  index: number;
}

function generateNodes(): Node[] {
  const nodes: Node[] = [];
  const layers = [4, 8, 10, 8, 4];
  const spacing = 1.5;

  layers.forEach((count, layerIdx) => {
    const x = (layerIdx - (layers.length - 1) / 2) * spacing;
    for (let i = 0; i < count; i++) {
      const y = (i - (count - 1) / 2) * 0.55;
      const z = Math.sin(i * 1.7) * 0.3;
      nodes.push({ pos: new THREE.Vector3(x, y, z), layer: layerIdx, index: i });
    }
  });
  return nodes;
}

function generateConnections(nodes: Node[]): [number, number][] {
  const conns: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = 0; j < nodes.length; j++) {
      if (nodes[j].layer === nodes[i].layer + 1) {
        conns.push([i, j]);
      }
    }
  }
  return conns;
}

function NeuronNode({ node, fireRef }: { node: Node; fireRef: React.MutableRefObject<Map<number, number>> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current || !matRef.current) return;
    const idx = node.layer * 100 + node.index;
    const fireTime = fireRef.current.get(idx) ?? -1;
    const age = clock.elapsedTime - fireTime;
    if (age >= 0 && age < 0.8) {
      const t = age / 0.8;
      const scale = 1 + (1 - t) * 0.8;
      meshRef.current.scale.setScalar(scale);
      matRef.current.opacity = 0.5 + (1 - t) * 0.5;
    } else {
      meshRef.current.scale.setScalar(1);
      matRef.current.opacity = 0.4;
    }
  });

  return (
    <mesh ref={meshRef} position={node.pos.toArray()}>
      <sphereGeometry args={[0.06, 12, 12]} />
      <meshBasicMaterial ref={matRef} color="#F4C842" transparent opacity={0.4} />
    </mesh>
  );
}

function Connection({ from, to, fireRef, idA, idB }: { from: THREE.Vector3; to: THREE.Vector3; fireRef: React.MutableRefObject<Map<number, number>>; idA: number; idB: number }) {
  const matRef = useRef<THREE.LineBasicMaterial>(null);
  const points = useMemo(() => new Float32Array([from.x, from.y, from.z, to.x, to.y, to.z]), [from, to]);

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    const fA = fireRef.current.get(idA) ?? -1;
    const fB = fireRef.current.get(idB) ?? -1;
    const t = clock.elapsedTime;
    const ageA = t - fA;
    const ageB = t - fB;
    let opacity = 0.05;
    if (ageA >= 0 && ageA < 0.5) opacity = Math.max(opacity, 0.6 - ageA);
    if (ageB >= 0 && ageB < 0.5) opacity = Math.max(opacity, 0.4 - ageB * 0.5);
    matRef.current.opacity = opacity;
  });

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} count={2} array={points} itemSize={3} />
      </bufferGeometry>
      <lineBasicMaterial ref={matRef} color="#F4C842" transparent opacity={0.05} />
    </line>
  );
}

function BrainNetwork() {
  const groupRef = useRef<THREE.Group>(null);
  const fireRef = useRef<Map<number, number>>(new Map());
  const nodes = useMemo(generateNodes, []);
  const connections = useMemo(() => generateConnections(nodes), [nodes]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.15) * 0.3;
      groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.1) * 0.1;
    }

    // Trigger random firings
    if (Math.random() > 0.85) {
      const layerStart = Math.floor(Math.random() * 5);
      const cascadeNodes = nodes.filter((n) => n.layer === layerStart);
      cascadeNodes.forEach((n) => {
        if (Math.random() > 0.5) {
          fireRef.current.set(n.layer * 100 + n.index, clock.elapsedTime);
        }
      });
      // Cascade to next layer with delay
      for (let l = layerStart + 1; l < 5; l++) {
        setTimeout(() => {
          if (!groupRef.current) return;
          const ns = nodes.filter((n) => n.layer === l);
          ns.forEach((n) => {
            if (Math.random() > 0.4) {
              fireRef.current.set(n.layer * 100 + n.index, clock.elapsedTime + (l - layerStart) * 0.1);
            }
          });
        }, (l - layerStart) * 100);
      }
    }
  });

  return (
    <group ref={groupRef}>
      {connections.map(([i, j], k) => (
        <Connection
          key={k}
          from={nodes[i].pos}
          to={nodes[j].pos}
          fireRef={fireRef}
          idA={nodes[i].layer * 100 + nodes[i].index}
          idB={nodes[j].layer * 100 + nodes[j].index}
        />
      ))}
      {nodes.map((n, i) => (
        <NeuronNode key={i} node={n} fireRef={fireRef} />
      ))}
    </group>
  );
}

export const AIBrainVisualization = () => {
  const { t } = useI18n();
  const [activeModel, setActiveModel] = useState(0);
  const [confidence, setConfidence] = useState(94.2);
  const [decisions, setDecisions] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveModel((m) => (m + 1) % MODELS.length);
      setConfidence(+(88 + Math.random() * 11).toFixed(1));
      setDecisions((d) => d + Math.floor(1 + Math.random() * 4));
    }, 1400);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-background">
      <div className="absolute inset-0 grid-pattern-gold opacity-10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[800px] h-[800px] rounded-full bg-gold/[0.03] blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs text-gold font-mono uppercase tracking-wider mb-4">
            <Brain className="w-3.5 h-3.5" />
            <span>{t('brain.badge')}</span>
            <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-4 tracking-tight">
            {t('brain.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">{t('brain.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto lg:items-stretch">
          {/* Brain canvas */}
          <div className="lg:col-span-2 relative bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden flex flex-col h-[480px] lg:h-[520px]">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent z-10" />
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider">
              <span className="relative inline-flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-success animate-ping" />
                <span className="relative inline-block w-2 h-2 rounded-full bg-success" />
              </span>
              <span className="text-success font-bold">{t('brain.thinking')}</span>
              <span className="text-white/30">·</span>
              <span className="text-white/60">{nodes()} {t('brain.neurons')}</span>
            </div>
            <div className="absolute top-4 right-4 z-10 text-[10px] font-mono uppercase tracking-wider text-white/60">
              <span className="text-gold tabular-nums">{decisions.toLocaleString('de-DE')}</span> {t('brain.decisions')}
            </div>

            <div className="flex-1 w-full min-h-0">
              <Canvas camera={{ position: [0, 0, 7], fov: 45 }} gl={{ antialias: true, alpha: true }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[5, 5, 5]} intensity={0.5} color="#F4C842" />
                <Suspense fallback={null}>
                  <BrainNetwork />
                </Suspense>
              </Canvas>
            </div>

            <div className="border-t border-gold/15 bg-black/60 px-5 py-3 shrink-0 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-gold" />
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/60">
                  {t('brain.activeModel')}: <span className="text-gold font-bold">{MODELS[activeModel]}</span>
                </span>
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider">
                <span className="text-white/50">{t('brain.confidence')}:</span>{' '}
                <span className="text-success tabular-nums font-bold inline-block text-right" style={{ minWidth: '4ch' }}>
                  {confidence.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Models list */}
          <div className="lg:col-span-1 bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl flex flex-col overflow-hidden h-[480px] lg:h-[520px]">
            <div className="px-5 py-4 border-b border-gold/15 shrink-0">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4 text-gold" />
                <div>
                  <div className="text-sm font-bold text-white">{t('brain.modelsTitle')}</div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">
                    {MODELS.length} {t('brain.modelsActive')}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5 min-h-0">
              {MODELS.map((m, i) => {
                const isActive = i === activeModel;
                const acc = 88 + Math.abs(Math.sin(i * 1.7) * 11);
                return (
                  <div
                    key={m}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${
                      isActive
                        ? 'bg-gold/10 border-gold/50 shadow-md shadow-gold/10'
                        : 'bg-white/[0.02] border-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isActive ? 'bg-gold animate-pulse' : 'bg-white/30'
                        }`}
                      />
                      <span className={`text-xs font-mono font-bold truncate ${isActive ? 'text-gold' : 'text-white/70'}`}>
                        {m}
                      </span>
                    </div>
                    <span className={`text-[10px] font-mono tabular-nums ${isActive ? 'text-success' : 'text-white/40'}`}>
                      {acc.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-3 border-t border-gold/15 bg-gradient-to-r from-gold/5 to-transparent flex items-center gap-2 shrink-0">
              <Zap className="w-3.5 h-3.5 text-gold" />
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/60">
                {t('brain.ensemble')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

function nodes() {
  return 4 + 8 + 10 + 8 + 4;
}

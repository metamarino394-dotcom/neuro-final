import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { Globe2, Activity, Zap, ArrowUpRight, ArrowDownRight, Cpu } from 'lucide-react';

const HUBS = [
  { code: 'FRA', name: 'Frankfurt', lat: 50.1109, lng: 8.6821, tier: 1 },
  { code: 'NYC', name: 'New York', lat: 40.7128, lng: -74.006, tier: 1 },
  { code: 'LDN', name: 'London', lat: 51.5074, lng: -0.1278, tier: 1 },
  { code: 'TYO', name: 'Tokyo', lat: 35.6762, lng: 139.6503, tier: 1 },
  { code: 'SGP', name: 'Singapore', lat: 1.3521, lng: 103.8198, tier: 1 },
  { code: 'HKG', name: 'Hong Kong', lat: 22.3193, lng: 114.1694, tier: 1 },
  { code: 'ZRH', name: 'Zürich', lat: 47.3769, lng: 8.5417, tier: 2 },
  { code: 'DXB', name: 'Dubai', lat: 25.2048, lng: 55.2708, tier: 2 },
  { code: 'SYD', name: 'Sydney', lat: -33.8688, lng: 151.2093, tier: 2 },
  { code: 'TOR', name: 'Toronto', lat: 43.6532, lng: -79.3832, tier: 2 },
  { code: 'PAR', name: 'Paris', lat: 48.8566, lng: 2.3522, tier: 2 },
  { code: 'SAO', name: 'São Paulo', lat: -23.5505, lng: -46.6333, tier: 2 },
  { code: 'MUM', name: 'Mumbai', lat: 19.076, lng: 72.8777, tier: 2 },
  { code: 'SHA', name: 'Shanghai', lat: 31.2304, lng: 121.4737, tier: 1 },
];

const RADIUS = 2;
const ARC_HEIGHT = 0.6;

const latLngToVec3 = (lat: number, lng: number, r = RADIUS): THREE.Vector3 => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
};

interface ArcEvent {
  id: number;
  from: number;
  to: number;
  side: 'BUY' | 'SELL';
  asset: string;
  amount: number;
  bornAt: number;
}

const ASSETS = ['BTC', 'ETH', 'EUR/USD', 'GBP/JPY', 'NVDA', 'TSLA', 'AAPL', 'GOLD', 'SAP', 'DAX', 'SPX', 'OIL'];
const ARC_LIFETIME = 4500;

function GlobeMesh({ rotationRef }: { rotationRef: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08;
      rotationRef.current = groupRef.current.rotation.y;
    }
  });

  const wireGeometry = useMemo(() => new THREE.SphereGeometry(RADIUS, 36, 24), []);
  const innerGeometry = useMemo(() => new THREE.SphereGeometry(RADIUS * 0.985, 48, 32), []);
  const atmosphereGeometry = useMemo(() => new THREE.SphereGeometry(RADIUS * 1.05, 48, 32), []);

  return (
    <group ref={groupRef}>
      {/* Solid dark inner sphere */}
      <mesh geometry={innerGeometry}>
        <meshBasicMaterial color="#050505" transparent opacity={0.95} />
      </mesh>

      {/* Wireframe golden grid */}
      <mesh geometry={wireGeometry}>
        <meshBasicMaterial color="#F4C842" wireframe transparent opacity={0.18} />
      </mesh>

      {/* Atmosphere glow (back-side rim) */}
      <mesh geometry={atmosphereGeometry}>
        <meshBasicMaterial color="#F4C842" transparent opacity={0.05} side={THREE.BackSide} />
      </mesh>

      {/* Equator + meridians for depth */}
      <EquatorRing />

      {/* Hub markers */}
      {HUBS.map((h, i) => (
        <HubMarker key={h.code} hub={h} index={i} />
      ))}
    </group>
  );
}

function EquatorRing() {
  const points = useMemo(() => {
    const segments = 96;
    const pts: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(Math.cos(a) * RADIUS, 0, Math.sin(a) * RADIUS);
    }
    return new Float32Array(pts);
  }, []);
  return (
    <line>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} count={points.length / 3} array={points} itemSize={3} />
      </bufferGeometry>
      <lineBasicMaterial color="#F4C842" transparent opacity={0.25} />
    </line>
  );
}

function HubMarker({ hub, index }: { hub: typeof HUBS[0]; index: number }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pos = useMemo(() => latLngToVec3(hub.lat, hub.lng), [hub.lat, hub.lng]);
  const offset = useMemo(() => index * 0.35, [index]);

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const t = (clock.elapsedTime + offset) % 2;
      const scale = 1 + t * 1.5;
      const opacity = Math.max(0, 1 - t / 2);
      ringRef.current.scale.setScalar(scale);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = opacity * 0.6;
    }
  });

  const upDir = pos.clone().normalize();
  const ringRotation = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), upDir);
    return new THREE.Euler().setFromQuaternion(q);
  }, [upDir]);

  return (
    <group position={pos.toArray()}>
      {/* Solid dot */}
      <mesh>
        <sphereGeometry args={[hub.tier === 1 ? 0.045 : 0.03, 12, 12]} />
        <meshBasicMaterial color="#F4C842" />
      </mesh>
      {/* Pulsing ring */}
      <mesh ref={ringRef} rotation={ringRotation}>
        <ringGeometry args={[0.06, 0.085, 32]} />
        <meshBasicMaterial color="#F4C842" side={THREE.DoubleSide} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function ArcLayer({ events }: { events: ArcEvent[] }) {
  return (
    <>
      {events.map((ev) => (
        <Arc key={ev.id} event={ev} />
      ))}
    </>
  );
}

function Arc({ event }: { event: ArcEvent }) {
  const lineRef = useRef<THREE.Line>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.LineBasicMaterial>(null);
  const pulseMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { curve, points } = useMemo(() => {
    const from = HUBS[event.from];
    const to = HUBS[event.to];
    const start = latLngToVec3(from.lat, from.lng);
    const end = latLngToVec3(to.lat, to.lng);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const dist = start.distanceTo(end);
    mid.normalize().multiplyScalar(RADIUS + ARC_HEIGHT * (0.4 + dist / 4));
    const c = new THREE.QuadraticBezierCurve3(start, mid, end);
    const pts = c.getPoints(48);
    const flat = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => {
      flat[i * 3] = p.x;
      flat[i * 3 + 1] = p.y;
      flat[i * 3 + 2] = p.z;
    });
    return { curve: c, points: flat };
  }, [event.from, event.to]);

  const color = event.side === 'BUY' ? '#22c55e' : '#ef4444';

  useFrame(({ clock }) => {
    const age = clock.elapsedTime * 1000 - event.bornAt;
    const t = age / ARC_LIFETIME;
    if (t < 0 || t > 1) return;

    const fade = t < 0.15 ? t / 0.15 : t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
    if (matRef.current) matRef.current.opacity = fade * 0.85;

    if (pulseRef.current && pulseMatRef.current) {
      const travel = Math.min(1, t * 1.4);
      const p = curve.getPoint(travel);
      pulseRef.current.position.copy(p);
      pulseMatRef.current.opacity = fade;
    }
  });

  return (
    <>
      <line ref={lineRef as any}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} count={points.length / 3} array={points} itemSize={3} />
        </bufferGeometry>
        <lineBasicMaterial ref={matRef} color={color} transparent opacity={0} linewidth={2} />
      </line>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshBasicMaterial ref={pulseMatRef} color={color} transparent opacity={0} />
      </mesh>
    </>
  );
}

function StarsBackdrop() {
  const points = useMemo(() => {
    const N = 200;
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 8 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} count={points.length / 3} array={points} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#F4C842" size={0.04} transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}

export const AITradingGlobe = () => {
  const { t } = useI18n();
  const [events, setEvents] = useState<ArcEvent[]>([]);
  const [feed, setFeed] = useState<ArcEvent[]>([]);
  const [stats, setStats] = useState({ trades: 12847, volume: 482.6, latency: 12, hubs: HUBS.length });
  const idRef = useRef(0);
  const rotationRef = useRef(0);

  useEffect(() => {
    const tick = () => {
      const now = performance.now();
      const fromIdx = Math.floor(Math.random() * HUBS.length);
      let toIdx = Math.floor(Math.random() * HUBS.length);
      while (toIdx === fromIdx) toIdx = Math.floor(Math.random() * HUBS.length);
      const ev: ArcEvent = {
        id: ++idRef.current,
        from: fromIdx,
        to: toIdx,
        side: Math.random() > 0.5 ? 'BUY' : 'SELL',
        asset: ASSETS[Math.floor(Math.random() * ASSETS.length)],
        amount: 0.2 + Math.random() * 8.4,
        bornAt: now,
      };
      setEvents((prev) => [...prev.filter((e) => now - e.bornAt < ARC_LIFETIME), ev]);
      setFeed((prev) => [ev, ...prev].slice(0, 8));
      setStats((s) => ({
        trades: s.trades + 1,
        volume: +(s.volume + ev.amount * 0.001).toFixed(2),
        latency: Math.max(8, Math.min(22, s.latency + (Math.random() - 0.5) * 2)),
        hubs: HUBS.length,
      }));
    };
    tick();
    const interval = setInterval(tick, 650);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="performance" className="relative py-24 md:py-32 overflow-hidden bg-background">
      <div className="absolute inset-0 grid-pattern-gold opacity-10 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-gold/[0.04] blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs text-gold font-mono uppercase tracking-wider mb-4">
            <Globe2 className="w-3.5 h-3.5" />
            <span>{t('globe.badge')}</span>
            <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-4 tracking-tight">
            {t('globe.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">{t('globe.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto lg:items-stretch">
          {/* Globe canvas */}
          <div className="lg:col-span-2 relative bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden flex flex-col h-[640px] lg:h-[680px]">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent z-10" />

            {/* Top stat bar */}
            <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
              <div className="flex items-center gap-2 text-gold">
                <span className="inline-block w-2 h-2 rounded-full bg-gold animate-pulse" />
                <span>{t('globe.live')}</span>
                <span className="text-white/40">·</span>
                <span className="text-white/60">{HUBS.length} {t('globe.hubs')}</span>
              </div>
              <div className="text-white/60 flex items-center gap-1">
                <span className="text-gold tabular-nums inline-block text-right" style={{ minWidth: '3.5ch' }}>{stats.latency.toFixed(1)}</span>
                <span className="text-white/40">ms ·</span>
                <span className="text-success">●</span>
                <span>{t('globe.online')}</span>
              </div>
            </div>

            <div className="flex-1 w-full min-h-0">
              <Canvas
                camera={{ position: [0, 1.4, 6.2], fov: 42 }}
                gl={{ antialias: true, alpha: true }}
                dpr={[1, 2]}
              >
                <ambientLight intensity={0.4} />
                <pointLight position={[5, 5, 5]} intensity={0.6} color="#F4C842" />
                <Suspense fallback={null}>
                  <StarsBackdrop />
                  <GlobeMesh rotationRef={rotationRef} />
                  <ArcLayer events={events} />
                </Suspense>
              </Canvas>
            </div>

            {/* Bottom stats grid */}
            <div className="grid grid-cols-3 border-t border-gold/15 bg-black/60 shrink-0">
              <div className="px-4 py-3 border-r border-gold/15 text-center">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">{t('globe.statTrades')}</div>
                <div className="text-lg md:text-xl font-display font-bold text-gold tabular-nums inline-block" style={{ minWidth: '7ch' }}>
                  {stats.trades.toLocaleString('de-DE')}
                </div>
              </div>
              <div className="px-4 py-3 border-r border-gold/15 text-center">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">{t('globe.statVolume')}</div>
                <div className="text-lg md:text-xl font-display font-bold text-white tabular-nums inline-block" style={{ minWidth: '7ch' }}>
                  €{stats.volume.toFixed(2)}<span className="text-sm text-white/60">M</span>
                </div>
              </div>
              <div className="px-4 py-3 text-center">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">{t('globe.statHubs')}</div>
                <div className="text-lg md:text-xl font-display font-bold text-success tabular-nums">
                  {stats.hubs}/{HUBS.length}
                </div>
              </div>
            </div>
          </div>

          {/* Live trade stream */}
          <div className="lg:col-span-1 bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl flex flex-col overflow-hidden h-[640px] lg:h-[680px]">
            <div className="px-5 py-4 border-b border-gold/15 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gold/10 relative">
                  <Activity className="w-4 h-4 text-gold" />
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-success animate-ping" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{t('globe.streamTitle')}</div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">{t('globe.streamSub')}</div>
                </div>
              </div>
              <Zap className="w-4 h-4 text-gold/60" />
            </div>

            <div className="flex-1 overflow-hidden p-3 space-y-2 min-h-0">
              <AnimatePresence initial={false}>
                {feed.map((ev) => {
                  const from = HUBS[ev.from];
                  const to = HUBS[ev.to];
                  const isBuy = ev.side === 'BUY';
                  return (
                    <motion.div
                      key={ev.id}
                      layout
                      initial={{ opacity: 0, x: 20, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-gold/30 transition-colors"
                    >
                      <div className={`flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ${isBuy ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                        {isBuy ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs font-mono">
                          <span className={`font-bold ${isBuy ? 'text-success' : 'text-destructive'}`}>{ev.side}</span>
                          <span className="text-white font-bold">{ev.asset}</span>
                          <span className="text-white/30">·</span>
                          <span className="text-gold tabular-nums">€{ev.amount.toFixed(2)}M</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-white/50 tracking-wider mt-0.5">
                          <span className="text-white/70">{from.code}</span>
                          <span className="text-gold/60">→</span>
                          <span className="text-white/70">{to.code}</span>
                          <span className="text-white/30 ml-1">· {from.name.slice(0, 3)}/{to.name.slice(0, 3)}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="px-5 py-3 border-t border-gold/15 bg-gradient-to-r from-gold/5 to-transparent flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-gold" />
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/60">
                {t('globe.engine')}: <span className="text-gold">NEURO-V7</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const particleCount = 70;
const maxDistance = 3.5;

const ParticleNetwork = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  const { particlePositions, velocities, linePositions, lineColors } = useMemo(() => {
    const particlePositions = new Float32Array(particleCount * 3);
    const velocities: { x: number; y: number; z: number }[] = [];

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 15;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 15;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      velocities.push({
        x: (Math.random() - 0.5) * 0.02,
        y: (Math.random() - 0.5) * 0.02,
        z: (Math.random() - 0.5) * 0.01,
      });
    }

    const maxConnections = particleCount * particleCount;
    const linePositions = new Float32Array(maxConnections * 3 * 2);
    const lineColors = new Float32Array(maxConnections * 3 * 2);

    return { particlePositions, velocities, linePositions, lineColors };
  }, []);

  useFrame(() => {
    if (!pointsRef.current || !linesRef.current) return;

    const posAttr = pointsRef.current.geometry.attributes.position.array as Float32Array;

    let vertexpos = 0;
    let colorpos = 0;
    let numConnected = 0;

    for (let i = 0; i < particleCount; i++) {
      velocities[i].x += (Math.random() - 0.5) * 0.001;
      velocities[i].y += (Math.random() - 0.5) * 0.001;
      velocities[i].z += (Math.random() - 0.5) * 0.0005;

      const maxVel = 0.04;
      velocities[i].x = Math.max(-maxVel, Math.min(maxVel, velocities[i].x));
      velocities[i].y = Math.max(-maxVel, Math.min(maxVel, velocities[i].y));
      velocities[i].z = Math.max(-maxVel, Math.min(maxVel, velocities[i].z));

      posAttr[i * 3] += velocities[i].x;
      posAttr[i * 3 + 1] += velocities[i].y;
      posAttr[i * 3 + 2] += velocities[i].z;

      const limit = 8;
      if (Math.abs(posAttr[i * 3]) > limit) velocities[i].x *= -1;
      if (Math.abs(posAttr[i * 3 + 1]) > limit) velocities[i].y *= -1;
      if (Math.abs(posAttr[i * 3 + 2]) > limit) velocities[i].z *= -1;

      for (let j = i + 1; j < particleCount; j++) {
        const dx = posAttr[i * 3] - posAttr[j * 3];
        const dy = posAttr[i * 3 + 1] - posAttr[j * 3 + 1];
        const dz = posAttr[i * 3 + 2] - posAttr[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < maxDistance && vertexpos + 6 < linePositions.length) {
          const alpha = 1.0 - dist / maxDistance;

          linePositions[vertexpos++] = posAttr[i * 3];
          linePositions[vertexpos++] = posAttr[i * 3 + 1];
          linePositions[vertexpos++] = posAttr[i * 3 + 2];

          linePositions[vertexpos++] = posAttr[j * 3];
          linePositions[vertexpos++] = posAttr[j * 3 + 1];
          linePositions[vertexpos++] = posAttr[j * 3 + 2];

          lineColors[colorpos++] = 0.957 * alpha;
          lineColors[colorpos++] = 0.784 * alpha;
          lineColors[colorpos++] = 0.259 * alpha;
          lineColors[colorpos++] = 0.957 * alpha;
          lineColors[colorpos++] = 0.784 * alpha;
          lineColors[colorpos++] = 0.259 * alpha;

          numConnected++;
        }
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;

    const linePosAttr = linesRef.current.geometry.attributes.position.array as Float32Array;
    const lineColAttr = linesRef.current.geometry.attributes.color.array as Float32Array;
    linePosAttr.set(linePositions.subarray(0, vertexpos));
    lineColAttr.set(lineColors.subarray(0, colorpos));

    linesRef.current.geometry.setDrawRange(0, numConnected * 2);
    linesRef.current.geometry.attributes.position.needsUpdate = true;
    linesRef.current.geometry.attributes.color.needsUpdate = true;

    pointsRef.current.rotation.y += 0.0008;
    linesRef.current.rotation.y += 0.0008;
  });

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.18}
          color="#F4C842"
          transparent
          opacity={0.85}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
            args={[linePositions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            count={lineColors.length / 3}
            array={lineColors}
            itemSize={3}
            args={[lineColors, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
};

const CSS_FALLBACK_NETWORK = () => (
  <div className="absolute inset-0 overflow-hidden">
    <svg className="w-full h-full opacity-20" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="nodeGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F4C842" stopOpacity="1" />
          <stop offset="100%" stopColor="#F4C842" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 25 }, (_, i) => {
        const x = (i * 137.5 + 50) % 1200;
        const y = (i * 83.7 + 80) % 600;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="4" fill="#F4C842" opacity={0.7} />
            {i < 24 && (
              <line
                x1={x} y1={y}
                x2={(((i + 1) * 137.5 + 50) % 1200)}
                y2={(((i + 1) * 83.7 + 80) % 600)}
                stroke="#F4C842"
                strokeWidth="0.5"
                opacity={0.3}
              />
            )}
          </g>
        );
      })}
    </svg>
  </div>
);

export const NeuralNetworkBackground = () => {
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
      {webglSupported ? (
        <Canvas
          camera={{ position: [0, 0, 10], fov: 60 }}
          onCreated={({ gl }) => {
            gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          }}
          style={{ background: '#080808' }}
        >
          <color attach="background" args={['#080808']} />
          <fog attach="fog" args={['#080808', 8, 30]} />
          <ParticleNetwork />
        </Canvas>
      ) : (
        <div className="absolute inset-0" style={{ background: '#080808' }}>
          <CSS_FALLBACK_NETWORK />
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-[#080808] to-transparent z-10 pointer-events-none" />
    </div>
  );
};

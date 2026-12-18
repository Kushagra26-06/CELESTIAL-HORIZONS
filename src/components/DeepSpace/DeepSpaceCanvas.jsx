import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStarTexture } from '../../utils/spaceTextures';

function DeepSpaceParticles({ color, isForming = false, prefersReducedMotion }) {
  const pointsRef = useRef();
  const startTimeRef = useRef(null);
  const starTexture = useMemo(() => createStarTexture(), []);
  const count = isForming ? 2200 : 1400;

  const { targetPositions, startPositions } = useMemo(() => {
    const target = new Float32Array(count * 3);
    const start = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = Math.pow(Math.random(), 0.7) * 3.8;
      const spinAngle = radius * 2.1;
      const branchAngle = ((i % 3) * (2 * Math.PI)) / 3;

      const randomX = (Math.random() - 0.5) * 0.45 * radius;
      const randomY = (Math.random() - 0.5) * 0.35;
      const randomZ = (Math.random() - 0.5) * 0.45 * radius;

      const tx = Math.cos(branchAngle + spinAngle) * radius + randomX;
      const ty = randomY;
      const tz = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      target[i3] = tx;
      target[i3 + 1] = ty;
      target[i3 + 2] = tz;

      // Scattered outer circular positions for 10s swirl-in formation
      const outerRadius = 7.5 + Math.random() * 6.5;
      const outerAngle = branchAngle + spinAngle + Math.PI * 1.5 + (Math.random() - 0.5) * 0.8;
      start[i3] = Math.cos(outerAngle) * outerRadius;
      start[i3 + 1] = (Math.random() - 0.5) * 5.0;
      start[i3 + 2] = Math.sin(outerAngle) * outerRadius;
    }

    return { targetPositions: target, startPositions: start };
  }, [count]);

  // Working buffer initialized to start or target
  const currentPositions = useMemo(() => {
    return new Float32Array(isForming ? startPositions : targetPositions);
  }, [isForming, startPositions, targetPositions]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();

    if (isForming && !prefersReducedMotion) {
      if (startTimeRef.current === null) startTimeRef.current = t;
      const elapsed = t - startTimeRef.current;
      // Smoothly converge over 6.5s while swirling, then keep rotating
      const rawProgress = Math.min(elapsed / 6.5, 1);
      const ease = 1 - Math.pow(1 - rawProgress, 3);
      const swirlAngle = (1 - ease) * Math.PI * 2.2;
      const cosS = Math.cos(swirlAngle);
      const sinS = Math.sin(swirlAngle);

      const posAttr = pointsRef.current.geometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const ix = THREE.MathUtils.lerp(startPositions[i3], targetPositions[i3], ease);
        const iy = THREE.MathUtils.lerp(startPositions[i3 + 1], targetPositions[i3 + 1], ease);
        const iz = THREE.MathUtils.lerp(startPositions[i3 + 2], targetPositions[i3 + 2], ease);

        // Apply circular orbital swirl as particles combine
        arr[i3] = ix * cosS - iz * sinS;
        arr[i3 + 1] = iy;
        arr[i3 + 2] = ix * sinS + iz * cosS;
      }
      posAttr.needsUpdate = true;
    }

    if (!prefersReducedMotion) {
      pointsRef.current.rotation.y = t * (isForming ? 0.22 : 0.08);
    }
  });

  return (
    <points ref={pointsRef} rotation={[0.45, 0, 0.15]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={currentPositions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={isForming ? 0.16 : 0.13}
        map={starTexture}
        color={color}
        transparent
        opacity={0.92}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export default function DeepSpaceCanvas({
  color,
  isForming = false,
  prefersReducedMotion,
}) {
  return (
    <Canvas
      camera={{ position: [0, 1.8, isForming ? 6.5 : 5.2], fov: 48 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
    >
      <DeepSpaceParticles
        color={color}
        isForming={isForming}
        prefersReducedMotion={prefersReducedMotion}
      />
    </Canvas>
  );
}

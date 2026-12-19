import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStarTexture } from '../../utils/spaceTextures';

function generateDeepSpaceGeometry(objectId, baseColorHex, count) {
  const target = new Float32Array(count * 3);
  const start = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const baseCol = new THREE.Color(baseColorHex);
  const coreCol = new THREE.Color('#FFF4D8');

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    let tx = 0;
    let ty = 0;
    let tz = 0;
    let coreMix = 0;

    if (objectId === 'milky-way') {
      // Barred spiral galaxy: dense central bar + 2 main arms
      if (i < count * 0.24) {
        const t = (Math.random() - 0.5) * 2.2;
        tx = t;
        ty = (Math.random() - 0.5) * 0.28;
        tz = (Math.random() - 0.5) * 0.45 + t * 0.2;
        coreMix = 0.75 * (1 - Math.abs(t) / 1.4);
      } else {
        const radius = 0.7 + Math.pow(Math.random(), 0.75) * 3.3;
        const arm = i % 2 === 0 ? 0 : Math.PI;
        const spin = radius * 1.65;
        tx = Math.cos(arm + spin) * radius + (Math.random() - 0.5) * 0.42 * radius;
        ty = (Math.random() - 0.5) * 0.25;
        tz = Math.sin(arm + spin) * radius + (Math.random() - 0.5) * 0.42 * radius;
        coreMix = Math.max(0, 1 - radius / 3.8) * 0.5;
      }
    } else if (objectId === 'nebulae') {
      // Layered glowing gas filaments & billowing pockets
      const lobe = i % 4;
      const centers = [
        [-1.3, 0.4, 0.3],
        [0.9, -0.3, -0.5],
        [0.1, 0.8, 0.6],
        [-0.4, -0.7, -0.2],
      ];
      const c = centers[lobe];
      const angle = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 0.55) * 1.9;
      tx = c[0] + r * Math.sin(phi) * Math.cos(angle) * 1.25;
      ty = c[1] + r * Math.cos(phi) * 0.85;
      tz = c[2] + r * Math.sin(phi) * Math.sin(angle);
      coreMix = Math.max(0, 1 - r / 2.0) * 0.45;
    } else if (objectId === 'open-clusters') {
      // Loose irregular scattering of young bright stars
      const r = Math.pow(Math.random(), 0.5) * 3.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      tx = r * Math.sin(phi) * Math.cos(theta);
      ty = r * Math.cos(phi) * 0.7;
      tz = r * Math.sin(phi) * Math.sin(theta);
      coreMix = i % 7 === 0 ? 0.85 : 0.25;
    } else if (objectId === 'globular-clusters') {
      // Dense spherical core thinning toward outer halo
      const r = Math.pow(Math.random(), 2.2) * 3.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      tx = r * Math.sin(phi) * Math.cos(theta);
      ty = r * Math.cos(phi);
      tz = r * Math.sin(phi) * Math.sin(theta);
      coreMix = Math.max(0, 1 - r / 2.2) * 0.8;
    } else if (objectId === 'galaxies') {
      // Grand-design 4-arm spiral with bright spherical bulge
      if (i < count * 0.2) {
        const r = Math.pow(Math.random(), 1.6) * 0.9;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        tx = r * Math.sin(phi) * Math.cos(theta);
        ty = r * Math.cos(phi) * 0.7;
        tz = r * Math.sin(phi) * Math.sin(theta);
        coreMix = 0.85;
      } else {
        const radius = 0.5 + Math.pow(Math.random(), 0.7) * 3.4;
        const branch = ((i % 4) * Math.PI) / 2;
        const spin = radius * 2.1;
        tx = Math.cos(branch + spin) * radius + (Math.random() - 0.5) * 0.32 * radius;
        ty = (Math.random() - 0.5) * 0.18;
        tz = Math.sin(branch + spin) * radius + (Math.random() - 0.5) * 0.32 * radius;
        coreMix = Math.max(0, 1 - radius / 3.5) * 0.45;
      }
    } else {
      // Supernova remnant: expanding shockwave shell + central pulsar
      if (i < count * 0.04) {
        const r = Math.random() * 0.22;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        tx = r * Math.sin(phi) * Math.cos(theta);
        ty = r * Math.cos(phi);
        tz = r * Math.sin(phi) * Math.sin(theta);
        coreMix = 1.0;
      } else {
        const shellRadius = 2.05 + (Math.random() - 0.5) * 0.65;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        // Filamentary ripples
        const ripple = 1 + 0.14 * Math.sin(theta * 6) * Math.cos(phi * 5);
        tx = shellRadius * ripple * Math.sin(phi) * Math.cos(theta);
        ty = shellRadius * ripple * Math.cos(phi);
        tz = shellRadius * ripple * Math.sin(phi) * Math.sin(theta);
        coreMix = 0.2;
      }
    }

    target[i3] = tx;
    target[i3 + 1] = ty;
    target[i3 + 2] = tz;

    // Scattered outer circular positions for 10s swirl-in formation (kept within view)
    const outerRadius = 5.4 + Math.random() * 3.8;
    const outerAngle = Math.random() * Math.PI * 2;
    start[i3] = Math.cos(outerAngle) * outerRadius;
    start[i3 + 1] = (Math.random() - 0.5) * 3.6;
    start[i3 + 2] = Math.sin(outerAngle) * outerRadius;

    const c = baseCol.clone().lerp(coreCol, Math.min(1, Math.max(0, coreMix)));
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }

  return { targetPositions: target, startPositions: start, colors };
}

function DeepSpaceParticles({
  objectId = 'milky-way',
  color,
  isForming = false,
  prefersReducedMotion,
}) {
  const pointsRef = useRef();
  const startTimeRef = useRef(null);
  const starTexture = useMemo(() => createStarTexture(), []);
  const count = isForming ? 2400 : 1600;

  const { targetPositions, startPositions, colors } = useMemo(
    () => generateDeepSpaceGeometry(objectId, color, count),
    [objectId, color, count]
  );

  const currentPositions = useMemo(
    () => new Float32Array(isForming ? startPositions : targetPositions),
    [isForming, startPositions, targetPositions]
  );

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();

    if (isForming && !prefersReducedMotion) {
      if (startTimeRef.current === null) startTimeRef.current = t;
      const elapsed = t - startTimeRef.current;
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

  const particleSize =
    objectId === 'open-clusters'
      ? isForming
        ? 0.28
        : 0.25
      : isForming
      ? 0.24
      : 0.21;

  return (
    <points ref={pointsRef} rotation={[0.42, 0, 0.1]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={currentPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={particleSize}
        map={starTexture}
        vertexColors
        transparent
        opacity={0.76}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export default function DeepSpaceCanvas({
  objectId = 'milky-way',
  color,
  isForming = false,
  prefersReducedMotion,
}) {
  return (
    <Canvas
      key={`${objectId}-${isForming ? 'form' : 'view'}`}
      camera={{ position: [0, 2.4, isForming ? 9.2 : 7.4], fov: 46 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
    >
      <DeepSpaceParticles
        objectId={objectId}
        color={color}
        isForming={isForming}
        prefersReducedMotion={prefersReducedMotion}
      />
    </Canvas>
  );
}

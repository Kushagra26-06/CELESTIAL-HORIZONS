import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStarTexture, createMoonTexture } from '../../utils/spaceTextures';

function TwinklingStarfield({ count = 3200, prefersReducedMotion }) {
  const pointsRef = useRef();
  const starTexture = useMemo(() => createStarTexture(), []);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    // Realistic stellar blackbody-inspired tints
    const palette = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#DCE8FF'),
      new THREE.Color('#FFF4E0'),
      new THREE.Color('#B5CCFF'),
      new THREE.Color('#FFE0B2'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 25 + Math.random() * 75;
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = radius * Math.cos(phi);

      const c = palette[Math.floor(Math.random() * palette.length)];
      const brightness = 0.55 + Math.random() * 0.45;
      col[i3] = c.r * brightness;
      col[i3 + 1] = c.g * brightness;
      col[i3 + 2] = c.b * brightness;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.008;
    pointsRef.current.rotation.x = Math.sin(t * 0.005) * 0.02;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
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
        size={0.55}
        map={starTexture}
        vertexColors
        transparent
        opacity={0.95}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function ShootingStars({ prefersReducedMotion }) {
  const groupRef = useRef();
  const meteors = useMemo(
    () => [
      { delay: 1.5, duration: 1.1, start: [-22, 14, -26], dir: [28, -14, 0] },
      { delay: 6.8, duration: 1.0, start: [18, 16, -32], dir: [-26, -13, 0] },
      { delay: 12.2, duration: 1.2, start: [-10, 19, -28], dir: [24, -16, 0] },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    groupRef.current.children.forEach((mesh, idx) => {
      const m = meteors[idx];
      const cycle = 16;
      const localT = (t + m.delay) % cycle;

      if (localT < m.duration) {
        const progress = localT / m.duration;
        mesh.visible = true;
        mesh.position.set(
          m.start[0] + m.dir[0] * progress,
          m.start[1] + m.dir[1] * progress,
          m.start[2]
        );
        mesh.material.opacity = Math.sin(progress * Math.PI) * 0.85;
      } else {
        mesh.visible = false;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {meteors.map((_, idx) => (
        <mesh key={idx} rotation={[0, 0, -0.46]} visible={false}>
          <planeGeometry args={[3.4, 0.032]} />
          <meshBasicMaterial
            color="#E8EEFF"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function RealisticMoon({ prefersReducedMotion }) {
  const moonRef = useRef();
  const moonTexture = useMemo(() => createMoonTexture(), []);

  useFrame((state) => {
    if (!moonRef.current || prefersReducedMotion) return;
    moonRef.current.rotation.y = state.clock.getElapsedTime() * 0.015;
  });

  return (
    <group position={[11.5, 5.2, -25]}>
      <mesh ref={moonRef}>
        <sphereGeometry args={[2.35, 64, 64]} />
        <meshStandardMaterial
          map={moonTexture}
          roughness={0.92}
          metalness={0.02}
          emissive="#1a2035"
          emissiveIntensity={0.18}
        />
      </mesh>
      {/* Subtle atmospheric scattering halo */}
      <mesh scale={1.18}>
        <sphereGeometry args={[2.35, 32, 32]} />
        <meshBasicMaterial
          color="#AEB8D8"
          transparent
          opacity={0.06}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function CameraParallax({ mouse, prefersReducedMotion }) {
  useFrame((state) => {
    if (prefersReducedMotion) return;
    const targetX = mouse.current.x * 0.9;
    const targetY = mouse.current.y * 0.55;
    state.camera.position.x += (targetX - state.camera.position.x) * 0.03;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.03;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroCanvas({ mouse, isLowPowerDevice, prefersReducedMotion }) {
  const starCount = isLowPowerDevice ? 1400 : 3200;

  return (
    <Canvas
      camera={{ position: [0, 0, 12], fov: 55 }}
      dpr={isLowPowerDevice ? [1, 1.25] : [1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.12} />
      <directionalLight position={[-12, 6, 8]} intensity={1.8} color="#f5f7ff" />
      <TwinklingStarfield
        count={starCount}
        prefersReducedMotion={prefersReducedMotion}
      />
      <ShootingStars prefersReducedMotion={prefersReducedMotion} />
      <RealisticMoon prefersReducedMotion={prefersReducedMotion} />
      <CameraParallax mouse={mouse} prefersReducedMotion={prefersReducedMotion} />
    </Canvas>
  );
}

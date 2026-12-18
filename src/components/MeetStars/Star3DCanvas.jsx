import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { createStellarSurfaceTexture, createStarTexture } from '../../utils/spaceTextures';

function StarMesh({ colorHex, glowHex, prefersReducedMotion }) {
  const meshRef = useRef();
  const spriteRef = useRef();
  const surfaceTexture = useMemo(
    () => createStellarSurfaceTexture(colorHex),
    [colorHex]
  );
  const haloTexture = useMemo(() => createStarTexture(), []);

  useFrame((state) => {
    if (prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.14;
      meshRef.current.rotation.x = Math.sin(t * 0.2) * 0.05;
    }
    if (spriteRef.current) {
      const s = 4.2 + Math.sin(t * 1.4) * 0.12;
      spriteRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      {/* Core Photosphere sized to fit cleanly inside the square box */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.18, 64, 64]} />
        <meshStandardMaterial
          map={surfaceTexture}
          emissive={colorHex}
          emissiveMap={surfaceTexture}
          emissiveIntensity={1.25}
          roughness={0.5}
          metalness={0.0}
        />
      </mesh>

      {/* Soft exponential corona glow (no hard circle border) */}
      <sprite ref={spriteRef} scale={[4.2, 4.2, 1]}>
        <spriteMaterial
          map={haloTexture}
          color={glowHex}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

export default function Star3DCanvas({ star, prefersReducedMotion }) {
  return (
    <Canvas camera={{ position: [0, 0, 5.8], fov: 44 }} dpr={[1, 2]} gl={{ alpha: true }}>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color={star.colorHex} />
      <StarMesh
        colorHex={star.colorHex}
        glowHex={star.glowHex}
        prefersReducedMotion={prefersReducedMotion}
      />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.65}
        autoRotate={!prefersReducedMotion}
        autoRotateSpeed={0.4}
      />
    </Canvas>
  );
}

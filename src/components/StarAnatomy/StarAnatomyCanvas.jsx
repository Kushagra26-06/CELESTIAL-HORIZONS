import { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { STAR_LAYERS } from '../../data/starAnatomy';
import { createStellarSurfaceTexture, createStarTexture } from '../../utils/spaceTextures';

// Progressive stepped radii so each terrace is clearly visible and fits inside the box
const STEP_RADII = [0.52, 0.84, 1.14, 1.38, 1.56, 1.74];

// Progressive cutaway openings facing +Z (phi = PI/2):
// Outer layers are cut wider; inner layers step outward toward the viewer.
const STEP_ANGLES = [
  { phiStart: 0, phiLength: Math.PI * 2 }, // Core: full 3D sphere
  { phiStart: Math.PI * 0.66, phiLength: Math.PI * 1.68 }, // Radiative Zone
  { phiStart: Math.PI * 0.73, phiLength: Math.PI * 1.54 }, // Convective Zone
  { phiStart: Math.PI * 0.80, phiLength: Math.PI * 1.40 }, // Photosphere
  { phiStart: Math.PI * 0.86, phiLength: Math.PI * 1.28 }, // Chromosphere
  { phiStart: Math.PI * 0.92, phiLength: Math.PI * 1.16 }, // Corona
];

function SteppedCutaway({
  activeLayerId,
  onSelectLayer,
  isForming = false,
  prefersReducedMotion,
}) {
  const groupRef = useRef();
  const [visibleCount, setVisibleCount] = useState(
    isForming && !prefersReducedMotion ? 1 : STAR_LAYERS.length
  );

  const layerTextures = useMemo(
    () => STAR_LAYERS.map((l) => createStellarSurfaceTexture(l.color)),
    []
  );
  const haloTex = useMemo(() => createStarTexture(), []);

  useEffect(() => {
    if (!isForming || prefersReducedMotion) {
      setVisibleCount(STAR_LAYERS.length);
      return;
    }

    setVisibleCount(1);
    const timers = STAR_LAYERS.slice(1).map((_, idx) =>
      setTimeout(() => {
        setVisibleCount((prev) => Math.max(prev, idx + 2));
      }, (idx + 1) * 1450)
    );
    return () => timers.forEach(clearTimeout);
  }, [isForming, prefersReducedMotion]);

  useFrame((state) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    // Keep the stepped cutaway facing the viewer with a gentle, realistic float
    groupRef.current.rotation.y = Math.sin(t * 0.25) * 0.14;
    groupRef.current.rotation.x = 0.16 + Math.sin(t * 0.2) * 0.03;
  });

  return (
    <group ref={groupRef}>
      {STAR_LAYERS.map((layer, index) => {
        if (index >= visibleCount) return null;

        const isCore = index === 0;
        const radius = STEP_RADII[index];
        const innerRadius = isCore ? 0 : STEP_RADII[index - 1];
        const { phiStart, phiLength } = STEP_ANGLES[index];

        const isActive = isForming
          ? index === visibleCount - 1
          : layer.id === activeLayerId;

        // Opaque highlighting: active band glows vividly, inactive bands dim slightly
        const emissiveIntensity = isActive ? 1.15 : 0.14;
        const colorTint = isActive ? layer.color : '#8b92a8';

        const handleClick = onSelectLayer
          ? (e) => {
              e.stopPropagation();
              onSelectLayer(layer.id);
            }
          : undefined;

        const handlePointerOver = onSelectLayer
          ? (e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }
          : undefined;

        const handlePointerOut = onSelectLayer
          ? () => {
              document.body.style.cursor = 'auto';
            }
          : undefined;

        return (
          <group key={layer.id}>
            {/* Solid Opaque Spherical Terrace */}
            <mesh
              onClick={handleClick}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            >
              <sphereGeometry
                args={[radius, 56, 56, phiStart, phiLength, 0, Math.PI]}
              />
              <meshStandardMaterial
                map={layerTextures[index]}
                color={isActive ? '#ffffff' : colorTint}
                emissive={layer.color}
                emissiveMap={layerTextures[index]}
                emissiveIntensity={emissiveIntensity}
                roughness={0.55}
                metalness={0.05}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Solid Opaque Cross-Section Caps on Both Cut Edges */}
            {!isCore && (
              <>
                <mesh
                  rotation={[0, -phiStart, 0]}
                  onClick={handleClick}
                  onPointerOver={handlePointerOver}
                  onPointerOut={handlePointerOut}
                >
                  <ringGeometry
                    args={[innerRadius, radius, 48, 1, -Math.PI / 2, Math.PI]}
                  />
                  <meshStandardMaterial
                    map={layerTextures[index]}
                    color={isActive ? '#ffffff' : colorTint}
                    emissive={layer.color}
                    emissiveMap={layerTextures[index]}
                    emissiveIntensity={emissiveIntensity}
                    roughness={0.5}
                    side={THREE.DoubleSide}
                  />
                </mesh>

                <mesh
                  rotation={[0, -(phiStart + phiLength), 0]}
                  onClick={handleClick}
                  onPointerOver={handlePointerOver}
                  onPointerOut={handlePointerOut}
                >
                  <ringGeometry
                    args={[innerRadius, radius, 48, 1, -Math.PI / 2, Math.PI]}
                  />
                  <meshStandardMaterial
                    map={layerTextures[index]}
                    color={isActive ? '#ffffff' : colorTint}
                    emissive={layer.color}
                    emissiveMap={layerTextures[index]}
                    emissiveIntensity={emissiveIntensity}
                    roughness={0.5}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </>
            )}
          </group>
        );
      })}

      {/* Subtle atmospheric glow behind the solid star */}
      <sprite scale={[5.1, 5.1, 1]} position={[0, 0, -0.5]}>
        <spriteMaterial
          map={haloTex}
          color="#9274E8"
          transparent
          opacity={activeLayerId === 'corona' ? 0.35 : 0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

export default function StarAnatomyCanvas({
  activeLayerId,
  onSelectLayer,
  isForming = false,
  prefersReducedMotion,
}) {
  return (
    <Canvas
      camera={{ position: [0, 0.3, 5.4], fov: 42 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[-4, 5, 6]} intensity={1.35} color="#FFF8EA" />
      <directionalLight position={[4, -2, 4]} intensity={0.45} color="#9BB8FF" />
      <SteppedCutaway
        activeLayerId={activeLayerId}
        onSelectLayer={onSelectLayer}
        isForming={isForming}
        prefersReducedMotion={prefersReducedMotion}
      />
      {!isForming && (
        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.55} />
      )}
    </Canvas>
  );
}

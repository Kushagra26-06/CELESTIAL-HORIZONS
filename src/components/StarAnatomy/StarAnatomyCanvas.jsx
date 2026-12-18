import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { STAR_LAYERS } from '../../data/starAnatomy';

function CutawayLayers({
  activeLayerId,
  onSelectLayer,
  isForming = false,
  prefersReducedMotion,
}) {
  const groupRef = useRef();
  const [visibleLayers, setVisibleLayers] = useState(
    isForming && !prefersReducedMotion ? 1 : STAR_LAYERS.length
  );

  useEffect(() => {
    if (!isForming || prefersReducedMotion) {
      setVisibleLayers(STAR_LAYERS.length);
      return;
    }

    setVisibleLayers(1);
    const timers = STAR_LAYERS.slice(1).map((_, idx) =>
      setTimeout(() => {
        setVisibleLayers((prev) => Math.max(prev, idx + 2));
      }, (idx + 1) * 1350)
    );
    return () => timers.forEach(clearTimeout);
  }, [isForming, prefersReducedMotion]);

  useFrame((state) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (isForming) {
      groupRef.current.rotation.y = t * 0.35;
      groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.12;
    } else {
      groupRef.current.rotation.y = Math.sin(t * 0.25) * 0.18 - 0.35;
    }
  });

  return (
    <group ref={groupRef}>
      {STAR_LAYERS.map((layer, index) => {
        if (index >= visibleLayers) return null;
        const isActive = layer.id === activeLayerId || (isForming && index === visibleLayers - 1);
        const isCore = index === 0;
        const phiLength = isCore ? Math.PI * 2 : Math.PI * 1.42;

        return (
          <mesh
            key={layer.id}
            onClick={
              onSelectLayer
                ? (e) => {
                    e.stopPropagation();
                    onSelectLayer(layer.id);
                  }
                : undefined
            }
            onPointerOver={
              onSelectLayer
                ? (e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'pointer';
                  }
                : undefined
            }
            onPointerOut={
              onSelectLayer
                ? () => {
                    document.body.style.cursor = 'auto';
                  }
                : undefined
            }
          >
            <sphereGeometry
              args={[layer.radius, 48, 48, 0, phiLength, 0, Math.PI]}
            />
            <meshStandardMaterial
              color={layer.color}
              emissive={layer.color}
              emissiveIntensity={isActive ? 0.95 : 0.3}
              transparent
              opacity={isActive ? 0.95 : 0.62}
              roughness={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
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
    <Canvas camera={{ position: [0, 0.8, 5.2], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true }}>
      <ambientLight intensity={0.55} />
      <pointLight position={[6, 6, 6]} intensity={1.4} color="#FFF6D6" />
      <CutawayLayers
        activeLayerId={activeLayerId}
        onSelectLayer={onSelectLayer}
        isForming={isForming}
        prefersReducedMotion={prefersReducedMotion}
      />
      {!isForming && (
        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.6} />
      )}
    </Canvas>
  );
}
